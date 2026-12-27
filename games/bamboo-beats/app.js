// Screens, saving, rewards and play.
{
  const M = Music, A = Art, { SONGS, song, LEVEL, PATH, GAMES } = Content, N = Content;
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), any = a => a[Math.floor(Math.random() * a.length)], wait = ms => new Promise(r => setTimeout(r, ms));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const CALM = matchMedia('(prefers-reduced-motion:reduce)');

  // ---------- saving ----------
  const KEY = 'games.bamboo-beats';
  const fresh = () => ({ v: 1, ep: 0, name: '', av: 'straw-', pts: 0, done: {}, stk: {}, song: {}, game: {}, days: [], daily: null, hits: 0, mine: [], tune: null, set: { voice: true, real: false, turned: false, all: false, met: false } });
  const fill = s => { const f = fresh(); for (const k in f) if (s[k] === undefined) s[k] = f[k]; s.set = { ...f.set, ...s.set }; return s; };
  let S = fresh(); try { const t = JSON.parse(localStorage.getItem(KEY)); if (t && t.v) S = fill(t); } catch (e) { }
  let cloud = null, timer = 0, busy = false, dirty = false;
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } dirty = true; clearTimeout(timer); timer = setTimeout(push, 1200); }
  async function push() { if (!cloud || busy || !dirty) return; busy = true; dirty = false; try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch (e) { dirty = true; } busy = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 15000); } }
  function merge(a, b) {
    if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b; const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a], m = { ...o, ...n };
    for (const k of ['pts', 'hits']) m[k] = Math.max(a[k] || 0, b[k] || 0); for (const k of ['done', 'stk', 'song', 'game']) { m[k] = { ...o[k] }; for (const x in n[k]) m[k][x] = Math.max(n[k][x], (o[k] || {})[x] || 0); }
    m.days = [...new Set([...a.days, ...b.days])].sort(); m.name = n.name || o.name; m.set = { ...n.set, met: n.set.met || o.set.met }; return m;
  }

  // ---------- voice ----------
  let tts = null, touched = false, sid = 0; const synth = window.speechSynthesis;
  addEventListener('pointerdown', () => touched = true, true); addEventListener('keydown', () => touched = true, true);
  const hush = () => { sid++; window.Voice && Voice.stop(); try { tts && tts.stop(); } catch (e) { } try { synth && synth.cancel(); } catch (e) { } M.ear.open(); };
  function speak(t, force) {                                      // resolves when the words are finished (or straight away if silent)
    if ((!S.set.voice && !force) || !touched || !t) return Promise.resolve(); hush(); const id = sid; M.ear.hush(20000);
    const local = () => new Promise(done => { if (!synth) return done(); try { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.1; u.onend = u.onerror = () => done(); synth.speak(u); setTimeout(done, 900 + t.length * 95); setTimeout(() => { if (!synth.speaking && !synth.pending) done(); }, 700); } catch (e) { done(); } });
    if (window.__said) __said.add(t); const old = () => id !== sid ? undefined : (tts ? Promise.resolve(tts.speak(t, { voice: 'airy', rate: .92, language: 'en' })).catch(e => id === sid && !/stop|replac|abort|interrupt/i.test(String(e && e.code)) ? local() : 0) : local()); return (window.Voice && Voice.can(t) ? Voice.say(t).then(ok => ok || old()) : Promise.resolve(old())).then(() => { if (id === sid) M.ear.open(); });
  }
  const pitch = () => S.tune && S.tune['1'] || M.C5, hit = (n, at, v) => { if (at === undefined || at < .05) M.ear.hush(500); M.strike(n, at || 0, v || .5, null, pitch()); };
  const jingle = big => (big ? ['1', '2', '3', '5', '8'] : ['3', '5', '8']).forEach((n, i) => M.strike(n, .05 + i * .11, .25, null, pitch()));

  // ---------- rewards ----------
  const RANKS = [[0, 'Tapper'], [150, 'Beat finder'], [400, 'Tune maker'], [800, 'Song singer'], [1400, 'Star drummer'], [2200, 'Bamboo master']];
  const rank = p => { let i = 0; while (i < 5 && p >= RANKS[i + 1][0]) i++; return i; };
  const FLAT = PATH.flatMap(g => g.stops), own = id => S.done[id] > 0, nextStop = () => FLAT.find(s => !own(s.id)), open = id => { const k = FLAT.findIndex(s => s.id === id); return S.set.all || k === 0 || own(id) || own(FLAT[k - 1].id); };
  const songOpen = s => S.set.all || S.song[s.id] || FLAT.some(x => x.song === s.id && open(x.id)) || s.lv <= 1;
  const bo = mood => { const [h, i] = S.av.split('-'); return A.panda(S.stk[S.av] ? h : null, S.stk[S.av] ? i : 'drum', mood); };
  const dayPlan = () => { const d = today(); if (!S.days.includes(d)) { S.days.push(d); save(); } if (!S.daily || S.daily.d !== d) { S.daily = { d, ok: 0 }; save(); } return S.daily; };

  // ---------- shell ----------
  const view = $('#view'), play = $('#play'), dlg = $('#dlg'); let tab = 'path', run = null, dlgEnd = null, rec = null;
  const TABS = [['path', 'Path', 'path'], ['songs', 'Songs', 'song'], ['games', 'Games', 'game'], ['drum', 'Drum', 'drum'], ['me', 'Me', 'me']];
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button type="button" data-go="${k}">${A.icon[i]}<span>${t}</span></button>`).join('');
  function head() { $('#me').innerHTML = bo(); $('#hn').textContent = S.name || 'Hello!'; $('#hr').textContent = RANKS[rank(S.pts)][1]; $('#pts').textContent = S.pts; $('#voice').innerHTML = S.set.voice ? A.icon.say : A.icon.mute; $('#voice').setAttribute('aria-pressed', S.set.voice); $$('#tabs button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === tab)); $('#tabs [data-go=path]').classList.toggle('new', !S.daily || S.daily.d !== today() || !S.daily.ok); }
  const stars = n => `<span class="sts" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<i class="${i <= n ? '' : 'off'}">${A.star}</i>`).join('')}</span>`;
  const real = () => S.set.real && M.ear.on;
  const micBtn = () => `<button type="button" class="btn alt mic${real() ? ' on' : ''}" data-mic="1" aria-pressed="${real()}">${real() ? A.icon.mic : A.icon.hand}<span>${real() ? 'My real drum' : 'Screen drum'}</span></button>`;
  const SCR = {}; function show(k, keep) { if (tab === 'drum' && k !== 'drum') stopFree(); tab = SCR[k] ? k : 'path'; const y = view.scrollTop; view.innerHTML = SCR[tab](); head(); view.scrollTop = keep ? y : 0; if (tab === 'drum') startFree(); if (tab === 'path' && !keep) { const n = $('.stop.next', view); if (n && n.dataset.step[0] !== '0') n.closest('.grove').scrollIntoView({ block: 'center' }); } }
  SCR.path = () => { const d = dayPlan(), n = nextStop(); return `<section class="hero">${A.hero}<div class="band"><h1>${S.name ? `Hi ${esc(S.name)}!` : 'Bamboo Beats'}</h1><div class="bigbo">${bo('sing')}</div>${n ? `<button type="button" class="big" data-step="${n.id}">${A.icon.go}<span>${Object.keys(S.done).length ? 'Next' : 'Start'}: ${n.t}</span></button>` : `<button type="button" class="big" data-go="songs">${A.icon.go}<span>Path finished! Pick a song</span></button>`}</div></section>
    <div class="band"><section class="card row"><div><h2>${d.ok ? 'Warm-up done!' : 'Today\'s warm-up'}</h2><p>${d.ok ? 'A new one comes tomorrow. Play it again if you like.' : 'Three quick surprises to wake up your hands. 25 points!'}</p></div><button type="button" class="btn" data-daily="1">${A.icon.go}<span>Play</span></button></section>
    ${PATH.map((g, i) => `<section class="grove"><h2>${g.t}</h2><div class="cane">${g.stops.map((s, j) => { const o = open(s.id), k = own(s.id), x = n === s; return `<button type="button" class="stop${k ? ' ok' : ''}${x ? ' next' : ''}" ${o ? '' : 'data-shut="1"'} data-step="${s.id}" aria-label="${s.t}${k ? ', done' : o ? '' : ', locked'}"><span>${k ? A.sticker(s.st) : o ? `<b>${j + 1}</b>` : A.icon.lock}</span><em>${s.t}</em></button>`; }).join('')}</div></section>`).join('')}</div>`; };
  SCR.songs = () => `<div class="band"><h1>Songs</h1>${LEVEL.map((t, l) => l ? `<h2 class="sub">${t}</h2><div class="songs">${SONGS.filter(s => s.lv === l).map(s => { const o = songOpen(s); return `<button type="button" class="card song" ${o ? `data-song="${s.id}"` : 'data-shut="1"'}><span class="nts">${s.lines[0].slice(0, 5).map(x => A.note(x.n, { off: !o })).join('')}</span><b>${s.t}</b><small>${o ? s.note || (s.way ? 'Bo\'s way' : s.rhyme ? 'A little rhyme' : `${s.lines.flat().length} notes`) : 'Keep going on the path'}</small>${o ? stars(S.song[s.id] || 0) : A.icon.lock}</button>`; }).join('')}</div>` : '').join('')}<p class="note">This drum has no 4 and no 7. Songs marked "Bo's way" swap those notes for ones the drum has, so they sound a little different.</p></div>`;
  SCR.games = () => `<div class="band"><h1>Games</h1><div class="songs">${Object.entries(GAMES).map(([k, g], i) => `<button type="button" class="card gm" data-game="${k}">${A.sticker(`${A.HATS[i]}-${A.HOLDS[i % 5]}`)}<span><b>${g.t}</b><small>${g.d}</small><i class="pips">${[0, 1, 2, 3, 4].map(j => `<u class="${j < (S.game[k] || 0) ? 'ok' : ''}"></u>`).join('')}</i></span></button>`).join('')}</div></div>`;
  SCR.drum = () => `<div class="band free"><h1>Play anything!</h1><div class="freeg"><div class="dr">${A.drum(S.set.turned)}</div><div class="side"><p class="tape" id="tape" aria-live="off"></p><div class="acts"><button type="button" class="big" id="rec">${A.icon.rec}<span>Record</span></button>${micBtn()}</div><div class="mine">${S.mine.map((m, i) => `<div class="card row"><b>My song ${i + 1}</b><span class="acts"><button type="button" class="btn alt" data-mine="${i}">${A.icon.ear}<span>Listen</span></button><button type="button" class="ib" data-drop="${i}" aria-label="Remove my song ${i + 1}">${A.icon.x}</button></span></div>`).join('')}</div><p class="note">Every note goes well with every other note. You can't play a wrong one!</p></div></div></div>`;
  SCR.me = () => { const i = rank(S.pts), nx = RANKS[i + 1], n = Object.keys(S.stk).length; return `<div class="band"><h1>Me</h1><section class="card prof"><div class="pic">${bo()}</div><div class="pf"><label for="name">My name</label><input id="name" maxlength="14" autocomplete="off" placeholder="Type your name" value="${esc(S.name)}"><h2>${RANKS[i][1]}</h2><div class="meter" role="img" aria-label="Progress to next rank"><i style="width:${nx ? (S.pts - RANKS[i][0]) / (nx[0] - RANKS[i][0]) * 100 : 100}%"></i><b>${nx ? `${nx[0] - S.pts} points to ${nx[1]}` : 'Top rank!'}</b></div></div></section>
    <div class="nums">${[[S.hits, 'notes played'], [Object.values(S.song).filter(x => x).length, 'songs learned'], [n, 'stickers'], [S.days.length, 'days played']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <section class="card"><h2>My stickers</h2><p>Tap one to dress up as that Bo.</p><div class="stks">${FLAT.map(s => `<button type="button" data-stk="${s.st}" class="${S.stk[s.st] ? '' : 'no'}" aria-pressed="${S.av === s.st}" aria-label="${S.stk[s.st] ? A.stickerName(s.st) : 'Sticker to find'}">${A.sticker(s.st)}</button>`).join('')}</div></section>
    <section class="card row"><div><h2>For grown-ups</h2><p>Real drum set-up, progress, backup, voice and reset.</p></div><button type="button" class="btn alt" data-adult="1">${A.icon.lock}<span>Open</span></button></section></div>`; };

  // ---------- pop-ups ----------
  function pop(html, end) { dlg.innerHTML = `<div class="pop">${html}</div>`; dlgEnd = end || null; if (!dlg.open) dlg.showModal(); }
  const shut = () => { if (dlg.open) dlg.close(); }; dlg.addEventListener('close', () => { const f = dlgEnd; dlgEnd = null; f && f(); }); dlg.addEventListener('click', e => { if (e.target === dlg && !dlg.dataset.hold) shut(); }); dlg.addEventListener('cancel', e => { if (dlg.dataset.hold) e.preventDefault(); });
  const confetti = () => { if (CALM.matches) return; const d = document.createElement('div'); d.className = 'conf'; d.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${Object.values(M.COL)[i % 8]};animation-delay:${Math.random() * .6}s;--x:${Math.random() * 120 - 60}px"></i>`).join(''); (dlg.open ? dlg : document.body).append(d); setTimeout(() => d.remove(), 3400); };
  function award({ title, pts, st, got, end, again, line }) {
    const a = rank(S.pts), isNew = st && !S.stk[st]; S.pts += pts; if (st) S.stk[st] = 1; const b = rank(S.pts); save(); head(); jingle(1);
    pop(`<h2>${title}</h2>${st ? `<div class="reveal">${A.sticker(st)}</div><p>${isNew ? 'New sticker' : 'Your sticker'}: <b>${A.stickerName(st)}</b></p>` : got ? `<div class="reveal wide">${stars(got)}</div>` : `<div class="reveal">${A.panda('party', 'drum', 'sing')}</div>`}${line ? `<p>${line}</p>` : ''}<p class="plus">${A.star}<b>+${pts}</b> points</p>${b > a ? `<p class="up">You are now a <b>${RANKS[b][1]}</b>!</p>` : ''}<div class="acts"><button type="button" class="big" data-shut2="1">${A.icon.ok}<span>Yay!</span></button>${again ? `<button type="button" class="btn alt" id="again">${A.icon.again}<span>Again</span></button>` : ''}</div>`, end);
    if (again) $('#again').onclick = () => { dlgEnd = null; shut(); again(); }; confetti(); setTimeout(() => speak(`${title} ${isNew ? 'You got a new sticker!' : ''}`), 500);
  }

  // ---------- drum on screen ----------
  let onNote = null;
  const tg = (n, el = play.hidden ? view : play) => $(`.tg[data-n="${n}"]`, el), flash = (n, cls = 'on', ms = 260) => { const t = tg(n); if (!t) return; t.classList.remove(cls); void t.getBoundingClientRect(); t.classList.add(cls); setTimeout(() => t.classList.remove(cls), ms); };
  const glow = n => { $$('.tg.glow').forEach(t => t.classList.remove('glow')); if (n) tg(n)?.classList.add('glow'); };
  function strikeNow(n, byEar) { S.hits++; if (!byEar) M.strike(n, 0, .5, null, pitch()); flash(n); onNote && onNote(n, performance.now() - (byEar ? 110 : 0)); }
  // Touch events, not pointer events: the browser cancels those for every finger when a resting hand slides (see shared/touch/press.js).
  let hitAt = -9999; const TOUCH = 'ontouchstart' in window, hitOn = x => { const t = x && x.closest && x.closest('.tg'); if (!t || t.closest('dialog') || t.closest('.show')) return false; hitAt = performance.now(); strikeNow(t.dataset.n); return true; };
  if (TOUCH) document.addEventListener('touchstart', e => { let any = false; for (const t of e.changedTouches) any = hitOn(t.target) || any; if (any && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointerdown', e => { if (TOUCH && e.pointerType === 'touch') return; if (hitOn(e.target)) e.preventDefault(); });
  document.addEventListener('click', e => { if (e.detail && performance.now() - hitAt > 700) hitOn(e.target); });
  document.addEventListener('keydown', e => { if (dlg.open || /INPUT/.test(e.target.tagName) || e.repeat) return; const t = e.target.closest && e.target.closest('.tg'), k = t && (e.key === 'Enter' || e.key === ' ') ? t.dataset.n : { 1: '1', 2: '2', 3: '3', 5: '5', 6: '6', 8: '8', q: 'a', w: 'b' }[e.key]; if (k && $('.drum:not(.show .drum)', play.hidden ? view : play)) { e.preventDefault(); strikeNow(k); } });
  M.ear.hit = n => { if (!dlg.open) strikeNow(n, true); };

  // ---------- real drum set-up ----------
  const NOMIC = 'The microphone is not available here. You can still play the real drum along with the screen, or tap the screen drum.';
  async function micOn(end) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { pop(`<h2>No microphone</h2><p>${NOMIC}</p><div class="acts"><button type="button" class="big" data-shut2="1"><span>Okay</span></button></div>`, end); return; }
    try { await M.ear.start(); } catch (e) { S.set.real = false; save(); pop(`<h2>No microphone</h2><p>${NOMIC}</p><div class="acts"><button type="button" class="big" data-shut2="1"><span>Okay</span></button></div>`, end); return; }
    if (S.tune) { M.ear.tune = S.tune; S.set.real = true; save(); end && end(); return; } learnDrum(end);
  }
  function askMic(end) { if (S.tune) return micOn(end); hush(); pop(`<h2>Play your real drum!</h2><div class="reveal sm">${A.panda('phones', 'drum')}</div><p>Bo can listen to your own tongue drum. A grown-up needs to say yes to the microphone.</p><p class="note">The sound is only listened to on this device. It is never recorded, saved or sent.</p><div class="acts"><button type="button" class="big" id="my">${A.icon.mic}<span>Listen to my drum</span></button><button type="button" class="btn alt" data-shut2="1"><span>Not now</span></button></div>`, end); $('#my').onclick = () => { dlgEnd = null; micOn(end); }; }
  async function learnDrum(end) {                                 // hear each tongue once and remember its exact pitch
    const got = {}; let scale = 1, stop = false; dlg.dataset.hold = 1; const done = ok => { stop = true; delete dlg.dataset.hold; M.ear.cancel(); if (!ok) { S.set.real = !!S.tune; if (!S.tune) M.ear.stop(); } shut(); };
    pop(`<h2>Say hello to your drum</h2><p id="lm">Hit the glowing tongue once and let it ring.</p><div class="show">${A.drum(true)}</div><div class="acts"><button type="button" class="btn alt" id="lr">${A.icon.again}<span>Start again</span></button><button type="button" class="btn alt" id="lx"><span>Stop</span></button></div>`, () => { delete dlg.dataset.hold; end && end(); });
    $('#lx').onclick = () => done(false); $('#lr').onclick = () => { stop = true; M.ear.cancel(); dlgEnd = null; learnDrum(end); }; await speak('Hit the glowing tongue once, and let it ring.');
    for (const n of M.ORDER) {
      for (; !stop;) {
        $$('.show .tg').forEach(t => t.classList.toggle('glow', t.dataset.n === n)); const f0 = M.hz(n) * scale, first = n === 'a', r = await M.ear.probe(first ? 180 : f0 * .955, first ? 1000 : f0 * 1.045); if (stop) return;
        if (first) scale = r / M.hz('a'); else if (r <= got[M.ORDER[M.ORDER.indexOf(n) - 1]] * 1.04) { $('#lm').textContent = 'Hmm, that sounded like the one before. Try the glowing one again.'; continue; }
        got[n] = r; $(`.show .tg[data-n="${n}"]`).classList.add('good'); $('#lm').textContent = `Got it! ${M.ORDER.indexOf(n) + 1} of 8.`; await wait(350); break;
      }
      if (stop) return;
    }
    S.tune = got; M.ear.tune = got; S.set.real = true; save(); jingle(1); done(true);
  }

  // ---------- activity player ----------
  const CHEER = ['Great playing!', 'Lovely!', 'You did it!', 'Super sound!', 'Bravo!', 'Beautiful!'];
  function leave() { if (!run) return; run.dead = 1; run.stop && run.stop(); run = null; onNote = null; hush(); play.hidden = true; play.innerHTML = ''; $('#app').inert = false; save(); show(tab, true); }
  function start(o) {
    stopFree(); run = { i: 0, miss: 0, ...o }; play.hidden = false; $('#app').inert = true; if (S.set.real && !M.ear.on && S.tune) M.ear.start().then(() => { M.ear.tune = S.tune; mic(); }).catch(() => { });
    play.innerHTML = `<header><button type="button" class="ib" data-x="1" aria-label="Close">${A.icon.x}</button><div class="dots" role="img" aria-label="Progress">${o.tasks.map(() => '<i></i>').join('')}</div>${micBtn()}<button type="button" class="ib" data-rep="1" aria-label="Say it again">${A.icon.say}</button></header><main></main>`; step();
  }
  const mic = () => { const b = $('.mic', play.hidden ? view : play); if (b) b.outerHTML = micBtn(); };
  function step() {
    const me = run, t = me.tasks[me.i]; me.stop && me.stop(); me.stop = null; onNote = null; let over = false, live = true; const mine = me.tok = {}; const ok = () => run === me && me.tok === mine;
    $$('.dots i', play).forEach((d, i) => d.className = i < me.i ? 'ok' : i === me.i ? 'now' : ''); const big = !['say', 'hilo', 'guess'].includes(t.k) || t.turned;
    $('main', play).innerHTML = `<div class="coach"><div class="face">${bo()}</div><div class="talk"><p id="msg" aria-live="polite">${esc(t.text)}</p></div></div><div class="score" id="sc"></div><div class="dr">${big ? A.drum(t.turned || S.set.turned) : ''}</div><footer></footer>`; me.said = t.text; const said = speak(t.text), ft = $('footer', play), sc = $('#sc');
    const api = {
      ok, sc, said, me, msg(x, c) { $('#msg').textContent = x; $('.talk', play).className = 'talk ' + (c || ''); me.said = x; }, tell(x, c) { api.msg(x, c); return speak(x); },
      tools(l) { ft.innerHTML = l.map(([k, i, x]) => `<button type="button" class="btn alt" id="t-${k}">${A.icon[i]}<span>${x}</span></button>`).join(''); l.forEach(([k, , , f]) => $('#t-' + k).onclick = () => !over && f()); },
      win(x, slow) { if (over || !ok()) return; over = true; onNote = null; glow(); const c = x || any(CHEER); api.msg(c, 'yes'); $('.face', play).innerHTML = `<span class="hop">${bo('sing')}</span>`; setTimeout(() => { if (ok()) { jingle(); speak(c); } }, 450); api.next(slow ? 0 : 2300); },
      next(ms) { const go = () => { if (!ok()) return; me.tok = null; me.i++; if (me.i < me.tasks.length) step(); else { const f = me.end; leave(); f.call(me); } }; ft.innerHTML = `<button type="button" class="big nxt">${A.icon.go}<span>${me.i < me.tasks.length - 1 ? 'Next' : 'Finish'}</span></button>`; ft.firstChild.onclick = go; if (ms) setTimeout(go, ms); },
      async playSeq(l, bpm, each) { const tm = [], u = 60 / bpm; let at = .15; M.ear.hush(120000); me.stop = () => tm.forEach(clearTimeout); l.forEach((x, i) => { const w = at; tm.push(setTimeout(() => { if (!ok()) return; hit(x.n, 0, .45); flash(x.n, 'on', Math.max(160, x.b * u * 700)); each && each(i); }, w * 1000)); at += x.b * u; }); await new Promise(r => tm.push(setTimeout(r, at * 1000))); if (S.set.real) await wait(500); M.ear.open(); }
    };
    KIND[t.k](t, api);
  }
  const row = (l, o = {}) => `<div class="nr">${l.map((x, i) => `<span class="n" data-i="${i}" style="--b:${x.b}">${A.note(x.n, { hide: o.hide, off: o.off })}${x.w && x.w.trim() ? `<em>${esc(x.w)}</em>` : ''}</span>`).join('')}</div>`;
  const mark = (el, i, c) => { const e = $(`.nr:first-child [data-i="${i}"]`, el); e && e.classList.add(c); if (e && c === 'cur') { $$('.cur', el).forEach(x => x !== e && x.classList.remove('cur')); } };
  const near = (g, n) => { const o = M.ORDER; return o.indexOf(g) < o.indexOf(n) ? 'A bit higher!' : 'A bit lower!'; };
  const KIND = {
    async say(t, api) {
      api.sc.innerHTML = t.pic ? `<div class="pic2 ${t.pic}">${t.pic === 'bounce' ? `<svg viewBox="0 0 200 140" aria-hidden="true"><path d="M20 126Q100 100 180 126" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/><g class="ml"><path d="M150 10L108 92" stroke="#8A5A34" stroke-width="8" stroke-linecap="round"/><circle cx="104" cy="98" r="14" fill="#2B2233"/></g><path d="M60 80q8 -18 20 -4M136 88q8 -14 18 0" stroke="#FFC93C" stroke-width="5" fill="none" stroke-linecap="round"/></svg>` : bo('sing')}</div>` : t.turned ? '' : t.play ? `<div class="nr">${t.play.map(n => `<span class="n big1">${A.note(n)}</span>`).join('')}</div>` : `<div class="pic2">${bo('sing')}</div>`;
      api.next(); if (t.play) { await api.said; if (!api.ok()) return; for (const n of [...t.play, ...t.play]) { if (!api.ok()) return; hit(n); await wait(650); } }
      if (t.pic === 'beat') { await api.said; for (let i = 0; i < 8 && api.ok(); i++) { hit('1'); await wait(750); } }
    },
    free(t, api) { let n = 0; const p = () => api.sc.innerHTML = `<div class="pill">${Array.from({ length: t.n }, (_, i) => `<i class="${i < n ? 'ok' : ''}"></i>`).join('')}</div>`; p(); onNote = () => { n++; p(); if (n >= t.n) setTimeout(() => api.win(), 500); }; },
    find(t, api) {
      let i = 0, bad = 0; const ask = () => { const n = t.list[i]; bad = 0; glow(); api.sc.innerHTML = `<div class="nr">${`<span class="n big1">${A.note(n)}</span>`}</div><p class="cnt">${i + 1} of ${t.list.length}</p>`; api.msg(`Play ${M.say(n)}!`); return speak(`Play ${M.say(n)}!`); }; api.said.then(() => { if (api.ok()) ask(); }); $('#sc').innerHTML = `<div class="nr"><span class="n big1">${A.note(t.list[0])}</span></div>`;
      onNote = n => { const g = t.list[i]; if (n === g) { flash(n, 'good', 500); i++; if (i >= t.list.length) return setTimeout(() => api.win('You found them all!'), 500); setTimeout(() => api.ok() && ask(), 650); } else { bad++; flash(n, 'bad', 400); api.msg(`That was ${M.say(n)}. Look for ${M.say(g)}.`, 'try'); if (bad > 1) glow(g); } };
      api.tools([['h', 'hint', 'Help me', () => glow(t.list[i])]]);
    },
    async seq(t, api) {
      const L = t.notes, lines = t.lines || [L], bpm = t.id ? song(t.id).bpm : 84; let i = 0, li = 0, base = 0, bad = 0, demo = !t.whole && (t.echo || t.id), help = t.help !== 0 && !t.echo, busy2 = true, miss = 0;
      const draw = () => { api.sc.innerHTML = row(lines[li], { hide: t.echo, off: 1 }) + (lines[li + 1] ? `<div class="nextl">${row(lines[li + 1], { off: 1 })}</div>` : ''); };
      const cur = () => { mark(api.sc, i - base, 'cur'); glow(help || bad > 1 ? L[i].n : null); };
      const hear = async () => { busy2 = true; glow(); $$('.cur', api.sc).forEach(x => x.classList.remove('cur')); api.msg(t.echo ? 'Listen...' : 'Listen first...'); const l = t.whole ? lines[li] : L; await api.playSeq(l, bpm, k => mark(api.sc, k, 'cur')); if (!api.ok()) return; await api.tell(t.echo ? 'Your turn!' : 'Now you!'); if (!api.ok()) return; busy2 = false; cur(); };
      draw(); const go = () => { busy2 = false; cur(); };
      onNote = n => {
        if (busy2) return; const g = L[i].n;
        if (n === g) { mark(api.sc, i - base, 'ok'); const e = $(`.nr:first-child [data-i="${i - base}"] svg`, api.sc); if (e) e.outerHTML = A.note(g); flash(n, 'good', 300); bad = 0; i++; if (i >= L.length) { api.stats = { miss, n: L.length }; return setTimeout(() => { if (!api.ok()) return; if (t.whole) { const v = t.help ? 1 : 2; S.song[t.id] = Math.max(S.song[t.id] || 0, v); save(); api.win(`You played ${song(t.id).t}!`); } else api.win(); }, 450); } if (i - base >= lines[li].length) { base += lines[li].length; li++; setTimeout(() => { if (api.ok()) { draw(); cur(); } }, 250); } else cur(); }
        else { bad++; miss++; flash(n, 'bad', 400); api.msg(t.echo ? near(n, g) : `That was ${M.say(n)}. ${near(n, g)}`, 'try'); if (bad > 1) cur(); }
      };
      api.tools([['l', 'ear', 'Listen', () => !busy2 && hear()], ['h', 'hint', 'Help me', () => { if (!busy2) { bad = 2; cur(); } }]]); await api.said; if (!api.ok()) return; if (demo) hear(); else go();
    },
    async listen(t, api) {
      const s = song(t.id); let li = 0, base = 0; const draw = () => api.sc.innerHTML = row(s.lines[li]) + (s.lines[li + 1] ? `<div class="nextl">${row(s.lines[li + 1])}</div>` : ''); draw(); api.next(); $('.nxt span', play).textContent = 'I\'m ready'; await api.said; if (!api.ok()) return;
      await api.playSeq(s.lines.flat(), s.bpm, i => { while (i - base >= s.lines[li].length) { base += s.lines[li].length; li++; draw(); } mark(api.sc, i - base, 'cur'); });
    },
    async beat(t, api) {
      let tries = 0; const go = async () => {
        tries++; const iv = 60000 / t.bpm, hits = []; api.sc.innerHTML = `<div class="pill">${Array.from({ length: t.n }, () => '<i></i>').join('')}</div>`; const ps = $$('.pill i', api.sc), t0 = performance.now() + 500, tm = []; api.me.stop = () => tm.forEach(clearTimeout);
        for (let i = 0; i < t.n + 4; i++) tm.push(setTimeout(() => { if (!api.ok()) return; M.click(0, i % 4 === 0); const f = $('.face', play); f.classList.remove('stomp'); void f.offsetWidth; f.classList.add('stomp'); if (i < 4) api.msg(['One', 'Two', 'Ready', 'Go!'][i]); else if (i === 4) api.msg('Tap, tap, tap, tap!'); if (i > 3) ps[i - 4].classList.add('now'); }, 500 + i * iv));
        onNote = (_, at) => { const k = Math.round((at - t0) / iv) - 4, off = Math.abs((at - t0) / iv - Math.round((at - t0) / iv)); if (k >= 0 && k < t.n && off < .36 && !hits[k]) { hits[k] = 1; ps[k].classList.add('ok'); } };
        await new Promise(r => tm.push(setTimeout(r, 500 + (t.n + 3.6) * iv))); if (!api.ok()) return; onNote = null; const n = hits.filter(Boolean).length; if (n >= t.n * .6) return api.win(n >= t.n * .9 ? 'Perfect panda steps!' : 'Nice and steady!'); if (tries > 1) return api.win('Good try! Beats get easier every day.'); await api.tell('Nearly! Listen to the clicks and tap with them.', 'try'); if (api.ok()) go();
      }; await api.said; if (api.ok()) go();
    },
    async rhythm(t, api) {
      const P = t.pat, U = 420; let at = [], bad = 0, off = true; const draw = k => api.sc.innerHTML = `<div class="rh">${P.map((b, i) => `<i style="--b:${b}" class="${i < k ? 'ok' : ''}"></i>`).join('')}</div>`; draw(0);
      const hear = async () => { off = true; api.msg('Listen...'); await api.playSeq(P.map(b => ({ n: '1', b })), 60000 / U, i => draw(i + 1)); if (!api.ok()) return; draw(0); await api.tell('Your turn!'); if (!api.ok()) return; at = []; off = false; };
      onNote = (_, m) => { if (off) return; at.push(m); draw(at.length); if (at.length < P.length) return; off = true; const g = at.slice(1).map((x, i) => x - at[i]), sh = g.filter((_, i) => P[i] === 1), lo = g.filter((_, i) => P[i] === 2); const good = sh.length && lo.length ? Math.min(...lo) > Math.max(...sh) * 1.2 : Math.max(...g) < Math.min(...g) * 2; if (good || ++bad > 2) setTimeout(() => api.win(good ? null : 'Good listening! We will try more of these.'), 500); else setTimeout(async () => { if (!api.ok()) return; await api.tell(sh.length && lo.length ? 'Make the long one longer. Listen again!' : 'Keep them all the same. Listen again!', 'try'); if (api.ok()) hear(); }, 500); };
      api.tools([['l', 'ear', 'Listen', () => !off && hear()]]); await api.said; if (api.ok()) hear();
    },
    async hilo(t, api) {
      const O = M.ORDER, w = (O.indexOf(t.a) > O.indexOf(t.b)) === t.hi ? 0 : 1, q = `Which note was ${t.hi ? 'high, like a bird' : 'low, like a bear'}? The first, or the second?`; let ready = false; api.msg('Listen to two notes...');
      api.sc.innerHTML = `<div class="two">${['First', 'Second'].map((x, i) => `<button type="button" class="card" data-i="${i}">${A.panda(['straw', 'rain'][i], 'drum')}<b>${x}</b></button>`).join('')}</div>`; const bs = $$('.two button', api.sc);
      const hear = async () => { for (let i = 0; i < 2; i++) { if (!api.ok()) return; bs[i].classList.add('sing'); hit([t.a, t.b][i]); await wait(950); bs[i].classList.remove('sing'); } if (api.ok()) { ready = true; api.tell(q); } };
      bs.forEach((b, i) => b.onclick = () => { if (!ready) return; if (i === w) { b.classList.add('ok'); ready = false; api.win(t.hi ? 'Yes, high like a bird!' : 'Yes, low like a bear!'); } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); api.msg('Listen once more!', 'try'); ready = false; setTimeout(hear, 500); } });
      api.tools([['l', 'ear', 'Listen', () => ready && hear()]]); await wait(300); hear();
    },
    async guess(t, api) {
      const s = song(t.id), l = s.lines.flat().slice(0, 9); api.sc.innerHTML = `<div class="two three">${t.opts.map((o, i) => `<button type="button" class="card" data-i="${i}">${A.sticker(`${A.HATS[i * 2]}-${A.HOLDS[i]}`)}<b>${o.t}</b></button>`).join('')}</div>`; let ready = false; const hear = async () => { ready = false; await api.playSeq(l, s.bpm); ready = true; };
      $$('.two button', api.sc).forEach((b, i) => b.onclick = () => { const o = t.opts[i]; if (o.id === t.id) { b.classList.add('ok'); api.win(`Yes! ${o.t}!`); } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); api.tell(`Not ${o.t}. Listen again!`, 'try').then(() => api.ok() && ready && hear()); } });
      api.tools([['l', 'ear', 'Listen', () => ready && hear()]]); await api.said; if (!api.ok()) return; await hear(); if (api.ok()) speak(t.opts.map(o => o.t).join(', or, ') + '?');
    },
    async along(t, api) {
      const s = song(t.id), L = s.lines.flat(); let slow = t.slow ?? true; const go = async () => {
        const iv = 60000 / (s.bpm * (slow ? .68 : 1)), tm = [], got = []; api.me.stop = () => tm.forEach(clearTimeout); let li = 0, base = 0; const draw = () => api.sc.innerHTML = row(s.lines[li], { off: 1 }) + (s.lines[li + 1] ? `<div class="nextl">${row(s.lines[li + 1], { off: 1 })}</div>` : ''); draw();
        api.tools([['s', 'again', slow ? 'Faster' : 'Slower', () => { api.me.stop(); slow = !slow; go(); }]]); const t0 = performance.now() + 400 + 4 * iv; let at = 0; const times = L.map(x => { const w = t0 + at * iv; at += x.b; return w; }), tot = Math.ceil(at);
        for (let i = -4; i < tot; i++) tm.push(setTimeout(() => { if (!api.ok()) return; M.click(0, (i + 400) % 4 === 0); if (i < 0) api.msg(['One', 'Two', 'Ready', 'Go!'][i + 4]); }, t0 + i * iv - performance.now()));
        L.forEach((x, i) => { const lead = Math.min(iv, i ? L[i - 1].b * iv : iv); tm.push(setTimeout(() => { if (!api.ok()) return; while (i - base >= s.lines[li].length) { base += s.lines[li].length; li++; draw(); } mark(api.sc, i - base, 'cur'); glow(x.n); const g = $('.rg', tg(x.n)); if (!CALM.matches) g.animate([{ r: '74px', opacity: 0 }, { opacity: 1, offset: .3 }, { r: '34px', opacity: 1 }], { duration: lead, easing: 'linear' }); }, times[i] - lead - performance.now())); });
        onNote = (n, m) => { let b = -1, d = iv * .45; times.forEach((w, i) => { if (!got[i] && L[i].n === n && Math.abs(w - m) < d) { d = Math.abs(w - m); b = i; } }); if (b >= 0) { got[b] = 1; if (b >= base) mark(api.sc, b - base, 'ok'); flash(n, 'good', 300); } };
        await new Promise(r => tm.push(setTimeout(r, t0 + (at + .5) * iv - performance.now()))); if (!api.ok()) return; onNote = null; const k = got.filter(Boolean).length / L.length; if (k >= .7) { S.song[t.id] = 3; save(); } api.win(k >= .7 ? 'You kept the beat all the way!' : k >= .35 ? 'Good playing! The beat is getting closer.' : 'Good try! Play it slowly a few more times.', 1);
      }; await api.said; if (api.ok()) go();
    }
  };

  // ---------- free play ----------
  let freeOn = false; const stopFree = () => { if (freeOn) { freeOn = false; onNote = null; rec = null; } };
  function startFree() { freeOn = true; rec = null; const tape = []; onNote = (n, at) => { tape.push(n); const e = $('#tape'); if (e) e.innerHTML = tape.slice(-9).map(x => A.note(x)).join(''); if (rec) { rec.push([n, Math.round(at)]); if (rec.length >= 80) stopRec(); } }; }
  function stopRec() { const r = rec; rec = null; if (r && r.length > 1) { S.mine.unshift(r.map(([n, t]) => [n, t - r[0][1]])); S.mine = S.mine.slice(0, 5); S.pts += 5; save(); } if (tab === 'drum' && play.hidden) show('drum', true); }
  function replay(m) { M.ear.hush(m[m.length - 1][1] + 900); m.forEach(([n, t]) => setTimeout(() => { M.strike(n, 0, .5, null, pitch()); if (tab === 'drum') flash(n); }, t)); }

  // ---------- where the buttons lead ----------
  const stop = id => { const s = FLAT.find(x => x.id === id), g = PATH[+id[0]]; start({ tasks: s.f(), end() { const first = !own(id); S.done[id] = (S.done[id] || 0) + 1; const full = first && g.stops.every(x => own(x.id)); save(); show('path'); award({ title: full ? `${g.t}: all done!` : `${s.t}: done!`, pts: first ? full ? 60 : 30 : 10, st: s.st, end: () => show('path'), again: () => stop(id) }); } }); };
  const daily = () => start({ tasks: N.daily(), end() { const f = !S.daily.ok; S.daily.ok = 1; save(); award({ title: 'Your hands are awake!', pts: f ? 25 : 5, end: () => show('path', true) }); } });
  const game = k => { const l = Math.min(5, (S.game[k] || 0) + 1); start({ tasks: GAMES[k].f(l), end() { S.game[k] = Math.max(S.game[k] || 0, l); save(); award({ title: `${GAMES[k].t}, level ${l}: done!`, pts: 12, end: () => show('games', true), again: () => game(k) }); } }); };
  function songMenu(id) {
    const s = song(id), n = S.song[id] || 0; hush(); pop(`<h2>${s.t}</h2>${stars(n)}${s.way ? '<p class="note">Bo\'s way: this drum has no 4 or 7, so a few notes are swapped.</p>' : ''}<div class="menu">${[['listen', 'ear', 'Listen'], ['learn', 'song', 'Learn it bit by bit'], ['whole', 'drum', 'Play it all', 1], ['heart', 'game', 'Without the glow', 2], ['along', 'path', 'With the beat', 3]].map(([k, i, t, st]) => `<button type="button" class="btn alt" data-do="${k}">${A.icon[i]}<span>${t}</span>${st ? `<i class="${n >= st ? '' : 'off'}">${A.star}</i>` : ''}</button>`).join('')}</div><div class="acts"><button type="button" class="link" data-shut2="1">Back</button></div>`);
    $$('[data-do]', dlg).forEach(b => b.onclick = () => { const k = b.dataset.do, was = S.song[id] || 0; shut(); start({ tasks: { listen: () => [N.listen(id)], learn: () => N.learn(id), whole: () => [N.whole(id, 1)], heart: () => [N.whole(id, 0)], along: () => [N.along(id)] }[k](), end() { const now = S.song[id] || 0; save(); if (k === 'listen') return songMenu(id); award({ title: now > was ? `${s.t}: ${now} ${now > 1 ? 'stars' : 'star'}!` : `${s.t}: lovely!`, pts: now > was ? 20 : 8, got: now || null, end: () => show('songs', true), again: () => songMenu(id) }); } }); });
  }
  function gate() { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); pop(`<h2>Grown-ups only</h2><form id="gf"><label for="ga">What is ${a} × ${b}?</label><input id="ga" inputmode="numeric" autocomplete="off"><div class="acts"><button class="big"><span>Open</span></button><button type="button" class="btn alt" data-shut2="1"><span>Back</span></button></div></form>`); $('#gf').onsubmit = e => { e.preventDefault(); if (+$('#ga').value === a * b) adult(); else { $('#ga').value = ''; $('#ga').placeholder = 'Not quite, try again'; } }; }
  function adult() {
    pop(`<h2>Grown-ups</h2><h3>Real drum</h3><p class="note">The front tongue should say 1. Going round to the left: 2, 5, high 1, low 5 at the back, 6, 3, low 6. If your drum is laid out differently, the lights will point to the wrong tongues.</p><div class="acts"><button type="button" class="btn alt" id="s-mic">${A.icon.mic}<span>${S.tune ? 'Teach Bo my drum again' : 'Teach Bo my drum'}</span></button></div><label class="tg2"><input type="checkbox" id="s-turned" ${S.set.turned ? 'checked' : ''}><span>Turn the numbers to face outside, like on the real drum</span></label><h3>Progress</h3><ul class="skill">${PATH.map(g => { const c = g.stops.filter(x => own(x.id)).length; return `<li><span>${g.skill}</span><b>${c}/5</b></li>`; }).join('')}</ul><label class="tg2"><input type="checkbox" id="s-voice" ${S.set.voice ? 'checked' : ''}><span>Read everything out loud</span></label><label class="tg2"><input type="checkbox" id="s-all" ${S.set.all ? 'checked' : ''}><span>Unlock every stop and song</span></label><p class="note">${cloud ? 'Progress is saved to your Claude account.' : 'Progress is saved in this browser only.'}</p>${Backup.html()}<div class="acts"><button type="button" class="big" data-shut2="1"><span>Done</span></button><button type="button" class="btn alt" id="s-reset"><span>Start over</span></button></div>`, () => show(tab, true));
    for (const k of ['voice', 'all', 'turned']) $('#s-' + k).onchange = e => { S.set[k] = e.target.checked; save(); head(); }; $('#s-mic').onclick = async () => { dlgEnd = null; S.tune = null; await micOn(() => show(tab, true)); };
    backup(); $('#s-reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const f = fresh(); f.ep = (S.ep || 0) + 1; f.set = { ...S.set, all: false }; f.tune = S.tune; S = f; save(); shut(); show('path'); } else { b.dataset.sure = 1; b.firstChild.textContent = 'Erase all points and stickers?'; } };
  }
  const backup = () => Backup.wire(dlg, { id: 'bamboo-beats', get: () => S, fresh, sum: d => `${d.name || 'No name'}, ${d.pts || 0} points, ${Object.keys(d.stk || {}).length} sticker${Object.keys(d.stk || {}).length === 1 ? '' : 's'}`, put(d) { const ep = Math.max(S.ep || 0, d.ep || 0) + 1; S = fill(d); S.ep = ep; S.set.met = true; save(); if (cloud) { shut(); show('path'); } else location.reload(); } });
  function hello() { pop(`<h2>Hello, little drummer!</h2><div class="reveal sm">${A.panda('straw', 'drum', 'sing')}</div><form id="hf"><label for="hname">What is your name?</label><input id="hname" maxlength="14" autocomplete="off" value="${esc(S.name)}"><label class="tg2"><input type="checkbox" id="hv" ${S.set.voice ? 'checked' : ''}><span>Read to me out loud</span></label><div class="acts"><button class="big">${A.icon.go}<span>Let's play</span></button><button type="button" class="btn alt" id="hr2"><span>I have a backup</span></button></div></form>`, () => { S.set.met = true; save(); show('path'); }); $('#hr2').onclick = () => { pop(`<h2>Welcome back!</h2><p>For grown-ups: choose the backup file you saved from this game.</p>${Backup.html(true)}<div class="acts"><button type="button" class="btn alt" id="hb"><span>Back</span></button></div>`); backup(); $('#hb').onclick = hello; }; $('#hf').onsubmit = e => { e.preventDefault(); S.name = $('#hname').value.trim(); S.set.voice = $('#hv').checked; shut(); speak(`Hello ${S.name}! Tap the red button to start.`); }; }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) { hush(); return show(d.go); } if (d.shut) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); return speak('This one is still locked. Follow the bamboo path!'); }
    if (d.step) return stop(d.step); if (d.daily) return daily(); if (d.song) return songMenu(d.song); if (d.game) return game(d.game); if (d.adult) return gate(); if (d.shut2) return shut(); if (d.x) return leave(); if (d.rep) return run && speak(run.said, true);
    if (d.mic) { if (real()) { S.set.real = false; M.ear.stop(); save(); mic(); } else askMic(() => mic()); return; }
    if (d.stk) { if (!S.stk[d.stk]) return speak('Finish more stops to win this one!'); S.av = d.stk; save(); show('me', true); return speak(A.stickerName(d.stk)); }
    if (d.mine) return replay(S.mine[+d.mine]); if (d.drop) { S.mine.splice(+d.drop, 1); save(); return show('drum', true); }
    if (b.id === 'rec') { if (rec) return stopRec(); rec = []; b.innerHTML = `${A.icon.ok}<span>Stop</span>`; b.classList.add('on'); return; }
    if (b.id === 'voice') { S.set.voice = !S.set.voice; if (!S.set.voice) hush(); else speak('I will read to you.'); save(); head(); } if (b.id === 'me') show('me');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && run && !dlg.open) leave(); });
  view.addEventListener('input', e => { if (e.target.id === 'name') { S.name = e.target.value.trim(); save(); $('#hn').textContent = S.name || 'Hello!'; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); M.ear.stop(); clearTimeout(timer); push(); } else { if (S.set.real && S.tune && (run || tab === 'drum')) M.ear.start().then(mic).catch(() => { }); mic(); } });

  const boot = d => { show(d && d.tab || 'path'); if (!S.set.met) hello(); }, hot = window.claude && window.claude.hot; hot && hot.snapshot && hot.snapshot(() => ({ tab })); hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
  if (window.claude && claude.use) {
    claude.use('tts').then(t => tts = t).catch(() => { });
    Promise.all([claude.use('db'), claude.use('user')]).then(async ([db, user]) => {
      if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/progress`); let snap;
      for (let k = 0; ; k++) { try { snap = await doc.get(); if (!snap.exists && snap.metadata && snap.metadata.fromCache) throw Error('cache'); break; } catch (e) { if (k > 4) return; await wait(3000 * (k + 1)); } }
      if (snap.exists) { const met = S.set.met; S = merge(S, fill(JSON.parse(JSON.stringify(snap.data())))); if (!met && S.set.met && $('#hf', dlg)) { dlgEnd = null; shut(); } if (!run && !dlg.open) show(tab, true); else head(); } cloud = doc; if (S.set.met) save();
    }).catch(() => { });
  }
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__t = { get S() { return S; }, get run() { return run; }, stop, game, daily, songMenu, show, FLAT };   // hook for the browser tests
}
