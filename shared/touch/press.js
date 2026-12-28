// One finger (or the mouse) on something you tap, drag or trace. Press(el, { down(p), move(p), up(p, cancelled), tap(p) }), where p = { x, y } on the page. down may return false: not interested.
// Add trace: 1 for something drawn along, so that the browser does not start a mouse drag of its own.
// Why not pointer events alone: when a thumb or palm rests on the edge of a tablet and slides a little, the browser starts to scroll and then
// cancels the pointer events of EVERY finger until that hand lifts. Buttons still click, but boards go dead. Touch events keep coming, so touch uses those.
(function (G) {
  const TOUCH = 'ontouchstart' in window, now = () => performance.now();
  G.Press = (el, h) => {
    let id = null, moved = 0, last = -9999;
    const at = t => ({ x: t.clientX, y: t.clientY }), end = (p, off) => { id = null; last = now(); h.up && h.up(p, off); };
    const begin = (k, p) => { if (id !== null) { if (now() - moved < 250) return false; end(null, true); } id = k; moved = 0; if (h.down(p) === false) { id = null; return false; } return true; };   // the newest finger wins, unless a drag is under way
    const mine = e => [...e.changedTouches].find(t => 't' + t.identifier === id);
    if (TOUCH) {
      el.addEventListener('touchstart', e => {
        if (e.cancelable) e.preventDefault();                       // no scroll, zoom, long-press menu or second click from this finger
        if (id !== null && ![...e.touches].some(t => 't' + t.identifier === id)) end(null, true);   // a lift that was never reported
        const t = e.changedTouches[e.changedTouches.length - 1]; begin('t' + t.identifier, at(t));
      }, { passive: false });
      el.addEventListener('touchmove', e => { const t = mine(e); if (!t) return; if (e.cancelable) e.preventDefault(); moved = now(); h.move && h.move(at(t)); }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) el.addEventListener(k, e => { const t = mine(e); if (t) end(at(t), k === 'touchcancel'); });
    }
    const skip = e => TOUCH && e.pointerType === 'touch';
    el.addEventListener('pointerdown', e => { if (e.button || skip(e)) return; if (h.trace) e.preventDefault(); if (begin('p' + e.pointerId, at(e))) try { el.setPointerCapture(e.pointerId); } catch (_) { } });
    el.addEventListener('pointermove', e => { if ('p' + e.pointerId === id) { moved = now(); h.move && h.move(at(e)); } });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, e => { if ('p' + e.pointerId === id) end(at(e), k === 'pointercancel'); });
    // Last resort: a click that no finger or mouse press led to (keyboards click with detail 0 and are handled by the game).
    el.addEventListener('click', e => { if (!e.detail || id !== null || now() - last < 700) return; if (h.tap) h.tap(at(e)); else { h.down(at(e)); h.up && h.up(at(e), false); } });
  };
  G.Press.TOUCH = TOUCH;
})(window);
