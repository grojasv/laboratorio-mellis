// The scene of calendar: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in calendar.js.
//
// The year is a small round world she turns with her finger: twelve months of one landscape on its rim, a road that goes round it, and
// on the road, each in its month, the twelve characters. How it is made, from the back to the front:
//   sky     the island's own, with the colour of the month over it, and a wheel with the sun and the moon (a quick turn: days and nights)
//   back    one layer that turns: what stands beyond the horizon, the ground (a canvas, painted once) and what stands on the rim
//   folk    the characters: each one has a place on the road (a: degrees, r: how near) and walks to it by itself
//   front   the same turn as `back`: the signs of the months and what is near her
// To add something to a month: one line in LAND. The drawings are the land's (world/land/pieces.js) and the few of OWN.
(function () {
  const M = window.Mellis, W = M.world, P = window.Pieces;
  const { INK, MONTHS } = W.def('calendar').own;
  const { p, f, l, c, e, r, g, puff, leaf, eye, smile, cheek, spread, win, door } = P.tools, LAMP = P.LAMP;
  const L = (ca, es, en) => ({ ca, es, en });
  const mod = (n, m) => ((n % m) + m) % m, near = (d) => mod(d + 180, 360) - 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180, times = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- Words ----------
  const NAMES = {
    ca: ['Gener', 'Febrer', 'Març', 'Abril', 'Maig', 'Juny', 'Juliol', 'Agost', 'Setembre', 'Octubre', 'Novembre', 'Desembre'],
    es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  };
  // What each month is about: its sign says it
  const TELLS = [
    L('Al gener, foguerons i dimonis per Sant Antoni!', '¡En enero, hogueras y dimonis por Sant Antoni!', 'In January, bonfires and dancing dimonis!'),
    L('Al febrer, floreixen els ametllers!', '¡En febrero florecen los almendros!', 'In February, the almond trees blossom!'),
    L('Al març, fa vent i volen les milotxes!', '¡En marzo hace viento y vuelan las cometas!', 'In March, the wind blows and the kites fly!'),
    L("A l'abril, llibres i roses per Sant Jordi!", '¡En abril, libros y rosas por Sant Jordi!', "In April, books and roses for Sant Jordi!"),
    L('Al maig, el camp és ple de flors!', '¡En mayo, el campo está lleno de flores!', 'In May, the fields are full of flowers!'),
    L('Al juny, foc i mar la nit de Sant Joan!', '¡En junio, fuego y mar la noche de San Juan!', "In June, bonfires by the sea on Sant Joan night!"),
    L('Al juliol, gelats i banys a la cala!', '¡En julio, helados y baños en la cala!', 'In July, ice cream and a swim in the cove!'),
    L("A l'agost, festa al poble!", '¡En agosto, fiesta en el pueblo!', 'In August, the village has a party!'),
    L('Al setembre, collim el raïm!', '¡En septiembre recogemos la uva!', 'In September, we pick the grapes!'),
    L("A l'octubre, bunyols ben calents!", '¡En octubre, buñuelos calentitos!', 'In October, hot fritters called bunyols!'),
    L('Al novembre, castanyes torrades!', '¡En noviembre, castañas asadas!', 'In November, roasted chestnuts!'),
    L('Al desembre, neu i Nadal!', '¡En diciembre, nieve y Navidad!', 'In December, snow and Christmas!'),
  ];
  const T = {
    party: L("Festa al món de l'any!", '¡Fiesta en el mundo del año!', 'A party in the World of the Year!'),
    newYear: L('Una volta sencera! Bon any nou!', '¡Una vuelta entera! ¡Feliz año nuevo!', 'All the way round! Happy New Year!'),
  };

  // ---------- Drawings the land does not have ----------
  const snowy = (id, d, more) => () => P.box[id].art() + f(d, '#fff') + l(more, 'rgba(120,160,215,.75)', 2.4);
  const OWN = {
    castle: { box: [150, 138], tap: 'shake:heart', lamps: [[-47, 70, 34], [47, 70, 34]], art: () => r(40, 62, 70, 74, 2, '#ecd2a0') + f('M88 64 h20 v70 h-20 Z', P.tools.SH) + p('M36 66 V50 h12 v7 h10 v-7 h12 v7 h10 v-7 h12 v7 h10 v-7 h12 V66 Z', '#e0bd84') + door(58, 136, 34, 46, '#8a5637') +
      [12, 102].map((x) => r(x, 44, 36, 92, 2, '#f3dcae') + f(`M${x + 24} 46 h10 v88 h-10 Z`, P.tools.SH) + p(`M${x - 4} 48 V32 h9 v6 h9 v-6 h8 v6 h9 v-6 h9 V48 Z`, '#e0bd84') + p(`M${x + 12} 82 v-12 a6 6 0 0 1 12 0 v12 Z`, LAMP, 2.8) + l(`M${x + 8} 98 h8 M${x + 20} 112 h9 M${x + 6} 122 h7`, 'rgba(90,60,30,.4)', 2.4)).join('') +
      l('M30 32 V6 M120 32 V6', INK, 3.4) + p('M30 6 Q42 2 54 9 Q44 14 30 19 Z', '#ff5f7e', 2.8) + p('M120 6 Q132 2 144 9 Q134 14 120 19 Z', '#ffd23f', 2.8) + c(75, 78, 7, '#ff5f7e', 2.6) },
    roses: { box: [74, 62], tap: 'shake:rose', art: () => leaf(37, 38, 32, 20, 11, '#2f7a4f', '#45a860', '#74cb74') + [[14, 34], [30, 20], [48, 22], [61, 36], [38, 40], [22, 48], [53, 50]].map(([x, y]) => c(x, y, 7, '#e5383b', 2.4) + l(`M${x - 3} ${y} q3 -5 6 -1 q-1 4 -4 2`, '#ff9aa8', 1.8)).join('') },
    books: { box: [66, 48], tap: 'hop', art: () => r(4, 34, 56, 11, 2, '#3a9fe0', 3) + r(9, 23, 50, 11, 2, '#ffd23f', 3) + r(6, 12, 46, 11, 2, '#9b5de5', 3) + l('M12 39.5 h30 M16 28.5 h28 M14 17.5 h24', '#fff', 2) + l('M30 10 Q40 6 50 8', '#2d8a4e', 3.4) + c(54, 8, 6.5, '#e5383b', 2.4) },
    hive: { box: [62, 72], tap: 'shake:bee', art: () => l('M14 70 V58 M48 70 V58', INK, 7) + l('M14 70 V58 M48 70 V58', '#a8703f', 3.4) + r(6, 54, 50, 7, 2, '#c98a4f', 3) + p('M10 54 Q6 36 14 24 Q22 8 31 6 Q40 8 48 24 Q56 36 52 54 Z', '#ffcf4d') + l('M9 43 Q31 49 53 43 M13 30 Q31 36 49 30 M20 18 Q31 22 42 18', '#c98a1c', 3) + p('M24 54 v-6 a7 7 0 0 1 14 0 v6 Z', '#6b3f22', 2.6) },
    bee: { box: [26, 22], art: () => e(9, 7, 5, 4, '#e6f8ff', 1.8, -20) + e(16, 6, 5, 4, '#e6f8ff', 1.8, 20) + e(13, 14, 9, 6.5, '#ffd23f', 2.2) + l('M11 9 V19 M16 9 V19', INK, 2.4) },
    rose: { box: [18, 14], art: () => f('M2 9 Q2 1 9 2 Q17 4 15 10 Q9 14 2 9 Z', '#e5383b') + f('M5 9 Q5 4 10 4 Q9 9 5 9 Z', '#ff9aa8') },
    bunyol: { box: [26, 26], art: () => c(13, 13, 10.5, '#eba548', 2.6) + c(13, 13, 3.6, '#a5641f', 0) + c(8, 8, 1.6, '#fff', 0) + c(17, 7, 1.5, '#fff', 0) + c(19, 15, 1.5, '#fff', 0) },
    pan: { box: [118, 92], tap: 'pop:bunyol', lamps: [[0, 22, 110, '#ffb45c']], art: () => l('M30 88 L46 56 M88 88 L72 56 M59 90 V60', INK, 5) + g('translate(38 52) scale(.6 .5)', p('M35 4 Q58 26 54 46 Q50 64 34 64 Q16 62 16 44 Q18 34 26 28 Q28 36 33 34 Q28 20 35 4 Z', '#ff8c2e') + f('M35 30 Q46 42 42 52 Q38 58 33 56 Q24 52 28 42 Z', '#ffe27a')) +
      p('M8 40 Q12 62 59 62 Q106 62 110 40 Z', '#5a5672') + e(59, 40, 51, 13, '#3f3b55', 3.6) + e(59, 41, 44, 9.5, '#f1c04a', 0) + [[28, 38], [46, 42], [64, 37], [82, 41], [55, 33], [94, 37]].map(([x, y]) => c(x, y, 9, '#eba548', 2.6) + c(x, y - 1, 3, '#a5641f', 0) + c(x - 4, y - 5, 1.5, '#fff', 0)).join('') + l('M6 40 q-7 -4 -3 -9 M112 40 q7 -4 3 -9', INK, 4) },
    papers: { box: [230, 62], tap: 'pop:confetti', art: () => l('M2 6 Q58 52 115 30 Q172 52 228 6', INK, 2.8) + [[18, 17], [40, 28], [63, 35], [88, 35], [115, 30], [142, 35], [167, 35], [190, 28], [212, 17]].map(([x, y], i) => p(`M${x - 9} ${y} h18 v20 l-4.5 -5 -4.5 5 -4.5 -5 -4.5 5 Z`, ['#ff5f7e', '#ffd23f', '#4cc9f0', '#8ed36b', '#ff9f1c'][i % 5], 2.4) + c(x, y + 8, 2.6, '#fff', 0)).join('') },
    tub: { box: [88, 66], tap: 'pop:grape', art: () => [[22, 22], [36, 15], [52, 14], [66, 20], [29, 28], [44, 25], [59, 27]].map(([x, y]) => c(x, y, 9, '#8f4fc0', 2.6) + c(x - 3, y - 3, 2.2, '#d3a5f2', 0)).join('') + p('M6 28 H82 L74 63 H14 Z', '#c98a4f') + l('M26 30 L30 62 M44 30 V62 M62 30 L58 62', 'rgba(60,35,20,.45)', 2.4) + l('M8 38 H80 M12 54 H76', '#7c7a94', 4.6) },
    crib: { box: [104, 92], tap: 'glow', lamps: [[0, 30, 96, '#ffd98a'], [0, 86, 40]], art: () => p('M8 90 Q2 58 22 42 Q34 22 52 22 Q70 22 82 42 Q102 58 96 90 Z', '#a8794f') + f('M20 60 Q30 36 52 30 Q40 44 34 62 Z', '#c99a6c') + p('M22 90 V66 Q24 44 52 42 Q80 44 82 66 V90 Z', '#4a3350', 3) + c(52, 68, 17, 'rgba(255,217,122,.6)', 0) + p('M37 82 H67 L62 90 H42 Z', '#e8b04a', 2.6) + c(52, 77, 6.5, '#ffd9b8', 2.4) + l('M49 77 h1 M54 77 h1', INK, 2) + p('M26 90 V74 Q26 64 33 64 Q40 64 40 74 V90 Z', '#4c8fd6', 2.4) + c(33, 62, 5.5, '#ffd9b8', 2.2) + p('M64 90 V74 Q64 64 71 64 Q78 64 78 74 V90 Z', '#a8703f', 2.4) + c(71, 62, 5.5, '#ffd9b8', 2.2) + p('M52 0 l5 9 10 1 -7 7 2 10 -10 -5 -10 5 2 -10 -7 -7 10 -1 Z', LAMP, 2.8) },
    casaneu: { box: [118, 112], tap: 'house', get lamps() { return P.box.house1.lamps; }, art: snowy('house1', 'M8 48 L24 22 Q60 17 95 22 L111 48 Q104 58 97 50 Q91 60 83 51 Q76 59 68 51 Q60 60 52 51 Q44 58 36 51 Q28 60 20 51 Q13 57 8 48 Z M78 8 h15 v7 h-15 Z', 'M22 42 Q60 36 98 42') },
    pineu: { box: P.box.pine2.box, tap: 'shake:flake', art: snowy('pine2', 'M35 6 Q42 20 50 32 Q42 38 35 31 Q27 38 20 32 Q28 20 35 6 Z M22 46 Q34 52 48 46 Q54 56 60 64 Q50 70 44 62 Q35 70 27 62 Q18 70 10 64 Q17 56 22 46 Z M17 74 Q34 80 53 74 Q58 83 64 92 Q54 99 47 90 Q36 99 25 90 Q15 99 6 92 Q12 84 17 74 Z', 'M26 28 Q35 24 44 28 M18 60 Q34 54 52 60 M14 88 Q34 81 56 88') },
    boom: { box: [90, 90], tap: 'spark', art: () => spread(12, (i) => { const a = i * 30 * RAD, col = ['#ffd23f', '#ff6fb5', '#6fd8ff'][i % 3], q = (k) => `${(45 + Math.cos(a) * k).toFixed(1)} ${(45 + Math.sin(a) * k).toFixed(1)}`; return l(`M${q(14)} L${q(i % 2 ? 30 : 36)}`, col, 4) + `<circle cx="${q(i % 2 ? 37 : 42).split(' ')[0]}" cy="${q(i % 2 ? 37 : 42).split(' ')[1]}" r="2.6" fill="${col}"/>`; }) + c(45, 45, 5, '#fff', 0) },
    crab: { box: [52, 36], tap: 'hop', art: () => l('M12 24 L4 30 M14 28 L8 35 M40 24 L48 30 M38 28 L44 35', INK, 3.4) + l('M13 18 Q4 16 5 8 M39 18 Q48 16 47 8', INK, 4) + p('M5 9 Q0 3 6 1 Q12 3 9 9 Z M47 9 Q52 3 46 1 Q40 3 43 9 Z', '#ff6b4a', 2.4) + e(26, 22, 16, 11, '#ff6b4a', 3) + l('M21 12 V7 M31 12 V7', INK, 2.6) + eye(21, 6, 2.8) + eye(31, 6, 2.8) + smile(26, 22, 4) },
  };
  const boxOf = (id) => OWN[id] || P.box[id];
  const svg = (id) => (OWN[id] ? `<svg viewBox="0 0 ${OWN[id].box.join(' ')}" overflow="visible">${OWN[id].art()}</svg>` : P.svg(id));

  // ---------- The year, month by month ----------
  // Each thing: [drawing, degrees from the middle of the month, how far from the rim (− = nearer her), size, what moves it].
  //   B stands beyond the horizon (the ground hides its feet), M on the rim, F near her, in front of the road.
  // ground: the colour of the field and of the road · tint: the colour of its sky · air: what flies there
  const LAND = [
    { ground: ['#a5bd6a', '#e2cb98'], tint: ['#ffb27a', 0.62], air: ['spark', 'up'],
      B: [['house3', -12, -16, 0.72], ['fire', 0, -8, 1.28, 'flame'], ['house2', 12.5, -18, 0.74]],
      M: [['bonfire', -9, -12, 0.62, 'flame'], ['dimoni', 9.5, -14, 0.62]],
      F: [['fire', 9.5, -170, 0.5, 'flame'], ['sleepers', -9.5, -166, 0.56], ['tuft', 1, -212, 1], ['wall', -7, -234, 0.9]] },
    { ground: ['#9fd46c', '#ecd7a6'], tint: ['#ffcfe3', 0.85], air: ['petal', 'down'],
      B: [['almondPink', 0.5, -12, 1.28, 'sway'], ['cypress', -5.5, -14, 0.9]],
      M: [['almondPink', -11.5, -10, 0.98, 'sway'], ['almondPink', 11.5, -12, 0.9, 'sway']],
      F: [['sheep', -10, -168, 0.78], ['mask', 10.5, -172, 0.56], ['violets', 1.5, -210, 0.9], ['wall', 13, -218, 0.9], ['daisies', -8, -236, 0.8]] },
    { ground: ['#8bd564', '#eed9a4'], tint: ['#cdf3c0', 0.6], air: ['leafbit', 'side'],
      B: [['mill', 1.5, -10, 0.98]],
      M: [['kite', -11.5, -10, 0.72], ['kite2', 11, -10, 0.72], ['kitefly', -9.5, 74, 0.86, 'kite'], ['kitefly', 13, 88, 0.7, 'kite']],
      F: [['daisies', -9.5, -168, 1], ['rabbit', 10, -170, 0.86], ['sprout', 3, -210, 0.9], ['bush', -14, -218, 0.8], ['daisies', 10, -236, 0.8]] },
    { ground: ['#9cda72', '#f0dcb0'], tint: ['#ffe2a6', 0.6], air: ['rose', 'down'],
      B: [['castle', 0, -12, 1.06]],
      M: [['roses', -11.5, -12, 0.9, 'sway'], ['roses', 11.5, -12, 0.82, 'sway']],
      F: [['books', -10, -168, 0.86], ['roses', 11, -176, 0.66], ['daisies', 0, -212, 0.9], ['books', 9, -236, 0.6]] },
    { ground: ['#aede60', '#f0dcaa'], tint: ['#fff2a0', 0.7], air: ['butterfly', 'side'],
      B: [['olive', 0, -8, 1.2], ['house1', -12.5, -14, 0.74]],
      M: [['hive', 9, -12, 0.72], ['hive', 14, -16, 0.6], ['poppies', -7, -14, 0.8]],
      F: [['poppies', -10, -166, 1.05], ['donkey', 10, -172, 0.8], ['violets', -1, -208, 1], ['daisies', -12, -220, 0.9], ['sunflower', 14, -228, 0.7], ['poppies', 5, -240, 0.8]] },
    { ground: ['#ffdf96', '#f6cf86'], tint: ['#ff9468', 0.85], air: ['spark', 'up'], sea: true,
      B: [['lighthouse', -11.5, -12, 0.64], ['boom', 0.5, 86, 0.98, 'twinkle'], ['boom', 11, 92, 0.72, 'twinkle']],
      M: [['fire', 11.5, -14, 0.74, 'flame'], ['bonfire', -7.5, -14, 0.62, 'flame']],
      F: [['fire', -10.5, -142, 0.44, 'flame'], ['sail', 8, -194, 0.56, 'float'], ['fish', -7, -218, 0.7, 'float']] },
    { ground: ['#ffe6a6', '#f9d793'], tint: ['#94ecff', 0.7], air: ['gull', 'side'], sea: true,
      B: [['palm', 2, -10, 1.14, 'sway'], ['pine', -8, -16, 1, 'sway']],
      M: [['rock', -13.5, -14, 0.8], ['umbrella', 11, -20, 0.98], ['towel', 9.5, -26, 0.7]],
      F: [['crab', -10.5, -136, 0.6], ['llaut', 7.5, -202, 0.56, 'float'], ['buoy', -8, -198, 0.8, 'float']] },
    { ground: ['#f0d591', '#f5dfb0'], tint: ['#ffbe66', 0.72], air: ['confetti', 'down'],
      B: [['church', 0, -10, 1.02], ['house3', -12.5, -16, 0.74], ['house1', 13, -14, 0.76]],
      M: [['papers', 0, 28, 0.86, 'sway'], ['lamp', -7.5, -14, 0.8], ['lamp', 7.5, -14, 0.8]],
      F: [['piper', 10, -172, 0.74], ['dolphin', -10, -186, 0.62, 'float'], ['fountain', 11, -234, 0.6]] },
    { ground: ['#d3a266', '#efd6a4'], tint: ['#ffcb86', 0.7], air: ['leafred', 'side'],
      B: [['house2', 0, -6, 0.96], ['cypress', -5.5, -14, 0.9], ['cypress', 6, -14, 0.86]],
      M: [['vine', -11, -12, 0.98], ['vineRed', 11, -12, 0.98]],
      F: [['tub', -10, -170, 0.74], ['vintner', 10, -172, 0.74], ['vine', -5, -214, 0.8], ['vineRed', 7, -218, 0.8], ['vine', 1, -244, 0.8]] },
    { ground: ['#d9ba6a', '#efd9a8'], tint: ['#f9a257', 0.72], air: ['note', 'up'],
      B: [['house3', 9.5, -16, 0.82], ['house2', -3, -12, 0.9], ['house1', -13, -16, 0.7]],
      M: [['pan', -9, -16, 0.72], ['baker', 11, -12, 0.78]],
      F: [['stall1', 10.5, -176, 0.66], ['cat', -9.5, -168, 0.86], ['trough', -2, -218, 0.7], ['lamp', 14, -234, 0.6], ['tuft', -10, -232, 1]] },
    { ground: ['#c48f4e', '#e8cc98'], tint: ['#e89a58', 0.75], air: ['leafdry', 'down'],
      B: [['chestnutGold', 0.5, -12, 1.12, 'sway'], ['chestnut', -6.5, -20, 0.9, 'sway']],
      M: [['chestnutGold', -12, -10, 0.86, 'sway'], ['almondOchre', 11.5, -10, 0.92, 'sway']],
      F: [['mushrooms', -10, -168, 1.05], ['squirrel', 9.5, -170, 0.95], ['mushrooms', 3, -210, 0.8], ['mushrooms', 13, -218, 0.9], ['forester', -7.5, -238, 0.6]] },
    { ground: ['#f4f9ff', '#dbe9f8'], tint: ['#e6f1ff', 0.9], air: ['flake', 'down'],
      B: [['xmas', 0, -10, 0.72], ['casaneu', -12, -14, 0.82], ['pineu', 6.5, -18, 0.86]],
      M: [['snowman', 11, -12, 0.74], ['pineu', -6, -14, 0.7]],
      F: [['crib', -9.5, -178, 0.68], ['gifts', 9.5, -168, 0.7], ['king1', 15, -174, 0.5], ['king2', 20.5, -174, 0.5], ['king3', 26, -174, 0.5], ['pineu', 4, -234, 0.56], ['pineu', -9, -244, 0.5]] },
  ];
  // The rim is not a compass's circle: a hill for the kites, a dune, the wood
  const HILLS = [[60, 13, 9], [122, 7, 8], [152, 5, 6], [240, 7, 9], [299, 10, 9], [334, 6, 10]];
  const rise = (a) => HILLS.reduce((h, [at, up, wide]) => h + up * Math.exp(-((near(a - at) / wide) ** 2)), 0);
  const ROAD = -62; // where the characters stand

  // ---------- The ground, painted once on a canvas: fields that melt into each other, a road round the year, the sea and the snow ----------
  function paintGround(cv, R, z) {
    const S = 2 * (R + 22 * z), s = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1), 2000 / S), g2 = cv.getContext('2d'); // 2000: a tablet's memory, 16 MB
    cv.width = cv.height = Math.round(S * s); cv.style.cssText = `width:${S}px;height:${S}px;left:${-S / 2}px;top:${-S / 2}px`;
    g2.setTransform(s, 0, 0, s, (S * s) / 2, (S * s) / 2);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, between = (a, b) => a + rnd() * (b - a);
    const at = (a, rr) => [Math.sin(a * RAD) * rr, -Math.cos(a * RAD) * rr];
    const top = (a) => R + rise(a) * z;
    const ring = (fn, a0 = 0, a1 = 360, first = 'moveTo') => { for (let a = a0; a <= a1 + 0.01; a += 0.5) g2[a === a0 ? first : 'lineTo'](...at(a, fn(a))); };
    const area = (fn, a0, a1, color) => { g2.beginPath(); g2.moveTo(0, 0); ring(fn, a0, a1, 'lineTo'); g2.closePath(); g2.fillStyle = color; g2.fill(); };
    const line = (fn, a0, a1, color, w, dash) => { g2.beginPath(); ring(fn, a0, a1); g2.strokeStyle = color; g2.lineWidth = w; g2.setLineDash(dash || []); g2.stroke(); g2.setLineDash([]); };
    const conic = (i) => { const q = g2.createConicGradient(-Math.PI / 2, 0, 0); LAND.forEach((m, k) => [-9, 9].forEach((d) => q.addColorStop(mod(k * 30 + d, 360) / 360, m.ground[i]))); return q; };
    g2.lineCap = 'round'; g2.lineJoin = 'round';

    // the fields
    area(top, 0, 360, conic(0));
    g2.save(); g2.beginPath(); ring(top); g2.clip();
    // patches of field, lighter and darker, with a furrow or two
    for (let i = 0; i < 74; i++) {
      const a = between(0, 360), m = Math.round(a / 30) % 12, rr = R - between(8, 250) * z, [x, y] = at(a, rr);
      if (m === 11 || LAND[m].sea) continue;
      g2.save(); g2.translate(x, y); g2.rotate(a * RAD); g2.beginPath(); g2.ellipse(0, 0, between(22, 52) * z, between(9, 20) * z, between(-0.2, 0.2), 0, 7);
      g2.fillStyle = i % 2 ? 'rgba(255,255,220,.2)' : 'rgba(60,90,40,.12)'; g2.fill(); g2.restore();
    }
    // the vineyard: furrows
    for (let k = 0; k < 9; k++) line(() => R - (14 + k * 26) * z, 226.5 + (k % 2), 253.5 - (k % 3), k % 2 ? 'rgba(120,64,34,.26)' : 'rgba(255,226,170,.34)', 7 * z);
    // the paving of the squares: Sant Jordi, the village's feast, the street of the bunyols
    for (const [a0, a1] of [[80, 100], [199, 222], [260, 280]]) for (let q = 0; q < 6; q++) for (let a = a0 + (q % 2) * 1.6; a < a1; a += 3.4) {
      const [x, y] = at(a + between(-0.3, 0.3), R - (92 + q * 12.5) * z); g2.save(); g2.translate(x, y); g2.rotate(a * RAD); g2.beginPath(); g2.ellipse(0, 0, 7.4 * z, 4.6 * z, 0, 0, 7); g2.fillStyle = `rgba(${q % 2 ? '255,250,230' : '150,110,60'},${q % 2 ? 0.42 : 0.18})`; g2.fill(); g2.restore();
    }
    // the sea, from Sant Joan to the feast of the village: the beach, two lines of foam, deeper and deeper
    const wave = (d) => (a) => { const u = Math.min(1, (a - 133) / 8, (223 - a) / 8); return u <= 0 ? 0 : R - (d + 70 * (1 - u) ** 3 + 5 * Math.sin(a * 0.9) + 3 * Math.sin(a * 2.3 + 1)) * z; };
    const bay = (d, more, color) => { // its two sides go down to the middle of the world, winding
      const side = (a, turn, i) => { const rr = (i / 18) * (R - 172 * z); g2.lineTo(...at(a + (((more + 7 * Math.sin(i * 1.4 + a)) * turn * z) / Math.max(rr, 24 * z)) / RAD, rr)); };
      g2.beginPath(); g2.moveTo(0, 0); for (let i = 1; i <= 18; i++) side(133.5, -1, i); ring(wave(d), 134, 222, 'lineTo'); for (let i = 18; i; i--) side(222.5, 1, i); g2.closePath(); g2.fillStyle = color; g2.fill();
    };
    const water = g2.createRadialGradient(0, 0, 0, 0, 0, R - 96 * z);
    water.addColorStop(0, '#1b6fb4'); water.addColorStop(0.6, '#2596d2'); water.addColorStop(0.9, '#45c9dd'); water.addColorStop(1, '#9cecdf');
    bay(92, 11, 'rgba(196,140,70,.35)'); bay(96, 7, '#fff'); bay(102, 1, water);
    line(wave(112), 141, 215, 'rgba(255,255,255,.6)', 2.6 * z, [26 * z, 15 * z]);
    for (let i = 0; i < 46; i++) { const a = between(142, 210), rr = R - between(124, 250) * z; if (wave(120)(a) < rr) continue; line((x) => rr + Math.sin((x - a) * 1.4) * 1.6 * z, a, a + between(2, 5), 'rgba(255,255,255,.42)', 2.4 * z); }
    // the snow, with soft edges: it comes in November's end and stays till the first days of January
    const drift = (k) => { g2.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const rr = R + 20 * z - (i * (R + 20 * z)) / n, a = 313.5 - k + 2.6 * Math.sin(i * 1.3) + 1.6 * Math.sin(i * 2.9); g2[i ? 'lineTo' : 'moveTo'](...at(a, rr)); } for (let i = n; i >= 0; i--) { const rr = R + 20 * z - (i * (R + 20 * z)) / n; g2.lineTo(...at(348.5 + k + 2.6 * Math.sin(i * 1.7 + 2) + 1.5 * Math.sin(i * 3.1), rr)); } g2.closePath(); };
    drift(1.6); g2.fillStyle = 'rgba(214,232,250,.75)'; g2.fill(); drift(0); g2.fillStyle = '#f6faff'; g2.fill();
    for (let i = 0; i < 16; i++) { const a = i % 2 ? between(351, 365) : between(304, 313), [x, y] = at(a, R - between(6, 240) * z); g2.save(); g2.translate(x, y); g2.rotate(a * RAD); g2.beginPath(); g2.ellipse(0, 0, between(7, 17) * z, between(3, 6) * z, 0, 0, 7); g2.fillStyle = 'rgba(246,250,255,.92)'; g2.fill(); g2.restore(); }
    for (let i = 0; i < 26; i++) { const a = between(316, 344), rr = R - between(14, 250) * z; line((x) => rr + Math.sin((x - a) * 0.8) * 3 * z, a, a + between(2.5, 5), 'rgba(140,176,222,.4)', 3 * z); }

    // the road of the year
    const road = (a) => R + (ROAD - 1 + 2.5 * Math.sin(a * 0.21)) * z;
    line(road, 0, 360, 'rgba(70,50,60,.2)', 41 * z); line(road, 0, 360, conic(1), 35 * z);
    line((a) => road(a) + 11 * z, 0, 360, 'rgba(255,255,255,.4)', 4 * z, [30 * z, 22 * z]); line((a) => road(a) - 9 * z, 0, 360, 'rgba(110,70,40,.16)', 3 * z, [16 * z, 34 * z]);
    for (let i = 0; i < 120; i++) { const a = between(0, 360), [x, y] = at(a, road(a) + between(-14, 14) * z); g2.beginPath(); g2.ellipse(x, y, 2.4 * z, 1.6 * z, a * RAD, 0, 7); g2.fillStyle = 'rgba(120,80,50,.22)'; g2.fill(); }

    // what grows and what has fallen: tufts, flowers, petals, leaves, confetti
    const offRoad = (rr) => Math.abs(rr - (R + ROAD * z)) > 21 * z;
    const grass = ['rgba(70,110,40,.5)', 'rgba(52,120,48,.55)', 'rgba(44,124,48,.55)', 'rgba(52,130,56,.5)', 'rgba(70,130,40,.5)', 0, 0, 0, 'rgba(110,120,40,.5)', 'rgba(130,110,40,.42)', 'rgba(120,70,30,.4)', 0];
    for (let i = 0; i < 620; i++) {
      const a = between(0, 360), m = Math.round(a / 30) % 12, rr = R - Math.pow(rnd(), 0.8) * 255 * z;
      if (!grass[m] || !offRoad(rr) || (a > 311 && a < 351) || wave(88)(a) > rr) continue;
      const [x, y] = at(a, rr), h = between(4, 8) * z; g2.save(); g2.translate(x, y); g2.rotate(a * RAD); g2.beginPath();
      g2.moveTo(-3 * z, 0); g2.quadraticCurveTo(-3 * z, -h * 0.6, -5 * z, -h * 0.8); g2.moveTo(0, 0); g2.lineTo(0, -h); g2.moveTo(3 * z, 0); g2.quadraticCurveTo(3 * z, -h * 0.6, 5 * z, -h * 0.8);
      g2.strokeStyle = grass[m]; g2.lineWidth = 2 * z; g2.stroke(); g2.restore();
    }
    const strewn = [0, ['#ffc0da', '#fff', '#ff9ec7'], ['#fff', '#ffd23f'], ['#ff6b7d', '#fff', '#ffb3bd'], ['#ff6b5f', '#fff', '#ffd23f', '#c79bff', '#ff9ec7'], ['#fff3cf', '#e8a85c'], ['#fff', '#ffb59a', '#e8b878'], ['#ff5f7e', '#ffd23f', '#4cc9f0', '#8ed36b', '#ff9f1c'], ['#8f4fc0', '#d9573a'], ['#fff6dc', '#e88b3c'], ['#ff9f3c', '#e4572e', '#ffd05c', '#a83a34'], ['#fff', '#cfe0f5']];
    for (let i = 0; i < 1050; i++) {
      const a = between(0, 360), m = Math.round(a / 30) % 12, rr = R - Math.pow(rnd(), 0.8) * 250 * z, col = strewn[m];
      if (!col || (LAND[m].sea || m === 7) && wave(88)(a) > rr || ![1, 2, 3, 4, 10].includes(m) && i % 2 || (m === 2 || m === 9) && i % 3) continue;
      const [x, y] = at(a, rr), w = between(2, 3.8) * z; g2.beginPath(); g2.ellipse(x, y, w, w * (m === 10 ? 0.55 : 0.75), a * RAD + between(-0.8, 0.8), 0, 7); g2.fillStyle = col[i % col.length]; g2.fill();
    }
    // light along the edge
    line((a) => top(a) - 5 * z, 0, 360, 'rgba(255,255,255,.42)', 6 * z); line((a) => top(a) - 15 * z, 0, 360, 'rgba(255,255,255,.16)', 14 * z);
    g2.restore();
    g2.beginPath(); ring(top); g2.closePath(); g2.strokeStyle = INK; g2.lineWidth = 4 * Math.max(0.9, z); g2.stroke();
  }
  // The same by night: only when a night comes
  function dimGround(cv, dim) {
    const n = dim.getContext('2d'); dim.width = dim.height = cv.width; dim.style.cssText = cv.style.cssText;
    n.drawImage(cv, 0, 0); n.globalCompositeOperation = 'source-atop'; n.fillStyle = 'rgba(34, 44, 130, .56)'; n.fillRect(0, 0, cv.width, cv.width);
  }
  // Far mountains all round, in one pale colour: they turn slower than the world
  const MOUNTAINS = (() => {
    let d = '', seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pt = (a, rr) => `${(Math.sin(a * RAD) * rr).toFixed(1)} ${(-Math.cos(a * RAD) * rr).toFixed(1)}`;
    for (let a = 0; a < 360; a += 12) { const h = 1.1 + rnd() * 0.12; d += `${a ? 'L' : 'M'}${pt(a, 104)} Q${pt(a + 2, 104 + (h * 100 - 104) * 0.4)} ${pt(a + 4 + rnd() * 2, h * 100)} Q${pt(a + 7, h * 100 - 1)} ${pt(a + 8, h * 100 - 4 - rnd() * 4)} `; }
    return `<svg viewBox="-125 -125 250 250"><path d="${d}Z" fill="#fff"/></svg>`;
  })();

  // ---------- Two neighbours of the year, together: what they do (a on the left, b on the right) ----------
  const K = (x, y, rot = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${rot}deg) scale(${sx}, ${sy})` }), O = K(0, 0);
  const PAIRS = [
    { say: L("En Dimoniet i n'Ametlleret torren ametlles!", '¡El Dimoniet y el Almendrito tuestan almendras!', 'Little Dimoni and Almond Sprout roast almonds!'), ms: 2600, bits: ['petal', 'spark', 'date'],
      a: [O, K(10, -8, 10), O, K(10, -8, 10), K(26, -20, 14), K(14, 0, 8), O], b: [O, O, K(0, 0, -6), K(0, 0, 7), K(-4, 0, -12), K(4, -26, 12), O] },
    { say: L("Na Milotxa fa volar els pètals de n'Ametlleret!", '¡La Cometa hace volar los pétalos del Almendrito!', "Kitey blows Almond Sprout's petals sky high!"), ms: 2800, bits: ['petal', 'petal', 'petal'], many: 18,
      a: [O, K(0, 0, -8), K(0, 0, 9, 1.06), K(0, 0, -8), K(0, 0, 9, 1.06), O], b: [O, K(-60, -70, -20), K(-130, -40, -60), K(-90, 10, -180), K(-20, -60, -300), K(0, 0, -360)] },
    { say: L('En Draquet bufa i na Milotxa puja fins als núvols!', '¡El Dragoncito sopla y la Cometa sube hasta las nubes!', 'Rose Dragon puffs and Kitey flies up to the clouds!'), ms: 2800, bits: ['smoke', 'spark'],
      b: [O, K(0, 0, 0, 1.18, 1.1), K(-10, 0, -14, 1.02), K(0, 0, 0), K(0, 0, 0, 1.18, 1.1), K(-10, 0, -14), O], a: [O, O, K(-10, -120, -30, 0.9), K(10, -90, 20, 0.95), K(5, -100, 0), K(-10, -190, -360, 0.75), O] },
    { say: L("N'Abella fa pessigolles al nas d'en Draquet!", '¡La Abejita le hace cosquillas en la nariz al Dragoncito!', "Buzzy Bee tickles Rose Dragon's nose!"), ms: 3000, bits: ['rose', 'heart'],
      a: [O, O, K(0, 0, -5), K(0, 0, 5), K(0, 4, -14, 1.12, 0.92), K(12, -6, 18), O], b: [O, K(-60, -46, -14), K(-52, -54, 8), K(-60, -48, -8), K(-54, -54, 6), K(60, -110, 380), O] },
    { say: L("N'Abella i en Coet fan una carrera!", '¡La Abejita y el Cohete hacen una carrera!', 'Buzzy Bee and Rocket have a race!'), ms: 2800, bits: ['bee', 'star'],
      a: [O, K(-10, 4, -10, 1.08, 0.9), K(60, -90, 20), K(170, -60, 40), K(120, -20, 10), O], b: [O, K(0, 4, 0, 1.1, 0.88), K(-20, -170, 4), K(-90, -190, -60), K(-60, -60, -10), O] },
    { say: L('En Coet fon una miqueta en Gelatet!', '¡El Cohete derrite un poquito al Heladito!', 'Rocket melts Scoopy Cone a little!'), ms: 2800, bits: ['drop', 'spark'],
      a: [O, K(0, 4, 0, 1.1, 0.9), K(14, -30, 12), K(18, -30, 8), K(14, -30, 14), O, K(0, -10, -6)], b: [O, O, K(0, 0, 4), K(0, 2, -3, 1.18, 0.78), K(0, 3, 3, 1.4, 0.5), K(0, 0, -4, 0.92, 1.1), O] },
    { say: L("En Gelatet navega damunt d'en Flamenc!", '¡El Heladito navega encima del Flamenco!', 'Scoopy Cone sails on Pool Flamingo!'), ms: 3200, bits: ['drop', 'drop', 'heart'], over: 'a',
      a: [O, K(40, -90, 20, 0.8), K(76, -52, 0, 0.8), K(70, -54, -10, 0.8), K(82, -50, 10, 0.8), K(70, -54, -10, 0.8), O], b: [O, O, K(0, 4, 0, 1.08, 0.94), K(-6, 0, -8), K(6, 0, 8), K(-6, 0, -8), O] },
    { say: L('En Flamenc i en Raïmet trepitgen raïm!', '¡El Flamenco y el Racimito pisan la uva!', 'Pool Flamingo and Grapey stomp on the grapes!'), ms: 2800, bits: ['grape', 'grape', 'note'],
      a: [O, K(0, -34), K(0, 4, 0, 1.14, 0.82), K(0, -34), K(0, 4, 0, 1.14, 0.82), K(0, -34), K(0, 4, 0, 1.14, 0.82), O], b: [O, K(0, 4, 0, 1.14, 0.82), K(0, -34), K(0, 4, 0, 1.14, 0.82), K(0, -34), K(0, 4, 0, 1.14, 0.82), K(0, -34), O] },
    { say: L('En Raïmet i en Bunyolet ballen en rodona!', '¡El Racimito y el Buñuelito bailan en corro!', 'Grapey and Bouncy Bunyol dance in a ring!'), ms: 3200, bits: ['note', 'grape', 'bunyol'], ring: true,
      a: [O, K(48, 10, 8, 1.08), K(96, 0, 0), K(48, -12, -8, 0.88), O, K(48, 10, 8, 1.08), K(96, 0, 0), K(48, -12, -8, 0.88), O], b: [O, K(-48, -12, 8, 0.88), K(-96, 0, 0), K(-48, 10, -8, 1.08), O, K(-48, -12, 8, 0.88), K(-96, 0, 0), K(-48, 10, -8, 1.08), O] },
    { say: L('En Bunyolet rodola i na Castanya fa un bot!', '¡El Buñuelito rueda y la Castaña pega un salto!', 'Bouncy Bunyol rolls and Poppy Chestnut jumps!'), ms: 2800, bits: ['chestnutbit', 'leafdry'],
      a: [O, K(-24, 0, -90), K(60, 0, 360), K(30, 0, 300), K(60, 0, 360), K(20, 0, 60), O], b: [O, O, K(6, -120, 160, 0.95), K(0, 4, 360, 1.12, 0.84), K(0, -60, 360), K(0, 0, 360), K(0, 0, 360)] },
    { say: L("Na Castanya escalfa n'Estrelleta amb una abraçada!", '¡La Castaña calienta a la Estrellita con un abrazo!', 'Poppy Chestnut warms Christmas Star with a hug!'), ms: 3000, bits: ['heart', 'flake', 'heart'],
      a: [O, K(16, 0, 8), K(26, 0, 12, 1.05), K(24, 0, 8, 1.05), K(26, 0, 12, 1.05), O], b: [O, K(3, 0, 3), K(-20, 0, -12, 1.05), K(-22, 0, -8, 1.05), K(-20, 0, -12, 1.05), O] },
    { say: L("N'Estrelleta i en Dimoniet fan la festa d'any nou!", '¡La Estrellita y el Dimoniet celebran el año nuevo!', "Christmas Star and Little Dimoni celebrate New Year!"), ms: 3200, bits: ['star', 'confetti', 'confetti2'], many: 18, boom: true,
      a: [O, K(0, 4, 0, 1.1, 0.88), K(10, -150, 360, 0.9), K(10, -160, 380, 0.95), K(0, -90, 400), K(0, 0, 360), K(0, 0, 360)], b: [O, K(0, -14, -14), K(0, 0, 14), K(0, -14, -14), K(0, 0, 14), K(0, -40, 0), O] },
  ];

  // ---------- A character in a month that is not its own ----------
  // What it wears there (in the 100 × 100 of its drawing; the face of each one: its eyes, the top of its head) and what happens to it
  const FACE = { dimoni: [50, 36, 16], ametller: [50, 32, 8], milotxa: [50, 42, 14], drac: [48, 32, 15], abella: [50, 46, 27], coet: [50, 42, 11], gelat: [50, 29, 10], flamenc: [66, 25, 14], raim: [50, 42, 24], bunyol: [50, 41, 18], castanya: [50, 47, 17], estrella: [50, 48, 16] };
  const WEAR = {
    hat: (x, y, top) => g(`translate(${x} ${top + 5})`, p('M-19 4 Q-18 -20 0 -20 Q18 -20 19 4 Z', '#4c8fd6', 3) + l('M-12 -4 l4 -6 4 6 4 -6 4 6 4 -6 4 6', '#fff', 2.4) + r(-22, 1, 44, 9, 4.5, '#fff', 3) + c(0, -23, 6, '#fff', 2.8)),
    glasses: (x, y) => g(`translate(${x} ${y})`, p('M-20 -5 H20 Q21 9 11 9 Q3 9 1 -1 H-1 Q-3 9 -11 9 Q-21 9 -20 -5 Z', '#2a2740', 2.6) + l('M-15 -1 l5 5 M6 -1 l5 5', '#8fdcff', 2.6)),
    ring: () => p('M8 78 Q8 64 50 64 Q92 64 92 78 Q92 94 50 94 Q8 94 8 78 Z M28 76 Q30 70 50 70 Q70 70 72 76 Q70 81 50 81 Q30 81 28 76 Z', '#ff6b5f', 3.2) + l('M18 68 L24 74 M50 82 V93 M82 68 L76 74', '#fff', 7),
    flower: (x, y, top) => g(`translate(${x + 15} ${top + 3}) rotate(14)`, spread(5, (i) => g(`rotate(${i * 72})`, e(0, -7, 5, 6.5, '#fff', 2.2))) + c(0, 0, 4.6, '#ffd23f', 2.2)),
    butterfly: (x, y, top) => g(`translate(${x} ${top - 5}) scale(1.1)`, p('M0 0 Q-14 -16 -16 -2 Q-15 8 0 3 Q15 8 16 -2 Q14 -16 0 0 Z', '#ff8cc6', 2.4) + l('M0 -4 V6', INK, 3.4)),
    leaf: (x, y, top) => g(`translate(${x - 4} ${top + 1}) rotate(-16)`, p('M-16 4 Q-14 -13 14 -13 Q17 6 -16 4 Z', '#e8772e', 2.8) + l('M-16 4 Q-4 0 9 -8', INK, 2)),
    umbrella: (x) => l(`M${x + 34} 72 V-6`, INK, 5) + l(`M${x + 34} 72 V-6`, '#ffd23f', 2) + p(`M${x - 28} 2 Q${x + 2} -44 ${x + 58} 4 Q${x + 48} -4 ${x + 39} 3 Q${x + 28} -6 ${x + 17} 2 Q${x + 5} -6 ${x - 6} 2 Q${x - 17} -5 ${x - 28} 2 Z`, '#ff5f7e', 3),
    puddle: () => p('M4 95 Q10 86 34 88 Q54 82 74 88 Q97 87 97 95 Q92 103 50 102 Q8 103 4 95 Z', '#8fdcff', 2.8) + l('M24 94 q10 -4 20 -2', '#fff', 3),
    ice: () => p('M6 14 L22 -4 H88 L98 12 V92 L88 100 H12 L4 90 Z', 'rgba(170,226,255,.62)', 3.6) + l('M18 12 L34 2 M16 28 L48 6 M82 60 V84 M90 56 V72', '#fff', 4),
    heap: () => leaf(50, 78, 48, 26, 12, '#a8542e', '#d97a34', '#f3a64a') + [[20, 70], [40, 60], [62, 64], [80, 74], [50, 84], [30, 86]].map(([x, y], i) => p(`M${x - 8} ${y + 3} q1 -9 15 -8 q1 10 -15 8 Z`, ['#ffd05c', '#e4572e', '#ff9f3c'][i % 3], 2)).join(''),
  };
  const HAPPENS = {
    brr: { wear: 'hat', say: L('Brrr, quin fred!', '¡Brrr, qué frío!', 'Brrr, it\'s freezing!'), bits: ['flake'], ms: 1500, to: [O, ...times(10).map((i) => (i % 2 ? K(-5, 0, -2.5, 0.97, 1) : K(5, 0, 2.5, 0.97, 1))), O], play: () => times(9).forEach((i) => W.note(i % 2 ? 460 : 520, i * 0.09, 0.05, 'square', 0.04)) },
    ice: { wear: 'hat', pop: 'ice', say: L("Ui, m'he fet de gel!", '¡Uy, me he hecho de hielo!', "Oh no, I'm an ice cube!"), bits: ['flake', 'spark'], ms: 2300, to: [O, K(0, 0, 0), K(4, 0, 3), K(-4, 0, -3), K(6, 0, 5), K(-6, 0, -5), K(0, -20, 0, 1.08), O], play: () => { W.note(1400, 0, 0.5, 'sine', 0.1, 2400); W.note(900, 1.7, 0.2, 'square', 0.06, 300); } },
    melt: { wear: 'puddle', say: L('Ai, que em fonc! Ha, ha, ha!', '¡Ay, que me derrito! ¡Ja, ja, ja!', "Oh, I'm melting! Ha, ha, ha!"), bits: ['drop'], ms: 2600, to: [O, K(0, 2, 3, 1.08, 0.88), K(0, 3, -3, 1.26, 0.6), K(0, 4, 0, 1.55, 0.26), K(0, 4, 2, 1.5, 0.32), K(0, 4, -2, 1.55, 0.27), K(0, -16, 0, 0.88, 1.16), O], play: () => { W.note(620, 0, 1.1, 'sine', 0.14, 170); [0, 1, 2].forEach((i) => W.note(520, 1.4 + i * 0.14, 0.1, 'triangle', 0.13, 660)); } },
    cool: { wear: 'glasses', say: L("Que bé que s'està al sol!", '¡Qué bien se está al sol!', "It's lovely in the sun!"), bits: ['spark'], ms: 1900, to: [O, K(0, 0, -12), K(0, -4, -12), K(0, 0, -12), K(0, -4, 12), K(0, 0, 12), O], play: () => [392, 494, 587, 740].forEach((h, i) => W.note(h, i * 0.18, 0.4, 'triangle', 0.12)) },
    swim: { wear: 'ring', say: L("Tothom a l'aigua!", '¡Al agua, patos!', 'Everybody into the water!'), bits: ['drop'], ms: 1900, to: [O, K(0, 5, 0, 1.1, 0.88), K(0, -60, 200), K(0, -20, 350), K(0, 6, 360, 1.2, 0.74), K(0, -6, 360), K(0, 0, 360)], play: () => { W.note(500, 0, 0.3, 'sine', 0.14, 900); W.note(900, 0.95, 0.4, 'sine', 0.16, 160); } },
    atxim: { wear: 'flower', say: L('Atxim! Quantes flors!', '¡Achís! ¡Cuántas flores!', 'Atishoo! So many flowers!'), bits: ['petal'], many: 14, ms: 1700, to: [O, K(0, 0, -6, 1.02, 1.04), K(0, -4, -12, 1.04, 1.1), K(0, -4, -14, 1.05, 1.12), K(4, 4, 22, 1.16, 0.82), K(0, -8, 0), O], play: () => { W.note(420, 0, 0.7, 'sine', 0.1, 700); W.note(900, 0.95, 0.25, 'sawtooth', 0.08, 200); } },
    butter: { wear: 'butterfly', say: L('Ai, quines pessigolles!', '¡Ay, qué cosquillas!', 'Hee hee, that tickles!'), bits: ['butterfly'], ms: 1900, to: [O, K(-4, 0, -8), K(4, -4, 8), K(-4, 0, -8), K(4, -4, 8), K(-3, 0, -5), K(0, -14), O], play: () => times(7).forEach((i) => W.note(700 + (i % 3) * 120, i * 0.13, 0.1, 'triangle', 0.1, 900)) },
    wind: { wear: 'leaf', say: L('Ui, quin vent que fa!', '¡Uy, qué viento hace!', 'Whoosh, what a wind!'), bits: ['leafdry', 'leafred'], many: 12, ms: 2200, to: [O, K(-10, 0, -16), K(-30, -50, -120), K(20, -100, -260), K(40, -60, -340), K(0, 4, -360, 1.1, 0.88), K(0, 0, -360)], play: () => { W.note(300, 0, 1.2, 'sine', 0.12, 1000); W.note(1000, 0.9, 0.8, 'sine', 0.09, 340); } },
    rain: { wear: 'umbrella', say: L('Plou! Sort del paraigua!', '¡Llueve! ¡Menos mal que hay paraguas!', "It's raining! Hooray for umbrellas!"), bits: ['drop'], many: 14, ms: 2200, to: [O, K(0, 4, 0, 1.08, 0.9), K(4, -60, 8), K(-6, -74, -8), K(5, -40, 6), K(0, 3, 0, 1.06, 0.92), O], play: () => times(12).forEach((i) => W.note(1200 + ((i * 7) % 5) * 160, i * 0.11, 0.06, 'sine', 0.07)) },
    leaves: { wear: 'leaf', pop: 'heap', say: L('Cucut! Quantes fulles!', '¡Cucú! ¡Cuántas hojas!', 'Peekaboo! So many leaves!'), bits: ['leafred', 'leafdry'], many: 14, ms: 2300, to: [O, K(0, 40, 0, 1, 0.6), K(3, 40, 0, 1, 0.6), K(-3, 40, 0, 1, 0.6), K(0, 38, 0, 1, 0.62), K(0, -40, 0, 0.94, 1.1), O], play: () => { W.note(240, 0.2, 0.1, 'triangle', 0.1); W.note(260, 0.6, 0.1, 'triangle', 0.1); W.note(500, 1.5, 0.3, 'triangle', 0.18, 1000); } },
    steam: { say: L('Aquí no fa gens de fred!', '¡Aquí no hace nada de frío!', "I'm not cold at all!"), bits: ['smoke', 'spark'], ms: 1700, to: [O, K(0, 4, 0, 1.12, 0.88), K(0, -30, -8), K(0, 4, 0, 1.12, 0.88), K(0, -30, 8), O], play: () => { W.note(180, 0, 0.5, 'sawtooth', 0.04, 90); W.note(330, 0.5, 0.3, 'triangle', 0.14, 660); } },
  };
  // winter, spring, summer, autumn
  const AWAY = {
    dimoni: 'steam atxim cool leaves', ametller: 'brr butter cool wind', milotxa: 'ice butter cool wind', drac: 'steam atxim swim rain', abella: 'brr butter swim rain', coet: 'steam butter swim rain',
    gelat: 'brr atxim melt leaves', flamenc: 'ice atxim swim leaves', raim: 'ice butter cool wind', bunyol: 'brr atxim swim rain', castanya: 'brr butter melt leaves', estrella: 'brr atxim melt wind',
  };
  const pale = (hex) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.35 + 255 * 0.65)).join(',')})`; // blue and orange make mud: there is a pale strip between them
  const seasonOf = (m) => Math.floor(mod(m + 1, 12) / 3);   // 0 winter: December, January, February
  const happens = (id, m) => AWAY[id].split(' ')[seasonOf(m)];

  // ---------- Style ----------
  const STYLE = `<style>
  .yw { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; }
  .yw :is(svg, canvas) { display: block; }
  .yw-sky, .yw-sky > div { position: absolute; inset: 0; pointer-events: none; }
  .yw-night { opacity: 0; background: radial-gradient(circle, #fff 0 1.4px, transparent 2px) 12px 20px / 97px 83px, radial-gradient(circle, #ffe9a8 0 1.8px, transparent 2.4px) 60px 46px / 151px 127px, radial-gradient(circle, #fff 0 1px, transparent 1.6px) 38px 8px / 61px 71px, linear-gradient(#171d4d, #45458c 60%); }
  .yw-day { opacity: 0; background: linear-gradient(#6ec6f8, #d6f1ff 60%); }
  .yw-orb { position: absolute; left: 0; top: 0; width: 56px; height: 56px; margin: -28px; padding: 0; border-radius: 50%; background: none; border: 0; will-change: transform; }
  .yw-orb svg { width: 100%; overflow: visible; } .yw-orb::before { content: ''; position: absolute; inset: -40%; border-radius: 50%; background: radial-gradient(circle, rgba(255, 226, 120, .65), transparent 68%); } .yw-orb.moon::before { background: radial-gradient(circle, rgba(220, 228, 255, .5), transparent 68%); }
  .yw-seat { position: absolute; width: min(27%, 104px); translate: -50% -34%; padding: 0; background: none; line-height: 0; opacity: .96; } .yw-seat svg { width: 100%; overflow: visible; }
  .yw-turn { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
  .yw-far { opacity: .5; transition: opacity .5s; } .yw-dark .yw-far { opacity: .1; } .yw-far svg { position: absolute; }
  .yw-ground { position: absolute; pointer-events: none; max-width: none; }
  .yw-m { position: absolute; left: 0; top: 0; width: 0; height: 0; } .yw-m.off { display: none; }
  .yw-t { position: absolute; display: block; transform-origin: 50% 100%; } .yw-t > svg, .yw-t > u { width: 100%; height: 100%; overflow: visible; transform-origin: 50% 100%; }
  .yw-t > u { position: absolute; left: 0; top: 0; line-height: 0; } .yw-t > u svg { width: 100%; overflow: visible; }
  .yw-t b { position: absolute; display: none; border-radius: 50%; translate: -50% 50%; pointer-events: none; background: radial-gradient(circle, var(--c, rgba(255, 224, 120, .95)), transparent 68%); opacity: .8; }
  .yw-dark .yw-t b { display: block; } .yw-ground.dim { opacity: 0; transition: opacity .3s; } .yw-dark .yw-ground.dim { opacity: 1; } .yw-dark .yw-t > svg { filter: brightness(.66) saturate(.9); } .yw-dark .yw-t.lit > svg { filter: none; }
  .yw-flame > svg { animation: yw-flame .5s ease-in-out infinite alternate; } .yw-sway > svg { animation: yw-sway 4.2s ease-in-out infinite alternate; } .yw-float > svg { animation: yw-float 2.6s ease-in-out infinite alternate; }
  .yw:not(.yw-dark) .yw-twinkle { display: none; } .yw-kite > svg { animation: yw-kite 3.4s ease-in-out infinite alternate; } .yw-twinkle > svg { transform-origin: 50% 50% !important; animation: yw-twinkle 1.9s ease-in-out infinite; } .yw-t:nth-child(even) > svg { animation-delay: -1.1s; } .yw-t > u { transform-origin: 50% 50%; animation: yw-round 9s linear infinite; }
  @keyframes yw-flame { from { transform: scale(1.03, .95); } to { transform: scale(.97, 1.06) skewX(2deg); } } @keyframes yw-sway { from { transform: rotate(-1.8deg); } to { transform: rotate(1.8deg); } } @keyframes yw-float { from { transform: translateY(-3%) rotate(-3deg); } to { transform: translateY(4%) rotate(3deg); } }
  @keyframes yw-kite { from { transform: translate(-9%, 5%) rotate(-10deg); } to { transform: translate(9%, -7%) rotate(9deg); } } @keyframes yw-twinkle { 0%, 100% { transform: scale(.3); opacity: 0; } 35% { transform: scale(1); opacity: 1; } 75% { transform: scale(1.12); opacity: 0; } } @keyframes yw-round { to { transform: rotate(360deg); } }
  .yw-shade { position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle at 36% 5%, rgba(255, 255, 255, .26), transparent 26%); }
  .yw-deep { position: absolute; inset: auto 0 0; pointer-events: none; background: linear-gradient(transparent, var(--deep)); }
  .yw-veil { position: absolute; inset: 0; background: #141a4a; opacity: 0; pointer-events: none; }
  .yw-say { position: absolute; left: 50%; width: 0; height: 0; }
  .yw-f { position: absolute; left: 0; top: 0; width: var(--w); transform-origin: 50% 100%; will-change: transform; pointer-events: none; } .yw-f.off { display: none; }
  .yw-f::before { content: ''; position: absolute; left: 14%; right: 14%; bottom: -4%; height: 13%; border-radius: 50%; background: rgba(42, 31, 92, .22); }
  .yw-b { position: relative; transform-origin: 50% 96%; } .yw-b .w-prize { display: block; width: 100%; touch-action: none; pointer-events: auto; cursor: grab; }
  .yw-f.held .yw-b { filter: drop-shadow(0 16px 7px rgba(30, 20, 50, .35)); } .yw-f.held::before { opacity: 0; }
  .yw-wear { position: absolute; inset: 0; width: 100%; overflow: visible; pointer-events: none; animation: yw-in .3s cubic-bezier(.3, 1.6, .6, 1); transform-origin: 50% 60%; } .yw-wear.under { z-index: -1; } @keyframes yw-in { from { transform: scale(.3); opacity: 0; } }
  .yw.yw-dark .w-pic.w-l0 > svg { filter: brightness(0) invert(1); opacity: .42; } .yw:not(.yw-dark) .w-pic.w-l0 > svg { filter: brightness(0) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff); opacity: .5; }
  .yw-sign { position: absolute; display: flex; align-items: center; justify-content: center; min-width: 94px; height: 33px; padding: 0 12px 1px; translate: -50% -100%; white-space: nowrap; font-weight: 700; font-size: 1.02rem; line-height: 1; color: #5a3415; background: linear-gradient(#ffe0a3, #eebf74); border: 3px solid var(--ink); border-radius: 11px; box-shadow: 0 3px 0 #a8703f, 0 5.5px 0 var(--ink); transform-origin: 50% 100%; }
  .yw-sign::before { content: ''; position: absolute; inset: -9px -4px -13px; } .yw.feast .yw-sign { opacity: 0; pointer-events: none; } .yw-sign { transition: opacity .3s; } .yw-sign:active { filter: brightness(1.08); }
  .yw-dark .yw-sign { background: linear-gradient(#e8c07c, #c9954f); }
  .yw-air { position: absolute; inset: 0; pointer-events: none; overflow: hidden; } .yw-air i { position: absolute; line-height: 0; animation: var(--k) var(--t) var(--d) linear infinite; } .yw-air svg { width: 100%; overflow: visible; }
  @keyframes yw-down { from { transform: translate(0, -8cqh); } 30% { transform: translate(18px, 26cqh) rotate(100deg); } 65% { transform: translate(-10px, 62cqh) rotate(200deg); } to { transform: translate(14px, 104cqh) rotate(330deg); } }
  @keyframes yw-up { from { transform: translate(0, 60cqh) scale(.5); opacity: 0; } 20% { opacity: 1; } 60% { transform: translate(14px, 22cqh) scale(1); opacity: 1; } to { transform: translate(-8px, -8cqh) scale(.6); opacity: 0; } }
  @keyframes yw-side { from { transform: translate(-14cqw, 0); } 25% { transform: translate(18cqw, 5cqh) rotate(-10deg); } 50% { transform: translate(48cqw, -3cqh) rotate(12deg); } 75% { transform: translate(80cqw, 5cqh) rotate(-8deg); } to { transform: translate(112cqw, -2cqh) rotate(8deg); } }
  .yw-other ~ .wl-fall { display: none; }                                             /* she is in another month than the land's */
  .yw-bit { position: absolute; left: 0; top: 0; z-index: 90; line-height: 0; pointer-events: none; } .yw-bit svg { width: 100%; overflow: visible; }
  .yw-party { position: absolute; right: 10px; bottom: 12px; z-index: 80; width: 62px; height: 62px; padding: 0; border-radius: 50%; font-size: 1.75rem; line-height: 1; background: #ff6fb5; border: 4px solid var(--ink); box-shadow: 0 5px 0 var(--ink); } .yw-party:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); } .yw-party.on { background: var(--yellow); }
  @media (prefers-reduced-motion: reduce) { .yw-t > *, .yw-air i { animation: none !important; } .yw-air { display: none; } }
  </style>`;

  let kept = null; // the month she was looking at, when the corner is drawn again (another language)

  W.mount('calendar', (stage, api) => {
    const calm = api.calm, dark0 = api.light.dark, today = api.date().getMonth(), hour = api.light.hour;
    const spots = W.def('calendar').spots;
    stage.innerHTML = `${STYLE}<div class="yw" data-turns><div class="yw-sky"><div class="yw-tint"></div><div class="yw-tint"></div><div class="yw-day"></div><div class="yw-night"></div></div>
      <button class="yw-orb sun" aria-hidden="true" tabindex="-1">${P.svg('sun')}</button><button class="yw-orb moon" aria-hidden="true" tabindex="-1">${P.svg('moon')}</button>
      <div class="yw-turn yw-far">${MOUNTAINS}</div><div class="yw-seats"></div>
      <div class="yw-turn yw-back"></div><div class="yw-shade"></div><div class="yw-folk"></div><div class="yw-turn yw-front"></div><div class="yw-deep"></div><div class="yw-veil"></div><div class="yw-say"></div><div class="yw-air"></div>
      <button class="yw-party" aria-label="${M.t(T.party)}">🎉</button></div>`;
    const root = stage.querySelector('.yw'), $ = (q) => root.querySelector(q);
    const tints = [...root.querySelectorAll('.yw-tint')], night = $('.yw-night'), day = $('.yw-day'), sun = $('.yw-orb.sun'), moon = $('.yw-orb.moon');
    const far = $('.yw-far'), back = $('.yw-back'), front = $('.yw-front'), folkBox = $('.yw-folk'), veil = $('.yw-veil'), air = $('.yw-air'), partyBtn = $('.yw-party'), above = $('.yw-say'); // above: where a line hangs when two or more are doing something
    root.style.containerType = 'size';

    // ---------- The sizes: upright the world fills two thirds of the screen, sideways more of its rim is seen ----------
    let G = {}, months = [];
    function build() {
      const w = stage.clientWidth || 360, h = stage.clientHeight || 470, wide = w > h;
      const crest = Math.round(wide ? h * 0.435 : clamp(h + 15 - w * 0.95, h * 0.45, h * 0.53)), z = wide ? clamp(crest / 172, 0.74, 1.5) : clamp(crest / 212, 0.9, 1.32);
      const R = Math.round(Math.max(wide ? w * 0.78 : w * 0.9, h - crest + 15)), hero = Math.round(wide ? clamp(h * 0.375, 112, 190) : clamp(w * 0.325, 114, 150));
      G = { w, h, wide, crest, z, R, hero, cx: w / 2, cy: crest + R, see: Math.asin(Math.min(1, (w / 2 + 40) / R)) / RAD + 17, key: `${w}x${h}` };
      const thing = ([id, a, dr, k, moves]) => {
        const b = boxOf(id), bw = b.box[0] * k * z, bh = b.box[1] * k * z, part = (b.parts || []).map((x) => { const q = P.box[x.piece].box[0] * k * z; return `<u style="width:${q}px;height:${q}px;left:${bw / 2 + x.at[0] * k * z - q / 2}px;top:${bh - x.at[1] * k * z - q / 2}px">${P.svg(x.piece)}</u>`; }).join('');
        const glow = (b.lamps || []).map(([x, y, s, col]) => `<b style="left:${bw / 2 + x * k * z}px;bottom:${y * k * z}px;width:${s * 1.7 * k * z}px;height:${s * 1.7 * k * z}px${col ? `;--c:${col}` : ''}"></b>`).join('') + (id === 'fire' || id === 'bonfire' ? `<b style="left:50%;bottom:40%;width:${bw * 1.35}px;height:${bw * 1.35}px;--c:rgba(255,150,60,.6)"></b>` : '');
        const lit = id === 'fire' || id === 'bonfire' || id === 'boom' ? ' lit' : '';
        return (m) => `<i class="yw-t${moves ? ` yw-${moves}` : ''}${lit}" data-t="${id}" style="left:${-bw / 2}px;top:${-bh}px;width:${bw}px;height:${bh}px;transform:rotate(${a}deg) translateY(${-(R + (dr + (dr > -40 ? rise(m * 30 + a) : 0)) * z)}px)">${glow}${svg(id)}${part}</i>`;
      };
      // what stands in a month is put up when it comes in sight, and the rest little by little once she is in (fill)
      const row = (id, m) => (LAND[m][id] || []).map((q) => thing(q)(m)).join(''), slices = (id, extra) => LAND.map((x, m) => `<div class="yw-m" data-m="${m}" data-row="${id}" style="transform:rotate(${m * 30}deg)">${extra ? extra(m) : ''}</div>`).join('');
      const empty = new Set(LAND.keys()); G.fill = (m) => { if (empty.delete(m)) months[m].forEach((x) => x.insertAdjacentHTML('afterbegin', row(x.dataset.row, m))); };
      G.more = () => { const [m] = empty; if (m !== undefined) { G.fill(m); return true; } return false; };
      back.innerHTML = `${slices('B')}<canvas class="yw-ground"></canvas><canvas class="yw-ground dim"></canvas>${slices('M')}`;
      front.innerHTML = slices('F', (m) => `<button class="yw-sign" data-sign="${m}" style="transform:translateY(${-(R - (wide ? 118 : 122) * z)}px)">${NAMES[M.lang][m]}</button>`);
      const [ground, dim] = back.querySelectorAll('canvas'); paintGround(ground, R, z); G.dim = () => { G.dim = () => {}; dimGround(ground, dim); }; if (isDark) G.dim();
      far.querySelector('svg').style.cssText = `width:${R * 2.5}px;left:${-R * 1.25}px;top:${-R * 1.25}px`;
      $('.yw-shade').style.cssText = `width:${2 * R}px;height:${2 * R}px;transform:translate(${G.cx - R}px, ${crest}px)`;
      $('.yw-deep').style.cssText = `height:${Math.round((h - crest) * 0.2)}px;--deep:${(dark0 ? '#262c5e' : '#5f78bd')}`;
      $('.yw-seats').innerHTML = spots[wide ? 'side' : 'up'].map(([x, y], i) => `<button class="yw-seat" tabindex="-1" aria-hidden="true" style="left:${x}%;top:${y}%">${P.svg(i % 2 ? 'cloud2' : 'cloud')}</button>`).join('');
      root.style.setProperty('--w', `${hero}px`); above.style.top = `${Math.max(crest + 62 * z - hero - (wide ? 2 : 34), 136 - stage.getBoundingClientRect().top)}px`; // the bubble needs that room over it
      months = LAND.map((_, m) => root.querySelectorAll(`.yw-m[data-m="${m}"]`));
      seen = [];
    }

    // ---------- The characters: each one walks to its place on the road ----------
    const saved = api.get('at', {}) || {}, visits = {};
    MONTHS.forEach((x) => { if (Number.isInteger(saved[x.id]) && saved[x.id] !== x.month) visits[x.id] = mod(saved[x.id], 12); });
    const won = (id) => api.levels[id] > 0 && !api.away.includes(id), monthOf = (x) => (x.id in visits && won(x.id) ? visits[x.id] : x.month);
    const folk = MONTHS.map((x) => {
      const box = document.createElement('div'), body = document.createElement('div'), el = api.prize(x.id);
      box.className = 'yw-f'; body.className = 'yw-b'; body.appendChild(el); box.appendChild(body); folkBox.appendChild(box);
      return { id: x.id, month: x.month, box, body, el, a: x.month * 30, r: ROAD, k: 1, to: null, wears: '' };
    });
    const byId = (id) => folk.find((x) => x.id === id);
    // Up to three in a month: side by side, the one whose month it is in the middle
    const PLACES = [[], [[0, ROAD, 1]], [[-9.5, ROAD, 0.88], [9.5, ROAD, 0.88]], [[0, ROAD + 22, 0.84], [-12.5, ROAD - 14, 0.8], [12.5, ROAD - 14, 0.8]]];
    function settle(now) {
      for (let m = 0; m < 12; m++) {
        const here = folk.filter((x) => monthOf(x) === m).sort((p1, q) => (q.month === m) - (p1.month === m)).slice(0, 3);
        here.forEach((x, i) => { const [a, rr, k] = PLACES[here.length][i]; send(x, m * 30 + a, rr, k, now); });
      }
      folk.forEach(dress);
    }
    function send(x, a, rr, k, now, flat) { x.to = { a: x.a + near(a - x.a), r: rr, k, flat: !!flat }; if (now || calm) { Object.assign(x, { a: x.to.a, r: rr, k, flat: !!flat }); } go(); }
    // What it wears while it is away from its month
    function dress(x) {
      const m = monthOf(x), kind = m !== x.month && HAPPENS[happens(x.id, m)].wear || '';
      if (x.wears === kind) return;
      x.wears = kind; x.body.querySelectorAll('.yw-wear:not(.pop)').forEach((q) => q.remove());
      if (kind) wear(x, kind);
    }
    function wear(x, kind, pop) { x.body.insertAdjacentHTML('beforeend', `<svg class="yw-wear${pop ? ' pop' : ''}${kind === 'puddle' ? ' under' : ''}" viewBox="0 0 100 100">${WEAR[kind](...FACE[x.id])}</svg>`); return x.body.lastElementChild; }
    function act(x, frames, ms) {
      if (calm || !x.body.animate) return;
      if (x._act) x._act.cancel();
      x._act = x.body.animate(frames, { duration: ms, easing: 'ease-in-out' });
    }

    // ---------- Turning ----------
    let deg = -30 * (kept === null ? today : kept), vel = 0, mode = '', goal = 0, raf = 0, last = 0, top = -1, phase = 0, flip = 0, flipAt = 0, turnedAll = 0, wished = false, seen = [], isDark = dark0, touched = false;
    let finger = null, held = null, busy = 0, party = null, bitsNow = 0;
    kept = null;
    const topMonth = () => mod(Math.round(-deg / 30), 12);
    // The sun, or the moon, as the hour of the island has it: before noon on the left, low at both ends of the day. Always in the gap the
    // visitors leave (spots), and never over the character of the month
    const aloft = (() => { const k = hour >= 7 && hour < 19 ? (hour - 7) / 12 : ((hour < 12 ? hour + 24 : hour) - 19) / 12; return { left: k < 0.5, high: 0.62 + 0.38 * Math.sin(Math.PI * k) }; })();
    function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(t) {
      raf = 0;
      const dt = clamp((t - last) / 16.67, 0.2, 3); last = t;
      let more = false;
      if (held && held.edge) { deg -= held.edge * 1.9 * dt; more = true; }
      if (mode === 'free') {
        vel *= Math.pow(0.975, dt); deg += vel * dt; more = true;
        if (Math.abs(vel) < 0.9) { mode = 'ease'; goal = Math.round((deg + vel * 9) / 30) * 30; }
      } else if (mode === 'ease') {
        const n = Math.ceil(dt); for (let i = 0; i < n; i++) { vel += ((goal - deg) * 0.022 - vel * 0.24) * (dt / n); deg += vel * (dt / n); }
        if (Math.abs(goal - deg) < 0.05 && Math.abs(vel) < 0.05) { deg = goal; vel = 0; mode = ''; rest(); } else more = true;
      }
      // the days go by with a quick turn, and stop at the hour of the island
      const fast = finger && finger.on ? finger.v : vel;
      if (Math.abs(fast) > 2.6 && !calm) { phase += fast * 1.5 * dt; more = true; }
      else { const d = Math.round(phase / 360) * 360 - phase; if (Math.abs(d) > 0.3) { phase += d * Math.min(1, 0.075 * dt); more = true; } else phase = 0; }
      { const d = flip * 180 - flipAt; if (Math.abs(d) > 0.3) { flipAt += calm ? d : d * Math.min(1, 0.06 * dt); more = true; } else flipAt = flip * 180; }
      for (const x of folk) {
        if (!x.to || (held && held.x === x)) continue;
        const da = x.to.a - x.a, q = 1 - Math.pow(0.9, dt);
        if (Math.abs(da) + Math.abs(x.to.r - x.r) / 8 + Math.abs(x.to.k - x.k) * 9 < 0.12) { Object.assign(x, { a: x.to.a, r: x.to.r, k: x.to.k, flat: x.to.flat, to: null, step: 0 }); continue; }
        x.a += clamp(da * q, -5 * dt, 5 * dt); x.r += (x.to.r - x.r) * q; x.k += (x.to.k - x.k) * q; x.flat = x.to.flat;
        x.step = (x.step || 0) + Math.abs(clamp(da * q, -5, 5)) * 0.42; more = true;
      }
      draw();
      if (root.dataset.turns !== (more ? 'now' : '')) root.dataset.turns = more ? 'now' : ''; // for the tests: it is still
      if (finger && finger.on) finger.v *= 0.8;
      if (more || (finger && finger.on)) go();
    }

    function draw() {
      const { cx, cy, R, z, w, crest } = G, spin = `translate(${cx}px, ${cy}px) rotate(${deg.toFixed(3)}deg)`;
      back.style.transform = front.style.transform = spin;
      far.style.transform = `translate(${cx}px, ${cy}px) rotate(${(deg * 0.55).toFixed(3)}deg)`;
      for (let m = 0; m < 12; m++) { const on = Math.abs(near(m * 30 + deg)) < G.see; if (seen[m] !== on) { seen[m] = on; if (on) G.fill(m); months[m].forEach((x) => x.classList.toggle('off', !on)); } }
      // the sky of the month, between two months both; the sun and the moon on their wheel
      const at = mod(-deg / 30, 12), a = Math.floor(at), k = at - a;
      if (draw.a !== a) { draw.a = a; [a, (a + 1) % 12].forEach((m, i) => { tints[i].style.background = `linear-gradient(transparent 6%, ${pale(LAND[m].tint[0])} 36%, ${LAND[m].tint[0]} 66%)`; }); }
      const angle = ((G.wide ? 20 : aloft.left ? -25 : 25) + (dark0 ? 180 : 0) + phase + flipAt) * RAD, alt = Math.cos(angle), nd = clamp(0.5 - alt * 1.6, 0, 1), soft = 1 - 0.72 * nd;
      tints[0].style.opacity = ((1 - k) * LAND[a].tint[1] * soft).toFixed(3); tints[1].style.opacity = (k * LAND[(a + 1) % 12].tint[1] * soft).toFixed(3);
      night.style.opacity = dark0 ? 0 : nd.toFixed(3); day.style.opacity = dark0 ? (1 - nd).toFixed(3) : 0;
      const wx = w * (G.wide ? 0.44 : 0.42), wy = (crest - (G.wide ? 22 : 30)) * aloft.high * 1.08, oy = crest + 6;
      sun.style.transform = `translate(${(cx + Math.sin(angle) * wx).toFixed(1)}px, ${(oy - alt * wy).toFixed(1)}px)`; moon.style.transform = `translate(${(cx - Math.sin(angle) * wx).toFixed(1)}px, ${(oy + alt * wy).toFixed(1)}px)`;
      const nowDark = nd > 0.5; veil.style.opacity = (isDark ? 0 : 0.45 * nd).toFixed(3);
      if (nowDark !== isDark && Math.abs(phase) < 1) { isDark = nowDark; if (isDark) G.dim(); root.classList.toggle('yw-dark', isDark); if (flip) api.sky(isDark ? '#171d4d' : '#6ec6f8'); else api.sky(); }
      // the characters on the road: big at the top, smaller as they go round
      for (const x of folk) {
        const phi = near(x.a + deg), mine = held && held.x === x;
        if (!mine && Math.abs(phi) > G.see - 6) { if (!x.hid) { x.hid = true; x.box.classList.add('off'); } continue; }
        if (x.hid !== false) { x.hid = false; x.box.classList.remove('off'); }
        const s = mine ? 1.08 : x.k * (x.flat ? 1 : 1 - 0.42 * Math.pow(Math.min(1, Math.abs(phi) / 30), 1.3)), rr = R + x.r * z, hop = Math.abs(Math.sin(x.step || 0)) * 9;
        const px = mine ? held.x0 : cx + Math.sin(phi * RAD) * rr, py = mine ? held.y0 : cy - Math.cos(phi * RAD) * rr - hop;
        x.at = [px, py]; x.phi = phi;
        x.box.style.transform = `translate(${(px - G.hero / 2).toFixed(1)}px, ${(py - G.hero).toFixed(1)}px) rotate(${mine ? held.tilt || 0 : (phi * 0.6).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        const zi = mine ? 60 : Math.round(20 - x.r / 10 - Math.abs(phi) / 12); if (x.zi !== zi) x.box.style.zIndex = x.zi = zi;
      }
      const m = topMonth();
      if (m !== top) passed(m);
    }

    // A month goes by at the top: a soft click, its air; the whole year round is a new year
    function passed(m) {
      const was = top, quick = Math.abs(finger && finger.on ? finger.v : vel);
      top = m;
      root.classList.toggle('yw-other', m !== today);
      if (was < 0) { weather(m); return; }
      W.note(W.SCALE[m % 6] / 2, 0, 0.07, 'triangle', 0.12);
      const d = near((m - was) * 30) > 0 ? 1 : -1;
      turnedAll += d;
      if (quick > 2.6 && !calm) { gust(m, vel < 0 || (finger && finger.v < 0) ? -1 : 1); air.innerHTML = ''; }
      if (Math.abs(turnedAll) >= 12) {
        turnedAll = 0;
        [523, 659, 784, 1046, 1318].forEach((x, i) => W.note(x, i * 0.07, 0.4, 'triangle', 0.13));
        for (let i = 0; i < 3; i++) api.after(i * 260, () => boom(20 + i * 30, 12 + (i % 2) * 12));
        if (!wished) { wished = true; api.after(900, () => { if (!party && !busy) api.say(T.newYear, topEl()); }); }
      }
    }
    const topEl = () => { const x = folk.find((q) => monthOf(q) === top && won(q.id)); return x ? x.el : root.querySelector(`[data-sign="${top}"]`); };
    // The world stops: whoever lives there does its thing
    let restT = 0;
    function rest() {
      weather(topMonth());
      clearTimeout(restT);
      if (!held && !party && !busy) restT = api.after(140, () => { if (mode || finger || held || party || busy) return; folk.filter((x) => won(x.id) && monthOf(x) === top).slice(0, 3).forEach((x, i) => (i ? W.make('hop', x.el.firstElementChild, true) : api.poke(x.el))); });
    }
    function weather(m) {
      if (calm || air.dataset.m === String(m) && air.childElementCount) return;
      air.dataset.m = m;
      const [id, how] = LAND[m].air, kinds = id === 'confetti' ? ['confetti', 'confetti2', 'confetti3'] : id === 'leafdry' ? ['leafdry', 'leafred'] : [id], n = { down: 11, up: 7, side: 4 }[how];
      air.innerHTML = Array.from({ length: n }, (_, i) => { const q = kinds[i % kinds.length], size = { spark: 13, gull: 34, butterfly: 26, note: 15 }[id] || 13 + (i % 3) * 3; return `<i style="width:${size}px;${how === 'side' ? `left:0;top:${14 + ((i * 37) % 40)}%` : `left:${(i * 61.8 + 6) % 100}%;top:0`};--k:yw-${how};--t:${(how === 'side' ? 9 : 6) + ((i * 37) % 50) / 10}s;--d:${-((i * 73) % 120) / 10}s">${svg(q)}</i>`; }).join('');
    }

    // ---------- Little things that fly out ----------
    function bit(id, x, y, size, frames, ms, delay) {
      if (bitsNow > 70) return;
      const b = document.createElement('span'); bitsNow++;
      b.className = 'yw-bit'; b.style.width = `${size}px`; b.innerHTML = svg(id); root.appendChild(b);
      b.animate(frames(x, y), { duration: ms, delay: delay || 0, easing: 'linear', fill: 'both' }).onfinish = () => { b.remove(); bitsNow--; };
    }
    const place = (el) => { const q = el.getBoundingClientRect(), o = root.getBoundingClientRect(); return { x: q.left - o.left + q.width / 2, y: q.top - o.top, w: q.width, h: q.height }; };
    function burst(el, ids, n, up = 1) {
      if (calm || !el.isConnected) return;
      const q = place(el);
      if (!q.w) return;
      for (let i = 0; i < n; i++) {
        const id = ids[i % ids.length], s = clamp(boxOf(id).box[0] * 0.95, 11, 30), dx = (Math.random() - 0.5) * (90 + q.w), h = (46 + Math.random() * 60) * up, x0 = q.x + (Math.random() - 0.5) * q.w * 0.6;
        bit(id, x0, q.y + q.h * 0.3, s, (x, y) => [0, 0.25, 0.5, 0.75, 1].map((t) => ({ transform: `translate(${x - s / 2 + dx * t}px, ${y - h * 4 * t * (1 - t) + t * t * (q.h * 0.75 + 20)}px) rotate(${dx * 3 * t}deg) scale(${t ? 1 : 0.3})`, opacity: t === 1 ? 0 : 1 })), 1000 + Math.random() * 500, (i % 7) * 45);
      }
    }
    // The air of a month, blown across the sky while the year flies by
    function gust(m, d) {
      const [id] = LAND[m].air;
      for (let i = 0; i < 4; i++) { const y = 20 + Math.random() * G.crest * 1.1, s = clamp(boxOf(id).box[0], 14, 34); bit(id, 0, y, s, (x, yy) => [0, 0.5, 1].map((t) => ({ transform: `translate(${d > 0 ? -40 + t * (G.w + 80) : G.w + 40 - t * (G.w + 80)}px, ${yy - Math.sin(t * Math.PI) * 50 + t * 30}px) rotate(${d * t * 500}deg)` })), 520 + Math.random() * 260, i * 40); }
    }
    function boom(px, py) {
      if (calm) return;
      const col = ['#ffd23f', '#ff6fb5', '#6fd8ff', '#8ed36b', '#fff'][Math.floor(Math.random() * 5)], x = (px / 100) * G.w, y = (py / 100) * G.h, b = document.createElement('span');
      b.className = 'yw-bit'; b.style.cssText = `width:0;height:0;transform:translate(${x}px, ${y}px)`;
      b.innerHTML = Array.from({ length: 16 }, () => `<i style="position:absolute;width:8px;height:8px;margin:-4px;border-radius:50%;background:${col};box-shadow:0 0 8px ${col}"></i>`).join('');
      root.appendChild(b);
      [...b.children].forEach((q, i) => { const a = (i / 16) * 6.283, d = (i % 2 ? 46 : 74) * G.z; q.animate([{ transform: 'scale(.4)' }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(1.1)`, opacity: 1, offset: 0.55, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.15}px, ${Math.sin(a) * d * 1.15 + 30}px) scale(.2)`, opacity: 0 }], { duration: 1250, easing: 'ease-out', fill: 'both' }); });
      W.note(150, 0, 0.35, 'triangle', 0.16, 60); W.note(1600, 0.05, 0.3, 'sine', 0.05, 700);
      setTimeout(() => b.remove(), 1350);
    }

    // ---------- Everything answers a finger ----------
    const ANSWER = {
      shake: [[{ transform: 'none' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], 700, () => W.note(340, 0, 0.12, 'triangle', 0.14, 520)],
      hop: [[{ transform: 'none' }, { transform: 'scale(1.12, .84)' }, { transform: 'translateY(-34%) scale(.95, 1.08)' }, { transform: 'scale(1.1, .88)' }, { transform: 'none' }], 620, () => W.note(300, 0, 0.26, 'sine', 0.18, 640)],
      splash: [[{ transform: 'none' }, { transform: 'translateY(-60%) rotate(-24deg)' }, { transform: 'translateY(10%) rotate(20deg)' }, { transform: 'none' }], 900, () => { W.note(700, 0, 0.3, 'sine', 0.13, 200); W.note(1300, 0.4, 0.2, 'sine', 0.07, 500); }],
      toot: [[{ transform: 'none' }, { transform: 'rotate(-13deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'none' }], 1200, () => { W.note(196, 0, 0.5, 'square', 0.05); W.note(196, 0.6, 0.5, 'square', 0.05); }],
      squash: [[{ transform: 'none' }, { transform: 'scale(1.12, .86)' }, { transform: 'scale(.93, 1.12)' }, { transform: 'scale(1.04, .97)' }, { transform: 'none' }], 620, () => { W.note(523, 0, 0.16, 'triangle', 0.15); W.note(784, 0.12, 0.3, 'triangle', 0.13); }],
      bell: [[{ transform: 'none' }, { transform: 'scale(1.05, .95)' }, { transform: 'scale(.97, 1.05)' }, { transform: 'none' }], 700, () => [0, 0.6, 1.2].forEach((t) => { W.note(392, t, 0.9, 'triangle', 0.16); W.note(784, t, 0.6, 'sine', 0.07); })],
      fire: [[{ transform: 'none' }, { transform: 'scale(1.1, .8)' }, { transform: 'scale(1.12, 1.5)' }, { transform: 'scale(.95, 1.1)' }, { transform: 'none' }], 900, () => { W.note(120, 0, 0.6, 'sawtooth', 0.06, 420); [0.1, 0.25, 0.32, 0.5].forEach((t) => W.note(1800, t, 0.03, 'square', 0.03)); }],
    };
    const FLIES = { glow: 'spark', spark: 'spark', house: 'heart', party: 'star', bell: 'note', splash: 'drop', toot: 'note', fire: 'spark', beam: 'spark', music: 'note', kite: 'heart' }, BEFORE = { orange: 'oneorange', leaf: 'leafbit', baa: 'heart', donkey: 'heart', meow: 'heart', snow: 'flake', bird: 'bird', chestnut: 'chestnutbit' };
    function answer(t) {
      const id = t.dataset.t, art = t.querySelector('svg'), b = boxOf(id), [verb, arg] = (id === 'fire' || id === 'bonfire' ? 'fire' : id.startsWith('almondPink') ? 'shake:petal' : id === 'lighthouse' ? 'party' : (b.tap || 'hop')).split(':');
      const [frames, ms, play] = ANSWER[verb] || ANSWER[verb === 'leap' || verb === 'give' ? 'hop' : 'squash'], fly = (arg && (BEFORE[arg] || (boxOf(arg) && arg))) || FLIES[verb];
      play(); if (!calm) art.animate(frames, { duration: ms, easing: 'ease-in-out' });
      if (fly) burst(t, fly === 'confetti' ? ['confetti', 'confetti2', 'confetti3'] : [fly], ['spark', 'petal', 'confetti', 'leafdry', 'flake'].includes(fly) ? 11 : fly === 'heart' ? 4 : 6);
      if (P.box[`${id}:b`]) { t.replaceChild(Object.assign(document.createElement('div'), { innerHTML: P.svg(`${id}:b`) }).firstElementChild, art); api.after(1500, () => { const now = t.querySelector('svg'); if (now) now.outerHTML = svg(id); }); } // the villagers wave
    }
    function answerSky(el) {
      if (el.classList.contains('yw-seat')) { // the cloud lets go what the month has
        const q = LAND[top].air, id = q[0] === 'butterfly' || q[0] === 'gull' || q[0] === 'note' || q[0] === 'spark' ? 'drop' : q[0], b = place(el);
        W.note(900, 0, 0.3, 'sine', 0.1, 500); if (!calm) el.firstElementChild.animate(ANSWER.squash[0], { duration: 600 });
        if (!calm) for (let i = 0; i < 10; i++) bit(id, b.x + (Math.random() - 0.5) * b.w * 0.7, b.y + b.h * 0.6, 13, (x, y) => [{ transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 1 }, { transform: `translate(${x + (Math.random() - 0.5) * 30}px, ${y + G.h * 0.32}px) rotate(200deg)`, opacity: 0 }], 900 + Math.random() * 500, i * 60);
        return;
      }
      flip = flip ? 0 : 1; // the sun goes down and the moon comes up, or the other way round
      (isDark ? [392, 523, 659, 784] : [784, 659, 523, 392]).forEach((h, i) => W.note(h, i * 0.13, 0.4, 'sine', 0.12));
      go();
    }

    // ---------- Turning the world, and taking a character to another month ----------
    const angleAt = (x, y) => Math.atan2(x - G.cx, G.cy - y) / RAD;
    function turnTo(m, now) { stop(); goal = deg + near(-m * 30 - deg); if (now || calm) { deg = goal; draw(); rest(); } else { mode = 'ease'; go(); } }
    function stop() { mode = ''; vel = 0; }
    root.addEventListener('pointerdown', (e) => {
      if (finger || !e.isPrimary || e.target.closest('.yw-party')) return;
      const o = root.getBoundingClientRect(), el = e.target.closest('.w-prize'), x = el && folk.find((q) => q.el === el && won(q.id));
      finger = { id: e.pointerId, at: e.timeStamp, x: e.clientX, y: e.clientY, ox: o.left, oy: o.top, t: performance.now(), last: angleAt(e.clientX - o.left, e.clientY - o.top), lastT: performance.now(), v: 0, on: false, who: x, moving: !!mode && Math.abs(vel) > 0.4 };
      if (x && !busy && !party) finger.wait = setTimeout(() => { if (finger && !finger.on && !held) lift(finger.who); }, 330); // keep it pressed: it comes with the finger
      if (mode) { stop(); go(); }
    });
    root.addEventListener('pointermove', (e) => {
      const q = finger; if (!q || e.pointerId !== q.id) return;
      const dx = e.clientX - q.x, dy = e.clientY - q.y;
      if (!q.on && !held) {
        if (Math.hypot(dx, dy) < 9) return;
        clearTimeout(q.wait);
        try { root.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
        if (q.who && !busy && !party && -dy > Math.abs(dx) * 0.75) { lift(q.who); } // up: she takes it · sideways: she turns the world
        else { q.on = true; touched = true; if (q.who) q.who.el.dataset.moved = '1'; q.last = angleAt(e.clientX - q.ox, e.clientY - q.oy); if (party) endParty(); }
      }
      if (held) { q.far = q.far || Math.hypot(dx, dy) > 9; carry(e.clientX - q.ox, e.clientY - q.oy); return; }
      const now = performance.now(), a = angleAt(e.clientX - q.ox, clamp(e.clientY - q.oy, 0, G.cy - G.R * 0.35)), d = near(a - q.last);
      deg += d; q.v = q.v * 0.55 + 0.45 * (d * 16.67) / Math.max(6, now - q.lastT) * 1.0; q.last = a; q.lastT = now; go();
    });
    function up(e) {
      const q = finger; if (!q || e.pointerId !== q.id) return;
      clearTimeout(q.wait); finger = null;
      if (q.who) setTimeout(() => { delete q.who.el.dataset.moved; }, 60);
      if (held && !q.far && e.timeStamp - q.at < 330) { const x = held.x; held = null; x.box.classList.remove('held'); delete x.el.dataset.moved; send(x, x.a, x.r, x.k); return; } // a tap on a slow phone
      if (held) { drop(); return; }
      if (!q.on) { if (q.moving || near(goal - deg)) { mode = 'ease'; goal = Math.round(deg / 30) * 30; go(); } return; }
      const v = performance.now() - q.lastT > 90 ? 0 : clamp(q.v * 1.35, -15, 15);
      vel = v; if (calm) { deg = Math.round((deg + v * 4) / 30) * 30; vel = 0; mode = ''; draw(); rest(); return; }
      if (Math.abs(v) > 1.1) mode = 'free'; else { mode = 'ease'; goal = Math.round((deg + v * 10) / 30) * 30; }
      go();
    }
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    function lift(x) {
      if (!x || !finger) return;
      if (window.WorldLife) window.WorldLife.wake(x.el);
      try { root.setPointerCapture(finger.id); } catch (_) { /* gone */ }
      stop(); x.el.dataset.moved = '1'; x.box.classList.add('held'); touched = true;
      held = { x, x0: x.at[0], y0: x.at[1] - 14, dx: finger.x - finger.ox - x.at[0], dy: finger.y - finger.oy - x.at[1] + 14, m: topMonth(), edge: 0, from: monthOf(x) };
      W.note(520, 0, 0.14, 'sine', 0.16, 820); go();
    }
    function carry(x, y) {
      held.tilt = clamp((x - held.dx - held.x0) * 1.2, -16, 16);
      held.x0 = clamp(x - held.dx, 20, G.w - 20); held.y0 = clamp(y - held.dy, G.hero * 0.8, G.h - 6);
      const near1 = G.w * 0.2; held.edge = x < near1 ? -clamp((near1 - x) / near1, 0.25, 1) : x > G.w - near1 ? clamp((x - G.w + near1) / near1, 0.25, 1) : 0;
      const m = mod(Math.round((angleAt(held.x0, held.y0) - deg) / 30), 12), kind = m !== held.x.month ? HAPPENS[happens(held.x.id, m)].wear || '' : '';
      if (kind !== held.x.wears) { visits[held.x.id] = m; dress(held.x); W.note(700, 0, 0.07, 'triangle', 0.1); } // it changes clothes as the year goes by under it
      go();
    }
    function drop() {
      const x = held.x, phi = angleAt(held.x0, held.y0), m = mod(Math.round((phi - deg) / 30), 12), home = m === x.month;
      x.a = phi - deg; x.r = clamp((Math.hypot(held.x0 - G.cx, G.cy - held.y0) - G.R) / G.z, -170, 150); x.box.classList.remove('held'); held = null;
      if (home) delete visits[x.id]; else visits[x.id] = m;
      const guests = folk.filter((q) => q !== x && q.id in visits && visits[q.id] === m && won(q.id)); // no room for four: the first who came goes home
      if (guests.length > 1) delete visits[guests[0].id];
      api.set('at', { ...visits });
      settle(); turnTo(m);
      busy++; api.after(calm ? 60 : 520, () => { busy--; if (home) { api.poke(x.el); burst(x.el, ['heart'], 5); } else react(x, happens(x.id, m), m); });
    }
    function react(x, kind, m) {
      const q = HAPPENS[kind], pop = q.pop && !calm && wear(x, q.pop, true);
      act(x, q.to, q.ms); q.play(); api.say(q.say, x.el);
      if (pop) { pop.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.72 }, { opacity: 0, transform: 'scale(1.3)', offset: 0.8 }, { opacity: 0 }], { duration: q.ms }); setTimeout(() => pop.remove(), q.ms); }
      api.after(q.pop ? q.ms * 0.72 : 250, () => burst(x.el, q.bits, q.many || 8));
      const host = folk.find((o) => o.month === m && o !== x && monthOf(o) === m && won(o.id)); // whoever lives there laughs with it
      if (host) api.after(q.ms * 0.8, () => { W.make('hop', host.el.firstElementChild, true); burst(host.el, ['heart', 'note'], 4); });
    }

    // ---------- Two taps: it meets its neighbour of the year ----------
    let tapped = { id: '', t: 0 };
    root.addEventListener('click', (e) => {
      const el = e.target.closest('.w-prize'), sign = e.target.closest('.yw-sign'), t = e.target.closest('.yw-t'), sky = e.target.closest('.yw-seat, .yw-orb');
      if (el && el.classList.contains('w-guest')) return;
      if (sign) { const m = +sign.dataset.sign; if (m === topMonth()) { if (!calm) sign.animate([{ scale: '1 1' }, { scale: '1.14 .84' }, { scale: '.94 1.14' }, { scale: '1 1' }], 420); if (!busy && !party) api.say(TELLS[m], above); } W.note(660, 0, 0.1, 'triangle', 0.13); turnTo(m); return; }
      if (sky) { answerSky(sky); return; }
      if (t) { answer(t); return; }
      const x = el && folk.find((q) => q.el === el);
      if (!x || el.dataset.moved || !won(x.id)) return;
      const again = tapped.id === x.id && performance.now() - tapped.t < 2600;
      tapped = { id: again ? '' : x.id, t: performance.now() };
      if (busy) { e.stopPropagation(); return; }
      if (party) { api.used(e); return; }
      if (Math.abs(near(monthOf(x) * 30 + deg)) > 14) turnTo(monthOf(x)); // it comes to the top
      if (!again) return;
      const i = x.month, next = byId(MONTHS[(i + 1) % 12].id), before = byId(MONTHS[mod(i - 1, 12)].id), other = [next, before].filter((q) => won(q.id)), who = other[x.turn = ((x.turn || 0) + 1) % Math.max(1, other.length)];
      if (!who) return;
      e.stopPropagation(); // together instead of its trick
      who === next ? pair(i, x, who) : pair(mod(i - 1, 12), who, x);
    });
    function pair(i, a, b) {
      const q = PAIRS[i], m = topMonth();
      busy++; stop(); turnTo(m);
      folk.forEach((x) => { if (x !== a && x !== b && monthOf(x) === m) send(x, m * 30, ROAD + 70, 0.5); });
      send(a, m * 30 - 10.5, ROAD - 6, 0.94); send(b, m * 30 + 10.5, ROAD - 6, 0.94);
      api.after(calm ? 60 : 950, () => {
        api.say(q.say, above); act(a, q.a, q.ms); act(b, q.b, q.ms); if (q.over === 'a') a.box.style.zIndex = a.zi = 40;
        (q.ring ? [392, 494, 587, 494, 392, 494, 587, 784] : [523, 659, 784, 659, 880, 1046]).forEach((h, k) => W.note(h, k * (q.ms / 9000), 0.24, 'triangle', 0.13));
        [0.25, 0.5, 0.75].forEach((k) => api.after(q.ms * k, () => burst((k === 0.5 ? b : a).el, q.bits, Math.round((q.many || 9) / 2))));
        if (q.boom) [0.4, 0.55, 0.7].forEach((k, n) => api.after(q.ms * k, () => boom(24 + n * 26, 14 + (n % 2) * 10)));
        api.after(q.ms, () => { [a, b].forEach((x) => { W.make('hop', x.el.firstElementChild, true); burst(x.el, ['heart'], 3); }); });
        api.after(q.ms + 900, () => { busy--; if (!party) settle(); });
      });
    }

    // ---------- «Festa!»: everybody comes up along the road, and the sky lights up ----------
    // How they stand for the picture: rows, the far one first, from left to right
    function photo(n) {
      const rows = G.wide ? (n < 7 ? [n] : [Math.ceil((n + 1) / 2), Math.floor((n - 1) / 2)]) : n < 4 ? [n] : n < 8 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [Math.ceil((n + 2) / 3), Math.ceil((n - Math.ceil((n + 2) / 3)) / 2), Math.floor((n - Math.ceil((n + 2) / 3)) / 2)];
      return rows.flatMap((many, row) => {
        const k = Math.min(G.wide ? 0.72 : 0.94, (G.w * (G.wide ? 0.86 : 0.97)) / many / G.hero) * (rows.length > 1 ? 0.96 : 1), r0 = rows.length > 2 ? -26 : rows.length > 1 ? -40 : ROAD, rr = r0 - row * (G.wide ? 62 : 66);
        return Array.from({ length: many }, (_, i) => ({ x: (i - (many - 1) / 2) * G.hero * k, rr, k }));
      }).sort((p1, q) => p1.x - q.x);
    }
    function endParty() {
      if (!party) return;
      party.forEach(clearTimeout); party = null; if (sunset) { sunset = false; flip = flip ? 0 : 1; } root.classList.remove('feast'); partyBtn.classList.remove('on'); settle(); go();
    }
    let sunset = false;
    partyBtn.addEventListener('click', () => {
      if (party) { endParty(); return; }
      if (busy || held) return;
      const all = folk.filter((x) => won(x.id)).sort((x, y) => near(x.a + deg) - near(y.a + deg)), m = topMonth(), at = (ms, fn) => party.push(api.after(ms, () => party && fn()));
      stop(); turnTo(m); party = []; partyBtn.classList.add('on'); root.classList.add('feast');
      if (!isDark) { sunset = true; flip = flip ? 0 : 1; } // a feast is at night: the sun goes down for a while
      folk.forEach((x) => { if (!all.includes(x) && monthOf(x) === m) send(x, m * 30, ROAD + 60, 0.4); });
      photo(all.length).forEach(({ x, rr, k }, i) => send(all[i], m * 30 + x / ((G.R + rr * G.z) * RAD), rr, k, false, true));
      [131, 131, 196, 131, 196, 262].forEach((h, i) => W.note(h, i * 0.14, 0.16, 'triangle', 0.24));
      at(700, () => api.say(T.party, above));
      const tune = [523, 659, 784, 659, 880, 784, 659, 587, 523, 659, 784, 1046, 880, 784, 1046, 1318];
      tune.forEach((h, i) => at(1500 + i * 300, () => {
        W.note(h, 0, 0.26, 'triangle', 0.15); W.note(i % 2 ? 196 : 131, 0, 0.2, 'triangle', 0.18);
        all.forEach((x, j) => { if (i % 8 === 7) W.make('spin', x.el.firstElementChild, true); else if ((i + j) % 2 === 0 && i % 8 < 6) W.make('hop', x.el.firstElementChild, true); });
        if (i % 3 === 0) boom(14 + ((i * 37) % 72), 8 + ((i * 13) % 22));
        if (i % 4 === 2) root.querySelectorAll(`.yw-m[data-m="${m}"] .yw-t > svg`).forEach((x) => { if (!calm) x.animate(ANSWER.squash[0], { duration: 500 }); });
      }));
      at(1500 + 16 * 300, () => { [523, 659, 784, 1046].forEach((h) => W.note(h, 0, 1, 'triangle', 0.12)); all.forEach((x) => { W.make('dance', x.el.firstElementChild, true); burst(x.el, ['star', 'heart', 'confetti', 'confetti2'], 5); }); [18, 50, 82].forEach((x, i) => boom(x, 10 + (i % 2) * 8)); });
      at(9000, endParty);
    });

    const keys = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') turnTo(mod(topMonth() + (e.key === 'ArrowRight' ? 1 : -1), 12)); };
    window.addEventListener('keydown', keys);
    const ro = new ResizeObserver(() => { if (`${stage.clientWidth}x${stage.clientHeight}` !== G.key) { build(); draw(); while (G.more()); } }); ro.observe(stage);
    root.classList.toggle('yw-dark', isDark);
    build(); settle(true); draw();
    { const more = () => { if (G.more()) api.after(calm ? 30 : 180, more); }; api.after(calm ? 60 : 1100, more); }
    // It rolls into its place, and now and then it moves a little until she turns it: it is a thing to turn
    if (!calm) { const stopAt = deg; deg += 26; goal = stopAt; mode = 'ease'; go(); api.every(7000, () => { if (!touched && !mode && !finger && !busy && !party) { vel = 1.5; mode = 'ease'; goal = deg; go(); } }); }

    return {
      arrive(id) {
        endParty(); delete visits[id]; api.set('at', { ...visits });
        const x = byId(id); api.paint(x.el); settle(true); stop(); deg += near(-x.month * 30 - deg); draw(); weather(x.month); // at once: the parcel flies to where it stands
        return x.el;
      },
      destroy() { cancelAnimationFrame(raf); raf = -1; window.removeEventListener('keydown', keys); ro.disconnect(); kept = topMonth(); setTimeout(() => { kept = null; }, 1500); },
    };
  });
})();
