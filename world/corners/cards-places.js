// The 48 wonders of the album as places in the world of the flying nest: what stands there, and what it does when she flies by.
// cards-scene.js loads this file and plays the acts. Units: 1 = one unit of the world; [0, 0] is the ground in the middle of the place
// (up is negative), and what stands there fits in x -150…150, y -195…10. Up in space there is no ground, only the same box.
//   put(id, art, act)      art: SVG text; a <g class="p-name"> is a part an act can move
//   card(id, { … })        the same drawing as her card, cut in parts: { drop: [0, 1], neck: [8, 10], … } are the numbers of its elements
// An act reads like a story, from top to bottom. ride, carry and rest take their time; the others start there and go on by themselves:
//   s.ride([[x, y, size, turn, front], …], ms)          the nest goes through these points (size 1 = 100 wide; front 0 = behind the place)
//   s.carry(part, [[dx, dy, turn], …], [x, y, size], ms) the part moves with the nest sitting on it
//   s.move(part, [transform or keyframe, …], ms, { o: [x, y] pivot, d: delay, n: times, hold })
//   s.put(art, x, y, frames, ms, { d, hold, back })      something that comes only for the act
//   s.tone(note, delay, long, kind, loud, to) · s.dark(0…1) · s.flood(ms) · s.shake() · s.tow(art, ms) on the nest · s.rest(ms)
(function () {
  const W = Mellis.world, { path, dot, group, pica } = W.def('cards').own;
  const INK = '#3a3a5c', PLACES = {}, SPACE = [], T = (x, y = 0, r = 0, k = 1, ky = k) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${k}, ${ky})`;
  const put = (id, art, act, more) => { PLACES[id] = { art, act, ...more }; if (id[0] === 's') SPACE.push(id); };
  const part = (name, art, more = '') => `<g class="p-${name}" ${more}>${art}</g>`;
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const HIDE = 'opacity="0"';
  const shown = (from, to) => [{ opacity: 0, transform: from }, { opacity: 1, transform: to || 'none' }];

  // ---------- Her card, cut in parts ----------
  const cards = {};
  function card(id, spec = {}) {
    const { k = 1.5, x = 0, y = 0, drop = [], ...parts } = spec, space = id[0] === 's';
    const box = document.createElement('template');
    box.innerHTML = cards[id].svg.replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${(n * 1.12 / k * 1.02).toFixed(2)}"`).replace(/var\(--ink, #3a3a5c\)/g, INK);
    const of = (i) => Object.keys(parts).find((p) => parts[p].some((r) => (Array.isArray(r) ? i >= r[0] && i <= r[1] : i === r)));
    let out = '', open = null;
    [...box.content.firstElementChild.children].forEach((el, i) => {
      if (drop.includes(i) && el.tagName !== 'defs') return;
      const p = of(i);
      if (p !== open) { if (open) out += '</g>'; if (p) out += `<g class="p-${p}">`; open = p; }
      out += el.outerHTML;
    });
    return `<g transform="translate(${x - 80 * k} ${y - (space ? 60 * k + 120 : 98 * k)}) scale(${k})" stroke="none">${out}${open ? '</g>' : ''}</g>`; // in a card, what has no line has no line
  }

  // ---------- Little things ----------
  const P = {
    star: path('M0 -11L3 -4L11 -3L5 3L7 11L0 7L-7 11L-5 3L-11 -3L-3 -4Z', '#ffdf52', 2.4),
    note: path('M5 5V-14Q13 -13 14 -5', 'none', 3) + `<ellipse cx="0" cy="6" rx="6" ry="4.6" fill="#8b5cf0" stroke-width="2.4"/>`,
    leaf: path('M-9 5Q-6 -9 10 -7Q8 9 -9 5M-9 5L3 -2', '#6fc04e', 2.2),
    petal: path('M-6 4Q-7 -7 5 -6Q8 5 -6 4', '#ff9ecb', 1.8),
    drop: path('M0 -9Q8 2 0 7Q-8 2 0 -9', '#7fd4ff', 2),
    olive: `<ellipse rx="5" ry="6.6" fill="#6f7d2f" stroke-width="2"/>` + path('M0 -6Q3 -12 8 -12', 'none', 2),
    stone: path('M-9 6L-8 -5L2 -8L10 -2L8 7Z', '#cbbfa6', 2.4),
    rock: path('M-17 13L-15 -9L3 -16L18 -5L15 13Z', '#e08b80', 3),
    puff: path('M-22 9Q-27 -3 -14 -5Q-9 -17 4 -10Q18 -14 19 -2Q30 2 22 9Z', '#ffffff', 2.6),
    dust: path('M-14 6Q-18 -3 -8 -4Q-2 -12 6 -5Q16 -5 13 6Z', '#f4e3c2', 2),
    bubble: dot(0, 0, 8, '#dff8ff88', 2) + dot(-2, -3, 2, '#fff'),
    feather: path('M-12 9Q-8 -9 12 -12Q9 7 -7 6M-12 9L4 -4', '#ffd23f', 2.2),
    fish: path('M-15 -8L-7 -2Q3 -12 14 0Q3 12 -7 3L-15 8Z', '#ff9f3f', 2.6) + path('M0 -6Q3 0 0 6', 'none', 5) + path('M0 -6Q3 0 0 6', '#fff', 2.4) + dot(8, -2, 2.1, INK),
    banana: path('M-13 -7Q-2 9 13 -5Q12 11 -2 11Q-14 8 -13 -7Z', '#ffe14d', 2.6),
    bird: path('M-12 1Q-6 -9 2 -4Q8 -12 13 -3Q8 8 -3 6Z', '#ffd86b', 2.4) + path('M-3 -2Q-9 -14 -14 -9Q-10 0 -3 2', '#ffb84d', 2.2) + dot(7, -4, 1.9, INK) + path('M13 -3L18 -1L12 1', '#ff8a45', 1.8),
    earth: dot(0, 0, 9, '#3a86ff', 2.4) + path('M-6 -3Q-2 -7 3 -4Q3 1 -2 2ZM1 5Q5 2 7 4Q4 8 1 5', '#5cc46a', 0),
    ring: dot(0, 0, 14, 'none', 5) + `<circle r="14" fill="none" stroke="#fff7c9" stroke-width="2.4"/>`,
    flag: path('M0 0V-34', 'none', 3.4) + path('M0 -34L24 -27L0 -19Z', '#ff695c', 2.6),
  };
  const say = (t, x, y, size = 26, c = '#fff') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}" stroke="${INK}" stroke-width="${size * .2}" paint-order="stroke" font-family="inherit">${t}</text>`;
  const cloud = (x, y, k = 1, c = '#fff') => group(`translate(${x} ${y}) scale(${k})`, path('M-50 14Q-58 -8 -32 -9Q-22 -33 2 -21Q28 -29 34 -7Q58 -8 50 14Z', c, 3 / k));
  const olive = (x, y, k = 1) => group(`translate(${x} ${y}) scale(${k})`, path('M-4 0Q2 -12 -5 -24L5 -25Q3 -12 9 0Z', '#94653f', 2.6) + dot(-11, -28, 12, '#7d9a55', 2.6) + dot(10, -30, 12, '#8fae62', 2.6) + dot(-1, -39, 13, '#9dbb6d', 2.6) + dot(-10, -27, 2.4, '#4d5a24') + dot(8, -34, 2.4, '#4d5a24') + dot(-1, -44, 2.4, '#4d5a24'));
  const cherry = (x, y, k, name) => group(`translate(${x} ${y}) scale(${k})`, path('M-5 0Q3 -16 -4 -34L-15 -45M-2 -30L12 -47M5 0Q0 -16 3 -34', '#8a5a48', 5) + part(name, dot(-17, -50, 17, '#ffb3d4', 2.8) + dot(14, -54, 18, '#ff9ecb', 2.8) + dot(-1, -68, 17, '#ffc7e0', 2.8) + dot(-18, -52, 3, '#fff') + dot(12, -60, 3, '#fff') + dot(0, -73, 3, '#fff')));
  const falls = (s, art, n, ms = 2600, top = -210, d = 0) => { for (let i = 0; i < n; i++) s.put(art, -130 + (i * 97) % 260, top, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(12, 40, 80) }, { opacity: 1, transform: T(-10, -top - 40, 220) }, { opacity: 0, transform: T(4, -top, 300) }], ms, { d: d + i * ms / n * .7 }); };
  const pop = (s, art, x, y, i = 0, ms = 1100) => s.put(art, x, y, [{ opacity: 0, transform: T(0, 0, 0, .2) }, { opacity: 1, transform: T(0, -14, -12, 1.25) }, { opacity: 0, transform: T(0, -44, 14, .9) }], ms, { d: i });

  // ====================================================================================================================
  //  PLACES
  // ====================================================================================================================
  const make = {
    // The dry walls rise one by one, the olive trees come out, and the nest runs along the terraces picking olives
    w01() {
      const wall = (i) => { const y = -4 - i * 33, a = -128 + i * 17, b = 128 - i * 12; return part('t' + i, path(`M${a - 4} ${y}Q${(a + b) / 2} ${y - 11} ${b + 4} ${y}V${y + 22}H${a - 4}Z`, '#d8cbb0', 3) + path(`M${a} ${y + 11}H${b}M${a + 26} ${y - 2}v13m42 -15v15m46 -15v15m40 -12v12M${a + 44} ${y + 11}v10m44 -10v10m44 -10v10`, 'none', 1.8) + path(`M${a - 8} ${y}Q${(a + b) / 2} ${y - 19} ${b + 8} ${y}Q${(a + b) / 2} ${y - 5} ${a - 8} ${y}`, '#8fc566', 2.6) + part('o' + i, olive(a + 34 + i * 9, y - 5, .82) + (i < 3 ? olive(b - 40, y - 5, .92) : ''))); };
      put('w01', path('M-150 6L-92 -118L-66 -88L-18 -190L22 -128L52 -168L112 -64L150 6Z', '#8d9f9c', 3.4) + path('M-18 -190L22 -128L2 -108L-14 -132L-30 -112L-40 -144ZM52 -168L72 -134L54 -122L38 -142Z', '#e9ece6', 2.6) + each(4, (i) => wall(3 - i)), (s) => {
        for (let i = 0; i < 4; i++) {
          s.move('t' + i, [{ opacity: 0, transform: T(i % 2 ? 90 : -90, 14) }, { opacity: 0, transform: T(i % 2 ? 90 : -90, 14), offset: .1 + i * .18 }, { opacity: 1, transform: 'none', offset: .28 + i * .18 }, { opacity: 1, transform: 'none' }], 1900);
          s.move('o' + i, [T(0, 0, 0, 0), T(0, 0, 0, 0), T(0, 0, 0, 1.15), 'none'], 2300, { o: [0, -4 - i * 33] });
          s.tone([147, 165, 196, 220][i], .3 + i * .34, .16, 'square', .06);
        }
        s.ride([[-120, -150, .8], [0, -210, .8, 6]], 1700);
        for (let i = 0; i < 5; i++) { s.put(P.olive, [-88, 78, -40, 60, -20][i], [-52, -52, -88, -86, -122][i], [T(0), T(0, -26, 90), T(6, -4, 200, .6)], 700, { d: 260 + i * 560 }); s.tone(660 + i * 70, .5 + i * .56, .14); }
        s.ride([[-120, -76, .62], [110, -70, .62, 8], [92, -112, .62, -10], [-86, -104, .62, -6], [-60, -142, .62, 8], [50, -144, .62], [0, -225, .9]], 3300);
      });
    },
    // The front opens like two doors: inside, the columns grow and branch like trees
    w02() {
      const spire = (x, h, c) => path(`M${x - 13} -92Q${x - 11} ${-h + 20} ${x} ${-h}Q${x + 11} ${-h + 20} ${x + 13} -92Z`, '#e2c48a', 3) + each(4, (i) => path(`M${x - 6} ${-104 - i * (h - 108) / 5}h12`, 'none', 2.6)) + dot(x, -h - 3, 7, c, 2.8);
      const trunk = (x, i) => part('c' + i, path(`M${x} 0V-78M${x} -70Q${x - 6} -96 ${x - 28} -112M${x} -74Q${x + 6} -98 ${x + 27} -113M${x} -78V-116`, 'none', 13) + `<path d="M${x} 0V-78M${x} -70Q${x - 6} -96 ${x - 28} -112M${x} -74Q${x + 6} -98 ${x + 27} -113M${x} -78V-116" stroke="#f3e2c0" stroke-width="7" fill="none"/>`);
      const half = (a) => path(`M0 -128L${a * 100} -96V4H0Z`, '#d8b676', 3.4) + path(`M0 -44Q${a * 34} -46 ${a * 34} 4H0Z`, '#7b4fc4', 3) + dot(a * 62, -62, 13, a < 0 ? '#4cc9f0' : '#ff8fa3', 3) + path(`M${a * 62} -75v26M${a * 49} -62h${a * 26}`, 'none', 2) + path(`M${a * 80} 4V-34Q${a * 66} -46 ${a * 54} -34V4`, '#efd9ab', 2.6);
      put('w02', spire(-66, 172, '#ff6f91') + spire(66, 172, '#4cc9f0') + spire(-28, 196, '#ffd23f') + spire(28, 196, '#7ddb74') +
        part('in', path('M-100 4V-96L0 -128L100 -96V4Z', '#69408f', 3.4) + each(10, (i) => dot(-81 + (i % 5) * 40.5, i < 5 ? -80 : -46, 10, ['#ff6f91', '#ffd23f', '#4cc9f0', '#7ddb74', '#ff9f3f'][(i * 2 + (i > 4)) % 5], 2)) + part('beams', each(3, (i) => `<path d="M${-60 + i * 60} -96L${-96 + i * 62} 2h44Z" fill="${['#ff6f9155', '#ffd23f55', '#4cc9f055'][i]}"/>`), HIDE) + trunk(-58, 0) + trunk(58, 2) + trunk(0, 1)) +
        part('l', half(-1)) + part('r', half(1)), (s) => {
        s.ride([[0, -60, .7], [0, -40, .62]], 700);
        s.move('l', ['none', T(-62, 0, 0, .3, 1), T(-62, 0, 0, .3, 1), T(-62, 0, 0, .3, 1), 'none'], 5200, { o: [-38, 0] });
        s.move('r', ['none', T(62, 0, 0, .3, 1), T(62, 0, 0, .3, 1), T(62, 0, 0, .3, 1), 'none'], 5200, { o: [38, 0] });
        s.tone(98, 0, .7, 'sawtooth', .04, 70);
        for (let i = 0; i < 3; i++) { s.move('c' + i, [T(0, 0, 0, .3, 0), T(0, 0, 0, .3, 0), T(0, 0, 0, 1.1, 1.06), 'none'], 1500, { o: [-58 + i * 58, 0], d: 250 + i * 260 }); s.tone([392, 494, 587][i], .9 + i * .26, .8, 'sine', .13); }
        s.move('beams', [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1, offset: .55 }, { opacity: .5 }, { opacity: 1 }, { opacity: 0 }], 4600);
        for (let i = 0; i < 7; i++) s.put(P.leaf, -80 + i * 27, -112, [{ opacity: 0, transform: T(0, 0, 0, .2) }, { opacity: 1, transform: T(0, 0, 0, 1.1) }, { opacity: 0, transform: T(8, 100, 200) }], 2000, { d: 1500 + i * 180 });
        s.ride([[-66, -40, .5, -6], [-29, -46, .5, 0, 0], [0, -66, .5, 8], [30, -44, .5, 0, 0], [68, -40, .5, 6], [30, -70, .5, -8, 0], [0, -46, .62], [0, -60, .8]], 3900);
      });
    },
    // The sea comes up over the nest: the coral opens, the clownfish dance round her and a turtle takes her for a ride
    w03() {
      const twig = 'M0 0V-52M0 -18Q-26 -24 -22 -48M0 -32Q26 -32 20 -64M-22 -40L-34 -52M20 -56L32 -66';
      const coral = (x, y, k, c, i) => part('k' + i, group(`translate(${x} ${y}) scale(${k})`, path(twig, 'none', 15) + `<path d="${twig}" stroke="${c}" stroke-width="9" fill="none"/>`));
      const fan = (x, i, c) => part('k' + i, path(`M${x} 6Q${x - 48} -38 ${x - 20} -78Q${x} -98 ${x + 22} -78Q${x + 48} -38 ${x} 6M${x} 4V-84M${x} 0Q${x - 22} -36 ${x - 18} -72M${x} 0Q${x + 22} -36 ${x + 18} -72`, c, 3));
      put('w03', path('M-146 12Q-120 -22 -76 -14Q-30 -36 24 -18Q84 -34 146 12Z', '#f4d79b', 3.2) + coral(-96, -12, 1.25, '#ff7d9c', 0) + fan(-28, 1, '#b98cff') + coral(44, -16, 1.5, '#ffa04d', 2) + fan(104, 3, '#ff8f6b') + part('k4', each(5, (i) => path(`M${-60 + i * 6} -14Q${-74 + i * 9} -34 ${-66 + i * 8} -48`, 'none', 4))) +
        part('turtle', group('translate(150 -70)', path('M-30 4Q-52 6 -56 20Q-38 22 -26 12M22 6Q34 22 24 30Q10 26 8 12M-12 10Q-12 26 -26 30Q-34 20 -24 8', '#8bd472', 3) + path('M34 -4Q50 -22 60 -6Q58 8 36 6Z', '#a6e37f', 3) + dot(51, -7, 2.8, INK) + path('M-36 8Q-32 -28 2 -28Q36 -26 38 8Q0 18 -36 8Z', '#4fae6f', 3.2) + path('M-14 -24L-20 8M12 -26L18 9M-30 -8H34', 'none', 2.4)), HIDE), (s) => {
        s.flood(5600);
        for (let i = 0; i < 5; i++) s.move('k' + i, [T(0, 0, 0, .5, .3), T(0, 0, 0, 1.18, 1.25), T(0, 0, -5), T(0, 0, 5), 'none'], 3000, { o: [[-96, -28, 44, 104, -50][i], 0], d: 300 + i * 190 });
        for (let i = 0; i < 12; i++) s.put(P.bubble, -130 + i * 24, 0, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(8, -90) }, { opacity: 0, transform: T(-6, -240, 0, 1.6) }], 2300, { d: i * 330 });
        s.ride([[0, -190, 1], [0, -112, .72]], 1100);
        for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI, ring = Array.from({ length: 13 }, (_, j) => { const b = a + j / 12 * 4 * Math.PI, near = Math.min(1, j / 2, (12 - j) / 2); return { opacity: near, transform: `${T(Math.cos(b) * 88, Math.sin(b) * 40)} scaleX(${Math.sin(b) > 0 ? -1 : 1})` }; }); s.put(P.fish, 0, -108, ring, 3000); s.tone(523 + i * 60, .3 + i * .4, .2, 'sine', .1, 700 + i * 60); }
        s.ride([[0, -118, .72, -6], [4, -104, .72, 6], [0, -118, .72, -5], [0, -106, .72]], 2700);
        s.move('turtle', [{ opacity: 1, transform: T(110, 30) }, { opacity: 1, transform: T(-150, 16) }], 500, { hold: 1 });
        s.rest(300);
        s.carry('turtle', [[-150, 16, 0], [-90, -24, -8], [-40, -50, -10], [20, -80, 0]], [150, -126, .66], 1700, { o: [150, -70] });
      });
    },
    // Block after block, row after row; the last one is hers to put on top
    w04() {
      const rows = 6, row = (i) => { const y = -i * 25, a = 116 - i * 17.5, b = a - 17.5, n = 6 - i; return part('r' + i, path(`M${-a} ${y + 4}L${-b} ${y - 21}H${b}L${a} ${y + 4}Z`, i % 2 ? '#f1bd62' : '#f8cd78', 3) + path(`M${b * .45} ${y - 21}L${a * .5} ${y + 4}H${a}L${b} ${y - 21}Z`, '#d3913f', 2.4) + each(n, (j) => path(`M${-a + 22 + j * (a * 1.4 / n)} ${y + 4}v-22`, 'none', 2))); };
      put('w04', path('M78 6L118 -62L156 6Z', '#e6ae58', 3) + path('M118 -62L156 6H126Z', '#c98439', 2.4) + each(rows, row) + part('cap', path('M-12 -146L0 -168L12 -146Z', '#ffe58a', 3)) + part('camel', group('translate(-122 4) scale(.86)', path('M-30 0V-26M-20 0V-24M4 0V-24M14 0V-26', 'none', 6) + path('M-34 -22Q-34 -40 -20 -38Q-14 -58 -6 -40Q2 -58 12 -38Q24 -34 28 -56L40 -58Q44 -50 32 -48Q32 -20 12 -20Z', '#c98a4b', 3) + dot(35, -54, 2, INK))), (s) => {
        for (let i = 0; i < rows; i++) { s.move('r' + i, [{ opacity: 0, transform: T((i % 2 ? 1 : -1) * 190, -30) }, { opacity: 0, transform: T((i % 2 ? 1 : -1) * 190, -30), offset: .03 + i * .13 }, { opacity: 1, transform: T(0, -12), offset: .14 + i * .13 }, { opacity: 1, transform: 'none', offset: .2 + i * .13 }, { opacity: 1, transform: 'none' }], 3400); s.tone(120 + i * 12, .62 + i * .44, .16, 'square', .09, 60); }
        s.move('camel', ['none', T(0, 0, -7), 'none', T(0, 0, -7), 'none'], 3000, { o: [-122, 0] });
        s.move('cap', [{ opacity: 0 }, { opacity: 0 }], 4650);
        s.tow(path('M50 62V84', 'none', 2.4) + path('M36 106L50 84L64 106Z', '#ffe58a', 3), 5050);
        s.ride([[-130, -190, .8, -6], [-150, -120, .8, 5], [-120, -215, .8, -4], [-60, -240, .8, 4], [0, -256, .8]], 4100);
        s.ride([[0, -238, .8], [0, -222, .8]], 900);
        s.tone(523, 0, .3); s.tone(784, .12, .6);
        s.move('cap', [{ filter: 'none' }, { filter: 'brightness(1.5) drop-shadow(0 0 12px #fff27a)' }, { filter: 'none' }], 1100);
        for (let i = 0; i < 6; i++) pop(s, P.star, Math.cos(i) * 40, -160 + Math.sin(i * 2) * 24, i * 60);
        s.ride([[0, -238, .9, -5], [0, -228, .9]], 900);
      });
    },
    // The clouds cover the whole city; the nest comes out of them and they open one by one
    w05() {
      const house = (x, y, k = 1) => group(`translate(${x} ${y}) scale(${k})`, path('M-17 0V-19H17V0Z', '#cfc6b4', 2.8) + path('M-20 -18L0 -37L20 -18Z', '#d99a4c', 2.8) + path('M-5 0V-11H5V0', '#5d5566', 2.2) + path('M-17 -9h9m6 0h16', 'none', 1.5));
      put('w05', path('M22 6Q50 -40 58 -120Q74 -198 96 -178Q118 -150 128 -80Q136 -30 154 6Z', '#4ba868', 3.4) + path('M58 -120Q74 -198 96 -178Q108 -166 114 -140Q100 -152 90 -134Q78 -150 58 -120', '#79ce7e', 2.6) +
        each(4, (i) => path(`M${-148 + i * 9} ${4 - i * 24}H${66 - i * 10}V${26 - i * 24}H${-148 + i * 9}Z`, i % 2 ? '#8fd06a' : '#7cc45c', 2.8) + path(`M${-148 + i * 9} ${14 - i * 24}H${66 - i * 10}`, 'none', 1.4)) + house(-104, -68, 1.1) + house(-60, -68, 1.25) + house(-14, -68, 1.1) + house(-82, -20, .9) + house(20, -20, .9) +
        part('llama', group('translate(-28 0)', path('M-26 0V-20M-16 0V-18M4 0V-18M13 0V-20', 'none', 5) + path('M-32 -16Q-34 -38 -8 -36H12Q22 -30 17 -14Q-10 -8 -32 -16Z', '#fff6e6', 3) + path('M-16 -36L-12 -13M4 -36L4 -13', 'none', 5) + part('neck', path('M8 -28L12 -62Q14 -70 26 -68Q36 -64 32 -56L22 -54L20 -24Z', '#fff6e6', 3) + path('M13 -66L11 -78L19 -69', '#fff6e6', 2.4) + dot(24, -62, 2.2, INK)))) +
        part('c0', cloud(-96, -46, 1.35)) + part('c1', cloud(74, -110, 1.25, '#f4f8ff')) + part('c2', cloud(-20, -92, 1.4, '#f4f8ff')) + part('c3', cloud(70, -16, 1.35)), (s) => {
        const go = [[-150, 16], [130, -20], [-140, -90], [140, 30]];
        for (let i = 0; i < 4; i++) { s.move('c' + i, [{ opacity: 1, transform: T(0, 0, 0, 1.2) }, { opacity: 1, transform: T(0, 0, 0, 1.7), offset: .16 }, { opacity: 1, transform: T(0, 0, 0, 1.7), offset: .32 + i * .06 }, { opacity: 0, transform: T(...go[i], 0, 1.3), offset: .62 + i * .06 }, { opacity: 0, transform: T(...go[i]), offset: .9 }, { opacity: 1, transform: 'none' }], 5600, { o: [[-96, 74, -20, 70][i], [-46, -110, -92, -16][i]] }); s.tone(330 + i * 82, 1.9 + i * .3, .9, 'sine', .1); }
        s.ride([[-10, -40, .7, 0, 0], [-10, -20, .5, 0, 0]], 900);
        s.ride([[-10, -90, .7, -6], [0, -170, .9, 4], [-30, -215, 1]], 1500);
        s.move('neck', ['none', T(0, 0, 26), T(0, 0, 26), T(0, -4, -12), 'none', T(0, 0, -8), 'none'], 2600, { o: [14, -26] });
        s.ride([[60, -200, .8, 8], [94, -230, .8, 0, 0], [130, -190, .8, -8, 0], [90, -150, .8], [0, -190, 1]], 2600);
      });
    },
    // The wall runs over the hills like a snake while she watches, and the nest rolls along the top from tower to tower
    w06() {
      const line = 'M-176 -34Q-130 -92 -84 -72T-14 -88T56 -132T120 -112T184 -160', tower = (x, y, i) => part('t' + i, path(`M${x - 17} ${y + 22}V${y - 26}H${x - 23}V${y - 42}h9v7h9v-7h10v7h9v-7h9v16H${x + 17}V${y + 22}Z`, '#dcb98a', 3) + path(`M${x - 6} ${y + 2}v-10q6 -7 12 0v10Z`, '#5d5566', 2.2) + part('f' + i, dot(x, y - 5, 5, '#ffdf52', 2), HIDE));
      put('w06', path('M-200 10Q-150 -92 -86 -56Q-30 -108 20 -84Q84 -160 140 -100Q180 -150 205 -140V10Z', '#7dbb62', 3.2) + path('M-200 10Q-120 -40 -40 -22Q60 -60 205 -6V14H-200Z', '#a0d477', 2.8) +
        `<path d="${line}" class="p-w" pathLength="100" stroke-dasharray="100 100" stroke="${INK}" stroke-width="29" fill="none" stroke-linecap="butt"/><path d="${line}" class="p-w" pathLength="100" stroke-dasharray="100 100" stroke="#e8c99c" stroke-width="22" fill="none" stroke-linecap="butt"/><path d="${line}" stroke="#a9825b" stroke-width="2.4" fill="none" class="p-w" pathLength="100" stroke-dasharray="100 100"/>` + tower(-128, -78, 0) + tower(-14, -90, 1) + tower(98, -122, 2), (s) => {
        s.move('w', [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], 2100);
        s.tone(110, 0, 2, 'triangle', .1, 330);
        for (let i = 0; i < 3; i++) { s.move('t' + i, [T(0, 60, 0, 1, 0), T(0, 60, 0, 1, 0), T(0, -8, 0, 1, 1.1), 'none'], 1100, { o: [[-128, -14, 98][i], [-56, -68, -100][i]], d: 100 + i * 620 }); s.move('f' + i, [{ opacity: 1 }, { opacity: 1 }], 3900 - i * 200, { d: 2300 + i * 1050 }); s.tone(440 + i * 110, 2.4 + i * 1.05, .4, 'sine', .14); }
        s.ride([[-150, -190, .8], [-172, -76, .5, -34]], 2000);
        s.ride([[-172, -62, .5, -44], [-128, -146, .5, 0], [-84, -96, .5, 14], [-40, -104, .5, -4], [-14, -158, .5], [30, -138, .5, -30], [56, -158, .5, -10], [98, -194, .5], [140, -152, .5, -12], [176, -184, .5, -36], [120, -236, .8, 10], [0, -240, 1]], 4100);
      });
    },
    // A cloud of spray rises like smoke, the rainbow is drawn in it, and the nest slides down the rainbow
    w07() {
      put('w07', path('M-150 6V-150Q-120 -160 -92 -150V6Z', '#8a6248', 3.2) + path('M92 6V-150Q124 -162 150 -150V6Z', '#8a6248', 3.2) + path('M-94 6V-146H94V6Z', '#74c9f5', 3) + `<path class="p-flow" d="M-76 -140V0M-52 -140V0M-28 -140V0M-4 -140V0M20 -140V0M44 -140V0M70 -140V0" stroke="#fff" stroke-width="6" stroke-dasharray="26 18" fill="none"/>` + path('M-154 -146Q-90 -172 -40 -156T60 -158T154 -146Q80 -132 0 -140T-154 -146Z', '#5ab65f', 3) + [-120, 122].map((x) => path(`M${x} -154v-22M${x} -168q-16 -2 -18 -14M${x} -170q14 -2 18 -16`, 'none', 5)).join('') +
        ['#ff5d5d', '#ff9f3f', '#ffe14d', '#69cf6c', '#4aa3ff', '#a87bff'].map((c, i) => `<path class="p-bow" pathLength="100" stroke-dasharray="100 100" d="M${-128 + i * 9} 4A${128 - i * 9} ${128 - i * 9} 0 0 1 ${128 - i * 9} 4" stroke="${c}" stroke-width="9.5" fill="none" stroke-linecap="butt"/>`).join('') + part('m0', cloud(-74, 4, 1.1)) + part('m1', cloud(0, 10, 1.2)) + part('m2', cloud(78, 4, 1.1)), (s) => {
        s.move('flow', [{ strokeDashoffset: 0 }, { strokeDashoffset: -440 }], 5600, { ease: 'linear' });
        s.move('bow', [{ strokeDashoffset: 100 }, { strokeDashoffset: 100, offset: .3 }, { strokeDashoffset: 0, offset: .62 }, { strokeDashoffset: 0 }], 3600);
        for (let i = 0; i < 3; i++) s.move('m' + i, ['none', T(0, -18, 0, 1.3), T(0, 0, 0, 1.1), T(0, -10, 0, 1.2), 'none'], 4200, { o: [-74 + i * 76, 6], d: i * 160 });
        for (let i = 0; i < 9; i++) s.put(P.puff, -90 + (i * 53) % 190, -4, [{ opacity: 0, transform: T(0) }, { opacity: .9, transform: T(8, -90, 0, 1.5) }, { opacity: 0, transform: T(-10, -210, 0, 2.2) }], 2400, { d: i * 190 });
        s.tone(130, 0, 3, 'sawtooth', .03, 90);
        s.ride([[-60, -190, .9], [-150, -90, .8, -14], [-134, -40, .6, -60]], 2200);
        const arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI - i / 8 * Math.PI; return [Math.cos(a) * 150, 2 - Math.sin(a) * 158, .6, i * 20 - 80]; });
        for (let i = 0; i < 8; i++) s.tone(W.SCALE[i], i * .22, .28);
        s.ride(arc, 1900);
        for (let i = 0; i < 6; i++) s.put(P.drop, 128, -4, [{ opacity: 1, transform: T(0) }, { opacity: 1, transform: T(-60 + i * 24, -60 - (i % 3) * 16, 40) }, { opacity: 0, transform: T(-84 + i * 34, 10, 90) }], 800);
        s.ride([[120, -60, .7, 20], [40, -200, .9], [0, -230, 1]], 1100);
      });
    },
    // The pink rock falls off piece by piece and a whole palace was inside it. The nest goes in at the door
    w08() {
      const col = (x) => path(`M${x - 6} -4V-74H${x + 6}V-4ZM${x - 9} -74h18M${x - 9} -4h18`, '#f7bfae', 2.8);
      put('w08', path('M-150 10L-142 -150Q-110 -196 -60 -184Q0 -206 66 -186Q124 -194 144 -140L152 10Z', '#dd8478', 3.6) + path('M-128 -20Q-116 -80 -126 -136M126 -14Q112 -78 122 -134M-104 -170Q-92 -150 -100 -128', 'none', 3) +
        path('M-84 6V-98L0 -132L84 -98V6Z', '#f2a797', 3) + path('M-90 -92L0 -130L90 -92Z', '#fbcbbb', 3) + path('M-46 -128V-158Q0 -186 46 -158V-128L0 -146Z', '#f7bfae', 3) + col(-28) + path('M-10 -144V-166M10 -144V-166M0 -178V-192', 'none', 4) + dot(0, -170, 7, '#fbcbbb', 2.6) + col(-66) + col(66) + col(28) + path('M-15 4V-54H15V4Z', '#6b3148', 3) + part('door', path('M-15 4V-54H15V4Z', '#a8574f', 3)) +
        each(8, (i) => part('q' + i, group(`translate(${[-60, 2, 60, -58, 0, 60, -26, 32][i]} ${[-24, -22, -26, -78, -82, -76, -140, -138][i]}) scale(2.15 2)`, P.rock), HIDE)), (s) => {
        for (let i = 0; i < 8; i++) { const j = 7 - i, side = j % 3 - 1 || (j % 2 ? 1 : -1); s.move('q' + j, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none', offset: .1 + i * .095 }, { opacity: 1, transform: T(side * 26, -16, side * 24), offset: .15 + i * .095 }, { opacity: 0, transform: T(side * 90, 150, side * 130), offset: .27 + i * .095 }, { opacity: 0, transform: T(0) }], 3300); s.tone(320 - i * 14, .35 + i * .31, .09, 'square', .1, 120); s.put(P.dust, [-60, 2, 60, -58, 0, 60, -26, 32][j], 0, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(0, -14, 0, 1.5) }, { opacity: 0, transform: T(0, -26, 0, 2.4) }], 700, { d: 700 + i * 310 }); }
        const tap = []; for (let i = 0; i < 8; i++) { const j = 7 - i, x = [-60, 2, 60, -58, 0, 60, -26, 32][j], y = [-24, -22, -26, -78, -82, -76, -140, -138][j]; tap.push([x * 1.1, y - 52, .62, i % 2 ? 10 : -10]); }
        s.ride(tap, 3200);
        s.move('door', ['none', T(-15, 0, 0, .1, 1), T(-15, 0, 0, .1, 1), 'none'], 2700, { o: [0, 0] });
        s.tone(140, 0, .5, 'sawtooth', .05, 90);
        s.ride([[0, -60, .55], [0, -30, .26], [0, -26, .12, 0, 0]], 900); s.rest(450);
        s.tone(523, 0, .2); s.tone(784, .15, .5);
        for (let i = 0; i < 6; i++) pop(s, P.star, -40 + i * 16, -40, i * 70);
        s.ride([[0, -26, .12], [0, -40, .4], [0, -140, .9, 8], [0, -228, 1]], 1300);
      });
    },
    // The cherry trees flower one after the other, and the snow of the top is a slide
    w09() {
      put('w09', path('M-150 8Q-74 -40 -34 -168H34Q74 -40 150 8Z', '#6f86d9', 3.6) + path('M-54 -112Q-42 -140 -34 -168H34Q42 -140 54 -112L34 -124L18 -98L0 -120L-20 -96L-34 -122Z', '#fff', 3) + path('M-34 -168Q0 -156 34 -168', 'none', 3) + path('M-96 -34Q-78 -56 -70 -78M92 -30Q76 -52 68 -76', 'none', 3) + cherry(-112, 8, 1.15, 'b0') + cherry(112, 8, 1.2, 'b1') + cherry(-50, 14, .92, 'b2') + cherry(54, 14, .95, 'b3'), (s) => {
        for (let i = 0; i < 4; i++) { s.move('b' + i, [T(0, 0, 0, .05), T(0, 0, 0, .05), T(0, 0, 0, 1.3), 'none'], 1500, { o: [0, -44], d: i * 420 }); s.tone([523, 659, 784, 988][i], 1 + i * .42, .5, 'sine', .15); }
        falls(s, P.petal, 16, 3000, -200, 900);
        s.ride([[-128, -140, .8, -8], [-60, -200, .8, 6, 0], [60, -205, .8, 6, 0], [128, -150, .8, 8], [60, -220, .8, -6], [0, -206, .7]], 3000);
        s.tone(990, .15, .9, 'sine', .13, 260);
        for (let i = 0; i < 6; i++) s.put(dot(0, 0, 5, '#fff', 2), 16 + i * 13, -150 + i * 22, [{ opacity: 1, transform: T(0) }, { opacity: 1, transform: T(20, -20) }, { opacity: 0, transform: T(34, 10) }], 600, { d: 180 + i * 110 });
        s.ride([[8, -190, .6, 20], [30, -160, .6, 62], [54, -100, .6, 54], [90, -56, .6, 40], [140, -66, .6, -26], [110, -160, .8, -10], [0, -232, 1]], 2500);
      });
    },
    // She pulls the sun across the sky, and the marble turns pink, white and gold
    w10() {
      const m = (d, w = 3) => `<path class="p-marble" d="${d}" fill="#fffdf6" stroke-width="${w}"/>`;
      const minaret = (x) => m(`M${x - 7} 0V-104H${x + 7}V0Z`) + m(`M${x - 10} -104H${x + 10}V-112H${x - 10}Z`) + m(`M${x - 8} -112Q${x} -134 ${x + 8} -112Z`) + path(`M${x - 7} -40h14M${x - 7} -72h14M${x} -124v-9`, 'none', 2.2);
      put('w10', path('M-152 0H152V12H-152Z', '#e2c08c', 3) + minaret(-124) + minaret(124) + m('M-84 0V-76H84V0Z') + m('M-42 0V-90H42V0Z') + m('M-78 -76Q-80 -104 -58 -112Q-36 -104 -38 -76Z') + m('M38 -76Q36 -104 58 -112Q80 -104 78 -76Z') + m('M-40 -90Q-54 -138 0 -166Q54 -138 40 -90Z') + path('M0 -166V-188', 'none', 3.6) + dot(0, -178, 5, '#ffdf52', 2.4) + path('M-22 0V-44Q0 -78 22 -44V0Z', '#b59ad8', 3) + path('M-70 0V-26Q-58 -44 -48 -26V0ZM70 0V-26Q58 -44 48 -26V0Z', '#b59ad8', 2.6) + path('M-24 12H24L42 44H-42Z', '#8fdcff', 2.6) + part('glow', path('M-12 16h24M-20 28h40', 'none', 3), 'opacity=".5"'), (s) => {
        s.move('marble', [{ fill: '#fffdf6' }, { fill: '#ffa6c4', offset: .12 }, { fill: '#ffa6c4', offset: .3 }, { fill: '#fffdf6', offset: .45 }, { fill: '#fffdf6', offset: .58 }, { fill: '#ffc94a', offset: .76 }, { fill: '#ffc94a', offset: .92 }, { fill: '#fffdf6' }], 6000);
        s.tint(['#ff8fb300', '#ff8fb399', '#ff8fb377', '#fff3b800', '#ff9a3d77', '#ff9a3d99', '#ff9a3d00'], 6000);
        s.ride([[-156, -30, .7, 0, 0]], 500);
        s.tow(path('M18 40Q-8 48 -24 34', 'none', 2.6) + part('orb', dot(-46, 28, 24, '#ffd23f', 3.4) + dot(-54, 25, 2.6, INK) + dot(-40, 25, 2.6, INK) + path('M-53 33Q-47 40 -40 33', 'none', 2.4)), 5000, true);
        for (let i = 0; i < 8; i++) s.tone(W.SCALE[[0, 2, 4, 7, 6, 4, 2, 0][i]], .2 + i * .58, .6, 'sine', .11);
        s.ride([[-156, -30, .7, -30, 0], [-130, -130, .7, -30, 0], [-70, -212, .75, -16, 0], [0, -240, .75, 0, 0], [80, -210, .75, 16, 0], [146, -130, .7, 30, 0], [170, -36, .7, 40, 0]], 5000);
        s.ride([[130, -190, .8, -10], [0, -234, 1]], 900);
      });
    },
    // The leaves open, a pink dolphin jumps over the river and a macaw flies along; somebody with spots is watching
    w11() {
      const tree = (x, h, c) => path(`M${x - 8} 0Q${x - 3} ${-h / 2} ${x - 7} ${-h}H${x + 7}Q${x + 3} ${-h / 2} ${x + 10} 0Z`, '#8c5d3c', 3) + dot(x - 24, -h - 4, 25, c, 3) + dot(x + 24, -h - 2, 25, c, 3) + dot(x, -h - 23, 27, c, 3);
      const blade = (x, y, r, c) => group(`translate(${x} ${y}) rotate(${r})`, path('M0 0Q-28 -40 0 -92Q28 -40 0 0M0 -4V-78M0 -22L-12 -36M0 -22L12 -36M0 -44L-11 -56M0 -44L11 -56', c, 2.8));
      put('w11', tree(-104, 118, '#3f9e58') + tree(108, 130, '#358f50') + tree(-34, 140, '#57b765') + tree(52, 124, '#6cc572') + path('M-152 6Q-80 -22 0 -12T152 -4V34H-152Z', '#58b8f0', 3) + path('M-110 8h30M-20 12h36M66 6h28', 'none', 2.6) +
        part('jag', group('translate(-104 -34)', dot(-14, -15, 8, '#ffbf5a', 2.8) + dot(14, -15, 8, '#ffbf5a', 2.8) + dot(0, 0, 21, '#ffbf5a', 3) + dot(-8, -3, 4.6, '#fff', 2) + dot(8, -3, 4.6, '#fff', 2) + dot(-7, -3, 2.2, INK) + dot(9, -3, 2.2, INK) + path('M-4 6H4L0 10ZM-7 12Q0 17 7 12', '#ff8fa3', 2) + dot(-13, 8, 2.6, '#8c5d3c') + dot(13, 8, 2.6, '#8c5d3c') + dot(0, -14, 3, '#8c5d3c') + dot(-16, -4, 2, '#8c5d3c') + dot(16, -4, 2, '#8c5d3c')), HIDE) +
        part('dol', group('translate(-60 30)', path('M-40 2Q-10 -34 30 -8L48 -6Q46 2 32 4Q0 18 -36 10L-52 22Q-52 8 -58 -4Q-46 -4 -40 2Z', '#ff9ec4', 3) + path('M-4 -18L-2 -32L12 -17M2 6L-4 20L14 8', '#ff9ec4', 2.8) + dot(28, -5, 2.6, INK) + path('M34 2Q40 3 45 -3', 'none', 2)), HIDE) +
        part('fl', blade(-150, 30, 12, '#3f9e58') + blade(-122, 34, 24, '#6cc572') + blade(-146, 30, -22, '#57b765')) + part('fr', blade(150, 30, -12, '#3f9e58') + blade(122, 34, -24, '#6cc572') + blade(146, 30, 22, '#57b765')), (s) => {
        s.move('fl', ['none', T(28, 0, 46), T(28, 0, 46), T(-14, 0, -14), T(-14, 0, -14), 'none'], 5600, { o: [-150, 30] });
        s.move('fr', ['none', T(-28, 0, -46), T(-28, 0, -46), T(14, 0, 14), T(14, 0, 14), 'none'], 5600, { o: [150, 30] });
        s.move('jag', [{ opacity: 0, transform: T(0, 24) }, { opacity: 0, transform: T(0, 24), offset: .3 }, { opacity: 1, transform: T(0, 0), offset: .4 }, { opacity: 1, transform: T(0, 0, 8), offset: .6 }, { opacity: 1, transform: T(0, 0, -8), offset: .8 }, { opacity: 0, transform: T(0, 24) }], 6000);
        s.ride([[0, -90, .7], [-10, -76, .62]], 1500);
        const leap = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return { opacity: i && i < 8 ? 1 : 0, transform: T(u * 160, -Math.sin(u * Math.PI) * 165, -50 + u * 100) }; });
        for (let n = 0; n < 2; n++) { s.move('dol', leap, 1500, { o: [-60, 30], d: n * 1700, ease: 'linear' }); s.tone(700, .1 + n * 1.7, .5, 'sine', .12, 1500); s.tone(1500, .7 + n * 1.7, .4, 'sine', .1, 800); for (let i = 0; i < 5; i++) s.put(P.drop, 98, 20, [{ opacity: 1, transform: T(0) }, { opacity: 1, transform: T(-30 + i * 15, -50) }, { opacity: 0, transform: T(-46 + i * 23, 6) }], 700, { d: 1350 + n * 1700 }); }
        s.ride([[-20, -60, .62, -5], [6, -54, .62, 6], [-10, -64, .62, -6], [0, -56, .62, 5]], 3000);
        s.put(path('M-6 26Q-14 46 -4 58L2 28', '#4aa3ff', 2.6) + path('M-10 -10Q-14 -28 2 -30Q18 -28 14 -6Q18 22 0 30Q-16 18 -10 -10Z', '#ff5d5d', 3) + path('M-8 -2Q-44 -28 -50 -4Q-36 14 -8 12', '#ffd23f', 2.8) + path('M8 -2Q44 -28 50 -4Q36 14 8 12', '#4aa3ff', 2.8) + dot(4, -18, 5, '#fff', 2) + dot(5, -18, 2.2, INK) + path('M12 -22Q24 -18 14 -8Z', '#fff4ce', 2.4), -130, -150, [{ opacity: 0, transform: T(-40, 30) }, { opacity: 1, transform: T(40, -30, 8) }, { opacity: 1, transform: T(110, 10, -8) }, { opacity: 1, transform: T(180, -34, 8) }, { opacity: 0, transform: T(290, -70) }], 2200);
        s.ride([[40, -120, .8, -14], [70, -190, .9, -8], [0, -230, 1]], 2000);
      });
    },
    // Night falls and the sky opens like a curtain
    w12() {
      const band = (a, i) => part('v' + i, each(9, (j) => { const x = a + j * 17, y = -190 + Math.sin(j * .9 + i) * 14; return `<path d="M${x} ${y}q-9 46 4 ${88 + Math.cos(j * 1.3) * 14}" stroke="${['#4ef0c4', '#9affdc', '#63d4d9', '#b69bff', '#d79bff'][(j + i) % 5]}" stroke-width="15" stroke-linecap="round" fill="none" opacity=".8"/>`; }));
      const fir = (x, y, k) => group(`translate(${x} ${y}) scale(${k})`, path('M0 0V-12', 'none', 6) + path('M-22 -8L0 -40L22 -8Z', '#3d8a78', 3) + path('M-17 -30L0 -58L17 -30Z', '#4da38d', 3) + path('M-9 -45L0 -58L9 -45L0 -49Z', '#fff', 2));
      put('w12', part('sky', band(-150, 0) + band(8, 1), 'opacity=".42"') + path('M-200 14Q-150 -26 -80 -10Q-10 -38 60 -14Q130 -34 200 12V30H-200Z', '#f7fbff', 3) + fir(-112, -8, 1.2) + fir(-74, 0, .9) + fir(116, -8, 1.3) + path('M-26 -6V-36H36V-6Z', '#ff695c', 3) + path('M-36 -34L5 -64L46 -34Z', '#fff', 3) + path('M22 -54V-72H32V-46', '#b59ad8', 2.6) + part('win', path('M-12 -14V-28H4V-14ZM14 -6V-28H28V-6Z', '#7b6aa8', 2.4)), (s) => {
        s.dark(.88);
        s.move('sky', [{ opacity: .42 }, { opacity: 0, offset: .1 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .9 }, { opacity: .42 }], 7000);
        s.move('win', [{ filter: 'none' }, { filter: 'sepia(1) saturate(9) hue-rotate(-8deg) brightness(1.9)', offset: .15 }, { filter: 'sepia(1) saturate(9) hue-rotate(-8deg) brightness(1.9)', offset: .92 }, { filter: 'none' }], 7000);
        [0, 1].forEach((i) => { const a = i ? 1 : -1; s.move('v' + i, [T(-a * 78, 0, 0, .25, 1), T(-a * 78, 0, 0, .25, 1), `${T(a * 8)} skewX(${a * 7}deg)`, `${T(-a * 6, 0, 0, 1, 1.12)} skewX(${-a * 9}deg)`, `${T(a * 10)} skewX(${a * 8}deg)`, `${T(-a * 4, 0, 0, 1, 1.1)} skewX(${-a * 6}deg)`, 'none'], 7000, { o: [i ? 76 : -82, -190] }); });
        for (let i = 0; i < 12; i++) s.tone(W.SCALE[[0, 2, 4, 7, 5, 3, 6, 4, 2, 5, 1, 0][i]] / 2, 1 + i * .42, 1.3, 'sine', .1);
        s.ride([[0, -70, .6], [0, -52, .55]], 1500);
        s.ride([[-90, -110, .7, -14], [-130, -170, .7, 0], [-60, -150, .7, 12], [0, -190, .7, -8], [70, -140, .7, 10], [130, -180, .7, -10], [60, -214, .8], [0, -228, 1]], 4900);
      }, { snow: 1 });
    },

    // ---------- Dinosaurs ----------
    // It eats a plant, and then plays ball with the nest on its three horns
    d01() {
      put('d01', card('d01', { k: 1.62, drop: [0, 1, 2], tail: [3], body: [[4, 11]], head: [[12, 27]] }) + part('plant', path('M112 2Q104 -24 92 -30M112 2Q114 -28 126 -36M112 2Q112 -22 108 -44', 'none', 5) + dot(92, -32, 7, '#7ddb74', 2.4) + dot(127, -38, 7, '#7ddb74', 2.4) + dot(108, -46, 7, '#7ddb74', 2.4)), (s) => {
        const o = [100, 66];
        s.move('head', ['none', T(0, 8, 24), T(0, 4, 18), T(0, 8, 24), T(0, 4, 18), 'none'], 1500, { o });
        s.move('plant', ['none', 'none', T(-4, 4, -8, .8), T(0, 0, 8, .5), T(0, 0, 0, 0), T(0, 0, 0, 0)], 1500, { o: [112, 0], hold: 1 });
        s.tone(180, .3, .1, 'square', .07); s.tone(150, .65, .1, 'square', .07); s.tone(180, 1, .1, 'square', .07);
        s.ride([[0, -205, .9], [66, -150, .72]], 1500);
        for (let i = 0; i < 3; i++) {
          s.move('head', [T(0, 0, 0), T(0, 6, 12), T(0, -6, -24), T(0, 0, 0)], 1000, { o });
          s.move('tail', ['none', T(0, 0, 18), T(0, 0, -14), 'none'], 1000, { o: [40, 74] });
          s.tone(240 + i * 60, .3, .4, 'sine', .2, 700 + i * 120);
          s.ride([[72, -128, .72, 0], [66 - i * 8, -190 - i * 16, .72, 180 + i * 360], [58, -236, .72, 260 + i * 360], [70, -128, .72, 360 + i * 360]], 1000);
        }
        s.move('plant', [T(0, 0, 0, 0), T(0, 0, 0, 1.15), 'none'], 700, { o: [112, 0] });
        s.ride([[40, -210, .9, 1080], [0, -235, 1, 1080]], 800);
      });
    },
    // Its plates are a xylophone: the nest hops from one to the next
    d02() {
      put('d02', card('d02', { k: 1.62, drop: [0, 1, 2], a: [3], b: [4], c: [5], d: [6], e: [7], tail: [[8, 12]], body: [[13, 18]], head: [[19, 24]] }), (s) => {
        const tops = [[49, 38], [66, 27], [84, 22], [101, 31], [112, 45]].map(([x, y]) => [(x - 80) * 1.62, (y - 98) * 1.62 - 34]);
        const hop = (i, n) => { const k = 'abcde'[i]; s.move(k, ['none', T(0, 7, 0, 1, .82), T(0, -6, 0, 1, 1.12), 'none'], 420, { o: [[49, 66, 84, 101, 112][i], 62], d: n * 360 + 300 }); s.move(k, [{ filter: 'none' }, { filter: 'brightness(1.5) saturate(1.4)' }, { filter: 'none' }], 520, { d: n * 360 + 300 }); s.tone(W.SCALE[[0, 2, 4, 5, 7][i]], n * .36 + .33, .36, 'triangle', .2); };
        const order = [0, 1, 2, 3, 4, 3, 2, 1, 2, 4], way = [];
        order.forEach((i, n) => { hop(i, n); way.push([tops[i][0], tops[i][1], .56, n % 2 ? 6 : -6]); if (n < order.length - 1) way.push([(tops[i][0] + tops[order[n + 1]][0]) / 2, Math.min(tops[i][1], tops[order[n + 1]][1]) - 36, .56]); });
        s.move('tail', ['none', T(0, 0, 14), T(0, 0, -16), T(0, 0, 14), T(0, 0, -16), T(0, 0, 14), 'none'], 3600, { o: [42, 76] });
        s.move('head', ['none', T(0, -4, -8), T(0, 2, 6), T(0, -4, -8), T(0, 2, 6), 'none'], 3600, { o: [112, 76] });
        s.ride(way, 3700);
        s.move('tail', ['none', T(0, 0, -34), T(0, 0, 30), 'none'], 900, { o: [42, 76] });
        for (let i = 0; i < 4; i++) pop(s, P.star, -118 + i * 9, -76 + (i % 2) * 24, i * 90);
        s.ride([[0, -210, .9, -8], [0, -236, 1]], 900);
      });
    },
    // The long neck comes down for the nest and takes it up to the highest leaves
    d03() {
      const o = [84, 72], neck = (a) => { const r = a * Math.PI / 180, x = 32 * Math.cos(r) + 54 * Math.sin(r), y = 32 * Math.sin(r) - 54 * Math.cos(r); return [(84 + x - 80) * 1.66 - 30, (72 + y - 98) * 1.66 - 40]; };
      put('d03', path('M108 4Q116 -80 108 -150L124 -152Q122 -70 134 4Z', '#9b6a43', 3.2) + part('crown', dot(92, -156, 27, '#4bab5e', 3.2) + dot(138, -154, 28, '#3f9e58', 3.2) + dot(114, -178, 31, '#6cc572', 3.2) + dot(96, -168, 4, '#ff695c', 2) + dot(134, -170, 4, '#ff695c', 2)) + card('d03', { k: 1.66, x: -30, drop: [0, 1, 2, 3, 4, 17], tail: [5], legs: [[6, 9]], neck: [[10, 12], [15, 22]], body: [13, 14] }), (s) => {
        s.move('neck', ['none', T(0, 0, 56), T(0, 0, 56)], 1300, { o, hold: 1 });
        const low = neck(56), up = neck(8);
        s.ride([[90, -170, .8, 8], [low[0] + 8, low[1] + 2, .6]], 1300); s.tone(110, 0, .5, 'sine', .2, 160);
        s.move('neck', [T(0, 0, 56), T(0, 0, 40), T(0, 0, 8)], 1500, { o, hold: 1 });
        s.tone(180, 0, 1.4, 'sine', .16, 620);
        s.ride([[...low, .6, 6], [...neck(40), .6, 4], [...neck(24), .6, 2], [...up, .6]], 1500);
        for (let n = 0; n < 3; n++) { s.move('crown', ['none', T(-5, 4, -4), T(4, 0, 3), 'none'], 520, { o: [116, -120], d: n * 620 }); s.tone(210, .1 + n * .62, .1, 'square', .08); for (let i = 0; i < 4; i++) s.put(P.leaf, 84 + i * 14, -140, [{ opacity: 1, transform: T(0) }, { opacity: 1, transform: T(-22 + i * 12, 60, 130) }, { opacity: 0, transform: T(6 - i * 10, 138, 280) }], 1500, { d: 120 + n * 620 + i * 40 }); }
        s.move('neck', [T(0, 0, 8), T(0, 0, 14), T(0, 0, 8), T(0, 0, 14), T(0, 0, 8), T(0, 0, 14), T(0, 0, 8)], 1900, { o, hold: 1 });
        s.ride([[...up, .6, 0], [up[0] + 6, up[1] + 6, .6, 5], [...up, .6, 0], [up[0] + 6, up[1] + 6, .6, 5], [...up, .6, 0]], 1900);
        s.move('neck', [T(0, 0, 8), T(0, 0, -5), 'none'], 900, { o });
        s.ride([[up[0] - 24, up[1] - 40, .8, -14], [0, -236, 1]], 900);
      });
    },
    // One swing of the club and the nest flies like a ball
    d04() {
      put('d04', card('d04', { k: 1.62, x: 14, drop: [0, 1, 2, 3], tail: [[4, 7]], head: [[25, 31]] }), (s) => {
        const o = [36, 78];
        s.move('tail', ['none', T(0, 0, -34), T(0, 0, -40), T(0, 0, -30), T(0, 0, -40)], 1300, { o, hold: 1 });
        for (let i = 0; i < 4; i++) s.tone(130 + i * 16, i * .28, .12, 'triangle', .12);
        s.ride([[-150, -110, .8, 4], [-140, -52, .62], [-140, -56, .62, 5], [-140, -52, .62]], 1300);
        s.move('tail', [T(0, 0, -40), T(0, 0, 62), T(0, 0, 40), 'none'], 760, { o });
        s.tone(90, .06, .3, 'square', .2, 40); s.tone(300, .1, .9, 'sine', .18, 1300); s.shake();
        for (let i = 0; i < 7; i++) s.put(P.star, -120, -60, [{ opacity: 1, transform: T(0, 0, 0, .4) }, { opacity: 0, transform: T(Math.cos(i * .9) * 62, Math.sin(i * .9) * 54, 120, 1.3) }], 620);
        s.ride([[-138, -56, .62, 0], [-70, -170, .6, 300], [40, -250, .5, 760], [150, -210, .42, 1100], [205, -110, .4, 1440], [170, -70, .45, 1620], [120, -120, .55, 1800]], 1700);
        const b = [[74, -104], [30, -122], [-16, -126]];
        b.forEach(([x, y], i) => { s.tone(330 - i * 40, .2, .14, 'triangle', .18); s.ride([[x + 26, y - 40, .62, 1800], [x, y, .62, 1800]], 360); });
        s.move('head', ['none', T(0, -4, -14), T(0, 2, 6), 'none'], 900, { o: [126, 78] });
        s.ride([[-20, -138, .62, 1794], [-10, -126, .62, 1806], [0, -236, 1, 1800]], 1200);
      });
    },
    // As big as a turkey and very fast: a race, with a turkey too
    d05() {
      const turkey = path('M-34 -26Q-58 -58 -30 -62Q-22 -80 -4 -66Q16 -70 12 -46Z', '#e58a4a', 3) + path('M-30 -34L-44 -58M-24 -38L-24 -70M-14 -38L-2 -66', 'none', 2.6) + path('M-8 0L-4 -14M10 0L6 -14', 'none', 4) + path('M-22 -22Q-20 -44 4 -42Q18 -44 18 -62Q22 -74 34 -66Q36 -56 28 -48Q30 -14 2 -12Q-20 -12 -22 -22Z', '#9b6a43', 3) + path('M36 -64L46 -60L35 -56Z', '#ffd23f', 2.2) + path('M33 -56Q38 -46 32 -44', '#ff5d5d', 2.4) + dot(29, -62, 2.4, INK);
      put('d05', path('M-150 4H150', 'none', 0) + part('goal', group('translate(142 4)', P.flag)) + part('bird', group('translate(-112 2)', turkey)) + part('run', card('d05', { k: 1.5, x: 4, drop: [0, 1, 2], tail: [3, 4], legs: [[5, 7]], head: [[14, 20], 8], arm: [12, 13] })), (s) => {
        s.ride([[0, -190, .9], [-40, -150, .72]], 700);
        ['3', '2', '1'].forEach((t, i) => { s.put(say(t, 0, 0, 44, '#ffdf52'), 0, -210, [{ opacity: 0, transform: T(0, 0, 0, .3) }, { opacity: 1, transform: T(0, 0, 0, 1.2) }, { opacity: 0, transform: T(0, 0, 0, 1.5) }], 420, { d: i * 420 }); s.tone(i < 2 ? 392 : 523, i * .42, .2, 'square', .08); });
        s.rest(1260); s.tone(1046, 0, .4, 'square', .08);
        const legs = Array.from({ length: 21 }, (_, i) => (i % 2 ? `${T(0, 0, 26)}` : `${T(0, 0, -26)}`)); legs[20] = 'none';
        s.move('legs', legs, 3300, { o: [82, 74] }); s.move('head', Array.from({ length: 13 }, (_, i) => (i % 2 ? T(0, 0, 7) : 'none')), 3300, { o: [84, 60] });
        const dash = [[0, 0], [120, 0], [300, -6], [420, 0]];
        s.move('run', [...dash.map(([x, y]) => T(x, y)), T(420), T(-420), T(-200), T(-60), 'none'], 3300, { ease: 'linear' });
        s.move('bird', ['none', T(26, 0, 6), T(56, 0, -6), T(90, 0, 6), T(120, 0, -6), T(150, 0, 6), T(80, 0), 'none'], 4600);
        for (let i = 0; i < 9; i++) s.put(P.dust, -40 + i * 30, 0, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(-16, -10, 0, 1.3) }, { opacity: 0, transform: T(-40, -22, 0, 1.9) }], 700, { d: i * 80 });
        for (let i = 0; i < 6; i++) s.put(P.feather, -20 + i * 26, -70, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(-10, 10, 60) }, { opacity: 0, transform: T(-50, 66, 260) }], 1700, { d: 150 + i * 200 });
        for (let i = 0; i < 14; i++) s.tone(200 + (i % 2) * 60, i * .21, .06, 'square', .06);
        s.ride([[0, -130, .72, 6], [110, -120, .72, 10], [170, -130, .72, 12], [60, -170, .72, -8], [-120, -150, .72, 8], [-30, -160, .72, 8]], 3300);
        for (let i = 0; i < 7; i++) pop(s, P.star, 60 + i * 16, -60 - (i % 3) * 16, i * 70);
        s.ride([[0, -210, .9], [0, -236, 1]], 900);
      });
    },
    // Three trumpet blasts, each one louder, and each one sends the nest higher
    d06() {
      put('d06', card('d06', { k: 1.62, drop: [0, 1, 18, 19, 20], tail: [2], legs: [[3, 5]], body: [7, 8], neck: [6], head: [[9, 17]] }), (s) => {
        const o = [104, 56], heights = [150, 196, 240];
        s.ride([[90, -190, .9], [104, -124, .72]], 900);
        heights.forEach((h, i) => {
          s.move('head', ['none', T(0, 5, 14, .96), T(0, -8, -20, 1.12 + i * .06), T(0, -8, -20, 1.1 + i * .06), 'none'], 1250, { o });
          s.move('body', ['none', T(0, 0, 0, 1.06, .95), T(0, 0, 0, .97, 1.04), 'none'], 1250, { o: [68, 90] });
          s.tone(147 + i * 37, .38, .75, 'sawtooth', .11, 165 + i * 40); s.tone(294 + i * 74, .38, .75, 'square', .035, 330 + i * 80);
          for (let n = 0; n <= i + 1; n++) s.put(`<path d="M-26 0A26 26 0 0 1 26 0" fill="none" stroke="#ff695c" stroke-width="6"/>`, 88, -118, [{ opacity: 0, transform: T(0, 0, 10, .4) }, { opacity: 1, transform: T(3, -34, 10, 1.1) }, { opacity: 0, transform: T(6, -100 - i * 14, 10, 2.3) }], 900, { d: 380 + n * 130 });
          pop(s, P.note, 40 - i * 26, -120, 480); pop(s, P.note, 124, -100, 620);
          s.ride([[104, -120, .72, 4], [102, -h, .72, -10], [100, -h - 6, .72, 10], [103, i < 2 ? -122 : -h, .72]], 1250);
        });
        s.ride([[50, -240, .9, -6], [0, -234, 1]], 800);
      });
    },
    // Its neck is a slide: down she goes, along the back, and the tail sends her up again
    d07() {
      const k = 1.95, at = (x, y) => [(x - 80) * k, (y - 98) * k];
      put('d07', path('M-160 6H162', 'none', 3) + path('M0 6V-14', 'none', 3) + card('d07', { k, drop: [0, 1, 2], tail: [3], legs: [[4, 7]], neck: [8, [12, 17]], body: [[9, 11]] }), (s) => {
        s.move('neck', ['none', T(0, 0, -16), T(0, 0, -16), T(0, 0, -16)], 1100, { o: [92, 72], hold: 1 });
        s.tone(200, .1, .8, 'sine', .15, 480);
        s.ride([[40, -210, .8, 6], [at(126, 20)[0], at(126, 20)[1] - 26, .52, 10]], 1200);
        for (let n = 0; n < 2; n++) {
          s.tone(1100, .1, 1, 'sine', .14, 240);
          s.move('body', ['none', 'none', T(0, 3, 0, 1.03, .95), 'none'], 1200, { o: [72, 88] });
          s.ride([[...at(126, 10), .52, 20], [...at(114, 34), .52, 52], [...at(100, 50), .52, 44], [...at(76, 44), .52, 4], [...at(52, 50), .52, -20], [...at(30, 56), .52, -34], [...at(8, 42), .52, -14]].map((p) => [p[0], p[1] - 6, ...p.slice(2)]), 1200);
          s.move('tail', ['none', T(0, 0, -26), T(0, 0, 44), T(0, 0, -10), 'none'], 900, { o: [46, 74] });
          s.tone(150, .18, .14, 'square', .16, 70); s.tone(260, .22, .6, 'sine', .17, 980);
          s.ride(n ? [[-140, -110, .52, -10], [-60, -236, .7, 300], [0, -236, 1, 360]] : [[-146, -112, .52, -10], [-70, -232, .56, 190], [40, -238, .56, 350], [at(126, 20)[0], at(126, 20)[1] - 30, .52, 372]].map((p) => p), 1200);
        }
        s.move('neck', [T(0, 0, -16), T(0, 0, 4), 'none'], 700, { o: [92, 72] });
      });
    },
    // A ship with a sail: the nest goes on board, and it fishes with its long mouth
    d08() {
      const wave = (y, c) => `<path d="M-230 ${y}q18 -14 38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0V46H-230Z" fill="${c}" stroke-width="3"/>`;
      put('d08', part('ship', card('d08', { k: 1.62, y: 14, drop: [0, 1, 10, 11, 19, 20], sail: [2, 3], tail: [4], body: [[5, 8]], head: [[9, 9], [12, 18]] })) + part('sea', wave(-2, '#58b8f0e6') + path('M-150 18h30M-60 24h26M40 18h34M120 26h24', 'none', 2.6)), (s) => {
        s.move('sea', ['none', T(-38, 3), T(-76), T(-38, 3), 'none', T(-38, 3), T(-76), 'none'], 5600, { ease: 'linear' });
        s.ride([[-40, -180, .9], [-66, -96, .56]], 1000);
        s.move('sail', ['none', `${T(0, 0, 0, 1.08, 1.12)} skewX(-5deg)`, `${T(0, 0, 0, 1.02)} skewX(3deg)`, `${T(0, 0, 0, 1.08, 1.12)} skewX(-5deg)`, 'none'], 4000, { o: [76, 60] });
        for (let i = 0; i < 3; i++) s.tone(110, i * 1.1, 1, 'sine', .1, 150);
        s.carry('ship', [[0, 0, 0], [-50, 4, -4], [-80, -4, 3], [-30, 5, -4], [30, -3, 3], [60, 4, -3]], [-66, -96, .56], 2600, { o: [-10, 1] });
        s.put(P.fish, 176, 30, [{ opacity: 1, transform: T(30, 0, -60) }, { opacity: 1, transform: T(24, -66, -20, 1.2) }, { opacity: 1, transform: T(8, -58, 40, 1) }, { opacity: 0, transform: T(-14, -44, 60, .3) }], 900);
        s.move('head', ['none', T(0, 2, 10), T(0, -8, -24), T(0, 0, 4), 'none'], 1100, { o: [100, 62] });
        s.tone(700, 0, .3, 'sine', .14, 1200); s.tone(170, .5, .1, 'square', .1); s.tone(140, .7, .1, 'square', .1);
        for (let i = 0; i < 6; i++) s.put(P.drop, 178, 10, [{ opacity: 1, transform: T(0) }, { opacity: 1, transform: T(-40 + i * 16, -46) }, { opacity: 0, transform: T(-56 + i * 24, 8) }], 800);
        s.tone(130, .2, .5, 'sine', .16, 620); s.tone(500, 1, .5, 'sawtooth', .05, 90); // and out of the water it jumps, as big as it is
        for (let i = 0; i < 12; i++) s.put(P.drop, -40 + i * 18, 0, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T((i - 6) * 7, -70 - (i % 3) * 26, 0, 1.5) }, { opacity: 0, transform: T((i - 6) * 12, 10) }], 900, { d: i < 6 ? 420 : 1350 });
        s.carry('ship', [[60, 4, -3], [58, 30, 6], [48, -56, -18], [36, -74, -4], [22, -20, 12], [8, 14, 4], [0, 0, 0]], [-66, -96, .56], 2300, { o: [-10, 1] });
        s.ride([[-40, -170, .8, -8], [0, -236, 1]], 800);
      });
    },
    // Wings wider than a car: here is the car. The nest flies on its back
    d09() {
      const car = path('M-46 0V-16Q-44 -24 -30 -25L-18 -42H16L32 -25Q46 -24 46 -14V0Z', '#ffd23f', 3) + path('M-14 -26L-8 -36H0V-26ZM6 -26V-36H12L22 -26Z', '#dff6ff', 2.4) + dot(-26, 0, 9, '#5d5566', 3) + dot(26, 0, 9, '#5d5566', 3) + dot(-26, 0, 3, '#fff') + dot(26, 0, 3, '#fff');
      put('d09', part('car', group('translate(0 2)', car)) + part('fly', card('d09', { k: 1.95, y: 6, drop: [0, 1, 2, 3, 4], l: [5], r: [6], lines: [7], body: [8, 9], head: [[10, 16]] })), (s) => {
        const beat = (n) => Array.from({ length: n * 2 + 1 }, (_, i) => (i % 2 ? T(0, 0, 0, 1, -.25) : 'none'));
        s.ride([[0, -180, .9], [0, -132, .62]], 900);
        s.move('l', beat(5), 5000, { o: [80, 62] }); s.move('r', beat(5), 5000, { o: [80, 62] }); s.move('lines', beat(5).map((t, i) => ({ transform: t, opacity: i % 2 ? 0 : 1 })), 5000, { o: [80, 62] });
        for (let i = 0; i < 5; i++) s.tone(120, .2 + i * 1, .4, 'sine', .15, 70);
        s.put(path('M-140 0H140M-140 -9V9M140 -9V9', 'none', 4) + path('M-46 22H46M-46 14V30M46 14V30', 'none', 4), 0, -34, [{ opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], 1700, { d: 100 });
        s.carry('fly', [[0, 0, 0], [0, -26, 0], [0, -20, 0]], [0, -132, .62], 1500, { o: [0, -60] });
        s.move('car', ['none', T(-60), T(60, 0), T(20), 'none'], 3300);
        s.carry('fly', [[0, -20, 0], [-90, -50, -16], [-40, -96, 8], [70, -84, 14], [90, -30, -10], [0, 0, 0]], [0, -132, .62], 3400, { o: [0, -60] });
        s.ride([[0, -200, .9], [0, -238, 1]], 700);
      });
    },
    // Down under the water with four flippers: a loop with the nest on its back
    d10() {
      put('d10', part('swim', card('d10', { k: 1.7, y: 10, drop: [0, 1, 2, 3, 4, 5, 6, 21], a: [7, 8], b: [13, 14], neck: [10, [15, 20]], tail: [9], body: [11, 12] })) , (s) => {
        s.flood(5600);
        const row = (a) => Array.from({ length: 11 }, (_, i) => (i % 2 ? T(0, 0, a) : T(0, 0, -a)));
        s.move('a', row(16), 5200, { o: [70, 68] }); s.move('b', row(-20), 5200, { o: [72, 80] });
        for (let i = 0; i < 12; i++) s.put(P.bubble, 100 - i * 18, -40, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(8, -60) }, { opacity: 0, transform: T(-6, -210, 0, 1.7) }], 2300, { d: i * 360 });
        s.ride([[0, -190, 1], [-20, -100, .6]], 1100);
        s.tone(220, 0, 1.6, 'sine', .14, 520); s.tone(520, 1.7, 1.5, 'sine', .13, 220);
        s.carry('swim', [[0, 0, 0], [60, -6, -18], [96, -60, -80], [40, -128, -170], [-50, -120, -230], [-96, -50, -300], [-50, 4, -345], [0, 0, -360]], [-20, -100, .6], 3600, { o: [-17, -34] });
        s.move('neck', ['none', T(0, 0, 10), T(0, 0, -8), 'none'], 1000, { o: [94, 70] });
        s.ride([[-20, -130, .7], [0, -232, 1]], 1000);
      });
    },
    // Half dinosaur, half bird. It jumps from its branch and all the birds of today come out behind it
    d11() {
      put('d11', path('M-150 6Q-140 -40 -152 -70L-128 -72Q-130 -30 -112 6Z', '#9b6a43', 3) + path('M-146 -58Q-40 -72 70 -56L68 -46Q-40 -58 -146 -44Z', '#9b6a43', 3) + dot(-146, -92, 26, '#8fd06a', 3) + dot(-112, -84, 18, '#6cc572', 3) + part('glide', card('d11', { k: 1.6, y: -34, drop: [0, 1, 2, 3, 4], tail: [5, 6], legs: [7, 8], body: [9, 10], wing: [[11, 13]], head: [[14, 20]] })), (s) => {
        s.move('head', ['none', T(0, 0, -10), T(0, 0, 8), 'none'], 900, { o: [94, 56] });
        s.move('wing', ['none', T(0, 0, 0, 1, -.5), 'none', T(0, 0, 0, 1, -.5), 'none', T(0, 0, 0, 1, -.5), 'none', T(0, 0, 0, 1, -.5), 'none', T(0, 0, 0, 1, -.5), 'none'], 4600, { o: [78, 68], d: 700 });
        s.ride([[-10, -190, .9], [-26, -152, .56]], 900);
        const way = [[0, 0, 0], [40, -60, -14], [110, -40, 10], [90, -100, -16], [0, -84, 0], [-90, -104, 8], [-60, -30, 0], [0, 0, 0]];
        for (let i = 0; i < 6; i++) { s.put(group(`scale(${1 + (i % 3) * .2})`, P.bird), 0, -110, [{ opacity: 0, transform: T(0, 0, 0, .2) }, ...way.slice(1).map(([x, y], j) => ({ opacity: j > 5 ? 0 : 1, transform: T(x - 34 - i * 7, y + 14 + (i % 3) * 20 + (j % 2) * 10, 0, 1) }))], 3800, { d: 340 + i * 130 }); s.tone(1300 + i * 120, .7 + i * .3, .1, 'sine', .1, 1700 + i * 100); }
        falls(s, P.feather, 7, 2600, -190, 500);
        s.carry('glide', way, [-26, -152, .56], 3900, { o: [0, -79] });
        s.ride([[-20, -200, .8], [0, -238, 1]], 800);
      });
    },
    // Teeth as big as bananas… and one bite. It does not like nests, luckily
    d12() {
      const k = 1.72, in_ = [(134 - 80) * k, (46 - 98) * k];
      put('d12', card('d12', { k, drop: [1, 4, 5, 6, 7, 8, 9], volcano: [2, 3], tail: [10], legs: [11, 12, [16, 18]], body: [[13, 15]], arms: [[19, 21]], jaw: [22, 23], head: [[24, 31]] }), (s) => {
        const o = [106, 44], open = T(0, -4, -24), jaw = T(0, 3, 16);
        s.move('head', ['none', open, open, open, 'none', open, open], 1800, { o, hold: 1 }); s.move('jaw', ['none', jaw, jaw, jaw, 'none', jaw, jaw], 1800, { o, hold: 1 });
        s.tone(120, .2, .9, 'sawtooth', .14, 48); s.shake(); for (let i = 0; i < 3; i++) s.put(P.ring, 100, -96, [{ opacity: 1, transform: T(0, 0, 0, .4) }, { opacity: 0, transform: T(70, -8, 0, 3.4) }], 800, { d: 260 + i * 160 });
        for (let i = 0; i < 4; i++) s.put(group('scale(1.5)', P.banana), 74 + i * 18, -92 + (i % 2) * 16, [{ opacity: 0, transform: T(0, 0, 0, .3) }, { opacity: 1, transform: T(0, 0, 0, 1) }, { opacity: 1, transform: T(0, 0, 14, 1.05) }, { opacity: 0, transform: T(0, 0, 0, .8) }], 1500, { d: 300 });
        s.ride([[60, -210, .9], [140, -170, .7, 16], [150, -130, .62, 0], [138, -104, .52]], 1800);
        s.tone(500, 0, .4, 'sine', .15, 180);
        s.ride([[in_[0] + 30, in_[1], .36], [in_[0] - 10, in_[1], .16, 0, 0]], 420);
        s.move('head', [open, 'none', T(0, -2, -7), 'none', T(0, -2, -7), 'none', T(0, -2, -7), 'none'], 1200, { o, hold: 1 }); s.move('jaw', [jaw, 'none', T(0, 2, 6), 'none', T(0, 2, 6), 'none', T(0, 2, 6), 'none'], 1200, { o, hold: 1 });
        for (let i = 0; i < 4; i++) s.tone(130, .1 + i * .3, .12, 'square', .14, 60);
        s.ride([[in_[0] - 10, in_[1], .02, 0, 0], [in_[0] - 10, in_[1], .02, 0, 0]], 1200);
        s.move('body', ['none', T(0, 0, 0, 1.12), T(0, 0, 0, .96), 'none'], 700, { o: [88, 62] }); s.move('arms', ['none', T(0, 0, 40), T(0, 0, -30), T(0, 0, 40), 'none'], 700, { o: [104, 62] });
        s.move('head', ['none', open, open, 'none'], 900, { o }); s.move('jaw', ['none', jaw, jaw, 'none'], 900, { o });
        s.tone(200, .16, .7, 'sine', .22, 1200);
        for (let i = 0; i < 8; i++) s.put(i % 2 ? P.star : P.puff, in_[0] + 20, in_[1], [{ opacity: 1, transform: T(0, 0, 0, .3) }, { opacity: 0, transform: T(30 + i * 13, -60 + i * 16, 90, 1) }], 800, { d: 160 });
        s.ride([[in_[0], in_[1], .1], [in_[0] + 60, in_[1] - 30, .4, 200], [150, -220, .7, 540], [0, -238, 1, 720]], 1500);
      });
    },

    // ---------- Inventions ----------
    // First it turns lying down, for a pot; then it stands up, and there is a cart
    i01() {
      const wheel = (r) => dot(0, 0, r, '#b8763e', 3.4) + dot(0, 0, r * .72, '#eeb978', 3) + path(`M0 ${-r * .72}V${r * .72}M${-r * .72} 0H${r * .72}M${-r * .5} ${-r * .5}L${r * .5} ${r * .5}M${r * .5} ${-r * .5}L${-r * .5} ${r * .5}`, 'none', 3.6) + dot(0, 0, r * .24, '#ffd23f', 3);
      put('i01', part('cart', part('bed', path('M-118 -72H58L48 -112M-118 -72L-108 -112H48', '#d79a55', 4) + path('M-114 -92H52M-80 -110V-74M-34 -110V-74M12 -110V-74', 'none', 3) + path('M56 -84L124 -66', 'none', 7), HIDE) + `<g transform="translate(-80 -36)">${part('w2', wheel(38), HIDE)}</g><g transform="translate(20 -46)">${part('w', wheel(48))}</g>`), (s) => {
        s.move('w', ['none', T(-20, 34, 0, 1.1, .3), T(-20, 34, 0, 1.1, .3), T(-20, 34, 0, 1.1, .3), T(-20, 34, 0, 1.1, .3), 'none'], 3300);
        const pot = (d, c = '#d9764a') => path(d, c, 3.2);
        [pot('M-22 0Q-26 -12 0 -14Q26 -12 22 0Z'), pot('M-20 0Q-32 -20 -16 -34H16Q32 -20 20 0Z'), pot('M-20 0Q-42 -30 -16 -50L-22 -62H22L16 -50Q42 -30 20 0Z') + path('M-30 -26Q0 -18 30 -26', 'none', 3)].forEach((art, i) => { s.put(art, 0, -20, [{ opacity: 0, transform: T(0, 0, 0, 1.2, .7) }, { opacity: 1, transform: T(0, 0, 0, .94, 1.08) }, { opacity: 1, transform: T(0, 0, 0, 1.03) }, { opacity: i > 1 ? 1 : 0, transform: 'none' }], i > 1 ? 900 : 640, { d: 700 + i * 560 }); s.tone([262, 330, 392][i], .8 + i * .56, .4, 'triangle', .16, [330, 392, 523][i]); });
        for (let i = 0; i < 8; i++) s.put(path('M-9 0Q0 -5 9 0', 'none', 3), i % 2 ? 48 : -48, -6 - (i % 3) * 3, [{ opacity: 0 }, { opacity: 1, transform: T(i % 2 ? -20 : 20, 6) }, { opacity: 0, transform: T(i % 2 ? -50 : 50, 0) }], 360, { d: 640 + i * 230 });
        s.ride([[-70, -170, .8, -8], [-90, -110, .7, 6], [-80, -120, .7, -6], [-90, -108, .7, 6]], 2700);
        s.move('bed', [{ opacity: 0, transform: T(0, -70) }, { opacity: 1, transform: T(0, 6) }, { opacity: 1, transform: 'none' }], 700, { hold: 1 }); s.move('w2', [{ opacity: 0, transform: T(-140, 0, -400) }, { opacity: 1, transform: 'none' }], 700, { hold: 1 }); s.tone(196, .5, .2, 'square', .1);
        s.ride([[-60, -200, .8], [-34, -142, .74]], 900);
        const roll = [[0, 0, 0], [70, 0, 0], [150, 0, 0], [60, 0, 0], [-60, 0, 0], [0, 0, 0]], turn = [0, 90, 190, 76, -76, 0].map((a) => T(0, 0, a));
        s.move('w', turn, 3000, { ease: 'linear' }); s.move('w2', turn.map((t, i) => T(0, 0, [0, 113, 240, 96, -96, 0][i])), 3000, { ease: 'linear', hold: 1 });
        for (let i = 0; i < 10; i++) s.tone(96 + (i % 2) * 20, i * .3, .1, 'triangle', .16);
        for (let i = 0; i < 6; i++) s.put(P.dust, -110 + i * 24, 2, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(-10, -10, 0, 1.2) }, { opacity: 0, transform: T(-30, -20, 0, 1.8) }], 700, { d: i * 170 });
        s.carry('cart', roll, [-34, -142, .74], 3000);
        s.move('bed', [{ opacity: 1 }, { opacity: 0 }], 700, { hold: 1 }); s.move('w2', [{ opacity: 1 }, { opacity: 0 }], 700, { hold: 1 });
        s.ride([[0, -236, 1]], 700);
      });
    },
    // Everything turns, she turns with it, and the needle keeps looking at the same place
    i02() {
      put('i02', path('M-80 6Q0 -24 80 6Z', '#e8c99c', 3) + card('i02', { k: 1.62, y: -6, drop: [0, 1, 2], case: [3, 4, 5, 6, 7], needle: [8, 9], hub: [10] }) + part('north', group('translate(0 -186)', say('N', 0, 10, 34, '#ff695c')), HIDE), (s) => {
        const o = [80, 62];
        s.move('case', ['none', T(0, 0, 200), T(0, 0, 560), T(0, 0, 360)], 4800, { o }); s.move('needle', ['none', T(0, 0, 24), T(0, 0, -16), T(0, 0, 10), T(0, 0, -8), T(0, 0, 4), 'none'], 4800, { o });
        s.move('north', [{ opacity: 0, transform: T(0, 14) }, { opacity: 1, transform: 'none' }, { opacity: 1, transform: T(0, -8) }, { opacity: 1, transform: 'none' }, { opacity: 1, transform: T(0, -8) }, { opacity: 0 }], 4800);
        for (let i = 0; i < 8; i++) s.tone(880, .3 + i * .55, .05, 'square', .06);
        const go = (n, from, dir) => Array.from({ length: n }, (_, i) => { const a = from + dir * i / (n - 1) * 2 * Math.PI; return [Math.sin(a) * 92, -64 - Math.cos(a) * 92, .56, a * 180 / Math.PI]; });
        s.ride(go(12, 0, 1.55), 2900); s.ride(go(8, 1.55 * 2 * Math.PI, -.55), 1700);
        s.tone(659, 0, .2); s.tone(988, .15, .6); for (let i = 0; i < 6; i++) pop(s, P.star, -30 + i * 12, -180, i * 60);
        s.ride([[0, -190, .7, 360], [0, -238, 1, 360]], 800);
      });
    },
    // The pen writes, the sheet folds itself into a plane, and she takes the plane
    i03() {
      const plane = path('M-60 4L62 -22L-10 26ZM-60 4L62 -22L-26 10ZM-26 10L-22 30L-10 18', '#fffdf6', 3);
      put('i03', part('plants', card('i03', { k: 1.55, x: 4, drop: [0, 5, 6, 7, 8, 9, 10] })) + card('i03', { k: 1.55, x: 4, drop: [0, 1, 2, 3, 4, 6, 7, 8, 9, 10] }) + part('sheet', card('i03', { k: 1.55, x: 4, drop: [0, 1, 2, 3, 4, 5, 8, 9, 10] }).replace('opacity="0.55"', 'opacity="0.7" class="p-ink" pathLength="100" stroke-dasharray="100 100"')) + part('pen', card('i03', { k: 1.55, x: 4, drop: [0, 1, 2, 3, 4, 5, 6, 7] })), (s) => {
        s.move('ink', [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], 1700, { ease: 'linear' });
        s.move('pen', ['none', T(-70, -78), T(-10, -78), T(-70, -60), T(-10, -60), T(-70, -42), T(-20, -42), T(-70, -24), T(-10, -24), 'none'], 2000);
        for (let i = 0; i < 8; i++) s.tone(900 + (i % 2) * 200, .2 + i * .2, .07, 'triangle', .06);
        s.ride([[-30, -190, .9], [-60, -176, .8, -5], [-20, -190, .9]], 1900);
        s.move('sheet', [{ transform: 'none', opacity: 1 }, { transform: `${T(0, 0, 0, .5, 1)} skewY(14deg)`, opacity: 1 }, { transform: `${T(0, -30, -20, .5, .4)} skewY(24deg)`, opacity: 1 }, { transform: T(0, -50, -30, .2), opacity: 0 }, { transform: T(0, -50, -30, .2), opacity: 0 }, { transform: 'none', opacity: 0 }, { transform: 'none', opacity: 1 }], 5200, { o: [0, -60] });
        [330, 440, 587].forEach((f, i) => s.tone(f, .3 + i * .36, .1, 'square', .07));
        s.rest(1000); s.under(plane, 3400);
        s.tone(400, .1, 1.2, 'sine', .13, 1100); s.tone(1100, 1.5, 1.4, 'sine', .11, 400);
        s.ride([[0, -110, .8, -10], [110, -140, .8, -24], [140, -220, .8, -90], [70, -262, .8, -180], [0, -210, .8, -270], [30, -130, .8, -350], [130, -120, .8, -366], [60, -210, .8, -372], [-100, -190, .8, -352], [0, -236, 1, -360]], 3400);
      });
    },
    // Nobody pushes and there is no smoke: only legs. The nest sits on the saddle and rings the bell
    i04() {
      const spokes = (x) => `<g transform="translate(${x} -34)">${part('rim', dot(0, 0, 33, 'none', 6) + each(6, (i) => { const a = i * Math.PI / 6; return `<path d="M${(-Math.cos(a) * 31).toFixed(1)} ${(-Math.sin(a) * 31).toFixed(1)}L${(Math.cos(a) * 31).toFixed(1)} ${(Math.sin(a) * 31).toFixed(1)}" stroke="#8b8bab" stroke-width="2"/>`; }) + dot(0, 0, 6, '#ffd23f', 3))}</g>`;
      put('i04', part('bike', spokes(-60) + spokes(60) + path('M-60 -34L-10 -34L38 -80L-24 -80ZM38 -80L60 -34M-10 -34L-32 -98', 'none', 11) + `<path d="M-60 -34L-10 -34L38 -80L-24 -80ZM38 -80L60 -34M-10 -34L-32 -98" stroke="#ff7fb5" stroke-width="5.6" fill="none"/>` + path('M-48 -100Q-32 -110 -14 -98Z', '#5d5566', 3.4) + path('M38 -80L32 -104M20 -108Q36 -112 48 -98', 'none', 5) + dot(44, -108, 6, '#ffd23f', 2.6) + `<g transform="translate(-10 -34)">${part('crank', dot(0, 0, 9, '#2ec4b6', 3) + path('M0 -20V20M-7 -20H7M-7 20H7', 'none', 4))}</g>`), (s) => {
        s.ride([[-40, -200, .9], [-32, -142, .64]], 900);
        const way = [[0, 0, 0], [60, 0, -3], [150, 0, 0], [240, 0, 0], [330, 0, 0]], spin = (a, b) => [T(0, 0, a), T(0, 0, b)];
        [0, .16].forEach((d) => { s.tone(1568, d + .1, .4, 'sine', .15); s.tone(1976, d + .1, .3, 'sine', .08); });
        s.move('rim', spin(0, 580), 1700, { ease: 'ease-in' }); s.move('crank', spin(0, 720), 1700, { ease: 'ease-in' });
        s.carry('bike', way, [-32, -142, .64], 1700, { ease: 'in' });
        s.move('rim', spin(0, 760), 2600, { ease: 'ease-out' }); s.move('crank', spin(0, 900), 2600, { ease: 'ease-out' });
        s.tone(1568, .6, .4, 'sine', .15); s.tone(1568, .78, .4, 'sine', .15);
        for (let i = 0; i < 6; i++) s.put(path('M0 0Q-4 -12 0 -20', 'none', 3) + dot(0, -22, 6, ['#ff9ecb', '#ffd23f', '#b69bff'][i % 3], 2.2), -140 + i * 52, 6, [T(0, 0, 0, 0), T(0, 0, 0, 1.3), 'none', 'none', T(0, 0, 0, 0)], 3400, { d: 300 + i * 190 });
        s.carry('bike', [[-330, 0, 0], [-200, 0, 0], [-90, 0, 0], [-40, 0, -14], [0, 0, 0]], [-32, -142, .64], 2600, { ease: 'out', jump: 1, o: [-60, -34] });
        s.ride([[-20, -210, .9], [0, -238, 1]], 800);
      });
    },
    // The sun has set. Click! And there is light to read a story
    i05() {
      const book = path('M-40 0Q-20 -12 0 0Q20 -12 40 0V-28Q20 -40 0 -28Q-20 -40 -40 -28Z', '#fffdf6', 3) + path('M0 0V-28M-30 -24Q-20 -29 -10 -25M-30 -15Q-20 -20 -10 -16M10 -25Q20 -29 30 -24M10 -16Q20 -20 30 -15', 'none', 2.2);
      put('i05', part('halo', dot(0, -120, 88, '#fff1a033') + dot(0, -120, 64, '#fff1a044'), 'opacity=".2"') + part('bulb', card('i05', { k: 1.62, y: -22, drop: [0, 1, 2, 3, 4, 5, 6, 7], glass: [8, 9, 10], cap: [[11, 13]] }), '') + part('rays', path('M0 -196V-212M-66 -168L-78 -180M66 -168L78 -180M-90 -118H-106M90 -118H106M-68 -66L-80 -54M68 -66L80 -54', 'none', 7) + `<path d="M0 -196V-212M-66 -168L-78 -180M66 -168L78 -180M-90 -118H-106M90 -118H106M-68 -66L-80 -54M68 -66L80 -54" stroke="#ffdf52" stroke-width="3.6"/>`, HIDE), (s) => {
        s.dark(.86);
        s.ride([[90, -170, .8], [100, -90, .74]], 1500);
        s.tone(1400, 0, .04, 'square', .1); s.tone(330, .05, .9, 'sine', .15, 660);
        s.move('halo', [{ opacity: 0, transform: T(0, 0, 0, .4) }, { opacity: 1, transform: T(0, 0, 0, 2.5), offset: .08 }, { opacity: .85, transform: T(0, 0, 0, 2.3), offset: .5 }, { opacity: 1, transform: T(0, 0, 0, 2.5), offset: .92 }, { opacity: .2, transform: 'none' }], 5200, { o: [0, -120] });
        s.move('rays', [{ opacity: 0, transform: T(0, 0, 0, .7) }, { opacity: 1, transform: 'none', offset: .08 }, { opacity: 1, transform: T(0, 0, 0, 1.08), offset: .5 }, { opacity: 1, transform: 'none', offset: .92 }, { opacity: 0 }], 5200, { o: [0, -120] });
        s.move('glass', [{ filter: 'none' }, { filter: 'brightness(1.25) saturate(1.6)', offset: .06 }, { filter: 'brightness(1.25) saturate(1.6)', offset: .94 }, { filter: 'none' }], 5200);
        s.put(book, 100, -8, [{ opacity: 0, transform: T(0, 30, 0, .5) }, { opacity: 1, transform: 'none', offset: .1 }, { opacity: 1, transform: T(0, -3), offset: .9 }, { opacity: 0 }], 4400, { d: 400 });
        for (let i = 0; i < 3; i++) { s.put(path('M0 -4Q14 -22 28 -4', '#fffdf6', 2.4), 100, -28, [{ opacity: 0, transform: T(0, 0, 0, 1) }, { opacity: 1, transform: T(0, -4, 0, .1, 1.3) }, { opacity: 0, transform: T(0, 0, 0, -1, 1) }], 640, { d: 1100 + i * 1000 }); s.tone(500, 1.2 + i, .1, 'triangle', .06, 300); }
        for (let i = 0; i < 3; i++) s.put(path('M0 0Q-10 -13 -13 -3Q-10 5 0 1Q10 5 13 -3Q10 -13 0 0', '#efe2ff', 2), 0, -120, Array.from({ length: 13 }, (_, j) => { const a = i * 2.1 + j * .95; return { opacity: j && j < 12 ? 1 : 0, transform: T(Math.cos(a) * (96 + i * 8), Math.sin(a) * 74, Math.sin(a * 3) * 24) }; }), 4800, { ease: 'linear', d: 300 });
        ['star', 'star', 'star'].forEach((k, i) => pop(s, P[k], 76 + i * 24, -40, 1500 + i * 900));
        s.ride([[100, -78, .74, 3], [101, -74, .74, -3], [100, -79, .74, 3], [100, -74, .74]], 4200);
        s.ride([[40, -200, .9], [0, -236, 1]], 1000);
      });
    },
    // The big round eye shows the Moon, then Saturn… and the nest goes in to have a look
    i06() {
      put('i06', card('i06', { k: 1.6, x: -36, drop: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], legs: [10], tube: [11], nut: [12] }) , (s) => {
        s.dark(.9);
        s.move('tube', ['none', T(0, 0, -10), T(0, 0, 6), T(0, 0, -4)], 1500, { o: [78, 72], hold: 1 });
        s.ride([[-90, -180, .8], [-120, -112, .7]], 1200); s.tone(300, 0, .5, 'sine', .12, 700);
        const eye = (art) => dot(0, 0, 74, '#10153f', 12) + `<circle r="74" fill="none" stroke="#6f86d9" stroke-width="5"/>` + each(9, (i) => dot(Math.cos(i * 2.4) * (22 + i * 5), Math.sin(i * 2.4) * (22 + i * 5), 1.8, '#fff')) + art;
        const moon = dot(0, 0, 46, '#efeaff', 3) + dot(-16, -14, 9, '#c9c1ea', 2.4) + dot(16, 12, 12, '#c9c1ea', 2.4) + dot(-10, 20, 6, '#c9c1ea', 2.2) + dot(20, -20, 5, '#c9c1ea', 2.2);
        const sat = `<ellipse rx="60" ry="15" transform="rotate(-14)" fill="none" stroke-width="13"/><ellipse rx="60" ry="15" transform="rotate(-14)" fill="none" stroke="#ffe08a" stroke-width="7"/>` + `<path d="M-31 3A31 31 0 1 1 31 -7Q2 12 -31 3Z" fill="#ffc05a" stroke-width="3"/>` + path('M-30 8A31 31 0 0 0 31 -6', '#ffb347', 3) + `<path d="M-58 15Q0 28 58 -14" fill="none" stroke="#ffe08a" stroke-width="7"/>`;
        s.put(eye(moon), 62, -150, [{ opacity: 0, transform: T(-60, 50, 0, .1) }, { opacity: 1, transform: T(0, 0, 0, 1.08), offset: .16 }, { opacity: 1, transform: 'none', offset: .24 }, { opacity: 1, transform: 'none', offset: .94 }, { opacity: 0, transform: 'none' }], 2400);
        s.tone(523, .2, .5, 'sine', .14); s.tone(659, 2.3, .5, 'sine', .14); s.tone(880, 2.5, .7, 'sine', .12);
        s.ride([[-110, -104, .7, -6], [-116, -112, .7, 6], [-110, -106, .7]], 2200);
        s.put(eye(part('sat', sat)), 62, -150, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: T(0, 0, 0, 1.06), offset: .06 }, { opacity: 1, transform: 'none', offset: .12 }, { opacity: 1, transform: 'none', offset: .92 }, { opacity: 0, transform: T(0, 0, 0, .6) }], 3900);
        const orbit = Array.from({ length: 10 }, (_, i) => { const a = Math.PI + i / 9 * 4 * Math.PI, x = Math.cos(a) * 58, y = Math.sin(a) * 15; return [62 + x * .97 + y * .24, -150 + y - x * .24, .2 + Math.sin(a) * .05, 0]; });
        s.ride([[-20, -170, .5, 8], ...orbit], 3600);
        s.ride([[0, -190, .6], [0, -238, 1]], 900);
      });
    },
    // The plate comes down, three times, and the portrait of Pica comes out every time
    i07() {
      const sheet = (c) => path('M-25 -32H25V32H-25Z', '#fffdf6', 3) + group('translate(-22 -32) scale(.44)', pica) + path('M-16 14H16M-16 22H8', 'none', 3) + dot(-17, -24, 3, c);
      put('i07', card('i07', { k: 1.72, y: 4, drop: [0, 1, 11, 12, 13, 14], frame: [2, 3, 4, 10], press: [5, 6, 9], arm: [7, 8] }), (s) => {
        s.ride([[0, -230, .9], [-46, -190, .74]], 900);
        for (let i = 0; i < 3; i++) {
          s.move('arm', ['none', T(0, 6, 34), T(0, 6, 34), 'none'], 1250, { o: [70, 36] }); s.move('press', ['none', T(0, 15), T(0, 15), 'none'], 1250);
          s.tone(150, 0, .4, 'sawtooth', .05, 110); s.tone(82, .42, .22, 'square', .2, 50); s.tone(620, .8, .16, 'triangle', .1, 900);
          s.put(sheet(['#ff695c', '#4aa3ff', '#7ddb74'][i]), 0, -36, [{ opacity: 0, transform: T(0, 0, 0, .5, .1) }, { opacity: 0, transform: T(0, 0, 0, .5, .1), offset: .22 }, { opacity: 1, transform: T([-70, 78, 0][i], -30, [-8, 10, 0][i], 1.1), offset: .42 }, { opacity: 1, transform: T([-108, 112, 4][i], [6, 4, 10][i], [-12, 12, 3][i]), offset: .55 }, { opacity: 1, transform: T([-108, 112, 4][i], [6, 4, 10][i], [-12, 12, 3][i]), offset: .9 }, { opacity: 0, transform: T([-108, 112, 4][i], [6, 4, 10][i], [-12, 12, 3][i]) }], 5200 - i * 900);
          s.ride([[-44, -196, .74, -4], [-46, -178, .74, 4], [-46, -178, .74, 3], [-46, -214, .74, -4], [-46, -194, .74]], 1250);
        }
        for (let i = 0; i < 6; i++) pop(s, P.star, -110 + i * 44, -50, i * 80);
        s.ride([[-20, -220, .9], [0, -240, 1]], 900);
      });
    },
    // The first travellers of all look out one by one: a sheep, a duck and a cockerel. And up!
    i08() {
      const sheep = path('M-13 6Q-20 -4 -11 -9Q-8 -18 2 -14Q13 -17 14 -6Q20 4 11 7Z', '#fff', 2.6) + `<ellipse cx="0" cy="0" rx="8" ry="9" fill="#5d5566" stroke-width="2.4"/>` + dot(-3, -2, 2, '#fff') + dot(3, -2, 2, '#fff');
      const duck = dot(0, -3, 10, '#ffe14d', 2.6) + dot(3, -5, 2, INK) + path('M8 -3Q18 -4 17 1Q10 4 7 1Z', '#ff9f3f', 2.2), cock = path('M-7 -12Q-8 -22 -2 -17Q0 -26 5 -17Q12 -19 8 -10', '#ff5d5d', 2.2) + dot(0, -3, 10, '#fffdf6', 2.6) + dot(3, -5, 2, INK) + path('M9 -5L18 -2L9 1Z', '#ffd23f', 2.2) + path('M8 3Q12 9 7 10', '#ff5d5d', 2.2);
      put('i08', part('up', `<g transform="translate(0 0)">${part('a0', group('translate(-24 -34)', sheep)) + part('a1', group('translate(0 -33)', duck)) + part('a2', group('translate(23 -33)', cock))}</g>` + card('i08', { k: 1.72, y: -12, drop: [0, 1, 2, 11, 12, 13, 14, 15] })), (s) => {
        s.ride([[-90, -160, .8, -6], [-96, -90, .7]], 900);
        [[0, 300, 260], [1, 620, 520], [2, 900, 1300]].forEach(([i, a, b], n) => { s.move('a' + i, ['none', T(0, -26, -10, 1.35), T(0, -22, 10, 1.35), T(0, -26, -10, 1.35), 'none'], 900, { d: n * 620, o: [-22 + i * 22, -20] }); s.tone(a, .2 + n * .62, .16, i ? 'square' : 'sawtooth', .07, b); s.tone(a, .42 + n * .62, .2, i ? 'square' : 'sawtooth', .07, b * .8); });
        s.ride([[-94, -96, .7, 4], [-98, -86, .7, -4], [-94, -96, .7, 4], [-98, -88, .7]], 2200);
        s.tone(180, 0, 1.6, 'sine', .12, 420);
        for (let i = 0; i < 5; i++) s.put(cloud(0, 0, .5), -150 + i * 76, -200, [{ opacity: 0, transform: T(0, -80) }, { opacity: .95, transform: T(0, 40) }, { opacity: 0, transform: T(0, 210) }], 1900, { d: i * 260 });
        s.carry('up', [[0, 0, 0], [8, -40, 3], [-10, -72, -3], [10, -84, 3], [-8, -80, -3], [4, -40, 2], [0, 0, 0]], [-96, -88, .7], 3700, { o: [0, -100] });
        s.ride([[-60, -190, .8], [0, -240, 1]], 800);
      });
    },
    // Smaller, smaller… into a drop of water, where somebody lives
    i09() {
      const bug = (c, i) => part('b' + i, dot(0, 0, 13, c, 3) + each(7, (j) => { const a = j * .9; return path(`M${Math.cos(a) * 13} ${Math.sin(a) * 13}L${Math.cos(a) * 20} ${Math.sin(a) * 20}`, 'none', 2.6); }) + dot(-4, -3, 4, '#fff', 1.6) + dot(5, -3, 4, '#fff', 1.6) + dot(-3, -3, 1.8, INK) + dot(6, -3, 1.8, INK) + path('M-4 5Q0 9 5 5', 'none', 2));
      put('i09', card('i09', { k: 1.6, x: 14, drop: [0, 6, 7, 8, 9, 10, 11, 12, 13] }) + part('drop', path('M66 -4Q40 -6 50 -26Q62 -48 66 -56Q72 -46 82 -26Q92 -6 66 -4Z', '#8fe0ff', 3) + dot(60, -22, 4, '#fff')), (s) => {
        s.ride([[40, -190, .8], [66, -110, .5], [66, -36, .08]], 1500); s.tone(900, .2, 1.2, 'sine', .14, 160);
        s.move('drop', ['none', T(0, 0, 0, 1.15, .85), 'none'], 500, { o: [66, -4], d: 1300 });
        const N = 5, T0 = [{ opacity: 0, transform: T(56, 76, 0, .1) }, { opacity: 1, transform: T(0, 0, 0, 1.05), offset: .12 }, { opacity: 1, transform: 'none', offset: .18 }, { opacity: 1, transform: 'none', offset: .9 }, { opacity: 0, transform: T(56, 76, 0, .1) }];
        s.put(dot(0, 0, 110, '#c5f3ee', 9) + dot(-50, -58, 16, '#ffffff99') + path('M-84 40Q-60 20 -70 0M80 50Q60 30 76 6', 'none', 4) + dot(-40, 62, 12, '#ffd23f', 3) + dot(64, -56, 9, '#ff9ecb', 2.6), 10, -112, T0, 5200);
        const way = (i) => Array.from({ length: 9 }, (_, j) => ({ transform: T(Math.cos(i * 1.3 + j * .8) * (34 + i * 10), Math.sin(i * 1.7 + j * .7) * (30 + i * 9), j * 30 * (i % 2 ? 1 : -1), .8 + (i % 3) * .3), opacity: j && j < 8 ? 1 : 0 }));
        for (let i = 0; i < N; i++) { s.put(bug(['#7ddb74', '#ff8fa3', '#b69bff', '#ffb347', '#5fd0ff'][i], i), 10, -112, way(i), 4300, { d: 400, ease: 'linear' }); s.tone(500 + i * 130, .7 + i * .7, .12, 'sine', .12, 800 + i * 100); }
        s.rest(500);
        s.ride([[-40, -80, .4, -8], [50, -70, .4, 10], [60, -140, .4, -10], [-30, -160, .4, 8], [-50, -90, .4, -8], [20, -100, .4, 0]], 3700);
        s.ride([[66, -40, .08], [30, -170, .6, 200], [0, -238, 1, 360]], 1500);
      });
    },
    // Twelve seconds, thirty-six metres: the very first flight, with the nest beside it
    i10() {
      put('i10', part('a', group('translate(-138 6)', P.flag)) + part('b', group('translate(128 6)', P.flag) + say('36 m', 126, -46, 20)) + part('plane', card('i10', { k: 1.18, x: -60, y: 2, drop: [0, 1, 2, 3], prop: [11] })), (s) => {
        s.move('prop', Array.from({ length: 41 }, (_, i) => (i % 2 ? T(0, 0, 0, 1, .15) : 'none')), 5000, { o: [146, 62], ease: 'linear' });
        for (let i = 0; i < 16; i++) s.tone(90 + (i % 2) * 14, i * .28, .2, 'sawtooth', .045);
        s.ride([[-60, -200, .9], [-60, -170, .7]], 900);
        for (let i = 1; i <= 12; i++) { s.put(dot(0, 0, 25, '#fffdf6', 3.4) + path('M0 -25V-32M-6 -33H6', 'none', 4) + say(i, 0, 9, 25, '#ff695c'), -4, -226, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, transform: T(0, 0, 0, 1.1), offset: .3 }, { opacity: 1, transform: 'none', offset: .97 }, { opacity: 0 }], 310, { d: 250 + (i - 1) * 300 }); s.tone(1000, .25 + (i - 1) * .3, .05, 'square', .05); }
        const way = [[0, 0, 0], [30, -14, -7], [70, -34, -5], [110, -26, 3], [140, -36, -4], [170, -14, 5], [186, 0, 0]];
        s.carry('plane', way, [-60, -128, .52], 3900, { o: [-60, -40] });
        for (let i = 0; i < 8; i++) pop(s, P.star, 90 + i * 9, -60 - (i % 3) * 14, i * 60); [523, 659, 784, 1046].forEach((f, i) => s.tone(f, i * .12, .3));
        s.rest(500);
        s.move('plane', [T(186), T(60, -40, 4), 'none'], 1300);
        s.ride([[60, -200, .9], [0, -240, 1]], 1300);
      });
    },
    // Dots she can feel. The nest hops on them, and they write PICA
    i11() {
      const word = [[0, 1, 2, 3], [1, 3], [0, 3], [0]], x0 = -110, at = (l, p) => [x0 + l * 66 + (p > 2 ? 22 : 0) + (l > 1 ? 12 : 0), -92 + (p % 3) * 23];
      const spots = word.flatMap((ps, l) => ps.map((p) => at(l, p)));
      put('i11', path('M0 -122C-44 -142 -106 -142 -146 -128V-14C-106 -26 -44 -26 0 -8C44 -26 106 -26 146 -14V-128C106 -142 44 -142 0 -122Z', '#9b5de5', 3.6) + path('M0 -114C-40 -132 -98 -132 -136 -120V-22C-98 -32 -40 -32 0 -16C40 -32 98 -32 136 -22V-120C98 -132 40 -132 0 -114ZM0 -114V-16', '#fffaf0', 3) + word.map((_, l) => each(6, (p) => dot(...at(l, p), 3, '#e0d3bd'))).join('') + spots.map(([x, y], i) => `<g transform="translate(${x} ${y})">${part('d' + i, dot(0, 0, 9.5, '#ff7fb5', 2.8) + dot(-3, -3, 2.4, '#fff'))}</g>`).join(''), (s) => {
        s.ride([[-120, -190, .8]], 700);
        const way = []; spots.forEach(([x, y], i) => { s.move('d' + i, [T(0, 0, 0, .25), T(0, 0, 0, .25), T(0, 0, 0, 1.5), 'none'], 400 + i * 400, { d: 0 }); s.tone(W.SCALE[i % 8], .36 + i * .4, .25, 'triangle', .2); way.push([x, y - 44, .46, i % 2 ? 8 : -8], [x + 12, y - 82, .46]); });
        s.ride(way, spots.length * 400);
        ['P', 'I', 'C', 'A'].forEach((t, l) => { s.put(say(t, 0, 0, 44, ['#ff695c', '#ffd23f', '#4cd4c3', '#8b5cf0'][l]), x0 + l * 66 + 11 + (l > 1 ? 12 : 0), -146, [{ opacity: 0, transform: T(0, 50, 0, .3) }, { opacity: 1, transform: T(0, -8, 0, 1.2), offset: .15 }, { opacity: 1, transform: 'none', offset: .9 }, { opacity: 0, transform: 'none' }], 2300, { d: l * 170 }); s.tone([523, 659, 784, 1046][l], l * .17, .4); });
        s.ride([[90, -210, .8, 6], [40, -236, .9], [0, -244, .9]], 2500);
      });
    },
    // Three, two, one… and they really leave: the rocket takes the nest up to space
    i12() {
      put('i12', path('M-96 8V-6H96V8Z', '#8b8bab', 3.2) + path('M64 -4V-150H84V-4M64 -30L84 -56M84 -30L64 -56M64 -82L84 -108M84 -82L64 -108M64 -126H34', 'none', 4) + part('rocket', card('i12', { k: 1.62, y: -2, drop: [1, 2, 3, 4, 5, 6, 7, 8, 9], fire: [10], ship: [[11, 18]] })), (s) => {
        s.ride([[-60, -190, .8], [-54, -110, .66]], 900);
        ['3', '2', '1'].forEach((t, i) => { s.put(say(t, 0, 0, 58, '#ffdf52'), -90, -196, [{ opacity: 0, transform: T(0, 0, 0, .3) }, { opacity: 1, transform: T(0, 0, 0, 1.1) }, { opacity: 0, transform: T(0, 0, 0, 1.6) }], 700, { d: i * 700 }); s.tone(330, i * .7, .25, 'square', .1); });
        s.move('rocket', Array.from({ length: 15 }, (_, i) => T(i % 2 ? 1.6 : -1.6)), 2100, { ease: 'linear' });
        for (let i = 0; i < 12; i++) s.put(P.puff, (i % 2 ? 1 : -1) * 14, 4, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T((i % 2 ? 1 : -1) * (40 + i * 5), -8, 0, 1.6) }, { opacity: 0, transform: T((i % 2 ? 1 : -1) * (100 + i * 6), -16, 0, 2.6) }], 1500, { d: 900 + i * 150 });
        s.ride([[-54, -108, .66, 2], [-54, -112, .66, -2], [-54, -108, .66, 2], [-54, -110, .66]], 2100);
        s.tone(70, 0, 2.6, 'sawtooth', .13, 180); s.tone(660, 0, 2.4, 'sine', .08, 1700); s.shake();
        s.move('fire', Array.from({ length: 21 }, (_, i) => T(0, 0, 0, 1.2, i % 2 ? 2.6 : 1.9)), 2600, { o: [80, 88], ease: 'linear' });
        s.carry('rocket', [[0, 0, 0], [0, -60, 0], [0, -240, 0], [0, -560, 0], [0, -800, 0]], [-54, -110, .66], 2500, { ease: 'in' });
        s.arrive('space');
      });
    },

    // ---------- Up in space ----------
    // A million Earths would fit inside. Let us start
    s01() {
      put('s01', card('s01', { k: 1.7, drop: [0, 11, 12, 13, 14, 15, 16], halo: [1], rays: [2, 3], sun: [[4, 10]] }), (s) => {
        s.move('rays', ['none', T(0, 0, 90)], 5200, { o: [80, 60] }); s.move('halo', ['none', T(0, 0, 0, 1.3), 'none', T(0, 0, 0, 1.3), 'none'], 5200, { o: [80, 60] });
        s.move('sun', ['none', T(0, 0, 0, 1.03), T(0, 0, 0, 1.08), T(0, 0, 0, 1.14), T(0, 0, -5, 1.2), T(0, 0, 5, 1.2), T(0, 0, 0, 1.24, 1.14), 'none'], 5200, { o: [80, 60] });
        s.ride([[-110, -200, .7], [-120, -150, .7, 8]], 700);
        for (let i = 0; i < 18; i++) { const a = i * 2.4; s.put(P.earth, 0, -120, [{ opacity: 0, transform: T(Math.cos(a) * 170, Math.sin(a) * 130, 0, 1.3) }, { opacity: 1, transform: T(Math.cos(a + .5) * 100, Math.sin(a + .5) * 84, 0, 1.1) }, { opacity: 1, transform: T(Math.cos(a + 1) * 26, Math.sin(a + 1) * 16, 0, .5) }, { opacity: 0, transform: T(0, 0, 0, .1) }], 900, { d: i * 200 }); s.tone(420 + i * 45, .7 + i * .2, .1, 'sine', .13, 260 + i * 45); }
        s.ride([[-130, -110, .7, -8], [-90, -200, .7, 8], [0, -232, .7, 10], [96, -200, .7, 8], [130, -110, .7, -8], [90, -30, .7, -14], [-40, -20, .7, -10], [-120, -90, .7], [0, -238, 1]], 4600);
      });
    },
    // Where the Moon goes, the sea goes too
    s02() {
      put('s02', part('sea', `<path d="M-300 20H300V60H-300Z" fill="#3a86ff"/>` + part('hump', path('M-320 22H-130Q-60 20 -42 -8Q0 -34 42 -8Q60 20 130 22H320', '#3a86ff', 3) + path('M-34 4Q0 -18 34 4', 'none', 2.6) + group('translate(0 -22)', path('M-22 0H22L14 13H-14Z', '#ff695c', 2.8) + path('M0 0V-30L18 -4Z', '#fffdf6', 2.6)))) + part('moon', card('s02', { k: 1.34, x: -10, y: -30, drop: [0, 1, 9, 10, 11, 12, 13, 14, 15, 16] })), (s) => {
        s.ride([[0, -238, .7], [0, -220, .6]], 900);
        const hop = [[0, 0, 0], [-60, 4, -6], [-104, 14, -10], [-40, 0, 0], [50, 0, 4], [104, 14, 10], [40, 2, 2], [0, 0, 0]];
        s.move('hump', hop.map(([x]) => T(x)), 5000, { d: 160 });
        for (let i = 0; i < 6; i++) s.tone(196 + (i % 3) * 49, i * .8, .8, 'sine', .12, 150 + (i % 3) * 40);
        s.carry('moon', hop, [0, -216, .6], 5000);
        for (let i = 0; i < 3; i++) { s.tone(400, .05, .5, 'sine', .14, 760); s.ride([[-20 + i * 22, -262, .6, 8], [-6 + i * 10, -218, .6, 0]], 700); }
        s.ride([[0, -240, 1]], 600);
      });
    },
    // The robot drives round the red planet with the nest on top
    s03() {
      const c = [0, -96], R = 78;
      put('s03', part('mars', card('s03', { k: 1.95, x: 27, y: 28, drop: [0, 1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] })) + part('go', group(`translate(${c[0]} ${c[1] - R - 2})`, path('M-26 -6H26', 'none', 4) + path('M-22 -8V-22H22V-8Z', '#ffd23f', 3) + path('M-20 -23V-29H14V-23Z', '#4aa3ff', 2.6) + dot(-20, -3, 7, '#8b8bab', 3) + dot(0, -3, 7, '#8b8bab', 3) + dot(20, -3, 7, '#8b8bab', 3) + path('M20 -22V-40', 'none', 3) + path('M12 -40H28V-49H12Z', '#fff', 2.8) + dot(23, -44, 2.4, INK))), (s) => {
        s.ride([[0, -238, .7], [-4, -232, .5]], 700);
        const way = [0, 24, 52, 30, 0, -34, -58, -30, 0];
        s.move('go', way.map((a) => T(0, 0, a)), 5000, { o: c }); s.move('mars', ['none', T(0, 0, -40), T(0, 0, 30), 'none'], 5000, { o: c });
        for (let i = 0; i < 9; i++) { s.put(P.dust.replace('#f4e3c2', '#ffb199'), -20 + i * 5, c[1] - R, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(i % 2 ? 26 : -26, -16, 0, 1.2) }, { opacity: 0, transform: T(i % 2 ? 50 : -50, -26, 0, 1.8) }], 800, { d: i * 520 }); s.tone(i % 2 ? 880 : 660, i * .52, .07, 'square', .06); s.tone(i % 2 ? 990 : 740, .1 + i * .52, .07, 'square', .06); }
        s.ride(way.map((a) => { const r = a * Math.PI / 180, d = R + 58; return [c[0] + Math.sin(r) * d - 6 * Math.cos(r), c[1] - Math.cos(r) * d, .5, a]; }), 5000);
        s.ride([[0, -240, 1]], 700);
      });
    },
    // The red spot is a storm. It opens and swallows the nest, round and round, and out again
    s04() {
      const eye = [28, -96];
      put('s04', card('s04', { k: 1.75, drop: [0, 1, 8, 9, 10, 11, 12, 13, 14, 15] }).replace(/<ellipse cx="96"[^>]*><\/ellipse><path d="M88 76[^>]*><\/path>/, '') + `<g transform="translate(${eye[0]} ${eye[1]})">${part('storm', `<ellipse rx="25" ry="16" fill="#e5383b" stroke-width="3"/>` + path('M-15 2Q-8 -11 6 -6Q14 0 6 6Q-2 8 -4 2', 'none', 3))}</g>`, (s) => {
        s.move('storm', ['none', T(0, 0, 200, 2), T(0, 0, 560, 2.7), T(0, 0, 1000, 2.8), T(0, 0, 1440, 2.4), T(0, 0, 1800, 1)], 5200, { ease: 'linear' });
        s.tone(120, 0, 2.4, 'sawtooth', .06, 300); s.tone(300, 2.6, 2.2, 'sawtooth', .05, 110);
        for (let i = 0; i < 4; i++) { s.put(path('M4 -22L-9 3H2L-5 24L12 -4H1Z', '#ffdf52', 2.6), eye[0] - 56 + i * 38, eye[1] - 40 + (i % 2) * 64, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 420, { d: 900 + i * 620 }); s.tone(70, .95 + i * .62, .3, 'square', .1, 40); }
        const spin = (n, r0, r1, k0, k1, a0) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = a0 + i * .95, r = r0 + (r1 - r0) * u; return [eye[0] + Math.cos(a) * r, eye[1] + Math.sin(a) * r * .72, k0 + (k1 - k0) * u, a * 57.3]; });
        s.ride([[-90, -200, .8, 0], ...spin(14, 120, 4, .7, .06, -2.2)], 3000);
        s.ride(spin(11, 4, 130, .06, .8, 11), 2000);
        s.ride([[60, -220, .9, 1440], [0, -240, 1, 1440]], 800);
      });
    },
    // The ring is a race track: in front, behind, in front…
    s05() {
      put('s05', card('s05', { k: 1.85, drop: [0, 1, 3, 4, 5, 6, 7, 8] }), (s) => {
        const lap = (n) => Array.from({ length: n * 12 + 1 }, (_, i) => { const a = Math.PI + i * Math.PI / 6, x = Math.cos(a) * 118, y = Math.sin(a) * 34, t = -14 * Math.PI / 180; return [x * Math.cos(t) - y * Math.sin(t), -118 + x * Math.sin(t) + y * Math.cos(t) - 20, .5 + Math.sin(a) * .13, Math.cos(a) * 12, Math.sin(a) > -.05 ? 1 : 0]; });
        s.ride([[-150, -160, .7, -10]], 700);
        ['3', '2', '1'].forEach((t, i) => s.tone(i < 2 ? 392 : 784, i * .22, .16, 'square', .09));
        s.ride([[-134, -112, .5], [-138, -110, .5]], 650);
        for (let l = 0; l < 3; l++) { s.put(say(3 - l, 0, 0, 40, '#ffdf52'), 0, -226, [{ opacity: 0, transform: T(0, 0, 0, .4) }, { opacity: 1, transform: T(0, 0, 0, 1.2) }, { opacity: 0, transform: 'none' }], 800, { d: l * 1450 }); s.tone(300, l * 1.45, 1.3, 'sine', .1, 760); }
        for (let i = 0; i < 16; i++) { const a = i * .8, x = Math.cos(a) * 128, y = Math.sin(a) * 34; s.put(i % 2 ? P.stone.replace('#cbbfa6', '#e7f6ff') : dot(0, 0, 4, '#fff', 2), x, -118 + y - x * .24, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(0, -20, 90) }, { opacity: 0, transform: T(8, -46, 200) }], 900, { d: i * 270 }); }
        s.ride(lap(3), 4400);
        s.ride([[-70, -210, .8, 10], [0, -240, 1]], 800);
      });
    },
    // The nearer the Sun, the longer the tail; and the nest surfs on it
    s06() {
      put('s06', part('fly', card('s06', { k: 1.6, drop: [0, 10, 11, 12, 13, 14, 15, 16], tail: [[1, 4]], head: [[5, 9]] })), (s) => {
        const o = [116, 38], sun = dot(0, 0, 46, '#ffd23f', 3.4) + each(8, (i) => `<path d="M${Math.cos(i * .785) * 54} ${Math.sin(i * .785) * 54}L${Math.cos(i * .785) * 70} ${Math.sin(i * .785) * 70}" stroke="#ff9f3f" stroke-width="7"/>`);
        s.put(sun, 196, -230, [{ opacity: 0, transform: T(80, -40) }, { opacity: 1, transform: T(20, -10) }, { opacity: 1, transform: T(0, 0, 40, 1.15) }, { opacity: 1, transform: T(20, -10, 60) }, { opacity: 0, transform: T(90, -40, 80) }], 5600, { back: 1 });
        s.move('tail', [T(0, 0, 0, .15), T(0, 0, 0, .3), T(0, 0, 0, .9), T(0, 0, 4, 1.5), T(0, 0, -4, 1.55), T(0, 0, 3, 1.5), 'none'], 5400, { o });
        s.ride([[-60, -180, .7]], 700); s.tone(300, 0, 2.6, 'sine', .12, 1300); s.tone(1300, 2.8, 2, 'sine', .1, 500);
        s.move('fly', [T(0), T(-90, 60), T(-40, 30), T(10, -4), T(20, -16), 'none'], 4700);
        for (let i = 0; i < 14; i++) s.put(P.star, 20, -130, [{ opacity: 0, transform: T(0) }, { opacity: 1, transform: T(-50 - i * 4, 40 + (i % 3) * 14, 90) }, { opacity: 0, transform: T(-140, 100 + (i % 4) * 12, 200, .5) }], 1200, { d: 900 + i * 240 });
        s.ride([[-90, -90, .6, -36], [-60, -74, .6, -30], [-20, -130, .6, -44], [-80, -80, .6, -30], [-10, -120, .6, -44], [-60, -96, .6, -30], [40, -190, .7, -20], [0, -240, 1]], 4700);
      });
    },
    // No up and no down: they turn slowly, hand in hand
    s07() {
      put('s07', part('man', card('s07', { k: 1.7, drop: [0, 1, 3, 4, 5, 6, 7, 8] })), (s) => {
        s.ride([[90, -190, .8], [104, -150, .66]], 1100);
        s.move('man', ['none', T(-34, 0, 0)], 1100, { hold: 1 });
        for (let i = 0; i < 7; i++) s.tone([392, 494, 587, 740, 587, 494, 392][i], i * .75, 1.2, 'sine', .1);
        const turns = Array.from({ length: 13 }, (_, i) => i * 30), O = [30, -122];
        s.move('man', turns.map((a) => `translate(${O[0]}px, ${O[1]}px) rotate(${a}deg) translate(${-34 - O[0]}px, ${-O[1]}px)`), 5000, { ease: 'linear', hold: 1, world: 1 });
        s.ride(turns.map((a) => { const r = (a - 22) * Math.PI / 180; return [O[0] + Math.cos(r) * 80, O[1] + Math.sin(r) * 80, .66, a]; }), 5000);
        for (let i = 0; i < 5; i++) pop(s, P.star, -80 + i * 40, -170 + (i % 2) * 60, i * 150);
        s.move('man', [T(-34), 'none'], 900);
        s.ride([[60, -200, .9, 360], [0, -240, 1, 360]], 900);
      });
    },
    // Sixteen times round the Earth every day: sixteen sunrises
    s08() {
      put('s08', part('globe', dot(0, 128, 170, '#3a86ff', 3.6) + path('M-96 6Q-50 -30 -14 -12Q-20 22 -62 30Q-92 36 -96 6ZM30 -20Q80 -14 104 24Q70 40 44 20ZM-150 90Q-120 70 -104 100Q-130 130 -150 90ZM120 90Q150 80 160 120Q130 140 120 90ZM-30 240Q20 220 60 250Q20 290 -30 240ZM-110 210Q-80 200 -70 230Q-100 250 -110 210Z', '#5cc46a', 2.8)) + part('shade', `<circle cx="0" cy="128" r="172" fill="#12143f"/>`, HIDE) + part('iss', card('s08', { k: 1.45, y: -34, drop: [0, 1, 2, 13, 14, 15, 16, 17, 18] })), (s) => {
        const n = 16, ms = 5200;
        s.move('globe', ['none', T(0, 0, -720)], ms, { o: [0, 128] });
        s.move('shade', Array.from({ length: 33 }, (_, i) => ({ opacity: i % 2 ? .62 : 0 })), ms, { ease: 'linear' });
        s.move('iss', ['none', T(0, 5, 4), T(0, -5, -4), T(0, 5, 4), T(0, -5, -4), 'none'], ms, { o: [0, -171] });
        for (let i = 1; i <= n; i++) { s.put(say(i, 0, 0, 38, '#ffdf52'), 84, -214, [{ opacity: 0, transform: T(0, 0, 0, .6) }, { opacity: 1, transform: T(0, 0, 0, 1.15), offset: .2 }, { opacity: 1, transform: 'none', offset: .96 }, { opacity: 0 }], ms / n * .98, { d: (i - 1) * ms / n }); s.tone(W.SCALE[i % 8], (i - 1) * ms / n / 1000, .12, 'triangle', .1); }
        s.ride([[-70, -210, .7, 6], [-26, -222, .6], [-24, -216, .6, 4], [-26, -222, .6, -4], [-24, -216, .6, 4], [-26, -220, .6]], ms);
        s.ride([[0, -242, 1]], 700);
      });
    },
    // The strongest winds of all. Hold tight!
    s09() {
      put('s09', card('s09', { k: 1.75, drop: [0, 1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], ball: [[2, 5]] }) + part('scarf', path('M-90 -140Q-120 -150 -140 -138M-94 -112Q-124 -118 -150 -106M92 -96Q124 -84 146 -96', 'none', 6) + `<path d="M-90 -140Q-120 -150 -140 -138M-94 -112Q-124 -118 -150 -106M92 -96Q124 -84 146 -96" stroke="#9ff0ff" stroke-width="3" fill="none"/>`), (s) => {
        const gust = (c) => path('M-70 0Q-20 -14 30 0Q60 8 70 -6Q72 -18 60 -16', 'none', 7) + `<path d="M-70 0Q-20 -14 30 0Q60 8 70 -6Q72 -18 60 -16" fill="none" stroke="${c}" stroke-width="3.6"/>`;
        for (let i = 0; i < 16; i++) s.put(gust(['#fff', '#9ff0ff', '#b9d4ff'][i % 3]), 0, -210 + (i * 67) % 190, [{ opacity: 0, transform: T(-240, 0, 0, .7) }, { opacity: 1, transform: T(-60, 6) }, { opacity: 0, transform: T(260, -6, 0, 1.2) }], 900, { d: i * 260 });
        s.move('ball', ['none', T(5, 0, 5), T(-3, 0, -3), T(6, 0, 6), T(-3), 'none'], 4600, { o: [80, 60] });
        for (let i = 0; i < 5; i++) s.tone(500 + i * 60, i * .9, .8, 'sawtooth', .028, 240);
        s.ride([[-90, -180, .8, -10], [-110, -130, .8, -18]], 800);
        s.ride([[-60, -124, .76, 24], [-90, -132, .76, -6], [-20, -140, .72, 34], [-60, -110, .72, 4], [60, -160, .66, 200], [150, -150, .6, 380], [240, -190, .5, 720], [262, -120, .5, 740]], 3000);
        s.tone(200, 0, .8, 'square', .06, 420);
        s.ride([[150, -90, .7, 700], [80, -150, .8, 706], [20, -210, .9, 716], [0, -240, 1, 720]], 1700);
      });
    },
    // A wheel of stars. The nest goes to the middle, becomes one of them, and comes back
    s10() {
      put('s10', card('s10', { k: 1.8, drop: [0, 1, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], halo: [2], arms: [3], core: [[4, 6]] }), (s) => {
        s.move('arms', ['none', T(0, 0, 540), T(0, 0, 1080)], 5600, { o: [80, 60] }); s.move('halo', ['none', T(0, 0, 0, 1.25), 'none'], 5600, { o: [80, 60] });
        for (let i = 0; i < 22; i++) { const a = i * 1.1, r = 40 + (i * 29) % 90; s.put(group(`scale(${.4 + (i % 3) * .2})`, P.star), 0, -120, Array.from({ length: 7 }, (_, j) => ({ opacity: j && j < 6 ? 1 : 0, transform: T(Math.cos(a + j * .8) * r, Math.sin(a + j * .8) * r * .62) })), 4600, { d: i * 40, ease: 'linear' }); }
        for (let i = 0; i < 9; i++) s.tone(W.SCALE[i % 8] / 2, i * .3, .5, 'sine', .11); for (let i = 0; i < 8; i++) s.tone(W.SCALE[7 - i], 3.1 + i * .22, .4, 'sine', .11);
        const swirl = (n, r0, r1, k0, k1, a0) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = a0 + i * .7, r = r0 + (r1 - r0) * u; return [Math.cos(a) * r, -120 + Math.sin(a) * r * .66, k0 + (k1 - k0) * u, a * 57.3]; });
        s.ride(swirl(13, 138, 0, .8, .03, -1.6), 2700);
        s.put(group('scale(1.6)', P.star), 0, -120, [{ opacity: 0, transform: T(0, 0, 0, .2) }, { opacity: 1, transform: T(0, 0, 90, 1.4) }, { opacity: 1, transform: T(0, 0, 180, .9) }, { opacity: 0, transform: T(0, 0, 270, 1.8) }], 900);
        s.rest(500);
        s.ride(swirl(11, 0, 130, .03, .8, 6.8), 1900);
        s.ride([[0, -240, 1, 720]], 700);
      });
    },
    // The Moon covers the Sun and in the middle of the day it is night. Pica has her special glasses on
    s11() {
      put('s11', part('corona', card('s11', { k: 1.75, y: -16, drop: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] }), 'opacity=".25"') + dot(0, -154, 50, '#ffd23f', 3.4) + part('moon', dot(0, -154, 49, '#3b3260', 3.4) + path('M-26 -172Q-18 -186 -2 -188', 'none', 4) + dot(14, -144, 9, '#4a3f86') + dot(-14, -138, 6, '#4a3f86'), 'transform="translate(38 -8)"') + path('M-190 20Q-120 -34 -60 -10Q0 -40 70 -14Q130 -36 190 14V60H-190Z', '#5c4f9c', 3) + path('M92 -18V-38H118V-18Z', '#b98cff', 2.8) + path('M86 -36L105 -52L124 -36Z', '#ff8fb8', 2.8) + part('lamp', path('M100 -22V-32H110V-22Z', '#6b5a9c', 2)), (s) => {
        s.tow(path('M24 34H48V46Q36 54 26 46ZM52 34H76V46Q64 54 54 46Z', '#ff9f3f', 3) + path('M48 38H52M24 36L16 32M76 36L84 32', 'none', 3) + path('M29 38L36 38M57 38L64 38', '#fff', 2.4), 6200);
        s.ride([[-90, -60, .9], [-96, -40, .9]], 800);
        const far = 'translate(150px, -30px)', near = 'translate(0px, 0px)';
        s.move('moon', [far, near, near, 'translate(-150px, 26px)'].map((t, i) => ({ transform: t, offset: [0, .38, .66, 1][i] })), 5200, { ease: 'linear' });
        s.dark(.93, 1500, 3700);
        s.move('corona', [{ opacity: 0, transform: T(0, 0, 0, .8), offset: 0 }, { opacity: 0, transform: T(0, 0, 0, .8), offset: .34 }, { opacity: 1, transform: T(0, 0, 8, 1.2), offset: .42 }, { opacity: 1, transform: T(0, 0, -8, 1.3), offset: .62 }, { opacity: .25, transform: 'none', offset: .72 }, { opacity: .25, transform: 'none', offset: 1 }], 5200, { o: [0, -154] });
        s.move('lamp', [{ filter: 'none' }, { filter: 'none', offset: .36 }, { filter: 'sepia(1) saturate(12) brightness(2.2)', offset: .42 }, { filter: 'sepia(1) saturate(12) brightness(2.2)', offset: .66 }, { filter: 'none', offset: .74 }, { filter: 'none' }], 5200);
        for (let i = 0; i < 12; i++) s.put(P.star, -170 + (i * 83) % 340, -230 + (i * 47) % 160, [{ opacity: 0, transform: T(0, 0, 0, .1) }, { opacity: 1, transform: T(0, 0, 40, .7) }, { opacity: 1, transform: T(0, 0, 80, .5) }, { opacity: 0, transform: T(0, 0, 90, .1) }], 1700, { d: 1900 + (i % 6) * 70 });
        s.tone(300, 0, 1.9, 'sine', .13, 98); s.tone(1046, 2, 1.2, 'sine', .12); s.tone(1318, 2.15, 1.2, 'sine', .08); s.tone(98, 3.4, 1.7, 'sine', .13, 330);
        s.ride([[-98, -46, .9, 3], [-94, -40, .9, -3], [-98, -46, .9, 3], [-94, -40, .9, -3], [-96, -44, .9]], 5200);
        s.ride([[0, -242, 1]], 900);
      }, { rest: [-104, -50] });
    },
    // In this cloud the stars are born. One of them wants to come along
    s12() {
      put('s12', part('mist', card('s12', { k: 1.75, drop: [0, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], a: [2], b: [3], c: [[4, 7]], core: [[8, 10]] })), (s) => {
        ['a', 'b', 'c'].forEach((k, i) => s.move(k, ['none', T(0, 0, 4 - i * 4, 1.07), T(0, 0, i * 4 - 4, .95), T(0, 0, 3, 1.06), 'none'], 5400, { o: [80, 68], d: i * 120 }));
        s.move('core', ['none', T(0, 0, 90, 1.6), T(0, 0, 0, 1), T(0, 0, 90, 1.6), T(0, 0, 0, 1), 'none'], 5400, { o: [78, 72] });
        s.ride([[-120, -200, .8], [-128, -140, .7]], 900);
        for (let i = 0; i < 8; i++) {
          const a = -2.9 + i * .82, x = Math.cos(a) * (104 + (i % 2) * 20), y = Math.sin(a) * 74;
          s.put(group(`scale(${1 + (i % 3) * .35})`, dot(0, 0, 13, ['#fff3b0', '#ffc9e3', '#bfe3ff'][i % 3], 2.6) + dot(-4, -1, 1.9, INK) + dot(4, -1, 1.9, INK) + path('M-3 4Q0 7 3 4', 'none', 1.8) + path('M0 -20V-25M19 0H24M-19 0H-24M0 20V25', 'none', 2.6)), 0, -116, [{ opacity: 0, transform: T(0, 0, 0, .05) }, { opacity: 1, transform: T(x * .5, y * .5, 60, .8), offset: .12 }, { opacity: 1, transform: T(x, y, 0, 1.25), offset: .24 }, { opacity: 1, transform: T(x, y, 10), offset: .5 }, { opacity: 1, transform: T(x, y, -10), offset: .9 }, { opacity: 0, transform: T(x, y, 0, .3) }], 4800 - i * 300, { d: i * 420 });
          s.tone(W.SCALE[i], .2 + i * .42, .7, 'sine', .17);
        }
        s.ride([[-134, -120, .7, -5], [-60, -214, .7, 6], [70, -214, .7, -5], [134, -120, .7, 5], [70, -30, .7, -5]], 3600);
        s.tow(group('translate(50 8)', P.star), 2600); s.tone(1318, .2, .8, 'sine', .14);
        s.ride([[110, -150, .8, 8], [0, -240, 1]], 1500);
      });
    },
  };

  // The twelve places of each land, in the order she meets them: a place of the world, a dinosaur, an invention… Space has its own twelve.
  const LANDS = {
    serra: ['d03', 'i08', 'w01', 'd07', 'i01', 'w02', 'd01', 'i04', 'w05'],
    reef: ['w03', 'i10', 'd08', 'w11', 'i02', 'd10', 'w07', 'i09', 'd09'],
    sand: ['w04', 'd12', 'i12', 'w08', 'd05', 'i05', 'w10', 'd04', 'i06'],
    fuji: ['w09', 'd02', 'i07', 'w06', 'd06', 'i03', 'w12', 'd11', 'i11'],
  };
  const SKY = ['s02', 's05', 's07', 's01', 's03', 's08', 's04', 's10', 's06', 's09', 's12', 's11'];
  function build() {
    for (const c of window.PICA_WONDERS) cards[c.id] = c;
    for (const [id, fn] of Object.entries(make)) if (!PLACES[id]) fn();
    return PLACES;
  }
  W.def('cards').places = { build, card: (id) => cards[id], LANDS, SKY, P, T, cloud };
})();
