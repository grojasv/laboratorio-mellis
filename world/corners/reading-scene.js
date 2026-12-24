// The scene of reading: brought when she goes in (docs/WORLD.md, "Two files"). Its people and its building are in reading.js.
//
// A giant pop-up book lies open in the street of a village. She turns its page with her finger and the place on it folds flat while
// the next one stands up: eight stories, eight places. The people of the other stories wait in front of it, some at a time: the one she
// throws in mixes the two stories, and something of both comes out of the book (28 in all, MIX). Each mix opens a window in the houses
// of its two stories, and who came out of there looks out of it.
//   land    the hills, the square and the eight houses, whose roofs are the books
//   floor   the two pages, lying in true 3D, and the leaf that turns over them
//   place   the layers that stand up (back, mid, front) and the two who live there; two places while the page turns
//   show    a mix: its parts one by one, so that each moves by itself, with who takes part in it
//   line    those who wait, each on a bookmark: grey until its mix has been seen. After a mix, the next one comes
// What she did in the game is only read here: the ending she chose stands in its place, and a book she has mended has a golden thread.
// The game (games/reading/) puts the places on the covers of its books: own.placeOf.
(function () {
  const M = window.Mellis, W = M.world, OWN = W.def('reading').own, { HOME, INK, tools } = OWN;
  const { p, c, e, r, l, tube, g, group, eye, eyes, cheeks, smile, laugh, star } = tools;
  const L = (ca, es, en) => ({ ca, es, en }), S = L;       // S: she reads it by herself, nobody says it (so it is not recorded)
  const STORIES = ['dragon', 'alien', 'sock', 'umbrella', 'fridge', 'robot', 'siurell', 'geganta'];
  const COL = { dragon: '#2fbf71', alien: '#9b5de5', sock: '#ff6fb5', umbrella: '#3a86ff', fridge: '#ff9f1c', robot: '#2ec4b6', siurell: '#e5383b', geganta: '#3b4ba8' };
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const RAINBOW = ['#ff5d6c', '#ff9f1c', '#ffd23f', '#54c46a', '#3a86ff', '#9b5de5'];
  const T = {
    throw: L('Tira un personatge dins el llibre!', '¡Lanza un personaje dentro del libro!', 'Throw somebody into the book!'),
    house: L('Tots han passat per aquest conte! La casa fa festa!', '¡Todos han pasado por este cuento! ¡La casa está de fiesta!', 'Everybody has been in this story! The house is having a party!'),
    all: L('Heu mesclat tots els contes! Festa al poble!', '¡Habéis mezclado todos los cuentos! ¡Fiesta en el pueblo!', 'You have mixed all the stories! A party in the village!'),
    wrong: L("Ui! T'has equivocat de número!", '¡Uy! ¡Te has equivocado de número!', 'Oops! Wrong number!'),
  };

  // ---------- Things that are in more than one drawing ----------
  const sock = (col, stripe = '#fff', toe = '#ffd23f') => p('M12 3 H31 V22 Q31 29 23 33 L14 38 Q6 41 3 34 Q1 28 7 25 Q12 23 12 17 Z', col, 3) + l('M12 12 H31', stripe, 4) + p('M3 34 Q1 28 7 25 Q12 29 14 38 Q6 41 3 34 Z', toe, 2.6) + p('M11 2 H32 V8 H11 Z', toe, 2.6);
  const flame = (blue) => p('M20 38 Q4 36 6 22 Q8 14 14 10 Q14 16 18 17 Q16 8 23 2 Q24 12 31 18 Q38 30 30 36 Q26 38 20 38 Z', blue ? '#3a9fff' : '#ff8c2e', 3) + p('M20 37 Q12 34 14 27 Q16 22 21 19 Q21 25 25 28 Q27 34 20 37 Z', blue ? '#c9f4ff' : '#ffe27a', 0);
  const note = (col) => l('M14 30 V7 L31 4 V26', INK, 6) + l('M14 30 V7 L31 4 V26', col, 2.4) + e(10, 31, 6, 4.6, col, 2.6) + e(27, 27, 6, 4.6, col, 2.6);
  const slice = () => p('M20 38 L4 10 Q20 0 36 10 Z', '#ffd23f', 3) + p('M4 10 Q20 0 36 10 L34 5 Q20 -5 6 5 Z', '#d98a3d', 3) + c(16, 15, 3.6, '#e5484d', 0) + c(25, 16, 3.6, '#e5484d', 0) + c(20, 26, 3.2, '#e5484d', 0);
  const popcorn = () => c(13, 23, 9, '#fffdf3', 3) + c(27, 24, 9, '#fffdf3', 3) + c(20, 13, 10, '#fffdf3', 3) + c(20, 22, 8, '#fffdf3', 0) + c(20, 24, 4, '#ffd77a', 0) + c(14, 13, 2, '#ffe9b0', 0);
  const drop = () => p('M20 4 Q34 22 30 30 Q26 38 20 38 Q14 38 10 30 Q6 22 20 4 Z', '#58b8f5', 3) + l('M15 26 q1 6 5 7', '#fff', 3);
  const cube = () => p('M5 13 L20 5 L35 13 V29 L20 37 L5 29 Z', '#c5efff', 3) + l('M5 13 L20 21 L35 13 M20 21 V37', '#fff', 2.6);
  const bubble = (col = '#ff9fd0') => c(20, 20, 16, col, 2.6) + l('M11 18 Q13 10 20 9', '#fff', 3.4) + c(27, 28, 2.4, '#fff', 0);
  const banana = () => p('M6 8 Q8 30 34 30 Q37 27 34 24 Q18 22 13 6 Z', '#ffd23f', 3) + p('M6 8 L7 3 L12 3 L13 7 Z', '#8a5433', 2.4);
  const apple = () => c(20, 23, 13, '#ff5a5f', 3) + l('M20 11 V5', INK, 3) + p('M21 8 Q28 2 32 7 Q27 12 21 8 Z', '#54c46a', 2.4) + l('M13 20 q1 -5 5 -6', '#fff', 2.6);
  const fish = () => p('M29 20 L38 11 V29 Z', '#ff9f1c', 3) + e(18, 20, 14, 9, '#ffb84d', 3) + eye(12, 18, 2.6) + l('M20 13 q4 7 0 14', '#fff', 2.4);
  const brolly = (col) => l('M20 6 V32 q0 5 -5 5 q-4 0 -4 -4', INK, 3) + p('M20 5 C32 5 38 14 38 24 q-5 -5 -9 0 q-4 -5 -9 0 q-4 -5 -9 0 q-4 -5 -9 0 C2 14 8 5 20 5 Z', col, 3) + l('M20 6 Q12 12 11 23 M20 6 Q28 12 29 23', 'rgba(255,255,255,.6)', 2.2);
  const flake = () => times(3, (i) => g(`rotate(${i * 60} 20 20)`, l('M20 4 V36 M15 8 L20 13 L25 8 M15 32 L20 27 L25 32', '#fff', 3.4)));
  const toast = () => p('M8 12 Q2 4 12 4 H28 Q38 4 32 12 V34 Q32 37 29 37 H11 Q8 37 8 34 Z', '#e8a04c', 3) + p('M13 13 Q9 9 14 9 H26 Q31 9 27 13 V31 H13 Z', '#ffd996', 0) + r(15, 17, 10, 8, 2, '#fff3a6', 2);
  const zed = () => l('M10 10 H30 L11 31 H31', INK, 9) + l('M10 10 H30 L11 31 H31', '#fff', 4.4);
  const heart = () => p('M20 36 Q2 22 4 12 Q8 2 20 12 Q32 2 36 12 Q38 22 20 36 Z', '#ff5a8a', 3);
  const sheep = () => l('M12 28 V37 M28 28 V37', INK, 4) + p('M6 24 Q0 16 9 13 Q12 4 21 7 Q31 4 33 13 Q41 17 35 25 Q30 33 21 30 Q11 33 6 24 Z', '#fff', 3) + e(33, 17, 6, 7, '#5b5b86', 2.6) + c(34, 16, 1.8, '#fff', 0);
  // Of the fair and the feast: the clay whistle, the giantess, the mayor's moustache, a prawn, a scoop, a planet
  const CLAY = '#fffdf6', GREEN = '#2fa35c', RED = '#ef4458', SKIN = '#ffdcbc';
  const siurell = (o = {}) => tube('M50 108 Q12 104 20 136 Q30 154 52 144', CLAY, 15) + tube('M90 108 Q128 104 120 136 Q110 154 88 144', CLAY, 15) + (o.spout === 0 ? '' : tube('M94 178 L132 164', CLAY, 18) + p('M126 154 L142 156 L142 176 L130 178 Z', RED, 3.6))
    + p('M32 200 Q46 146 50 96 H90 Q94 146 108 200 Z', CLAY) + l('M58 104 L46 194 M82 104 L94 194', RED, 7) + l('M70 104 V194', GREEN, 7) + (o.door ? p('M58 200 V176 Q58 164 70 164 Q82 164 82 176 V200 Z', '#8a5433', 3.4) + `<circle cx="70" cy="140" r="9" class="reading-glass" stroke="${INK}" stroke-width="3.400"/>` : '')
    + c(70, 72, 28, CLAY) + eyes(70, 66, 11, 5.4) + cheeks(70, 76, 19, 5) + e(70, 84, 6, 7, '#a83256', 3.4) + e(70, 47, 52, 12, CLAY) + p('M44 45 Q42 8 70 8 Q98 8 96 45 Q70 55 44 45 Z', CLAY) + l('M46 35 Q70 46 94 35', RED, 8) + l('M28 48 l8 2 M112 48 l-8 2 M70 14 v9', GREEN, 6);
  const giantess = (o = {}) => (o.arms === 0 ? '' : tube('M56 112 Q18 100 12 56', SKIN, 17) + tube('M104 112 Q142 100 148 56', SKIN, 17)) + p('M8 236 Q24 156 58 110 H102 Q136 156 152 236 Q80 250 8 236 Z', o.dress || '#e5484d') + p('M16 212 Q80 228 144 212 L149 227 Q80 243 11 227 Z', '#ffd23f', 3.4)
    + p('M56 124 Q80 140 104 124 L118 202 Q80 214 42 202 Z', '#fff', 3.6) + l('M58 178 h44 M54 189 h52', '#8fd3ff', 4) + p('M54 106 Q80 122 106 106 L112 126 Q80 148 48 126 Z', '#3b4ba8') + p('M44 66 Q38 112 54 120 Q80 130 106 120 Q122 112 116 66 Z', CLAY)
    + (o.face || c(80, 66, 34, SKIN) + p('M44 66 Q42 24 80 24 Q118 24 116 66 Q106 42 80 42 Q54 42 44 66 Z', CLAY) + p('M52 55 Q68 38 80 46 Q92 38 108 55 Q92 49 80 53 Q68 49 52 55 Z', '#6b4630', 3) + eyes(80, 66, 14, 6) + cheeks(80, 78, 23, 6.4) + laugh(80, 80, 10, 12) + c(45, 80, 4.6, '#ffd23f', 2.6) + c(115, 80, 4.6, '#ffd23f', 2.6));
  const moustache = (col = '#4a3350', hi = '#7a5d84') => p('M20 17 Q13 7 5 14 Q1 18 -2 14 Q-2 29 10 29 Q17 29 20 23 Q23 29 30 29 Q42 29 42 14 Q39 18 35 14 Q27 7 20 17 Z', col, 3) + l('M8 23 q4 1 7 -2 M32 23 q-4 1 -7 -2', hi, 2.2);
  const prawn = () => l('M30 10 Q38 4 39 0 M28 9 Q32 2 30 -3', INK, 2.4) + p('M34 12 Q26 4 14 8 Q0 16 6 30 Q9 38 18 37 L15 30 Q12 24 18 20 Q26 18 34 20 Z', '#ff7a5c', 3) + l('M22 7 L20 18 M12 10 L15 20 M6 20 L13 23 M7 29 L14 28', '#ffc3b0', 2.4) + eye(29, 13, 2.4);
  const scoop = (col = '#ffb0d4') => p('M4 24 Q3 4 20 4 Q37 4 36 24 Q36 32 30 28 Q25 35 20 29 Q15 35 10 28 Q4 32 4 24 Z', col, 3) + l('M10 17 q2 -7 8 -8', '#fff', 3);
  const planet = (i) => (i % 3 === 1 ? l('M-1 26 Q20 34 41 14', INK, 7) + c(20, 20, 13, '#ffb84d', 3) + l('M-1 26 Q20 34 41 14', '#fff3a6', 3) : c(20, 20, 16, ['#58b8f5', '', '#ff8fa8'][i % 3], 3) + (i % 3 ? c(14, 15, 3.4, '#e5637f', 0) + c(26, 24, 4.4, '#e5637f', 0) : p('M9 12 Q16 7 22 12 Q22 20 15 21 Q11 27 7 21 Z M26 20 Q32 18 34 23 Q30 31 24 31 Z', '#54c46a', 2)));
  const bird = (col) => p('M28 22 L39 16 L37 28 Z', col, 2.6) + c(18, 21, 13, col, 3) + p('M16 21 Q24 13 31 20 Q27 29 18 28 Z', 'rgba(42,31,92,.22)', 0) + eye(12, 17, 2.6) + p('M6 18 L-2 21 L6 24 Z', '#ff9f1c', 2.4) + l('M15 34 v5 M21 34 v5', INK, 2.6);
  const pan = (w) => tube(`M8 34 Q-8 26 4 18 M${w - 8} 34 Q${w + 8} 26 ${w - 4} 18`, '#5b5b86', 13) + p(`M4 28 Q14 66 ${w / 2} 66 Q${w - 14} 66 ${w - 4} 28 Z`, '#5b5b86') + e(w / 2, 28, w / 2 - 4, 17, '#ffc93c') + e(w / 2, 27, w / 2 - 14, 12, '#ffdc7a', 0)
    + times(Math.round(w / 15), (i) => { const x = 18 + ((i * 47) % (w - 40)), y = 22 + ((i * 5) % 12); return i % 3 === 0 ? c(x, y, 3.4, '#3fa55c', 0) : i % 3 === 1 ? l(`M${x} ${y} l8 -3`, '#ef4458', 4.6) : c(x, y, 2.6, '#ff9f1c', 0); });
  const BITS = {
    moustache: (i) => moustache(...[['#4a3350', '#7a5d84'], ['#e8783c', '#ffb98a'], ['#8a5433', '#c98a5f'], ['#9b5de5', '#cdb0f7']][i % 4]), prawn, scoop: (i) => scoop(['#ffb0d4', '#fff0b8', '#a9e8c4', '#b07a52'][i % 4]), planet, bird: (i) => bird(RAINBOW[i % 6]),
    sock: (i) => sock(['#ef4458', '#3a86ff', '#ffd23f', '#54c46a', '#9b5de5', '#ff9f1c'][i % 6], '#fff', ['#ffd23f', '#ff9f1c', '#ff6fb5'][i % 3]), slice, popcorn, drop, cube, toast, zed, heart, flake, sheep,
    pink: () => bubble(), soap: () => bubble('#bfeaff'), note: (i) => note(RAINBOW[i % 6]), star: (i) => star(20, 21, 17, ['#ffd23f', '#fff3a6', '#ff9fd0'][i % 3]), flame: () => flame(), blue: () => flame(true),
    fruit: (i) => [banana, apple][i % 2](), fish, brolly: (i) => brolly(RAINBOW[(i * 5 + 5) % 6]),
    page: (i) => p('M7 6 H28 L34 12 V35 H7 Z', '#fffaf0', 3) + l('M13 16 H27 M13 22 H28 M13 28 H23', RAINBOW[i % 6], 2.6), paper: (i) => r(10, 13, 20, 13, 2, RAINBOW[i % 6], 0),
  };
  const whale = () => p('M10 62 Q6 24 48 20 Q92 18 98 50 Q108 48 110 34 Q100 32 98 22 Q108 20 113 28 Q118 18 128 20 Q126 32 116 36 Q116 74 84 80 H34 Q14 80 10 62 Z', '#3f7fd8') + p('M12 62 Q40 72 78 62 Q74 80 60 80 H34 Q16 80 12 62 Z', '#e3f1ff', 3) + eye(32, 46, 5) + c(24, 56, 4.4, '#ff8fa8', 0) + l('M16 58 Q24 66 36 60', INK, 3) + p('M58 60 Q66 76 78 70 Q76 58 68 54 Z', '#3067bb', 3);
  const spout = () => l('M20 58 V30 M20 34 Q18 12 4 16 M20 34 Q22 12 36 16', INK, 10) + l('M20 58 V30 M20 34 Q18 12 4 16 M20 34 Q22 12 36 16', '#8fdcff', 5);
  // The fridge: its door is another piece, so that it opens (w 92, h 150)
  const fridge = (face) => r(3, 3, 86, 140, 10, '#eaf6ff') + r(10, 10, 72, 126, 5, '#fff6cf', 3) + l('M10 52 H82 M10 94 H82', '#9fb9d0', 4) + apple0(20, 24) + g('translate(44 20) scale(.8)', banana()) + r(18, 68, 18, 25, 4, '#8fd3ff', 3) + r(42, 76, 32, 17, 3, '#ffb84d', 3) + c(28, 122, 10, '#54c46a', 3) + r(46, 108, 28, 25, 4, '#ff8fb8', 3) + p('M14 143 h14 v5 h-14 Z M64 143 h14 v5 h-14 Z', '#5b5b86', 3) + (face || '');
  const apple0 = (x, y) => g(`translate(${x} ${y}) scale(.7)`, apple());
  const door = (face) => r(3, 3, 86, 140, 10, '#dff1fb') + l('M3 50 H89', INK, 3.4) + l('M14 60 V96 M14 16 V38', '#8fa3b5', 6) + r(66, 14, 10, 10, 2, '#ffd23f', 2.6) + c(62, 34, 4, '#ff5a8a', 2.4) + (face || '');
  const shutFridge = (face) => p('M14 143 h14 v5 h-14 Z M64 143 h14 v5 h-14 Z', '#5b5b86', 3) + door(face);
  const mushroom = (x, y, k = 1) => g(`translate(${x} ${y}) scale(${k})`, r(-5, -12, 10, 12, 4, '#fff6e0', 3) + p('M-15 -10 Q-13 -28 0 -28 Q13 -28 15 -10 Z', '#ff5d6c', 3) + c(-5, -18, 2.6, '#fff', 0) + c(6, -16, 2.2, '#fff', 0));
  const bush = (x, y, k, col = '#3fa75c', hi = '#66c873') => g(`translate(${x} ${y}) scale(${k})`, p('M-26 0 Q-34 -14 -20 -19 Q-16 -34 0 -30 Q16 -36 20 -20 Q34 -16 26 0 Z', col, 3.6) + p('M-16 -14 Q-10 -26 2 -23 Q-4 -14 -16 -14 Z', hi, 0));
  const cottage = (x, y, k, wall, roof) => g(`translate(${x} ${y}) scale(${k})`, r(-19, -30, 38, 30, 2, wall, 3.6) + p('M-27 -27 L0 -53 L27 -27 Z', roof, 3.6) + r(-6, -17, 12, 17, 3, '#8a5433', 3) + `<rect x="8" y="-23" width="8" height="8" class="reading-glass" stroke="${INK}" stroke-width="2.4"/>` + `<rect x="-16" y="-23" width="8" height="8" class="reading-glass" stroke="${INK}" stroke-width="2.4"/>`);
  const crenels = (x, y, w, n, col) => p(`M${x} ${y} ${times(n, (i) => `v-11 h${(w / (2 * n - 1)).toFixed(1)} ${i < n - 1 ? `v11 h${(w / (2 * n - 1)).toFixed(1)}` : 'v11'} `)} Z`, col, 3.6);

  // ---------- The eight places (260 × 230, standing on its lower edge) ----------
  // [back, mid, front], and page: what is painted on the paper (300 × 150). x-…: a piece that moves when she taps the place.
  // end: the ending she chose the last time she read it (1 or 2)
  const PLACES = {
    dragon: (end) => [
      p('M4 230 V150 Q34 116 74 146 Q130 104 188 146 Q226 116 256 150 V230 Z', '#6cc56a') + r(24, 112, 34, 118, 2, '#e3d2b8') + r(202, 112, 34, 118, 2, '#e3d2b8') + p('M41 58 L66 114 H16 Z M219 58 L244 114 H194 Z', '#8a63d8') + l('M41 58 V42 M219 58 V42', INK, 3.4) + p('M41 42 q12 -5 20 2 q-9 5 -20 9 Z M219 42 q12 -5 20 2 q-9 5 -20 9 Z', '#ff6fb5', 3)
        + p('M35 138 q6 -9 12 0 v14 h-12 Z M213 138 q6 -9 12 0 v14 h-12 Z', '#ffe9a0', 3) + r(76, 108, 108, 122, 2, '#f3e4cb') + l('M84 128 h16 M92 144 h14 M158 132 h16 M152 150 h16 M86 172 h12 M164 176 h12', '#cdb892', 3.4) + crenels(66, 116, 128, 5, '#f3e4cb')
        + g('translate(0 -4)', `<g class="x-toast">${g('translate(82 10) scale(1.15)', toast())}${g('translate(134 10) scale(1.15)', toast())}</g>` + p('M62 104 V62 Q62 42 84 42 H176 Q198 42 198 62 V104 Z', '#ff6b5f') + p('M70 62 Q70 50 84 50 H112', 'none', 0) + l('M72 66 Q72 52 86 51 H108', '#ffb3aa', 5) + r(82, 38, 42, 8, 4, '#7a2f3a', 3) + r(134, 38, 42, 8, 4, '#7a2f3a', 3) + `<g class="x-lever">${r(196, 58, 16, 10, 4, '#ffd23f', 3.4)}</g>` + eyes(130, 72, 24, 5.4) + cheeks(130, 82, 34, 5) + laugh(130, 80, 10, 11))
        + p('M108 230 V188 Q108 164 130 164 Q152 164 152 188 V230 Z', '#8a5433') + l('M130 166 V228 M110 196 H150', '#6b3d22', 3),
      cottage(28, 230, 1.05, '#ffe0b8', '#e8505b') + cottage(232, 230, 1.05, '#d8f3ee', '#3a86ff') + bush(66, 230, 0.7) + bush(196, 230, 0.7)
        + (end === 1 ? times(4, (i) => g(`translate(${108 + (i % 2) * 6} ${198 - i * 15}) scale(1.05 .82)`, toast())) + g('translate(110 122)', p('M8 20 Q20 10 32 20 L30 26 H10 Z', '#fff3a6', 3)) : '')
        + (end === 2 ? [104, 156].map((x) => l(`M${x} 230 V196`, INK, 6) + p(`M${x - 13} 188 H${x + 13} L${x + 8} 199 H${x - 8} Z`, '#8fa3b5', 3) + `<g class="x-burn">${g(`translate(${x - 21} 151) scale(1.04)`, flame(true))}</g>`).join('') : ''),
      mushroom(18, 230) + mushroom(38, 230, 0.7) + bush(238, 230, 0.6, '#54b36a', '#8bdc7f')],
    alien: (end) => [
      p('M8 230 V118 Q8 6 130 6 Q252 6 252 118 V230 Z', '#2b2f74') + p('M20 230 V120 Q20 18 130 18 Q240 18 240 120 V230 Z', '#3b4296', 0) + [[44, 88], [70, 46], [112, 32], [52, 136], [100, 86], [226, 128], [148, 128]].map(([x, y], i) => `<g class="x-star" style="animation-delay:${i * -0.4}s">${star(x, y, i % 2 ? 7 : 10, '#fff3a6')}</g>`).join('')
        + `<g class="x-moon">${p('M196 30 Q150 34 148 78 Q150 120 198 122 Q172 106 172 76 Q172 46 196 30 Z', '#ffe27a')}${eye(161, 70, 4)}${l('M163 88 Q170 94 176 90', INK, 3)}${c(159, 82, 4, '#ff9f8a', 0)}</g>` + l('M176 230 L184 110 M198 230 L202 118 M178 210 H197 M180 188 H198 M182 166 H199 M184 144 H200 M185 126 H201', INK, 6) + l('M176 230 L184 110 M198 230 L202 118 M178 210 H197 M180 188 H198 M182 166 H199 M184 144 H200 M185 126 H201', '#d98f4e', 2.6)
        + p('M14 230 V196 Q70 168 130 190 Q196 172 246 196 V230 Z', '#3f9a68'),
      cottage(52, 230, 1.35, '#ffe0b8', '#e86a5c') + g('translate(0 0)', times(4, (i) => p(`M${206 + i * 13} 230 V206 l6 -7 l6 7 V230 Z`, '#c78b5c', 3)))
        + (end === 1 ? g('translate(136 118)', p('M22 2 Q44 28 38 78 H6 Q0 28 22 2 Z', '#fff') + p('M22 2 Q34 14 38 32 H6 Q10 14 22 2 Z', '#ff5d6c', 3.4) + c(22, 48, 8, '#8fd3ff', 3.4) + p('M6 58 L-8 82 H8 Z M38 58 L52 82 H36 Z', '#ff5d6c', 3.4)) + `<g class="x-burn">${g('translate(141 194) scale(.85)', flame())}</g>` : '')
        + (end === 2 ? g('translate(104 184)', p('M0 46 V20 L26 0 L52 20 V46 Z', '#ff9f1c') + p('M14 46 V32 Q14 20 26 20 Q38 20 38 32 V46 Z', '#4a3350', 3) + p('M19 14 h14 q4 -4 4 0 q4 3 0 5 q-4 3 -5 0 h-12 q-4 3 -5 0 q-4 -2 0 -5 q1 -3 4 0 Z', '#fff', 2.4)) : ''),
      bush(22, 230, 0.7, '#2f8a5c', '#54b981') + g('translate(236 230)', p('M-14 0 Q-10 -12 0 -12 Q10 -12 14 0 Z', '#8f7bea', 3) + c(0, -17, 7, '#ff6fb5', 3))],
    sock: (end) => [
      p('M22 230 V84 L130 10 L238 84 V230 Z', '#ffd3e6') + times(6, (i) => l(`M${44 + i * 34} ${i === 0 || i === 5 ? 90 : 62} V228`, '#ffc1da', 8)) + r(24, 206, 212, 24, 0, '#e3b98b', 3.4) + p('M8 90 L130 4 L252 90 L242 102 L130 24 L18 102 Z', '#e8505b')
        + c(130, 62, 19, '#8fd3ff') + l('M130 43 V81 M111 62 H149', '#fff', 4) + l('M34 104 Q130 142 226 104', INK, 3) + [[44, 104, '#ef4458'], [80, 114, '#3a86ff'], [114, 118, '#ffd23f'], [148, 116, '#54c46a'], [184, 108, '#9b5de5']].map(([x, y, col], i) => `<g class="x-hang" style="animation-delay:${i * -0.5}s">${g(`translate(${x} ${y}) scale(.9)`, sock(col, '#fff', '#ff9f1c'))}${r(x + 14, y - 3, 5, 10, 2, '#ffe0a8', 2)}</g>`).join(''),
      g('translate(24 0)', r(0, 156, 66, 74, 5, '#c98a4f') + `<g class="x-draw">${r(4, 160, 58, 20, 3, '#e8b070', 3.4)}${c(33, 171, 4, '#ffd23f', 2.4)}${p('M10 162 q2 -14 14 -12 q12 2 10 12 Z', '#ef4458', 3)}${p('M38 162 q2 -12 10 -10 q10 2 8 10 Z', '#3a86ff', 3)}</g>` + r(4, 184, 58, 18, 3, '#e8b070', 3.4) + c(33, 193, 4, '#ffd23f', 2.4) + r(4, 206, 58, 18, 3, '#e8b070', 3.4) + c(33, 215, 4, '#ffd23f', 2.4))
        + g('translate(140 0)', r(0, 164, 9, 66, 4, '#a56a43', 3.4) + r(94, 178, 9, 52, 4, '#a56a43', 3.4) + r(8, 196, 88, 22, 3, '#fff', 3.4) + p('M38 184 Q70 176 98 188 V216 H34 Z', '#9b5de5') + l('M48 190 L60 214 M66 186 L78 214 M84 188 L94 208', '#c9a6f7', 4) + r(10, 180, 34, 18, 8, '#fff6d8', 3.4))
        + (end === 1 ? g('translate(104 184)', e(24, 40, 28, 7, '#fff', 3.4) + c(24, 20, 20, '#d9954f') + [[15, 12], [30, 11], [22, 24], [34, 25], [12, 27]].map(([x, y]) => c(x, y, 3.6, '#7a4526', 0)).join('')) : '')
        + (end === 2 ? l('M124 230 V160 M110 230 H138', INK, 6) + r(117, 138, 14, 26, 7, '#5b5b86', 3.4) + l('M118 150 h12', '#cfd6e8', 3) : ''),
      p('M4 230 Q0 214 14 212 Q22 200 34 210 Q48 212 44 230 Z', '#ffd23f', 3.4) + l('M14 214 Q22 222 34 212', '#e0a81c', 3)],
    umbrella: (end) => [
      (end === 2 ? RAINBOW.map((col, i) => `<path d="M${14 + i * 9} 190 A${116 - i * 9} ${116 - i * 9} 0 0 1 ${246 - i * 9} 190" fill="none" stroke="${col}" stroke-width="9.500"/>`).join('') + `<path d="M9.500 190 A120.500 120.500 0 0 1 250.500 190 M64 190 A66 66 0 0 1 196 190" fill="none" stroke="${INK}" stroke-width="3.400"/>` : '')
        + p('M-2 230 L72 96 L128 190 L196 74 L262 230 Z', '#8494d4') + p('M48 140 L72 96 L98 140 L84 132 L72 146 L60 132 Z M168 122 L196 74 L216 122 L204 114 L194 128 L182 114 Z', '#fff', 3.4) + p('M72 96 L128 190 L112 230 H92 Z M196 74 L262 230 H222 Z', 'rgba(42,31,92,.14)', 0)
        + g('translate(130 62)', `<g class="x-rain">${l('M-34 34 l-5 14 M-12 36 l-5 14 M12 36 l-5 14 M34 34 l-5 14 M-24 56 l-5 14 M0 58 l-5 14 M24 56 l-5 14', '#3a9fe8', 5)}</g>` + p('M-52 26 Q-72 20 -62 2 Q-60 -14 -40 -12 Q-30 -34 -4 -28 Q20 -42 36 -20 Q62 -22 62 2 Q74 20 52 28 Q20 38 -8 32 Q-34 38 -52 26 Z', '#f4f8ff') + eyes(2, 2, 16, 5) + cheeks(2, 12, 26, 5) + l('M-4 14 Q2 9 8 14', INK, 3)),
      p('M-2 230 V190 q14 -12 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t14 0 V230 Z', '#3a9fe0') + l('M12 206 q12 -8 24 0 M92 210 q12 -8 24 0 M168 206 q12 -8 24 0', '#a8e2ff', 4) + `<g class="x-whale">${g('translate(78 128) scale(.86)', g('translate(34 -40)', spout()) + whale())}</g>`
        + p('M-2 230 V214 q14 -11 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t14 0 V230 Z', '#2476c4')
        + (end === 1 ? g('translate(196 158)', `<g class="x-steam">${l('M18 -4 q-8 -9 0 -18 M34 -4 q-8 -9 0 -18', '#fff', 5)}</g>` + tube('M48 16 Q66 14 64 32 Q62 46 46 44', '#ff5d6c', 11) + p('M2 6 H50 V44 Q48 60 26 60 Q4 60 2 44 Z', '#ff5d6c') + e(26, 7, 24, 7, '#7a4526', 3.4) + p('M14 26 Q20 20 26 28 Q32 20 38 26 Q36 38 26 44 Q16 38 14 26 Z', '#fff', 0)) : ''),
      bush(24, 230, 0.8) + g('translate(228 230)', l('M0 0 V-18 M-12 0 V-10', '#2f8a5c', 4) + c(0, -22, 7, '#ff6fb5', 3) + c(-12, -13, 5.4, '#ffd23f', 3))],
    fridge: (end) => [
      p('M14 230 V60 Q14 44 30 44 H230 Q246 44 246 60 V230 Z', '#ffe9b0') + l('M16 100 H244 M16 144 H244 M46 46 V228 M214 46 V228', '#ffdb8a', 3.4) + p('M8 60 L20 24 H240 L252 60 Q130 76 8 60 Z', '#ff9f1c') + l('M52 26 L44 64 M94 25 L92 67 M166 25 L168 67 M208 26 L216 64', '#ffd08a', 7)
        + r(22, 92, 46, 42, 4, '#2b2f74') + star(36, 106, 5, '#fff3a6') + c(54, 116, 7, '#ffe27a', 0) + l('M45 93 V133 M23 113 H67', '#fff', 3.4) + r(192, 96, 46, 7, 2, '#c98a4f', 3) + r(197, 78, 12, 18, 3, '#ff6fb5', 3) + r(212, 74, 10, 22, 3, '#3a86ff', 3) + c(230, 88, 7, '#54c46a', 3)
        + g('translate(76 58) scale(1.16)', fridge() + `<g class="x-food">${g('translate(16 14) scale(.8)', apple())}</g><g class="x-door">${door(eyes(48, 72, 13, 5) + cheeks(48, 82, 22, 4.4) + smile(48, 84, 8))}</g>`)
        + (end === 1 ? l('M14 76 Q70 116 130 88 Q190 116 246 76', INK, 3) + times(9, (i) => p(`M${24 + i * 25} ${[86, 94, 98, 94, 86, 92, 98, 94, 84][i]} h18 l-9 18 Z`, RAINBOW[i % 6], 2.6)) : ''),
      g('translate(8 0)', r(0, 176, 62, 54, 5, '#8fa9c4') + r(8, 194, 46, 28, 4, '#33355c', 3) + `<g class="x-burn">${g('translate(18 196) scale(.6)', flame())}</g>` + c(12, 185, 3, '#ff5d6c', 2) + c(24, 185, 3, '#ffd23f', 2) + p('M8 176 V156 H52 V176 Z', '#ff5d6c', 3.4) + r(4, 150, 52, 8, 4, '#ff8f96', 3) + l('M22 143 q-5 -7 0 -13 M36 143 q-5 -7 0 -13', '#fff', 4))
        + g('translate(196 0)', r(-2, 186, 62, 10, 4, '#c98a4f', 3.4) + l('M8 197 V230 M50 197 V230', INK, 8) + l('M8 197 V230 M50 197 V230', '#a56a43', 3) + p('M8 186 V168 H50 V186 Z', '#fff', 3.4) + p('M8 172 q5 8 10 0 q6 8 11 0 q5 8 10 0 q6 8 11 0 V162 H8 Z', '#ff8fb8', 3) + c(29, 156, 6, '#ff4d5a', 3)),
      end === 2 ? g('translate(18 196) scale(1.1)', p('M4 30 Q12 20 18 22 Q18 6 22 2 Q26 8 24 22 Q34 20 38 31 Q28 26 21 28 Q12 26 4 30 Z', '#ffd23f', 3)) : g('translate(14 230)', r(0, -18, 34, 18, 4, '#7fd6cb', 3.4) + l('M4 -9 H30', '#fff', 3))],
    robot: (end) => [
      p('M10 230 V54 Q10 16 60 16 H200 Q250 16 250 54 V230 Z', '#4b2f8f') + `<g class="x-beam">${p('M130 40 L54 226 H112 Z', 'rgba(255,111,181,.55)', 0)}${p('M130 40 L104 226 H160 Z', 'rgba(255,210,63,.5)', 0)}${p('M130 40 L152 226 H212 Z', 'rgba(46,196,182,.6)', 0)}</g>`
        + p('M10 230 V54 Q10 16 60 16 H70 Q80 120 34 170 L40 230 Z', '#ff5a8a') + p('M250 230 V54 Q250 16 200 16 H190 Q180 120 226 170 L220 230 Z', '#ff5a8a') + l('M30 40 Q36 120 22 170 M50 22 Q58 100 32 160 M230 40 Q224 120 238 170 M210 22 Q202 100 228 160', '#d13a6a', 4) + p('M8 40 Q8 8 60 8 H200 Q252 8 252 40 Q230 60 206 40 Q180 62 156 42 Q130 62 104 42 Q80 62 54 40 Q30 60 8 40 Z', '#ffd23f')
        + l('M130 44 V62', INK, 4) + `<g class="x-ball">${c(130, 84, 24, '#dfe8f8')}${l('M108 76 Q130 84 152 76 M107 90 Q130 98 153 90 M120 62 Q112 84 120 106 M140 62 Q148 84 140 106', '#8fa3c8', 2.6)}${c(121, 74, 4.4, '#ff6fb5', 0)}${c(139, 84, 4.4, '#2ec4b6', 0)}${c(122, 94, 4.4, '#ffd23f', 0)}${c(138, 70, 3, '#fff', 0)}</g>`,
      [6, 200].map((x, i) => `<g class="x-spk" style="animation-delay:${i * -0.25}s">${r(x, 126, 54, 104, 6, '#5b5b86')}${c(x + 27, 150, 12, '#c9bdff', 3.4)}${c(x + 27, 150, 4, INK, 0)}${c(x + 27, 194, 20, '#c9bdff', 3.4)}${c(x + 27, 194, 11, '#8f7bea', 3)}${c(x + 27, 194, 4, INK, 0)}</g>`).join('')
        + r(66, 204, 128, 26, 4, '#ff9f1c') + times(6, (i) => `<rect x="${72 + i * 20}" y="211" width="16" height="12" rx="3" class="x-tile" style="animation-delay:${i * -0.3}s" fill="${RAINBOW[i]}" stroke="${INK}" stroke-width="2.400"/>`)
        + (end === 1 ? g('translate(130 168)', times(2, (i) => g(`translate(${i * 40 - 20} 0)`, l('M0 36 V22', INK, 5) + c(0, 10, 13, ['#2ec4b6', '#ffd23f'][i], 3.4) + eyes(0, 9, 5, 2.6) + smile(0, 14, 4)))) : '')
        + (end === 2 ? g('translate(104 150)', p('M10 6 H42 V22 Q42 40 26 42 Q10 40 10 22 Z', '#ffd23f') + l('M10 12 H2 Q0 28 14 28 M42 12 H50 Q52 28 38 28', INK, 3.6) + r(18, 42, 16, 8, 2, '#ffd23f', 3) + r(10, 48, 32, 8, 2, '#8a5433', 3) + star(26, 20, 8, '#fff')) : ''),
      ''],
    // The fair: the biggest clay whistle in the world, with a door. In the end: a line of moustaches, or a nest in one of them
    siurell: (end) => [
      [[6, '#ff9f1c'], [186, '#2ec4b6']].map(([x, col]) => r(x + 4, 140, 60, 90, 2, '#d99a5b') + r(x + 10, 150, 48, 30, 2, '#7a4526', 3) + times(3, (i) => c(x + 18 + i * 16, 161, 5, CLAY, 2) + p(`M${x + 12 + i * 16} 176 l3 -11 h6 l3 11 Z`, CLAY, 2) + l(`M${x + 18 + i * 16} 167 v8`, i % 2 ? GREEN : RED, 2.4)) + p(`M${x - 4} 142 L${x + 6} 112 H${x + 62} L${x + 72} 142 Z`, col) + times(4, (i) => p(`M${x - 4 + i * 19} 142 h19 v6 q-9.500 10 -19 0 Z`, i % 2 ? '#fff' : col, 3))).join('')
        + l('M2 74 Q50 104 96 60 M164 60 Q210 104 258 74', INK, 3) + [[14, 80], [36, 88], [60, 84], [186, 80], [210, 88], [234, 83]].map(([x, y], i) => p(`M${x} ${y} h15 l-7.500 15 Z`, RAINBOW[i % 6], 2.6)).join('')
        + `<g class="x-tower">${g('translate(44 -6) scale(1.22 1.18)', siurell({ door: 1 }))}</g><g class="x-steam">${g('translate(212 158)', c(8, 12, 9, '#fff', 3) + c(24, 4, 12, '#fff', 3) + c(24, 4, 10, '#fff', 0))}</g>`,
      bush(22, 230, 0.7) + bush(240, 230, 0.7)
        + (end === 1 ? l('M4 128 Q130 158 256 128', INK, 3) + [[24, 134, 0], [70, 142, 1], [152, 142, 2], [198, 134, 3]].map(([x, y, i]) => `<g class="x-hang" style="animation-delay:${i * -0.6}s">${g(`translate(${x} ${y - 8}) scale(.98)`, BITS.moustache(i))}${r(x + 17, y - 4, 5, 10, 2, '#ffe0a8', 2)}</g>`).join('') : '')
        + (end === 2 ? [[8, 100, 0], [40, 100, 4], [200, 100, 2], [226, 100, 5]].map(([x, y, i]) => `<g class="x-bird" style="animation-delay:${i * -0.3}s">${g(`translate(${x} ${y - 27})`, bird(RAINBOW[i]))}</g>`).join('') + g('translate(94 2) scale(1.8)', moustache()) + g('translate(110 -10)', c(9, 24, 8, '#fff6e0', 3) + c(31, 24, 8, '#fff6e0', 3) + g('translate(6 -6) scale(.78)', bird('#ffd23f'))) : ''),
      g('translate(14 230)', p('M0 0 L4 -20 H26 L30 0 Z', '#c98a4f', 3) + [[7, -23], [15, -28], [23, -23]].map(([x, y], i) => c(x, y, 6, ['#ff9f1c', '#ff5d6c', '#ffd23f'][i], 2.6)).join(''))],
    // The square of the feast: a bell tower that leans to look, and the giant paella. In the end: lanterns all night, or the kitten
    geganta: (end) => [
      [[0, 62, '#ffd7a8', 96], [200, 60, '#ffc3c8', 104]].map(([x, w, wall, y]) => r(x, y, w, 230 - y, 2, wall) + p(`M${x - 5} ${y + 4} L${x + 6} ${y - 18} H${x + w - 6} L${x + w + 5} ${y + 4} Z`, '#e07a52') + [0, 1, 2, 3].map((i) => r(x + 9 + (i % 2) * (w / 2 - 3), y + 18 + (i > 1 ? 44 : 0), 18, 26, 1, '#3f9a68', 3) + l(`M${x + 18 + (i % 2) * (w / 2 - 3)} ${y + 18 + (i > 1 ? 44 : 0)} v26`, INK, 2.4)).join('')).join('')
        + `<g class="x-tower">${g('rotate(4 130 230)', r(92, 60, 76, 170, 2, '#f3e4cb') + p('M84 64 L130 2 L176 64 Z', '#e07a52') + l('M130 2 V-10', INK, 3.4) + p('M130 -10 q12 -4 18 2 q-9 5 -18 8 Z', '#ffd23f', 3) + p('M106 108 V86 Q130 60 154 86 V108 Z', '#5a4470', 3.6) + `<g class="x-bell">${p('M118 104 Q118 82 130 82 Q142 82 142 104 l5 5 h-34 Z', '#ffd23f', 3.4)}${c(130, 111, 4, '#c98a4f', 2.6)}</g>` + r(86, 110, 88, 9, 3, '#e0c49a', 3.4) + c(130, 148, 27, '#fff') + l('M130 125 v5 M130 166 v5 M107 148 h5 M148 148 h5', INK, 3) + eyes(130, 143, 9, 4.6) + cheeks(130, 152, 15, 4) + laugh(130, 150, 7, 9) + l('M98 200 h12 M150 214 h12 M100 184 h8', '#cdb892', 3.4))}${end === 2 ? g('translate(104 -22) rotate(6)', tube('M34 38 Q46 36 42 24', '#c9ced9', 8) + e(22, 34, 14, 10, '#c9ced9', 3) + p('M8 10 L8 0 L17 5 Z M32 10 L32 0 L23 5 Z', '#c9ced9', 2.6) + c(20, 15, 13, '#dfe3ec', 3) + eyes(20, 14, 5, 2.8) + p('M18 19 h4 l-2 2.500 Z', '#ff6f91', 1.6)) : ''}</g>`
        + l('M4 70 Q50 100 96 74 M172 80 Q216 104 258 74', INK, 3) + [[16, 78, 0], [42, 86, 1], [68, 84, 2], [186, 86, 3], [212, 88, 4], [236, 82, 5]].map(([x, y, i]) => (end === 1 ? `<g class="x-hang" style="animation-delay:${i * -0.4}s">${r(x - 2, y, 17, 22, 7, RAINBOW[i], 3)}${r(x + 2, y + 6, 9, 9, 4, '#fff3a6', 0)}</g>` : p(`M${x} ${y} h15 l-7.500 15 Z`, RAINBOW[i], 2.6))).join('')
        + (end === 1 ? p('M232 14 Q206 16 206 38 Q208 62 234 60 Q220 52 220 37 Q220 22 232 14 Z', '#ffe27a', 3.4) + star(188, 28, 7, '#fff3a6') + star(36, 40, 8, '#fff3a6') + star(70, 22, 6, '#fff3a6') : ''),
      `<g class="x-steam">${l('M106 158 q-9 -9 0 -18 M130 154 q-9 -9 0 -18 M154 158 q-9 -9 0 -18', '#fff', 6)}</g>` + l('M88 200 L78 230 M172 200 L182 230', INK, 8) + `<g class="x-burn">${g('translate(112 194) scale(.94)', flame())}</g><g class="x-food">${g('translate(90 146)', prawn())}${g('translate(132 144) scale(-1 1) translate(-40 0)', prawn())}</g>` + g('translate(66 160)', pan(128)),
      g('translate(12 230)', r(0, -18, 30, 18, 3, '#d9774f', 3) + bush(15, -16, 0.5, '#54b36a', '#8bdc7f')) + g('translate(218 230)', r(0, -18, 30, 18, 3, '#d9774f', 3) + bush(15, -16, 0.5, '#54b36a', '#8bdc7f'))],
  };
  // A whole place in one drawing, for the covers of the books in the game
  OWN.placeOf = (id, end) => { const [back, mid, front] = PLACES[id](end); return `<svg viewBox="-4 -14 268 270" aria-hidden="true">${group(e(130, 232, 128, 20, 'rgba(255,255,255,.35)', 0) + g('translate(8 -8) scale(.94)', back) + mid + g('translate(0 18)', front))}</svg>`; };
  // What is painted on the two pages, 300 × 150, the far side up
  const flowers = (list) => list.map(([x, y, col]) => c(x, y, 4.6, col, 0) + c(x, y, 1.8, '#fff', 0)).join('');
  const PAGES = {
    dragon: () => r(0, 0, 300, 150, 0, '#a6e283', 0) + p('M128 0 H172 Q176 60 214 150 H92 Q124 70 128 0 Z', '#f2dda6', 0) + flowers([[30, 60, '#ff6fb5'], [58, 110, '#fff3a6'], [250, 58, '#ff6fb5'], [272, 112, '#ffb84d'], [226, 90, '#fff']]),
    alien: () => r(0, 0, 300, 150, 0, '#4a9f74', 0) + e(150, 92, 74, 34, '#3a8060', 0) + e(150, 92, 52, 23, '#d6ff7d', 0) + e(150, 92, 30, 13, '#4a9f74', 0) + flowers([[34, 74, '#ffb84d'], [262, 66, '#ff9fd0'], [240, 124, '#fff3a6'], [56, 126, '#ff9fd0']]),
    sock: () => r(0, 0, 300, 150, 0, '#e6bd90', 0) + times(5, (i) => l(`M0 ${15 + i * 30} H300`, '#d3a474', 3)) + e(150, 84, 98, 46, '#8f7bea', 0) + e(150, 84, 80, 36, '#b9a9ff', 0) + e(150, 84, 52, 22, '#fff3d8', 0),
    umbrella: () => r(0, 0, 300, 150, 0, '#4fb6ea', 0) + p('M0 96 Q80 74 150 96 T300 92 V150 H0 Z', '#fbe3a6', 0) + l('M0 92 Q80 70 150 92 T300 88', '#fff', 6) + l('M30 34 q16 -10 32 0 M120 52 q16 -10 32 0 M214 30 q16 -10 32 0', '#a8e2ff', 4) + flowers([[60, 124, '#ff9f8a'], [236, 122, '#ff6fb5']]),
    fridge: () => times(30, (i) => r((i % 6) * 50, Math.floor(i / 6) * 30, 50, 30, 0, (i + Math.floor(i / 6)) % 2 ? '#ffe3c0' : '#ff9e80', 0)),
    robot: () => times(30, (i) => r((i % 6) * 50, Math.floor(i / 6) * 30, 50, 30, 0, ['#7d5bd6', '#5b3fb0', '#ff6fb5', '#5b3fb0', '#2ec4b6'][(i * 3 + Math.floor(i / 6)) % 5], 0)),
    siurell: () => r(0, 0, 300, 150, 0, '#f0cd8e', 0) + p('M122 0 H178 Q184 70 236 150 H64 Q116 70 122 0 Z', '#fbe6b8', 0) + times(22, (i) => g(`translate(${(i * 67) % 290 + 5} ${(i * 41) % 136 + 8}) rotate(${i * 40})`, r(-5, -3, 10, 6, 1, RAINBOW[i % 6], 0))),
    geganta: () => r(0, 0, 300, 150, 0, '#e3c99a', 0) + e(150, 88, 118, 52, '#cfae76', 0) + e(150, 88, 102, 44, '#f3dfb6', 0) + e(150, 88, 62, 27, '#cfae76', 0) + e(150, 88, 50, 21, '#fbeecb', 0) + times(18, (i) => l(`M${150 + Math.cos(i * 0.349) * 68} ${88 + Math.sin(i * 0.349) * 30} L${150 + Math.cos(i * 0.349) * 98} ${88 + Math.sin(i * 0.349) * 42}`, '#dcc08c', 3)),
  };

  // ---------- When two stories mix (320 × 270, standing on its lower edge) ----------
  // s: one piece, at x, y, that moves as its class says. a: who takes part, one of each story (nobody, if she has not won any yet)
  const s = (x, y, w, h, move, body, more = '') => `<div class="reading-s ${move}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${more}"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${group(body)}</svg></div>`;
  const a = (story, x, y, size = 76, move = 'm-hop', more = '') => `<div class="reading-a ${move}" data-of="${story}" style="left:${x - size / 2}px;top:${y - size}px;width:${size}px;height:${size}px;${more}"></div>`;
  const late = (t) => `animation-delay:${-t}s;`;
  const cloud = (w = 90, col = '#fff') => `${p(`M${w * 0.2} ${w * 0.48} Q0 ${w * 0.46} ${w * 0.06} ${w * 0.28} Q${w * 0.12} ${w * 0.14} ${w * 0.28} ${w * 0.18} Q${w * 0.4} 0 ${w * 0.6} ${w * 0.1} Q${w * 0.84} ${w * 0.08} ${w * 0.86} ${w * 0.28} Q${w} ${w * 0.34} ${w * 0.92} ${w * 0.46} Q${w * 0.86} ${w * 0.52} ${w * 0.76} ${w * 0.48} Z`, col, 3.4)}`;
  const waves = (w, col, up = 14) => p(`M0 ${up + 8} ${times(Math.ceil(w / 28), () => `q7 -${up} 14 0 t14 0 `)} V80 H0 Z`, col, 3.6);
  const speaker = (w, h) => r(3, 3, w - 6, h - 6, 7, '#5b5b86') + c(w / 2, h * 0.25, w * 0.2, '#c9bdff', 3.4) + c(w / 2, h * 0.25, w * 0.07, INK, 0) + c(w / 2, h * 0.65, w * 0.34, '#c9bdff', 3.4) + c(w / 2, h * 0.65, w * 0.18, '#8f7bea', 3) + c(w / 2, h * 0.65, w * 0.07, INK, 0);
  const bigBrolly = (col, light) => l('M100 96 V160', INK, 9) + l('M100 96 V160', '#ffd23f', 3.4) + p('M4 98 Q10 8 100 8 Q190 8 196 98 Q176 78 150 98 Q126 76 100 98 Q74 76 50 98 Q24 78 4 98 Z', col) + p('M50 98 Q58 20 100 8 Q142 20 150 98 Q126 76 100 98 Q74 76 50 98 Z', light, 3.4) + l('M100 8 V0', INK, 6);
  const mic = () => l('M20 118 V44 M4 118 H36', INK, 7) + r(10, 6, 20, 38, 10, '#ffd23f', 3.6) + l('M11 20 H29 M11 29 H29', INK, 2.6);
  const MIX = {
    'dragon+sock': { title: S('El mitjó volador', 'El calcetín volador', 'The Flying Sock'), bits: ['sock', 'fall'], tune: [392, 494, 587, 784, 587, 784, 988], put: () =>
      s(-14, 40, 90, 50, 'm-drift', cloud()) + s(250, 96, 80, 46, 'm-drift', cloud(80), late(2)) + `<div class="reading-g m-bob">${s(74, 0, 170, 176, 'main', p('M66 170 L52 132 Q34 98 48 66 Q62 34 100 26 L126 10 Q150 0 162 22 Q172 48 148 62 L134 72 Q142 104 118 134 L106 170 Z', '#ef4458') + p('M126 10 Q150 0 162 22 Q172 48 148 62 L142 67 Q126 42 118 15 Z', '#ffd23f', 3.6) + l('M46 78 Q88 62 134 82 M46 104 Q88 90 130 110 M56 134 Q88 124 114 136', '#fff', 9) + p('M62 158 H110 L106 172 H66 Z', '#ffd23f', 3.6))}`
        + s(118, 162, 82, 60, '', l('M22 4 L6 58 M60 4 L76 58', INK, 3)) + s(143, 172, 34, 40, 'm-flick', flame()) + a('dragon', 134, 232, 58, '') + a('sock', 186, 232, 58, '') + s(98, 208, 124, 52, '', p('M6 6 H118 L108 48 H16 Z', '#c98a4f') + l('M10 20 H114 M13 34 H111 M36 8 L42 46 M62 8 V46 M88 8 L82 46', '#8a5433', 3) + r(2, 2, 120, 9, 4, '#e8b070', 3.4)) + '</div>' },
    'alien+dragon': { title: S('Pizza al foc de drac', 'Pizza al fuego de dragón', 'Dragon-Fire Pizza'), bits: ['slice', 'burst'], tune: [523, 659, 784, 659, 523, 784, 1047], put: () =>
      s(66, 78, 188, 192, '', p('M6 192 V104 Q8 10 94 10 Q180 10 182 104 V192 Z', '#d9674f') + l('M20 60 H60 M44 34 H84 M112 34 H150 M136 60 H172 M10 88 H34 M156 88 H180 M12 118 H30 M160 118 H180 M10 150 H30 M160 150 H180', '#a8402f', 4) + p('M34 192 V120 Q36 64 94 64 Q152 64 154 120 V192 Z', '#4a2340') + r(66, 0, 34, 16, 3, '#d9674f', 3.6))
        + [100, 134, 168].map((x, i) => s(x, 178 - (i % 2) * 8, 60, 80, 'm-flick', g('scale(1.6 1.9)', flame()), late(i * 0.3) + 'opacity:.96;')).join('') + `<div class="reading-g m-toss">${s(88, 84, 144, 144, 'm-spin main', c(72, 72, 66, '#d98a3d') + c(72, 72, 55, '#ffd23f', 0) + [[50, 44], [92, 40], [106, 78], [72, 74], [40, 84], [82, 108]].map(([x, y]) => c(x, y, 10, '#e5484d', 3)).join('') + l('M66 50 q6 -6 10 2 M96 96 q8 -2 8 7 M54 104 q-6 4 -2 9', '#3f9a55', 5) + l('M72 10 V28 M72 116 V134 M10 72 H28 M116 72 H134', '#c97a2d', 3))}</div>`
        + s(60, 250, 200, 20, '', r(2, 3, 196, 15, 5, '#a8402f', 3.6)) + a('dragon', 42, 268, 84, 'm-hop') + a('alien', 280, 268, 84, 'm-hop', late(0.5)) },
    'dragon+umbrella': { title: S('Un bany ben calentet', 'Un baño calentito', 'A Nice Hot Bath'), bits: ['soap', 'rise'], tune: [330, 392, 440, 523, 440, 392, 523], put: () =>
      s(128, 206, 64, 64, 'm-flick', g('scale(1.6)', flame())) + s(96, 218, 60, 52, 'm-flick', g('scale(1.3)', flame()), late(0.4)) + s(168, 218, 60, 52, 'm-flick', g('scale(1.3)', flame()), late(0.8)) + [70, 128, 186, 230].map((x, i) => s(x, -4 - (i % 2) * 8, 30, 66, 'm-steam', l('M15 60 q-16 -14 0 -28 t0 -26', '#fff', 8), late(i * 0.6))).join('')
        + `<div class="reading-g m-bob">${a('dragon', 112, 142, 88, 'm-rock')}${a('umbrella', 208, 142, 88, 'm-rock', late(0.7))}${s(34, 104, 252, 130, 'main', p('M8 26 Q18 120 126 120 Q234 120 244 26 Q214 44 186 26 Q156 44 126 26 Q96 44 66 26 Q38 44 8 26 Z', '#9b5de5') + p('M66 26 Q76 112 126 120 Q176 112 186 26 Q156 44 126 26 Q96 44 66 26 Z', '#bd8df2', 3.4) + l('M126 120 V128', INK, 8) + [[24, 24, 13], [46, 16, 15], [74, 24, 12], [100, 18, 14], [130, 25, 13], [158, 17, 15], [184, 24, 12], [208, 17, 14], [230, 25, 12]].map(([x, y, q]) => c(x, y, q, '#eafaff', 3)).join(''))}${s(146, 82, 48, 42, 'm-rock', p('M8 26 Q2 20 6 14 Q12 18 18 18 Q16 4 28 4 Q40 6 36 18 Q46 22 40 32 Q32 40 18 38 Q10 36 8 26 Z', '#ffd23f', 3.4) + eye(29, 13, 3) + p('M36 12 L46 15 L37 19 Z', '#ff9f1c', 2.6), late(1))}</div>` },
    'dragon+fridge': { title: S('Pluja de crispetes', 'Lluvia de palomitas', 'Popcorn Rain'), bits: ['popcorn', 'burst'], tune: [784, 0, 880, 784, 0, 988, 1047], put: () =>
      s(94, 6, 132, 200, 'm-shake', g('scale(1.36)', fridge())) + s(98, 8, 132, 200, 'm-door', g('scale(1.36)', door(eyes(48, 72, 13, 5) + cheeks(48, 82, 22, 4.4) + laugh(48, 82, 9, 12))))
        + s(0, 150, 320, 120, 'main', [[6, 36], [-8, 38], [8, 37]].map(([x0, gap], j) => times([8, 8, 8][j], (i) => { const x = x0 + i * gap; return g(`translate(${x} ${(88 - 74 * Math.exp(-(((x - 140) / 88) ** 2)) + j * 26 - 12 + (i % 2) * 4).toFixed(0)}) rotate(${(i * 53 + j * 31) % 90} 20 20)`, popcorn()); })).join(''))
        + a('dragon', 62, 236, 88, 'm-hop') + a('fridge', 262, 236, 88, 'm-hop', late(0.5)) + s(0, 228, 320, 44, '', times(11, (i) => g(`translate(${i * 29 - 4} ${(i * 7) % 11})`, popcorn()))) },
    'dragon+robot': { title: S('El concert dels rots', 'El concierto de los eructos', 'The Burping Concert'), bits: ['pink', 'rise'], tune: [98, 131, 0, 98, 165, 0, 196], wave: 'sawtooth', put: () =>
      s(4, 96, 74, 150, 'm-puff', speaker(74, 150)) + s(242, 96, 74, 150, 'm-puff', speaker(74, 150), late(0.3)) + s(16, 232, 288, 38, '', r(3, 4, 282, 30, 6, '#ff5a8a') + times(9, (i) => c(24 + i * 30, 19, 6, '#ffe9a0', 3)))
        + `<b class="reading-burp main">BURP!</b>` + s(144, 124, 40, 122, '', mic()) + a('dragon', 112, 240, 98, 'm-dance') + a('robot', 212, 240, 98, 'm-dance', late(0.4)) },
    'alien+sock': { title: S('El mitjó de tres ulls', 'El calcetín de tres ojos', 'The Three-Eyed Sock'), bits: ['sock', 'burst'], tune: [440, 370, 440, 523, 440, 370, 330], put: () =>
      `<div class="reading-g m-swing">${s(94, 112, 116, 160, '', p('M22 160 V56 Q24 6 66 4 H98 V160 Z', '#54c46a') + l('M22 74 H98 M22 102 H98 M22 130 H98', '#c9f28a', 11) + l('M22 160 V56 M98 160 V8', INK, 4))}${s(86, 96, 172, 64, 'm-jaw', p('M10 6 Q20 56 90 54 Q158 52 162 28 Q150 10 120 10 Z', '#3fa558') + p('M40 16 Q60 44 100 42 Q134 40 140 24 Q100 14 40 16 Z', '#a83256', 3.4) + p('M70 38 Q92 22 122 36 Q108 46 90 44 Z', '#ff8fa8', 3))}${s(74, 16, 190, 104, 'main', p('M12 82 Q0 20 66 14 Q124 4 164 40 Q186 60 176 82 Q160 98 120 96 Q60 100 34 100 Q16 98 12 82 Z', '#54c46a') + p('M146 40 Q186 52 176 82 Q168 92 150 94 Q160 66 146 40 Z', '#ffd23f', 3.4) + [[44, 34], [84, 24], [122, 38]].map(([x, y], i) => c(x, y, 19, '#fff', 3.6) + c(x + 5, y + 3, 8, INK, 0) + c(x + 8, y, 3, '#fff', 0)).join('') + c(162, 66, 3, INK, 0) + c(168, 76, 3, INK, 0))}</div>`
        + a('alien', 40, 268, 80, 'm-hop') + a('sock', 268, 268, 80, 'm-hop', late(0.5)) },
    'sock+umbrella': { title: S('Plouen mitjons!', '¡Llueven calcetines!', "It's Raining Socks!"), bits: ['sock', 'fall'], tune: [659, 587, 523, 494, 523, 587, 659], put: () =>
      s(34, 0, 250, 124, 'm-puff', g('scale(2.7 2.2)', cloud(90, '#dfe8f8')) + eyes(126, 62, 24, 6.4) + cheeks(126, 76, 40, 7) + smile(126, 78, 10)) + s(20, 214, 282, 56, '', times(12, (i) => g(`translate(${(i * 61) % 246} ${6 + (i % 3) * 7}) rotate(${(i * 47) % 70 - 30} 20 20)`, BITS.sock(i))))
        + s(60, 88, 200, 162, 'm-sway main', bigBrolly('#9b5de5', '#bd8df2')) + a('sock', 112, 266, 80, 'm-hop') + a('umbrella', 208, 266, 80, 'm-hop', late(0.4)) },
    'fridge+sock': { title: S('La nevera té fred', 'La nevera tiene frío', 'The Fridge Is Cold'), bits: ['cube', 'burst'], tune: [1175, 0, 1175, 988, 0, 1175, 1319], put: () =>
      s(80, 38, 160, 226, 'm-shiver main', g('translate(16 8) scale(1.42)', shutFridge(eyes(46, 70, 15, 6) + cheeks(46, 81, 26, 6) + p('M34 86 q4 -6 8 0 t8 0 t8 0', 'none', 3.4))) + p('M12 26 Q10 2 80 0 Q152 2 150 26 L154 42 Q80 54 8 42 Z', '#ff5a8a') + l('M36 8 L30 38 M80 4 V44 M124 8 L130 38', '#ffd23f', 8) + p('M6 32 Q80 48 156 32 V48 Q80 62 6 48 Z', '#fff', 3.6) + p('M8 146 Q80 164 154 146 V168 Q80 186 8 168 Z', '#3a86ff') + p('M112 164 H142 V218 H112 Z', '#3a86ff', 3.6) + l('M36 154 V174 M64 158 V178 M94 158 V178 M112 180 H142 M112 198 H142', '#ffd23f', 7) + l('M114 220 v8 M122 220 v8 M130 220 v8 M140 220 v8', INK, 3))
        + s(136, 14, 48, 46, 'm-shiver', c(24, 24, 19, '#ffd23f') + l('M14 18 l8 6 M26 14 l-3 9 M34 26 l-9 2 M20 36 l5 -8', '#fff3a6', 4)) + a('sock', 44, 268, 82, 'm-shiver') + a('fridge', 278, 268, 82, 'm-shiver', late(0.1)) },
    'robot+sock': { title: S('La rentadora balla', 'La lavadora baila', 'The Dancing Washing Machine'), bits: ['soap', 'rise'], tune: [262, 392, 262, 440, 262, 392, 523], put: () =>
      `<div class="reading-g m-boogie">${s(46, 96, 60, 80, 'm-wave', tube('M52 60 Q12 60 18 18', '#c9d8ea', 15) + c(18, 16, 12, '#ff5a8a', 3.6))}${s(214, 96, 60, 80, 'm-wave', tube('M8 60 Q48 60 42 18', '#c9d8ea', 15) + c(42, 16, 12, '#ff5a8a', 3.6), late(0.4))}${s(84, 40, 152, 190, 'main', r(4, 4, 144, 182, 14, '#eef5fc') + r(16, 16, 60, 22, 5, '#ffd23f', 3.4) + c(98, 27, 9, '#ff5a8a', 3.4) + c(124, 27, 9, '#2ec4b6', 3.4) + l('M98 27 V20 M124 27 H131', INK, 3) + c(76, 112, 56, '#8fa3b5') + c(76, 112, 45, '#8fd8ff', 3.6) + l('M16 174 H60 M92 174 H136', '#c3d2e2', 6))}${s(116, 108, 88, 88, 'm-spin', [0, 90, 180, 270].map((t, i) => g(`rotate(${t} 44 44) translate(44 2) scale(.82)`, BITS.sock(i))).join(''))}${s(124, 122, 72, 52, '', eyes(36, 16, 14, 6) + laugh(36, 28, 13, 15))}</div>`
        + s(98, 222, 52, 48, 'm-step', l('M26 0 V32', INK, 13) + l('M26 0 V32', '#c9d8ea', 5) + e(22, 38, 20, 8, '#ff5a8a', 3.6)) + s(170, 222, 52, 48, 'm-step', l('M26 0 V32', INK, 13) + l('M26 0 V32', '#c9d8ea', 5) + e(30, 38, 20, 8, '#ff5a8a', 3.6), late(0.35)) + a('sock', 36, 268, 78, 'm-dance') + a('robot', 284, 268, 78, 'm-dance', late(0.4)) },
    'alien+umbrella': { title: S('El paraigua marcià', 'El paraguas marciano', 'The Martian Umbrella'), bits: ['star', 'burst'], tune: [523, 622, 740, 880, 740, 622, 1047], wave: 'sine', put: () =>
      s(40, 92, 240, 178, 'm-glow', p('M84 0 H156 L238 178 H2 Z', 'rgba(214,255,125,.75)', 0) + e(120, 170, 116, 8, 'rgba(255,255,255,.55)', 0)) + `<div class="reading-g m-lift">${s(132, 160, 62, 62, 'm-rock', g('scale(1.5)', sheep()))}</div>` + `<div class="reading-g m-lift" style="${late(1.6)}">${a('alien', 92, 262, 80, 'm-rock')}</div><div class="reading-g m-lift" style="${late(0.8)}">${a('umbrella', 230, 262, 80, 'm-rock')}</div>`
        + s(42, 0, 236, 118, 'm-hover main', p('M8 88 Q14 6 118 6 Q222 6 228 88 Q200 68 172 88 Q146 68 118 88 Q90 68 64 88 Q36 68 8 88 Z', '#9b5de5') + p('M64 88 Q72 16 118 6 Q164 16 172 88 Q146 68 118 88 Q90 68 64 88 Z', '#bd8df2', 3.4) + p('M50 92 Q118 74 186 92 Q176 114 118 114 Q60 114 50 92 Z', '#8fa3c8') + times(5, (i) => c(72 + i * 23, 96 + (i % 2 ? 5 : 3) - Math.abs(i - 2), 6, RAINBOW[i], 3)) + eye(118, 38, 7) + eye(96, 50, 7) + eye(140, 50, 7)) },
    'alien+fridge': { title: S('La nevera coet', 'La nevera cohete', 'The Rocket Fridge'), bits: ['star', 'fall'], tune: [196, 262, 330, 392, 523, 659, 784], put: () =>
      s(6, 26, 40, 40, 'm-twinkle', star(20, 20, 15, '#fff3a6')) + s(270, 60, 40, 40, 'm-twinkle', star(20, 20, 15, '#fff3a6'), late(0.7)) + s(28, 120, 40, 40, 'm-twinkle', star(20, 20, 11, '#ff9fd0'), late(1.1)) + `<div class="reading-g m-rocket">${s(126, 178, 68, 84, 'm-flick', g('scale(1.7 2.1)', flame()))}${s(86, 0, 148, 208, 'main', p('M20 130 L0 190 L32 178 Z M128 130 L148 190 L116 178 Z', '#ff5d6c') + p('M22 56 Q30 8 74 2 Q118 8 126 56 Z', '#ff5d6c') + c(74, 32, 9, '#fff3a6', 3.4) + g('translate(20 52) scale(1.17 .98)', r(3, 3, 86, 140, 10, '#eaf6ff') + r(10, 10, 72, 126, 5, '#2b2f74', 3)) + c(56, 88, 6, '#ff9fd0', 0) + star(98, 82, 7, '#fff3a6') + star(48, 160, 6, '#fff3a6') + star(104, 168, 5, '#fff') + e(84, 146, 24, 7, 'none', 4) + c(84, 146, 14, '#ff9f1c', 3) + l('M60 150 Q84 162 108 143', '#ffd23f', 4))}${a('alien', 142, 134, 56, 'm-rock')}${a('fridge', 178, 134, 56, 'm-rock', late(0.6))}${s(202, 54, 58, 144, '', p('M4 4 L50 20 V136 L4 140 Z', '#dff1fb') + l('M40 60 V92', '#8fa3b5', 6) + r(18, 32, 9, 10, 2, '#ffd23f', 2.6))}</div>`
        + s(66, 238, 188, 34, 'm-puff', times(6, (i) => c(20 + i * 30, 20 - (i % 2) * 5, 15, '#fff', 3.4))) },
    'alien+robot': { title: S('El disc de pizza', 'El disco de pizza', 'The Pizza Record'), bits: ['note', 'burst'], tune: [330, 330, 440, 330, 494, 440, 587], wave: 'square', put: () =>
      s(8, 60, 66, 160, 'm-puff', speaker(66, 160)) + s(246, 60, 66, 160, 'm-puff', speaker(66, 160), late(0.3)) + a('alien', 114, 150, 92, 'm-dance') + a('robot', 206, 150, 92, 'm-dance', late(0.4))
        + s(20, 136, 280, 134, '', p('M34 4 H246 L276 96 V130 H4 V96 Z', '#5b3fb0') + p('M4 96 H276 V130 H4 Z', '#ff5a8a') + times(8, (i) => r(20 + i * 31, 106, 21, 14, 3, RAINBOW[i % 6], 3)) + c(246, 74, 9, '#ffd23f', 3.4)) + `<div class="reading-flat">${s(66, 92, 168, 168, 'm-spin main', c(84, 84, 79, '#d98a3d') + c(84, 84, 67, '#ffd23f', 0) + [[60, 50], [110, 46], [126, 92], [98, 126], [50, 110], [36, 78]].map(([x, y]) => c(x, y, 12, '#e5484d', 3)).join('') + c(84, 84, 14, '#fff', 3.6) + c(84, 84, 4, INK, 0) + l('M78 28 q8 -7 13 2 M124 116 q9 0 7 9 M62 134 q-8 2 -6 10', '#3f9a55', 6))}</div>`
        + s(188, 142, 84, 76, 'm-needle', l('M66 16 L58 52 L20 60', INK, 10) + l('M66 16 L58 52 L20 60', '#dfe8f8', 4) + c(66, 14, 11, '#8fa3b5', 3.6) + r(10, 54, 20, 12, 3, '#ffd23f', 3)) },
    'fridge+umbrella': { title: S('Una balena a la nevera', 'Una ballena en la nevera', 'A Whale in the Fridge'), bits: ['fish', 'fall'], tune: [196, 220, 262, 220, 196, 294, 392], wave: 'sine', put: () =>
      `<div class="reading-g m-bob">${s(120, 0, 80, 60, 'm-sway', g('translate(14 2) scale(1.3)', brolly('#9b5de5')))}${s(122, 44, 76, 66, 'm-spout', l('M38 66 V24 M38 34 Q34 10 10 14 M38 34 Q42 10 66 14', INK, 15) + l('M38 66 V24 M38 34 Q34 10 10 14 M38 34 Q42 10 66 14', '#8fdcff', 8))}</div>` + s(82, 96, 156, 176, '', g('scale(1.66 1.18)', fridge())) + s(84, 90, 214, 128, 'm-peek main', g('scale(1.6)', whale())) + s(82, 196, 158, 74, '', waves(158, '#58b8f5', 12) + l('M20 38 q10 -7 20 0 M90 44 q10 -7 20 0', '#d5f3ff', 4)) + s(24, 100, 66, 170, 'm-door2', p('M62 4 L6 24 V150 L62 166 Z', '#dff1fb') + l('M16 70 V104', '#8fa3b5', 6) + c(38, 40, 6, '#ff5a8a', 3))
        + a('fridge', 40, 268, 80, 'm-hop') + a('umbrella', 284, 268, 80, 'm-hop', late(0.5)) },
    'robot+umbrella': { title: S('Ballam sota la pluja', 'Bailamos bajo la lluvia', 'Dancing in the Rain'), bits: ['brolly', 'fall'], tune: [523, 587, 659, 523, 587, 659, 784], put: () =>
      s(6, 0, 130, 70, 'm-drift', cloud(130, '#c9d8f0')) + s(186, 4, 130, 70, 'm-drift', cloud(130, '#dfe8f8'), late(2)) + times(9, (i) => s(18 + i * 33, 66 + (i % 3) * 14, 16, 40, 'm-rain', l('M10 4 L5 30', '#3a9fe8', 6), late(i * 0.23))) + s(134, 46, 52, 222, '', l('M26 222 V52', INK, 13) + l('M26 222 V52', '#5b5b86', 6) + p('M8 48 H44 L38 14 H14 Z', '#ffe9a0') + p('M8 14 H44 L26 0 Z', '#5b5b86', 3.6) + e(26, 216, 20, 6, '#5b5b86', 3.4)) + s(118, 30, 84, 84, 'm-glow', c(42, 42, 40, 'rgba(255,226,122,.42)', 0))
        + s(20, 246, 280, 26, 'main', e(70, 13, 62, 9, '#8fdcff', 3.4) + e(214, 13, 58, 9, '#8fdcff', 3.4) + l('M40 13 h24 M196 13 h24', '#fff', 4)) + `<div class="reading-g m-boogie">${s(38, 66, 92, 92, 'm-sway', g('scale(2.2)', brolly('#ff5d6c')))}${a('robot', 78, 262, 108, 'm-dance')}</div><div class="reading-g m-boogie" style="${late(0.5)}">${s(196, 66, 92, 92, 'm-sway', g('scale(2.2)', brolly('#ffd23f')), late(0.6))}${a('umbrella', 238, 262, 108, 'm-dance', late(0.4))}</div>` },
    'fridge+robot': { title: S('La nevera robot', 'La nevera robot', 'The Robot Fridge'), bits: ['fruit', 'burst'], tune: [262, 330, 392, 330, 262, 392, 523], wave: 'square', put: () =>
      `<div class="reading-g m-juggle">${[banana, apple, () => fish(), () => g('scale(1)', cube()), apple].map((f, i) => s(140 + Math.cos((i * 72 * Math.PI) / 180) * 104, 96 + Math.sin((i * 72 * Math.PI) / 180) * 88, 40, 40, 'm-back', f())).join('')}</div>` + `<div class="reading-g m-boogie">${s(56, 82, 56, 90, 'm-wave', tube('M50 74 Q4 70 16 18', '#a9b8cc', 15) + c(16, 16, 12, '#ff9f1c', 3.6))}${s(208, 82, 56, 90, 'm-wave', tube('M6 74 Q52 70 40 18', '#a9b8cc', 15) + c(40, 16, 12, '#ff9f1c', 3.6), late(0.4))}${s(98, 20, 124, 216, 'main', l('M62 26 V10', INK, 5) + c(62, 10, 8, '#ff5a8a', 3.6) + g('translate(3 24) scale(1.28)', door(r(14, 58, 64, 36, 9, '#23234a', 3.4) + c(33, 74, 6, '#8dfff0', 0) + c(59, 74, 6, '#8dfff0', 0) + l('M37 84 Q46 91 55 84', '#8dfff0', 3.4) + c(28, 116, 7, '#ff5a8a', 3) + c(46, 116, 7, '#ffd23f', 3) + c(64, 116, 7, '#2ec4b6', 3))))}</div>`
        + s(104, 220, 52, 50, 'm-step', l('M26 0 V34', INK, 14) + l('M26 0 V34', '#a9b8cc', 6) + r(6, 34, 38, 14, 6, '#5b5b86', 3.4)) + s(164, 220, 52, 50, 'm-step', l('M26 0 V34', INK, 14) + l('M26 0 V34', '#a9b8cc', 6) + r(8, 34, 38, 14, 6, '#5b5b86', 3.4), late(0.35)) + a('fridge', 42, 268, 80, 'm-dance') + a('robot', 280, 268, 80, 'm-dance', late(0.4)) },
    // The whistle and the giantess, with everybody else
    'dragon+siurell': { title: S('El xiulet de foc', 'El silbato de fuego', 'The Fire Whistle'), bits: ['flame', 'burst'], tune: [1175, 1568, 1175, 1568, 1976, 1568, 2093], wave: 'sine', put: () =>
      s(192, 182, 124, 76, 'm-flick', g('translate(118 0) rotate(84) scale(1.8 2.9)', flame()), 'transform-origin:0 60%;') + s(206, 158, 110, 50, 'm-toss', times(3, (i) => g(`translate(${i * 34} ${(i % 2) * 8}) rotate(${i * 20 - 20} 20 20) scale(.9)`, toast()))) + `<div class="reading-g m-swing">${s(48, 56, 156, 214, 'main', g('scale(1.06)', siurell()))}${a('dragon', 122, 72, 68, 'm-rock')}</div>` + a('siurell', 38, 268, 80, 'm-hop') },
    'alien+siurell': { title: S('La nau que xiula', 'La nave que silba', 'The Whistling Spaceship'), bits: ['note', 'burst'], tune: [784, 1175, 988, 1397, 1175, 1568, 1976], wave: 'sine', put: () =>
      s(6, 118, 44, 44, 'm-twinkle', star(20, 20, 13, '#fff3a6')) + s(274, 130, 44, 44, 'm-twinkle', star(20, 20, 13, '#ff9fd0'), late(0.8)) + s(50, 104, 220, 166, 'm-glow', p('M70 0 H150 L218 166 H2 Z', 'rgba(255,240,150,.72)', 0)) + `<div class="reading-g m-lift">${a('alien', 114, 262, 88, 'm-rock')}</div><div class="reading-g m-lift" style="${late(1.5)}">${a('siurell', 208, 262, 88, 'm-rock')}</div>`
        + s(26, 0, 268, 124, 'm-hover main', p('M76 66 Q70 6 134 6 Q198 6 192 66 Z', CLAY) + l('M80 46 Q134 64 188 46', RED, 13) + eyes(134, 26, 17, 6.4) + cheeks(134, 36, 30, 5) + e(134, 82, 130, 30, CLAY) + l('M34 72 l18 5 M234 72 l-18 5 M22 90 l20 1 M246 90 l-20 1', GREEN, 9) + times(7, (i) => c(44 + i * 30, 94 + Math.round(9 * Math.sin((i / 6) * Math.PI)), 7, RAINBOW[i % 6], 3))) + s(270, 40, 48, 60, 'm-steam', c(14, 40, 9, '#fff', 3) + c(28, 24, 13, '#fff', 3)) },
    'siurell+sock': { title: S('Xiula i surten mitjons!', '¡Silba y salen calcetines!', 'Whistle and Out Come Socks!'), bits: ['sock', 'burst'], tune: [880, 1175, 880, 659, 880, 1175, 1760], wave: 'sine', put: () =>
      s(200, 178, 120, 92, '', times(7, (i) => g(`translate(${(i * 31) % 80 + (i > 4 ? 14 : 0)} ${52 - (i > 4 ? 26 : i % 2 ? 8 : 0)}) rotate(${(i * 53) % 80 - 40} 20 20)`, BITS.sock(i)))) + s(202, 128, 60, 60, 'm-puff', g('scale(1.4) rotate(-60 20 20)', BITS.sock(2)))
        + `<div class="reading-g m-swing">${s(50, 52, 160, 218, 'main', g('scale(1.08)', siurell()))}${s(66, 0, 150, 128, '', p('M22 92 Q18 24 70 14 Q112 8 128 48 Q140 66 136 92 Q132 106 120 98 Q110 88 108 70 Q100 58 96 92 Q60 108 22 92 Z', '#ff6fb5') + l('M24 66 Q60 80 98 64 M34 40 Q66 52 104 40', '#fff', 9) + p('M108 70 Q124 62 137 72 Q140 104 126 100 Q112 92 108 70 Z', '#ffd23f', 3.6) + p('M18 84 Q58 102 100 84 V98 Q58 116 18 98 Z', '#ffd23f', 3.6))}</div>` + a('sock', 40, 268, 80, 'm-hop') + a('siurell', 268, 268, 80, 'm-hop', late(0.5)) },
    'siurell+umbrella': { title: S('Xiula i plou', 'Silba y llueve', 'The Rain Whistle'), bits: ['drop', 'fall'], tune: [1319, 1175, 1047, 880, 1047, 1175, 1568], wave: 'sine', put: () =>
      s(-6, 8, 120, 74, 'm-drift', cloud(120, '#c9d8f0') + eyes(56, 34, 13, 4.6) + smile(56, 42, 6)) + s(206, 8, 120, 74, 'm-drift', cloud(120, '#dfe8f8') + eyes(56, 34, 13, 4.6) + smile(56, 42, 6), late(2)) + times(10, (i) => s(14 + i * 31, 76 + (i % 3) * 16, 16, 40, 'm-rain', l('M10 4 L5 30', '#3a9fe8', 6), late(i * 0.21)))
        + s(10, 238, 300, 34, '', e(150, 17, 146, 14, '#8fdcff', 3.6) + l('M60 14 h40 M200 20 h40', '#fff', 5)) + `<div class="reading-g m-boogie">${s(84, 66, 156, 196, 'main', g('scale(.98)', siurell()))}${s(54, 0, 212, 96, 'm-sway', p('M4 88 Q12 6 106 6 Q200 6 208 88 Q184 70 158 88 Q132 70 106 88 Q80 70 54 88 Q28 70 4 88 Z', '#9b5de5') + p('M54 88 Q62 16 106 6 Q150 16 158 88 Q132 70 106 88 Q80 70 54 88 Z', '#bd8df2', 3.4) + l('M106 88 V100', INK, 7))}</div>` + a('umbrella', 40, 266, 80, 'm-dance') + a('siurell', 282, 266, 80, 'm-dance', late(0.4)) },
    'fridge+siurell': { title: S('La nevera que xiula', 'La nevera que silba', 'The Whistling Fridge'), bits: ['cube', 'burst'], tune: [1568, 0, 1568, 1976, 0, 1568, 2349], wave: 'sine', put: () =>
      s(224, 128, 92, 70, 'm-steam', c(16, 48, 12, '#fff', 3.4) + c(40, 32, 18, '#fff', 3.4) + c(68, 18, 13, '#fff', 3.4)) + `<div class="reading-g m-swing">${s(46, 104, 56, 90, 'm-wave', tube('M50 74 Q4 70 16 18', CLAY, 15))}${s(198, 164, 60, 60, 'm-puff', tube('M4 44 L40 26', CLAY, 20) + p('M34 12 L54 14 L54 40 L38 42 Z', RED, 3.6))}${s(94, 44, 124, 216, 'main', g('translate(2 12) scale(1.3)', shutFridge(eyes(46, 72, 14, 5.6) + cheeks(46, 84, 25, 5) + e(46, 88, 6, 7, '#a83256', 3) + l('M14 104 H78', RED, 7) + l('M14 116 H78', GREEN, 7) + l('M14 128 H78', RED, 7))))}${s(66, 0, 180, 82, '', e(90, 60, 84, 17, CLAY) + p('M46 58 Q42 6 90 6 Q138 6 134 58 Q90 74 46 58 Z', CLAY) + l('M48 42 Q90 60 132 42', RED, 11) + l('M22 60 l14 3 M158 60 l-14 3 M90 14 v12', GREEN, 8))}</div>`
        + a('fridge', 40, 268, 80, 'm-hop') + a('siurell', 282, 268, 80, 'm-hop', late(0.5)) },
    'robot+siurell': { title: S('El tren dels robots', 'El tren de los robots', 'The Robot Train'), bits: ['note', 'rise'], tune: [988, 988, 0, 988, 1175, 1175, 1480], wave: 'square', put: () =>
      s(0, 250, 320, 20, '', times(11, (i) => r(4 + i * 30, 8, 16, 10, 1, '#a56a43', 2.6)) + l('M0 7 H320', INK, 7) + l('M0 7 H320', '#c9d8ea', 2.6)) + s(232, 4, 80, 90, 'm-steam', c(20, 66, 13, '#fff', 3.4) + c(42, 42, 19, '#fff', 3.4) + c(24, 18, 13, '#fff', 3.4))
        + `<div class="reading-g m-shake">${a('siurell', 38, 190, 76, 'm-rock')}${a('robot', 114, 190, 76, 'm-rock', late(0.6))}${s(0, 176, 156, 76, '', r(3, 4, 146, 52, 6, '#2ec4b6') + l('M52 8 V52 M100 8 V52', '#8ff0e4', 6) + l('M148 38 H156', INK, 7))}${s(150, 84, 170, 168, 'main', r(4, 30, 62, 104, 6, '#ef4458') + r(16, 44, 38, 34, 4, '#c5efff', 3.6) + r(-4, 20, 78, 14, 5, '#ffd23f') + r(60, 68, 92, 66, 12, '#ef4458') + c(152, 101, 22, '#ffd23f') + eyes(152, 97, 8, 4.4) + smile(152, 104, 7) + l('M78 72 V132', '#ffd23f', 7) + p('M136 134 H166 L170 152 H128 Z', '#5b5b86', 3.6))}${s(210, 44, 62, 112, 'm-puff', g('scale(.62)', siurell({ spout: 0 })))}</div>`
        + [[14, 0], [98, 1]].map(([x, i]) => s(x, 224, 44, 44, 'm-spin', c(21, 21, 18, '#ffd23f') + l('M21 5 V37 M5 21 H37', INK, 3.4), late(i * 0.4))).join('') + [[164, 0], [222, 1], [270, 2]].map(([x, i]) => s(x, 216, 52, 52, 'm-spin', c(25, 25, 22, '#8f7bea') + l('M25 5 V45 M5 25 H45', '#fff', 4) + c(25, 25, 6, '#ffd23f', 3), late(i * 0.3))).join('') },
    'geganta+siurell': { title: S('El bigoti gegant', 'El bigote gigante', 'The Giant Moustache'), bits: ['moustache', 'burst'], tune: [196, 247, 294, 392, 294, 392, 494], put: () =>
      `<div class="reading-g m-boogie">${s(62, 6, 196, 266, 'main', g('translate(2 -4) scale(1.12)', giantess()))}${s(-4, 84, 170, 100, 'm-wave', p('M164 34 Q132 -6 92 24 Q52 60 6 24 Q4 88 74 90 Q136 92 164 58 Z', '#4a3350') + l('M34 60 Q80 76 128 52', '#7a5d84', 7), 'transform-origin:100% 45%;')}${s(154, 84, 170, 100, 'm-wave', g('translate(170 0) scale(-1 1)', p('M164 34 Q132 -6 92 24 Q52 60 6 24 Q4 88 74 90 Q136 92 164 58 Z', '#4a3350') + l('M34 60 Q80 76 128 52', '#7a5d84', 7)), 'transform-origin:0 45%;' + late(0.35))}</div>` + a('siurell', 36, 268, 80, 'm-hop') + a('geganta', 284, 268, 84, 'm-hop', late(0.5)) },
    'dragon+geganta': { title: S('Paella per a una geganta', 'Paella para una giganta', 'Paella for a Giantess'), bits: ['prawn', 'burst'], tune: [330, 392, 494, 392, 330, 494, 659], put: () =>
      [82, 128, 174].map((x, i) => s(x, 196, 66, 74, 'm-flick', g('scale(1.6 1.8)', flame()), late(i * 0.3))).join('') + [62, 150, 226].map((x, i) => s(x, 14 - (i % 2) * 12, 30, 66, 'm-steam', l('M15 60 q-16 -14 0 -28 t0 -26', '#fff', 8), late(i * 0.7))).join('') + `<div class="reading-g m-toss">${s(76, 84, 60, 60, 'm-rock', g('scale(1.5)', prawn()))}${s(188, 80, 60, 60, 'm-rock', g('scale(1.5)', prawn()), late(0.8))}</div>`
        + `<div class="reading-g m-bob">${a('geganta', 160, 164, 104, 'm-rock')}${s(24, 122, 272, 110, 'main', g('scale(1.32 1.5)', pan(206)))}${s(196, 40, 76, 120, 'm-needle', l('M58 6 L24 86', INK, 15) + l('M58 6 L24 86', '#c98a4f', 7) + e(20, 96, 17, 21, '#e8b070', 4, 22), 'transform-origin:60% 10%;')}</div>` + a('dragon', 40, 268, 86, 'm-hop') },
    'alien+geganta': { title: S('La geganta juga amb planetes', 'La giganta juega con planetas', 'The Giantess Juggles Planets'), bits: ['planet', 'burst'], tune: [262, 392, 523, 659, 784, 659, 1047], wave: 'sine', put: () =>
      `<div class="reading-g m-juggle" style="transform-origin:160px 122px">${times(5, (i) => s(130 + Math.cos((i * 72 * Math.PI) / 180) * 116, 92 + Math.sin((i * 72 * Math.PI) / 180) * 92, 60, 60, 'm-back', g('scale(1.5)', planet(i))))}</div>` + s(8, 6, 40, 40, 'm-twinkle', star(20, 20, 13, '#fff3a6')) + s(276, 12, 40, 40, 'm-twinkle', star(20, 20, 13, '#ff9fd0'), late(0.8)) + `<div class="reading-g m-boogie">${s(80, 40, 160, 232, 'main', g('scale(.94)', giantess({ dress: '#7a45d6' })))}</div>` + a('alien', 40, 268, 80, 'm-hop') + a('geganta', 284, 268, 84, 'm-hop', late(0.5)) },
    'geganta+sock': { title: S('Una casa dins un mitjó', 'Una casa en un calcetín', 'A House in a Sock'), bits: ['sock', 'rise'], tune: [392, 494, 587, 494, 659, 587, 784], put: () =>
      s(212, -6, 40, 60, 'm-steam', c(14, 44, 9, '#fff', 3) + c(24, 22, 12, '#fff', 3)) + `<div class="reading-g m-bob">${s(202, 24, 30, 46, '', r(4, 4, 22, 40, 2, '#d9774f'))}${s(38, 26, 230, 244, 'main', p('M92 24 H214 V150 Q214 198 172 214 L92 238 Q24 252 10 212 Q0 172 46 156 Q92 146 92 110 Z', '#ef4458') + l('M92 66 H214 M92 100 H214', '#fff', 15) + p('M10 212 Q0 172 46 156 Q78 180 92 238 Q24 252 10 212 Z', '#ffd23f') + p('M86 8 H220 V38 H86 Z', '#ffd23f') + p('M138 226 V178 Q138 154 160 154 Q182 154 182 178 V211 L172 214 Z', '#8a5433') + c(172, 188, 4, '#ffd23f', 2.6) + `<rect x="108" y="112" width="42" height="34" rx="5" class="reading-glass" stroke="${INK}" stroke-width="4"/><rect x="164" y="112" width="42" height="34" rx="5" class="reading-glass" stroke="${INK}" stroke-width="4"/>` + l('M129 112 V146 M185 112 V146', INK, 3.4) + `<circle cx="46" cy="200" r="15" class="reading-glass" stroke="${INK}" stroke-width="4"/>`)}${a('sock', 186, 40, 70, 'm-hop')}</div>` + a('geganta', 278, 268, 104, 'm-dance') },
    'geganta+umbrella': { title: S('La geganta vola', 'La giganta vuela', 'The Flying Giantess'), bits: ['page', 'fall'], tune: [294, 370, 440, 587, 440, 587, 740], wave: 'sine', put: () =>
      s(-10, 150, 110, 64, 'm-drift', cloud(110)) + s(226, 176, 100, 60, 'm-drift', cloud(100), late(2)) + s(20, 236, 280, 34, '', times(8, (i) => c(20 + i * 34, 20 - (i % 2) * 6, 16, '#fff', 3.4))) + `<div class="reading-g m-rocket">${s(50, 0, 220, 116, 'm-sway', p('M4 104 Q10 6 110 6 Q210 6 216 104 Q190 84 162 104 Q136 84 110 104 Q84 84 58 104 Q30 84 4 104 Z', '#9b5de5') + p('M58 104 Q66 16 110 6 Q154 16 162 104 Q136 84 110 104 Q84 84 58 104 Z', '#bd8df2', 3.4))}${s(98, 78, 124, 160, 'main', l('M107 40 V6', INK, 7) + g('scale(.76 .64)', giantess()))}</div>` + a('umbrella', 44, 262, 84, 'm-hop') + a('geganta', 278, 262, 84, 'm-hop', late(0.5)) },
    'fridge+geganta': { title: S('El gelat més alt del món', 'El helado más alto del mundo', 'The Tallest Ice Cream in the World'), bits: ['scoop', 'burst'], tune: [523, 587, 659, 698, 784, 880, 1047], put: () =>
      `<div class="reading-g m-swing">${s(112, 176, 96, 94, '', p('M8 6 H88 L48 90 Z', '#e8a04c') + l('M24 10 L60 66 M46 8 L70 46 M72 10 L36 66 M50 8 L26 46', '#b8722c', 3.4))}${[['#b07a52', 128, 112], ['#a9e8c4', 90, 104], ['#fff0b8', 54, 94], ['#ffb0d4', 20, 84]].map(([col, y, w], i) => s(160 - w / 2, y, w, w * 0.9, i === 1 ? 'main' : '', g(`scale(${(w / 40).toFixed(2)})`, scoop(col)) + (i === 1 ? eyes(w / 2, 34, 15, 6) + cheeks(w / 2, 45, 26, 5) + laugh(w / 2, 44, 9, 11) : ''))).join('')}${a('geganta', 160, 34, 62, 'm-rock')}</div>` + s(40, 58, 40, 40, 'm-twinkle', flake()) + s(244, 40, 40, 40, 'm-twinkle', flake(), late(0.8)) + a('fridge', 44, 268, 88, 'm-hop') + s(224, 176, 96, 94, 'm-shiver', g('scale(.62)', shutFridge(eyes(46, 72, 13, 5) + cheeks(46, 82, 22, 4.4) + smile(46, 84, 8)))) },
    'geganta+robot': { title: S('La robot gegant', 'La robot gigante', 'The Giant Robot'), bits: ['star', 'burst'], tune: [98, 0, 131, 0, 98, 196, 262], wave: 'square', put: () =>
      s(14, 0, 292, 200, 'm-glow', p('M126 66 L0 20 V110 Z M166 66 L292 20 V110 Z', 'rgba(255,240,130,.8)', 0)) + `<div class="reading-g m-boogie">${s(44, 48, 64, 110, 'm-wave', tube('M58 90 Q6 86 18 24', '#a9b8cc', 18) + c(18, 20, 14, '#ff9f1c'))}${s(212, 48, 64, 110, 'm-wave', tube('M6 90 Q58 86 46 24', '#a9b8cc', 18) + c(46, 20, 14, '#ff9f1c'), late(0.35))}${s(80, 4, 160, 246, 'main', giantess({ arms: 0, dress: '#8fa9c4', face: l('M80 32 V14', INK, 5) + c(80, 12, 8, '#ff5a8a', 3.6) + r(42, 30, 76, 72, 14, '#dfe8f2') + r(50, 44, 60, 30, 9, '#23234a', 3.4) + c(65, 59, 8, '#8dfff0', 0) + c(95, 59, 8, '#8dfff0', 0) + r(62, 82, 36, 12, 4, '#ffd23f', 3) + l('M71 82 v12 M80 82 v12 M89 82 v12', INK, 2.4) }) + c(80, 158, 14, '#ffd23f', 3.6) + star(80, 158, 8, '#fff'))}</div>` + s(96, 236, 56, 34, 'm-step', r(4, 6, 48, 24, 8, '#5b5b86')) + s(170, 236, 56, 34, 'm-step', r(4, 6, 48, 24, 8, '#5b5b86'), late(0.35)) + a('robot', 38, 268, 80, 'm-dance') + a('geganta', 284, 268, 84, 'm-dance', late(0.4)) },
  };
  const pair = (x, y) => [x, y].sort().join('+');
  // What the owl writes with her letters: a word she can read, and somebody jumps
  const WORDS = {
    drac: S('DRAC', 'DRAGÓN', 'DRAGON'), alien: S('MARCIÀ', 'MARCIANO', 'ALIEN'), mixa: S('MIXA', 'GATA', 'CAT'), padrina: S('PADRINA', 'ABUELA', 'GRANDMA'), paco: S('LLORO', 'LORO', 'PARROT'), bolt: S('ROBOT', 'ROBOT', 'ROBOT'),
    ca: S('CANET', 'PERRITO', 'PUPPY'), pizza: S('PIZZA', 'PIZZA', 'PIZZA'), cabra: S('CABRA', 'CABRA', 'GOAT'), oliba: S('ÒLIBA', 'LECHUZA', 'OWL'), ratoli: S('RATOLÍ', 'RATÓN', 'MOUSE'), mestra: S('MESTRA', 'MAESTRA', 'TEACHER'),
    siurell: S('SIURELL', 'SIURELL', 'WHISTLE'), batle: S('BATLE', 'ALCALDE', 'MAYOR'), tonina: S('GEGANTA', 'GIGANTA', 'GIANTESS'), capgros: S('CAPGRÒS', 'CABEZUDO', 'BIG-HEAD'),
  };

  // ---------- The village: hills, a square and the houses, by day; by night the same with less light, and the book lights it ----------
  // The house of a story: a book, face down, is its roof. Its seven windows are the other seven stories: shut, until the two stories
  // have been mixed; then it opens, and who came out of that story looks out of it
  const SIGN = {
    dragon: () => g('scale(.42) translate(-20 -20)', flame()), alien: () => c(0, 0, 6, '#dccfff', 2.4) + eye(-2.6, 1, 1.5) + eye(2.6, 1, 1.5) + eye(0, -2.8, 1.5), sock: () => g('scale(.4) translate(-18 -20)', sock('#ef4458')),
    umbrella: () => g('scale(.42) translate(-20 -20)', brolly('#9b5de5')), fridge: () => r(-5, -7, 10, 14, 2, '#eaf6ff', 2.4) + l('M-4 -2 H4', INK, 2), robot: () => r(-6, -5, 12, 10, 3, '#2fd0bf', 2.4) + eye(-2.4, 0, 1.4) + eye(2.4, 0, 1.4),
    siurell: () => e(0, 2, 9, 3, CLAY, 2.2) + p('M-5 1 Q-5 -7 0 -7 Q5 -7 5 1 Z', CLAY, 2.2) + l('M-4 -1 H4', RED, 2.2), geganta: () => p('M-5 4 Q-5 -7 0 -7 Q5 -7 5 4 l2 2 h-14 Z', '#ffd23f', 2.4) + c(0, 7, 1.8, INK, 0),
  };
  const WINS = [[28.5, 14], [12.5, 41], [44.5, 41], [12.5, 58.5], [44.5, 58.5], [12.5, 76], [44.5, 76]];
  const WALL = { dragon: '#ffdca8', alien: '#e3d3ff', sock: '#ffc9dc', umbrella: '#c4e4ff', fridge: '#fff0a8', robot: '#bdf0e4', siurell: '#fffaf0', geganta: '#ffc7a6' }, DOOR = { dragon: '#3a86ff', alien: '#ff9f1c', sock: '#2ec4b6', umbrella: '#ef4458', fridge: '#9b5de5', robot: '#ff6fb5', siurell: '#2fa35c', geganta: '#e5484d' };
  const heads = {}, head = (id) => heads[id] || (heads[id] = W.prize('reading', id).draw(1).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
  function house(id, seen, who) {
    const others = STORIES.filter((x) => x !== id), all = others.every((x) => seen[pair(id, x)]);
    const shut = (x, y) => r(x, y, 15, 14, 1.5, '#4aa877', 2.2) + l(`M${x + 7.5} ${y} v14`, INK, 1.8) + l(`M${x + 2.8} ${y + 4} h2 M${x + 2.8} ${y + 7} h2 M${x + 2.8} ${y + 10} h2 M${x + 10.2} ${y + 4} h2 M${x + 10.2} ${y + 7} h2 M${x + 10.2} ${y + 10} h2`, '#2f8a5c', 1.4);
    const open = (x, y, one) => (y > 20 ? r(x - 4.5, y - 0.5, 5, 15, 1, '#4aa877', 1.8) + r(x + 14.5, y - 0.5, 5, 15, 1, '#4aa877', 1.8) : '') + `<rect x="${x}" y="${y}" width="15" height="14" rx="1.500" fill="#fff0a0" class="reading-on"/><svg class="reading-face" x="${x}" y="${y}" width="15" height="14" viewBox="14 4 72 67">${group(head(one))}</svg>` + r(x, y, 15, 14, 1.5, 'none', 2.2) + r(x - 1.5, y + 13, 18, 3.4, 1.2, '#d9774f', 1.6) + c(x + 3, y + 13, 1.7, '#ff5a8a', 0) + c(x + 7.5, y + 12.4, 1.7, '#ffd23f', 0) + c(x + 12, y + 13, 1.7, '#ff5a8a', 0);
    return `<svg viewBox="0 0 72 100">${group(r(51, 6, 9, 22, 1, '#d9774f', 2.8) + `<g class="x-smoke">${c(56, 0, 4, '#fff', 0) + c(61, -7, 5.4, '#fff', 0)}</g>` + (all ? l('M20 18 V-6', INK, 3) + p('M20 -6 q-10 -4 -15 1 q6 5 15 9 Z', '#ffd23f', 2.4) : '') + r(8, 34, 56, 64, 2, WALL[id], 3.2) + p('M36 4 Q18 11 1 37 Q21 29 36 34 Q51 29 71 37 Q54 11 36 4 Z', COL[id], 3.2) + l('M10 28 Q22 18 30 15 M62 28 Q52 20 44 15', 'rgba(255,255,255,.5)', 2.6)
      + others.map((x, i) => { const [wx, wy] = WINS[i], on = seen[pair(id, x)]; return `<g data-win="${x}"${on ? ' data-on' : ''}>${on ? open(wx, wy, who(x)) : shut(wx, wy)}</g>`; }).join('')
      + p('M28.500 98 V83 Q28.500 75 36 75 Q43.500 75 43.500 83 V98 Z', DOOR[id], 2.6) + c(40.5, 88, 1.4, '#ffd23f', 0) + c(36, 58, 9.4, '#fff', 2.4) + g('translate(36 58) scale(.9)', SIGN[id]()))}</svg>`;
  }
  const lamp = (x, y, k = 1) => g(`translate(${x} ${y}) scale(${k})`, l('M0 0 V-58', INK, 6.4) + l('M0 0 V-58', '#5b7a8a', 2.4) + e(0, 0, 7, 3, '#5b7a8a', 2.8) + p('M-7 -60 H7 L10 -76 H-10 Z', '#fff', 0) + `<path d="M-7 -60 H7 L10 -76 H-10 Z" class="reading-glass" stroke="${INK}" stroke-width="3"/>` + p('M-12 -76 H12 L0 -85 Z', '#5b7a8a', 3));
  // Sideways, at the right of the book: a balcony of stone, where two of them wait, and its steps
  function balcony(w, h) {
    const x0 = Math.max(228, w * 0.445) + 158, x1 = w + 8, y = h - 92, n = Math.max(2, Math.round((x1 - x0) / 74)), q = (x1 - x0) / n;
    return p(`M${x0} ${h - 20} V${y} H${x1} V${h - 20} Z`, '#f0dcb4', 3.6) + times(n, (i) => p(`M${x0 + i * q + 14} ${h - 20} V${y + 42} Q${x0 + i * q + q / 2} ${y + 6} ${x0 + (i + 1) * q - 14} ${y + 42} V${h - 20} Z`, '#a98d68', 3.4)) + times(7, (i) => l(`M${x0 + 8 + ((i * 53) % (x1 - x0 - 24))} ${y + 18 + (i % 2) * 8} h11`, '#d3b886', 3.4))
      + r(x0 - 6, y - 7, x1 - x0 + 6, 13, 3, '#fff1cf', 3.6) + times(n + 1, (i) => bush(x0 + i * q, h - 16, 0.32, '#4fae62', '#8bdc7f')) + lamp(x0 + 6, h - 8, 0.9);
  }
  function landSVG(w, h, g0, up = 0) {      // g0: the line of the grass in front of the book
    const pine = (x, y, k, dark) => g(`translate(${x} ${y}) scale(${k})`, r(-3, -10, 6, 12, 1, '#8a5433', 3) + p('M0 -52 Q8 -36 17 -30 Q10 -27 9 -26 Q15 -14 21 -9 Q0 -3 -21 -9 Q-15 -14 -9 -26 Q-10 -27 -17 -30 Q-8 -36 0 -52 Z', dark ? '#3a9a63' : '#4db96f', 3.2));
    const wide = w > h, m = w / 2;
    const slope = (y, dip, col, edge) => p(`M0 ${y} Q${w * 0.1} ${y - 9} ${w * 0.2} ${y + 6} Q${w * 0.3} ${y + dip * 0.7} ${m} ${y + dip} Q${w * 0.7} ${y + dip * 0.7} ${w * 0.8} ${y + 2} Q${w * 0.9} ${y - 13} ${w} ${y - 6} V${h} H0 Z`, col, 0) + l(`M0 ${y} Q${w * 0.1} ${y - 9} ${w * 0.2} ${y + 6} Q${w * 0.3} ${y + dip * 0.7} ${m} ${y + dip} Q${w * 0.7} ${y + dip * 0.7} ${w * 0.8} ${y + 2} Q${w * 0.9} ${y - 13} ${w} ${y - 6}`, edge, 3.4);
    const [t1, t2, t3] = wide ? [h - 178, h - 110, h - 40] : [g0 - 238 - up, g0 - 178 - up, g0 - 100 - up];
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${group(
      p(`M0 ${t1 - 34} Q${w * 0.2} ${t1 - 78} ${w * 0.38} ${t1 - 14} Q${m} ${t1 + 20} ${w * 0.62} ${t1 - 14} Q${w * 0.82} ${t1 - 84} ${w} ${t1 - 30} V${h} H0 Z`, '#b9e8b4', 0) + [0.14, 0.2, 0.27, 0.73, 0.79, 0.86].map((x, i) => pine(w * x, t1 - 22 + (i % 3 === 1 ? -8 : 6), 0.42, i % 2)).join('')
      + slope(t1, 70, '#93d886', '#b9ea9f') + pine(w * 0.2, t1 + 26, 0.62) + pine(w * 0.81, t1 + 20, 0.62, 1)
      + slope(t2, 84, '#80cd74', '#aae492') + (wide ? '' : pine(w * 0.05, t2 + 22, 0.6, 1) + pine(w * 0.965, t2 + 14, 0.6))
      + slope(t3, 60, '#6fc264', '#9cdc84')
      // The square: a low wall, big stones, and a way up to the houses at each side
      + (wide ? '' : [[0, 1], [w, -1]].map(([x, q]) => p(`M${x + q * 20} ${g0 - 8} Q${x + q * 74} ${g0 - 54 - up} ${x + q * 44} ${g0 - 104 - up} Q${x + q * 20} ${g0 - 140 - up} ${x + q * 58} ${g0 - 186 - up} Q${x + q * 74} ${g0 - 212 - up} ${x + q * 60} ${g0 - 240 - up} L${x + q * 72} ${g0 - 240 - up} Q${x + q * 94} ${g0 - 206 - up} ${x + q * 76} ${g0 - 182 - up} Q${x + q * 44} ${g0 - 140 - up} ${x + q * 66} ${g0 - 106 - up} Q${x + q * 108} ${g0 - 50 - up} ${x + q * 86} ${g0 - 8} Z`, '#efd9a6', 0)).join(''))
      + p(`M0 ${g0 - 20} Q${m} ${g0 - 40} ${w} ${g0 - 20} V${h} H0 Z`, '#e9d2a0', 0) + l(`M0 ${g0 - 20} Q${m} ${g0 - 40} ${w} ${g0 - 20}`, '#c9a96c', 4)
      + times(Math.ceil((h - g0 + 20) / 19), (j) => times(Math.ceil(w / (34 + j * 5)) + 1, (i) => { const q = 34 + j * 5; return e(i * q + (j % 2) * (q / 2), g0 - 8 + j * 19, q * 0.4, 6.4 + j * 0.5, (i * 5 + j * 3) % 7 === 0 ? '#f7dfae' : (i + j) % 3 ? '#dfc48d' : '#e3cb98', 0); }))
      + (wide ? balcony(w, h) : [[9, 0], [w - 9, 1]].map(([x]) => lamp(x, g0 + 34)).join(''))
    )}</svg>`;
  }

  const CSS = `
    .reading { position: absolute; inset: 0; touch-action: none; user-select: none; -webkit-user-select: none; }
    .reading-w { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
    .reading svg { display: block; overflow: visible; }
    .reading button { padding: 0; background: none; line-height: 0; border: 0; }
    .reading-land, .reading-land svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .reading-house { position: absolute; width: 72px; transform-origin: 50% 100%; transition: transform .3s; }
    .reading-house.here { transform: scale(1.14); } .reading-house.here::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 80px; height: 16px; margin-left: -40px; border-radius: 50%; background: #fff3a6; opacity: .85; z-index: -1; }
    .reading-glass { fill: #8fd3ff; } .reading svg.reading-face { overflow: hidden; } .reading .x-smoke { transform-box: fill-box; animation: reading-steam 3.6s ease-in infinite; }
    .reading-book { position: absolute; width: 300px; height: 0; }
    .reading-3d { position: absolute; left: 0; bottom: 0; width: 300px; height: 0; perspective: 800px; perspective-origin: 150px -220px; pointer-events: none; }
    .reading-floor { position: absolute; left: 0; bottom: 0; width: 300px; height: 150px; transform-origin: 50% 100%; transform: rotateX(63deg); transform-style: preserve-3d; }
    .reading-half { position: absolute; top: 0; width: 150px; height: 150px; overflow: hidden; background: #fffaf0; }
    .reading-half::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 0 3.500px ${INK}; background: linear-gradient(90deg, rgba(42,31,92,.34), rgba(42,31,92,0) 22%); }
    .reading-half.l::after { background: linear-gradient(270deg, rgba(42,31,92,.34), rgba(42,31,92,0) 22%); }
    .reading-half.l { left: 0; } .reading-half.r { left: 150px; }
    .reading-half svg { position: absolute; top: 0; left: 0; width: 300px; height: 150px; } .reading-half.r svg { left: -150px; }
    .reading-leaf { position: absolute; left: 150px; top: 0; width: 150px; height: 150px; transform-origin: 0 50%; transform-style: preserve-3d; }
    .reading-leaf .reading-half { left: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; } .reading-leaf .reading-half.l { transform: rotateY(180deg); }
    .reading-edge { position: absolute; left: -7px; top: -3px; width: 314px; height: 20px; pointer-events: none; }
    .reading-under { position: absolute; left: -16px; top: -86px; width: 332px; height: 112px; }
    .reading-place { position: absolute; left: 0; top: 0; width: 300px; height: 0; pointer-events: none; }
    .reading-lay { position: absolute; left: 50%; width: 260px; height: 230px; margin-left: -130px; transform-origin: 50% 100%; }
    .reading-who { position: absolute; width: 82px; margin-left: -41px; transform-origin: 50% 100%; }
    .reading-who .w-prize, .reading-wait .w-prize { display: block; width: 100%; pointer-events: auto; position: relative; }
    .reading-wait { position: absolute; width: 62px; margin-left: -31px; z-index: 30; touch-action: none; }
    .reading-wait::before, .reading-who::before { content: ''; position: absolute; left: 12%; right: 12%; bottom: -4px; height: 10px; border-radius: 50%; background: rgba(42,31,92,.24); }
    .reading-mark { position: absolute; left: 50%; bottom: -9px; width: 58px; height: 18px; margin-left: -29px; }
    .reading-mark svg { width: 58px; height: 18px; }
    .reading-wait .w-prize, .reading-who .w-prize { z-index: 1; }
    .reading-wait.held { z-index: 95; } .reading-wait.held .reading-mark { opacity: 0; }
    .reading-hit { position: absolute; }
    .reading-corner { position: absolute; width: 52px; height: 48px; z-index: 32; }
    .reading-corner svg { width: 52px; height: 48px; } .reading-corner:active { transform: scale(1.12); }
    .reading-show { position: absolute; width: 320px; height: 270px; transform-origin: 50% 100%; z-index: 40; pointer-events: none; }
    .reading-pop { position: absolute; inset: 0; transform-origin: 50% 100%; }
    .reading-s, .reading-a { position: absolute; transform-origin: 50% 100%; } .reading-g { position: absolute; inset: 0; transform-origin: 50% 100%; }
    .reading-flat { position: absolute; inset: 0; transform-origin: 150px 176px; transform: scale(1, .4) translateY(0); }
    .reading-title { position: absolute; margin: 0; left: 50%; z-index: 60; transform: translate(-50%, -100%); padding: 5px 16px 6px; border: 3px solid ${INK}; border-radius: 12px; background: #fffaf0; color: #3a2f6b; font-size: 1.18rem; line-height: 1.15; font-weight: 800; white-space: nowrap; pointer-events: none; box-shadow: 0 4px 0 rgba(42,31,92,.25); }
    .reading-title.new::after { content: '★'; position: absolute; right: -13px; top: -14px; width: 27px; height: 27px; border-radius: 50%; background: #ffd23f; border: 3px solid ${INK}; color: #fff; display: grid; place-items: center; font-size: 15px; line-height: 1; }
    .reading-burp { position: absolute; left: 50%; top: 34px; margin-left: -118px; width: 236px; text-align: center; font-size: 62px; line-height: 1; font-weight: 900; color: #ff5aa8; -webkit-text-stroke: 8px ${INK}; paint-order: stroke fill; }
    .reading-fx { position: absolute; inset: 0; z-index: 90; pointer-events: none; } .reading-fx > * { position: absolute; left: 0; top: 0; }
    .reading-word { font-size: 40px; font-weight: 900; line-height: 1; color: #ffd23f; -webkit-text-stroke: 7px ${INK}; paint-order: stroke fill; }
    .reading-dim { position: absolute; inset: 0; z-index: 36; background: linear-gradient(rgba(27,22,72,0), #1b1648 30%); opacity: 0; pointer-events: none; transition: opacity .5s; } .reading-dim.on { opacity: .42; }
    .reading-lights { position: absolute; inset: 0; z-index: 38; opacity: 0; pointer-events: none; transition: opacity .4s; background: linear-gradient(115deg, transparent 20%, rgba(255,111,181,.5) 28%, transparent 38%, rgba(255,210,63,.5) 48%, transparent 58%, rgba(46,196,182,.5) 68%, transparent 78%); -webkit-mask-image: linear-gradient(transparent, #000 30%); mask-image: linear-gradient(transparent, #000 30%); } .reading-lights.on { opacity: 1; }
    .reading-lead { position: absolute; inset: 0; z-index: 94; pointer-events: none; } .reading-lead > * { position: absolute; left: 0; top: 0; } .reading-ghost { width: 62px; height: 62px; } .reading-ghost > svg { width: 100%; height: 100%; } .reading-hand { width: 46px; height: 46px; } .reading-aim { animation: reading-puff 1.1s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 50%; }
    .reading-shine { position: absolute; left: 50%; top: -200px; width: 460px; height: 330px; margin-left: -230px; background: radial-gradient(ellipse at 50% 62%, rgba(255,226,140,.85), rgba(255,214,110,.3) 45%, rgba(255,214,110,0) 70%); opacity: 0; pointer-events: none; }
    .reading.showing .reading-corner { visibility: hidden; }
    [data-night="yes"] .reading-shine { opacity: 1; }
    [data-night="yes"] .reading-land { filter: brightness(.5) saturate(.9) hue-rotate(14deg); }
    [data-night="yes"] .reading-house > svg { filter: brightness(.74) saturate(.95); } [data-night="yes"] .reading-on, [data-night="yes"] .reading-face { filter: brightness(1.35); } [data-night="yes"] .reading-glass { fill: #ffe9a0; }
    .reading-on { animation: reading-glow 3.2s ease-in-out infinite; }
    .reading .x-toast, .reading .x-moon, .reading .x-ball, .reading .x-whale, .reading .x-door, .reading .x-draw, .reading .x-spk, .reading .x-star, .reading .x-tower, .reading .x-bell, .reading .x-bird, .reading .x-hang, .reading .x-burn, .reading .x-food, .reading .x-lever, .reading .x-rain, .reading .x-steam, .reading .x-tile, .reading .x-beam { transform-box: fill-box; transform-origin: 50% 100%; }
    .reading .x-hang { transform-origin: 60% 0; animation: reading-swing 3s ease-in-out infinite; } .reading .x-star { transform-origin: 50% 50%; animation: reading-twinkle 2.8s ease-in-out infinite; }
    .reading .x-burn { animation: reading-flick .7s ease-in-out infinite; } .reading .x-steam { animation: reading-steam 2.2s ease-in infinite; } .reading .x-tile { animation: reading-glow 1.8s ease-in-out infinite; }
    .reading .x-rain { animation: reading-rainy 1s linear infinite; } .reading .x-whale { animation: reading-bob 4s ease-in-out infinite; } .reading .x-moon { transform-origin: 50% 50%; }
    .reading .x-door { transform-origin: 0 50%; }
    .go .x-toast { animation: reading-toast 1.5s cubic-bezier(.3,.1,.4,1) 2; } .go .x-lever { animation: reading-lever 1.5s ease-in-out 2; } .go .x-tower { animation: reading-dance .7s ease-in-out 4; } .go .x-bird { animation: reading-hop .5s ease-in-out 6; } .reading .x-bell { transform-origin: 50% 0; } .go .x-bell { animation: reading-swing .4s ease-in-out 8; } .go .x-moon { animation: reading-spin 1.6s cubic-bezier(.5,0,.3,1.3); } .go .x-star { animation: reading-puff .5s ease-in-out infinite; }
    .go .x-draw { animation: reading-draw .5s ease-in-out 5; } .go .x-hang { animation: reading-swing .5s ease-in-out infinite; } .go .x-whale { animation: reading-leap 1.6s ease-in-out; } .go .x-rain { animation-duration: .35s; }
    .go .x-door { animation: reading-open 2.8s ease-in-out; } .go .x-food { animation: reading-hop .6s ease-in-out 4; } .go .x-ball { transform-origin: 50% 50%; animation: reading-spin 1.1s linear 2; } .go .x-spk { animation: reading-puff .32s ease-in-out infinite; } .go .x-beam { animation: reading-sweep .9s ease-in-out infinite; }
    .m-hop { animation: reading-hop 1s ease-in-out infinite; } .m-bob { animation: reading-bob 3s ease-in-out infinite; } .m-rock { animation: reading-rock 1.8s ease-in-out infinite; } .m-sway { animation: reading-rock 2.6s ease-in-out infinite; } .m-swing { animation: reading-rock 2.2s ease-in-out infinite; }
    .m-spin { transform-origin: 50% 50%; animation: reading-spin 3.4s linear infinite; } .m-flick { animation: reading-flick .5s ease-in-out infinite; } .m-puff { animation: reading-puff .7s ease-in-out infinite; } .m-shake { animation: reading-shake .3s linear infinite; } .m-shiver { animation: reading-shiver .16s linear infinite; }
    .m-dance { animation: reading-dance .8s ease-in-out infinite; } .m-boogie { animation: reading-boogie 1.4s ease-in-out infinite; } .m-wave { animation: reading-rock .7s ease-in-out infinite; } .m-step { animation: reading-step .7s ease-in-out infinite; }
    .m-drift { animation: reading-drift 5s ease-in-out infinite; } .m-steam { animation: reading-steam 2.4s ease-in infinite; } .m-door, .m-door2 { transform-origin: 0 50%; animation: reading-door 1.1s ease-in-out infinite; } .m-door2 { transform-origin: 100% 50%; }
    .m-jaw { transform-origin: 20% 0; animation: reading-jaw .7s ease-in-out infinite; } .m-toss { animation: reading-toss 1.7s cubic-bezier(.4,0,.6,1) infinite; } .m-hover { animation: reading-hover 2.6s ease-in-out infinite; } .m-lift { animation: reading-lift 3.2s ease-in-out infinite; }
    .m-glow { animation: reading-glow 1.5s ease-in-out infinite; } .m-rocket { animation: reading-rocket 2.4s ease-in-out infinite; } .m-twinkle { transform-origin: 50% 50%; animation: reading-twinkle 1.6s ease-in-out infinite; } .m-needle { transform-origin: 80% 16%; animation: reading-needle 2.4s ease-in-out infinite; }
    .m-spout { animation: reading-spout .8s ease-in-out infinite; } .m-peek { animation: reading-peek 2.6s ease-in-out infinite; } .m-rain { animation: reading-fall 1s linear infinite; } .m-juggle { transform-origin: 160px 116px; animation: reading-spin 3.6s linear infinite; } .m-back { transform-origin: 50% 50%; animation: reading-spin 3.6s linear infinite reverse; }
    .reading.freeze *, .reading.freeze *::before { animation-play-state: paused !important; }
    @keyframes reading-hop { 0%, 100% { transform: scale(1.06, .92); } 45% { transform: translateY(-18%) scale(.96, 1.05); } }
    @keyframes reading-bob { 50% { transform: translateY(-11px); } } @keyframes reading-rock { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } } @keyframes reading-swing { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(8deg); } }
    @keyframes reading-spin { to { transform: rotate(360deg); } } @keyframes reading-flick { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(.9, 1.14); } } @keyframes reading-puff { 0%, 100% { transform: none; } 50% { transform: scale(1.07, 1.05); } }
    @keyframes reading-shake { 25% { transform: translateX(-3px) rotate(-1deg); } 75% { transform: translateX(3px) rotate(1deg); } } @keyframes reading-shiver { 25% { transform: translateX(-2px); } 75% { transform: translateX(2px); } }
    @keyframes reading-dance { 0%, 100% { transform: translateX(-6%) rotate(-9deg); } 25%, 75% { transform: translateY(-9%); } 50% { transform: translateX(6%) rotate(9deg); } } @keyframes reading-boogie { 0%, 100% { transform: translateX(-9px) rotate(-3deg); } 25%, 75% { transform: translateY(-9px); } 50% { transform: translateX(9px) rotate(3deg); } }
    @keyframes reading-step { 0%, 50%, 100% { transform: none; } 25% { transform: translateY(-9px); } } @keyframes reading-drift { 50% { transform: translateX(16px); } } @keyframes reading-steam { 0% { transform: translateY(8px) scale(.7); opacity: 0; } 40% { opacity: .95; } 100% { transform: translateY(-22px) scale(1.25); opacity: 0; } }
    @keyframes reading-door { 0%, 100% { transform: scaleX(.28) skewY(-9deg); } 50% { transform: scaleX(.5) skewY(-6deg); } } @keyframes reading-open { 0%, 100% { transform: none; } 16%, 82% { transform: scaleX(.2) skewY(-10deg); } } @keyframes reading-jaw { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(16deg); } }
    @keyframes reading-toss { 0%, 100% { transform: none; } 50% { transform: translateY(-74px); } } @keyframes reading-hover { 0%, 100% { transform: translateY(0) rotate(-2.5deg); } 50% { transform: translateY(7px) rotate(2.5deg); } } @keyframes reading-lift { 0%, 100% { transform: none; } 50% { transform: translateY(-86px); } }
    @keyframes reading-glow { 50% { opacity: .55; } } @keyframes reading-rocket { 0%, 100% { transform: translateY(0) rotate(-1.500deg); } 50% { transform: translateY(-26px) rotate(1.500deg); } } @keyframes reading-twinkle { 50% { transform: scale(.6) rotate(24deg); } } @keyframes reading-needle { 50% { transform: rotate(7deg); } }
    @keyframes reading-spout { 50% { transform: scale(1.05, 1.16); } } @keyframes reading-peek { 0%, 100% { transform: translateY(16px) rotate(-3deg); } 50% { transform: translateY(-8px) rotate(3deg); } } @keyframes reading-fall { 0% { transform: translateY(-14px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(-22px, 130px); opacity: 0; } } @keyframes reading-rainy { 0% { transform: translateY(-9px); opacity: .3; } 50% { opacity: 1; } 100% { transform: translate(-3px, 9px); opacity: .3; } }
    @keyframes reading-toast { 0%, 100% { transform: none; } 12% { transform: translateY(8px); } 45% { transform: translateY(-52px) rotate(8deg); } 80% { transform: none; } } @keyframes reading-lever { 12% { transform: translateY(20px); } 30%, 100% { transform: none; } } @keyframes reading-draw { 50% { transform: translateY(-9px) rotate(-3deg); } }
    @keyframes reading-leap { 30% { transform: translateY(26px); } 62% { transform: translateY(-62px) rotate(-14deg); } } @keyframes reading-sweep { 0%, 100% { transform: skewX(-10deg); } 50% { transform: skewX(12deg); } }
    @media (prefers-reduced-motion: reduce) { .reading *, .reading *::before { animation: none !important; transition: none !important; } }`;

  // ---------- The scene ----------
  W.mount('reading', (stage, api) => {
    const books = M.store.get('mellis.reading.books', null) || {}, golds = M.store.get('mellis.reading.gold', null), calm = api.calm;
    const endOf = (id) => { const b = books[id] || {}, at = (b.fixed && b.fixed.path) || b.path; return Array.isArray(at) ? (at.includes('e2') ? 2 : at.includes('e1') ? 1 : 0) : 0; };
    const mended = (id) => { const f = books[id] && books[id].fixed; return f ? Math.max(1, Math.min(3, Number(f.stars) || 1)) : 0; };
    const mix = (() => { const x = api.get('mix', {}); return x && typeof x === 'object' && !Array.isArray(x) ? { ...x } : {}; })();
    const seen = (x, y) => !!mix[pair(x, y)], pairs = Object.keys(MIX), count = () => pairs.filter((k) => mix[k]).length, full = (id) => STORIES.every((x) => x === id || seen(id, x));
    const lv = (id) => api.levels[id] || 0, out = (id) => api.away.includes(id), can = (id) => lv(id) > 0 && !out(id);
    const guest = (story) => HOME[story].find(can);
    // Where the book is open: as she left it, unless there is nobody to throw in there and there is in another
    const useful = (id) => STORIES.filter((x) => x !== id && guest(x)).length, fresh = (id) => STORIES.filter((x) => x !== id && guest(x) && !seen(id, x)).length;
    let here = STORIES.includes(api.get('page')) ? api.get('page') : '';
    if (!here || !useful(here)) here = [...STORIES].sort((x, y) => fresh(y) - fresh(x))[0];

    const root = document.createElement('div');
    root.className = 'reading';
    root.innerHTML = `<style>${CSS}</style><div class="reading-w"><div class="reading-land"></div><div class="reading-houses"></div><div class="reading-book"><div class="reading-shine"></div><div class="reading-under"></div><div class="reading-3d"><div class="reading-floor"></div></div><div class="reading-edge"></div><div class="reading-stands"></div><div class="reading-3d" style="z-index:28"><div class="reading-floor" data-leaf></div></div></div>
      <div class="reading-hit" data-turns></div><div class="reading-dim"></div><div class="reading-lights"></div><div class="reading-line"></div><div class="reading-top"></div><div class="reading-fx"></div></div>`;
    stage.appendChild(root);
    const $ = (q) => root.querySelector(q), world = $('.reading-w'), book = $('.reading-book'), floor = $('.reading-floor'), leafBox = $('[data-leaf]'), stands = $('.reading-stands'), hit = $('.reading-hit'), fx = $('.reading-fx'), line = $('.reading-line'), top = $('.reading-top');
    let G = {}, dead = false;

    // ---------- Sizes: 360 wide upright, 304 high sideways, and the rest is more meadow or more sky ----------
    function measure() {
      const w = stage.clientWidth || 360, h = stage.clientHeight || 470, side = w > h * 1.15, k = side ? Math.min(h / 304, w / 480) : Math.min(w / 360, h / 430), W0 = w / k, H0 = h / k;
      if (side) {
        const cx = Math.max(228, W0 * 0.445), right = cx + 156;
        G = { side, k, w: W0, h: H0, cx, front: H0 - 18, size: 0.9, show: 0.94, title: H0 - 12, wait: 62, line: [[0.28, -92], [0.76, -92], [0.52, -10]].map(([x, y]) => [right + (W0 - right) * x, H0 + y]),
          house: [[0.27, -4, 0.7], [0.75, -12, 0.7], [0.27, -62, 0.64], [0.75, -70, 0.64], [0.27, -116, 0.57], [0.75, -124, 0.57], [0.27, -164, 0.5], [0.75, -172, 0.5]].map(([x, y, q]) => [(cx - 150) * x, H0 + y, q]) };
      } else {
        const more = Math.max(0, Math.min(190, H0 - 470)), front = H0 - 84 - more * 0.26, cx = W0 / 2, m = cx - 180, lift = more * 0.14;
        G = { side, up: lift, k, w: W0, h: H0, cx, front, size: 1.04 + more * 0.0006, wait: 62, show: 0.96 + more * 0.0006, title: front + 26, line: [0, 1, 2, 3, 4].map((i) => [cx + (i - 2) * 69, H0 - 13 - more * 0.13 - (i % 2 ? 0 : 3)]),
          house: [[31, -36, 0.94], [329, -40, 0.94], [27, -112, 0.8], [333, -116, 0.8], [34, -176, 0.68], [326, -180, 0.68], [27, -230, 0.57], [333, -234, 0.57]].map(([x, y, q]) => [m + x, front + y - lift, q]) };
      }
      world.style.cssText = `width:${G.w}px;height:${G.h}px;transform:scale(${k})`;
      book.style.cssText = `left:${G.cx - 150}px;top:${G.front}px;transform:scale(${G.side ? 0.96 : 1})`;
      $('.reading-land').innerHTML = landSVG(Math.round(G.w), Math.round(G.h), Math.round(G.front), G.up);
      hit.style.cssText = `left:${G.cx - 142}px;top:${G.front - 306}px;width:284px;height:318px;z-index:26`;
    }

    // ---------- Little sounds ----------
    const sound = (f, at, dur, type, vol, to) => W.note(f, at, dur, type, vol, to);
    const tune = (m) => m.tune.forEach((f, i) => { if (f) sound(f, 0.25 + i * 0.17, m.wave === 'sawtooth' ? 0.34 : 0.26, m.wave || 'triangle', m.wave === 'square' ? 0.05 : 0.13, m.wave === 'sawtooth' ? f * 0.7 : 0); });

    // ---------- Things that fly: at most 70 at a time ----------
    const anim = (el, frames, ms, o) => (el && el.animate ? el.animate(frames, { duration: calm ? 1 : ms, easing: 'ease-out', ...o }) : null);
    function thing(html, size) { const b = document.createElement('div'); b.innerHTML = html; b.style.width = b.style.height = `${size}px`; fx.appendChild(b); return b; }
    const bit = (kind, i, size = 30) => thing(`<svg viewBox="0 0 40 40" width="${size}" height="${size}">${group(BITS[kind](i))}</svg>`, size);
    const rnd = (x, y) => x + Math.random() * (y - x), at = (x, y, rot = 0, k = 1) => `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(${k})`;
    function throwBits([kind, how], n, from) {
      if (calm) return;
      const x0 = from ? from[0] : G.cx, y0 = from ? from[1] : G.front - 130;
      for (let i = 0; i < n && fx.childElementCount < 70; i++) {
        const z = rnd(24, 38), b = bit(kind, Math.floor(rnd(0, 60)), z), d = i * (how === 'burst' ? 26 : 80), spin = rnd(-260, 260), x = rnd(G.cx - 168, G.cx + 140);
        const f = how === 'fall' ? [{ transform: at(x, -50, 0), opacity: 1 }, { transform: at(x + rnd(-26, 26), G.front - rnd(-8, 60), spin), opacity: 1, offset: 0.8, easing: 'ease-out' }, { transform: at(x + rnd(-30, 30), G.front - rnd(0, 30), spin), opacity: 0 }]
          : how === 'rise' ? [{ transform: at(x0 + rnd(-90, 80), y0 + rnd(20, 80), 0, 0.3), opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: at(x, rnd(-40, 60), spin / 6, 1.2), opacity: 1, offset: 0.85 }, { transform: at(x, rnd(-60, 30), spin / 6, 1.5), opacity: 0 }]
            : (() => { const dx = rnd(-170, 150), up = rnd(90, 210); return [{ transform: at(x0 - 15, y0, 0, 0.4), opacity: 1 }, { transform: at(x0 - 15 + dx * 0.55, Math.max(4, y0 - up), spin * 0.5), opacity: 1, offset: 0.42, easing: 'ease-in' }, { transform: at(x0 - 15 + dx, G.front - rnd(-20, 50), spin), opacity: 1, offset: 0.9 }, { transform: at(x0 - 15 + dx, G.front, spin), opacity: 0 }]; })();
        const a1 = anim(b, f, how === 'rise' ? 2300 : how === 'fall' ? 1500 : 1500, { delay: d, fill: 'both', easing: how === 'fall' ? 'ease-in' : 'ease-out' });
        const bye = () => b.remove(); if (a1) a1.onfinish = a1.oncancel = bye; else bye();
      }
    }

    // ---------- The pages ----------
    const paper = {}, half = (id, q) => `<div class="reading-half ${q}">${paper[id] || (paper[id] = `<svg viewBox="0 0 300 150" preserveAspectRatio="none">${group(PAGES[id]())}</svg>`)}</div>`;
    const thread = (n) => (n ? `<path d="M157 6 V22" stroke="${INK}" stroke-width="9"/><path d="M157 6 V22" stroke="${['#d08a4e', '#e3e9f5', '#ffd23f'][n - 1]}" stroke-width="4.500" stroke-dasharray="4 5"/><circle cx="157" cy="14" r="9" fill="${['#d08a4e', '#e3e9f5', '#ffd23f'][n - 1]}" stroke="${INK}" stroke-width="3"/>` + g('translate(157 14)', star(0, 0, 5, '#fff')) : '');
    function drawFloor(left, right) {
      floor.innerHTML = half(left, 'l') + half(right, 'r');
      const id = left, gold = Array.isArray(golds) && golds.includes(id);
      $('.reading-under').innerHTML = `<svg viewBox="0 0 332 112" width="332" height="112"><ellipse cx="166" cy="100" rx="172" ry="14" fill="rgba(42,31,92,.2)"/><path d="M32 2 H300 L330 92 V106 H2 V92 Z" fill="${gold ? '#ffc93c' : COL[id]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
      $('.reading-edge').innerHTML = `<svg viewBox="0 0 314 26" width="314" height="26"><path d="M7 2 H307 V13 Q230 9 157 16 Q84 9 7 13 Z" fill="#fff6e2" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/><path d="M14 7 H300" stroke="#d8cdb8" stroke-width="2" fill="none"/>${thread(mended(id))}</svg>`;
    }
    // A place and the two who live there. It stands as much as it is told: 0 flat on the page, 1 up
    function place(id) {
      const el = document.createElement('div'), lays = PLACES[id](endOf(id)), k = G.size;
      el.className = 'reading-place';
      el.dataset.place = id;
      el.innerHTML = lays.map((art, i) => (art ? `<div class="reading-lay" style="bottom:${[62, 40, 5][i]}px;z-index:${[2, 4, 9][i]}" data-k="${k * [0.94, 1, 1.06][i]}" data-i="${i}"><svg viewBox="0 0 260 230" width="260" height="230">${group(art)}</svg></div>` : '')).join('');
      HOME[id].forEach((who, i) => {
        const x = document.createElement('div');
        x.className = 'reading-who';
        x.style.cssText = `left:${i ? 216 : 84}px;bottom:${i ? 15 : 17}px;z-index:7`;
        x.dataset.k = (G.side ? 0.92 : 1) * (BIG[who] || 1); x.dataset.i = 1.4;
        x.appendChild(api.prize(who));
        el.appendChild(x);
      });
      stands.appendChild(el);
      return el;
    }
    const BIG = { tonina: 1.42, capgros: 0.94 };                                                    // she is a giantess
    function stand(el, up) { // up may go a little over 1: the paper bounces
      if (!el) return;
      [...el.children].forEach((x) => {
        const i = Number(x.dataset.i), u = Math.max(0, up * 1.24 - i * 0.12), turn = (1 - Math.min(u, up > 1 ? up : 1)) * 90;
        x.style.transform = `perspective(620px) rotateX(${turn.toFixed(1)}deg) scale(${x.dataset.k})`;
        x.style.visibility = turn > 86 ? 'hidden' : '';
      });
    }
    const N = STORIES.length;
    let now = null, other = null, turning = null, tween = 0;
    const step = (id, d) => STORIES[(STORIES.indexOf(id) + d + N) % N];
    function lift(to) {            // the leaf between two spreads, on its way from the right (0) to the left (1)
      turning = { ...turning, t: to };
      const { a: x, b: y } = turning, el = leafBox.firstElementChild;
      if (el) el.style.transform = `rotateY(${(-180 * to).toFixed(1)}deg)`;
      const first = turning.dir > 0 ? to : 1 - to; // how far she has gone
      stand(now, Math.max(0, 1 - first * 2.1));
      stand(other, Math.max(0, first * 2.1 - 1.1));
      return [x, y];
    }
    function begin(dir, id) {      // dir 1: forward, the leaf comes from the right
      cancelAnimationFrame(tween);
      if (other) other.remove();
      const to = id || step(here, dir), x = dir > 0 ? here : to, y = dir > 0 ? to : here;
      other = place(to); stand(other, 0);
      turning = { dir, to, a: x, b: y, t: dir > 0 ? 0 : 1 };
      drawFloor(x, y);
      leafBox.innerHTML = `<div class="reading-leaf">${half(x, 'r')}${half(y, 'l')}</div>`;
      hit.dataset.turns = 'now';
      lift(turning.t);
    }
    const run = (ms, f) => new Promise((ok) => {
      cancelAnimationFrame(tween);
      if (calm) { f(1); ok(); return; }
      const t0 = performance.now(), go = (t) => { if (dead) return; const u = Math.min(1, Math.max(0, (t - t0) / ms)); f(u); if (u < 1) tween = requestAnimationFrame(go); else ok(); };
      tween = requestAnimationFrame(go);
      setTimeout(() => { if (turning || ms < 700) ok(); }, ms + 500);   // the screen went off half-way
    });
    const spring = (el) => run(520, (u) => stand(el, u >= 1 ? 1 : 1 + Math.sin(u * 9.4) * 0.16 * (1 - u)));
    async function settle(done, ms = 420) {
      if (!turning) return;
      const { dir, to } = turning, from = turning.t, goal = done ? (dir > 0 ? 1 : 0) : dir > 0 ? 0 : 1, mine = turning.id = {};
      await run(ms, (u) => { if (turning && turning.id === mine) { const id = turning.id; lift(from + (goal - from) * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))); turning.id = id; } });
      if (dead || !turning || turning.id !== mine) return;
      const old = done ? now : other, next = done ? other : now;
      if (old) old.remove();
      now = next; other = null; turning = null; leafBox.innerHTML = '';
      if (done) { const was = here; here = to; api.set('page', here); drawFloor(here, here); arriveLine(was); houses(); sound(180, 0, 0.32, 'sine', 0.18, 520); } else drawFloor(here, here);
      await spring(now);
      hit.dataset.turns = '';
    }
    let flipping = false;
    async function flip(dir, ms) { if (turning) return; endShow(true); M.sounds.flip(); begin(dir); await settle(true, ms); }
    async function goTo(id) {      // a house: the pages run to its story
      if (flipping || id === here) return;
      flipping = true;
      const d = (STORIES.indexOf(id) - STORIES.indexOf(here) + N) % N, dir = d <= N / 2 ? 1 : -1, far = Math.min(d, N - d);
      endShow(true);
      for (let i = 0; i < far && here !== id && !dead; i++) { M.sounds.flip(); if (!turning) begin(dir); await settle(true, far === 1 ? 380 : 240); }
      flipping = false;
    }

    // ---------- The houses ----------
    const HOUSES = STORIES, faceOf = (story) => HOME[story].find(lv) || HOME[story][0];
    function houses() {
      const box = $('.reading-houses');
      if (box.childElementCount !== N) { box.innerHTML = HOUSES.map((id) => `<button type="button" class="reading-house" data-house="${id}" aria-label="${M.t(W.prize('reading', HOME[id][0]).name)}"></button>`).join(''); }
      [...box.children].forEach((b, i) => {
        const [x, y, k] = G.house[i], id = b.dataset.house, art = house(id, mix, faceOf);
        b.style.cssText = `left:${x - 36}px;top:${y - 100}px;scale:${k};z-index:${N - i}`;
        if (b.art !== art) { b.art = art; b.innerHTML = art; }
        b.classList.toggle('here', id === here);
      });
    }
    const hopHouse = (id, d = 0) => { const b = root.querySelector(`[data-house="${id}"]`); if (b) anim(b.firstElementChild, [{ transform: 'none' }, { transform: 'scale(1.16, .8)' }, { transform: 'translateY(-26px) scale(.94, 1.1)' }, { transform: 'scale(1.1, .9)' }, { transform: 'none' }], 640, { delay: d }); return b; };

    // ---------- Who waits in front of the book: one of each of the other stories, as many as there is room for (G.line) ----------
    // The rest queue: after a mix the next one comes, first those whose mix with this page has not been seen
    let slots = [], turns = {};
    const markOf = (story) => { const on = seen(here, story); return `<svg viewBox="0 0 58 18">${on ? e(29, 10, 27, 7, COL[here], 2.6) + star(29, 9, 6.4) : `<ellipse cx="29" cy="10" rx="27" ry="7" fill="rgba(255,250,240,.75)" stroke="${INK}" stroke-width="2.200" stroke-dasharray="5 5"/>`}</svg>`; };
    function pickOf(story) { const mine = HOME[story].filter(can); return mine.length ? mine[(turns[story] || 0) % mine.length] : HOME[story].find(lv) || HOME[story][0]; }
    function waiting(story, i) {
      const el = document.createElement('div'), [x, y] = G.line[i];
      el.className = 'reading-wait';
      el.dataset.story = story;
      el.style.cssText = `left:${x}px;top:${y - G.wait}px;width:${G.wait}px;margin-left:${-G.wait / 2}px`;
      el.innerHTML = `<div class="reading-mark">${markOf(story)}</div>`;
      el.appendChild(api.prize(pickOf(story)));
      return el;
    }
    const queue = () => { const rest = STORIES.filter((x) => x !== here && !slots.includes(x)), hot = (x) => (guest(x) ? (seen(here, x) ? 1 : 2) : 0); return rest.sort((x, y) => hot(y) - hot(x) || (left[x] || 0) - (left[y] || 0)); };
    const left = {};               // when each one went to the end of the queue
    function drawLine() {
      slots = slots.filter((x) => x !== here).slice(0, G.line.length);
      while (slots.length < G.line.length) slots.push(queue()[0]);
      line.innerHTML = ''; slots.forEach((x, i) => line.appendChild(waiting(x, i)));
    }
    function come(i, story, from) { // somebody new in this place of the line: out of the book (from), or along the street
      const old = slots[i], el = waiting(story, i);
      if (old !== story) left[old] = Date.now();
      slots[i] = story;
      line.children[i].replaceWith(el);
      if (from !== 'still') anim(el, from ? [{ transform: `translate(${from[0] - G.line[i][0]}px, ${from[1] - G.line[i][1]}px) scale(.2)`, opacity: 0 }, { transform: 'translateY(-34px) scale(1.05)', opacity: 1, offset: 0.6 }, { transform: 'scale(1.1, .86)', offset: 0.82 }, { transform: 'none' }]
        : [{ transform: `translateX(${G.line[i][0] < G.cx ? -150 : 150}px)`, opacity: 0 }, { transform: `translateX(${G.line[i][0] < G.cx ? -60 : 60}px) translateY(-20px)`, opacity: 1, offset: 0.45 }, { transform: 'none', offset: 0.75 }, { transform: 'scale(1.1, .86)', offset: 0.88 }, { transform: 'none' }], 640);
      return el;
    }
    function arriveLine(was) {     // the page has turned: who lives there now goes in, who lived in the last one comes out
      const i = slots.indexOf(here);
      if (i >= 0) come(i, was, [G.cx, G.front]);
      slots.forEach((x, j) => { const next = queue()[0]; if (next && guest(next) && !seen(here, next) && (seen(here, x) || !guest(x))) come(j, next); });
      marks();
    }
    const marks = () => [...line.children].forEach((el) => { el.querySelector('.reading-mark').innerHTML = markOf(el.dataset.story); });

    // ---------- What each of them can do: on the page, and at the end of a mix ----------
    let last = 'drac', wrong = false;
    const nowFolk = () => (show ? [...show.el.querySelectorAll('.reading-a')] : [...(now ? now.querySelectorAll('.reading-who') : []), ...line.children]);
    const inner = (el) => el.querySelector('.w-pic') || el.firstElementChild || el;
    const where = (el) => { const b = el.getBoundingClientRect(), o = world.getBoundingClientRect(); return [(b.left + b.width / 2 - o.left) / G.k, (b.top + b.height * 0.36 - o.top) / G.k]; };
    const each = (f) => nowFolk().forEach((el, i) => f(inner(el), i, el));
    const jump = (el, d = 0, up = 34) => anim(el, [{ transform: 'none' }, { transform: 'scale(1.14, .82)', offset: 0.15 }, { transform: `translateY(-${up}%) scale(.94, 1.08)`, offset: 0.5 }, { transform: 'scale(1.1, .88)', offset: 0.85 }, { transform: 'none' }], 620, { delay: d });
    const set = () => (show ? [show.el.querySelector('.main')] : now ? [...now.querySelectorAll('.reading-lay')].map((x) => x.firstElementChild) : []);
    const POWER = {
      drac(el, on) {               // a burp: a pink bubble that grows till it goes pop (blue fire, when he is golden)
        const [x, y] = where(el), b = bit(on > 2 ? 'blue' : 'pink', 0, 60);
        sound(150, 0, 0.75, 'sawtooth', 0.12, 62); sound(95, 0.1, 0.6, 'square', 0.04, 50);
        const k = anim(b, [{ transform: at(x - 30, y - 20, 0, 0.1) }, { transform: at(x - 30, y - 60, -8, 1.5), offset: 0.55 }, { transform: at(G.cx - 30, Math.max(70, y - 150), 8, 2.7), opacity: 1, offset: 0.94 }, { transform: at(G.cx - 30, Math.max(70, y - 150), 0, 3.6), opacity: 0 }], 1500, { fill: 'both' });
        api.after(1420, () => { M.sounds.pop(); throwBits([on > 2 ? 'blue' : 'pink', 'burst'], 12, [G.cx, Math.max(90, y - 130)]); each((q, i) => jump(q, i * 40)); set().forEach((q) => anim(q, [{ transform: 'none' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], 420)); });
        const bye = () => b.remove(); if (k) k.onfinish = bye; else bye();
      },
      alien(el) { sound(300, 0, 1.5, 'sine', 0.13, 1200); sound(1200, 1.6, 0.9, 'sine', 0.08, 300); each((q, i, w) => { if (w !== el) anim(q, [{ transform: 'none' }, { transform: 'translateY(-54%) rotate(-10deg)', offset: 0.35 }, { transform: 'translateY(-60%) rotate(12deg)', offset: 0.6 }, { transform: 'none' }], 2400, { delay: i * 70, easing: 'ease-in-out' }); }); throwBits(['star', 'rise'], 12); },
      mixa(el) { [523, 698, 880, 1047, 880, 1175].forEach((f, i) => sound(f, i * 0.2, 0.32, 'sawtooth', 0.07, f * 1.12)); throwBits(['note', 'burst'], 14, where(el)); each((q, i, w) => { if (w !== el) anim(q, [{ transform: 'none' }, { transform: 'translateX(-5%) rotate(-6deg)' }, { transform: 'translateX(5%) rotate(6deg)' }, { transform: 'none' }], 240, { iterations: 5 }); }); HOUSES.forEach((id, i) => hopHouse(id, i * 90)); },
      padrina(el) { throwBits(['drop', 'fall'], 26); for (let i = 0; i < 9; i++) sound(1300 + ((i * 370) % 700), i * 0.13, 0.08, 'sine', 0.07, 700); anim(inner(el), [{ transform: 'none' }, { transform: 'translateY(-95%) rotate(-9deg)', offset: 0.35 }, { transform: 'translateY(-80%) rotate(9deg)', offset: 0.6 }, { transform: 'translateY(-34%) rotate(-7deg)', offset: 0.82 }, { transform: 'none' }], 2600, { easing: 'ease-in-out' }); },
      paco(el, on) { sound(1500, 0, 0.12, 'square', 0.05, 900); sound(1700, 0.16, 0.16, 'square', 0.05, 800); jump(inner(el), 0, 50); api.after(420, () => { if (el.isConnected) POWER[last](el, on); }); },
      bolt() { [262, 330, 392, 523, 392, 330, 262, 523].forEach((f, i) => { sound(f, i * 0.15, 0.13, 'square', 0.05); sound(i % 2 ? 180 : 80, i * 0.15, 0.09, 'triangle', 0.16, 50); }); lights(2200); each((q, i) => anim(q, [{ transform: 'none' }, { transform: 'translateX(-9%) rotate(-12deg)' }, { transform: 'translateY(-16%)' }, { transform: 'translateX(9%) rotate(12deg)' }, { transform: 'none' }], 560, { iterations: 4, delay: i * 30 })); },
      ca(el) { $('.reading-dim').classList.add('on'); [392, 330, 262, 196].forEach((f, i) => sound(f, i * 0.4, 0.6, 'sine', 0.12)); throwBits(['zed', 'rise'], 9, where(el)); each((q, i) => anim(q, [{ transform: 'none' }, { transform: 'rotate(12deg) scale(1.05, .82)', offset: 0.2 }, { transform: 'rotate(12deg) scale(1.02, .9)', offset: 0.5 }, { transform: 'rotate(12deg) scale(1.05, .82)', offset: 0.8 }, { transform: 'none' }], 2300, { delay: i * 40, easing: 'ease-in-out' })); api.after(2300, () => { $('.reading-dim').classList.remove('on'); sound(700, 0, 0.12, 'triangle', 0.14); sound(1050, 0.14, 0.2, 'triangle', 0.14); each((q, i) => jump(q, i * 30, 44)); }); },
      pizza(el) { M.sounds.whoosh(); anim(inner(el), [{ transform: 'none' }, { transform: 'translate(-60%, -90%) rotate(-200deg)' }, { transform: 'translate(40%, -150%) rotate(-420deg)' }, { transform: 'translate(70%, -60%) rotate(-600deg)' }, { transform: 'rotate(-720deg)' }], 1700, { easing: 'ease-in-out' }); [0, 380, 760].forEach((d) => api.after(d, () => { throwBits(['slice', 'burst'], 6, [G.cx + rnd(-60, 60), G.front - 170]); sound(520 + d / 3, 0, 0.18, 'triangle', 0.12, 900); })); api.after(1300, () => { sound(240, 0, 0.1, 'square', 0.05); sound(240, 0.16, 0.1, 'square', 0.05); sound(240, 0.32, 0.1, 'square', 0.05); each((q) => anim(q, [{ transform: 'none' }, { transform: 'scale(1.1, .9)' }, { transform: 'none' }], 170, { iterations: 4 })); }); },
      cabra(el) {                  // three bites, and the paper is gone; it always grows again
        const what = set().slice(0, 2), cut = ['polygon(0 0, 62% 0, 70% 12%, 58% 24%, 72% 38%, 60% 52%, 74% 66%, 62% 80%, 72% 100%, 0 100%)', 'polygon(0 0, 30% 0, 36% 14%, 24% 28%, 38% 42%, 26% 58%, 40% 72%, 28% 86%, 36% 100%, 0 100%)', 'polygon(0 0, 0 0, 0 0)'];
        anim(inner(el), [{ transform: 'none' }, { transform: 'rotate(-13deg) translateY(-8%)' }, { transform: 'rotate(7deg) translateY(4%)' }, { transform: 'none' }], 430, { iterations: 3 });
        cut.forEach((d, i) => api.after(150 + i * 430, () => { sound(260 - i * 30, 0, 0.09, 'square', 0.07, 120); sound(180, 0.09, 0.08, 'square', 0.06, 90); what.forEach((q) => { if (q) q.style.clipPath = d; }); throwBits(['paper', 'burst'], 7, [G.cx + 60 - i * 60, G.front - 110]); }));
        api.after(1650, () => { sound(130, 0, 0.5, 'sawtooth', 0.1, 70); });
        api.after(2250, () => { what.forEach((q) => { if (!q) return; q.style.clipPath = ''; anim(q, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.12)', offset: 0.6 }, { transform: 'none' }], 520); if (q.tagName === 'svg') q.style.transformOrigin = '50% 100%'; }); M.sounds.boing(); });
      },
      oliba(el) {                  // the letters of a name fly out of her book: she reads who jumps
        const all = nowFolk().filter((q) => q.querySelector('[data-tune]')), who = all[Math.floor(Math.random() * all.length)] || el, id = (who.querySelector('[data-prize]') || {}).dataset ? who.querySelector('[data-prize]').dataset.prize : who.dataset.who;
        const word = M.t(WORDS[id] || WORDS.oliba), size = Math.min(38, 330 / word.length), [x, y] = where(el), x0 = G.cx - (word.length * size * 0.82) / 2, y0 = Math.max(show ? 20 : 84, G.front - 306);
        [...word].forEach((ch, i) => { const b = thing(`<b class="reading-word" style="font-size:${size}px">${ch}</b>`, size); sound(W.SCALE[i % W.SCALE.length] || 440 + i * 60, i * 0.13, 0.2, 'triangle', 0.13); const k = anim(b, [{ transform: at(x, y, 0, 0.1), opacity: 0 }, { transform: at(x0 + i * size * 0.82 + rnd(-30, 30), y0 + 60, rnd(-160, 160), 1.3), opacity: 1, offset: 0.22 }, { transform: at(x0 + i * size * 0.82, y0, 0), offset: 0.36 }, { transform: at(x0 + i * size * 0.82, y0, 0), opacity: 1, offset: 0.93 }, { transform: at(x0 + i * size * 0.82, y0 - 20, 0, 0.6), opacity: 0 }], 3300, { delay: i * 110, fill: 'both' }); const bye = () => b.remove(); if (k) k.onfinish = bye; else setTimeout(bye, 2500); });
        api.after(1500 + word.length * 90, () => { if (who.isConnected) { M.sounds.match(); jump(inner(who), 0, 60); jump(inner(who), 640, 40); throwBits(['heart', 'burst'], 6, where(who)); } });
      },
      ratoli(el) {
        [0, 900].forEach((d) => { for (let i = 0; i < 8; i++) sound(i % 2 ? 1150 : 1450, d / 1000 + i * 0.07, 0.07, 'square', 0.05); api.after(d, () => { each((q, i) => jump(q, i * 25, 46)); throwBits(['note', 'burst'], 4, where(el)); }); });
        api.after(1900, () => { if (!wrong && el.isConnected && !show) { wrong = true; api.say(T.wrong, el); } else { sound(420, 0, 0.12, 'square', 0.06); sound(300, 0.18, 0.3, 'square', 0.06); } each((q) => anim(q, [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], 500)); });
      },
      mestra(el) {                 // a whistle: nobody moves… and then she is the first to dance
        for (let i = 0; i < 9; i++) sound(i % 2 ? 2300 : 2050, i * 0.05, 0.05, 'square', 0.05);
        root.classList.add('freeze'); jump(inner(el), 0, 40);
        api.after(1500, () => { root.classList.remove('freeze'); POWER.bolt(el); });
      },
      siurell(el) {                // it whistles, and a secret comes out: somebody is in love with a pizza
        const all = nowFolk().filter((q) => q !== el && q.querySelector('[data-tune]')), who = all[Math.floor(Math.random() * all.length)] || el, id = (who.querySelector('[data-prize]') || {}).dataset ? who.querySelector('[data-prize]').dataset.prize : who.dataset.who || 'siurell';
        [1568, 2093, 1568, 2349].forEach((f, i) => sound(f, i * 0.16, 0.2, 'sine', 0.1, f * 1.2)); jump(inner(el), 0, 30);
        const love = ['slice', 'sock', 'banana', 'moustache', 'scoop', 'prawn'][Math.floor(Math.random() * 6)], [x, y] = where(el), w = 176, bx = Math.max(4, Math.min(G.w - w - 4, x - w / 2)), by = Math.max(show ? 8 : 78, y - 170);
        const b = thing(`<svg viewBox="0 0 176 96" width="176" height="96">${group(p(`M12 4 H164 Q172 4 172 12 V66 Q172 74 164 74 H${x - bx + 14} L${x - bx} 92 L${x - bx - 10} 74 H12 Q4 74 4 66 V12 Q4 4 12 4 Z`, '#fff') + g('translate(8 8) scale(.62)', head(id)) + g('translate(70 20)', heart()) + g('translate(116 14) scale(1.2)', (love === 'banana' ? banana : BITS[love])(1)))}</svg>`, w);
        const k = anim(b, [{ transform: at(bx, by + 60, 0, 0.1), opacity: 0 }, { transform: at(bx, by, 0, 1.06), opacity: 1, offset: 0.12 }, { transform: at(bx, by), offset: 0.18 }, { transform: at(bx, by), opacity: 1, offset: 0.92 }, { transform: at(bx, by - 10), opacity: 0 }], 3000, { fill: 'both' }), bye = () => b.remove(); if (k) k.onfinish = bye; else bye();
        api.after(900, () => { if (!who.isConnected) return; M.sounds.pop(); anim(inner(who), [{ transform: 'none' }, { transform: 'scale(1.1, .8)' }, { transform: 'translateX(-6%) rotate(-7deg)' }, { transform: 'translateX(6%) rotate(7deg)' }, { transform: 'none' }], 420, { iterations: 3 }); throwBits(['heart', 'rise'], 7, where(who)); });
      },
      batle(el) {                  // his moustache was made of wool, and there is one for everybody
        [330, 392, 494, 392].forEach((f, i) => sound(f, i * 0.12, 0.18, 'triangle', 0.13)); const [x, y] = where(el);
        nowFolk().forEach((q, i) => { const pic = inner(q).getBoundingClientRect(), z = Math.max(34, (pic.width / G.k) * 0.6), [x1, y1] = where(q), b = bit('moustache', i, z); b.firstElementChild.style.width = b.firstElementChild.style.height = `${z}px`;
          const X = x1 - z / 2, Y = y1 - z * 0.05, k = anim(b, [{ transform: at(x - z / 2, y, 0, 0.3) }, { transform: at((x + X) / 2, Math.min(y, Y) - 70, 220), offset: 0.14 }, { transform: at(X, Y, 360, 1.2), offset: 0.26 }, { transform: at(X, Y, 354), offset: 0.4 }, { transform: at(X, Y, 366), offset: 0.55 }, { transform: at(X, Y, 354), offset: 0.7 }, { transform: at(X, Y, 360), opacity: 1, offset: 0.84 }, { transform: at(X + rnd(-60, 60), Y + 90, 520), opacity: 0 }], 2900, { delay: i * 50, fill: 'both' }), bye = () => b.remove(); if (k) k.onfinish = bye; else setTimeout(bye, 1800); });
        api.after(2500, () => { M.sounds.pop(); each((q, i) => jump(q, i * 30, 30)); });
      },
      tonina(el) {                 // she grows and grows, with a thud each time
        const q = inner(el), z = el.style.zIndex; q.style.transformOrigin = '50% 100%'; el.style.zIndex = 60;
        anim(q, [{ transform: 'none' }, { transform: 'scale(1.3)', offset: 0.1 }, { transform: 'scale(1.24)', offset: 0.22 }, { transform: 'scale(1.7)', offset: 0.32 }, { transform: 'scale(1.62)', offset: 0.44 }, { transform: 'scale(2.15)', offset: 0.55 }, { transform: 'scale(2.1) rotate(-5deg)', offset: 0.66 }, { transform: 'scale(2.1) rotate(5deg)', offset: 0.8 }, { transform: 'scale(.9)', offset: 0.93 }, { transform: 'none' }], 2700);
        [0, 640, 1260].forEach((d, i) => api.after(d, () => { sound(92 - i * 12, 0, 0.4, 'sine', 0.3, 40); M.buzz(20); each((x, j, w) => { if (w !== el) jump(x, j * 12, 22 + i * 10); }); set().forEach((x) => anim(x, [{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'none' }], 240)); }));
        api.after(2450, () => { sound(700, 0, 0.4, 'sine', 0.12, 140); el.style.zIndex = z; });
      },
      capgros(el) {                // everybody gets as big a head as his, one after another
        each((q, i) => { q.style.transformOrigin = '50% 100%'; anim(q, [{ transform: 'none' }, { transform: 'scale(1.5, 1.34)', offset: 0.18 }, { transform: 'scale(1.42, 1.42) rotate(-5deg)', offset: 0.42 }, { transform: 'scale(1.46, 1.38) rotate(5deg)', offset: 0.68 }, { transform: 'scale(.84, .9)', offset: 0.84 }, { transform: 'none' }], 1900, { delay: i * 130 }); sound(260 + i * 50, i * 0.13, 0.22, 'sine', 0.13, 620 + i * 40); api.after(1500 + i * 130, () => M.sounds.pop()); });
        api.after(1500, () => throwBits(['star', 'burst'], 10, where(el)));
      },
    };
    const lights = (ms) => { const x = $('.reading-lights'); x.classList.add('on'); if (!calm) anim(x, [{ transform: 'translateX(-20%)' }, { transform: 'translateX(20%)' }, { transform: 'translateX(-20%)' }], 1500, { iterations: 2 }); api.after(ms, () => x.classList.remove('on')); };
    // One at a time: hammered, it does not pile up
    let busy = 0;
    function power(id, el) {
      if (Date.now() < busy || !POWER[id] || !el) return;
      busy = Date.now() + (id === 'paco' ? 2400 : 1700);
      POWER[id](el, lv(id));
      if (id !== 'paco') last = id;
    }

    // ---------- Two stories mix ----------
    let show = null, touched = Date.now() - 1500;
    function start(el) {
      const story = el.dataset.story, btn = el.querySelector('.w-prize'), who = btn.dataset.prize, key = pair(here, story), m = MIX[key];
      if (!can(who) || turning || flipping || (show && Date.now() - show.t0 < 700)) return;
      endShow(true);
      const isNew = !mix[key], home = HOME[here].filter(can);
      if (isNew) { mix[key] = 1; api.set('mix', mix); }                                      // saved before anything moves
      hand(false);
      const host = home.length ? home[(turns[here] || 0) % home.length] : '', box = document.createElement('div'), mine = (show = { el: box, key, m, story, from: el, who, host, t0: Date.now(), taps: 0, timers: [], isNew });
      turns[story] = (turns[story] || 0) + 1; turns[here] = (turns[here] || 0) + 1;
      const wait = (ms, f) => api.after(ms, () => { if (show === mine) f(); });
      box.className = 'reading-show';
      box.dataset.mix = key;
      box.style.cssText = `left:${G.cx - 160}px;top:${G.front - 304}px;transform:scale(${G.show})`;
      box.innerHTML = `<div class="reading-pop">${m.put()}</div>`;
      box.querySelectorAll('.reading-a').forEach((x) => { const id = x.dataset.of === story ? who : host; if (id) { x.dataset.who = id; x.innerHTML = W.pic('reading', id, Math.max(lv(id), 1)); } else x.remove(); });
      box.style.visibility = 'hidden';
      top.appendChild(box);
      root.classList.add('showing');
      // in it goes, the place lies down, and out comes the mix
      const [x, y] = [G.cx - parseFloat(el.style.left), G.front - 60 - parseFloat(el.style.top) - 40], z = el.style.translate ? el.style.translate.split(' ').map(parseFloat) : [0, 0];
      el.style.translate = '';
      el.classList.add('held');
      sound(300, 0, 0.4, 'sine', 0.14, 900);
      anim(el, [{ transform: `translate(${z[0]}px, ${z[1] || 0}px)` }, { transform: `translate(${(x + z[0]) / 2}px, ${Math.min(y, z[1] || 0) - 70}px) rotate(200deg) scale(1.1)`, offset: 0.55 }, { transform: `translate(${x}px, ${y}px) rotate(360deg) scale(.2)` }], 520, { fill: 'forwards', easing: 'ease-in-out' });
      const lie = now;
      run(300, (u) => stand(lie, 1 - u));
      wait(calm ? 0 : 520, () => {
        el.style.visibility = 'hidden';
        box.style.visibility = '';
        M.sounds.boing(); M.buzz(20);
        anim(box.firstElementChild, [{ transform: 'perspective(700px) rotateX(88deg) scale(.7)' }, { transform: 'perspective(700px) rotateX(-13deg) scale(1.05)', offset: 0.45 }, { transform: 'perspective(700px) rotateX(6deg)', offset: 0.7 }, { transform: 'none' }], 760);
        const t = document.createElement('p');
        t.className = `reading-title${isNew ? ' new' : ''}`;
        t.textContent = M.t(m.title);
        t.style.cssText = `left:${G.cx}px;top:${G.title}px`;
        top.appendChild(t); mine.sign = t;
        const wide = t.offsetWidth; if (wide > G.w - 12) t.style.fontSize = `${(1.18 * (G.w - 16)) / wide}rem`;
        anim(t, [{ transform: 'translate(-50%, -100%) scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'translate(-50%, -100%) scale(1.16) rotate(3deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%, -100%)' }], 480, { delay: 240, fill: 'backwards' });
        throwBits(['star', 'burst'], 8);
        tune(m);
      });
      wait(1300, () => throwBits(m.bits, 16));
      wait(2900, () => { throwBits(m.bits, 18); tune(m); });
      wait(4700, () => { busy = 0; const x1 = box.querySelector(`[data-who="${who}"]`); if (x1) power(who, x1); });
      wait(7600, () => endShow());
    }
    function more() {               // a tap on what has come out: again, and more
      if (!show || Date.now() - show.t0 < 1100 || Date.now() < (show.next || 0)) return;
      show.next = Date.now() + 420; show.taps++;
      throwBits(show.m.bits, 9 + Math.min(9, show.taps * 2)); sound([523, 587, 659, 784, 880, 1047][show.taps % 6], 0, 0.22, 'triangle', 0.15);
      const x = show.el.querySelector('.main'); anim(x, [{ scale: 1 }, { scale: '1.14 .88' }, { scale: '.93 1.1' }, { scale: 1 }], 420);
      each((q, i) => jump(q, i * 60, 40));
    }
    function endShow(quick) {
      if (!show) return;
      const it = show;
      show = null;
      root.classList.remove('freeze', 'showing'); $('.reading-dim').classList.remove('on');
      if (it.sign) it.sign.remove();
      const k = quick ? null : anim(it.el.firstElementChild, [{ transform: 'none' }, { transform: 'perspective(700px) rotateX(-10deg)', offset: 0.25 }, { transform: 'perspective(700px) rotateX(88deg) scale(.8)' }], 380, { fill: 'forwards', easing: 'ease-in' }), gone = () => it.el.remove();
      if (k) k.onfinish = gone; else gone();
      // the next one of the queue takes its place (with nobody in the queue, it comes back: its friend, next time)
      const i = [...line.children].indexOf(it.from), next = queue()[0];
      it.from.getAnimations().forEach((x) => x.cancel());
      if (i >= 0 && next && guest(next)) come(i, next);
      else if (i >= 0) { const el = waiting(it.story, i); it.from.replaceWith(el); anim(el, [{ transform: `translate(${G.cx - G.line[i][0]}px, ${G.front - 70 - G.line[i][1]}px) scale(.3)` }, { transform: 'translateY(-40px)', offset: 0.55 }, { transform: 'scale(1.12, .84)', offset: 0.8 }, { transform: 'none' }], 640); }
      if (now && !turning) { if (quick) stand(now, 1); else run(420, (u) => stand(now, u < 1 ? u * 1.14 : 1)).then(() => { if (now && !turning && !show) spring(now); }); }
      if (it.isNew) light(it.key);
    }
    // Its window lights up in the houses of the two stories
    function light(key) {
      const [x, y] = key.split('+');
      [[x, y], [y, x]].forEach(([a1, b1], i) => {
        const h = root.querySelector(`[data-house="${a1}"]`); if (!h) return;
        const to = where(h), b = bit('star', 0, 34), k = anim(b, [{ transform: at(G.cx - 17, G.front - 120, 0, 0.5) }, { transform: at((G.cx + to[0]) / 2 - 17, Math.min(to[1], G.front - 150) - 60, 200, 1.5), offset: 0.5 }, { transform: at(to[0] - 17, to[1] - 8, 360, 0.7) }], 900, { delay: i * 120, fill: 'both', easing: 'ease-in-out' });
        const end = () => { b.remove(); if (dead) return; houses(); hopHouse(a1); sound(988 + i * 200, 0, 0.3, 'triangle', 0.15, 1400); };
        if (k) k.onfinish = end; else end();
      });
      const done = [x, y].filter(full);
      if (count() === pairs.length) api.after(1500, finale);
      else if (done.length) api.after(1400, () => { const h = root.querySelector(`[data-house="${done[0]}"]`); api.say(T.house, h); done.forEach((id) => { throwBits(['paper', 'burst'], 24, where(root.querySelector(`[data-house="${id}"]`))); hopHouse(id, 300); hopHouse(id, 950); }); M.sounds.win(); });
    }
    function finale() { api.say(T.all, root.querySelector('.reading-house.here')); M.sounds.win(); M.confetti(); lights(5200); [0, 700, 1400, 2100, 2800].forEach((d) => HOUSES.forEach((id, i) => hopHouse(id, d + i * 80))); [0, 900, 1800, 2700].forEach((d, i) => api.after(d, () => { throwBits([['paper', 'note', 'star', 'page'][i], 'fall'], 22); each((q, j) => jump(q, j * 60, 46)); })); }

    // ---------- What a tap on the place does: the toaster, the moon, the drawers, the whale, the fridge's door, the ball of lights ----------
    const TOY = { dragon: ['toast', 'burst'], alien: ['star', 'fall'], sock: ['sock', 'burst'], umbrella: ['fish', 'burst'], fridge: ['fruit', 'burst'], robot: ['note', 'burst'], siurell: ['moustache', 'burst'], geganta: ['prawn', 'burst'] };
    let toyT = 0;
    function toy() {
      if (!now || Date.now() < toyT || turning) return;
      toyT = Date.now() + 1500;
      const el = now;
      el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
      api.after(3000, () => { if (Date.now() > toyT + 1400) el.classList.remove('go'); });
      const lead = here === 'dragon' ? 420 : 250;
      ({ dragon: () => { sound(900, 0, 0.05, 'square', 0.06); sound(220, 0.4, 0.3, 'sine', 0.2, 700); }, alien: () => [1047, 1319, 1568, 2093].forEach((f, i) => sound(f, i * 0.12, 0.5, 'sine', 0.08)), sock: () => [0, 1, 2, 3].forEach((i) => sound(160 + i * 50, i * 0.2, 0.1, 'triangle', 0.18)),
        umbrella: () => { sound(180, 0, 0.7, 'sine', 0.2, 420); sound(1200, 0.7, 0.4, 'sine', 0.08, 300); }, fridge: () => { sound(110, 0, 0.5, 'sawtooth', 0.05, 220); sound(1568, 0.4, 0.5, 'sine', 0.1); }, robot: () => [196, 247, 294, 392].forEach((f, i) => sound(f, i * 0.12, 0.2, 'square', 0.05)),
        siurell: () => [1568, 2093].forEach((f, i) => sound(f, i * 0.3, 0.32, 'sine', 0.12, f * 1.3)), geganta: () => [0, 1, 2].forEach((i) => { sound(523, i * 0.45, 0.9, 'sine', 0.13); sound(1318, i * 0.45, 0.6, 'sine', 0.05); }) })[here]();
      api.after(lead, () => throwBits(TOY[here], 11, [G.cx, G.front - (here === 'dragon' ? 190 : 130)]));
    }

    // ---------- Her finger ----------
    root.addEventListener('pointerdown', (ev) => {
      touched = Date.now();
      hand(false);
      const w = ev.target.closest('.reading-wait'), onBook = !w && (ev.target.closest('.reading-hit, .reading-who')), btn = w ? w.querySelector('.w-prize') : ev.target.closest('.w-prize');
      if (!w && !onBook) return;
      const mine = w && can(btn ? btn.dataset.prize : '') && !show, x0 = ev.clientX, y0 = ev.clientY;
      let far = false, dx = 0, dy = 0, v = 0, lx = x0, lt = ev.timeStamp;
      const mv = (q) => {
        dx = (q.clientX - x0) / G.k; dy = (q.clientY - y0) / G.k;
        if (q.timeStamp > lt) { v = v * 0.5 + (0.5 * (q.clientX - lx)) / (q.timeStamp - lt); lx = q.clientX; lt = q.timeStamp; }
        if (!far) {
          if (Math.hypot(dx, dy) < 9) return;
          if (w ? !mine : show || flipping || (turning && turning.id) || Math.abs(dx) < Math.abs(dy)) return;
          far = true;
          if (btn) { btn.dataset.moved = '1'; if (window.WorldLife) window.WorldLife.wake(btn); }
          if (w) { w.classList.add('held'); M.sounds.pop(); } else { M.sounds.flip(); begin(dx < 0 ? 1 : -1); }
        }
        if (w) { w.style.translate = `${dx}px ${dy}px`; book.classList.toggle('open', dy < -30); return; }
        const d = turning.dir > 0 ? -dx : dx, u = Math.max(0, Math.min(1, d / 190));
        lift(turning.dir > 0 ? u : 1 - u);
      };
      const up = (q) => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (!far) return;
        if (btn) setTimeout(() => { delete btn.dataset.moved; }, 60);
        dragged = Date.now();
        if (w) {
          const [x, y] = [parseFloat(w.style.left) + dx, parseFloat(w.style.top) + 40 + dy];
          if (q.type === 'pointerup' && (G.side ? x < G.cx + 160 && dx < -20 : y < G.front - 4)) { start(w); return; }
          const from = w.style.translate; w.style.translate = ''; w.classList.remove('held');
          anim(w, [{ translate: from }, { translate: '0 0' }], 260);
          return;
        }
        const u = turning.dir > 0 ? turning.t : 1 - turning.t, fast = v * -turning.dir > 0.35;
        settle(u > 0.36 || fast, 160 + 260 * (1 - u));
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    let dragged = 0;
    root.addEventListener('click', (ev) => {
      if (Date.now() - dragged < 80) return;
      const w = ev.target.closest('.reading-wait'), who = ev.target.closest('.reading-who'), h = ev.target.closest('.reading-house'), turn = ev.target.closest('.reading-corner'), btn = w ? w.querySelector('.w-prize') : ev.target.closest('.w-prize');
      if (h) { const id = h.dataset.house; if (id === here) { hopHouse(id); M.sounds.pop(); toy(); } else { hopHouse(id); goTo(id); } return; }
      if (turn) { if (!flipping) flip(Number(turn.dataset.d), 420); return; }
      if (w && btn && can(btn.dataset.prize)) { ev.stopPropagation(); start(w); return; }       // in it goes: its own trick comes at the end
      if (who && btn && can(btn.dataset.prize) && !turning) { const id = btn.dataset.prize; api.after(450, () => { if (who.isConnected && !show) power(id, who); }); return; }
      if (ev.target.closest('.reading-hit')) { if (show) more(); else toy(); }
    });

    // ---------- What to do, shown and not told ----------
    // Until her first mix, a finger takes somebody to the book again and again; it goes away as soon as she touches anything
    let pointing = null, jumper = null;
    const next1 = () => [...line.children].find((x) => can(x.querySelector('.w-prize').dataset.prize) && !seen(here, x.dataset.story));
    function hand(on) {
      if (!on) { if (pointing) { pointing.remove(); pointing = null; if (jumper) jumper.cancel(); jumper = null; } return; }
      const el = next1();
      if (!el || pointing || show || turning || flipping) return;
      const z = G.wait, x = parseFloat(el.style.left), y = parseFloat(el.style.top), X = G.cx, Y = G.front - 66, bend = G.side ? [(x + X) / 2, Math.min(y, Y) - 96] : [x + (X - x) * 0.45 + (Math.abs(X - x) < 9 ? 60 : 0), Y - 150], q = (t) => [0, 1].map((i) => (1 - t) ** 2 * [x, y + 4][i] + 2 * t * (1 - t) * bend[i] + t * t * [X, Y][i]);
      const [ax, ay] = q(0.9), turn = (Math.atan2(Y - ay, X - ax) * 180) / Math.PI, who = el.querySelector('.w-prize').dataset.prize, way = `M${x} ${y + 4} Q${bend[0]} ${bend[1]} ${ax} ${ay}`;
      pointing = document.createElement('div');
      pointing.className = 'reading-lead';
      pointing.innerHTML = `<svg width="${G.w}" height="${G.h}">${group(`<g class="reading-aim">${e(X, G.front - 34, 74, 24, 'rgba(255,243,166,.55)', 0) + `<ellipse cx="${X}" cy="${G.front - 34}" rx="74" ry="24" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="12 11"/>`}</g>` + `<path d="${way}" fill="none" stroke="${INK}" stroke-width="11" stroke-dasharray="1 17"/><path d="${way}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 17"/>` + g(`translate(${ax} ${ay}) rotate(${turn})`, p('M-12 -13 L24 0 L-12 13 L-4 0 Z', '#fff', 3.6)))}</svg><div class="reading-ghost">${W.pic('reading', who, Math.max(lv(who), 1))}</div>
        <div class="reading-hand"><svg viewBox="0 0 44 44" width="46" height="46">${group(p('M15 40 Q8 32 5 26 Q4 21 9 22 L14 26 V8 Q14 3 18 3 Q22 3 22 8 V18 Q38 18 39 26 Q40 34 35 41 Z', '#fff', 3.2) + l('M22 19 V24 M28 20 V25 M34 22 V26', INK, 2.4))}</svg></div>`;
      top.appendChild(pointing);
      const [, ghost, finger] = pointing.children, path = (dx, dy) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => { const [px, py] = q(t); return { transform: `translate(${(px + dx).toFixed(0)}px, ${(py + dy).toFixed(0)}px) scale(${(1 - t * 0.3).toFixed(2)})`, opacity: 1, offset: 0.22 + i * 0.12 }; }), one = (el1, dx, dy, off) => { const f = path(dx, dy), a0 = f[0].transform, a1 = f[5].transform; return { el: el1, f: [{ transform: a0, opacity: off }, { transform: a0, opacity: 1, offset: 0.14 }, ...f, { transform: a1, opacity: 0, offset: 0.92 }, { transform: a1, opacity: 0 }] }; };
      const both = [one(ghost, -z / 2, -4, 0), one(finger, 0, z * 0.34, 0)];
      if (calm) { ghost.remove(); finger.style.transform = `translate(${x}px, ${y + z * 0.4}px)`; return; }
      both.forEach((k) => k.el.animate(k.f, { duration: 2600, iterations: Infinity, easing: 'linear' }));
      jumper = inner(el).animate([{ transform: 'none' }, { transform: 'scale(1.14, .82)', offset: 0.05 }, { transform: 'translateY(-34%) scale(.94, 1.08)', offset: 0.14 }, { transform: 'scale(1.1, .88)', offset: 0.22 }, { transform: 'none', offset: 0.28 }, { transform: 'none' }], { duration: 2600, iterations: Infinity });
    }
    let told = false;
    api.every(700, () => { if (count() || !useful(here) || pointing || show || Date.now() - touched < 2400) return; hand(true); if (pointing && !told) { told = true; api.say(T.throw); } });
    api.every(3400, () => {
      if (show || turning || flipping || !count() || Date.now() - touched < 5200) return;
      if (fresh(here)) { const el = [...line.children].filter((x) => can(x.querySelector('.w-prize').dataset.prize) && !seen(here, x.dataset.story)); if (el.length) jump(inner(el[Math.floor(Math.random() * el.length)]), 0, 40); } else root.querySelectorAll('.reading-corner').forEach((x) => anim(x, [{ transform: 'none' }, { transform: 'scale(1.24) rotate(-8deg)' }, { transform: 'none' }], 700));
    });

    // ---------- Everything in its place ----------
    const corner = (d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'reading-corner'; b.dataset.d = d; b.setAttribute('aria-label', d > 0 ? '➡️' : '⬅️'); b.innerHTML = `<svg viewBox="0 0 52 48">${group(g(d > 0 ? '' : 'translate(52 0) scale(-1 1)', p('M50 6 Q30 10 10 44 L50 44 Z', 'rgba(42,31,92,.28)', 0) + p('M48 8 Q40 24 14 42 Q14 20 24 12 Q34 6 48 8 Z', '#fffaf0', 3.4) + l('M25 27 h13 M33 21 l6 6 l-6 6', COL.sock, 4.4)))}</svg>`; return b; };
    function build() {
      endShow(true); hand(false);
      cancelAnimationFrame(tween);
      turning = null; leafBox.innerHTML = ''; stands.innerHTML = ''; other = null; hit.dataset.turns = '';
      measure();
      drawFloor(here, here);
      now = place(here); stand(now, 1);
      houses(); drawLine();
      root.querySelectorAll('.reading-corner').forEach((x) => x.remove());
      [-1, 1].forEach((d) => { const b = corner(d); b.style.cssText = `left:${G.cx + (d > 0 ? 100 : -152)}px;top:${G.front - 40}px`; world.appendChild(b); });
    }
    build();
    let size = '', sizeT = 0;
    const watch = new ResizeObserver(() => { const q = `${stage.clientWidth}x${stage.clientHeight}`; if (q === size || !stage.clientWidth) return; const first = !size; size = q; if (first) return; clearTimeout(sizeT); sizeT = setTimeout(() => { if (!dead) build(); }, 120); });
    watch.observe(stage);
    const bring = (story) => { const i = slots.indexOf(story); return i >= 0 ? line.children[i] : come(0, story); };
    if (location.search.includes('fixture=1')) root.readingTest = { MIX: pairs, STORIES, goTo, mix: () => ({ ...mix }), here: () => here, start: (story) => start(bring(story)), power: (id) => { busy = 0; power(id, nowFolk().find((x) => x.querySelector(`[data-prize="${id}"]`))); } };
    return {
      arrive(id, level) {           // on its own page if the book is open there, and if not among those who wait
        endShow(true); hand(false);
        touched = Date.now() + 4000;                 // the finger waits until she has seen who has come
        const story = STORIES.find((x) => HOME[x].includes(id));
        if (story === here) { const b = now.querySelector(`[data-prize="${id}"]`); if (b) return api.paint(b); }
        turns[story] = Math.max(0, HOME[story].filter(can).indexOf(id));
        const el = come(Math.max(0, slots.indexOf(story)), story, 'still');   // the parcel measures where it is
        return el.querySelector('.w-prize');
      },
      destroy() { dead = true; watch.disconnect(); clearTimeout(sizeT); cancelAnimationFrame(tween); },
    };
  });
})();
