// La casa dels detectius: the detectives' corner on the island (docs/WORLD.md). The twenty animals of the town, each with the thing it
// likes best, and the three secret friends. Its scene, where they play hide and seek, is in detective-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const ink = '#3a3a5c', cream = '#fff4d8', white = '#fffdf5', pink = '#ff9db0', red = '#ff5f6d', sun = '#ffcc51', blue = '#73bdff', mint = '#50dbc5', violet = '#aa8bff', brown = '#a8683c', orange = '#ff9f45', green = '#7fd66f', dark = '#4a4052';
  const P = (d, f = 'none', w = 4, c = ink) => `<path d="${d}" fill="${f}"${w ? ` stroke="${c}" stroke-width="${w}"` : ''}/>`;
  const S = (d, c = ink, w = 4) => P(d, 'none', w, c);
  const C = (x, y, r, f, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${ink}" stroke-width="${w}"` : ''}/>`;
  const O = (x, y, a, b, f, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${w ? ` stroke="${ink}" stroke-width="${w}"` : ''}/>`;
  const R = (x, y, w, h, r, f, k = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${k ? ` stroke="${ink}" stroke-width="${k}"` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const two = (s) => s + G('translate(100 0) scale(-1 1)', s);                     // the same on the other side
  const svg = (s, box = '0 0 100 100') => `<svg viewBox="${box}"><g stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
  const star = (x, y, r, f, w = 3, n = 5) => P('M' + Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r * (n === 5 ? .5 : .66) : r; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', f, w);

  // ---------- The animals: the same as in the agency's cases, with a thicker line, to be told apart at 56 px ----------
  const HEAD = 'M19 39C19 19 33 11 50 11S81 19 81 39C83 57 67 64 50 64S17 57 19 39Z', FOX = 'M20 34Q22 13 50 13Q78 13 80 34L88 42L82 45L85 50Q76 61 60 64Q50 68 40 64Q24 61 15 50L18 45L12 42Z';
  const ears = {
    sharp: (f, i) => P('M20 34L13 3Q29 5 41 17Z', f) + P('M23 24L20 11Q28 12 33 17Z', i, 0),
    round: (f, i) => C(24, 17, 12, f) + C(24, 17, 6, i, 0),
    tall: (f, i) => P('M27 20C10 -22 38 -28 45 13Z', f) + P('M31 14C21 -12 35 -14 40 11Z', i, 0),
    soft: (f, i) => P('M30 20Q14 8 3 20Q6 35 24 34Z', f) + P('M23 27Q14 17 8 22Q12 31 23 27', i, 0),
    floppy: (f) => P('M33 15C15 2 4 26 9 47Q17 55 25 38Z', f),
  };
  const patch = (x, y, f, k = 1) => G(`rotate(-24 ${x} ${y})`, O(x, y, 9 * k, 11.5 * k, f, 0));
  // fur · ears · shape of the head · spots · its tail (on the left) · coat · what it holds
  const WHO = {
    fox: { fur: '#f17a3c', ear: ears.sharp('#aa4932', cream), shape: FOX, spots: two(P('M50 52Q34 32 16 44Q22 60 50 64Z', cream, 0)), tail: P('M34 88Q4 96 6 70Q10 58 20 66Q20 80 36 80Z', '#f17a3c') + P('M6 70Q10 58 20 66L17 74Q10 78 6 74Z', cream, 0), coat: violet },
    cat: { fur: '#f7c693', ear: ears.sharp('#f7c693', pink), spots: two(P('M19 40L31 42L20 46Z', '#c86643', 0)) + P('M44 12L50 25L56 12Z', '#c86643', 0), tail: S('M34 86Q8 90 14 66', ink, 11) + S('M34 86Q8 90 14 66', '#f7c693', 4.5), coat: '#58b7a8' },
    rabbit: { fur: white, ear: ears.tall(white, pink), coat: '#ff7fb0', teeth: 1 },
    bear: { fur: '#bd784c', ear: ears.round('#bd784c', '#854336'), muzzle: '#ffcd8b', coat: '#5b8def' },
    panda: { fur: white, ear: C(24, 17, 12, dark), spots: two(patch(36, 38, dark, 1.12)), light: 1, coat: '#ff8a5c' },
    tiger: { fur: '#ffac37', ear: ears.round(dark, cream), spots: two(P('M20 36L31 39L20 42ZM21 46L32 47L24 52Z', ink, 0)) + P('M44 11L50 24L56 11Z', ink, 0), tail: S('M34 86Q8 90 14 66', ink, 12) + S('M34 86Q8 90 14 66', '#ffac37', 5.5), coat: '#35a99a' },
    mouse: { fur: '#a69ab8', ear: C(20, 17, 16, '#a69ab8') + C(20, 17, 9, pink, 0), muzzle: '#f9e3d6', nose: red, tail: S('M34 90Q4 96 12 72', '#c98a9c', 4), coat: '#ffb03b' },
    dog: { fur: '#f3c98f', ear: ears.floppy('#8a4b32'), spots: patch(37, 37, '#a76246', 1.25), tongue: 1, tail: S('M34 86Q14 86 12 70', ink, 11) + S('M34 86Q14 86 12 70', '#f3c98f', 4.5), coat: '#5b8def' },
    koala: { fur: '#a8b8c5', ear: C(17, 26, 15, '#8e9eb1') + C(17, 26, 8, '#efe6db', 0), muzzle: '#d7e3e3', big: 1, coat: '#e46fa0' },
    frog: { fur: '#91cd66', shape: 'M15 43Q15 33 21 30C16 6 41 4 45 18H55C59 4 84 6 79 30Q85 33 85 43C84 70 16 70 15 43Z', spots: two(O(33, 27, 11, 12, '#ecfacf', 0)) + O(50, 52, 26, 9, '#e1e98b', 0), eyeY: 27, eyeX: 17, wide: 1, coat: violet },
    pig: { fur: '#ffacac', ear: ears.soft('#ffa3a7', '#e3788b'), snout: '#ff8389', coat: '#58b7a8' },
    monkey: { fur: '#9a573d', ear: ears.round('#a15a42', '#f8b777'), spots: two(O(39, 37, 14, 13, '#ffcf95', 0)) + O(50, 51, 21, 11, '#ffcf95', 0), bare: 1, tail: S('M34 88Q6 98 6 78Q8 66 18 72', ink, 10) + S('M34 88Q6 98 6 78Q8 66 18 72', '#9a573d', 3.6), coat: '#ff6f61' },
    wolf: { fur: '#8392ac', ear: ears.sharp('#657190', '#f5c1a6'), shape: FOX, spots: two(P('M50 52Q34 32 16 44Q22 60 50 64Z', cream, 0)) + P('M38 15Q50 10 62 15L50 38Z', '#5d6e8e', 0), tail: P('M34 88Q4 96 6 70Q10 58 20 66Q20 80 36 80Z', '#8392ac'), coat: '#d9534f' },
    deer: { fur: '#d88450', ear: ears.soft('#d88450', cream), spots: two(C(42, 20, 2.6, cream, 0)) + C(50, 25, 2.6, cream, 0), over: 1, coat: '#4fae68' },
    raccoon: { fur: '#93959c', ear: ears.sharp('#93959c', dark), shape: FOX, light: 1, spots: two(P('M15 40Q32 24 49 36V47Q32 54 22 50Z', '#463d52', 0)), tail: P('M34 90Q2 98 4 72Q8 58 20 66Q20 82 36 82Z', '#93959c') + S('M7 66L19 71M6 80L20 78', dark, 5), coat: '#ffc23d' },
    cow: { fur: white, ear: P('M27 22Q18 10 26 0Q30 12 42 14Z', '#fcc46b') + ears.soft(dark, pink), spots: patch(36, 36, '#574053', 1.3) + P('M58 13Q76 16 78 30Q58 30 58 13Z', '#574053', 0), snout: '#ffb9ab', light: 1, coat: '#5b8def' },
    seal: { fur: '#cfdde6', spots: two(C(28, 28, 2.6, '#9bafbf', 0) + C(33, 22, 2, '#9bafbf', 0)), muzzle: white, tail: P('M34 86Q12 84 4 94Q16 100 36 94Z', '#cfdde6'), coat: '#ff7fb0' },
    otter: { fur: '#925138', ear: C(20, 26, 8, '#774138'), spots: O(50, 51, 26, 12, '#ffdfae', 0), bare: 1, tail: P('M34 86Q10 84 3 96Q20 100 38 94Z', '#925138'), coat: mint },
    lion: { fur: '#ffcb6b', back: Array.from({ length: 11 }, (_, i) => { const a = i * Math.PI * 2 / 11 - Math.PI / 2; return C((50 + 32 * Math.cos(a)).toFixed(1), (37 + 28 * Math.sin(a)).toFixed(1), 11.5, '#d9622f'); }).join('') + O(50, 38, 34, 30, '#d9622f', 0), shape: 'M50 14C86 14 84 63 50 63S14 14 50 14Z', coat: '#6f7be0' },
    hedgehog: { fur: '#efbe89', back: P('M20 60L4 52L12 44L2 34L14 30L8 16L22 17L25 2L38 9L46 -3L55 8L67 -1L72 13L87 9L85 23L98 27L89 37L99 46L86 51L92 62Z', '#885040'), shape: 'M22 40C22 22 34 17 50 17S78 22 78 40C80 58 65 64 50 64S20 58 22 40Z', spots: two(O(37, 39, 12, 12, '#ffe2b7', 0)), coat: '#c06be0' },
  };
  function head(a, on) {
    const y = a.eyeY || 37, x = a.eyeX ? 50 - a.eyeX : 37, wide = a.wide || a.snout;
    const eye = O(x, y, 4.6, 5.6, ink, 0) + (a.light ? `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="6.6" fill="none" stroke="${cream}" stroke-width="2"/>` : '') + C(x - 1.4, y - 2, 1.9, '#fff', 0);
    const mouth = on ? P('M42 53H58Q57 62 50 62T42 53Z', '#a8324f', 3) : S(wide ? 'M36 54Q50 64 64 54' : 'M42 53Q46 58 50 53Q54 58 58 53', ink, 3);
    return (a.back || '') + (a.ear ? two(a.ear) : '') + (a.over ? two(S('M36 14Q25 2 30 -11M27 0L15 -6M30 -3L39 -11', ink, 8) + S('M36 14Q25 2 30 -11M27 0L15 -6M30 -3L39 -11', '#b97a4e', 3)) : '') + P(a.shape || HEAD, a.fur) + (a.spots || '')
      + two(O(25, 47, 5, 3, '#ff7b7366', 0)) + (a.bare || a.wide || a.snout || a.shape === FOX ? '' : O(50, 51, 14, 8, a.muzzle || cream, 0))
      + (a.snout ? O(50, 50, 12, 8, a.snout, 3) + two(O(45.5, 50, 1.8, 2.8, '#7c3d53', 0)) + (on ? P('M43 59H57Q56 66 50 66T43 59Z', '#a8324f', 3) : S('M43 61Q50 65 57 61', ink, 3)) : (a.tongue && !on ? P('M46 55H55Q55 65 50 65T46 55Z', '#ff8186', 2.4) : '') + mouth + (a.wide ? '' : O(50, 47, a.big ? 5.5 : 5, a.big ? 7.5 : 3.6, a.nose || ink, 0)))
      + (a.teeth ? R(46.5, 53, 7, 6.5, 1.4, '#fff', 2) : '') + eye + G('translate(100 0) scale(-1 1)', eye);
  }
  const sock = (x, y, c, r = 0) => G(`translate(${x} ${y}) rotate(${r})`, P('M-4 0H5V10Q12 11 11 16Q10 19 3 19H-1Q-5 18 -4 12Z', c, 2.6) + S('M-3 5H4', '#fff', 2.4));
  // What each one carries, on the right. on: from two stars
  const HAS = {
    fox: () => R(68, 78, 20, 14, 4, blue) + P('M77 80Q70 52 92 36Q102 58 82 80Z', '#8fe0ff') + S('M78 82L90 48', ink, 2.6),
    cat: () => P('M62 66Q80 60 99 66Q94 77 99 90Q80 86 63 90Q68 77 62 66Z', '#c9b8ff') + S('M70 73Q80 70 90 73', '#fff', 3),
    rabbit: () => P('M70 86L66 50Q82 44 99 50L95 86Q82 91 70 86Z', dark) + P('M69 74Q82 79 96 74L95 85Q82 90 70 85Z', red, 0) + O(82, 87, 22, 6, dark),
    bear: () => S('M78 76L68 94', ink, 9) + S('M78 76L68 94', brown, 3.6) + C(85, 62, 14, '#d5f4ff') + S('M78 58Q81 53 86 53', '#fff', 3.4),
    panda: (on) => R(64, 64, 36, 25, 5, '#5a6fd0') + R(72, 57, 14, 9, 2, '#5a6fd0') + C(82, 77, 9, '#d5f4ff') + C(82, 77, 3.4, ink, 0) + (on ? star(97, 58, 9, '#fff', 2.4, 6) : C(94, 69, 2, sun, 0)),
    tiger: () => S('M76 92V66', ink, 7) + S('M76 92V66', pink, 2.6) + C(76, 58, 9, '#d5f4ff') + G('rotate(14 93 44)', R(86, 37, 14, 14, 2, '#bfeaff', 3)) + G('rotate(-10 95 68)', R(90, 63, 10, 10, 2, '#ffd3ea', 3)),
    mouse: () => S('M84 62V92M84 82H94M84 90H92', ink, 10) + S('M84 62V92M84 82H94M84 90H92', mint, 4) + C(84, 54, 11, mint) + C(84, 54, 4, white, 3),
    dog: () => G('rotate(-24 84 74)', P('M72 70Q64 70 65 64Q67 57 74 62H94Q101 57 103 64Q104 70 96 71Q104 74 102 80Q99 85 94 79H74Q67 85 65 79Q64 73 72 70Z', white)),
    koala: () => P('M64 90H98Q102 80 96 74L93 82H76Q64 82 64 90Z', '#ffe0a3') + S('M96 74L93 66M96 74L101 67', ink, 3) + C(80, 74, 13, '#ff7fb0') + S('M80 74Q84 70 86 75T79 81T73 73T81 66', ink, 2.8),
    frog: () => S('M62 76Q70 92 80 84', sun, 3.4) + R(80, 50, 9, 9, 3, red, 3) + C(84, 70, 14.5, red) + C(84, 70, 9.5, white, 0) + S('M84 70V63M84 70L89 73', ink, 3),
    pig: () => G('rotate(8 82 74)', P('M62 60L81 65L101 60V88L81 93L62 88Z', white) + S('M81 65V92M67 69L76 71M67 77L76 79M86 71L96 69', ink, 2.6) + P('M86 77L96 75V83L86 85Z', red, 0)),
    monkey: () => P('M70 58Q70 90 100 82Q86 76 82 54Q78 48 72 51Z', '#ffe14d') + S('M76 52L74 45', '#7a5a2c', 5),
    wolf: () => P('M62 62L76 56L88 62L101 56V86L88 92L76 86L62 92Z', '#ffe3a8') + S('M68 80Q74 70 80 76', '#d98f4e', 3) + S('M86 68L95 78M95 68L86 78', red, 4),
    deer: () => sock(14, -6, red, 8) + sock(29, -11, blue, -4) + sock(71, -11, mint, 4) + sock(86, -6, '#ffb03b', -8),
    raccoon: () => S('M84 78V22', ink, 6) + P('M57 26Q60 -1 84 -1T111 26Q102 20 93 26Q84 20 75 26Q66 20 57 26Z', red) + P('M75 26Q74 8 84 -1Q94 8 93 26Q84 20 75 26Z', white, 3) + S('M84 78Q84 86 76 84', ink, 5),
    cow: () => P('M62 66L103 50L90 90L81 78Z', white) + P('M103 50L81 78L77 91L73 72Z', '#cfe6f5', 3) + S('M103 50L73 71', ink, 3),
    seal: () => S('M84 78V94', ink, 11) + S('M84 78V94', pink, 5) + O(84, 62, 14, 18, pink) + O(84, 62, 8.5, 12, '#d5f4ff', 0) + S('M81 55L87 51', '#fff', 3),
    otter: (on) => P('M27 72V88Q50 98 73 88V72Z', red) + S('M28 74L38 91L50 77L62 91L72 74', white, 3) + O(50, 72, 23, 8, white) + S(on ? 'M20 52L38 69M80 52L62 69' : 'M22 66L42 71M78 66L58 71', ink, 7) + S(on ? 'M20 52L38 69M80 52L62 69' : 'M22 66L42 71M78 66L58 71', sun, 2.6),
    lion: () => S('M85 66V94', ink, 8) + S('M85 66V94', '#4fae68', 3.4) + Array.from({ length: 8 }, (_, i) => G(`rotate(${i * 45} 85 60)`, O(85, 47, 5, 8, '#fff07a', 3))).join('') + C(85, 60, 7.5, '#8a5a3c'),
    hedgehog: (on) => S('M72 90L88 62', ink, 9) + S('M72 90L88 62', white, 3.4) + star(91, 54, on ? 14 : 11, '#8fe0ff', 3.4),
  };
  const animal = (id) => (level) => {
    const a = WHO[id], on = level >= 2, held = id === 'otter';
    return svg((a.tail || '') + two(O(38, 94, 9, 5.5, a.fur)) + P('M31 68Q50 58 69 68L75 89Q50 97 25 89Z', a.coat) + (held ? '' : P('M41 65H59L50 77Z', cream, 0)) + (on && !held ? star(38, 80, 6.5, '#fff', 2.2) : '')
      + (held ? '' : two(C(25, 76, 6.5, a.fur))) + head(a, on) + HAS[id](on) + (held ? two(C(25, 74, 6, a.fur)) : id === 'deer' ? '' : C(74, 78, 6, a.fur)));
  };
  // The three secret friends (games/detective/friends.js draws them for the theatre)
  const smile = (x, y, on, k = 1) => two(O(x, y, 4.6 * k, 5.6 * k, ink, 0) + C(x - 1.4, y - 2, 1.9 * k, '#fff', 0) + O(x - 10, y + 10, 5, 3, '#ff7b7380', 0)) + (on ? P(`M42 ${y + 9}H58Q57 ${y + 19} 50 ${y + 19}T42 ${y + 9}Z`, '#a8324f', 3) : S(`M42 ${y + 10}Q50 ${y + 17} 58 ${y + 10}`, ink, 3));
  const FRIEND = {
    bru: (l) => svg(two(O(35, 95, 13, 6, '#ff7bac')) + P('M12 92Q8 56 50 54Q92 56 88 92Z', '#8a6bd1') + star(50, 86, 6, sun, 2.6) + two(C(11, 78, 8, '#f3bd8f')) + P('M20 34Q20 10 50 10T80 34Q80 60 50 60T20 34Z', '#f3bd8f') + P('M20 44Q18 78 50 80Q82 78 80 44Q72 52 64 47Q50 42 36 47Q28 52 20 44Z', '#b0682f') + O(50, 40, 7, 5, '#e8a070', 3) + smile(37, 31, l > 1)
      + P('M19 24Q18 -6 50 -6T81 24Q50 12 19 24Z', '#4a78d8') + P('M15 27Q50 10 85 27L84 34Q50 18 16 34Z', white, 3.4) + C(50, -7, 7, white) + S('M86 88L99 54', ink, 7) + S('M86 88L99 54', '#e8eef5', 3) + S('M98 56Q108 76 92 92T70 90', red, 3)),
    guspira: (l) => svg(S('M38 74V90M62 74V90', ink, 9) + S('M38 74V90M62 74V90', pink, 4) + two(O(36, 94, 8, 5, '#6b4a86')) + S('M20 50L6 60M80 50L94 38', ink, 10) + S('M20 50L6 60M80 50L94 38', pink, 4.6) + star(50, 44, 44, '#ff9dc8', 4.4, 6) + C(6, 62, 8, '#4fbf78') + C(94, 36, 8, '#4fbf78') + smile(38, 42, l > 1) + P('M30 60Q50 70 70 60L72 68Q50 79 28 68Z', '#4fbf78', 3.4) + (l > 1 ? star(14, 14, 7, '#fff', 2.4, 4) + star(86, 10, 6, '#fff', 2.4, 4) : '')),
    gota: (l) => svg(P('M68 88Q98 92 94 66Q102 54 90 54Q82 60 86 66Q84 76 72 74Z', '#4fc79a') + two(P('M26 28L3 10L13 30L4 42L22 42Z', '#ff9d6b')) + P('M28 58Q22 94 36 95H64Q78 94 72 58Z', '#4fc79a') + P('M38 66Q36 90 50 91T62 66Z', '#e8fbff', 3) + S('M38 75H62M38 83H62', '#a9dcec', 3) + two(O(34, 95, 10, 5, '#4fc79a')) + P('M20 33Q20 8 50 8T80 33Q80 58 50 58T20 33Z', '#4fc79a') + P('M42 10Q43 -4 50 -5Q57 -4 58 10Z', '#ff9d6b') + O(50, 47, 18, 8, '#d9f6ff', 0) + smile(37, 31, l > 1)
      + P('M50 60Q61 62 59 70L50 76L41 70Q39 62 50 60Z', '#ffd0e0', 3) + (l > 1 ? P('M88 34Q96 44 88 48Q80 44 88 34Z', '#8fd3ff', 3) + P('M12 60Q18 68 12 71Q6 68 12 60Z', '#8fd3ff', 3) : '')),
  };

  // ---------- Their tricks ----------
  const N = W.note, bits = (el, signs, n, o) => W.bits(el, signs, n, o);
  const at = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${a}deg) scale(${sx}, ${sy})` }), rest = at(0, 0);
  const run = (el, frames, ms, origin = '50% 95%') => {
    if (M.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = origin;
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((ok) => { a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 300); });
  };
  const beats = (n, gap, fn) => { for (let i = 0; i < n; i++) fn(i, i * gap); };
  const tune = (list, gap, type, vol, dur = .2) => list.forEach((f, i) => f && N(f, i * gap, dur, type, vol));
  const gone = (x) => ({ opacity: x });
  const TRICK = {
    fox(el) { N(900, 0, .6, 'sine', .1, 200); N(200, 1, .4, 'sine', .12, 900); bits(el, ['💧', '✨'], 6); return run(el, [rest, { ...at(0, 0, 0, 1.06), ...gone(1) }, { ...rest, ...gone(.08), offset: .35 }, { ...rest, ...gone(.08), offset: .68 }, { ...at(0, -12, 0, 1.12), ...gone(1) }, rest], 1500); },        // invisible ink
    cat(el) { N(110, 0, .7, 'sawtooth', .05, 80); N(170, .75, .6, 'sine', .08, 90); bits(el, ['z', 'z', 'Z'], 4, { up: true, y: 0, each: 260, color: '#6b5bd6' }); return run(el, [rest, at(0, 0, 14, 1.04, .95), at(0, 0, 17, 1.02, .98), at(0, 0, 14, 1.05, .93), at(0, -26, 0, .94, 1.1), rest], 1800); },
    rabbit(el) { tune([1047, 1319, 1568, 1319, 2093], .15, 'sine', .11, .16); bits(el, ['🎩', '✨', '🌸'], 6, { up: true, y: .3 }); return run(el, [rest, at(0, 6, 0, 1.2, .5), at(0, -60, 0, .9, 1.15), at(0, 0, 0, 1.14, .84), at(0, -20), rest], 1200); },
    bear(el) { beats(5, .22, (i, t) => N(392 + i * 65, t, .12, 'triangle', .16)); bits(el, ['🔎', '❓', '❗'], 5, { up: true, y: 0 }); return run(el, [rest, at(-12, 0, -10), at(-12, 4, -10, 1.05), at(12, 0, 10), at(12, 4, 10, 1.05), at(0, -18, 0, 1.1), rest], 1500); },
    panda(el) { N(2200, 0, .06, 'square', .08); N(140, .08, .2, 'square', .07); N(2200, .6, .06, 'square', .08); bits(el, ['📸', '⚡'], 6); return run(el, [rest, at(0, 0, 0, 1.18, 1.18), at(0, 0, 0, .96), at(0, 0, 10), at(0, 0, 10, 1.2), rest], 1100); },
    tiger(el) { beats(6, .15, (i, t) => N(500 + (i * 170) % 500, t, .14, 'sine', .11, 900 + i * 90)); bits(el, ['🟦', '🟪', '🟩', '🫧'], 9, { up: true, y: .1 }); return run(el, [rest, at(0, 0, -8, 1.08, .95), at(0, -10, 8, .96, 1.06), at(0, 0, -8, 1.08, .95), at(0, -14), rest], 1300); },
    mouse(el) { beats(4, .13, (i, t) => N(1200 + (i % 2) * 300, t, .06, 'square', .06)); N(300, .62, .3, 'triangle', .15, 900); bits(el, ['🗝️', '🔵', '🔴', '🟡'], 7); return run(el, [rest, at(0, 0, 0, .7), at(-22, 0, -8, .7), at(22, 0, 8, .7), at(0, -20, 0, 1.15), rest], 1200); },
    dog(el) { beats(3, .42, (i, t) => N(420, t, .1, 'triangle', .2, 900)); bits(el, ['hip!'], 3, { up: true, y: 0, each: 400, color: '#e0563f' }); return run(el, [rest, { ...at(0, -34, 5), offset: .1 }, { ...rest, offset: .22 }, { ...at(0, -34, -5), offset: .42 }, { ...rest, offset: .54 }, { ...at(0, -46, 8), offset: .76 }, rest], 1300); },                                     // hiccups
    koala(el) { N(180, 0, .9, 'triangle', .12, 240); N(500, .95, .35, 'sawtooth', .05, 1600); bits(el, ['🐌', '⚡'], 5, { y: .7 }); return run(el, [rest, { ...at(-14, 0, -3), offset: .5 }, { ...at(80, 0, 14, 1.2, .8), offset: .66 }, { ...at(-70, 0, 10), offset: .8 }, rest], 1700); },
    frog(el) { beats(6, .2, (i, t) => N(i % 2 ? 900 : 1200, t, .05, 'square', .07)); N(120, 1.25, .25, 'sawtooth', .08, 90); return run(el, [rest, at(0, 0, 14), at(0, 0, -14), at(0, 0, 14), at(0, 0, -14), at(0, 0, 14), at(0, -52, 0, .92, 1.14), at(0, 0, 0, 1.18, .8), rest], 1700, '50% 5%'); },
    pig(el) { tune([523, 659, 784, 1047], .16, 'triangle', .14); bits(el, ['📖', '🐉', '👑', '🚀'], 8, { up: true, y: .4 }); return run(el, [rest, at(0, 4, 0, 1.12, .88), at(0, -8, -8, 1.04), at(0, -8, 8, 1.04), at(0, -24, 0, 1.12), rest], 1300); },
    monkey(el) { tune([392, 494, 587, 784, 587, 988], .13, 'square', .05, .12); bits(el, ['🍌', 'miau!', 'hola!', 'hello!'], 4, { up: true, y: 0, each: 200, color: '#9a573d' }); return run(el, [rest, at(-20, -30, -40), at(20, -30, 40), at(0, -46, 180), at(0, -30, 360), at(0, 0, 360, 1.12, .86), at(0, 0, 360)], 1500, '50% 40%'); },
    wolf(el) { N(300, 0, 1.2, 'sine', .13, 620); N(620, 1.1, .5, 'sine', .1, 300); bits(el, ['🏝️', '❌', '💎'], 6); return run(el, [rest, at(0, -4, -16, 1.02, 1.06), at(0, -8, -18, 1.02, 1.1), at(0, -8, -18, 1.02, 1.1), at(0, -12, 8), rest], 1700); },
    deer(el) { tune([659, 0, 784, 0, 880, 988], .11, 'triangle', .14); bits(el, ['🧦'], 8, { fall: 50, y: 0 }); return run(el, [rest, at(0, 0, -14), at(0, 0, 14), at(0, 0, -14), at(0, 0, 14), at(0, -26), rest], 1200); },
    raccoon(el) { tune([784, 988, 880, 1175, 1047], .2, 'sine', .11, .26); bits(el, ['💧', '♪', '☔'], 9, { fall: 70, y: 0 }); return run(el, [rest, at(0, -30, -6), at(-10, -58, 8), at(10, -54, -8), at(-6, -26, 6), rest], 1700); },
    cow(el) { N(150, 0, .6, 'sawtooth', .05, 120); N(700, .5, .9, 'sine', .08, 1500); bits(el, ['✈️', '🛩️'], 4, { up: true, y: .3 }); return run(el, [rest, at(-14, 0, -12), at(14, -10, 14), at(0, -46, 200, .95), at(0, 0, 360, 1.1, .88), at(0, 0, 360)], 1500, '50% 55%'); },
    seal(el) { N(500, 0, .25, 'triangle', .15, 1300); N(500, .55, .25, 'triangle', .15, 1500); bits(el, ['😮', '😜', '😱'], 5, { up: true, y: 0 }); return run(el, [rest, at(0, 0, 0, .72, 1.3), at(0, 0, 0, 1.36, .7), at(0, 0, 0, .72, 1.3), at(0, 0, -16, 1.1), rest], 1300); },
    otter(el) { [0, .16, .32, .4, .48, .72, .8, .88, .96].forEach((t, i) => N(i % 3 ? 160 : 90, t, .12, 'triangle', .26, 60)); bits(el, ['🥁', '💥'], 6); return run(el, [rest, ...Array.from({ length: 7 }, (_, i) => at(0, i % 2 ? 0 : -9, i % 2 ? 5 : -5, i % 2 ? 1.05 : .98, i % 2 ? .94 : 1.04)), rest], 1200); },
    lion(el) { N(90, .3, .8, 'sawtooth', .1, 60); tune([523, 659, 784], .12, 'sine', .1); bits(el, ['☁️', '🌻', '☀️'], 7, { up: true, y: 0 }); return run(el, [rest, at(0, 6, 0, .92, .86), at(0, -4, 0, 1.3, 1.28), at(0, -4, 5, 1.32, 1.28), at(0, -4, -5, 1.3), rest], 1400); },
    hedgehog(el) { tune([523, 784, 1047, 1568], .09, 'sine', .12); N(1568, .8, .5, 'sine', .1, 400); bits(el, ['✨', '🌵', '🪄'], 8); return run(el, [rest, at(0, 0, 0, 1.1), { ...at(0, 10, 0, .04), offset: .3 }, { ...at(0, 10, 0, .04), offset: .6 }, at(0, -24, 360, 1.12), at(0, 0, 360)], 1500, '50% 60%'); },
    bru(el) { beats(4, .3, (i, t) => N(70, t, .24, 'sine', .32, 45)); bits(el, ['🧵', '🧦', '💜'], 7); return run(el, [rest, at(0, 0, 0, 1.24), at(-6, -4, -5, 1.24), at(6, 0, 5, 1.24), at(-6, -4, -5, 1.24), at(0, 0, 0, 1.24), rest], 1500); },
    guspira(el) { [784, 988, 1175, 1568, 1976].forEach((f, i) => N(f, i * .11, .6, 'sine', .09)); bits(el, ['✨', '⭐', '💫'], 10); return run(el, [rest, at(-10, -50, -30, 1.08), at(14, -80, 160, 1.12), at(0, -50, 330, 1.16), at(0, 0, 360)], 1600, '50% 50%'); },
    gota(el) { beats(5, .16, (i, t) => N(600 + i * 160, t, .14, 'sine', .12, 1000 + i * 200)); bits(el, ['💧', '🫧', '💦'], 10, { up: true, y: 0, fall: 60 }); return run(el, [rest, at(0, 8, 0, 1.2, .72), at(0, -38, 0, .9, 1.16), at(0, 0, 0, 1.18, .82), at(0, -10), rest], 1200); },
  };

  // In the order they arrive. Never rename an id: it is what is saved (and before, in games.js, lists the animals in the order of the cases)
  const n = (name, ca, es, en) => L(`${name} i ${ca}`, `${name} y ${es}`, `${name} and ${en}`);
  const prizes = [
    ['fox', n('Pip', 'la tinta invisible', 'la tinta invisible', 'the invisible ink'), ['walks', 'plays']],
    ['panda', n('Roo', 'la càmera', 'la cámara', 'the camera'), ['walks', 'glows']],
    ['dog', n('Teo', "l'os", 'el hueso', 'the bone'), ['walks', 'runs', 'plays']],
    ['deer', n('Ot', 'els mitjons', 'los calcetines', 'the socks'), ['walks', 'dances']],
    ['rabbit', n('Bean', 'el capell de màgia', 'el sombrero de mago', 'the magic hat'), ['walks', 'runs']],
    ['frog', n('Tic', 'el rellotge', 'el reloj', 'the watch'), ['walks', 'plays']],
    ['cat', n('Mochi', 'el coixí', 'la almohada', 'the pillow'), ['walks', 'sleeps']],
    ['tiger', n('Coco', 'les bombolles quadrades', 'las burbujas cuadradas', 'the square bubbles'), ['walks', 'plays']],
    ['lion', n('Sol', 'el gira-sol', 'el girasol', 'the sunflower'), ['walks', 'strong']],
    ['hedgehog', n('Toto', 'la vareta màgica', 'la varita mágica', 'the magic wand'), ['walks', 'rolls']],
    ['monkey', n('Max', 'el plàtan', 'el plátano', 'the banana'), ['walks', 'dances']],
    ['mouse', n('Lila', 'la clau', 'la llave', 'the key'), ['walks', 'runs']],
    ['cow', n('Nil', "l'avió de paper", 'el avión de papel', 'the paper plane'), ['walks', 'strong']],
    ['koala', n('Nina', 'el caragol', 'el caracol', 'the snail'), ['walks', 'sleeps']],
    ['pig', n('Uma', 'el diari', 'el periódico', 'the newspaper'), ['walks', 'sings']],
    ['otter', n('Bongo', 'el tambor', 'el tambor', 'the drum'), ['walks', 'dances']],
    ['wolf', n('Kiki', 'el mapa', 'el mapa', 'the map'), ['walks', 'sings']],
    ['seal', n('Mimi', 'el mirall', 'el espejo', 'the mirror'), ['swims', 'plays']],
    ['raccoon', n('Pepa', 'el paraigua', 'el paraguas', 'the umbrella'), ['walks', 'sings']],
    ['bear', n('Dot', 'la lupa', 'la lupa', 'the magnifying glass'), ['walks', 'strong']],
    ['bru', L('En Bru, el gegant', 'Bru, el gigante', 'Bru the giant'), ['walks', 'strong']],
    ['guspira', L("Na Guspira, l'estrella", 'Chispa, la estrella', 'Sparkle the star'), ['flies', 'glows']],
    ['gota', L("Na Gota, la dragona d'aigua", 'Gota, la dragona de agua', 'Drip the water dragon'), ['swims', 'dances']],
  ].map(([id, name, traits]) => ({ id, name, traits, trick: TRICK[id], draw: FRIEND[id] || animal(id) }));

  // ---------- The house on the land: a stall, an office, a house with a slide, and at last the tower whose light draws a paw on a cloud ----------
  const mine = (k) => { const lv = (W.levels && W.levels('detective')) || {}; return [...prizes].sort((a, b) => !!lv[b.id] - !!lv[a.id]).slice(0, k); };
  const stand = (z, x, y, w) => z.draw(1).replace('<svg ', `<svg x="${x}" y="${y - w}" width="${w}" height="${w}" overflow="visible" `);
  function landmark({ have, total, gold }) {
    const all = have >= total, tall = have >= 12, big = have >= 6, wall = '#ffe3b0', roof = '#5b4b9a', k = 3;
    const ground = '<ellipse cx="85" cy="137" rx="80" ry="8" fill="#b9966b"/>', lens = (x, y, q) => S(`M${x + q * .7} ${y + q * .7}L${x + q * 1.7} ${y + q * 1.7}`, ink, q * .75) + C(x, y, q, '#c8f0ff', k + .5) + S(`M${x - q * .45} ${y - q * .1}Q${x - q * .3} ${y - q * .5} ${x + q * .1} ${y - q * .5}`, '#fff', 2.4);
    const win = (x, y, w, h, on) => R(x, y, w, h, 3, on ? '#ffe27a' : '#8fc7ea', k), at = (z, x, y, w) => (z ? stand(z, x, y, w) : '');
    const g = (s) => `<svg viewBox="0 0 170 146">${ground}<g stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`, who = mine(Math.min(have, tall ? 6 : 3));
    if (!big) return g(S('M52 134V62M118 134V62', ink, 6) + R(48, 92, 74, 42, 3, wall, k) + R(56, 66, 58, 26, 0, '#6b4a3c', k) + at(who[0], 57, 92, 26) + at(who[1], 86, 92, 26) + P('M40 66L50 42H120L130 66Z', roof, k) + S('M63 43L57 65M85 42V65M107 43L113 65', '#fff8e6', 3) + R(42, 90, 86, 7, 2, brown, k) + S('M85 42V32', ink, 4) + lens(83, 20, 11) + P('M62 106H108V124H62Z', '#fff8e6', k) + S('M70 115H100', '#d9a05e', 4));
    const paw = [[14, 14], [20, 9.5], [27, 9.5], [33, 14]].map(([x, y]) => C(x, y, 2.9, roof, 0)).join('') + O(23.5, 20, 6.5, 5, roof, 0);
    const beam = all ? P('M92 24L30 2L24 30Z', '#fff3a8', 0) + P('M10 29Q1 28 2 19Q3 11 11 11Q14 1 24 3Q34 -1 38 9Q47 9 47 19Q47 29 37 29Z', '#fff', k) + paw : '';
    const body = tall
      ? R(34, 40, 84, 94, 3, wall, k) + S('M34 72H118M34 103H118', ink, k) + win(41, 47, 32, 24, 1) + win(80, 47, 32, 24, 1) + win(41, 78, 32, 24, 1) + win(80, 78, 32, 24, 0) + at(who[0], 45, 71, 24) + at(who[1], 84, 71, 24) + at(who[2], 45, 102, 24) + at(who[3], 84, 102, 24) + (all ? '' : P('M26 42L46 20H106L126 42Z', roof, k) + lens(74, 10, 9))
        + S('M118 58C160 62 120 92 146 100Q160 106 160 130', ink, 14) + S('M118 58C160 62 120 92 146 100Q160 106 160 130', red, 8)
        + (all ? R(30, 34, 92, 9, 3, roof, k) + S('M34 34V24H118V34M55 34V24M76 34V24', ink, k) + R(82, 13, 26, 21, 3, wall, k) + P('M78 15L95 2L112 15Z', roof, k) + G('rotate(18 90 24)', R(78, 18, 17, 12, 3, gold ? '#ffd23f' : '#8fa3c8', k)) : '')
      : R(42, 62, 86, 72, 3, wall, k) + P('M32 64L54 36H116L138 64Z', roof, k) + win(50, 72, 34, 26, 1) + at(who[0], 54, 98, 26) + win(92, 72, 28, 26, 0) + lens(82, 24, 10);
    const door = P('M72 134V116Q72 107 81 107H91Q100 107 100 116V134Z', '#c0563f', k) + C(94, 121, 1.8, sun, 0) + R(all || tall ? 43 : 50, 110, 22, 15, 2, '#fff8e6', k) + S(all || tall ? 'M48 117H60' : 'M55 117H67', '#d9a05e', 3);
    return g(beam + body + door);
  }

  W.add({
    id: 'detective', name: L('La casa dels detectius', 'La casa de los detectives', "The Detectives' House"), landmark, prizes, mount: 'scene',
    own: { ink, P, S, C, O, R, G, star, svg, WHO, head, prizes }, ground: ['#7fbf6a', '#28533f'],
    spots: { up: [[37, 17.5], [63, 17.5], [75, 98]], side: [[83, 36], [94.5, 36], [50, 96]] }, lamps: [],
  });
})();
