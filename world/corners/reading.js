// El poble dels contes: the corner of the stories on the island (docs/WORLD.md). Here, what the land and the game show: the people
// of the eight stories (two of each: games/reading/repair-art.js takes them from here too) and the village on the land.
// The pop-up book, its pages and what happens when two stories mix are in reading-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- Pencils ----------
  const INK = '#3a3a5c';
  const p = (d, fill = 'none', w = 4) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const c = (x, y, r, fill, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const e = (x, y, rx, ry, fill, w = 4, turn = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}/>`;
  const r = (x, y, w, h, q, fill, s = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${fill}"${s ? ` stroke="${INK}" stroke-width="${s}"` : ''}/>`;
  const l = (d, color = INK, w = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const tube = (d, color, w) => l(d, INK, w) + l(d, color, w - 6.5);            // an arm, a tail: a line with its outline
  const g = (t, body) => `<g transform="${t}">${body}</g>`;
  const group = (body) => `<g stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
  const eye = (x, y, s = 4.6) => c(x, y, s, INK, 0) + c(x + s * 0.34, y - s * 0.38, s * 0.36, '#fff', 0);
  const eyes = (x, y, gap, s) => eye(x - gap, y, s) + eye(x + gap, y, s);
  const cheeks = (x, y, gap, s = 4) => c(x - gap, y, s, '#ff8fa8', 0) + c(x + gap, y, s, '#ff8fa8', 0);
  const smile = (x, y, w = 6) => l(`M${x - w} ${y} q${w} ${w * 0.95} ${w * 2} 0`, INK, 3);
  const laugh = (x, y, w = 8, h = 10) => p(`M${x - w} ${y} H${x + w} Q${x + w} ${y + h} ${x} ${y + h} Q${x - w} ${y + h} ${x - w} ${y} Z`, '#a83256', 3) + e(x, y + h - 2.6, w * 0.5, 2.2, '#ff8fa8', 0);
  const star = (x, y, s, fill = '#ffd23f') => p(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? s * 0.48 : s; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z', fill, 2.6);

  // ---------- The people of the stories (0 0 100 100, their feet at 96) ----------
  // on: from two stars, with what they need for their trick; gold: something more
  const WHO = {
    // The little green dragon who burped
    drac: (on, gold) => tube('M68 86 Q94 92 92 70', '#2fbf71', 13) + p('M92 74 L80 62 L96 54 Z', '#ff9f1c', 3.4)
      + (on ? p('M30 56 Q8 24 2 40 Q-2 50 6 52 Q0 62 10 64 Q12 72 30 70 Z M70 56 Q92 24 98 40 Q102 50 94 52 Q100 62 90 64 Q88 72 70 70 Z', '#ffcf5a') : p('M30 58 Q8 46 8 60 Q8 74 30 72 Z M70 58 Q92 46 92 60 Q92 74 70 72 Z', '#ffcf5a'))
      + p('M28 96 Q20 58 50 56 Q80 58 72 96 Z', '#2fbf71') + e(50, 82, 14, 14, '#fff0b8', 0) + l('M39 78 H61 M38 87 H62', '#e0b95c', 2.6) + e(34, 94, 10, 5, '#2fbf71', 3.4) + e(66, 94, 10, 5, '#2fbf71', 3.4)
      + p('M27 22 Q22 8 14 6 Q14 20 21 30 Z M73 22 Q78 8 86 6 Q86 20 79 30 Z', '#ff9f1c', 3.4) + p('M20 38 Q20 14 50 14 Q80 14 80 38 Q82 64 50 64 Q18 64 20 38 Z', '#43d185')
      + e(50, 49, 22, 13, '#8deab0', 0) + eyes(50, 33, 15, 6) + e(43, 44, 1.8, 2.4, INK, 0) + e(57, 44, 1.8, 2.4, INK, 0)
      + (on ? e(50, 54, 6, 5.4, '#a83256', 3) : smile(50, 52, 8)) + cheeks(50, 45, 25, 4.6) + (gold ? star(50, 80, 9) : ''),
    // Three eyes and very hungry
    alien: (on, gold) => p('M22 60 Q6 58 6 40', 'none', 11) + l('M22 60 Q6 58 6 40', '#c9b6ff', 4.6) + p('M78 60 Q94 58 94 40', 'none', 11) + l('M78 60 Q94 58 94 40', '#c9b6ff', 4.6)
      + (on ? p('M94 34 L78 4 L112 4 Z', '#d6ff7d', 0) + c(94, 36, 8, '#b7f23c', 3.4) + c(6, 36, 6, '#c9b6ff', 3.4) : c(6, 37, 6, '#c9b6ff', 3.4) + c(94, 37, 6, '#c9b6ff', 3.4))
      + p('M30 96 Q26 60 50 60 Q74 60 70 96 Z', '#7a45d6') + c(50, 80, 8, '#ffd23f', 3.4) + c(50, 80, 2.4, INK, 0) + e(37, 95, 9, 4, '#c9b6ff', 3) + e(63, 95, 9, 4, '#c9b6ff', 3)
      + p('M50 10 C82 10 90 30 82 46 C76 60 62 67 50 67 C38 67 24 60 18 46 C10 30 18 10 50 10 Z', '#dccfff') + e(50, 25, 8.4, 9.6, '#fff', 3) + e(31, 38, 8.4, 9.6, '#fff', 3) + e(69, 38, 8.4, 9.6, '#fff', 3)
      + eye(50, 26, 4.8) + eye(32, 39, 4.8) + eye(68, 39, 4.8) + (on ? laugh(50, 50, 8, 9) : smile(50, 52, 7)) + (gold ? star(24, 78, 7) + star(76, 78, 7) : ''),
    // The cat who finds socks, with a detective's cap
    mixa: (on, gold) => tube('M70 88 Q96 86 88 62 Q84 50 92 46', '#ff9f45', 13) + p('M28 96 Q24 62 50 60 Q76 62 72 96 Z', '#ff9f45') + p('M26 74 Q36 60 50 60 Q64 60 74 74 L78 94 Q64 86 50 88 Q36 86 22 94 Z', '#b5764a') + p('M50 62 V88', 'none', 3)
      + l('M36 72 L30 88 M64 72 L70 88', '#8a5433', 3) + e(37, 95, 9, 4.4, '#ffd9ac', 3) + e(63, 95, 9, 4.4, '#ffd9ac', 3)
      + p('M20 40 L16 14 L38 26 Z M80 40 L84 14 L62 26 Z', '#ff9f45') + p('M18 44 Q18 22 50 22 Q82 22 82 44 Q82 68 50 68 Q18 68 18 44 Z', '#ffb45c') + e(50, 55, 16, 10, '#fff1dc', 0)
      + l('M14 48 L2 45 M14 54 L3 57 M86 48 L98 45 M86 54 L97 57', INK, 2.6) + eyes(50, 44, 15, 5.4) + p('M46 50 H54 L50 55 Z', '#ff6f91', 2.4) + (on ? laugh(50, 57, 7, 9) : l('M50 55 q-5 6 -9 1 M50 55 q5 6 9 1', INK, 3))
      + p('M22 32 Q20 8 50 8 Q80 8 78 32 Q50 22 22 32 Z', '#c98a55') + l('M40 10 Q34 18 35 26 M60 10 Q66 18 65 26 M26 20 Q50 12 74 20', '#8a5433', 2.8) + p('M14 34 Q50 16 86 34 Q50 30 14 34 Z', '#b5764a', 3.4)
      + (on ? g('rotate(18 84 74)', r(80, 72, 8, 20, 3, '#5b5b86', 3) + c(84, 68, 8, '#dfe6f5', 3)) : g('rotate(-14 20 80)', r(17, 82, 6, 14, 2, '#8a5433', 2.6) + c(20, 74, 9, '#d9f4ff', 3.4))) + (gold ? star(50, 76, 8) : ''),
    // Grandma Rosa and her purple umbrella
    padrina: (on, gold) => (on ? l('M50 52 V10', INK, 6) + p('M2 40 Q8 4 50 4 Q92 4 98 40 Q88 32 78 40 Q64 30 50 40 Q36 30 22 40 Q12 32 2 40 Z', '#9b5de5') + p('M22 40 Q30 8 50 4 Q70 8 78 40 Q64 30 50 40 Q36 30 22 40 Z', '#bd8df2', 3)
        : tube('M86 92 L82 40', '#ffd23f', 9) + p('M74 74 Q74 44 82 34 Q92 44 94 73 Q84 80 74 74 Z', '#9b5de5', 3.4) + l('M84 76 L82 38', '#7a3fc4', 2.6))
      + p('M26 96 Q24 68 50 66 Q76 68 74 96 Z', '#ff7fae') + p('M34 74 Q50 88 66 74 L70 96 H30 Z', '#fff', 3) + c(50, 90, 3, '#ff7fae', 0) + e(38, 95, 8, 4, '#8a5433', 3) + e(62, 95, 8, 4, '#8a5433', 3)
      + (on ? tube('M70 78 Q66 62 54 52', '#ff7fae', 11) : tube('M70 78 Q80 80 84 72', '#ff7fae', 11)) + tube('M29 78 Q22 84 26 90', '#ff7fae', 11)
      + (on ? '' : c(50, 14, 10, '#e7e9f7')) + c(22, 46, 9, '#e7e9f7', 3.4) + c(78, 46, 9, '#e7e9f7', 3.4) + c(50, 48, 25, '#ffdcbc') + p('M25 46 Q24 20 50 20 Q76 20 75 46 Q66 32 50 32 Q34 32 25 46 Z', '#e7e9f7', 3.4)
      + c(40, 49, 8.4, '#fff', 3) + c(60, 49, 8.4, '#fff', 3) + l('M48.500 49 h3', INK, 3) + eye(40, 50, 3.6) + eye(60, 50, 3.6) + (on ? laugh(50, 60, 6, 8) : smile(50, 61, 6)) + cheeks(50, 60, 17, 3.6) + (gold ? star(50, 84, 7) : ''),
    // The parrot who hid in the fridge
    paco: (on, gold) => p('M56 82 L82 100 L74 78 L90 88 L72 66 Z', '#3a86ff', 3.4) + (on ? p('M28 52 Q-2 30 2 12 Q14 18 18 26 Q18 12 26 8 Q38 26 40 44 Z M72 52 Q102 30 98 12 Q86 18 82 26 Q82 12 74 8 Q62 26 60 44 Z', '#3a86ff') + l('M8 18 Q20 34 32 46 M92 18 Q80 34 68 46', '#ffd23f', 4) : '')
      + p('M26 66 Q22 14 50 12 Q78 14 74 66 Q70 92 50 92 Q30 92 26 66 Z', '#ff5a5f') + e(50, 74, 14, 14, '#ffd23f', 0)
      + (on ? '' : p('M28 48 Q12 60 22 82 Q34 78 36 58 Z M72 48 Q88 60 78 82 Q66 78 64 58 Z', '#3a86ff') + l('M24 70 Q30 68 33 62 M76 70 Q70 68 67 62', '#ffd23f', 3.4))
      + p('M44 14 Q34 6 38 -1 Q46 4 50 12 Q54 2 62 2 Q62 10 56 15 Z', '#ffd23f', 3) + e(38, 36, 11, 12, '#fff', 3) + e(62, 36, 11, 12, '#fff', 3) + eye(40, 37, 5) + eye(60, 37, 5)
      + (on ? p('M39 47 Q50 38 61 47 Q60 54 50 52 Q40 54 39 47 Z', '#ffb02e', 3.4) + p('M43 55 Q50 66 57 55 Q50 58 43 55 Z', '#e88a12', 3) : p('M39 48 Q50 38 61 48 Q60 60 50 66 Q40 60 39 48 Z', '#ffb02e', 3.4))
      + l('M40 92 v4 M36 96 h9 M60 92 v4 M55 96 h9', INK, 4) + (gold ? star(50, 78, 8) : ''),
    // The robot who learned to dance
    bolt: (on, gold) => (on ? tube('M22 62 Q4 54 8 34', '#a9b8cc', 12) + tube('M78 62 Q96 54 92 34', '#a9b8cc', 12) + c(8, 30, 8, '#ff9f1c', 3.4) + c(92, 30, 8, '#ff9f1c', 3.4) : tube('M22 60 Q6 66 10 82', '#a9b8cc', 12) + tube('M78 60 Q94 66 90 82', '#a9b8cc', 12) + c(10, 84, 7, '#ff9f1c', 3.4) + c(90, 84, 7, '#ff9f1c', 3.4))
      + l('M50 18 V8', INK, 4.6) + c(50, 6, 6, on ? '#ff5a8a' : '#ffd23f', 3.4) + r(24, 54, 52, 34, 11, '#1fa99c') + c(50, 71, 9.5, '#fff0b8', 3.4) + (on ? p('M50 64 L45 73 H50 L48 79 L56 69 H51 L53 64 Z', '#ff9f1c', 2) : l('M50 71 L55 66', INK, 3)) + c(33, 64, 2, INK, 0) + c(67, 64, 2, INK, 0)
      + r(28, 86, 16, 10, 5, '#5b5b86', 3.4) + r(56, 86, 16, 10, 5, '#5b5b86', 3.4) + c(13, 36, 0, INK, 0) + r(14, 30, 10, 14, 4, '#ff9f1c', 3.4) + r(76, 30, 10, 14, 4, '#ff9f1c', 3.4)
      + r(20, 17, 60, 40, 16, '#2fd0bf') + r(28, 25, 44, 24, 10, '#23234a', 3.4) + c(40, 35, 4.6, '#8dfff0', 0) + c(60, 35, 4.6, '#8dfff0', 0) + l(on ? 'M43 41 Q50 49 57 41' : 'M44 42 Q50 46 56 42', '#8dfff0', 3) + (gold ? star(50, 71, 9) : ''),
    // The puppy asleep in the washing, with the sock for a pillow
    ca: (on, gold) => p('M4 66 Q4 58 14 58 H34 Q44 60 40 74 Q38 90 26 95 Q10 99 4 88 Q2 80 14 78 Q18 76 16 72 H8 Q4 72 4 66 Z', '#ef4458') + l('M27 60 V75 M33 88 L20 82', '#fff', 5) + tube('M88 74 Q100 66 94 54', '#c88a54', 11)
      + p('M32 94 Q24 56 60 54 Q96 54 94 80 Q94 96 80 96 H40 Z', '#e3ab74') + p('M70 56 Q92 60 86 78 Q74 78 70 56 Z', '#a9683c', 0) + e(70, 94, 12, 4.6, '#fff1dc', 3)
      + p('M20 60 Q18 32 46 30 Q74 32 72 60 Q70 82 46 82 Q22 82 20 60 Z', '#f0bd88') + e(46, 68, 14, 10, '#fff1dc', 0) + p('M24 40 Q6 40 6 62 Q8 74 18 70 Q28 60 30 44 Z M68 40 Q86 40 86 62 Q84 74 74 70 Q64 60 62 44 Z', '#a9683c')
      + l('M29 55 q6 5 11 0 M52 55 q6 5 11 0', INK, 3.6) + e(46, 63, 5.4, 4, INK, 0) + (on ? e(46, 73, 4, 4.6, '#a83256', 2.6) : smile(46, 70, 5)) + cheeks(46, 64, 19, 4) + e(38, 93, 10, 5, '#fff1dc', 3)
      + (on ? p('M26 38 Q34 14 62 12 Q88 10 92 30 Q78 26 66 38 Q46 28 26 38 Z', '#5b8def') + l('M44 24 L50 32 M62 14 L66 28', '#fff', 4) + c(92, 34, 6.4, '#fff', 3.4) : '') + (gold ? star(80, 72, 7) : ''),
    // The flying pizza, very much alive
    pizza: (on, gold) => (on ? g('translate(12 -4) rotate(8 80 24)', l('M66 36 L74 28 M72 42 L80 34', '#ffe27a', 5) + p('M68 34 L78 2 Q96 8 100 26 Z', '#ffd23f') + p('M78 2 Q96 8 100 26 L104 20 Q98 2 80 -4 Z', '#d98a3d', 3.4) + c(84, 18, 4, '#e5484d', 0)) : '')
      + l('M38 88 V95 M62 88 V95', INK, 5) + e(35, 96, 7, 3, INK, 0) + e(65, 96, 7, 3, INK, 0) + tube('M14 58 Q2 60 2 48', '#d98a3d', 10) + tube('M86 58 Q98 60 98 48', '#d98a3d', 10)
      + c(50, 52, 38, '#d98a3d') + (on ? p('M50 52 L84 38 Q80 24 70 18 Q60 12 50 12 Q16 14 14 52 Q16 88 50 88 Q84 88 86 54 Z', '#ffd23f', 0) + p('M50 52 L76 10 L94 34 Z', '#fff8e6', 0) + l('M50 52 L75 23 M50 52 L86 41', INK, 3) : c(50, 52, 31, '#ffd23f', 0))
      + p('M22 40 Q30 48 28 62 Q24 70 21 62 Z M60 82 Q68 76 78 66 Q76 78 64 83 Z', '#ffe98f', 0) + c(31, 32, 6, '#e5484d', 0) + c(50, 24, 5, '#e5484d', 0) + c(28, 70, 5, '#e5484d', 0) + c(72, 70, 6, '#e5484d', 0) + (on ? '' : c(70, 31, 6, '#e5484d', 0)) + l('M40 78 q4 -5 8 0 M22 52 q-2 5 2 8 M62 22 q6 0 6 5', '#3f9a55', 3.4)
      + e(38, 49, 8, 9, '#fff', 3) + e(60, 49, 8, 9, '#fff', 3) + eye(39, 50, 4.4) + eye(59, 50, 4.4) + (on ? laugh(49, 62, 9, 11) : smile(49, 64, 8)) + (gold ? star(50, 24, 7) : ''),
    // The goat of the mountain, who eats everything
    cabra: (on, gold) => p('M30 78 V94 M44 80 V94 M62 80 V94 M76 78 V94', 'none', 11) + l('M30 78 V93 M44 80 V93 M62 80 V93 M76 78 V93', '#fff', 4.4) + tube('M80 62 Q92 58 92 48', '#fff', 11) + p('M22 70 Q20 54 40 54 H70 Q86 56 84 72 Q82 86 66 86 H38 Q24 86 22 70 Z', '#fff') + p('M46 56 Q58 72 74 56 Z M58 86 Q66 74 78 82 L70 86 Z', '#d8c7b4', 0)
      + p('M30 24 Q26 2 6 2 Q16 10 16 26 Q18 34 26 34 Z M56 24 Q60 2 80 2 Q70 10 70 26 Q68 34 60 34 Z', '#c9a06a') + l('M14 8 l8 -1 M18 18 l8 -3 M72 8 l-8 -1 M68 18 l-8 -3', INK, 2.6) + p('M22 36 Q4 32 4 42 Q8 50 24 46 Z M64 36 Q82 32 82 42 Q78 50 62 46 Z', '#fff', 3.6)
      + p('M36 66 Q43 88 50 66 Z', '#efe3d4', 3.4) + p('M22 34 Q24 20 43 20 Q62 20 64 34 Q66 52 58 64 Q43 74 28 64 Q20 52 22 34 Z', '#fff') + e(43, 60, 14, 9, '#ffd6cf', 0) + eyes(43, 40, 11, 5.2) + c(38, 56, 1.8, INK, 0) + c(48, 56, 1.8, INK, 0)
      + (on ? e(43, 63, 6, 3.4, '#a83256', 2.6) + l('M46 64 Q66 66 74 78', '#3f9a55', 4.6) + g('translate(78 82)', c(-6, 0, 5, '#ff6fb5', 2.6) + c(6, 0, 5, '#ff6fb5', 2.6) + c(0, -6, 5, '#ff6fb5', 2.6) + c(0, 6, 5, '#ff6fb5', 2.6) + c(0, 0, 4, '#ffd23f', 0)) : smile(43, 62, 5))
      + c(24, 74, 6, '#ffd23f', 3) + c(24, 77, 1.6, INK, 0) + (gold ? star(66, 70, 8) : ''),
    // The wise owl with her dusty book
    oliba: (on, gold) => p('M24 24 L18 4 L40 14 Q50 11 60 14 L82 4 L76 24 Q88 44 82 66 Q76 86 50 86 Q24 86 18 66 Q12 44 24 24 Z', '#5a76d6') + p('M50 50 Q72 54 68 74 Q62 84 50 84 Q38 84 32 74 Q28 54 50 50 Z', '#cfdcff', 0) + l('M40 62 q3 4 6 0 M54 62 q3 4 6 0 M47 70 q3 4 6 0', '#5a76d6', 3)
      + (on ? p('M20 48 Q-4 40 0 20 Q14 24 26 40 Z M80 48 Q104 40 100 20 Q86 24 74 40 Z', '#3d56b0') : p('M20 48 Q8 62 22 78 Q32 66 28 50 Z M80 48 Q92 62 78 78 Q68 66 72 50 Z', '#3d56b0'))
      + c(35, 34, 14, '#fff8e6', 3.6) + c(65, 34, 14, '#fff8e6', 3.6) + eye(37, 35, 6) + eye(63, 35, 6) + l('M49 33 h2', INK, 4) + p('M44 42 H56 L50 52 Z', '#ffb02e', 3)
      + p('M50 82 Q34 72 12 76 V94 Q34 90 50 98 Q66 90 88 94 V76 Q66 72 50 82 Z', '#ff6f61') + p('M50 80 Q35 71 17 74 V89 Q36 86 50 94 Q64 86 83 89 V74 Q65 71 50 80 Z', '#fffaf0', 3) + l('M50 80 V94', INK, 3) + l('M25 79 q10 -1 17 4 M25 84 q10 -1 17 4 M75 79 q-10 -1 -17 4 M75 84 q-10 -1 -17 4', '#b9bfd8', 2.4)
      + (on ? l('M6 72 L11 58 L16 72 M8 67 H14 M88 58 V72 H95 M88 58 H95 M88 65 H94', '#ff9f1c', 3.4) : '') + (gold ? star(50, 62, 8) : ''),
    // The mouse of the wrong number
    ratoli: (on, gold) => tube('M26 88 Q4 92 6 70 Q8 60 16 64', '#ff9fb8', 9) + c(24, 26, 19, '#93a5cf') + c(76, 26, 19, '#93a5cf') + c(24, 27, 10.5, '#ffc1d2', 0) + c(76, 27, 10.5, '#ffc1d2', 0)
      + p('M28 96 Q22 60 50 60 Q78 60 72 96 Z', '#93a5cf') + e(50, 84, 12, 12, '#e8edfa', 0) + p('M24 44 Q24 22 50 22 Q76 22 76 44 Q76 68 50 70 Q24 68 24 44 Z', '#a9b9df') + eyes(48, 43, 12, 5.2) + e(48, 54, 5, 4, '#ff6f91', 3) + (on ? laugh(48, 60, 5, 7) : smile(48, 60, 5)) + l('M28 54 l-12 -2 M28 59 l-11 4', INK, 2.6)
      + l('M74 60 q10 4 4 9 t4 9 t2 8', INK, 5.4) + l('M74 60 q10 4 4 9 t4 9 t2 8', '#ffd23f', 2.2) + tube('M66 76 Q80 74 78 62', '#93a5cf', 11) + g('rotate(10 80 46)', p('M70 26 H88 Q92 26 92 32 V36 H84 V54 H92 V60 Q92 66 86 66 H72 Q68 66 68 60 V32 Q68 26 72 26 Z', '#ffd23f', 3.6) + c(76, 46, 2, INK, 0))
      + r(66, 84, 30, 12, 5, '#ff5a8a', 3.4) + c(81, 90, 3.6, '#fff', 0) + e(38, 95, 9, 4, '#ffc1d2', 3) + (on ? l('M95 20 l6 -7 M99 30 h8 M100 42 l7 4', '#ff9f1c', 4) : '') + (gold ? star(50, 86, 8) : ''),
    // Bolt's old teacher, always cross, who ends up dancing
    mestra: (on, gold) => (on ? tube('M72 62 Q92 56 88 34', '#c3a7f0', 11) + tube('M88 30 L98 4', '#ffd23f', 8) : tube('M72 62 Q90 66 86 82', '#c3a7f0', 11) + tube('M90 92 L80 58', '#ffd23f', 8)) + tube('M28 62 Q12 66 16 82', '#c3a7f0', 11) + r(8, 78, 18, 15, 2, '#ff5a8a', 3.4) + l('M13 83 h8 M13 88 h8', '#fff', 2.4)
      + p('M32 54 H68 L80 90 H20 Z', '#7b52c9') + l('M24 80 H76', '#ffd23f', 4) + c(50, 62, 3, '#ffd23f', 0) + c(50, 71, 3, '#ffd23f', 0) + r(30, 88, 14, 8, 4, '#5b5b86', 3) + r(56, 88, 14, 8, 4, '#5b5b86', 3)
      + r(27, 22, 46, 34, 8, '#d9c8f7') + c(39, 36, 8.6, '#fff', 3) + c(61, 36, 8.6, '#fff', 3) + l('M47.500 36 h5', INK, 3) + eye(40, 37, 4) + eye(60, 37, 4) + (on ? '' : l('M31 25 L44 29 M69 25 L56 29', INK, 3.6)) + (on ? c(50, 50, 4, '#ffd23f', 2.6) + r(52, 47, 10, 6, 2, '#ffd23f', 2.6) : l('M43 51 H57 M46 49 v4 M50 49 v4 M54 49 v4', INK, 2.4))
      + e(50, 21, 38, 7.5, '#ffd98a') + p('M32 19 Q32 4 50 4 Q68 4 68 19 Q50 25 32 19 Z', '#ffd98a') + p('M32 16 Q50 22 68 16 V20 Q50 26 32 20 Z', '#ff5a8a', 0) + c(67, 15, 5.4, '#fff', 2.6) + c(67, 15, 2, '#ffb02e', 0) + (gold ? star(50, 77, 8) : ''),
  };
  Object.assign(WHO, {
    // The clay whistle of the fair, who tells everybody's secrets
    siurell: (on, gold) => tube('M66 84 L93 76', '#fffdf6', 14) + p('M88 68 L100 72 L98 82 L90 84 Z', '#ef4458', 3) + (on ? tube('M34 66 Q12 58 10 38', '#fffdf6', 13) + tube('M66 66 Q88 58 90 38', '#fffdf6', 13) : tube('M35 63 Q12 64 18 78 Q24 88 36 84', '#fffdf6', 12) + tube('M65 63 Q88 64 82 76', '#fffdf6', 12))
      + p('M24 96 Q32 74 34 58 H66 Q68 74 76 96 Z', '#fffdf6') + l('M37 63 L30 92 M50 62 V92 M63 63 L70 92', '#ef4458', 5) + l('M43 63 L40 92 M57 63 L60 92', '#2fa35c', 5) + p('M22 90 H78 V97 H22 Z', '#fffdf6', 3.4)
      + c(50, 43, 20, '#fffdf6') + eyes(50, 40, 8, 4.4) + cheeks(50, 48, 14, 3.8) + (on ? c(50, 52, 5.4, '#a83256', 3) : smile(50, 50, 5)) + e(50, 27, 34, 8, '#fffdf6') + p('M33 26 Q32 4 50 4 Q68 4 67 26 Q50 33 33 26 Z', '#fffdf6') + l('M35 20 Q50 27 65 20', '#ef4458', 5) + l('M24 28 l5 1 M71 29 l5 -1 M50 9 v5', '#2fa35c', 4.4) + (gold ? star(50, 78, 9) : ''),
    // The mayor, and what is under his nose is made of wool
    batle: (on, gold) => (() => { const m = p('M50 55 Q40 43 28 52 Q21 57 15 50 Q16 68 32 68 Q44 67 50 60 Q56 67 68 68 Q84 68 85 50 Q79 57 72 52 Q60 43 50 55 Z', '#4a3350', 3.4) + l('M28 59 q7 3 13 -3 M72 59 q-7 3 -13 -3', '#7a5d84', 2.6); return tube('M26 74 Q14 80 18 90', '#4e63b8', 12) + (on ? tube('M74 74 Q94 66 90 40', '#4e63b8', 12) : tube('M74 74 Q86 80 82 90', '#4e63b8', 12) + tube('M88 96 V54', '#c98a4f', 8) + c(88, 52, 5, '#ffd23f', 3))
      + e(38, 95, 9, 4, '#5b5b86', 3) + e(62, 95, 9, 4, '#5b5b86', 3) + p('M24 94 Q20 64 50 64 Q80 64 76 94 Z', '#4e63b8') + p('M32 66 L42 64 L74 90 L66 94 Z', '#ef4458', 3) + l('M37 66 L70 92', '#ffd23f', 3.4) + c(50, 45, 23, '#ffdcbc') + eyes(50, 40, 9, 4.4) + cheeks(50, 48, 17, 4) + e(50, 47, 4.6, 3.8, '#ffb99a', 3)
      + (on ? laugh(50, 53, 8, 9) + g('translate(56 -16) scale(.78) rotate(-12 50 56)', m) : g('translate(0 -1)', m)) + e(50, 24, 27, 6.4, '#4a4468') + p('M34 23 L32 3 Q50 -2 68 3 L66 23 Q50 29 34 23 Z', '#5d5780') + p('M33.500 16 Q50 22 66.500 16 L66 23 Q50 29 34 23 Z', '#ffd23f', 2.6) + (gold ? star(38, 84, 7) : ''); })(),
    // The giantess, who was afraid of heights
    tonina: (on, gold) => (on ? tube('M34 52 Q12 44 8 20', '#ffdcbc', 11) + tube('M66 52 Q88 44 92 20', '#ffdcbc', 11) + l('M8 16 Q50 -16 92 16', INK, 3) + [[18, 8, '#ff5d6c'], [34, 2, '#ffd23f'], [50, 0, '#3a86ff'], [66, 2, '#54c46a'], [82, 8, '#ff9f1c']].map(([x, y, col]) => p(`M${x - 5} ${y - 1} h10 l-5 10 Z`, col, 2.4)).join('') : tube('M34 54 Q18 62 26 74', '#ffdcbc', 11) + tube('M66 54 Q82 62 74 74', '#ffdcbc', 11))
      + p('M8 96 Q18 62 38 52 H62 Q82 62 92 96 Q50 102 8 96 Z', '#e5484d') + p('M14 84 Q50 94 86 84 L89 91 Q50 100 11 91 Z', '#ffd23f', 3) + p('M36 60 Q50 70 64 60 L70 84 Q50 89 30 84 Z', '#fff', 3) + l('M40 75 h20 M39 80 h22', '#8fd3ff', 2.6) + p('M35 50 Q50 60 65 50 L68 60 Q50 72 32 60 Z', '#3b4ba8', 3.4)
      + p('M27 34 Q24 58 32 60 Q50 66 68 60 Q76 58 73 34 Z', '#fffdf6', 3.4) + c(50, 33, 21, '#ffdcbc') + p('M28 34 Q26 9 50 9 Q74 9 72 34 Q66 19 50 19 Q34 19 28 34 Z', '#fffdf6', 3.4) + p('M33 27 Q42 17 50 22 Q58 17 67 27 Q58 23 50 25 Q42 23 33 27 Z', '#6b4630', 2.6)
      + eyes(50, 34, 8.4, 4.4) + l('M37 28 l-3 -3 M63 28 l3 -3', INK, 2.4) + cheeks(50, 41, 14, 4.4) + (on ? laugh(50, 42, 6, 8) : smile(50, 43, 5)) + c(29, 41, 3, '#ffd23f', 2) + c(71, 41, 3, '#ffd23f', 2) + (gold ? star(50, 77, 9) : ''),
    // Big-Head, the smallest of the feast, who was afraid of ants
    capgros: (on, gold) => (on ? tube('M36 80 Q18 80 12 66', '#54c46a', 10) + tube('M64 80 Q82 80 88 66', '#54c46a', 10) + g('translate(8 60)', c(0, 0, 7, '#a56a43', 3) + c(-1, 4, 5, '#c98a4f', 2.4)) + g('translate(92 60)', c(0, 0, 7, '#a56a43', 3) + c(1, 4, 5, '#c98a4f', 2.4)) : tube('M36 80 Q24 84 28 92', '#54c46a', 10) + tube('M64 80 Q76 84 72 92', '#54c46a', 10))
      + p('M34 94 Q32 72 50 72 Q68 72 66 94 Z', '#54c46a') + l('M44 76 V92 M56 76 V92', '#fff', 3.4) + e(40, 95, 8, 4, '#5b5b86', 3) + e(60, 95, 8, 4, '#5b5b86', 3) + e(10, 46, 7, 10, '#ffc59a', 3.4) + e(90, 46, 7, 10, '#ffc59a', 3.4)
      + p('M10 42 Q10 10 50 10 Q90 10 90 42 Q92 78 50 78 Q8 78 10 42 Z', '#ffd3ae') + p('M10 38 Q4 6 46 4 Q92 0 90 38 Q82 24 66 26 Q60 16 50 26 Q38 16 32 27 Q18 24 10 38 Z', '#e8783c') + l('M50 4 Q46 -4 54 -5', INK, 3) + c(33, 41, 9, '#fff', 3) + c(67, 41, 9, '#fff', 3) + eye(35, 42, 5) + eye(65, 42, 5) + e(50, 50, 8, 6, '#ffb089', 3) + cheeks(50, 56, 31, 5.4)
      + (on ? p('M28 58 H72 Q70 75 50 75 Q30 75 28 58 Z', '#a83256', 3) + p('M31 59 H69 V64 H31 Z', '#fff', 2) + l('M41 59 V64 M50 59 V64 M59 59 V64', INK, 1.8) : p('M32 60 Q50 72 68 60 Q66 70 50 71 Q34 70 32 60 Z', '#fff', 3) + l('M42 65 V69 M50 66 V70 M58 65 V69', INK, 1.8)) + (gold ? star(50, 87, 7) : ''),
  });
  const draw = (id) => (level) => `<svg viewBox="0 0 100 100">${group(WHO[id](level >= 2, level >= 3))}</svg>`;

  // ---------- The village on the land: a book lying shut, a house out of its pages, the whole village ----------
  const LIT = 'class="lit" stroke="#3a3a5c" stroke-width="2.6"';
  const lit = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" ${LIT}/>`;
  // A house whose roof is an open book, face down
  const bookHouse = (x, y, s, wall, roof, more = '') => g(`translate(${x} ${y}) scale(${s})`, r(-17, -32, 34, 32, 2, wall, 3.6) + more + p('M0 -56 Q-14 -50 -27 -30 Q-12 -38 0 -33 Q12 -38 27 -30 Q14 -50 0 -56 Z', roof, 3.6) + l('M0 -55 V-34', 'rgba(42,31,92,.45)', 2.6) + l('M-19 -36 Q-9 -45 -4 -47 M19 -36 Q9 -45 4 -47', 'rgba(255,255,255,.6)', 2.4) + p('M-6 0 V-11 Q-6 -17 0 -17 Q6 -17 6 -11 V0 Z', '#8a5433', 3) + lit(-14, -25, 7, 8) + lit(7, -25, 7, 8));
  const tower = (x, y) => r(x - 14, y - 62, 28, 62, 2, '#ffe3b3', 3.6) + p(`M${x} ${y - 100} L${x + 22} ${y - 58} Q${x} ${y - 66} ${x - 22} ${y - 58} Z`, '#2fbf71', 3.6) + l(`M${x} ${y - 98} V${y - 63}`, 'rgba(42,31,92,.4)', 2.6) + lit(x - 5, y - 50, 10, 13) + lit(x - 5, y - 28, 10, 11);
  const openBook = (y, cover = '#e8505b') => p(`M85 ${y - 8} Q50 ${y - 26} 8 ${y - 16} V${y + 10} Q50 ${y + 2} 85 ${y + 16} Q120 ${y + 2} 162 ${y + 10} V${y - 16} Q120 ${y - 26} 85 ${y - 8} Z`, cover) + p(`M85 ${y - 9} Q52 ${y - 27} 14 ${y - 18} V${y + 3} Q52 ${y - 5} 85 ${y + 9} Q118 ${y - 5} 156 ${y + 3} V${y - 18} Q118 ${y - 27} 85 ${y - 9} Z`, '#fffaf0', 3) + l(`M85 ${y - 8} V${y + 8}`, INK, 3) + l(`M24 ${y - 9} q26 -4 48 7 M24 ${y - 2} q26 -4 48 7 M146 ${y - 9} q-26 -4 -48 7 M146 ${y - 2} q-26 -4 -48 7`, '#d8cdb8', 2.4);
  const book = (x, y, w, h, fill) => r(x, y, w, h, 3, fill, 3.6) + l(`M${x + 9} ${y + 1} v${h - 2} M${x + w - 9} ${y + 1} v${h - 2}`, 'rgba(255,255,255,.75)', 3);
  function landmark({ have, total, gold }) {
    if (!have) return `<svg viewBox="0 0 170 146">${group(e(85, 138, 62, 6, 'rgba(42,31,92,.16)', 0) + p('M26 108 Q20 122 28 134 H142 V108 Z', '#fffaf0') + l('M32 116 H140 M31 122 H140 M32 128 H140', '#d8cdb8', 2.4) + p('M24 104 L36 92 H150 L142 108 H28 Q22 108 24 104 Z', '#e8505b') + p('M28 134 H144 V140 H28 Q18 138 18 122 Q18 106 28 104 Q24 122 28 134 Z', '#c93c4c', 3.6) + p('M112 92 L108 108 V128 L114 122 L120 128 V108 L124 92 Z', '#ffd23f', 3) + star(82, 99, 6))}</svg>`;
    const all = have >= total, some = have >= 6;
    const flag = (x, y, col) => l(`M${x} ${y} V${y - 15}`, INK, 3) + p(`M${x} ${y - 15} q8 -4 15 1 q-7 3 -15 7 Z`, col, 2.6);
    return `<svg viewBox="0 0 170 146">${group((all ? book(30, 128, 116, 15, '#3a86ff') + book(20, 114, 126, 14, '#ffcf5a') : '') + openBook(all ? 100 : 124)
      + g(`translate(0 ${all ? -24 : 0})`, all ? g('translate(85 114) scale(.8) translate(-85 -114)', tower(85, 114)) + bookHouse(120, 116, 1.06, '#ffd3e6', '#3a86ff') + bookHouse(50, 116, 1.06, '#d8f3ee', '#ff9f1c') + bookHouse(146, 122, 0.74, '#fff3d1', '#9b5de5') + bookHouse(24, 122, 0.74, '#e6dcff', '#ff6fb5') + bookHouse(86, 128, 0.72, '#fff', '#e8505b') + flag(85, 35, '#ff5a8a')
        : some ? tower(66, 118) + bookHouse(110, 122, 1.2, '#ffd3e6', '#3a86ff') + bookHouse(32, 124, 0.8, '#fff3d1', '#ff9f1c')
          : bookHouse(85, 122, 1.36, '#ffd3e6', '#3a86ff'))
      + (all ? l('M10 66 Q46 84 85 62 Q126 84 160 66', INK, 2.4) + [[26, 71, '#ff6fb5'], [46, 73, '#ffd23f'], [66, 69, '#2ec4b6'], [106, 69, '#ff9f1c'], [126, 73, '#9b5de5'], [146, 70, '#8fdc7c']].map(([x, y, col]) => c(x, y + 4, 4.6, col, 2.4)).join('') : '')
      + (gold ? star(85, all ? 104 : 130, gold > 5 ? 9 : 7) : ''))}</svg>`;
  }

  // Two of each story: reading its book brings one of them, repairing it the other (games/reading/reading.js)
  const HOME = { dragon: ['drac', 'oliba'], alien: ['alien', 'pizza'], sock: ['mixa', 'ca'], umbrella: ['padrina', 'cabra'], fridge: ['paco', 'ratoli'], robot: ['bolt', 'mestra'], siurell: ['siurell', 'batle'], geganta: ['tonina', 'capgros'] };
  const NAMES = {
    drac: L('En Drac', 'Drac', 'Drac the dragon'), alien: L("L'extraterrestre", 'El extraterrestre', 'The alien'), mixa: L('Na Mixa', 'Mixa', 'Mixa the cat'), padrina: L('La padrina Rosa', 'La abuela Rosa', 'Grandma Rosa'),
    paco: L('En Paco', 'Paco', 'Paco the parrot'), bolt: L('En Bolt', 'Bolt', 'Bolt the robot'), ca: L('El canet dormilega', 'El perrito dormilón', 'The sleepy puppy'), pizza: L('La pizza voladora', 'La pizza voladora', 'The flying pizza'),
    cabra: L('La cabra', 'La cabra', 'The goat'), oliba: L("L'òliba sàvia", 'La lechuza sabia', 'The wise owl'), ratoli: L('El ratolí del telèfon', 'El ratón del teléfono', 'The telephone mouse'), mestra: L('La mestra robot', 'La maestra robot', 'The robot teacher'),
    siurell: L('El siurell', 'El siurell', 'The clay whistle'), batle: L('El batle', 'El alcalde', 'The mayor'), tonina: L('Na Tonina, la geganta', 'Tonina, la giganta', 'Tonina the giantess'), capgros: L('El capgròs', 'El cabezudo', 'Big-Head'),
  };
  const TRICKS = { drac: 'fly', alien: 'glow', mixa: 'sing', padrina: 'fly', paco: 'fly', bolt: 'dance', ['ca']: 'wave', pizza: 'spin', cabra: 'hop', oliba: 'glow', ratoli: 'wave', mestra: 'dance', siurell: 'sing', batle: 'wave', tonina: 'dance', capgros: 'hop' };
  const TRAITS = { drac: ['flies'], alien: ['walks'], mixa: ['walks', 'sings'], padrina: ['walks'], paco: ['flies', 'sings'], bolt: ['walks', 'rolls'], ca: ['walks'], pizza: ['flies'], cabra: ['walks'], oliba: ['flies'], ratoli: ['walks'], mestra: ['walks', 'rolls'], siurell: ['sings'], batle: ['walks'], tonina: ['walks'], capgros: ['walks'] };
  W.add({
    id: 'reading',
    name: L('El poble dels contes', 'El pueblo de los cuentos', 'Storybook Village'),
    landmark,
    prizes: ['drac', 'alien', 'mixa', 'padrina', 'paco', 'bolt', 'ca', 'pizza', 'cabra', 'oliba', 'ratoli', 'mestra', 'siurell', 'tonina', 'batle', 'capgros'].map((id) => ({ id, name: NAMES[id], draw: draw(id), trick: TRICKS[id], traits: TRAITS[id] })),
    ground: ['#8fd468', '#2f7450'],
    mount: 'scene',
    // visitors stand in the sky over the book; sideways, over those who wait
    spots: { up: [[16, 18.5], [84, 18.5], [50, 18]], side: [[80, 27], [93, 27], [6.5, 19]] },
    lamps: [],
    own: { HOME, INK, tools: { p, c, e, r, l, tube, g, group, eye, eyes, cheeks, smile, laugh, star } },
  });
})();
