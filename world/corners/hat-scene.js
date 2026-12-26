// La capelleria d'en Capell: Round 3 full storybook boutique, 4-layer composable hat worlds
// (sky + mid + ground + inhabitants + hat-2 world transformations), integrated guest perches,
// single-row 48px+ controls, and scrolling Mallorcan street parade with fireworks finale.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en }); // spoken whole sentences (<= 8 words, extracted by speech/phrases.mjs)
  const S = (ca, es, en) => ({ ca, es, en }); // display-only labels / titles
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const OWN = W.def('hat').own;
  const { INK, P, C, E, R, star, svg, hatTop, prizes, worldEventHTML } = OWN;
  const HATS = prizes.map((p) => p.id);
  const byId = Object.fromEntries(prizes.map((p) => [p.id, p]));

  // ---------- Pure Lab-Style SVG Icons (ZERO emojis as drawings!) ----------
  const ICO = {
    trumpet: `<svg viewBox="0 0 48 48" aria-hidden="true">
      ${P('M8 22L28 16L38 8V34L28 26L8 24Z', '#ffd23f', 3)}
      ${P('M18 24Q20 34 28 32', 'none', 3)}
      ${E(38, 21, 4.5, 13, '#ff9f1c', 2.8)}
      ${star(43, 9, 4.5, '#ff5d8f', 1.6)}${star(44, 34, 4, '#2ec4b6', 1.6)}
    </svg>`,
    shop: `<svg viewBox="0 0 48 48" aria-hidden="true">
      ${R(8, 20, 32, 22, 3, '#fff3dc', 3)}
      ${P('M19 42V29Q19 25 24 25Q29 25 29 29V42Z', '#2ec4b6', 2.8)}
      ${P('M5 21L9 10H39L43 21Q38 25 33 21Q28 25 24 21Q20 25 15 21Q10 25 5 21Z', '#c9498a', 3)}
      ${P('M15 10L15 21M24 10V21M33 10V21', 'none', 2.4, '#ffd23f')}
    </svg>`,
    prev: `<svg viewBox="0 0 36 36" aria-hidden="true">${P('M22 8L12 18L22 28', 'none', 4.5, INK)}</svg>`,
    next: `<svg viewBox="0 0 36 36" aria-hidden="true">${P('M14 8L24 18L14 28', 'none', 4.5, INK)}</svg>`,
    replay: `<svg viewBox="0 0 40 40" aria-hidden="true">
      ${P('M29 15A10 10 0 1 0 30 24', 'none', 4, INK)}
      ${P('M23 15H31V7', 'none', 4, INK)}
    </svg>`,
    close: `<svg viewBox="0 0 36 36" aria-hidden="true">${P('M10 10L26 26M26 10L10 26', 'none', 4.2, INK)}</svg>`,
    wind: `<svg viewBox="0 0 64 40" aria-hidden="true">
      ${P('M6 16H40Q48 16 48 10Q48 5 42 6', 'none', 4, '#fff')}
      ${P('M12 26H52Q59 26 59 32Q59 37 52 36', 'none', 4, '#d8f6ff')}
      ${P('M4 21H30', 'none', 3.4, '#b8f0ff')}
    </svg>`,
    zzz: `<svg viewBox="0 0 36 36" aria-hidden="true">
      ${P('M8 10H18L8 20H18', 'none', 3.2, '#7b4ca0')}
      ${P('M20 18H28L20 26H28', 'none', 2.8, '#9e6cc4')}
    </svg>`,
    spark: `<svg viewBox="0 0 32 32" aria-hidden="true">${star(16, 16, 11, '#ffd23f', 2.2)}</svg>`,
  };

  // ---------- Pure SVG Burst Particles (NO emojis!) ----------
  const BIT_SVG = {
    star: `<svg viewBox="0 0 32 32">${star(16, 16, 12, '#ffd23f', 2.4)}</svg>`,
    sparkle: `<svg viewBox="0 0 32 32">${P('M16 2L19 13L30 16L19 19L16 30L13 19L2 16L13 13Z', '#fff49c', 2.2)}</svg>`,
    rabbit: `<svg viewBox="0 0 36 36">${P('M12 18Q10 4 15 5Q18 6 17 18Z M24 18Q26 4 21 5Q18 6 19 18Z', '#fffdf8', 2.4)}${C(18, 22, 9, '#fffdf8', 2.6)}${C(15, 21, 1.6, INK, 0)}${C(21, 21, 1.6, INK, 0)}${C(18, 24, 1.5, '#ff8fbd', 0)}</svg>`,
    crab: `<svg viewBox="0 0 36 36">${P('M8 16Q4 10 10 8M28 16Q32 10 26 8', 'none', 3, '#ff5d8f')}${E(18, 22, 11, 7, '#ff5d8f', 2.6)}${C(14, 18, 2, '#fff', 1.4)}${C(22, 18, 2, '#fff', 1.4)}</svg>`,
    bolt: `<svg viewBox="0 0 32 32">${P('M18 3L7 18H16L13 29L25 14H16Z', '#ffd23f', 2.4)}</svg>`,
    drop: `<svg viewBox="0 0 32 32">${P('M16 4Q25 16 25 21A9 9 0 1 1 7 21Q7 16 16 4Z', '#56cfe1', 2.4)}</svg>`,
    bulb: `<svg viewBox="0 0 32 32">${C(16, 13, 8.5, '#fff48f', 2.4)}${R(12, 21, 8, 6, 2, '#9ea6b8', 2.2)}</svg>`,
    gear: `<svg viewBox="0 0 32 32">${C(16, 16, 9, '#ffd23f', 2.6)}${C(16, 16, 3.8, '#fff7d6', 2.2)}${P('M16 3V7M16 25V29M3 16H7M25 16H29M7 7L10 10M22 22L25 25M25 7L22 10M10 22L7 25', 'none', 3.2)}</svg>`,
    lasso: `<svg viewBox="0 0 36 36"><ellipse cx="18" cy="14" rx="12" ry="6.5" fill="none" stroke="${INK}" stroke-width="4.5"/><ellipse cx="18" cy="14" rx="12" ry="6.5" fill="none" stroke="#ffd23f" stroke-width="2.2"/>${P('M18 20Q24 27 16 33', 'none', 2.6)}</svg>`,
    balloon: `<svg viewBox="0 0 32 36">${E(16, 14, 10, 12, '#ff5d8f', 2.4)}${P('M16 26Q13 31 18 35', 'none', 2.2)}</svg>`,
    frog: `<svg viewBox="0 0 36 36">${C(11, 13, 4.5, '#7ed957', 2.2)}${C(25, 13, 4.5, '#7ed957', 2.2)}${E(18, 22, 12, 8.5, '#7ed957', 2.6)}${C(11, 13, 1.8, INK, 0)}${C(25, 13, 1.8, INK, 0)}${P('M12 24Q18 28 24 24', 'none', 2.2)}</svg>`,
    bubble: `<svg viewBox="0 0 32 32">${C(16, 16, 10, '#a8ff78', 2.4)}${C(12, 12, 2.5, '#fff', 0)}</svg>`,
    croissant: `<svg viewBox="0 0 36 32">${P('M6 22Q18 6 30 22Q24 26 18 23Q12 26 6 22Z', '#ffb74d', 2.6)}</svg>`,
    bee: `<svg viewBox="0 0 36 32">${E(15, 10, 5, 7, '#e2f4ff', 2)}${E(22, 10, 5, 7, '#e2f4ff', 2)}${E(18, 19, 10, 7, '#ffd23f', 2.6)}${P('M15 13V25M21 13V25', 'none', 2.6)}</svg>`,
    snow: `<svg viewBox="0 0 32 32">${P('M16 4V28M4 16H28M8 8L24 24M24 8L8 24', 'none', 3.4, '#e6f6ff')}${C(16, 16, 3, '#fff', 1.6)}</svg>`,
    gift: `<svg viewBox="0 0 32 32">${R(6, 11, 20, 17, 3, '#e5383b', 2.4)}${P('M16 11V28M6 19H26', 'none', 3.2, '#ffd23f')}${P('M16 11Q10 4 12 10M16 11Q22 4 20 10', 'none', 2.4, '#ffd23f')}</svg>`,
    crown: `<svg viewBox="0 0 36 32">${P('M5 24L8 10L15 17L18 7L21 17L28 10L31 24Z', '#ffd23f', 2.6)}${C(18, 19, 2.2, '#e5383b', 0)}</svg>`,
    note: `<svg viewBox="0 0 32 32">${P('M13 24V9L25 6V21', 'none', 3, INK)}${E(10, 24, 4.5, 3.2, '#ff5d8f', 2.2)}${E(22, 21, 4.5, 3.2, '#2ec4b6', 2.2)}</svg>`,
    confetti: `<svg viewBox="0 0 32 32">${R(6, 6, 10, 6, 2, '#ff5d8f', 2)}${R(18, 16, 9, 6, 2, '#2ec4b6', 2)}${C(12, 24, 3.5, '#ffd23f', 1.8)}</svg>`,
    rainbow: `<svg viewBox="0 0 36 28">${P('M4 24A14 14 0 0 1 32 24', 'none', 4.5, '#ff5d8f')}${P('M8 24A10 10 0 0 1 28 24', 'none', 4, '#ffd23f')}${P('M12 24A6 6 0 0 1 24 24', 'none', 3.5, '#2ec4b6')}</svg>`,
  };

  // ---------- Spoken Texts (Catalan first, Balearic written standard, ALL <= 8 words!) ----------
  const T = {
    ask: L('Tria un capell i obrirem un món!', '¡Elige un sombrero y abriremos un mundo!', 'Pick a hat to open a world!'),
    locked: L("Aquest capell encara t'espera al joc!", '¡Este sombrero todavía te espera en el juego!', 'That hat is still waiting for you in the game!'),
    empty: L('Guanya capells jugant per obrir els mons!', '¡Gana sombreros jugando para abrir los mundos!', 'Play and win hats to open their worlds!'),
    capellHi: L('Benvingudes a la capelleria! Quin capell voleu?', '¡Bienvenidas a la sombrerería! ¿Qué sombrero queréis?', 'Welcome to the hat shop! Which hat today?'),
    tower: L('Torre de capells! Alerta que caic!', '¡Torre de sombreros! ¡Cuidado, que me caigo!', 'Tower of hats! Watch out, I\'m wobbling!'),
    towerTag: S('Torre de capells!', '¡Torre de sombreros!', 'Tower of Hats!'),
    sneeze: L('Atxuuus! Els capells fan malabars!', '¡Achís! ¡Los sombreros hacen malabares!', 'Atishooo! The hats are juggling!'),
    paradeGo: L('Que comenci la rua pel poble!', '¡Que empiece el desfile por el pueblo!', 'Let the parade through the village begin!'),
    paradeWind: L('Un cop de vent porta un capell!', '¡Un golpe de viento trae un sombrero!', 'A gust of wind brings a hat!'),
    paradeEnd: L('Visca la capelleria! Quina festa més grossa!', '¡Viva la sombrerería! ¡Menuda fiesta!', 'Hooray for the hat shop! What a party!'),
    paradeBanner: S('Visca la capelleria!', '¡Viva la sombrerería!', 'Hooray for the hat shop!'),
    boli: S('En Boli', 'Boli', 'Boli'),
    capell: S('En Capell', 'Sombrerín', 'Hatty'),
  };

  // ---------- Composable 4-Layer World Parts (12 Hats x [sky, mid, ground, inhabitants(mod), mixSky, mixGround, event, perches]) ----------
  const cloud = (x, y, s = 1, fill = '#fffdf8') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-24 6Q-28 -8 -14 -8Q-10 -22 6 -16Q20 -20 22 -4Q32 -2 28 10H-22Q-30 10 -24 6Z', fill, 2.5)}</g>`;
  const cog = (cx, cy, r, fill = '#ffd23f') => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, rad = i % 2 ? r * 0.78 : r;
      pts.push(`${i ? 'L' : 'M'}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)}`);
    }
    return P(pts.join('') + 'Z', fill, 2.4) + C(cx, cy, r * 0.34, '#fff7d6', 2);
  };
  // Hat-2 visual accessory worn/carried by EVERY inhabitant when worlds mix!
  function modBadge(mod, x, y) {
    if (!mod) return '';
    const badges = {
      grad: `<g transform="translate(${x} ${y - 16})">${C(0, 0, 7, '#fff48f', 2.2)}${R(-3.5, 6, 7, 4, 1.5, '#9ea6b8', 1.8)}${P('M-11 -4L-7 -2M11 -4L7 -2M0 -11V-8', 'none', 2, '#ffd23f')}</g>`,
      witch: `<g transform="translate(${x} ${y - 12})">${E(0, 4, 11, 3, '#4c2c72', 2)}${P('M-7 4L0 -10L7 4Z', '#7b4ca0', 2)}${C(0, -10, 2.5, '#7ed957', 0)}</g>`,
      party: `<g transform="translate(${x} ${y - 12})">${P('M-6 5L0 -9L6 5Z', '#ff5d8f', 2)}${C(0, -10, 3, '#ffd23f', 1.6)}</g>`,
      chef: `<g transform="translate(${x} ${y - 13})">${C(-4, -2, 4.5, '#fffdf7', 2)}${C(4, -2, 4.5, '#fffdf7', 2)}${C(0, -5, 5, '#fffdf7', 2)}${R(-6, 1, 12, 4, 1.5, '#fffdf7', 2)}</g>`,
      crown: `<g transform="translate(${x} ${y - 11})">${P('M-7 5L-5 -5L0 0L5 -5L7 5Z', '#ffd23f', 2)}</g>`,
      santa: `<g transform="translate(${x} ${y - 12})">${P('M-7 4Q0 -10 8 0L6 4Z', '#e5383b', 2)}${C(8, 0, 2.6, '#fff', 1.5)}${R(-8, 3, 16, 3.5, 1.8, '#fff', 1.6)}</g>`,
      guard: `<g transform="translate(${x} ${y - 14})">${R(-6, -8, 12, 13, 5, '#3b3355', 2)}${P('M-6 4H6', 'none', 2, '#ffd23f')}</g>`,
      cowboy: `<g transform="translate(${x} ${y - 11})">${E(0, 4, 11, 3, '#c87d44', 2)}${P('M-6 3Q0 -6 6 3Z', '#d99052', 2)}</g>`,
      sunhat: `<g transform="translate(${x} ${y - 11})">${R(-8, -1, 7, 5, 2, '#2a2244', 1.8)}${R(1, -1, 7, 5, 2, '#2a2244', 1.8)}${P('M-1 1H1', 'none', 1.8)}</g>`,
      cap: `<g transform="translate(${x} ${y + 12})">${R(-11, 0, 22, 4.5, 2, '#3a86ff', 2)}${C(-7, 6, 2.4, '#ffd23f', 1.5)}${C(7, 6, 2.4, '#ffd23f', 1.5)}</g>`,
      helmet: `<g transform="translate(${x} ${y - 12})">${P('M-8 4Q0 -10 8 4Z', '#e5383b', 2)}${C(0, -1, 2.5, '#ffd23f', 1.4)}</g>`,
      tophat: `<g transform="translate(${x} ${y - 13})">${R(-5.5, -7, 11, 10, 1.5, '#c9498a', 2)}${E(0, 3, 9, 2.4, '#9e2b6b', 2)}${P('M-5 1H5', 'none', 2, '#ffd23f')}</g>`,
    };
    return badges[mod] || '';
  }

  // Drawn small seats/perches inside each world where guests (api.guests) sit!
  const PERCH = {
    rock: (x, y) => `<g transform="translate(${x} ${y})">${P('M-26 12Q-24 -6 -6 -8Q16 -10 26 12Z', '#9aa6b8', 2.8)}${P('M-12 4Q0 -2 12 4', 'none', 2, '#cfd8e6')}</g>`,
    boat: (x, y) => `<g transform="translate(${x} ${y})">${P('M-28 -2H28L20 12H-20Z', '#d98a4e', 2.8)}${P('M-22 4H22', 'none', 2.2, '#e5383b')}${P('M-34 12Q-18 8 0 12T34 12', 'none', 3, '#d8f6ff')}</g>`,
    stool: (x, y) => `<g transform="translate(${x} ${y})">${P('M-14 0L-18 18M14 0L18 18', 'none', 3.5, '#8d5a2b')}${E(0, 0, 22, 7, '#ff9f45', 2.8)}</g>`,
    shroom: (x, y) => `<g transform="translate(${x} ${y})">${R(-8, 2, 16, 16, 4, '#fff2d8', 2.6)}${P('M-24 4Q0 -18 24 4Z', '#e5383b', 2.8)}${C(-8, -3, 3.2, '#fff', 0)}${C(8, -2, 3, '#fff', 0)}</g>`,
    cushion: (x, y) => `<g transform="translate(${x} ${y})">${E(0, 6, 24, 10, '#c9498a', 2.8)}${P('M-20 6Q0 12 20 6', 'none', 2.4, '#ffd23f')}</g>`,
    chimney: (x, y) => `<g transform="translate(${x} ${y})">${R(-20, 0, 40, 22, 2, '#c1121f', 2.6)}${P('M-22 0Q-10 -6 0 -2Q10 -6 22 0Q14 6 0 4Q-14 6 -22 0Z', '#fffdf8', 2.4)}</g>`,
    cloudSeat: (x, y) => cloud(x, y + 6, 0.95, '#fffdf8'),
    hay: (x, y) => `<g transform="translate(${x} ${y})">${R(-22, -2, 44, 18, 4, '#f4c76b', 2.6)}${P('M-10 -2V16M10 -2V16', 'none', 2.2, '#c87d44')}</g>`,
  };

  // ---------- 12 Composable Living Worlds ----------
  const WORLDS = {
    tophat: {
      name: S('Teatre màgic', 'Teatro mágico', 'Magic Stage'),
      tag: S('amb conills', 'con conejos', 'with rabbits'),
      expr: 'wink', act: 'magic', bits: ['rabbit', 'sparkle', 'star'], tune: [523, 659, 784, 1047],
      say: L('Abracadabra! Un conill del capell!', '¡Abracadabra! ¡Del sombrero sale un conejo!', 'Abracadabra! A rabbit out of the hat!'),
      perches: (pos) => PERCH.cushion(...pos[0]) + PERCH.cushion(...pos[1]) + PERCH.stool(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#2d1650"/>
        ${P('M180 0L34 220H110Z', '#ffd23f', 0)}${P('M180 0L250 220H326Z', '#ff8fbd', 0)}
        ${star(56, 46, 7, '#ffd23f', 1.6)}${star(306, 54, 8, '#56cfe1', 1.6)}${star(180, 34, 6, '#fff6c9', 1.4)}`,
      mid: () => `${P('M0 0H104Q96 144 0 218Z', '#c1121f', 3.4)}${P('M360 0H256Q264 144 360 218Z', '#c1121f', 3.4)}
        ${P('M0 0H360V32Q315 54 270 32Q225 54 180 32Q135 54 90 32Q45 54 0 32Z', '#e5383b', 3.4)}
        ${P('M18 0V190M342 0V190', 'none', 2.4, '#8d0801')}`,
      ground: () => `${R(0, 212, 360, 88, 0, '#b5653d', 3.5)}${P('M0 240H360M0 268H360M80 212L50 300M280 212L310 300', 'none', 2.4, '#8d4828')}
        ${E(180, 232, 118, 22, '#ffd23f', 0)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${P('M46 226Q40 198 52 200Q58 202 54 226Z M64 226Q70 198 58 200Q52 202 56 226Z', '#fffdf8', 2.6)}
        ${C(55, 228, 13, '#fffdf8', 2.8)}${C(51, 226, 2, INK, 0)}${C(59, 226, 2, INK, 0)}${C(55, 230, 2, '#ff8fbd', 0)}${modBadge(mod, 55, 220)}
        ${P('M298 112Q284 96 296 92Q306 96 306 108Q318 96 326 104Q322 118 308 118Z', '#fffdf8', 2.6)}${C(305, 112, 2, INK, 0)}${modBadge(mod, 305, 108)}
      </g>`,
      mixSky: () => `${P('M0 0H360V28Q300 50 240 28Q180 50 120 28Q60 50 0 28Z', '#c1121f', 3)}
        ${star(92, 54, 9, '#ffd23f', 1.8)}${star(274, 52, 9, '#ff8fbd', 1.8)}
        ${P('M124 72Q112 58 122 54Q132 58 134 68Q144 58 152 64Q148 76 134 76Z', '#fffdf8', 2.4)}`,
      mixGround: () => `${R(22, 222, 74, 34, 6, '#6a2c70', 3)}${E(59, 222, 42, 8, '#9e2b6b', 3)}
        ${P('M46 218Q42 192 54 195M72 218Q76 192 64 195', '#fffdf8', 3)}
        ${R(266, 232, 68, 22, 5, '#c1121f', 2.8)}${star(300, 243, 6, '#ffd23f', 1.6)}`,
      event: (s) => svg(
        (s >= 1 ? P('M34 52Q28 10 44 12Q54 14 48 52Z M66 52Q72 10 56 12Q46 14 52 52Z', '#fffdf8', 3.5) + C(50, 46, 18, '#fffdf8', 3.5) + C(44, 44, 2.5, INK, 0) + C(56, 44, 2.5, INK, 0) : '')
        + (s >= 2 ? star(18, 22, 9, '#ffd23f', 2) + star(84, 20, 8, '#ff8fbd', 2) : '')
        + P('M18 52H82L76 92H24Z', '#9b5de5', 4) + R(12, 46, 76, 12, 5, '#ffd23f', 3.5) + star(50, 74, 10, '#fff6c9', 2)
      ),
    },
    sunhat: {
      name: S('Platja', 'Playa', 'Beach'),
      tag: S('amb onades', 'con olas', 'with waves'),
      expr: 'cool', act: 'sway', bits: ['crab', 'drop', 'star'], tune: [659, 784, 880, 1047],
      say: L('Quina onada! El cranc balla!', '¡Qué ola! ¡El cangrejo baila!', 'What a wave! The crab dances!'),
      perches: (pos) => PERCH.rock(...pos[0]) + PERCH.boat(...pos[1]) + PERCH.cushion(...pos[2]),
      sky: (dark) => `<rect width="360" height="300" fill="${dark ? '#2b3a78' : '#70d6ff'}"/>
        ${dark ? C(292, 54, 22, '#fff5b8', 2.8) : C(296, 56, 26, '#ffd23f', 3)}
        ${cloud(78, 52, 1, dark ? '#b8c4e8' : '#fffdf8')}${cloud(194, 38, 0.8, dark ? '#b8c4e8' : '#fffdf8')}`,
      mid: () => `${P('M-10 184Q66 128 148 176Q224 140 310 184Z', '#8ecae6', 3)}
        <rect y="168" width="360" height="62" fill="#219ebc" stroke="${INK}" stroke-width="3"/>
        ${P('M16 190Q56 180 96 190T176 190T256 190T336 190', 'none', 3.2, '#d8f6ff')}
        ${P('M286 170L294 98H316L324 170Z', '#fff8eb', 3)}${R(291, 118, 28, 14, 0, '#e5383b', 2.4)}${R(288, 144, 34, 12, 0, '#e5383b', 2.4)}${P('M290 98L305 78L320 98Z', '#e5383b', 2.8)}`,
      ground: () => `${P('M0 218Q114 196 226 216Q300 228 360 210V300H0Z', '#ffe29a', 3.5)}
        ${P('M36 254Q14 186 54 148', 'none', 8, '#8d5a2b')}${P('M54 148Q12 130 6 160Q32 154 54 148ZM54 148Q88 128 104 156Q76 156 54 148ZM54 148Q48 110 80 118Q70 136 54 148Z', '#4ea84f', 2.8)}
        ${R(256, 234, 52, 34, 4, '#f4c76b', 3)}${R(262, 220, 14, 14, 2, '#f4c76b', 2.6)}${R(288, 220, 14, 14, 2, '#f4c76b', 2.6)}${P('M276 268V250Q282 244 288 250V268Z', '#8d5a2b', 2.4)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${P('M56 264Q46 252 54 246M84 264Q94 252 86 246', 'none', 3.4, '#ff5d8f')}
        ${E(70, 268, 16, 10, '#ff5d8f', 2.8)}${C(64, 262, 3, '#fff', 1.8)}${C(76, 262, 3, '#fff', 1.8)}${C(64, 262, 1.3, INK, 0)}${C(76, 262, 1.3, INK, 0)}${modBadge(mod, 70, 260)}
        ${P('M112 94Q122 84 132 94Q142 84 152 94', 'none', 3, '#fff')}${modBadge(mod, 132, 92)}
      </g>`,
      mixSky: () => `${C(302, 54, 26, '#ffd23f', 3)}
        ${P('M262 54H244M270 80L256 92M302 90V106', 'none', 3.6, '#fff3b0')}
        ${cloud(72, 48, 0.95)}${P('M152 68Q162 58 172 68Q182 58 192 68', 'none', 3, '#fff')}`,
      mixGround: () => `${P('M0 242Q54 214 108 238T216 234T324 238L360 226V300H0Z', '#56cfe1', 3.2)}
        ${P('M14 256Q68 240 122 256T230 256T338 256', 'none', 3.4, '#e6fcff')}
        ${P('M34 246L50 186', 'none', 4, '#8d5a2b')}${P('M18 194Q50 166 82 194Z', '#ff5d8f', 2.8)}`,
      event: (s) => svg(
        (s >= 1 ? P('M6 86Q28 56 50 74T94 64V96H6Z', '#56cfe1', 3.5) : '')
        + P('M24 54Q8 36 22 24Q30 34 32 48 M76 54Q92 36 78 24Q70 34 68 48', '#ff5d8f', 3.5)
        + E(50, 62 + (s % 2 ? -6 : 0), 26, 18, '#ff5d8f', 4)
        + C(40, 52, 5, '#fff', 2.5) + C(60, 52, 5, '#fff', 2.5) + C(40, 52, 2.2, INK, 0) + C(60, 52, 2.2, INK, 0)
        + P('M42 68Q50 75 58 68', 'none', 3)
      ),
    },
    cap: {
      name: S('Parc de patins', 'Parque de patines', 'Skatepark'),
      tag: S('a tota pastilla', 'a toda pastilla', 'at full speed'),
      expr: 'happy', act: 'flip', bits: ['bolt', 'star', 'confetti'], tune: [440, 587, 784, 1175],
      say: L('A tota pastilla! Mira quin salt!', '¡A toda pastilla! ¡Mira qué salto!', 'Full speed! Watch this flip!'),
      perches: (pos) => PERCH.stool(...pos[0]) + PERCH.stool(...pos[1]) + PERCH.rock(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#6ec6ff"/>${C(66, 54, 24, '#ffd23f', 3)}${cloud(214, 46, 0.95)}${cloud(314, 62, 0.78)}`,
      mid: () => `${P('M0 84Q180 112 360 84', 'none', 2.4)}${[42, 92, 142, 192, 242, 292, 336].map((x, i) => P(`M${x - 10} ${90 + Math.sin(x / 55) * 6}H${x + 10}L${x} ${108 + Math.sin(x / 55) * 6}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#3a86ff'][i % 4], 2)).join('')}
        ${P('M0 206Q100 150 200 206Q290 164 360 206V300H0Z', '#74c69d', 3)}`,
      ground: () => `${P('M0 162Q66 236 144 238H216Q294 236 360 162V300H0Z', '#dbe5f4', 3.5)}
        ${P('M0 176Q66 250 144 252H216Q294 250 360 176', 'none', 6.5, '#3a86ff')}
        ${P('M146 270H214', 'none', 5, '#ffd23f')}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${R(36, 252, 42, 10, 5, '#ff5d8f', 2.6)}${C(46, 264, 4, '#ffd23f', 2)}${C(68, 264, 4, '#ffd23f', 2)}
        ${C(57, 238, 11, '#a9b2c9', 2.6)}${C(53, 236, 1.8, INK, 0)}${C(61, 236, 1.8, INK, 0)}${P('M55 241L59 241', 'none', 2, '#ff9f1c')}${modBadge(mod, 57, 232)}
      </g>`,
      mixSky: () => `${P('M24 52L76 52M14 70L60 70M294 48L348 48M304 68L352 68', 'none', 4.5, '#ffd23f')}
        ${P('M0 44Q180 74 360 44', 'none', 2.4)}${[60, 120, 180, 240, 300].map((x, i) => P(`M${x - 10} 52H${x + 10}L${x} 70Z`, i % 2 ? '#3a86ff' : '#ffd23f', 2)).join('')}`,
      mixGround: () => `${P('M0 248Q84 202 150 258H210Q276 202 360 248V300H0Z', '#3a86ff', 3.2)}
        ${P('M26 276L44 264L26 252M334 276L316 264L334 252', 'none', 4, '#ffd23f')}`,
      event: (s) => svg(
        (s >= 1 ? P('M8 26H32M4 44H26M10 62H30', 'none', 4, '#ffd23f') : '')
        + P('M14 78Q50 92 86 78L90 88Q50 100 10 88Z', '#3a86ff', 3.8)
        + C(28, 92, 6, '#ffd23f', 2.8) + C(72, 92, 6, '#ffd23f', 2.8)
        + C(54, 46 - s * 7, 22, '#fffdf7', 4) + P(`M46 ${38 - s * 7}H62L66 ${52 - s * 7}L54 ${60 - s * 7}L42 ${52 - s * 7}Z`, INK, 0)
      ),
    },
    helmet: {
      name: S('Parc de bombers', 'Parque de bomberos', 'Fire Station'),
      tag: S('amb mànega', 'con manguera', 'with a hose'),
      expr: 'happy', act: 'hero', bits: ['drop', 'star', 'sparkle'], tune: [540, 780, 540, 780],
      say: L('Nino-nino! Aigua per salvar el moix!', '¡Nino-nino! ¡Agua para salvar al gato!', 'Nee-naw! Water to rescue the cat!'),
      perches: (pos) => PERCH.stool(...pos[0]) + PERCH.stool(...pos[1]) + PERCH.rock(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#90e0ef"/>${cloud(68, 48, 0.9)}${cloud(286, 44, 0.85)}`,
      mid: () => `${R(66, 78, 228, 152, 8, '#e5383b', 3.5)}${R(58, 66, 244, 18, 5, '#ffd23f', 3.2)}
        ${R(120, 130, 120, 100, 10, '#3d2a52', 3.2)}${P('M120 154H240M120 178H240M120 202H240', 'none', 2.4, '#6e528c')}
        ${C(180, 104, 15, '#ffd23f', 2.8)}${star(180, 104, 8, '#fff6c9', 1.8)}`,
      ground: () => `${R(0, 226, 360, 74, 0, '#b0b9cc', 3.5)}
        ${P('M24 236L52 124M44 236L72 124M29 216H49M35 192H55M41 168H61M47 144H67', 'none', 3.4, '#ffd23f')}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${P('M46 112L42 98L52 106M64 112L68 98L58 106', '#ffac37', 2.4)}
        ${C(55, 118, 12, '#ffac37', 2.8)}${C(51, 116, 1.8, INK, 0)}${C(59, 116, 1.8, INK, 0)}${P('M52 122Q55 125 58 122', 'none', 2)}${modBadge(mod, 55, 112)}
      </g>`,
      mixSky: () => `${C(76, 52, 16, '#e5383b', 2.8)}${C(284, 52, 16, '#3a86ff', 2.8)}
        ${P('M52 24L62 34M98 24L88 34M260 24L270 34M306 24L296 34', 'none', 3.4, '#ffd23f')}
        ${P('M40 120Q180 48 320 120', 'none', 5, '#56cfe1')}`,
      mixGround: () => `${R(28, 226, 28, 44, 6, '#e5383b', 3)}${R(22, 236, 40, 10, 3, '#ffd23f', 2.6)}
        ${P('M56 238Q114 190 156 246Q114 234 56 246Z', '#56cfe1', 2.8)}
        ${P('M298 286L324 194M318 286L344 194M304 264H324M310 240H330M316 216H336', 'none', 3.6, '#ffd23f')}`,
      event: (s) => svg(
        (s >= 1 ? P('M44 46Q18 18 6 42Q24 38 40 52Z', '#56cfe1', 3) + C(14, 24, 5, '#8fe0ff', 2) + C(24, 14, 4, '#8fe0ff', 2) : '')
        + P('M84 94Q92 56 54 52', 'none', 11, INK) + P('M84 94Q92 56 54 52', 'none', 5.5, '#e5383b')
        + R(38, 42, 20, 18, 5, '#ffd23f', 3.5)
        + (s >= 2 ? C(28, 76, 14, '#ffac37', 3) + C(23, 74, 2.2, INK, 0) + C(33, 74, 2.2, INK, 0) : '')
      ),
    },
    grad: {
      name: S("Taller d'invents", 'Taller de inventos', 'Invention Lab'),
      tag: S('amb engranatges', 'con engranajes', 'with clockwork'),
      expr: 'smart', act: 'eureka', bits: ['bulb', 'gear', 'star'], tune: [523, 659, 784, 988, 1047],
      say: L("Eureka! S'encén la bombeta!", '¡Eureka! ¡Se enciende la bombilla!', 'Eureka! The light bulb is on!'),
      perches: (pos) => PERCH.stool(...pos[0]) + PERCH.stool(...pos[1]) + PERCH.cushion(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#5e3a6e"/>
        ${C(180, 92, 42, '#2b2d5c', 3.4)}${star(164, 78, 6, '#ffd23f', 1.4)}${star(198, 104, 5, '#fff6c9', 1.4)}${C(194, 78, 10, '#fff48f', 2)}`,
      mid: () => `${R(12, 28, 114, 200, 6, '#a5683a', 3.4)}${R(234, 28, 114, 200, 6, '#a5683a', 3.4)}
        ${[76, 128, 180].map((y) => `<line x1="18" y1="${y}" x2="120" y2="${y}" stroke="${INK}" stroke-width="3.6"/><line x1="240" y1="${y}" x2="342" y2="${y}" stroke="${INK}" stroke-width="3.6"/>`).join('')}
        ${[[22, 42, '#ff5d8f'], [44, 42, '#ffd23f'], [66, 42, '#2ec4b6'], [88, 42, '#70d6ff'], [246, 42, '#ffd23f'], [268, 42, '#ff8fab'], [290, 42, '#74c69d'], [312, 42, '#a58bff']].map(([x, y, c]) => R(x, y, 18, 34, 3, c, 2.2)).join('')}`,
      ground: () => `${R(0, 224, 360, 76, 0, '#c9884e', 3.5)}${E(180, 260, 112, 22, '#9b5de5', 3)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${C(54, 114, 15, '#9a6b43', 2.8)}${C(48, 112, 5.5, '#fff6df', 2)}${C(60, 112, 5.5, '#fff6df', 2)}${C(48, 112, 2, INK, 0)}${C(60, 112, 2, INK, 0)}${P('M52 117H56L54 122Z', '#ffd23f', 1.6)}${modBadge(mod, 54, 104)}
      </g>`,
      mixSky: () => `${P('M56 0V44M180 0V36M304 0V46', 'none', 2.8)}
        ${C(56, 54, 12, '#fff48f', 2.6)}${C(180, 46, 13, '#fff48f', 2.6)}${C(304, 56, 12, '#fff48f', 2.6)}
        ${cog(112, 62, 16, '#ffd23f')}${cog(252, 56, 14, '#56cfe1')}`,
      mixGround: () => `${R(14, 214, 78, 56, 8, '#56cfe1', 3.2)}${cog(34, 242, 17, '#ffd23f')}${cog(68, 232, 13, '#ff9f45')}
        ${P('M92 240H126L116 254', 'none', 5, '#ffd23f')}
        ${cog(282, 246, 16, '#ffd23f')}${cog(308, 232, 12, '#ff8fbd')}`,
      event: (s) => svg(
        (s >= 1 ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const r = a * Math.PI / 180;
          return P(`M${(50 + Math.cos(r) * 32).toFixed(1)} ${(44 + Math.sin(r) * 32).toFixed(1)}L${(50 + Math.cos(r) * 44).toFixed(1)} ${(44 + Math.sin(r) * 44).toFixed(1)}`, 'none', 3.5, '#ffd23f');
        }).join('') : '')
        + C(50, 44, 24, s >= 1 ? '#fff48f' : '#fffdf2', 4)
        + R(38, 66, 24, 18, 5, '#9ea6b8', 3.5) + P('M40 74H60M42 84H58', 'none', 2.8)
        + P('M44 50Q50 34 56 50', 'none', 3, '#ff9f1c')
      ),
    },
    cowboy: {
      name: S('Sofà al galop', 'Sofá al galope', 'Galloping Sofa'),
      tag: S('al galop', 'al galope', 'at full gallop'),
      expr: 'happy', act: 'gallop', bits: ['lasso', 'star', 'sparkle'], tune: [392, 494, 587, 784],
      say: L('Ihaaa! El sofà galopa!', '¡Yijaaa! ¡El sofá galopa!', 'Yeehaw! The sofa is galloping!'),
      perches: (pos) => PERCH.hay(...pos[0]) + PERCH.hay(...pos[1]) + PERCH.cushion(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#ffbe76"/>${C(292, 62, 28, '#ff7979', 3)}${cloud(82, 50, 0.9, '#fff2d8')}`,
      mid: () => `${P('M0 184L54 118H106L142 184Z M228 184L266 124H318L360 184Z', '#e07a5f', 3)}
        ${P('M44 202V146M28 168H44M44 160H60M28 168V152M60 160V144', 'none', 9, '#2a9d8f')}`,
      ground: () => `${R(0, 182, 360, 118, 0, '#f4a261', 3.4)}
        <g class="hw-sofa">
          ${R(88, 190, 184, 62, 20, '#ff6b6b', 3.6)}${R(78, 214, 28, 42, 10, '#e5383b', 3.2)}${R(254, 214, 28, 42, 10, '#e5383b', 3.2)}
          ${P('M114 252L104 274M246 252L256 274', 'none', 5.5, '#8d5a2b')}
        </g>`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${R(292, 240, 30, 18, 7, '#c87d44', 2.6)}${C(292, 232, 9, '#c87d44', 2.6)}${C(289, 230, 1.8, INK, 0)}${P('M298 258V270M314 258V270', 'none', 3.2)}${modBadge(mod, 292, 226)}
      </g>`,
      mixSky: () => `${star(72, 52, 11, '#ffd23f', 2.2)}${star(288, 56, 11, '#ffd23f', 2.2)}
        <ellipse cx="180" cy="54" rx="44" ry="12" fill="none" stroke="${INK}" stroke-width="6"/><ellipse cx="180" cy="54" rx="44" ry="12" fill="none" stroke="#ffd23f" stroke-width="3"/>`,
      mixGround: () => `${P('M12 246H118M12 266H118M28 232V280M74 232V280M108 232V280', 'none', 5.5, '#c87d44')}
        ${P('M312 270V212M296 234H312M312 226H328M296 234V218M328 226V210', 'none', 9, '#2a9d8f')}`,
      event: (s) => svg(
        `<ellipse cx="50" cy="${36 - s * 5}" rx="34" ry="18" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="50" cy="${36 - s * 5}" rx="34" ry="18" fill="none" stroke="#ffd23f" stroke-width="4"/>`
        + P(`M50 ${54 - s * 5}Q68 72 44 92`, 'none', 6, INK) + P(`M50 ${54 - s * 5}Q68 72 44 92`, 'none', 3, '#ffd23f')
        + (s >= 1 ? star(50, 36 - s * 5, 13, '#ff5d8f', 2.6) : '')
      ),
    },
    party: {
      name: S('Sala de festa', 'Sala de fiesta', 'Party Floor'),
      tag: S('de festa', 'de fiesta', 'at a party'),
      expr: 'laugh', act: 'disco', bits: ['balloon', 'confetti', 'note'], tune: [523, 659, 784, 1047, 784, 1047],
      say: L('Tuuut! Tothom a ballar la conga!', '¡Tuuut! ¡Todos a bailar la conga!', 'Toot! Everybody do the conga!'),
      perches: (pos) => PERCH.cushion(...pos[0]) + PERCH.cushion(...pos[1]) + PERCH.stool(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#3b1d68"/>
        ${P('M180 0L24 230H94Z', '#ff5d8f', 0)}${P('M180 0L266 230H336Z', '#56cfe1', 0)}${P('M180 0L138 230H222Z', '#ffd23f', 0)}`,
      mid: () => `${C(180, 42, 24, '#e2e8f6', 3)}${P('M156 42H204M180 18V66', 'none', 2, INK)}
        ${P('M0 78Q180 116 360 78', 'none', 2.4)}${[36, 84, 132, 228, 276, 324].map((x, i) => P(`M${x - 12} ${86 + (i % 2 ? 8 : 0)}H${x + 12}L${x} ${110 + (i % 2 ? 8 : 0)}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6'][i % 3], 2)).join('')}`,
      ground: () => `${R(0, 216, 360, 84, 0, '#5a2d91', 3.4)}
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 45, 220 + (i % 2) * 32, 45, 32, 0, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][i % 4], 2)).join('')}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${E(52, 138, 16, 20, '#ff5d8f', 2.6)}${P('M52 158Q48 182 56 196', 'none', 2.2)}${modBadge(mod, 52, 126)}
        ${E(308, 134, 16, 20, '#2ec4b6', 2.6)}${P('M308 154Q304 178 312 192', 'none', 2.2)}${modBadge(mod, 308, 122)}
      </g>`,
      mixSky: () => `${P('M180 0L40 200H96Z', 'rgba(255,93,143,.35)', 0)}${P('M180 0L264 200H320Z', 'rgba(86,207,225,.35)', 0)}
        ${P('M0 54Q180 94 360 54', 'none', 2.4)}${[44, 96, 148, 212, 264, 316].map((x, i) => P(`M${x - 12} 64H${x + 12}L${x} 86Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#9b5de5'][i % 4], 2)).join('')}
        ${E(44, 108, 14, 18, '#ff5d8f', 2.4)}${E(316, 106, 14, 18, '#ffd23f', 2.4)}`,
      mixGround: () => `${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 45, 254, 45, 30, 3, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][i % 4], 2.2)).join('')}
        ${R(18, 216, 36, 48, 5, '#3b3355', 2.8)}${C(36, 234, 9, '#ffd23f', 2)}${C(36, 252, 7, '#ff5d8f', 2)}`,
      event: (s) => svg(
        P('M50 4V26', 'none', 3.5)
        + star(50, 56, 30, s % 2 ? '#ffd23f' : '#ff6fb5', 4)
        + star(50, 56, 16, '#2ec4b6', 3)
        + (s >= 1 ? C(16, 86, 6, '#ffd23f', 2) + C(84, 82, 6, '#ff5d8f', 2) + C(50, 92, 5, '#3a86ff', 2) : '')
      ),
    },
    witch: {
      name: S('Bosc màgic', 'Bosque mágico', 'Magic Forest'),
      tag: S('amb granotes', 'con ranas', 'with frogs'),
      expr: 'starry', act: 'float', bits: ['frog', 'bubble', 'sparkle'], tune: [784, 932, 1175, 1568],
      say: L('Puf! Les bombolles tornen granotes!', '¡Puf! ¡Las burbujas se vuelven ranas!', 'Poof! The bubbles turn into frogs!'),
      perches: (pos) => PERCH.shroom(...pos[0]) + PERCH.shroom(...pos[1]) + PERCH.shroom(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#1e1545"/>
        ${C(286, 58, 26, '#fff5b8', 2.8)}${star(56, 46, 7, '#ffd23f', 1.6)}${star(144, 34, 6, '#a8ff78', 1.6)}${star(214, 58, 5, '#ff8fbd', 1.4)}`,
      mid: () => `${P('M0 232L52 98L104 232Z M256 232L308 98L360 232Z M64 232L112 138L160 232Z', '#2c4c48', 3.2)}`,
      ground: () => `${P('M0 226Q180 202 360 226V300H0Z', '#376b4c', 3.4)}${E(180, 256, 86, 18, '#7ed957', 2.8)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${C(56, 246, 5, '#7ed957', 2.2)}${C(72, 246, 5, '#7ed957', 2.2)}${E(64, 256, 14, 10, '#7ed957', 2.8)}${C(56, 246, 1.8, INK, 0)}${C(72, 246, 1.8, INK, 0)}${P('M56 258Q64 264 72 258', 'none', 2.2)}${modBadge(mod, 64, 244)}
      </g>`,
      mixSky: () => `${C(296, 56, 24, '#fff5b8', 2.8)}
        ${P('M18 76Q120 26 240 66T350 42', 'none', 10, 'rgba(168,255,120,.38)')}
        ${star(76, 46, 8, '#a8ff78', 1.8)}${star(164, 38, 7, '#ffd23f', 1.6)}${C(122, 74, 8, '#a8ff78', 2.2)}${C(238, 84, 7, '#7ed957', 2.2)}`,
      mixGround: () => `${E(74, 266, 48, 13, '#7ed957', 2.8)}${E(288, 266, 46, 13, '#a8ff78', 2.8)}
        ${C(62, 244, 8, '#7ed957', 2.2)}${C(88, 236, 6, '#a8ff78', 2)}${C(280, 242, 9, '#7ed957', 2.2)}
        ${PERCH.shroom(306, 246)}`,
      event: (s) => svg(
        (s >= 1 ? C(36, 26, 9, '#7ed957', 3) + C(66, 20, 7, '#a8ff78', 2.8) : '')
        + (s >= 2 ? E(50, 28, 18, 12, '#7ed957', 3) + C(42, 18, 5, '#7ed957', 2.6) + C(58, 18, 5, '#7ed957', 2.6) + C(42, 18, 2, INK, 0) + C(58, 18, 2, INK, 0) : '')
        + P('M16 54Q14 92 50 92Q86 92 84 54Z', '#3b3355', 4) + E(50, 54, 34, 9, '#7ed957', 3.5) + P('M24 90L18 96M76 90L82 96', 'none', 5)
      ),
    },
    chef: {
      name: S('Cuina', 'Cocina', 'Kitchen'),
      tag: S('amb sopa', 'con sopa', 'with soup'),
      expr: 'happy', act: 'toss', bits: ['croissant', 'bubble', 'sparkle'], tune: [392, 523, 659, 784],
      say: L('Xup-xup! La sopa vessa pertot!', '¡Chup-chup! ¡La sopa rebosa por todas partes!', 'Blub, blub! The soup is boiling over!'),
      perches: (pos) => PERCH.stool(...pos[0]) + PERCH.stool(...pos[1]) + PERCH.hay(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#fff4df"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 45, 118, 45, 42, 0, i % 2 ? '#ffe3b3' : '#fff9ee', 1.6)).join('')}`,
      mid: () => `${R(28, 36, 96, 68, 8, '#8be0ff', 3)}${P('M76 36V104M28 70H124', 'none', 2.4)}
        ${R(236, 36, 98, 66, 6, '#e09f56', 3)}${R(246, 48, 32, 24, 4, '#e5383b', 2.2)}${R(288, 48, 36, 24, 4, '#2ec4b6', 2.2)}`,
      ground: () => `${R(0, 204, 360, 96, 0, '#f0d8b6', 3.5)}${R(0, 198, 360, 16, 4, '#e09f56', 3)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${P('M38 258Q58 232 78 258Q68 266 58 260Q48 266 38 258Z', '#ffb74d', 2.8)}${C(52, 250, 2, INK, 0)}${C(64, 250, 2, INK, 0)}${modBadge(mod, 58, 242)}
      </g>`,
      mixSky: () => `${P('M62 84Q48 64 64 46M180 78Q166 56 184 36M294 82Q280 62 296 44', 'none', 4.5, '#fffdf7')}
        ${P('M84 64Q98 46 112 64Q104 68 98 65Q92 68 84 64Z', '#ffb74d', 2.4)}${P('M244 62Q258 44 272 62Q264 66 258 63Q252 66 244 62Z', '#ffb74d', 2.4)}`,
      mixGround: () => `${R(20, 224, 72, 46, 10, '#e5383b', 3.2)}${E(56, 224, 36, 8, '#ffd23f', 2.8)}
        ${C(44, 206, 8, '#fff3b0', 2.2)}${C(66, 200, 10, '#ffe082', 2.2)}
        ${E(288, 268, 48, 12, '#ffe082', 2.6)}`,
      event: (s) => svg(
        P('M62 48L84 12', 'none', 7, INK) + P('M62 48L84 12', 'none', 3.5, '#e09f56')
        + (s >= 1 ? C(34, 34, 11, '#fff3b0', 3) + C(54, 24, 13, '#ffe082', 3) + C(72, 36, 9, '#fff3b0', 3) : '')
        + (s >= 2 ? C(20, 20, 8, '#ffd23f', 2.6) + C(82, 22, 8, '#ff9f45', 2.6) : '')
        + R(16, 48, 68, 44, 10, '#e5383b', 4) + P('M6 58H16M84 58H94', 'none', 5) + E(50, 48, 34, 9, '#ffd23f', 3.5)
      ),
    },
    guard: {
      name: S('Palau', 'Palacio', 'Palace'),
      tag: S('amb abelles', 'con abejas', 'with bees'),
      expr: 'serious', act: 'march', bits: ['bee', 'note', 'star'], tune: [392, 392, 523, 659],
      say: L('Bzz! Una abella al nas… ha, ha, ha!', '¡Bzz! Una abeja en la nariz… ¡ja, ja, ja!', 'Buzz! A bee on my nose… Ha, ha, ha!'),
      perches: (pos) => PERCH.cushion(...pos[0]) + PERCH.cushion(...pos[1]) + PERCH.stool(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#9bd8ff"/>${cloud(66, 46, 0.9)}${cloud(288, 50, 0.85)}`,
      mid: () => `${R(36, 88, 288, 134, 6, '#fff3dc', 3.5)}${P('M136 222V144Q180 112 224 144V222Z', '#ffd23f', 3.2)}
        ${R(36, 68, 30, 22, 2, '#e5383b', 2.8)}${R(294, 68, 30, 22, 2, '#e5383b', 2.8)}
        ${R(68, 124, 38, 48, 16, '#70d6ff', 2.8)}${R(254, 124, 38, 48, 16, '#70d6ff', 2.8)}`,
      ground: () => `${R(0, 220, 360, 80, 0, '#d9c098', 3.5)}${P('M132 220H228L260 300H100Z', '#e5383b', 3)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${R(44, 228, 22, 34, 5, '#e5383b', 2.6)}${C(55, 218, 10, '#ffe3c4', 2.6)}${R(46, 194, 18, 20, 7, '#3b3355', 2.6)}${C(51, 217, 1.5, INK, 0)}${C(59, 217, 1.5, INK, 0)}${modBadge(mod, 55, 198)}
        ${R(294, 228, 22, 34, 5, '#e5383b', 2.6)}${C(305, 218, 10, '#ffe3c4', 2.6)}${R(296, 194, 18, 20, 7, '#3b3355', 2.6)}${C(301, 217, 1.5, INK, 0)}${C(309, 217, 1.5, INK, 0)}${modBadge(mod, 305, 198)}
      </g>`,
      mixSky: () => `${P('M36 0V74L52 60L68 74V0Z M292 0V74L308 60L324 74V0Z', '#e5383b', 2.6)}
        ${E(124, 62, 11, 7, '#ffd23f', 2.4)}${P('M120 56V68M128 56V68', 'none', 2.2)}
        ${E(246, 72, 11, 7, '#ffd23f', 2.4)}${P('M242 66V78M250 66V78', 'none', 2.2)}`,
      mixGround: () => `${R(24, 206, 44, 64, 4, '#fff3dc', 3)}${P('M18 208L46 186L74 208Z', '#e5383b', 2.8)}
        ${R(276, 240, 44, 28, 6, '#e5383b', 2.8)}${E(298, 240, 22, 6, '#fff3dc', 2.4)}`,
      event: (s) => svg(
        (s >= 1 ? P('M10 68Q24 44 42 54Q58 64 76 42', 'none', 3.2, '#ffd23f') : '')
        + E(42, 34 - s * 4, 14, 18, '#e2f4ff', 3) + E(60, 34 - s * 4, 14, 18, '#e2f4ff', 3)
        + E(50, 56 - s * 4, 26, 18, '#ffd23f', 4)
        + P(`M40 ${40 - s * 4}V${72 - s * 4}M52 ${38 - s * 4}V${74 - s * 4}M64 ${42 - s * 4}V${70 - s * 4}`, 'none', 5.5)
        + C(34, 52 - s * 4, 3, INK, 0) + (s >= 2 ? star(82, 26, 10, '#ff6fb5', 2) : '')
      ),
    },
    santa: {
      name: S('Teulades', 'Tejados', 'Roofs'),
      tag: S('amb neu', 'con nieve', 'with snow'),
      expr: 'laugh', act: 'sleigh', bits: ['snow', 'gift', 'star'], tune: [659, 659, 659, 784, 523, 587, 659],
      say: L('Ho, ho, ho! Regals per totes les teulades!', '¡Jo, jo, jo! ¡Regalos por todos los tejados!', 'Ho, ho, ho! Presents for every roof!'),
      perches: (pos) => PERCH.chimney(...pos[0]) + PERCH.chimney(...pos[1]) + PERCH.cloudSeat(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#182459"/>
        ${C(292, 54, 22, '#fff8c9', 2.8)}${star(56, 46, 6, '#ffd23f', 1.5)}${star(140, 36, 5, '#fff', 1.2)}${star(224, 62, 6, '#ffd23f', 1.4)}`,
      mid: () => `${P('M0 300V204L68 162L134 204L200 168L274 206L360 158V300Z', '#7c4558', 3.4)}
        ${P('M0 206L68 162L134 206L200 168L274 208L360 160', 'none', 8, '#fffdf7')}
        ${R(48, 148, 22, 34, 2, '#c1121f', 2.8)}${R(284, 152, 22, 34, 2, '#c1121f', 2.8)}`,
      ground: () => `<g class="hw-sleigh">
        ${P('M76 234Q180 260 284 234L272 198Q230 214 180 214Q126 214 88 190Z', '#e5383b', 3.6)}
        ${P('M62 252Q180 274 298 250Q312 246 308 232', 'none', 5.5, '#ffd23f')}
      </g>`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${P('M40 218L34 202M46 218L52 202', 'none', 2.8, '#8d5a2b')}${C(43, 228, 12, '#c87d44', 2.6)}${C(43, 232, 3.6, '#e5383b', 1.6)}${C(39, 226, 1.6, INK, 0)}${C(47, 226, 1.6, INK, 0)}${modBadge(mod, 43, 220)}
      </g>`,
      mixSky: () => `${P('M0 54Q90 18 180 54T360 44', 'none', 12, 'rgba(86,207,225,.38)')}
        ${[42, 98, 154, 214, 272, 326].map((x, i) => C(x, 42 + (i % 3) * 24, 5, '#fffdf8', 1.6)).join('')}`,
      mixGround: () => `${P('M0 248Q90 226 180 246Q270 224 360 248V300H0Z', '#fffdf8', 3.4)}
        ${R(24, 240, 32, 30, 4, '#e5383b', 2.6)}${P('M40 240V270M24 255H56', 'none', 3.5, '#ffd23f')}
        ${R(300, 238, 34, 32, 4, '#2ec4b6', 2.6)}${P('M317 238V270M300 254H334', 'none', 3.5, '#ff5d8f')}`,
      event: (s) => svg(
        P('M26 32Q50 18 74 32L84 82Q86 94 50 94Q14 94 16 82Z', '#e5383b', 4)
        + P('M24 36Q50 46 76 36', 'none', 6, '#ffd23f')
        + (s >= 1 ? R(24, 14, 24, 22, 4, '#2ec4b6', 3) + P('M36 14V36', 'none', 3.2, '#ffd23f') : '')
        + (s >= 2 ? R(54, 10, 24, 22, 4, '#ff6fb5', 3) + star(66, 21, 5, '#fff6c9', 1.4) : '')
      ),
    },
    crown: {
      name: S('Saló reial', 'Salón real', 'Throne Hall'),
      tag: S('reial', 'real', 'royal'),
      expr: 'happy', act: 'bow', bits: ['crown', 'note', 'sparkle'], tune: [523, 659, 784, 1047, 1318],
      say: L('Ta-ta-taa! Passo jo, la reina!', '¡Ta-ta-taa! ¡Paso yo, la reina!', 'Ta-da! Make way for royalty!'),
      perches: (pos) => PERCH.cushion(...pos[0]) + PERCH.cushion(...pos[1]) + PERCH.cushion(...pos[2]),
      sky: () => `<rect width="360" height="300" fill="#5a2278"/>${star(180, 42, 9, '#ffd23f', 1.8)}`,
      mid: () => `${R(22, 26, 34, 198, 4, '#ffe794', 3.2)}${R(304, 26, 34, 198, 4, '#ffe794', 3.2)}
        ${P('M112 224V82Q180 34 248 82V224Z', '#c1121f', 3.6)}${P('M124 224V94Q180 54 236 94V224Z', '#e5383b', 3)}${star(180, 68, 10, '#ffd23f', 2.2)}`,
      ground: () => `${R(0, 220, 360, 80, 0, '#d9a54c', 3.5)}${P('M126 220H234L266 300H94Z', '#c1121f', 3)}`,
      inhabitants: (mod) => `<g class="hw-critter">
        ${E(56, 256, 18, 12, '#ffac37', 2.6)}${C(44, 244, 9, '#ffac37', 2.6)}${P('M38 236L34 226L44 234M48 236L52 226L46 234', '#ffac37', 2.4)}${C(41, 243, 1.6, INK, 0)}${C(47, 243, 1.6, INK, 0)}${modBadge(mod, 44, 236)}
      </g>`,
      mixSky: () => `${P('M130 62L144 28L164 46L180 20L196 46L216 28L230 62Z', '#ffd23f', 3)}
        ${star(62, 54, 10, '#ffd23f', 2)}${star(298, 54, 10, '#ffd23f', 2)}`,
      mixGround: () => `${P('M116 232H244L296 300H64Z', '#c1121f', 3.2)}${P('M128 232L86 300M232 232L274 300', 'none', 4, '#ffd23f')}
        ${R(20, 236, 44, 30, 5, '#c87d44', 2.8)}${P('M20 248H64', 'none', 4, '#ffd23f')}${star(42, 232, 8, '#ffd23f', 1.8)}`,
      event: (s) => svg(
        P('M12 52L54 40L78 24V84L54 68L12 60Z', '#ffd23f', 4) + E(78, 54, 8, 30, '#ff9f1c', 3.5)
        + R(28, 64, 26, 20, 4, '#e5383b', 3) + star(41, 74, 5.5, '#ffd23f', 1.6)
        + (s >= 1 ? P('M84 42L96 32M86 56H98M84 70L96 80', 'none', 4, '#fff6c9') : '')
      ),
    },
  };

  // ---------- Bespoke Mid/Near Overlays for Standout Two-Hat Pairs ----------
  // Placed cleanly inside x=34..326 so every contraption & critter is huge and 100% in frame upright AND sideways!
  const BESPOKE = {
    'grad+sunhat': () => `
      <!-- Wave-making brass cog machine + sandcastle with cogs + crabs with little glowing lamps! -->
      ${R(36, 174, 72, 54, 8, '#ff9f45', 3.2)}${cog(58, 200, 17, '#ffd23f')}${cog(88, 190, 13, '#56cfe1')}
      ${P('M108 198Q134 182 154 206Q132 218 108 208Z', '#56cfe1', 2.8)}
      ${R(246, 206, 56, 36, 4, '#f4c76b', 3)}${R(252, 192, 14, 14, 2, '#f4c76b', 2.4)}${R(280, 192, 14, 14, 2, '#f4c76b', 2.4)}
      ${cog(274, 224, 14, '#ffd23f')}${cog(296, 210, 10, '#ff8fbd')}
      <g class="hw-critter">
        ${E(92, 248, 15, 9, '#ff5d8f', 2.6)}${C(87, 242, 2.6, '#fff', 1.6)}${C(97, 242, 2.6, '#fff', 1.6)}${modBadge('grad', 92, 240)}
        ${E(240, 250, 14, 9, '#ff5d8f', 2.6)}${C(235, 244, 2.6, '#fff', 1.6)}${C(245, 244, 2.6, '#fff', 1.6)}${modBadge('grad', 240, 242)}
      </g>`,
    'chef+witch': () => `
      <!-- Bubbling green frog-soup cauldron + leaping frogs in chef hats! -->
      ${P('M38 208Q34 252 74 252Q114 252 110 208Z', '#3b3355', 3.2)}${E(74, 208, 36, 9, '#7ed957', 3)}
      ${C(64, 182, 9, '#a8ff78', 2.4)}${C(86, 174, 7, '#7ed957', 2.2)}
      <g class="hw-critter">
        ${E(276, 232, 16, 11, '#7ed957', 2.8)}${C(268, 222, 5, '#7ed957', 2.2)}${C(284, 222, 5, '#7ed957', 2.2)}${modBadge('chef', 276, 222)}
        ${E(104, 246, 14, 9, '#7ed957', 2.6)}${C(98, 238, 4, '#7ed957', 2)}${C(110, 238, 4, '#7ed957', 2)}${modBadge('chef', 104, 236)}
      </g>`,
    'guard+party': () => `
      <!-- Palace guards dancing the conga in party hats! -->
      ${P('M36 250Q180 228 324 250', 'none', 4, '#ffd23f')}
      <g class="hw-critter">
        ${R(68, 226, 22, 28, 4, '#e5383b', 2.6)}${C(79, 216, 10, '#ffe3c4', 2.6)}${modBadge('party', 79, 208)}
        ${R(270, 226, 22, 28, 4, '#e5383b', 2.6)}${C(281, 216, 10, '#ffe3c4', 2.6)}${modBadge('party', 281, 208)}
      </g>`,
    'sunhat+witch': () => `
      <!-- Giant Arc de Sant Martí (Rainbow!) arching over the enchanted beach! -->
      ${P('M34 218A146 136 0 0 1 326 218', 'none', 10, '#ff5d8f')}
      ${P('M44 218A136 126 0 0 1 316 218', 'none', 9, '#ffd23f')}
      ${P('M54 218A126 116 0 0 1 306 218', 'none', 8, '#7ed957')}
      ${P('M64 218A116 106 0 0 1 296 218', 'none', 8, '#56cfe1')}`,
    'cowboy+santa': () => `
      <!-- Galloping sleigh with spinning golden lasso! -->
      <ellipse cx="98" cy="116" rx="34" ry="12" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="98" cy="116" rx="34" ry="12" fill="none" stroke="#ffd23f" stroke-width="2.6"/>
      ${star(264, 112, 11, '#ffd23f', 2)}`,
    'cap+crown': () => `
      <!-- Golden royal turbo ramp + jewels! -->
      ${P('M0 242Q90 198 180 250Q270 198 360 242V268H0Z', '#ffd23f', 3)}
      ${star(62, 228, 9, '#ff5d8f', 1.8)}${star(298, 228, 9, '#56cfe1', 1.8)}`,
  };

  // ---------- 12 Iconic Special Two-Hat Combos (all <= 8 words!) ----------
  const SPECIAL = {
    'grad+sunhat': {
      title: () => S("Platja d'invents!", '¡Playa de inventos!', 'Invention Beach!'),
      line: L("Màquina d'onades i crancs amb llum!", '¡Máquina de olas y cangrejos con luz!', 'Wave machine and lamp crabs!'),
      bits: ['crab', 'gear', 'bulb', 'drop'],
    },
    'chef+witch': {
      title: () => S('Sopa de granotes!', '¡Sopa de ranas!', 'Frog Soup!'),
      line: L('La sopa torna tothom en granotes!', '¡La sopa convierte a todos en ranas!', 'The soup turns everyone into frogs!'),
      bits: ['frog', 'bubble', 'sparkle'],
    },
    'guard+party': {
      title: () => S('Conga al palau!', '¡Conga en el palacio!', 'Palace Conga!'),
      line: L('Els guàrdies del palau ballen la conga!', '¡Los guardias del palacio bailan la conga!', 'The palace guards do the conga!'),
      bits: ['note', 'balloon', 'confetti'],
    },
    'cap+crown': {
      title: (fem) => fem ? S('La reina a tota pastilla!', '¡La reina a toda pastilla!', 'Turbo Queen!') : S('El rei a tota pastilla!', '¡El rey a toda pastilla!', 'Turbo King!'),
      line: (fem) => fem
        ? L('La reina a tota pastilla!', '¡La reina a toda pastilla!', 'Turbo queen on the ramp!')
        : L('El rei a tota pastilla!', '¡El rey a toda pastilla!', 'Turbo king on the ramp!'),
      bits: ['crown', 'bolt', 'star'],
    },
    'cowboy+party': {
      title: () => S('Sofà de festa!', '¡Sofá de fiesta!', 'Party Sofa!'),
      line: L('Ihaaa! Sofà de festa i confeti!', '¡Yijaaa! ¡Sofá de fiesta y confeti!', 'Yeehaw! Party sofa and confetti!'),
      bits: ['lasso', 'balloon', 'confetti'],
    },
    'santa+tophat': {
      title: () => S('Màgia de Nadal!', '¡Magia de Navidad!', 'Christmas Magic!'),
      line: L('Un conill ple de regals!', '¡Un conejo lleno de regalos!', 'A rabbit with lots of presents!'),
      bits: ['rabbit', 'gift', 'snow'],
    },
    'chef+helmet': {
      title: () => S('Rescat a la cuina!', '¡Rescate en la cocina!', 'Kitchen Rescue!'),
      line: L('Nino-nino! A salvar la sopa!', '¡Nino-nino! ¡A salvar la sopa!', 'Nee-naw! Save the boiling soup!'),
      bits: ['drop', 'croissant', 'star'],
    },
    'grad+witch': {
      title: () => S('Escola de màgia!', '¡Escuela de magia!', 'Magic School!'),
      line: L('Els llibres volen i fan màgia!', '¡Los libros vuelan y hacen magia!', 'The flying books cast spells!'),
      bits: ['bulb', 'gear', 'frog'],
    },
    'sunhat+witch': {
      title: () => S("Encanteri d'arc de Sant Martí!", '¡Hechizo de arcoíris!', 'Rainbow Spell!'),
      line: L("Encanteri d'arc de Sant Martí!", '¡Hechizo de arcoíris en la playa!', 'Rainbow spell on the beach!'),
      bits: ['rainbow', 'crab', 'sparkle'],
    },
    'party+tophat': {
      title: () => S('Canó de confeti!', '¡Cañón de confeti!', 'Confetti Cannon!'),
      line: L('Pum! Conills i confeti pertot!', '¡Pum! ¡Conejos y confeti por todas partes!', 'Boom! Rabbits and confetti everywhere!'),
      bits: ['rabbit', 'confetti', 'balloon'],
    },
    'chef+crown': {
      title: () => S('Pastís reial!', '¡Tarta real!', 'Royal Bakery!'),
      line: L('Pastís gegant per a tot el palau!', '¡Tarta gigante para todo el palacio!', 'Giant cake for the whole palace!'),
      bits: ['crown', 'croissant', 'sparkle'],
    },
    'cowboy+santa': {
      title: () => S('Trineu al galop!', '¡Trineo al galope!', 'Galloping Sleigh!'),
      line: L('Ihaaa! Trineu al galop!', '¡Yijaaa! ¡Trineo al galope!', 'Yeehaw! Sleigh at full gallop!'),
      bits: ['snow', 'lasso', 'gift'],
    },
    'crown+guard': {
      title: () => S('Gran banda reial!', '¡Gran banda real!', 'Grand Royal Band!'),
      line: L('Trompetes i tambors al palau!', '¡Trompetas y tambores en el palacio!', 'Trumpets and drums at the palace!'),
      bits: ['crown', 'note', 'bee'],
    },
  };

  const pairKey = (a, b) => [a, b].sort().join('+');
  function sceneOf(modelId, stack) {
    if (!stack.length) {
      return { place: null, mix: null, title: null, line: T.ask, bits: ['star', 'sparkle'], tune: [523, 659], act: 'hop', expr: 'happy', special: false };
    }
    const fem = modelId === 'twin1' || modelId === 'twin2';
    if (stack.length === 1) {
      const h = stack[0], w = WORLDS[h];
      return { place: h, mix: null, title: w.name, line: w.say, bits: w.bits, tune: w.tune, act: w.act, expr: w.expr, special: false };
    }
    if (stack.length >= 3) {
      const allBits = [...new Set(stack.flatMap((h) => WORLDS[h].bits.slice(0, 2)))];
      return { place: stack[0], mix: stack[1], title: T.towerTag, line: T.tower, bits: allBits, tune: [523, 587, 659, 784, 880, 1047], act: 'wobble', expr: 'dizzy', special: false };
    }
    const [h1, h2] = stack, k = pairKey(h1, h2), sp = SPECIAL[k];
    const w1 = WORLDS[h1], w2 = WORLDS[h2];
    const mixedTitle = sp ? sp.title(fem) : S(`${w1.name.ca} ${w2.tag.ca}!`, `${w1.name.es} ${w2.tag.es}!`, `${w1.name.en} ${w2.tag.en}!`);
    return {
      place: h1, mix: h2, title: mixedTitle,
      line: sp ? (typeof sp.line === 'function' ? sp.line(fem) : sp.line) : w2.say,
      bits: sp ? sp.bits : [...w1.bits.slice(0, 2), ...w2.bits.slice(0, 2)],
      tune: [...w1.tune.slice(0, 3), ...w2.tune.slice(-3)],
      act: w2.act, expr: k === 'guard+party' ? 'laugh' : w2.expr, special: !!sp,
    };
  }

  // ---------- Wearable Props Overlaid on Models ----------
  const PROPS = {
    tophat: (cx) => P(`M${cx - 14} 128L${cx - 26} 121V135Z M${cx + 14} 128L${cx + 26} 121V135Z`, '#e5383b', 3) + C(cx, 128, 5, '#ff5d8f', 2.5),
    sunhat: (cx) => R(cx - 24, 82, 21, 14, 6, '#2a2244', 3) + R(cx + 3, 82, 21, 14, 6, '#2a2244', 3) + P(`M${cx - 3} 88H${cx + 3}`, 'none', 3),
    cap: (cx) => P(`M${cx + 32} 118L${cx + 24} 132H${cx + 34}L${cx + 28} 144L${cx + 44} 128H${cx + 34}Z`, '#ffd23f', 2.6),
    helmet: (cx) => P(`M${cx - 24} 134Q${cx} 148 ${cx + 24} 134`, 'none', 7, '#ffd23f'),
    grad: (cx) => C(cx - 13, 89, 10, 'rgba(255,255,255,.35)', 3) + C(cx + 13, 89, 10, 'rgba(255,255,255,.35)', 3) + P(`M${cx - 3} 89H${cx + 3}`, 'none', 3),
    cowboy: (cx) => P(`M${cx - 24} 124H${cx + 24}L${cx} 148Z`, '#e5383b', 3.2) + star(cx, 134, 4.5, '#ffd23f', 1.4),
    party: (cx) => P(`M${cx + 14} 105L${cx + 42} 96L${cx + 40} 108Z`, '#ff5d8f', 2.6) + star(cx + 47, 94, 6, '#ffd23f', 1.8),
    witch: (cx) => P(`M${cx - 34} 124Q${cx} 134 ${cx + 34} 124L${cx + 46} 186Q${cx} 194 ${cx - 46} 186Z`, 'rgba(123,76,160,.45)', 3)
      + P(`M${cx + 32} 148L${cx + 52} 106`, 'none', 4.5, '#6b4226') + star(cx + 54, 101, 9, '#ffd23f', 2.2),
    chef: (cx) => P(`M${cx - 22} 132H${cx + 22}L${cx + 26} 186H${cx - 26}Z`, '#fffdf7', 3) + P(`M${cx + 36} 166V122`, 'none', 4, '#c87d44') + E(cx + 36, 114, 7, 10, '#e09f56', 2.8),
    guard: (cx) => P(`M${cx - 20} 130L${cx + 20} 178M${cx + 20} 130L${cx - 20} 178`, 'none', 5.5, '#ffd23f') + R(cx - 22, 152, 44, 24, 5, '#e5383b', 3) + E(cx, 152, 22, 5.5, '#fff3dc', 2.6),
    santa: (cx) => P(`M${cx - 28} 102Q${cx - 26} 136 ${cx} 138Q${cx + 26} 136 ${cx + 28} 102Q${cx + 12} 114 ${cx} 106Q${cx - 12} 114 ${cx - 28} 102Z`, '#fffdf8', 3.2),
    crown: (cx) => P(`M${cx - 34} 124Q${cx} 136 ${cx + 34} 124L${cx + 46} 186Q${cx} 194 ${cx - 46} 186Z`, 'rgba(229,56,59,.42)', 3)
      + P(`M${cx + 36} 168V114`, 'none', 4.5, '#ffd23f') + star(cx + 36, 108, 9, '#ffd23f', 2.2),
  };

  // ---------- 4 Models: Lab's Own Shared Twins (M.mascotsSVG, each twin singly, NO names!), En Boli & En Capell ----------
  const MODELS = [
    { id: 'twin1', name: null, headY: 32, twin: 'o' },
    { id: 'twin2', name: null, headY: 32, twin: 'p' },
    { id: 'boli', name: T.boli, headY: 46, twin: null },
    { id: 'capell', name: T.capell, headY: 54, twin: null },
  ];

  const TWIN_HTML = {};
  function twinMarkup(which, mini) {
    const key = which + (mini ? 'm' : '');
    if (TWIN_HTML[key]) return TWIN_HTML[key];
    const host = document.createElement('div');
    host.innerHTML = M.mascotsSVG('wave');
    const s = host.querySelector('svg');
    if (s) {
      s.setAttribute('class', 'hat-twin'); // never 'mascots' so Kit.season won't inject seasonal hats!
      // Keep ONLY the requested twin from the lab's shared twin scientists SVG!
      const drop = s.querySelector(which === 'o' ? '.kid-b' : '.kid:not(.kid-b)');
      if (drop) drop.remove();
      s.setAttribute('viewBox', mini
        ? (which === 'o' ? '52 38 96 96' : '132 38 96 96')
        : (which === 'o' ? '30 22 140 175' : '110 22 140 175'));
    }
    return (TWIN_HTML[key] = host.innerHTML);
  }

  function boliSVG(expr, mini) {
    const eyes = expr === 'wink'
      ? C(60, 86, 7.5, '#fff', 2.6) + C(61, 86, 3.6, INK, 0) + P('M84 86Q92 80 98 86', 'none', 3.4)
      : expr === 'cool'
        ? R(50, 78, 22, 14, 5, '#2a2244', 3) + R(78, 78, 22, 14, 5, '#2a2244', 3) + P('M72 85H78', 'none', 3)
        : C(60, 86, 8, '#fff', 2.6) + C(90, 86, 8, '#fff', 2.6) + C(61, 86, 3.8, INK, 0) + C(91, 86, 3.8, INK, 0) + C(63, 83, 1.6, '#fff', 0) + C(93, 83, 1.6, '#fff', 0);
    const mouth = expr === 'laugh'
      ? P('M58 104Q75 124 92 104Z', '#e54b6b', 3) + P('M64 104L68 111L72 104M78 104L82 111L86 104', '#fff', 2)
      : P('M60 105Q75 117 90 105', 'none', 3.4) + P('M65 108L68 114L72 109', '#fff', 1.8);
    const body = P('M46 62L36 42L56 54Z M104 62L114 42L94 54Z', '#ffd23f', 3.5)
      + P('M34 114Q12 118 16 138Q26 142 36 130 M116 114Q138 118 134 138Q124 142 114 130', '#52d1c6', 3.5)
      + E(56, 178, 16, 10, '#2ec4b6', 3.5) + E(94, 178, 16, 10, '#2ec4b6', 3.5)
      + P('M34 128Q30 56 75 56Q120 56 116 128Q114 176 75 176Q36 176 34 128Z', '#52d1c6', 4)
      + E(75, 146, 26, 20, '#b5f4ee', 0) + C(48, 100, 5.5, '#ff8fbd', 0) + C(102, 100, 5.5, '#ff8fbd', 0) + eyes + mouth;
    return mini ? `<svg viewBox="28 40 94 94">${body}</svg>` : `<svg viewBox="0 0 150 194">${body}</svg>`;
  }

  function capellSVG(expr, mini) {
    const eyes = expr === 'wink'
      ? C(60, 118, 4.5, INK, 0) + C(62, 116, 1.7, '#fff', 0) + P('M84 118Q90 112 96 118', 'none', 3.4)
      : C(60, 118, 4.8, INK, 0) + C(90, 118, 4.8, INK, 0) + C(62, 116, 1.8, '#fff', 0) + C(92, 116, 1.8, '#fff', 0);
    const mouth = expr === 'laugh'
      ? P('M64 132H86Q84 146 75 146Q66 146 64 132Z', '#e54b6b', 3)
      : P('M64 134Q75 143 86 134', 'none', 3.4);
    const body = P('M114 82Q138 56 124 80Q136 72 119 92Z', '#2ec4b6', 3.5)
      + E(75, 168, 56, 12, '#9e2b6b', 4)
      + P('M36 164L42 74Q75 60 108 74L114 164Q75 178 36 164Z', '#c9498a', 4)
      + E(75, 74, 33, 8, '#e06da8', 3.5)
      + P('M37 148Q75 162 113 148L114 164Q75 176 36 164Z', '#ffd23f', 3.5)
      + C(48, 128, 6, '#ff8fbd', 0) + C(102, 128, 6, '#ff8fbd', 0) + eyes + mouth;
    return mini ? `<svg viewBox="22 56 108 108">${body}</svg>` : `<svg viewBox="0 0 150 194">${body}</svg>`;
  }

  function avatarMiniSVG(m) {
    if (m.twin) return twinMarkup(m.twin, true);
    return m.id === 'boli' ? boliSVG('happy', true) : capellSVG('happy', true);
  }

  function modelHTML(m, stack, expr, lvOf) {
    const topHat = stack[stack.length - 1];
    const bodyHtml = m.twin ? twinMarkup(m.twin, false) : (m.id === 'boli' ? boliSVG(expr, false) : capellSVG(expr, false));
    const prop = topHat && PROPS[topHat] ? `<svg class="hat-m-prop" viewBox="0 0 150 194" aria-hidden="true">${PROPS[topHat](75)}</svg>` : '';
    const hats = stack.map((hid, idx) => {
      const y = m.headY - idx * 34;
      const rot = idx === 0 ? 0 : idx === 1 ? -5 : 7;
      return `<div class="hat-worn${idx === stack.length - 1 ? ' fresh' : ''}" style="--wy:${y}px;--wr:${rot}deg;z-index:${10 + idx}">${hatTop(hid, lvOf(hid))}</div>`;
    }).join('');
    return `<div class="hat-m-body">${bodyHtml}</div>${prop}<div class="hat-m-hats">${hats}</div>`;
  }

  // ---------- Inside La capelleria d'en Capell (Rich Illustrated Boutique Interior SVG) ----------
  function shopInteriorSVG(dark, wide) {
    const W_ = wide ? 560 : 360, H_ = wide ? 300 : 440;
    const wall = dark ? '#512d5e' : '#fae2cb', stripe = dark ? '#5e356d' : '#f4d3b4';
    const wain = dark ? '#3c214a' : '#d99a62', floor = dark ? '#47284f' : '#c6834c';
    const sky = dark ? '#1a2352' : '#74d0ff';
    const floorY = wide ? 214 : 262;
    const stripes = Array.from({ length: Math.ceil(W_ / 28) }, (_, i) => i % 2 ? `<rect x="${i * 28}" y="0" width="28" height="${floorY}" fill="${stripe}"/>` : '').join('');

    // Left: Tall arched Mallorcan street window with green shutters showing real daylight or night!
    const winX = wide ? 24 : 16, winY = wide ? 44 : 56, winW = wide ? 86 : 82, winH = wide ? 124 : 138;
    const windowSVG = `
      <g class="shop-win">
        <path d="M${winX} ${winY + winH}V${winY + 34}A${winW / 2} 34 0 0 1 ${winX + winW} ${winY + 34}V${winY + winH}Z" fill="${sky}" stroke="${INK}" stroke-width="3.4"/>
        ${dark
          ? C(winX + 26, winY + 38, 12, '#fff5b8', 2.2) + star(winX + 60, winY + 32, 4.5, '#ffd23f', 1.2) + star(winX + 54, winY + 58, 3.5, '#fff', 1)
          : C(winX + 58, winY + 36, 13, '#ffd23f', 2.2) + cloud(winX + 30, winY + 52, 0.55)}
        <!-- Mallorcan roof & sunlit/lit wall outside -->
        ${P(`M${winX + 2} ${winY + winH - 2}V${winY + winH - 42}L${winX + winW / 2} ${winY + winH - 60}L${winX + winW - 2} ${winY + winH - 42}V${winY + winH - 2}Z`, dark ? '#58446e' : '#f4cf97', 2.4)}
        ${R(winX + 26, winY + winH - 36, 20, 22, 3, dark ? '#ffd23f' : '#4a8f63', 2)}
        <!-- Window panes -->
        ${P(`M${winX + winW / 2} ${winY + 2}V${winY + winH}M${winX} ${winY + 72}H${winX + winW}`, 'none', 2.8, '#fff7ea')}
        <!-- Open green Mallorcan shutters -->
        ${R(winX - 15, winY + 26, 15, winH - 28, 3, '#3b9b66', 2.8)}${R(winX + winW, winY + 26, 15, winH - 28, 3, '#3b9b66', 2.8)}
        ${R(winX - 6, winY + winH - 2, winW + 12, 10, 3, '#fff3dc', 2.8)}
      </g>`;

    // Back shelves with striped hatboxes & feather jar (clearly visible above counter & beside mirror!)
    const shX = wide ? 242 : 244, shY = wide ? 56 : 62;
    const shelvesSVG = `
      <g class="shop-shelves">
        ${R(shX, shY + 34, 108, 8, 3, '#a5683a', 2.6)}
        <!-- Striped boutique hatboxes & feather jar -->
        ${R(shX + 6, shY + 8, 32, 26, 4, '#ff8fbd', 2.4)}${R(shX + 3, shY + 4, 38, 7, 3, '#ff5d8f', 2.4)}
        ${R(shX + 46, shY + 10, 22, 24, 6, '#e6f6ff', 2.4)}${P(`M${shX + 52} ${shY + 10}Q${shX + 46} ${shY - 8} ${shX + 60} ${shY - 2}M${shX + 60} ${shY + 10}Q${shX + 70} ${shY - 6} ${shX + 58} ${shY + 2}`, 'none', 3.4, '#ff5d8f')}
        ${R(shX + 74, shY + 6, 28, 28, 4, '#ffd23f', 2.4)}${R(shX + 71, shY + 2, 34, 7, 3, '#ff9f45', 2.4)}
        ${wide ? R(366, 78, 168, 8, 3, '#a5683a', 2.6) + R(376, 52, 34, 26, 4, '#56cfe1', 2.4) + R(373, 48, 40, 7, 3, '#2ec4b6', 2.4) + R(424, 54, 30, 24, 4, '#a58bff', 2.4) + R(468, 50, 36, 28, 4, '#74c69d', 2.4) : ''}
      </g>`;

    // Ornate Gilded Cheval Mirror (behind model)
    const mx = wide ? 170 : 180, my = wide ? 64 : 68, mw = wide ? 86 : 96, mh = wide ? 136 : 154;
    const mirrorSVG = `
      <g class="shop-mirror">
        ${R(mx - mw / 2 - 7, my - 7, mw + 14, mh + 14, mw / 2 + 7, '#ffd23f', 3.4)}
        ${R(mx - mw / 2, my, mw, mh, mw / 2, dark ? '#45316b' : '#e6f5ff', 3)}
        ${P(`M${mx - 22} ${my + 26}L${mx + 14} ${my + 62}M${mx - 28} ${my + 52}L${mx + 20} ${my + 100}`, 'none', 6, 'rgba(255,255,255,.45)')}
        ${star(mx, my - 10, 9, '#ffd23f', 2)}
      </g>`;

    // Right: Boutique counter with En Capell smiling behind it & brass counter bell!
    const cx = wide ? 248 : 254, cy = wide ? 156 : 168;
    const counterSVG = `
      <g class="shop-counter">
        <!-- Counter top & wood panel -->
        ${R(cx, cy + 28, 98, 66, 6, '#b5653d', 3.2)}${R(cx - 5, cy + 22, 108, 12, 4, '#e09f56', 3.2)}
        ${R(cx + 12, cy + 44, 74, 36, 4, '#9a522e', 2.4)}
        <!-- Brass shop bell on counter -->
        ${P(`M${cx + 10} ${cy + 22}Q${cx + 22} ${cy + 6} ${cx + 34} ${cy + 22}Z`, '#ffd23f', 2.4)}${C(cx + 22, cy + 10, 2.5, '#ff9f1c', 1.6)}
      </g>`;

    // Woven Mallorcan rug & cozy guest stools/cushions!
    const rugCx = wide ? 404 : 180, rugCy = wide ? 256 : 368;
    const rugSVG = `${E(rugCx, rugCy, wide ? 136 : 154, wide ? 34 : 52, '#c9498a', 3.2)}${E(rugCx, rugCy, wide ? 112 : 126, wide ? 24 : 38, '#ffd23f', 2.4)}${E(rugCx, rugCy, wide ? 86 : 96, wide ? 16 : 26, '#2ec4b6', 2)}`;

    // Warm hanging pendant lamp
    const lampX = wide ? 390 : 180;
    const lampSVG = `${P(`M${lampX} 0V24`, 'none', 3)}${P(`M${lampX - 24} 38Q${lampX} 16 ${lampX + 24} 38Z`, '#ffd23f', 2.8)}${C(lampX, 41, 6, '#fff7c2', 2)}`;

    // Cozy guest seats firmly grounded on the wooden shop floor (zero floating in air!)
    const shopSeats = wide
      ? PERCH.cushion(50, 268) + PERCH.stool(124, 266) + PERCH.cushion(202, 268)
      : PERCH.cushion(50, 236) + PERCH.stool(310, 234) + PERCH.cushion(100, 226);

    return `<svg viewBox="0 0 ${W_} ${H_}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="${W_}" height="${floorY}" fill="${wall}"/>
      ${stripes}
      <rect y="${floorY - 46}" width="${W_}" height="46" fill="${wain}" stroke="${INK}" stroke-width="3"/>
      <rect y="${floorY}" width="${W_}" height="${H_ - floorY}" fill="${floor}" stroke="${INK}" stroke-width="3.5"/>
      ${P(`M0 ${floorY + 34}H${W_}M0 ${floorY + 72}H${W_}M0 ${floorY + 114}H${W_}`, 'none', 2, dark ? '#351c3d' : '#a86936')}
      ${rugSVG}${windowSVG}${shelvesSVG}${mirrorSVG}${counterSVG}${shopSeats}${lampSVG}
    </svg>`;
  }

  // ---------- Big Round 2-Tiered Wooden & Brass Hat Stand SVG ----------
  function carouselStandSVG() {
    return `<svg viewBox="0 0 320 210" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <!-- Brass central pole & finial -->
      ${R(152, 8, 16, 174, 6, '#ffd23f', 3.4)}${C(160, 10, 9, '#ff9f1c', 3)}
      <!-- Pedestal base -->
      ${P('M112 194Q160 174 208 194L216 204H104Z', '#a5683a', 3.4)}${E(160, 198, 56, 8, '#c87d44', 3)}
      <!-- Lower wide round wooden tier -->
      ${E(160, 166, 146, 22, '#8d5128', 3.6)}
      ${E(160, 158, 146, 20, '#d99a5b', 3.6)}
      ${E(160, 158, 126, 13, '#ffe4b5', 2.2)}
      <!-- Scalloped velvet trim on lower tier -->
      ${P('M18 164Q44 176 70 167Q96 178 122 170Q148 180 174 170Q200 178 226 169Q252 176 278 166Q294 172 302 162', 'none', 4, '#c9498a')}
      <!-- Upper round wooden tier -->
      ${E(160, 82, 118, 18, '#8d5128', 3.6)}
      ${E(160, 75, 118, 16, '#e0a563', 3.6)}
      ${E(160, 75, 98, 10, '#fff0cc', 2.2)}
      ${P('M46 80Q74 90 102 83Q130 92 160 85Q190 92 218 83Q246 90 274 80', 'none', 3.6, '#2ec4b6')}
    </svg>`;
  }

  // ---------- Mallorcan Street Parade Scenery (Multi-Speed Parallax Street + Distinct Friends + Sea Square Arrival!) ----------
  function paradeSkySVG(dark) {
    const sky = dark ? '#1a2352' : '#70d6ff';
    return `<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <rect width="360" height="220" fill="${sky}"/>
      ${dark
        ? C(296, 44, 20, '#fff5b8', 2.6) + star(48, 34, 6, '#ffd23f', 1.4) + star(124, 24, 5, '#fff', 1.2) + star(220, 44, 6, '#ffd23f', 1.4)
        : C(302, 44, 22, '#ffd23f', 2.8) + cloud(72, 42, 0.9) + cloud(204, 34, 0.78)}
    </svg>`;
  }

  function paradeFarRoofsSVG(dark) {
    const hill = dark ? '#3a3466' : '#8ecae6';
    const tree = dark ? '#2a5a4a' : '#4ea84f';
    const roof = dark ? '#6e4554' : '#e08e6d';
    const seg = (ox) => `
      ${P(`M${ox} 160Q${ox + 90} 102 ${ox + 180} 146Q${ox + 280} 96 ${ox + 360} 160V220H${ox}Z`, hill, 2.6)}
      ${E(ox + 48, 122, 10, 32, tree, 2.4)}${E(ox + 68, 130, 8, 24, tree, 2.4)}
      ${P(`M${ox + 124} 152L${ox + 158} 118L${ox + 192} 152Z`, roof, 2.4)}
      ${E(ox + 250, 126, 11, 30, tree, 2.4)}${P(`M${ox + 286} 154L${ox + 324} 122L${ox + 356} 154Z`, roof, 2.4)}`;
    return `<svg viewBox="0 0 720 220" preserveAspectRatio="none" aria-hidden="true">${seg(0)}${seg(360)}</svg>`;
  }

  function paradeStreetStripSVG(dark, friendSVGs) {
    const tone = (d, l) => dark ? d : l;
    const winLit = dark;
    const shutters = (wx, wy) => R(wx - 10, wy, 10, 32, 2, '#3b9b66', 2.2) + R(wx + 28, wy, 10, 32, 2, '#3b9b66', 2.2)
      + R(wx, wy, 28, 32, 2, winLit ? '#ffe680' : '#4d3a68', 2.4);
    const balcony = (wx, wy) => R(wx - 6, wy + 32, 40, 14, 2, 'none', 2.6)
      + P(`M${wx + 4} ${wy + 32}V${wy + 46}M${wx + 14} ${wy + 32}V${wy + 46}M${wx + 24} ${wy + 32}V${wy + 46}`, 'none', 2.2)
      + R(wx - 2, wy + 26, 12, 10, 2, '#d96b43', 2) + C(wx + 4, wy + 23, 5, '#ff5d8f', 1.8)
      + R(wx + 18, wy + 26, 12, 10, 2, '#d96b43', 2) + C(wx + 24, wy + 23, 5, '#ffd23f', 1.8);
    const friendIn = (wx, wy, idx) => {
      const g = friendSVGs[idx % Math.max(1, friendSVGs.length)];
      return g ? `<g transform="translate(${wx - 2} ${wy + 1})"><svg width="32" height="32" viewBox="0 0 100 100">${g}</svg></g>` : '';
    };
    const awning = (x, y, w, c1, c2) => Array.from({ length: 5 }, (_, i) => {
      const sw = w / 5;
      return P(`M${x + i * sw} ${y}H${x + (i + 1) * sw}V${y + 18}Q${x + (i + 0.5) * sw} ${y + 24} ${x + i * sw} ${y + 18}Z`, i % 2 ? c2 : c1, 2.2);
    }).join('');

    // 4 GENUINELY DISTINCT Mallorcan buildings & shops with a DIFFERENT friend on each balcony!
    const block = (ox, seed) => {
      // 1. Marès sandstone townhouse with green shutters & twin balconies
      const b1 = `${R(ox + 4, 62, 134, 154, 3, tone('#9d7a58', '#f4d6a0'), 3.2)}
        ${P(`M${ox - 2} 66L${ox + 71} 40L${ox + 144} 66Z`, '#d96b43', 3.2)}
        ${shutters(ox + 22, 88)}${friendIn(ox + 22, 88, seed)}${balcony(ox + 22, 88)}
        ${shutters(ox + 92, 88)}${balcony(ox + 92, 88)}
        ${P(`M${ox + 56} 216V172A15 15 0 0 1 ${ox + 86} 172V216Z`, '#8d5a2b', 2.8)}`;
      // 2. Mallorcan Bakery ("Forn") with red-and-cream awning & warm bread window
      const b2 = `${R(ox + 144, 78, 128, 138, 3, tone('#a67560', '#f7c59f'), 3.2)}
        ${P(`M${ox + 138} 82L${ox + 208} 58L${ox + 278} 82Z`, '#c85a32', 3.2)}
        ${shutters(ox + 194, 96)}${friendIn(ox + 194, 96, seed + 1)}${balcony(ox + 194, 96)}
        ${R(ox + 158, 158, 98, 56, 4, '#fff2d8', 2.8)}${awning(ox + 152, 146, 110, '#e5383b', '#fffdf8')}
        ${E(ox + 186, 198, 14, 9, '#e09f56', 2.4)}${E(ox + 224, 198, 14, 9, '#d98a4e', 2.4)}`;
      // 3. Tall cream sandstone house with vine trellis & wrought iron
      const b3 = `${R(ox + 278, 48, 138, 168, 3, tone('#987e62', '#f9e3b8'), 3.2)}
        ${P(`M${ox + 272} 52L${ox + 347} 26L${ox + 422} 52Z`, '#d96b43', 3.2)}
        ${shutters(ox + 298, 76)}${balcony(ox + 298, 76)}
        ${shutters(ox + 368, 76)}${friendIn(ox + 368, 76, seed + 2)}${balcony(ox + 368, 76)}
        ${P(`M${ox + 292} 214Q${ox + 286} 166 ${ox + 312} 140`, 'none', 4, '#4ea84f')}
        ${C(ox + 292, 174, 5, '#ff5d8f', 1.6)}${C(ox + 306, 152, 5, '#ffd23f', 1.6)}
        ${P(`M${ox + 332} 216V170A15 15 0 0 1 ${ox + 362} 170V216Z`, '#6b4226', 2.8)}`;
      // 4. Flower & Gelato Shop with turquoise-yellow awning & terracotta flower stand
      const b4 = `${R(ox + 422, 70, 132, 146, 3, tone('#9c6e68', '#f3c6b8'), 3.2)}
        ${P(`M${ox + 416} 74L${ox + 488} 50L${ox + 560} 74Z`, '#c85a32', 3.2)}
        ${shutters(ox + 474, 88)}${friendIn(ox + 474, 88, seed + 3)}${balcony(ox + 474, 88)}
        ${R(ox + 436, 156, 102, 58, 4, '#e6f8ff', 2.8)}${awning(ox + 430, 144, 114, '#2ec4b6', '#ffd23f')}
        ${C(ox + 462, 194, 8, '#ff5d8f', 2)}${C(ox + 488, 194, 8, '#ffd23f', 2)}${C(ox + 514, 194, 8, '#9b5de5', 2)}`;
      return b1 + b2 + b3 + b4;
    };
    const bunting = Array.from({ length: 8 }, (_, s) => {
      const x0 = s * 140;
      return P(`M${x0} 36Q${x0 + 70} 72 ${x0 + 140} 36`, 'none', 2.4)
        + [28, 56, 84, 112].map((dx, i) => P(`M${x0 + dx - 9} ${48 + (i === 1 || i === 2 ? 8 : 0)}H${x0 + dx + 9}L${x0 + dx} ${66 + (i === 1 || i === 2 ? 8 : 0)}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][(s + i) % 4], 1.8)).join('');
    }).join('');
    return `<svg viewBox="0 0 1120 220" preserveAspectRatio="none" aria-hidden="true">${block(0, 0)}${block(560, 2)}${bunting}</svg>`;
  }

  function paradeCobblesSVG(dark) {
    return `<svg viewBox="0 0 720 64" preserveAspectRatio="none" aria-hidden="true">
      <rect width="720" height="64" fill="${dark ? '#493c5c' : '#d6c3a5'}" stroke="${INK}" stroke-width="3.2"/>
      ${Array.from({ length: 18 }, (_, i) => E(20 + i * 40, 22 + (i % 2) * 18, 15, 5.5, dark ? '#5b4d70' : '#c4ae8c', 1.8)).join('')}
    </svg>`;
  }

  // Arrival Square: opens onto the Mediterranean Sea, the Campanar Church Tower ONLY HERE, and friends gathered around!
  function paradePlazaSVG(dark, friendSVGs) {
    const sea = dark ? '#1f4e78' : '#219ebc';
    const stone = dark ? '#9a7a5c' : '#f2cf94';
    const crowd = [0, 1, 2, 3].map((i) => {
      const g = friendSVGs[i % Math.max(1, friendSVGs.length)];
      const px = [16, 62, 266, 308][i], py = [152, 146, 146, 152][i];
      return g ? `<g transform="translate(${px} ${py})"><svg width="40" height="40" viewBox="0 0 100 100">${g}</svg></g>` : '';
    }).join('');
    return `<svg viewBox="0 0 360 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <!-- Shimmering Mediterranean Sea & sailboats -->
      <rect y="114" width="360" height="86" fill="${sea}" stroke="${INK}" stroke-width="3"/>
      ${P('M16 138Q56 130 96 138T176 138T256 138T336 138', 'none', 3, dark ? '#568bb8' : '#d8f6ff')}
      ${P('M34 134H66L58 142H40Z', '#fff', 2.2)}${P('M50 134V106L64 130Z', '#fffdf8', 2.2)}${P('M48 134V112L36 130Z', '#ff5d8f', 2.2)}
      ${P('M276 138H310L302 146H282Z', '#fff', 2.2)}${P('M292 138V112L308 134Z', '#fffdf8', 2.2)}${P('M290 138V118L278 134Z', '#ffd23f', 2.2)}
      <!-- Mallorcan Campanar Church Tower rising ONLY at the arrival square! -->
      ${R(146, 34, 68, 128, 3, stone, 3.4)}
      ${P('M140 36L180 4L220 36Z', '#d96b43', 3.4)}${P('M180 -6V6M174 0H186', 'none', 3.2, '#ffd23f')}
      ${P('M166 86V56A14 14 0 0 1 194 56V86Z', dark ? '#ffd23f' : '#3d2a52', 2.8)}${C(180, 70, 5.5, '#ffd23f', 1.8)}
      ${C(180, 114, 13, '#fff6dc', 2.6)}${P('M180 105V114L187 118', 'none', 2.2)}
      <!-- Festive square bunting -->
      ${P('M0 92Q90 124 146 78M214 78Q270 124 360 92', 'none', 2.4)}
      ${[30, 70, 110, 250, 290, 330].map((x, i) => P(`M${x - 9} 102H${x + 9}L${x} 118Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6'][i % 3], 1.8)).join('')}
      <!-- Stone promenade balustrade overlooking the sea -->
      ${R(0, 168, 360, 12, 2, stone, 2.8)}
      ${Array.from({ length: 12 }, (_, i) => R(12 + i * 30, 180, 8, 18, 2, stone, 2)).join('')}
      <!-- Friends from other corners gathered around the square cheering! -->
      ${crowd}
      <!-- Sunlit Mallorcan stone square -->
      <rect y="196" width="360" height="84" fill="${dark ? '#54456a' : '#e6d2b5'}" stroke="${INK}" stroke-width="3.2"/>
      ${E(180, 236, 124, 24, dark ? '#655480' : '#f4e4c8', 2.4)}
    </svg>`;
  }

  function fireworksSVG() {
    const burst = (cx, cy, r, col) => Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<line x1="${(cx + Math.cos(a) * r * 0.25).toFixed(1)}" y1="${(cy + Math.sin(a) * r * 0.25).toFixed(1)}" x2="${(cx + Math.cos(a) * r).toFixed(1)}" y2="${(cy + Math.sin(a) * r).toFixed(1)}" stroke="${col}" stroke-width="3.8" stroke-linecap="round"/>`;
    }).join('') + star(cx, cy, r * 0.34, '#fff7c2', 1.6);
    return `<svg viewBox="0 0 360 180" aria-hidden="true">
      <g class="fw-b fw-1">${burst(78, 56, 36, '#ffd23f')}</g>
      <g class="fw-b fw-2">${burst(184, 44, 44, '#ff5d8f')}</g>
      <g class="fw-b fw-3">${burst(286, 62, 34, '#56cfe1')}</g>
    </svg>`;
  }

  // ---------- Styles ----------
  function ensureStyle() {
    if (document.getElementById('hat-scene-css')) return;
    const st = document.createElement('style');
    st.id = 'hat-scene-css';
    st.textContent = `
      .hat-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; container-type: size; user-select: none; -webkit-user-select: none; touch-action: pan-y; }

      /* Integrated guests: smaller & firmly grounded on seats/floor (NEVER floating in sky!) */
      .hat-w ~ .w-guest { width: clamp(40px, 11.8%, 50px) !important; transition: left .55s cubic-bezier(.3,1.2,.5,1), top .55s cubic-bezier(.3,1.2,.5,1), transform .35s; }
      @media (orientation: landscape) { .hat-w ~ .w-guest { width: clamp(36px, 8%, 46px) !important; } }
      @media not (min-aspect-ratio: 1/1) {
        .hat-w.in-world ~ .w-guest:nth-child(1 of .w-guest) { left: 14% !important; top: 75% !important; }
        .hat-w.in-world ~ .w-guest:nth-child(2 of .w-guest) { left: 86% !important; top: 76% !important; }
        .hat-w.in-world ~ .w-guest:nth-child(3 of .w-guest) { left: 26% !important; top: 71% !important; }
      }
      @media (min-aspect-ratio: 1/1) {
        .hat-w.in-world ~ .w-guest:nth-child(1 of .w-guest) { left: 11% !important; top: 74% !important; }
        .hat-w.in-world ~ .w-guest:nth-child(2 of .w-guest) { left: 89% !important; top: 74% !important; }
        .hat-w.in-world ~ .w-guest:nth-child(3 of .w-guest) { left: 22% !important; top: 72% !important; }
      }
      body:has(.hat-parade:not([hidden])) :is(.w-guest, .w-say) { visibility: hidden !important; }
      .hat-w.guest-cheer ~ .w-guest { animation: hat-guest-hop .55s ease-in-out; }
      @keyframes hat-guest-hop { 40% { transform: translate(-50%,-100%) translateY(-14px) scale(1.08); } }

      /* ONE clean top row: 48px+ targets, only what she needs! */
      .hat-top {
        position: absolute; left: 8px; right: 8px; top: 6px; z-index: 60;
        display: flex; align-items: center; justify-content: space-between; gap: 6px; pointer-events: none;
      }
      .hat-cast { display: flex; align-items: center; gap: 6px; pointer-events: auto; }
      .hat-av {
        width: 48px; height: 48px; padding: 2px; border-radius: 50%;
        border: 3px solid ${INK}; background: rgba(255,250,242,.95);
        box-shadow: 0 3px 0 ${INK}; cursor: pointer; position: relative; overflow: hidden;
        transition: transform .16s, background .2s;
      }
      .hat-av.on { background: #ffd23f; transform: scale(1.08); box-shadow: 0 3px 0 ${INK}, 0 0 0 3px #fff; }
      .hat-av:active { transform: scale(.92); }
      .hat-av svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .hat-av-dot {
        position: absolute; right: 2px; bottom: 2px; min-width: 17px; height: 17px; padding: 0 3px;
        border-radius: 99px; background: #e5383b; color: #fff; border: 2px solid ${INK};
        font: 700 10px/13px inherit; text-align: center;
      }
      .hat-parade-btn {
        pointer-events: auto; min-width: 52px; height: 48px; padding: 4px 10px;
        border-radius: 999px; border: 3px solid ${INK}; background: #ffd23f;
        box-shadow: 0 3px 0 ${INK}; cursor: pointer; display: grid; place-items: center;
        transition: transform .15s;
      }
      .hat-parade-btn[hidden] { display: none; }
      .hat-parade-btn:active { transform: scale(.92); }
      .hat-parade-btn svg { width: 32px; height: 32px; display: block; }

      /* ==================== MODE A: INSIDE THE HAT SHOP ==================== */
      .hat-shop { position: absolute; inset: 0; z-index: 10; overflow: hidden; overflow: clip; transition: opacity .35s, transform .35s; }
      .hat-w.in-world .hat-shop { opacity: 0; pointer-events: none; transform: scale(.96); }
      .hat-shop-bg { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
      .hat-shop-bg svg { width: 100%; height: 100%; display: block; }

      /* En Capell smiling behind the shop counter (tappable!) */
      .hat-shop-keeper {
        position: absolute; right: 6%; top: 24%; width: 22%; height: 22%; z-index: 4;
        background: none; border: 0; padding: 0; cursor: pointer;
      }
      .hat-shop-keeper svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .hat-shop-keeper:active { transform: scale(.94) translateY(2px); }

      /* Active model standing in front of the gilded shop mirror */
      .hat-shop-model {
        position: absolute; left: 50%; top: 15%; transform: translateX(-50%);
        width: min(34cqw, 34cqh); height: min(34cqw, 34cqh); z-index: 5;
        background: none; border: 0; padding: 0; cursor: pointer;
      }
      .hat-shop-model:active { transform: translateX(-50%) scale(.95); }

      /* BIG ROUND 2-TIERED TURNING HAT STAND in the middle of the shop! */
      .hat-carousel {
        position: absolute; left: 3%; right: 3%; bottom: 2%; height: 47%; z-index: 8;
        overflow: hidden; overflow: clip; touch-action: pan-y; cursor: grab;
      }
      .hat-carousel:active { cursor: grabbing; }
      .hat-carousel-art {
        position: absolute; inset: 0; pointer-events: none; transition: transform .24s cubic-bezier(.3,1.3,.5,1);
      }
      .hat-carousel-art svg { width: 100%; height: 100%; display: block; }
      .hat-sides { position: absolute; inset: 0; overflow: hidden; overflow: clip; }
      .hat-side {
        position: absolute; inset: 0;
        transition: transform .36s cubic-bezier(.3,1.2,.5,1), opacity .26s;
      }
      .hat-side.off { transform: translateX(260%); opacity: 0; visibility: hidden; pointer-events: none; }

      /* Individual hat slots on the 2 curved tiers: LARGE (>= 62px), NEVER cut off! */
      .hat-slot {
        position: absolute; transform: translate(-50%, -100%);
        width: clamp(60px, 21cqw, 74px); height: clamp(60px, 21cqw, 74px);
        padding: 0; border: 0; background: none; cursor: pointer;
        display: grid; place-items: center; transition: transform .18s;
      }
      .hat-slot svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 4px 0 rgba(58,58,92,.28)); }
      .hat-slot:active { transform: translate(-50%, -100%) scale(.9); }
      .hat-slot.on { transform: translate(-50%, -100%) translateY(-6px) scale(1.08); }
      .hat-slot.on svg { filter: drop-shadow(0 0 8px #ffd23f) drop-shadow(0 4px 0 ${INK}); }
      .hat-slot.sleep svg { animation: hat-doze 2.8s ease-in-out infinite; }
      .hat-slot.awake svg { animation: hat-perk .42s cubic-bezier(.3,1.6,.5,1); }
      .hat-slot .hat-z {
        position: absolute; right: 2px; top: -4px; width: 22px; height: 22px; pointer-events: none;
        opacity: 0; transition: opacity .25s;
      }
      .hat-slot.sleep .hat-z { opacity: .95; animation: hat-z-float 2.2s ease-in-out infinite; }
      @keyframes hat-doze { 50% { transform: translateY(2px) scale(1.03, .95); } }
      @keyframes hat-perk { 40% { transform: translateY(-9px) rotate(-6deg) scale(1.1); } }
      @keyframes hat-z-float { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(4px, -6px); } }

      /* Unwon hats: soft silhouettes in their exact place on the stand! */
      .hat-slot.hat-ghost { opacity: .82; }
      .hat-slot.hat-ghost svg { filter: saturate(.18) brightness(1.02) opacity(.72) drop-shadow(0 3px 0 rgba(58,58,92,.28)); }
      .hat-slot.hat-ghost::after {
        content: ''; position: absolute; left: 50%; top: 50%; width: 20px; height: 20px;
        transform: translate(-50%, -50%); border-radius: 50%;
        border: 2px dashed rgba(255,255,255,.78); pointer-events: none;
      }

      /* Clean brass turning buttons flanking the pedestal base (NEVER over any hat!) */
      .hat-turn {
        position: absolute; left: 4px; right: 4px;
        bottom: 0; z-index: 14;
        display: flex; align-items: center; justify-content: space-between;
        pointer-events: none;
      }
      .hat-turn-btn {
        pointer-events: auto; width: 48px; height: 48px; padding: 6px; border-radius: 50%;
        border: 3px solid ${INK}; background: #ffd23f; box-shadow: 0 3px 0 ${INK};
        cursor: pointer; display: grid; place-items: center;
      }
      .hat-turn-btn:active { transform: scale(.92); }
      .hat-turn-btn svg { width: 28px; height: 28px; display: block; }
      .hat-turn-dots {
        display: flex; gap: 7px; padding: 5px 10px; border-radius: 999px;
        background: rgba(255,248,236,.9); border: 2.5px solid ${INK};
      }
      .hat-dot { width: 10px; height: 10px; border-radius: 50%; background: rgba(58,58,92,.25); transition: background .2s, transform .2s; }
      .hat-dot.on { background: #c9498a; transform: scale(1.25); }

      /* ==================== MODE B: LIVING 4-LAYER HAT WORLD ==================== */
      .hat-world {
        position: absolute; inset: 0; z-index: 25; overflow: hidden; overflow: clip;
        display: none; cursor: pointer;
      }
      .hat-w.in-world .hat-world { display: block; animation: hat-world-in .36s cubic-bezier(.25,1.25,.5,1); }
      @keyframes hat-world-in { from { opacity: 0; transform: scale(.88); } }

      /* BIG Full-Screen World Event Layer (1.5-2s spectacle sweeping the ENTIRE scene on tap!) */
      .hat-event-layer { position: absolute; inset: 0; z-index: 22; pointer-events: none; overflow: hidden; overflow: clip; }
      .he-actor { position: absolute; width: 64px; height: 64px; pointer-events: none; }
      .he-actor svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 4px 0 rgba(58,58,92,.3)); }
      .he-hop { left: var(--x0, 50%); top: var(--y0, 72%); animation: he-hop 1.75s var(--dl, 0s) cubic-bezier(.25,.9,.35,1) forwards; }
      @keyframes he-hop {
        0% { transform: translate(-50%,-50%) scale(.2); opacity: 0; }
        16% { opacity: 1; }
        52% { transform: translate(calc(-50% + var(--dx) * .6), calc(-50% + var(--dy))) rotate(-14deg) scale(1.18); opacity: 1; }
        100% { transform: translate(calc(-50% + var(--dx) * 1.4), calc(-50% + 40px)) rotate(18deg) scale(.85); opacity: 0; }
      }
      .he-wave { position: absolute; left: -70%; bottom: -6%; width: 240%; height: 50%; animation: he-wave-go 1.85s ease-in-out forwards; }
      .he-wave svg { width: 100%; height: 100%; display: block; overflow: visible; }
      @keyframes he-wave-go {
        0% { transform: translate(-14%, 105%); opacity: 0; }
        18% { opacity: .96; }
        48% { transform: translate(4%, 0%); opacity: .96; }
        78% { transform: translate(16%, 12%); opacity: .92; }
        100% { transform: translate(22%, 112%); opacity: 0; }
      }
      .he-surf { left: -18%; top: var(--y0, 58%); width: 78px; height: 64px; animation: he-surf-go 1.75s var(--dl, 0s) ease-in-out forwards; }
      @keyframes he-surf-go { 0% { transform: translateX(0) rotate(-10deg); opacity: 0; } 18% { opacity: 1; } 50% { transform: translateX(62cqw) translateY(-28px) rotate(12deg) scale(1.15); } 100% { transform: translateX(128cqw) translateY(8px) rotate(-8deg); opacity: 0; } }
      .he-zoom { left: -20%; top: var(--y0, 40%); width: 76px; height: 48px; animation: he-zoom-go 1.45s var(--dl, 0s) cubic-bezier(.2,.8,.3,1) forwards; }
      @keyframes he-zoom-go { 0% { transform: translate(0, 20px) rotate(-14deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(135cqw, -60px) rotate(10deg) scale(1.1); opacity: 0; } }
      .he-spray { position: absolute; inset: 0 -8% -6% -8%; animation: he-spray-go 1.7s ease-out forwards; transform-origin: left bottom; }
      .he-spray svg { width: 100%; height: 100%; display: block; overflow: visible; }
      @keyframes he-spray-go { 0% { transform: scaleX(.1) rotate(12deg); opacity: 0; } 30% { transform: scaleX(1.05) rotate(-4deg); opacity: 1; } 80% { opacity: 1; } 100% { transform: scaleX(1.1) rotate(-8deg); opacity: 0; } }
      .he-fall { left: var(--x0, 50%); top: -12%; width: 64px; height: 74px; animation: he-fall-go 1.8s var(--dl, 0s) ease-in-out forwards; }
      @keyframes he-fall-go { 0% { transform: translate(-50%, 0) rotate(-12deg); opacity: 0; } 15% { opacity: 1; } 50% { transform: translate(-38%, 44cqh) rotate(12deg); } 100% { transform: translate(-56%, 88cqh) rotate(-10deg); opacity: 0; } }
      .he-rise { left: var(--x0, 50%); bottom: 14%; width: 58px; height: 68px; animation: he-rise-go 1.85s var(--dl, 0s) ease-out forwards; }
      @keyframes he-rise-go { 0% { transform: translate(-50%, 24px) scale(.35); opacity: 0; } 22% { opacity: 1; transform: translate(-50%, -18cqh) scale(1.12); } 100% { transform: translate(-42%, -78cqh) rotate(12deg) scale(.95); opacity: 0; } }
      .he-lasso-big { position: absolute; left: 50%; top: 44%; width: 92%; height: 48%; transform: translate(-50%,-50%); animation: he-lasso-spin 1.8s ease-in-out forwards; }
      .he-lasso-big svg { width: 100%; height: 100%; display: block; overflow: visible; }
      @keyframes he-lasso-spin { 0% { transform: translate(-50%,-50%) scale(.2) rotate(-90deg); opacity: 0; } 25% { opacity: 1; transform: translate(-50%,-50%) scale(1.06) rotate(45deg); } 75% { opacity: 1; transform: translate(-50%,-50%) scale(.96) rotate(260deg); } 100% { transform: translate(-50%,-50%) scale(1.2) rotate(360deg); opacity: 0; } }
      .he-disco-beams {
        position: absolute; left: 50%; top: -30vmax; width: 240vmax; height: 240vmax; transform: translateX(-50%); transform-origin: 50% 30vmax;
        background: repeating-conic-gradient(from 0deg at 50% 30vmax, rgba(255,93,143,.34) 0 10deg, rgba(255,210,63,.3) 10deg 20deg, rgba(86,207,225,.34) 20deg 30deg, transparent 30deg 45deg);
        animation: he-disco-swing 1.8s ease-in-out forwards;
      }
      @keyframes he-disco-swing { 0% { opacity: 0; transform: translateX(-50%) rotate(-18deg); } 25% { opacity: 1; } 50% { transform: translateX(-50%) rotate(18deg); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) rotate(-14deg); } }
      .he-buzz { left: -16%; top: var(--y0, 40%); width: 62px; height: 50px; animation: he-buzz-go 1.75s var(--dl, 0s) ease-in-out forwards; }
      @keyframes he-buzz-go { 0% { transform: translate(0, 0); opacity: 0; } 12% { opacity: 1; } 35% { transform: translate(40cqw, -26px) rotate(-10deg); } 65% { transform: translate(82cqw, 24px) rotate(10deg); } 100% { transform: translate(128cqw, -18px); opacity: 0; } }
      .he-sleigh-fly { position: absolute; left: -62%; top: 14%; width: 58%; height: 24%; animation: he-sleigh-go 1.85s ease-in-out forwards; }
      .he-sleigh-fly svg { width: 100%; height: 100%; display: block; overflow: visible; }
      @keyframes he-sleigh-go { 0% { transform: translate(0, 12px) rotate(-6deg); opacity: 0; } 15% { opacity: 1; } 50% { transform: translate(112cqw, -22px) rotate(4deg); opacity: 1; } 100% { transform: translate(224cqw, -6px) rotate(-4deg); opacity: 0; } }

      /* 3 Depth layers with subtle parallax breathing (oversized slightly horizontally so zero edge sliver ever shows!) */
      .hw-layer { position: absolute; inset: -3% -7%; pointer-events: none; }
      .hw-layer svg { width: 100%; height: 100%; display: block; }
      .hw-far { z-index: 1; animation: hw-drift-far 15s ease-in-out infinite; }
      .hw-mid { z-index: 2; animation: hw-drift-mid 10s ease-in-out infinite; }
      .hw-near { z-index: 3; animation: hw-drift-near 7s ease-in-out infinite; }
      .hw-bespoke { z-index: 4; }
      .hw-perches { z-index: 4; }
      @keyframes hw-drift-far { 50% { transform: translateX(-1.4%); } }
      @keyframes hw-drift-mid { 50% { transform: translateX(1.6%); } }
      @keyframes hw-drift-near { 50% { transform: translateX(-1%) translateY(.6%); } }
      .hw-critter { animation: hw-crit 2.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
      @keyframes hw-crit { 50% { transform: translateY(-4px) rotate(-2deg); } }
      .hw-sofa { animation: hw-gallop .75s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
      @keyframes hw-gallop { 50% { transform: translateY(-5px) rotate(-2.5deg); } }
      .hw-sleigh { animation: hw-sleigh 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes hw-sleigh { 50% { transform: translateY(-7px) rotate(2deg); } }

      /* World Title Pill (cleanly below the 48px top avatar row, wraps cleanly without ellipsis!) */
      .hat-badge {
        position: absolute; left: 50%; top: 64px; transform: translateX(-50%); z-index: 18;
        max-width: 88%; padding: 4px 14px; border-radius: 18px;
        background: rgba(255,250,242,.95); color: ${INK}; border: 3px solid ${INK};
        font: 700 clamp(12px, 3.6cqw, 14px)/1.18 inherit; text-align: center;
        white-space: normal; text-wrap: balance;
        box-shadow: 0 3px 0 ${INK}; pointer-events: none;
      }
      .hat-badge.special { background: #ffd23f; }
      .hat-badge[hidden] { display: none; }

      /* BIG Hero Model inside the Hat World */
      .hat-model {
        position: absolute; left: 50%; bottom: 19%; transform: translateX(-50%); z-index: 12;
        width: min(44cqw, 46cqh); height: min(44cqw, 46cqh);
        padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 92%;
      }
      .hat-model:active { transform: translateX(-50%) scale(.95); }
      .hat-m-body { position: absolute; inset: 0; pointer-events: none; }
      .hat-m-body svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .hat-m-prop { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; z-index: 6; }
      .hat-m-hats { position: absolute; inset: 0; pointer-events: none; z-index: 10; }
      .hat-worn {
        position: absolute; left: 50%; top: var(--wy, 36px); width: 62%; aspect-ratio: 1;
        transform: translate(-50%, -82%) rotate(var(--wr, 0deg));
        transform-origin: 50% 85%;
      }
      .hat-worn svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .hat-worn.fresh { animation: hat-land .46s cubic-bezier(.3,1.65,.5,1); }
      @keyframes hat-land { 0% { transform: translate(-50%, -185%) rotate(-24deg) scale(.45); opacity: 0; } 70% { transform: translate(-50%, -76%) rotate(5deg) scale(1.1); opacity: 1; } }

      /* Shared twins gentle idle motion */
      .hat-twin { overflow: visible; }
      .hat-twin :is(.arm-o, .arm) { fill: none; stroke: var(--ink); stroke-width: 20; stroke-linecap: round; } .hat-twin .arm { stroke: #fff; stroke-width: 14; }
      .hat-twin .arm-o { transform-box: fill-box; transform-origin: 85% 80%; animation: hat-wave-l 1.2s ease-in-out infinite; }
      .hat-twin .arm { transform-box: fill-box; transform-origin: 18% 72%; animation: hat-wave-r 1.2s ease-in-out infinite; }
      @keyframes hat-wave-l { 50% { transform: rotate(-14deg); } }
      @keyframes hat-wave-r { 50% { transform: rotate(14deg); } }

      /* Interactive Escalating World Event Prop (positioned cleanly above Guest 2 on the right!) */
      .hat-prop {
        position: absolute; right: 4%; bottom: 32%; z-index: 16;
        width: min(24cqw, 22cqh, 88px); height: min(24cqw, 22cqh, 88px);
        padding: 0; border: 0; background: none; cursor: pointer;
        filter: drop-shadow(0 4px 0 rgba(58,58,92,.35));
      }
      .hat-prop[hidden] { display: none; }
      .hat-prop > svg { width: 100%; height: 100%; display: block; overflow: visible; animation: hat-prop-bob 2s ease-in-out infinite; }
      .hat-prop:active > svg { transform: scale(.88); }
      .hat-prop.poke > svg { animation: hat-prop-poke .46s cubic-bezier(.3,1.6,.5,1); }
      @keyframes hat-prop-bob { 50% { transform: translateY(-5px) scale(1.04); } }
      @keyframes hat-prop-poke { 40% { transform: translateY(-14px) scale(1.2) rotate(-8deg); } }

      /* Model tricks */
      .hat-model.act-magic { animation: hat-m-hop .75s ease-in-out; }
      .hat-model.act-sway { animation: hat-m-sway 1s ease-in-out; }
      .hat-model.act-flip { animation: hat-m-flip .8s cubic-bezier(.3,1.3,.5,1); }
      .hat-model.act-hero { animation: hat-m-hop .7s ease-in-out; }
      .hat-model.act-eureka { animation: hat-m-hop .75s ease-in-out; }
      .hat-model.act-gallop { animation: hat-m-gallop .9s ease-in-out; }
      .hat-model.act-disco { animation: hat-m-disco .95s ease-in-out; }
      .hat-model.act-float { animation: hat-m-float 1.1s ease-in-out; }
      .hat-model.act-toss { animation: hat-m-hop .7s ease-in-out; }
      .hat-model.act-march { animation: hat-m-sway .9s ease-in-out; }
      .hat-model.act-sleigh { animation: hat-m-float 1s ease-in-out; }
      .hat-model.act-bow { animation: hat-m-bow .9s ease-in-out; }
      /* Keep <button class="hat-model"> steady when 3-hat tower wobbles so it is always easy to tap! */
      .hat-model.act-wobble > .hat-m-hats, .hat-model.act-wobble > .hat-m-body { animation: hat-m-wobble 1.1s ease-in-out infinite; transform-origin: 50% 90%; }
      .hat-model.act-sneeze { animation: hat-m-sneeze .7s ease-in-out; }
      @keyframes hat-m-hop { 35% { transform: translateX(-50%) translateY(-22px) scale(1.07); } 70% { transform: translateX(-50%) translateY(0) scale(1.06,.92); } }
      @keyframes hat-m-sway { 25% { transform: translateX(-50%) rotate(-9deg); } 75% { transform: translateX(-50%) rotate(9deg); } }
      @keyframes hat-m-flip { 45% { transform: translateX(-50%) translateY(-28px) rotate(18deg) scale(1.06); } }
      @keyframes hat-m-gallop { 25% { transform: translateX(-50%) translateY(-14px) rotate(-6deg); } 50% { transform: translateX(-50%) translateY(0); } 75% { transform: translateX(-50%) translateY(-14px) rotate(6deg); } }
      @keyframes hat-m-disco { 25% { transform: translateX(-50%) translate(-12px,-10px) rotate(-10deg); } 75% { transform: translateX(-50%) translate(12px,-10px) rotate(10deg); } }
      @keyframes hat-m-float { 50% { transform: translateX(-50%) translateY(-26px) rotate(-4deg); } }
      @keyframes hat-m-bow { 45% { transform: translateX(-50%) rotate(12deg) scale(1.03,.92); } }
      @keyframes hat-m-wobble { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
      @keyframes hat-m-sneeze { 30% { transform: translateX(-50%) scale(1.14,.84); } 55% { transform: translateX(-50%) translateY(-18px) rotate(-14deg) scale(1.08); } }

      /* Pure SVG particle bursts */
      .hat-fx { position: absolute; inset: 0; pointer-events: none; z-index: 45; overflow: hidden; overflow: clip; }
      .hat-bit {
        position: absolute; width: 32px; height: 32px;
        animation: hat-bit-fly 1s ease-out forwards;
      }
      .hat-bit svg { width: 100%; height: 100%; display: block; overflow: visible; }
      @keyframes hat-bit-fly {
        0% { transform: translate(-50%,-50%) scale(.3); opacity: 0; }
        20% { opacity: 1; }
        100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--r)) scale(1.1); opacity: 0; }
      }
      .hat-juggle {
        position: absolute; width: 54px; height: 54px; pointer-events: none; z-index: 46;
        animation: hat-juggle 1.05s cubic-bezier(.3,.9,.4,1) forwards;
      }
      .hat-juggle svg { width: 100%; height: 100%; display: block; }
      @keyframes hat-juggle {
        0% { transform: translate(-50%,-50%) scale(.9); opacity: 1; }
        50% { transform: translate(calc(-50% + var(--dx)), calc(-50% - 88px)) rotate(var(--r)) scale(1.15); opacity: 1; }
        100% { transform: translate(calc(-50% + var(--dx) * 1.4), calc(-50% + 90px)) rotate(calc(var(--r) * 2)) scale(.6); opacity: 0; }
      }

      /* World Bottom Quick-Mix Dock: Back-to-Shop button + horizontal wooden strip of won hats to MIX live! */
      .hat-dock {
        position: absolute; left: 6px; right: 6px; bottom: 6px; z-index: 30;
        display: flex; align-items: center; gap: 6px; padding: 5px 7px;
        border-radius: 22px; border: 3px solid ${INK};
        background: linear-gradient(180deg, rgba(255,244,224,.95), rgba(235,198,144,.95));
        box-shadow: 0 4px 0 ${INK};
      }
      .hat-back-shop {
        flex: none; width: 48px; height: 48px; padding: 4px; border-radius: 14px;
        border: 3px solid ${INK}; background: #fffdf8; box-shadow: 0 3px 0 ${INK};
        cursor: pointer; display: grid; place-items: center;
      }
      .hat-back-shop:active { transform: scale(.92); }
      .hat-back-shop svg { width: 34px; height: 34px; display: block; }
      .hat-dock-rail {
        flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px;
        overflow-x: auto; scrollbar-width: none; padding: 2px 2px;
      }
      .hat-dock-rail::-webkit-scrollbar { display: none; }
      .hat-pick {
        flex: none; width: 52px; height: 48px; padding: 2px; border-radius: 14px;
        border: 2.5px solid rgba(58,58,92,.35); background: rgba(255,253,248,.82);
        cursor: pointer; position: relative; display: grid; place-items: center;
        transition: transform .15s, background .15s;
      }
      .hat-pick.on { background: #ffd23f; border-color: ${INK}; border-width: 3px; transform: translateY(-3px); }
      .hat-pick:active { transform: scale(.9); }
      .hat-pick svg { width: 42px; height: 42px; display: block; overflow: visible; }
      .hat-pick-n {
        position: absolute; right: -2px; top: -3px; width: 17px; height: 17px; border-radius: 50%;
        background: #c9498a; color: #fff; border: 2px solid ${INK}; font: 700 10px/13px inherit; text-align: center;
      }

      /* Non-overlapping caption bar: wraps cleanly to 2 balanced lines, NEVER truncated with ellipsis! */
      .hat-cap {
        position: absolute; left: 50%; bottom: 72px; transform: translateX(-50%); z-index: 40;
        width: max-content; max-width: 92%; padding: 5px 14px; border-radius: 18px;
        background: rgba(255,253,248,.96); color: ${INK}; border: 2.5px solid ${INK};
        font: 700 clamp(11px, 3.2cqw, 13.5px)/1.22 inherit; text-align: center;
        white-space: normal; text-wrap: balance;
        box-shadow: 0 3px 0 ${INK}; pointer-events: none; transition: opacity .25s;
      }
      .hat-w:not(.in-world) .hat-cap { bottom: auto; top: 58px; }
      .hat-cap:empty { display: none; }

      /* ==================== MALLORCAN STREET PARADE ==================== */
      .hat-parade {
        position: absolute; inset: 0; z-index: 130; overflow: hidden; overflow: clip;
        background: #70d6ff;
      }
      .hat-parade[hidden] { display: none; }
      .hat-p-sky { position: absolute; inset: 0 0 34% 0; z-index: 1; pointer-events: none; }
      .hat-p-sky svg { width: 100%; height: 100%; display: block; }
      /* Multi-speed parallax layers during the march! */
      .hat-p-far {
        position: absolute; left: 0; bottom: 26%; width: 200%; height: 48%; z-index: 2; pointer-events: none;
        animation: hat-street-go 8.5s linear infinite; transition: opacity .65s, transform .8s;
      }
      .hat-p-far svg { width: 100%; height: 100%; display: block; }
      .hat-p-scroll {
        position: absolute; left: 0; bottom: 15%; width: 200%; height: 58%; z-index: 3; pointer-events: none;
        animation: hat-street-go 4.8s linear infinite; transition: opacity .65s;
      }
      .hat-p-scroll svg { width: 100%; height: 100%; display: block; }
      .hat-p-cobbles {
        position: absolute; left: 0; bottom: 0; width: 200%; height: 18%; z-index: 4; pointer-events: none;
        animation: hat-street-go 2.8s linear infinite; transition: opacity .65s;
      }
      .hat-p-cobbles svg { width: 100%; height: 100%; display: block; }
      @keyframes hat-street-go { from { transform: translateX(0); } to { transform: translateX(-50%); } }

      /* Arrival Square: opens smoothly to reveal the Sea + Campanar Church Tower ONLY at the end! */
      .hat-p-plaza {
        position: absolute; inset: 12% 0 0 0; z-index: 5; pointer-events: none;
        opacity: 0; transform: scale(1.06); transition: opacity .85s ease-out, transform .9s ease-out;
      }
      .hat-p-plaza svg { width: 100%; height: 100%; display: block; }
      .hat-parade.arrived .hat-p-plaza { opacity: 1; transform: none; }
      .hat-parade.arrived :is(.hat-p-far, .hat-p-scroll, .hat-p-cobbles) { opacity: 0; animation-play-state: paused; }

      .hat-p-fw { position: absolute; inset: 0 0 42% 0; z-index: 6; pointer-events: none; opacity: 0; transition: opacity .4s; }
      .hat-p-fw svg { width: 100%; height: 100%; display: block; }
      .hat-parade.finale .hat-p-fw { opacity: 1; }
      .hat-parade.finale .fw-1 { animation: hat-fw 1.2s ease-out infinite; transform-box: fill-box; transform-origin: center; }
      .hat-parade.finale .fw-2 { animation: hat-fw 1.2s .35s ease-out infinite; transform-box: fill-box; transform-origin: center; }
      .hat-parade.finale .fw-3 { animation: hat-fw 1.2s .7s ease-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes hat-fw { 0% { transform: scale(.2); opacity: 0; } 35% { opacity: 1; } 100% { transform: scale(1.25); opacity: 0; } }

      .hat-p-top {
        position: absolute; left: 8px; right: 8px; top: 8px; z-index: 12;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .hat-p-title {
        flex: 1; min-width: 0; padding: 6px 14px; border-radius: 20px;
        background: #ffd23f; color: ${INK}; border: 3px solid ${INK};
        font: 700 clamp(12.5px, 3.8cqw, 15.5px)/1.18 inherit; text-align: center;
        box-shadow: 0 3px 0 ${INK}; white-space: normal; text-wrap: balance;
      }
      .hat-p-btn {
        flex: none; width: 48px; height: 48px; padding: 6px; border-radius: 50%;
        border: 3px solid ${INK}; background: #fffdf8; box-shadow: 0 3px 0 ${INK};
        cursor: pointer; display: grid; place-items: center;
      }
      .hat-p-btn.gold { background: #ffd23f; }
      .hat-p-btn[hidden] { display: none; }
      .hat-p-btn:active { transform: scale(.9); }
      .hat-p-btn svg { width: 26px; height: 26px; display: block; }

      .hat-p-troupe {
        position: absolute; left: 0; right: 0; bottom: 5%; height: 42%; z-index: 8;
        display: flex; align-items: flex-end; justify-content: space-evenly; padding: 0 4px;
      }
      /* Real brisk walking steps + bounce + hat wobble! */
      .hat-p-walk {
        position: relative; width: min(23cqw, 30cqh); height: min(27cqw, 36cqh);
        padding: 0; border: 0; background: none; cursor: pointer;
        transition: transform .42s cubic-bezier(.3,1.3,.5,1);
        animation: hat-step-walk .48s ease-in-out infinite;
      }
      .hat-p-walk:nth-child(2) { animation-delay: .12s; }
      .hat-p-walk:nth-child(3) { animation-delay: .24s; }
      .hat-p-walk:nth-child(4) { animation-delay: .36s; }
      .hat-p-walk .hat-worn { animation: hat-parade-wobble .48s ease-in-out infinite; }
      .hat-p-walk.star { transform: translateY(-14px) scale(1.24); z-index: 10; }
      .hat-p-walk.bow { animation: hat-p-bow .65s ease-in-out; }
      .hat-parade.finale .hat-p-walk { animation: hat-p-victory .72s ease-in-out infinite; }
      /* GRAND ENDING: ALL HATS THROWN HIGH INTO THE AIR! */
      .hat-parade.finale .hat-p-walk .hat-worn { animation: hat-toss-air 1.35s cubic-bezier(.25,.9,.4,1) infinite; }
      @keyframes hat-step-walk {
        0%, 100% { transform: translateY(0) rotate(-6deg) scale(1, .97); }
        25% { transform: translateY(-11px) rotate(0deg) scale(.98, 1.04); }
        50% { transform: translateY(0) rotate(6deg) scale(1, .97); }
        75% { transform: translateY(-11px) rotate(0deg) scale(.98, 1.04); }
      }
      @keyframes hat-parade-wobble {
        0%, 100% { transform: translate(-50%, -82%) rotate(calc(var(--wr, 0deg) - 7deg)); }
        50% { transform: translate(-50%, -94%) rotate(calc(var(--wr, 0deg) + 8deg)); }
      }
      @keyframes hat-toss-air {
        0%, 100% { transform: translate(-50%, -90%) rotate(0deg); }
        26% { transform: translate(-50%, -275%) rotate(-28deg) scale(1.22); }
        64% { transform: translate(-50%, -265%) rotate(24deg) scale(1.2); }
      }
      @keyframes hat-p-bow { 45% { transform: translateY(-18px) scale(1.28) rotate(11deg); } }
      @keyframes hat-p-victory { 40% { transform: translateY(-16px) scale(1.1); } }

      .hat-p-wind {
        position: absolute; left: -18%; top: 56%; width: 72px; height: 46px; pointer-events: none; z-index: 11;
        animation: hat-wind-blow .85s ease-out forwards;
      }
      .hat-p-wind svg { width: 100%; height: 100%; display: block; }
      @keyframes hat-wind-blow { 0% { transform: translateX(0); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(120vw); opacity: 0; } }

      .hat-p-conf { position: absolute; inset: 0; pointer-events: none; z-index: 10; overflow: hidden; overflow: clip; }
      .hat-conf {
        position: absolute; top: -16px; width: 12px; height: 16px; border-radius: 3px;
        border: 1.8px solid ${INK}; animation: hat-conf-fall var(--d, 3s) var(--dl, 0s) linear infinite;
      }
      @keyframes hat-conf-fall { to { transform: translate(var(--dx, 24px), 108cqh) rotate(520deg); } }

      /* ==================== SIDEWAYS (640 x 360) ==================== */
      @media (min-aspect-ratio: 1/1) {
        .hat-shop-model { left: 30%; top: 24%; width: min(26cqw, 62cqh); height: min(26cqw, 62cqh); }
        .hat-shop-keeper { left: 41%; right: auto; top: 34%; width: 14%; height: 34%; }
        .hat-carousel { left: 47%; right: 2%; top: 18%; bottom: 2%; height: auto; }
        .hat-slot { width: clamp(58px, 11.5cqw, 66px); height: clamp(58px, 11.5cqw, 66px); }
        .hat-model { bottom: 22%; width: min(28cqw, 56cqh); height: min(28cqw, 56cqh); }
        .hat-prop { right: 8%; bottom: 26%; width: min(17cqw, 30cqh, 88px); height: min(17cqw, 30cqh, 88px); }
        .hat-badge { top: 8px; left: auto; right: 70px; transform: none; }
        .hat-cap { bottom: 66px; }
        .hat-w:not(.in-world) .hat-cap { top: auto; bottom: 8px; left: 24%; }
        .hat-p-walk { width: min(17cqw, 36cqh); height: min(20cqw, 44cqh); }
      }

      @media (prefers-reduced-motion: reduce) {
        .hat-w *, .hat-w *::before, .hat-w *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
      }
    `;
    document.head.appendChild(st);
  }

  // ---------- 6 Big Slot Coordinates on the 2-Tiered Round Stand (top tier 3, lower tier 3 — NEVER overlaps arrows!) ----------
  // [left%, bottom-anchor top%] inside .hat-carousel
  const STAND_SLOTS = [
    [22, 41], [50, 38], [78, 41], // Top round wooden tier (3 large hats)
    [18, 82], [50, 84], [82, 82], // Lower wide wooden tier (3 large hats — cleanly above the pedestal arrows!)
  ];

  // ---------- Mount Scene ----------
  W.mount('hat', function mount(stage, api) {
    ensureStyle();
    const lvOf = (id) => (api.levels && api.levels[id]) || 0;
    const ownedIds = () => HATS.filter((id) => lvOf(id) > 0);
    const wideMQ = window.matchMedia('(min-aspect-ratio: 1/1)');

    let activeModel = 'twin1';
    let mode = 'shop'; // 'shop' | 'world'
    let side = 0; // 0: hats 0..5, 1: hats 6..11
    let propStage = 0;
    let speechTimer = 0;
    let paradeTimers = [];
    let paradeRunning = false;
    const worn = { twin1: [], twin2: [], boli: [], capell: [] };

    const root = document.createElement('div');
    root.className = 'hat-w';
    root.innerHTML = `
      <div class="hat-top">
        <div class="hat-cast" role="tablist">
          ${MODELS.map((m, i) => `<button class="hat-av${i === 0 ? ' on' : ''}" data-m="${m.id}" role="tab" aria-selected="${i === 0}" aria-label="${m.name ? esc(M.t(m.name)) : (i === 0 ? '1' : '2')}">${avatarMiniSVG(m)}</button>`).join('')}
        </div>
        <button class="hat-parade-btn" aria-label="parade" hidden>${ICO.trumpet}</button>
      </div>

      <!-- MODE A: INSIDE LA CAPELLERIA D'EN CAPELL -->
      <div class="hat-shop">
        <div class="hat-shop-bg"></div>
        <button class="hat-shop-model" type="button" aria-label="model"></button>
        <button class="hat-shop-keeper" type="button" aria-label="Capell">${capellSVG('happy', true)}</button>
        <div class="hat-carousel" data-turns="ready">
          <div class="hat-carousel-art">${carouselStandSVG()}</div>
          <div class="hat-sides">
            <div class="hat-side" data-side="0"></div>
            <div class="hat-side off" data-side="1"></div>
          </div>
          <div class="hat-turn">
            <button class="hat-turn-btn" data-dir="-1" type="button" aria-label="previous">${ICO.prev}</button>
            <div class="hat-turn-dots" aria-hidden="true"><span class="hat-dot on"></span><span class="hat-dot"></span></div>
            <button class="hat-turn-btn" data-dir="1" type="button" aria-label="next">${ICO.next}</button>
          </div>
        </div>
      </div>

      <!-- MODE B: 4-LAYER LIVING HAT WORLD -->
      <div class="hat-world">
        <div class="hw-layer hw-far"></div>
        <div class="hw-layer hw-mid"></div>
        <div class="hw-layer hw-near"></div>
        <div class="hw-layer hw-bespoke"></div>
        <div class="hw-layer hw-perches"></div>
        <div class="hat-event-layer" aria-hidden="true"></div>
        <div class="hat-badge" hidden></div>
        <button class="hat-model" type="button" aria-label="model"></button>
        <button class="hat-prop" type="button" aria-label="play" hidden></button>
        <div class="hat-dock">
          <button class="hat-back-shop" type="button" aria-label="shop">${ICO.shop}</button>
          <div class="hat-dock-rail"></div>
        </div>
      </div>

      <div class="hat-cap"></div>
      <div class="hat-fx" aria-hidden="true"></div>

      <!-- MALLORCAN STREET PARADE OVERLAY -->
      <div class="hat-parade" hidden>
        <div class="hat-p-sky"></div>
        <div class="hat-p-far"></div>
        <div class="hat-p-scroll"></div>
        <div class="hat-p-cobbles"></div>
        <div class="hat-p-plaza"></div>
        <div class="hat-p-fw">${fireworksSVG()}</div>
        <div class="hat-p-top">
          <button class="hat-p-btn gold hat-p-replay" type="button" aria-label="replay" hidden>${ICO.replay}</button>
          <div class="hat-p-title"></div>
          <button class="hat-p-btn hat-p-close" type="button" aria-label="close">${ICO.close}</button>
        </div>
        <div class="hat-p-troupe"></div>
        <div class="hat-p-conf" aria-hidden="true"></div>
      </div>
    `;
    stage.appendChild(root);

    const $ = (s) => root.querySelector(s);
    const $$ = (s) => [...root.querySelectorAll(s)];
    const shopBgEl = $('.hat-shop-bg'), shopModelEl = $('.hat-shop-model'), keeperEl = $('.hat-shop-keeper');
    const carouselEl = $('.hat-carousel'), carouselArtEl = $('.hat-carousel-art');
    const sideEls = [0, 1].map((i) => $(`.hat-side[data-side="${i}"]`));
    const farEl = $('.hw-far'), midEl = $('.hw-mid'), nearEl = $('.hw-near'), bespokeEl = $('.hw-bespoke'), perchEl = $('.hw-perches'), eventLayerEl = $('.hat-event-layer');
    const badgeEl = $('.hat-badge'), modelEl = $('.hat-model'), propEl = $('.hat-prop'), dockRailEl = $('.hat-dock-rail');
    const capEl = $('.hat-cap'), fxEl = $('.hat-fx'), paradeBtn = $('.hat-parade-btn');
    const paradeEl = $('.hat-parade'), pSkyEl = $('.hat-p-sky'), pFarEl = $('.hat-p-far'), pScrollEl = $('.hat-p-scroll'), pCobblesEl = $('.hat-p-cobbles'), pPlazaEl = $('.hat-p-plaza'), pTitleEl = $('.hat-p-title'), pTroupeEl = $('.hat-p-troupe'), pConfEl = $('.hat-p-conf'), pReplayBtn = $('.hat-p-replay');
    let eventTimer = 0;

    const getModel = (id) => MODELS.find((m) => m.id === id) || MODELS[0];
    const isDark = () => !!(api.light && api.light.dark);

    function playTune(notes, vol = 0.08, step = 0.085) {
      if (!W.note || !notes) return;
      notes.forEach((hz, i) => W.note(hz, i * step, 0.16, 'triangle', vol));
    }

    function speakLine(line) {
      if (!line) return;
      capEl.textContent = M.t(line);
      clearTimeout(speechTimer);
      speechTimer = setTimeout(() => { capEl.textContent = ''; }, 3800);
      if (api.say) api.say(line);
    }

    function burstSVGBits(keys, cxPct = 50, cyPct = 46, count = 8) {
      if (M.calm || !keys || !keys.length) return;
      for (let i = 0; i < count; i++) {
        const k = keys[i % keys.length];
        const el = document.createElement('span');
        el.className = 'hat-bit';
        el.innerHTML = BIT_SVG[k] || BIT_SVG.star;
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const d = 56 + Math.random() * 68;
        el.style.left = `${cxPct}%`;
        el.style.top = `${cyPct}%`;
        el.style.setProperty('--dx', `${Math.round(Math.cos(a) * d)}px`);
        el.style.setProperty('--dy', `${Math.round(Math.sin(a) * d - 24)}px`);
        el.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * 140)}deg`);
        fxEl.appendChild(el);
        setTimeout(() => el.remove(), 1050);
      }
    }

    function cheerGuests() {
      root.classList.remove('guest-cheer');
      void root.offsetWidth;
      root.classList.add('guest-cheer');
      setTimeout(() => root.classList.remove('guest-cheer'), 620);
    }

    function setMode(next) {
      mode = next;
      root.classList.toggle('in-world', mode === 'world');
    }

    function renderShopBG() {
      shopBgEl.innerHTML = shopInteriorSVG(isDark(), wideMQ.matches);
    }

    function renderStand() {
      const cur = worn[activeModel];
      const owned = ownedIds();
      paradeBtn.hidden = owned.length === 0;
      sideEls.forEach((sEl, sIdx) => {
        const slice = HATS.slice(sIdx * 6, sIdx * 6 + 6);
        sEl.innerHTML = slice.map((hid, idx) => {
          const lv = lvOf(hid);
          const p = byId[hid];
          const [lx, ty] = STAND_SLOTS[idx];
          const isOn = cur.includes(hid);
          if (lv > 0) {
            return `<button class="hat-slot w-prize${isOn ? ' on' : ' sleep'}" data-prize="${hid}" data-hat="${hid}" type="button" style="left:${lx}%;top:${ty}%" aria-label="${esc(M.t(p.name))}">
              ${p.draw(lv)}
              <span class="hat-z" aria-hidden="true">${ICO.zzz}</span>
            </button>`;
          }
          return `<button class="hat-slot hat-ghost" data-locked="${hid}" type="button" style="left:${lx}%;top:${ty}%" aria-label="${esc(M.t(p.name))}">
            ${hatTop(hid, 1)}
          </button>`;
        }).join('');
        const isOff = sIdx !== side;
        sEl.classList.toggle('off', isOff);
        sEl.inert = isOff; // prevents off-screen hats from ever taking focus or scrolling the stage!
      });
      $$('.hat-dot').forEach((d, i) => d.classList.toggle('on', i === side));
    }

    function renderDock() {
      const cur = worn[activeModel];
      const owned = ownedIds();
      dockRailEl.innerHTML = owned.map((hid) => {
        const p = byId[hid], idx = cur.indexOf(hid);
        return `<button class="hat-pick${idx >= 0 ? ' on' : ''}" data-pick="${hid}" type="button" aria-label="${esc(M.t(p.name))}">
          ${p.draw(lvOf(hid))}
          ${idx >= 0 ? `<span class="hat-pick-n">${idx + 1}</span>` : ''}
        </button>`;
      }).join('');
    }

    function renderCastBadges() {
      $$('.hat-av').forEach((b) => {
        const id = b.dataset.m, on = id === activeModel, n = worn[id].length;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on);
        let dot = b.querySelector('.hat-av-dot');
        if (n > 0) {
          if (!dot) { dot = document.createElement('span'); dot.className = 'hat-av-dot'; b.appendChild(dot); }
          dot.textContent = n;
        } else if (dot) dot.remove();
      });
    }

    function renderWorld() {
      const m = getModel(activeModel);
      const stack = worn[activeModel];
      const sc = sceneOf(activeModel, stack);
      const dark = isDark();

      // Always keep shop preview model in sync
      shopModelEl.innerHTML = modelHTML(m, stack, sc.expr, lvOf);

      if (!stack.length || !sc.place) {
        badgeEl.hidden = true;
        propEl.hidden = true;
        renderCastBadges();
        renderStand();
        renderDock();
        return;
      }

      const w1 = WORLDS[sc.place];
      const w2 = sc.mix ? WORLDS[sc.mix] : null;
      const pk = sc.mix ? pairKey(sc.place, sc.mix) : null;

      // 4-Layer Composable World: upright uses a tall viewBox (0 -66 360 392) so x=24..336 is 100% visible with zero side cropping!
      const vb = wideMQ.matches ? '0 0 360 300' : '0 -66 360 392';
      const skyFill = (w1.sky(dark).match(/fill="([^"]+)"/) || [, '#70d6ff'])[1];
      const skyPad = `<rect x="-40" y="-140" width="440" height="580" fill="${skyFill}"/>`;
      farEl.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice">${skyPad}${w1.sky(dark)}${w2 ? w2.mixSky() : ''}</svg>`;
      midEl.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice">${w1.mid()}</svg>`;
      nearEl.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice">${w1.ground()}${w2 ? w2.mixGround() : ''}${w1.inhabitants(sc.mix)}</svg>`;
      bespokeEl.innerHTML = pk && BESPOKE[pk]
        ? `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice">${BESPOKE[pk]()}</svg>`
        : '';

      // World-specific grounded seats/perches dead-center right beneath the 3 grounded guest spots (NEVER floating!)
      const gPos = wideMQ.matches ? [[40, 224], [320, 224], [80, 218]] : [[50, 230], [310, 234], [94, 214]];
      perchEl.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice">${w1.perches(gPos)}</svg>`;

      // Badge & Hero Model & Interactive Event Prop
      badgeEl.textContent = M.t(sc.title);
      badgeEl.classList.toggle('special', sc.special);
      badgeEl.hidden = false;

      modelEl.innerHTML = modelHTML(m, stack, sc.expr, lvOf);
      const actSrc = w2 || w1;
      propEl.innerHTML = actSrc.event(propStage);
      propEl.hidden = false;

      renderCastBadges();
      renderStand();
      renderDock();
    }

    function animateModel(act) {
      modelEl.className = 'hat-model';
      void modelEl.offsetWidth;
      if (act) modelEl.classList.add('act-' + act);
    }

    function triggerSneeze() {
      const stack = worn[activeModel].slice();
      animateModel('sneeze');
      playTune([440, 523, 659, 880, 659, 523], 0.1, 0.06);
      speakLine(T.sneeze);
      burstSVGBits(['star', 'confetti', 'sparkle'], 50, 42, 10);
      cheerGuests();
      if (!M.calm) {
        stack.forEach((hid, idx) => {
          const el = document.createElement('div');
          el.className = 'hat-juggle';
          el.innerHTML = hatTop(hid, lvOf(hid));
          el.style.left = '50%';
          el.style.top = '42%';
          el.style.setProperty('--dx', `${(idx - 1) * 76}px`);
          el.style.setProperty('--r', `${(idx - 1) * 140}deg`);
          fxEl.appendChild(el);
          setTimeout(() => el.remove(), 1100);
        });
      }
      setTimeout(() => {
        worn[activeModel] = [];
        propStage = 0;
        setMode('shop');
        renderWorld();
      }, M.calm ? 80 : 720);
    }

    function playBigEvent(hatId) {
      if (!hatId || !worldEventHTML) return;
      clearTimeout(eventTimer);
      eventLayerEl.innerHTML = '';
      void eventLayerEl.offsetWidth;
      eventLayerEl.innerHTML = worldEventHTML(hatId);
      eventTimer = setTimeout(() => { eventLayerEl.innerHTML = ''; }, M.calm ? 450 : 2150);
    }

    function performShow(fromProp, fromPut) {
      const stack = worn[activeModel];
      if (!stack.length) {
        speakLine(ownedIds().length ? T.ask : T.empty);
        return;
      }
      if (stack.length >= 3 && !fromPut && !fromProp) {
        triggerSneeze();
        return;
      }
      const sc = sceneOf(activeModel, stack);
      animateModel(sc.act);
      playTune(sc.tune, 0.09, 0.075);
      speakLine(sc.line);
      burstSVGBits(sc.bits, fromProp ? 80 : 50, fromProp ? 58 : 42, sc.special ? 11 : 7);
      // Launch the BIG 1.8s full-scene spectacle across the whole world (distinct for all 12 hats)!
      playBigEvent(sc.mix || sc.place);
      cheerGuests();
    }

    function toggleHat(hid) {
      const stack = worn[activeModel];
      const idx = stack.indexOf(hid);
      if (idx >= 0) {
        stack.splice(idx, 1);
        propStage = 0;
        playTune([523, 392], 0.07, 0.07);
        if (!stack.length) setMode('shop');
        renderWorld();
        return;
      }
      if (stack.length >= 3) stack.shift();
      stack.push(hid);
      propStage = 0;
      setMode('world');
      renderWorld();
      performShow(false, true);
    }

    function turnStand(dir) {
      carouselEl.dataset.turns = 'now';
      side = (side + (dir > 0 ? 1 : 1)) % 2;
      carouselArtEl.style.transform = `scale(.97) rotate(${dir > 0 ? -3.5 : 3.5}deg)`;
      playTune([392, 523], 0.06, 0.05);
      renderStand();
      // Wake hats on the newly turned side!
      sideEls[side].querySelectorAll('.hat-slot:not(.hat-ghost)').forEach((el) => {
        el.classList.remove('sleep');
        el.classList.add('awake');
      });
      setTimeout(() => {
        carouselArtEl.style.transform = '';
        carouselEl.dataset.turns = 'ready';
      }, 260);
    }

    // ---------- Finger-Turnable Carousel Drag + Sleep/Wake on Approach ----------
    let dragX = null, dragged = false;
    carouselEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.hat-turn-btn')) return;
      dragX = e.clientX;
      dragged = false;
    });
    carouselEl.addEventListener('pointermove', (e) => {
      // Wake any sleeping hat within 88px of finger/pointer
      sideEls[side].querySelectorAll('.hat-slot.sleep').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < 88) {
          el.classList.remove('sleep');
          el.classList.add('awake');
        }
      });
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 18) {
        dragged = true;
        carouselEl.dataset.turns = 'now';
        carouselArtEl.style.transform = `translateX(${Math.max(-18, Math.min(18, dx * 0.25))}px) rotate(${Math.max(-4, Math.min(4, dx * 0.04))}deg)`;
      }
    });
    const endDrag = (e) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      dragX = null;
      carouselArtEl.style.transform = '';
      if (Math.abs(dx) > 42) turnStand(dx < 0 ? 1 : -1);
      else carouselEl.dataset.turns = 'ready';
    };
    carouselEl.addEventListener('pointerup', endDrag);
    carouselEl.addEventListener('pointercancel', () => { dragX = null; carouselArtEl.style.transform = ''; carouselEl.dataset.turns = 'ready'; });

    // Subtle depth parallax tilt inside World Mode on pointer move!
    $('.hat-world').addEventListener('pointermove', (e) => {
      if (M.calm || mode !== 'world') return;
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      farEl.style.transform = `translateX(${(-nx * 4).toFixed(1)}px)`;
      midEl.style.transform = `translateX(${(nx * 6).toFixed(1)}px)`;
      nearEl.style.transform = `translateX(${(-nx * 9).toFixed(1)}px)`;
    });

    // ---------- Mallorcan Street Parade (14s, Scrolling Street, Neighbours at Balconies, Wind Hat, Fireworks Ending!) ----------
    function stopParade() {
      paradeRunning = false;
      paradeTimers.forEach(clearTimeout);
      paradeTimers = [];
      paradeEl.hidden = true;
      paradeEl.classList.remove('arrived', 'finale');
      pConfEl.innerHTML = '';
    }

    function collectParadeFriends() {
      const out = [];
      const seen = new Set();
      const pushRaw = (key, raw) => {
        if (!raw || seen.has(key)) return;
        seen.add(key);
        out.push(raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''));
      };
      // First: distinct visiting neighbours currently in the shop
      [...stage.querySelectorAll('.w-guest')].forEach((el) => {
        const s = el.querySelector('svg');
        if (s) pushRaw(`g:${el.dataset.from}:${el.dataset.prize}`, `<svg>${s.innerHTML}</svg>`);
      });
      // Next: distinct prizes she has ALREADY won across ALL other corners of the island!
      if (W.all) {
        W.all().forEach((def) => {
          if (!def || def.id === 'hat' || !def.prizes) return;
          const lv = W.levels(def.id) || {};
          def.prizes.forEach((pr) => {
            if (lv[pr.id] > 0 && pr.draw && out.length < 8) pushRaw(`${def.id}:${pr.id}`, pr.draw(lv[pr.id]));
          });
        });
      }
      // Friendly Mallorcan villagers fallback if she has not won prizes in other corners yet
      const villagers = [
        C(50, 56, 28, '#ffd9b8', 4) + P('M24 44Q50 18 76 44Z', '#8d5a2b', 3.5) + C(39, 54, 4, INK, 0) + C(61, 54, 4, INK, 0) + P('M40 66Q50 74 60 66', 'none', 3.5),
        C(50, 56, 28, '#f4c69c', 4) + P('M22 48Q50 22 78 48Z', '#3b3355', 3.5) + C(39, 54, 4, INK, 0) + C(61, 54, 4, INK, 0) + P('M42 66Q50 72 58 66', 'none', 3.5),
        C(50, 56, 28, '#ffe0c2', 4) + P('M24 46Q50 16 76 46Z', '#d98a4e', 3.5) + C(39, 54, 4, INK, 0) + C(61, 54, 4, INK, 0) + P('M39 65Q50 74 61 65', 'none', 3.5),
        C(50, 56, 28, '#f0be96', 4) + P('M24 46Q50 20 76 46Z', '#c9498a', 3.5) + C(39, 54, 4, INK, 0) + C(61, 54, 4, INK, 0) + P('M41 66Q50 73 59 66', 'none', 3.5),
      ];
      while (out.length < 4) out.push(villagers[out.length % villagers.length]);
      return out;
    }

    function playParadeMusic() {
      if (!W.note) return;
      const mel = [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 784, 659, 784, 1047, 784];
      for (let rep = 0; rep < 2; rep++) {
        mel.forEach((hz, i) => {
          const t = (rep * mel.length + i) * 0.34;
          W.note(hz, t, 0.22, 'triangle', 0.085);
          if (i % 2 === 0) W.note(130, t, 0.1, 'sine', 0.11, 70);
        });
      }
    }

    function startParade() {
      const owned = ownedIds();
      if (!owned.length) { speakLine(T.empty); return; }
      stopParade();
      paradeRunning = true;
      paradeEl.hidden = false;
      pReplayBtn.hidden = true;
      const dark = isDark();

      const friends = collectParadeFriends();
      pSkyEl.innerHTML = paradeSkySVG(dark);
      pFarEl.innerHTML = paradeFarRoofsSVG(dark);
      pScrollEl.innerHTML = paradeStreetStripSVG(dark, friends);
      pCobblesEl.innerHTML = paradeCobblesSVG(dark);
      pPlazaEl.innerHTML = paradePlazaSVG(dark, friends);
      pTitleEl.textContent = M.t(T.paradeGo);

      // SVG Confetti ribbons tossed from the balconies
      if (!M.calm) {
        const cols = ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff', '#ff9f45', '#fffdf8'];
        pConfEl.innerHTML = Array.from({ length: 24 }, (_, i) =>
          `<span class="hat-conf" style="left:${(i * 4.2 + 1) % 98}%;background:${cols[i % cols.length]};--d:${(2.4 + (i % 4) * 0.55).toFixed(2)}s;--dl:${((i % 7) * 0.35).toFixed(2)}s;--dx:${((i % 2 ? 1 : -1) * (16 + (i % 3) * 14))}px"></span>`
        ).join('');
      }

      const paradeHats = {};
      MODELS.forEach((m) => { paradeHats[m.id] = worn[m.id].slice(); });
      pTroupeEl.innerHTML = MODELS.map((m) =>
        `<button class="hat-p-walk" data-pm="${m.id}" type="button" aria-label="${m.name ? esc(M.t(m.name)) : m.id}">${modelHTML(m, paradeHats[m.id], 'happy', lvOf)}</button>`
      ).join('');

      playParadeMusic();
      if (api.say) api.say(T.paradeGo);

      // Each of the 4 models marches forward in turn, catches a wind-blown hat if bare-headed, bows & fires its SVG trick!
      MODELS.forEach((m, idx) => {
        const t = setTimeout(() => {
          if (!paradeRunning) return;
          const btn = pTroupeEl.querySelector(`[data-pm="${m.id}"]`);
          if (!btn) return;
          pTroupeEl.querySelectorAll('.hat-p-walk').forEach((el) => el.classList.remove('star', 'bow'));
          if (!paradeHats[m.id].length) {
            const gift = owned[idx % owned.length];
            paradeHats[m.id] = [gift];
            worn[m.id] = [gift];
            const gust = document.createElement('span');
            gust.className = 'hat-p-wind';
            gust.innerHTML = ICO.wind;
            paradeEl.appendChild(gust);
            setTimeout(() => gust.remove(), 900);
            btn.innerHTML = modelHTML(m, paradeHats[m.id], 'happy', lvOf);
            pTitleEl.textContent = M.t(T.paradeWind);
            if (api.say) api.say(T.paradeWind);
          }
          const sc = sceneOf(m.id, paradeHats[m.id]);
          btn.classList.add('star', 'bow');
          playTune(sc.tune, 0.08, 0.07);
          burstSVGBits(sc.bits, 18 + idx * 21, 66, 8);
          if (sc.title) pTitleEl.textContent = M.t(sc.title);
        }, 550 + idx * 2000);
        paradeTimers.push(t);
      });

      // Arrival (~8.6s): street opens onto the sunlit square by the Mediterranean Sea & Campanar Church Tower!
      paradeTimers.push(setTimeout(() => {
        if (!paradeRunning) return;
        pTroupeEl.querySelectorAll('.hat-p-walk').forEach((el) => el.classList.remove('star', 'bow'));
        paradeEl.classList.add('arrived');
      }, 8600));

      // Grand Finale (~9.6s): everybody cheers around the square, HATS THROWN HIGH IN THE AIR, fireworks & fanfare!
      paradeTimers.push(setTimeout(() => {
        if (!paradeRunning) return;
        paradeEl.classList.add('arrived', 'finale');
        pTitleEl.textContent = M.t(T.paradeBanner);
        pReplayBtn.hidden = false;
        playTune([523, 659, 784, 1047, 784, 1047, 1318], 0.1, 0.09);
        burstSVGBits(['star', 'confetti', 'sparkle', 'crown', 'balloon'], 50, 32, 16);
        if (api.say) api.say(T.paradeEnd);
        renderCastBadges();
        renderWorld();
      }, 9600));
    }

    // ---------- Event Listeners ----------
    $('.hat-cast').addEventListener('click', (e) => {
      const b = e.target.closest('.hat-av');
      if (!b) return;
      activeModel = b.dataset.m;
      propStage = 0;
      playTune([523, 659], 0.07, 0.06);
      setMode(worn[activeModel].length ? 'world' : 'shop');
      renderWorld();
    });

    paradeBtn.addEventListener('click', startParade);
    $('.hat-back-shop').addEventListener('click', () => {
      playTune([523, 392], 0.06, 0.06);
      setMode('shop');
      renderWorld();
    });

    keeperEl.addEventListener('click', () => {
      playTune([523, 659, 784], 0.07, 0.07);
      speakLine(T.capellHi);
      burstSVGBits(['star', 'sparkle'], 82, 30, 6);
    });

    shopModelEl.addEventListener('click', () => {
      if (worn[activeModel].length) {
        setMode('world');
        renderWorld();
        performShow(false, false);
      } else {
        playTune([523, 659], 0.07, 0.06);
        speakLine(ownedIds().length ? T.ask : T.empty);
      }
    });

    carouselEl.addEventListener('click', (e) => {
      const turnBtn = e.target.closest('.hat-turn-btn');
      if (turnBtn) { turnStand(Number(turnBtn.dataset.dir)); return; }
      if (dragged) { dragged = false; return; }
      const locked = e.target.closest('[data-locked]');
      if (locked) {
        playTune([330, 294], 0.06, 0.07);
        speakLine(T.locked);
        if (!M.calm && locked.animate) locked.animate([{ transform: 'translate(-50%,-100%) rotate(-8deg)' }, { transform: 'translate(-50%,-100%) rotate(8deg)' }, { transform: 'translate(-50%,-100%)' }], { duration: 360 });
        return;
      }
      const btn = e.target.closest('.hat-slot[data-hat]');
      if (!btn) return;
      e.stopPropagation();
      btn.classList.remove('sleep');
      btn.classList.add('awake');
      toggleHat(btn.dataset.hat);
    });

    dockRailEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.hat-pick[data-pick]');
      if (!btn) return;
      toggleHat(btn.dataset.pick);
    });

    // Tapping ANYWHERE on the world backdrop replays the BIG full-scene event!
    $('.hat-world').addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      performShow(false, true);
    });
    modelEl.addEventListener('click', () => performShow(false, false));
    propEl.addEventListener('click', () => {
      propStage = (propStage + 1) % 3;
      const sc = sceneOf(activeModel, worn[activeModel]);
      const src = sc.mix ? WORLDS[sc.mix] : WORLDS[sc.place];
      if (src) propEl.innerHTML = src.event(propStage);
      propEl.classList.remove('poke');
      void propEl.offsetWidth;
      propEl.classList.add('poke');
      performShow(true, false);
    });

    pTroupeEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.hat-p-walk');
      if (!btn) return;
      const mid = btn.dataset.pm;
      const sc = sceneOf(mid, worn[mid]);
      btn.classList.remove('bow');
      void btn.offsetWidth;
      btn.classList.add('bow');
      playTune(sc.tune, 0.09, 0.06);
      burstSVGBits(sc.bits, 50, 62, 8);
    });
    pReplayBtn.addEventListener('click', startParade);
    $('.hat-p-close').addEventListener('click', stopParade);

    const onResize = () => { renderShopBG(); renderWorld(); };
    wideMQ.addEventListener('change', onResize);

    // Initial render
    renderShopBG();
    renderWorld();

    return {
      // Called by world/world.js when a new parcel arrives or language/light changes
      add(id) {
        const idx = HATS.indexOf(id);
        if (idx >= 0) side = idx >= 6 ? 1 : 0;
        renderStand();
        renderDock();
        if (mode === 'shop') {
          const slot = root.querySelector(`.hat-slot[data-hat="${id}"]`);
          if (slot) { slot.classList.remove('sleep'); slot.classList.add('awake'); }
        }
        burstSVGBits(['star', 'sparkle', 'confetti'], 50, 52, 9);
      },
      lang() { renderWorld(); },
      light() { renderShopBG(); renderWorld(); },
      destroy() {
        stopParade();
        clearTimeout(speechTimer);
        clearTimeout(eventTimer);
        wideMQ.removeEventListener('change', onResize);
      },
    };
  });
})();
