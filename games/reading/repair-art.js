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
  // The colour of the ground, for the page the pop-up stands on
  const GROUND = { village: '#7fcf73', forest: '#3f7f5e', bedroom: '#e3b98b', laundry: '#c9d6df', garden: '#4da66f', kitchen: '#e2a77a', nightkitchen: '#8d74a8', space: '#cbbf90', rain: '#6fbb73',
    mountain: '#a6b46f', sea: '#3a9fe0', sunny: '#7fcf73', rainbow: '#7fcf73', school: '#e3b98b', party: '#7a5bc4', home: '#d9a679', stage: '#c58a5c' };
  const cache = {};
  const layers = (place) => cache[place] || (cache[place] = (([back, mid, front]) => ({ back: svg(W, H, back), tall: svg(W, H, back).replace(`0 0 ${W} ${H}`, `0 ${UP} ${W} ${H - UP}`), mid: svg(W, 80, mid), front: svg(W, 80, front) }))(PLACES[place]()));

  // Pictures that are not an emoji
  const DRAWN = {
    '@bubble': svg(60, 60, c(30, 30, 27, '#ff8fc7', 'stroke="#fff" stroke-width="3"') + p('M16 24 q4 -11 15 -12', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"') + c(41, 41, 3.4, '#fff')),
  };
  // '🐉hop 🔥blue-grow' → [{ html, move, blue }]
  const actors = (pic) => pic.split(' ').map((t) => {
    const m = /^(@[a-z]+|[^a-z@]+)-?(blue)?-?([a-z]*)$/.exec(t);
    return { html: DRAWN[m[1]] || m[1], drawn: !!DRAWN[m[1]], blue: !!m[2], move: m[3] };
  });
  const actorHTML = (a) => `<i class="em${a.blue ? ' blue' : ''}${a.drawn ? ' drawn' : ''}">${a.html}</i>`;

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

  window.MELLIS_REPAIR_ART = { FIL, GROUND, PLACES: Object.keys(PLACES), layers, actors, actorHTML, thumb };
})();
