// The drum: its notes, its sound, and the listener that hears a real one.
// Note ids: a = low 5 (dot below), b = low 6 (dot below), 1 2 3 5 6, 8 = high 1 (dot above). There is no 4 or 7.
(function (G) {
  const ORDER = ['a', 'b', '1', '2', '3', '5', '6', '8'];                       // low to high
  const RING = ['1', '2', '5', '8', 'a', '6', '3', 'b'];                        // round the drum, clockwise from the front
  const SEMI = { a: -5, b: -3, 1: 0, 2: 2, 3: 4, 5: 7, 6: 9, 8: 12 };
  const NUM = { a: '5', b: '6', 8: '1' }, num = n => NUM[n] || n;
  const say = n => n === 'a' ? 'low 5' : n === 'b' ? 'low 6' : n === '8' ? 'high 1' : n;
  const COL = { a: '#7C5CD6', b: '#D6478F', 1: '#E8503A', 2: '#F08A1D', 3: '#E0AE00', 5: '#7C5CD6', 6: '#D6478F', 8: '#E8503A' };
  const C5 = 432 * 2 ** (3 / 12), hz = (n, c = C5) => c * 2 ** (SEMI[n] / 12);     // this drum is tuned to A = 432

  let ac, out; const ctx = () => { if (!ac) { ac = new AudioContext(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; };
  function strike(n, at = 0, vol = .5, dest, tune = C5) {                        // steel tongue: a pure tone, soft overtones, a felt tap
    try {
      const c = ctx(), t = c.currentTime + at, f = hz(n, tune), to = dest || out;
      for (const [m, v, d] of [[1, 1, 2.4], [2, .22, 1.2], [3.01, .07, .5], [5.4, .03, .16]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .05); }
    } catch (e) { }
  }
  function click(at = 0, hi) { try { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = hi ? 2900 : 2300; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.0005, t + .05); o.connect(g).connect(out); o.start(t); o.stop(t + .07); } catch (e) { } }

  // ---------- hearing a real drum ----------
  // Watches how strongly each of the 8 pitches rings. A sudden rise is a hit. Nothing is recorded or sent anywhere.
  function Ear() {
    let an, src, stream, raf = 0, hist = [], quiet = 0, tune = null, onHit = null, probe = null, hold = null;
    const N = 4096; let bins, amp;
    const at = f => { const i = f * N / ac.sampleRate, k = Math.round(i); let m = 0; for (let j = k - 1; j <= k + 1; j++) m = Math.max(m, amp[j] || 0); return m; };
    const read = () => { an.getFloatFrequencyData(bins); for (let i = 0; i < bins.length; i++) amp[i] = bins[i] > -100 ? 10 ** (bins[i] / 20) : 0; };
    function peak(lo, hi, old) {                                                 // the pitch that has grown most between lo and hi
      const w = ac.sampleRate / N; let best = 0, k = -1; for (let i = Math.max(2, Math.floor(lo / w)); i <= Math.ceil(hi / w); i++) { const d = amp[i] - (old ? old[i] : 0) * .9; if (d > best) { best = d; k = i; } }
      if (k < 0) return null; const [a, b, c] = [amp[k - 1], amp[k], amp[k + 1]], p = (a - c) / (2 * (a - 2 * b + c) || 1); return { f: (k + Math.max(-.5, Math.min(.5, p))) * w, v: best };
    }
    function tick() {
      raf = setTimeout(tick, 16); const now = performance.now(); read();
      if (probe) { hist.push({ t: now, a: amp.slice() }); hist = hist.filter(h => now - h.t < 170); const old = hist[0]; if (now < quiet || now - old.t < 90) return; const p = peak(probe.lo, probe.hi, old.a); if (p && p.v > FLOOR && p.v > at2(old.a, p.f) * 1.6) { const g = probe; probe = null; hist = []; quiet = now + 450; setTimeout(() => { read(); const q = peak(p.f * .95, p.f * 1.05); g.done(q ? q.f : p.f, p.v); }, 90); } return; }
      if (!tune || !onHit) return; const e = {}; for (const n of ORDER) e[n] = at(tune[n]); hist.push({ t: now, e }); hist = hist.filter(h => now - h.t < 140); const old = hist[0]; if (!hold && (now < quiet || now - old.t < 60 || !old.e)) return;
      const rise = (o, k) => { let best = null, top = 0; const up = {}; for (const n of ORDER) { const d = e[n] - o[n]; up[n] = e[n] > FLOOR && e[n] > o[n] * k ? d : 0; if (up[n] > top) { top = up[n]; best = n; } } const under = { 5: 'a', 6: 'b', 8: '1' }[best]; return under && up[under] > top * .18 ? under : best; };   // a low tongue also rings its octave
      if (hold) { if (now < hold.t + 48) return; const n = rise(hold.e, 1.15) || hold.n; hold = null; quiet = now + 60; hist = [{ t: now, e }]; onHit(n); return; }
      const n = rise(old.e, 1.42); if (n) hold = { t: now, n, e: old.e };                          // wait until the note has settled, then decide
    }
    const FLOOR = .0022, at2 = (a, f) => { const k = Math.round(f * N / ac.sampleRate); return Math.max(a[k - 1] || 0, a[k] || 0, a[k + 1] || 0); };
    return {
      get on() { return !!stream; },
      async start() { if (stream) return; const c = ctx(); stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); src = c.createMediaStreamSource(stream); an = c.createAnalyser(); an.fftSize = N; an.smoothingTimeConstant = 0; bins = new Float32Array(an.frequencyBinCount); amp = new Float32Array(an.frequencyBinCount); src.connect(an); tick(); },
      stop() { clearTimeout(raf); if (stream) stream.getTracks().forEach(t => t.stop()); try { src && src.disconnect(); } catch (e) { } stream = null; hist = []; probe = hold = null; },
      hush(ms) { quiet = Math.max(quiet, performance.now() + ms); hist = []; hold = null; },   // ignore our own speaker
      open() { quiet = Math.min(quiet, performance.now() + 120); },
      set tune(t) { tune = t; }, set hit(f) { onHit = f; hist = []; },
      probe(lo, hi) { return new Promise(done => { hist = []; hold = null; probe = { lo, hi, done }; }); }, cancel() { probe = null; }
    };
  }
  G.Music = { ORDER, RING, SEMI, COL, num, say, hz, C5, ctx, strike, click, ear: Ear() };
})(window);
