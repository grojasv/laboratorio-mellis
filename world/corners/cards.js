// El niu volador de la Pica. Each suit changes a different part of the flight.
(function () {
  const W = window.Mellis.world, L = (ca, es, en) => ({ ca, es, en });
  const ink = '#3a3a5c', pink = '#ff879d', aqua = '#4cd4c3', cream = '#fff4ce', red = '#ff695c';
  const lines = `stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
  const path = (d, c = 'none', w = 4) => `<path d="${d}" fill="${c}" stroke-width="${w}"/>`;
  const dot = (x, y, r, c, w = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke-width="${w}"/>`;
  const group = (t, art) => `<g transform="${t}">${art}</g>`;
  const face = (x, y, k = 1) => group(`translate(${x} ${y}) scale(${k})`,
    [-1, 1].map((s) => dot(s * 14, 0, 7, ink) + dot(s * 14 - 2, -2, 2.7, 'white') + dot(s * 22, 9, 4, pink)).join('') +
    path('M-6 7Q0 16 6 7', 'none', 3));
  const shine = path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9', 'white', 0);
  const feet = path('M26 80Q16 98 32 98H42L43 79M59 79L60 98H73Q85 95 73 78', cream);
  const balloon = path('M36 72L41 95H59L64 72') + path('M38 78C-3 47 15 9 50 9S103 47 62 78Z', red)
    + path('M45 78Q17 33 50 9Q83 33 55 78Z', cream, 3) + path('M37 86H63L60 98H40Z', '#cb8954');
  const wings = path('M54 62Q27 29 3 35Q6 48 16 51Q13 63 29 65Q30 78 54 74M115 62Q143 29 167 35Q164 48 154 51Q157 63 141 65Q140 78 115 74', '#fdf9f1');
  const nest = path('M32 63Q85 48 138 63Q130 105 85 105T32 63', '#c67745')
    + path('M34 66Q85 79 136 66M46 85L118 74M68 97L124 87M54 71L103 95', 'none', 5)
    + path('M23 56Q88 77 147 55L145 67Q94 86 25 68Z', '#ffc069')
    + path('M29 64Q5 68 8 51Q28 44 29 64M138 62Q149 42 160 55Q161 72 138 62', '#89d55d');
  const pica = dot(50, 64, 30, '#252640', 4) + dot(50, 76, 19, 'white') + dot(50, 39, 28, '#252640', 4)
    + [39, 61].map((x) => dot(x, 41, 9, 'white') + dot(x + 1, 42, 5, ink) + dot(x, 40, 2, 'white')).join('')
    + path('M40 51H60L50 62Z', '#ffc455', 3) + path('M18 29Q50 -6 82 29Q50 20 18 29', aqua)
    + dot(50, 18, 7, cream, 3) + path('M26 56Q-4 60 17 80Q36 73 26 56M74 56Q104 60 83 80Q64 73 74 56', aqua);
  // Four buildings that are told apart from far away: a nest on a stump, on a tall tree, tied to a balloon, and a house that flies
  const crown = (x, y, k) => group(`translate(${x} ${y}) scale(${k})`, dot(-30, 4, 24, '#4f9f62', 5) + dot(30, 6, 25, '#4f9f62', 5) + dot(0, -8, 30, '#79c25c', 5) + dot(-9, -17, 8, '#a5dc77'));
  const tree = path('M70 142Q80 112 72 78L48 58M100 142Q90 112 98 78L122 58M72 78H98', 'none', 9) + path('M68 142Q80 112 71 76L46 58L54 51L85 70L116 51L124 58L99 76Q90 112 102 142Z', '#a5633f');
  const landmark = ({ have, total, gold }) => {
    const all = have >= total, svg = (art) => `<svg viewBox="0 0 170 146"><g ${lines}>${art}</g></svg>`, soil = `<ellipse cx="85" cy="140" rx="${have < 6 ? 46 : 58}" ry="6" fill="#6fae58" stroke="none"/>`;
    const at = (x, y, k, art) => group(`translate(${x} ${y}) scale(${k})`, art), bird = (k, x, y) => at(x, y, k, pica);
    if (have < 6) return svg(soil + path('M58 141Q66 128 64 116H106Q104 128 112 141Z', '#a5633f') + path('M112 122Q124 118 128 108Q114 106 110 118', '#89d55d', 3) + at(34, 46, .6, bird(.8, 45, -3) + nest));
    if (have < 12) return svg(soil + tree + crown(38, 74, .7) + crown(132, 74, .7) + at(17, -5, .8, wings + bird(.8, 45, -3) + nest));
    const big = path('M56 62L70 88M114 62L100 88', 'none', 4) + path('M62 70C14 48 30 0 85 0S156 48 108 70Z', red) + path('M72 70Q44 32 85 1Q126 32 98 70Z', cream, 4) + path('M85 1V70', 'none', 3) + path('M58 66H112L108 76H62Z', aqua);
    if (!all) return svg(soil + path('M62 142Q72 128 66 116L46 108M108 142Q98 128 104 116L124 108', 'none', 9) + path('M62 142Q76 126 66 112H104Q94 126 108 142Z', '#a5633f') + crown(34, 122, .54) + crown(136, 122, .54) + at(17, 40, .8, wings + bird(.72, 48, 6) + nest)  + at(34, -1, .6, big));
    const home = path('M50 62V30H120V62Z', '#fff0b7') + path('M38 34L85 2L132 34Z', gold ? '#ffd23f' : '#b98cff') + dot(64, 47, 9, aqua, 3) + path('M96 62V44Q105 34 114 44V62Z', '#cb8954', 3) + path('M85 2V-14', 'none', 4) + path('M85 -14L108 -8L85 -1Z', aqua, 3);
    const screw = path('M150 66H164', 'none', 6) + path('M164 66Q154 44 164 36Q174 44 164 66Q174 88 164 96Q154 88 164 66', '#60aaff', 3);
    return svg(path('M30 143Q20 128 40 130Q48 118 62 128Q80 122 84 134Q88 143 72 143ZM98 143Q92 132 106 132Q114 122 126 130Q144 128 140 143Z', '#fff', 3) + path('M76 118L72 140M94 118L98 140M74 128H96', 'none', 3)
      + at(5, 46, .92, wings + screw + home + bird(.5, 6, 30) + nest) + at(30, -1, .65, path('M50 62L30 112M120 62L140 112', 'none', 5) + big + path('M85 22L90 33L102 34L93 42L96 54L85 47L74 54L77 42L68 34L80 33Z', '#ffd23f', 3)));
  };
  // Each learns a little flourish at two stars.
  const prizes = [];
  function friend(id, suit, name, trick, signs, art, extra) {
    prizes.push({ id, suit, name, traits: [trick === 'fly' ? 'flies' : trick === 'splash' ? 'swims' : 'walks'],
      trick(el) { W.bits(el, signs, 5, { up: true, each: 85 }); return W.make(trick, el); },
      draw: (lv) => `<svg viewBox="0 0 100 100"><g ${lines}>${art}${lv >= 2 ? extra : ''}</g></svg>` });
  }
  friend('tri', 0, L('Na Tres Banyes', 'Tres Cuernos', 'Three Horns'), 'hop', ['🌿'], feet +
    path('M20 70Q-10 52 13 32Q8 10 34 15Q50 1 66 15Q92 10 87 32Q110 52 80 70Z', '#4684cc') +
    path('M17 60L15 9L42 46M83 60L85 9L58 46', cream) +
    path('M13 68Q13 34 50 34T87 68Q87 90 50 90T13 68', '#70ddde') + face(50, 61, 1.16) +
    path('M43 69L50 47L57 69', cream, 3), path('M7 72Q23 68 31 84Q10 93 7 72', '#94da53', 3));
  friend('wheel', 1, L('Na Rodona', 'Redonda', 'Rollie'), 'spin', ['💨'], dot(50, 55, 42, '#60547f', 4)
    + dot(50, 55, 32, '#ffc264', 4) + path('M50 24V86M19 55H81M29 33L71 77M29 77L71 33') + dot(50, 55, 23, cream, 3) + face(50, 52, .78),
    path('M6 48L20 37L9 29L33 17L21 42L31 46Z', red, 3));
  friend('sun', 2, L('En Raig', 'Rayito', 'Sunny'), 'glow', ['🌻'], path('M50 6L60 22L80 15L79 35L98 43L84 57L94 76L72 78L68 97L50 86L32 97L28 78L6 76L16 57L2 43L21 35L20 15L40 22Z', '#ff884c')
    + dot(50, 53, 32, '#ffe47a', 4) + face(50, 51), path('M20 43H80M25 43Q34 68 46 43M54 43Q66 68 75 43', ink));
  friend('serra', 3, L('Na Tramuntana', 'Tramontana', 'Tramuntana'), 'sing', ['🌿','♫'],
    path('M3 92L20 35L34 50L58 9L97 92Z', '#6fb8b1') + path('M39 42L58 9L77 50L57 37L53 47Z', cream, 3) +
    path('M4 91Q26 40 53 53Q77 50 96 91Q64 103 4 91', '#9eda6b') + face(51, 69),
    path('M8 68V42M5 45L15 42M4 47Q0 28 18 28Q19 47 4 47', aqua, 3));
  friend('stego', 0, L('En Cresta', 'Cresta', 'Spike'), 'dance', ['🌱'], feet +
    path('M11 68L3 42L15 41L13 19L32 26L44 9L60 32L78 23L80 59Z', '#ff7b76') +
    path('M4 81Q24 77 21 55Q35 28 56 48C72 18 108 56 92 77Q80 97 4 81', '#a8dd6d') + face(66, 61, .86),
    dot(25, 70, 5, cream) + dot(37, 61, 6, cream));
  friend('balloon', 1, L('En Buf', 'Soplo', 'Puff'), 'fly', ['☁️'], balloon + face(50, 44),
    path('M19 58Q50 87 81 58L72 74L62 68L50 79L38 68L28 74Z', aqua, 3));
  friend('moon', 2, L('Na Lluna', 'Luna', 'Luna'), 'sing', ['🌙','♫'],
    path('M63 8C-13 8 -6 103 57 97Q87 94 96 60Q36 71 63 8', '#e1d6ff') + dot(32, 32, 7, '#ac99e5') + face(36, 61, .87),
    group('translate(75 30) scale(1.7)', shine));
  friend('reef', 3, L('En Corall', 'Coral', 'Coral'), 'splash', ['🫧'],
    path('M24 94V71Q3 63 4 36Q10 23 19 36L25 48L20 16Q30 5 37 18L41 40L49 26Q61 21 61 36L49 59L69 49L72 17Q85 7 88 23L84 44Q98 35 97 53L77 70L70 94Z', pink)
    + path('M15 83Q15 53 50 53T85 83Q85 98 50 98T15 83', '#ff9170') + face(50, 72),
    dot(58, 12, 9, '#94efff', 3) + dot(55, 10, 3, 'white'));
  friend('ptera', 0, L('Na Ploma', 'Pluma', 'Feather'), 'fly', ['🪶'],
    path('M50 63L4 25L15 81Q31 65 50 98Q69 65 85 81L96 25Z', '#ba95ff') +
    path('M32 47L16 10L50 23Q80 20 80 50T50 76Q21 76 32 47', '#ff99d2') + face(54, 46, .95)
    + path('M39 55L71 55L55 87Z', '#ffa03c', 3), path('M11 44L28 59M89 44L72 59', 'none', 6));
  friend('plane', 1, L("N'Aleta", 'Alita', 'Wings'), 'fly', ['💨'], path('M39 66L3 61V45L38 39L43 16Q50 4 57 16L62 39L97 45V61L61 66L60 82L71 87V97L50 92L29 97V87L40 82Z', '#619cff') +
    dot(50, 57, 27, '#eafcff', 4) + face(50, 53, .9), path('M10 49V56M90 49V56', 'none', 6));
  friend('saturn', 2, L('En Cercles', 'Anillos', 'Rings'), 'spin', ['🪐'], dot(50, 54, 35, '#f498cd', 4) +
    path('M15 53Q-20 89 53 69Q105 52 87 34Q125 54 49 85Q-15 107 15 53', '#94ede1') + face(48, 47),
    dot(82, 83, 9, cream, 3));
  friend('sand', 3, L("N'Arena", 'Arena', 'Sandy'), 'dance', ['🐾'],
    path('M3 96L35 40L48 59L68 15L98 96Z', '#fc9d59') + path('M68 15L98 96H74Z', '#c96756', 3) +
    path('M3 96L45 22L83 96Z', '#ffe69a') + face(45, 70, .9), path('M36 45L45 22L56 45Z', aqua, 3));
  friend('rex', 0, L('En Queixal', 'Colmillo', 'Chomp'), 'hop', ['🦴'], feet +
    path('M3 50Q26 81 29 52Q22 10 61 12Q96 9 97 53L67 69L78 81Q13 103 3 50', '#f7974f') +
    path('M42 53H97L91 70L79 63L68 74L57 63L51 70Z', cream, 3) + face(64, 35, .9),
    path('M24 42L14 33L29 28L23 14L42 18Z', '#f65c78', 3));
  friend('rocket', 1, L('En Coet', 'Cohete', 'Zoom'), 'fly', ['🔥'],
    path('M38 80Q37 90 50 98Q63 90 62 80', '#ff893c') + path('M24 48Q3 55 6 91L37 74H63L94 91Q97 55 76 48', red) +
    path('M30 82Q9 35 50 4Q91 35 70 82Z', cream) + path('M30 27Q37 13 50 4Q63 13 70 27Z', red) +
    dot(50, 53, 21, '#90e9fc', 3) + face(50, 50, .72), path('M32 80H68V87H32Z', aqua, 3));
  friend('comet', 2, L('Na Cua', 'Colita', 'Streak'), 'fly', ['🌠'],
    path('M7 70Q9 42 41 16L39 35L95 6L74 43L95 38L58 88Z', '#83e7fb') + dot(36, 66, 31, '#af9dfd', 4) + face(36, 64),
    group('translate(65 33)', shine) + group('translate(78 49) scale(.7)', shine));
  friend('fuji', 3, L('En Fuji', 'Fuji', 'Fuji'), 'glow', ['🌸'],
    path('M3 94Q29 68 38 22H62Q71 68 97 94Z', '#7095ed') +
    path('M29 52L38 22H62L73 56L59 48L50 58L41 48Z', 'white', 3) + face(50, 71, .88),
    path('M34 16Q17 13 30 4H68Q89 13 70 16Z', pink, 3));

  W.add({ id: 'cards', name: L('El niu volador de la Pica', 'El nido volador de Pica', "Pip’s flying nest"),
    landmark, prizes, mount: 'scene', own: { lines, path, dot, group, pica, nest, wings, balloon },
    ground: ['#aa6441', '#583c51'], spots: [[25, 99], [50, 99], [75, 99]] });
})();
