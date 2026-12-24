// El templet de la plaça: the scene of the corner of Pop, pam, pum! (docs/WORLD.md). A village square with its bandstand.
// She calls musicians up to the bandstand (four at most) and conducts them with her finger: to the hare it goes faster, up it sounds
// louder. Every pair sets off an event in the square, a parade goes down to the sea, and the family's own songs sound with the band.
//
// One clock (`beat`) moves everything: at each half beat it sounds the instruments and writes data-b (0…3) on the root, and the CSS
// dances by it, so nobody is ever out of time. One plan (`plan`) gives every place in units; the drawing and the buttons both use it,
// so a musician stands on its balcony on any screen. What flies (water, confetti, fireworks, the trail of the finger) is one canvas
// (`sky`), which runs only while there is something in the air. Sound is all Web Audio through one gate (`cut` closes it at once).
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const OWN = W.def('pop-pam-pum').own;
  const { INK, P, C, E, R, star, prizes } = OWN;
  const IDS = prizes.map((p) => p.id);
  const byId = Object.fromEntries(prizes.map((p) => [p.id, p]));

  // Spoken whole sentences: Balearic Catalan first, then Spanish and English.
  const T = {
    empty: L('Toca un músic de la plaça i pujarà al templet!', '¡Toca un músico de la plaza y subirá al templete!', 'Tap a musician in the square to walk onto the bandstand!'),
    first: L('Mou el dit pel templet per dirigir la banda!', '¡Mueve el dedo por el templete para dirigir la banda!', 'Move your finger on the bandstand to conduct the band!'),
    noRec: L('Feis una cançó a Pop, pam, pum i la tocarem aquí!', '¡Haced una canción en Pop, pam, pum y la tocaremos aquí!', 'Make a song in Pop, pam, pum and we will play it here!'),
    playRec: L('Ara sona el vostre disc amb tota la banda!', '¡Ahora suena vuestro disco con toda la banda!', 'Now your family record plays with the whole band!'),
    stopRec: L('Tornam a la música del templet!', '¡Volvemos a la música del templete!', 'Back to the bandstand music!'),
    parade: L('Cercavila pels carrers del poble fins a la mar!', '¡Pasacalles por las calles del pueblo hasta el mar!', 'Street parade through the village down to the sea!'),
    paradeSea: L('Hem arribat a la plaça de la mar! Visca la banda!', '¡Hemos llegado a la plaza del mar! ¡Viva la banda!', 'We reached the sea square! Hooray for the band!'),
    pumTap: L('Vinga, música a la plaça!', '¡Venga, música en la plaza!', 'Come on, music in the square!'),
    songs: L('Les vostres cançons', 'Vuestras canciones', 'Your songs'),
    go: L('La cercavila', 'El pasacalles', 'The parade'),
    again: L('Una altra vegada', 'Otra vez', 'Again'),
    close: L('Torna a la plaça', 'Volver a la plaza', 'Back to the square'),
    combos: {
      festa: L('Que venen els gegants ballant amb les xeremies!', '¡Que vienen los gigantes bailando con las gaitas!', 'Here come the giants dancing to the bagpipes!'),
      fanfare: L('Canons de confeti des de totes les teulades!', '¡Cañones de confeti desde todos los tejados!', 'Confetti cannons blasting from every rooftop!'),
      lullaby: L('Quina dolçor! Tot el poble fa una becada musical!', '¡Qué dulzura! ¡Todo el pueblo se echa una siesta musical!', 'So sweet! The whole village takes a musical nap!'),
      carnival: L('El templet s’enlaira com un carrusel de festa!', '¡El templete despega como un carrusel de fiesta!', 'The bandstand lifts off like a festival carousel!'),
      rock: L('Mirau la font de la plaça, balla amb la música!', '¡Mirad la fuente de la plaza, baila con la música!', 'Look at the village fountain dancing to the music!'),
      waltz: L('Focs artificials i vals a la plaça del poble!', '¡Fuegos artificiales y vals en la plaza del pueblo!', 'Fireworks and a waltz in the village square!'),
    },
  };

  // ---------- Drawing ----------
  const n1 = (x) => Math.round(x * 10) / 10;
  const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // The colours of the square by day; by night the same ones under a blue light
  const light = (k) => (c) => '#' + rgb(c).map((v, i) => Math.round(Math.min(255, v * k[i] + 10)).toString(16).padStart(2, '0')).join('');
  const NIGHT = light([0.42, 0.45, 0.8]), LAMPLIT = light([0.9, 0.76, 0.74]);
  const under = (dark) => (dark ? NIGHT : (c) => c);
  const line = (d, w, c = INK, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const shape = (d, fill, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const shade = (x, y, rx, ry, op = 0.2) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="#1f1b48" opacity="${op}"/>`;
  const glow = (x, y, r, op = 0.5) => [1, 0.66, 0.36].map((k) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * k)}" fill="#ffd766" opacity="${op * 0.42}"/>`).join('');

  const ICO = {
    vinyl: `<svg viewBox="0 0 48 48" aria-hidden="true">${C(24, 24, 20, '#2b2442', 3.2)}${C(24, 24, 14.5, 'none', 1.4)}${P('M9.5 20A15 15 0 0 1 18 10', 'none', 2.6, '#a79ddb')}${P('M38.5 28A15 15 0 0 1 30 38', 'none', 2.6, '#a79ddb')}${C(24, 24, 9, '#ff6fb5', 2.6)}${C(24, 24, 2.4, '#fff4b8', 0)}</svg>`,
    parade: `<svg viewBox="0 0 48 48" aria-hidden="true">${P('M12 44V8', 'none', 4.2, '#8d5524')}${P('M13 9Q28 3 44 11L38 21L44 31Q28 24 13 30Z', '#ff5d8f', 3)}${star(26, 18, 7, '#ffd23f', 1.8)}${C(12, 6, 3.6, '#ffd23f', 2.4)}</svg>`,
    close: `<svg viewBox="0 0 36 36" aria-hidden="true">${P('M10 10L26 26M26 10L10 26', 'none', 4.2, INK)}</svg>`,
    replay: `<svg viewBox="0 0 40 40" aria-hidden="true">${P('M29 15A10 10 0 1 0 30 24', 'none', 4, INK)}${P('M23 15H31V7', 'none', 4, INK)}</svg>`,
    turtle: `<svg viewBox="0 0 30 22" aria-hidden="true">${P('M8 16V20M19 16V20', 'none', 3)}${P('M4 16Q12 2 23 16Z', '#58c964', 2.4)}${C(25, 13, 3.6, '#a5e98f', 2.2)}</svg>`,
    hare: `<svg viewBox="0 0 30 22" aria-hidden="true">${P('M17 8L11 2M21 7L18 1', 'none', 3.6, INK)}${E(12, 14, 9, 5.5, '#ffb28e', 2.4)}${C(21, 10, 4.6, '#ffb28e', 2.4)}${C(22.4, 9, 1.2, INK, 0)}${C(3.4, 12, 2.4, '#fff', 1.8)}</svg>`,
    moon: `<svg viewBox="0 0 92 92" aria-hidden="true">${P('M58 14A34 34 0 1 0 78 66A26 26 0 1 1 58 14Z', '#ffe87c', 3.4)}${P('M34 50Q38 54 42 50', 'none', 3)}${P('M40 62Q46 66 50 61', 'none', 3)}${star(22, 22, 7, '#fff4b8', 1.8)}${star(76, 26, 5.5, '#7bdff2', 1.6)}</svg>`,
  };

  // Pum, the conductor. The stick of the right arm follows her finger (its shoulder is at 98,62 and at rest it points up and out)
  function pumSVG() {
    return `<svg viewBox="0 0 150 112" aria-hidden="true">
      <g class="ppm-bat-l">${P('M52 62Q28 48 18 24', 'none', 13, INK)}${P('M52 62Q28 48 18 24', 'none', 7.5, '#ff7183')}${C(18, 24, 7, '#ff7183', 3.2)}</g>
      ${P('M48 64L38 96L58 90L75 98L92 90L112 96L102 64Z', '#392e63', 3.6)}
      ${P('M60 66L75 80L90 66Z', '#fff', 2.6)}${P('M67 71L75 75L83 71L80 79L75 76L70 79Z', '#ff5d8f', 2)}
      ${P('M46 36C42 4 108 4 104 36', 'none', 10)}${P('M46 36C42 4 108 4 104 36', 'none', 5.5, '#54e3c2')}
      ${P('M43 52C38 14 112 14 107 52Q104 78 75 76Q46 78 43 52Z', '#ff7183', 3.8)}
      ${R(34, 33, 13, 25, 6, '#54e3c2', 3.2)}${R(103, 33, 13, 25, 6, '#54e3c2', 3.2)}
      ${C(62, 44, 5.6, INK, 0)}${C(60.5, 42, 2.1, '#fff', 0)}${C(88, 44, 5.6, INK, 0)}${C(86.5, 42, 2.1, '#fff', 0)}
      ${C(53, 54, 4, '#ed4469', 0)}${C(97, 54, 4, '#ed4469', 0)}${P('M66 54Q75 66 84 54Z', INK, 2.6)}
      <g class="ppm-bat-r">${P('M98 62Q122 48 132 24', 'none', 13, INK)}${P('M98 62Q122 48 132 24', 'none', 7.5, '#ff7183')}${P('M130 27L147 -8', 'none', 6, INK)}${P('M130 27L147 -8', 'none', 2.6, '#fff')}${C(132, 24, 7, '#ff7183', 3.2)}${C(147, -9, 5, '#ffd23f', 2.8)}</g>
    </svg>`;
  }

  // The neighbours of the village, of all ages
  function neighbourSVG(kind) {
    const shade = '';
    if (kind === 'cat') {
      return `<svg viewBox="0 0 58 66" aria-hidden="true">
        ${P('M40 48Q55 38 52 22', 'none', 6, '#ff9f1c')}${P('M40 48Q55 38 52 22', 'none', 2.8)}
        ${P('M15 26L11 10L24 19Z M39 26L43 10L30 19Z', '#ff9f1c', 3.2)}
        ${E(27, 46, 14, 13, '#ff9f1c', 3.2)}${C(27, 27, 13, '#ff9f1c', 3.2)}
        <g class="ppm-eyes-open">${C(22, 26, 2.4, INK, 0)}${C(32, 26, 2.4, INK, 0)}</g>
        <g class="ppm-eyes-nap">${P('M19 26Q22 29 25 26M29 26Q32 29 35 26', 'none', 2.4)}</g>
        ${P('M24 32Q27 35 30 32', 'none', 2.4)}
        ${E(19, 58, 5.5, 3.5, '#ffd23f', 2.6)}${E(35, 58, 5.5, 3.5, '#ffd23f', 2.6)}
      </svg>`;
    }
    if (kind === 'dog') {
      return `<svg viewBox="0 0 60 68" aria-hidden="true">
        ${P('M44 46Q56 36 53 26', 'none', 5.5, '#c97a3a')}${P('M44 46Q56 36 53 26', 'none', 2.6)}
        ${E(14, 30, 6.5, 11, '#8d5524', 3)}${E(42, 30, 6.5, 11, '#8d5524', 3)}
        ${E(28, 48, 15, 13, '#d9965b', 3.2)}${C(28, 28, 14, '#d9965b', 3.2)}
        ${E(28, 33, 8, 6, '#fff1d6', 0)}${C(28, 31, 3, INK, 0)}
        <g class="ppm-eyes-open">${C(22, 25, 2.4, INK, 0)}${C(34, 25, 2.4, INK, 0)}</g>
        <g class="ppm-eyes-nap">${P('M19 25Q22 28 25 25M31 25Q34 28 37 25', 'none', 2.4)}</g>
        ${E(20, 60, 5.5, 3.5, '#8d5524', 2.6)}${E(36, 60, 5.5, 3.5, '#8d5524', 2.6)}
      </svg>`;
    }
    const specs = [
      { skin: '#fbd0b0', hair: '#5a3826', shirt: '#ff6fb5', pants: '#ff6fb5', hat: P('M17 12L23 16L17 20Z M29 12L23 16L29 20Z', '#ff477e', 2.2), dress: true },
      { skin: '#fbd0b0', hair: '#5a3826', shirt: '#9b5de5', pants: '#9b5de5', hat: P('M17 12L23 16L17 20Z M29 12L23 16L29 20Z', '#ffd23f', 2.2), dress: true },
      { skin: '#e8b08a', hair: '#dce1eb', shirt: '#3a86ff', pants: '#4a5568', hat: P('M14 19Q28 5 42 19Z', '#f6c85f', 3) + P('M8 19H48', 'none', 4, '#e5383b'), stache: true },
      { skin: '#f5c29e', hair: '#e4e8f0', shirt: '#4ea84f', pants: '#34753d', hat: C(28, 9, 6.5, '#e4e8f0', 2.6), dress: true },
      { skin: '#ffd8bc', hair: '#6b4226', shirt: '#fffdf8', pants: '#3a4a7a', hat: P('M16 18Q12 6 22 8Q28 1 34 8Q44 6 40 18Z', '#fff', 2.8) },
      { skin: '#e6a87c', hair: '#3b2416', shirt: '#ff9f1c', pants: '#2b59c3', hat: P('M15 18Q28 6 41 18Z', '#2ec4b6', 2.8) + P('M34 18H46', 'none', 3.4, '#1b9aaa') },
      { skin: '#d8986c', hair: '#2b1e24', shirt: '#ff5d8f', pants: '#e5383b', hat: C(38, 16, 4.5, '#ffd23f', 2), dress: true },
      { skin: '#f7c59f', hair: '#4a2c18', shirt: '#2ec4b6', pants: '#3a3a5c', hat: P('M15 18Q28 11 41 18', 'none', 4.5, '#e5383b') },
    ];
    const s = specs[kind % specs.length];
    return `<svg viewBox="0 0 56 72" aria-hidden="true">
      ${shade}
      ${P('M21 54V66M35 54V66', 'none', 5.5, s.pants)}
      ${E(19, 67, 5.5, 3.2, INK, 0)}${E(37, 67, 5.5, 3.2, INK, 0)}
      <g class="ppm-v-arms">
        ${P('M16 40L6 26M40 40L50 26', 'none', 6, s.shirt)}${P('M16 40L6 26M40 40L50 26', 'none', 2.8)}
      </g>
      ${s.dress ? P('M16 36Q28 32 40 36L46 58H10Z', s.shirt, 3.2) : P('M15 36Q28 32 41 36L43 56H13Z', s.shirt, 3.2)}
      ${C(28, 23, 12.5, s.skin, 3.2)}
      ${P('M15 22Q18 10 28 10Q38 10 41 22Q34 16 28 18Q22 16 15 22Z', s.hair, 2.6)}
      ${s.hat || ''}
      <g class="ppm-eyes-open">${C(23.5, 23, 2.3, INK, 0)}${C(32.5, 23, 2.3, INK, 0)}</g>
      <g class="ppm-eyes-nap">${P('M20 23Q23.5 26 27 23M29 23Q32.5 26 36 23', 'none', 2.4)}</g>
      ${C(19, 27, 2.2, '#ff8fb8', 0)}${C(37, 27, 2.2, '#ff8fb8', 0)}
      ${s.stache ? P('M22 28Q28 25 34 28', 'none', 3.2, '#dce1eb') : P('M24 28Q28 32 32 28', 'none', 2.4)}
    </svg>`;
  }

  // ---------- The plan of the square, in units (360 × 476 upright, 512 × 304 sideways, more of either when the screen has more) ----------
  // Upright it is, from top to bottom: café and church with the bandstand between them; the neighbours, dancing; and the waiting
  // musicians, each in a place of their own. `seats`: [x, floor]; a[] = who stands where when they wait.
  function plan(wide, w, h) {
    const u = wide ? Math.min(w / 512, h / 304) : Math.min(w / 360, h / 476), WW = w / u, H = h / u, cx = WW / 2;
    if (wide) {
      const e = H - 304, A = e * 0.5, B = e;
      return {
        wide, u, W: WW, H, cx, A, B, ground: A + 188,
        eave: { y: A + 76, rx: 124, ry: 12, top: A + 26 }, floor: { y: A + 170, rx: 110, ry: 17, wall: 20 },
        stage: [[], [[-52, 180, 92]], [[-50, 180, 90], [50, 180, 90]], [[-74, 182, 82], [0, 164, 74], [74, 182, 82]], [[-80, 182, 78], [-27, 164, 70], [27, 164, 70], [80, 182, 78]]].map((l) => l.map(([x, y, s]) => [cx + x, A + y, s])),
        pum: [cx, A + 219, 84], meter: A + 218, fountain: [cx, B + 274, 84],
        seats: { maracas: [cx - 226, A + 142], xylophone: [cx - 172, A + 142], accordion: [cx - 204, A + 218], flute: [cx + 226, A + 98], bagpipe: [cx + 176, A + 216], guitar: [cx + 232, A + 216], drum: [cx - 214, B + 294], trumpet: [cx - 136, B + 294], conga: [cx - 58, B + 290], harp: [cx + 58, B + 290], tuba: [cx + 136, B + 294], cymbal: [cx + 214, B + 294] },
        folk: [[-138, 238, 2, 1], [-104, 230, 0, 0], [-72, 239, 5, 1], [72, 239, 1, 1], [104, 230, 'dog', 0], [138, 238, 3, 1]].map(([x, y, k, f]) => [cx + x, A + B * 0.2 + y, k, f, 48]),
      };
    }
    const e = H - 476, A = e * 0.42, B = e, F = e * 0.72;
    return {
      wide, u, W: WW, H, cx, A, B, ground: A + 212,
      eave: { y: A + 92, rx: 132, ry: 14, top: A + 40 }, floor: { y: A + 194, rx: 118, ry: 20, wall: 22 },
      stage: [[], [[-52, 206, 98]], [[-52, 206, 98], [52, 206, 98]], [[-77, 208, 86], [0, 186, 80], [77, 208, 86]], [[-83, 208, 82], [-28, 186, 76], [28, 186, 76], [83, 208, 82]]].map((l) => l.map(([x, y, s]) => [cx + x, A + y, s])),
      pum: [cx, A + 243, 92], meter: A + 236, fountain: [cx, B + 370, 80],
      seats: { maracas: [cx - 150, A + 139], xylophone: [cx - 149, A + 224], flute: [cx + 150, A + 104], bagpipe: [cx + 149, A + 222], accordion: [cx - 136, B + 384], conga: [cx - 52, B + 387], harp: [cx + 52, B + 387], guitar: [cx + 136, B + 384], drum: [cx - 138, B + 457], trumpet: [cx - 46, B + 457], tuba: [cx + 46, B + 457], cymbal: [cx + 138, B + 457] },
      folk: [[-116, 294, 4, 0], [-41, 297, 7, 0], [41, 297, 'dog', 0], [116, 294, 6, 0], [-150, 318, 0, 1], [-76, 320, 2, 1], [0, 321, 5, 1], [76, 320, 1, 1], [150, 318, 3, 1]].map(([x, y, k, f]) => [cx + x, F + y, k, f, f ? 52 : 46]),
    };
  }

  // Slabs of stone that get bigger as they come near her
  function paving(W2, y0, y1, cx, eye, T, seed = 0) {
    const tones = ['#eadfc8', '#e2d5bb', '#f0e7d4', '#dccdb0', '#e6dac2'].map(T), grout = T('#b8a484'), rows = 9;
    const at = (i) => y0 + (y1 - y0) * (i / rows) ** 1.55, wide = (y) => (76 * (y - eye)) / (y1 - eye);
    let out = `<rect x="0" y="${n1(y0)}" width="${n1(W2)}" height="${n1(y1 - y0 + 4)}" fill="${grout}"/>`;
    for (let r = 0; r < rows; r++) {
      const a = at(r) + 0.7, b = at(r + 1) - 0.7, wa = wide(a), wb = wide(b), off = r % 2 ? 0.5 : 0, m = Math.ceil(cx / wa) + 1;
      for (let k = -m; k <= m; k++) {
        const l = k + off + (hash(k, r + seed) - 0.5) * 0.22, q = k + 1 + off + (hash(k + 1, r + seed) - 0.5) * 0.22, x = [cx + l * wa + 0.8, cx + q * wa - 0.8, cx + q * wb - 0.8, cx + l * wb + 0.8];
        if (x[2] < 0 || x[3] > W2) continue;
        out += `<path d="M${n1(x[0])} ${n1(a)}H${n1(x[1])}L${n1(x[2])} ${n1(b)}H${n1(x[3])}Z" fill="${tones[Math.floor(hash(k * 3 + 1, r + 7 + seed) * tones.length)]}"/>`;
      }
    }
    return out;
  }
  const leaves = (list, T, a = '#5fb65a', b = '#4a9a4f') => list.map(([x, y, r]) => C(n1(x), n1(y), r, T(b), 3)).join('') + list.map(([x, y, r]) => C(n1(x), n1(y - 1), r - 1.6, T(a), 0) + C(n1(x - r * 0.3), n1(y - r * 0.4), n1(r * 0.36), T('#86d06f'), 0)).join('');
  function orangeTree(x, y, T, s = 1) {
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${shade(2, 0, 17, 4, 0.24)}${P('M-11 -15H11L8 0H-8Z', T('#d0693f'), 2.8)}${P('M-12 -17H12V-12H-12Z', T('#e58457'), 2.4)}${P('M0 -17V-30', 'none', 4.4, T('#7a4c2a'))}
      ${leaves([[-9, -38, 11], [9, -38, 11], [0, -50, 12]], T)}${[[-11, -36], [6, -33], [2, -49], [13, -43], [-4, -44]].map(([a, b]) => C(a, b, 3.1, T('#ff9d2e'), 1.6)).join('')}</g>`;
  }
  const flowers = (x, y, T, n = 6, wide = 26, seed = 1) => {
    const at = Array.from({ length: n }, (_, i) => [x + (hash(i, seed) - 0.5) * wide, y - hash(i, seed + 3) * 9]);
    return at.map(([a, b]) => C(n1(a), n1(b), 5.4, T('#55a653'), 2)).join('') + at.map(([a, b], i) => C(n1(a + 1), n1(b - 2.4), 3.2, T(['#ff5fa2', '#ff8fc4', '#ffd23f'][(i + seed) % 3]), 1.3)).join('');
  };
  const shutters = (x, y, w, h, T, lit) => `${R(x - 9, y, 9, h, 1.5, T('#3f9d6a'), 2.4)}${R(x + w, y, 9, h, 1.5, T('#3f9d6a'), 2.4)}${line([0.25, 0.45, 0.65, 0.85].map((k) => `M${x - 7} ${n1(y + h * k)}h5M${x + w + 2} ${n1(y + h * k)}h5`).join(''), 1.4, T('#2a7750'))}${R(x, y, w, h, 1.5, lit ? '#ffe27a' : '#5b6fa8', 2.4)}${lit ? '' : line(`M${x + 3} ${y + h - 6}L${x + w - 4} ${y + 5}`, 2.4, '#8fa8dc')}${line(`M${x + w / 2} ${y}v${h}`, 1.8)}`;
  const awning = (x, y, w, h, T, n = 5) => Array.from({ length: n }, (_, i) => {
    const s = w / n, a = n1(x + i * s), b = n1(x + (i + 1) * s);
    return P(`M${n1(a + 2.5)} ${y}H${n1(b + (i === n - 1 ? -2.5 : 0))}L${b} ${y + h}Q${n1(b)} ${y + h + 6} ${n1((a + b) / 2)} ${y + h + 6}Q${a} ${y + h + 6} ${a} ${y + h}Z`, T(i % 2 ? '#fffaf0' : '#e9483f'), 2.4);
  }).join('');
  const rail = (x0, x1, y, h) => {
    const n = Math.round((x1 - x0) / 8);
    return line(`M${n1(x0)} ${y - h}H${n1(x1)}`, 3.4) + line(Array.from({ length: n + 1 }, (_, i) => `M${n1(x0 + (i * (x1 - x0)) / n)} ${y - h}V${y}`).join(''), 2) + line(`M${n1(x0)} ${y}H${n1(x1)}`, 3.4);
  };

  // Everything behind the people of the square, and (front) what stands before them: railings, flowers, the lip of the wall
  function squareSVG(p, dark, gold) {
    const T = under(dark), warm = dark ? LAMPLIT : (c) => c, { W: W2, H, cx, A, B, wide } = p, eave = p.eave, fl = p.floor, g0 = p.ground, svg = (body) => `<svg viewBox="0 0 ${n1(W2)} ${n1(H)}" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
    // --- far away: the mountains and the planes of the square
    const hills = P(`M-9 ${g0 + 6}V${A + 140}Q${cx * 0.4} ${A + 84} ${cx * 0.8} ${A + 118}Q${cx * 1.2} ${A + 70} ${cx * 1.55} ${A + 112}Q${cx * 1.8} ${A + 90} ${W2 + 9} ${A + 126}V${g0 + 6}Z`, T('#9cc7d6'), 3)
      + P(`M-9 ${g0 + 6}V${A + 166}Q${cx * 0.6} ${A + 128} ${cx} ${A + 152}Q${cx * 1.5} ${A + 122} ${W2 + 9} ${A + 160}V${g0 + 6}Z`, T('#8bc58a'), 3);
    const grove = leaves([[-104, 128, 22], [-70, 112, 26], [-34, 122, 24], [104, 128, 22], [70, 112, 26], [34, 122, 24], [0, 112, 27]].map(([x, y, r]) => [cx + x, A + y + (wide ? -4 : 14), r]), T, '#7cc470', '#5da75e');

    // --- the café, on the left
    const cl = wide ? cx - 146 : cx - 114, by = wide ? A + 142 : A + 139;
    const cafeTop = A + 64;
    const signX = Math.max(4, cl - (wide ? 104 : 62));
    const cafe = `${R(-8, cafeTop, cl + 8, g0 + 8 - cafeTop, 2, T('#f3a27c'), 3.4)}${shape(`M${cl - 9} ${cafeTop + 4}h7.5V${g0 + 6}h-7.5Z`, T('#d9835f'), 0.8)}
      ${P(`M-9 ${cafeTop - 13}H${cl + 1}L${cl + 7} ${cafeTop + 3}H-9Z`, T('#d9613c'), 3.2)}${line(Array.from({ length: Math.ceil(cl / 9) }, (_, i) => `M${n1(cl - 4 - i * 9)} ${cafeTop - 11}l3 12`).join(''), 1.8, T('#a8432a'))}
      ${(wide ? [cx - 226, cx - 172] : [cx - 150]).map((x) => shutters(x - 12, A + 98, 24, by - A - 98, T, dark)).join('')}
      ${R(-8, by, cl + 4, 6, 2, T('#fff0d6'), 2.8)}
      ${R(6, by + 24, cl - 14, g0 + 6 - by - 24, 2, dark ? '#ffcf6b' : '#6b4a5e', 2.8)}${dark ? glow(cl / 2, by + 56, 34, 0.5) : ''}${line(`M${n1(cl / 2)} ${by + 26}V${g0 + 4}`, 2.8)}
      ${awning(0, by + 9, cl + 3, 14, T, wide ? 9 : 5)}
      <g transform="translate(${n1(signX)} ${A + 68})">${R(0, 0, wide ? 96 : 58, 20, 5, '#4a3158', 2.8)}<text x="${wide ? 40 : 23}" y="14.6" text-anchor="middle" font-family="inherit" font-weight="700" font-size="${wide ? 14 : 12.4}" letter-spacing=".4" fill="#ffe9b0">${M.lang === 'ca' ? 'CAFÈ' : 'CAFÉ'}</text>
        <g transform="translate(${wide ? 72 : 43} 5)">${P('M0 2H10V7Q10 11 5 11Q0 11 0 7Z', '#fff', 1.8)}${P('M10 3Q14 3 13.6 6Q13 8.6 10 8', 'none', 1.6, '#fff')}</g></g>`;

    // --- the church, on the right: a bell tower with its rose window and its door
    const tw = wide ? 72 : 62, tl = wide ? cx + 190 : cx + 119, tr = tl + tw, tc = wide ? cx + 226 : cx + 150, bell = wide ? A + 98 : A + 104, top = wide ? A + 34 : A + 38, stone = T('#f2d9a4'), edge = T('#d9b678');
    const door = wide ? cx + 176 : tc;
    const portal = (x, y, w, h) => `${P(`M${x - w / 2 - 6} ${y}V${y - h + w / 2}A${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${x + w / 2 + 6} ${y - h + w / 2}V${y}Z`, T('#fff0cf'), 2.8)}${P(`M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`, T('#9a5b34'), 2.8)}${line(`M${x} ${y - h + 2}V${y}`, 2.4)}${C(x - 5, y - h * 0.4, 1.8, '#ffd23f', 1.2)}${C(x + 5, y - h * 0.4, 1.8, '#ffd23f', 1.2)}`;
    const rose = (x, y, r) => `${C(x, y, r + 3.5, T('#fff0cf'), 2.6)}${C(x, y, r, dark ? '#ffe27a' : '#7ccdf0', 2.2)}${Array.from({ length: 8 }, (_, i) => C(n1(x + Math.cos(i * 0.785) * r * 0.62), n1(y + Math.sin(i * 0.785) * r * 0.62), r * 0.24, ['#ff6fa8', '#ffd23f', '#8b6cff', '#58c98a'][i % 4], 1)).join('')}${C(x, y, r * 0.26, '#fff', 1.2)}`;
    const nave = wide ? `${P(`M${cx + 146} ${g0 + 8}V${A + 122}L${tl + 4} ${A + 92}V${g0 + 8}Z`, stone, 3.4)}${P(`M${cx + 139} ${A + 126}L${tl + 2} ${A + 91}V${A + 80}L${cx + 139} ${A + 114}Z`, T('#d9613c'), 3)}${rose(door, A + 134, 8)}` : '';
    const right = Math.max(0, W2 - tr);
    const church = `${right > 1 ? R(tr - 4, A + 116, right + 14, g0 - A - 108, 2, stone, 3.4) + P(`M${tr - 4} ${A + 118}V${A + 104}H${W2 + 9}V${A + 118}Z`, T('#d9613c'), 3) : ''}${nave}
      ${R(tl, top, tw, g0 + 8 - top, 1, stone, 3.4)}${shape(`M${tr - 9} ${top + 4}h7.4V${g0 + 6}h-7.4Z`, edge, 0.75)}
      ${P(`M${tl - 5} ${top + 3}L${tc} ${top - 27}L${tr + 5} ${top + 3}Z`, T('#d9613c'), 3.2)}${line(`M${tc - 14} ${top - 1}L${tc - 3} ${top - 20}M${tc + 14} ${top - 1}L${tc + 3} ${top - 20}M${tc} ${top - 1}V${top - 20}`, 1.8, T('#a8432a'))}
      ${line(`M${tc} ${top - 27}V${Math.max(2, top - 38)}M${tc - 4.5} ${Math.max(6, top - 34)}h9`, 3, '#ffd23f')}
      ${P(`M${tc - 24} ${bell}V${bell - 38}A24 21 0 0 1 ${tc + 24} ${bell - 38}V${bell}Z`, T('#7b5a70'), 3)}
      <g class="ppm-bell">${P(`M${tc} ${bell - 58}V${bell - 50}M${tc - 9} ${bell - 36}Q${tc - 7} ${bell - 50} ${tc} ${bell - 50}Q${tc + 7} ${bell - 50} ${tc + 9} ${bell - 36}Z`, '#ffc93f', 2.6)}${C(tc, bell - 34, 2.6, '#ffc93f', 2)}</g>
      ${R(tl - 5, bell, tw + 10, 7, 2, T('#fff0cf'), 2.8)}
      ${rose(tc, bell + (wide ? 27 : 24), wide ? 11 : 9.5)}${wide ? portal(door, g0 + 4, 30, 52) : portal(tc, g0 + 4, 34, 64)}
      ${wide ? shutters(tc - 9, A + 154, 18, 34, T, dark) : ''}
      ${R(wide ? cx + 144 : tl - 9, g0 + 2, W2, 7, 2, T('#fff3d9'), 2.8)}${R(wide ? cx + 138 : tl - 15, g0 + 8, W2, 7, 2, T('#efe0bd'), 2.8)}`;

    // --- the bandstand
    const red = gold ? '#ffcf3a' : '#ee4a45', cream = gold ? '#fff2b0' : '#fff6e2', n = 9, ex = (i) => cx - eave.rx * Math.cos((Math.PI * i) / n), ey = (i) => eave.y + eave.ry * Math.sin((Math.PI * i) / n);
    const roof = Array.from({ length: n }, (_, i) => {
      const a = [ex(i), ey(i)], b = [ex(i + 1), ey(i + 1)], q = (x) => cx + (x - cx) * 0.5, qy = eave.top + (eave.y - eave.top) * 0.34;
      return P(`M${cx} ${eave.top}Q${n1(q(a[0]))} ${n1(qy)} ${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}Q${n1(q(b[0]))} ${n1(qy)} ${cx} ${eave.top}Z`, warm(i % 2 ? cream : red), 2.8);
    }).join('');
    const fringe = Array.from({ length: n }, (_, i) => {
      const a = [ex(i), ey(i)], b = [ex(i + 1), ey(i + 1)];
      return P(`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}V${n1(b[1] + 5)}Q${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2 + 15)} ${n1(a[0])} ${n1(a[1] + 5)}Z`, warm(i % 2 ? '#ff9d2e' : '#ffd23f'), 2.4);
    }).join('');
    const post = (x, y0, y1, w) => `${R(n1(x - w / 2), n1(y0), w, n1(y1 - y0), 2, warm('#fffaf0'), 2.8)}${R(n1(x - w / 2 - 2), n1(y1 - 6), w + 4, 6, 1.5, warm('#3f9d8c'), 2.4)}${R(n1(x - w / 2 - 2), n1(y0 + 5), w + 4, 5, 1.5, warm('#3f9d8c'), 2.2)}`;
    const lace = (x0, x1, y) => line(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + 20} ${x1} ${y}`, 2.6, warm('#3f9d8c'));
    const back = [-0.5, 0.5].map((k) => post(cx + fl.rx * k, eave.y + 2, fl.y - fl.ry + 5, 6)).join('');
    const kiosk = `${shade(cx, fl.y + fl.wall + 8, fl.rx + 18, 17, 0.26)}
      ${E(cx, eave.y, eave.rx, eave.ry, warm('#8f5a4a'), 3)}
      ${dark ? `<ellipse cx="${n1(cx)}" cy="${n1(fl.y - 44)}" rx="${fl.rx}" ry="58" fill="#ffb84a" opacity=".45"/><ellipse cx="${n1(cx)}" cy="${n1(fl.y - 36)}" rx="${fl.rx * 0.72}" ry="42" fill="#ffe08a" opacity=".3"/>` : ''}
      ${back}${line(`M${cx - fl.rx + 6} ${fl.y - 20}Q${cx} ${fl.y - 38} ${cx + fl.rx - 6} ${fl.y - 20}`, 3, warm('#3f9d8c'))}${line(Array.from({ length: 15 }, (_, i) => { const k = (i - 7) / 7.4; return `M${n1(cx + (fl.rx - 6) * k)} ${n1(fl.y - 28.5 + 9 * k * k)}V${n1(fl.y - 12)}`; }).join(''), 1.9, warm('#3f9d8c'))}
      ${P(`M${cx - fl.rx} ${fl.y}V${fl.y + fl.wall}A${fl.rx} ${fl.ry} 0 0 0 ${cx + fl.rx} ${fl.y + fl.wall}V${fl.y}Z`, warm('#f4e6c8'), 3.4)}
      ${Array.from({ length: 11 }, (_, i) => { const b = Math.PI * ((i + 1) / 11) - 0.05, a0 = Math.PI * (i / 11) + 0.05, X = (t) => n1(cx - fl.rx * Math.cos(t)), Y = (t) => fl.y + fl.ry * Math.sin(t); return shape(`M${X(a0)} ${n1(Y(a0) + 6)}L${X(b)} ${n1(Y(b) + 6)}V${n1(Y(b) + fl.wall - 4)}L${X(a0)} ${n1(Y(a0) + fl.wall - 4)}Z`, warm(i % 2 ? '#e9cf9f' : '#e58a6a')); }).join('')}
      ${E(cx, fl.y, fl.rx, fl.ry, warm('#d08a4e'), 3.4)}${line([-0.62, -0.3, 0, 0.3, 0.62].map((k) => { const y = fl.y + fl.ry * k, x = fl.rx * Math.sqrt(1 - k * k) - 5; return `M${n1(cx - x)} ${n1(y)}H${n1(cx + x)}`; }).join(''), 1.7, warm('#a9632f'), 0.7)}
      ${dark ? `<ellipse cx="${n1(cx)}" cy="${fl.y}" rx="${fl.rx - 14}" ry="${fl.ry - 4}" fill="#ffd766" opacity=".34"/>` : ''}${[-0.93, 0.93].map((k) => post(cx + fl.rx * k, eave.y + 6, fl.y + 7, 9)).join('')}`;
    const steps = [0, 1, 2].map((i) => R(n1(cx - 30 - i * 7), fl.y + fl.ry - 1 + i * 7, 60 + i * 14, 8, 2.5, warm(['#fff3d9', '#f3e4c2', '#e8d5ac'][i]), 2.8)).join('');
    const canopy = `<g>${lace(cx - fl.rx * 0.9, cx - fl.rx * 0.32, eave.y + eave.ry + 5)}${lace(cx - fl.rx * 0.32, cx + fl.rx * 0.32, eave.y + eave.ry + 9)}${lace(cx + fl.rx * 0.32, cx + fl.rx * 0.9, eave.y + eave.ry + 5)}
      ${roof}${fringe}${C(cx, eave.top - 1, 6, warm('#ffd23f'), 2.8)}${line(`M${cx} ${eave.top - 7}V${eave.top - 13}`, 3)}${star(cx, eave.top - 18, 8, '#ffd23f', 2.2)}</g>`;

    // --- the fountain
    const [fx, fy, fr] = p.fountain, k = fr / 80, w0 = T('#f7ead0'), w1 = T('#d9c39a');
    const fountain = `${shade(fx, fy + 22 * k, fr + 16, 20 * k, 0.24)}${P(`M${fx - fr} ${fy}V${fy + 15}A${fr} ${n1(22 * k)} 0 0 0 ${fx + fr} ${fy + 15}V${fy}Z`, w1, 3.4)}
      ${line(Array.from({ length: 7 }, (_, i) => { const t = Math.PI * ((i + 1) / 8), x = n1(fx - fr * Math.cos(t)), y = fy + 22 * k * Math.sin(t); return `M${x} ${n1(y + 3)}V${n1(y + 13)}`; }).join(''), 2, T('#b89a68'))}
      ${E(fx, fy, fr, n1(22 * k), w0, 3.4)}${E(fx, fy + 1, fr - 10, n1(16 * k), dark ? '#2f9fdc' : '#3fb8e6', 2.8)}${line(`M${n1(fx - fr + 20)} ${fy + 2}q8 -6 20 -8M${n1(fx + fr - 24)} ${fy + 5}q-10 6 -22 7`, 2.6, T('#c9f4ff'))}
      ${P(`M${fx - 9} ${fy + 3}Q${fx - 3} ${fy - 8} ${fx - 7} ${fy - 20}H${fx + 7}Q${fx + 3} ${fy - 8} ${fx + 9} ${fy + 3}Z`, w0, 2.8)}${P(`M${fx - 22} ${fy - 25}Q${fx - 14} ${fy - 14} ${fx} ${fy - 14}Q${fx + 14} ${fy - 14} ${fx + 22} ${fy - 25}Z`, w0, 2.8)}${E(fx, fy - 25, 22, 5, T('#6fd3f2'), 2.6)}
      <g class="ppm-idle">${[-1, 1].map((s) => line(`M${fx} ${fy - 28}Q${fx + s * 9} ${fy - 46} ${fx + s * 17} ${fy - 25}`, 3.6, '#a9e9fb', 0.95) + line(`M${fx + s * 20} ${fy - 23}Q${fx + s * 30} ${fy - 21} ${fx + s * 33} ${fy + 1}`, 3.2, '#a9e9fb', 0.9) + line(`M${fx + s * 20} ${fy - 23}Q${fx + s * 30} ${fy - 21} ${fx + s * 33} ${fy + 1}`, 1.3, '#fff', 0.95)).join('')}${line(`M${fx} ${fy - 26}V${fy - 42}`, 4.2, '#c9f4ff')}</g>`;

    // --- where the others wait: the café table, the well, the dry-stone wall at the front
    const table = (x, y) => `${shade(x, y + 18, 27, 6, 0.24)}${[-1, 1].map((s) => `${line(`M${x + s * 29} ${y - 18}Q${x + s * 33} ${y - 6} ${x + s * 28} ${y + 2}V${y + 17}M${x + s * 28} ${y + 2}H${x + s * 18}V${y + 17}`, 3.4, T('#8d5534'))}`).join('')}${line(`M${x} ${y + 4}V${y + 17}M${x - 10} ${y + 18}H${x + 10}`, 4, INK)}
      ${P(`M${x - 24} ${y - 2}L${x - 28} ${y + 9}Q${x - 21} ${y + 14} ${x - 14} ${y + 10}Q${x - 7} ${y + 15} ${x} ${y + 11}Q${x + 7} ${y + 15} ${x + 14} ${y + 10}Q${x + 21} ${y + 14} ${x + 28} ${y + 9}L${x + 24} ${y - 2}Z`, T('#fffaf0'), 2.8)}${[-17, -1, 15].map((d) => shape(`M${x + d - 4} ${y + 1}h7l1 9h-9Z`, T('#ef5a50'))).join('')}${E(x, y - 2, 25, 7, T('#fffaf0'), 2.8)}`;
    const well = (x, y) => `${shade(x, y + 17, 32, 7, 0.24)}${line(`M${x - 25} ${y}V${y - 46}Q${x} ${y - 78} ${x + 25} ${y - 46}V${y}`, 6.4)}${line(`M${x - 25} ${y}V${y - 46}Q${x} ${y - 78} ${x + 25} ${y - 46}V${y}`, 2.6, T('#6d7fb0'))}${P(`M${x - 29} ${y - 2}V${y + 13}Q${x} ${y + 23} ${x + 29} ${y + 13}V${y - 2}Z`, T('#e3c894'), 3)}${line(`M${x - 28} ${y + 7}Q${x} ${y + 16} ${x + 28} ${y + 7}M${x - 12} ${y + 5}v6M${x + 11} ${y + 5}v6M${x} ${y + 12}v6`, 1.8, T('#b89a68'))}${E(x, y - 2, 29, 8, T('#f7ead0'), 3)}${E(x, y - 2, 22, 5, T('#a9744a'), 2.2)}`;
    const wallY = p.seats.drum[1] - 3;
    const stones = (x0, x1) => {
      let out = P(`M${x0} ${wallY + 2}H${x1}V${H + 6}H${x0}Z`, T('#a98f6a'), 0);
      for (let r = 0; r < Math.ceil((H - wallY) / 11) + 1; r++) for (let q = x0 - hash(r, 5) * 14, i = 0; q < x1; i++) { const w = 17 + hash(i, r + 11) * 15; if (q + w > x0 + 2 && x1 - q > 2) out += R(n1(Math.max(q, x0)), n1(wallY + 3 + r * 11), n1(Math.min(w, x1 - Math.max(q, x0), q + w - x0) - 1), 10, 4, T(['#e9d3a6', '#dcc190', '#f1e0ba'][Math.floor(hash(i, r + 3) * 3)]), 1.8); q += w; }
      return `${shade((x0 + x1) / 2, wallY - 3, (x1 - x0) / 2 + 6, 6, 0.18)}${out}${R(x0 - 2, wallY - 4, x1 - x0 + 4, 8, 3, T('#fff0d2'), 2.8)}`;
    };
    const wall = wide ? stones(-6, cx - 104) + stones(cx + 104, W2 + 6) : stones(-6, W2 + 6);
    const seat = p.seats, waits = wide ? table(seat.accordion[0], seat.accordion[1] - 2) : table(seat.accordion[0], seat.accordion[1] - 2) + well(seat.guitar[0], seat.guitar[1] - 1);
    const trees = wide ? orangeTree(cx - 128, A + 206, T, 0.9) + orangeTree(cx + 128, A + 206, T, 0.9) : orangeTree(cx - 107, A + 238, T, 0.86) + orangeTree(cx + 106, A + 238, T, 0.86);
    const lamp = (x, y) => `${dark ? glow(x, y + 7, 30, 0.75) : ''}${line(`M${x} ${y - 6}V${y}`, 2.8)}${P(`M${x - 5} ${y}H${x + 5}L${x + 3.4} ${y + 12}H${x - 3.4}Z`, dark ? '#fff0a8' : '#ffe9b0', 2.4)}`;
    const all = `${hills}${grove}<g class="ppm-sun">${paving(W2, g0, H, cx, A + (wide ? 110 : 84), T)}</g>${line(`M-9 ${g0}H${W2 + 9}`, 3)}
      ${dark ? [[1, 0.16], [0.72, 0.18], [0.45, 0.2]].map(([s, o]) => `<ellipse cx="${n1(cx)}" cy="${n1(fl.y + fl.wall + 26)}" rx="${n1((fl.rx + 46) * s)}" ry="${n1(56 * s)}" fill="#ffc65c" opacity="${o}"/>`).join('') + `<ellipse cx="${n1(p.fountain[0])}" cy="${n1(p.fountain[1] + 12)}" rx="${p.fountain[2] + 34}" ry="40" fill="#5fd0ff" opacity=".2"/>` : shape(`M0 ${g0 + 1}H${n1(cl + 6)}L${n1(cl + 24)} ${g0 + 20}H0Z`, '#1f1b48', 0.14)}${cafe}${church}${kiosk}${steps}${trees}
      ${wide ? '' : lamp(cl + 1, A + 178) + lamp(tl - 1, A + 160)}${waits}${wide ? wall + fountain : fountain + wall}`;
    const front = `${rail(wide ? cx - 254 : cx - 177, cl - 3, by + 2, 13)}${flowers(wide ? cx - 199 : cx - 128, by - 5, T, 5, 20, 2)}${wide ? flowers(cx - 252, by - 5, T, 4, 14, 5) : ''}
      ${P(`M${tc - 26} ${bell + 1}V${bell - 9}H${tc + 26}V${bell + 1}Z`, T('#fff0cf'), 2.6)}${line([-17, -8.5, 0, 8.5, 17].map((d) => `M${tc + d} ${bell - 7}V${bell - 1}`).join(''), 2.2, T('#c79f5e'))}
      ${(wide ? [cx - 176, cx + 176] : [cx - 92, cx, cx + 92]).map((x, i) => flowers(x, wallY - 2, T, 6, 26, i + 4)).join('')}`;
    return { back: svg(all), roof: svg(canopy), front: svg(front) };
  }

  // ---------- The giants, the cannons ----------
  function giantSVG(king) {
    const robe = king ? '#e5383b' : '#2ec4b6', trim = '#ffd23f', hair = king ? '#5a3826' : '#3d2218';
    const crown = king
      ? P('M42 46L36 16L54 28L66 8L78 28L96 16L90 46Z', '#ffd23f', 3.4) + C(66, 32, 4.5, '#ff5d8f', 2)
      : P('M44 46L42 22L58 32L66 14L74 32L90 22L88 46Z', '#ffd23f', 3.4) + P('M40 46Q20 76 26 112M92 46Q112 76 106 112', 'none', 5, '#fffdf8');
    return `<svg viewBox="0 0 132 196" aria-hidden="true">
      <ellipse cx="66" cy="190" rx="48" ry="6" fill="rgba(40,36,68,.24)"/>
      ${P('M32 94L12 188Q66 198 120 188L100 94Z', robe, 4)}
      ${P('M56 96L48 190H84L76 96Z', trim, 3)}
      ${P('M32 104Q8 118 14 136Q28 134 38 118M100 104Q124 118 118 136Q104 134 94 118', robe, 3.6)}
      ${C(15, 134, 7, '#fbd0b0', 2.8)}${C(117, 134, 7, '#fbd0b0', 2.8)}
      ${P('M40 94Q66 112 92 94L88 84H44Z', '#fff', 3)}
      ${C(66, 66, 26, '#fbd0b0', 3.8)}
      ${P('M40 60Q46 38 66 38Q86 38 92 60Q80 48 66 50Q52 48 40 60Z', hair, 3)}
      ${crown}
      ${C(56, 65, 4, INK, 0)}${C(76, 65, 4, INK, 0)}
      ${C(48, 74, 4.5, '#ff8fb8', 0)}${C(84, 74, 4.5, '#ff8fb8', 0)}
      ${king ? P('M54 76Q66 70 78 76', 'none', 4, hair) : ''}
      ${P('M56 79Q66 88 76 79', 'none', 3.4)}
    </svg>`;
  }

  function cannonSVG(flip) {
    return `<svg viewBox="0 0 92 70" style="${flip ? 'transform:scaleX(-1)' : ''}" aria-hidden="true">
      ${P('M18 46L70 16L82 36L28 58Z', '#4a3d6b', 3.6)}
      ${E(76, 26, 7, 13, '#ffd23f', 3.2)}
      ${P('M32 38L44 52M50 28L62 42', 'none', 3.4, '#ffd23f')}
      ${C(32, 54, 13, '#c97a3a', 3.4)}${C(32, 54, 5, '#ffd23f', 2.4)}
      ${star(86, 12, 7, '#ff5d8f', 2)}${star(72, 6, 5, '#7bdff2', 1.8)}
    </svg>`;
  }

  // ---------- What is in the air: one canvas for the water, the confetti, the fireworks and the trail of her finger ----------
  function airOf(canvas) {
    const g = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, was = 0, bits = [], show = null, trail = [], left = 0;
    function size(cw, ch) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cw; h = ch; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const busy = () => bits.length || show || trail.length || left > 0;
    function wake() { if (!raf && w && !document.hidden) { was = performance.now(); raf = requestAnimationFrame(tick); } }
    function tick(t) {
      raf = 0;
      const dt = Math.min(0.05, (t - was) / 1000); was = t;
      step(dt); paint();
      if (busy()) raf = requestAnimationFrame(tick); else g.clearRect(0, 0, w, h);
    }
    function step(dt) {
      left = Math.max(0, left - dt);
      const booms = [];
      bits = bits.filter((b) => {
        b.age += dt;
        if (b.age < 0) return true;
        if (b.boom && b.age >= b.life) { booms.push(b); return false; }
        b.vy += b.g * dt; b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt;
        b.x += b.vx * dt + (b.sway ? Math.sin(b.age * 5 + b.seed * 9) * b.sway * dt : 0); b.y += b.vy * dt; b.rot += b.spin * dt;
        return b.age < b.life && b.y < h + 30;
      });
      booms.forEach((b) => burst(b.x, b.y, b.colors, b.boom));
      trail = trail.filter((p) => (p.age += dt) < 0.5);
      if (show && show.step(dt)) show = null;
    }
    // Pieces: ribbon and dot (confetti), petal, star, note, z, and the sparks of a rocket
    function piece(b) {
      const k = Math.min(1, (b.life - b.age) * 2.2), s = b.size;
      g.globalAlpha = Math.max(0, k);
      if (b.kind === 'spark') {
        g.strokeStyle = b.color; g.lineWidth = s; g.lineCap = 'round';
        g.beginPath(); g.moveTo(b.x - b.vx * 0.07, b.y - b.vy * 0.07); g.lineTo(b.x, b.y); g.stroke();
        return;
      }
      g.save(); g.translate(b.x, b.y); g.rotate(b.rot);
      g.fillStyle = b.color; g.strokeStyle = INK; g.lineWidth = 1.6; g.lineJoin = g.lineCap = 'round';
      g.beginPath();
      if (b.kind === 'ribbon') { g.scale(1, Math.cos(b.age * 7 + b.seed * 6)); g.rect(-s * 0.7, -s * 0.36, s * 1.4, s * 0.72); g.fill(); g.restore(); return; }
      if (b.kind === 'dot') g.arc(0, 0, s * 0.45, 0, 7);
      else if (b.kind === 'petal') g.ellipse(0, 0, s * 0.8, s * 0.45, 0, 0, 7);
      else if (b.kind === 'star') for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? s * 0.42 : s * 0.9; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      else if (b.kind === 'z') { g.strokeStyle = '#fff'; g.lineWidth = s * 0.55; g.moveTo(-s * 0.5, -s * 0.6); g.lineTo(s * 0.5, -s * 0.6); g.lineTo(-s * 0.5, s * 0.6); g.lineTo(s * 0.5, s * 0.6); g.stroke(); g.strokeStyle = b.color; g.lineWidth = s * 0.28; g.stroke(); g.restore(); return; }
      else { // a note
        g.lineWidth = s * 0.34; g.moveTo(s * 0.36, 0); g.lineTo(s * 0.36, -s * 1.3); g.quadraticCurveTo(s * 1.1, -s * 1.1, s * 0.95, -s * 0.5); g.stroke();
        g.beginPath(); g.lineWidth = 1.8; g.ellipse(0, 0, s * 0.52, s * 0.38, -0.3, 0, 7);
      }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    function ribbon() {
      if (trail.length < 2) return;
      g.lineCap = g.lineJoin = 'round';
      for (const [wide, color, a] of [[17, '#ffd23f', 0.32], [8, '#fff3a8', 0.75], [3, '#ffffff', 1]]) {
        for (let i = 1; i < trail.length; i++) {
          const k = 1 - trail[i].age / 0.5;
          g.globalAlpha = a * k; g.strokeStyle = color; g.lineWidth = wide * (0.3 + 0.7 * k);
          g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke();
        }
      }
    }
    function paint() {
      g.clearRect(0, 0, w, h);
      if (show) show.paint(g);
      bits.forEach((b) => { if (b.age >= 0) piece(b); });
      ribbon();
      g.globalAlpha = 1;
    }
    const add = (o) => bits.push({ age: 0, life: 2.4, g: 160, drag: 0.6, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 9, seed: Math.random(), sway: 0, size: 9, vx: 0, vy: 0, ...o });
    const COLORS = ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8b6cff', '#ff9d2e', '#58c964'];
    function burst(x, y, colors, size = 1) {
      const n = 34;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = (i % 3 ? 190 : 115) * size; add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, drag: 1.7, life: 1.1 + Math.random() * 0.35, size: 3.6, color: colors[i % colors.length] }); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add({ kind: 'star', x, y, vx: Math.cos(a) * 62 * size, vy: Math.sin(a) * 62 * size, g: 60, drag: 1.2, life: 1.2, size: 8, color: '#fff3a8' }); }
    }
    return {
      size, wake,
      // n pieces from (x, y) towards `angle`, opening `open` radians, with a speed
      throw({ kinds, n, x, y, angle = -Math.PI / 2, open = 2, speed = 260, g = 190, late = 0, life = 2.8, size = 9, sway = 24, colors = COLORS }) {
        for (let i = 0; i < n; i++) { const a = angle + (Math.random() - 0.5) * open, v = speed * (0.35 + Math.random() * 0.75); add({ kind: kinds[i % kinds.length], x: x + (Math.random() - 0.5) * 12, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, drag: 0.9, sway, life: life * (0.7 + Math.random() * 0.5), age: -Math.random() * late, size: size * (0.75 + Math.random() * 0.5), color: colors[Math.floor(Math.random() * colors.length)] }); }
        wake();
      },
      rocket(x, y0, y1, colors, late = 0, size = 1) { const T = 0.55; add({ kind: 'spark', x, y: y0, vx: 0, vy: (y1 - y0) / T, g: 0, drag: 0, life: T, age: -late, size: 5, color: colors[0], boom: size, colors }); wake(); },
      water(make) { show = make; wake(); },
      wet: () => !!show,
      point(x, y) { trail.push({ x, y, age: 0 }); wake(); },
      // "Reduce motion": the same picture, standing still for a moment
      still(ms) { for (let i = 0; i < 36; i++) step(1 / 40); trail = []; paint(); left = ms / 1000; cancelAnimationFrame(raf); raf = 0; setTimeout(() => { bits = []; show = null; left = 0; g.clearRect(0, 0, w, h); }, ms); },
      clear() { bits = []; show = null; trail = []; left = 0; cancelAnimationFrame(raf); raf = 0; g.clearRect(0, 0, w, h); },
    };
  }

  // The show of the fountain. Every jet is a real one: each drop leaves with the strength the music had at that moment and falls
  // by its own weight, so the water draws the beat. It goes up in a full stream, opens at the top and comes down in drops.
  // pulse(): how strong the last beats were, 0…1 for the even and the odd ones · u: how much a unit is on this screen
  function waterShow({ x, y, u, dark, pulse, secs = 5 }) {
    const G = 330, DT = 1 / 45, N = 96;
    const LIGHT = dark ? [['#ff7fc0', '#ffd3ea'], ['#ffc93f', '#fff0b5'], ['#58d7ff', '#d3f6ff'], ['#a98bff', '#e6dcff']] : [['#37b4ee', '#bdeeff'], ['#4cc3f2', '#cdf3ff'], ['#2ea6e4', '#b2e9ff'], ['#5fcdf4', '#d8f7ff']];
    // [reach on the ground, height, which beats it follows, width]
    const JETS = [[0, 176, 0, 9], [-34, 150, 1, 7], [34, 150, 1, 7], [-72, 128, 0, 6.5], [72, 128, 0, 6.5], [-116, 92, 1, 6], [116, 92, 1, 6]]
      .map(([reach, high, side, wide]) => { const up = Math.sqrt(2 * G * high); return { vx: reach / ((2 * up) / G), up, side, wide }; });
    const power = [[], []];
    let t = 0, n = 0, rest = 0;
    const drop = (g, a, b, r) => { g.moveTo(a + r, b); g.arc(a, b, r, 0, 7); };
    return {
      step(dt) {
        t += dt; rest += dt;
        const env = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (secs - t) / 0.7)), p = pulse();
        while (rest >= DT) { rest -= DT; n++; power.forEach((list, i) => { list.unshift(env <= 0 ? 0 : env * (0.7 + 0.3 * p[i])); list.length = Math.min(list.length, N); }); }
        return t > secs + 1.6;
      },
      paint(g) {
        g.save(); g.translate(x, y); g.scale(u, u); g.lineCap = g.lineJoin = 'round';
        const env = Math.min(1, t / 0.9) * Math.min(1, Math.max(0, (secs - t) / 0.9));
        if (!dark && env > 0) ['#ff7a8a', '#ffd23f', '#7be08a', '#6ab8ff'].forEach((c, i) => { g.globalAlpha = 0.3 * env; g.strokeStyle = c; g.lineCap = 'butt'; g.lineWidth = 7; g.beginPath(); g.arc(0, 26, 132 - i * 7, Math.PI, Math.PI * 2); g.stroke(); }); g.lineCap = 'round';
        JETS.forEach((j, q) => {
          const list = power[j.side], [deep, pale] = LIGHT[(dark ? Math.ceil(q / 2) + Math.floor(t * 0.9) : Math.ceil(q / 2)) % LIGHT.length], pts = [];
          for (let i = 0; i < list.length; i++) {
            const a = i * DT, up = j.up * Math.sqrt(list[i]), yy = -(up * a - (G * a * a) / 2);
            if (list[i] < 0.02) { if (pts.length) pts.push(null); continue; }
            if (yy > 26) break;
            pts.push([j.vx * a * Math.sqrt(list[i]) + (hash(n - i, q) - 0.5) * a * 5, yy, a / (up / G), n - i]);
          }
          const stream = (from, to, wide, color, alpha, dash) => {
            g.beginPath(); let on = false;
            pts.forEach((p) => { if (!p || p[2] < from || p[2] > to) { on = false; return; } g[on ? 'lineTo' : 'moveTo'](p[0], p[1]); on = true; });
            g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = wide; g.setLineDash(dash || []); g.lineDashOffset = -t * 170; g.stroke(); g.setLineDash([]);
          };
          stream(0, 1.02, j.wide + 3.5, deep, 0.34); stream(0, 1.3, j.wide * 0.72, deep, 0.55); stream(0, 0.92, j.wide * 0.5, pale, 0.95); stream(0, 0.8, 1.8, '#ffffff', 0.95, [9, 13]);
          // from the top on it is drops: a small mist, and bigger ones that shine
          const falling = pts.filter((p) => p && p[2] > 0.84);
          g.globalAlpha = 0.8; g.fillStyle = pale; g.beginPath();
          falling.forEach((p) => { const a = (hash(p[3], q + 20) - 0.5) * 22 * (p[2] - 0.7), b = (hash(p[3], q + 40) - 0.5) * 12; drop(g, p[0] + a, p[1] + b, 1.1 + hash(p[3], q + 60) * 1.4); });
          g.fill();
          g.globalAlpha = 0.95; g.fillStyle = deep; g.beginPath();
          const big = falling.filter((p) => p[3] % 3 === 0).map((p) => [p[0] + (hash(p[3], q + 80) - 0.5) * 15 * (p[2] - 0.7), p[1], 2.3 + hash(p[3], q) * 1.9]);
          big.forEach(([a, b, r]) => { g.moveTo(a, b - r * 2.1); g.quadraticCurveTo(a + r, b - r * 0.5, a + r, b); g.arc(a, b, r, 0, Math.PI); g.quadraticCurveTo(a - r, b - r * 0.5, a, b - r * 2.1); });
          g.fill(); g.fillStyle = '#fff'; g.beginPath(); big.forEach(([a, b, r]) => drop(g, a - r * 0.3, b - r * 0.1, r * 0.34)); g.fill();
          // where it lands, rings
          const last = pts[pts.length - 1];
          if (last && last[1] > 8) { const k = (t * 2.6 + q * 0.37) % 1; g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.ellipse(j.vx * ((2 * j.up) / G), 26, 5 + 14 * k, 2 + 4.5 * k, 0, 0, 7); g.stroke(); }
        });
        g.restore(); g.globalAlpha = 1;
      },
    };
  }

  // ---------- The parade: a street that goes by, then the square by the sea ----------
  function paradeStreetStripSVG(dark) {
    const tone = (d, l) => dark ? d : l;
        const shutters = (wx, wy) => R(wx - 10, wy, 10, 32, 2, '#3b9b66', 2.2) + R(wx + 28, wy, 10, 32, 2, '#3b9b66', 2.2)
      + R(wx, wy, 28, 32, 2, dark ? '#ffe680' : '#4d3a68', 2.4);
    const balcony = (wx, wy) => R(wx - 6, wy + 32, 40, 14, 2, 'none', 2.6)
      + P(`M${wx + 4} ${wy + 32}V${wy + 46}M${wx + 14} ${wy + 32}V${wy + 46}M${wx + 24} ${wy + 32}V${wy + 46}`, 'none', 2.2)
      + R(wx - 2, wy + 26, 12, 10, 2, '#d96b43', 2) + C(wx + 4, wy + 23, 5, '#ff5d8f', 1.8)
      + R(wx + 18, wy + 26, 12, 10, 2, '#d96b43', 2) + C(wx + 24, wy + 23, 5, '#ffd23f', 1.8);
    const fanIn = (wx, wy, col) => C(wx + 14, wy + 13, 8, '#fbd0b0', 2.2) + P(`M${wx + 6} ${wy + 21}Q${wx + 14} ${wy + 17} ${wx + 22} ${wy + 21}L${wx + 24} ${wy + 31}H${wx + 4}Z`, col, 2);
    const awning = (x, y, w, c1, c2) => Array.from({ length: 5 }, (_, i) => {
      const sw = w / 5;
      return P(`M${x + i * sw} ${y}H${x + (i + 1) * sw}V${y + 18}Q${x + (i + 0.5) * sw} ${y + 24} ${x + i * sw} ${y + 18}Z`, i % 2 ? c2 : c1, 2.2);
    }).join('');
    const block = (ox) => {
      const b1 = `${R(ox + 4, 62, 134, 154, 3, tone('#9d7a58', '#f4d6a0'), 3.2)}
        ${P(`M${ox - 2} 66L${ox + 71} 40L${ox + 144} 66Z`, '#d96b43', 3.2)}
        ${shutters(ox + 22, 88)}${fanIn(ox + 22, 88, '#ff6fb5')}${balcony(ox + 22, 88)}
        ${shutters(ox + 92, 88)}${balcony(ox + 92, 88)}
        ${P(`M${ox + 56} 216V172A15 15 0 0 1 ${ox + 86} 172V216Z`, '#8d5a2b', 2.8)}`;
      const b2 = `${R(ox + 144, 78, 128, 138, 3, tone('#a67560', '#f7c59f'), 3.2)}
        ${P(`M${ox + 138} 82L${ox + 208} 58L${ox + 278} 82Z`, '#c85a32', 3.2)}
        ${shutters(ox + 194, 96)}${fanIn(ox + 194, 96, '#3a86ff')}${balcony(ox + 194, 96)}
        ${R(ox + 158, 158, 98, 56, 4, '#fff2d8', 2.8)}${awning(ox + 152, 146, 110, '#e5383b', '#fffdf8')}
        ${E(ox + 186, 198, 14, 9, '#e09f56', 2.4)}${E(ox + 224, 198, 14, 9, '#d98a4e', 2.4)}`;
      const b3 = `${R(ox + 278, 48, 138, 168, 3, tone('#987e62', '#f9e3b8'), 3.2)}
        ${P(`M${ox + 272} 52L${ox + 347} 26L${ox + 422} 52Z`, '#d96b43', 3.2)}
        ${shutters(ox + 298, 76)}${balcony(ox + 298, 76)}
        ${shutters(ox + 368, 76)}${fanIn(ox + 368, 76, '#58c964')}${balcony(ox + 368, 76)}
        ${P(`M${ox + 292} 214Q${ox + 286} 166 ${ox + 312} 140`, 'none', 4, '#4ea84f')}
        ${C(ox + 292, 174, 5, '#ff5d8f', 1.6)}${C(ox + 306, 152, 5, '#ffd23f', 1.6)}
        ${P(`M${ox + 332} 216V170A15 15 0 0 1 ${ox + 362} 170V216Z`, '#6b4226', 2.8)}`;
      const b4 = `${R(ox + 422, 70, 132, 146, 3, tone('#9c6e68', '#f3c6b8'), 3.2)}
        ${P(`M${ox + 416} 74L${ox + 488} 50L${ox + 560} 74Z`, '#c85a32', 3.2)}
        ${shutters(ox + 474, 88)}${fanIn(ox + 474, 88, '#9b5de5')}${balcony(ox + 474, 88)}
        ${R(ox + 436, 156, 102, 58, 4, '#e6f8ff', 2.8)}${awning(ox + 430, 144, 114, '#2ec4b6', '#ffd23f')}
        ${C(ox + 462, 194, 8, '#ff5d8f', 2)}${C(ox + 488, 194, 8, '#ffd23f', 2)}${C(ox + 514, 194, 8, '#9b5de5', 2)}`;
      return b1 + b2 + b3 + b4;
    };
    const bunting = Array.from({ length: 8 }, (_, s) => {
      const x0 = s * 140;
      return P(`M${x0} 36Q${x0 + 70} 72 ${x0 + 140} 36`, 'none', 2.4)
        + [28, 56, 84, 112].map((dx, i) => P(`M${x0 + dx - 9} ${48 + (i === 1 || i === 2 ? 8 : 0)}H${x0 + dx + 9}L${x0 + dx} ${66 + (i === 1 || i === 2 ? 8 : 0)}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][(s + i) % 4], 1.8)).join('');
    }).join('');
    return `<svg viewBox="0 0 1120 220" preserveAspectRatio="none" aria-hidden="true">${block(0)}${block(560)}${bunting}</svg>`;
  }

  // Rows of round cobbles, bigger and quicker the nearer they are: each row is a strip that repeats
  // (n stones, twice, so that it can go round)
  function cobbleRow(h, w, n, T, seed) {
    const tones = ['#e6dfd0', '#d9d0bd', '#efe9dc', '#d3c8b2', '#dfd6c4'];
    return `<svg viewBox="0 0 ${n1(w * n * 2)} ${h}" preserveAspectRatio="none" aria-hidden="true"><rect width="100%" height="${h}" fill="${T('#a99c86')}"/>${Array.from({ length: n * 2 + 1 }, (_, k) => {
      const i = k % n, x = k * w - (seed % 2) * w * 0.5, t = tones[Math.floor(hash(i, seed) * tones.length)], r = h * 0.36;
      return `<rect x="${n1(x + 1)}" y="1" width="${n1(w - 2)}" height="${n1(h - 2)}" rx="${n1(r)}" fill="${T(t)}"/>${line(`M${n1(x + r)} ${n1(h * 0.24)}H${n1(x + w * 0.62)}`, n1(h * 0.09), T('#fffaf0'), 0.85)}`;
    }).join('')}</svg>`;
  }
  // The end of the street: the sea, boats, and a bell tower that always fits whole
  function seaSVG(W2, H, y0, dark) {
    const T = under(dark), cx = W2 / 2, sea = y0 - Math.min(96, H * 0.24), top = Math.max(26, sea - H * 0.4), tx = W2 * (W2 > H ? 0.24 : 0.22), tw = 30;
    const boat = (x, y, s, c) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${line('M-34 13q8 5 16 0t16 0t16 0t16 0', 2.4, T('#d6f7ff'))}${P('M-26 0H26Q22 13 14 13H-15Q-23 11 -26 0Z', '#fffaf0', 2.8)}${line('M-23 5H23', 2.6, c)}${P('M0 0V-46L27 -8Z', '#fffaf0', 2.8)}${P('M-3 -2V-34L-20 -8Z', c, 2.6)}</g>`;
    const flags = (x0, yy0, x1, yy1, n) => { const qx = (x0 + x1) / 2, qy = Math.max(yy0, yy1) + 26, at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * qx + t * t * x1, (1 - t) ** 2 * yy0 + 2 * t * (1 - t) * qy + t * t * yy1]; return line(`M${n1(x0)} ${n1(yy0)}Q${n1(qx)} ${n1(qy)} ${n1(x1)} ${n1(yy1)}`, 2.2) + Array.from({ length: n }, (_, i) => { const [a, b] = at((i + 0.6) / n); return P(`M${n1(a - 7)} ${n1(b)}H${n1(a + 7)}L${n1(a)} ${n1(b + 15)}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8b6cff'][i % 4], 1.8); }).join(''); };
    return `<svg viewBox="0 0 ${n1(W2)} ${n1(H)}" preserveAspectRatio="none" aria-hidden="true">
      ${P(`M${W2 * 0.55} ${sea + 2}Q${W2 * 0.7} ${sea - 34} ${W2 * 0.86} ${sea - 20}T${W2 + 9} ${sea - 26}V${sea + 4}H${W2 * 0.55}Z`, T('#8bb98d'), 3)}
      <rect y="${n1(sea)}" width="${n1(W2)}" height="${n1(y0 - sea + 4)}" fill="${T('#2fa9d6')}"/>${line(`M-9 ${n1(sea)}H${W2 + 9}`, 3)}
      ${line(Array.from({ length: 16 }, (_, i) => `M${n1(hash(i, 4) * W2)} ${n1(sea + 12 + hash(i, 6) * (y0 - sea - 22))}q7 -5 14 0t14 0`).join(''), 2.4, T('#c4f1ff'), 0.85)}
      ${boat(W2 * 0.55, sea + 26, W2 > H ? 0.95 : 0.8, '#ff5d8f')}${boat(W2 * 0.84, sea + 46, W2 > H ? 1.1 : 0.95, '#ffd23f')}
      ${R(-9, y0 - 12, W2 + 18, 14, 2, T('#fff0d2'), 3)}
      ${paving(W2, y0, H, cx, y0 - H * 0.34, T, 5)}${line(`M-9 ${y0}H${W2 + 9}`, 3)}
      ${shade(tx + 6, y0 + 7, tw + 16, 8, 0.24)}${R(n1(tx - tw), n1(top), tw * 2, n1(y0 + 6 - top), 1, T('#f2d9a4'), 3.4)}${shape(`M${n1(tx + tw - 10)} ${n1(top + 4)}h8V${y0 + 4}h-8Z`, T('#d9b678'), 0.8)}
      ${P(`M${n1(tx - tw - 6)} ${n1(top + 3)}L${n1(tx)} ${n1(top - 18)}L${n1(tx + tw + 6)} ${n1(top + 3)}Z`, T('#d9613c'), 3.2)}
      ${P(`M${n1(tx - 14)} ${n1(top + 52)}V${n1(top + 26)}A14 14 0 0 1 ${n1(tx + 14)} ${n1(top + 26)}V${n1(top + 52)}Z`, T('#7b5a70'), 2.8)}<g class="ppm-bell">${P(`M${n1(tx - 8)} ${n1(top + 42)}Q${n1(tx - 6)} ${n1(top + 25)} ${n1(tx)} ${n1(top + 25)}Q${n1(tx + 6)} ${n1(top + 25)} ${n1(tx + 8)} ${n1(top + 42)}Z`, '#ffc93f', 2.6)}</g>
      ${R(n1(tx - tw - 4), n1(top + 54), tw * 2 + 8, 6, 2, T('#fff0cf'), 2.6)}${C(n1(tx), n1(top + 78), 12, T('#fffaf0'), 2.8)}${line(`M${n1(tx)} ${n1(top + 71)}V${n1(top + 78)}L${n1(tx + 5)} ${n1(top + 81)}`, 2.4)}
      ${P(`M${n1(tx - 12)} ${y0 + 5}V${n1(y0 - 22)}A12 12 0 0 1 ${n1(tx + 12)} ${n1(y0 - 22)}V${y0 + 5}Z`, T('#9a5b34'), 2.8)}
      ${flags(tx + tw, top + 12, W2 + 6, top + 6, W2 > H ? 10 : 7)}${flags(-6, top + 34, tx - tw, top + 12, 2)}
    </svg>`;
  }

  // ---------- The band: twelve instruments, one key (C major) and one beat ----------
  const NOTE = {
    C2: 65.41, F2: 87.31, G2: 98.00, A2: 110.00,
    C3: 130.81, F3: 174.61, G3: 196.00, A3: 220.00,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00, C6: 1046.5,
  };
  const CHORDS = [
    [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5],
    [NOTE.G3, NOTE.D4, NOTE.G4, NOTE.D5],
    [NOTE.A3, NOTE.E4, NOTE.A4, NOTE.C5],
    [NOTE.F3, NOTE.C4, NOTE.F4, NOTE.A4],
  ];
  const SUB_ROOT = [NOTE.C2, NOTE.G2, NOTE.A2, NOTE.F2];
  const PENTA = [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5, NOTE.E5, NOTE.D5];

  function createBandAudio() {
    let noiseBuf = null;
    // Everything sounds through one gate, so that leaving, muting or stopping the parade is silence at once, also for the notes still to come
    let gate = null, dead = false;
    function out(ac) {
      if (!gate || gate.ac !== ac) { const g = ac.createGain(), c = ac.createDynamicsCompressor(); g.connect(c).connect(ac.destination); gate = { ac, g }; }
      return gate.g;
    }
    function cut(forEver) {
      if (forEver) dead = true;
      if (!gate) return;
      const { ac, g } = gate;
      gate = null;
      g.gain.setTargetAtTime(0, ac.currentTime, 0.015);
      setTimeout(() => g.disconnect(), 160);
    }
    function getNoise(ac) {
      if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
      const len = Math.floor(ac.sampleRate * 0.35);
      const b = ac.createBuffer(1, len, ac.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      noiseBuf = b;
      return b;
    }
    function tone(freq, dur, type, vol, opts = {}) {
      if (dead || M.isMuted()) return;
      const ac = M.audio();
      if (!ac) return;
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
      const t0 = ac.currentTime + (opts.delay || 0);
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
      if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0);
      if (opts.vib) {
        const lfo = ac.createOscillator(), lg = ac.createGain();
        lfo.frequency.setValueAtTime(5.4, t0);
        lg.gain.setValueAtTime(opts.vib, t0);
        lfo.connect(lg).connect(osc.frequency);
        lfo.start(t0); lfo.stop(t0 + dur + 0.04);
      }
      const atk = opts.attack || 0.012;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      if (opts.lp) {
        const f = ac.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.setValueAtTime(opts.lp, t0);
        if (opts.lpTo) f.frequency.exponentialRampToValueAtTime(opts.lpTo, t0 + dur);
        if (opts.q) f.Q.setValueAtTime(opts.q, t0);
        osc.connect(f).connect(g).connect(out(ac));
      } else {
        osc.connect(g).connect(out(ac));
      }
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    }
    function noise(dur, freq, q, vol, delay = 0, type = 'bandpass') {
      if (dead || M.isMuted()) return;
      const ac = M.audio();
      if (!ac) return;
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
      const t0 = ac.currentTime + delay;
      const src = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = getNoise(ac);
      flt.type = type; flt.frequency.setValueAtTime(freq, t0); flt.Q.setValueAtTime(q, t0);
      g.gain.setValueAtTime(Math.max(0.001, vol), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt).connect(g).connect(out(ac));
      src.start(t0); src.stop(t0 + dur + 0.04);
    }

    function playInstrument(id, step, lv, gain, soloMode) {
      const ci = Math.floor((step % 16) / 4);
      const chord = CHORDS[ci];
      const v = Math.max(0.015, gain * (soloMode ? 1.3 : 1));
      const beat = step % 4;
      let hit = false;
      switch (id) {
        case 'drum':
          if (beat === 0) { tone(118, 0.17, 'sine', v * 0.28, { slideTo: 46 }); hit = true; }
          if (beat === 2) { noise(0.12, 2100, 1.1, v * 0.2); tone(195, 0.075, 'triangle', v * 0.13, { slideTo: 90 }); hit = true; }
          if (lv >= 2 && step % 8 === 7) { noise(0.08, 2500, 1.3, v * 0.14); noise(0.08, 2800, 1.3, v * 0.14, 0.055); hit = true; }
          if (lv >= 3 && beat === 3) noise(0.05, 5800, 2, v * 0.09);
          break;
        case 'trumpet':
          if (beat === 0 || (beat === 2 && step % 8 < 4) || (lv >= 2 && step % 8 === 7)) {
            const f = [NOTE.G4, NOTE.C5, NOTE.E5, NOTE.G5][(step + ci) % 4];
            tone(f, 0.24, 'sawtooth', v * 0.1, { lp: 2200, lpTo: 950, q: 2.2 });
            tone(f, 0.22, 'sawtooth', v * 0.05, { detune: 8, lp: 1800 });
            if (lv >= 3) tone(f * 1.5, 0.18, 'triangle', v * 0.04, { delay: 0.04 });
            hit = true;
          }
          break;
        case 'xylophone':
          if (beat % 2 === 0 || lv >= 2) {
            const f = PENTA[(step + ci) % PENTA.length];
            tone(f, 0.14, 'sine', v * 0.18);
            tone(f * 4, 0.032, 'triangle', v * 0.07);
            if (lv >= 3 && beat === 0) tone(f * 1.5, 0.12, 'sine', v * 0.08, { delay: 0.065 });
            hit = true;
          }
          break;
        case 'maracas':
          if (beat % 2 === 1 || (lv >= 2 && beat === 0)) {
            noise(0.05, 6800, 1.4, v * (beat % 2 ? 0.14 : 0.07), 0, 'highpass');
            if (lv >= 2 && beat % 2 === 1) noise(0.035, 7600, 1.8, v * 0.08, 0.055, 'highpass');
            hit = true;
          }
          break;
        case 'tuba':
          if (beat === 0 || beat === 2) {
            const f = beat === 0 ? SUB_ROOT[ci] * 2 : SUB_ROOT[ci] * 3;
            tone(f, 0.3, 'sawtooth', v * 0.16, { lp: 380, q: 2.4 });
            tone(f * 0.5, 0.28, 'sine', v * 0.24);
            hit = true;
          }
          break;
        case 'flute':
          if (beat === 1 || beat === 3 || (lv >= 2 && step % 8 === 4)) {
            const mel = [NOTE.E5, NOTE.G5, NOTE.A5, NOTE.C6, NOTE.A5, NOTE.G5];
            const f = mel[(step + ci) % mel.length];
            tone(f, 0.28, 'sine', v * 0.13, { vib: 7, attack: 0.03 });
            noise(0.04, 3400, 3, v * 0.025);
            if (lv >= 3 && beat === 3) tone(NOTE.C6, 0.2, 'sine', v * 0.08, { delay: 0.08, vib: 8 });
            hit = true;
          }
          break;
        case 'guitar':
          if (beat === 0 || beat === 2 || (lv >= 2 && beat === 3)) {
            chord.forEach((f, idx) => tone(f, 0.28, 'triangle', v * 0.085, { delay: idx * 0.018, lp: 1900, lpTo: 500 }));
            hit = true;
          }
          break;
        case 'accordion':
          if (beat === 0 || (lv >= 2 && beat === 2)) {
            chord.slice(0, 3).forEach((f) => {
              tone(f, 0.36, 'sawtooth', v * 0.036, { lp: 1250, attack: 0.045 });
              tone(f, 0.36, 'triangle', v * 0.045, { detune: 9, attack: 0.045 });
            });
            hit = true;
          }
          break;
        case 'bagpipe':
          if (beat === 0) {
            tone(NOTE.C3, 0.58, 'sawtooth', v * 0.042, { lp: 720 });
            tone(NOTE.G3, 0.58, 'sawtooth', v * 0.024, { lp: 720 });
          }
          if (beat === 0 || beat === 1 || (lv >= 2 && beat === 3)) {
            const mel = [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.E5, NOTE.D5, NOTE.C5, NOTE.G4];
            const f = mel[step % mel.length];
            tone(f * 1.12, 0.028, 'sawtooth', v * 0.04, { lp: 1700 });
            tone(f, 0.21, 'sawtooth', v * 0.068, { delay: 0.025, lp: 1850, q: 2 });
            hit = true;
          }
          break;
        case 'harp':
          if (beat === 0 || (lv >= 2 && beat === 2)) {
            const arp = [...chord, chord[0] * 2];
            arp.forEach((f, idx) => tone(f * (lv >= 3 ? 1.5 : 1), 0.44, 'sine', v * 0.08, { delay: idx * 0.042 }));
            hit = true;
          }
          break;
        case 'conga':
          if (beat === 0) { tone(185, 0.16, 'sine', v * 0.24, { slideTo: 142 }); hit = true; }
          if (beat === 1 || beat === 3) { tone(beat === 1 ? 305 : 250, 0.13, 'triangle', v * 0.18, { slideTo: 215 }); noise(0.03, 1400, 1.5, v * 0.07); hit = true; }
          if (lv >= 2 && beat === 2) { tone(335, 0.09, 'sine', v * 0.13, { slideTo: 270 }); hit = true; }
          break;
        case 'cymbal':
          if (beat === 0 && step % 8 === 0) {
            noise(0.42, 5400, 0.7, v * 0.16, 0, 'highpass');
            [1840, 2730, 3910].forEach((f) => tone(f, 0.3, 'square', v * 0.018));
            hit = true;
          } else if (beat === 2 || (lv >= 2 && beat % 2 === 1)) {
            noise(0.08, 7200, 1.6, v * 0.095, 0, 'highpass');
            hit = true;
          }
          break;
      }
      return hit;
    }

    function playSoloRiff(id, vol) {
      const v = Math.max(0.15, vol);
      const riffs = {
        drum: () => { for (let i = 0; i < 6; i++) { noise(0.08, 1900 + i * 240, 1.2, v * 0.16, i * 0.075); tone(150 + i * 25, 0.08, 'triangle', v * 0.15, { slideTo: 85, delay: i * 0.075 }); } tone(105, 0.28, 'sine', v * 0.28, { slideTo: 46, delay: 0.48 }); },
        trumpet: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i === 5 ? 0.4 : 0.14, 'sawtooth', v * 0.095, { lp: 2200, delay: i * 0.11 })),
        xylophone: () => [523, 587, 659, 784, 880, 1046, 880, 1046].forEach((f, i) => { tone(f, 0.16, 'sine', v * 0.17, { delay: i * 0.07 }); tone(f * 4, 0.03, 'triangle', v * 0.06, { delay: i * 0.07 }); }),
        maracas: () => { for (let i = 0; i < 8; i++) noise(0.05, 6200 + (i % 2) * 1600, 1.4, v * 0.14, i * 0.072, 'highpass'); },
        tuba: () => [131, 147, 165, 196, 131].forEach((f, i) => { tone(f, i === 4 ? 0.4 : 0.17, 'sawtooth', v * 0.16, { lp: 380, delay: i * 0.14 }); tone(f * 0.5, 0.22, 'sine', v * 0.22, { delay: i * 0.14 }); }),
        flute: () => [784, 880, 1046, 1175, 1318, 1046].forEach((f, i) => tone(f, 0.2, 'sine', v * 0.15, { vib: 8, delay: i * 0.095 })),
        guitar: () => [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5].forEach((f, i) => tone(f, 0.36, 'triangle', v * 0.12, { lp: 1800, lpTo: 500, delay: i * 0.055 })),
        accordion: () => [[262, 330, 392], [294, 349, 440], [330, 392, 523]].forEach((ch, j) => ch.forEach((f) => { tone(f, 0.3, 'sawtooth', v * 0.04, { lp: 1300, delay: j * 0.22 }); tone(f, 0.3, 'triangle', v * 0.05, { detune: 9, delay: j * 0.22 }); })),
        bagpipe: () => { tone(131, 1.0, 'sawtooth', v * 0.045, { lp: 720 }); [523, 587, 659, 784, 659, 587, 523].forEach((f, i) => tone(f, 0.15, 'sawtooth', v * 0.075, { lp: 1850, delay: i * 0.1 })); },
        harp: () => [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.46, 'sine', v * 0.12, { delay: i * 0.06 })),
        conga: () => [185, 305, 250, 335, 290, 185].forEach((f, i) => tone(f, 0.14, 'triangle', v * 0.2, { slideTo: f * 0.82, delay: i * 0.09 })),
        cymbal: () => { noise(0.5, 5200, 0.7, v * 0.18, 0, 'highpass'); [1840, 2730, 3910].forEach((f) => tone(f, 0.35, 'square', v * 0.02)); },
      };
      (riffs[id] || riffs.xylophone)();
    }

    function playFamilyBeat(patterns, step, gain) {
      const bit = 1 << (step % 4);
      const v = Math.max(0.03, gain);
      if (patterns[0] & bit) { noise(0.09, 1500, 1.0, v * 0.2); noise(0.07, 1900, 1.2, v * 0.14, 0.015); }
      if (patterns[1] & bit) tone(224, 0.17, 'triangle', v * 0.23, { slideTo: 155 });
      if (patterns[2] & bit) tone(98, 0.3, 'sine', v * 0.28, { slideTo: 48 });
    }

    function playEventSound(kind, vol) {
      const v = Math.max(0.15, vol);
      if (kind === 'lullaby') {
        [784, 659, 523, 392].forEach((f, i) => tone(f, 0.42, 'sine', v * 0.12, { delay: i * 0.24 }));
        tone(131, 0.65, 'triangle', v * 0.12, { slideTo: 155, delay: 1.2 });
        tone(131, 0.65, 'triangle', v * 0.12, { slideTo: 155, delay: 2.15 });
        [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', v * 0.14, { delay: 3.15 + i * 0.07 }));
        return;
      }
      if (kind === 'fanfare') {
        tone(95, 0.32, 'sine', v * 0.3, { slideTo: 36 });
        noise(0.22, 1100, 0.8, v * 0.22);
        [392, 523, 659, 784, 659, 1046].forEach((f, i) => tone(f, i === 5 ? 0.48 : 0.16, 'sawtooth', v * 0.08, { lp: 2100, delay: 0.14 + i * 0.12 }));
        return;
      }
      const tunes = {
        festa: [523, 587, 659, 784, 659, 784, 1046],
        carnival: [523, 523, 659, 784, 880, 784, 1046],
        rock: [262, 330, 392, 523, 659, 784, 1046],
        waltz: [523, 659, 784, 659, 587, 659, 523],
      };
      const notes = tunes[kind] || tunes.festa;
      notes.forEach((f, i) => {
        tone(f, i === notes.length - 1 ? 0.5 : 0.17, kind === 'festa' ? 'sawtooth' : 'triangle', v * (kind === 'festa' ? 0.075 : 0.14), { lp: 2000, delay: i * 0.12 });
        if (i % 2 === 0) tone(f * 0.5, 0.2, 'sine', v * 0.14, { delay: i * 0.12 });
      });
    }

    return { cut, tone, noise, playInstrument, playSoloRiff, playFamilyBeat, playEventSound };
  }

  // Six events; the one who has just come up decides which
  const COMBOS = ['festa', 'fanfare', 'lullaby', 'carnival', 'rock', 'waltz'];
  function comboOf(bandIds, newest = null) {
    const has = (x) => bandIds.includes(x);
    if (newest) {
      if (newest === 'bagpipe' || (newest === 'drum' && has('bagpipe'))) return 'festa';
      if (newest === 'trumpet' || newest === 'tuba') return 'fanfare';
      if (newest === 'xylophone' || newest === 'harp') return 'lullaby';
      if (newest === 'maracas' || newest === 'conga') return 'carnival';
      if (newest === 'guitar' || newest === 'cymbal' || newest === 'drum') return 'rock';
      if (newest === 'accordion' || newest === 'flute') return 'waltz';
    }
    if (has('bagpipe') && (has('drum') || has('accordion') || has('guitar'))) return 'festa';
    if (has('trumpet') && (has('tuba') || has('cymbal'))) return 'fanfare';
    if (has('xylophone') && (has('harp') || has('flute'))) return 'lullaby';
    if (has('maracas') && (has('conga') || has('drum'))) return 'carnival';
    if (has('guitar') && (has('drum') || has('cymbal') || has('conga'))) return 'rock';
    if (has('accordion') && (has('flute') || has('harp') || has('guitar'))) return 'waltz';
    const fams = bandIds.map((id) => byId[id] && byId[id].family);
    if (fams.filter((f) => f === 'folk').length >= 2 || has('bagpipe')) return 'festa';
    if (fams.filter((f) => f === 'brass').length >= 2 || has('trumpet') || has('tuba')) return 'fanfare';
    if (fams.filter((f) => f === 'melody').length >= 2 || has('harp') || has('xylophone')) return 'lullaby';
    if (fams.filter((f) => f === 'rhythm').length >= 2 || has('maracas') || has('conga')) return 'carnival';
    if (has('guitar')) return 'rock';
    return 'waltz';
  }

  function readFamilyRecords() {
    const raw = M.store.get('mellis.pop-pam-pum.records', []);
    if (!Array.isArray(raw)) return [];
    return raw.filter((s) => s && Number.isInteger(s.cover) && s.cover >= 0 && s.cover < 12
      && Array.isArray(s.patterns) && s.patterns.length === 3
      && s.patterns.every((p) => Number.isInteger(p) && p >= 0 && p < 16));
  }

  // ---------- Style ----------
  const STYLE = `
  .ppm-root { position: absolute; inset: 0; overflow: hidden; overflow: clip; user-select: none; -webkit-user-select: none; touch-action: manipulation; --bt: .28s; }
  .ppm-root :is(.ppm-bg, .ppm-canopy, .ppm-front, .ppm-air, .ppm-people, .ppm-events) { position: absolute; inset: 0; pointer-events: none; }
  .ppm-root :is(.ppm-bg, .ppm-canopy, .ppm-front) > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .ppm-bg { z-index: 1; } .ppm-people { z-index: 9; } .ppm-canopy { z-index: 18; } .ppm-front { z-index: 19; } .ppm-events { z-index: 122; } .ppm-air { z-index: 124; width: 100%; height: 100%; }
  .ppm-canopy { transform-origin: 50% 20%; }

  /* the six lanterns under the roof: one for each event she has found */
  .ppm-lan { position: absolute; left: 0; top: 0; width: 13px; height: 13px; margin: -6px; border-radius: 50%; border: 2.4px solid #3a3a5c; background: #fffaf0; z-index: 19; pointer-events: none; transition: transform .35s, background .35s; }
  .ppm-lan.lit { background: var(--lc); transform: scale(1.3); box-shadow: 0 0 10px 3px var(--lc); }

  /* where her finger conducts */
  .ppm-conduct-pad { position: absolute; z-index: 4; touch-action: none; cursor: grab; }
  .ppm-pum-btn { position: absolute; left: 0; top: 0; z-index: 22; padding: 0; border: 0; background: none; line-height: 0; touch-action: none; }
  .ppm-pum-btn svg { width: 100%; height: auto; display: block; overflow: visible; }
  .ppm-pum-btn > svg { transition: transform var(--bt) ease-out; transform-origin: 50% 96%; }
  .ppm-bat-l { transform-origin: 52px 62px; transition: transform var(--bt) ease-out; }
  .ppm-bat-r { transform-origin: 98px 62px; transition: transform var(--bt) ease-out; }
  .ppm-root.on:not(.led)[data-b="0"] .ppm-bat-r { transform: rotate(20deg); } .ppm-root.on:not(.led)[data-b="2"] .ppm-bat-r { transform: rotate(-34deg); }
  .ppm-root.on[data-b="0"] .ppm-bat-l { transform: rotate(-22deg); } .ppm-root.on[data-b="2"] .ppm-bat-l { transform: rotate(24deg); }
  .ppm-root.on:is([data-b="0"], [data-b="2"]) .ppm-pum-btn > svg { transform: translateY(-3%); } .ppm-root.on:is([data-b="1"], [data-b="3"]) .ppm-pum-btn > svg { transform: scale(1.03, .96); }
  .ppm-root.led .ppm-bat-r { transition-duration: .06s; }

  /* tortoise and hare: how fast it goes */
  .ppm-meter { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 5px; height: 20px; padding: 0 6px; border-radius: 99px; background: #fffaf0; border: 2.6px solid #3a3a5c; z-index: 23; pointer-events: none; transition: scale .2s; transform-origin: 50% 0; }
  [data-night="yes"] .ppm-meter { background: #d9cdf0; }
  .ppm-meter svg { width: 21px; height: 15px; display: block; flex: none; }
  .ppm-meter-track { width: 56px; height: 6px; border-radius: 99px; background: linear-gradient(90deg, #2ec4b6, #ffd23f, #ff5d8f); position: relative; }
  .ppm-meter-fill { position: absolute; left: 0; top: 50%; width: 13px; height: 13px; margin: -6.5px; border-radius: 50%; background: #fff; border: 2.6px solid #3a3a5c; }
  .ppm-root.led .ppm-meter { scale: 1.25; }

  /* the family's songs and the parade, in the corner of the sky */
  .ppm-tools { position: absolute; top: 6px; left: 8px; z-index: 25; display: flex; gap: 8px; }
  .ppm-ctrl { position: relative; width: 48px; height: 48px; padding: 2px; border-radius: 50%; border: 3.4px solid #3a3a5c; background: #fff6dc; box-shadow: 0 4px 0 #3a3a5c; display: grid; place-items: center; }
  .ppm-ctrl:active, .ppm-p-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #3a3a5c; }
  .ppm-ctrl > svg { width: 38px; height: 38px; display: block; } .ppm-ctrl.playing { background: #98efd7; } .ppm-ctrl.playing > svg { animation: ppm-spin 2.6s linear infinite; }
  .ppm-ctrl .who { position: absolute; inset: 13px; line-height: 0; border-radius: 50%; background: #fff6dc; border: 1.5px solid #3a3a5c; } .ppm-ctrl .who:empty { display: none; }
  .ppm-rec-badge { position: absolute; right: -5px; top: -4px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 99px; background: #e0387a; color: #fff; border: 2px solid #3a3a5c; font-size: 12px; font-weight: 700; display: grid; place-items: center; line-height: 1; } .ppm-rec-badge:empty { display: none; }
  @keyframes ppm-spin { to { transform: rotate(360deg); } }

  /* the neighbours dance in front of the bandstand: a step at each half beat, a different dance with each kind of music */
  .ppm-villager { position: absolute; left: 0; top: 0; line-height: 0; --m: 1; } .ppm-villager:nth-child(even) { --m: -1; }
  .ppm-villager::after, .ppm-mus::after, .ppm-p-walker::after, .ppm-pum-btn::after { content: ''; position: absolute; left: 14%; right: 14%; bottom: -1px; height: 14%; max-height: 11px; border-radius: 50%; background: rgba(31, 27, 72, .24); z-index: -1; }
  .ppm-villager svg { width: 100%; height: 100%; display: block; overflow: visible; transform-origin: 50% 96%; transition: transform var(--bt) cubic-bezier(.3, .1, .4, 1); }
  .c-stage:has(.w-guest) .ppm-villager.near { visibility: hidden; }
  .ppm-eyes-nap { display: none; } .nap .ppm-eyes-open { display: none; } .nap .ppm-eyes-nap { display: inline; }
  .ppm-people.nap svg { animation: ppm-snore 1.5s ease-in-out infinite alternate; }
  .ppm-people.idle svg { animation: ppm-idle 2.8s ease-in-out infinite; }
  @keyframes ppm-snore { from { transform: rotate(-9deg) scale(1.03, .95); } to { transform: rotate(-6deg) scale(.98, 1.03); } }
  @keyframes ppm-idle { 50% { transform: scaleY(1.04); } }
  [data-b="0"] .conga svg { transform: translate(calc(-13% * var(--m)), -17%) rotate(calc(-8deg * var(--m))); } [data-b="1"] .conga svg { transform: translate(calc(-6% * var(--m)), 0) scale(1.05, .95); }
  [data-b="2"] .conga svg { transform: translate(calc(13% * var(--m)), -17%) rotate(calc(8deg * var(--m))); } [data-b="3"] .conga svg { transform: translate(calc(6% * var(--m)), 0) scale(1.05, .95); }
  [data-b="0"] .march svg { transform: translateY(-15%) rotate(-9deg); } [data-b="2"] .march svg { transform: translateY(-15%) rotate(9deg); }
  :is([data-b="0"], [data-b="1"]) .sway svg { transform: translateX(-10%) rotate(-11deg); } :is([data-b="2"], [data-b="3"]) .sway svg { transform: translateX(10%) rotate(11deg); } .sway svg { transition-duration: calc(var(--bt) * 2); transition-timing-function: ease-in-out; }
  [data-b="0"] .bot svg { transform: translate(-9%, -26%) rotate(calc(-10deg * var(--m))); } [data-b="2"] .bot svg { transform: translate(9%, -26%) rotate(calc(10deg * var(--m))); } :is([data-b="1"], [data-b="3"]) .bot svg { transform: scale(1.08, .9); }
  :is([data-b="0"], [data-b="2"]) .rock svg { transform: translateY(-30%) scale(.96, 1.06); } :is([data-b="1"], [data-b="3"]) .rock svg { transform: scale(1.1, .88); }

  /* the musicians: each one waits in a place of its own, and in turns they ask to be called */
  .ppm-mus { position: absolute; left: 0; top: 0; z-index: 14; transition: translate .75s cubic-bezier(.4, .1, .3, 1), width .5s, scale .16s ease-out; transform-origin: 50% 100%; }
  .ppm-mus.now { transition: none; }
  .ppm-mus.w-lv0::after { opacity: .45; }
  .ppm-mus:active { transform: scale(.95); }
  .ppm-mus.invite .w-pic { animation: ppm-invite 1s ease-in-out; transform-origin: 50% 95%; }
  @keyframes ppm-invite { 0%, 100% { transform: none; } 24% { transform: translateY(-20%) rotate(-7deg); } 44% { transform: scale(1.08, .9); } 66% { transform: translateY(-13%) rotate(7deg); } 84% { transform: scale(1.05, .94); } }
  .ppm-mus.walking { z-index: 24; } .ppm-mus.walking .w-pic { animation: ppm-walk .19s ease-in-out infinite alternate !important; transform-origin: 50% 95%; }
  @keyframes ppm-walk { from { transform: rotate(-9deg); } to { transform: translateY(-14%) rotate(9deg); } }
  .ppm-mus.on-stage { z-index: 17; touch-action: none; scale: var(--loud, 1); } .ppm-mus.on-stage.behind { z-index: 15; }
  .ppm-mus.on-stage .w-pic { transform-origin: 50% 94%; transition: transform .1s ease-out; }
  .ppm-mus.hit.perc .w-pic { transform: translateY(-9%) scale(.95, 1.08); } .ppm-mus.hit.wind .w-pic { transform: rotate(-7deg) scale(1.1, 1.04); } .ppm-mus.hit.squeeze .w-pic { transform: scale(.88, 1.07); }
  .ppm-mus.hit.pluck .w-pic { transform: rotate(6deg) translateY(-5%); } .ppm-mus.hit.shake .w-pic { transform: rotate(-10deg) translateY(-7%); } .ppm-root:is([data-b="2"], [data-b="3"]) .ppm-mus.hit.shake .w-pic { transform: rotate(10deg) translateY(-7%); }
  .ppm-mus.solo { z-index: 21; } .ppm-mus.solo .w-pic { animation: ppm-solo .32s ease-in-out infinite alternate; }
  .ppm-mus.solo::before { content: ''; position: absolute; left: 50%; bottom: -8%; width: 150%; height: 150%; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle, rgba(255, 226, 110, .85), rgba(255, 210, 63, .3) 48%, transparent 68%); z-index: -1; }
  @keyframes ppm-solo { from { transform: translateY(-3%) scale(1.06) rotate(-5deg); } to { transform: translateY(-14%) scale(1.14) rotate(5deg); } }
  .ppm-bell { transform-box: fill-box; transform-origin: 50% 0; } :is(.ev-festa, .at-sea) .ppm-bell { animation: ppm-ring .5s ease-in-out infinite alternate; } @keyframes ppm-ring { from { transform: rotate(-24deg); } to { transform: rotate(24deg); } }

  /* a hand shows, once, that the band follows the finger */
  .ppm-hand { position: absolute; left: 0; top: 0; z-index: 90; font-size: 40px; line-height: 1; pointer-events: none; filter: drop-shadow(0 3px 0 rgba(30, 30, 70, .4)); }

  /* the events that are drawn: giants, cannons, the moon of the nap */
  .ppm-giant { position: absolute; left: 0; top: 0; line-height: 0; } .ppm-giant svg { width: 100%; height: auto; overflow: visible; transform-origin: 50% 97%; transition: transform var(--bt) ease-in-out; }
  [data-b="0"] .ppm-giant svg { transform: rotate(-7deg) translateY(-3%); } [data-b="2"] .ppm-giant svg { transform: rotate(7deg) translateY(-3%); }
  .ppm-cannon { position: absolute; left: 0; top: 0; line-height: 0; } .ppm-cannon svg { width: 100%; height: auto; overflow: visible; }
  .ppm-nap-moon { position: absolute; left: 0; top: 0; line-height: 0; }

  /* the parade */
  .ppm-parade-ov { position: absolute; inset: 0; z-index: 140; overflow: hidden; overflow: clip; } .ppm-parade-ov[hidden] { display: none; }
  .ppm-root.parading > :not(.ppm-parade-ov, .ppm-air) { visibility: hidden !important; } .ppm-root.parading .ppm-air { z-index: 141; }
  .c-stage:has(.ppm-root.parading) .w-guest { visibility: hidden; }
  .ppm-p-street, .ppm-p-sea { position: absolute; inset: 0; } .ppm-p-sea svg { width: 100%; height: 100%; display: block; }
  .ppm-p-strip { position: absolute; left: 0; line-height: 0; will-change: transform; } .ppm-p-strip svg { display: block; height: 100%; }
  .ppm-p-sea { transform: translateX(100%); transition: transform 1.5s cubic-bezier(.4, 0, .3, 1); z-index: 3; } .at-sea .ppm-p-sea { transform: none; } .ppm-p-street { transition: transform 1.5s cubic-bezier(.4, 0, .3, 1); } .at-sea .ppm-p-street { transform: translateX(-100%); }
  .ppm-p-walker { position: absolute; left: 0; top: 0; padding: 0; border: 0; background: none; line-height: 0; z-index: 6; transition: translate 1.1s cubic-bezier(.4, 0, .3, 1); }
  .ppm-p-walker > * { display: block; width: 100%; height: auto; transform-origin: 50% 95%; transition: transform var(--bt) cubic-bezier(.3, .1, .4, 1); } .ppm-p-walker svg { overflow: visible; }
  .ppm-p-walker.odd { --m: -1; } .ppm-p-walker.fan { z-index: 5; } .ppm-p-walker.back { z-index: 5; }
  [data-b="0"] .ppm-p-walker > * { transform: translateY(-17%) rotate(calc(-7deg * var(--m, 1))); } [data-b="2"] .ppm-p-walker > * { transform: translateY(-17%) rotate(calc(7deg * var(--m, 1))); } :is([data-b="1"], [data-b="3"]) .ppm-p-walker > * { transform: scale(1.06, .94); }
  .ppm-p-bar { position: absolute; top: 8px; right: 8px; display: flex; gap: 10px; z-index: 12; }
  .ppm-p-btn { width: 48px; height: 48px; border-radius: 50%; border: 3.4px solid #3a3a5c; background: #fff6dc; box-shadow: 0 4px 0 #3a3a5c; display: grid; place-items: center; padding: 0; } .ppm-p-btn svg { width: 28px; height: 28px; display: block; }
  @media (prefers-reduced-motion: reduce) { .ppm-root *, .ppm-root *::before { animation: none !important; transition: none !important; } .ppm-root :is(.ppm-villager svg, .ppm-p-walker > *, .ppm-giant svg, .ppm-pum-btn > svg, .ppm-bat-l, .ppm-mus .w-pic) { transform: none !important; } }`;

  // How each one moves when its instrument sounds
  const PLAYS = { drum: 'perc', conga: 'perc', trumpet: 'wind', tuba: 'wind', bagpipe: 'wind', flute: 'wind', accordion: 'squeeze', guitar: 'pluck', harp: 'pluck', xylophone: 'pluck', maracas: 'shake', cymbal: 'shake' };
  const DANCE = { festa: 'bot', fanfare: 'march', lullaby: 'sway', carnival: 'conga', rock: 'rock', waltz: 'sway' };
  const LAMPS = ['#ff5d8f', '#ffd23f', '#7bdff2', '#58c964', '#ff9d2e', '#b894ff'];

  // ---------- The square, alive ----------
  W.mount('pop-pam-pum', (stage, api) => {
    const audio = createBandAudio(), wideMQ = matchMedia('(min-aspect-ratio: 1/1)'), calm = api.calm;
    const owned = () => IDS.filter((id) => api.levels[id] > 0 && !api.away.includes(id));
    let band = (api.get('band', []) || []).filter((id) => owned().includes(id)).slice(0, 4);
    const concerts = new Set((api.get('concerts', []) || []).filter((c) => COMBOS.includes(c)));
    let tempo = 96, volume = 0.78, step = 0, count = 0, solo = null, soloT = 0, combo = null, eventT = 0, recs = readFamilyRecords(), rec = -1, turn = 0, dead = false, p = null;
    let parade = null, carousel = null, dark = null;
    const pulse = [0, 0];
    if (!band.length && owned().length) band = owned().slice(0, 2);

    stage.insertAdjacentHTML('beforeend', `<style>${STYLE}</style><div class="ppm-root" data-b="1">
      <div class="ppm-bg"></div><div class="ppm-conduct-pad" aria-hidden="true"></div><div class="ppm-people idle" aria-hidden="true"></div><div class="ppm-canopy" aria-hidden="true"></div><div class="ppm-front" aria-hidden="true"></div>
      ${COMBOS.map((c, i) => `<span class="ppm-lan" data-con="${c}" style="--lc:${LAMPS[i]}"></span>`).join('')}
      <button type="button" class="ppm-pum-btn" aria-label="Pum">${pumSVG()}</button>
      <div class="ppm-meter" aria-hidden="true">${ICO.turtle}<span class="ppm-meter-track"><span class="ppm-meter-fill"></span></span>${ICO.hare}</div>
      <div class="ppm-tools">
        <button type="button" class="ppm-ctrl vinyl" aria-label="${M.t(T.songs)}">${ICO.vinyl}<span class="who"></span><span class="ppm-rec-badge"></span></button>
        <button type="button" class="ppm-ctrl parade" aria-label="${M.t(T.go)}">${ICO.parade}</button>
      </div>
      <div class="ppm-events" aria-hidden="true"></div>
      <div class="ppm-parade-ov" hidden></div>
      <canvas class="ppm-air" aria-hidden="true"></canvas>
    </div>`);
    const root = stage.querySelector('.ppm-root'), $ = (s) => root.querySelector(s);
    const pad = $('.ppm-conduct-pad'), people = $('.ppm-people'), canopy = $('.ppm-canopy'), pum = $('.ppm-pum-btn'), baton = $('.ppm-bat-r'), meter = $('.ppm-meter'), events = $('.ppm-events'), vinyl = $('.vinyl'), ov = $('.ppm-parade-ov');
    const air = airOf($('.ppm-air'));
    const els = Object.fromEntries(IDS.map((id) => { const el = api.prize(id); el.classList.add('ppm-mus', PLAYS[id]); root.insertBefore(el, events); return [id, el]; }));

    // Everything on the page is placed with `put`: the middle of its feet, in units of the plan
    const put = (el, x, y, w, h = w) => { el.style.width = `${n1(w * p.u)}px`; el.style.translate = `${n1((x - w / 2) * p.u)}px ${n1((y - h) * p.u)}px`; };
    const box = (el) => { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top, w: r.width, h: r.height }; };

    function draw() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      p = plan(wideMQ.matches, w, h);
      dark = api.light.dark;
      const pic = squareSVG(p, dark, IDS.every((id) => api.levels[id] === 3));
      $('.ppm-bg').innerHTML = pic.back; canopy.innerHTML = pic.roof; $('.ppm-front').innerHTML = pic.front;
      const { eave, floor, cx } = p;
      pad.style.cssText = `left:${n1((cx - eave.rx) * p.u)}px;top:${n1((eave.top + 14) * p.u)}px;width:${n1(eave.rx * 2 * p.u)}px;height:${n1((floor.y + floor.ry + floor.wall - eave.top - 14) * p.u)}px`;
      put(pum, p.pum[0], p.pum[1], p.pum[2], p.pum[2] * 0.72);
      meter.style.translate = `calc(${n1(cx * p.u)}px - 50%) ${n1(p.meter * p.u)}px`;
      root.querySelectorAll('.ppm-lan').forEach((el, i) => { const x = (i - 2.5) * eave.rx * 0.315; el.style.translate = `${n1((cx + x) * p.u)}px ${n1((eave.y + eave.ry * Math.sqrt(1 - (x / eave.rx) ** 2) + 13) * p.u)}px`; });
      people.innerHTML = [...p.folk].sort((a, b) => a[1] - b[1]).map(([, , kind, near]) => `<span class="ppm-villager${near ? ' near' : ''}">${neighbourSVG(kind)}</span>`).join('');
      [...p.folk].sort((a, b) => a[1] - b[1]).forEach(([x, y, , , size], i) => { const el = people.children[i]; put(el, x, y, size * 0.82, size); el.style.height = `${n1(size * p.u)}px`; });
      air.size(w, h);
      place(true);
      if (parade) buildParade();
    }

    // Who is where: on the bandstand, or each one in its own place of the square. Never smaller than 56 px
    function place(now) {
      if (!p) return;
      band = band.filter((id) => api.levels[id] > 0).slice(0, 4);
      const small = Math.max(58, 57 / p.u);
      IDS.forEach((id) => {
        const el = els[id], i = band.indexOf(id), on = i >= 0, [x, y, s] = on ? p.stage[band.length][i] : [...p.seats[id], small];
        if (now) el.classList.add('now');
        if (!(on && carousel)) put(el, x, y + s * 0.03, s);
        el.classList.toggle('on-stage', on);
        el.classList.toggle('behind', on && y < p.floor.y + 8 && band.length > 2 && i > 0 && i < band.length - 1);
        el.classList.toggle('solo', solo === id);
        if (!on) el.classList.remove('hit');
      });
      if (now) { void root.offsetWidth; IDS.forEach((id) => els[id].classList.remove('now')); }
      follow(); lamps(); songs();
    }
    function walk(id) { if (calm || !id) return; els[id].classList.add('walking'); api.after(760, () => els[id].classList.remove('walking')); }

    // What she sees of how it sounds: the bead between tortoise and hare, and the size of who plays
    function follow() {
      const loud = n1((0.84 + volume * 0.21) * 100) / 100;
      root.style.setProperty('--loud', loud);
      root.style.setProperty('--bt', `${Math.min(0.42, 27 / tempo).toFixed(3)}s`);
      $('.ppm-meter-fill').style.left = `${Math.round(((tempo - 64) / 88) * 100)}%`;
      const napping = root.classList.contains('ev-lullaby'), playing = band.length || rec >= 0;
      people.className = `ppm-people ${napping ? 'nap' : !playing && !led ? 'idle' : rec >= 0 || !band.length ? 'conga' : DANCE[comboOf(band)]}`;
      root.classList.toggle('on', !!(playing || led || parade));
    }
    function lamps() { root.querySelectorAll('.ppm-lan').forEach((el) => el.classList.toggle('lit', concerts.has(el.dataset.con))); }
    function songs() {
      recs = readFamilyRecords();
      $('.ppm-rec-badge').textContent = recs.length ? (rec >= 0 ? `${rec + 1}/${recs.length}` : recs.length) : '';
      vinyl.classList.toggle('playing', rec >= 0);
      $('.vinyl .who').innerHTML = rec >= 0 && recs[rec] ? W.pic('pop-pam-pum', IDS[recs[rec].cover], 1) : '';
    }

    // ---------- The clock: every half beat, sound and dance together ----------
    let was = performance.now(), phase = 0;
    let led = null; // her finger, while it conducts: { x, y }
    function beat() {
      const t = performance.now(), dt = Math.min(0.25, (t - was) / 1000);
      was = t;
      if (document.hidden || M.isMuted()) audio.cut();
      if (document.hidden || !p) return;
      pulse[0] *= Math.exp(-dt * 3.4); pulse[1] *= Math.exp(-dt * 3.4);
      if (count < 0) { count += dt; if (count < 0) return; phase = 1; }
      phase += (dt * (parade ? 116 : tempo)) / 30;
      if (phase < 1) return;
      phase = Math.min(1, phase - 1);
      const playing = parade ? parade.band : solo ? [solo] : band;
      if (!playing.length && rec < 0 && !led && !parade) return;
      if (!calm) root.dataset.b = step % 4;
      if (step % 2 === 0) pulse[(step / 2) % 2] = 1;
      if (rec >= 0 && recs[rec] && step % 2 === 0) audio.playFamilyBeat(recs[rec].patterns, step / 2, volume);
      const hits = playing.filter((id) => audio.playInstrument(id, step, api.levels[id] || 1, volume / Math.sqrt(playing.length), !!solo));
      if (parade) { if (step % 2 === 0) audio.tone(98, 0.2, 'sine', volume * 0.2, { slideTo: 52 }); else audio.noise(0.06, 2100, 1.2, volume * 0.09); }
      else if (!playing.length && rec < 0) audio.playFamilyBeat([5, 10, 1], step >> 1, step % 2 ? 0 : volume); // nobody up there yet: the neighbours clap to her finger
      step = (step + 1) % 16;
      if (parade) return;
      playing.forEach((id) => els[id].classList.toggle('hit', hits.includes(id)));
      setTimeout(() => { if (!dead) IDS.forEach((id) => els[id].classList.remove('hit')); }, Math.min(190, 13000 / tempo));
      if (led) air.throw({ kinds: ['star'], n: 2, x: led.x, y: led.y, open: 6.3, speed: 90, life: 0.7, size: 8, g: 60, colors: ['#ffd23f', '#ff8fc4'] });
      if (!calm && hits.length && step % 2 && !air.wet()) { const id = hits[(step >> 1) % hits.length], b = box(els[id]); air.throw({ kinds: ['note'], n: 1, x: b.x + b.w * 0.24, y: b.y + b.h * 0.2, open: 0.9, speed: 60 + volume * 45, g: -14, life: 1.5, size: 6 + volume * 5, colors: [byId[id].color] }); }
    }

    // ---------- Conducting: to the hare it goes faster, up it sounds louder. It starts anywhere on the bandstand, on Pum or on a musician ----------
    const HARE = 152;
    let hold = null;
    function lead(e) {
      const s = stage.getBoundingClientRect(), r = pad.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left - r.width * 0.08) / (r.width * 0.84))), y = Math.max(0, Math.min(1, 1 - (e.clientY - r.top - r.height * 0.1) / (r.height * 0.75)));
      led = { x: e.clientX - s.left, y: e.clientY - s.top };
      tempo = Math.round(64 + x * (HARE - 64)); volume = Math.round((0.18 + y * 1.07) * 100) / 100;
      root.classList.add('led');
      const b = pum.getBoundingClientRect(), k = b.width / 150, a = (Math.atan2(e.clientY - (b.top + 62 * k), e.clientX - (b.left + 98 * k)) * 180) / Math.PI;
      baton.style.transform = `rotate(${Math.round(Math.max(-88, Math.min(72, (a < 90 ? a : a - 360) + 55)))}deg)`; // at rest it points 55° up
      if (!calm) air.point(led.x, led.y);
      follow();
    }
    function drop(e) {
      if (!hold || (e && e.pointerId !== hold.id)) return;
      const was = hold;
      hold = null;
      if (!led) return;
      led = null; root.classList.remove('led'); baton.style.transform = '';
      if (was.el) setTimeout(() => { delete was.el.dataset.moved; }, 60); // letting go is not a tap
      if (!api.get('led', false)) { api.set('led', true); hand(false); }
      follow();
    }
    root.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.ppm-conduct-pad, .ppm-pum-btn, .ppm-mus.on-stage');
      if (!el || parade || hold) return;
      hold = { id: e.pointerId, x: e.clientX, y: e.clientY, el: el === pad ? null : el };
      if (el === pad) { try { root.setPointerCapture(e.pointerId); } catch (x) { /* a finger already gone */ } lead(e); }
    });
    root.addEventListener('pointermove', (e) => {
      if (!hold || e.pointerId !== hold.id) return;
      if (!led && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < 10) return;
      if (!led && hold.el) { hold.el.dataset.moved = '1'; try { root.setPointerCapture(e.pointerId); } catch (x) { /* a finger already gone */ } }
      lead(e);
    });
    root.addEventListener('pointerup', drop);
    root.addEventListener('pointercancel', drop);
    root.addEventListener('lostpointercapture', (e) => { if (e.target === root) drop(e); }); // on a phone the musician she started on loses the finger to the root: that is not letting go

    // The first times, a hand goes over the bandstand from the tortoise to the hare
    let guide = null;
    function hand(on) {
      if (guide) { guide.remove(); guide = null; }
      if (!on || calm || !p || combo || api.get('led', false) || !band.length) return;
      guide = document.createElement('span'); guide.className = 'ppm-hand'; guide.textContent = '👆'; guide.setAttribute('aria-hidden', 'true');
      root.appendChild(guide);
      const at = (x, y) => `${n1((p.cx + x * p.eave.rx) * p.u - 18)}px ${n1((p.floor.y - y) * p.u)}px`;
      guide.animate([{ translate: at(-0.6, 6), opacity: 0 }, { translate: at(-0.6, 6), opacity: 1, offset: 0.12 }, { translate: at(0, 62), offset: 0.38 }, { translate: at(0.6, 6), offset: 0.62 }, { translate: at(0, 62), opacity: 1, offset: 0.86 }, { translate: at(-0.3, 30), opacity: 0 }], { duration: 3600, easing: 'ease-in-out' }).onfinish = () => hand(false);
    }
    api.after(3400, () => hand(true));
    api.every(13000, () => { if (!parade && !led) hand(true); });

    // ---------- The six events of the square ----------
    function clearEvent() {
      clearTimeout(eventT);
      COMBOS.forEach((c) => root.classList.remove(`ev-${c}`));
      events.innerHTML = ''; carousel = null; canopy.getAnimations().forEach((a) => a.cancel());
      place();
    }
    const S = (x, y) => [x * p.u, y * p.u];
    function add(cls, html, w) { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.width = `${n1(w * p.u)}px`; events.appendChild(el); return el; }
    const move = (el, frames, ms, opts = {}) => (calm ? el.animate([frames[Math.floor(frames.length / 2)]], { duration: ms }) : el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'both', ...opts }));
    const at = (x, y, more = {}) => ({ translate: `${n1(x * p.u)}px ${n1(y * p.u)}px`, ...more });
    function happen(kind, speak = true) {
      if (!p || parade) return;
      clearEvent(); hand(false);
      combo = kind;
      if (!concerts.has(kind)) { concerts.add(kind); api.set('concerts', [...concerts]); }
      root.classList.add(`ev-${kind}`);
      lamps(); follow();
      audio.playEventSound(kind, volume);
      const { cx, W: W2, H, u } = p, low = p.wide ? H - 40 : p.A + 330;
      if (kind === 'festa') { // the giants come in from both sides, dance, turn round and go
        const w = p.wide ? 96 : 118, h = (w * 196) / 132, y = low - h;
        [-1, 1].forEach((s) => { const x = (k) => cx + s * k * (p.wide ? 1.5 : 1) - w / 2, out = s < 0 ? -w - 10 : W2 + 10; move(add('ppm-giant', giantSVG(s < 0), w), [at(out, y, { scale: '1 1' }), at(x(98), y, { offset: 0.2, scale: '1 1' }), at(x(70), y - 6, { offset: 0.36, scale: '1 1' }), at(x(70), y - 6, { offset: 0.4, scale: '-1 1' }), at(x(104), y, { offset: 0.56, scale: '-1 1' }), at(x(104), y, { offset: 0.6, scale: '1 1' }), at(x(74), y - 6, { offset: 0.76, scale: '1 1' }), at(out, y, { scale: '1 1' })], 5200); });
        air.throw({ kinds: ['petal'], n: 46, x: cx * u, y: -10, angle: Math.PI / 2, open: 3, speed: 210 * u, g: 40, late: 2.6, life: 4, colors: ['#ff8fc4', '#ffd23f', '#fff'] });
      } else if (kind === 'fanfare') { // two cannons on the roofs, three shots of confetti
        const w = p.wide ? 78 : 74, y = p.A + (p.wide ? 34 : 62);
        [-1, 1].forEach((s) => {
          const x = p.wide ? cx + s * 142 : cx + s * 118, el = add('ppm-cannon', cannonSVG(s > 0), w), a = x - w / 2;
          move(el, [at(a, y + 40, { scale: '.4' }), at(a, y, { scale: '1', offset: 0.08 }), at(a, y, { offset: 0.12 }), at(a + s * 9, y + 6, { offset: 0.15 }), at(a, y, { offset: 0.24 }), at(a, y, { offset: 0.36 }), at(a + s * 9, y + 6, { offset: 0.39 }), at(a, y, { offset: 0.48 }), at(a, y, { offset: 0.6 }), at(a + s * 9, y + 6, { offset: 0.63 }), at(a, y, { offset: 0.8 }), at(a, y + 40, { scale: '.4' })], 4600);
          [0.55, 1.65, 2.75].forEach((late) => api.after(calm ? 0 : late * 1000, () => { if (combo !== kind || parade) return; const [mx, my] = S(x - s * 34, y + 12); air.throw({ kinds: ['ribbon', 'ribbon', 'dot', 'star'], n: 34, x: mx, y: my, angle: s < 0 ? -1.05 : -2.09, open: 0.95, speed: 440 * u, g: 260, life: 3.2, size: 10 }); }));
        });
      } else if (kind === 'lullaby') { // the moon comes down and the village has a nap
        const w = 88, x = cx - w / 2, y = Math.max(2, p.eave.top - 34);
        move(add('ppm-nap-moon', ICO.moon, w), [at(x, -w - 10, { rotate: '-20deg' }), at(x, y, { rotate: '6deg', offset: 0.18 }), at(x, y + 5, { rotate: '-5deg', offset: 0.5 }), at(x, y, { rotate: '6deg', offset: 0.82 }), at(x, -w - 10, { rotate: '20deg' })], 4900);
        [...people.children].forEach((el, i) => { const b = box(el); air.throw({ kinds: ['z'], n: 3, x: b.x + 8, y: b.y + 6, open: 0.7, speed: 42, g: -16, late: 3, life: 2, size: 11, sway: 30, colors: [LAMPS[i % 6]] }); });
      } else if (kind === 'carnival') { // the bandstand turns like a merry-go-round
        carousel = calm ? null : { t: 0 };
        if (!calm) canopy.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -9px', rotate: '-1.4deg' }, { translate: '0 -3px', rotate: '1.4deg' }, { translate: '0 -9px', rotate: '-1.4deg' }, { translate: '0 -3px', rotate: '1.4deg' }, { translate: '0 -9px', rotate: '-1.4deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 4700, easing: 'ease-in-out' });
        if (carousel) { IDS.forEach((id) => els[id].classList.add('now')); requestAnimationFrame(spin); }
        [0, 1.4, 2.8].forEach((late) => api.after(late * 1000, () => { if (combo === kind && !parade) air.throw({ kinds: ['ribbon', 'star', 'dot'], n: 22, x: cx * u, y: (p.eave.y + 4) * u, angle: -Math.PI / 2, open: 3.4, speed: 270 * u, life: 2.6, size: 9 }); }));
      } else if (kind === 'rock') { // the water dances
        const [fx, fy] = p.fountain, [x, y] = S(fx, fy - 26);
        air.water(waterShow({ x, y, u: u * (p.wide ? 1.02 : 1.16), dark, pulse: () => pulse, secs: 4.7 }));
      } else { // fireworks over the roofs
        [[0.24, 0.16, 0], [0.76, 0.13, 0.5], [0.5, 0.09, 1.05], [0.3, 0.2, 1.7], [0.7, 0.2, 2.2], [0.5, 0.13, 2.8]].forEach(([x, y, late], i) => air.rocket(W2 * x * u, p.ground * u, H * y * u + 14, [LAMPS[i], LAMPS[(i + 2) % 6], '#fff'], late, u * 0.8));
      }
      if (calm) air.still(3600);
      if (speak && T.combos[kind]) api.say(T.combos[kind]);
      eventT = api.after(kind === 'rock' ? 6200 : 5300, () => { combo = null; clearEvent(); });
    }
    function spin(t) {
      if (dead || !carousel || !band.length) return;
      carousel.from = carousel.from || t;
      const k = Math.min(1, (t - carousel.from) / 4500), a0 = k * k * (3 - 2 * k) * Math.PI * 4, n = band.length;
      band.forEach((id, i) => {
        const [x0, y0] = p.stage[n][i], b = Math.atan2((y0 - p.floor.y - 6) / p.floor.ry, (x0 - p.cx) / 84) + a0, near = Math.sin(b), x = p.cx + Math.cos(b) * 80, up = Math.sin(t / 190 + i * 1.7) * 6 * Math.sin(k * Math.PI);
        const s = 76 + near * 7;
        put(els[id], x, p.floor.y + 6 + near * 13 - up, s); els[id].classList.toggle('behind', near < 0);
      });
      if (k < 1) requestAnimationFrame(spin); else { carousel = null; IDS.forEach((id) => els[id].classList.remove('now')); place(); }
    }

    function doSolo(id) {
      clearTimeout(soloT);
      solo = id; place();
      audio.playSoloRiff(id, volume);
      const b = box(els[id]);
      air.throw({ kinds: ['note', 'star', 'note'], n: calm ? 0 : 14, x: b.x, y: b.y + b.h * 0.35, open: 4, speed: 190, life: 1.8, g: 60, size: 10, colors: [byId[id].color, '#ffd23f', '#ff8fc4'] });
      soloT = api.after(2100, () => { solo = null; place(); });
    }

    let nextT = 0;
    function tap(id, e) {
      if (!owned().includes(id)) return;
      if (band.includes(id)) {
        if (solo !== id) { doSolo(id); return; }
        clearTimeout(soloT); solo = null;                     // a second tap: back to its place
        band = band.filter((x) => x !== id); api.set('band', band);
        audio.tone(392, 0.14, 'triangle', 0.14, { slideTo: 262 });
        place(); walk(id); api.used(e);
        return;
      }
      api.used(e);                                             // called up to play: no trip is offered
      const off = band.length >= 4 ? band.shift() : null;
      band.push(id); api.set('band', band);
      clearTimeout(soloT); solo = null;
      if (carousel) clearEvent();
      place(); walk(id); walk(off);
      audio.playSoloRiff(id, volume * 0.9);
      clearTimeout(nextT); // calling several in a row: one event, that of the last
      if (band.length > 1) nextT = api.after(620, () => { if (band.includes(id)) happen(comboOf(band, id)); });
      else if (!api.get('led', false)) api.say(T.first);
    }
    IDS.forEach((id) => els[id].addEventListener('click', (e) => { if (!els[id].dataset.moved) tap(id, e); }));

    // In turns, whoever waits hops and lets a note go: "call me!"
    api.every(1700, () => {
      if (calm || parade || led || combo) return;
      const list = owned().filter((id) => !band.includes(id)), el = list.length && els[list[turn++ % list.length]];
      if (!el || el.classList.contains('w-out')) return;
      const b = box(el);
      el.classList.remove('invite'); void el.offsetWidth; el.classList.add('invite');
      air.throw({ kinds: ['note'], n: 2, x: b.x + b.w * 0.2, y: b.y + 6, open: 1, speed: 62, g: -10, late: 0.3, life: 1.2, size: 10, colors: [byId[el.dataset.prize].color] });
      api.after(1050, () => el.classList.remove('invite'));
    });

    pum.addEventListener('click', () => {
      if (pum.dataset.moved) return;
      if (band.length > 1) happen(comboOf(band, band[turn++ % band.length]));
      else if (band.length) doSolo(band[0]);
      else {
        audio.playEventSound('festa', volume);
        air.throw({ kinds: ['note', 'star'], n: 14, x: p.pum[0] * p.u, y: (p.pum[1] - 50) * p.u, open: 3, speed: 220, size: 10 });
        api.say(owned().length ? T.empty : T.pumTap, pum);
      }
    });

    vinyl.addEventListener('click', () => {
      recs = readFamilyRecords();
      if (!recs.length) { audio.tone(330, 0.15, 'sine', 0.12, { slideTo: 294 }); api.say(T.noRec, vinyl); return; }
      if (rec >= recs.length - 1) { rec = -1; api.say(T.stopRec, vinyl); } else {
        rec++; step = 0; tempo = recs[rec].bpm === 90 ? 90 : 72;
        if (!calm) air.throw({ kinds: ['note', 'star'], n: 14, x: 40, y: 60, angle: 0.7, open: 1.4, speed: 260, size: 10 });
        api.say(T.playRec, vinyl);
      }
      place();
    });

    // ---------- The parade ----------
    // Pum and the band come down the street, close; the neighbours join behind them; and at the end, the sea
    function buildParade() {
      const { W: W2, H, wide, u } = p, y0 = Math.round(H * (wide ? 0.56 : 0.6)), px = (x) => n1(x * u), T2 = under(dark), s = (y0 - (wide ? 6 : 16)) / 216;
      const strips = [], strip = (html, top, h, w, secs, z) => strips.push(`<div class="ppm-p-strip" data-w="${w}" data-s="${secs}" style="top:${px(top)}px;height:${px(h)}px;width:${px(w * 2)}px;z-index:${z}">${html}</div>`);
      strip(paradeStreetStripSVG(dark), y0 - 216 * s, 220 * s, 560 * s, 13, 1);
      let y = y0 + 12, r = 0;
      for (let h = 8; y < H; h = n1(h * 1.32), r++) {
        const w = n1(h * 2.15), n = Math.ceil(W2 / w / 6) * 6;     // at least a screen, so that it never runs out
        strip(cobbleRow(h, w, n, T2, r + 1), y, h + 0.6, w * n, (w * n) / ((560 * s) / 13) / (1.05 + r * 0.16), 2); y += h;
      }
      ov.innerHTML = `<div class="ppm-p-street"><svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 ${n1(W2)} ${n1(H)}" preserveAspectRatio="none" aria-hidden="true">${P(`M-9 ${y0}V${y0 * 0.62}Q${W2 * 0.3} ${y0 * 0.36} ${W2 * 0.6} ${y0 * 0.58}T${W2 + 9} ${y0 * 0.5}V${y0}Z`, T2('#8bc58a'), 3)}</svg>${strips.join('')}
        <svg style="position:absolute;inset:0;width:100%;height:100%;z-index:3" viewBox="0 0 ${n1(W2)} ${n1(H)}" preserveAspectRatio="none" aria-hidden="true">${R(-9, y0 - 1, W2 + 18, 13, 2, T2('#f3e6c8'), 3)}</svg></div>
        <div class="ppm-p-sea">${seaSVG(W2, H, y0, dark)}</div>
        ${['pum', ...parade.band].map((id, i) => `<button type="button" class="ppm-p-walker${i % 2 ? ' odd' : ''}" data-walk="${id}" aria-label="${id === 'pum' ? 'Pum' : M.t(byId[id].name)}">${id === 'pum' ? pumSVG() : W.pic('pop-pam-pum', id, api.levels[id] || 1)}</button>`).join('')}
        <div class="ppm-p-bar"><button type="button" class="ppm-p-btn ppm-p-replay" aria-label="${M.t(T.again)}">${ICO.replay}</button><button type="button" class="ppm-p-btn ppm-p-close" aria-label="${M.t(T.close)}">${ICO.close}</button></div>`;
      if (!calm) ov.querySelectorAll('.ppm-p-strip').forEach((el) => el.animate([{ transform: 'none' }, { transform: `translateX(-${px(+el.dataset.w)}px)` }], { duration: el.dataset.s * 1000, iterations: Infinity }));
      const fans = parade.fans; parade.fans = 0; parade.y0 = y0;
      for (let i = 0; i < fans; i++) fan(false);
      line2(true);
    }
    const FANS = [0, 2, 1, 'dog', 3, 5, 6, 'cat'];
    function fan(run = true) {
      const i = parade.fans++, el = document.createElement('button'), size = p.wide ? 50 : 52;
      el.type = 'button'; el.className = `ppm-p-walker fan${i % 2 ? ' odd' : ''}`; el.dataset.walk = 'fan'; el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1; el.innerHTML = neighbourSVG(FANS[i]);
      const x = ((i * 3) % 8 + 0.5) * ((p.W - 10) / 8) + 5, y = parade.y0 + (i % 2 ? 9 : 13);
      ov.insertBefore(el, ov.querySelector('.ppm-p-bar'));
      if (run && !calm) { put(el, x + p.W * 0.8, y, size * 0.8, size); void el.offsetWidth; }
      put(el, x, y, size * 0.8, size);
    }
    // Where the band walks: a long line that goes by in front of her; at the sea they stand together, whole
    function line2(now) {
      const list = [...ov.querySelectorAll('.ppm-p-walker:not(.fan)')], n = list.length, { W: W2, H } = p, size = p.wide ? 114 : 120, gap = p.wide ? 101 : 108, sea = parade.sea || calm; // with no motion they stand whole from the start
      const cols = Math.min(n, Math.max(2, Math.floor((W2 - 6) / gap))), all = n * gap, over = Math.max(0, all - W2 + 8), shift = over ? -over / 2 + over * parade.view : 0;
      list.forEach((el, i) => {
        const front = !sea || i < cols, m = sea ? (front ? cols : n - cols) : n, j = sea && !front ? i - cols : i;
        const x = W2 / 2 + (j - (m - 1) / 2) * gap - (sea ? 0 : shift), y = H - 8 - (sea && !front ? (p.wide ? 40 : 84) : i % 2 && !sea ? 7 : 0), w = el.dataset.walk === 'pum' ? size * 1.08 : size;
        if (now) el.style.transition = 'none';
        el.classList.toggle('back', sea && !front);
        put(el, x, y, w, el.dataset.walk === 'pum' ? w * 0.75 : w);
        if (now) { void el.offsetWidth; el.style.transition = ''; }
      });
    }
    function boom(x = Math.random(), y = 0.1 + Math.random() * 0.2) { if (!parade) return; const c = Math.floor(Math.random() * 6); air.rocket(p.W * (0.14 + x * 0.72) * p.u, parade.y0 * p.u, p.H * y * p.u + 10, [LAMPS[c], LAMPS[(c + 2) % 6], '#fff'], 0, p.u * 0.8); }
    function stopParade() {
      if (!parade) return;
      parade.timers.forEach(clearTimeout); parade = null;
      ov.hidden = true; ov.innerHTML = ''; ov.classList.remove('at-sea'); root.classList.remove('parading');
      audio.cut(); air.clear(); follow();
    }
    function startParade() {
      if (!p) return;
      stopParade(); clearTimeout(soloT); solo = null; combo = null; clearEvent(); air.clear(); hand(false); audio.cut();
      parade = { band: band.length ? [...band] : owned().slice(0, 4), fans: 0, view: 0, sea: false, timers: [] };
      const later = (ms, fn) => parade.timers.push(api.after(ms, () => { if (parade) fn(); }));
      ov.hidden = false; root.classList.add('parading'); step = 0;
      buildParade(); fan(false); fan(false); follow();
      api.say(T.parade);
      if (!calm) later(300, () => air.throw({ kinds: ['ribbon', 'dot'], n: 60, x: p.W * p.u / 2, y: -10, angle: Math.PI / 2, open: 3, speed: 260 * p.u, g: 30, late: 5, life: 4, size: 9 }));
      [900, 1700, 2500, 3300, 4100, 4900].forEach((ms) => later(ms, () => fan()));
      [2400, 3700, 5000].forEach((ms, i) => later(ms, () => { parade.view = (i + 1) / 3; line2(); }));
      later(7000, () => {
        parade.sea = true; ov.classList.add('at-sea'); line2();
        api.say(T.paradeSea); audio.playEventSound('fanfare', volume);
        if (calm) { boom(0.7, 0.14); air.still(4000); return; }
        [900, 1300, 1900, 2600, 3400, 4300, 5400, 6600].forEach((ms) => later(ms, () => boom()));
      });
    }
    $('.ppm-ctrl.parade').addEventListener('click', startParade);
    ov.addEventListener('click', (e) => {
      if (e.target.closest('.ppm-p-close')) { stopParade(); return; }
      if (e.target.closest('.ppm-p-replay')) { startParade(); return; }
      const el = e.target.closest('.ppm-p-walker');
      if (!el) return;
      const id = el.dataset.walk, b = box(el);
      W.make('hop', el.firstElementChild, true);
      if (byId[id]) audio.playSoloRiff(id, volume); else audio.tone(523, 0.2, 'triangle', 0.14, { slideTo: 784 });
      if (!calm) air.throw({ kinds: ['note', 'star'], n: 12, x: b.x, y: b.y + 10, open: 2.6, speed: 220, life: 1.5, size: 10 });
    });

    OWN.look = () => ({ onStage: [...band], tempo, volume, soloId: solo, activeCombo: combo, concerts: [...concerts], recIndex: rec, recordsCount: recs.length, paradeOn: !!parade, paradeFans: parade ? parade.fans : 0, atSea: !!(parade && parade.sea) });

    // Pum counts "one, two, three" and they begin
    draw();
    const ro = new ResizeObserver(() => { if (!p || Math.abs(stage.clientWidth - p.W * p.u) > 1 || Math.abs(stage.clientHeight - p.H * p.u) > 1 || p.wide !== wideMQ.matches) draw(); });
    ro.observe(stage);
    if (band.length) { count = -1.35; [0, 1, 2].forEach((i) => api.after(120 + i * 400, () => { audio.tone(i === 2 ? 1175 : 880, 0.07, 'triangle', 0.16); if (!calm) root.dataset.b = i % 2 ? 2 : 0; })); }
    const clock = setInterval(beat, 20);

    return {
      arrive(id) {
        const el = els[id];
        api.paint(el);
        if (!band.includes(id)) { if (band.length >= 4) band.shift(); band.push(id); api.set('band', band); }
        draw();
        api.after(1900, () => { if (!parade && band.length > 1 && band.includes(id)) happen(comboOf(band, id), false); });
        return el;
      },
      destroy() { dead = true; clearInterval(clock); ro.disconnect(); audio.cut(true); air.clear(); },
    };
  });
})();
