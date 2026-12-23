// The twelve machines of La meva botiga: the drawings for the market's corner on the island (phase B; no page loads this yet).
// They follow the island's rules for a prize: one SVG that stands alone, no text, no ids, feet on the bottom edge, the top
// centre free, each one told by its outline. draw(1) as it arrives, draw(2) with what its trick needs. Names are plain
// [ca, es, en] lists, so they are not recorded until the corner exists.
(function () {
  const ink = '#3a3a5c', pink = '#ff7899', mint = '#50dbc5', gold = '#ffcc51', blue = '#73bdff', violet = '#aa8bff', cream = '#fff3d4', wood = '#d98f4e';
  const svg = (body) => `<svg viewBox="0 0 100 100"><g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const p = (d, fill = 'none') => `<path d="${d}" fill="${fill}"/>`;
  const c = (x, y, r, fill, stroke = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const r = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
  const face = (x, y, gap = 9) => `<g class="eyes">${[x - gap, x + gap].map((e) => c(e, y, 3.6, ink, 'none') + c(e + 1, y - 1.2, 1.3, '#fff', 'none')).join('')}</g>` + p(`M${x - 4} ${y + 6}Q${x} ${y + 10} ${x + 4} ${y + 6}`);
  const wheels = (...xs) => xs.map((x) => c(x, 90, 8, gold) + c(x, 90, 2, ink, 'none')).join('');
  const balls = (list, size) => list.map(([x, y], i) => c(x, y, size, [pink, mint, gold, blue, violet][i % 5])).join('');
  const prize = (id, name, trick, draw) => ({ id, name, trick, draw: (level) => svg(draw(level >= 2)) });
  window.MarketPrizes = [
    prize('scanner', ['El lector que fa bip', 'El lector que hace bip', 'The beeping scanner'], 'glow', (on) =>
      (on ? p('M30 34L4 20M28 44L2 46M32 54L8 70') : '') + p('M34 24Q34 12 48 12H76Q92 12 92 28V40Q92 54 78 54H48Q34 54 34 42Z', mint) + p('M34 24V44H26V24Z', on ? pink : cream) + p('M56 54H80L86 84H64Z', '#268e98') + p('M52 58Q48 70 60 70') + r(52, 84, 44, 12, 6, violet) + face(64, 29)),
    prize('scale', ['La balança', 'La balanza', 'The scales'], 'dance', (on) =>
      p('M50 34V86') + p(on ? 'M10 44L90 26' : 'M10 34H90') + (on ? p('M-1 58H25Q22 74 12 74Q2 74 -1 58ZM12 44V58', pink) + p('M75 42H101Q98 58 88 58Q78 58 75 42ZM88 27V42', blue) + balls([[8, 53], [17, 52]], 5) : p('M2 50H28Q25 66 15 66Q5 66 2 50ZM15 34V50', pink) + p('M72 50H98Q95 66 85 66Q75 66 72 50ZM85 34V50', blue)) + c(50, 38, 15, gold) + p('M24 96Q28 82 50 82Q72 82 76 96Z', mint) + face(50, 36, 6)),
    prize('gumballs', ['La màquina de bolles', 'La máquina de bolas', 'The gumball machine'], 'hop', (on) =>
      p('M26 50H74L82 96H18Z', pink) + c(50, 34, 30, '#dff5ff') + balls([[32, 46], [44, 50], [57, 50], [69, 45], [38, 36], [51, 39], [63, 34]], 6.5) + r(36, 62, 28, 24, 6, cream) + c(50, 72, 6, gold) + p('M50 68V76') + (on ? balls([[88, 88], [96, 74], [6, 90]], 7) : '') + `<path d="M32 20Q38 12 47 11" fill="none" stroke="#fff"/>`),
    prize('icecart', ['El carretó dels gelats', 'El carrito de los helados', 'The ice cream cart'], 'wave', (on) =>
      p('M50 44V14') + p('M14 26Q18 6 50 6Q82 6 86 26Q74 32 68 26Q58 34 50 26Q42 34 32 26Q24 32 14 26Z', pink) + r(12, 46, 76, 36, 8, cream) + p('M12 58H88') + (on ? p('M70 46L62 30Q70 20 78 30ZM30 46L22 32Q30 20 38 32Z', gold) + c(70, 26, 8, mint) + c(30, 28, 8, violet) : '') + wheels(28, 72) + face(50, 65)),
    prize('popcorn', ['La màquina de crispetes', 'La máquina de palomitas', 'The popcorn machine'], 'splash', (on) =>
      p('M18 38H82L74 96H26Z', '#ff6677') + p('M34 38H46L45 96H36ZM56 38H68L64 96H55Z', cream) + [[24, 34], [36, 28], [50, 32], [63, 27], [76, 34]].map(([x, y]) => c(x, y, 10, '#fff8da')).join('') + (on ? [[14, 12], [36, 6], [66, 8], [88, 16]].map(([x, y]) => c(x, y, 6, '#fff8da') + c(x + 5, y + 4, 5, '#fff8da')).join('') : '') + r(30, 56, 40, 24, 12, cream) + face(50, 65)),
    prize('juicer', ["L'espremedora", 'El exprimidor', 'The juicer'], 'spin', (on) =>
      p('M20 40H72V54Q72 72 46 72Q20 72 20 54Z', '#dff5ff') + p('M72 48H86V62') + p('M30 40Q46 6 62 40Z', '#ff9f45') + p('M46 20V40M37 30L40 40M55 30L52 40') + r(16, 70, 60, 26, 9, '#7fd66f') + (on ? p('M80 62H98L95 96H83Z', '#dff5ff') + p('M81 74H97L95 94H83Z', '#ff9f45') : '') + face(46, 80)),
    prize('trolley', ['El carretó que corre', 'El carrito corredor', 'The runaway trolley'], 'fly', (on) =>
      p('M4 18H18L30 74H84') + p('M20 28H96L86 62H28Z', blue) + p('M40 28L43 62M58 28V62M77 28L72 62') + (on ? p('M34 28L30 8L44 10L46 28Z', wood) + c(62, 20, 10, pink) + p('M76 28L82 10L90 14L86 28Z', gold) : '') + wheels(36, 78) + r(40, 37, 36, 18, 9, cream) + face(58, 43)),
    prize('robot', ['El robot de caixa', 'El robot de caja', 'The till robot'], 'dance', (on) =>
      p('M8 60Q-2 48 10 40M92 60Q102 48 90 40') + r(24, 14, 52, 32, 10, mint) + r(31, 20, 38, 19, 7, cream) + r(12, 48, 76, 40, 9, violet) + [28, 43, 58, 73].map((x) => c(x, 58, 4, gold)).join('') + (on ? r(6, 74, 88, 18, 6, '#8a6be0') + r(18, 70, 22, 10, 2, '#a6d8b0') + balls([[56, 74], [70, 74]], 5) : r(18, 68, 64, 14, 5, '#8a6be0')) + p('M44 76H56') + p('M22 96V90M78 96V90') + face(50, 26)),
    prize('parrot', ['El lloro venedor', 'El loro vendedor', 'The parrot seller'], 'sing', (on) =>
      p('M18 96H82M50 96V82') + p('M58 70L84 92L64 90Z', blue) + p('M28 46Q28 14 52 14Q78 16 76 48Q74 84 50 84Q28 80 28 46Z', '#ff5f6d') + p(on ? 'M70 46L98 26Q100 58 72 66Z' : 'M56 46Q80 44 76 68Q62 72 56 46Z', gold) + c(44, 34, 13, '#fff') + c(42, 34, 4, ink, 'none') + p(on ? 'M32 32L10 30Q14 42 30 42ZM30 44L16 50Q22 56 32 50Z' : 'M32 32Q12 32 18 50Q30 48 33 42Z', '#ffb13d') + p('M42 84V92M56 84V92')),
    prize('claw', ['La màquina del ganxo', 'La máquina del gancho', 'The claw machine'], 'wave', (on) =>
      p('M16 96V18Q16 8 26 8H74Q84 8 84 18V96Z', violet) + r(24, 18, 52, 42, 5, '#dff5ff') + p(on ? 'M50 18V32M40 42Q40 32 50 32Q60 32 60 42' : 'M34 18V26M26 34Q26 26 34 26Q42 26 42 34') + balls(on ? [[50, 43], [34, 53], [66, 53]] : [[36, 53], [50, 52], [64, 53]], 7) + c(36, 76, 6, pink) + p('M36 70V62') + p('M84 66H94V52') + c(94, 48, 5.5, gold) + r(52, 70, 22, 14, 4, ink)),
    prize('bell', ['La campaneta del taulell', 'La campanilla del mostrador', 'The counter bell'], 'hop', (on) =>
      (on ? p('M8 36L-1 28M92 36L101 28M4 52H-3M96 52H103') : '') + r(44, 18, 12, 16, 5, pink) + p('M12 78Q12 30 50 30Q88 30 88 78Z', gold) + r(4, 78, 92, 16, 8, '#268e98') + face(50, 56, 12) + `<path d="M24 56Q28 44 38 40" fill="none" stroke="#fff"/>`),
    prize('balloons', ['El carret dels globus', 'El carrito de los globos', 'The balloon cart'], 'fly', (on) =>
      p('M40 62L24 34M50 62L50 30M60 62L78 36') + (on ? p('M44 62L36 16M56 62L66 16') + c(36, 14, 12, mint) + c(65, 14, 12, violet) : '') + c(22, 28, 15, pink) + c(78, 30, 15, blue) + c(50, 34, 15, gold) + r(20, 58, 60, 26, 8, '#7fd66f') + wheels(32, 68) + face(50, 67)),
  ];
})();
