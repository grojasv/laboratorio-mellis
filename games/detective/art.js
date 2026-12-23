// The agency's paper cutouts. SVGs are self-contained so a whole lineup can share a page.
(function () {
  'use strict';
  const ink = '#342535', cream = '#fff4d8', honey = '#ffcb57', white = '#fffdf5';
  const edge = (width, color) => width ? ` stroke="${color}" stroke-width="${width}"` : '';
  const path = (d, fill, width = 0, color = ink) =>
    `<path d="${d}" fill="${fill}"${edge(width, color)}/>`;
  const line = (d, color = ink, width = 2) => path(d, 'none', width, color);
  const oval = (x, y, rx, ry, fill, width = 0, color = ink) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${edge(width, color)}/>`;
  const dot = (x, y, r, fill, width = 0, color = ink) => oval(x, y, r, r, fill, width, color);
  const box = (x, y, w, h, r, fill, width = 0, color = ink) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${edge(width, color)}/>`;
  const group = (transform, contents) => `<g transform="${transform}">${contents}</g>`;
  const pair = shapes => shapes + group('translate(120 0) scale(-1 1)', shapes);
  const glint = (x, y, scale = 1, fill = white) =>
    group(`translate(${x} ${y}) scale(${scale})`, path('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9', fill));
  const svg = (size, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 ${size}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

  function owl(outfit = 0) {
    const suits = ['#d89349', '#296697', '#6846ad', '#b43351'];
    const trims = ['#ffe2a1', white, '#c2a7ff', honey];
    const hats = [
      path('M23 33C24 5 88 0 97 33L60 42Z', '#d69348', 3) +
      line('M42 17L46 31M59 13L62 30M75 15L80 31M33 24Q55 17 89 23', '#99542f', 2.7) +
      oval(58, 12, 6, 3.5, '#a46036', 2.5) +
      path('M17 37Q58 21 103 36Q96 44 87 43Q57 37 29 44Q21 44 17 37Z', '#ae6434', 3),
      path('M28 34Q7 14 42 13Q75 -1 94 18Q102 27 89 35Z', white, 3) +
      path('M26 30Q57 21 93 29L91 41Q57 34 29 42Z', '#284977', 3) +
      dot(60, 32, 5, honey) + line('M42 19Q50 14 63 14', '#c5dbea', 3),
      path('M27 37L43 14Q46 3 81 4L70 13L93 36Z', '#6441a0', 3) +
      glint(53, 17, .7, honey) + dot(65, 24, 2, cream) +
      path('M12 37Q65 22 107 36Q104 44 88 43Q58 37 25 44Q14 44 12 37Z', '#9364d7', 3),
      path('M30 39L23 10L45 22L60 4L76 22L97 10L89 39Z', honey, 3) +
      path('M29 32Q59 23 91 32L89 40Q58 33 31 41Z', '#eda040', 2.5) +
      path('M53 22L60 14L67 22L60 31Z', '#fc6261', 2) + pair(dot(24, 10, 4, cream, 2)),
    ];
    return svg('120 120',
      pair(oval(43, 111, 12, 6, '#f7a339', 3)) +
      path('M18 96Q14 67 60 59Q106 67 102 96Q98 114 60 112Q22 114 18 96Z', suits[outfit], 3) +
      pair(path('M33 79L48 76L60 105L33 89L41 87Z', trims[outfit], 2)) +
      dot(60, 106, 3, honey, 1.5) +
      path('M19 48L12 24Q31 26 42 35Q62 28 78 35Q86 26 108 24L101 48C115 76 90 89 60 89C30 89 5 76 19 48Z', '#a46346', 3.2) +
      pair(oval(40, 61, 22, 22, '#ffedc8') + oval(29, 72, 6, 3.5, '#f59a81')) +
      hats[outfit] +
      `<g class="eyes">${pair(dot(41, 58, 11, ink) + dot(38, 54, 4, white) + dot(46, 61, 1.7, white))}</g>` +
      path('M51 69Q60 60 69 69Q63 80 60 80Q57 80 51 69Z', honey, 2.7) +
      pair(path('M23 82Q9 84 11 104Q23 106 34 92Z', '#a46346', 2.7)) +
      line('M93 79L109 106', ink, 10) + line('M93 79L109 106', '#995334', 5) +
      dot(88, 65, 19, '#78def137', 7) + dot(88, 65, 19, 'none', 3, honey) +
      line('M77 58Q80 52 89 52', white, 3) + glint(105, 46, .75, cream));
  }

  // Keep the five things a suspect can wear in the same places on every animal, including the small cards.
  function coat(green) {
    const fabric = green ? '#25b574' : '#985bd9';
    const trim = green ? '#075f4d' : '#553579';
    return path('M7 134C7 101 24 83 60 81C96 83 113 101 113 134Z', fabric, 3.2) +
      path('M9 132L13 114L20 111L23 132M111 132L107 114L100 111L97 132', trim) +
      path('M33 87H87L60 126Z', cream, 2.4) +
      pair(path('M32 88L18 102L32 103L28 111L60 130L42 88Z', fabric, 2.5, trim) +
        line('M32 94L27 99M24 115L25 130', green ? '#83eab2' : '#d7a1fc', 2));
  }
  const cap =
    path('M26 32Q28 9 58 8Q88 5 94 32Z', '#2286fb', 3) +
    line('M60 10Q46 18 47 28M60 10Q78 16 79 29', '#1653b4', 2) +
    oval(59, 8, 6, 3.4, '#144ab4', 2.5) +
    path('M24 30Q54 22 96 29Q109 31 102 37Q87 44 66 40L24 36Z', '#0856d8', 3) +
    line('M42 17Q48 13 53 13M69 31L89 32', '#88d5ff', 3);
  const glasses = pair(dot(39, 57, 15, '#c2ffff2e', 6, white) + dot(39, 57, 15, 'none', 4) +
    line('M29 53L34 48', white, 2.4) + line('M24 55L18 52', ink, 4)) +
    line('M54 56Q60 52 66 56', ink, 4);
  const tie = pair(path('M59 96C36 80 32 84 34 99C32 114 42 110 59 103Z', '#ff343f', 2.8) +
    line('M40 91L46 94', '#ffb2a1', 2.7) + line('M47 100L57 99', '#a6153e', 2.2)) +
    box(53, 91, 14, 15, 5, '#eb2036', 2.6);
  const badge = path('M91 96L96 106L108 108L99 116L101 127L91 122L80 127L82 116L74 108L86 106Z', '#ffcf1c', 2.7) +
    path('M91 102L93 111L81 110L88 108Z', white) + path('M91 113L99 122L91 119L84 123Z', '#e89a00');

  // Furniture is drawn in layers, so the unlocked objects sit on the right surfaces.
  function decorations() {
    return [
      // A rubber tree in a terracotta pot.
      oval(63, 425, 51, 10, '#48293966') +
      line('M63 362Q64 305 60 256M60 306L33 277M62 333L97 302M62 316L94 273M63 350L24 317', '#204a3b', 6) +
      [[60,263,-10],[34,284,-52],[88,278,36],[31,325,-46],[96,308,46],[72,340,65]].map(([x,y,a],i) =>
        group(`translate(${x} ${y}) rotate(${a})`,
          path('M0 5C-21-5-14-36 0-48C14-32 23-5 0 5Z', i%2 ? '#36a478' : '#7fb957', 3, '#173f42') +
          line('M0 3L0-33M0-12L7-21M0-21L-6-28', '#cbdf76', 2))).join('') +
      path('M27 362L38 421Q64 431 88 421L99 362Z', '#d96345', 4) + box(21,350,84,20,5,'#ff9861',4) +
      line('M35 381L48 393L62 381L75 393L90 381', '#ffd688', 5),
      // A brass globe.
      oval(160,299,49,7,'#71383477') + box(128,290,64,10,5,'#d48940',4) +
      line('M160 272V290M182 195A47 47 0 1 1 132 274', ink, 10) +
      line('M160 272V290M182 195A47 47 0 1 1 132 274', honey, 4) +
      dot(160,235,39,'#3f9fcd',4) +
      path('M125 225L132 211L145 203L162 204L171 212L164 218L153 218L150 230L139 234Z M144 239L165 231L176 244L165 254L166 263L153 270L151 252Z M193 224L180 226L174 215L181 208Q190 214 193 224', '#b6d665') +
      line('M138 222Q147 209 158 210', '#fffaca99', 5) + glint(190,201),
      // Trophy.
      box(37,103,64,15,4,'#81443a',4) + box(50,106,38,10,2,honey) +
      line('M47 54C11 37 29 86 55 77M91 54C127 37 109 86 83 77', ink, 12) +
      line('M47 54C11 37 29 86 55 77M91 54C127 37 109 86 83 77', honey, 6) +
      path('M40 43H98Q98 78 75 84L74 96L85 102H53L64 96L63 84Q40 78 40 43Z', '#ffbc25', 4) +
      box(36,38,66,9,4,honey,3) + glint(68,62,1.7) + glint(106,33,.85,honey),
      // Cuckoo clock.
      line('M426 120V167M459 120V152M443 123V194', '#ffd477', 3) +
      oval(426,170,5,11,'#cc873c',2) + oval(459,156,5,11,'#cc873c',2) + dot(443,190,12,honey,3) +
      path('M410 73L443 40L476 73V132H410Z', '#b8663d', 4) +
      line('M402 76L443 35L484 76', ink, 16) + line('M402 76L443 35L484 76', '#ed9654', 9) +
      box(406,126,74,10,4,'#844738',3) + dot(443,99,23,cream,4) +
      line('M443 83V99L456 106',ink,4) + dot(443,99,4,'#ce3c44') +
      path('M434 71V62A9 9 0 0 1 452 62V71Z',ink) + oval(443,66,6,6,'#ef954b') + dot(445,64,1.4,ink),
      // Telescope.
      oval(601,397,80,10,'#48293966') +
      line('M544 393L600 273L663 396M600 275L599 405', ink, 15) +
      line('M544 393L600 273L663 396M600 275L599 405', '#c77542', 8) +
      group('rotate(-27 600 264)',
        box(507,251,80,22,4,'#385974',4) + box(506,245,13,35,3,'#ecab50',4) +
        box(552,243,87,38,4,'#dda050',4) + box(591,237,88,49,3,'#235477',4) +
        line('M602 246H659', '#659cb6', 5) + box(668,232,18,59,3,honey,4) + oval(685,261,8,27,'#97e0e3',4)) +
      dot(600,280,14,honey,4) + dot(600,280,5,'#935739'),
      // Sleeping ginger cat.
      oval(451,436,86,14,'#48293966') + oval(466,404,58,34,'#eb8646',4) +
      line('M473 373L478 386M491 377L496 393M506 386L509 398', '#b5523b', 7) +
      path('M380 411L381 373L400 388Q413 383 426 389L448 376L446 414C443 443 381 439 380 411Z', '#f79855', 4) +
      path('M388 388L397 394L388 399M439 389L429 395L439 399', '#f65f61') +
      line('M391 409Q398 416 405 409M421 409Q428 416 435 409',ink,3.5) +
      oval(413,419,11,7,cream) + path('M409 416H417L413 421Z',ink) +
      line('M516 409Q509 438 449 430', ink, 23) + line('M516 409Q509 438 449 430', '#eb8646', 16) +
      line('M461 431L449 430', cream, 16) + line('M433 359H445L433 371H445M452 337H468L452 353H468',cream,4),
    ];
  }

  // IDs match DCases.characters. Coordinates are shared only where accessories must fit.
  const pink = '#ffae9f', cocoa = '#774138';
  const ears = {
    sharp: (fur, inner) => path('M17 51Q9 23 14 9Q32 13 47 34Z',fur,3) +
      path('M22 40L20 20Q29 23 36 32Z',inner),
    round: (fur, inner) => dot(24,33,19,fur,3) + dot(24,33,11,inner),
    tall: (fur, inner) => path('M19 48C-3 2 21-16 39 35Z',fur,3) +
      path('M23 39C9 10 20-2 31 34Z',inner),
    soft: (fur, inner) => path('M41 32Q28 14 7 28Q5 48 30 47Z',fur,3) +
      path('M30 39Q22 28 13 31Q16 41 30 39',inner),
    floppy: fur => path('M41 31C24 10-1 35 6 72Q13 85 27 68Z',fur,3),
  };
  const antler = line('M32 36Q18 19 24 6M22 23L10 15M25 25L34 12', ink, 10) +
    line('M32 36Q18 19 24 6M22 23L10 15M25 25L34 12', '#b97a4e', 5);
  const stripes = pair(path('M17 51L30 56L17 58M16 62L32 65L19 69M39 31L48 44L49 28',ink)) +
    path('M54 26L60 42L66 26Z',ink);
  const whiskers = pair(line('M26 70L8 66M26 74L9 77', ink, 1.8));
  const flecks = pair(dot(48,73,1.3,cocoa) + dot(43,76,1,cocoa) + dot(48,78,1,cocoa));
  const fringe = path('M42 31Q50 22 65 26L74 34L63 32L67 40L53 33L52 38Z','#fff2c4');
  const eyePatch = (fill, radius = 15) => group('rotate(-27 38 56)',oval(38,56,radius,18,fill));
  const fox = 'M15 49Q17 24 60 24Q103 24 105 49L114 55L108 60L113 66Q103 82 73 87Q60 94 47 87Q17 82 7 66L12 60L6 55Z';
  const cheeks = pair(path('M60 70Q39 45 13 63Q18 80 60 88Z',cream));
  const creatures = [
    { // Fox
      fur:'#f17a3c', ear:ears.sharp('#aa4932',cream), shape:fox, spots:cheeks,
    },
    { // Tabby
      fur:'#f7c693', ear:ears.sharp('#f7c693',pink), spots:pair(path('M18 55L34 59L17 63M37 33L44 43L46 29','#c86643')) +
        path('M52 27L60 42L68 27Z','#c86643'), details:whiskers, nose:'#b3444d',
    },
    { // Rabbit
      fur:'#fffaf0', ear:ears.tall('#fffaf0',pink), nose:'#bb5960',
      details:box(55,78,10,8,2,white,1.4) + line('M60 80V85',ink,1),
    },
    { // Bear
      fur:'#bd784c', ear:ears.round('#bd784c','#854336'), muzzle:'#ffcd8b', noseSize:8,
    },
    { // Panda
      fur:'#fffaf1', ear:dot(25,31,18,ink), spots:pair(eyePatch('#4a4052')), brightEyes:true,
    },
    { // Tiger
      fur:'#ffac37', ear:ears.round(ink,'#fff1c8'), spots:stripes, details:whiskers + flecks,
    },
    { // Mouse
      fur:'#a69ab8', ear:dot(25,30,22,'#a69ab8',3) + dot(25,30,15,pink),
      nose:'#e16a6b', details:whiskers, muzzle:'#f9e3d6',
    },
    { // Puppy
      fur:'#f3c98f', ear:ears.floppy(cocoa), spots:eyePatch('#a76246',17), noseSize:8,
      details:path('M55 77L66 77C68 90 53 89 55 77Z','#ff8186',1.8),
    },
    { // Koala
      fur:'#a8b8c5', ear:dot(23,43,21,'#8e9eb1',3) + dot(23,43,14,'#efe6db'),
      muzzle:'#d7e3e3', noseSize:8, tallNose:true, spots:fringe,
    },
    { // Frog
      fur:'#91cd66', shape:'M11 63Q12 51 18 46C14 17 42 13 54 32H66C78 13 106 17 102 46Q108 51 109 63C107 100 13 100 11 63Z',
      spots:pair(oval(39,53,16,19,'#ecfacf')) + oval(60,74,35,13,'#e1e98b'),
      customMouth:line('M38 71Q60 88 82 71',ink,2.7) + pair(dot(55,66,1.7,'#38643b')),
    },
    { // Piglet
      fur:'#ffacac', ear:ears.soft('#ffa3a7','#e3788b'),
      customMouth:oval(60,72,17,11,'#ff8389',2.4) + pair(oval(54,72,2.6,4,'#7c3d53')),
    },
    { // Monkey
      fur:'#9a573d', ear:ears.round('#a15a42','#f8b777'),
      spots:pair(oval(42,57,23,20,'#ffcf95')) + oval(60,72,30,14,'#ffcf95'),
      customMouth:pair(dot(56,67,1.6,cocoa)) + line('M45 73Q62 87 76 72',ink,2.8),
    },
    { // Wolf
      fur:'#8392ac', ear:ears.sharp('#657190','#f5c1a6'), shape:fox,
      spots:cheeks + path('M42 28Q59 23 78 28L60 56Z','#5d6e8e'), noseSize:7,
    },
    { // Fawn
      fur:'#d88450', ear:antler + ears.soft('#d88450',cream),
      spots:pair(dot(50,37,3,cream) + dot(42,40,2,cream)) + dot(60,32,3,cream),
    },
    { // Raccoon
      fur:'#93959c', ear:ears.sharp('#93959c',ink), shape:fox, brightEyes:true,
      spots:pair(path('M13 57Q31 33 60 51V64Q38 72 26 70Z','#463d52') +
        path('M18 48Q40 30 53 46Q32 41 18 48',cream)),
    },
    { // Cow
      fur:'#fffcf2', ear:path('M25 37Q16 30 25 10Q30 26 44 29Z','#fcc46b',3) + ears.soft(ink,pink),
      spots:eyePatch('#574053',18) + path('M69 27Q94 29 99 44Q70 45 69 27Z','#574053'),
      customMouth:oval(60,74,24,12,'#ffb9ab',2.2) + pair(oval(51,72,2.5,3.8,cocoa)) +
        line('M55 79Q60 82 65 79',cocoa,1.8),
    },
    { // Seal
      fur:'#dce3e4', spots:pair(dot(27,44,3,'#9bafbf') + dot(31,38,2,'#9bafbf')),
      details:whiskers + flecks, muzzle:white, noseSize:7,
    },
    { // Otter
      fur:'#925138', ear:dot(23,43,12,cocoa,3) + dot(23,43,6,'#de8962'),
      spots:oval(60,70,37,17,'#ffdfae'), muzzle:'#ffdfae', details:flecks, noseSize:8,
    },
    { // Lion
      fur:'#ffba51', ear:ears.round('#e78637',cocoa),
      back:pair(dot(38,35,22,'#c9542e',3) + dot(24,56,21,'#c9542e',3) + dot(33,75,20,'#c9542e',3)) +
        oval(60,54,45,41,'#c9542e'),
      shape:'M60 25C114 25 111 90 60 90S6 25 60 25Z', details:flecks, noseSize:7,
    },
    { // Hedgehog
      fur:'#efbe89',
      back:path('M19 81L3 68L11 62L2 49L15 47L9 30L23 31L26 14L41 21L50 8L61 19L76 9L81 23L99 18L96 33L114 33L106 48L118 53L107 64L116 72L97 81Z','#885040',3),
      spots:pair(oval(40,59,19,18,'#ffe2b7')), details:flecks,
    },
  ];

  // The head alone, centred on (60, 57). Three pairs of eyes and an open mouth wait inside for the theatre (see .eyes-… in stage.css).
  function head(id, look = 0) {
    const a = creatures[id] || creatures[0];
    const shape = a.shape || 'M16 59C16 36 34 24 60 24C86 24 104 36 104 59C110 80 85 91 60 91C35 91 10 80 16 59Z';
    const mouth = a.customMouth || (
      oval(60,74,22,12,a.muzzle || cream) +
      line('M60 71V76M51 77Q55 81 60 76Q65 81 69 77',ink,2.2) +
      oval(60,a.tallNose ? 64 : 69,a.noseSize || 5.8,a.tallNose ? 10 : 4.2,a.nose || ink) +
      oval(58,a.tallNose ? 60 : 68,2,1,'#ffffff8c'));
    return (a.ear ? pair(a.ear) : '') +
      path(shape,a.fur,3) + (a.spots || '') + pair(oval(29,69,7,3.5,'#ff7b736b')) +
      (a.details || '') + mouth + `<g class="open">${oval(60,82,6,6,'#7a2238',2)}${oval(60,85,4,2.4,'#ff8189')}</g>` +
      `<g class="eyes">${pair(oval(39,57,5.2,6.6,ink,a.brightEyes ? 1.8 : 0,cream) + dot(37.5,54.7,1.9,white))}</g>` +
      `<g class="joy">${pair(line('M32 59Q39 49 46 59',a.brightEyes ? cream : ink,4))}</g>` +
      `<g class="shut">${pair(line('M32 56Q39 63 46 56',a.brightEyes ? cream : ink,4))}</g>` +
      (look & 1 ? glasses : '') + (look & 2 ? cap : '');
  }
  // What a trace can leave on a suspect: a stain on the left shoulder, or a soaking.
  const splat = 'M24 101C15 95 21 88 28 93C32 86 41 88 39 96C48 96 47 105 40 106C43 114 33 118 30 111C24 117 15 111 20 106C12 106 14 98 24 101Z';
  const stains = { paint: '#3b9bff', honey: '#ffc02e', flour: '#fffdf6', mud: '#7a4a2a' };
  const stain = kind => path(splat,stains[kind],2.6) + (kind === 'honey' ? path('M27 108Q24 122 29 124Q34 122 32 109Z',stains.honey,2.4) : '') + oval(29,97,3,1.8,kind === 'flour' ? '#e6dcc6' : '#ffffffa0');
  const drop = (x, y, s) => group(`translate(${x} ${y}) scale(${s})`, path('M0-9C5-2 7 1 7 5A7 7 0 0 1-7 5C-7 1-5-2 0-9Z','#6fd0ff',2.6,'#1c6fa8') + oval(-2.4,4,1.6,2.6,white));
  const soaked = drop(22,40,1) + drop(97,30,1.15) + drop(105,62,.8) + drop(14,70,.8) + drop(78,100,.8) + drop(46,112,.7) +
    line('M34 21Q30 30 33 38M60 15Q56 24 60 32M86 20Q90 29 86 37','#7fd4ff',4);

  const back = creature => (creature.back || '');
  function face(id, look = 0, extra = {}) {
    const a = creatures[id] || creatures[0];
    const bg = ['#a7ded9','#ffd990','#cddaea','#fcc6b2','#c9dfac'][id % 5];
    return svg('120 130',
      box(0,0,120,130,10,bg) + dot(60,74,58,'#fffdef50') +
      glint(9,94,.66) + glint(110,16,.8) + dot(10,84,1.5,white) +
      coat(look & 16) + back(a) + head(id, look) +
      (look & 4 ? tie : '') + (look & 8 ? badge : '') + (extra.stain ? stain(extra.stain) : '') + (extra.wet ? soaked : ''));
  }

  // The whole animal, for the theatre. Arms, legs and tail are groups that turn on their own joint.
  // viewBox 0 -14 120 206: feet at y = 190.
  const tails = { bushy: [0,12,14], thin: [1,5,6,11,18,7,15], puff: [2,3,4,8,13,19,10], flat: [16,17] };
  function tail(id, fur) {
    const kind = Object.keys(tails).find(k => tails[k].includes(id));
    if (kind === 'bushy') return path('M80 158Q118 160 116 118Q112 108 100 116Q98 142 78 146Z',fur,3) + path('M116 118Q112 108 100 116Q99 126 97 130Q108 134 115 128Z',id === 14 ? ink : cream,2.4);
    if (kind === 'thin') return line('M78 154Q112 162 108 124',ink,12) + line('M78 154Q112 162 108 124',fur,6.5);
    if (kind === 'flat') return path('M76 152Q104 158 112 176Q96 184 74 166Z',fur,3);
    return kind ? dot(88,152,9,fur,3) : '';
  }
  const limb = (d, fill, wide = 15) => line(d,ink,wide + 6) + line(d,fill,wide);
  function body(id, look = 0, o = {}) {
    const a = creatures[id] || creatures[0], green = look & 16;
    const fabric = o.robe || (green ? '#25b574' : '#985bd9'), dark = o.robe ? '#00000040' : green ? '#075f4d' : '#553579';
    const part = (cls, x, y, inner) => `<g class="${cls}" style="transform-origin:${x}px ${y}px">${inner}</g>`;
    const leg = x => part('leg ' + (x < 60 ? 'l' : 'r'), x, 150, limb(`M${x} 148V174`,a.fur,13) + oval(x + (x < 60 ? -3 : 3),183,14,8,a.fur,3));
    const arm = side => {
      const x = side === 'l' ? 38 : 82, out = side === 'l' ? -1 : 1;
      return part('arm ' + side, x, 104, limb(`M${x} 104Q${x + out * 12} 114 ${x + out * 14} 130`,fabric,13) + dot(x + out * 15,137,9,a.fur,3) + (o[side] || ''));
    };
    return part('tail',80,152,tail(id,a.fur)) + leg(47) + leg(73) +
      path('M34 104Q34 88 60 88Q86 88 86 104L92 156Q60 168 28 156Z',fabric,3.2) + line('M60 116V160',dark,2.4) +
      path('M44 90H76L60 116Z',cream,2.2) + dot(60,128,2.6,honey,1.4) + dot(60,142,2.6,honey,1.4) +
      (look & 4 ? group('translate(12 12) scale(.8)',tie) : '') + (look & 8 ? group('translate(-12 -4)',badge) : '') +
      arm('l') + arm('r') + part('head',60,88,back(a) + head(id, look) + (o.hat || ''));
  }
  const actor = (id, look, o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 120 206" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body(id, look, o)}</svg>`;

  // One thing she can be wearing, alone (cropped from the portraits, so it is the very same thing).
  const wear = [['14 34 92 46', glasses], ['16 -2 94 50', cap], ['28 78 64 38', tie], ['70 92 42 40', badge], ['4 78 112 58', null]];
  function thing(bit, on, plain) {
    const [view, shape] = wear[bit];
    const no = !on && bit !== 4 && !plain;
    const [x, y, w, h] = view.split(' ').map(Number), r = Math.max(w, h) / 2 + 6, cx = x + w / 2, cy = y + h / 2;
    return svg2(no ? `${cx - r} ${cy - r} ${2 * r} ${2 * r}` : view, (bit === 4 ? coat(on) : shape) +
      (no ? dot(cx,cy,r - 4,'none',r / 7,'#e0323c') + line(`M${cx - r * .62} ${cy + r * .62}L${cx + r * .62} ${cy - r * .62}`,'#e0323c',r / 7) : ''));
  }
  const svg2 = (view, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const headOnly = (id, look) => svg2('0 -14 120 112', back(creatures[id]) + head(id, look));

  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const frame = '#49303a', oak = '#995039', brass = '#eca951';
  function nightWindow() {
    const village = repeat(5, i => {
      const x = 502 + i*37, y = [161,139,166,126,150][i];
      return box(x,y,36,231-y,0,'#2c2856') +
        path(`M${x-4} ${y}l22 -30l22 30Z`,'#1c254a') +
        repeat(6, j => box(x+6+13*(j%2),y+7+19*Math.floor(j/2),8,12,2,(i+j)%3 ? honey : '#464c80'));
    });
    return box(488,22,209,221,9,oak,6) + box(499,33,187,198,2,'#263563',4) +
      box(503,101,179,128,0,'#485da3') + box(503,130,179,99,0,'#677ac4') +
      dot(620,76,19,'#fff3ba') + dot(629,70,17,'#263563') +
      repeat(16,i => glint(514+(i*29)%153,43+(i*17)%68,.35+(i%3)*.14)) +
      village + line('M592 34V229M499 117H685',ink,15) + line('M592 34V229M499 117H685',oak,8) +
      box(476,229,234,17,5,'#c6794d',4) +
      group('translate(562 0) scale(.5 1)', pair(path('M-100 15H-8Q-15 93-83 143Q-39 170-51 245H-109Z','#a73c47',5) +
        line('M-39 20Q-38 103-90 138Q-66 190-78 235','#d96852',11) +
        box(-110,134,48,20,7,honey,4)));
  }

  function library() {
    const books = ['#367373','#c74d43','#f1a348','#cf6650','#3d5069'];
    return box(-12,10,153,346,4,oak,6) +
      box(7,23,117,302,4,frame,5) +
      repeat(3, i => box(-4,119+i*83,146,11,3,'#cd7846',4)) +
      repeat(12,i => {
        const h = [61,49,65,58][i%4];
        return group(`translate(${12+i%6*18} ${(i<6 ? 201 : 284)-h})`,
          box(0,0,17,h,3,books[i%5],2) +
          line(`M4 10H13M4 15H13M4 ${h-9}H13`,honey,2));
      }) +
      box(-5,300,143,50,5,'#b9603b',4) + dot(64,324,7,honey,3) +
      box(-4,5,157,18,4,'#c77745',4);
  }

  function board() {
    const pin = (x,y) => dot(x,y+3,6,'#924332') + dot(x,y,6,'#cf373c',1.8) + dot(x-2,y-2,2,white);
    return box(164,34,217,165,10,'#63343a',4) + box(173,43,199,147,4,'#c77643',3) +
      repeat(42, i => dot(182+i*71%184,52+i*33%130,1.8,'#a45232')) +
      group('rotate(-10 223 97)',box(188,58,66,79,1,cream,2) + box(194,64,54,55,1,'#558499') +
        path('M198 115L211 93L221 102L232 81L245 115','#93c58a') + dot(210,81,8,honey)) +
      group('rotate(8 324 100)',box(289,60,65,52,1,'#ffde87',2) +
        line('M298 76H340M298 84H336M298 92H325','#ab6041',3)) +
      group('rotate(5 288 147)',box(254,118,71,63,2,cream,2) +
        oval(289,156,14,10,cocoa) + repeat(3,i => dot(275+14*i,138+(i===1 ? -5 : 0),5,cocoa))) +
      line('M220 63L324 65L291 124L220 63','#b52f45',3) + pin(220,63) + pin(324,65) + pin(291,124);
  }

  function desk() {
    return oval(284,401,207,18,'#37213766') +
      box(106,309,339,94,5,oak,5) +
      box(118,326,315,68,4,'#693741',4) +
      repeat(3, i => box(125+103*i,333,95,54,4,'#b9653e',4) +
        box(153+103*i,349,38,19,3,brass,3) + box(159+103*i,354,26,8,2,cream)) +
      path('M86 305L104 277H446L464 305Z','#d58e51',4) + box(85,303,380,17,4,'#be693e',5) +
      line('M95 308H454','#ffbd6d',3) +
      // Open notebook, ink and a magnifying glass.
      path('M212 297L228 269Q262 264 280 274Q299 264 338 268L354 296Q310 292 281 302Q257 294 212 297Z',cream,3) +
      line('M280 274L281 297M230 280H263M227 287H252M299 278H326M298 285H330','#cc9466',2) +
      line('M257 279L282 297',ink,9) + line('M257 279L282 297',oak,5) + oval(246,277,15,10,'#8bdedf',4) +
      line('M239 276L244 272',white,3) +
      // Banker's lamp and pool of light.
      path('M365 220L295 295H447L429 220Z','#ffc95432') +
      oval(401,291,34,7,frame,3) + oval(401,288,29,6,brass,3) +
      line('M403 284V216',ink,13) + line('M403 284V216',brass,7) +
      line('M425 218V257',honey,2) + dot(425,258,4,honey,2) +
      oval(387,225,18,10,'#fffbc2') +
      path('M338 224Q337 199 361 195H413Q436 197 436 224Z','#338672',4) +
      line('M345 224H429',honey,5) + line('M355 205H385','#98e4bd',4);
  }

  let serial = 0;
  function office(items = []) {
    const id = 'agency-' + ++serial;
    const decor = decorations();
    const item = index => items.includes(index) ? `<g data-decor="${index}">${decor[index]}</g>` : '';
    return svg('720 480',
      `<defs>
        <pattern id="${id}-wall" width="38" height="48" patternUnits="userSpaceOnUse">
          <rect width="38" height="48" fill="#245359"/>
          <path d="M19 3L35 24L19 45L3 24Z" fill="none" stroke="#316368" stroke-width="2"/>
          <path d="M19 16L24 24L19 32L14 24Z" fill="#3c6965"/>
        </pattern>
        <radialGradient id="${id}-light">
          <stop stop-color="#ffce6b" stop-opacity=".42"/><stop offset="1" stop-color="#ffbe48" stop-opacity="0"/>
        </radialGradient>
      </defs>` +
      box(0,0,720,360,0,`url(#${id}-wall)`) +
      box(0,251,720,112,0,'#173c46') + repeat(23,i=>line(`M${i*32} 252V350`,'#2c5150',3)) +
      box(-5,245,730,11,1,'#965438',3) + box(-5,331,730,24,2,'#713c37',4) +
      path('M0 355H720V480H0Z','#ae6040') +
      repeat(10,i => line(`M${i*84} 354L${i*125-185} 485`, '#763f33', 3)) +
      line('M0 385H720M0 428H720M0 475H720','#713c37',3) +
      oval(357,426,275,51,'#aa3749',5) + oval(357,426,247,40,'none',4,brass) +
      oval(357,426,220,32,'#773346',3,brass) +
      nightWindow() + library() + board() + item(2) + item(3) +
      dot(386,249,176,`url(#${id}-light)`) +
      desk() + item(0) + item(1) + item(4) + item(5));
  }

  // one of the office's things on its own, for the moment she wins it
  const crop = ['0 208 128 226', '110 182 92 126', '20 26 106 98', '394 28 98 178', '500 222 206 190', '372 362 176 88'];
  const decor = i => svg('0 0', decorations()[i]).replace('0 0 0 0', crop[i]);

  // Reuse the lab's own faces, bows and goggles. Dress only these local copies.
  const twins = [];
  function twin(n) {
    if (twins[n]) return twins[n];
    const sheet = document.createElement('template');
    sheet.innerHTML = window.Mellis.mascotsSVG('wave');
    const kid = sheet.content.querySelectorAll('.kid')[n - 1];
    kid.querySelectorAll('.flask,.wave').forEach(el => el.remove());
    const color = n === 1 ? '#ef5495' : '#3284dd';
    const light = n === 1 ? '#ffc5de' : '#a9e3ff';
    const portrait = kid.innerHTML.replaceAll('#9b5de5', color).replaceAll('#d4b8ff', light);
    const cap = path('M17 37Q21 5 60 5Q99 5 103 37Z',color,3) +
      line('M46 8Q34 17 35 33M74 8Q86 17 85 33',light,4) +
      dot(60,6,4,light,2) + path('M12 38Q60 25 108 38L99 45Q60 36 21 45Z',light,3);
    const lens = line('M96 123L114 148',ink,10) + line('M96 123L114 148',honey,5) +
      dot(87,109,20,'#bdf3ff99',4) + line('M74 107Q76 98 84 97',white,4);
    const scarf = path('M39 108Q60 118 81 108L84 119L74 123L84 143L71 147L62 124Q48 124 36 119Z',color,3);
    twins[n] = svg('120 158', group('translate('+(60-Number(kid.dataset.x))+' -18)',portrait) + cap + scarf + lens);
    return twins[n];
  }
  window.DArt = {
    face, head, headOnly, actor, body, owl, office, decor, twin, thing, stain, stains, splat, drop, furOf: id => creatures[id].fur,
    pen: { ink, cream, honey, white, path, line, oval, dot, box, group, pair, glint, svg: svg2 },
  };
})();
