// Songs and the learning path. Every tune uses only the drum's 8 notes.
// How to read a song: note, then - (one beat longer), . (half a beat longer) or ~ (half a beat), then /word. | ends a line.
(function (G) {
  const parse = s => s.split('|').map(l => l.trim().split(/\s+/).map(t => { const [, n, d, w] = t.match(/^([ab123568])([-.~]*)(?:\/(.*))?$/); let b = 1; for (const c of d) b = c === '-' ? b + 1 : c === '.' ? b + .5 : .5; return { n, b, w: (w || '').replace(/_/g, ' ') }; }));
  const MAC = '1/Old 1/Mac 1/Don a/ald | b/had b/a a-/farm | 3/E 3/I 2/E 2/I 1---/O';
  const SONGS = [
    { id: 'buns', t: 'Hot Cross Buns', lv: 1, bpm: 84, s: '3/Hot 2/cross 1-/buns | 3/Hot 2/cross 1-/buns | 1~/one 1~/a 1~/pen 1~/ny 2~/two 2~/a 2~/pen 2~/ny | 3/Hot 2/cross 1-/buns' },
    { id: 'clair', t: 'Au Clair de la Lune', lv: 1, bpm: 92, note: 'The first part', s: '1/Au 1/clair 1/de 2/la 3-/lu 2-/ne | 1/mon 3/a 2/mi 2/Pier 1---/rot | 1/Prê 1/te 1/moi 2/ta 3-/plu 2-/me | 1/pour 3/é 2/crire 2/un 1---/mot' },
    { id: 'rain', t: 'Rain, Rain, Go Away', lv: 2, bpm: 80, rhyme: 1, s: '5/Rain 3/rain 5~/go 5~/a 3/way | 5~/Come 5~/a 3~/gain 6~/a 5~/no 5~/ther 3/day' },
    { id: 'star', t: 'Star Light, Star Bright', lv: 2, bpm: 80, rhyme: 1, s: '5/Star 3/light 5/star 3/bright | 5~/first 5~/star 6~/I 6~/see 5~/to 3./night | 5/Wish 3~/I 3~/may 5/wish 3~/I 3~/might | 5~/have 5~/the 6~/wish 6~/I 5~/wish 3~/to 3/night' },
    { id: 'shoe', t: 'One, Two, Buckle My Shoe', lv: 2, bpm: 84, rhyme: 1, s: '1/One 3/two 5~/buck 5~/le 6~/my 5~/shoe | 1/Three 3/four 5~/shut 5~/the 6/door | 1/Five 3/six 5~/pick 5~/up 6/sticks | 1~/Se 1~/ven 3/eight 5~/lay 5~/them 6/straight | 3/Nine 2/ten 3~/a 3~/big 2~/fat 1./hen' },
    { id: 'mary', t: 'Mary Had a Little Lamb', lv: 3, bpm: 96, s: '3/Ma 2/ry 1/had 2/a 3/lit 3/tle 3-/lamb | 2/lit 2/tle 2-/lamb 3/lit 5/tle 5-/lamb | 3/Ma 2/ry 1/had 2/a 3/lit 3/tle 3/lamb 3/its | 2/fleece 2/was 3/white 2/as 1---/snow' },
    { id: 'jingle', t: 'Jingle Bells', lv: 3, bpm: 104, note: 'The start', s: '3/Jin 3/gle 3-/bells 3/jin 3/gle 3-/bells | 3/jin 5/gle 1/all 2/the 3---/way' },
    { id: 'twinkle', t: 'Twinkle, Twinkle', lv: 3, bpm: 88, way: 1, s: '1/Twin 1/kle 5/twin 5/kle 6/lit 6/tle 5-/star | 5/how 5/I 3/won 3/der 2/what 2/you 1-/are | 5/Up 5/a 5/bove 5/the 3/world 3/so 2-/high | 5/like 5/a 5/dia 5/mond 3/in 3/the 2-/sky | 1/Twin 1/kle 5/twin 5/kle 6/lit 6/tle 5-/star | 5/how 5/I 3/won 3/der 2/what 2/you 1-/are' },
    { id: 'mac', t: 'Old MacDonald', lv: 4, bpm: 100, s: MAC + ' | a/And 1/on 1/that 1/farm | a/he b/had b/a a-/cow | 3/E 3/I 2/E 2/I 1--/O | a~/With a~/a 1/moo 1/moo 1/here | a~/and a~/a 1/moo 1/moo 1-/there | 1~/Here 1~/a 1/moo 1~/there 1~/a 1/moo | 1~/ev 1~/ry 1~/where 1~/a 1/moo 1/moo | ' + MAC },
    { id: 'row', t: 'Row Your Boat', lv: 4, bpm: 84, way: 1, s: '1/Row 1/row 1~/row 2~/your 3/boat | 3~/gent 2~/ly 3~/down 5~/the 5-/stream | 8~/Mer 8~/ri 8~/ly 5~/mer 5~/ri 5~/ly | 3~/mer 3~/ri 3~/ly 1~/mer 1~/ri 1~/ly | 5/life 3~/is 3/but 2~/a 1--/dream' },
    { id: 'auld', t: 'Auld Lang Syne', lv: 5, bpm: 84, s: 'a/Should 1./auld 1~/ac 1/quain 3/tance | 2./be 1~/for 2/got 3/and | 1./ne 1~/ver 3/brought 5/to 6--/mind | 6/Should 5./auld 3~/ac 3/quain 1/tance | 2./be 1~/for 2/got 3/and | 1./auld b~/_ b/lang a/_ 1--/syne' },
    { id: 'grace', t: 'Amazing Grace', lv: 5, bpm: 84, s: 'a/A 1-/ma 3~/zing 1~/_ 3-/grace 2/how | 1-/sweet b/the a-/sound | a/that 1-/saved 3~/a 1~/_ 3-/wretch 2/like 5--/me | 3/I 5-/once 3/was 5~/lost 3~/_ 1/_ | a/but b/now 1~/am 1~/_ b/_ a-/found | a/was 1-/blind 3~/but 1~/_ 3-/now 2/I 1--/see' },
    { id: 'jasmine', t: 'Jasmine Flower', lv: 5, bpm: 76, note: 'Mo Li Hua, from China', s: '3/Hao 3~/yi 5~/duo 6~/mei 8~/_ 8~/li 6~/de | 5/mo 5~/li 6~/_ 5-/hua | 3/Hao 3~/yi 5~/duo 6~/mei 8~/_ 8~/li 6~/de | 5/mo 5~/li 6~/_ 5-/hua | 5/Fen 5/fang 5/mei 3~/li 5~/_ | 6/man 6/zhi 5-/ya | 3/you 2~/xiang 3~/_ 5/you 3~/bai 2~/_ | 1/ren 1~/ren 2~/_ 1-/kua' }
  ].map(s => ({ ...s, lines: parse(s.s) }));
  const song = id => SONGS.find(s => s.id === id);
  const LEVEL = ['', 'First songs', 'Rhymes and poems', 'Favourites', 'Low and high notes', 'Big stage'];

  // ---------- tasks ----------
  const rnd = n => Math.floor(Math.random() * n), one = a => a[rnd(a.length)], mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const T = (n, b = 1, w = '') => ({ n, b, w }), SAY = G.Music.say;
  const say = (text, x) => ({ k: 'say', text, ...x });
  function walk(set, len) { const o = [one(set)]; while (o.length < len) { const i = set.indexOf(o[o.length - 1]), c = set.filter((_, j) => Math.abs(i - j) <= 1 + (Math.random() < .25)); let n = one(c); if (o.length > 1 && n === o[o.length - 1] && n === o[o.length - 2]) n = one(set.filter(x => x !== n)); o.push(n); } return o; }
  const find = (set, k = 5, turned) => { const l = []; while (l.length < k) { const n = one(set.filter(x => x !== l[l.length - 1])); l.push(n); } return { k: 'find', list: l, turned, text: 'Find the number and play it!' }; };
  const read = (set, len) => ({ k: 'seq', notes: walk(set, len).map(n => T(n)), text: 'Play the numbers, one by one!' });
  const echo = (set, len) => ({ k: 'seq', notes: walk(set, len).map(n => T(n)), echo: 1, text: 'Listen first. Then play it back!' });
  const beat = (n, bpm, x) => ({ k: 'beat', n, bpm, text: 'Tap with Bo. Nice and steady!', ...x });
  const PATS = [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2, 1], [1, 2, 1], [2, 1, 1, 2], [1, 2, 1, 2], [1, 1, 2, 1, 1]];
  const rhythm = k => ({ k: 'rhythm', pat: PATS[k ?? rnd(PATS.length)], text: 'Listen to long and short. Then copy me on any note!' });
  const hilo = () => { const O = G.Music.ORDER, a = rnd(8); let b = rnd(8); while (Math.abs(a - b) < 2) b = rnd(8); return { k: 'hilo', a: O[a], b: O[b], hi: Math.random() < .5, text: '' }; };
  const listen = id => ({ k: 'listen', id, text: `Listen to ${song(id).t}. Can you hum along?` });
  const line = (id, i) => ({ k: 'seq', notes: song(id).lines[i], text: 'Now you! Follow the glowing notes.', id });
  const whole = (id, help = 1) => ({ k: 'seq', notes: song(id).lines.flat(), lines: song(id).lines, help, whole: 1, id, text: help ? 'The whole song! Take your time.' : 'Now without the glow. You can do it!' });
  const along = id => ({ k: 'along', id, text: 'Play along with the beat. Hit when the ring closes!' });
  function learn(id) { const s = song(id), seen = new Set(), o = [listen(id)]; s.lines.forEach((l, i) => { const k = l.map(x => x.n + x.b).join(); if (!seen.has(k)) { seen.add(k); o.push(line(id, i)); } }); return o; }
  const free = (text, n) => ({ k: 'free', text, n });

  const G5 = ['1', '2', '3', '5', '6'], ALL = G.Music.ORDER;
  const S = (t, f, x) => ({ t, f, ...x });
  const PATH = [
    { t: 'Hello, drum!', skill: 'Knows the drum and all its numbers', stops: [
      S('Meet the drum', () => [say('Hi, I am Bo! This is a tongue drum. Each little tongue sings its own note.'), { k: 'find', list: ['1', '2', '3', '5', '6'], text: 'Let\'s meet the numbers. Play this one!' }, say('Did you notice? There is no 4 and no 7. That is why every note sounds nice together!')]),
      S('Bouncy mallets', () => [say('Hold the mallet softly, like a little bird. Let it bounce up, like a ball!', { pic: 'bounce' }), free('Bounce on the round end of each tongue. Play 8 bouncy notes!', 8), say('If a note sounds dull, the mallet stayed down too long. Bounce away!'), free('Now 8 soft, sleepy notes. Shh!', 8)]),
      S('Number hunt', () => [find(['1', '2', '3'], 5), find(G5, 6)]),
      S('Dots down, dots up', () => [say('A dot under the number means a low note. Deep, like a bear!', { play: ['a', 'b'] }), find(['a', 'b', '1'], 4), say('A dot over the number means a high note. Tiny, like a bird!', { play: ['8'] }), find(['a', 'b', '1', '8'], 6)]),
      S('Upside-down numbers', () => [say('On a real drum the numbers face the outside. The 6 at the back looks like a 9! It is still 6.', { turned: 1 }), find(['5', '6', '8', 'a'], 5, 1), find(ALL, 7, 1)])] },
    { t: 'Feel the beat', skill: 'Keeps a steady beat', stops: [
      S('Panda steps', () => [say('Music has a heartbeat. Stomp, stomp, stomp, stomp!', { pic: 'beat' }), beat(8, 66), beat(8, 76)]),
      S('Left, right', () => [say('Use both hands! One mallet, then the other, like walking.'), { k: 'seq', notes: '1 5 1 5 1 5 1 5'.split(' ').map((n, i) => T(n, 1, i % 2 ? 'right' : 'left')), text: 'Left, right, left, right!' }, { k: 'seq', notes: '2 3 2 3 2 3 1 1'.split(' ').map((n, i) => T(n, 1, i % 2 ? 'right' : 'left')), text: 'Keep swapping hands!' }]),
      S('Long and short', () => [say('Some notes are long, like a snake. Some are short, like a ladybird!'), rhythm(0), rhythm(1), rhythm(3)]),
      S('Copy Bo', () => [rhythm(), rhythm(), rhythm(), rhythm()]),
      S('Faster panda', () => [beat(8, 72), beat(8, 88), beat(12, 100)])] },
    { t: 'First songs', skill: 'Plays songs with 1, 2 and 3', stops: [
      S('Slide down', () => [say('Three, two, one. Down the slide we go!', { play: ['3', '2', '1'] }), { k: 'seq', notes: ['3', '2', '1', '3', '2', '1'].map(n => T(n)), text: 'Play 3, 2, 1. Wheee!' }, read(['1', '2', '3'], 6)]),
      S('Hot Cross Buns', () => learn('buns'), { song: 'buns' }), S('The whole bun!', () => [whole('buns'), along('buns')], { song: 'buns' }),
      S('Moon song', () => [...learn('clair'), whole('clair')], { song: 'clair' }), S('Echo game', () => [echo(['1', '2', '3'], 2), echo(['1', '2', '3'], 3), echo(['1', '2', '3'], 3), echo(['1', '2', '3'], 4)])] },
    { t: 'Rhymes and poems', skill: 'Plays little poems with 5 and 6', stops: [
      S('Cuckoo notes', () => [say('Five, three. That is the cuckoo call!', { play: ['5', '3'] }), { k: 'seq', notes: ['5', '3', '5', '3', '5', '5', '3'].map(n => T(n)), text: 'Cuckoo, cuckoo!' }, read(['3', '5', '6'], 6)]),
      S('Rain, Rain', () => [...learn('rain'), whole('rain')], { song: 'rain' }), S('Star Light', () => [...learn('star'), whole('star')], { song: 'star' }), S('Buckle My Shoe', () => [...learn('shoe'), whole('shoe')], { song: 'shoe' }),
      S('High or low?', () => [hilo(), hilo(), hilo(), hilo(), hilo()])] },
    { t: 'Favourites', skill: 'Plays songs everyone knows', stops: [
      S('Big jumps', () => [say('Now we jump over numbers. Three to five, hop!', { play: ['3', '5'] }), read(['1', '3', '5'], 6), read(G5, 7)]),
      S('Mary\'s lamb', () => learn('mary'), { song: 'mary' }), S('Mary, all of it', () => [whole('mary'), along('mary')], { song: 'mary' }), S('Jingle Bells', () => [...learn('jingle'), whole('jingle')], { song: 'jingle' }), S('Twinkle, Twinkle', () => [...learn('twinkle'), whole('twinkle')], { song: 'twinkle' })] },
    { t: 'Low and high', skill: 'Uses the low and high notes in songs', stops: [
      S('Bear notes', () => [say('Time for the deep bear notes: low 5 and low 6!', { play: ['a', 'b'] }), read(['a', 'b', '1'], 6), read(['a', 'b', '1', '2'], 7)]),
      S('Old MacDonald', () => learn('mac').slice(0, 5), { song: 'mac' }), S('E I E I O!', () => [...learn('mac').slice(5), whole('mac')], { song: 'mac' }), S('Row Your Boat', () => [...learn('row'), whole('row')], { song: 'row' }),
      S('Echo with everything', () => [echo(G5, 3), echo(G5, 4), echo(ALL, 3), echo(ALL, 4)])] },
    { t: 'Big stage', skill: 'Plays long songs and makes his own music', stops: [
      S('Auld Lang Syne', () => [...learn('auld'), whole('auld')], { song: 'auld' }), S('Amazing Grace', () => [...learn('grace'), whole('grace')], { song: 'grace' }), S('Jasmine Flower', () => [...learn('jasmine'), whole('jasmine')], { song: 'jasmine' }),
      S('By heart', () => [whole('buns', 0), whole('mary', 0)]),
      S('My own song', () => [say('Every note on this drum goes well with the others. You can\'t play a wrong one!'), free('Play a question: 5 notes. End on any note you like!', 5), free('Now the answer: 5 notes. Try ending on number 1. It feels like coming home!', 5), free('Now play your very own song. 16 notes!', 16)])] }
  ];
  PATH.forEach((g, i) => g.stops.forEach((s, j) => { s.id = `${i}-${j}`; s.st = `${G.Art.HATS[i]}-${G.Art.HOLDS[j]}`; }));
  const GAMES = {
    echo: { t: 'Echo', d: 'Listen, then play it back', f: l => [2, 3, 3, 4].map(x => echo(l < 2 ? ['1', '2', '3'] : l < 4 ? G5 : ALL, x + (l > 2 ? 1 : 0))) },
    find: { t: 'Number hunt', d: 'Find it fast', f: l => [find(l < 2 ? G5 : ALL, 8, l > 2)] },
    hilo: { t: 'High or low?', d: 'Use your ears', f: () => [0, 0, 0, 0, 0, 0].map(hilo) },
    rhythm: { t: 'Copy the beat', d: 'Long and short notes', f: () => [rhythm(), rhythm(), rhythm(), rhythm()] },
    guess: { t: 'Mystery tune', d: 'Which song is it?', f: () => [0, 0, 0, 0].map(() => { const o = mix(SONGS).slice(0, 3); return { k: 'guess', id: o[0].id, opts: mix(o), text: 'Which song is this?' }; }) },
    read: { t: 'Secret message', d: 'Read a brand new tune', f: l => [5, 6, 8].map(n => read(l < 2 ? G5 : ALL, n)) }
  };
  const daily = () => mix([echo(G5, 3), read(G5, 6), rhythm(), hilo(), find(ALL, 5), beat(8, 72 + rnd(5) * 6)]).slice(0, 3);
  G.Content = { SONGS, song, LEVEL, PATH, GAMES, daily, learn, whole, along, listen, parse, SAY };
})(window);
