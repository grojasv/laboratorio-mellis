// El templet de la plaça: the corner of Pop, pam, pum! on L'illa de les Mellis (docs/WORLD.md).
// Twelve animal musicians with bold silhouettes, their instruments, and the growing village bandstand landmark.
// The interactive bandstand scene, shared Web Audio harmony engine, crowd dances and street parade live in pop-pam-pum-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  const INK = '#3a3a5c';
  const P = (d, fill = 'none', w = 4, c = INK) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
  const C = (x, y, r, fill, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const E = (x, y, rx, ry, fill, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const R = (x, y, w, h, rx, fill, sw = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
  const star = (x, y, r, fill, sw = 2.2) => P('M' + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.46 : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join('L') + 'Z', fill, sw);
  const note = (x, y, fill, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})">${P('M4 0V-14L14 -17V-9L4 -6', 'none', 3.4)}${E(0, 0, 5.5, 4, fill, 2.8)}</g>`;
  const svg = (body) => `<svg viewBox="0 0 100 100">${body}</svg>`;

  const eyes = (x1, x2, y, r = 4.2) => C(x1, y, r, INK, 0) + C(x1 + 1.4, y - 1.4, r * 0.36, '#fff', 0)
    + C(x2, y, r, INK, 0) + C(x2 + 1.4, y - 1.4, r * 0.36, '#fff', 0);
  const cheeks = (x1, x2, y, r = 3.2) => C(x1, y, r, '#ff8fb8', 0) + C(x2, y, r, '#ff8fb8', 0);
  const smile = (x, y, lv, w = 7) => lv >= 2
    ? P(`M${x - w} ${y}H${x + w}Q${x + w * 0.8} ${y + w * 1.25} ${x} ${y + w * 1.25}Q${x - w * 0.8} ${y + w * 1.25} ${x - w} ${y}Z`, '#e54b6b', 2.8)
    : P(`M${x - w * 0.8} ${y + 1}Q${x} ${y + w * 0.85} ${x + w * 0.8} ${y + 1}`, 'none', 3);

  // Twelve animal musicians: every drawing is standalone SVG, viewBox 0 0 100 100, feet on bottom edge (y ~96),
  // clear middle colour so golden level 3 remains unmistakable, distinct silhouette at 56 px.
  const DRAW = {
    // 1. En Tamborí: cheerful green frog behind a bright red & cream snare drum
    drum(lv) {
      const cym = lv >= 2 ? P('M84 96V38', 'none', 4) + E(84, 38, 13, 4.2, '#ffd23f', 3.2) + (lv >= 3 ? star(84, 24, 5, '#fff4a3', 1.8) : '') : '';
      return cym
        + C(33, 30, 11, '#58c964') + C(63, 30, 11, '#58c964')
        + C(33, 30, 5.5, '#fff', 2.4) + C(63, 30, 5.5, '#fff', 2.4)
        + C(34, 30, 2.8, INK, 0) + C(64, 30, 2.8, INK, 0)
        + E(48, 52, 29, 22, '#58c964')
        + E(48, 57, 20, 12, '#d9f99d', 0)
        + cheeks(27, 69, 48) + smile(48, 49, lv, 8)
        + P('M20 56L34 65M76 56L62 65', 'none', 5.5, '#58c964')
        + P('M17 50L38 69M79 50L58 69', 'none', 3.6)
        + C(38, 69, 3.6, '#ffd23f', 2.4) + C(58, 69, 3.6, '#ffd23f', 2.4)
        + E(28, 93, 9, 4.5, '#43a047', 3.5) + E(68, 93, 9, 4.5, '#43a047', 3.5)
        + P('M22 69V91Q48 99 74 91V69Z', '#e5383b')
        + P('M24 72L35 92L48 74L61 92L72 72', 'none', 3.4, '#ffd23f')
        + E(48, 69, 26, 7.5, '#fff5d6');
    },
    // 2. Na Trompeta: proud sunny-orange duck with a gleaming brass trumpet tilted skyward
    trumpet(lv) {
      const rings = lv >= 2 ? P('M84 22Q93 28 89 39M90 16Q99 26 95 43', 'none', 3, '#ff6fb5') : '';
      const plume = lv >= 2 ? P('M34 22Q28 9 39 14Q44 7 47 21Z', '#ff5d8f', 3) : '';
      return rings + plume
        + P('M29 94H43M49 94H63', 'none', 5, '#ff8a2b')
        + P('M36 82V94M56 82V94', 'none', 4, '#ff8a2b')
        + E(44, 71, 24, 18, '#ffbe3b')
        + P('M24 68Q10 60 18 76Q22 81 30 78Z', '#ff9f1c')
        + C(42, 41, 18, '#ffd23f')
        + eyes(36, 48, 38, 3.8) + cheeks(31, 52, 44, 2.8)
        + P('M46 42Q60 39 62 46Q57 52 46 49Z', '#ff7b29', 3.4)
        + P('M54 47L78 36L88 26L91 45L78 44L54 51Z', '#ffd23f', 3.6)
        + E(89.5, 35.5, 3.6, 10, '#ff9f1c', 3)
        + P('M62 46V39M68 44V37M74 42V35', 'none', 3)
        + P('M42 64Q54 66 64 52', 'none', 7, '#ff9f1c') + P('M42 64Q54 66 64 52', 'none', 3.5);
    },
    // 3. En Xilòfon: cheeky caramel monkey with a bright rainbow xylophone
    xylophone(lv) {
      const tail = P('M75 74Q95 66 90 48Q86 38 78 44', 'none', 6, '#9c5a2d') + P('M75 74Q95 66 90 48Q86 38 78 44', 'none', 3);
      const cols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#9b5de5'];
      const bars = cols.map((col, i) => R(14 + i * 14.5, 70 + i * 1.4, 12, 24 - i * 2, 4, col, 3.2)).join('');
      const glow = lv >= 2 ? star(24, 56, 5.5, '#ffd23f', 2) + star(76, 56, 5.5, '#7bdff2', 2) : '';
      return tail + glow
        + C(26, 37, 9, '#b56d3b') + C(74, 37, 9, '#b56d3b')
        + C(26, 37, 4.5, '#ffcca3', 0) + C(74, 37, 4.5, '#ffcca3', 0)
        + E(50, 62, 23, 18, '#b56d3b') + E(50, 65, 13, 12, '#ffcca3', 0)
        + C(50, 39, 20, '#b56d3b')
        + E(50, 44, 15, 12, '#ffcca3', 0) + E(42, 35, 8, 7, '#ffcca3', 0) + E(58, 35, 8, 7, '#ffcca3', 0)
        + eyes(42, 58, 36, 3.8) + cheeks(34, 66, 42, 2.8) + smile(50, 43, lv, 7)
        + P('M30 58L22 65M70 58L78 65', 'none', 4)
        + C(22, 65, 4.5, '#ff595e', 2.8) + C(78, 65, 4.5, '#1982c4', 2.8)
        + P('M10 92H90', 'none', 5.5, '#8d5524') + bars;
    },
    // 4. Na Maraca: tropical teal parrot shaking twin striped carnival maracas
    maracas(lv) {
      const crest = P('M45 21Q40 6 50 14Q54 5 59 15Q65 9 62 23Z', lv >= 2 ? '#ff595e' : '#ffd23f', 3.2);
      const maraca = (x, y, rot, col) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P('M0 10V24', 'none', 5, '#c97a3a')}${E(0, 0, 10, 12, col, 3.4)}${P('M-9 -2H9M-9 3H9', 'none', 2.6, '#ffd23f')}</g>`;
      return crest
        + P('M41 84V95M59 84V95M35 95H47M53 95H65', 'none', 4.5, '#ff9f1c')
        + E(50, 62, 22, 26, '#2ec4b6')
        + E(50, 68, 14, 16, '#ffd23f', 0)
        + C(50, 35, 17, '#2ec4b6')
        + E(50, 37, 13, 9, '#fff', 0)
        + eyes(42, 58, 34, 3.6) + cheeks(37, 63, 40, 2.6)
        + P('M46 39Q50 49 56 42Q52 36 46 39Z', '#ff7b29', 3)
        + P('M30 56Q16 50 19 66Q24 72 33 67Z', '#1b9aaa')
        + P('M70 56Q84 50 81 66Q76 72 67 67Z', '#1b9aaa')
        + maraca(15, 45, -24, '#ff5d8f') + maraca(85, 45, 24, '#9b5de5')
        + (lv >= 2 ? star(14, 24, 4.5, '#ffd23f', 1.8) + star(86, 24, 4.5, '#ffd23f', 1.8) : '');
    },
    // 5. En Tuba: plump lilac hippo wrapped in a giant gleaming golden tuba bell
    tuba(lv) {
      const puff = lv >= 2 ? C(82, 16, 6, '#e0f7ff', 2.6) + C(90, 22, 4.5, '#fff', 2.2) : '';
      return puff
        + R(26, 80, 15, 16, 6, '#9c89d9') + R(52, 80, 15, 16, 6, '#9c89d9')
        + E(46, 64, 27, 24, '#b39ef0')
        + C(28, 28, 6.5, '#b39ef0') + C(58, 28, 6.5, '#b39ef0')
        + C(43, 42, 19, '#b39ef0')
        + E(43, 50, 17, 11, '#d9ceff', 3.4)
        + C(36, 49, 2.3, INK, 0) + C(50, 49, 2.3, INK, 0)
        + eyes(35, 51, 37, 3.5) + cheeks(27, 59, 43, 2.8)
        + P('M45 55Q55 68 68 68Q84 68 82 48L89 34L66 36L72 52Q71 60 62 60Q53 60 50 53Z', '#ffd23f', 3.6)
        + E(77.5, 34, 13.5, 5.5, '#ff9f1c', 3.4)
        + P('M60 64V56M66 64V56', 'none', 3.2)
        + P('M28 60Q42 64 56 62', 'none', 7, '#b39ef0') + P('M28 60Q42 64 56 62', 'none', 3.4);
    },
    // 6. Na Flauta: bright blue songbird playing a sparkling silver transverse flute
    flute(lv) {
      const swirl = lv >= 2 ? P('M72 28Q84 18 93 26Q96 34 86 36', 'none', 3, '#7bdff2') + note(80, 22, '#ff6fb5', 0.72) : '';
      return swirl
        + P('M42 84V95M58 84V95M36 95H48M52 95H64', 'none', 4, '#ff9f1c')
        + P('M24 64L8 74L16 83L30 74Z', '#3a86ff')
        + E(48, 64, 22, 22, '#4ea8de')
        + E(48, 69, 15, 14, '#ff8a65', 0)
        + C(48, 39, 18, '#4ea8de')
        + P('M46 21Q51 11 56 21Z', '#3a86ff', 3)
        + eyes(40, 56, 36, 3.8) + cheeks(33, 62, 42, 2.8)
        + P('M44 43L52 43L48 49Z', '#ffd23f', 3)
        + P('M34 50L92 43', 'none', 7, INK)
        + P('M34 50L92 43', 'none', 3.6, '#e2f1ff')
        + C(56, 47.4, 2.2, INK, 0) + C(65, 46.2, 2.2, INK, 0) + C(74, 45.2, 2.2, INK, 0)
        + P('M34 62Q46 54 56 50M64 62Q68 54 70 48', 'none', 4.5, '#3a86ff');
    },
    // 7. En Guitarra: playful coral-orange fox strumming a warm Spanish guitar
    guitar(lv) {
      const scarf = lv >= 2 ? P('M32 54Q50 61 68 54L65 62Q50 67 35 62Z', '#2ec4b6', 3) : '';
      return P('M72 74Q95 62 91 44Q82 40 76 52Q71 62 68 72Z', '#f4722b')
        + P('M84 43Q92 44 90 52Q84 52 84 43Z', '#fff7e8', 0)
        + P('M28 34L22 12L42 25Z M72 34L78 12L58 25Z', '#f4722b')
        + P('M27 29L25 18L37 26Z M73 29L75 18L63 26Z', '#ffd4b8', 0)
        + R(32, 82, 13, 14, 5, '#f4722b') + R(55, 82, 13, 14, 5, '#f4722b')
        + E(50, 68, 22, 19, '#f4722b')
        + E(50, 41, 22, 17, '#f4722b')
        + P('M29 44Q40 56 50 56Q60 56 71 44Q62 49 50 47Q38 49 29 44Z', '#fff7e8', 0)
        + eyes(41, 59, 39, 3.6) + C(50, 46, 3.2, INK, 0) + smile(50, 48, lv, 5.5) + scarf
        + P('M18 82L78 52', 'none', 7, '#6d3b1e') + P('M18 82L78 52', 'none', 3, '#ffd23f')
        + E(38, 76, 17, 13, '#e09145', 3.6) + E(50, 70, 12, 10, '#e09145', 3.6)
        + C(43, 73, 5.5, '#5a2d16', 2.6)
        + P('M29 77L73 55', 'none', 1.8, '#fff5d6')
        + (lv >= 2 ? star(82, 48, 5, '#ffd23f', 2) : '');
    },
    // 8. N'Acordió: cosy cocoa bear squeezing a pleated teal accordion
    accordion(lv) {
      const hearts = lv >= 2 ? P('M80 28C80 22 72 22 72 28C72 34 80 39 80 39C80 39 88 34 88 28C88 22 80 22 80 28Z', '#ff5d8f', 2.4) : '';
      return hearts
        + C(28, 27, 9.5, '#9d623b') + C(72, 27, 9.5, '#9d623b')
        + C(28, 27, 4.5, '#e8b994', 0) + C(72, 27, 4.5, '#e8b994', 0)
        + R(30, 81, 14, 15, 6, '#8a522e') + R(56, 81, 14, 15, 6, '#8a522e')
        + E(50, 64, 26, 22, '#9d623b')
        + C(50, 40, 20, '#9d623b')
        + E(50, 46, 11, 8, '#f1c7a4', 0) + C(50, 43, 3.4, INK, 0)
        + eyes(41, 59, 36, 3.6) + cheeks(33, 67, 42, 3) + smile(50, 47, lv, 5)
        + R(20, 58, 14, 27, 4, '#2ec4b6', 3.4) + R(66, 58, 14, 27, 4, '#2ec4b6', 3.4)
        + R(34, 60, 32, 23, 2, '#fff5dc', 3.2)
        + P('M40 60V83M46 60V83M54 60V83M60 60V83', 'none', 2.8)
        + C(26, 65, 2.2, '#ffd23f', 0) + C(26, 72, 2.2, '#ffd23f', 0) + C(26, 79, 2.2, '#ffd23f', 0)
        + R(70, 63, 6, 17, 2, '#fff', 2.2);
    },
    // 9. En Xeremier: spirited Mallorcan mountain goat with traditional red xeremies (bagpipes)!
    bagpipe(lv) {
      const ribbons = lv >= 2 ? P('M25 22Q14 28 11 40M36 18Q28 24 26 35', 'none', 3.2, '#ffd23f') + P('M25 22Q16 32 18 44', 'none', 2.6, '#ff5d8f') : '';
      return P('M28 54L18 16M38 52L35 12', 'none', 6, '#8d5524')
        + P('M28 54L18 16M38 52L35 12', 'none', 2.6, '#ffd23f')
        + ribbons
        + P('M40 24Q32 10 24 17M60 24Q68 10 76 17', 'none', 5.5, '#d8c3a5')
        + P('M40 24Q32 10 24 17M60 24Q68 10 76 17', 'none', 2.6)
        + E(33, 35, 8, 4.5, '#f5ebe0', 3.2) + E(67, 35, 8, 4.5, '#f5ebe0', 3.2)
        + R(36, 82, 11, 14, 4, '#5a464c') + R(55, 82, 11, 14, 4, '#5a464c')
        + E(52, 66, 22, 20, '#f5ebe0')
        + E(50, 41, 17, 16, '#f5ebe0')
        + P('M45 55L50 64L55 55Z', '#d8c3a5', 2.8)
        + eyes(43, 57, 38, 3.6) + cheeks(37, 63, 44, 2.8) + smile(50, 46, lv, 5)
        + E(35, 68, 17, 13, '#e5383b', 3.6)
        + P('M24 66H46M26 73H44', 'none', 2.6, '#ffd23f')
        + P('M48 53L60 72', 'none', 5, '#8d5524') + P('M48 53L60 72', 'none', 2.4, '#ffd23f');
    },
    // 10. N'Arpa: graceful white swan beside a curved golden harp
    harp(lv) {
      const sparkles = lv >= 2 ? star(76, 26, 5, '#ffd23f', 1.8) + star(86, 46, 4, '#7bdff2', 1.6) : '';
      return sparkles
        + P('M25 89H53', 'none', 5, '#ff9f1c')
        + E(38, 76, 24, 15, '#fffdf7')
        + P('M20 71Q11 61 24 62Q35 63 32 76Z', '#eef6ff')
        + P('M44 70Q48 50 40 36Q35 28 44 25Q52 24 53 33Q53 40 48 44', 'none', 14, '#fffdf7')
        + P('M44 70Q48 50 40 36Q35 28 44 25Q52 24 53 33Q53 40 48 44', 'none', 4)
        + C(45, 31, 11, '#fffdf7', 3.6)
        + C(48, 29, 3, INK, 0) + C(49, 28, 1.1, '#fff', 0) + C(44, 34, 2.5, '#ff9ec4', 0)
        + P('M54 30L64 33L54 37Z', '#ff8a2b', 3)
        + P('M56 93V38Q72 30 86 44Q78 70 72 93Z', 'none', 5.5, '#f2a629')
        + P('M56 93V38Q72 30 86 44Q78 70 72 93Z', 'none', 3.2)
        + P('M63 40V91M69 39V91M75 42V87', 'none', 2.2, '#ffd23f')
        + R(53, 89, 24, 7, 3, '#f2a629', 3.2);
    },
    // 11. En Conga: lively coral crab drumming on twin tropical congas
    conga(lv) {
      const flower = lv >= 2 ? C(50, 22, 5.5, '#ff5d8f', 2.4) + C(50, 22, 2.4, '#ffd23f', 0) : '';
      return flower
        + P('M20 56L10 66M22 63L12 76M80 56L90 66M78 63L88 76', 'none', 4, '#e54b4b')
        + P('M38 35V24M62 35V24', 'none', 4, '#ff6b57')
        + C(38, 22, 6, '#fff', 3.2) + C(62, 22, 6, '#fff', 3.2)
        + C(38, 22, 2.8, INK, 0) + C(62, 22, 2.8, INK, 0)
        + E(50, 48, 28, 19, '#ff6b57')
        + cheeks(30, 70, 50, 3.2) + smile(50, 48, lv, 7.5)
        + P('M28 52Q16 58 26 68M72 52Q84 58 74 68', 'none', 6, '#ff6b57')
        + C(28, 68, 6.5, '#ff6b57', 3.2) + C(72, 68, 6.5, '#ff6b57', 3.2)
        + P('M18 70L22 95H44L47 70Z', '#f4a261', 3.5) + E(32.5, 70, 14.5, 5, '#fff3d4', 3.2)
        + P('M53 70L56 95H78L82 70Z', '#2ec4b6', 3.5) + E(67.5, 70, 14.5, 5, '#fff3d4', 3.2)
        + P('M21 82H45M55 82H79', 'none', 3.2, '#ffd23f');
    },
    // 12. Na Platerets: starry-eyed sky-blue seal clashing twin shiny brass cymbals
    cymbal(lv) {
      const sparks = lv >= 2 ? star(50, 20, 6, '#ffd23f', 2) + P('M37 22L32 14M63 22L68 14', 'none', 3, '#ff6fb5') : '';
      return sparks
        + P('M24 88Q10 92 14 82Q19 76 30 82Z M76 88Q90 92 86 82Q81 76 70 82Z', '#5aa9e6')
        + P('M26 94Q50 99 74 94Q72 60 64 40Q50 24 36 40Q28 60 26 94Z', '#7cc6fe')
        + E(50, 72, 16, 18, '#d9f0ff', 0)
        + E(50, 46, 11, 7, '#eef8ff', 0) + C(50, 44, 3.4, INK, 0)
        + eyes(41, 59, 38, 3.6) + cheeks(34, 66, 44, 2.8) + smile(50, 48, lv, 5)
        + E(23, 61, 14, 17, '#ffd23f', 3.6) + E(23, 61, 5, 6.5, '#ff9f1c', 2.6)
        + E(77, 61, 14, 17, '#ffd23f', 3.6) + E(77, 61, 5, 6.5, '#ff9f1c', 2.6)
        + P('M34 62L26 62M66 62L74 62', 'none', 5.5, '#5aa9e6');
    },
  };

  // Musical metadata shared with pop-pam-pum-scene.js (strictly same C-major key & beat grid!)
  const PRIZES = [
    { id: 'drum',      name: L('En Tamborí', 'Tamborín', 'Timmy Drum'),       trick: 'dance',  traits: ['walks', 'dances'], family: 'rhythm',  color: '#58c964' },
    { id: 'trumpet',   name: L('Na Trompeta', 'Trompetita', 'Toot'),          trick: 'sing',   traits: ['walks', 'sings'],  family: 'brass',   color: '#ffd23f' },
    { id: 'xylophone', name: L('En Xilòfon', 'Xilofón', 'Xylo'),              trick: 'hop',    traits: ['walks', 'sings'],  family: 'melody',  color: '#ff9f1c' },
    { id: 'maracas',   name: L('Na Maraca', 'Maraca', 'Shake'),               trick: 'dance',  traits: ['flies', 'dances'], family: 'rhythm',  color: '#2ec4b6' },
    { id: 'tuba',      name: L('Na Tuba', 'Tuba', 'Boomba'),                  trick: 'hop',    traits: ['walks', 'sings'],  family: 'brass',   color: '#b39ef0' },
    { id: 'flute',     name: L('Na Flauta', 'Flautita', 'Trilly'),               trick: 'fly',    traits: ['flies', 'sings'],  family: 'melody',  color: '#4ea8de' },
    { id: 'guitar',    name: L('Na Guitarra', 'Guitarrita', 'Strum'),         trick: 'sing',   traits: ['walks', 'sings'],  family: 'folk',    color: '#f4722b' },
    { id: 'accordion', name: L("N'Acordió", 'Acordeón', 'Squeeze'),           trick: 'wave',   traits: ['walks', 'dances'], family: 'folk',    color: '#2ec4b6' },
    { id: 'bagpipe',   name: L('En Xeremier', 'Gaitero', 'Piper'),            trick: 'spin',   traits: ['walks', 'dances'], family: 'folk',    color: '#e5383b' },
    { id: 'harp',      name: L("N'Arpa", 'Arpa', 'Pluck'),                    trick: 'glow',   traits: ['swims', 'sings'],  family: 'melody',  color: '#ffd23f' },
    { id: 'conga',     name: L('Na Conga', 'Conga', 'Bongo'),                 trick: 'splash', traits: ['swims', 'dances'], family: 'rhythm',  color: '#ff6b57' },
    { id: 'cymbal',    name: L('En Plats', 'Platillos', 'Crash'),             trick: 'glow',   traits: ['swims', 'dances'], family: 'brass',   color: '#7cc6fe' },
  ].map((p) => ({ ...p, draw: (lv) => svg(DRAW[p.id](lv)) }));

  // Growing village bandstand landmark on L'illa de les Mellis: visibly transforms at 0, 6, 12 and all golden.
  function landmark({ have = 0, total = 12, gold = 0 } = {}) {
    const stage = have >= total ? 3 : have >= 6 ? 2 : have >= 1 ? 1 : 0;
    const allGold = gold >= total && total > 0;
    const roof = allGold ? '#ffd23f' : '#e5383b';
    const stripe = allGold ? '#fff4b8' : '#fff5df';
    const lights = stage >= 2
      ? [34, 54, 74, 96, 116, 136].map((x, i) => C(x, 62 + (i % 2 ? 3 : 0), 4.2, ['#ffd23f', '#ff6fb5', '#7bdff2'][i % 3], 2.2)).join('')
      : '';
    const notes = stage >= 3
      ? note(20, 34, '#ff6fb5', 0.85) + note(146, 30, '#ffd23f', 0.85) + P('M85 14V36', 'none', 4) + star(85, 11, 9, '#ffd23f', 2.6)
      : stage >= 2 ? P('M85 22V36', 'none', 4) + C(85, 20, 6, '#ffd23f', 3) : '';
    const canopy = stage >= 1
      ? P('M24 58Q85 16 146 58Z', roof, 4)
        + P('M54 58Q85 26 116 58Z', stripe, 3.2)
        + P('M24 58H146L142 66Q134 61 126 66Q118 61 110 66Q102 61 94 66Q85 61 76 66Q68 61 60 66Q52 61 44 66Q36 61 28 66Z', '#ffd23f', 3.4)
      : R(34, 88, 9, 20, 2, '#fff3dc', 3.4) + R(127, 88, 9, 20, 2, '#fff3dc', 3.4); // the first posts, waiting for a band
    const pillars = stage >= 1
      ? R(34, 58, 9, 48, 2, '#fff3dc', 3.4) + R(127, 58, 9, 48, 2, '#fff3dc', 3.4)
        + (stage >= 2 ? R(64, 58, 7, 46, 2, '#f4d9b5', 3) + R(99, 58, 7, 46, 2, '#f4d9b5', 3) : '')
      : '';
    const rail = stage >= 1
      ? P('M30 92H140M30 105H140', 'none', 4, '#5a3d5c')
        + [42, 56, 70, 85, 100, 114, 128].map((x) => P(`M${x} 92V105`, 'none', 2.8, '#5a3d5c')).join('')
      : '';
    const bunting = stage >= 3
      ? P('M14 70Q34 84 44 66M126 66Q136 84 156 70', 'none', 3)
        + P('M18 73L24 85L30 75Z', '#ff6fb5', 2.4) + P('M140 75L146 85L152 73Z', '#2ec4b6', 2.4)
      : '';
    const podium = stage >= 2
      ? R(77, 84, 16, 22, 3, '#c97a3a', 3) + P('M73 84H97', 'none', 4, '#8d5524')
      : '';
    return `<svg viewBox="0 0 170 146">
      <ellipse cx="85" cy="138" rx="68" ry="7" fill="rgba(58,58,92,.2)"/>
      ${bunting}
      ${pillars}
      ${podium}
      ${rail}
      ${canopy}
      ${lights}
      ${notes}
      ${R(24, 106, 122, 24, 6, '#e7c99b', 4)}
      ${R(36, 114, 98, 10, 3, allGold ? '#ffd23f' : '#d6b07c', 2.6)}
      ${R(66, 122, 38, 12, 3, '#f6dfb8', 3.4)}
      ${R(60, 130, 50, 9, 3, '#fff0d1', 3.4)}
    </svg>`;
  }

  W.add({
    id: 'pop-pam-pum',
    name: L('El templet de la plaça', 'El templete de la plaza', 'The Village Bandstand'),
    landmark,
    prizes: PRIZES,
    mount: 'scene',
    ground: ['#d8b98a', '#353152'],
    lamps: [],
    spots: { up: [[16, 67.5], [84, 67.5], [50, 67.5]], side: [[30, 77.5], [70, 77.5], [50, 92]] },
    words: {
      next: [
        L('Feis una cançó i vendrà a tocar!', '¡Haced una canción y vendrá a tocar!', 'Make a song and they\'ll come and play!'),
        L('Canviau el ritme o dirigiu i farà un truc!', '¡Cambiad el ritmo o dirigid y hará un truco!', 'Change the beat or conduct, and they\'ll do a trick!'),
        L("Feis i dirigiu una cançó plegats, i serà d'or!", '¡Haced y dirigid una canción juntos, y será de oro!', 'Make and conduct a song together to turn it gold!'),
        L("És d'or! Pot anar de visita a tocar!", '¡Es de oro! ¡Puede ir de visita a tocar!', 'It\'s golden! It can go visiting to play!'),
      ],
      play: L('A tocar!', '¡A tocar!', "Let's play!"),
      steps: ['🎵', '🐙', '🎁'],
    },
    own: { INK, P, C, E, R, star, note, svg, prizes: PRIZES },
  });
})();
