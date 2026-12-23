// Standalone drawings also fit the tiny shelves in the market.
(function () {
  const ink = '#3a3a5c', pink = '#ff7899', mint = '#50dbc5', gold = '#ffcc51', blue = '#73bdff';
  const svg = (body, box = '0 0 100 100') => `<svg viewBox="${box}"><g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const p = (d, fill = 'none') => `<path d="${d}" fill="${fill}"/>`;
  const c = (x, y, r, fill = ink, stroke = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const dots = (pts, r, color) => pts.map(([x, y]) => c(x, y, r, color, 'none')).join('');
  const goods = {
    '🍎': p('M50 29C2 4 -3 87 33 94Q44 97 50 91C87 112 108 31 76 25Q65 20 50 29Z','#ff5366') + p('M50 31L45 8') + p('M50 22Q52 0 78 7Q76 24 50 22','#82d855') + p('M22 51Q22 38 32 37','#fff'),
    '🍌': p('M7 72Q55 73 66 19L65 8H78L79 22Q109 85 30 95Q10 93 7 72Z',gold) + p('M24 82Q70 78 75 37M66 18H77'),
    '🥐': p('M17 92Q-15 33 36 26C32 0 68 0 66 26Q112 36 85 92L66 59Q48 50 33 62Z','#f4ac52') + p('M27 27L36 58M72 27L63 58M11 45L26 67M91 45L75 67') + p('M26 26Q50 11 74 26L63 61H37Z','#ffdb79'),
    '🍪': c(50,52,43,'#df9350') + c(50,48,39,'#ffcd7d') + dots([[25,45],[55,52],[61,22],[38,70],[74,65],[36,25]],6,'#89404d'),
    '🧃': p('M42 35L54 9H80') + p('M15 31L52 22L83 33V86L48 96L15 86Z',mint) + p('M15 31L48 41L83 33M48 41V95') + c(33,62,11,gold),
    '🍭': p('M42 54L56 61L32 96L22 91Z','#fff') + c(56,39,34,pink) + p('M88 46C88 9 35 6 35 40S77 67 75 39S44 23 48 39Q50 49 60 43','#ffe3aa'),
    '🥕': p('M55 38Q33 1 61 10L68 23Q87 -6 92 14L80 31Q110 36 75 52Z','#5ccb76') + p('M9 94Q24 5 61 32T9 94Z','#ff9835') + p('M31 46L41 54M53 70L47 64M18 76L26 80'),
    '🍓': p('M50 96Q-42 14 51 24Q142 14 50 96Z','#ff5775') + p('M53 14Q23 1 32 19L11 24L38 30L48 44L60 30L90 26L69 16L74 6Z','#6acf65') + dots([[27,44],[47,73],[67,51],[42,55]],3,'#fff6b8'),
    '🧀': p('M6 48L63 12Q88 18 95 39V82L6 95Z',gold) + p('M6 48L63 12Q88 18 95 39Z','#ffeb8a') + dots([[21,68],[51,76],[72,55],[64,29]],7,'#e79527'),
    '🥖': p('M6 83Q18 49 68 8C92 -6 101 21 87 37Q64 68 25 94Q6 100 6 83Z','#f6ad52') + p('M57 18L72 34M39 36L55 52M22 56L38 72'),
    '✏️': p('M7 95L13 66L73 6Q89 4 95 25L35 86Z',gold) + p('M7 95L13 66L35 86Z','#fff2c8') + p('M59 20L73 6Q89 4 95 25L81 39Z',pink) + p('M12 82L20 90M25 75L68 32'),
    '🎈': p('M53 64Q31 75 50 84T43 97') + p('M51 61L40 74H60Z',pink) + c(50,35,31,pink) + c(37,23,7,'white','none'),
    '🍦': p('M26 41H78L51 96Z','#efa751') + p('M36 58L54 77M64 60L47 77') + p('M18 39Q10 32 25 25C27 3 65 -9 76 25Q93 32 82 41Q91 61 70 52Q53 68 39 52Q8 62 18 39Z','#ff95ba') + dots([[40,21],[59,32],[32,35]],4,'#fff1c8'),
    '🧸': c(50,68,24,'#c78150') + [[19,58],[81,58],[26,84],[74,84],[22,19],[78,19]].map(([x,y])=>c(x,y,12,'#e39757')).join('') + c(50,34,27,'#f9b772') + c(50,45,11,'#ffebc1','none') + dots([[40,32],[60,32],[50,41]],4,ink),
    '⚽': c(50,51,44,'#fff') + p('M50 30L70 43L63 65H38L31 43Z M34 11L50 19L66 11M6 46L16 32L18 55L9 64M94 46L83 32L81 55L91 64M24 85L32 78L42 94M78 85L69 78L58 94',ink) + p('M50 19V30M16 40L31 43M70 43L83 39M38 65L32 78M63 65L69 78'),
    '🎒': p('M35 23Q50 -10 65 23') + p('M13 85V42C13 4 87 4 87 42V85Q88 96 74 96H26Q13 96 13 85Z',pink) + p('M24 56H76V84H24Z',gold) + p('M24 67H76M59 67V74M40 35H60'),
    '📖': p('M5 18Q27 8 50 28Q73 8 95 18V89Q73 78 50 95Q27 78 5 89Z','#fff3c9') + p('M50 28V95M15 38L37 44M15 52L37 58M15 66L37 72') + c(72,49,12,pink),
    '🛴': c(17,83,12,mint) + c(82,83,12,mint) + p('M16 82H62L73 52L82 83L60 9H40 M52 9H75') + p('M19 78H61V86H19Z',pink),
    '🎨': p('M51 96C-19 94 -1 -4 61 8C98 12 104 61 74 58Q48 54 63 77Q73 96 51 96Z','#ffd4a2') + c(38,68,8,'white') + dots([[20,45],[34,25],[57,22],[77,39]],8,pink) + dots([[34,25]],8,blue) + dots([[57,22]],8,'#49cb77'),
    '🧩': p('M9 30H35C12 -2 73 -2 52 30H77V55C102 35 102 87 77 70V94H52C72 64 16 64 34 94H9V70C42 90 42 36 9 55Z',mint),
    '🪁': p('M54 76Q86 85 57 94L41 96') + p('M5 34L43 4L91 21L54 76Z',pink) + p('M5 34L48 28L54 76ZM43 4L48 28L91 21Z',gold) + p('M67 85L85 72V95Z',blue),
    '👟': p('M8 32L30 37L41 20L74 61Q97 59 95 90H8Z',blue) + p('M8 75H93L95 90H8Z','#fff') + p('M35 47L49 35M45 58L59 46M55 69L69 57'),
    '🎧': p('M8 66V40C9 -5 91 -5 92 40V66H82V40C82 8 18 8 18 40V66Z',mint) + [9,67].map(x=>`<rect x="${x}" y="45" width="24" height="46" rx="10" fill="#aa8bff"/>`).join(''),
    '🪀': p('M42 5Q48 31 43 63') + c(57,61,34,pink) + c(41,61,34,blue) + c(41,61,14,gold),
    '🧢': p('M8 70C-4 -9 84 -12 82 60L95 80Q93 98 68 88Z',blue) + p('M36 79Q42 47 82 60L95 80Q93 98 64 89Z',mint) + p('M47 11Q16 18 22 73') + c(46,12,6,gold),
    '🍬': p('M27 40L5 27Q-1 47 6 68L28 60M73 40L95 27Q101 47 94 68L72 60','#ffe3aa') + c(50,50,28,pink) + p('M31 31Q55 37 50 77M54 23Q74 44 66 72') + c(39,38,5,'white','none'),
    '🌻': p('M50 56V97M50 84Q28 86 24 67Q46 66 50 84M50 78Q72 80 77 62Q56 60 50 78','#5ccb76') + p('M50 3L59 14L73 9L74 24L89 28L82 41L91 53L77 58L75 73L61 68L50 78L39 68L25 73L23 58L9 53L18 41L11 28L26 24L27 9L41 14Z',gold) + c(50,40,17,'#995a3c') + dots([[43,35],[55,34],[49,44]],3,'#5d3127'),
    '🍕': p('M8 22Q48 -6 92 22L52 97Z','#ffdf77') + p('M4 26Q48 -10 96 26Q95 12 82 9Q48 -8 18 9Q4 13 4 26Z','#e69a4b') + c(39,37,8,'#ff5b52') + c(64,38,8,'#ff5b52') + c(52,63,7,'#ff5b52') + p('M50 24L55 29M34 55L39 53M66 58L69 53'),
    '🧦': p('M52 6H82V52Q82 60 74 67L52 85Q34 92 30 76Q29 68 38 62L52 50Z','#67d8ed') + p('M24 12H54V56Q54 64 46 71L28 88Q10 96 5 80Q3 70 12 65L24 54Z',pink) + p('M24 12H54V24H24ZM5 80Q3 70 12 65L27 88Q10 96 5 80Z','#fff3c9') + p('M25 38H53'),
    '👑': p('M8 86L5 26L29 47L50 10L71 47L95 26L92 86Z',gold) + p('M8 70H92V88H8Z',pink) + dots([[5,25],[50,10],[95,25]],7,blue) + dots([[27,79],[50,79],[73,79]],4,'#fff'),
    '🕶️': p('M3 34L9 29H91L97 34') + p('M7 32H45V54Q42 74 25 74Q9 72 7 54ZM55 32H93V54Q91 72 75 74Q58 74 55 54Z','#57508f') + p('M45 40Q50 35 55 40') + p('M16 42L27 41M64 42L75 41','#fff'),
    '☂️': p('M50 12V84Q50 96 38 94Q31 92 32 84') + p('M4 52Q8 8 50 8Q92 8 96 52Q86 42 74 52Q62 42 50 52Q38 42 26 52Q14 42 4 52Z',pink) + p('M26 52Q28 18 50 8Q72 18 74 52Q62 42 50 52Q38 42 26 52Z','#fff3c9') + p('M50 8V2'),
    '🎩': p('M22 74L16 13Q50 1 84 13L78 74Z','#6a5bb5') + p('M20 56Q50 66 80 56L78 76H22Z',pink) + p('M3 76Q50 60 97 76Q91 95 50 95Q9 95 3 76Z','#6a5bb5'),
    '🛹': p('M4 38Q6 52 20 53H80Q94 52 96 38L88 36Q84 43 76 43H24Q16 43 12 36Z',pink) + p('M20 53H34L30 62H24ZM66 53H80L76 62H70Z','#c9c6da') + c(27,69,10,gold) + c(73,69,10,gold) + dots([[27,69],[73,69]],3,ink),
    '🛼': p('M22 8H56L58 38Q88 40 90 66H16Z','#fff3c9') + p('M22 8H56L57 22H22Z',pink) + p('M12 64H92V76H12Z','#67d8ed') + c(28,85,10,pink) + c(74,85,10,pink) + p('M46 34L58 32M48 45L62 42'),
    '🎸': p('M56 48L84 14L92 21L64 56Z','#8c5638') + p('M80 8L90 2L99 12L93 23Z',gold) + p('M66 58Q84 74 62 82Q58 100 36 97Q4 92 6 66Q8 50 25 47Q32 28 47 40Q56 48 66 58Z','#f08b3e') + c(43,66,11,'#5d3127') + p('M22 78L34 90') + p('M40 70L84 18'),
  };
  const product = (e) => svg(goods[e]);
  const eyes = '<g class="eyes">' + [37,63].map(x => c(x,49,5,ink,'none') + c(x+1,47,1.8,'#fff','none')).join('') + '</g>';
  // What a face does: happy eyes while she enjoys what she bought, huge ones when the sum is wrong.
  const moods = {
    yum: '<g class="eyes">' + p('M30 51Q37 41 44 51M56 51Q63 41 70 51') + '</g>',
    oops: '<g class="eyes">' + c(36,48,11,'#fff') + c(64,48,11,'#fff') + c(36,49,3,ink,'none') + c(64,49,3,ink,'none') + '</g>',
  };
  // Guardiola eats the coins, so she has a second mouth, wide open (.gulp), and cheeks that fill up.
  const pig = svg(p('M12 36L9 9L34 20M88 36L91 9L66 20',pink) + c(50,55,41,'#ffb4d2') +
    p('M37 22H63') + eyes + dots([[23,61],[77,61]],6,'#ff789d') +
    '<g class="smile">' + p('M43 81Q50 87 57 81') + '</g>' +
    '<g class="gulp">' + p('M31 74Q50 66 69 74Q68 95 50 95Q32 95 31 74Z','#8d2f55') + p('M38 88Q50 78 62 88Q57 95 50 95Q43 95 38 88Z','#ff789d') + '</g>' +
    '<ellipse cx="50" cy="64" rx="16" ry="11" fill="#ff86b1"/>' + dots([[44,64],[56,64]],3,ink));
  const faces = {
    monster: ['#aa86ed', p('M24 33Q4 14 15 3L39 26M76 33Q96 14 85 3L61 26',gold), p('M42 63L47 72L50 65M58 63L55 71L50 65','#fff')],
    chita: ['#ffbd50', c(23,26,13,gold)+c(77,26,13,gold), dots([[24,41],[32,30],[48,25],[64,32],[77,42]],3,'#945535')+p('M31 53L25 61M69 53L75 61M46 57H54L50 61Z',ink)],
    nou: ['#eb9152', p('M35 84C-31 70 11 6 28 45C9 42 20 62 35 51Z','#cc723f')+p('M21 34L20 6L41 25M79 34L80 6L59 25','#eb9152'), p('M45 64V73H55V64','#fff')],
    cuckoo: ['#67d8ed', p('M42 22Q19 -4 51 15Q74 -4 62 22',blue), p('M50 53L62 60L50 69L38 60Z',gold)],
    tinta: ['#9b80e9', p('M30 79Q1 104 6 73M70 79Q99 104 94 73','#9b80e9'), c(50,61,6,pink)],
    moix: ['#8792ba', p('M20 33L15 6L42 21M80 33L85 6L58 21','#8792ba'), p('M31 59L7 56M30 64L9 70M69 59L93 56M70 64L91 70M46 56H54L50 60Z',pink)],
    frog: ['#79d571', c(29,28,16,'#79d571')+c(71,28,16,'#79d571'), p('M34 59Q50 78 66 59',pink)],
    pica: ['#555c87', p('M30 28L14 12L37 16L34 5L54 21','#555c87'), p('M50 53L70 58L50 66L41 59Z',gold)],
  };
  const beaks = ['cuckoo', 'pica'];
  function friend(who, mood) {
    const [color, back, detail] = faces[who];
    const mouth = beaks.includes(who) ? '' : mood === 'yum' ? p('M37 60Q50 66 63 60Q62 76 50 76Q38 76 37 60Z','#b8405e') :
      mood === 'oops' ? '<ellipse cx="50" cy="68" rx="6" ry="8" fill="#b8405e"/>' : p('M42 62Q50 69 58 62');
    return svg(back + c(50,73,21,color) + c(50,76,15,'#fff3d4','none') +
      `<g class="feet">${c(35,90,8,color)}${c(65,90,8,color)}</g>` +
      p('M15 51C15 5 85 5 85 51Q85 76 50 76Q15 76 15 51Z',color) +
      (who === 'pica' ? c(38,49,16,'#fff','none')+c(62,49,16,'#fff','none') : '') +
      (moods[mood] || eyes) + dots([[27,58],[73,58]],4,'#ff90a3') + mouth + detail +
      (mood === 'oops' ? p('M84 22Q76 34 84 38Q93 34 84 22Z','#8bdcff') : '') +
      c(26,77,7,color)+c(74,77,7,color));
  }

  // Where each thing goes on its new owner: [x, y, size] in hundredths of the body, twice for a pair.
  const at = {
    '🧢': [[52,10,62]], '👑': [[50,4,46]], '🎩': [[50,-3,62]], '🕶️': [[50,49,66]], '🎧': [[50,41,104]], '🧦': [[20,12,36],[84,12,36]],
    '👟': [[31,91,36],[69,91,36]], '🛼': [[31,92,38],[69,92,38]], '🛴': [[60,74,66]], '🛹': [[50,84,88]],
    '🎈': [[80,30,56]], '🪁': [[84,16,56]], '☂️': [[74,24,84]], '⚽': [[50,-6,40]], '🪀': [[80,82,34]],
    '🧸': [[50,80,46]], '🎒': [[50,80,46]], '📖': [[50,80,54]], '🧩': [[50,80,40]], '🌻': [[70,62,54]], '🎸': [[56,80,64]],
    '✏️': [[74,66,40]], '🎨': [[76,78,44]],
  };
  const sock = p('M34 6H72V56Q72 68 60 74L34 92Q12 98 8 80Q8 66 20 60L34 52Z',pink) + p('M34 6H72V22H34ZM8 80Q8 66 20 60L40 88Q12 98 8 80Z','#fff3c9') + p('M34 38H70');
  const worn = (e) => (e === '🧦' ? svg(sock) : product(e));
  // What a drawing tool leaves on the face, and the little things that fly out of the rest.
  const marks = {
    '✏️': svg(p('M50 61Q40 53 28 63Q22 66 19 60Q22 76 38 72Q46 70 50 65Q54 70 62 72Q78 76 81 60Q78 66 72 63Q60 53 50 61Z','#5d3127')),
    '🎨': svg(c(29,36,8,blue,'none') + c(49,24,7,gold,'none') + c(70,35,8,'#49cb77','none') + c(27,62,7,pink,'none') + c(74,63,7,'#aa8bff','none')),
  };
  const bits = { play: '♪♫', eat: '••', drink: '°°', ride: '≈≈' };
  // One customer, with what was bought in use. Two things: the second one waits in the other hand.
  function pal(who, items = []) {
    const [first, second] = items;
    if (!first) return `<span class="pal">${friend(who)}</span>`;
    const { e, action } = first;
    const prop = ([x, y, size], extra) => `<span class="prop ${extra}" style="--x:${x};--y:${y};--s:${size}">`;
    return `<span class="pal do-${action} ${e === '🛹' ? 'aboard' : ''}">${friend(who, 'yum')}`
      + (marks[e] ? `<span class="mark">${marks[e]}</span>` : '')
      + (at[e] || [[50,80,46]]).map(spot => prop(spot, 'use') + worn(e) + '</span>').join('')
      + (second ? prop([14,84,38], 'second') + product(second.e) + '</span>' : '')
      + [...(bits[action] || '')].map((b, i) => `<i class="bit" style="--i:${i}">${b}</i>`).join('') + '</span>';
  }

  // The euro as it looks: two metals for 1 € and 2 €, golden cents with their own edges, and the notes' real colours.
  // The size on screen (--mm) follows the real diameter; the drawings are ours, not a copy of the money.
  const mm = { 10: 19.75, 20: 22.25, 50: 24.25, 100: 23.25, 200: 25.75, 500: 120, 1000: 127, 2000: 133 };
  const text = (x, y, size, body, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${ink}" stroke="none" font-weight="700" ${extra}>${body}</text>`;
  const ring = (n, r, size, color, turn = 0) => Array.from({ length: n }, (_, i) => {
    const a = (i / n * 360 + turn) * Math.PI / 180;
    return c((50 + r * Math.sin(a)).toFixed(1), (50 - r * Math.cos(a)).toFixed(1), size, color, 'none');
  }).join('');
  const brass = '#f3c14e', brassDark = '#c98a26', silver = '#e9ecf2', silverDark = '#aab0c0';
  function coin(v) {
    const euro = v >= 100, rim = v === 200 ? silver : brass, dark = v === 200 ? silverDark : brassDark, core = v === 100 ? silver : brass;
    const edge = v === 20 ? ring(7, 46, 4, ink) : v === 50 ? ring(26, 44.5, 1.8, dark) : v === 10 ? ring(14, 43.5, 2.2, dark) : '';
    return svg(c(50,50,47,dark) + c(50,48,44,rim,'none') + edge
      + (euro ? ring(12, 38, 2.4, dark) + c(50,48,31,core,v === 100 ? silverDark : brassDark) : c(50,48,37,'#f9d777','none'))
      + '<path d="M18 40Q24 19 44 14" stroke="#fff" stroke-width="5" fill="none" opacity=".75"/>'
      + (euro ? text(42, 64, 46, v / 100) + text(65, 61, 30, '€') : text(40, 63, 42, v) + text(75, 63, 33, 'c')));
  }
  function note(v) {
    const [paper, dark, pale] = { 500: ['#c3c8c4', '#7f8a86', '#eef0ea'], 1000: ['#f3877c', '#b8433f', '#ffe1d8'], 2000: ['#78aef0', '#2f62ad', '#e0efff'] }[v];
    const arch = { 500: 'M76 53V29Q76 17 88 17Q100 17 100 29V53', 1000: 'M74 53V32Q74 16 88 16Q102 16 102 32V53M80 53V34Q80 24 88 24Q96 24 96 34V53', 2000: 'M74 53V30L88 13L102 30V53M88 13V53' }[v];
    return svg(`<rect x="2.5" y="2.5" width="115" height="59" rx="6" fill="${paper}"/>`
      + `<rect x="9" y="9" width="102" height="46" rx="3" fill="${pale}" stroke="${dark}" stroke-width="2"/>`
      + `<path d="${arch}" fill="${paper}" stroke="${dark}" stroke-width="3"/>`
      + [[58,16],[64,20],[66,27]].map(([x, y]) => c(x, y, 1.8, '#f6c945', 'none')).join('')
      + text(v === 500 ? 38 : 41, 44, v === 500 ? 38 : 32, v / 100 + '€'), '0 0 120 64');
  }
  const cash = (v) => (v >= 500 ? note(v) : coin(v));

  const till = svg(p('M6 89V50L14 26H84L94 50V89Z',mint) +
    p('M15 8H85V35H15Z','#268e98') + p('M24 15H76V28H24Z','#d4fff2') +
    p('M31 22H69M6 53H94') + dots([[22,44],[36,44],[50,44],[64,44],[78,44]],4,'#fff') +
    p('M7 60H93V92H7Z','#227387') + '<g class="drawer">' +
    '<g class="cashbox">' + p('M5 57H95V76H5Z','#17586a') + p('M10 58H28V74H10ZM32 58H50V74H32Z','#a6d8b0') + dots([[61,66],[74,66],[87,66]],5,gold) + '</g>' +
    p('M3 72H97V95H3Z',mint) + p('M40 83H60') + '</g>');
  window.MarketArt = { pig, till, friend, pal, product, cash, mm };
})();
