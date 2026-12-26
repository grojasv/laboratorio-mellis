// The scene of detective: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in detective.js.
// One toy, hide and seek in a house cut open. The house is one drawing with a camera over it: the whole of it to see everybody, and
// near to look with the torch. Every animal has its own thing to hide in, and takes it along: a new prize is a new way of hiding.
//   rest   everybody in the house, out of their thing: taps are the island's (a trick, a trip)
//   seek   they run and hide, the lights go out, and she looks for them; whoever she finds joins the line, and at the end, the slide
//   hide   she drags them where she wants and hands the torch to her sister or to the owl
//   owl    the owl looks and she watches; an animal she touches runs to another place in the dark
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const M = window.Mellis || Mellis, W = M.world;
  const DEF = W.def('detective'), { ink, P, S, C, O, R, G, star, WHO } = DEF.own;
  const T = {
    count: L('Un, dos, tres… Ja venim!', 'Uno, dos, tres… ¡Allá vamos!', 'One, two, three… Here we come!'),
    all: L('Els heu trobat tots! Cap al tobogan!', '¡Los habéis encontrado a todos! ¡Al tobogán!', 'You\'ve found them all! Down the slide!'),
    hide: L('Amagau-los on vulgueu!', '¡Escondedlos donde queráis!', 'Hide them wherever you like!'),
    sister: L('Ara els cerca la teva germana!', '¡Ahora los busca tu hermana!', 'Now it\'s your sister\'s turn to look!'),
    owl: L("Els cerca n'Òliba! Tocau-los i fugiran!", '¡Los busca la lechuza! ¡Tocadlos y se escaparán!', 'The owl is looking! Tap them and they\'ll run away!'),
    lost: L('Uhu! Em rendesc!', '¡Uhu! ¡Me rindo!', 'Twit-twoo! I give up!'),
  };
  const white = '#fffdf5', wood = '#b9743f', wood2 = '#8f5531', cream = '#fff4d8', red = '#ff5f6d', sun = '#ffcc51', blue = '#73bdff', mint = '#50dbc5', violet = '#aa8bff', green = '#7fd66f', leaf = '#4fae68', hole = '#3d2f45';
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const flip = (s, w = 120) => s + G(`translate(${w} 0) scale(-1 1)`, s);
  const art = (s, box = '0 0 120 130') => `<svg viewBox="${box}" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
  const fur = (id) => WHO[id].fur, tip = (id, t) => G(t, WHO[id].ear);
  const wag = (s, x, y) => `<g class="dh-wag" style="transform-origin:${x}px ${y}px">${s}</g>`;

  // ---------- Their things: b behind, t what sticks out while it hides, f in front (120 × 130, the floor at 130) ----------
  // eye: where the two eyes shine in the dark, [x, y, how far apart]. out: how far it stands from its thing when it is out, [x, y]
  const HIDE = {
    // a sheet of the same wallpaper, held with two paws
    fox: { eye: [60, 44, 12], t: wag(P('M96 112Q128 116 124 84Q120 70 110 78Q110 94 94 96Z', '#f17a3c') + P('M124 84Q120 70 110 78L112 86Q120 92 125 90Z', cream, 0), 96, 108) + O(46, 126, 10, 5, '#f17a3c') + O(76, 126, 10, 5, '#f17a3c'), f: `<path d="M12 14H108V120Q98 114 88 120T68 120T48 120T28 120T12 120Z" style="fill:var(--wall)" stroke="${ink}" stroke-width="4"/>` + `<path d="M28 16V117M52 16V119M76 16V118M96 16V117" fill="none" style="stroke:var(--wall2)" stroke-width="8"/>` + C(14, 18, 8, '#f17a3c') + C(106, 18, 8, '#f17a3c') },
    panda: { high: 1, eye: [60, 45, 11], b: '', t: '', f: R(12, 6, 96, 96, 6, '#e2a63d') + R(22, 16, 76, 76, 3, '#7fb3a6') + P('M28 92Q30 70 60 70T92 92Z', '#6b3f63', 3) + P('M40 34Q38 14 60 14T80 34Q92 74 76 72H44Q28 74 40 34Z', '#4a2f3a', 3) + O(60, 47, 17, 21, '#ffd9b8', 3) + P('M50 59Q60 66 70 59', 'none', 3) + S('M58 47L56 54H61', ink, 2.4) + `<g class="dh-look">${O(52, 44, 5, 4.4, '#fff', 2.4) + O(68, 44, 5, 4.4, '#fff', 2.4) + C(53, 44, 2.4, ink, 0) + C(69, 44, 2.4, ink, 0)}</g>` },
    // under the rug, with hiccups
    dog: { eye: [60, 96, 12], hic: 1, t: wag(S('M98 118Q116 112 114 94', ink, 14) + S('M98 118Q116 112 114 94', '#f3c98f', 6), 98, 118) + O(14, 120, 12, 8, '#f3c98f') + O(7, 118, 5, 4, ink, 0), f: P('M4 128Q22 122 28 98Q38 74 60 74T92 98Q98 122 116 128Z', '#d9534f') + S('M22 118Q36 126 60 126T98 118M31 100Q42 108 60 108T89 100M42 84Q50 90 60 90T78 84', sun, 5) + many(7, (i) => S(`M${8 + i * 17} 128V134`, ink, 3)) },
    deer: { eye: [60, 40, 10], b: S('M60 26V122M38 126L60 114L82 126', ink, 11) + S('M60 26V122M38 126L60 114L82 126', wood, 5), t: O(48, 125, 7, 5, '#6b4a3c') + O(72, 125, 7, 5, '#6b4a3c'), f: flip(S('M52 26Q34 18 36 0M38 12L22 8', ink, 10) + S('M52 26Q34 18 36 0M38 12L22 8', '#b97a4e', 4)) + P('M36 38Q60 26 84 38L92 118Q60 126 28 118Z', '#5b8def') + S('M60 36V120', ink, 3) + flip(P('M36 40Q18 52 20 86L32 88Z', '#4a78d8')) + P('M34 32Q36 14 60 14T86 32Q94 34 98 38H22Q26 34 34 32Z', '#8a5a3c') + S('M36 30H84', red, 4) + P('M80 40Q98 52 90 82L80 80Q86 58 74 46Z', sun, 3) },
    // a magician's hat, bottom up
    rabbit: { eye: [60, 48, 11], b: O(60, 50, 50, 12, ink, 0), t: wag(G('translate(8 34)', tip('rabbit', '')) + G('translate(112 34) scale(-1 1)', tip('rabbit', '')), 60, 60), f: P('M22 52L30 126H90L98 52Q60 72 22 52Z', '#4a4052') + P('M26 104L28 120H92L94 104Z', red, 3) + P('M8 50Q10 66 60 66T112 50Q100 60 60 60T8 50Z', '#6a5a7c') + star(60, 86, 9, sun, 2.6) },
    frog: { eye: [60, 34, 9], t: '', f: P('M26 126V22L60 2L94 22V126Z', wood) + R(20, 118, 80, 10, 3, wood2) + C(60, 36, 24, cream) + many(12, (i) => G(`rotate(${i * 30} 60 36)`, S('M60 16V19', ink, 2.6))) + C(50, 32, 8, '#91cd66', 3) + C(70, 32, 8, '#91cd66', 3) + `<g class="dh-look">${C(51, 32, 3.4, ink, 0) + C(71, 32, 3.4, ink, 0)}</g>` + S('M50 46Q60 52 70 46', ink, 3) + R(40, 68, 40, 44, 4, hole, 3) + wag(S('M60 66V94', ink, 8) + S('M60 66V94', '#ff7899', 4) + C(60, 98, 8, '#ff7899', 3), 60, 66) },
    cat: { eye: [60, 66, 12], zzz: 1, b: O(60, 74, 50, 13, hole), t: wag(S('M96 78Q118 60 100 38', ink, 15) + S('M96 78Q118 60 100 38', '#f7c693', 7), 96, 78) + P('M30 74L26 50L44 60ZM78 60L94 48L90 74Z', '#f7c693'), f: P('M10 76Q60 98 110 76L102 122Q60 132 18 122Z', '#e0a45c') + S('M14 92Q60 112 106 92M16 107Q60 124 104 107M34 84L38 126M60 90V128M86 84L82 126', '#a8683c', 3.4) + P('M52 74Q70 66 92 80L90 96Q72 84 54 90Z', '#8fc7ff', 3) },
    tiger: { eye: [60, 58, 12], t: wag(S('M100 84Q118 72 112 48', ink, 15) + S('M100 84Q118 72 112 48', '#ffac37', 8) + S('M110 62L117 60', ink, 4), 100, 84) + C(40, 50, 9, hole) + C(78, 50, 9, hole), f: P('M6 78H114Q112 120 84 120H36Q8 120 6 78Z', white) + S('M30 120L26 128M90 120L94 128', ink, 6) + [[18, 72, 13], [36, 64, 15], [58, 62, 17], [80, 66, 14], [100, 73, 12]].map(([x, y, q]) => C(x, y, q, '#eaf8ff', 3)).join('') + R(4, 74, 112, 10, 5, white) + G('rotate(12 24 40)', R(16, 32, 16, 16, 2, '#bfeaff', 3)) + G('rotate(-9 92 24)', R(86, 18, 12, 12, 2, '#ffd3ea', 3)) },
    // the mane is the flower
    lion: { eye: [60, 42, 11], t: '', b: S('M60 60V104', ink, 11) + S('M60 60V104', leaf, 5), f: P('M60 92Q34 70 20 86Q34 104 60 96ZM60 92Q86 70 100 86Q86 104 60 96Z', leaf) + wag(many(12, (i) => G(`rotate(${i * 30} 60 42)`, O(60, 14, 9, 15, i % 2 ? '#ffd23f' : '#ffb03b', 3))) + C(60, 42, 23, '#8a4a32') + many(9, (i) => C(46 + i % 3 * 14, 32 + Math.floor(i / 3) * 10, 1.8, '#5d2f22', 0)) + P('M55 50H65L60 56Z', ink, 0) + S('M50 58Q55 62 60 57Q65 62 70 58', ink, 2.8), 60, 90), g: P('M32 98H88L82 128H38Z', '#e0714f') + R(28, 92, 64, 11, 4, '#f08a63') },
    hedgehog: { eye: [60, 64, 11], t: O(44, 100, 9, 5, '#efbe89') + O(76, 100, 9, 5, '#efbe89'), f: P('M28 98Q18 30 60 28T92 98Z', '#5bb573') + S('M44 42Q36 66 42 94M60 32V94M76 42Q84 66 78 94', '#3f8f58', 3.4) + many(13, (i) => { const a = Math.PI * (1.08 + i * .07), x = 60 + 38 * Math.cos(a), y = 68 + 42 * Math.sin(a); return S(`M${x.toFixed(0)} ${y.toFixed(0)}l${(9 * Math.cos(a)).toFixed(0)} ${(9 * Math.sin(a)).toFixed(0)}`, ink, 3.4); }) + O(60, 74, 5, 4, ink, 0) + wag(many(5, (i) => G(`rotate(${i * 72} 60 24)`, O(60, 15, 6, 8, '#ff7fb0', 3))) + C(60, 24, 5, sun, 3), 60, 30) + P('M30 98H90L82 128H38Z', '#d98f4e') + R(25, 92, 70, 11, 4, '#eda75f') },
    // upside down from the lamp
    monkey: { high: 1, eye: [60, 62, 10], b: S('M60 -40V20', ink, 5), t: wag(S('M66 40Q92 60 76 86Q62 98 60 82', ink, 13) + S('M66 40Q92 60 76 86Q62 98 60 82', '#9a573d', 5.6), 66, 40) + O(44, 44, 9, 6, '#9a573d') + O(66, 44, 9, 6, '#9a573d'), f: P('M8 44Q14 10 60 10T112 44Q86 52 60 48T8 44Z', '#58b7a8') + S('M20 38Q40 28 60 28T100 38', '#fff', 3.4) + [24, 60, 96].map((x) => C(x, 53, 7, '#ffe27a', 3)).join('') },
    mouse: { eye: [60, 40, 9], t: wag(S('M94 82Q124 84 114 104', ink, 9) + S('M94 82Q124 84 114 104', '#c98a9c', 4), 94, 82), b: R(16, 38, 88, 86, 5, wood), f: S('M24 124V130M96 124V130', ink, 7) + R(22, 70, 76, 23, 4, '#d9945a') + R(22, 97, 76, 23, 4, '#d9945a') + P('M22 48Q22 28 38 32Q48 34 48 50ZM98 48Q98 28 82 32Q72 34 72 50Z', '#a69ab8') + R(12, 46, 96, 23, 4, '#eda75f') + C(60, 58, 4, sun, 3) + C(60, 82, 4, sun, 3) + C(60, 109, 4, sun, 3) + many(4, (i) => C(34 + i * 8, 42 - i % 2 * 5, 4, [red, blue, green, violet][i], 2.4)) },
    // a trunk that throws paper planes
    cow: { eye: [60, 66, 13], plane: 1, b: P('M12 74L6 46Q60 22 114 46L108 74Z', '#7a4b8f') + S('M10 56Q60 32 110 56', sun, 5), t: flip(P('M34 76Q22 62 28 48Q34 62 48 66Z', '#fcc46b')) + P('M22 78Q10 70 4 80Q10 92 26 88Z', '#4a4052') + P('M98 78Q110 70 116 80Q110 92 94 88Z', '#4a4052'), f: R(8, 74, 104, 52, 6, '#9a5fb0') + S('M30 76V124M90 76V124', sun, 7) + S('M30 76V124M90 76V124', ink, 0) + R(48, 70, 24, 22, 4, sun) + S('M60 79V84', ink, 4) },
    // one more cuddly toy on the shelf
    koala: { high: 1, eye: [60, 58, 11], t: '', f: C(24, 66, 15, '#ffb3d1') + C(13, 52, 7, '#ffb3d1', 3) + C(35, 52, 7, '#ffb3d1', 3) + S('M19 64h.1M29 64h.1', ink, 5) + S('M20 72Q24 76 28 72', ink, 2.6) + C(96, 66, 15, '#bfe08a') + P('M86 54L84 36L95 51ZM98 51L108 36L107 54Z', '#bfe08a', 3) + S('M91 64h.1M101 64h.1', ink, 5) + S('M92 72Q96 76 100 72', ink, 2.6) + wag(C(38, 44, 11, '#8e9eb1') + C(82, 44, 11, '#8e9eb1') + O(60, 56, 24, 22, '#a8b8c5') + S('M46 50L54 58M54 50L46 58', ink, 3.4) + C(70, 54, 5, '#5b8def', 2.6) + O(60, 62, 5, 7, ink, 0) + P('M46 78L60 72L74 78L72 88L60 82L48 88Z', red, 3), 60, 82) + R(4, 82, 112, 10, 3, wood) + S('M20 92V102M100 92V102', ink, 6) },
    pig: { eye: [60, 56, 14], b: P('M12 126V60Q12 26 60 26T108 60V126Z', '#6f9e8a') + R(4, 74, 20, 52, 9, '#5b8a77') + R(96, 74, 20, 52, 9, '#5b8a77'), t: P('M34 44Q18 28 16 46Q22 58 38 56ZM86 44Q102 28 104 46Q98 58 82 56Z', '#ffa3a7') + O(46, 122, 10, 6, '#ffacac') + O(74, 122, 10, 6, '#ffacac'), f: P('M16 46L60 52L104 46V104L60 110L16 104Z', white) + S('M60 52V110M26 92L50 95M26 100L50 103M70 95L94 92M70 103L94 100M26 58L94 58', ink, 2.8) + C(44, 74, 8, hole, 3) + C(76, 74, 8, hole, 3) + `<g class="dh-look">${C(45, 74, 3.4, '#fff', 0) + C(77, 74, 3.4, '#fff', 0)}</g>` + O(60, 88, 11, 8, '#ff8389', 3) + S('M56 88h.1M64 88h.1', '#7c3d53', 5) + C(14, 78, 8, '#ffacac') + C(106, 78, 8, '#ffacac') },
    otter: { eye: [60, 46, 11], drum: 1, b: O(60, 44, 34, 10, hole), t: wag(S('M38 46L22 14', ink, 9) + S('M38 46L22 14', sun, 4) + C(22, 12, 6, sun, 3), 38, 46) + wag(S('M82 46L98 14', ink, 9) + S('M82 46L98 14', sun, 4) + C(98, 12, 6, sun, 3), 82, 46), f: P('M26 46Q60 60 94 46Q108 84 92 124Q60 132 28 124Q12 84 26 46Z', wood) + S('M46 54Q38 86 46 126M74 54Q82 86 74 126', wood2, 3.4) + S('M20 70Q60 84 100 70M20 104Q60 118 100 104', ink, 10) + S('M20 70Q60 84 100 70M20 104Q60 118 100 104', '#9fb2c8', 4.4) },
    wolf: { eye: [60, 44, 11], t: wag(P('M92 112Q126 118 120 92Q112 82 106 92Q104 102 90 102Z', '#8392ac'), 92, 110), f: P('M20 44Q18 6 60 6T100 44L110 120Q100 128 90 120T70 122T50 122T30 121T10 120Z', '#f4f6ff') + P('M30 14L28 -4L44 8ZM76 8L92 -4L90 14Z', '#f4f6ff') + P('M34 14Q60 2 86 14L88 24Q60 12 32 24Z', '#f4f6ff', 0) + O(48, 44, 7, 10, hole, 3) + O(72, 44, 7, 10, hole, 3) + `<g class="dh-look">${C(49, 46, 3.4, '#fff', 0) + C(73, 46, 3.4, '#fff', 0)}</g>` + O(60, 64, 8, 5, '#d3d8ee', 3) + S('M40 84Q38 100 42 114M78 84Q82 100 78 114', '#cfd5ec', 4) },
    // it pulls the same face over and over, on the wrong side of the mirror
    seal: { eye: [60, 48, 11], t: '', b: S('M34 126L46 100M86 126L74 100', ink, 9), f: O(60, 58, 44, 54, '#d98fb8') + O(60, 58, 35, 45, '#c9f0ff', 3) + wag(P('M34 88Q30 34 60 34T86 88Q74 102 60 102T34 88Z', '#cfdde6', 3) + O(60, 70, 15, 9, white, 0) + O(60, 65, 5, 4, ink, 0) + `<g class="dh-look">${C(49, 56, 4.6, ink, 0) + C(71, 56, 4.6, ink, 0)}</g>` + O(60, 78, 5, 6, '#a8324f', 2.6), 60, 100) + S('M34 34L46 22M33 46L56 24', '#fff', 5) },
    raccoon: { eye: [60, 62, 12], t: wag(P('M88 122Q124 128 120 94Q112 82 104 94Q104 108 88 110Z', '#93959c') + S('M108 90L119 96M105 104L118 108', '#4a4052', 6), 90, 118) + O(46, 124, 10, 5, '#93959c') + O(70, 124, 10, 5, '#93959c'), f: P('M4 100Q4 26 60 26T116 100Q102 90 88 100Q74 90 60 100Q46 90 32 100Q18 90 4 100Z', red) + P('M32 100Q34 44 60 26Q86 44 88 100Q74 90 60 100Q46 90 32 100Z', white) + S('M60 26V14', ink, 6) + S('M60 28V98', ink, 3) + S('M16 70Q22 48 38 38', '#ffc2c8', 5) },
    // a lamp with furry legs
    bear: { eye: [60, 78, 12], b: '', t: P('M40 70H80L84 116Q60 124 36 116Z', '#bd784c') + O(46, 124, 12, 6, '#bd784c') + O(74, 124, 12, 6, '#bd784c') + O(60, 96, 14, 14, '#ffcd8b', 0), f: P('M34 10H86L112 72Q60 84 8 72Z', '#ff9f45') + S('M20 58Q60 68 100 58', '#ffe27a', 6) + S('M50 14L38 70M70 14L82 70', '#d97a26', 3) + S('M88 76V98', ink, 3) + C(88, 101, 5, sun, 3) + S('M60 10V2', ink, 7) },
    // too big for any house: he looks in through a window that he brings
    bru: { high: 1, eye: [60, 44, 18], big: 1, t: '', f: R(6, 2, 108, 100, 6, white) + R(16, 12, 88, 80, 3, '#33407e', 3) + star(28, 24, 4, '#fff6c4', 0, 4) + star(94, 32, 4, '#fff6c4', 0, 4) + P('M24 92Q20 40 60 40T96 92Z', '#f3bd8f', 3) + P('M22 44Q26 12 60 12T98 44Q60 26 22 44Z', '#4a78d8', 3) + P('M24 92Q24 72 44 76Q54 66 60 72Q66 66 76 76Q96 72 96 92Z', '#b0682f', 3) + O(60, 66, 8, 6, '#e8a070', 3) + `<g class="dh-look">${O(46, 54, 8, 8, '#fff', 3) + O(74, 54, 8, 8, '#fff', 3) + C(48, 55, 4, ink, 0) + C(76, 55, 4, ink, 0)}</g>` + P('M16 12H36Q34 50 16 66ZM104 12H84Q86 50 104 66Z', '#ff8a8a', 3) + R(0, 94, 120, 11, 4, wood) },
    guspira: { high: 1, eye: [60, 50, 9], glow: 1, b: S('M24 -40V22M60 -40V22M96 -40V22', ink, 3), t: '', f: star(20, 40, 18, sun, 3.4) + star(100, 40, 18, mint, 3.4) + wag(star(60, 50, 34, '#ff9dc8', 4, 6) + `<g class="dh-look">${C(51, 48, 3.6, ink, 0) + C(69, 48, 3.6, ink, 0)}</g>` + S('M54 58Q60 63 66 58', ink, 3) + S('M36 68Q60 80 84 68', leaf, 7), 60, 14) },
    gota: { eye: [60, 56, 12], t: '', f: S('M20 124V130M100 124V130', ink, 8) + R(6, 104, 108, 22, 4, wood) + R(10, 30, 100, 76, 8, '#c9f0ff') + P('M13 48Q25 40 37 48T61 48T85 48T107 48V98Q107 103 101 103H19Q13 103 13 98Z', '#6fd0ff', 0) + S('M26 102Q18 86 28 72M34 102Q40 90 34 80', leaf, 5) + wag(P('M44 64L26 52L32 70L25 84ZM76 64L94 52L88 70L95 84Z', '#ff9d6b', 3) + O(60, 68, 22, 21, '#4fc79a') + O(60, 78, 12, 6, '#d9f6ff', 0) + `<g class="dh-look">${C(51, 64, 4.4, ink, 0) + C(69, 64, 4.4, ink, 0)}</g>`, 60, 100) + P('M88 92L98 86V98ZM78 86Q90 82 90 92T78 96Q72 91 78 86Z', '#ff9f45', 2.6) + S('M20 40V60', '#fff', 5) },
  };
  // Before the first prize, the owl hides: there is always somebody to look for
  HIDE.owl = { eye: [60, 62, 13], b: P('M20 66L60 54L100 66L60 78Z', hole, 3), t: wag(P('M34 72L30 40Q44 42 50 52H70Q76 42 90 40L86 72Z', '#a8683c'), 60, 72), f: P('M20 66L60 78L100 66V116L60 128L20 116Z', '#d9a05e') + S('M60 78V128', ink, 3.4) + P('M20 66L6 52L46 62L60 78ZM100 66L114 52L74 62L60 78Z', '#eab97a') };
  // A box with nobody inside, where a prize has not come yet. What comes out of it
  const BOX = P('M20 66L60 78L100 66V116L60 128L20 116Z', '#d9a05e') + S('M60 78V128', ink, 3.4) + P('M20 66L6 52L46 62L60 78ZM100 66L114 52L74 62L60 78Z', '#eab97a') + P('M20 66L60 54L100 66L60 78Z', hole, 3);
  const INSIDE = ['🧦', '🦋', '🧹', '🥕', '🐌', '🎈', '🧀', '🪀'];

  // ---------- The rooms: walls, floor, and two things in each one that answer a finger, over everybody's head ----------
  const stripes = (c) => many(9, (i) => `<path d="M${18 + i * 38} 0V400" stroke="${c}" stroke-width="13"/>`), dots = (c) => many(40, (i) => C(20 + i % 8 * 43 + (Math.floor(i / 8) % 2) * 20, 14 + Math.floor(i / 8) * 40, 4.5, c, 0));
  const tiles = (c) => `<path d="${many(9, (i) => `M${i * 42 + 2} 0V400`)}${many(8, (i) => `M0 ${i * 42 + 4}H340`)}" stroke="${c}" stroke-width="3"/>`, stones = (c) => many(20, (i) => R(8 + i % 5 * 68 + (Math.floor(i / 5) % 2) * 26, 8 + Math.floor(i / 5) * 42, 46, 24, 9, c, 0));
  const hang = (s) => S('M50 -6V14', ink, 3) + s;
  const THING = {
    // the board of the cases: its red threads twang
    board: [R(8, 8, 84, 60, 4, '#c18a52') + R(16, 18, 20, 22, 1, white, 2.6) + R(64, 16, 20, 22, 1, white, 2.6) + R(42, 42, 20, 20, 1, white, 2.6) + S('M26 20L74 18L52 44L26 20', red, 3) + O(26, 31, 5, 6, '#f17a3c', 0) + O(74, 29, 5, 6, '#a69ab8', 0) + S('M47 52H57', ink, 3), 'twang', ['❗', '❓', '🧵']],
    phone: [R(6, 56, 88, 9, 3, wood) + P('M22 56Q24 34 50 34T78 56Z', red) + P('M14 32Q14 18 50 18T86 32Q84 40 74 38L70 30H30L26 38Q16 40 14 32Z', '#d9434f') + C(50, 47, 8, cream, 3), 'ring', ['☎️', '♪']],
    flasks: [R(4, 60, 92, 9, 3, wood) + P('M20 20H34V34L46 58H8L20 34Z', '#d5f4ff') + P('M14 48H40L46 58H8Z', green, 0) + P('M58 30A17 17 0 1 0 74 30V16H58Z', '#d5f4ff') + P('M49 46H83A17 17 0 0 1 49 46Z', '#ff8fc4', 0), 'bubble', ['🫧', '💚', '💗']],
    scope: [R(4, 60, 92, 9, 3, wood) + P('M30 60Q74 56 70 32', 'none', 7) + S('M36 60H72', ink, 8) + G('rotate(28 48 30)', R(40, 8, 17, 38, 4, '#5a6fd0') + R(43, 0, 11, 10, 2, '#8fa3e8')), 'boing', ['🦠', '👁️']],
    books: [R(4, 62, 92, 9, 3, wood) + many(6, (i) => R(12 + i * 12.5, 24 + (i * 7) % 13, 11, 38 - (i * 7) % 13, 2, [red, blue, sun, violet, leaf, '#ff9f45'][i], 3)), 'knock', ['📕', '📘', '📙']],
    globe: [R(4, 62, 92, 9, 3, wood) + S('M50 62V54M34 62H66', ink, 6) + S('M66 10Q88 32 66 50Q52 60 34 52', ink, 4) + C(50, 30, 21, '#4aa3e0') + P('M38 20Q50 10 54 22Q50 32 40 32ZM58 34Q68 30 66 40Q60 48 56 42Z', green, 2), 'spin', ['✈️', '🐳']],
    hats: [R(6, 14, 88, 9, 4, wood) + S('M24 23V30M54 23V30M80 23V30', ink, 5) + P('M10 42Q12 28 24 28T38 42H42V47H6V42Z', '#4fae68') + P('M44 50L54 26L64 50Z', violet) + P('M68 48Q68 32 80 32T92 48Z', red) + C(80, 30, 4, white, 3), 'boing', ['👒', '🎩', '🧢']],
    bulbs: [R(14, 6, 72, 60, 8, '#ff9dc8') + R(24, 15, 52, 42, 4, '#d5f4ff', 3) + S('M32 40L48 22M36 48L58 24', '#fff', 5) + [[19, 14], [81, 14], [19, 36], [81, 36], [19, 58], [81, 58]].map(([x, y]) => C(x, y, 4.4, '#ffe27a', 2.4)).join(''), 'chime', ['💡', '✨']],
    pans: [S('M4 12H96', ink, 7) + S('M22 12V26M52 12V22M80 12V28', ink, 3) + S('M22 26V40', ink, 7) + C(22, 50, 14, '#6a7a94') + S('M52 22V32', ink, 6) + C(52, 44, 15, '#e0714f') + S('M80 28V38', ink, 6) + C(80, 48, 11, '#58b7a8'), 'clang', ['🍳', '💥']],
    toaster: [R(4, 62, 92, 9, 3, wood) + `<g class="dh-pop">${P('M32 34Q28 16 42 18H58Q72 16 68 34V48H32Z', '#eab97a')}</g>` + P('M18 62V44Q18 34 28 34H72Q82 34 82 44V62Z', '#ff8a8a') + S('M32 42H68', ink, 4) + S('M86 46V54', ink, 6), 'pop', ['🍞', '🧈']],
    duck: [R(4, 62, 92, 9, 3, '#8fc7ea') + P('M22 44Q30 62 54 62T84 44Q74 46 68 48Q68 30 52 30Q36 30 38 46Q28 50 22 44Z', '#ffe14d') + P('M36 40L24 42L36 47Z', '#ff9f45', 3) + C(48, 39, 3, ink, 0), 'squeak', ['🫧', '💦']],
    shower: [S('M50 -6V12', ink, 9) + P('M22 28Q24 12 50 12T78 28Z', '#9fb2c8') + S('M30 38V46M44 40V52M58 38V46M70 40V52', '#5bb5f0', 5), 'rain', ['💧', '💦']],
    spider: [S('M50 -6V34', '#fff', 2.4) + S('M4 0Q14 22 0 40M0 20Q20 18 34 0', '#fff', 2.4) + S('M36 40L22 32M34 48L20 50M66 40L80 32M68 48L82 50', ink, 3.6) + C(50, 46, 16, '#5b4b7a') + O(44, 43, 4, 5, '#fff', 0) + O(56, 43, 4, 5, '#fff', 0) + C(45, 44, 2, ink, 0) + C(55, 44, 2, ink, 0) + S('M45 53Q50 57 55 53', '#fff', 2.6), 'yoyo', ['🕸️']],
    pipes: [S('M-4 22H40Q54 22 54 36V62', ink, 20) + S('M-4 22H40Q54 22 54 36V62', '#8fa3b8', 12) + S('M82 -4V62', ink, 15) + S('M82 -4V62', '#c98a5e', 7) + C(82, 34, 11, red) + S('M75 34H89M82 27V41', '#fff', 3), 'steam', ['💨', '☁️']],
    bell: [R(20, 8, 60, 54, 5, '#ffd9a0') + S('M50 14V22', ink, 5) + P('M30 48Q32 20 50 20T70 48Z', sun) + C(50, 53, 5, red, 3), 'ding', ['🔔', '♪']],
    mail: [R(10, 10, 80, 54, 5, '#5a6fd0') + S('M24 24H76', ink, 7) + P('M34 34H66V54H34Z', white, 3) + S('M34 34L50 46L66 34', ink, 3), 'pop', ['✉️', '💌']],
  };
  const LAMP = art(S('M30 0V12', ink, 4) + P('M12 28Q14 12 30 12T48 28Z', '#ff9f45') + C(30, 31, 5, '#fff3b0', 3), '0 0 60 40');
  const ROOMS = [
    { id: 'office', wall: ['#ffe2b0', '#ffd089'], back: stripes, floor: '#b9743f', high: 1, things: ['board', 'phone'] },
    { id: 'lab', wall: ['#cdf0e0', '#a9dfc9'], back: tiles, floor: '#7f9aa8', high: 1, things: ['flasks', 'scope'] },
    { id: 'library', wall: ['#ded0ff', '#c7b3fb'], back: dots, floor: '#9a6a45', high: 1, things: ['books', 'globe'] },
    { id: 'dressing', wall: ['#ffd3e2', '#ffb7d0'], back: stripes, floor: '#a8577a', high: 1, things: ['hats', 'bulbs'] },
    { id: 'kitchen', wall: ['#fff0a8', '#ffe07a'], back: dots, floor: '#d9744f', high: 1, things: ['pans', 'toaster'] },
    { id: 'bath', wall: ['#c5ecff', '#9fd9f7'], back: tiles, floor: '#5f93c4', things: ['duck', 'shower'] },
    { id: 'cellar', wall: ['#a79bb5', '#b8adc6'], back: stones, floor: '#6b5a72', things: ['spider', 'pipes'] },
    { id: 'hall', wall: ['#ffcdb0', '#ffb48c'], back: stripes, floor: '#8a5a3c', things: ['mail', 'bell'] },
  ];
  // Where everybody lives: [room, column]. The middle of some rooms is high up, on the wall or from the ceiling
  const HOME = { fox: [0, 0], panda: [0, 1], pig: [0, 2], gota: [1, 0], bru: [1, 1], mouse: [1, 2], cat: [2, 0], koala: [2, 1], frog: [2, 2], deer: [3, 0], guspira: [3, 1], rabbit: [3, 2], otter: [4, 0], monkey: [4, 1], lion: [4, 2], tiger: [5, 0], seal: [5, 1], raccoon: [5, 2], cow: [6, 0], wolf: [6, 1], bear: [6, 2], dog: [7, 0], hedgehog: [7, 2], owl: [7, 1] };
  const UP = [[0, 1], [2, 3], [4, 5], [6, 7]], SIDE = [[0, 1, -1], [2, 3, 4], [6, 7, 5]];   // -1: the terrace, which upright is the roof

  const OWL = P('M22 108Q14 64 60 62T98 108Q90 122 60 122T22 108Z', '#8a5a3c') + P('M38 116Q36 82 60 80T82 116Z', '#f0cf9a', 3) + S('M50 92L55 97L60 92L65 97L70 92M50 104L55 109L60 104L65 109L70 104', '#c08a4e', 3) + P('M18 48L12 18Q34 20 44 30Q60 24 76 30Q86 20 108 18L102 48Q108 80 60 82T18 48Z', '#a8683c') + C(42, 52, 17, cream) + C(78, 52, 17, cream) + P('M52 60Q60 54 68 60L60 72Z', sun, 3) + P('M24 32Q26 4 60 4T96 32Q60 18 24 32Z', '#5b8def') + P('M18 34Q60 14 104 34L102 42Q60 24 20 42Z', '#3f6fc8', 3);
  const OPEN = C(43, 53, 7.5, ink, 0) + C(77, 53, 7.5, ink, 0) + C(40, 50, 2.8, '#fff', 0) + C(74, 50, 2.8, '#fff', 0);
  const TORCH = (x, y, k = 1, a = 0) => G(`translate(${x} ${y}) rotate(${a}) scale(${k})`, P('M16 -13L62 -34V34L16 13Z', '#fff3a8', 0) + R(-26, -8, 30, 16, 4, red) + P('M4 -8L16 -14V14L4 8Z', sun) + S('M-16 -3H-8', '#fff', 3));
  const owl = (s) => art(OWL + s);
  const SIGN = {
    seek: owl(OPEN + TORCH(42, 106, .92, -14)),
    hide: art(OWL + S('M32 54Q42 62 52 54M68 54Q78 62 88 54', ink, 4) + P('M20 84Q18 50 42 46Q56 48 54 60Q42 64 40 88Z', '#8a5a3c') + P('M100 84Q102 50 78 46Q64 48 66 60Q78 64 80 88Z', '#8a5a3c')),
    owl: owl(OPEN + TORCH(42, 106, .92, -14)),
    sister: art(P('M24 70Q14 18 60 16T96 70Q104 84 92 90H28Q16 84 24 70Z', '#8a4b32') + C(26, 38, 12, '#8a4b32') + C(94, 38, 12, '#8a4b32') + S('M20 46Q26 50 32 46M88 46Q94 50 100 46', red, 5) + P('M26 122Q28 92 60 92T94 122Z', '#ff7fb0') + O(60, 60, 28, 28, '#ffd9b8') + P('M32 54Q36 30 60 34Q84 30 88 54Q74 50 66 40Q54 54 32 54Z', '#8a4b32', 3) + O(49, 62, 4, 5.4, ink, 0) + O(71, 62, 4, 5.4, ink, 0) + P('M52 72H68Q67 81 60 81T52 72Z', '#a8324f', 3) + TORCH(40, 110, .92, -14)),
  };

  const css = `
  .dh { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
  .dh svg { display: block; overflow: visible; }
  .dh-w { position: absolute; left: 0; top: 0; transform-origin: 0 0; } .dh.near .dh-w { will-change: transform; }
  .dh-garden { position: absolute; left: -900px; right: -900px; height: 700px; background: #7fbf6a; border-top: 5px solid ${ink}; } [data-night="yes"] .dh-garden { background: #28533f; }
  .dh-room { position: absolute; width: 340px; box-sizing: border-box; overflow: hidden; border: 5px solid ${ink}; background: var(--wall); }
  .dh-room > svg { position: absolute; left: 0; top: 0; width: 340px; height: 400px; }
  .dh-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 22px; border-top: 4px solid ${ink}; }
  .dh-dim { position: absolute; inset: 0; background: rgba(24, 18, 60, .2); opacity: 0; } [data-night="yes"] .dh-dim { opacity: 1; }
  .dh-glow { position: absolute; left: 50%; top: -30px; width: 300px; height: 200px; margin-left: -150px; border-radius: 50%; opacity: 0; background: radial-gradient(closest-side, rgba(255, 226, 140, .55), rgba(255, 226, 140, 0)); } [data-night="yes"] .dh-glow { opacity: 1; }
  .dh-blind { position: absolute; inset: 0; background: repeating-linear-gradient(#3a2c3c 0 15px, #4b3a4c 15px 18px); transform: translateY(-102%); transition: transform .5s ease-in; opacity: .8; } [data-night="yes"] .dh-blind { background: #14123a; }
  .dh.dark .dh-blind { transform: none; transition-delay: calc(var(--i) * 130ms); }
  .dh-lamp { position: absolute; left: 50%; top: -2px; width: 60px; margin-left: -30px; }
  .dh-roof { position: absolute; } .dh-roof svg { width: 100%; height: 100%; }
  .dh-th { position: absolute; width: 100px; height: 72px; padding: 0; background: none; line-height: 0; } .dh-th svg { width: 100%; height: 100%; } .dh-th:active { transform: none; }
  .dh-h { position: absolute; width: 120px; height: 130px; margin: -130px 0 0 -60px; scale: var(--k, 1); transform-origin: 50% 100%; }
  .dh-h > svg { position: absolute; inset: 0; pointer-events: none; }
  .dh-c { position: absolute; inset: 0; transform-origin: 50% 100%; } .dh-c svg { position: absolute; inset: 0; width: 100%; height: 100%; } .dh-t { opacity: 0; transition: opacity .2s; }
  .dh-h.in .dh-t { opacity: 1; }
  .dh-a { position: absolute; left: 0; bottom: 0; width: 120px; transform-origin: 50% 100%; z-index: 2; transition: transform .34s cubic-bezier(.4, 1.4, .5, 1), opacity .12s; }
  .dh-h.high .dh-a { bottom: 14px; }
  .dh-h.in .dh-a { transform: translateY(16px) scale(.45); opacity: 0; pointer-events: none; transition: transform .28s ease-in, opacity .1s .2s; }
  .dh-p { width: 100%; padding: 0; background: none; line-height: 0; display: block; } .dh .w-prize { position: relative; display: block; width: 100%; }
  .dh-h.none .dh-c, .dh-guard.none { display: none; } .dh.play .dh-h.none { display: none; }
  .dh-h.off .dh-a { opacity: 0; }
  .dh-h.held { z-index: 400 !important; } .dh-h.held .dh-a { transform: translateY(-34px) scale(1.18); }
  .dh:not(.dark) .dh-h.in .dh-wag, .dh-h.by.in .dh-wag { animation: dh-wag 1.5s ease-in-out infinite; } @keyframes dh-wag { 0%, 50%, 100% { transform: none; } 62%, 86% { transform: rotate(5deg); } 74% { transform: rotate(-6deg); } }
  .dh:not(.dark) .dh-h.in .dh-look, .dh-h.by.in .dh-look { animation: dh-look 3.4s steps(1) infinite; } @keyframes dh-look { 0%, 100% { transform: translateX(-2px); } 40% { transform: translateX(2.4px); } 70% { transform: translate(0, 1.6px); } }
  .dh-h.lit .dh-c { animation: dh-shake .26s linear infinite; } @keyframes dh-shake { 0%, 100% { transform: none; } 25% { transform: rotate(1.4deg); } 75% { transform: rotate(-1.4deg); } }
  .dh-h.hop .dh-c { animation: dh-hop .5s ease-out; } @keyframes dh-hop { 30% { transform: translateY(-20px) rotate(3deg); } 60% { transform: scale(1.08, .88); } }
  .dh-foot { position: absolute; width: 22px; height: 22px; margin: -11px; opacity: 0; transition: opacity .3s; } .dh.dark .dh-foot { opacity: .85; }
  .dh-box { position: absolute; width: 120px; height: 130px; margin: -130px 0 0 -60px; scale: var(--k, 1); transform-origin: 50% 100%; display: none; } .dh.play .dh-box { display: block; }
  .dh-dark { position: absolute; left: 0; top: 0; width: 2400px; height: 2400px; margin: -1200px 0 0 -1200px; pointer-events: none; opacity: 0; transition: opacity .5s; will-change: transform, opacity; }
  .dh.dark .dh-dark { opacity: 1; }
  #corner .c-back::after { content: ''; position: absolute; inset: 0; background: #1d1430; opacity: 0; transition: opacity .8s; } #corner:has(.dh.dark) .c-back::after { opacity: .82; } body:has(.dh.dark) .title { color: #fff !important; }
  .c-bar { transition: background .8s, border-color .8s; } .c-bar > button { transition: opacity .5s, visibility .5s; } #corner:has(.dh.dark) .c-bar { background: rgba(26, 17, 40, .8); border-color: transparent; } #corner:has(.dh.dark) .c-bar > button { opacity: 0; visibility: hidden; }
  .dh-eyes { position: absolute; left: 0; top: 0; transform-origin: 0 0; pointer-events: none; } .dh.near .dh-eyes { will-change: transform; }
  .dh-eye { position: absolute; opacity: 0; transition: opacity .18s; animation: dh-blink 4.2s calc(var(--w) * -1s) infinite; } .dh.dark .dh-eye.on { opacity: 1; }
  .dh-eye i { position: absolute; width: var(--q); height: calc(var(--q) * 1.15); left: calc(var(--e) * -1); top: 0; translate: -50% -50%; border-radius: 50%; background: radial-gradient(circle at 50% 55%, #2b1c10 0 26%, #ffe45c 34% 78%, #ffb300); box-shadow: 0 0 14px rgba(255, 214, 60, .75); } .dh-eye i + i { left: var(--e); }
  @keyframes dh-blink { 0%, 46%, 52%, 92%, 98%, 100% { scale: 1 1; } 49%, 95% { scale: 1 .06; } }
  .dh-pad { position: absolute; inset: 0; z-index: 20; display: none; } .dh.play .dh-pad { display: block; }
  .dh-go { position: absolute; width: 112px; height: 112px; margin: -56px; padding: 0; background: #fff3bf; border: 7px solid ${ink}; border-radius: 50%; box-shadow: 0 9px 0 ${ink}; } .dh-go:active { transform: translateY(6px); box-shadow: 0 3px 0 ${ink}; } .dh-go svg { width: 88%; margin: 2% auto 0; }
  .dh-go.b { background: #ffd9ec; } .dh-go.c svg { animation: dh-call 3.4s ease-in-out infinite; transform-origin: 50% 90%; } @keyframes dh-call { 0%, 70%, 100% { transform: none; } 78%, 92% { transform: rotate(-7deg) scale(1.08); } 85% { transform: rotate(7deg) scale(1.08); } }
  .dh.dark .dh-go { visibility: hidden; }
  .dh-hud { position: absolute; z-index: 30; left: 8px; right: 8px; top: 8px; display: none; justify-content: space-between; align-items: flex-start; pointer-events: none; } .dh.dark .dh-hud { display: flex; }
  .dh-hud button { width: 50px; height: 50px; padding: 0; font-size: 1.5rem; line-height: 1; pointer-events: auto; background: #fff3bf; border: 3px solid ${ink}; border-radius: 50%; box-shadow: 0 4px 0 ${ink}; } .dh-hud button:active { transform: translateY(3px); box-shadow: 0 1px 0 ${ink}; }
  .dh-hud b { padding: 8px 14px; font-size: 1.25rem; line-height: 1.1; color: #fff; background: rgba(20, 16, 50, .75); border-radius: 999px; }
  .dh-line { position: absolute; z-index: 25; left: 6px; right: 6px; bottom: 0; height: 66px; pointer-events: none; }
  .dh-line span { position: absolute; bottom: 2px; width: 56px; transition: left .4s; } .dh-line .w-pic { will-change: auto; }
  .dh-line span > div { animation: dh-march .62s ease-in-out infinite; animation-delay: calc(var(--i) * -90ms); transform-origin: 50% 100%; } @keyframes dh-march { 0%, 100% { transform: rotate(-4deg); } 25%, 75% { transform: translateY(-5px); } 50% { transform: rotate(4deg); } }
  .dh-edge { position: absolute; z-index: 24; width: 54px; height: 54px; margin: -27px; display: grid; place-items: center; font-size: 1.7rem; line-height: 1; border-radius: 50%; background: rgba(255, 243, 168, .22); opacity: 0; transition: opacity .3s; pointer-events: none; } .dh-edge.on { opacity: 1; animation: dh-pulse 1s ease-in-out infinite; } @keyframes dh-pulse { 50% { scale: 1.25; } }
  .dh-owl { position: absolute; width: 130px; margin: -118px 0 0 -65px; pointer-events: none; z-index: 5; display: none; } .dh-owl.on { display: block; }
  .dh-slide { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 500; } .dh-rider { position: absolute; left: 0; top: 0; width: 116px; margin: -100px 0 0 -58px; z-index: 501; pointer-events: none; }
  .dh-hand { position: absolute; inset: 0; z-index: 130; display: grid; place-content: center; justify-items: center; gap: 18px; padding: 14px; text-align: center; background: repeating-linear-gradient(90deg, #8f3a5c 0 26px, #a5476b 26px 52px); } .dh-hand p { margin: 0; font-weight: 700; font-size: clamp(1.3rem, 6vw, 1.9rem); line-height: 1.15; color: #fff; text-wrap: balance; } .dh-hand button { width: 132px; height: 132px; padding: 0; background: #fff3bf; border: 5px solid ${ink}; border-radius: 50%; box-shadow: 0 8px 0 ${ink}; } .dh-hand button svg { width: 86%; margin: auto; }
  #stage:has(.dh.play) > .w-guest, #stage:has(.dh.play) > .wl { opacity: 0; pointer-events: none; }
  @media (prefers-reduced-motion: reduce) { .dh *, .dh-eye i { animation: none !important; transition: none !important; } }`;

  const PRINT = { paw: (c) => O(50, 62, 22, 18, c, 0) + [[20, 42], [38, 24], [62, 24], [80, 42]].map(([x, y]) => C(x, y, 10, c, 0)).join(''), hoof: (c) => P('M46 20Q22 36 30 80H46ZM54 20Q78 36 70 80H54Z', c, 0), web: (c) => P('M50 88L16 34L36 44L50 14L64 44L84 34Z', c, 0), foot: (c) => O(50, 60, 24, 32, c, 0) + many(5, (i) => C(22 + i * 14, 22 - (i % 4 ? 5 : 0), 6.5, c, 0)), star: (c) => star(50, 50, 40, c, 0, 6) };
  const printOf = (id) => PRINT[{ deer: 'hoof', cow: 'hoof', pig: 'hoof', frog: 'web', seal: 'web', gota: 'web', bru: 'foot', guspira: 'star' }[id] || 'paw'];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const FX = {
    twang: () => [330, 415, 494].forEach((f, i) => W.note(f, i * .07, .5, 'triangle', .14)), ring: () => [0, .1, .2, .5, .6, .7].forEach((t) => W.note(1400, t, .09, 'square', .05, 1700)), bubble: () => [0, .1, .2, .3].forEach((t, i) => W.note(400 + i * 180, t, .12, 'sine', .14, 900 + i * 200)), boing: () => W.note(160, 0, .35, 'triangle', .22, 620),
    knock: () => [0, .1, .2].forEach((t, i) => W.note(190 - i * 20, t, .08, 'triangle', .25)), spin: () => W.note(300, 0, .8, 'sine', .12, 1200), chime: () => [1047, 1319, 1568].forEach((f, i) => W.note(f, i * .09, .5, 'sine', .1)), clang: () => [0, .14, .3].forEach((t, i) => W.note([880, 1180, 700][i], t, .4, 'square', .05)), pop: () => W.note(300, 0, .12, 'sine', .22, 1300), squeak: () => { W.note(1300, 0, .1, 'square', .06, 1900); W.note(1700, .14, .12, 'square', .06, 1100); },
    rain: () => [0, .08, .16, .24, .32].forEach((t, i) => W.note(1500 - i * 130, t, .07, 'sine', .08)), yoyo: () => W.note(900, 0, .7, 'sine', .12, 200), steam: () => W.note(2400, 0, .5, 'sawtooth', .03, 900), ding: () => W.note(1319, 0, 1, 'sine', .16),
  };

  function mount(stage, api) {
    const ids = [...DEF.prizes.map((p) => p.id), 'owl'], calm = api.calm, hs = {}, boxes = [], eyes = {};
    stage.insertAdjacentHTML('afterbegin', `<style>${css}</style><div class="dh"><div class="dh-w"></div><canvas class="dh-dark" width="600" height="600"></canvas><div class="dh-eyes"></div><div class="dh-pad"></div>
      <div class="dh-edge" aria-hidden="true">👀</div><div class="dh-line"></div><div class="dh-hud"><button class="dh-out" aria-label="🏠">🏠</button><b></b><button class="dh-on" aria-label="💡">💡</button></div></div>`);
    const root = stage.querySelector('.dh'), world = root.querySelector('.dh-w'), dark = root.querySelector('.dh-dark'), over = root.querySelector('.dh-eyes'), pad = root.querySelector('.dh-pad'), line = root.querySelector('.dh-line'), hud = root.querySelector('.dh-hud'), edge = root.querySelector('.dh-edge');
    let mode = 'rest', run = 0, dead = false, side = false, VW = 0, VH = 0, WW = 0, HH = 0, rh = 200, k = 1, slots = [], ov = 1, nr = 1;
    let cam = { x: 0, y: 0, s: 1 }, near = false, torch = { x: 0, y: 0 }, goal = null, frame = 0, finger = null, found = [], lit = null, quietAt = 0, zoom = null;
    const on = (n) => !dead && run === n;
    const won = () => ids.filter((id) => api.levels[id] && !api.away.includes(id)), mine = () => { const w = won(); return w.length ? w : ['owl']; };
    const pic = (id) => (id === 'owl' ? owl(OPEN) : W.pic('detective', id, api.levels[id])), act = (h) => (h.id === 'owl' ? W.make('dance', h.p.firstElementChild) : W.perform('detective', h.id, h.p.firstElementChild, api.levels[h.id]));

    // ---------- The house ----------
    world.innerHTML = '<div class="dh-garden"></div><div class="dh-roof"></div>' + ROOMS.map((r, i) => `<div class="dh-room" data-room="${i}" style="--wall:${r.wall[0]};--wall2:${r.wall[1]};--i:${7 - i}"><svg viewBox="0 0 340 400" aria-hidden="true">${r.back(r.wall[1])}</svg><div class="dh-dim"></div><div class="dh-glow"></div>${r.high ? '' : `<div class="dh-lamp">${LAMP}</div>`}<div class="dh-floor" style="background:${r.floor}"></div>${r.things.map((t, j) => `<button class="dh-th" data-t="${t}" style="left:${j ? 224 : 6}px;top:6px" aria-label="${THING[t][2][0]}">${art(THING[t][0], '0 0 100 72')}</button>`).join('')}<div class="dh-blind"></div></div>`).join('')
      + '<button class="dh-go c" data-go="seek"></button><button class="dh-go b" data-go="hide"></button>' + `<div class="dh-owl">${owl(OPEN + TORCH(46, 104, 1, -8))}</div>`;
    const garden = world.querySelector('.dh-garden'), roof = world.querySelector('.dh-roof'), rooms = [...world.querySelectorAll('.dh-room')], go = [...world.querySelectorAll('.dh-go')], bird = world.querySelector('.dh-owl');
    ids.forEach((id, i) => {
      const h = HIDE[id], el = document.createElement('div'), p = id === 'owl' ? document.createElement('div') : api.prize(id);
      if (id === 'owl') { p.innerHTML = owl(OPEN); }
      p.classList.add('dh-p');
      el.className = `dh-h${h.high ? ' high' : ''}${id === 'owl' ? ' dh-guard' : ''}`;
      el.innerHTML = `<div class="dh-c">${art(h.b || '')}<div class="dh-t">${art(h.t || '')}</div>${art(h.f + (h.g || ''))}</div><div class="dh-a"></div>`;
      el.querySelector('.dh-a').appendChild(p);
      world.appendChild(el);
      const e = document.createElement('div');
      e.className = 'dh-eye'; e.innerHTML = '<i></i><i></i>'; e.style.cssText = `--e:${h.eye[2]}px;--q:${h.big ? 22 : 14}px;--w:${(i * 7) % 11 * .37}`;
      over.appendChild(e);
      eyes[id] = e;
      hs[id] = { id, el, a: el.querySelector('.dh-a'), c: el.querySelector('.dh-c'), p, high: !!h.high, slot: null, x: 0, y: 0 };
      p.addEventListener('click', () => { if (mode === 'rest' && api.levels[id]) bump(hs[id]); });
    });
    // The things of the house: a sound, a jump, and whatever flies out of them
    function play(el) {
      const [, fx, signs] = THING[el.dataset.t];
      FX[fx]();
      if (!calm) el.firstElementChild.animate(fx === 'spin' ? [{ transform: 'none' }, { transform: 'rotateY(360deg)' }] : fx === 'yoyo' ? [{ transform: 'none' }, { transform: 'translateY(46px)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
      W.bits(el, signs, 5, { up: true, y: .3 });
    }
    rooms.forEach((r) => r.addEventListener('click', (e) => { const t = e.target.closest('.dh-th'); if (t) play(t); }));
    const bump = (h) => { h.el.classList.remove('hop'); void h.el.offsetWidth; h.el.classList.add('hop'); };

    // ---------- Where everything is: upright two rooms by four floors under the terrace, lying down three by three with the terrace in a corner ----------
    function layout() {
      VW = stage.clientWidth; VH = stage.clientHeight;
      if (!VW || !VH) return;
      side = VW > VH;
      const plan = side ? SIDE : UP, top = side ? 22 : 160, low = side ? 182 : 192;
      WW = side ? 1020 : 680;
      rh = Math.round(clamp((VH * (WW + 16) / VW - 12 - top) / plan.length, low, low + 62));   // a taller phone, taller rooms
      HH = top + plan.length * rh;
      ov = Math.min(VW / (WW + 16), VH / (HH + 12)); nr = clamp(Math.min(VW / 356, VH / 300), 1, 2.4); k = Math.max(1, 57.5 / (120 * ov));
      slots = [];
      plan.forEach((row, y) => row.forEach((r, x) => {
        const X = x * 340, Y = top + y * rh;
        if (r < 0) { terrace(X, Y + 6, 340, rh - 6); return; }
        const el = rooms[r];
        el.style.left = `${X}px`; el.style.top = `${Y}px`; el.style.height = `${rh + 5}px`;
        for (let c = 0; c < 3; c++) { const high = c === 1 && !!ROOMS[r].high; slots.push({ r, c, high, x: X + 58 + c * 112, y: Y + (high ? 128 + (rh - low) * .3 : rh - 8), room: el, by: null }); }
      }));
      if (!side) terrace(0, 6, 680, 158);
      world.style.width = over.style.width = `${WW}px`; world.style.height = over.style.height = `${HH}px`;
      garden.style.top = `${HH - 14}px`;
      root.style.setProperty('--k', k);
      const spot = side ? [[732, 52], [732, 156]] : [[64, 88], [616, 88]];
      go.forEach((b, i) => { b.style.left = `${spot[i][0]}px`; b.style.top = `${spot[i][1]}px`; b.style.scale = side ? '.88' : ''; });
      if (mode === 'rest') { ids.forEach((id) => put(hs[id], at(...HOME[id]))); look(WW / 2, HH / 2, ov); near = false; } else ids.forEach((id) => { const h = hs[id]; if (h.slot) put(h, at(h.slot.r, h.slot.c)); });
      boxesIn();
      root.classList.toggle('near', near);
      if (mode !== 'rest') { torch.x = clamp(torch.x, 0, WW); torch.y = clamp(torch.y, 0, HH); if (near) look(torch.x, torch.y, nr); else whole(true); }
    }
    function terrace(x, y, w, h) {
      roof.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      roof.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${many(Math.round(w / 34) + 1, (i) => S(`M${i * 34 + 3} ${h - 52}V${h - 10}`, ink, 5))}${S(`M0 ${h - 54}H${w}`, ink, 12)}${S(`M4 ${h - 55}H${w - 4}`, '#ff8a8a', 5)}${R(0, h - 14, w, 16, 0, '#5b4b9a', 5)}</g></svg>`;
    }
    const at = (r, c) => slots.find((s) => s.r === r && s.c === c);
    function put(h, s) {
      if (h.slot && h.slot.by === h) h.slot.by = null;
      h.slot = s; s.by = h; h.x = s.x; h.y = s.y;
      h.el.style.left = `${s.x}px`; h.el.style.top = `${s.y}px`; h.el.style.zIndex = s.high ? 10 : 12;
      h.el.style.setProperty('--wall', ROOMS[s.r].wall[0]); h.el.style.setProperty('--wall2', ROOMS[s.r].wall[1]);
      const e = eyes[h.id], q = HIDE[h.id].eye;
      e.style.left = `${s.x + (q[0] - 60) * k}px`; e.style.top = `${s.y + (q[1] - 130) * k}px`;
    }
    const isIn = (h) => h.el.classList.contains('in');
    function tuck(h, yes) { h.el.classList.toggle('in', yes); }
    // The boxes with nobody inside, where there is a free place on the floor
    function boxesIn() {
      boxes.splice(0).forEach((b) => b.el.remove());
      const got = mine(), free = slots.filter((s) => !s.high && !(s.by && got.includes(s.by.id)));
      M.shuffle(free).slice(0, 6).forEach((s, i) => {
        const el = document.createElement('div');
        el.className = 'dh-box'; el.innerHTML = art(BOX); el.style.cssText = `left:${s.x}px;top:${s.y}px;z-index:11`;
        world.appendChild(el);
        boxes.push({ el, x: s.x, y: s.y, sign: INSIDE[i] });
      });
    }

    // ---------- The camera and the torch: two transforms, and nothing runs while nothing moves ----------
    const css2 = (c) => `translate(${VW / 2 - c.x * c.s}px, ${VH / 2 - c.y * c.s}px) scale(${c.s})`;
    function fit(x, y, s) {
      const w = VW / 2 / s, h = VH / 2 / s, low = s > ov * 1.01 ? 70 / s : 0;
      return { s, x: WW + 16 <= 2 * w ? WW / 2 : clamp(x, w - 8, WW + 8 - w), y: HH + low <= 2 * h ? (HH + low) / 2 : clamp(y, h - 8, HH + low - h) };
    }
    function look(x, y, s) { cam = fit(x, y, s); paint(); }
    const px = (x, y) => [(x - cam.x) * cam.s + VW / 2, (y - cam.y) * cam.s + VH / 2], back = (X, Y) => [(X - VW / 2) / cam.s + cam.x, (Y - VH / 2) / cam.s + cam.y];
    const reach = () => clamp(Math.min(VW, VH) * .3, 88, 150) / 110;
    function paint() {
      world.style.transform = over.style.transform = css2(cam); if (window.WorldCool) window.WorldCool.zoom(world, +cam.s.toFixed(4));
      const [X, Y] = px(torch.x, torch.y), r = near || mode === 'owl' ? reach() * (near ? 1 : .62) : .01;
      dark.style.transform = r < .1 ? `translate(${VW / 2 + 1000}px, ${VH / 2}px) scale(1.6)` : `translate(${X}px, ${Y}px) scale(${r})`;   // no torch yet: its light, out of sight
    }
    // The whole house or near: the camera glides, the layers wait until it stops
    async function fly(x, y, s, ms = 620) {
      const from = { ...cam }, to = fit(x, y, s), t0 = performance.now(), me = (zoom = {});
      if (calm) ms = 1;
      await new Promise((ok) => { const step = (t) => { if (dead || zoom !== me) { ok(); return; } const q = clamp((t - t0) / ms, 0, 1), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; cam = { s: from.s * (to.s / from.s) ** e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }; paint(); if (q < 1) requestAnimationFrame(step); else ok(); }; requestAnimationFrame(step); });
      if (zoom === me) zoom = null;
    }
    async function whole(now) { near = false; root.classList.remove('near'); lights(); hud.firstElementChild.hidden = true; await fly(WW / 2, HH / 2, ov, now ? 1 : 520); }
    async function dive(x, y) { torch = { x, y }; goal = null; near = true; hud.firstElementChild.hidden = false; W.note(300, 0, .3, 'sine', .1, 800); await fly(x, y, nr); if (!dead && near) { root.classList.add('near'); lights(); } }
    function wake() { if (!frame) frame = requestAnimationFrame(tick); }
    function tick() {
      frame = 0;
      if (dead || !near || zoom || mode !== 'seek') return;
      let busy = false;
      if (finger && finger.far !== null) {
        const [X, Y] = finger.at, d = (v, size) => { const q = (v - size / 2) / (size / 2), dead2 = .42; return Math.abs(q) < dead2 ? 0 : Math.sign(q) * (Math.abs(q) - dead2) / (1 - dead2) * 9 / cam.s; };
        const mx = d(X, VW), my = d(Y, VH), was = cam;
        if (mx || my) { cam = fit(cam.x + mx, cam.y + my, cam.s); busy = cam.x !== was.x || cam.y !== was.y; }
        goal = back(X, Y);
      }
      if (goal) {
        const dx = goal[0] - torch.x, dy = goal[1] - torch.y;
        torch.x = clamp(torch.x + dx * .34, 0, WW); torch.y = clamp(torch.y + dy * .34, 0, HH);
        if (Math.hypot(dx, dy) > .6) busy = true; else goal = null;
        if (!finger) { const c = fit(torch.x, torch.y, cam.s), f = .05; cam = { ...cam, x: cam.x + (c.x - cam.x) * f, y: cam.y + (c.y - cam.y) * f }; }
      }
      paint(); lights();
      if (busy) wake();
    }
    // Who has the light on: no eyes, and it holds its breath
    function lights() {
      const [r, seek] = [reach() * 110 / cam.s, near && mode === 'seek'];
      let best = null, bd = r * .8;
      ids.forEach((id) => {
        const h = hs[id], hid = isIn(h) && !h.el.classList.contains('none'), d = Math.hypot(h.x - torch.x, h.y - 60 * k - torch.y);
        eyes[id].classList.toggle('on', hid && !((seek || mode === 'owl') && d < r * (mode === 'owl' ? 1 : 1.12)));
        h.el.classList.toggle('by', hid && d < r * 2);
        if (hid && seek && d < bd) { bd = d; best = h; }
      });
      if (best === lit) return;
      if (lit) lit.el.classList.remove('lit');
      lit = best;
      if (!lit) return;
      lit.el.classList.add('lit');
      const h = lit, n = run;
      W.note(260, 0, .12, 'sine', .1, 330);
      api.after(900, () => { if (on(n) && lit === h && isIn(h)) tell(h); });
    }
    // What gives it away: a hiccup, a snore, a plane, a drum… or a giggle
    function tell(h) {
      const q = HIDE[h.id];
      bump(h);
      if (q.hic) { W.note(420, 0, .1, 'triangle', .2, 900); W.bits(h.c, ['hip!'], 1, { up: true, y: .2, color: '#ffd23f' }); } else if (q.zzz) { W.note(110, 0, .6, 'sawtooth', .05, 80); W.bits(h.c, ['z', 'Z'], 2, { up: true, y: .1, each: 200, color: '#c9b8ff' }); } else if (q.plane) { W.note(700, 0, .5, 'sine', .08, 1400); W.bits(h.c, ['✈️'], 1, { up: true, y: .2 }); } else if (q.drum) { [0, .12, .24].forEach((t) => W.note(150, t, .1, 'triangle', .26, 60)); W.bits(h.c, ['🥁'], 1, { up: true, y: 0 }); } else if (q.glow) { W.note(1568, 0, .5, 'sine', .08); W.bits(h.c, ['✨'], 3); } else { [0, .11, .22].forEach((t, i) => W.note(900 + i * 120, t, .07, 'triangle', .1, 1200)); W.bits(h.c, ['hi!', 'hi!'], 2, { up: true, y: .1, each: 130, color: '#ffd23f' }); }
    }

    // ---------- Hopping from one place to another, with its thing ----------
    async function move(h, s, ms) {
      const x0 = h.x, y0 = h.y;
      put(h, s);
      if (calm || !h.el.animate) return;
      const n = Math.max(3, Math.round(ms / 170)), f = [];
      for (let i = 0; i <= n * 2; i++) { const q = i / (n * 2); f.push({ translate: `${(x0 - s.x) * (1 - q)}px ${(y0 - s.y) * (1 - q) - (i % 2 ? 34 : 0)}px`, rotate: `${i % 2 ? (i % 4 === 1 ? 7 : -7) : 0}deg` }); }
      h.el.style.zIndex = 60;
      const a = h.el.animate(f, { duration: ms });
      await Promise.race([a.finished.catch(() => {}), nap(ms + 200)]);
      h.el.style.zIndex = s.high ? 10 : 12;
    }
    // While they play, a tap is not the island's: they are not prizes to it, and nobody strolls about in the dark
    function playing(yes) {
      root.classList.toggle('play', yes);
      ids.forEach((id) => { const h = hs[id]; if (id === 'owl') { h.el.classList.toggle('none', !yes || !mine().includes(id)); return; } if (window.WorldLife) window.WorldLife.wake(h.p); h.el.classList.toggle('none', !mine().includes(id)); if (yes) { h.p.classList.remove('w-prize'); } else { api.paint(h.p); h.p.classList.toggle('w-away', api.away.includes(id)); } });
    }
    const feet = () => world.querySelectorAll('.dh-foot').forEach((x) => x.remove());
    // The last steps before a hiding place stay on the floor, and only the torch shows them
    function steps(h, from) {
      if (h.high) return;
      const d = Math.sign(from - h.x) || (h.slot.c ? -1 : 1), c = '#ffe9a8';
      for (let i = 0; i < 3; i++) {
        const x = h.x + d * (52 + i * 25) * k, el = document.createElement('i');
        if (x < 12 || x > WW - 12) continue;
        el.className = 'dh-foot'; el.innerHTML = art(printOf(h.id)(c), '0 0 100 100');
        el.style.cssText = `left:${x}px;top:${h.y - 2 + (i % 2 ? 5 : -4)}px;rotate:${-d * 90}deg;z-index:13`;
        world.appendChild(el);
      }
    }

    // ---------- She looks for them ----------
    function shuffleAll() {
      const got = M.shuffle(mine()).map((id) => hs[id]), plan = new Map();
      ids.forEach((id) => { const s = hs[id].slot; if (s && s.by === hs[id]) s.by = null; });
      for (const high of [true, false]) { const free = M.shuffle(slots.filter((s) => s.high === high)); got.filter((h) => h.high === high).forEach((h, i) => plan.set(h, free[i])); }
      return plan;
    }
    async function seek(placed) {
      const n = ++run;
      mode = 'seek'; found = []; line.innerHTML = ''; lit = null; near = false;
      feet(); playing(true); boxesIn();
      if (!placed) {
        api.say(T.count);
        const plan = shuffleAll();
        if (!calm) [523, 587, 659].forEach((f, i) => W.note(f, i * .5, .3, 'triangle', .16));
        const all = [...plan].map(async ([h, s], i) => { const x = h.x; await nap(calm ? 0 : 250 + i * 60); if (!on(n)) return; W.note(300 + (i * 97) % 500, 0, .08, 'triangle', .06); await move(h, s, 900 + (i * 131) % 600); if (!on(n)) return; steps(h, x); tuck(h, true); });
        await Promise.all(all);
        boxesIn();
      } else mine().forEach((id) => { tuck(hs[id], true); steps(hs[id], hs[id].x + 100); });
      if (!on(n)) return;
      tally();
      off();
      await nap(calm ? 100 : 1700);
      if (!on(n)) return;
      quietAt = Date.now();
      lights();
      await nap(calm ? 300 : 2600);                                  // the whole house in the dark, full of eyes. If she touches nowhere, the torch goes in
      if (on(n) && !near && !zoom) { const h = hs[M.pick(mine().filter((id) => isIn(hs[id])))]; if (h) dive(clamp(h.x + (h.x > WW / 2 ? -150 : 150), 60, WW - 60), h.y - 40); }
    }
    // The dark is a small picture with a hole of light in it, stretched: nothing to draw again while the torch moves
    function night() {
      const c = dark.getContext('2d'), n = api.light.night ? '12, 9, 44' : '34, 20, 44', g = c.createRadialGradient(300, 300, 0, 300, 300, 33);
      [[0, 'rgba(255, 232, 150, .17)'], [.46, 'rgba(255, 224, 130, .15)'], [.66, 'rgba(255, 206, 110, .12)'], [.82, `rgba(${n}, .5)`], [1, `rgba(${n}, .88)`]].forEach(([q, k2]) => g.addColorStop(q, k2));
      c.clearRect(0, 0, 600, 600); c.fillStyle = g; c.fillRect(0, 0, 600, 600);
    }
    // By day the blinds come down one by one, by night the lamps go off
    function off() { night(); root.classList.add('dark'); if (!calm) for (let i = 0; i < 8; i++) W.note(420 - i * 32, i * .13, .09, 'square', .05, 200); }
    const left = () => mine().filter((id) => isIn(hs[id]));
    function tally() { hud.querySelector('b').textContent = `👀 ${left().length}`; }
    function discover(h) {
      if (!isIn(h)) return;
      const n = run;
      if (lit === h) lit = null;
      h.el.classList.remove('lit'); eyes[h.id].classList.remove('on');
      tuck(h, false); bump(h);
      W.note(392, 0, .1, 'triangle', .2, 784); M.buzz(20);
      act(h);
      found.push(h.id); quietAt = Date.now();
      tally();
      api.after(calm ? 200 : 1250, () => {
        if (!on(n)) return;
        h.el.classList.add('off');
        const el = document.createElement('span');
        el.style.setProperty('--i', found.indexOf(h.id)); el.innerHTML = `<div>${pic(h.id)}</div>`;
        line.appendChild(el);
        const w = line.clientWidth - 56, all = [...line.children], gap = Math.min(46, w / Math.max(1, all.length - 1));
        all.forEach((x, i) => { x.style.left = `${gap * i}px`; });
        [523, 587, 659, 698, 784, 880, 988, 1047].slice(0, 1 + (found.length - 1) % 8).slice(-3).forEach((f, i) => W.note(f, i * .08, .18, 'triangle', .13));
        if (!calm) { const [X, Y] = px(h.x, h.y - 50), r = line.getBoundingClientRect(), s = stage.getBoundingClientRect(); el.animate([{ transform: `translate(${X - (r.left - s.left) - gap * (all.length - 1) - 28}px, ${Y - (r.top - s.top) - 30}px) scale(${2 * nr})` }, { transform: 'translateY(-60px) scale(1.2)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); }
        if (!left().length) finale(n);
      });
    }
    // A tap in the dark: whoever is there, a box, or a thing of the house
    const nearest = (list, x, y, far, dy) => list.map((h) => [Math.hypot(h.x - x, h.y - (dy || 60) * k - y), h]).filter(([d]) => d < far).sort((a, b) => a[0] - b[0]).map(([, h]) => h)[0];
    function tapped(x, y) {
      const h = nearest(left().map((id) => hs[id]), x, y, 72 * k);
      if (mode === 'owl') { if (h) escape(h); else thingAt(x, y); return; }
      if (h) { discover(h); return; }
      const b = nearest(boxes, x, y, 58 * k, 40);
      if (b) { W.make('hop', b.el.firstElementChild, true); FX.pop(); W.bits(b.el, [b.sign], 3, { up: true, y: .3 }); return; }
      thingAt(x, y);
    }
    function thingAt(x, y) {
      const t = [...world.querySelectorAll('.dh-th')].find((el) => { const r = el.parentElement, X = r.offsetLeft + el.offsetLeft, Y = r.offsetTop + el.offsetTop; return x > X && x < X + 100 && y > Y && y < Y + 76; });
      if (t) play(t); else W.note(200, 0, .06, 'sine', .08);
      return t;
    }
    // Nobody found for a while: a pair of eyes at the edge says which way
    api.every(900, () => {
      const go_ = mode === 'seek' && near && !zoom && Date.now() - quietAt > 6500 && left().length;
      if (!go_) { edge.classList.remove('on'); return; }
      const h = left().map((id) => hs[id]).sort((a, b) => Math.hypot(a.x - torch.x, a.y - torch.y) - Math.hypot(b.x - torch.x, b.y - torch.y))[0], [X, Y] = px(h.x, h.y - 60);
      if (X > 20 && X < VW - 20 && Y > 60 && Y < VH - 70) { edge.classList.remove('on'); if (Math.random() < .5) tell(h); return; }
      edge.style.left = `${clamp(X, 34, VW - 34)}px`; edge.style.top = `${clamp(Y, 92, VH - 104)}px`;
      edge.classList.add('on');
    });

    // ---------- The slide unrolls down the whole house, and the line goes down it ----------
    async function finale(n) {
      edge.classList.remove('on');
      await nap(calm ? 200 : 700);
      if (!on(n)) return;
      line.innerHTML = '';
      root.classList.remove('dark');
      await whole();
      if (!on(n)) return;
      await slide(n, found, T.all);
      if (on(n)) rest();
    }
    async function slide(n, who, words) {
      const t = side ? 40 : 96, m = HH - t, a = side ? 730 : 340, d = `M${a} ${t}C${a} ${t + m * .2} ${WW - 40} ${t + m * .06} ${WW - 60} ${t + m * .26}S70 ${t + m * .34} 80 ${t + m * .56}S${WW - 60} ${t + m * .6} ${WW - 80} ${t + m * .8}S${WW / 2} ${HH - 30} ${WW / 2 - 60} ${HH - 26}`;
      const el = document.createElement('div');
      el.className = 'dh-slide';
      el.innerHTML = `<svg width="${WW}" height="${HH}" viewBox="0 0 ${WW} ${HH}">${[[ink, 72], ['#ff5f6d', 58], ['#ff98a1', 34]].map(([c, w]) => `<path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="1.02 2"/>`).join('')}</svg>`;
      world.appendChild(el);
      const paths = [...el.querySelectorAll('path')], path = paths[0], len = path.getTotalLength();
      api.say(words);
      if (!calm) { paths.forEach((p) => p.animate([{ strokeDashoffset: 1.03 }, { strokeDashoffset: 0 }], { duration: 850, easing: 'ease-in' })); W.note(1200, 0, .85, 'sine', .12, 200); await nap(900); }
      who.forEach((id) => { hs[id].el.classList.add('off'); });
      const pts = Array.from({ length: 31 }, (_, i) => { const p = path.getPointAtLength(len * i / 30), q = path.getPointAtLength(Math.min(len, len * i / 30 + 4)); return [p.x, p.y, Math.max(-38, Math.min(38, Math.atan2(q.y - p.y, Math.abs(q.x - p.x)) * 57 * Math.sign(q.x - p.x)))]; });
      const gap = Math.max(150, Math.min(420, 3600 / who.length));
      await Promise.all(who.map(async (id, i) => {
        await nap(calm ? 0 : i * gap);
        if (!on(n)) return;
        const h = hs[id];
        if (!calm) {
          const r = document.createElement('div');
          r.className = 'dh-rider'; r.innerHTML = pic(id);
          world.appendChild(r);
          W.note(1400 - (i % 8) * 60, 0, 1.3, 'sine', .07, 260);
          await Promise.race([r.animate(pts.map(([x, y, a2]) => ({ transform: `translate(${x}px, ${y}px) rotate(${a2}deg)` })), { duration: 1500, easing: 'cubic-bezier(.35, 0, .8, .8)', fill: 'forwards' }).finished.catch(() => {}), nap(1750)]);
          W.note(W.SCALE[i % 8], 0, .3, 'triangle', .16); W.bits(r, ['💨', '⭐', '💛'], 4);
          r.remove();
        }
        if (dead) return;
        const s = at(...HOME[id]);                                    // and home, out of its thing
        if (s.by && s.by !== h) s.by.slot = s.by.slot === s ? null : s.by.slot;
        put(h, s); tuck(h, false); h.el.classList.remove('off');
        if (!calm) h.a.animate([{ translate: `${clamp(WW / 2 - h.x, -300, 300)}px 60px`, scale: .6 }, { translate: '0 -40px', offset: .7 }, { translate: '0 0' }], { duration: 480, easing: 'ease-out' });
      }));
      if (!on(n)) { el.remove(); return; }
      M.confetti(); [523, 659, 784, 1047].forEach((f, i) => W.note(f, i * .05, .9, 'triangle', .13));
      who.forEach((id, i) => { if (i < 14) W.make('dance', hs[id].p.firstElementChild, true); });
      await nap(calm ? 200 : 1300);
      if (!calm) paths.forEach((p) => p.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1.03 }], { duration: 500, fill: 'forwards' }));
      await nap(calm ? 0 : 480);
      el.remove();
    }
    // 💡: the lights on whenever she likes. Whoever was still hidden jumps out at once
    async function lightsOn() {
      const n = ++run, who = left();
      root.classList.remove('dark'); edge.classList.remove('on'); bird.classList.remove('on'); line.innerHTML = '';
      await whole();
      if (!on(n)) return;
      who.forEach((id, i) => { tuck(hs[id], false); if (i < 12) W.make('hop', hs[id].p.firstElementChild, i > 0); });
      if (who.length) W.bits(root, ['bu!', '❗'], 6, { y: .4, color: '#ff5f6d' });
      await nap(calm ? 100 : 900);
      if (on(n)) rest();
    }
    function rest() {
      run++; mode = 'rest'; near = false; zoom = null; finger = null; lit = null;
      root.classList.remove('dark', 'near'); bird.classList.remove('on'); line.innerHTML = ''; edge.classList.remove('on');
      world.querySelectorAll('.dh-slide, .dh-rider').forEach((x) => x.remove());
      root.querySelectorAll('.dh-hand').forEach((x) => x.remove());
      feet(); signs();
      const from = {}; ids.forEach((id) => { from[id] = [hs[id].x, hs[id].y]; hs[id].slot = null; });
      slots.forEach((s) => { s.by = null; });
      ids.forEach((id) => { const h = hs[id]; h.el.classList.remove('off', 'lit', 'held', 'by'); tuck(h, false); h.x = from[id][0]; h.y = from[id][1]; move(h, at(...HOME[id]), h.x === at(...HOME[id]).x && h.y === at(...HOME[id]).y ? 0 : 700); });
      playing(false);
      look(WW / 2, HH / 2, ov);
    }
    function signs() {
      const two = mode === 'hide' ? ['owl', 'sister'] : ['seek', 'hide'], words = { seek: '🔦', hide: '🙈', owl: '🦉🔦', sister: '👧🔦' };
      go[1].hidden = !won().length;                                   // nobody to hide yet
      go.forEach((b, i) => { b.dataset.go = two[i]; b.innerHTML = SIGN[two[i]]; b.setAttribute('aria-label', words[two[i]]); });
    }

    // ---------- She hides them ----------
    function hide() {
      run++; mode = 'hide';
      playing(true); signs(); boxesIn();
      api.say(T.hide);
      mine().forEach((id, i) => { if (i < 14) api.after(i * 50, () => W.make('hop', hs[id].p.firstElementChild, i > 0)); });
    }
    // Let go of it: the nearest place it can use. If somebody is there, they change places
    function drop(h, x, y) {
      const s = slots.filter((q) => q.high === h.high).sort((a, b) => Math.hypot(a.x - x, a.y - 60 - y) - Math.hypot(b.x - x, b.y - 60 - y))[0], was = h.slot, who = s.by && s.by !== h && mine().includes(s.by.id) ? s.by : null;
      h.el.classList.remove('held'); h.el.style.translate = '';
      h.x = x; h.y = y + 60;
      if (s.by && s.by !== h && !who) s.by.slot = null;
      put(h, s);
      if (who) { who.slot = null; move(who, was, 420); was.by = who; }
      W.note(180, 0, .14, 'sine', .2, 90);
      tuck(h, true); boxesIn();
      api.after(260, () => { if (mode === 'hide') tell(h); });
    }

    // ---------- The owl looks, and she watches from above ----------
    async function owlSeeks() {
      const n = ++run;
      mode = 'owl'; near = false; found = [];
      mine().forEach((id) => tuck(hs[id], true));
      torch = { x: WW / 2, y: side ? 60 : 70 };
      api.say(T.owl);
      off(); tally(); lights();
      hud.firstElementChild.hidden = true;
      await nap(calm ? 100 : 1300);
      if (!on(n)) return;
      bird.classList.add('on');
      const goTo = async (x, y) => {
        const fx = torch.x, fy = torch.y, ms = calm ? 1 : clamp(Math.hypot(x - fx, y - fy) * 2.4, 500, 1500), t0 = performance.now();
        bird.style.transform = x < fx ? 'scaleX(-1)' : '';
        await new Promise((ok) => { const f = (t) => { if (!on(n)) { ok(); return; } const q = clamp((t - t0) / ms, 0, 1), e = q * q * (3 - 2 * q); torch = { x: fx + (x - fx) * e, y: fy + (y - fy) * e - Math.sin(q * Math.PI) * 24 }; bird.style.left = `${torch.x}px`; bird.style.top = `${torch.y + 40}px`; paint(); lights(); if (q < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
      };
      const total = left().length, turns = Math.min(14, 5 + total);
      let last = null;
      for (let i = 0; i < turns && on(n) && left().length; i++) {
        const call = heard; heard = null;
        const hid = left().map((id) => hs[id]).filter((h) => h !== last), sure = Math.random() < .55;
        const to = call || (sure && hid.length ? M.pick(hid) : M.pick(slots.filter((s) => !s.high)));
        await goTo(to.x, to.y - 70);
        if (!on(n)) return;
        if (!calm) bird.firstElementChild.animate([{ transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: 'none' }], { duration: 900 });
        await nap(calm ? 100 : 900);
        if (!on(n)) return;
        const got = nearest(left().map((id) => hs[id]), torch.x, torch.y, 62 * k, 70);
        if (got) {
          W.note(330, 0, .25, 'sine', .16, 440); W.note(330, .3, .4, 'sine', .16, 440);
          tuck(got, false); found.push(got.id); eyes[got.id].classList.remove('on'); act(got); tally();
          await nap(calm ? 100 : 1100);
        } else { last = null; W.note(300, 0, .3, 'sine', .14, 220); W.bits(bird, ['❓'], 2, { up: true, y: 0 }); await nap(calm ? 50 : 450); }
      }
      if (!on(n)) return;
      const still = left();
      root.classList.remove('dark'); bird.classList.remove('on');
      if (still.length) { still.forEach((id, i) => { tuck(hs[id], false); if (i < 12) W.make('hop', hs[id].p.firstElementChild, i > 0); }); W.bits(root, ['bu!', '❗'], 6, { y: .4, color: '#ff5f6d' }); await nap(calm ? 100 : 900); }
      if (on(n)) await slide(n, mine(), still.length ? T.lost : T.all);
      if (on(n)) rest();
    }
    let heard = null;
    // Touched while the owl looks: it slips away to a free place, and the owl has heard something where it was
    function escape(h) {
      const free = slots.filter((s) => s.high === h.high && !(s.by && mine().includes(s.by.id)) && Math.hypot(s.x - h.x, s.y - h.y) > 150);
      heard = { x: h.x, y: h.y };
      if (!free.length) { tell(h); heard = h; return; }
      const s = M.pick(free);
      if (s.by) s.by.slot = null;
      [0, .1, .2, .3].forEach((t, i) => W.note(700 + (i % 2) * 200, t, .06, 'triangle', .1));
      move(h, s, 800).then(lights);
      boxesIn();
    }
    // The sister must not see where they are: the curtain closes and the torch waits for her
    function hand() {
      const n = ++run;
      mine().forEach((id) => tuck(hs[id], true));
      mode = 'hand';
      const el = document.createElement('div');
      el.className = 'dh-hand'; el.innerHTML = `<p>${M.t(T.sister)}</p><button aria-label="🔦">${SIGN.sister}</button>`;
      root.appendChild(el);
      api.say(T.sister);
      if (!calm) el.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
      el.lastElementChild.onclick = () => { if (!on(n)) return; seek(true); el.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: calm ? 1 : 520, delay: calm ? 0 : 1300, fill: 'forwards' }).onfinish = () => el.remove(); };
    }

    // ---------- One finger ----------
    const at_ = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    pad.addEventListener('pointerdown', (e) => {
      if (finger || zoom) return;
      const p = at_(e), [x, y] = back(...p);
      finger = { id: e.pointerId, from: p, at: p, far: near ? false : null, t: Date.now() };
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
      if (mode === 'hide') {
        const h = nearest(mine().map((id) => hs[id]), x, y, 70 * k);
        const b = go.findIndex((g) => Math.hypot(g.offsetLeft + 56 - x, g.offsetTop + 56 - y) < 62);
        if (b >= 0) { finger.go = b; return; }
        if (h) { finger.h = h; finger.d = [h.x - x, h.y - y]; tuck(h, false); h.el.classList.add('held'); W.note(500, 0, .1, 'triangle', .14, 760); }
      } else if (near) wake();
    });
    pad.addEventListener('pointermove', (e) => {
      if (!finger || finger.id !== e.pointerId) return;
      finger.at = at_(e);
      if (Math.hypot(finger.at[0] - finger.from[0], finger.at[1] - finger.from[1]) > 12) finger.moved = true;
      if (finger.h) { const [x, y] = back(...finger.at); finger.h.el.style.translate = `${x + finger.d[0] - finger.h.x}px ${y + finger.d[1] - finger.h.y}px`; } else if (near) wake();
    });
    const lift = (e) => {
      if (!finger || finger.id !== e.pointerId) return;
      const f = finger, [x, y] = back(...f.at);
      finger = null;
      if (f.h) { drop(f.h, f.moved ? x + f.d[0] : f.h.x, f.moved ? y + f.d[1] - 60 : f.h.y - 60); return; }
      if (e.type === 'pointercancel') return;
      if (f.go != null) { M.sounds.pop(); if (go[f.go].dataset.go === 'owl') owlSeeks(); else hand(); return; }
      if (mode === 'hide') { if (!f.moved) thingAt(x, y); return; }
      if (mode === 'owl') { if (!f.moved) tapped(x, y); return; }
      if (mode !== 'seek' || !root.classList.contains('dark')) return;
      if (!near) { dive(clamp(x, 0, WW), clamp(y, 0, HH)); return; }
      if (!f.moved && Date.now() - f.t < 600) { goal = [clamp(x, 0, WW), clamp(y, 0, HH)]; wake(); tapped(x, y); }
    };
    pad.addEventListener('pointerup', lift);
    pad.addEventListener('pointercancel', lift);
    hud.querySelector('.dh-out').onclick = () => { M.sounds.flip(); if (near) whole(); };
    hud.querySelector('.dh-on').onclick = () => { M.sounds.pop(); lightsOn(); };
    go.forEach((b) => { b.onclick = () => { if (mode !== 'rest') return; M.sounds.pop(); if (b.dataset.go === 'seek') seek(); else hide(); }; });

    signs(); layout(); playing(false);
    const ro = window.ResizeObserver && new ResizeObserver(() => { if (stage.clientWidth !== VW || stage.clientHeight !== VH) layout(); });
    if (ro) ro.observe(stage);
    return {
      // It comes with its thing, and shows at once what it does with it
      arrive(id) {
        const h = hs[id], n = run;
        if (mode !== 'rest') rest();
        h.el.classList.remove('none'); signs();
        bump(h); api.paint(h.p);
        [2600, 3700].forEach((ms, i) => api.after(ms, () => { if (mode === 'rest' && run >= n) { tuck(h, !i); bump(h); if (!i) tell(h); } }));
        return h.p;
      },
      destroy() { dead = true; run++; if (ro) ro.disconnect(); if (frame) cancelAnimationFrame(frame); },
    };
  }
  W.mount('detective', mount);
})();
