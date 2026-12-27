// Plays recorded speech, so the games sound the same on every device and work offline.
// voice/index.json: { packs: [{ f: file, mb }], i: { "normal text": [pack, start, length] } }. A pack is many small mp3s joined together.
// Voice.can(text) says straight away if every part of the text is recorded and loaded. If not, the game uses the device's own voice.
{
  const here = document.currentScript, mic = here && here.dataset.mic !== undefined, KEY = 'voice:' + location.pathname.replace(/[^/]*$/, '');
  const norm = t => t.toLowerCase().replace(/[“”"]/g, '').replace(/[‘’]/g, '\'').replace(/\s+/g, ' ').replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  const split = t => (t.match(/[^.!?]+[.!?]*["”]?\s*/g) || []).map(x => x.trim()).filter(x => /[a-z0-9]/i.test(x));
  let index = null, packs = [], ac = null, src = null, turn = 0, done = null;

  const has = t => { const e = index.i[norm(t)]; return e && packs[e[0]] ? e : null; };
  function find(t) {                                               // whole text, then sentence by sentence, then the longest recorded pieces
    if (!index || !t) return null; const all = has(t); if (all) return [all]; const out = [];
    for (let s of split(t)) {
      if (/^hello .+!$/i.test(s) && !has(s)) s = 'Hello!'; const e = has(s); if (e) { out.push(e); continue; }
      const w = s.split(/\s+/); for (let a = 0; a < w.length;) { let b = w.length, x = null; for (; b > a; b--) if ((x = has(w.slice(a, b).join(' ')))) break; if (!x) return null; out.push(x); a = b; }
    }
    return out.length ? out : null;
  }
  const ctx = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); if (!mic && navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { } } return ac; };
  const clip = async ([p, a, n]) => { const b = await packs[p].slice(a, a + n).arrayBuffer(); return new Promise((ok, no) => ac.decodeAudioData(b, ok, no)); };
  function stop() { turn++; if (src) { src.onended = null; try { src.stop(); } catch (e) { } src = null; } if (done) { const d = done; done = null; d(true); } }
  function say(t) {                                                // resolves true when finished or stopped, false if it could not play
    stop(); const l = find(t); if (!l) return Promise.resolve(false); const id = turn;
    return new Promise(res => {
      done = res; const end = v => { if (id === turn) { done = null; res(v); } };
      (async () => {
        const c = ctx(); if (c.state !== 'running') await Promise.race([c.resume(), new Promise(r => setTimeout(r, 600))]); if (c.state !== 'running') return end(false);
        const next = l.map(clip); for (const x of next) x.catch(() => { });
        for (const x of next) { const d = await x; if (id !== turn) return; await new Promise(r => { src = c.createBufferSource(); src.buffer = d; src.connect(c.destination); src.onended = r; src.start(); }); if (id !== turn) return; }
        src = null; end(true);
      })().catch(() => end(false));
    });
  }
  async function load() {                                          // the page is ready first; the recordings arrive in the background and are kept
    const r = await fetch('voice/index.json'); if (!r.ok) return; index = await r.json(); let box = null; try { box = await caches.open(KEY); } catch (e) { }
    for (let k = 0; k < index.packs.length; k++) {
      const u = 'voice/' + index.packs[k]; let x = null; try { x = box && await box.match(u); } catch (e) { }
      if (!x) { x = await fetch(u); if (!x.ok) continue; if (box) { try { await box.put(u, x.clone()); } catch (e) { } } } packs[k] = await x.blob();
    }
    if (box) for (const q of await box.keys()) if (!index.packs.some(f => q.url.endsWith('/' + f))) box.delete(q);
  }
  const retry = n => load().catch(() => { if (n < 4) setTimeout(() => retry(n + 1), 8000 * (n + 1)); });
  if (document.readyState === 'complete') retry(0); else addEventListener('load', () => retry(0));
  addEventListener('online', () => { if (!index || index.packs.some((_, i) => !packs[i])) retry(3); });
  addEventListener('pointerup', () => { if (index && ctx().state !== 'running') ac.resume().catch(() => { }); }, { capture: true });
  window.Voice = { can: t => !!find(t), say, stop, norm, split, get ready() { return !!index && index.packs.every((_, i) => packs[i]); } };
}
