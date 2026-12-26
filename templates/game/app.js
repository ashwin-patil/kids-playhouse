// __NAME__: replace this little counting game with your own.
{
  const KEY = 'games.__ID__';                                    // all games share one origin, so every key starts with its own id
  let S = { stars: 0 }; try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  const $ = id => document.getElementById(id), pick = n => 1 + Math.floor(Math.random() * n);
  function round() {
    const a = pick(4), b = pick(4), right = a + b; let opts = [right]; while (opts.length < 3) { const n = pick(8); if (!opts.includes(n)) opts.push(n); }
    $('ask').textContent = `What is ${a} + ${b}?`; $('stars').textContent = S.stars; $('opts').replaceChildren(...opts.sort((x, y) => x - y).map(n => { const e = document.createElement('button'); e.textContent = n; e.onclick = () => { if (n === right) { S.stars++; save(); round(); } else $('ask').textContent = `Not quite. What is ${a} + ${b}?`; }; return e; }));
  }
  round();
}
