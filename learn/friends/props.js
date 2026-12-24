// The things of Bons amics (the places are in places.js). Every thing is drawn at the size of the people (people.js: 120 wide, 176 tall), so nobody has
// to say how big a ball is: PROPS.ball is a ball next to a child.
(function () {
  'use strict';
  const { P, line, O, G, svg, INK } = window.FriendsPeople.pen;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const flat = (d, fill) => P(d, fill, 0);
  const box = (x, y, w, h, r, fill, s = 3.4, ink = INK) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${s ? ` stroke="${ink}" stroke-width="${s}"` : ''}/>`;
  const at = (x, y, body, k = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${k !== 1 ? ` scale(${k})` : ''}">${body}</g>`;
  // [width, height, drawing]; the feet of a thing are the middle of its lower edge
  const T = {};
  const add = (name, w, h, body) => { T[name] = [w, h, body]; };

  // ---------- small things ----------
  Object.assign(T, window.Mellis.world.def('friends').own.THINGS);      // what each friend takes to the tree of the island: ball, sandwich, dice…
  add('heart', 30, 28, P('M15 26C-6 10 5-1 15 8C25-1 36 10 15 26Z', '#ff5d8f', 3));
  add('star', 32, 32, P('M16 2L20 12L31 13L22 20L25 30L16 24L7 30L10 20L1 13L12 12Z', '#ffd23f', 3));
  add('drop', 18, 24, P('M9 2C14 9 17 13 17 16A8 8 0 0 1 1 16C1 13 4 9 9 2Z', '#7fd3ff', 2.6, '#2f86c4'));
  add('puff', 34, 30, P('M8 26A8 8 0 0 1 6 12A9 9 0 0 1 20 5A9 9 0 0 1 30 17A7 7 0 0 1 25 26Z', '#ffffffdd', 2, '#c6bfae'));
  add('spark', 26, 26, flat('M13 0Q14 12 26 13Q14 14 13 26Q12 14 0 13Q12 12 13 0Z', '#ffd23f'));
  ['#ff6fb5', '#ffd23f', '#3fb36b', '#4aa8e8', '#9b5de5'].forEach((c, i) => { add('bit' + i, 12, 12, `<rect x="1" y="3" width="10" height="6" rx="2" fill="${c}"/>`); add('petal' + i, 18, 14, P('M1 7Q9-3 17 7Q9 15 1 7Z', c, 1.6)); });
  add('crumb', 8, 8, O(4, 4, 3.4, 3, '#d99a55', 1.6));
  add('zed', 20, 20, line('M4 4H16L4 16H16', 4, '#5b6bb0'));
  add('exclaim', 20, 44, P('M4 3H16L13 27H7Z', '#ffd23f', 3) + O(10, 37, 5, 5, '#ffd23f', 3));
  add('question', 32, 44, line('M6 12Q8 3 17 4Q28 6 25 16Q23 22 16 25V30', 9) + line('M6 12Q8 3 17 4Q28 6 25 16Q23 22 16 25V30', 4.4, '#ffd23f') + O(16, 39, 4, 4, '#ffd23f', 3));

  // ---------- food ----------
  add('half', 30, 40, P('M4 30H26V36Q26 38 22 38H8Q4 38 4 36Z', '#f1c58a') + P('M3 27Q9 33 15 28T28 28V31H3Z', '#7bc65a', 2.4) + P('M3 24L25 2V28H6Q2 28 3 24Z', '#f8d9a4'));
  add('plate', 58, 16, P('M2 3H56Q50 14 38 14H20Q8 14 2 3Z', '#fff', 3) + line('M10 6H48', 2, '#8fb8dd'));
  add('cake', 84, 78, P('M10 40H74V70Q42 78 10 70Z', '#ffd9e8') + P('M8 40Q42 28 76 40V50Q70 58 64 50T52 52T40 52T28 52T16 50Q10 56 8 48Z', '#ff8fc4') + range(4).map((i) => box(19 + i * 13, 18, 6, 18, 2, ['#4aa8e8', '#ffd23f', '#3fb36b', '#9b5de5'][i], 2.4) + P(`M${22 + i * 13} 5q6 7 0 11q-6-4 0-11z`, '#ffb52e', 1.8)).join(''));

  // ---------- the classroom, the table, the drawing ----------
  const table = (top, leg) => P('M10 20L18 72M150 20L142 72', 'none', 13) + line('M10 20L18 72M150 20L142 72', 6, leg) + box(2, 6, 156, 18, 8, top);
  add('table', 160, 78, table('#ffd08a', '#c98745'));
  // wide and low, seen a bit from above, for people to sit behind: their faces stay in sight
  const longTable = (w, top, edge) => line(`M22 54L16 95M${w - 22} 54L${w - 16} 95`, 13) + line(`M22 54L16 95M${w - 22} 54L${w - 16} 95`, 6.4, edge) + box(3, 6, w - 6, 50, 15, edge) + box(3, 4, w - 6, 40, 15, top);
  add('longTable', 330, 100, longTable(330, '#ffd08a', '#c98745'));
  add('longDesk', 272, 100, longTable(272, '#a9dcf2', '#7a8fae'));
  add('desk', 160, 78, table('#a9dcf2', '#7a8fae'));
  const sheet = (body) => P('M4 4H62V48H4Z', '#fffdf6', 3) + body;
  const house = flat('M20 40V24L31 14L42 24V40Z', '#ff8f70') + line('M20 40V24L31 14L42 24V40Z', 2) + O(52, 13, 5, 5, '#ffc72e') + line('M8 42H58', 2.6, '#3fb36b') + O(13, 36, 4, 5, '#3fb36b');
  add('drawing', 66, 52, sheet(house));
  add('drawing2', 66, 52, sheet(O(14, 34, 5, 6, '#4aa8e8') + O(30, 32, 6, 7, '#ff6fb5') + O(46, 33, 5, 6, '#ffb52e') + line('M8 42H58', 2.6, '#3fb36b') + line('M19 34H24M36 34H41', 2.4) + P('M31 20C24 14 28 9 31 13C34 9 38 14 31 20Z', '#ff5d8f', 1.4)));
  add('blank', 66, 52, sheet(''));
  add('spoilt', 66, 52, sheet(`<g opacity=".45">${house}</g>` + flat('M10 12Q30 2 50 12Q62 26 50 40Q30 48 14 40Q2 26 10 12Z', '#7fc7f0bb') + flat('M22 40Q26 50 20 52M44 38Q48 48 42 51', '#7fc7f0') + line('M20 40V48M44 38V47', 3, '#7fc7f0')));
  add('cup', 26, 32, P('M4 4H22L20 29H6Z', '#bfe6ff') + flat('M6.4 14H19.6L18.6 27H7.4Z', '#5cb8ea'));
  add('board', 86, 34, P('M12 4H74L84 30H2Z', '#fff4d8') + range(7).map((i) => O(15 + i * 9.4, 11 + (i % 2) * 5, 3.6, 2.6, ['#ff6b5e', '#ffd23f', '#3fb36b', '#4aa8e8'][i % 4], 1.4)).join('') + range(6).map((i) => O(66 - i * 9.4, 24, 3.8, 2.6, ['#4aa8e8', '#ff6b5e', '#ffd23f', '#3fb36b'][i % 4], 1.4)).join(''));
  const pawn = (c) => P('M3 26Q4 14 9 12A6 6 0 1 1 13 12Q18 14 19 26Z', c, 3);
  add('pawnA', 22, 28, pawn('#ff6fb5')); add('pawnB', 22, 28, pawn('#ffd23f'));

  // ---------- games of the yard ----------
  const rope = (d) => line(d, 7) + line(d, 3.4, '#ffb52e');
  add('ropeUp', 150, 130, rope('M4 96Q75-86 146 96')); add('ropeDown', 150, 130, rope('M4 96Q75 158 146 96'));
  add('bench', 170, 64, line('M22 24V60M148 24V60', 13) + line('M22 24V60M148 24V60', 6, '#8a5a3a') + box(4, 4, 162, 13, 6, '#e09a55') + box(4, 24, 162, 13, 6, '#eeb06b'));
  add('swingFrame', 230, 236, line('M30 232L62 8L94 232M136 232L168 8L200 232', 13) + line('M30 232L62 8L94 232M136 232L168 8L200 232', 6, '#ff9f1c') + line('M50 10H180', 14) + line('M50 10H180', 7, '#4aa8e8'));
  add('swing', 84, 190, line('M14 0V178M70 0V178', 5) + line('M14 0V178M70 0V178', 2, '#e9e3d4') + box(4, 174, 76, 12, 6, '#ff6b5e'));
  add('slide', 220, 220, line('M30 216V44M66 216V44', 11) + line('M30 216V44M66 216V44', 5, '#4aa8e8') + range(6).map((i) => line(`M30 ${72 + i * 25}H66`, 8) + line(`M30 ${72 + i * 25}H66`, 3.6, '#ffd23f')).join('') + P('M24 50H92Q104 50 112 66L170 184Q176 198 212 198V212Q164 214 154 192L98 78Q94 70 84 70H24Z', '#ff8f70') + line('M28 50V20H70V50', 7) + line('M28 50V20H70V50', 3, '#4aa8e8'));
  add('step', 190, 34, P('M2 10L16 2H174L188 10V32H2Z', '#d9cdb8') + line('M2 11H188', 2.6));
  const chalk = (c) => `<g opacity=".95">${line('M8 32L44 6L80 32M17 28V56H71V28', 5, c)}${line('M38 56V40H50V56', 4, c)}</g>`;
  add('chalkHouse', 88, 60, chalk('#ffffff'));
  add('chalkBall', 44, 44, line('M22 4A18 18 0 1 1 21.900 4M6 16Q22 26 38 16M5 27Q22 38 39 27', 7) + line('M22 4A18 18 0 1 1 21.900 4M6 16Q22 26 38 16M5 27Q22 38 39 27', 4, '#fff'));
  add('scrape', 16, 12, O(8, 6, 6, 4.4, '#ff6b6b', 1.8, '#c03540'));

  // ---------- the sand castle, piece by piece ----------
  const sand = '#f3cf86', shade = '#dcb05f';
  const tower = (w, h, flag) => P(`M4 ${h}V${flag ? 34 : 14}H${w * .28}V${flag ? 42 : 22}H${w * .42}V${flag ? 34 : 14}H${w * .6}V${flag ? 42 : 22}H${w * .74}V${flag ? 34 : 14}H${w - 4}V${h}Z`, sand) + P(`M${w / 2 - 6} ${h}V${h - 16}Q${w / 2} ${h - 24} ${w / 2 + 6} ${h - 16}V${h}Z`, shade, 2.4) + (flag ? line(`M${w / 2} 36V4`, 3) + P(`M${w / 2} 4L${w / 2 + 20} 11L${w / 2} 18Z`, '#ff6b5e', 2.6) : '');
  add('flag', 34, 48, line('M7 46V4', 7) + line('M7 46V4', 3, '#d79a62') + P('M7 4L31 13L7 23Z', '#ff6b5e'));
  add('tower', 46, 62, tower(46, 62)); add('towerBig', 66, 104, tower(66, 104, true)); add('mound', 120, 34, P('M2 33Q14 6 34 16Q48-4 66 12Q86 0 96 18Q114 14 118 33Z', sand) + line('M26 24L34 28M62 20L70 25M90 25L98 28', 2.6, shade));

  // ---------- the party, the stage, the way to tell it ----------
  const balloon = (c) => line('M20 48Q12 70 20 92', 2) + P('M20 2C38 2 40 26 28 40L20 48L12 40C0 26 2 2 20 2Z', c) + line('M12 14Q14 8 19 8', 3, '#fff9');
  ['#ff6fb5', '#4aa8e8', '#ffd23f', '#3fb36b'].forEach((c, i) => add('balloon' + i, 40, 94, balloon(c)));
  add('bunting', 380, 50, line('M2 6Q190 62 378 6', 3) + range(11).map((i) => { const k = (i + .5) / 11, x = 2 + 376 * k, y = 6 + 112 * k * (1 - k); return P(`M${x - 12} ${y - 2}H${x + 12}L${x} ${y + 21}Z`, ['#ff6fb5', '#ffd23f', '#3fb36b', '#4aa8e8', '#9b5de5'][i % 5], 2.6); }).join(''));
  add('mic', 34, 128, line('M17 30V122M4 124H30', 7) + O(17, 17, 12, 14, '#8a92ad', 3.4) + line('M7 13H27M7 20H27M17 5V29', 1.8));
  add('whistle', 40, 26, line('M4 13q6-8 12 0t12 0t10-2', 4, '#5b8fd0'));
  add('path', 60, 18, O(16, 6, 9, 5, '#ffffffaa') + O(42, 12, 9, 5, '#ffffffaa'));

  add('home', 44, 40, P('M8 38V20H36V38Z', '#ffd9b8', 3) + P('M3 21L22 4L41 21Z', '#ff6b5e', 3) + box(18, 26, 8, 12, 1, '#4d9f8c', 2.4));
  add('gloom', 70, 52, P('M16 44A13 13 0 0 1 12 19A15 15 0 0 1 34 10A16 16 0 0 1 60 21A12 12 0 0 1 56 44Z', '#8f97b8', 3.2) + line('M25 27l6 3M46 27l-6 3M30 38Q36 32 42 38', 2.8));
  add('tower4', 250, 96, line('M96 34V92M168 34V92', 13) + line('M96 34V92M168 34V92', 6, '#4aa8e8') + P('M4 92V72H34V54H62V36H90V92Z', '#ffd08a') + line('M34 72H62M62 54H90', 2.6, '#c98745') + box(84, 22, 92, 15, 6, '#ff8f70') + P('M172 22Q186 22 194 36L216 72Q222 82 246 82V95Q214 96 204 80L184 46Q180 38 172 38Z', '#ffd23f'));
  add('longSwing', 330, 460, line('M20 0V446M310 0V446', 6) + line('M20 0V446M310 0V446', 2.6, '#ffb52e') + box(4, 442, 322, 15, 7, '#ff6b5e'));
  add('skySheet', 100, 80, '<rect width="100" height="80" fill="#8fd8fa"/>');
  add('chute', 300, 74, range(8).map((i) => { const x0 = 6 + i * 36, x1 = x0 + 36, y = (x) => 62 - 118 * ((x - 6) / 288) * (1 - (x - 6) / 288) * 1.9; return `<path d="M${x0} 62Q${(x0 + x1) / 2} 70 ${x1} 62L${x1} ${y(x1)}Q${(x0 + x1) / 2} ${y((x0 + x1) / 2)} ${x0} ${y(x0)}Z" fill="${['#ff6b5e', '#ffb52e', '#ffe05c', '#5fc46a', '#4aa8e8', '#7a6fe0', '#ff8fc4', '#ff6b5e'][i]}" stroke="${INK}" stroke-width="2.6"/>`; }).join(''));

  // ---------- the hedgehog that breathes: spikes that go down, and a flower on each one ----------
  const flower = (c) => range(5).map((i) => `<ellipse cx="0" cy="-7" rx="5" ry="6.5" fill="${c}" stroke="${INK}" stroke-width="1.8" transform="rotate(${i * 72})"/>`).join('') + O(0, 0, 4.4, 4.4, '#fff3b0', 1.8);
  const COLORS = ['#ff6fb5', '#ffd23f', '#4aa8e8', '#ff8f70', '#b18cf0'];
  const spikes = (n, from, to, r, len, w, c, bloom) => range(n).map((i) => { const a = from + (to - from) * i / (n - 1); return `<g transform="translate(100 104) rotate(${a})"><g class="sp" style="--i:${i}"><path d="M${-w} ${-r}L0 ${-r - len}L${w} ${-r}Z" fill="${c}" stroke="${INK}" stroke-width="3.2"/></g>${bloom ? `<g transform="translate(0 ${-r - len * .45})"><g class="fl" style="--i:${i}">${flower(COLORS[i % 5])}</g></g>` : ''}</g>`; }).join('');
  const hog = () => O(100, 170, 58, 7, '#2b255022') + spikes(13, -122, 122, 54, 40, 13, '#8a5a44') + spikes(12, -112, 112, 48, 34, 13, '#a87355', true) + O(100, 106, 58, 56, '#a87355', 3.4)
    + O(78, 164, 14, 8, '#e8b48c', 3.2) + O(122, 164, 14, 8, '#e8b48c', 3.2) + `<g class="belly">${O(100, 118, 45, 43, '#ffe6c9', 3.2)}</g>` + O(62, 82, 9, 9, '#e8b48c', 3.2) + O(138, 82, 9, 9, '#e8b48c', 3.2)
    + `<g class="h-cross">${line('M72 84L88 92M128 84L112 92', 4.4)}${O(82, 101, 4.6, 6, INK)}${O(118, 101, 4.6, 6, INK)}${line('M90 128Q100 119 110 128', 3.6)}</g><g class="h-calm">${line('M75 100Q82 107 89 100M111 100Q118 107 125 100', 3.8)}${line('M89 122Q100 133 111 122', 3.6)}</g>` + O(72, 114, 8, 5, '#ff9f8f99') + O(128, 114, 8, 5, '#ff9f8f99') + O(100, 111, 7, 5.4, INK) + O(98, 109.4, 2, 1.4, '#fff');
  add('hog', 200, 178, hog().replace('class="h-cross"', 'opacity="0"').replace(/class="fl"/g, 'opacity="0"')); add('hogBloom', 200, 178, hog().replace('class="h-cross"', 'opacity="0"')); T.hogLive = [200, 178, hog()];

  // ---------- the ends of the lessons: the bench of the class photo, the goal, the hut, the play ----------
  add('risers', 352, 60, line('M40 26V56M176 26V56M312 26V56', 13) + line('M40 26V56M176 26V56M312 26V56', 6, '#8a5a3a') + box(3, 4, 346, 22, 8, '#e0a05c') + box(3, 4, 346, 9, 5, '#f1bd7c', 0));
  add('photo', 330, 340, P('M4 4H326V336H4ZM20 20V292H310V20Z', '#fff', 3.4).replace('<path', '<path fill-rule="evenodd"') + ['#ff5d8f', '#ffd23f', '#5fb8e8', '#6cc067', '#b18cf0'].map((c, i) => at(105 + i * 30, 306, P('M0 14C-14 2-6-6 0 1C6-6 14 2 0 14Z', c, 2.4))).join(''));
  add('goal', 236, 150, `<g opacity=".75">${range(11).map((i) => line(`M${16 + i * 20} 12V146`, 1.6, '#fff')).join('')}${range(7).map((i) => line(`M10 ${22 + i * 20}H226`, 1.6, '#fff')).join('')}</g>` + line('M10 146V10H226V146', 14) + line('M10 146V10H226V146', 7, '#fff'));
  const board_ = (x, y, w, h, c) => box(x, y, w, h, 3, c, 2.6);
  add('hutBack', 264, 116, box(4, 4, 256, 110, 6, '#8a5a3a'));
  add('hutWall', 280, 124, `<path fill-rule="evenodd" d="M4 4H276V120H4ZM34 26V80H94V26ZM110 26V80H170V26ZM186 26V80H246V26Z" fill="#e0a05c" stroke="${INK}" stroke-width="3.4"/>` + line('M4 98H276M60 98V120M150 80V98M210 98V120M22 4V98M102 4V98M178 4V98M258 4V98', 2, '#b9783f') + range(3).map((i) => board_(28 + i * 76, 78, 72, 10, ['#ff8f70', '#ffd23f', '#5fb8e8'][i])).join(''));
  add('hutRoof', 320, 92, P('M4 86L62 8H258L316 86Q290 96 264 86T212 86T160 86T108 86T56 86T4 86Z', '#6cc067') + line('M44 60H276M70 34H250', 2.4, '#4e9f55') + range(9).map((i) => at(44 + i * 29, [70, 46, 24][i % 3], P('M0-8Q9 0 0 10Q-9 0 0-8Z', '#93d57f', 2), 1, i * 40)).join(''));
  add('glow', 300, 150, `<ellipse cx="150" cy="75" rx="146" ry="70" fill="#ffe27a" opacity=".55"/><ellipse cx="150" cy="75" rx="100" ry="50" fill="#fff3b0" opacity=".7"/>`);
  add('curtain', 200, 480, box(3, 3, 194, 474, 10, '#d8405c') + range(5).map((i) => line(`M${32 + i * 34} 8V470`, 9, '#b92c4a')).join('') + box(3, 452, 194, 24, 8, '#ffd23f'));
  add('crown', 58, 36, P('M5 32L2 8L16 18L29 3L42 18L56 8L53 32Z', '#ffd23f') + O(29, 23, 4, 4, '#ff5d8f', 2) + O(14, 25, 2.6, 2.6, '#5fb8e8', 1.6) + O(44, 25, 2.6, 2.6, '#5fb8e8', 1.6));
  add('flame', 30, 36, P('M15 2Q28 14 25 24A10 10 0 0 1 5 24Q3 16 10 12Q10 18 14 18Q18 12 15 2Z', '#ff9f1c', 3) + P('M15 16Q21 22 19 27A5 5 0 0 1 11 27Q11 22 15 16Z', '#ffe05c', 0));
  // the dragon is of cardboard, and two feet show under it
  const dragon = (glad) => line('M112 166V186M146 166V186', 15) + line('M112 166V186M146 166V186', 8, '#ffe0c4') + P('M96 190Q98 180 112 181Q124 182 122 192H97ZM132 192Q132 182 146 181Q160 182 160 192Z', '#e0455f', 3)
    + P('M176 150Q214 150 206 110Q200 96 214 84Q232 104 226 136Q220 176 172 172Z', '#6cc067') + range(5).map((i) => P(`M${100 + i * 22} ${72 - [0, 10, 12, 6, -6][i]}l12-20 14 20z`, ['#ff8f70', '#ffd23f'][i % 2], 3)).join('')
    + P('M78 172Q66 120 92 86Q132 48 172 82Q200 112 186 172Z', '#7ccb70') + P('M88 172Q82 128 104 108Q134 96 146 126Q150 152 142 172Z', '#d9f2b4', 3) + line('M94 132H142M90 150H146', 2.4, '#9cc97a')
    + P('M52 32l-4-24 18 14zM92 24l8-22 12 20z', '#ffd23f', 3) + P('M8 70Q4 42 38 34Q62 14 96 24Q124 36 118 70Q112 104 74 102Q60 104 56 96L14 94Q2 86 8 70Z', '#7ccb70')
    + (glad ? P('M12 74Q34 88 58 78Q52 98 32 96Q14 94 12 74Z', '#7a2338', 3) + line('M66 52Q74 42 82 52', 4.4) + O(90, 74, 9, 6, '#ff9fb4') : P('M10 70L60 76L56 98L16 96Z', '#7a2338', 3) + P('M16 71l5 10 6-9 6 11 6-10 6 11 6-9z', '#fff', 2) + O(74, 52, 9, 10, '#fff', 3) + O(71, 53, 4, 5, INK) + line('M58 38L84 44', 5)) + O(20, 58, 3, 2.4, INK) + O(32, 54, 3, 2.4, INK)
    + (glad ? range(7).map((i) => at([60, 84, 112, 134, 158, 178, 204][i], [16, 14, 62, 48, 56, 78, 92][i], flower(COLORS[i % 5]), .95)).join('') : '');
  add('dragon', 236, 196, dragon()); add('dragonJoy', 236, 196, dragon(true));
  // the backs of those who are looking
  ['#c4552b', '#d1602f', '#33a07c'].forEach((c, i) => add('head' + i, 96, 110, P('M8 108Q10 78 48 78Q86 78 88 108Z', ['#5fb8e8', '#ffd23f', '#e07b3e'][i]) + O(48, 46, 38, 38, c) + [line('M48 10V78', 2.4, '#00000033') + O(10, 78, 9, 18, c, 3.4) + O(86, 78, 9, 18, c, 3.4), line('M34 14Q30 40 40 60M62 12Q68 40 58 62', 2.4, '#00000033'), O(48, 5, 9, 9, '#fff4d8', 3.4) + P('M10 50Q48 62 86 50V64Q48 76 10 64Z', '#fff4d8', 3)][i]));

  // ---------- speech: a bubble with drawings, or with one short word ----------
  const bubble = (w, h, inner, side) => P(`M16 4H${w - 16}Q${w - 3} 4 ${w - 3} 18V${h - 34}Q${w - 3} ${h - 20} ${w - 16} ${h - 20}H${side === 'r' ? w - 30 : 46}L${side === 'r' ? w - 24 : 24} ${h - 3}L${side === 'r' ? w - 52 : 26} ${h - 20}H16Q3 ${h - 20} 3 ${h - 34}V18Q3 4 16 4Z`, '#fff') + inner;
  const word = (w, h, t, size) => `<text x="${w / 2}" y="${(h - 18) / 2 + size * .36}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${INK}" textLength="${Math.min(w - 26, t.length * size * .62)}" lengthAdjust="spacingAndGlyphs">${t}</text>`;
  const body = (name) => T[name][2];
  function say(things, side = 'l') {   // things: names of small drawings, or a word
    if (typeof things === 'string') { const size = things.length > 7 ? 23 : 30, w = Math.max(74, things.length * size * .62 + 34); return [w, 70, bubble(w, 70, word(w, 70, things, size), side)]; }
    let x = 14; const inner = things.map((n) => { const [w, h] = T[n], k = Math.min(1, 38 / h), g = at(x, 10 + (38 - h * k) / 2, body(n), k); x += w * k + 7; return g; }).join('');
    return [x + 8, 78, bubble(x + 8, 78, inner, side)];
  }

  // a place is painted on a sheet of -100…200 by -130…200 (places.js)
  const sheet_ = (body) => svg('-100 -130 300 330', body);
  window.FriendsProps = { T, say, sheet: sheet_, PLACES: {}, LIFE: {}, draw: (name) => { const [w, h, b] = T[name]; return svg(`0 0 ${w} ${h}`, b); }, box: (what) => svg(`0 0 ${what[0]} ${what[1]}`, what[2]), pieces: { at, flat, box, range } };
})();
