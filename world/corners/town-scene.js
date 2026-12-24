// The scene of El meu poble, El nostre poble: brought when she goes in (docs/WORLD.md, "Two files"). Its neighbours and its hill are in town.js.
// Her village, seen from the front, street over street. She takes the two giants by the hand and walks them through the streets she likes:
// each neighbour whose door they pass comes out, joins the parade and does something to all of it from there on (flowers behind it, a train,
// bubbles, a dragon…), so the way she takes and its order make another feast each time. When she lets go, they all climb into a tower, the
// higher the more have come, and what waits up there depends on how high it is. She drags the houses where she likes: six pairs of
// neighbours, side by side, make something enormous happen. The streets she has walked get their paving, and the flowers stay. No marks.
//   rules (own.rules)  the grid, who is next to whom, the rows of the tower: with no drawing, for scripts/test.mjs
//   layout()           measures the box, draws the ground and puts everything in its place
//   frame(dt)          the one clock: the giants, the line behind them, what each one does. It rests under a card or a parcel (api.every)
//   TOUCH, DEEDS, PAIRS   what each one does when they join, while they walk, and what two of them do together
// Saved with the island: plots (the twelve ids, plot by plot), paved (street pieces walked), bloom (flowers), walked (the finger has been shown).
(function () {
  const M = window.Mellis, W = M.world, own = W.def('town').own;
  const { P, C, E, R, G, many, INK, star, heart, plane, spiral, sunflower } = own;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = {
    go: L('Passeja les gegantes pels carrers del poble!', '¡Pasea a las gigantas por las calles del pueblo!', 'Walk the giants through the streets of the town!'),
    all: L('Tot el poble ha sortit al carrer!', '¡Todo el pueblo ha salido a la calle!', 'The whole town has come out!'),
  };
  const white = '#fffaf0', red = '#ef4f5a', sun = '#ffc93c', blue = '#4c8dea', navy = '#34499b', mint = '#3fc6a8', green = '#56b45d', orange = '#ff9440', pink = '#ff86ab', violet = '#9468e0', brown = '#a8683c', grey = '#cfd6e4', glass = '#bfe6f7';
  const f1 = (x) => Math.round(x * 10) / 10;

  // ---------- The rules ----------
  const FIRST = ['baker', 'gardener', 'library', 'doctor', 'townhall', 'fire', 'teacher', 'post', 'pharmacy', 'market', 'police', 'station'];
  const PAIRS = [['baker', 'post'], ['library', 'fire'], ['gardener', 'market'], ['doctor', 'pharmacy'], ['teacher', 'police'], ['townhall', 'station']];
  const rules = {
    FIRST, PAIRS,
    // upright: three houses in a row and the square between the second row and the third; sideways: four, with the square in the middle
    grid: (side) => (side ? { cols: 5, rows: 3, at: (i) => [[0, 1, 3, 4][i % 4], Math.floor(i / 4)] } : { cols: 3, rows: 5, at: (i) => [i % 3, [0, 1, 3, 4][Math.floor(i / 3)]] }),
    next(i, j, side) { const g = rules.grid(side), [a, b] = g.at(i), [c, d] = g.at(j); return Math.abs(a - c) + Math.abs(b - d) === 1; },
    partner: (id) => { const p = PAIRS.find((x) => x.includes(id)); return p && p[p[0] === id ? 1 : 0]; },
    // the saved order, whatever it holds: each one once, in twelve plots
    order: (saved) => [...new Set([...(Array.isArray(saved) ? saved : []), ...FIRST])].filter((x) => FIRST.includes(x)),
    // how many in each row of the tower, from the ground up: never lower with one more
    tower: (n, side) => (side ? [[], [1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 2, 1], [4, 2, 1], [4, 3, 1], [4, 3, 2], [5, 3, 2], [5, 4, 2], [5, 4, 3]] : [[], [1], [1, 1], [2, 1], [2, 1, 1], [2, 2, 1], [3, 2, 1], [3, 2, 1, 1], [3, 2, 2, 1], [3, 3, 2, 1], [4, 3, 2, 1], [4, 3, 2, 1, 1], [4, 3, 2, 2, 1]])[n],
    // the way over the streets (nodes x·y of a grid with sides vx, sy) from a to b, both on a street
    way(a, b, vx, sy) {
      const on = (p, q) => (Math.abs(p[1] - q[1]) < .5 && sy.some((y) => Math.abs(y - p[1]) < .5)) || (Math.abs(p[0] - q[0]) < .5 && vx.some((x) => Math.abs(x - p[0]) < .5));
      const pts = [a, b]; vx.forEach((x) => sy.forEach((y) => pts.push([x, y])));
      const far = pts.map(() => 1e9), from = [], todo = new Set(pts.keys()); far[0] = 0;
      while (todo.size) {
        let i = -1; for (const k of todo) if (i < 0 || far[k] < far[i]) i = k;
        todo.delete(i); if (i === 1 || far[i] === 1e9) break;
        for (const k of todo) if (on(pts[i], pts[k])) { const d = far[i] + Math.abs(pts[i][0] - pts[k][0]) + Math.abs(pts[i][1] - pts[k][1]) + .01; if (d < far[k]) { far[k] = d; from[k] = i; } }
      }
      const out = []; for (let k = 1; k !== undefined && k !== 0; k = from[k]) out.unshift(pts[k]);
      return out;
    },
  };
  own.rules = rules;

  // ---------- The houses: 0 0 104 96, their foot on the bottom edge. more: with level 2; gold: with level 3 ----------
  const win = (x, y, w = 13, h = 14) => `<g class="town-win">${R(x, y, w, h, 2, glass, 2.800)}${P(`M${x + w / 2} ${y}v${h}`, 'none', 2)}</g>`;
  const door = (x, y, w = 18, f = brown) => P(`M${x} 95V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V95z`, f, 3);
  const roof = (y, f, over = 8) => P(`M${2 - over / 4} ${y}L18 ${y - 22}H86L${102 + over / 4} ${y}Z`, f, 3.400) + many(5, (i) => P(`M${20 + i * 16} ${y - 18}v6M${13 + i * 19} ${y - 9}v5`, 'none', 2, 'rgba(58,58,92,.35)'));
  const wall = (f, y = 40) => R(8, y, 88, 55, 2, f, 3.400) + many(4, (i) => R(14 + ((i * 37) % 70), y + 8 + ((i * 23) % 38), 8, 4, 1.500, 'rgba(120,80,40,.16)', 0));
  const tent = (x, y, w, a, b, n = 5) => many(n, (i) => P(`M${x + (w / n) * i} ${y}h${w / n}v9a${w / n / 2} 5 0 0 1-${w / n} 0z`, i % 2 ? b : a, 2.600));
  const sign = (x, y, s) => C(x, y, 11.500, white, 3) + s;
  const HOUSE = {
    baker: (m) => wall('#f8d9a8') + P('M78 22v-16h12v22z', '#d9a878', 3) + roof(42, '#d9683c') + tent(12, 56, 46, red, white) + `<g class="town-win">${R(14, 68, 40, 15, 1, '#ffe9b0', 2.800)}</g>` + spiral(24, 76, 5) + spiral(39, 76, 5) + door(66, 60) + sign(52, 29, spiral(52, 29, 7)) + (m ? C(84, -2, 6, '#fff', 2.600) + C(93, -9, 4.500, '#fff', 2.600) : ''),
    gardener: (m) => P('M10 95V52Q10 22 52 20Q94 22 94 52V95Z', '#d5f3e6', 3.400) + P('M52 20V95M10 54H94M30 26V95M74 26V95', 'none', 2.400) + P('M16 95q4-24 14-8q4-20 12 0q6-26 12 0z', green, 2.800) + C(24, 72, 5, pink, 2.400) + C(39, 68, 5, sun, 2.400) + door(62, 62, 20, '#7a5a3a') + (m ? sunflower(90, 60, 7) + sunflower(14, 46, 6) : ''),
    fire: (m) => R(70, 4, 20, 60, 2, '#e8606a', 3.400) + P('M66 6L80-8L94 6Z', '#a93542', 3.200) + win(74, 14, 12, 14) + wall('#e8606a', 38) + R(4, 32, 74, 9, 2, '#a93542', 3) + R(15, 54, 44, 41, 3, '#fff3e0', 3) + many(4, (i) => P(`M15 ${62 + i * 8}h44`, 'none', 2)) + sign(37, 46, P('M37 38q8 7 3 13q-3 3-6 0q-5-6 3-13z', orange, 2.200)) + door(70, 66, 16, '#7a2a35') + (m ? R(8, 86, 58, 9, 2, sun, 2.800) : ''),
    post: (m) => wall('#ffd75e') + roof(42, '#c98a1f') + win(14, 54) + sign(52, 30, R(44.500, 24.500, 15, 11, 1.500, '#fff', 2.400) + P('M44.500 25.500l7.500 6l7.500-6', 'none', 2.200)) + door(42, 62, 20, navy) + R(74, 66, 15, 22, 6, '#ffb400', 3) + P('M78 73h7', 'none', 3) + (m ? plane(84, 14, .8, -14) : ''),
    library: (m) => wall('#ead9ff') + P('M2 42Q26 14 52 30Q78 14 102 42L98 46Q76 26 52 40Q28 26 6 46Z', '#fff', 3.200) + P('M2 42Q26 22 52 36Q78 22 102 42', 'none', 2.600) + P('M0 44Q26 28 52 42Q78 28 104 44L102 50Q78 36 52 49Q26 36 2 50Z', violet, 3) + win(13, 58, 17, 22) + many(3, (i) => R(15 + i * 5, 66, 4, 13, .5, [red, sun, mint][i], 0)) + door(42, 62, 20, '#5d3fa0') + win(74, 58, 17, 22) + many(3, (i) => R(76 + i * 5, 66, 4, 13, .5, [blue, pink, orange][i], 0)) + (m ? P('M88 16q8-6 2-14q-10 2-14 10z', green, 2.800) : ''),
    doctor: (m) => wall('#ffffff', 34) + R(4, 28, 96, 9, 2, '#8fd3e8', 3) + win(14, 44) + win(77, 44) + R(38, 6, 28, 28, 5, red, 3.200) + P('M49 12h6v5h5v6h-5v5h-6v-5h-5v-6h5z', '#fff', 0) + door(41, 62, 22, '#58b7d6') + win(14, 68) + win(77, 68) + (m ? heart(90, 14, 1, pink) : ''),
    police: (m) => wall('#7fb0f5') + roof(42, navy) + win(14, 54) + win(77, 54) + sign(52, 30, star(52, 30, 8, sun, 2.200)) + door(41, 60, 22, '#22306b') + (m ? P('M44 14v-3a8 8 0 0 1 16 0v3z', red, 2.800) : P('M46 16h12', 'none', 5)),
    market: (m) => R(8, 50, 88, 45, 2, '#d9ecc9', 3.400) + many(7, (i) => P(`M52 12L${6 + i * 13.200} 44H${19.200 + i * 13.200}Z`, i % 2 ? white : green, 2.600)) + tent(6, 44, 92, green, white, 7) + P('M12 95V76H60V95Z', '#c98a4b', 3) + many(4, (i) => C(18 + i * 12, 74, 6, [red, orange, sun, green][i], 2.600)) + door(70, 66, 18, '#2f7a4a') + P('M52 12v-9', 'none', 2.800) + P('M52 3l12 4l-12 4z', orange, 2.600) + (m ? C(24, 63, 6, red, 2.600) + C(36, 63, 6, orange, 2.600) + C(48, 63, 6, violet, 2.600) : ''),
    teacher: (m) => R(38, 2, 28, 42, 2, '#ffd3a0', 3.200) + P('M33 6L52-10L71 6Z', '#c94a3a', 3.200) + C(52, 20, 9, '#fff', 3) + P('M52 14v6l4 3', 'none', 2.600) + wall('#ffd3a0') + R(4, 35, 96, 8, 2, '#c94a3a', 3) + win(14, 52) + win(77, 52) + door(41, 62, 22, blue) + many(3, (i) => C(19 + i * 6, 82, 3.600, [red, sun, mint][i], 2)) + (m ? P('M52-10v-9', 'none', 2.600) + P('M52-19l12 4l-12 4z', mint, 2.600) : ''),
    pharmacy: (m) => wall('#eafff4') + roof(42, '#3a9c74') + R(38, 14, 28, 28, 4, '#fff', 3) + P('M48 19h8v6h6v8h-6v6h-8v-6h-6v-8h6z', green, 2.400) + `<g class="town-win">${R(13, 54, 36, 27, 2, glass, 2.800)}</g>` + P('M20 79V68h7v11z', violet, 2) + P('M33 79V65h8v14z', orange, 2) + door(64, 60, 20, '#2f7a5c') + (m ? C(14, 14, 6, '#bff3ff', 2.600) + C(25, 5, 4, '#ffd3ee', 2.400) : ''),
    station: (m) => P('M6 95V50Q6 16 52 16Q98 16 98 50V95Z', '#f1c7a0', 3.400) + P('M18 95V56Q18 30 52 30Q86 30 86 56V95Z', '#4a4f78', 3) + C(52, 22, 10, '#fff', 3) + P('M52 16.500v6h4', 'none', 2.400) + P('M34 95V70q0-8 8-8h20q8 0 8 8v25z', red, 3) + `<g class="town-win">${R(41, 67, 22, 11, 2, '#ffe9a8', 2.600)}</g>` + C(42, 87, 3.500, sun, 2.200) + C(62, 87, 3.500, sun, 2.200) + (m ? C(20, 8, 7, '#fff', 2.600) + C(32, 0, 5, '#fff', 2.600) : ''),
    townhall: (m) => wall('#f6e3bd') + roof(40, '#b8573a') + many(3, (i) => door(14 + i * 28, 66, 20, '#8a5a3c')) + R(26, 54, 52, 7, 1, '#fff', 2.800) + many(6, (i) => P(`M${30 + i * 9} 54v-7`, 'none', 2)) + P('M26 47h52', 'none', 2.800) + win(46, 30, 12, 14) + P('M52 18v-20', 'none', 3) + `<g class="town-flag">${P('M52-2q8-4 13 0t13 0v12q-7 4-13 0t-13 0z', violet, 2.800)}</g>` + (m ? many(6, (i) => P(`M${10 + i * 15} 44h12l-6 9z`, [red, sun, mint, blue, pink, orange][i], 2)) : ''),
  };
  const SVG = (s, box) => `<svg viewBox="${box}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  const house = (id, lv) => SVG(HOUSE[id](lv > 1) + (lv > 2 ? P('M94 20v-16M88 4h12', 'none', 2.600) + P('M88 0q4-8 9-3l5-3q0 8-7 9q-6 0-7-6z', sun, 2.400) : ''), '-4 -22 112 119');
  const PLOT = SVG(E(52, 84, 44, 11, '#c9a26a', 0) + E(52, 82, 38, 8, '#dcb97f', 0) + P('M12 90V66M92 90V66M34 78V60M70 78V60', 'none', 7) + P('M12 90V66M92 90V66M34 78V60M70 78V60', 'none', 3, '#d99b5c') + P('M12 70L34 64H70L92 70', 'none', 2.600, '#fff') + P('M44 86l6-7l7 5l6-4', 'none', 3, '#a97f4c'), '-4 -22 112 119');

  // ---------- Who lives there from the first day: the two giants, a dog, a cat and a cock ----------
  const giant = (dress, trim, bow, side) => SVG(P('M12 112Q16 66 35 62Q54 66 58 112Z', dress, 3.400) + P('M14 98Q35 106 56 98M17 84Q35 91 53 84', 'none', 5.500, trim) + many(4, (i) => C(20 + i * 10, 107 - (i % 3 ? 0 : 1), 2.200, '#fff', 0))
    + `<g class="town-arm">${P('M24 70Q8 66 6 48', 'none', 9.500) + P('M24 70Q8 66 6 48', 'none', 4, dress) + C(6, 46, 5, '#ffd9b8', 2.800)}</g><g class="town-arm b">${P('M46 70Q62 66 64 48', 'none', 9.500) + P('M46 70Q62 66 64 48', 'none', 4, dress) + C(64, 46, 5, '#ffd9b8', 2.800)}</g>`
    + P('M10 38Q8 6 35 6Q62 6 60 38L63 62Q56 68 50 60H20Q14 68 7 62Z', '#6b4330', 3.400) + C(35, 38, 20, '#ffd9b8', 3.400) + P('M14 38Q12 14 35 14Q58 14 56 38Q48 26 35 27Q22 26 14 38Z', '#6b4330', 3) + C(27, 39, 3.500, INK, 0) + C(43, 39, 3.500, INK, 0) + C(28.200, 37.800, 1.200, '#fff', 0) + C(44.200, 37.800, 1.200, '#fff', 0)
    + C(21, 46, 3.600, 'rgba(255,90,120,.45)', 0) + C(49, 46, 3.600, 'rgba(255,90,120,.45)', 0) + P('M29 46q6 7 12 0', '#fff', 2.600) + (side ? C(27, 39, 7, 'none', 2.200) + C(43, 39, 7, 'none', 2.200) + P('M34 39h2', 'none', 2.200) : '') + P('M35 10L22 2V18ZM35 10L48 2V18Z', bow, 2.800) + C(35, 10, 4, bow, 2.600), '0 -2 70 116');
  const GIANTS = [giant('#9468e0', '#ffd23f', '#ffc93c', 1), giant('#ff7f9f', '#fff3c0', '#3fc6a8', 0)];
  const PETS = {
    dog: SVG(P('M52 34Q64 28 62 16', 'none', 7) + P('M52 34Q64 28 62 16', 'none', 3, '#c98a4b') + P('M12 54V34Q12 26 24 26H46Q56 26 56 38V54H48V44H22V54Z', '#c98a4b', 3.200) + P('M10 8Q2 8 3 24Q10 26 13 16ZM34 8Q42 8 41 24Q34 26 31 16Z', '#7d4a27', 3) + E(22, 19, 13, 13, '#dca467', 3.200) + C(17, 17, 2.600, INK, 0) + C(27, 17, 2.600, INK, 0) + E(22, 24, 4, 3, INK, 0) + P('M18 28q4 4 8 0', 'none', 2.400) + P('M13 33q9 5 18 0', 'none', 5, red), '0 0 66 56'),
    cat: SVG(P('M50 44Q66 40 58 18', 'none', 7.500) + P('M50 44Q66 40 58 18', 'none', 3.500, '#f3f0ea') + P('M14 54Q10 30 30 30Q52 30 52 54Z', '#4a4766', 3.200) + P('M12 20L10 3L22 10ZM40 20L42 3L30 10Z', '#4a4766', 3) + E(26, 20, 16, 13, '#4a4766', 3.200) + E(26, 25, 8, 6, '#f3f0ea', 0) + C(19, 18, 3.400, '#ffe27a', 2) + C(33, 18, 3.400, '#ffe27a', 2) + C(19, 18, 1.300, INK, 0) + C(33, 18, 1.300, INK, 0) + P('M24 23h4l-2 2.600z', pink, 1.600) + P('M6 24l9 1M46 24l-9 1', 'none', 2), '0 0 66 56'),
    cock: SVG(P('M46 40Q62 40 62 14Q52 14 50 24Q46 10 38 16Q44 26 38 34Z', '#2f8f7a', 3) + P('M48 36Q56 30 56 20', 'none', 3, orange) + P('M26 52v-6M36 52v-6', 'none', 3.200, orange) + P('M12 30Q14 48 32 48Q50 46 46 30Q38 38 28 22Z', '#e8603f', 3.200) + P('M26 34q8 8 16-2', '#c9432f', 2.600) + P('M12 12Q8 2 14 4Q16-4 20 2Q26-3 26 5Q32 6 26 14Z', red, 2.800) + C(19, 18, 10, '#fff3dc', 3.200) + P('M10 16L0 20L10 23Z', sun, 2.800) + P('M10 25q-3 7 3 7q5-1 2-7z', red, 2.400) + C(16, 17, 2.400, INK, 0), '-2 -4 68 58'),
  };
  const CHURCH = SVG(R(26, 40, 68, 54, 2, '#f6dfae', 3.400) + P('M20 42L60 20L100 42Z', '#c8683f', 3.400) + R(4, 6, 28, 88, 2, '#f6dfae', 3.400) + P('M0 9L18-14L36 9Z', '#c8683f', 3.400) + P('M10 36V24a8 8 0 0 1 16 0v12z', '#5a6390', 2.800) + `<g class="town-bell">${P('M13 33q0-9 5-9t5 9z', sun, 2.400)}</g>` + C(63, 54, 9, '#ffd3ee', 3) + P('M63 45v18M54 54h18', 'none', 2.200) + door(53, 70, 20, brown), '-2 -16 104 112');
  const FOUNTAIN = SVG(`<g class="town-jet">${P('M46 30Q30 8 18 40M54 30Q70 8 82 40M50 28V6', 'none', 5, '#7fd0ee')}</g>` + E(50, 66, 46, 14, '#d9c7a5', 3.400) + E(50, 61, 39, 9.500, '#7fd0ee', 3) + P('M44 62L46 34H54L56 62Z', '#d9c7a5', 3) + E(50, 34, 17, 6, '#d9c7a5', 3) + E(50, 32, 11, 3, '#7fd0ee', 0), '0 0 100 82');
  const tree = (kind) => SVG(P('M26 74Q30 56 28 44M28 54l-9-9', 'none', 8) + P('M26 74Q30 56 28 44M28 54l-9-9', 'none', 3.600, brown) + C(28, 26, 23, kind === 'almond' ? '#ffc4dc' : kind === 'autumn' ? '#f2a53d' : '#5fae4b', 3.200) + C(20, 18, 7, 'rgba(255,255,255,.3)', 0) + (kind === 'orange' ? [[18, 30], [34, 18], [38, 34], [26, 40]].map(([x, y]) => C(x, y, 4.200, orange, 2.200)).join('') : ''), '0 0 56 76');

  // ---------- Things that fly about ----------
  const icon = (s, box = '-20 -20 40 40') => SVG(s, box);
  const ABC = ['A', '1', 'B', '2', 'C', '3'].map((t, i) => `<svg viewBox="-20 -20 40 40" aria-hidden="true"><text y="14" text-anchor="middle" font-family="inherit" font-weight="800" font-size="40" fill="${[red, sun, blue, mint, violet, orange][i]}" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${t}</text></svg>`);
  const FLAME = [red, orange, sun].map((f) => icon(P('M0 15Q-14 10-10-3Q-6 0-5-3Q-6-12 2-17Q1-9 7-5Q14 3 9 10Q6 15 0 15Z', f, 2.200)));
  const TALL = [[sun, '#7d4a27'], [pink, sun], ['#fff', orange]].map(([a, b]) => SVG(P('M30 130Q26 90 30 44', 'none', 10) + P('M30 130Q26 90 30 44', 'none', 5, green) + P('M28 98Q4 96 2 74Q24 74 28 98ZM29 84Q54 80 56 58Q34 60 29 84Z', green, 3) + many(10, (i) => C(f1(30 + Math.cos(i * .628) * 18), f1(28 + Math.sin(i * .628) * 18), 9.500, a, 3)) + C(30, 28, 15, b, 3) + C(25, 27, 2.200, INK, 0) + C(35, 27, 2.200, INK, 0) + P('M26 33q4 4 8 0', 'none', 2.200), '0 0 60 132'));
  const BIT = {
    roll: icon(spiral(0, 0, 15)), flower: ['#ff86ab', '#ffc93c', '#9468e0', '#ffffff', '#ff9440'].map((f) => icon(P('M0 16V4', 'none', 3.400, green) + many(5, (i) => C(f1(Math.cos(i * 1.257) * 7), f1(-3 + Math.sin(i * 1.257) * 7), 5, f, 2.200)) + C(0, -3, 4, f === '#ffc93c' ? '#a8683c' : '#ffc93c', 2))),
    plane: icon(plane(0, 2, 1)), letter: icon(R(-15, -10, 30, 21, 2, '#fff', 3) + P('M-15-9L0 3L15-9', 'none', 2.600) + heart(0, 2, .4, red)), heart: icon(heart(0, 2, 1.200, red)), drop: icon(P('M0-14Q11 2 0 11Q-11 2 0-14Z', '#63c7f3', 2.800)),
    fruit: [red, orange, green, violet].map((f) => icon(C(0, 2, 12, f, 3) + P('M0-10q1-6 6-7', 'none', 3) + C(-4, -2, 3, 'rgba(255,255,255,.55)', 0))), puff: icon(C(-5, 4, 9, '#fff', 0) + C(6, 5, 8, '#fff', 0) + C(1, -4, 10, '#fff', 0)), bubble: icon(C(0, 0, 13, 'rgba(190,240,255,.5)', 2.400) + P('M-7-3q2-6 7-6', 'none', 3, '#fff')),
    star: [sun, pink, mint, violet].map((f) => icon(star(0, 0, 15, f))), duck: SVG(P('M8 34Q2 24 12 22Q24 32 36 24Q38 44 22 44Q12 44 8 34Z', sun, 2.800) + C(36, 16, 10, sun, 2.800) + P('M45 14l10 3l-10 4z', orange, 2.400) + C(38, 14, 2.200, INK, 0) + P('M18 44v6M26 44v6', 'none', 3, orange), '0 0 58 52'),
  };
  const DRAGON = SVG(`<g class="town-wing">${P('M70 44Q56 4 30 6Q40 18 34 26Q46 26 46 36Q56 34 60 46Z', '#ffb03b', 3)}</g>` + P('M6 62Q22 40 38 58T74 52Q92 40 100 44L98 62Q86 64 78 66Q60 82 42 70T8 72Z', '#4fb96a', 3.400) + P('M22 52l4-9l7 8M44 60l5-9l7 6M64 50l5-10l7 6', '#ffc93c', 2.600) + P('M94 36Q96 20 114 22Q134 24 136 40Q138 52 122 54Q104 58 98 52Z', '#4fb96a', 3.400) + P('M100 24l-6-14l14 9M112 21l0-14l9 14', '#ffc93c', 2.800) + C(114, 34, 5.500, '#fff', 2.600) + C(116, 34, 2.400, INK, 0) + C(131, 38, 1.800, INK, 0) + P('M108 48q12 6 26-3', 'none', 2.800) + P('M6 62L-6 52L0 74Z', orange, 2.800) + `<g class="town-fire">${P('M138 42Q150 30 152 40Q166 34 160 46Q170 54 156 54Q148 60 138 48Z', orange, 2.800) + P('M140 45Q150 40 154 47Q148 52 140 47Z', sun, 0)}</g>`, '-10 0 184 86');
  const TRAIN = SVG(P('M22 26h24l-5 14v18H27V40z', '#5a6390', 3.400) + P('M4 88V64Q4 52 18 52H70V88Z', red, 3.600) + P('M66 26H112V88H66Z', orange, 3.600) + R(60, 18, 58, 11, 4, navy, 3.400) + R(76, 38, 26, 20, 4, '#ffe9a8', 3.200) + C(16, 68, 8, '#ffe27a', 3) + [[130, mint], [214, violet], [298, blue]].map(([x, f]) => P(`M${x - 18} 80h20`, 'none', 6) + R(x, 44, 72, 44, 6, f, 3.600) + R(x - 4, 36, 80, 10, 4, white, 3.200) + R(x + 8, 52, 22, 20, 4, '#ffe9a8', 3) + R(x + 40, 52, 22, 20, 4, '#ffe9a8', 3) + C(x + 19, 62, 7, ['#ffd9b8', '#a86c45', '#eeb287'][(x / 7) % 3 | 0], 2.600) + C(x + 51, 62, 7, ['#7f4f33', '#ffd9b8', '#ffd9b8'][(x / 7) % 3 | 0], 2.600)).join('') + P('M0 88H374', 'none', 7) + [18, 46, 88, 148, 184, 232, 268, 316, 352].map((x) => C(x, 95, 9.500, grey, 3.400) + C(x, 95, 3, INK, 0)).join(''), '-4 10 384 98');
  const ENGINE = SVG(P('M22 26h24l-5 14v18H27V40z', '#5a6390', 3.400) + P('M4 88V64Q4 52 18 52H70V88Z', red, 3.600) + P('M66 40H112V88H66Z', orange, 3.600) + C(16, 68, 8, '#ffe27a', 3) + P('M0 88h118', 'none', 6, navy) + [22, 54, 92].map((x) => C(x, 92, 12, grey, 3.400) + C(x, 92, 4, INK, 0)).join(''), '-2 20 122 86');
  const CART = SVG(P('M6 4H64V22H6Z', red, 3.200) + P('M6 11H64', 'none', 3, sun) + P('M0 22H70', 'none', 5) + C(18, 25, 7, grey, 3) + C(52, 25, 7, grey, 3), '0 0 70 34');

  W.mount('town', (stage, api) => {
    const calm = api.calm, ids = W.def('town').prizes.map((p) => p.id), box = document.createElement('div');
    const N = (f, at = 0, d = .2, type = 'triangle', v = .14, to) => W.note(f, at, d, type, v, to);
    const act = (el, frames, ms, more) => (calm || !el.animate ? null : el.animate(frames, { duration: ms, easing: 'ease-in-out', ...more }));
    let order = rules.order(api.get('plots', null)), paved = new Set(api.get('paved', [])), bloom = api.get('bloom', []).filter((x) => Array.isArray(x)).slice(-46);
    const season = api.light.season, dark = api.light.night;
    box.className = 'town-w'; box.style.setProperty('--dark', dark);
    box.innerHTML = `<style>
      .town-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; isolation: isolate; touch-action: none; -webkit-user-select: none; user-select: none; }
      .town-view, .town-view > *, .town-fx > *, .town-w i { position: absolute; left: 0; top: 0; } .town-view, .town-fx { width: 100%; height: 100%; transform-origin: 0 0; } .town-fx { pointer-events: none; } .town-w ~ .w-guest { touch-action: none; } .town-w svg { display: block; width: 100%; height: auto; overflow: visible; }
      .town-gd { inset: 0; } .town-gd svg { width: 100%; height: 100%; }
      .town-h { cursor: grab; transform-origin: 50% 100%; } .town-h > div, .town-p > div, .town-s > div { transform-origin: 50% 100%; }
      .town-s { pointer-events: auto; } .town-p, .town-g, .town-s { transform-origin: 50% 100%; } .town-p .w-prize { position: relative; display: block; width: 100%; touch-action: none; } .town-g { cursor: grab; touch-action: none; }
      .town-cam .town-fx { will-change: transform; } .town-near :is(.town-p.walk, .town-s.walk, .town-g) > div { will-change: transform; }                       /* they march and squash: painted once, when the camera has come near */
      .town-held { z-index: 880 !important; filter: drop-shadow(0 10px 6px rgba(30, 30, 70, .35)); }
      .town-spot { width: 0; height: 0; opacity: 0; border-radius: 50%; border: 4px dashed #fff; background: rgba(255, 255, 255, .28); transition: opacity .15s; pointer-events: none; z-index: 870; } .town-spot.on { opacity: 1; }
      .town-night { inset: 0; z-index: 560; pointer-events: none; mix-blend-mode: multiply; background: linear-gradient(rgba(84, 88, 188, 0), rgb(84, 88, 188) 17%); opacity: calc(.67 * var(--dark)); transition: opacity .8s; } .town-dusk .town-night { opacity: .95; }
      [data-night="yes"] .town-win > :first-child, .town-dusk .town-win > :first-child { fill: #ffe27a; }
      .town-lit { z-index: 561; pointer-events: none; border-radius: 50%; background: radial-gradient(ellipse, rgba(255, 206, 96, .62), rgba(255, 206, 96, 0) 68%); opacity: calc(var(--dark) * .95); transition: opacity .8s; } .town-dusk .town-lit { opacity: 1; }
      .town-bit { pointer-events: none; z-index: 600; } .town-b { pointer-events: none; }
      .town-bub, .town-car { display: none; pointer-events: none; } .town-bub { inset: -14% !important; border-radius: 50%; border: 2.5px solid rgba(255, 255, 255, .95); background: radial-gradient(circle at 32% 26%, rgba(255, 255, 255, .7) 0 7%, rgba(190, 236, 255, .05) 10% 60%, rgba(255, 180, 230, .2)); }
      .town-car { left: 6% !important; top: auto !important; bottom: -17%; width: 88%; } .town-pharmacy .walk .town-bub, .town-station .walk .town-car { display: block; }
      .town-g .town-car { bottom: -9%; left: -6% !important; width: 112%; z-index: 2; } .town-g:not(.b) .town-car { left: -62% !important; width: 205%; bottom: -12%; } .town-station .town-g .town-car { display: block; }
      .town-siren { inset: 0; pointer-events: none; opacity: 0; } .town-siren canvas { width: 100%; height: 100%; } .town-police .town-siren { animation: town-siren 1.1s ease-in-out infinite; } @keyframes town-siren { 0%, 100% { opacity: .15; } 50% { opacity: 1; } }
      .town-bow { pointer-events: none; opacity: 0; transition: opacity .7s; } .town-fire .town-bow { opacity: .85; }
      .town-townhall .town-night { opacity: .86; } .town-townhall .town-win > :first-child { fill: #ffe27a; } .town-townhall .town-lit { opacity: 1; }
      .town-h > div { transition: scale .5s cubic-bezier(.3, 1.8, .6, 1); } .town-baker .town-h > div { scale: 1.24 .9; }
      .town-water, .town-rails { inset: 0; pointer-events: none; opacity: 0; transition: opacity .3s; } .town-water { z-index: 590; } .town-rails { z-index: 3; } .town-fire .town-water, .town-station .town-rails { opacity: 1; } .town-water svg, .town-rails svg { width: 100%; height: 100%; }
      .town-still * { animation-play-state: paused !important; }
      .town-beat { pointer-events: none; opacity: 0; width: min(78%, 78vh); left: 50% !important; top: 50% !important; margin: max(-39%, -39vh) 0 0 max(-39%, -39vh); transition: opacity .4s; } .town-doctor .town-beat { opacity: .62; }
      .town-tall { pointer-events: none; transform-origin: 50% 100%; }
      .town-mark { z-index: 865; pointer-events: none; border-radius: 18px; border: 3.5px dashed #fff; background: rgba(255, 255, 255, .24); } .town-mark svg { width: 40%; margin: 6% auto 0; } .town-mark.town-love { border-color: #ff5d7d; background: rgba(255, 150, 175, .45); }
      .town-veil { inset: 0; z-index: 640; pointer-events: none; opacity: 0; transition: opacity .4s; background: linear-gradient(rgba(40, 36, 110, 0), rgba(40, 36, 110, .5) 34%, rgba(40, 36, 110, .62)); } .town-up .town-veil { opacity: 1; }
      .town-think { z-index: 620; pointer-events: none; } .town-hand { z-index: 900; pointer-events: none; filter: drop-shadow(0 0 2px #fff) drop-shadow(0 3px 2px rgba(30, 30, 70, .45)); font-size: 2.7rem; font-style: normal; line-height: 1; }
      .town-jet, .town-arm, .town-bell, .town-flag, .town-wing, .town-fire { transform-box: fill-box; }
      @media (prefers-reduced-motion: no-preference) { .town-jet { animation: town-jet .9s ease-in-out infinite alternate; transform-origin: 50% 100%; } @keyframes town-jet { to { transform: scaleY(.86); } }
        .town-arm { transform-origin: 90% 95%; animation: town-arm .7s ease-in-out infinite alternate; } .town-arm.b { transform-origin: 10% 95%; animation-direction: alternate-reverse; } @keyframes town-arm { from { transform: rotate(-9deg); } to { transform: rotate(16deg); } }
        .town-wing { transform-origin: 80% 100%; animation: town-wing .3s ease-in-out infinite alternate; } @keyframes town-wing { to { transform: rotate(26deg) scaleY(.7); } } .town-flag { transform-origin: 0 50%; animation: town-flag 1.6s ease-in-out infinite alternate; } @keyframes town-flag { to { transform: skewY(8deg) scaleX(.9); } }
        .town-doctor .town-h > div { animation: town-hop .54s cubic-bezier(.3, 0, .7, 1) infinite; } @keyframes town-hop { 0%, 100% { translate: 0 0; } 45% { translate: 0 -17px; } }
        .town-pharmacy .town-h > div { animation: town-float 2.2s ease-in-out infinite alternate; } .town-doctor.town-pharmacy .town-h > div { animation: town-hop .54s cubic-bezier(.3, 0, .7, 1) infinite, town-float 2.2s ease-in-out infinite alternate; } @keyframes town-float { from { rotate: -7deg; } to { rotate: 7deg; } }
        .town-doctor .town-beat { animation: town-lub .54s ease-out infinite; } @keyframes town-lub { 0% { scale: 1.16; } 100% { scale: .92; } }
        .town-fire .town-water .run { animation: town-run .35s linear infinite; } @keyframes town-run { to { stroke-dashoffset: -28; } } .town-love svg { animation: town-beat .5s ease-in-out infinite alternate; } @keyframes town-beat { to { scale: 1.2; } } }
    </style><div class="town-view"><div class="town-gd"></div><div class="town-fx" style="z-index:1"><div class="town-bow"></div></div><div class="town-rails"></div><div class="town-fx" style="z-index:2"><div class="town-beat">${SVG(P('M0 13C-19-2-11-14 0-4C11-14 19-2 0 13Z', '#ff6f91', 0), '-20 -20 40 40')}</div></div><div class="town-night"></div><div class="town-water"></div><div class="town-fx" style="z-index:570"><div class="town-siren"></div></div><div class="town-veil"></div></div>`;
    stage.appendChild(box);
    const $ = (c) => box.querySelector(`.town-${c}`), view = $('view');
    { const cv = document.createElement('canvas'), q = cv.getContext('2d'), side = q.createLinearGradient(0, 0, 96, 0), up = q.createLinearGradient(0, 0, 0, 48); cv.width = 96; cv.height = 48;   // the siren's light, red and blue: a small picture made big
      [[0, 'rgba(255, 50, 70, .58)'], [.48, 'rgba(255, 60, 80, 0)'], [.52, 'rgba(60, 110, 255, 0)'], [1, 'rgba(50, 100, 255, .62)']].forEach((x) => side.addColorStop(...x)); q.fillStyle = side; q.fillRect(0, 0, 96, 48);
      up.addColorStop(0, 'transparent'); up.addColorStop(.17, '#000'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = up; q.fillRect(0, 0, 96, 48); $('siren').append(cv); }
    const add = (cls, html, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; view.appendChild(e); return e; };

    // ---------- Who and what there is ----------
    let g = null;                                                  // the measures: see layout()
    const homes = {}, folk = {};                                   // homes[id]: the house (or the plot); folk[id]: who walks: { id, el, w, h, x, y }
    const inner = (f) => f.el.firstElementChild;
    function build(id) { const lv = api.levels[id]; homes[id].innerHTML = `<div>${lv ? house(id, lv) : PLOT}</div>`; homes[id].classList.toggle('town-empty', !lv); }
    for (const id of ids) {
      homes[id] = add('town-h', ''); homes[id].dataset.house = id; build(id);
      const el = add('town-p', `<div><i class="town-bub"></i><i class="town-car">${CART}</i></div>`), btn = api.prize(id);
      el.firstElementChild.insertBefore(btn, el.firstElementChild.children[1]);
      folk[id] = { id, el, btn, who: 1 };
      btn.addEventListener('click', (e) => { if (api.levels[id] && !btn.dataset.moved && !btn.classList.contains('w-away')) { think(id); if (g) hello(id, folk[id]); } else if (state !== 'idle') api.used(e); });
    }
    const pets = Object.keys(PETS);
    pets.forEach((id) => { const el = add('town-s', `<div><i class="town-bub"></i><i class="town-car">${CART}</i>${PETS[id]}</div>`); folk[id] = { id, el, pet: 1 }; el.addEventListener('click', () => { if (state !== 'idle') return; jump(folk[id]); cry(id); }); });
    const giants = GIANTS.map((s, i) => { const el = add(`town-g${i ? ' b' : ''}`, `<div><i class="town-car">${i ? CART : ENGINE}</i>${s}</div>`); return { id: `giant${i}`, el, giant: 1 }; });
    const church = add('town-b', CHURCH), fountain = add('town-b', FOUNTAIN); church.style.pointerEvents = fountain.style.pointerEvents = 'auto'; fountain.dataset.toy = 'splash';
    const KIND = season === 'autumn' ? 'autumn' : season === 'winter' || season === 'spring' ? 'almond' : 'orange', trees = [0, 1].map((i) => add('town-b', tree(i ? 'orange' : KIND))), spot = add('town-spot', '');
    const links = add('town-b', ''), chalk = add('town-b', ''); links.style.zIndex = 540; chalk.style.zIndex = 2;
    trees.forEach((t, i) => { t.style.pointerEvents = 'auto'; t.addEventListener('click', () => { act(t, [{ transform: t.style.transform }, { transform: `${t.style.transform} rotate(5deg)` }, { transform: `${t.style.transform} rotate(-5deg)` }, { transform: t.style.transform }], 400); M.sounds.pop(); const r = place(t); for (let k = 0; k < 3; k++) toss(i || KIND === 'orange' ? BIT.fruit[1] : BIT.flower[0], r[0] + (k - 1) * 9, r[1] - 40, { dx: (k - 1) * 26, up: 6, down: 44, size: 15 }); }); });
    const ding = () => { [784, 659, 523].forEach((f, i) => { N(f, i * .34, .9, 'sine', .17); N(f * 2.01, i * .34, .5, 'sine', .05); }); act(church.querySelector('.town-bell'), [{ transform: 'rotate(0)' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(20deg)' }, { transform: 'rotate(0)' }], 1200); };
    church.addEventListener('click', ding);
    fountain.addEventListener('click', () => { const [x, y] = place(fountain); N(700, 0, .3, 'sine', .12, 1300); for (let k = 0; k < 9; k++) toss(BIT.drop, x, y - 40, { dx: (k - 4) * 13, up: 46 + (k % 3) * 14, down: 34, size: 13, ms: 800 }); });
    const place = (el) => { const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return world([r.left + r.width / 2 - b.left, r.bottom - b.top]); };
    const cry = (id) => (id === 'dog' ? [0, .18].forEach((t) => N(330, t, .1, 'square', .07, 210)) : id === 'cat' ? N(620, 0, .5, 'sine', .13, 380) : crow());
    const crow = () => [[523, .12], [659, .12], [784, .3], [659, .5]].reduce((t, [f, d]) => { N(f, t, d + .05, 'sawtooth', .06, f * 1.05); return t + d; }, 0);

    // ---------- The camera: the whole village, or near the giants while they walk. V is what is in sight, in the village's own measures ----------
    let isNear = false, isOut = false;
    const cam = { x: 0, y: 0, z: 1 }, V = { x: 0, y: 0, w: 1, h: 1 }, fixed = [...box.querySelectorAll('.town-fx')];
    const seen = (tx, ty) => [V.x + V.w * tx, V.y + V.h * ty], world = ([x, y]) => [x / cam.z + V.x, y / cam.z + V.y], within = (v, a, b) => Math.max(a, Math.min(b, v));
    function aim(dt) {                                             // they may move in the middle of the screen before the camera follows
      const near2 = state === 'walk', k = calm ? 1 : 1 - Math.exp(-dt / 190), to = near2 ? (g.side ? 1.450 : 1.600) : 1; cam.z += (to - cam.z) * k; if (Math.abs(to - cam.z) < .004) cam.z = to; const near3 = near2 && cam.z === to; if (near3 !== isNear) box.classList.toggle('town-near', isNear = near3); if ((cam.z !== 1) !== isOut) box.classList.toggle('town-cam', isOut = cam.z !== 1);
      const w = g.w / cam.z, h = g.h / cam.z, x = near2 ? within(cam.x, head[0] - w * .17, head[0] + w * .17) : g.w / 2, y = near2 ? within(cam.y, head[1] - g.s * .5 - h * .14, head[1] - g.s * .5 + h * .14) : g.h / 2, q = 1 - Math.exp(-dt / 150);
      cam.x = within(cam.x + (x - cam.x) * q, w / 2, g.w - w / 2); cam.y = within(cam.y + (y - cam.y) * q, h / 2, g.h - h / 2); look();
    }
    function look() {
      const z = cam.z; V.w = g.w / z; V.h = g.h / z; V.x = z === 1 ? 0 : cam.x - V.w / 2; V.y = z === 1 ? 0 : cam.y - V.h / 2;
      view.style.transform = z === 1 ? '' : `translate(${f1(-V.x * z)}px, ${f1(-V.y * z)}px) scale(${z.toFixed(4)})`; if (window.WorldCool) window.WorldCool.zoom(view, +z.toFixed(4), true);
      fixed.forEach((e) => { e.style.transform = z === 1 ? '' : `translate(${V.x.toFixed(2)}px, ${V.y.toFixed(2)}px) scale(${(1 / z).toFixed(4)})`; });
      guests(z);
    }
    // The visitors stand in the same village: they go with the camera, hop over whoever passes, and watch the tower from the corners
    function guests(z) {
      const up2 = box.classList.contains('town-up');
      stage.querySelectorAll('.w-guest').forEach((e, i) => {
        const w = e.offsetWidth, h = e.offsetHeight, x = e.offsetLeft, y = e.offsetTop; e.style.transition = up2 || z === 1 ? 'translate .45s, scale .45s' : '';
        if (up2) { const k = .62; e.style.scale = k; e.style.translate = `${f1([4 + w * k / 2, g.w - 4 - w * k / 2, 4 + w * k / 2][i % 3] - x + (k - 1) * w / 2)}px ${f1(g.h * [.17, .17, .33][i % 3] - y + (k - 1) * h / 2)}px`; e.lift = 0; return; }
        if (z === 1) { e.style.scale = e.style.translate = ''; e.lift = 0; return; }
        const over = state === 'walk' ? Math.max(0, ...line.filter((f) => Math.abs(f.x - x) < (f.w + w) * .42 && f.y > y - h * .8 && f.y - f.h < y).map((f) => Math.min(y - f.y + f.h + 5, g.s * 2))) : 0;
        e.lift = (e.lift || 0) + (over - (e.lift || 0)) * .2;
        e.style.scale = z.toFixed(4); e.style.translate = `${f1((z - 1) * (x + w / 2) - V.x * z)}px ${f1((z - 1) * (y + h / 2) - (V.y + e.lift) * z)}px`;
      });
    }
    const whole = () => { cam.x = g.w / 2; cam.y = g.h / 2; cam.z = 1; look(); };

    // ---------- The measures and the ground ----------
    const plotAt = (i) => g.plot[i], doorOf = (id) => { const p = plotAt(order.indexOf(id)); return [p.px, p.y + 11]; };
    function layout() {
      const w = box.clientWidth, h = box.clientHeight, side = w > h; if (!w || !h) return;
      const gr = rules.grid(side), top = side ? h * .05 : h * .035, cw = w / gr.cols, rh = (h - top - 3) / gr.rows, s = Math.max(57, Math.min(72, cw * .56, rh * .76));
      g = { w, h, side, gr, top, cw, rh, s, y: Array.from({ length: gr.rows }, (_, r) => top + rh * (r + 1) - 19) };
      g.sy = g.y.map((y) => y + 14); g.vx = Array.from({ length: gr.cols + 1 }, (_, k) => Math.max(16, Math.min(w - 16, cw * k)));
      g.hw = Math.min(cw * .68, rh * .9);
      g.plot = ids.map((_, i) => { const [c, r] = gr.at(i), mid = cw * (c + .5); return { c, r, y: g.y[r], x: Math.max(cw * c + g.hw / 2 - 2, mid - cw * .17), px: cw * (c + 1) - s / 2 - 1 }; });
      g.sq = side ? { x: cw * 2, w: cw, r: 1 } : { x: 0, w, r: 2 };
      g.start = side ? [cw * 2 + cw * .36, g.sy[2]] : [w * .69, g.sy[2]];
      whole(); ground();
      const put = (el, x, y, sz, z) => { el.style.width = `${f1(sz)}px`; el.style.zIndex = Math.round(z === undefined ? y : z); el.style.transform = `translate(${f1(x - sz / 2)}px, ${f1(y)}px) translateY(-100%)`; };
      g.put = put;
      ids.forEach((id) => { const f = folk[id]; f.w = s; f.h = s; f.el.style.width = `${f1(s)}px`; f.btn.style.width = `${f1(s)}px`; }); homesIn();
      const by = g.y[g.sq.r];
      if (side) { put(church, cw * 2.5, g.y[0] + 2, cw * .8); put(fountain, cw * 2.42, g.y[1] + 6, cw * .7); put(trees[0], cw * 2.86, g.y[1] - 2, cw * .36); put(trees[1], cw * 2.8, g.y[2] + 2, cw * .4); } else { put(church, w * .3, by - 4, 66); put(fountain, w * .5, by + 5, 78); put(trees[0], w * .09, by, 50); put(trees[1], w * .91, by - 4, 52); }
      const at = side ? { dog: [cw * 2.86, g.sy[1]], cat: [cw * 1.05, g.sy[0]], cock: [cw * 4.02, g.sy[2]] } : { dog: [w * .31, g.sy[2]], cat: [cw * 1.02, g.sy[0]], cock: [cw * 2.02, g.sy[4]] };
      pets.forEach((id) => { const f = folk[id]; f.w = f.h = s * .58; f.home = at[id]; f.el.style.width = `${f1(f.w)}px`; });
      giants.forEach((f) => { f.w = s * .74; f.h = f.w * 1.65; f.el.style.width = `${f1(f.w)}px`; });
      if (state === 'idle' || !trail.length) settle(); else { trail = trail.map((q) => street(q)); }
      flowers(); link();
    }
    function homesIn() { order.forEach((id, i) => { const p = plotAt(i); g.put(homes[id], p.x, p.y + 3, g.hw); const f = folk[id]; if (!f.on) { [f.x, f.y] = doorOf(id); show(f); } }); lamps(); }
    function lamps() { box.querySelectorAll('.town-lit').forEach((x) => x.remove()); if (!g) return; order.forEach((id, i) => { if (!api.levels[id]) return; const e = add('town-lit', ''), p = plotAt(i); e.style.cssText = `width:${f1(g.hw * 1.060)}px;height:${f1(g.rh * .42)}px;transform:translate(${f1(p.x - g.hw * .53)}px, ${f1(p.y - g.rh * .15)}px)`; }); }
    function settle() { trail = [[g.start[0] - 260, g.start[1]], [...g.start]]; head = [...g.start]; goal = null; giants.forEach((f, i) => { f.x = head[0] - i * g.s * .62; f.y = head[1]; show(f); }); pets.forEach((id) => { const f = folk[id]; if (!f.on) { [f.x, f.y] = f.home; show(f); } }); }
    // One who walks, where they are: k = squash, t = tilt
    function show(f, up = 0, tilt = 0, sx = 1, sy = 1) { f.el.style.zIndex = f.z || (state === 'walk' && (f.on || f.giant) ? (f.giant ? 592 : 571) + Math.round(f.y / g.h * 18) : Math.round(f.y + 2)); // on the road they are in front of the night and of the siren's light, and the two giants in front of everybody
      f.el.style.transform = `translate(${f1(f.x - f.w / 2)}px, ${f1(f.y - up)}px) translateY(-100%)${f.k && f.k !== 1 ? ` scale(${f.k})` : ''}`; inner(f).style.transform = tilt || sx !== 1 || sy !== 1 ? `rotate(${f1(tilt)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})` : ''; }
    function jump(f, up = 34) { act(inner(f), [{ transform: 'none' }, { transform: 'scale(1.12, .84)' }, { transform: `translateY(-${up}%) scale(.96, 1.08)` }, { transform: 'scale(1.1, .88)' }, { transform: 'none' }], 460); }

    // The hill, its walls of dry stone, the streets: earth until the giants have walked them
    function ground() {
      const { w, h, vx, sy, y, top, gr, cw, side } = g, q = (n) => ((n * 9301 + 49297) % 233280) / 233280, hue = ['#a9d884', '#9ed27a', '#93cb72', '#88c46b', '#7dbd65'];
      const wave = (yy, a, i) => `M-10 ${f1(yy)}Q${f1(w * .2)} ${f1(yy - a)} ${f1(w * .42)} ${f1(yy)}T${w + 10} ${f1(yy - (i % 2 ? a : 0) * .6)}V${h + 10}H-10Z`;
      let s = P(`M-10 ${top + 26}L${f1(w * .1)} ${f1(top - 16)}L${f1(w * .24)} ${top + 6}L${f1(w * .42)} ${f1(top - 34)}L${f1(w * .6)} ${top + 4}L${f1(w * .78)} ${f1(top - 22)}L${w + 10} ${top + 16}V${h}H-10Z`, '#8fb6cf', 0) + P(`M-10 ${top + 22}Q${f1(w * .3)} ${f1(top - 14)} ${f1(w * .55)} ${top + 10}T${w + 10} ${top}V${h}H-10Z`, '#8cc48a', 0);
      y.forEach((yy, r) => {
        const from = r ? sy[r - 1] + 13 : top + 14;
        s += P(wave(from, 5, r), hue[side ? r * 2 : r], 0);
        if (r) for (let x = -4 + q(r) * 8, i = 0; x < w; x += 9 + q(i * 7 + r) * 7, i++) s += R(f1(x), f1(from - 5 + (i % 3)), f1(8 + q(i + r * 3) * 6), 6.500, 2.500, ['#d8c9a8', '#c7b592', '#e3d6b8'][i % 3], 1.400); // the wall that holds the street above
        for (let i = 0; i < 7; i++) { const x = q(i * 31 + r * 7) * w, v = from + 14 + q(i * 17 + r) * 30; s += P(`M${f1(x)} ${f1(v)}l-3-6M${f1(x)} ${f1(v)}l1-7M${f1(x)} ${f1(v)}l4-5`, 'none', 1.600, 'rgba(50,110,60,.5)'); }
      });
      if (side) s += R(f1(cw * 2 + 3), f1(y[1] - 18), f1(cw - 6), f1(h - y[1] + 4), 10, '#f1dcae', 0); else s += R(0, f1(y[2] - 24), w, 48, 0, '#f1dcae', 0);
      const lines = []; for (let r = 0; r < gr.rows; r++) for (let c = 0; c < gr.cols; c++) lines.push([`h${r}-${c}`, vx[c], sy[r], vx[c + 1], sy[r]]); for (let k = 0; k <= gr.cols; k++) for (let r = 0; r < gr.rows - 1; r++) lines.push([`v${k}-${r}`, vx[k], sy[r], vx[k], sy[r + 1]]);
      g.lines = lines;
      // The streets are level and wide, the lanes that climb between the houses are narrow, with steps
      const lanes = (list, [edge, f], stone) => { const flat = list.filter((l) => l[0][0] === 'h'), up = list.filter((l) => l[0][0] === 'v'); return draw(up, edge, 16) + draw(flat, edge, 23) + draw(up, f, 12) + draw(up, edge, 12, 'stroke-dasharray="1.600 6" stroke-linecap="butt"') + draw(flat, f, 19) + (stone && flat.length ? draw(flat, '#dcc7a0', 14, 'stroke-dasharray="1.500 9" stroke-linecap="butt"') + draw(flat, '#ead9b8', 6, 'stroke-dasharray="7 5" stroke-linecap="butt"') : ''); };
      g.lanes = lanes;
      const draw = (list, f, wd, more = '') => `<path d="${list.map((l) => `M${f1(l[1])} ${f1(l[2])}L${f1(l[3])} ${f1(l[4])}`).join('')}" fill="none" stroke="${f}" stroke-width="${wd}" ${more}/>`;
      s += lanes(lines, ['#c9a876', '#e2c48e']) + '<g class="town-paved"></g>';
      $('gd').innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
      pave();
      const bow = $('bow'), bw = w * (side ? .7 : 1.150); bow.style.width = `${bw}px`; bow.style.transform = `translate(${(w - bw) / 2}px, ${side ? -h * .02 : 0}px)`;
      bow.innerHTML = SVG([red, orange, sun, green, blue, violet].map((f, i) => P(`M${8 + i * 6} 104A${92 - i * 6} ${92 - i * 6} 0 0 1 ${192 - i * 6} 104`, 'none', 6.300, f)).join(''), '0 0 200 104');
      chalk.style.width = `${w}px`; chalk.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${[red, sun, mint, blue, violet].map((f) => `<path fill="none" stroke="${f}" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`; chalked = [];
      $('water').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><g fill="none" stroke-linecap="round"><path stroke="${INK}" stroke-width="17"/><path stroke="#63c7f3" stroke-width="11.5"/><path class="run" stroke="#fff" stroke-width="4" stroke-dasharray="14 14"/></g></svg>`;
      $('rails').innerHTML = `<svg viewBox="0 0 ${w} ${h}"><g fill="none" stroke-linejoin="round"><path stroke="#8a5a3c" stroke-width="17" stroke-dasharray="4 7"/><path stroke="${INK}" stroke-width="11"/><path stroke="#e2c48e" stroke-width="6.5"/></g></svg>`;
    }
    const key = (k) => (g.side ? `s${k}` : `u${k}`);
    function pave() { const on = g.lines.filter((l) => paved.has(key(l[0]))); $('gd').querySelector('.town-paved').innerHTML = on.length ? g.lanes(on, ['#b39a78', '#f9eed8'], true) : ''; }
    const beds = [];
    function flowers() { beds.splice(0).forEach((x) => x.remove()); bloom.forEach((x) => bed(x)); }
    function bed([x, y, k], fresh) { const e = add('town-b', BIT.flower[k % 5] || BIT.flower[0]), sz = 15 + (k % 3) * 2; g.put(e, x * g.w, y * g.h, sz, y * g.h - 2); beds.push(e); if (fresh) act(e.firstElementChild, [{ transform: 'translateY(60%) scale(.1)' }, { transform: 'translateY(-10%) scale(1.3)' }, { transform: 'none' }], 380); if (beds.length > 46) beds.shift().remove(); }
    function plant(x, y) { const it = [Math.round(x / g.w * 1000) / 1000, Math.round(y / g.h * 1000) / 1000, Math.floor(Math.random() * 15)]; if (it[0] < .02 || it[0] > .98 || it[1] > .995) return; bloom.push(it); if (bloom.length > 46) bloom.shift(); bed(it, true); }

    // Two who like working together, side by side: flags between their roofs
    const near = (a, b) => rules.next(order.indexOf(a), order.indexOf(b), g.side), mine = (id) => api.levels[id] && !folk[id].btn.classList.contains('w-away');
    function link(news) {
      links.style.width = `${g.w}px`;
      const on = PAIRS.filter(([a, b]) => mine(a) && mine(b) && near(a, b));
      links.innerHTML = `<svg viewBox="0 0 ${g.w} ${g.h}">${on.map(([a, b]) => {
        let p = plotAt(order.indexOf(a)), q = plotAt(order.indexOf(b)); if (p.y > q.y) [p, q] = [q, p];
        if (Math.abs(p.x - q.x) < 9) { const x = p.x - g.hw * .56, y = (p.y + q.y) / 2; return P(`M${f1(x + 5)} ${f1(p.y - g.hw * .3)}Q${f1(x - 5)} ${f1(y - 8)} ${f1(x + 5)} ${f1(q.y - g.hw * .3)}`, 'none', 1.800) + [-24, -12, 12, 24].map((d, i) => P(`M${f1(x + 1)} ${f1(y + d - 14)}v8l8-4z`, [sun, mint, violet, orange][i], 1.500)).join('') + heart(x + 2, y - 11, .6, red); } // one over the other
        const y1 = p.y - g.hw * .82, y2 = q.y - g.hw * .82, at = (t) => [p.x + (q.x - p.x) * t, y1 + (y2 - y1) * t + 16 * 4 * t * (1 - t)];
        const pts = Array.from({ length: 9 }, (_, i) => at(i / 8));
        return `<path d="M${pts.map((v) => v.map(f1).join(' ')).join('L')}" fill="none" stroke="${INK}" stroke-width="1.800"/>` + pts.slice(1, 8).map(([x, y], i) => (i === 3 ? heart(x, y + 5, .55, red) : P(`M${f1(x - 4)} ${f1(y)}h8l-4 8.500z`, [sun, mint, violet, orange, blue, pink, sun][i], 1.500))).join('');
      }).join('')}</svg>`;
      if (!news) return;
      on.filter((p) => p.includes(news)).forEach((p) => { [523, 659, 784, 1047].forEach((f, i) => N(f, .1 + i * .08, .4, 'triangle', .14)); p.forEach((id) => { jump(folk[id], 44); W.bits(folk[id].btn, ['💛', '❤️'], 4, { up: true }); }); });
    }
    // Who would they like to have next door? A thought, for a moment
    let thought = null;
    function think(id) {
      if (thought) { thought.remove(); thought = null; }
      const other = rules.partner(id); if (!other || !mine(other) || near(id, other) || state !== 'idle') return;
      const f = folk[id], sz = g.s * .74; thought = add('town-think', `${SVG(P('M50 6Q74-2 82 18Q102 26 92 46Q96 68 74 70Q60 84 42 74Q18 80 14 58Q-4 44 12 28Q18 4 50 6Z', '#fff', 3.400) + C(20, 86, 6, '#fff', 3) + C(10, 96, 3.600, '#fff', 2.600), '-2 -2 104 104')}<i style="left:24%;top:12%;width:56%">${W.pic('town', other, 1)}</i>`);
      const x = Math.max(2, Math.min(g.w - sz - 2, f.x + g.s * .1)), y = Math.max(0, f.y - g.s - sz * .82); thought.style.width = `${sz}px`; thought.style.transform = `translate(${x}px, ${y}px)`;
      const mineNow = thought; act(thought, [{ opacity: 0 }, { opacity: 1 }], 160); jump(folk[other]); api.after(1900, () => { if (thought === mineNow) { mineNow.remove(); thought = null; } });
    }

    // ---------- Things in the air ----------
    let flying = 0;
    function toss(html, x, y, { dx = 0, up = 50, down = 0, size = 22, ms = 900, spin = 200, z, cls = '', hold = 0 } = {}) {
      if (flying > 90) return; flying++;
      const e = add(`town-bit ${cls}`, html); e.style.width = `${size}px`; if (z) e.style.zIndex = z;
      const at = (t) => { const v = t * 2 - 1, yy = t < .5 ? up * (1 - v * v) : up - (up + down) * v * v; return { transform: `translate(${f1(x - size / 2 + dx * t)}px, ${f1(y - size / 2 - yy)}px) rotate(${f1(spin * t)}deg)`, opacity: t > .86 ? 1 - (t - .86) * 7 : 1 }; };
      const a = calm ? null : e.animate(Array.from({ length: 11 }, (_, i) => at(i / 10)), { duration: ms, delay: hold, fill: 'both' }), end = () => { flying--; e.remove(); };
      if (a) a.onfinish = a.oncancel = end; else { e.style.transform = `translate(${x - size / 2 + dx * .6}px, ${y - size / 2 - up * .6}px)`; setTimeout(end, 700); }
    }
    function rise(html, x, y, { h = 80, dx = 10, size = 22, ms = 1400, grow = 1.3 } = {}) { toss.call(null, html, x, y, { dx, up: h, down: -h, size: size * grow, ms, spin: 0 }); }
    function bang(x, y, big = 1) {                                 // a firework
      N(180, 0, .16, 'sine', .14, 60); N(900 + Math.random() * 500, .03, .25, 'sine', .05, 400);
      const f = BIT.star[Math.floor(Math.random() * 4)], n = calm ? 5 : 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = (42 + (i % 2) * 18) * big; toss(f, x, y, { dx: Math.cos(a) * r, up: Math.max(0, -Math.sin(a) * r), down: Math.sin(a) * r + 20, size: 15 * big, ms: 950, z: 660 }); }
    }
    // Something enormous goes across the whole village
    function across(html, { size, y, ms = 3000, back = false, spin = 0, hop = 0, cls = '' }) {
      const e = add(`town-bit ${cls}`, html), a = V.x + (back ? V.w + 20 : -size - 20), b = V.x + (back ? -size - 20 : V.w + 20); e.style.width = `${size}px`; e.style.zIndex = 650;
      const n = 25, fr = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return { transform: `translate(${f1(a + (b - a) * t)}px, ${f1(y - Math.abs(Math.sin(t * Math.PI * 5)) * hop)}px) translateY(-100%) rotate(${f1(spin * t)}deg)` }; });
      if (calm) { e.style.transform = `translate(${V.x + (V.w - size) / 2}px, ${y}px) translateY(-100%)`; api.after(1500, () => e.remove()); return e; }
      e.animate(fr, { duration: ms }).onfinish = () => e.remove(); return e;
    }

    // ---------- What each one does: when they join (or she taps them), and while they walk with the giants ----------
    const TOUCH = {
      baker(x, y, n) { for (let i = 0; i < 4 + n; i++) toss(BIT.roll, x, y - 34, { dx: (i - 2.500) * 24, up: 40 + (i % 3) * 16, down: 26, size: 21 }); N(220, 0, .2, 'sine', .12, 440); },
      gardener(x, y, n) { for (let i = 0; i < 4 + n; i++) plant(x + (i - 3) * 15, y + 9 + (i % 2) * 3); N(523, 0, .25, 'sine', .12, 1047); },
      fire(x, y, n) { for (let i = 0; i < 10 + n * 2; i++) toss(BIT.drop, x + 10, y - 40, { dx: 30 + i * 7, up: 52 - i * 2, down: 46, size: 13, ms: 760, hold: i * 34, spin: 90 }); N(1400, 0, .5, 'sawtooth', .025, 500); },
      post(x, y, n) { for (let i = 0; i < 3 + n; i++) toss(i % 2 ? BIT.letter : BIT.plane, x, y - 40, { dx: (i % 2 ? -1 : 1) * (70 + i * 26), up: 70 + i * 14, down: -30, size: 24, ms: 1300, spin: 20 }); N(660, 0, .5, 'sine', .08, 1200); },
      library(x, y, n) { const s = 58 + n * 10; toss(DRAGON, x, y - 50, { dx: x > g.w / 2 ? -90 : 90, up: 70, down: -20, size: s, ms: 1500, spin: 0 }); N(150, 0, .5, 'sawtooth', .06, 320); },
      doctor(x, y, n) { for (let i = 0; i < 4 + n; i++) rise(BIT.heart, x + (i - 2.500) * 12, y - 40, { h: 60 + (i % 3) * 18, size: 17 }); [0, .16].forEach((t) => N(90, t, .12, 'sine', .22)); },
      police() { [0, .3, .6].forEach((t) => { N(740, t, .15, 'triangle', .09); N(560, t + .15, .15, 'triangle', .09); }); act($('siren'), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 1100); },
      market(x, y, n) { for (let i = 0; i < 5 + n; i++) toss(BIT.fruit[i % 4], x, y - 50, { dx: (i - 3) * 30, up: 34 + (i % 3) * 20, down: 52, size: 19, ms: 1050, spin: 500 }); [0, .1, .2].forEach((t, i) => N(330 + i * 60, t, .1, 'triangle', .14)); },
      teacher(x, y, n) { for (let i = 0; i < 4 + n; i++) rise(BIT.star[i % 4], x + (i - 2.500) * 16, y - 30, { h: 50 + (i % 2) * 24, size: 18 }); [659, 784, 988].forEach((f, i) => N(f, i * .08, .2, 'triangle', .11)); },
      pharmacy(x, y, n) { for (let i = 0; i < 7 + n; i++) rise(BIT.bubble, x + (i - 4) * 9, y - 30, { h: 60 + (i % 4) * 22, dx: (i - 4) * 6, size: 11 + (i % 3) * 7, ms: 1800 }); [0, .1, .22].forEach((t, i) => N(500 + i * 220, t, .12, 'sine', .1, 900 + i * 220)); },
      station(x, y, n) { for (let i = 0; i < 5 + n; i++) rise(BIT.puff, x - 12, y - 46, { h: 40 + i * 14, dx: -i * 7, size: 20 + i * 3, ms: 1200 }); [0, .25].forEach((t) => { N(620, t, .2, 'square', .05); N(780, t, .2, 'square', .05); }); },
      townhall(x, y, n) { bang(x + 14, Math.max(30, y - 84), .8 + n * .15); },
    };
    const hello = (id, f) => TOUCH[id](f.x, f.y, api.levels[id] || 1);
    // Each beat, while they walk: f = who does it, n = their level
    const DEEDS = {
      baker(f, n) { if (beat % 2 === 0) toss(BIT.roll, f.x, f.y - 40, { dx: (Math.random() - .5) * V.w * .8, up: 80, down: 40, size: 30 + n * 5, ms: 1200, spin: 420 }); },
      gardener(f, n) { if (beat % 2 === 0) tall(f.x, f.y - 6, n); plant(f.x + (Math.random() - .5) * 12, f.y + (beat % 2 ? 11 : -12)); if (n > 2) plant(f.x + 12, f.y + (beat % 2 ? -12 : 11)); },
      fire(f, n) { for (let i = 0; i < 2 + n; i++) toss(BIT.drop, jet[0], jet[1], { dx: (Math.random() - .5) * 120, up: 20 + Math.random() * 50, down: 70, size: 20, ms: 700, spin: 60 }); },
      post(f, n) { for (let i = 0; i < 2 + (n > 1); i++) toss(BIT.letter, V.x + Math.random() * V.w, V.y - 20, { dx: (Math.random() - .5) * 90, up: 0, down: V.h * (.5 + Math.random() * .5), size: 34, ms: 2300, spin: (Math.random() - .5) * 160 }); if (beat % 3 === 0) toss(BIT.plane, f.x, f.y - 40, { dx: (beat % 2 ? 1 : -1) * V.w * .7, up: 110, down: -60, size: 48, ms: 1500, spin: 14 }); },
      doctor(f) { if (beat % 2 === 0) rise(BIT.heart, f.x, f.y - 46, { h: 90, size: 32, ms: 1100 }); if (beat % 2 === 0) N(82, 0, .1, 'sine', .16); },
      market(f, n) { for (let i = 0; i < 2; i++) toss(BIT.fruit[(beat + i) % 4], f.x, f.y - 50, { dx: ((beat + i) % 2 ? 1 : -1) * (40 + Math.random() * V.w * .5), up: 70 + Math.random() * 60, down: 60, size: 34 + (n || 1) * 5, ms: 1250, spin: 620 }); },
      pharmacy(f, n) { for (let i = 0; i < 1 + (n > 1); i++) rise(BIT.bubble, ...seen(Math.random(), .6 + Math.random() * .4), { h: V.h * .6, dx: (Math.random() - .5) * 70, size: 26 + Math.random() * 34, ms: 2600 }); },
      station(f, n) { rise(BIT.puff, giants[0].x, giants[0].y - giants[0].h * .7, { h: 74, dx: -26, size: 44, ms: 1300 }); N(120, 0, .06, 'square', .05); N(140, .13, .05, 'square', .035); },
      townhall(f, n) { if (beat % (n > 2 ? 2 : 3) === 0) bang(...seen(.08 + Math.random() * .84, .06 + Math.random() * .45), 1.300 + n * .2); },
      teacher(f) { rise(ABC[beat % 6], f.x + (beat % 2 ? 26 : -26), f.y - 40, { h: 120, dx: (Math.random() - .5) * 150, size: 44, ms: 1700 }); },
      police() { if (beat % 4 === 0) { N(740, 0, .14, 'triangle', .05); N(560, .16, .14, 'triangle', .05); } },
    };
    const LASTS = [0, 6500, 1e9, 1e9], WIDE = ['baker', 'doctor', 'fire', 'pharmacy', 'police', 'station', 'townhall'];
    // A sunflower as tall as a house shoots up behind them, and after a while goes back into the ground
    const talls = [];
    function tall(x, y, n) {
      const e = add('town-tall', TALL[talls.length % 3]), sz = g.s * (.62 + n * .1); talls.push(e); if (talls.length > 11) talls.shift().remove(); g.put(e, Math.max(sz * .4, Math.min(g.w - sz * .4, x)), y, sz, y - 3); const at = e.style.transform;
      act(e, [{ transform: `${at} scale(.1, 0)` }, { transform: `${at} scale(.8, 1.25)`, offset: .06 }, { transform: `${at} scale(1.1, .9)`, offset: .1 }, { transform: at, offset: .14 }, { transform: at, offset: .93 }, { transform: `${at} scale(.6, 0)` }], 5200); api.after(5200, () => { const i = talls.indexOf(e); if (i >= 0) talls.splice(i, 1); e.remove(); });
    }
    let jet = [0, 0], way1 = 1;                                    // where the water falls; which way they are going
    const works = (id) => { const f = folk[id]; return f.on && f.until > now; };
    let dragon = null;

    // Two who live side by side, both on the road: everybody stops to look
    const TOGETHER = {
      baker() { across(icon(spiral(0, 0, 17), '-18 -18 36 36'), { size: Math.min(V.w, V.h) * .46, y: V.y + V.h * .8, spin: 1080, hop: V.h * .2, ms: 2900 }); for (let i = 0; i < 9; i++) toss(BIT.letter, V.x + V.w * Math.random(), V.y + V.h * .5, { dx: 40, up: 90, down: 60, size: 22, ms: 1500, hold: i * 210 }); [0, .5, 1, 1.5, 2].forEach((t) => N(110, t, .2, 'sine', .24, 60)); },
      library() {
        const s = Math.min(V.w * .86, V.h * .74); across(DRAGON, { size: s, y: V.y + V.h * .52, ms: 3300, hop: 16 }); N(110, 0, 1.2, 'sawtooth', .07, 260); N(90, 1.3, .8, 'sawtooth', .07, 220);
        for (let i = 0; i < 22; i++) toss(i % 2 ? BIT.drop : BIT.puff, ...seen(.1 + (i % 11) * .085, .92), { dx: 14, up: V.h * .55, down: -V.h * .2, size: 20, ms: 1200, hold: 700 + i * 70, z: 655, spin: 60 });
      },
      gardener() {
        const s = Math.min(V.w, V.h) * .62, e = add('town-bit', icon(C(0, 3, 15, red, 2) + P('M-7-9q7 5 14 0M0-10v-6M0-11q-9-6-12-1M0-11q9-6 12-1', 'none', 2.400, '#3b8a46') + C(-6, -2, 2.600, 'rgba(255,255,255,.6)', 0) + C(-5, 3, 1.700, INK, 0) + C(5, 3, 1.700, INK, 0) + P('M-3 7q3 3 6 0', 'none', 1.400)));
        e.style.width = `${s}px`; e.style.zIndex = 650; const at = `translate(${V.x + (V.w - s) / 2}px, ${V.y + V.h * .93}px) translateY(-100%)`; e.style.transform = at; e.style.transformOrigin = '50% 100%'; [0, .35, .7, 1.05].forEach((t, i) => N(196 * 1.26 ** i, t, .3, 'sine', .16, 260 * 1.26 ** i));
        act(e, [{ transform: `${at} scale(.05)` }, { transform: `${at} scale(.4, .5)` }, { transform: `${at} scale(.38, .34)` }, { transform: `${at} scale(.75, .85)` }, { transform: `${at} scale(.72, .66)` }, { transform: `${at} scale(1.08, 1.15)` }, { transform: `${at} scale(1.1, .94)` }, { transform: `${at} scale(1.15)` }], 1900, { fill: 'forwards' });
        api.after(calm ? 1200 : 1950, () => { e.remove(); N(90, 0, .3, 'sine', .3, 40); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; toss(BIT.fruit[i % 4], ...seen(.5, .62), { dx: Math.cos(a) * V.w * .6, up: 60 + Math.random() * V.h * .4, down: V.h * .4, size: 24, ms: 1300, spin: 700, z: 655 }); } });
      },
      doctor() {
        N(300, 0, .9, 'sine', .14, 900); giants.forEach((f) => act(inner(f), [{ transform: 'none' }, { transform: 'rotate(-16deg) scale(1.1, 1.14)' }, { transform: 'rotate(-20deg) scale(1.14, 1.2)', offset: .42 }, { transform: 'rotate(24deg) scale(1.2, .84)', offset: .5 }, { transform: 'none' }], 2100));
        api.after(calm ? 0 : 950, () => { N(700, 0, .5, 'sawtooth', .1, 90); N(1900, 0, .4, 'sawtooth', .04, 200); order.forEach((id) => { const d = homes[id].firstElementChild; act(d, [{ transform: 'none' }, { transform: 'skewX(-26deg) scale(1.1, .86)' }, { transform: 'skewX(16deg)' }, { transform: 'skewX(-8deg)' }, { transform: 'none' }], 1300); }); for (let i = 0; i < 34; i++) toss([BIT.puff, BIT.bubble, BIT.flower[i % 5], BIT.drop][i % 4], giants[0].x, giants[0].y - 40, { dx: (Math.random() - .5) * V.w * 1.7, up: Math.random() * V.h * .6, down: Math.random() * V.h * .4, size: 16 + Math.random() * 26, ms: 1300, hold: i * 9, z: 655 }); });
      },
      teacher() { const s = Math.min(V.w * .2, V.h * .26); for (let i = 0; i < 7; i++) api.after(i * 330, () => { across(BIT.duck, { size: i ? s * .62 : s, y: V.y + V.h * .74, ms: 3000, hop: 13 }); [0, .14].forEach((t) => N(i ? 520 : 330, t, .08, 'square', .05, i ? 420 : 250)); }); TOUCH.police(0, 0, 1); },
      townhall() { across(TRAIN, { size: Math.max(V.w * 1.25, 300), y: V.y + V.h * .86, ms: 3600, back: true }); [0, .45].forEach((t) => { N(520, t, .35, 'square', .06); N(660, t, .35, 'square', .06); }); for (let i = 0; i < 12; i++) N(100, 1 + i * .18, .06, 'square', .05); [500, 1300, 2100, 2900].forEach((ms, i) => api.after(ms, () => bang(...seen(.2 + (i % 2) * .6, .22), 1.5))); },
    };

    // ---------- The parade ----------
    let state = 'idle', head = [0, 0], goal = null, trail = [], line = [], now = 0, still = 0, hold = 0, beat = 0, beatAt = 0, walked = 0, done = new Set(), chalked = [], street1 = '', finger1 = null;
    const slot = (k) => (k === 0 ? 0 : g.s * .56 + (k - 1) * g.s * .48);
    // The nearest point of the streets
    const street = ([x, y]) => { let best = null, far = 1e9; for (const l of g.lines) { const px = Math.max(Math.min(l[1], l[3]), Math.min(Math.max(l[1], l[3]), x)), py = Math.max(l[2], Math.min(l[4], y)), d = Math.hypot(px - x, py - y); if (d < far) { far = d; best = [px, py]; } } return best; };
    function back(d) { for (let i = trail.length - 1; i > 0; i--) { const a = trail[i], b = trail[i - 1], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (n >= d) return n ? [a[0] + (b[0] - a[0]) * d / n, a[1] + (b[1] - a[1]) * d / n] : [...a]; d -= n; } return [...trail[0]]; }
    function setOff() {
      if (state !== 'idle') return;
      hand(); giants.forEach((f) => { if (f.trip) { f.trip.cancel(); f.trip = null; } }); if (!api.get('walked', 0)) api.set('walked', 1);
      state = 'walk'; line = [...giants]; walked = 0; still = 0; done = new Set(); beat = 0; beatAt = 0; chalked = []; chalk.querySelectorAll('path').forEach((p) => p.removeAttribute('d'));
      delete fountain.dataset.toy; ids.forEach((id) => { if (folk[id].btn._trip) window.WorldLife.wake(folk[id].btn); }); if (thought) { thought.remove(); thought = null; }
    }
    function join(f) {
      f.on = true; f.t = 0; f.from = [f.x, f.y]; f.k0 = line.length; line.push(f); f.el.classList.add('walk'); const n = line.length - 2;
      if (f.pet) { cry(f.id); return; }
      window.WorldLife.wake(f.btn); f.btn.classList.add('w-out');
      f.until = now + LASTS[api.levels[f.id]]; hello(f.id, f); N(W.SCALE[(n - 1) % 6] * (n > 6 ? 2 : 1), 0, .3, 'triangle', .16);
      act(homes[f.id].firstElementChild, [{ transform: 'none' }, { transform: 'scale(1.12, .86)' }, { transform: 'scale(.94, 1.1)' }, { transform: 'none' }], 420);
      const o = rules.partner(f.id); if (o && folk[o].on && near(f.id, o)) { const key2 = PAIRS.find((p) => p.includes(f.id))[0]; api.after(650, () => { if (state !== 'walk' || done.has(key2)) return; done.add(key2); hold = now + (calm ? 1300 : 2900); TOGETHER[key2](); line.forEach((x, i) => api.after(i * 50, () => jump(x, 40))); }); }
    }
    const TUNE = [0, 2, 4, 4, 2, 4, 5, 4, 2, 1, 1, 3, 4, 3, 1, 0, 2, 0];
    function tick() {                                              // one step of the march
      beat++; const n = TUNE[beat % TUNE.length], f = W.SCALE[n % 6], many2 = line.length - 2;
      N(f, 0, .22, 'triangle', .1); if (beat % 3 === 1) N(W.SCALE[0] / 2, 0, .2, 'sine', .16); else N(180, 0, .03, 'square', .03);
      if (many2 > 3) N(f * 1.5, .01, .16, 'triangle', .045); if (many2 > 7) N(f * 2, .13, .12, 'square', .02);
      for (const x of line) if (DEEDS[x.id] && works(x.id)) DEEDS[x.id](x, api.levels[x.id]);
    }
    const under = (f) => { const q = world(f.at); return street([q[0], q[1] + f.dy]); }; // the street under her finger, wherever the camera is by now
    const run2 = (go) => { let d = 0, a = head; for (const p of go) { d += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } return within(.9 + (d - 40) / 130, 1, 2.400); }; // far from her finger, they run
    function frame(dt) {
      now += dt; if (finger1 && finger1.moved) goal = under(finger1);
      const go = goal && now > hold ? rules.way(head, goal, g.vx, g.sy) : [], fast = works('police') ? 1.700 : 1; let left = (calm ? 1.500 : 1) * fast * run2(go) * Math.min(g.w, 520) * .47 * dt / 1000, moved = 0;
      for (const p of go) { const d = Math.hypot(p[0] - head[0], p[1] - head[1]), k = d > left ? left / d : 1; head = [head[0] + (p[0] - head[0]) * k, head[1] + (p[1] - head[1]) * k]; moved += Math.min(d, left); left -= d; const l = trail[trail.length - 1]; if (k === 1 || Math.hypot(head[0] - l[0], head[1] - l[1]) > 5) trail.push([...head]); if (left <= 0) break; }
      if (trail.length > 700) trail.splice(0, 200);
      const live = [...trail, [...head]];
      walked += moved;
      if (moved > .2) { still = 0; meet(); walkOver(); } else if (!finger1 && now > hold) still += dt;
      const run = moved > .2 || now < hold || !!finger1,             // while she holds them they march on the spot, and nothing stops
         bounce = works('doctor') ? 5.800 : 1, train = works('station'), fat = works('baker'), up2 = works('pharmacy') ? 26 : 0, keep = trail; trail = live;
      line.forEach((f, k) => {
        const p = k ? back(slot(k)) : head;
        if (f.t !== undefined && f.t < 1) { f.t = Math.min(1, f.t + dt / 480); const e = f.t * (2 - f.t); f.x = f.from[0] + (p[0] - f.from[0]) * e; f.y = f.from[1] + (p[1] - f.from[1]) * e; } else [f.x, f.y] = p;
        const a = now / 132 * (fast > 1 ? 1.500 : 1) + k * .9, s = calm || !run ? 0 : 1, hop = train ? 1.500 * Math.abs(Math.sin(a * 2)) : Math.abs(Math.sin(a)) * 8 * bounce; f.fat = (f.fat || 0) + ((fat && !f.giant ? 1 : fat ? .7 : 0) - (f.fat || 0)) * Math.min(1, dt / 500);
        show(f, s * hop + (f.giant && !works('station') ? 0 : up2) + (f.t < 1 ? Math.sin(f.t * Math.PI) * 34 : 0) + (up2 ? Math.sin(a * .5) * 12 : 0), s * Math.sin(a) * (train ? 1.500 : 6), 1 + f.fat * .85, 1 + f.fat * .06 - (s * Math.max(0, Math.cos(a * 2)) * .05));
      });
      trail = keep;
      if (run || dragon) fly(dt);
      nightfall(works('townhall')); if (train) giants[0].el.querySelector('.town-car').style.scale = `${-way1} 1`;
      { const now2 = WIDE.filter(works).join(' '); if (now2 !== wide2) { wide2 = now2; WIDE.forEach((id) => box.classList.toggle(`town-${id}`, works(id))); } }
      if (moved > .2 && Math.abs(goal ? goal[0] - head[0] : 0) > 4) way1 = goal[0] > head[0] ? 1 : -1;
      const draw = now - drawn > 45; if (draw) drawn = now;             // the water and the rails are drawn again twenty times a second, no more
      if (works('fire') && draw) { const f = folk.fire, far = V.w * .5, x = f.x + 14, y = f.y - g.s * .5, d = Math.abs((way1 > 0 ? V.x + V.w - x : x - V.x)) < far * .85 ? -way1 : way1, up = g.rh * 1.300 + (calm ? 0 : Math.sin(now / 300) * 12); jet = [x + d * far, y - up * .1]; const p = `M${f1(x)} ${f1(y)}Q${f1(x + d * far * .5)} ${f1(y - up * 1.600)} ${f1(jet[0])} ${f1(jet[1])}`; $('water').querySelectorAll('path').forEach((e) => e.setAttribute('d', p)); }
      if (train && draw) { const n = slot(line.length) + g.s * .4, pts = []; let left2 = n; for (let i = live.length - 1; i >= 0 && left2 > 0; i--) { pts.push(live[i]); if (i) left2 -= Math.hypot(live[i][0] - live[i - 1][0], live[i][1] - live[i - 1][1]); } const p = `M${pts.map((q) => `${f1(q[0])} ${f1(q[1])}`).join('L')}`; $('rails').querySelectorAll('path').forEach((e) => e.setAttribute('d', p)); }
      if (works('teacher')) { const f = folk.teacher, l = chalked[chalked.length - 1]; if (!l || Math.hypot(l[0] - f.x, l[1] - f.y) > 6) { chalked.push([f.x, f.y]); if (chalked.length > 400) chalked.shift(); const d = (o) => `M${chalked.map((q) => `${f1(q[0] + o * .5)} ${f1(q[1] - 4 + o)}`).join('L')}`; chalk.querySelectorAll('path').forEach((p, i) => p.setAttribute('d', d((i - 2) * 5.600))); } }
      beatAt += dt; if (run && beatAt > (fast > 1 ? 190 : 270)) { beatAt = 0; tick(); }
      if (!goal && !finger1 && still > 850) finish(); else if (goal && moved <= .2 && !finger1 && now > hold) goal = null;
    }
    let isNight = false, drawn = 0, wide2 = '';
    function nightfall(on) { if (on === isNight) return; isNight = on; if (on) api.sky('#33387f', '#1d2056'); else api.sky(); } // the mayor's fireworks bring the night with them
    function fly() {                                               // the dragon of the book, over them all
      const on = works('library');
      if (on && !dragon) { dragon = add('town-bit', DRAGON); dragon.style.zIndex = 645; dragon.x = folk.library.x; dragon.y = folk.library.y; }
      if (!dragon) return;
      if (!on) { dragon.remove(); dragon = null; return; }
      const s = g.s * (2.300 + api.levels.library * .3), over = head[1] - g.s * 1.900, room = over > V.y + s * .4, tx = room ? head[0] - s * .1 : head[0] + s * (head[0] < V.x + V.w / 2 ? .85 : -.85), ty = Math.max(V.y + s * .4, over), was = dragon.x; dragon.x += (tx - dragon.x) * .05; dragon.y += (ty - dragon.y) * .05; if (Math.abs(dragon.x - was) > .3) dragon.d = dragon.x > was ? 1 : -1; // with no room above their heads it flies beside them
      dragon.style.width = `${s}px`; dragon.style.transform = `translate(${f1(dragon.x - s / 2)}px, ${f1(dragon.y - s * .3 + (calm ? 0 : Math.sin(now / 260) * 7))}px) scaleX(${dragon.d || 1})`;
      if (now - (dragon.puff || 0) > 1500 && !calm) { dragon.puff = now; const d = dragon.d || 1; for (let i = 0; i < 7; i++) toss(FLAME[i % 3], dragon.x + d * s * .5, dragon.y - s * .04, { dx: d * (30 + i * 17), up: 8, down: 26 - i * 5, size: 24 + i * 4, ms: 620, hold: i * 45, spin: 0, z: 646 }); N(140, 0, .5, 'sawtooth', .05, 60); }
    }
    // Whose door is it? They come out
    function meet() {
      for (const id of ids) { const f = folk[id]; if (f.on || !mine(id)) continue; const [x, y] = doorOf(id); if (Math.abs(head[1] - y - 3) < 6 && Math.abs(head[0] - x) < g.s * .5) join(f); }
      for (const id of pets) { const f = folk[id]; if (!f.on && Math.abs(head[1] - f.home[1]) < 6 && Math.abs(head[0] - f.home[0]) < g.s * .5) join(f); }
    }
    function walkOver() {
      const l = g.lines.find((q) => (Math.abs(q[2] - q[4]) < 1 ? Math.abs(head[1] - q[2]) < 1 && head[0] >= q[1] - 1 && head[0] <= q[3] + 1 && Math.abs(head[0] - (q[1] + q[3]) / 2) < Math.abs(q[3] - q[1]) * .3 : Math.abs(head[0] - q[1]) < 1 && head[1] > q[2] + 14 && head[1] < q[4] - 14));
      if (!l || street1 === l[0]) return; street1 = l[0];
      if (!paved.has(key(l[0]))) { paved.add(key(l[0])); pave(); N(1300, 0, .05, 'square', .03); for (let i = 0; i < 4; i++) toss(BIT.puff, l[1] + (l[3] - l[1]) * i / 3, l[2] + (l[4] - l[2]) * i / 3 + 6, { dx: 0, up: 10, down: -10, size: 16, ms: 500, spin: 0 }); }
    }

    // ---------- She lets go: the tower. What waits up there depends on how many have climbed ----------
    let steps = [];                                                // what is still to come of the tower; destroy() and a new layout drop it
    const later = (ms, fn) => steps.push(api.after(ms, fn));
    function finish() {
      const people = line.filter((f) => f.who), beasts = pets.map((id) => folk[id]).filter((f) => f.on), rows = rules.tower(people.length, g.side);
      api.set('paved', [...paved]); api.set('bloom', bloom);
      if (!people.length && !beasts.length) {
        if (walked < 60) { home(); return; }
        state = 'tower'; giants.forEach((f) => W.make('dance', inner(f))); later(1700, home); return;
      }
      nightfall(false); state = 'tower'; goal = null; box.classList.add('town-up'); look(); wide2 = ''; WIDE.forEach((id) => box.classList.remove(`town-${id}`)); if (dragon) { dragon.remove(); dragon = null; }
      // As big as the screen lets them be: heads over heads, the row below in front, so every face is seen. One animal at the very top, the others on the giants' heads
      const foot = g.h - 5, over = beasts.length && rows.length ? .36 : 0, STEP = .53, SIDE = g.side ? .62 : .5, S = Math.min(g.side ? g.h * .5 : g.w * .51, (g.h - 12) / ((Math.max(1, rows.length) - 1) * STEP + 1 + over), (g.w + 8) / (((rows[0] || 1) - 1) * SIDE + 1)), K = S / g.s, spots = []; let y = foot, k = 0;
      rows.forEach((n, r) => { for (let i = 0; i < n; i++) spots.push([people[k++], g.w / 2 + (i - (n - 1) / 2) * S * SIDE, y, r, K]); y -= S * (r === rows.length - 1 ? .9 : STEP); });
      const base = (((rows[0] || 1) - 1) * SIDE + 1) * S / 2, big = Math.min(S * .72, g.w * .3) / giants[0].w, gw = giants[0].w * big, out = Math.min(g.w / 2 - gw / 2 - 2, base + gw * .5), tight = out < base + gw * .15, gy = tight ? foot - S * .62 : foot; // no room beside them: the giants stand behind, higher up
      beasts.sort((a, b) => pets.indexOf(b.id) - pets.indexOf(a.id)); const KP = S * .5 / (g.s * .58), perch = rows.length ? beasts.slice(1) : [];
      (rows.length ? beasts.slice(0, 1) : beasts).forEach((f, i) => { spots.push([f, g.w / 2, y, rows.length + i, rows.length ? KP * .84 : KP * 1.200]); y -= S * (rows.length ? .34 : .5); });
      const each = Math.max(105, 230 - spots.length * 9);
      giants.forEach((f, i) => { const to = [g.w / 2 + (i ? -1 : 1) * out, gy]; leap(f, to, 500, big, 641 + i, 30); later(620, () => sway(f, i ? 6 : -6, 480)); });
      perch.forEach((f, i) => later(calm ? 0 : 700 + i * 200, () => { const at = [g.w / 2 + (i ? -1 : 1) * out, gy - gw * 1.500]; leap(f, at, 460, KP * .8, 660 + i, 50); jump(f); }));
      const whenUp = []; spots.reduce((t, _, i) => { const last = i - spots.length + 3; whenUp.push(t); return t + each * (spots.length > 3 && last >= -1 ? [1.500, 2.300, 3.300, 1][last + 1] : 1); }, 380); // the last three think twice
      spots.forEach(([f, x, yy, r, size], i) => later(calm ? 0 : whenUp[i], () => { leap(f, [x, yy], 460, size, 780 - r * 12 + (i % 6), 60 + r * 10); N(262 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24][i] / 12), .3, .24, 'triangle', .16); }));
      const up = calm ? 200 : whenUp[whenUp.length - 1] + 620, n = people.length, party = n >= 12 ? 3700 : n >= 6 ? 2700 : n >= 3 ? 1900 : 1300, height = spots.length, tall = foot - y;
      own.last = { people: people.length, rows: rows.length, beasts: beasts.length };
      spots.forEach(([f, , yy, r]) => { if (!calm) later(up, () => { const d = (foot - yy) / tall; f.el.animate([{ translate: '0 0' }, { translate: `${-26 * d}px 0` }, { translate: `${24 * d}px 0` }, { translate: `${-34 * d}px ${3 * d}px` }, { translate: `${30 * d}px 0` }, { translate: '0 0' }], { duration: party, easing: 'ease-in-out' }); }); });
      later(up, () => { [330, 392, 330, 392].forEach((f, i) => N(f, i * .5, .3, 'sine', .1)); });
      later(up + 100, () => { ready = true; });
      later(up + 250, () => top(people.length, g.w / 2, Math.max(16, y), beasts.some((f) => f.id === 'cock')));
      // it leans, and leans… everything stops for a second, and nobody makes a sound
      later(up + party, () => { box.classList.add('town-still'); giants.forEach((f) => { if (f.sway) f.sway.cancel(); }); if (!calm) spots.forEach(([f, , yy]) => { const d = (foot - yy) / tall; f.lean = `${f1(-46 * d * d)}px ${f1(5 * d * d)}px`; f.tip = f.el.animate([{ translate: '0 0' }, { translate: f.lean }], { duration: 800, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' }); }); });
      later(up + party + (calm ? 1000 : 1800), () => tumble(spots.map((q) => q[0]).concat(perch)));
      fall = () => { steps.forEach(clearTimeout); steps = []; tumble(spots.map((q) => q[0]).concat(perch)); };
    }
    let ready = false, fall = null;                                // everybody is up: a finger that pushes makes them fall already
    function sway(f, a, ms) { if (calm) return; f.sway = inner(f).animate([{ transform: `rotate(${-a}deg)` }, { transform: `rotate(${a}deg)` }], { duration: ms, direction: 'alternate', iterations: 14, easing: 'ease-in-out' }); }
    // From where they are to `to`, in an arc, growing to k
    function leap(f, to, ms, k = 1, z = 0, high = 60, spin = 0) {
      const a = [f.x, f.y, f.k || 1]; f.x = to[0]; f.y = to[1]; f.k = k; f.z = z; f.fat = 0; show(f);
      if (calm) return null;
      const base = (x, y, s) => `translate(${f1(x - f.w / 2)}px, ${f1(y)}px) translateY(-100%) scale(${s})`;
      return f.el.animate(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return { transform: base(a[0] + (to[0] - a[0]) * t, a[1] + (to[1] - a[1]) * t - high * 4 * t * (1 - t), a[2] + (k - a[2]) * t) + (spin ? ` rotate(${spin * t}deg)` : '') }; }), { duration: ms, easing: 'linear' });
    }
    function top(n, x, y, cock) {
      if (cock) crow(); M.buzz([30, 40, 80]);
      const petals = (k) => { for (let i = 0; i < k; i++) toss(i % 3 ? BIT.flower[i % 5] : BIT.star[i % 4], Math.random() * g.w, -14, { dx: (Math.random() - .5) * 60, up: 0, down: g.h * (.6 + Math.random() * .4), size: 20, ms: 1900, hold: i * 50, z: 800 }); };
      bang(x, y, 1.100);
      if (n >= 3) { ding(); petals(24); }
      if (n >= 6) [300, 700, 1100, 1600, 2100].forEach((ms, i) => later(ms, () => bang(g.w * [.18, .82, .3, .72, .5][i], g.h * [.2, .16, .36, .3, .12][i], 1.300)));
      if (n >= 12) { box.classList.add('town-dusk'); api.sky('#33387f', '#1d2056'); api.say(T.all); M.confetti(); [250, 900, 1400, 1900, 2500, 2900].forEach((ms, i) => later(ms, () => bang(g.w * [.5, .12, .88, .4, .66, .24][i], g.h * [.1, .3, .28, .2, .1, .14][i], 1.700))); for (let i = 0; i < 8; i++) later(i * 260, () => rise(BIT.heart, g.w * (i + .5) / 8, g.h, { h: g.h * .9, size: 24, ms: 2600 })); }
    }
    // … and down they all come, rolling, each to their own door
    function tumble(list) {
      ready = false; list.forEach((f) => f.el.getAnimations().forEach((a) => { if (a !== f.tip) a.cancel(); }));
      box.classList.remove('town-up', 'town-still'); N(900, 0, .6, 'sine', .15, 160); [0, .12, .26, .44, .66].forEach((t, i) => N(110 - i * 12, .5 + t, .14, 'sine', .2, 50)); M.buzz([60, 30, 60, 30, 90]);
      list.forEach((f) => { if (!f.tip) return; f.tip.cancel(); f.tip = null; f.el.animate([{ translate: f.lean }, { translate: '0 0' }], { duration: 420, easing: 'ease-in' }); });
      list.reverse().forEach((f, i) => { const to = f.pet ? f.home : doorOf(f.id), a = leap(f, to, 900 + i * 28, 1, 760, 70 + (i % 4) * 22, (i % 2 ? 1 : -1) * 360); later(calm ? 0 : 900 + i * 28, () => { f.z = 0; show(f); jump(f, 18); N(200 + (i % 6) * 40, 0, .1, 'square', .05, 120); toss(BIT.puff, f.x, f.y, { dx: 0, up: 8, down: -8, size: 26, ms: 420, spin: 0 }); }); void a; });
      giants.forEach((f) => { if (f.sway) f.sway.cancel(); });
      later(calm ? 100 : 1000 + list.length * 30, home);
    }
    function home() {
      nightfall(false); steps = []; ready = false; if (box.classList.contains('town-dusk')) { box.classList.remove('town-dusk'); api.sky(); } if (dragon) { dragon.remove(); dragon = null; }
      Object.values(folk).forEach((f) => { f.on = false; f.z = 0; f.k = 1; f.t = undefined; f.fat = 0; f.el.classList.remove('walk'); if (f.btn) f.btn.classList.remove('w-out'); [f.x, f.y] = f.pet ? f.home : doorOf(f.id); show(f); });
      const far = Math.hypot(giants[0].x - g.start[0], giants[0].y - g.start[1]); giants.forEach((f) => { f.z = 0; f.fat = 0; });
      giants.forEach((f, i) => { const to = [g.start[0] - i * g.s * .62, g.start[1]]; if (far > 4) f.trip = leap(f, to, 620, 1, 0, 26); });
      state = 'idle'; line = []; goal = null; settle(); fountain.dataset.toy = 'splash'; box.classList.remove('town-up', 'town-still'); look(); marks(); wide2 = ''; WIDE.forEach((id) => box.classList.remove(`town-${id}`)); lamps(); homesIn(); if (finger1 && finger1.moved) setOff(); else if (far > 4) finger('move', 2600); // a finger that was already waiting takes them out again
    }

    // ---------- Her finger. A finger that moves walks the giants, wherever it starts; one that stays quite still on a house picks the house up ----------
    // While a house is in the air every plot says it is free, and the ones next door to its friend have a heart
    function marks(id) {
      box.querySelectorAll('.town-mark').forEach((x) => x.remove()); if (!id) return;
      const o = rules.partner(id), i = order.indexOf(id), j = o && mine(o) ? order.indexOf(o) : -1;
      g.plot.forEach((p, k) => { if (k === i || k === j) return; const love = j >= 0 && rules.next(k, j, g.side), e = add(`town-mark${love ? ' town-love' : ''}`, love ? BIT.heart : ''); e.style.cssText = `width:${f1(g.cw * .9)}px;height:${f1(g.rh * .62)}px;transform:translate(${f1(p.c * g.cw + g.cw * .05)}px, ${f1(p.y - g.rh * .46)}px)`; });
    }
    const HOLD = 420;
    function lift() {
      if (!drag || drag.on || state !== 'idle') return; drag.on = true; const { id } = drag, f = folk[id], h = homes[id];
      try { box.setPointerCapture(drag.pointer); } catch (x) { /* a finger already up */ }
      window.WorldLife.wake(f.btn); f.btn.dataset.moved = '1'; h.classList.add('town-held'); f.el.classList.add('town-held'); if (thought) { thought.remove(); thought = null; }
      const p = plotAt(order.indexOf(id)), pt = doorOf(id); g.put(h, p.x, p.y - 11, g.hw); f.x = pt[0]; f.y = pt[1] - 14; show(f); act(h.firstElementChild, [{ transform: 'scale(1.1, .84)' }, { transform: 'scale(.94, 1.12)' }, { transform: 'none' }], 300);
      for (let k = 0; k < 4; k++) toss(BIT.puff, p.x - 24 + k * 16, p.y, { dx: (k - 1.500) * 14, up: 8, down: 0, size: 20, ms: 460, spin: 0 });
      [330, 494, 740].forEach((x, i) => N(x, i * .06, .14, 'triangle', .13)); M.buzz(25); marks(id);
    }
    let drag = null;
    const onScreen = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, spotOf = (e) => world(onScreen(e)), hold1 = (id) => { try { box.setPointerCapture(id); } catch (x) { /* a finger already up */ } };
    stage.addEventListener('pointerdown', (e) => {
      if ((drag || finger1) && e.isPrimary) { up({ pointerId: (drag || finger1).pointer, type: 'pointercancel' }); } // the end of the finger before got lost
      if (drag || finger1 || !g || document.querySelector('#corner .c-moment')) return;
      const el = e.target.closest('.town-p, .town-h, .town-g'), q = spotOf(e); hand();
      if (state === 'idle' && el && !el.classList.contains('town-g')) {
        const id = el.dataset.house || Object.keys(folk).find((k) => folk[k].el === el); drag = { id, x: q[0], y: q[1], pointer: e.pointerId, dy: 0 }; if (!mine(id) || !ids.some((x) => x !== id && mine(x))) return; // an empty plot, or a house with no neighbours: nothing to move
        const mineNow = drag; if (!calm) homes[id].firstElementChild.animate([{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'scale(1.08, .88)' }], { duration: HOLD }); api.after(HOLD, () => { if (drag === mineNow) lift(); }); return;
      }
      const s = street(q), far = Math.hypot(s[0] - q[0], s[1] - q[1]), f = giants[0], on = Math.abs(q[0] - f.x) < g.s * 1.200 && q[1] < f.y + 14 && q[1] > f.y - f.h - 10;
      finger1 = { pointer: e.pointerId, dy: on ? f.y - q[1] : 0, x: q[0], y: q[1], at: onScreen(e), moved: false, on }; still = 0;
      if (state === 'walk') { finger1.moved = true; return; }
      if (state !== 'idle') return;
      if (on) jump(f, 12); else if (far < 30 && !e.target.closest('.town-s, .town-b, .w-guest')) { finger1.moved = true; hold1(e.pointerId); setOff(); } // the street itself: they come at once. The sky, a tree, a visitor…: as soon as the finger moves
    });
    const move = (e) => {
      if (!g || (!finger1 && !drag)) return; const q = spotOf(e);
      if (finger1 && finger1.pointer === e.pointerId) {
        finger1.at = onScreen(e); const d = Math.hypot(q[0] - finger1.x, q[1] - finger1.y); if (d < 7) return;
        if (!finger1.moved) { finger1.moved = true; hold1(e.pointerId); } if (state === 'tower' && ready && d > 40) fall(); setOff(); return;
      }
      if (!drag || drag.pointer !== e.pointerId || state !== 'idle') return;
      const dx = q[0] - drag.x, dy = q[1] - drag.y, f = folk[drag.id], h = homes[drag.id];
      if (!drag.on) {                                              // it has not been picked up yet: this finger is walking the giants
        if (Math.hypot(dx, dy) < 9) return;
        f.btn.dataset.moved = '1'; api.after(400, () => { delete f.btn.dataset.moved; }); drag = null;
        finger1 = { pointer: e.pointerId, dy: 0, x: q[0], y: q[1], at: onScreen(e), moved: true }; hold1(e.pointerId); setOff(); return;
      }
      const i = order.indexOf(drag.id), p = plotAt(i), pt = doorOf(drag.id);
      g.put(h, p.x + dx, p.y + dy - 11, g.hw); f.x = pt[0] + dx; f.y = pt[1] + dy - 14; show(f);
      let best = -1, far = g.cw * .75; g.plot.forEach((o, k) => { const d = Math.hypot(o.c * g.cw + g.cw / 2 - q[0], o.y - 26 - q[1]); if (d < far) { far = d; best = k; } }); drag.to = best;
      spot.classList.toggle('on', best >= 0 && best !== i);
      if (best >= 0) { const o = g.plot[best]; spot.style.width = `${g.cw * .94}px`; spot.style.height = `${g.rh * .5}px`; spot.style.transform = `translate(${o.c * g.cw + g.cw * .03}px, ${o.y - g.rh * .28}px)`; }
    };
    function up(e) {
      if (finger1 && finger1.pointer === e.pointerId) { const tapped = !finger1.moved && finger1.on; if (finger1.moved && state === 'walk') goal = under(finger1); finger1 = null; still = 0; if (tapped && state === 'idle') { giants.forEach((f) => W.make('dance', inner(f), f !== giants[0])); finger('go', 900); } return; }
      if (!drag || drag.pointer !== e.pointerId) return;
      const { id, on, to = -1 } = drag; drag = null; marks(); if (!on) { if (e.type === 'pointerup' && e.target.closest('.town-h')) knock(id); return; }
      const f = folk[id], h = homes[id], i = order.indexOf(id); spot.classList.remove('on'); h.classList.remove('town-held'); f.el.classList.remove('town-held'); api.after(80, () => { delete f.btn.dataset.moved; });
      const other = to >= 0 && to !== i && e.type === 'pointerup' ? order[to] : null, was = [h, f.el, ...(other ? [homes[other], folk[other].el] : [])].map((x) => [x, x.style.transform]);
      if (other) { order[i] = other; order[to] = id; api.set('plots', order.slice()); hinted = 1; }
      homesIn(); was.forEach(([x, from], k) => act(x, [{ transform: from }, { transform: `${x.style.transform} scale(1.1, .82)`, offset: .75 }, { transform: x.style.transform }], k < 2 ? 260 : 380)); N(150, .16, .14, 'sine', .2, 80);
      const [px, py] = doorOf(id); for (let k = 0; k < 4; k++) toss(BIT.puff, px - g.cw * .3 + k * 14, py, { dx: (k - 1.500) * 12, up: 8, down: 0, size: 20, ms: 460, hold: 170, spin: 0 });
      link(id);
    }
    // On the window: a finger's end is never lost. Not lostpointercapture: a finger that slides off a house changes hands without going up
    const HEAR = [['pointermove', move], ['pointerup', up], ['pointercancel', up]]; HEAR.forEach(([k, fn]) => window.addEventListener(k, fn));
    // Knock, knock: the house answers, and so does who lives there. An empty plot: its shadow jumps
    function knock(id) { const d = homes[id].firstElementChild; act(d, [{ transform: 'none' }, { transform: 'scale(1.1, .86)' }, { transform: 'scale(.95, 1.08)' }, { transform: 'none' }], 380); [0, .13].forEach((t) => N(api.levels[id] ? 240 : 150, t, .06, 'square', .08)); jump(folk[id]); if (mine(id)) { hello(id, folk[id]); think(id); } }

    // ---------- A finger shows it: the giants along the street, until she has done it ----------
    let shown = null;
    function hand() { if (shown) { const x = shown; shown = null; if (x.off) x.off(); x.remove(); } }
    // The house of somebody whose friend lives far away goes up under the finger and over to their friend's side, and back
    let hinted = api.get('plots', null) ? 1 : 0;
    function moving() {
      const id = ids.find((x) => { const o = rules.partner(x); return mine(x) && o && mine(o) && !near(x, o); }); if (!id || calm) return false;
      const j = order.indexOf(rules.partner(id)), i = order.indexOf(id), near2 = g.plot.map((_, k) => k).filter((k) => k !== i && rules.next(k, j, g.side)).sort((a, b) => Math.hypot(g.plot[a].x - g.plot[i].x, g.plot[a].y - g.plot[i].y) - Math.hypot(g.plot[b].x - g.plot[i].x, g.plot[b].y - g.plot[i].y));
      const p = plotAt(i), to = plotAt(near2[0]), dx = to.x - p.x, dy = to.y - p.y, ms = 3600, t = (x, y, s = 1) => ({ transform: `translate(${f1(p.x - 10 + x)}px, ${f1(p.y - g.hw * .4 + y)}px) scale(${s})` });
      shown = add('town-hand', '👆', 'i'); marks(id); const h = homes[id], f = folk[id], hand1 = shown, was = [h.style.zIndex, f.el.style.zIndex]; h.style.zIndex = f.el.style.zIndex = 880;
      const run = shown.animate([{ ...t(0, 26), opacity: 0 }, { ...t(0, 0), opacity: 1, offset: .1 }, { ...t(0, 0, .8), offset: .16 }, { ...t(0, 0, .8), offset: .3 }, { ...t(dx, dy, .8), offset: .62 }, { ...t(dx, dy, .8), offset: .7 }, { ...t(0, 0, .8), opacity: 1, offset: .92 }, { ...t(0, 0), opacity: 0 }], { duration: ms, easing: 'ease-in-out' });
      const go = [h, f.el].map((e) => e.animate([{ translate: '0 0' }, { translate: '0 0', offset: .2 }, { translate: '0 -14px', offset: .3 }, { translate: `${f1(dx)}px ${f1(dy - 14)}px`, offset: .62 }, { translate: `${f1(dx)}px ${f1(dy - 14)}px`, offset: .7 }, { translate: '0 -14px', offset: .92 }, { translate: '0 0' }], { duration: ms, easing: 'ease-in-out' }));
      const off = () => { go.forEach((a) => a.cancel()); [h.style.zIndex, f.el.style.zIndex] = was; if (!drag) marks(); if (shown === hand1) shown = null; hand1.remove(); };
      shown.off = off; run.onfinish = off; return true;
    }
    function finger(why, wait = 0) {
      api.after(wait, () => {
        if (shown || state !== 'idle' || !g || finger1 || drag) return;
        if (why === 'move') { if (!hinted && moving()) hinted = 1; return; }
        shown = add('town-hand', '👆', 'i'); const f = giants[0], p = (x, y) => ({ transform: `translate(${f1(x - 14)}px, ${f1(y)}px)` }), a = p(f.x, f.y - 22), k = g.side ? g.vx[3] : g.vx[2], b = p(k, f.y - 22), c = p(k, g.sy[g.side ? 1 : 1] - 14); shown.style.transform = a.transform;
        const run = act(shown, [{ ...a, opacity: 0 }, { ...a, opacity: 1, offset: .12 }, { ...b, opacity: 1, offset: .35 }, { ...c, opacity: 1, offset: .85 }, { ...c, opacity: 0 }], 2300, { iterations: why === 'go' ? 1 : 3 }); if (run) run.onfinish = hand; else api.after(2500, hand);
      });
    }

    // ---------- The clock ----------
    let raf = 0, last = 0, alive = 0;
    const busy = () => state === 'walk' || (cam.z !== 1 && state !== 'gone');
    function run(t) { raf = 0; if (t - alive > 260 || document.hidden || !busy()) return; const dt = Math.min(48, Math.max(0, t - last)); last = t; if (state === 'walk') frame(dt); aim(dt); if (busy()) raf = requestAnimationFrame(run); }
    api.every(90, () => { alive = performance.now(); if (!raf && busy()) { last = alive; raf = requestAnimationFrame(run); } });
    layout();
    const watch = new ResizeObserver(() => { if (!g || (g.w === box.clientWidth && g.h === box.clientHeight)) return; steps.forEach(clearTimeout); if (state !== 'idle') { state = 'idle'; finger1 = null; } layout(); home(); });
    watch.observe(stage);
    if (!api.get('walked', 0)) { api.after(1500, () => { if (state === 'idle' && ids.some((id) => api.levels[id])) api.say(T.go); }); finger('first', 1300); }
    let quiet = 0, turns = 0; api.every(1000, () => { quiet = state === 'idle' && !drag && !finger1 ? quiet + 1 : 0; if (quiet === 14) { finger(++turns % 2 ? 'go' : 'move'); quiet = -30; } });
    own.look = () => ({ state, order: [...order], line: line.map((f) => f.id), head: [...head], start: [...g.start], paved: paved.size, bloom: bloom.length, doors: Object.fromEntries(ids.map((id) => [id, doorOf(id)])), sy: g.sy, vx: g.vx, giant: [giants[0].x, giants[0].y - giants[0].h / 2], pets: Object.fromEntries(pets.map((id) => [id, folk[id].home])), done: [...done], last: own.last, seen: { ...V, z: cam.z } });

    return {
      // The newcomer's house goes up before her eyes, and they are at the door
      arrive(id) {
        if (state !== 'idle') { steps.forEach(clearTimeout); home(); }
        const el = api.paint(folk[id].btn), h = homes[id]; build(id); lamps();
        [0, .16, .32, .5].forEach((t, i) => N(200 + i * 40, t, .06, 'square', .09, 120));
        act(h.firstElementChild, [{ transform: 'scale(1, 0)' }, { transform: 'scale(1.15, .3)', offset: .2 }, { transform: 'scale(.92, .5)', offset: .35 }, { transform: 'scale(1.12, .66)', offset: .5 }, { transform: 'scale(.92, 1.16)', offset: .72 }, { transform: 'scale(1.08, .92)', offset: .86 }, { transform: 'none' }], 1000);
        const p = plotAt(order.indexOf(id)); for (let k = 0; k < 6; k++) toss(BIT.puff, p.x - 36 + k * 14, p.y, { dx: (k - 2.500) * 10, up: 14, down: 0, size: 24, ms: 700, hold: k * 60, spin: 0 });
        link(id); api.after(2600, () => { if (state === 'idle' && g) hello(id, folk[id]); }); api.after(4200, () => finger('go'));
        return el;
      },
      destroy() { cancelAnimationFrame(raf); raf = -1; watch.disconnect(); HEAR.forEach(([k, fn]) => window.removeEventListener(k, fn)); steps.forEach(clearTimeout); state = 'gone'; },
    };
  });
})();
