// "El conte desendreçat": the paper art. Fil the bookbinder worm, the scenery of every place in the stories and the actors.
// A scene is layers of cut paper, back to front: the back page, a middle strip, the actors, a front strip. The strips of
// the game show it small and flat; the pop-up book stands the layers up in 3D (repair.css).
(function () {
  const INK = '#3a3a5c';
  const W = 320, H = 200, UP = -120;   // the back page; the pop-up shows it taller, up to y = UP (sky, wall)
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const p = (d, fill, extra) => `<path d="${d}" fill="${fill}" ${extra || ''}/>`;
  const c = (x, y, r, fill, extra) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra || ''}/>`;
  const box = (x, y, w, h, fill, r, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${fill}" ${extra || ''}/>`;
  const sky = (a, b) => box(0, UP, W, H - UP, a) + p(`M0 120 Q80 100 160 118 T320 112 V200 H0 z`, b);
  const cloud = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s || 1})">${p('M-26 10 a12 12 0 0 1 4 -23 a17 17 0 0 1 32 -4 a13 13 0 0 1 16 27 z', fill || '#fff')}</g>`;
  const star = (x, y, s) => p(`M${x} ${y - 5 * s} l${1.5 * s} ${3.5 * s} ${3.5 * s} ${1.5 * s} ${-3.5 * s} ${1.5 * s} ${-1.5 * s} ${3.5 * s} ${-1.5 * s} ${-3.5 * s} ${-3.5 * s} ${-1.5 * s} ${3.5 * s} ${-1.5 * s} z`, '#fff3b0');
  const stars = (list) => list.map(([x, y, s]) => star(x, y, s || 1)).join('');
  const house = (x, y, s, wall, roof) => `<g transform="translate(${x} ${y}) scale(${s})">${box(-20, -28, 40, 28, wall)}${p('M-26 -26 L0 -50 L26 -26 z', roof)}${box(-6, -16, 12, 16, '#8a5a3b', 2)}${box(9, -22, 7, 7, '#fff3b0', 1)}${box(-16, -22, 7, 7, '#fff3b0', 1)}</g>`;
  const tree = (x, y, s, leaf) => `<g transform="translate(${x} ${y}) scale(${s})">${box(-4, -26, 8, 26, '#8a5a3b', 2)}${c(0, -40, 20, leaf)}${c(-13, -30, 13, leaf)}${c(13, -30, 13, leaf)}</g>`;
  const hill = (d, fill) => p(d, fill, 'stroke="#fff" stroke-width="4" stroke-linejoin="round"');
  const grass = (fill) => hill('M-6 80 V44 Q20 30 44 42 T96 40 T150 44 T204 38 T258 44 T326 38 V80 z', fill);
  const tuft = (x, col) => p(`M${x} 44 q-3 -14 -9 -18 q9 2 11 12 q1 -14 7 -20 q-1 12 -3 20 q4 -9 10 -10 q-7 6 -8 16 z`, col);
  const flower = (x, y, col) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 6}" r="4.4" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join('') + c(x, y, 3.6, '#ffd23f');
  const window_ = (x, y, glass) => box(x, y, 62, 56, '#fff', 5) + box(x + 5, y + 5, 52, 46, glass, 3) + box(x + 29, y + 5, 4, 46, '#fff') + box(x + 5, y + 26, 52, 4, '#fff');
  const room = (wall, stripe, floor) => box(0, UP, W, H - UP, wall) + Array.from({ length: 8 }, (_, i) => box(i * 42 + 8, UP, 12, 150 - UP, stripe)).join('') + box(0, 150, W, 50, floor) + box(0, 146, W, 7, '#fff');
  const wavy = (y, a, b) => `M-10 ${y} ` + Array.from({ length: 9 }, (_, i) => `q10 ${-a} 20 0 t20 0`).join(' ') + ` V${b} H-10 z`;

  // Each place: the back page (320 × 200), a middle strip and a front strip (320 × 80, only paper that stands up)
  const PLACES = {
    village: () => [sky('#bfe8ff', '#d9f5c8') + c(270, 40, 20, '#ffd23f') + cloud(70, 46, 1) + cloud(190, 34, .7) + house(70, 146, 1, '#ffe0b8', '#e86a5c') + house(126, 138, .8, '#fff', '#9b5de5') + house(250, 144, 1, '#ffd3e6', '#3a86ff'),
      hill('M-6 80 V40 Q60 4 130 34 T326 22 V80 z', '#7fcf73') + tuft(60, '#4da657') + tuft(270, '#4da657'), grass('#54b36a') + flower(40, 40, '#ff6fb5') + flower(286, 36, '#fff')],
    forest: () => [sky('#2d2b5e', '#3c4a7d') + c(60, 42, 22, '#fff3b0') + stars([[120, 30], [170, 60, .8], [230, 26], [290, 54, .8], [30, 84, .7]]) + tree(80, 170, 1.7, '#2c6b57') + tree(250, 176, 2, '#2a5f55'),
      hill('M-6 80 V46 Q70 22 160 40 T326 34 V80 z', '#3f7f5e') + `<g>${box(226, -18, 26, 90, '#7a5138', 6)}${box(180, 6, 60, 11, '#7a5138', 5)}</g>`, grass('#2f6b50') + tuft(70, '#5aa877') + tuft(250, '#5aa877')],
    bedroom: () => [room('#cfe3ff', '#bfd7fb', '#e3b98b') + window_(30, 34, '#8fd3ff') + box(196, 40, 60, 46, '#fff', 4) + box(202, 46, 48, 34, '#ffd3e6', 2) + p('M214 72 l12 -16 l9 10 l5 -6 l10 12 z', '#ff6fb5'),
      `<g stroke="#fff" stroke-width="4" stroke-linejoin="round">${box(150, 2, 14, 74, '#a56a43', 5)}${p('M158 36 q80 -16 160 4 V72 H158 z', '#ff8fb8')}${box(166, 24, 46, 22, '#fffdf7', 9)}</g>`, hill('M20 82 q140 -44 280 0 z', '#8f7bea') + p('M50 80 q110 -30 220 0', 'none', 'stroke="#c9bdff" stroke-width="5" stroke-dasharray="10 9"')],
    laundry: () => [room('#d8f3ee', '#c7ebe4', '#c9d6df') + p('M0 36 Q160 66 320 32', 'none', `stroke="${INK}" stroke-width="3"`) + p('M56 48 h44 l8 14 -10 5 v30 h-40 v-30 l-10 -5 z', '#ff9f1c') + box(140, 53, 46, 46, '#9b5de5', 3) + p('M226 46 h20 v40 h-9 l-1 -24 -2 24 h-8 z', '#3a86ff'),
      `<g stroke="#fff" stroke-width="4">${box(210, 0, 76, 78, '#eef4f8', 8)}</g>${c(248, 42, 25, '#9fd8f5')}${c(248, 42, 25, 'none', 'stroke="#8fa3b5" stroke-width="6"')}${box(220, 7, 30, 7, '#ff6fb5', 3)}`, hill('M10 82 V52 q26 -20 52 0 q22 -26 52 0 V82 z', '#ffd23f') + hill('M236 82 V56 q34 -30 74 0 V82 z', '#7fd6cb')],
    garden: () => [sky('#24285e', '#3a4a8a') + stars([[40, 30, 1.2], [96, 58, .8], [150, 24], [214, 52, 1.2], [282, 28], [262, 84, .7]]) + c(286, 60, 16, '#fff3b0') + house(66, 158, 1.5, '#ffe0b8', '#e86a5c'),
      `<g stroke="#fff" stroke-width="3">${[...Array(11)].map((_, i) => p(`M${i * 32 - 10} 80 V30 l11 -12 l11 12 V80 z`, '#c78b5c')).join('')}</g>`, grass('#3f9a68') + flower(60, 40, '#ff9f1c') + flower(262, 40, '#ff6fb5') + tuft(150, '#7fd394')],
    kitchen: () => [room('#fff0c9', '#ffe7ae', '#e2a77a') + box(24, 30, 84, 48, '#ff9f1c', 5) + box(64, 34, 3, 40, '#fff') + box(214, 22, 70, 130, '#dff1fa', 8, `stroke="#fff" stroke-width="4"`) + box(214, 66, 70, 4, '#fff') + box(222, 40, 6, 18, '#8fa3b5', 3) + box(222, 78, 6, 26, '#8fa3b5', 3),
      `<g stroke="#fff" stroke-width="4">${box(8, 26, 160, 13, '#c78b5c', 5)}${box(24, 38, 12, 42, '#a56a43')}${box(140, 38, 12, 42, '#a56a43')}</g>`, hill('M30 82 q130 -34 260 0 z', '#2ec4b6')],
    nightkitchen: () => [room('#4a4a86', '#54549a', '#6b5688') + window_(30, 26, '#232354') + c(74, 46, 8, '#fff3b0') + star(48, 60, .8) + box(206, 16, 80, 138, '#a9c6e8', 8, `stroke="#fff" stroke-width="4"`) + box(206, 62, 80, 4, '#fff') + box(215, 36, 6, 18, '#5f7596', 3) + box(215, 74, 6, 26, '#5f7596', 3) + p('M286 16 l34 22 v120 l-34 -4 z', '#fff3b0', 'opacity=".5"'),
      `<g stroke="#fff" stroke-width="4">${box(8, 28, 140, 13, '#96688a', 5)}${box(24, 40, 12, 40, '#7b5273')}${box(120, 40, 12, 40, '#7b5273')}</g>`, hill('M30 82 q130 -34 260 0 z', '#8f7bea')],
    space: () => [box(0, UP, W, H - UP, '#1c1b4a') + stars([[50, -20], [140, -40, 1.2], [230, -14, .8], [280, -50, 1.2]]) + stars([[30, 40, 1.4], [84, 88], [120, 30, .8], [168, 72, 1.3], [210, 24], [296, 96, 1.2], [250, 130, .8], [60, 140, .9]]) + c(252, 52, 30, '#ff9f1c') + p('M206 62 Q252 82 300 38 Q254 64 206 62', '#ffd23f') + c(56, 62, 13, '#ff6fb5'),
      hill('M-6 80 Q160 -20 326 80 z', '#f3e9c0') + c(110, 52, 9, '#ddcf9b') + c(200, 48, 12, '#ddcf9b') + c(156, 66, 6, '#ddcf9b'), hill('M-6 82 q50 -40 110 0 z', '#cbbf90') + hill('M216 82 q56 -46 112 0 z', '#cbbf90')],
    rain: () => [sky('#8ea9c9', '#a9cf9e') + cloud(70, 44, 1.5, '#dfe7f2') + cloud(180, 36, 1.7, '#eef2f8') + cloud(282, 50, 1.3, '#dfe7f2') + [...Array(22)].map((_, i) => p(`M${(i * 47) % 320} ${66 + (i * 29) % 70} l-4 12`, 'none', 'stroke="#3a86ff" stroke-width="3" stroke-linecap="round"')).join('') + house(262, 160, 1.2, '#ffe0b8', '#9b5de5'),
      hill('M-6 80 V44 Q80 14 170 40 T326 30 V80 z', '#6fbb73') + tree(48, 52, .9, '#4da657'), grass('#4da657') + flower(74, 40, '#ffd23f') + flower(250, 40, '#ff6fb5')],
    mountain: () => [sky('#bfe8ff', '#e3f0ff') + c(48, 40, 18, '#ffd23f') + cloud(130, 34, .8) + p('M-10 200 L70 60 L150 200 z', '#8f9ccf') + p('M46 102 L70 60 L94 102 L80 94 L70 106 L58 94 z', '#fff') + p('M120 200 L220 40 L330 200 z', '#7584bd') + p('M192 86 L220 40 L250 86 L234 78 L220 92 L206 78 z', '#fff'),
      hill('M-6 80 L60 18 L120 58 L200 8 L326 70 V80 z', '#a6b46f') + tuft(240, '#7f9150'), hill('M-6 82 V56 L40 40 L90 60 L150 48 L220 62 L280 42 L326 58 V82 z', '#7f9150')],
    sea: () => [sky('#bdeaff', '#5cc3ea') + c(260, 42, 20, '#ffd23f') + cloud(80, 44, 1.1) + cloud(180, 60, .7) + p('M30 122 h34 l-7 11 h-20 z', '#e86a5c') + p('M46 92 v28 h18 z', '#fff'),
      `<g stroke="#fff" stroke-width="4">${p(wavy(28, 13, 82), '#3a9fe0')}</g>`, `<g stroke="#fff" stroke-width="4">${p(wavy(50, 15, 84), '#2476c4')}</g>`],
    sunny: () => [sky('#aee6ff', '#c9f0b4') + c(160, 48, 28, '#ffd23f') + [...Array(12)].map((_, i) => `<path d="M160 10 v-12" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" transform="rotate(${i * 30} 160 48)"/>`).join('') + cloud(52, 58, .8) + house(260, 156, 1.4, '#ffe0b8', '#9b5de5'),
      hill('M-6 80 V40 Q80 12 170 36 T326 30 V80 z', '#7fcf73') + tree(50, 50, .9, '#54b36a'), grass('#54b36a') + flower(60, 40, '#ff6fb5') + flower(160, 42, '#fff') + flower(262, 40, '#ff9f1c')],
    rainbow: () => [sky('#bfe8ff', '#c9f0b4') + ['#ff5d6c', '#ff9f1c', '#ffd23f', '#54b36a', '#3a86ff', '#9b5de5'].map((col, i) => c(160, 176, 136 - i * 13, 'none', `stroke="${col}" stroke-width="13.5"`)).join('') + cloud(34, 156, 1.3) + cloud(290, 156, 1.3),
      hill('M-6 80 V46 Q80 22 170 42 T326 36 V80 z', '#7fcf73'), grass('#54b36a') + flower(46, 40, '#fff') + flower(276, 38, '#ff6fb5')],
    school: () => [room('#dff1e4', '#d1ead8', '#e3b98b') + box(70, 26, 180, 88, '#a56a43', 6) + box(78, 34, 164, 72, '#2f6b50', 3) + '<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M98 54 v28 M114 60 q8 -10 14 0 q0 8 -14 20 h15 M148 56 h12 l-8 10 q10 2 6 12 q-5 6 -12 1 M182 70 h12 M188 64 v12 M212 56 q-10 12 0 24 q10 -12 0 -24"/></g>',
      `<g stroke="#fff" stroke-width="4">${[20, 200].map((x) => box(x, 28, 96, 13, '#ff9f1c', 5) + box(x + 12, 40, 10, 40, '#c9772a') + box(x + 74, 40, 10, 40, '#c9772a')).join('')}</g>`, hill('M30 82 q130 -34 260 0 z', '#8f7bea')],
    party: () => [box(0, UP, W, H - UP, '#3b2470') + p('M160 -120 V10', 'none', 'stroke="#dfe7f2" stroke-width="3"') + p('M160 -10 L40 200 H120 z', '#ff6fb5', 'opacity=".45"') + p('M160 -10 L200 200 H290 z', '#2ec4b6', 'opacity=".45"') + p('M160 -10 L128 200 H196 z', '#ffd23f', 'opacity=".4"') + c(160, 30, 21, '#dfe7f2') + [...Array(9)].map((_, i) => box(145 + (i % 3) * 11, 16 + Math.floor(i / 3) * 11, 8, 8, ['#ff6fb5', '#fff', '#2ec4b6', '#ffd23f'][i % 4], 1)).join('') + stars([[40, 40], [270, 48, 1.2], [90, 80, .8], [240, 100, .8]]),
      `<g stroke="#fff" stroke-width="4">${box(8, 0, 54, 78, '#5a4b9a', 7)}${box(258, 0, 54, 78, '#5a4b9a', 7)}</g>` + [35, 285].map((x) => c(x, 20, 10, '#c9bdff') + c(x, 52, 17, '#c9bdff') + c(x, 52, 7, INK)).join(''), hill('M-6 82 V58 H326 V82 z', '#ff6fb5') + [...Array(8)].map((_, i) => box(i * 42 + 2, 62, 20, 20, '#ffd23f')).join('')],
    home: () => [room('#ffe0ea', '#ffd3e2', '#d9a679') + window_(230, 30, '#ffd9a0') + box(28, 40, 90, 9, '#a56a43', 3) + box(36, 20, 9, 20, '#3a86ff') + box(47, 16, 9, 24, '#ffd23f') + box(58, 22, 9, 18, '#2ec4b6') + c(96, 31, 9, '#ff9f1c'),
      `<g stroke="#fff" stroke-width="4" stroke-linejoin="round">${p('M176 78 V34 q0 -18 18 -18 h92 q18 0 18 18 V78 z', '#2ec4b6')}${p('M168 78 V48 q0 -10 10 -10 t10 10 v10 h104 V48 q0 -10 10 -10 t10 10 V78 z', '#23a094')}</g>`, hill('M20 82 q140 -40 280 0 z', '#ff9f1c')],
    stage: () => [box(0, UP, W, H - UP, '#5b1f4f') + p('M160 -120 L60 200 H260 z', '#fff3b0', 'opacity=".45"') + p('M0 -120 H92 Q86 90 30 160 L0 170 z', '#d8344f') + p('M24 -120 Q30 40 10 160 M56 -120 Q58 60 28 150', 'none', 'stroke="#b3223d" stroke-width="6"') + p('M320 -120 H228 Q234 90 290 160 L320 170 z', '#d8344f') + p('M296 -120 Q290 40 310 160 M264 -120 Q262 60 292 150', 'none', 'stroke="#b3223d" stroke-width="6"') + p('M0 0 H320 V22 Q300 40 280 22 T240 22 T200 22 T160 22 T120 22 T80 22 T40 22 T0 22 z', '#b3223d') + stars([[130, 60, 1.2], [196, 74], [160, 44, .8]]),
      `<g stroke="#fff" stroke-width="4">${box(100, 24, 120, 56, '#ffd23f', 5)}${box(24, 44, 82, 36, '#dfe7f2', 5)}${box(214, 52, 82, 28, '#f0a56b', 5)}</g>`, hill('M-6 82 V54 H326 V82 z', '#a56a43') + [...Array(7)].map((_, i) => c(26 + i * 45, 66, 7, '#fff3b0')).join('')],
  };
  const bunting = (y) => p(`M-4 ${y} Q160 ${y + 40} 324 ${y}`, 'none', `stroke="${INK}" stroke-width="2.500"`) + [...Array(11)].map((_, i) => p(`M${i * 30} ${y + 3 + 18 * Math.sin((i + .4) / 11 * Math.PI)} h19 l-9.500 18 z`, ['#ff5d6c', '#ffd23f', '#54b36a', '#3a86ff', '#ff9f1c'][i % 5])).join('');
  Object.assign(PLACES, {
    // the fair: striped stalls, whistles on a shelf
    fair: () => [sky('#c9ecff', '#f6e3b8') + c(276, 34, 18, '#ffd23f') + cloud(96, 30, .9) + bunting(-36) + bunting(6) + [[20, '#ef4458'], [196, '#2ec4b6']].map(([x, col]) => box(x + 6, 92, 92, 80, '#c98a4f') + box(x + 14, 100, 76, 30, '#7a4526', 3) + [0, 1, 2].map((i) => c(x + 28 + i * 24, 114, 6, '#fffdf6') + p(`M${x + 20 + i * 24} 130 l4 -12 h8 l4 12 z`, '#fffdf6') + p(`M${x + 26 + i * 24} 130 v-9 M${x + 30 + i * 24} 130 v-9`, 'none', `stroke="${i % 2 ? '#2fa35c' : '#ef4458'}" stroke-width="2"`) + box(x + 20 + i * 24, 107, 16, 3, '#fffdf6', 1)).join('') + [...Array(6)].map((_, i) => p(`M${x + i * 17.4} 72 h17.4 v18 q-8.700 10 -17.400 0 z`, i % 2 ? '#fff' : col)).join('') + p(`M${x} 74 L${x + 12} 58 H${x + 92} L${x + 104} 74 z`, col)).join(''),
      hill('M-6 80 V52 Q160 34 326 52 V80 z', '#ecc98a') + `<g stroke="#fff" stroke-width="3">${box(128, 26, 64, 40, '#a56a43', 4)}${[140, 160, 180].map((x, i) => c(x, 24, 9, ['#ff9f1c', '#ff5d6c', '#8fdc7c'][i])).join('')}</g>`, hill('M-6 82 V54 Q160 38 326 54 V82 z', '#d9ab68') + flower(40, 56, '#ff6fb5') + flower(284, 56, '#fff')],
    // the square: the town hall with its clock, houses with green shutters
    plaza: () => [sky('#bfe8ff', '#f3e2bd') + cloud(60, 20, .9) + cloud(270, 10, .8) + [[0, 62, '#ffd7a8'], [62, 50, '#ffc3c8'], [214, 50, '#fff0c4'], [264, 60, '#cfe6d2']].map(([x, w, col], i) => box(x, 74 - (i % 2) * 14, w, 110, col) + p(`M${x - 4} ${76 - (i % 2) * 14} h${w + 8} l-6 -12 h${-w + 4} z`, '#d9774f') + [0, 1].map((j) => box(x + 9 + j * (w / 2 - 2), 92 - (i % 2) * 12, 15, 22, '#3f9a68', 1) + box(x + 9 + j * (w / 2 - 2), 128 - (i % 2) * 6, 15, 22, '#3f9a68', 1)).join('')).join('') + box(112, 40, 102, 140, '#f3e4cb') + p('M104 42 L163 4 L222 42 z', '#d9774f') + c(163, 62, 15, '#fff', `stroke="${INK}" stroke-width="3"`) + p('M163 53 v9 l7 4', 'none', `stroke="${INK}" stroke-width="3" stroke-linecap="round"`) + p('M144 180 v-46 q19 -26 38 0 v46 z', '#8a5a3b') + box(120, 92, 86, 7, '#c98a4f', 2) + bunting(-50) + bunting(24),
      hill('M-6 80 V50 Q160 38 326 50 V80 z', '#e6cfa2') + `<g stroke="#fff" stroke-width="3">${[30, 270].map((x) => box(x, 40, 24, 24, '#d9774f', 3) + c(x + 12, 28, 17, '#54b36a')).join('')}</g>`, hill('M-6 82 V56 Q160 44 326 56 V82 z', '#d6b57c') + [...Array(8)].map((_, i) => `<ellipse cx="${22 + i * 40}" cy="${70 - (i % 2) * 4}" rx="12" ry="4" fill="#c49f64"/>`).join('')],
    // up there, where only a giantess can reach
    belfry: () => [box(0, UP, W, H - UP, '#4a4a94') + p('M0 60 Q160 20 320 60 V200 H0 z', '#7a62ae') + stars([[30, -30, 1.2], [90, 10], [250, -10, 1.2], [290, 40], [210, -60], [50, 60, .8]]) + c(270, -50, 24, '#fff3b0') + box(104, -10, 112, 210, '#e9d3a8') + p('M94 -8 L160 -84 L226 -8 z', '#d9774f') + p('M126 74 V34 q34 -44 68 0 V74 z', '#5a4470') + p('M144 62 q0 -30 16 -30 q16 0 16 30 l6 6 h-44 z', '#ffd23f') + c(160, 70, 5, '#c98a4f') + box(96, 74, 128, 10, '#c9a870', 3) + c(160, 120, 22, '#fff', `stroke="${INK}" stroke-width="3"`) + p('M160 106 v14 l10 6', 'none', `stroke="${INK}" stroke-width="4" stroke-linecap="round"`),
      `<g stroke="#fff" stroke-width="4" stroke-linejoin="round">${p('M-6 80 V52 L30 26 L66 52 V80 z', '#d9774f')}${p('M254 80 V48 L290 20 L326 48 V80 z', '#c9683f')}</g>`, hill('M-6 82 V58 H326 V82 z', '#b5583a') + [...Array(11)].map((_, i) => p(`M${i * 32 - 10} 60 q16 18 32 0`, 'none', 'stroke="#d9774f" stroke-width="4"')).join('')],
  });
  // The colour of the ground, for the page the pop-up stands on
  const GROUND = { village: '#7fcf73', forest: '#3f7f5e', bedroom: '#e3b98b', laundry: '#c9d6df', garden: '#4da66f', kitchen: '#e2a77a', nightkitchen: '#8d74a8', space: '#cbbf90', rain: '#6fbb73',
    mountain: '#a6b46f', sea: '#3a9fe0', sunny: '#7fcf73', rainbow: '#7fcf73', school: '#e3b98b', party: '#7a5bc4', home: '#d9a679', stage: '#c58a5c', fair: '#e2bb78', plaza: '#dcc08c', belfry: '#b5583a' };
  const cache = {};
  const layers = (place) => cache[place] || (cache[place] = (([back, mid, front]) => ({ back: svg(W, H, back), tall: svg(W, H, back).replace(`0 0 ${W} ${H}`, `0 ${UP} ${W} ${H - UP}`), mid: svg(W, 80, mid), front: svg(W, 80, front) }))(PLACES[place]()));

  // Pictures that are not an emoji, because the emoji says something else than the story: two twins (the Mellis themselves), an
  // extraterrestrial with three eyes, a purple umbrella, a long red sock, a grandmother whose hair can turn green, a detective's cap
  const line = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const eyes3 = (col, k) => [[30, 17], [18, 31], [42, 31]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="${7.5 * (k || 1)}" fill="${col}"/>` + c(x - 2, y - 3, 1.9, '#fff')).join('');
  const alienHead = (col) => p('M30 3 C51 3 58 19 53 33 C48 48 38 57 30 57 C22 57 12 48 7 33 C2 19 9 3 30 3 z', '#c5cfda', line) + eyes3(col) + p('M23 46 q7 5 14 0', 'none', line);
  const granny = (hair) => svg(60, 60, c(30, 9, 8, hair, line) + p('M7 38 C4 10 56 10 53 38 C50 46 10 46 7 38 z', hair, line) + c(30, 37, 19, '#ffd9b8', line) + p('M11 34 C14 20 26 24 30 19 C34 24 46 20 49 34 C44 26 36 28 30 25 C24 28 16 26 11 34 z', hair, line) +
    c(22, 37, 6.4, '#fff', line) + c(38, 37, 6.4, '#fff', line) + p('M28.500 37 h3', 'none', line) + c(22, 37.5, 2.3, INK) + c(38, 37.5, 2.3, INK) + p('M23 47 q7 6 14 0', 'none', line) + c(16, 45, 3, '#ff9ec7') + c(44, 45, 3, '#ff9ec7'));
  const DRAWN = {
    '@twins': () => (window.Mellis ? window.Mellis.mascotsSVG('cheer') : svg(60, 60, '')),
    '@alien': svg(60, 60, alienHead('#23233d')), '@alienpink': svg(60, 60, alienHead('#ff4f9e')),
    '@alienround': svg(60, 60, p('M10 30 L2 40 M50 30 L58 40', 'none', `stroke="${INK}" stroke-width="7" stroke-linecap="round"`) + p('M10 30 L2 40 M50 30 L58 40', 'none', 'stroke="#c5cfda" stroke-width="3" stroke-linecap="round"') + `<ellipse cx="20" cy="57" rx="8" ry="3.500" fill="#c5cfda" ${line}/><ellipse cx="40" cy="57" rx="8" ry="3.500" fill="#c5cfda" ${line}/>` +
      c(30, 37, 20, '#c5cfda', line) + `<ellipse cx="30" cy="42" rx="14" ry="12" fill="#e7edf3"/>` + p('M28 41 l4 4 M32 41 l-4 4', 'none', line) + `<g transform="translate(16.500 0) scale(.45)">${alienHead('#23233d')}</g>`),
    '@granny': granny('#dfe3ee'), '@grannygreen': granny('#54c46a'),
    '@umbrella': svg(60, 60, p('M30 24 V50 q0 7 -7 7 q-6 0 -6 -6', 'none', `stroke="${INK}" stroke-width="7" stroke-linecap="round"`) + p('M30 24 V50 q0 7 -7 7 q-6 0 -6 -6', 'none', 'stroke="#ffd23f" stroke-width="2.600" stroke-linecap="round"') +
      p('M30 5 C46 5 57 17 57 33 q-6 -6 -13 0 q-7 -6 -14 0 q-7 -6 -14 0 q-7 -6 -13 0 C3 17 14 5 30 5 z', '#9b5de5', line) + p('M30 5 C21 12 17 22 16 33 q7 -6 14 0 q7 -6 14 0 C43 22 39 12 30 5 z', '#b98af0', line) + p('M30 5 v-3', 'none', line)),
    '@sock': svg(60, 60, p('M22 4 H46 V30 C46 42 34 50 24 55 C12 60 3 50 9 42 C13 36 22 38 22 28 z', '#ef4458', line) + p('M22 16 H46 M22 26 H46', 'none', 'stroke="#fff" stroke-width="4"') + p('M20 3 H48 V12 H20 z', '#ffd23f', line) + p('M9 42 C3 50 12 60 24 55 C22 47 17 41 9 42 z', '#ffd23f', line)),
    '@cap': svg(60, 36, p('M9 28 C8 8 20 4 30 4 C40 4 52 8 51 28 z', '#c78b5c', line) + p('M20 7 q-4 9 -3 20 M40 7 q4 9 3 20 M11 17 q19 -6 38 0', 'none', 'stroke="#8a5a3b" stroke-width="2.600"') + p('M3 31 Q30 17 57 31 Q30 37 3 31 z', '#a56a43', line) + p('M30 5 l-8 -4 v8 z M30 5 l8 -4 v8 z', '#8a5a3b', line)),
    '@bubble': svg(60, 60, c(30, 30, 27, '#ff8fc7', 'stroke="#fff" stroke-width="3"') + p('M16 24 q4 -11 15 -12', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"') + c(41, 41, 3.4, '#fff')),
  };
  // The things of the stories (props.js), and who lives in the village, who needs its corner (drawn below; without it, an empty paper)
  Object.assign(DRAWN, window.MELLIS_PROPS);
  ['🐉', '🐲', '🦉', '🐱', '🐶', '🐐', '🦜', '🤖', '@siurell', '@batle', '@batlenu', '@tonina', '@capgros'].forEach((k) => { DRAWN[k] = svg(60, 60, ''); });
  // '🐉hop 🔥blue-grow 🐱+@cap-sway' → [{ id, html, move, blue, on }] (+ is what it wears: 🐱 with a cap; a drawn name ends in -)
  // The people who also live in the village of the island are drawn there (world/corners/reading.js), the same here as there
  const CORNER = window.Mellis && window.Mellis.world && window.Mellis.world.def('reading');
  if (CORNER) {
    const who = (id, n = 1) => CORNER.prizes.find((x) => x.id === id).draw(n), alien = who('alien'), dye = (art, list) => list.reduce((x, [from, to]) => x.replaceAll(from, to), art);
    Object.assign(DRAWN, { '🐲': dye(who('drac', 2), [['#2fbf71', '#d9583a'], ['#43d185', '#ff8158'], ['#8deab0', '#ffc3a3'], ['#ff9f1c', '#7a45d6']]), '@siurell': who('siurell'), '@batle': who('batle'), '@batlenu': who('batle', 2), '@tonina': who('tonina'), '@capgros': who('capgros'), '🐉': who('drac'), '🦉': who('oliba'), '🐱': who('mixa'), '🐶': who('ca'), '🐐': who('cabra'), '🦜': who('paco'), '🤖': who('bolt'), '@granny': who('padrina'), '@grannygreen': who('padrina').replaceAll('#e7e9f7', '#54c46a'),
      '@alien': alien, '@alienpink': alien.replaceAll('fill="#fff"', 'fill="#ff7fc0"'), '@alienround': alien.replace('<g ', '<g transform="translate(-19 0) scale(1.38 1)" ') });
  }
  const drawn = (name) => (typeof DRAWN[name] === 'function' ? DRAWN[name]() : DRAWN[name]);
  const actors = (pic) => pic.split(' ').map((t) => {
    const m = /^(@[a-z]+|[^a-z@+]+)(?:\+(@[a-z]+|[^a-z@+-]+))?-?(blue)?-?([a-z]*)$/.exec(t);
    const own = CORNER && m[2] === '@cap' && m[1] === '🐱'; // she wears her cap already
    if (own) m[2] = undefined;
    return { id: m[1] + (own ? '+@cap' : m[2] ? '+' + m[2] : ''), html: drawn(m[1]) || m[1], drawn: m[1][0] === '@' ? m[1].slice(1) : drawn(m[1]) ? 'who' : '', on: m[2] && (drawn(m[2]) || m[2]), wears: m[2] && (m[2][0] === '@' ? m[2].slice(1) : 'it'), blue: !!m[3], move: m[4] };
  });
  const actorHTML = (a) => `<i class="em${a.blue ? ' blue' : ''}${a.drawn ? ' drawn d-' + a.drawn : ''}${a.move === 'giant' ? ' giant' : ''}">${a.html}${a.on ? `<b class="worn worn-${a.wears}">${a.on}</b>` : ''}</i>`;

  // A small drawing in a line of text or on a button (an emoji with no drawing stays as it is)
  const icon = (name) => (drawn(name) ? `<i class="em drawn">${drawn(name)}</i>` : name);
  // The cover of a book: its place in the village, with the ending she chose, and who lives there
  const OWN = CORNER && CORNER.own;
  const cover = (id, end) => (OWN && OWN.placeOf ? OWN.placeOf(id, end) : '');
  const badge = (id) => (OWN ? `<i class="em drawn">${CORNER.prizes.find((x) => x.id === OWN.HOME[id][0]).draw(1)}</i>` : '');

  // The flat little picture of a strip
  const thumb = (strip) => `<span class="pic" aria-hidden="true">${layers(strip.place).back}<span class="pic-em">${actors(strip.pic).slice(0, 3).map(actorHTML).join('')}</span></span>`;

  // Fil, the bookbinder worm: glasses, a thimble for a hat and a threaded needle
  const FIL = `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M88 98 Q104 98 102 84" fill="none" stroke-width="13"/><path d="M88 98 Q104 98 102 84" fill="none" stroke="#7fcf73" stroke-width="7"/>
      <ellipse cx="72" cy="94" rx="17" ry="13" fill="#7fcf73"/><ellipse cx="53" cy="86" rx="18" ry="16" fill="#95dc85"/>
      <circle cx="44" cy="56" r="29" fill="#a9e89a"/>
      <path d="M25 33 L29 8 Q44 1 59 8 L63 33 Q44 41 25 33 z" fill="#dfe7f2"/><path d="M25 33 Q44 41 63 33" fill="none" stroke-width="5"/>
      <path d="M34 12 v.1 M44 10 v.1 M54 12 v.1 M32 20 v.1 M44 19 v.1 M56 20 v.1" stroke="#8fa3b5" stroke-width="4.4"/>
      <circle cx="33" cy="54" r="11.5" fill="#fff"/><circle cx="57" cy="54" r="11.5" fill="#fff"/><path d="M44.500 52 h1" />
      <path d="M35 72 q9 9 19 0" fill="none"/>
      <path d="M78 74 L98 30" stroke-width="5"/><path d="M78 74 L98 30" stroke="#eef4f8" stroke-width="2"/>
      <path d="M97 32 Q112 44 98 58 T92 84" fill="none" stroke="#ff6fb5" stroke-width="2.6"/>
    </g>
    <g class="eyes"><circle cx="34" cy="55" r="4.6" fill="${INK}"/><circle cx="56" cy="55" r="4.6" fill="${INK}"/><circle cx="35.600" cy="53" r="1.500" fill="#fff"/><circle cx="57.600" cy="53" r="1.500" fill="#fff"/></g>
    <circle cx="24" cy="68" r="4.500" fill="#ff9ec7" opacity=".8"/><circle cx="65" cy="68" r="4.500" fill="#ff9ec7" opacity=".8"/></svg>`;

  window.MELLIS_REPAIR_ART = { FIL, GROUND, PLACES: Object.keys(PLACES), layers, actors, actorHTML, thumb, icon, cover, badge };
})();
