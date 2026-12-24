// El nostre poble: the corner of El meu poble on the island (docs/WORLD.md). Here, what the land and the lesson show: the twelve
// neighbours with the thing each one works with, and the village on its hill, one house more with each neighbour.
// Their streets, the giants and what each one does when they pass are in town-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c', white = '#fffaf0', cream = '#fff0d2', red = '#ef4f5a', sun = '#ffc93c', blue = '#4c8dea', navy = '#34499b', mint = '#3fc6a8', green = '#56b45d', orange = '#ff9440', pink = '#ff86ab', violet = '#9468e0', brown = '#a8683c', grey = '#cfd6e4';
  const o = (w = 3.6, c = INK) => `stroke="${c}" stroke-width="${w}"`;
  const P = (d, f = 'none', w = 3.6, c = INK) => `<path d="${d}" fill="${f}"${w ? ` ${o(w, c)}` : ''}/>`;
  const C = (x, y, r, f, w = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` ${o(w)}` : ''}/>`;
  const E = (x, y, a, b, f, w = 3.6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${w ? ` ${o(w)}` : ''}/>`;
  const R = (x, y, w, h, r, f, k = 3.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${k ? ` ${o(k)}` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const SKIN = ['#ffd9b8', '#eeb287', '#a86c45', '#7f4f33'];

  // ---------- One neighbour: a big head, a small body, and a thing as big as themselves ----------
  const face = (x, y, glasses) => C(x - 8, y, 3.7, INK, 0) + C(x + 8, y, 3.7, INK, 0) + C(x - 6.8, y - 1.3, 1.3, '#fff', 0) + C(x + 9.2, y - 1.3, 1.3, '#fff', 0) + (glasses ? C(x - 8, y, 7.4, 'none', 2.6) + C(x + 8, y, 7.4, 'none', 2.6) + P(`M${x - 1.5} ${y}h3`, 'none', 2.6) : '')
    + C(x - 14, y + 7, 3.8, 'rgba(255,90,120,.45)', 0) + C(x + 14, y + 7, 3.8, 'rgba(255,90,120,.45)', 0) + P(`M${x - 5} ${y + 7.500}q5 5.500 10 0`, 'none', 2.8);
  const curls = (x, y, f) => many(9, (i) => { const a = Math.PI * (1 + (i - .5) / 7); return C((x + Math.cos(a) * 20).toFixed(1), (y + Math.sin(a) * 19).toFixed(1), 8, f, 2.6); });
  // x: the middle of the body · top, legs: their clothes · back: hair behind the head · hat: hair or hat over it · arms: 'M…'
  function who({ x = 50, skin = 0, top, trim = '', back = '', hat = '', arms = '', hand = [], glasses, legs = navy }) {
    const s = SKIN[skin];
    return back + E(x - 9, 95, 8, 4.500, legs) + E(x + 9, 95, 8, 4.500, legs) + P(`M${x - 18} 93Q${x - 21} 58 ${x} 58Q${x + 21} 58 ${x + 18} 93Z`, top) + trim
      + (arms ? P(arms, 'none', 10) + P(arms, 'none', 4, top) : '') + hand.map(([a, b]) => C(a, b, 4.800, s, 3)).join('') + C(x, 41, 20.500, s) + face(x, 42, glasses) + hat;
  }
  const bun = (x, f) => P(`M${x - 21} 42Q${x - 24} 17 ${x} 17Q${x + 24} 17 ${x + 21} 42Q${x + 12} 27 ${x - 4} 27Q${x - 16} 29 ${x - 21} 42Z`, f);
  const long = (x, f) => P(`M${x - 22} 40Q${x - 24} 14 ${x} 14Q${x + 24} 14 ${x + 22} 40L${x + 25} 68H${x - 25}Z`, f);
  const cap = (x, f, band, badge) => P(`M${x - 22} 30Q${x - 28} 12 ${x} 11Q${x + 28} 12 ${x + 22} 30Z`, f) + P(`M${x - 22} 31Q${x} 23 ${x + 22} 31L${x + 25} 36Q${x} 28 ${x - 25} 36Z`, band) + badge;
  const spiral = (x, y, r) => C(x, y, r, '#eda94f') + P(`M${x} ${y}q${r * .3} ${-r * .3} ${r * .1} ${-r * .42}q${-r * .6} ${-r * .1} ${-r * .55} ${r * .5}q${r * .1} ${r * .7} ${r * .8} ${r * .5}q${r * .6} ${-r * .5} ${r * .3} ${-r * 1.100}`, 'none', 3, '#b56b25') + C(x - r * .45, y - r * .6, 1.6, '#fff', 0) + C(x + r * .55, y + r * .2, 1.6, '#fff', 0) + C(x - r * .1, y + r * .72, 1.6, '#fff', 0);
  const sunflower = (x, y, r) => many(10, (i) => { const a = i * .628; return E((x + Math.cos(a) * r).toFixed(1), (y + Math.sin(a) * r).toFixed(1), 5.500, 5.500, sun, 2.6); }) + C(x, y, r * .8, '#7d4a27');
  const star = (x, y, r, f, w = 2.6) => P('M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', f, w);
  const heart = (x, y, k, f) => P(`M${x} ${y + 9 * k}C${x - 16 * k} ${y - 3 * k} ${x - 9 * k} ${y - 13 * k} ${x} ${y - 5 * k}C${x + 9 * k} ${y - 13 * k} ${x + 16 * k} ${y - 3 * k} ${x} ${y + 9 * k}Z`, f, 3);
  const plane = (x, y, k, t = 0) => G(`translate(${x} ${y}) rotate(${t}) scale(${k})`, P('M-14 2L16-10L4 12L0 4Z', '#fff', 3) + P('M16-10L0 4', 'none', 2.4));

  // Each one at level 1 (more = false) and with what they have learned to do (more = true)
  const ART = {
    baker: (more) => (more ? G('rotate(-24 16 66)', R(10, 36, 11, 60, 5.500, '#e0a05a') + P('M12 50l7-4M12 62l7-4M12 74l7-4', 'none', 2.6, '#9c5f27')) : '')
      + who({ x: 44, skin: 0, top: white, trim: P('M34 66h20v26q-10 5-20 0z', '#ffd9a0', 3), arms: 'M56 70Q66 80 72 78', hand: [[73, 78]], hat: P('M25 31Q12 26 19 14Q23 6 32 9Q38-1 48 4Q60 0 63 12Q74 18 64 31Z', '#fff') + P('M25 31Q44 25 64 31L63 37Q44 31 26 37Z', grey) }) + spiral(80, 74, 17),
    gardener: (more) => P('M14 98Q18 66 14 34', 'none', 8) + P('M14 98Q18 66 14 34', 'none', 3.500, green) + P('M16 74Q2 72 2 60Q15 60 16 74Z', green, 3) + sunflower(15, 22, 11)
      + who({ x: 54, skin: 1, top: '#7cc76a', legs: brown, trim: P('M42 70h24v24H42z', '#3f7fc4', 3) + P('M44 71V60M64 71V60', 'none', 5) + P('M44 71V60M64 71V60', 'none', 2, '#3f7fc4'), arms: more ? 'M68 70Q76 78 80 76' : 'M68 70Q76 74 74 84', hand: [more ? [80, 76] : [74, 84]], hat: P('M44 48q10 7 20 0q-1 9-10 9t-10-9z', '#8a5a3c', 0) + P('M39 27Q40 7 54 7Q68 7 69 27Z', '#f6cf6d') + E(54, 28, 32, 7.500, '#f6cf6d') + P('M39 24Q54 30 69 24', 'none', 4.500, red) })
      + (more ? P('M78 74h18v18h-18z', mint, 3.200) + P('M96 80q6-2 4 8M78 84l-8-7', 'none', 3.200) + P('M82 74q5-9 10 0', 'none', 3.200) : ''),
    fire: (more) => P('M8 98V8M24 98V8', 'none', 8.500) + P('M8 24h16M8 42h16M8 60h16M8 78h16', 'none', 7) + P('M8 98V8M24 98V8M8 24h16M8 42h16M8 60h16M8 78h16', 'none', 3, '#ffd27a')
      + who({ x: 54, skin: 0, top: '#2f3b63', back: P('M34 44L30 66L42 62ZM74 44L78 66L66 62Z', '#c2572b', 3), trim: P('M36 76h36M36 86h36', 'none', 5, sun), arms: more ? 'M70 70Q78 76 80 70' : 'M70 70Q78 76 78 82', hand: [more ? [81, 70] : [78, 83]], hat: P('M33 31Q32 8 54 8Q76 8 75 31Z', red) + P('M50 8h8v20h-8z', '#ff8a8f', 0) + P('M27 34Q54 20 81 34L79 38Q54 28 29 38Z', '#c9333f') + C(54, 21, 6.500, sun, 3) })
      + (more ? P('M80 98Q98 96 92 84Q88 76 82 72', 'none', 8) + P('M80 98Q98 96 92 84Q88 76 82 72', 'none', 3.600, '#f1c232') + P('M76 58l10 4l-4 9l-9-4z', grey, 3) + P('M84 52q2-10 10-14M90 56q4-5 8-5', 'none', 4, '#53c2f5') : ''),
    post: (more) => who({ x: 40, skin: 1, top: sun, legs: navy, trim: P('M24 66L58 88', 'none', 7) + P('M24 66L58 88', 'none', 3, brown), arms: 'M54 70Q60 80 66 80', hand: [[67, 80]], back: '', hat: P('M20 40Q22 28 30 30Q44 34 60 30Q60 36 61 40', 'none', 6, '#3f2d2a') + cap(40, '#2f5fc4', navy, P('M33 16h14v9h-14z', '#fff', 2.600) + P('M33 16l7 5l7-5', 'none', 2.2)) }) + G('rotate(9 78 72)', R(60, 58, 37, 27, 3, '#fff') + P('M60 60L78.500 74L97 60', 'none', 3.400) + heart(78.500, 71, .52, red))
      + (more ? plane(82, 24, .95, -12) + P('M60 40q8 2 12-6', 'none', 2.600, '#7a86b8') : ''),
    library: (more) => who({ x: 38, skin: 0, glasses: 1, top: violet, trim: P('M30 60l8 9l8-9', 'none', 3), arms: 'M53 70Q58 82 64 86', hand: [[62, 86]], back: C(38, 14, 9, '#8a8fa8'), hat: bun(38, '#a7adc4') })
      + [[62, 86, 36, '#4c8dea'], [66, 74, 30, '#ef4f5a'], [61, 62, 34, '#3fc6a8'], [66, 50, 28, '#ffc93c'], [63, 38, 32, '#ff86ab']].map(([x, y, w, f]) => R(x, y, w, 12, 2.500, f, 3.200) + P(`M${x + 5} ${y + 1}v10`, 'none', 2.600)).join('')
      + (more ? P('M70 38Q66 18 80 17Q95 17 92 38Z', green, 3.200) + P('M76 18l-3-9l8 6M86 17l5-8l1 10', sun, 2.800) + C(77, 27, 2.600, INK, 0) + C(86, 27, 2.600, INK, 0) + P('M77 33q4 3 8 0', 'none', 2.600) + P('M94 30q6-1 5-8', 'none', 4, orange) : ''),
    doctor: (more) => who({ x: 38, skin: 2, top: '#ffffff', legs: mint, trim: P('M32 60L38 72L44 60', mint, 3) + P('M28 62Q26 80 38 80Q50 80 48 62', 'none', 3) + C(38, 82, 5, grey, 3), arms: 'M53 70Q62 76 72 62', hand: [[73, 62]], back: C(20, 46, 9, '#4a2f28', 2.6) + C(56, 46, 9, '#4a2f28', 2.6), hat: curls(38, 38, '#4a2f28') + P('M19 34Q26 20 38 20Q50 20 57 34Q38 27 19 34Z', '#4a2f28', 0) + P('M18 32Q38 20 58 32', 'none', 5, pink) })
      + P('M68 66v-6q0-5 5-5h8q5 0 5 5v6', 'none', 4.500) + R(57, 65, 40, 31, 6, red) + P('M57 78h40', 'none', 3) + C(77, 80, 10, '#fff', 3) + P('M75 74h4v4h4v4h-4v4h-4v-4h-4v-4h4z', red, 0)
      + (more ? P('M86 62Q90 48 82 36', 'none', 2.800) + heart(82, 20, 1.250, pink) : ''),
    police: (more) => P('M16 98V40', 'none', 8) + P('M16 98V40', 'none', 3.400, '#fff') + C(17, 24, 17, red) + C(17, 24, 11.500, '#fff', 0) + P('M12 32v-10M16 32v-13M20 32v-12M24 32v-9M12 28h12v5q-6 5-12 0z', '#ffcf9f', 2.600, '#d8434f')
      + who({ x: 60, skin: 3, top: blue, trim: P('M44 82h32', 'none', 5, navy) + star(68, 70, 5, sun, 2.2), arms: 'M45 70Q34 78 20 72', hand: [[19, 72]], hat: P('M39 38Q60 24 81 38V31H39Z', '#2a1d1c', 0) + cap(60, navy, '#22306b', star(60, 20, 6.500, sun)) })
      + (more ? P('M50 11Q50 1 60 1T70 11Z', red, 3) + P('M44 3l-6-3M76 3l6-3', 'none', 3, orange) : ''),
    market: (more) => who({ x: 50, skin: 2, top: orange, legs: brown, trim: P('M39 70h22v22q-11 5-22 0z', white, 3), arms: 'M34 72Q18 62 22 38M66 72Q82 62 78 38', hand: [[22, 37], [78, 37]], hat: P('M29 42Q28 24 50 24Q72 24 71 42Q60 31 50 31Q40 31 29 42Z', red) + C(38, 34, 1.800, '#fff', 0) + C(50, 28, 1.800, '#fff', 0) + C(62, 34, 1.800, '#fff', 0) })
      + C(30, 12, 9, red, 3) + C(66, 11, 9.500, orange, 3) + C(48, 8, 10, green, 3) + P('M80 20Q92 2 78-1Q82 8 66 14', sun, 3) + P('M12 17H88Q84 33 50 33T12 17Z', '#c98a4b') + P('M16 24q34 9 68 0', 'none', 2.600, '#8a5a34')
      + (more ? C(12, 84, 11, '#59b356', 3) + P('M5 78q3 7 0 12M12 73v22M19 78q-3 7 0 12', 'none', 2.400, '#2d7a3b') + P('M80 96q-6-16 4-22q12 4 8 22z', violet, 3) + P('M84 74q0-6 6-7', 'none', 3.600, green) : ''),
    teacher: (more) => (more ? R(1, 56, 32, 27, 3, '#3f8f6a') + star(17, 69, 8, '#fff', 0) : '')
      + who({ x: 48, skin: 0, top: red, back: long(48, '#d98f35'), trim: C(48, 72, 2, '#fff', 0) + C(48, 80, 2, '#fff', 0) + C(48, 88, 2, '#fff', 0), arms: more ? 'M34 70Q28 76 30 80M62 70Q74 72 80 64' : 'M62 70Q74 72 80 64', hand: more ? [[29, 80], [80, 64]] : [[80, 64]], hat: P('M27 41Q26 18 48 18Q70 18 69 41Q58 36 50 27Q42 37 27 41Z', '#d98f35') })
      + G('rotate(7 84 60)', P('M77 22L84 4L91 22Z', '#ffe0b5') + P('M82 9L84 4L86 9Z', INK, 2) + R(77, 22, 14, 62, 0, sun) + P('M82 22v62', 'none', 2.600, '#d99a1f') + R(77, 80, 14, 7, 0, grey) + R(77, 87, 14, 9, 3, pink)),
    pharmacy: (more) => who({ x: 34, skin: 1, top: '#f4fbff', legs: green, trim: P('M30 68h8v6h6v8h-6v6h-8v-6h-6v-8h6z', green, 2.800), arms: 'M48 70Q54 78 60 74', hand: [[60, 74]], glasses: 1, hat: P('M13 40Q10 16 32 18Q40 12 50 20Q58 26 55 40Q50 29 36 30Q20 30 13 40Z', '#5b3a2a') })
      + P('M69 20h16v14q12 8 12 24v26q0 13-13 13H71q-13 0-13-13V58q0-16 11-24z', '#d7f5ee') + P('M59 62q10-5 19 0t18 0v22q0 11-12 11H71q-12 0-12-11z', mint, 0) + R(66, 9, 22, 12, 3, brown) + C(70, 78, 4, '#c9fff0', 0) + C(84, 70, 3, '#c9fff0', 0) + C(80, 86, 3, '#c9fff0', 0) + P('M66 46v12', 'none', 4, '#fff')
      + (more ? C(56, 12, 7, '#bff3ff', 2.800) + C(94, 8, 5, '#ffd3ee', 2.800) + C(48, 2, 4, '#fff2a8', 2.600) : ''),
    station: (more) => (more ? C(18, 16, 9, '#fff', 3) + C(31, 7, 7, '#fff', 3) + C(8, 6, 5.500, '#fff', 3) : '') + P('M12 30h20l-4 12v18H16V42z', '#5a6390')
      + C(62, 34, 20, SKIN[3]) + face(62, 36) + P('M42 32q-6 18 0 26M82 32q6 18 0 26', 'none', 7, '#2a1d1c') + cap(62, '#3b7f78', '#27574f', C(62, 20, 5, sun, 2.600))
      + P('M38 56h50v32H38z', '#ff7a4f') + P('M8 60Q8 54 16 54H54V88H8Z', red) + R(60, 62, 20, 15, 3, '#ffe9a8', 3) + C(18, 68, 6.500, '#ffe27a', 3) + P('M4 86h92v7H4z', navy, 3) + C(22, 91, 7.500, grey, 3.200) + C(46, 91, 7.500, grey, 3.200) + C(76, 90, 9, grey, 3.200),
    townhall: (more) => P('M15 97V36', 'none', 11) + P('M15 97V36', 'none', 5, '#7fd4ef') + P('M15 92h13v-7h-6v-5h6v-7H15', 'none', 9) + P('M15 92h13v-7h-6v-5h6v-7H15', 'none', 3.500, '#7fd4ef') + C(15, 22, 13, '#7fd4ef') + C(15, 22, 5.500, '#e9fbff', 3)
      + who({ x: 58, skin: 0, top: '#7a4bc4', back: long(58, '#4a2f28'), trim: P('M44 62L74 86', 'none', 10) + P('M44 62L74 86', 'none', 5.500, sun) + P('M44 62L74 86', 'none', 1.800, red), arms: 'M43 70Q32 76 20 64', hand: [[19, 63]], hat: P('M37 40Q35 18 58 18Q81 18 79 40Q74 28 56 27Q42 30 37 40Z', '#4a2f28') })
      + (more ? P('M76 97L70 74L92 68L98 94Z', pink, 3.200) + P('M71 76L91 70', 'none', 4, '#fff') + P('M76 64l-2-9M84 60l3-11M92 64l7-7', 'none', 3.400, orange) + C(80, 48, 2.600, mint, 0) + C(95, 50, 2.600, red, 0) : ''),
  };
  // Their names · the shared move of their trick · what flies out of them
  const WHO = {
    baker: [L('El forner', 'El panadero', 'The baker'), 'dance', '🥐'],
    gardener: [L('El jardiner', 'El jardinero', 'The gardener'), 'wave', '🌼'],
    fire: [L('La bombera', 'La bombera', 'The firefighter'), 'splash', '💦'],
    post: [L('El carter', 'El cartero', 'The postman'), 'fly', '✉️'],
    library: [L('La bibliotecària', 'La bibliotecaria', 'The librarian'), 'wave', '📖'],
    doctor: [L('La metgessa', 'La médica', 'The doctor'), 'hop', '❤️'],
    police: [L('El policia', 'El policía', 'The police officer'), 'spin', '🚨'],
    market: [L('La venedora', 'La vendedora', 'The stallholder'), 'dance', '🍊'],
    teacher: [L('La mestra', 'La maestra', 'The teacher'), 'wave', '✏️'],
    pharmacy: [L('El farmacèutic', 'El farmacéutico', 'The pharmacist'), 'glow', '🫧'],
    station: [L('La maquinista', 'La maquinista', 'The train driver'), 'hop', '💨'],
    townhall: [L('La batlessa', 'La alcaldesa', 'The mayor'), 'glow', '🎉'],
  };
  const draw = (id) => (level) => `<svg viewBox="-4 -4 108 105"><g stroke-linejoin="round" stroke-linecap="round">${ART[id](level >= 2)}</g></svg>`;
  const prizes = Object.keys(WHO).map((id) => {
    const [name, move, bit] = WHO[id];
    return { id, name, draw: draw(id), trick(el, level) { W.bits(el, [bit], level === 3 ? 7 : 4, { up: true }); return W.make(move, el); } };
  });

  // ---------- The village on its hill, from the land: one house more with each neighbour, the church tower from the sixth, the feast with all ----------
  // [x, y of its foot, size, wall, roof], in the order they are built; drawn from the back to the front
  const PLOTS = [[60, 124, 1, '#fff0d2', '#e0673d'], [112, 126, 1, '#ffe1a6', '#4c8dea'], [32, 116, .9, '#ffd3c2', '#3fa98c'], [138, 112, .9, '#fff0d2', '#d9517a'], [86, 108, .95, '#e6f3d8', '#c8683f'], [54, 92, .85, '#ffe1a6', '#8a63d8'],
    [118, 90, .85, '#ffd3c2', '#e0673d'], [148, 134, .9, '#e6f3d8', '#ff9440'], [20, 136, .9, '#ffe1a6', '#4c8dea'], [86, 138, .95, '#ffd3c2', '#3fa98c'], [64, 72, .75, '#fff0d2', '#d9517a'], [106, 70, .75, '#e6f3d8', '#c8683f']];
  const house = ([x, y, k, wall, roof]) => G(`translate(${x} ${y}) scale(${k})`, R(-14, -22, 28, 22, 1, wall, 3.400) + P('M-19-20L0-36L19-20Z', roof, 3.400) + P('M-5 0v-9a5 5 0 0 1 10 0V0z', '#a8683c', 2.800) + R(-11, -17, 6, 6, 1, '#ffe27a', 2.200) + R(5, -17, 6, 6, 1, '#ffe27a', 2.200));
  const stake = ([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, E(0, -1, 14, 4, '#d8b27a', 0) + P('M-9 0v-9M9 0v-9M-9-6H9', 'none', 2.600, '#a8683c'));
  function landmark({ have, total, gold }) {
    const n = Math.min(PLOTS.length, Math.round((have / total) * PLOTS.length)), all = have >= total, big = n >= 6;
    const tower = big ? R(77, 22, 18, 44, 1, '#f6dfae') + P('M73 24L86 4L99 24Z', gold >= total ? '#ffd23f' : '#c8683f') + P('M81 40v-7a5 5 0 0 1 10 0v7z', '#5a6390', 2.800) + C(86, 38, 3, '#ffd23f', 0) + (all ? P('M86 4v-8M86-4l9 3l-9 3', red, 2.600) : '') : '';
    const rows = PLOTS.map((p, i) => [p[1], i < n ? house(p) : stake(p)]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('');
    const bunting = all ? P('M22 98Q52 70 86 34Q122 70 150 92', 'none', 2.400) + [[36, 87], [52, 72], [68, 56], [104, 53], [120, 67], [136, 81]].map(([x, y], i) => P(`M${x - 4} ${y}h8l-4 9z`, [red, sun, mint, violet, orange, blue][i], 2)).join('') : '';
    return `<svg viewBox="0 -8 170 154"><g stroke-linejoin="round" stroke-linecap="round">${P('M4 144Q8 60 86 50Q162 60 166 144Z', '#8ccf72', 3.600)}${P('M74 144Q104 122 80 106Q66 92 88 66', 'none', 9, '#f0d9a4')}${tower}${rows}${bunting}</g></svg>`;
  }

  W.add({
    id: 'town',
    name: L('El nostre poble', 'Nuestro pueblo', 'Our town'),
    landmark, prizes,
    mount: 'scene',
    own: { P, C, E, R, G, many, INK, star, heart, plane, spiral, sunflower, PLOTS },
    ground: ['#8ccf72', '#2c5b46'],
    spots: { up: [[12, 61.5], [34, 61.5], [88, 61.5]], side: [[46.500, 38.500], [58.600, 38.500], [58.600, 97.500]] },
  });
})();
