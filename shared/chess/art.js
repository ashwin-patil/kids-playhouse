// All drawings are made here from simple shapes: the chess friends, their outfits, stickers and scenery.
(function (G) {
  const TEAM = {
    w: { f: '#FFF3D0', s: '#F2CE86', o: '#6A3D1C', e: '#3A2010', c: '#FF9C8A', g: '#F4A51C' },
    b: { f: '#6B57C4', s: '#4B3A9C', o: '#241A56', e: '#FFFFFF', c: '#FF8FB8', g: '#FFC83D' }
  };
  const base = (T, w) => `<rect x="${50 - w}" y="79" width="${w * 2}" height="13" rx="6" fill="${T.f}" stroke="${T.o}" stroke-width="3.5"/><path d="M50 81h${w - 5}q4 4.500 0 9H50z" fill="${T.s}"/>`;
  const shape = (d, T, clip) => `<path d="${d}" fill="${T.f}"/><path d="${clip}" fill="${T.s}"/><path d="${d}" fill="none" stroke="${T.o}" stroke-width="3.5" stroke-linejoin="round"/>`;
  // face centre and hat seat for every piece
  const AT = { p: { x: 50, y: 37, hx: 50, hy: 20, w: 17 }, r: { x: 50, y: 57, hx: 50, hy: 23, w: 21 }, n: { x: 43, y: 40, hx: 53, hy: 20, w: 15 }, b: { x: 50, y: 45, hx: 50, hy: 17, w: 15 }, q: { x: 50, y: 58, hx: 50, hy: 27, w: 22 }, k: { x: 50, y: 60, hx: 50, hy: 25, w: 19 } };
  function face(p, T, mood) {
    const { x, y } = AT[p];
    if (p === 'n') return `<circle cx="45" cy="38" r="4" fill="${T.e}"/><circle cx="46.300" cy="36.700" r="1.300" fill="${T.f}"/><circle cx="29" cy="46" r="1.600" fill="${T.o}"/><path d="M28 52q6 3 10 -1" fill="none" stroke="${T.e}" stroke-width="2.600" stroke-linecap="round"/><circle cx="47" cy="48" r="3.600" fill="${T.c}" opacity=".8"/>`;
    const eye = mood === 'sad' ? `<circle cx="${x - 7}" cy="${y}" r="3.200" fill="${T.e}"/><circle cx="${x + 7}" cy="${y}" r="3.200" fill="${T.e}"/><path d="M${x - 4.5} ${y + 9}q4.500 -4 9 0" fill="none" stroke="${T.e}" stroke-width="2.600" stroke-linecap="round"/>`
      : `<circle cx="${x - 7}" cy="${y}" r="3.400" fill="${T.e}"/><circle cx="${x + 7}" cy="${y}" r="3.400" fill="${T.e}"/><circle cx="${x - 5.9}" cy="${y - 1.2}" r="1.100" fill="${T.f}"/><circle cx="${x + 8.1}" cy="${y - 1.2}" r="1.100" fill="${T.f}"/><path d="M${x - 4.5} ${y + 5.5}q4.500 5 9 0" fill="none" stroke="${T.e}" stroke-width="2.600" stroke-linecap="round"/>`;
    return eye + `<circle cx="${x - 12}" cy="${y + 5}" r="2.900" fill="${T.c}" opacity=".8"/><circle cx="${x + 12}" cy="${y + 5}" r="2.900" fill="${T.c}" opacity=".8"/>`;
  }
  const BODY = {
    p: T => base(T, 25) + shape('M35 81Q43 68 44 54H56Q57 68 65 81Z', T, 'M52 54H56Q57 68 65 81H54Q55 66 52 54Z') + `<circle cx="50" cy="36" r="19" fill="${T.f}"/><path d="M58 19a19 19 0 0 1 0 34a22 22 0 0 0 0 -34z" fill="${T.s}"/><circle cx="50" cy="36" r="19" fill="none" stroke="${T.o}" stroke-width="3.500"/>`,
    r: T => base(T, 28) + shape('M29 81L33 43H67L71 81Z', T, 'M60 43H67L71 81H62Z') + shape('M27 44V21H39V29H45V21H55V29H61V21H73V44Z', T, 'M65 21H73V44H65Z'),
    n: T => base(T, 27) + shape('M35 81C33 66 44 62 43 54C36 55 33 60 27 58C19 55 19 47 24 42L36 26L40 13L50 21C72 24 78 52 68 81Z', T, 'M50 21C72 24 78 52 68 81H58C68 56 64 34 50 21Z') + `<path d="M52 18C74 18 82 44 74 66C72 52 66 34 52 24Z" fill="${T.g}" stroke="${T.o}" stroke-width="3" stroke-linejoin="round"/>`,
    b: T => base(T, 26) + shape('M34 81Q43 72 42 60H58Q57 72 66 81Z', T, 'M53 60H58Q57 72 66 81H56Q56 70 53 60Z') + shape('M50 15C70 28 75 48 63 60H37C25 48 30 28 50 15Z', T, 'M50 15C70 28 75 48 63 60H56C67 46 64 28 50 15Z') + `<path d="M58 24L49 35" stroke="${T.o}" stroke-width="3.500" stroke-linecap="round"/><circle cx="50" cy="12" r="5" fill="${T.g}" stroke="${T.o}" stroke-width="3"/>`,
    q: T => base(T, 28) + shape('M31 81Q35 62 30 46H70Q65 62 69 81Z', T, 'M62 46H70Q65 62 69 81H61Q58 62 62 46Z') + `<path d="M28 47L20 22L35 34L42 15L50 32L58 15L65 34L80 22L72 47Z" fill="${T.g}" stroke="${T.o}" stroke-width="3.500" stroke-linejoin="round"/>` + [[20, 21], [42, 14], [58, 14], [80, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.200" fill="#FF7A6B" stroke="${T.o}" stroke-width="2.500"/>`).join(''),
    k: T => base(T, 28) + shape('M32 81Q36 64 31 48H69Q64 64 68 81Z', T, 'M61 48H69Q64 64 68 81H60Q57 64 61 48Z') + `<path d="M31 49C18 32 38 22 50 33C62 22 82 32 69 49Z" fill="${T.g}" stroke="${T.o}" stroke-width="3.500" stroke-linejoin="round"/><path d="M50 31V9M42.500 16H57.500" stroke="${T.o}" stroke-width="9" stroke-linecap="round"/><path d="M50 31V9M42.500 16H57.500" stroke="${T.g}" stroke-width="3.800" stroke-linecap="round"/>`
  };
  const K = '#33224F';
  const L = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const lens = (p) => { const a = AT[p]; return p === 'n' ? { x: 45, y: 38, one: 1 } : a; };
  // Every outfit is drawn round (0,0) = where the hat sits, for a head about 40 wide.
  const HAT = {
    party: `<path d="M-14 3L1 -30L15 3Q0 9 -14 3Z" fill="#FF6B5E" ${L}/><path d="M-8 -9L8 -13M-12 -1L13 -4" stroke="#FFE27A" stroke-width="4"/><circle cx="1" cy="-31" r="5" fill="#FFE27A" ${L}/>`,
    builder: `<path d="M-19 2C-19 -24 19 -24 19 2Z" fill="#FFC21A" ${L}/><path d="M-5 -17V-5M5 -17V-5" ${L} fill="none"/><rect x="-25" y="0" width="50" height="7" rx="3.500" fill="#FFD95A" ${L}/>`,
    flower: [[-18, 1, '#FF7FA8'], [-9, -6, '#FFF'], [1, -9, '#FF9C40'], [11, -6, '#FFF'], [19, 1, '#FF7FA8']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle r="4" cx="${5 * Math.cos(a * Math.PI / 180)}" cy="${5 * Math.sin(a * Math.PI / 180)}" fill="${c}" stroke="${K}" stroke-width="1.500"/>`).join('')}<circle r="3" fill="#FFD23F"/></g>`).join(''),
    cowboy: `<path d="M-15 1C-14 -22 -7 -22 0 -16C7 -22 14 -22 15 1Z" fill="#B8713A" ${L}/><path d="M-30 -4C-22 9 22 9 30 -4C24 -1 16 1 0 1S-24 -1 -30 -4Z" fill="#D08B4C" ${L}/><path d="M-14 -4H14" stroke="#FF6B5E" stroke-width="4"/>`,
    pirate: `<path d="M-29 4C-24 -12 -13 -14 -9 -23Q0 -30 9 -23C13 -14 24 -12 29 4Q0 -7 -29 4Z" fill="#33224F" ${L}/><circle cy="-13" r="5.500" fill="#fff"/><circle cx="-2" cy="-14" r="1.300" fill="#33224F"/><circle cx="2.500" cy="-14" r="1.300" fill="#33224F"/><path d="M-8 -5L8 -9M-8 -9L8 -5" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`,
    knight: `<path d="M0 -16C4 -38 24 -34 20 -20C14 -26 8 -20 3 -12Z" fill="#FF6B5E" ${L}/><path d="M-20 7C-22 -20 22 -20 20 7L13 3H-13Z" fill="#C9D6E2" ${L}/><path d="M-3 -13H3V4H-3Z" fill="#8FA6BA" ${L}/>`,
    snow: `<path d="M-19 1C-19 -25 19 -25 19 1Z" fill="#2FA7DB" ${L}/><path d="M-15 -9H15" stroke="#fff" stroke-width="4"/><rect x="-22" y="-2" width="44" height="9" rx="4.500" fill="#fff" ${L}/><circle cy="-22" r="6.500" fill="#fff" ${L}/>`,
    wizard: `<path d="M-17 2L4 -36L9 -20L17 2Z" fill="#5B3FC4" ${L}/><path d="M-27 4Q0 -8 27 4Q0 13 -27 4Z" fill="#7A5CE0" ${L}/><path d="M1 -17l2 4 4 .5 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -.5z" fill="#FFE27A"/>`,
    owl: `<path d="M-19 0L-24 -21L-8 -11H8L24 -21L19 0Q0 -9 -19 0Z" fill="#A9703F" ${L}/>`,
    space: `<path d="M12 -6L18 -24" ${L}/><circle cx="18" cy="-25" r="4.500" fill="#FF6B5E" ${L}/>`,
    hero: ``,
    detective: `<path d="M-18 1C-18 -24 18 -24 18 1Z" fill="#C08A4E" ${L}/><path d="M-10 -14V-2M0 -18V-2M10 -14V-2M-16 -8H16" stroke="#8A5A2C" stroke-width="2"/><path d="M-18 0Q-32 0 -31 7Q-20 9 -12 3ZM18 0Q32 0 31 7Q20 9 12 3Z" fill="#A8733A" ${L}/><path d="M-6 -21Q0 -27 6 -21L0 -17Z" fill="#FF6B5E" ${L}/>`,
    ninja: `<path d="M17 0L34 -9L31 -1L36 7L18 6Z" fill="#E8402F" ${L}/><path d="M-20 -3Q0 -10 20 -3V6Q0 0 -20 6Z" fill="#E8402F" ${L}/><rect x="-7" y="-8" width="14" height="10" rx="2" fill="#D7DFE8" ${L}/>`,
    dragon: `<path d="M-15 2Q-28 -10 -20 -26Q-14 -14 -6 -8ZM15 2Q28 -10 20 -26Q14 -14 6 -8Z" fill="#FFE27A" ${L}/><path d="M-9 0L-4 -14L0 -4L4 -16L9 0Z" fill="#2FA866" ${L}/>`,
    robot: `<path d="M0 -14V-28" ${L}/><circle cy="-31" r="5" fill="#FF6B5E" ${L}/><rect x="-19" y="-15" width="38" height="19" rx="5" fill="#A9BBCB" ${L}/><circle cx="-10" cy="-6" r="3" fill="#FFE27A"/><circle cx="0" cy="-6" r="3" fill="#5DE2A5"/><circle cx="10" cy="-6" r="3" fill="#FF8FB8"/>`,
    bee: `<path d="M-8 0Q-12 -16 -18 -22M8 0Q12 -16 18 -22" fill="none" ${L}/><circle cx="-19" cy="-24" r="5" fill="#FFC21A" ${L}/><circle cx="19" cy="-24" r="5" fill="#FFC21A" ${L}/><path d="M-18 3Q0 -10 18 3" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`,
    rock: `<path d="M-18 4L-26 -10L-15 -10L-18 -26L-6 -15L0 -33L6 -15L18 -26L15 -10L26 -10L18 4Q0 -6 -18 4Z" fill="#FF4F9A" ${L}/>`,
    chef: `<path d="M-15 4V-8C-30 -10 -24 -29 -11 -24C-7 -36 9 -36 12 -24C25 -28 29 -9 15 -8V4Z" fill="#fff" ${L}/><path d="M-15 -2H15" stroke="#BFD3E6" stroke-width="3"/>`
  };
  function extra(o, p) {
    const f = lens(p), T = K;
    if (o === 'pirate') return `<path d="M${f.x - 24} ${f.y - 10}L${f.x + (f.one ? 20 : 19)} ${f.y - 5}" stroke="${T}" stroke-width="2.500"/><ellipse cx="${f.one ? f.x : f.x + 7}" cy="${f.y}" rx="6.500" ry="6" fill="${T}"/>`;
    if (o === 'owl') return (f.one ? [0] : [-8, 8]).map(d => `<circle cx="${f.x + d}" cy="${f.y}" r="7.500" fill="#fff" fill-opacity=".35" stroke="#0B7A75" stroke-width="3.500"/>`).join('') + (f.one ? `<path d="M52 36L66 32" stroke="#0B7A75" stroke-width="3.500"/>` : '');
    if (o === 'space') return `<circle cx="${p === 'n' ? 46 : 50}" cy="${p === 'p' ? 36 : 42}" r="${p === 'p' ? 27 : 36}" fill="#BDEBFF" fill-opacity=".35" stroke="#fff" stroke-width="4"/><path d="M${p === 'p' ? 32 : 24} ${p === 'p' ? 28 : 30}q4 -10 12 -13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (o === 'rock') return (f.one ? `<path d="M34 33H58L54 45H38Z" fill="${K}"/><path d="M40 36L45 42" stroke="#fff" stroke-width="2.500"/>` : `<path d="M${f.x - 18} ${f.y - 7}H${f.x + 18}L${f.x + 14} ${f.y + 5}H${f.x + 4}L${f.x} ${f.y - 1}L${f.x - 4} ${f.y + 5}H${f.x - 14}Z" fill="${K}"/><path d="M${f.x - 13} ${f.y - 4}l5 6M${f.x + 5} ${f.y - 4}l5 6" stroke="#fff" stroke-width="2.500"/>`);
    if (o === 'detective') return `<path d="M74 74L84 88" ${L} style="stroke-width:7"/><circle cx="70" cy="67" r="10" fill="#CFF3FF" fill-opacity=".8" ${L}/><path d="M65 65q1 -4 5 -5" stroke="#fff" stroke-width="3" fill="none"/>`;
    if (o === 'hero') return (f.one ? `<path d="M34 34Q45 26 58 36Q50 47 36 43Z" fill="#E8402F" ${L}/><circle cx="45" cy="38" r="4" fill="#fff"/><circle cx="45" cy="38" r="2" fill="${K}"/>` : `<path d="M${f.x - 18} ${f.y - 6}Q${f.x} ${f.y - 11} ${f.x + 18} ${f.y - 6}Q${f.x + 16} ${f.y + 6} ${f.x + 6} ${f.y + 6}L${f.x} ${f.y + 2}L${f.x - 6} ${f.y + 6}Q${f.x - 16} ${f.y + 6} ${f.x - 18} ${f.y - 6}Z" fill="#E8402F" ${L}/><circle cx="${f.x - 7}" cy="${f.y - 1}" r="4" fill="#fff"/><circle cx="${f.x + 7}" cy="${f.y - 1}" r="4" fill="#fff"/><circle cx="${f.x - 7}" cy="${f.y - 1}" r="2" fill="${K}"/><circle cx="${f.x + 7}" cy="${f.y - 1}" r="2" fill="${K}"/>`);
    if (o === 'snow') return `<path d="M30 72Q50 82 70 72V79Q50 88 30 79Z" fill="#FF6B5E" ${L}/><path d="M60 78L64 94L72 91L68 76Z" fill="#FF6B5E" ${L}/>`;
    return '';
  }
  const wings = { dragon: '#2FA866', bee: '#D9F4FF' };
  const behind = o => wings[o] ? `<path d="M42 60Q20 30 4 40Q8 52 6 62Q16 60 18 70Q30 64 42 72ZM58 60Q80 30 96 40Q92 52 94 62Q84 60 82 70Q70 64 58 72Z" fill="${wings[o]}" ${L}/>` : o === 'hero' ? `<path d="M36 52L12 90Q24 84 32 92Q42 84 50 92Q58 84 68 92Q76 84 88 90L64 52Z" fill="#E8402F" ${L}/>` : '';
  function inner(c, o, mood) {
    const w = c === c.toUpperCase(), p = c.toLowerCase(), T = TEAM[w ? 'w' : 'b'], a = AT[p];
    return (o ? behind(o) : '') + BODY[p](T) + face(p, T, mood) + (o ? extra(o, p) + `<g transform="translate(${a.hx} ${a.hy}) scale(${o === 'flower' ? 1 : .92})${p === 'n' ? ' rotate(12)' : ''}">${HAT[o]}</g>` : '');
  }
  const piece = (c, o, mood) => c === '#' ? rock : `<svg class="pc" viewBox="0 0 100 100" aria-hidden="true">${inner(c, o, mood)}</svg>`;
  const rock = `<svg class="pc" viewBox="0 0 100 100" aria-hidden="true"><path d="M12 84C8 62 22 60 26 44C32 24 56 20 66 34C74 44 90 52 90 84Z" fill="#8C9AA8"/><path d="M66 34C74 44 90 52 90 84H64C72 64 62 50 66 34Z" fill="#6C7B8B"/><path d="M12 84C8 62 22 60 26 44C32 24 56 20 66 34C74 44 90 52 90 84Z" fill="none" stroke="#3D4A58" stroke-width="3.500" stroke-linejoin="round"/><path d="M36 42Q42 34 50 36" stroke="#C6D0DA" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  const starPath = 'M50 8L62 37L93 39L69 59L77 90L50 73L23 90L31 59L7 39L38 37Z';
  const star = `<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="${starPath}" fill="#FFC21A" stroke="#A85B00" stroke-width="5" stroke-linejoin="round"/><path d="M50 18L57 40L34 42Z" fill="#FFE88F"/></svg>`;
  const flag = `<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="M28 92V10" stroke="#6A3D1C" stroke-width="8" stroke-linecap="round"/><path d="M31 14C50 4 62 26 86 14V52C62 64 50 42 31 52Z" fill="#FF6B5E" stroke="#8E241B" stroke-width="4" stroke-linejoin="round"/></svg>`;

  // sticker = piece in an outfit on a coloured disc with a white cut-out edge
  // every outfit there is; a game lists the ones it uses in window.STICKER_SETS (see its config.js)
  const ALL = [
    ['party', 'Party', '#FFD166'],
    ['builder', 'Builder', '#7FD1C7'],
    ['flower', 'Garden', '#A7DB7B'],
    ['cowboy', 'Cowboy', '#FFB38A'],
    ['pirate', 'Pirate', '#6CC7F0'],
    ['knight', 'Armour', '#F29CB7'],
    ['snow', 'Snowy', '#BFE6FA'],
    ['wizard', 'Wizard', '#C6B4F5'],
    ['owl', 'Owl', '#F6D9A8'],
    ['space', 'Space', '#3F3A8C'],
    ['hero', 'Super', '#FFE27A'],
    ['chef', 'Chef', '#FF9C8A'],
    ['dragon', 'Dragon', '#FFD98A'],
    ['ninja', 'Ninja', '#9FD8F5'],
    ['robot', 'Robot', '#C6B4F5'],
    ['detective', 'Detective', '#F7C6A3'],
    ['bee', 'Bumblebee', '#A7DB7B'],
    ['rock', 'Rock star', '#FFE27A']
  ];
  const SETS = (G.STICKER_SETS || ALL.map(x => x[0])).map(k => ALL.find(x => x[0] === k));
  const NAMES = { p: 'Pawn', r: 'Rook', n: 'Knight', b: 'Bishop', q: 'Queen', k: 'King' };
  const ORDER = ['p', 'r', 'b', 'n', 'q', 'k'];
  function sticker(id) {
    const [o, p] = id.split('-'), s = SETS.find(x => x[0] === o);
    const dots = o === 'space' ? [[22, 30], [78, 26], [84, 58], [16, 62], [30, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.800" fill="#fff"/>`).join('') : `<path d="M10 66A41 41 0 0 0 90 66Q50 84 10 66Z" fill="#fff" fill-opacity=".45"/>`;
    return `<svg class="stk" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff"/><circle cx="50" cy="50" r="42" fill="${s[2]}"/>${dots}<g transform="translate(13 16) scale(.74)">${inner(p.toUpperCase(), o)}</g></svg>`;
  }
  const stickerName = id => { const [o, p] = id.split('-'); return SETS.find(x => x[0] === o)[1] + ' ' + NAMES[p]; };

  // ---------- scenery ----------
  const D = {
    pine: (x, y, s = 1, c = '#1F8A5B') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="1" rx="17" ry="4" fill="#000" opacity=".12"/><rect x="-3" y="-9" width="6" height="10" fill="#8A5A34"/><path d="M0 -52L16 -26H9L20 -8H-20L-9 -26H-16Z" fill="${c}"/><path d="M0 -52L16 -26H9L20 -8H4Z" fill="#000" opacity=".13"/></g>`,
    tree: (x, y, s = 1, c = '#5DBB57') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="1" rx="18" ry="4" fill="#000" opacity=".12"/><path d="M-3 0V-18H4V0Z" fill="#8A5A34"/><path d="M-20 -26a13 13 0 0 1 9 -17a14 14 0 0 1 25 2a12 12 0 0 1 4 22q-8 6 -18 3q-14 4 -20 -10z" fill="${c}"/><path d="M14 -41a12 12 0 0 1 4 22q-8 6 -18 3q18 -6 14 -25z" fill="#000" opacity=".12"/></g>`,
    palm: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="1" rx="16" ry="4" fill="#000" opacity=".12"/><path d="M-3 0Q0 -24 8 -42L12 -40Q6 -22 5 0Z" fill="#B27A45"/>${[-160, -120, -60, -15, 20].map(a => `<path transform="translate(10 -42) rotate(${a})" d="M0 0Q16 -12 30 2Q14 0 0 4Z" fill="#2FA866"/>`).join('')}<circle cx="8" cy="-38" r="3" fill="#7A4A22"/></g>`,
    tower: (x, y, s = 1, c = '#F7E3BE', r = '#FF6B5E') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="24" ry="5" fill="#000" opacity=".12"/><path d="M-15 0V-46H15V0Z" fill="${c}"/><path d="M4 -46H15V0H4Z" fill="#000" opacity=".1"/><path d="M-19 -44V-58H-11V-53H-4V-58H4V-53H11V-58H19V-44Z" fill="${c}"/><path d="M-6 0V-10a6 6 0 0 1 12 0V0Z" fill="#7A4A22"/><rect x="-3" y="-34" width="6" height="10" rx="3" fill="#5B4636"/><path d="M0 -58V-78" stroke="#7A4A22" stroke-width="2.500"/><path d="M1 -78L18 -72L1 -66Z" fill="${r}"/></g>`,
    cone: (x, y, s = 1, c = '#8E79E8') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="20" ry="5" fill="#000" opacity=".14"/><path d="M-12 0L-10 -44H10L12 0Z" fill="#E9DDFB"/><path d="M3 -44H10L12 0H4Z" fill="#000" opacity=".1"/><path d="M-18 -42L0 -84L18 -42Z" fill="${c}"/><path d="M0 -84L18 -42H5Z" fill="#000" opacity=".15"/><circle cy="-28" r="5" fill="#FFD23F"/></g>`,
    peak: (x, y, s = 1, c = '#8FB3CF') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0L-6 -92Q0 -100 7 -91L62 0Z" fill="${c}"/><path d="M0 -97Q4 -97 7 -91L62 0H14Q24 -40 0 -97Z" fill="#000" opacity=".12"/><path d="M-24 -61L-6 -92Q0 -100 7 -91L26 -59L14 -66L5 -54L-6 -66L-14 -56Z" fill="#fff"/></g>`,
    tent: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="34" ry="5" fill="#000" opacity=".12"/><path d="M-28 0V-22H28V0Z" fill="#fff"/>${[-28, -9, 10].map(a => `<path d="M${a} 0V-22H${a + 9}V0Z" fill="#FF6B5E"/>`).join('')}<path d="M-34 -20Q-12 -30 0 -54Q12 -30 34 -20Q17 -14 0 -20Q-17 -14 -34 -20Z" fill="#FF6B5E"/><path d="M-10 -20Q-3 -34 0 -54Q3 -34 10 -20Q0 -23 -10 -20Z" fill="#fff"/><path d="M0 -54V-66L12 -61L0 -57" fill="#FFC21A" stroke="#7A4A22" stroke-width="1.500"/></g>`,
    bloom: (x, y, c = '#FF7FA8') => `<g transform="translate(${x} ${y})"><path d="M0 0V-9" stroke="#2C8B4B" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => `<circle r="3" cx="${(3.8 * Math.cos(a * .01745)).toFixed(1)}" cy="${(-11 + 3.8 * Math.sin(a * .01745)).toFixed(1)}" fill="${c}"/>`).join('')}<circle cy="-11" r="2.200" fill="#FFE27A"/></g>`,
    ship: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 -8V-62" stroke="#7A4A22" stroke-width="4"/><path d="M2 -58Q30 -46 28 -16Q14 -22 2 -16Z" fill="#fff"/><path d="M-6 -54Q-26 -40 -24 -16Q-14 -20 -6 -16Z" fill="#FFE9C2"/><path d="M-36 -10H38Q32 10 20 12H-20Q-32 8 -36 -10Z" fill="#B8713A"/><path d="M4 -10H38Q32 10 20 12H4Z" fill="#000" opacity=".13"/><path d="M-2 -62L14 -68L-2 -74Z" fill="#FF6B5E"/></g>`,
    fence: (x, y) => `<g transform="translate(${x} ${y})" stroke="#A8693A" stroke-width="4" stroke-linecap="round"><path d="M0 0V-14M16 0V-14M32 0V-14M48 0V-14M-5 -10H53M-5 -4H53"/></g>`,
    cloud: (x, y, s = 1, o = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-40 10a13 13 0 0 1 6 -25a20 20 0 0 1 36 -6a16 16 0 0 1 28 10a11 11 0 0 1 4 21z" fill="#fff" opacity="${o}"/>`,
    cactus: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="1" rx="14" ry="4" fill="#000" opacity=".12"/><path d="M0 0V-34M0 -12H-12V-22M0 -18H12V-28" stroke="#2F9E62" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`,
    planet: (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x} ${y - r}a${r} ${r} 0 0 1 0 ${r * 2}a${r * 1.3} ${r * 1.3} 0 0 0 0 ${-r * 2}z" fill="#000" opacity=".15"/><ellipse cx="${x}" cy="${y}" rx="${r * 1.7}" ry="${r * .4}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" transform="rotate(-18 ${x} ${y})"/>`,
    candy: (x, y, s = 1, c = '#FF7FA8') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-34" stroke="#fff" stroke-width="5"/><circle cy="-44" r="16" fill="${c}"/><path d="M0 -44a5 5 0 0 1 8 4a9 9 0 0 1 -16 2a12 12 0 0 1 14 -18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
    shroom: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0Q-4 -10 -6 -18H6Q4 -10 7 0Z" fill="#FFF3DC"/><path d="M-20 -16Q-16 -38 0 -38T20 -16Q0 -10 -20 -16Z" fill="#FF6B5E"/><circle cx="-7" cy="-26" r="3.500" fill="#fff"/><circle cx="6" cy="-29" r="3" fill="#fff"/><circle cx="11" cy="-20" r="2.500" fill="#fff"/></g>`
  };
  // One island on the journey map (400 x 330). Decorations stay clear of the path.
  const LAND = [
    ['#8ED16F', '#6FB555', () => D.tent(200, 118, 1.25) + D.tree(78, 120, .9) + D.tree(330, 128) + D.bloom(120, 268) + D.bloom(286, 272, '#FF9C40') + D.bloom(60, 190, '#fff')],
    ['#F3D08C', '#D9AE62', () => D.tower(202, 116, 1) + D.tower(76, 118, .7, '#E9D2A6', '#2FA7DB') + D.tower(330, 124, .75, '#E9D2A6', '#FFC21A') + D.cactus(60, 236, .7) + D.cactus(344, 254, .7)],
    ['#A3D86F', '#7DBB50', () => D.tree(90, 116, 1.1, '#F58FB0') + D.tree(200, 104, 1.2, '#FFB0C8') + D.tree(318, 120, 1.1, '#F58FB0') + D.bloom(52, 200) + D.bloom(350, 216, '#fff') + D.bloom(180, 276, '#FF9C40') + D.bloom(226, 270)],
    ['#C9D667', '#A5B446', () => D.fence(66, 116) + D.fence(280, 116) + D.tree(196, 112, 1.2) + D.tree(50, 210, .7) + D.tree(352, 236, .8)],
    ['#FFE3A3', '#E8BF6B', () => D.palm(84, 124, 1.2) + D.palm(320, 122, 1.2) + D.ship(204, 88, .95) + D.palm(46, 230, .7) + D.palm(350, 244, .7)],
    ['#9FC9A0', '#79A87C', () => D.tower(150, 118, .95, '#DDE4EC', '#5B3FC4') + D.tower(204, 108, 1.15, '#DDE4EC', '#FF6B5E') + D.tower(260, 118, .95, '#DDE4EC', '#5B3FC4') + D.pine(64, 122, .9) + D.pine(342, 128, .9)],
    ['#F4FAFF', '#C4DDEE', () => D.peak(120, 126, .95) + D.peak(284, 128, .85) + D.peak(204, 122, 1.15, '#7C9FC0') + D.pine(46, 214, .7, '#4F9E8F') + D.pine(354, 236, .75, '#4F9E8F')],
    ['#B9A5F0', '#9079D6', () => D.cone(202, 116, 1.05) + D.cone(98, 122, .75, '#FF7FA8') + D.cone(308, 124, .8, '#2FA7DB') + D.shroom(48, 216, .8) + D.shroom(352, 240, .8)]
  ];
  const BLOB = 'M34 200C6 120 62 70 128 74C170 44 246 48 284 72C350 66 398 126 370 198C392 262 338 304 270 300C214 318 158 314 118 302C58 304 18 262 34 200Z';
  const PATH = 'M66 168C120 128 160 150 200 168S292 190 338 160C376 176 350 232 300 236S228 214 190 236S108 276 74 240';
  const NODE = [[17, 50], [34, 45], [55, 52], [80, 50], [70, 72], [42, 73]];
  function island(i) {
    const [a, b, d] = LAND[i];
    return `<svg viewBox="0 0 400 330" aria-hidden="true"><path d="${BLOB}" transform="translate(-8 4) scale(1.040)" fill="#fff" opacity=".28"/><path d="${BLOB}" transform="translate(0 13)" fill="${b}"/><path d="${BLOB}" fill="${a}"/><path d="M68 165C100 142 122 144 136 148S190 172 220 172S290 178 320 165S330 236 280 238S204 238 168 241" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 19"/>${d()}</svg>`;
  }
  // Adventure backdrops (400 x 170)
  const hills = (c1, c2) => `<path d="M0 118Q70 78 150 108T300 96T400 112V170H0Z" fill="${c1}"/><path d="M0 142Q90 112 190 136T400 130V170H0Z" fill="${c2}"/>`;
  const stars = [[30, 20], [80, 44], [130, 16], [210, 36], [260, 14], [320, 40], [370, 18], [174, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('');
  const SCENE = {
    pirate: ['#7FD6F5', () => D.cloud(80, 34, .7) + D.cloud(320, 28, .6) + `<path d="M0 104Q25 94 50 104T100 104T150 104T200 104T250 104T300 104T350 104T400 104V170H0Z" fill="#1C9CC4"/>` + D.ship(292, 108, 1.15) + `<path d="M0 134Q90 104 170 170H0Z" fill="#FFE3A3"/>` + D.palm(48, 134, 1.1)],
    space: ['#2C2769', () => stars + D.planet(316, 54, 24, '#FF9C40') + D.planet(74, 46, 13, '#FF7FA8') + `<path d="M0 138Q200 92 400 138V170H0Z" fill="#8E86D8"/><ellipse cx="110" cy="146" rx="20" ry="5" fill="#6C63BE"/><ellipse cx="270" cy="140" rx="28" ry="6" fill="#6C63BE"/>`],
    candy: ['#FFD1E3', () => D.cloud(90, 36, .7) + D.cloud(300, 30, .8) + hills('#FF9FC2', '#FFE9F2') + D.candy(62, 142, 1) + D.candy(336, 138, 1.15, '#7FD1C7') + D.candy(286, 146, .7, '#FFC21A')],
    snow: ['#CDEBFA', () => D.peak(90, 136, 1) + D.peak(310, 138, 1.1) + D.peak(208, 134, .75, '#A7C6DE') + `<path d="M0 134Q100 116 200 134T400 130V170H0Z" fill="#fff"/>` + D.pine(40, 146, .8, '#4F9E8F') + D.pine(356, 148, .9, '#4F9E8F')],
    jungle: ['#BDEBA6', () => hills('#5DBB57', '#2F9254') + D.palm(50, 146, 1.2) + D.palm(350, 148, 1.3) + D.tree(306, 140, 1) + D.shroom(108, 152, .7)],
    castle: ['#FFD9A0', () => D.cloud(70, 36, .6) + hills('#D9B36C', '#8FBF6A') + D.tower(280, 134, 1, '#DDE4EC', '#5B3FC4') + D.tower(322, 134, 1.25, '#DDE4EC') + D.tower(364, 134, 1, '#DDE4EC', '#5B3FC4') + D.pine(40, 144, .9)],
    magic: ['#5B4AA8', () => stars + hills('#7F6BD0', '#A995EE') + D.cone(320, 138, 1.05) + D.shroom(58, 150, 1) + D.shroom(94, 156, .6)],
    desert: ['#FFE2B0', () => `<circle cx="330" cy="40" r="20" fill="#FFC21A"/><path d="M40 128L110 56L184 128Z" fill="#EDBB6A"/><path d="M110 56L184 128H128Z" fill="#CC9548"/>` + `<path d="M0 128Q100 112 200 130T400 120V170H0Z" fill="#F6CE86"/>` + D.cactus(300, 146, 1) + D.cactus(356, 150, .7)]
  };
  const scene = k => `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="170" fill="${SCENE[k][0]}"/>${SCENE[k][1]()}</svg>`;
  const gift = (c, r) => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="92" rx="36" ry="5" fill="#000" opacity=".15"/><rect x="16" y="44" width="68" height="46" rx="5" fill="${c}"/><path d="M62 44H84V85a5 5 0 0 1 -5 5H62Z" fill="#000" opacity=".1"/><rect class="lid" x="11" y="32" width="78" height="17" rx="5" fill="${c}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><rect x="43" y="32" width="14" height="58" fill="${r}"/><path d="M50 32C30 32 26 10 40 12C48 13 50 24 50 32C50 24 52 13 60 12C74 10 70 32 50 32Z" fill="${r}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></svg>`;
  const box = d => `<svg class="ob" viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;
  const obj = {
    key: box(`<circle cx="32" cy="36" r="19" fill="#FFC21A" stroke="#7A3F00" stroke-width="5"/><circle cx="32" cy="36" r="7" fill="#7A3F00"/><path d="M46 50L78 82M64 68L74 58M74 78L82 70" stroke="#7A3F00" stroke-width="15" stroke-linecap="round"/><path d="M46 50L78 82M64 68L74 58M74 78L82 70" stroke="#FFC21A" stroke-width="7" stroke-linecap="round"/>`),
    door: box(`<path d="M18 92V42a32 32 0 0 1 64 0V92Z" fill="#8A5230" stroke="#4A2812" stroke-width="5"/><path d="M50 12V92M19 60H81" stroke="#4A2812" stroke-width="4"/><circle cx="50" cy="56" r="14" fill="#FFC21A" stroke="#7A3F00" stroke-width="4"/><path d="M50 52V62" stroke="#7A3F00" stroke-width="6" stroke-linecap="round"/>`),
    open: box(`<path d="M18 92V42a32 32 0 0 1 64 0V92Z" fill="#FFF3B8" stroke="#4A2812" stroke-width="6"/><path d="M50 30L56 48L74 50L60 62L64 80L50 70L36 80L40 62L26 50L44 48Z" fill="#FFC21A"/>`),
    gem: box(`<path d="M28 22H72L90 44L50 90L10 44Z" fill="#3DD6E0" stroke="#0B5F6B" stroke-width="5" stroke-linejoin="round"/><path d="M28 22L38 44L50 22L62 44L72 22M10 44H90M38 44L50 90L62 44" stroke="#0B5F6B" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M50 22L62 44H38Z" fill="#fff" opacity=".6"/>`),
    maze: box(`<rect x="12" y="12" width="76" height="76" rx="12" fill="#FFD98A" stroke="#6A3D1C" stroke-width="5"/><path d="M12 38H42V62H62V30M88 58H76M30 88V74" fill="none" stroke="#6A3D1C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`),
    gate: box(`<path d="M16 90V46a34 34 0 0 1 68 0V90H66V48a16 16 0 0 0 -32 0V90Z" fill="#C6B4F5" stroke="#3B2A78" stroke-width="5" stroke-linejoin="round"/><path d="M50 40L55 52L68 53L58 62L61 75L50 68L39 75L42 62L32 53L45 52Z" fill="#FFC21A" stroke="#7A3F00" stroke-width="3" stroke-linejoin="round"/>`),
    shrine: box(`<path d="M6 50Q50 4 94 50Q50 96 6 50Z" fill="#fff" stroke="#0B5F6B" stroke-width="6"/><circle cx="50" cy="50" r="20" fill="#2FA7DB"/><circle cx="50" cy="50" r="9" fill="#12333F"/><circle cx="57" cy="42" r="5" fill="#fff"/>`),
    camp: box(`<path d="M50 12Q78 40 70 62Q66 78 50 78Q34 78 30 62Q28 48 40 38Q42 48 48 48Q54 34 50 12Z" fill="#FF8A3D" stroke="#8E2F10" stroke-width="5" stroke-linejoin="round"/><path d="M50 46Q62 58 58 68Q50 76 42 68Q40 58 50 46Z" fill="#FFE27A"/><path d="M20 82L80 92M80 82L20 92" stroke="#6A3D1C" stroke-width="9" stroke-linecap="round"/>`),
    event: box(`<circle cx="50" cy="50" r="43" fill="#FF8FB8" stroke="#7A1F4B" stroke-width="5"/><path d="M50 7A43 43 0 0 1 50 93A58 58 0 0 0 50 7Z" fill="#7A1F4B" opacity=".15"/><path d="M35 38Q36 22 51 22Q67 23 65 38Q63 47 53 51Q50 53 50 60" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="77" r="6.500" fill="#fff"/>`),
    spark: box(`<path d="M50 4Q56 40 96 50Q56 58 50 96Q44 58 4 50Q44 40 50 4Z" fill="#FFD23F" stroke="#8A4B00" stroke-width="5" stroke-linejoin="round"/>`),
    train: `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M12 14H54V58H12Z" fill="#E8402F"/><rect x="20" y="22" width="24" height="18" rx="3" fill="#CFF3FF"/><path d="M50 32H104Q112 32 112 44V58H50Z" fill="#2FA7DB"/><path d="M84 32V14H78L76 8H100L98 14H94V32Z" fill="#33224F"/><path d="M6 8H60V16H6Z" fill="#33224F"/><circle cx="28" cy="62" r="13" fill="#33224F"/><circle cx="68" cy="65" r="10" fill="#33224F"/><circle cx="96" cy="65" r="10" fill="#33224F"/><circle cx="28" cy="62" r="5" fill="#FFC21A"/><circle cx="68" cy="65" r="4" fill="#FFC21A"/><circle cx="96" cy="65" r="4" fill="#FFC21A"/></svg>`,
    car: c => `<svg viewBox="0 0 70 80" aria-hidden="true"><path d="M2 54H68" stroke="#33224F" stroke-width="5"/><path d="M8 28H62V56H8Z" fill="${c}"/><path d="M8 28H62V36H8Z" fill="#fff" opacity=".35"/><circle cx="21" cy="66" r="9" fill="#33224F"/><circle cx="49" cy="66" r="9" fill="#33224F"/></svg>`
  };
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icon = {
    map: ic('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'), sun: ic('<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 14h18M12 9C7 9 6 3 9 3s3 6 3 6 0-6 3-6 2 6-3 6z"/>'),
    quest: ic('<path d="M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"/>'), eye: ic('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    book: ic('<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>'), me: ic('<circle cx="12" cy="8" r="4.500"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
    say: ic('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'), mute: ic('<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'), x: ic('<path d="M5 5l14 14M19 5L5 19"/>'),
    lock: ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), ok: ic('<path d="M4 13l5 5L20 6"/>'), hint: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.8.700 1 1.500 1 2.500h6c0-1 .2-1.800 1-2.500A6 6 0 0 0 12 3z"/>'),
    undo: ic('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6"/>'), go: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'), again: ic('<path d="M20 11a8 8 0 1 0-2.300 6"/><path d="M20 4v7h-7"/>')
  };
  G.Art = { piece, inner, sticker, stickerName, SETS, NAMES, ORDER, star, flag, island, NODE, scene, gift, icon, D, obj };
})(window);
