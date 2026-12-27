// Saves a game's progress to a file, and brings it back after a reinstall or on another tablet. Shown in each game's grown-ups page.
// Backup.html() gives the section; Backup.wire(root, { id, name, get, fresh, sum, put }) makes it work. The file never leaves the device unless the grown-up moves it.
(function (G) {
  const APP = 'kids-playhouse', MAX = 5e6;
  const NAMES = { 'chess-friends': 'Chess Friends', 'chess-quest': 'Chess Friends Quest', 'bamboo-beats': 'Bamboo Beats', 'story-safari': 'Story Safari' };
  const kind = v => v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v;
  const make = (id, data, saved = new Date().toISOString()) => JSON.stringify({ app: APP, format: 1, game: id, saved, data }, null, 1);
  function read(text, id, fresh) {                               // returns { data, saved }, or throws an Error with a message for the grown-up
    if (text.length > MAX) throw Error('This file is too big to be a backup.');
    let f; try { f = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { throw Error('This file is not a Kids PlayHouse backup.'); }
    if (!f || f.app !== APP || kind(f.data) !== 'object') throw Error('This file is not a Kids PlayHouse backup.');
    if (f.game !== id) throw Error(`This backup is from ${NAMES[f.game] || 'another game'}. Please open it there.`);
    if (!(f.format <= 1)) throw Error('This backup is from a newer version. Close the game, open it again and retry.');
    const base = fresh(), data = {};
    for (const k of Object.keys(f.data)) {                       // known fields must be the right kind; missing ones get their default from the game
      if (k === '__proto__') continue; const a = k in base ? kind(base[k]) : 'null', b = kind(f.data[k]);
      if (a !== b && a !== 'null' && b !== 'null') throw Error('This backup is damaged and cannot be used.'); if (b !== 'null' || a === 'null') data[k] = f.data[k];
    }
    if (!data.v) throw Error('This backup is damaged and cannot be used.'); return { data, saved: f.saved };
  }
  // html(true) is the restore-only version for a first start after a reinstall
  const html = only => `${only ? '' : '<h3>Backup</h3><p class="note">Save a backup file before you remove the game or change tablets.</p>'}<div class="acts" data-bk="acts">${only ? '' : '<button type="button" class="btn alt" data-bk="save"><span>Save a backup</span></button>'}<button type="button" class="btn alt" data-bk="open"><span>${only ? 'Choose the file' : 'Restore a backup'}</span></button></div><input type="file" data-bk="file" aria-label="Backup file" hidden><p class="note" data-bk="note" role="status"></p>`;
  const day = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }); };
  async function save(id, data) {
    const d = new Date(), z = n => String(n).padStart(2, '0'), name = `${id}-backup-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`, file = new File([make(id, data)], name, { type: 'application/json' });
    const apple = /iP(ad|hone|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);   // installed games on iPad have no downloads list
    if (apple && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return `Done. If you chose Save to Files, look for ${name}.`; } catch (e) { if (e && e.name === 'AbortError') return 'Nothing was saved.'; } }
    const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    return `Saved ${name} to Downloads. Keep a copy in your cloud drive too.`;
  }
  function wire(root, o) {
    const q = k => root.querySelector(`[data-bk="${k}"]`), note = q('note'), file = q('file'), acts = q('acts'), first = acts && acts.innerHTML;
    const say = t => { note.textContent = t; };
    const idle = () => { if (q('save')) q('save').onclick = () => { save(o.id, o.get()).then(say, () => say('Could not save the file here.')); }; q('open').onclick = () => { file.value = ''; file.click(); }; };
    file.onchange = async () => {
      const f = file.files[0]; if (!f) return;
      try {
        if (f.size > MAX) throw Error('This file is too big to be a backup.');
        const r = read(await f.text(), o.id, o.fresh), when = day(r.saved);
        say(`Found: ${o.sum(r.data)}${when ? `, saved on ${when}` : ''}. Restoring replaces the progress that is here now.`);
        acts.innerHTML = '<button type="button" class="btn" data-bk="yes"><span>Restore it</span></button><button type="button" class="btn alt" data-bk="no"><span>Cancel</span></button>';
        q('yes').onclick = () => o.put(r.data); q('no').onclick = () => { acts.innerHTML = first; idle(); say(''); };
      } catch (e) { say(e.message || 'Could not read this file.'); }
    };
    idle();
  }
  G.Backup = { html, wire, make, read };
})(window);
