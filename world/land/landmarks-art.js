// The places of Mallorca, drawn with the land's own tools. The album sees the resting picture.
// part() marks a moving piece for landmarks.js, reveal() one seen only during the act.
(() => {
  const { add, INK: I, LAMP, tools: { p, f, l, c, e, r, g, spread, SH, eye, cheek, smile, leaf } } = Pieces;
  const cream = '#fff3ce', stone = '#ffd282', tile = '#ef7047', sea = '#53ceeb', sky = '#9aedff', gold = '#ffd23f', pink = '#ff628b';
  const place = (id, height, art, lamps) => add('landmark-' + id, [200, height], art, { hand: true, tap: 'landmark:' + id, lamps });
  const part = (key, body, hide) => `<g data-part="${key}"${hide ? ' opacity="0"' : ''}>${body}</g>`;
  const reveal = (key, body) => part(key, body, true);
  const at = (x, y, body) => g(`translate(${x} ${y})`, body);
  const shine = (x, y, k = 1) => g(`translate(${x} ${y}) scale(${k})`, p('M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13Z', '#fffadb', 2));
  const water = (y, col = sea) => e(100, y, 95, 15, col, 4) + l(`M23 ${y} h17 m8 5 h31 m67 -4 h24`, '#fff', 3.4);
  const bush = (x, y, k = 1) => g(`translate(${x} ${y}) scale(${k})`, leaf(0, 0, 17, 12, 7, '#30986a', '#79d15e', '#c4eb6c'));
  const cross = (x, y) => l(`M${x} ${y} v-14 m-5 5 h10`, I, 4);

  // La Seu. Flying buttresses, pinnacles and the two interlocking triangles of the great rose.
  const glass = [pink, '#ff964b', gold, '#65dc91', sky, '#ac8aff'];
  const rose = c(0, 0, 26, cream, 3) + c(0, 0, 22, '#7656da', 3) +
    spread(12, (i) => g(`rotate(${i * 30})`, p('M0 0 L-5 -19 Q0 -23 5 -19 Z', glass[i % 6], 1.4))) +
    l('M0 -16 L14 8 H-14 Z M0 16 L14 -8 H-14 Z', '#fff8c0', 2.3) + c(0, 0, 5, gold, 1.8);
  const pin = p('M-4 0 L0 -18 L4 0 V86 H-4Z', cream, 3) + l('M-5 4 H5 M-5 13 H5', I, 2.5);
  place('seu', 173, () => water(154) +
    p('M14 137 V57 L37 34 H141 L183 73 V137Z', '#e7a35b', 4) +
    p('M16 93 L36 73 H119 V137 H16Z', '#c58152') +
    spread(5, (i) => at(23 + 18 * i, 50, p('M5 23 V10 Q5 1 10 -2 Q15 1 15 10 V23Z', '#80597b', 2.4) +
      p('M9 -11 L10 -1 Q-2 12 -3 45 L-10 52 Q-10 12 9 -11Z', cream, 2.7) +
      p('M2 78 V59 Q2 49 6 46 Q10 49 10 59 V78Z', '#794b59', 2.1) +
      l('M6 57 V72', LAMP, 2.5) +
      at(-5, 37, g('scale(1 .55)', pin)) + p('M-11 84 V54 L-6 44 L0 54 V84Z', cream, 2.7))) +
    p('M103 136 V49 L145 22 L186 49 V136Z', stone, 4) + cross(145, 22) +
    p('M101 51 L145 20 L188 51 L184 57 L145 31 L104 57Z', cream, 3) +
    at(105, 46, pin) + at(184, 46, pin) + at(145, 64, rose) +
    p('M124 136 V117 Q124 103 145 92 Q166 103 166 117 V136Z', cream, 3) +
    p('M132 136 V118 Q132 109 145 102 Q158 109 158 118 V136Z', '#996055', 3) + l('M145 107 V133', I, 2.6) +
    p('M10 133 H190 L181 145 H18Z', '#d99961') + l('M21 137 H171', cream, 3) +
    reveal('rays', spread(6, (i) => f(`M145 64 L${12 + i * 27} 151 l26 3 Z`, glass[i], .56))) +
    reveal('eight', at(145, 115, rose)) +
    spread(6, (i) => reveal('ripple', at(23 + i * 26, 152 + i % 2 * 5, l('M-11 0 h22 M-5 6 h12', glass[i], 5) + shine(4, -5, .6)))),
  [[45, 109, 59]]);

  // The six lattice sails of a flour mill, on the round tower over the miller's house.
  const sail = l('M0 0 V-80', I, 5) + p('M-9 -28 L-12 -78 H10 L8 -28Z', '#fff7dc', 3.5) +
    l('M0 -29 V-77 M-9 -41 H8 M-10 -54 H9 M-11 -67 H9', '#b26a38', 2.4);
  place('moli', 200, () => e(99, 185, 90, 11, '#b7df68') +
    p('M26 184 V147 H175 V184Z', stone) + r(21, 138, 158, 13, 3, tile) +
    p('M60 181 L64 70 H134 L139 181Z', cream, 4) + f('M111 73 H132 L137 179 H103 Q122 146 111 73Z', SH) +
    l('M68 142 h9 m-2 -8 h10 M119 161 h8 m-5 8 h7', '#ddac6a', 4) +
    p('M55 73 Q66 52 99 29 Q132 52 144 73 Q99 84 55 73Z', tile, 4) +
    p('M83 183 V161 A15 15 0 0 1 113 161 V183Z', '#8e5446') + r(34, 157, 17, 18, 2, '#4b9984', 3) +
    bush(21, 177, .85) + bush(169, 178, 1.1) +
    at(99, 84, part('sails', spread(6, (i) => g(`rotate(${15 + i * 60})`, sail)))) +
    c(99, 84, 11, tile) + c(99, 84, 4.5, gold, 2) +
    spread(5, (i) => reveal('flour', c(133 + (i % 3 - 1) * 13, 155 - i * 6, 8 + i, '#fffefa', 2.4))) +
    reveal('sack', p('M120 189 Q107 177 126 158 L120 148 Q132 143 144 149 L139 159 Q159 184 142 189Z', '#f4b451') +
      l('M124 158 h16', tile, 5) + eye(125, 172) + eye(141, 172) + smile(133, 177, 4)));

  // The wooden electric motor coach, with three lamps, its collector and a blue apron.
  const orange = c(0, 0, 10, '#ff982b', 2.7) + e(5, -10, 7, 3.7, '#92d456', 2.4, -28) + c(-3, -3, 2.5, cream, 0);
  place('tren', 175, () => l('M9 146 L167 168 M38 134 L192 152', I, 7) + l('M9 145 L167 167 M38 133 L192 151', '#bac9dc', 2.5) +
    part('coach', l('M85 54 L61 33 L106 10 L124 28 L85 54 M87 9 H130', I, 4) +
      spread(3, (i) => c(41 + i * 33, 138 + i * 5, 11, '#7f87a4', 4) + c(41 + i * 33, 138 + i * 5, 4, I, 0)) +
      p('M22 60 L109 46 L183 51 V133 L108 145 L22 127Z', '#cb773c', 4) +
      p('M109 46 L184 51 V137 L109 145Z', '#a85b36', 4) + l('M27 109 L103 115 M27 116 L103 123 M118 96 H177', '#ffbc60', 3) +
      spread(4, (i) => r(28 + i * 19, 70 - i * 2, 14, 32 + i, 3, sky, 3)) +
      spread(3, (i) => r(115 + i * 22, 61, 18, i === 1 ? 36 : 28, 2, '#7de2ee', 3)) +
      spread(3, (i) => reveal('passenger', at(35 + i * 19, 91 - i, c(0, 0, 7, ['#ffe2b7', '#c88056', cream][i], 1.7) + eye(-3, 0, 1.5) + eye(3, 0, 1.5) + smile(0, 3, 2)))) +
      p('M18 61 Q20 50 32 49 L108 36 Q182 35 188 52 L108 50 L18 66Z', '#7888a3', 4) +
      p('M20 120 L108 132 L186 125 V146 L108 153 V141 L20 130Z', '#58708e', 4) + r(138, 121, 21, 21, 3, I) +
      c(147, 36, 10, LAMP) + c(123, 111, 8, LAMP) + c(171, 108, 8, LAMP) +
      l('M145 106 l4 -3 v11', gold, 2.5)) +
    spread(3, (i) => at(19 + i * 15, 145 + i % 2 * 11, orange)) +
    spread(3, (i) => reveal('fruit', at(40 + i * 30, 30 + i % 2 * 16, orange))), [[47, 129, 40], [23, 54, 29], [71, 57, 29]]);

  // Formentor. A white shaft above the flat keeper's house and the sheer end of the cape.
  place('formentor', 194, () => water(175) +
    p('M9 173 L21 141 L45 127 L51 109 L77 96 L156 104 L178 120 L174 153 L185 173 Q141 185 9 173Z', '#e5b07b', 4) +
    f('M124 108 L176 122 L172 154 L183 172 L132 177 L146 151 L134 143 L142 135Z', SH) +
    l('M24 161 L45 141 L78 132 L58 120 L91 109', cream, 6) + l('M161 128 l-6 19 M120 135 l-14 26 M80 148 l-10 13', '#af7362', 4) +
    bush(53, 117, .75) + bush(120, 115, .95) +
    p('M89 89 L95 35 H119 L125 89Z', '#fffdf2', 4) + f('M109 36 H117 L123 87 H109Z', SH) +
    l('M103 52 v5 M102 70 v6', I, 4) + r(91, 18, 32, 19, 3, LAMP) +
    p('M88 19 Q106 -3 126 19Z', '#566582') + l('M107 9 V4 M107 20 V35 M86 29 V39 H128 V29 M86 31 H128', I, 3) +
    p('M61 108 V82 H155 V108Z', cream) + r(57, 77, 102, 9, 2, '#fffdf2', 3) +
    spread(6, (i) => r(67 + i * 15, 91, 7, 13, 1, '#548779', 2.5)) +
    reveal('beam', at(107, 26, f('M0 0 L-91 -20 V20Z', '#ffe763', .75) + f('M0 0 L-91 -7 V7Z', cream))) +
    reveal('flash', shine(107, 26, 1.55)) +
    reveal('boat', at(130, 170, p('M-20 0 H21 L12 10 H-10Z', tile, 3) + p('M0 -34 V-4 H-17Z M4 -26 V-4 H19Z', '#fff', 3) + l('M-26 10 h9 M9 13 h12', '#fff', 3))),
  [[7, 168, 60]]);

  // Lake Martel. Warm limestone, cold water, and a violinist in a lighted boat.
  const violin = p('M-7 0 Q-12 -7 -5 -8 Q0 -8 2 -4 Q11 -8 12 -2 Q14 4 5 5 Q-8 9 -7 0Z', tile, 2.2) + l('M7 0 L22 -6', I, 3);
  place('drach', 166, () => p('M9 138 Q5 19 96 10 Q193 13 191 138Z', '#2d295d', 4) +
    spread(7, (i) => at(46 + i * 18, 34, f(`M-10 0 L0 ${[43, 62, 33, 72, 39, 49, 80][i]} L10 0Z`, '#79578d'))) +
    reveal('grotto', e(100, 103, 70, 43, '#397ac4', 0) + e(100, 115, 59, 28, '#6cd9ed', 0)) +
    water(146, '#427fc9') + e(101, 138, 82, 11, '#54dfec', 0) +
    p('M9 135 Q-1 67 34 31 Q88 -13 153 20 Q198 46 191 137 L174 140 L169 70 L156 109 L150 47 L140 69 L132 44 L122 85 L112 37 L104 53 L92 29 L81 70 L72 37 L58 90 L52 54 L42 66 L37 109 L27 85 L29 139Z', '#cd835f', 4) +
    f('M19 77 Q46 2 123 15 L151 25 L122 22 L104 33 L92 25 L81 49 L75 28 L59 64 L54 42 L36 62 L37 82Z', '#ffcf83') +
    l('M27 57 Q44 22 86 17 M152 32 L156 67 M121 33 L122 57', cream, 4) +
    p('M6 138 L16 107 L25 131 L37 100 L45 134 L55 116 L61 144Z M150 139 L158 117 L167 129 L182 92 L195 140Z', '#efac65') +
    reveal('glints', l('M51 147 h28 m9 7 h24 m13 -11 h24 M71 135 h42', '#fffeb8', 4) + shine(59, 103, .6) + shine(138, 87, .7)) +
    reveal('crossing', at(100, 128, p('M-11 0 Q-12 -25 0 -25 Q13 -25 12 0Z', '#7656da', 3) +
      c(0, -31, 11, '#ffd7a7', 2.7) + p('M-11 -30 Q-14 -45 1 -44 Q13 -44 11 -33 L4 -37 Q0 -32 -11 -30Z', I, 2) +
      eye(-4, -30, 1.8) + eye(5, -30, 1.8) + at(6, -17, violin) + part('bow', l('M-5 -3 L14 -31', cream, 3)) +
      p('M-33 -6 Q0 2 34 -7 L21 10 H-21Z', cream, 3) + spread(5, (i) => c(-20 + i * 10, 3, 2.6, gold, 1)) + l('M-27 14 h35', '#fff', 3))));

  // Pink evaporation pans and sunlit heaps of salt. The little cubes show how a grain grows.
  const crystal = p('M-10 -6 L0 -11 L11 -6 V6 L0 12 L-10 6Z', '#fff', 2.5) + f('M0 0 L10 -5 V5 L0 10Z', '#86caf5') +
    l('M-9 -5 L0 0 L10 -5 M0 0 V10', '#7995cd', 1.8);
  const heap = p('M-66 0 L-53 -17 L-42 -24 L-12 -67 Q0 -82 14 -64 L39 -29 L56 -17 L66 0 Q12 11 -66 0Z', '#fffefa', 4) +
    f('M4 -70 L37 -28 L54 -16 L62 -2 Q32 4 2 3 L22 -10 L9 -12 L18 -22 L8 -26 L11 -39 L3 -37Z', '#b6d6f7') +
    l('M-30 -19 l6 -6 M-14 -42 l3 -4 M-16 -14 h2', '#b3d5ee', 4);
  place('salines', 151, () => at(147, 39, part('sun', spread(12, (i) => g(`rotate(${i * 30})`, l('M0 -28 V-34', '#ff9f1c', 5)))) +
    c(0, 0, 21, gold, 3) + eye(-8, -2) + eye(8, -2) + smile(0, 5, 5) + cheek(-13, 4) + cheek(13, 4)) +
    water(132, '#ff91a8') + l('M19 130 L181 130 M59 130 L44 141 M131 130 L154 141', '#ffe8aa', 4) +
    g('translate(139 114) scale(.85)', heap) + at(71, 117, heap) +
    at(96, 123, crystal) + at(121, 119, crystal) + shine(60, 67, .92) + shine(154, 90, .68) +
    spread(4, (i) => reveal('crystal', at(19 + i * 31, [54, 29, 15, 36][i], crystal))) +
    spread(5, (i) => reveal('sparkle', at(24 + i * 37, 100 - i % 3 * 18, shine(0, 0)))));

  // A circular talaiot. Each course narrows, with an opening under a single broad lintel.
  const block = (x, y, w, h, k) => part('rock', at(x, y, g(`scale(${w / 40} ${h / 28})`,
    p('M1 22 L4 7 Q5 2 13 2 L34 1 Q39 2 40 11 L39 24 Q28 29 5 27Z', ['#dcaa79', '#ffe0a2', '#ebc293', '#efcc9a'][k % 4], 3.2) +
    f('M3 19 Q20 23 38 14 L37 23 L7 25Z', SH) + l('M10 8 L22 6', cream, 3) + c(29, 13, 1.8, SH, 0))));
  place('talaiot', 148, () => e(100, 130, 94, 14, '#b8d965', 4) + bush(27, 105) + bush(169, 97, 1.3) +
    part('rock', p('M80 132 V81 H115 V133Z', I)) +
    [[11, 99, 40, 30], [49, 94, 33, 40], [113, 93, 34, 41], [145, 100, 44, 28],
      [16, 73, 34, 29], [48, 69, 33, 28], [112, 67, 45, 28], [153, 74, 30, 28], [68, 59, 65, 24],
      [23, 48, 48, 26], [68, 38, 35, 25], [101, 38, 36, 25], [134, 43, 45, 30],
      [31, 29, 39, 22], [67, 17, 44, 24], [108, 24, 53, 21]].map((b, i) => block(...b, i)).join('') +
    reveal('owl', at(97, 113, p('M-13 13 V-16 L-6 -11 H6 L13 -16 V13Z', '#c88956', 2.5) +
      c(-6, -2, 6, cream, 1.6) + c(6, -2, 6, cream, 1.6) + eye(-5, -2) + eye(5, -2) + f('M-3 3 H3 L0 8Z', gold))) +
    bush(22, 126, .78) + bush(173, 125, .78) + l('M45 134 l-3 -9 m4 8 l5 -7 M147 135 l-4 -9 m5 9 l3 -8', '#448559', 3));

  // Lluc. A clock above the oculus, the bell gable and long tiled wings between the mountains.
  const singer = (skin, hair) => p('M-15 2 L-10 -23 H10 L15 2Z', '#4b85ed', 3) + p('M-13 -21 H13 L11 -9 H-11Z', '#fff', 2) +
    c(0, -32, 13, skin, 2.5) + p('M-13 -32 Q-16 -46 -2 -47 Q14 -48 14 -33 L6 -40 Q1 -34 -13 -32Z', hair, 2) +
    eye(-5, -31, 1.7) + eye(5, -31, 1.7) + part('voice', e(0, -25, 2.8, 3.6, I, 0));
  place('lluc', 176, () => p('M6 120 L13 74 L40 25 Q48 10 60 26 L88 58 L141 17 Q153 9 163 36 L193 110Z', '#78b49a', 4) +
    f('M13 90 L43 26 L47 25 L40 58 L49 53 L31 98Z M123 37 L145 18 L155 22 L161 50 L149 38 L142 45 L146 31Z', '#bbe392') +
    bush(25, 82, 1.2) + bush(168, 70) + e(100, 158, 95, 14, '#abdb65') +
    r(12, 97, 176, 60, 2, '#ffc584') + p('M6 102 L16 83 H185 L194 102Z', tile) +
    spread(8, (i) => r(18 + i * 22, 114, 10, 17, 2, '#488078', 2.5)) +
    p('M47 158 V67 H75 L88 55 V37 Q100 20 112 37 V55 L125 67 H153 V158Z', cream, 4) + cross(100, 31) +
    r(95, 38, 10, 16, 5, I, 2) + l('M42 67 H158 M48 75 H152', '#b47951', 5) +
    c(100, 67, 13, '#fff', 3) + l('M100 58 V68 L106 70', I, 2.7) + c(100, 100, 11, '#719cbd', 3) +
    spread(2, (i) => at(64 + i * 72, 0, r(-5, 98, 10, 17, 1, '#935649', 3) + p('M-10 157 V137 A10 10 0 0 1 10 137 V157Z', I, 2))) +
    p('M85 158 V126 L100 115 L115 126 V158Z', stone, 3) + r(92, 130, 16, 27, 1, '#864445', 3) +
    bush(24, 150) + bush(175, 150) +
    [singer('#f8c492', '#78392e'), singer('#bf805a', I), singer('#ffe1ac', '#d98c35')].map((s, i) => reveal('choir', at(65 + i * 35, 165, s))).join('') +
    spread(3, (i) => reveal('song', at(42 + i * 57, 55 + i % 2 * 36, c(0, 0, 6, gold, 2.4) + p('M4 0 V-21 L16 -15 L6 -12 V0Z', gold, 2)))));

  // S'Albufera. A little egret among the reeds. Swallows break their journey here.
  const reeds = l('M0 0 L-6 -54 M11 0 Q11 -44 20 -65', '#477f53', 5) +
    l('M-7 -50 l-3 -19 M19 -61 l4 -22', I, 11) + l('M-7 -50 l-3 -19 M19 -61 l4 -22', '#cd8044', 6) +
    p('M2 0 Q-20 -17 -16 -37 Q3 -22 5 -4 Q11 -30 28 -40 Q29 -18 13 0Z', '#89cc54', 3);
  const swallow = p('M-21 -12 Q-6 -14 0 -3 Q7 -14 21 -10 Q6 -5 1 6 L-2 2 L-9 8 L-6 0Z', '#6587ca', 3) + f('M-6 0 Q0 -7 5 -1 L0 4Z', cream);
  place('albufera', 166, () => water(146) + at(161, 133, reeds) + g('translate(30 132) scale(.8)', reeds) +
    l('M84 101 L94 120 L85 143 M109 103 L114 118 L105 143', I, 5) + l('M85 144 h-8 M105 144 h-7', gold, 4) +
    p('M145 110 Q127 71 91 78 Q68 85 81 70 C121 36 83 11 60 28 Q49 37 61 48 Q97 40 65 64 Q30 104 86 114 Q112 118 130 106Z', '#fffdf8', 4) +
    p('M63 36 L20 48 L65 46Z', I, 3) + l('M78 26 Q99 19 108 31 M84 29 Q105 29 109 40', I, 3) +
    c(66, 36, 5.2, gold, 1.6) + eye(66, 36, 3) + cheek(77, 42, 4) +
    p('M81 93 Q106 67 139 104 Q99 116 81 93Z', '#e3f4ff', 3) + l('M96 96 q8 6 22 5', '#97bde0', 3.5) +
    l('M53 149 h19 m32 4 h25', '#fff', 3) +
    spread(3, (i) => reveal('visitor', at([26, 132, 172][i], [17, 53, 24][i], swallow))) +
    reveal('rings', l('M53 145 a39 9 0 1 0 78 0 a39 9 0 1 0 -78 0', '#fff', 3)));
})();
