// How the traces look: lying in the dark scene, and as small pictograms in the notebook and on the suspects' cards.
(function () {
  'use strict';
  const art = window.DArt, D = window.DClues;
  const { ink, cream, honey, white, path, line, oval, dot, box, group, glint, svg } = art.pen;
  const at = (x, y, turn, body) => group(`translate(${x} ${y}) rotate(${turn})`, body);
  const pic = body => svg('0 0 100 100', body);
  const words = (x, y, size, s, fill = ink) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}" stroke="none">${s}</text>`;
  const FUR = { orange: ['#f28a35', '#c75a1c', '#ffbd74'], brown: ['#a4633d', '#6d3b22', '#cf9468'], grey: ['#95a0b2', '#5d687c', '#c6cfdb'], white: ['#fffaf0', '#c9bfae', '#ffffff'] };

  // ---------- small drawings used by several traces, tasks and stories ----------
  function sole(kind, fill = '#4d6f9a', edge = ink) {   // one footprint, toes up, in a 60 × 70 box
    if (kind === 'paw') return path('M30 36C42 36 52 48 48 58C44 66 37 61 30 61C23 61 16 66 12 58C8 48 18 36 30 36Z', fill, 2.6, edge) +
      oval(10, 32, 6, 9, fill, 2.6, edge) + oval(23, 18, 6.5, 10, fill, 2.6, edge) + oval(37, 18, 6.5, 10, fill, 2.6, edge) + oval(50, 32, 6, 9, fill, 2.6, edge);
    if (kind === 'hoof') return path('M27 8C10 20 8 48 16 62Q27 66 28 56Z', fill, 2.6, edge) + path('M33 8C50 20 52 48 44 62Q33 66 32 56Z', fill, 2.6, edge);
    if (kind === 'web') return path('M30 66C24 58 26 50 22 44L4 24Q12 26 17 24Q16 12 20 5Q25 14 30 18Q35 14 40 5Q44 12 43 24Q48 26 56 24L38 44C34 50 36 58 30 66Z', fill, 2.6, edge) +
      line('M30 58V22M27 48L10 27M33 48L50 27', edge, 2);
    return path('M20 64C12 56 14 46 16 38L6 28Q4 22 10 23L18 28L15 10Q18 4 22 10L26 26L28 6Q32 1 35 7L34 26L42 11Q48 9 47 16L41 32C46 44 44 58 38 64Q29 68 20 64Z', fill, 2.6, edge);
  }
  const tuft = is => { const [mid, dark, light] = FUR[is];
    return path('M34 86C16 66 20 42 8 24C24 28 32 40 36 50C34 34 38 20 52 8C50 24 56 36 60 46C64 32 74 22 90 20C80 32 80 44 80 54C84 50 90 48 96 48C92 68 78 86 56 88Q42 90 34 86Z', mid, 4, ink) +
      line('M38 78C30 66 28 54 24 44M50 80C46 62 46 44 48 28M64 78C68 62 72 48 78 36', dark, 3) + line('M44 74C40 60 40 54 38 58M58 74C60 60 62 54 66 46', light, 3); };
  const vase = broken => (broken
    ? path('M22 84L30 62L42 70L50 60L60 72L72 64L80 84Z', '#e86f8d', 3.4) + path('M8 84L16 74L22 84Z M84 84L90 72L97 84Z', '#e86f8d', 3) + line('M52 60C60 50 78 52 90 60M50 62C40 48 26 50 18 58', '#4f9b57', 3.4) + dot(92, 62, 6, honey, 2.6) + dot(16, 60, 6, '#fff', 2.6)
    : line('M50 40V18M46 42L34 22M54 42L68 24', '#4f9b57', 3.4) + dot(50, 15, 7, honey, 2.6) + dot(32, 20, 7, '#fff', 2.6) + dot(70, 22, 7, '#ff9dc0', 2.6) +
      path('M40 40H60L58 48C74 58 72 80 60 86H40C28 80 26 58 42 48Z', '#e86f8d', 3.6) + line('M34 66Q50 74 66 66', '#ffc3d1', 4));
  // one photo of the night: the window with its weather, the candle and the vase. 120 × 100
  function photo({ candle, rain, broken }) {
    const h = 9 + candle * 9;
    return box(0, 0, 120, 100, 4, '#31476e') + box(8, 7, 46, 44, 3, rain ? '#4d5f86' : '#1c2850', 3, '#8a5a3c') +
      (rain ? path('M16 24Q15 14 25 16Q30 8 38 15Q47 15 46 24Z', '#c4cede', 2) + line('M20 30L17 38M30 30L27 42M40 30L37 38M25 42L23 47M36 43L34 48', '#8fd6ff', 2.6)
        : dot(38, 22, 8, '#fff3ba') + dot(42, 20, 7, '#1c2850') + glint(20, 20, .5, honey) + glint(26, 40, .4, honey)) +
      box(0, 84, 120, 16, 0, '#8a5a3c') + line('M0 84H120', ink, 2.6) +
      box(66, 84 - h, 13, h, 2, cream, 2.4) + (h < 30 ? path(`M62 84Q60 78 68 78H80Q86 80 84 84Z`, cream, 2) : '') + line(`M72.500 ${84 - h}v-4`, ink, 2) +
      path(`M72.500 ${66 - h}c7 8 6 14 0 14s-7-6 0-14z`, honey, 2.2, '#d2691e') +
      group(broken ? 'translate(84 53) scale(.36)' : 'translate(83 49) scale(.4)', vase(broken));
  }
  const door = (shut = true) => box(24, 10, 52, 78, 6, '#b06a3d', 4) + line('M34 20H66V44H34ZM34 54H66V80H34Z', '#7d4425', 3) +
    (shut ? path('M40 54V46Q40 34 50 34Q60 34 60 46V54', 'none', 6, ink) + path('M40 54V46Q40 34 50 34Q60 34 60 46V54', 'none', 2.6, '#dfe6ee') + box(34, 52, 32, 26, 6, honey, 4) + dot(50, 62, 4, ink) + line('M50 63V70', ink, 4) : dot(66, 50, 4, honey, 2));
  const watch = (minutes, cracked) => { const h = (minutes / 60) % 12, m = minutes % 60, hand = (deg, len, w, c) => `<path d="M50 56V${56 - len}" stroke="${c}" stroke-width="${w}" fill="none" transform="rotate(${deg} 50 56)"/>`;
    return dot(50, 13, 8, 'none', 5, '#b8792e') + box(44, 19, 12, 9, 3, honey, 3) + dot(50, 56, 36, honey, 4) + dot(50, 56, 29, white, 2.6) +
      [0, 3, 6, 9].map(i => `<path d="M50 31V35" stroke="${ink}" stroke-width="3" transform="rotate(${i * 30} 50 56)"/>`).join('') + hand(h * 30, 13, 5, ink) + hand(m * 6, 21, 3.4, '#d23c44') + dot(50, 56, 3, ink) +
      (cracked ? line('M62 36L58 45L66 50L60 58', '#8fb7c9', 2.4) : ''); };

  // ---------- in the scene ----------
  const wet = (kind, x, y, turn, s) => at(x, y, turn, group(`scale(${s}) translate(-30 -35)`, sole(kind, '#9fdcff', '#2b6e9c')));
  const LYING = {
    photo: () => at(34, 40, -16, box(-26, -24, 40, 50, 2, white, 3) + box(-21, -19, 32, 40, 1, '#8fd3c8')) +
      at(66, 34, 13, path('M-20 -24H20L14 -8L22 6L16 24H-20Z', white, 3) + path('M-15 -19H12L8 -7L14 6L11 18H-15Z', '#ffcf7d')) +
      at(54, 72, -5, path('M-26 -18L-12 -22L0 -16L24 -20V20H-26Z', white, 3) + path('M-21 -12L-11 -16L1 -10L19 -14V15H-21Z', '#b89bea')),
    mirror: () => at(50, 40, 12, box(-6, 30, 12, 34, 5, '#c98a3f', 4) + oval(0, 0, 31, 36, honey, 4) + oval(0, 0, 23, 28, '#d8eef4', 3) + line('M-12 -10Q-6 -16 0 -10T12 -10M-13 2Q-6 -4 0 2T13 2M-10 13Q-5 8 0 13T10 13', '#9ec5d2', 3.4)),
    music: () => box(16, 50, 68, 38, 6, '#c2476b', 4) + box(16, 50, 68, 11, 4, '#8c2c4d', 3) + path('M18 50L28 20H88L82 50Z', '#f3c7d6', 4) + dot(50, 74, 6, honey, 3) +
      line('M50 48V36', ink, 3) + path('M42 40Q50 28 58 40Z', '#ff8db5', 2.6) + dot(50, 28, 5, '#ffd9b8', 2.4) + words(20, 24, 24, '♪', '#ffe9a8') + words(92, 16, 20, '♫', '#ffe9a8'),
    witness: () => path('M12 82Q10 70 24 70H76Q88 70 88 58V44', 'none', 15, ink) + path('M12 82Q10 70 24 70H76Q88 70 88 58V46', 'none', 9, '#e9c98b') +
      dot(42, 52, 27, '#e07a4b', 4) + path('M42 52A8 8 0 0 1 50 44A17 17 0 0 0 26 52A21 21 0 0 0 62 60', 'none', 5, '#8f3f22') +
      line('M83 42L78 24M91 42L96 24', ink, 4) + dot(78, 20, 7, white, 3) + dot(96, 20, 7, white, 3) + dot(79, 21, 3, ink) + dot(95, 21, 3, ink) + line('M82 56Q87 60 92 55', ink, 3),
    route: () => at(50, 50, -8, path('M-40 -26Q-20 -34 0 -26T40 -28V26Q20 34 0 26T-40 28Z', '#f5e3b3', 4) + line('M-28 14H-8V-6H14', '#c0432f', 5) + line('M14 -6h1', '#c0432f', 9) + path('M22 -18l12 12M34 -18l-12 12', 'none', 5, '#c0432f') + dot(-28, 14, 5, '#3f7d6b', 2.4) + line('M-14 -18Q-8 -24 -2 -18M4 16Q10 10 16 16', '#b99b5e', 3)),
    reach: () => at(50, 50, 6, box(-40, -32, 80, 64, 4, '#3f74b5', 4) + line('M-32 -24H32V24H-32ZM-10 -24V-6M-10 6V24M12 -24V4M12 14V24M-32 2H-20M24 2H32', '#e9f3ff', 3.4)) + at(74, 72, -20, dot(-10, 0, 9, 'none', 5, ink) + dot(-10, 0, 9, 'none', 3, honey) + line('M0 0H20M14 0V8M20 0V7', ink, 6) + line('M0 0H20M14 0V8M20 0V7', honey, 3)),
    order: () => line('M0 20Q50 34 100 18', '#d9b98a', 4) + [[20, -6], [50, 4], [80, -3]].map(([x, r], i) => at(x, 48, r, box(-15, -20, 30, 40, 2, white, 3) + box(-11, -16, 22, 24, 1, ['#31476e', '#4d5f86', '#31476e'][i]) + box(-2, -8 + i * 4, 5, 16 - i * 4, 1, honey) + box(-3, -27, 6, 11, 2, '#e07a4b', 2.4))).join(''),
    tuft: c => line('M10 88L40 70M90 90L62 72', '#7a4a2a', 7) + tuft(c.is),
    prints: c => wet(c.is, 24, 76, -14, .62) + wet(c.is, 58, 54, 8, .62) + wet(c.is, 78, 22, 20, .62),
    shadow: () => `<g opacity=".88">${path('M22 92Q18 66 24 56Q18 34 24 22L42 34Q50 31 58 34L76 22Q82 34 76 56Q82 66 78 92Z', '#0d1226')}</g>` + dot(40, 58, 4, '#ffe9a8') + dot(60, 58, 4, '#ffe9a8'),
    lock: () => path('M10 46Q10 22 34 22H66Q90 22 90 46Z', '#c4663a', 4) + box(10, 44, 80, 42, 5, '#a44f2b', 4) + box(10, 42, 80, 8, 2, honey, 3) + box(24, 54, 52, 22, 5, '#33425c', 3.4) + [34, 50, 66].map((x, i) => box(x - 7, 57, 14, 16, 3, white, 2) + words(x, 70, 14, '?')).join(''),
    scales: () => path('M20 30H80Q78 44 50 44Q22 44 20 30Z', '#d8e2ea', 4) + line('M50 44V54', ink, 5) + path('M26 54H74L84 88H16Z', '#4aa59a', 4) + dot(50, 72, 13, white, 3) + line('M50 72L57 64', '#d23c44', 3.4) + box(34, 14, 17, 16, 3, '#6b7a92', 3) + box(53, 20, 12, 10, 3, '#6b7a92', 3),
    watch: c => at(0, 0, 0, line('M50 10Q70 -2 82 14T96 40', honey, 4)) + watch(c.at, true),
  };
  const lying = clue => pic(LYING[clue.kind](clue));
  const keyhole = pic(`<circle cx="50" cy="50" r="46" fill="#ffe9a833"/>` + box(22, 12, 56, 78, 28, '#6b4a86', 4) + dot(50, 44, 13, '#fff3b8', 3) + path('M44 52H56L62 78H38Z', '#fff3b8', 3) + glint(24, 20, .9, honey) + glint(80, 30, .7, honey));

  // ---------- pictograms ----------
  const hhmm = m => `${Math.floor((m / 60 + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}`;
  const EAR = { sharp: 'M24 62L16 14L46 34H54L84 14L76 62', round: 'M22 40A17 17 0 1 1 42 26H58A17 17 0 1 1 78 40', long: 'M30 48C8 -8 38 -12 46 32H54C62 -12 92 -8 70 48', antler: 'M30 40L18 24M26 34L30 12M18 24L8 26M70 40L82 24M74 34L70 12M82 24L92 26' };
  const ears = is => pic((is === 'antler' ? line(EAR.antler, '#243345', 9) : path(EAR[is], '#243345', 4, '#243345')) + oval(50, 62, 34, 28, '#243345') + dot(38, 60, 5, honey) + dot(62, 60, 5, honey));
  function icon(clue) {
    switch (clue.kind) {
      case 'photo': case 'mirror': case 'music': case 'witness': return art.thing(clue.bit, clue.on);
      case 'tuft': return pic(tuft(clue.is));
      case 'prints': return svg('-5 0 70 70', sole(clue.is));
      case 'shadow': return ears(clue.is);
      case 'lock': return pic(box(16, 6, 68, 88, 8, '#b06a3d', 4) + box(24, 26, 52, 34, 6, white, 3) + words(50, 52, clue.is > 0 ? 25 : 20, clue.is === 'more' ? '&gt;500' : clue.is === 'less' ? '&lt;500' : clue.is + '··') + dot(72, 74, 5, honey, 2.6));
      case 'scales': return pic(box(3, 14, 94, 72, 14, white, 4) + words(50, 52, 34, (clue.is === 'more' ? '&gt; ' : '&lt; ') + clue.limit) + words(50, 76, 22, 'kg'));
      case 'watch': return pic(box(3, 8, 94, 54, 14, white, 4) + words(50, 46, 31, hhmm(clue.at)) + line(clue.is === 'before' ? 'M78 80H24M36 70L22 80L36 90' : 'M22 80H76M64 70L78 80L64 90', '#d23c44', 7));
      case 'route': return pic(group('translate(-15 -165) scale(2.1)', art.stain(clue.is)));
      case 'order': return pic(group(`translate(50 54) scale(${clue.is ? 3.6 : 2.4})`, art.drop(0, 0, 1)) + (clue.is ? '' : dot(50, 50, 42, 'none', 11, '#e0323c') + line('M22 78L78 22', '#e0323c', 11)));
      case 'reach': return pic(door()) .replace('</svg>', clue.not == null ? '</svg>' : `<svg x="42" y="44" width="58" height="56" viewBox="0 -14 120 112">${art.head(clue.not)}</svg></svg>`);
    }
  }
  // What a suspect's card says besides the portrait. At most two of these in a case.
  const CHIP = {
    foot: p => `<i class="chip foot">${svg('-5 0 70 70', sole(D.groupOf(D.FOOT, p.id)))}</i>`,
    room: p => `<i class="chip">🚪${p.room}</i>`,
    kg: p => `<i class="chip">${p.kg} kg</i>`,
    time: p => `<i class="chip">🕓${hhmm(p.time)}</i>`,
  };
  const chips = (clues, p) => clues.map(c => D.KINDS[c.kind].chip).filter(Boolean).map(k => CHIP[k](p)).join('');

  window.DTraces = { lying, icon, chips, sole, tuft, vase, photo, door, watch, ears, keyhole, hhmm, FUR, words, pic };
})();
