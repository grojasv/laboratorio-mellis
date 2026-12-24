// La casa de les Mellis: its five rooms and their furniture, drawn. house.js puts them on the screen and makes them live.
// A piece: [id, up, side, drawing, options]. up and side are its place upright and sideways, [middle, feet, width, height] in % of the room.
//   spot   it holds what the games bring (brings.js)       tap    what it does when it is touched (house.js, TAPS)
//   say    its name, for who cannot see it
// A place: where somebody (a twin, the cat, a monster) can be put with a finger: { id, el: the piece she drops them on, up, side: its
// seats, [x, y] of their feet in % of the room }. y is where they are cut when cut says how much of them is behind the furniture (the table).
// What happens there is in folk.js (ACTS), and with two at once something of two. home: where the twins are when she comes in.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const I = '#3a3a5c', o = (w = 4) => `stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, fill = 'none', w) => `<path d="${d}" fill="${fill}" ${o(w)}/>`, f = (d, fill, op) => `<path d="${d}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
  const r = (x, y, w, h, rx, fill, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${sw === 0 ? '' : o(sw)}/>`;
  const c = (x, y, q, fill, sw) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${fill}" ${sw === 0 ? '' : o(sw)}/>`;
  const svg = (w, h, body, fit = 'xMidYMax meet') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" aria-hidden="true">${body}</svg>`;
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- The living room ----------
  const sofa = svg(240, 120, r(18, 6, 204, 76, 26, '#ff7f9f') + f('M34 12 q86 -6 172 0 q8 2 8 14 h-188 q0 -12 8 -14 z', '#fff', '.28') + p('M120 10 V62', 'none', 3) + r(20, 56, 200, 36, 14, '#ff9db5') + p('M120 58 V90', 'none', 3) +
    r(2, 40, 34, 62, 16, '#f0607f') + r(204, 40, 34, 62, 16, '#f0607f') + r(20, 88, 200, 18, 8, '#e04f70') + p('M34 106 v10 M206 106 v10', 'none', 7) + `<g transform="rotate(-12 60 42)">${r(42, 26, 34, 34, 8, '#ffd23f', 3)}${c(59, 43, 5, '#ff9f1c', 2)}</g><g transform="rotate(10 182 42)">${r(166, 26, 34, 34, 8, '#7fd8f0', 3)}${c(183, 43, 5, '#3a86ff', 2)}</g>`);
  const lamp = svg(70, 180, p('M35 60 V166', 'none', 8) + p('M35 60 V166', 'none', 0).replace(`stroke="${I}" stroke-width="0"`, 'stroke="#c98a4b" stroke-width="3"') + r(12, 162, 46, 12, 6, '#c98a4b') + `<path class="lit" d="M18 8 h34 l14 50 h-62 z" ${o()}/>` + f('M22 12 h10 l-6 42 h-14 z', '#fff', '.4') + p('M50 58 v22', 'none', 2.4) + c(50, 84, 4, '#ff7f9f', 2.4));
  const jukebox = svg(150, 210, p('M12 202 V74 Q12 8 75 8 Q138 8 138 74 V202 Z', '#e5383b') + p('M26 200 V78 Q26 22 75 22 Q124 22 124 78 V200', '#ffd23f') + `<g class="jb-tubes">${['#2ec4b6', '#ff6fb5', '#8f6bff'].map((q, i) => `<path style="--i:${i}" d="M${19 + i * 0} ${190 - i * 38} v-30" stroke="${q}" stroke-width="7" stroke-linecap="round"/><path style="--i:${i}" d="M131 ${190 - i * 38} v-30" stroke="${q}" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>` +
    p('M38 92 V80 Q38 34 75 34 Q112 34 112 80 V92 Z', '#fff3c4') + `<g class="jb-disc">${c(75, 70, 21, '#3a3a5c', 3)}${c(75, 70, 14, 'none', 0).replace('fill="none"', 'fill="none" stroke="#77779c" stroke-width="1.6"')}${c(75, 70, 7, '#ff6fb5', 2)}<path d="M75 52 v7" stroke="#fff" stroke-width="2.4"/></g>` + p('M106 46 L92 66', 'none', 4) +
    r(38, 98, 74, 24, 6, '#fff') + many(4, (i) => r(43 + i * 17, 103, 12, 14, 3, ['#7fd8f0', '#ff9db5', '#8bd450', '#ffb347'][i], 2.4)) + r(38, 130, 74, 60, 8, '#7a2340') + many(5, (i) => `<path class="jb-bar" style="--i:${i}" d="M${49 + i * 13} 184 V146" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>`));
  // ---------- The kitchen ----------
  const fridge = svg(130, 230, p('M22 218 v8 M108 218 v8', 'none', 8) + r(6, 6, 118, 214, 18, '#dff8f3') + f('M14 72 h102 v138 h-102 z', '#fff7d6') + p('M14 112 H116 M14 156 H116', 'none', 2.6) +
    '<text x="36" y="108" font-size="26" text-anchor="middle">🥛</text><text x="70" y="108" font-size="24" text-anchor="middle">🍓</text><text x="100" y="108" font-size="22" text-anchor="middle">🧀</text><text x="40" y="152" font-size="26" text-anchor="middle">🐟</text><text x="88" y="152" font-size="28" text-anchor="middle">🎂</text><text x="64" y="202" font-size="32" text-anchor="middle">🍉</text>' +
    p('M6 24 Q6 6 24 6 H106 Q124 6 124 24 V66 H6 Z', '#9fe3d8') + f('M16 14 h20 v46 h-24 v-40 q0 -6 4 -6 z', '#fff', '.4') + p('M112 26 v24', 'none', 6) + `<g class="fr-door">${p('M6 66 H124 V202 Q124 220 106 220 H24 Q6 220 6 202 Z', '#9fe3d8')}${f('M12 72 h24 v142 h-14 q-10 -2 -10 -12 z', '#fff', '.4')}${p('M112 80 v38', 'none', 6)}</g>`);
  // the pot is a thing of its own: it boils when somebody cooks
  const POT = (fill) => `<g class="pot">${p('M20 40 H4 M120 40 H136', 'none', 9)}${p('M18 30 H122 V74 Q122 94 102 94 H38 Q18 94 18 74 Z', '#ff8fab')}${f('M28 36 h12 v46 q-12 -2 -12 -14 z', '#fff', '.4')}<ellipse class="soup" cx="70" cy="30" rx="52" ry="11" fill="${fill}" ${o(4)}/><g class="boil">${c(50, 28, 5, '#fff', 0)}${c(76, 31, 6.5, '#fff', 0)}${c(96, 27, 4, '#fff', 0)}</g></g>`;
  const stove = svg(180, 190, `<g transform="translate(20 4)">${POT('#ffd98a')}</g>` + r(8, 96, 164, 86, 10, '#fdf6e8') + p('M8 116 H172', 'none', 4) + many(4, (i) => c(32 + i * 39, 106, 5, ['#e5383b', '#ffd23f', '#2ec4b6', '#8f6bff'][i], 2.6)) + r(32, 126, 116, 46, 8, '#4a4668') + f('M40 132 h60 l-22 34 h-38 z', '#fff', '.14') + p('M44 122 H136', 'none', 4) + p('M20 182 v5 M160 182 v5', 'none', 8) + `<g class="fire">${f('M52 98 q6 -12 10 0 q4 -14 9 0 z M86 98 q6 -12 10 0 q4 -14 9 0 z M116 98 q6 -12 10 0 z', '#ff9f1c')}</g>`);
  const cabinet = svg(220, 200, p('M12 22 Q110 -8 208 22 V30 H12 Z', '#a9603c') + r(8, 28, 204, 156, 8, '#c77d4f') + r(20, 40, 180, 96, 6, '#5a2f4a') + f('M24 44 h172 v88 h-172 z', '#8a5074') + p('M20 88 H200', '#c77d4f', 6) + p('M110 40 V136', 'none', 6) + f('M30 46 l24 0 l-30 60 v-52 q0 -8 6 -8 z M124 46 h18 l-20 40 v-34 q0 -6 2 -6 z', '#fff', '.18') + r(20, 144, 84, 32, 6, '#e09a63') + r(116, 144, 84, 32, 6, '#e09a63') + c(62, 160, 5, '#ffd23f', 3) + c(158, 160, 5, '#ffd23f', 3) + '');
  const table = svg(240, 90, p('M40 34 L30 86 M200 34 L210 86', 'none', 11) + `<path d="M40 34 L30 86 M200 34 L210 86" stroke="#e09a63" stroke-width="5" stroke-linecap="round"/>` + r(8, 24, 224, 16, 8, '#e09a63') + f('M50 24 h140 l10 30 l-20 -8 l-20 12 l-20 -12 l-20 12 l-20 -12 l-20 12 l-20 -10 l-18 6 z', '#fff') + p('M50 26 h140 l10 28 l-20 -8 l-20 12 l-20 -12 l-20 12 l-20 -12 l-20 12 l-20 -10 l-18 6 z', 'none', 3) +
    `<text x="78" y="24" font-size="28" text-anchor="middle">🥐</text><text x="120" y="22" font-size="30" text-anchor="middle">🍓</text><text x="164" y="24" font-size="28" text-anchor="middle">🥛</text>`);
  const clock = (d) => { const h = d.getHours() % 12, m = d.getMinutes(), a = (h + m / 60) * 30, b = m * 6; return svg(90, 90, c(45, 45, 38, '#fff') + many(12, (i) => `<path d="M45 13 v${i % 3 ? 4 : 8}" transform="rotate(${i * 30} 45 45)" ${o(i % 3 ? 2.4 : 4)}/>`) + `<path d="M45 47 V27" transform="rotate(${a} 45 45)" ${o(6)}/><path d="M45 47 V19" transform="rotate(${b} 45 45)" stroke="#e5383b" stroke-width="4" stroke-linecap="round"/>` + c(45, 45, 4, '#e5383b', 2)); };
  // ---------- The library ----------
  const board = svg(170, 170, p('M34 140 L20 168 M136 140 L150 168', 'none', 9) + r(6, 10, 158, 132, 8, '#a9603c') + r(16, 20, 138, 112, 4, '#e2b07a') + many(14, (i) => `<circle cx="${26 + (i * 47) % 124}" cy="${30 + (i * 31) % 96}" r="2" fill="#c08a55"/>`));
  const cushion = (q) => svg(120, 40, p('M8 26 Q6 8 60 8 Q114 8 112 26 Q110 38 60 38 Q10 38 8 26 Z', q) + p('M26 22 q34 -8 68 0', 'none', 2.4));
  const rug = (a, b) => svg(300, 60, `<ellipse cx="150" cy="32" rx="144" ry="24" fill="${a}" ${o(3)}/><ellipse cx="150" cy="32" rx="108" ry="16" fill="${b}"/><ellipse cx="150" cy="32" rx="62" ry="8" fill="${a}"/>`, 'none');
  // ---------- The bedroom ----------
  const wardrobe = svg(120, 230, p('M20 208 v16 M100 208 v16', 'none', 9) + p('M6 26 Q60 -8 114 26 V34 H6 Z', '#6f55c4') + r(8, 32, 104, 180, 8, '#8f77e0') + r(16, 42, 88, 160, 6, '#4a3a86') + p('M20 62 H100', 'none', 4) + '<g class="wd-in"></g>' +
    `<g class="wd-l">${r(16, 42, 43, 160, 5, '#a893ec')}${f('M22 48 h8 v146 h-8 z', '#fff', '.25')}${c(52, 124, 4, '#ffd23f', 2.6)}</g><g class="wd-r">${r(61, 42, 43, 160, 5, '#a893ec')}${c(68, 124, 4, '#ffd23f', 2.6)}</g>`);
  const bed = (a, b, e) => svg(130, 150, p('M10 146 V34 Q10 10 65 10 Q120 10 120 34 V146', '#fff0d6') + `<text x="65" y="40" font-size="22" text-anchor="middle">${e}</text>` + r(22, 50, 86, 42, 16, '#fff') + p('M8 84 Q65 72 122 84 V138 H8 Z', a) + f('M12 100 Q65 90 118 100 V110 Q65 100 12 110 Z M12 122 Q65 114 118 122 V130 Q65 122 12 130 Z', b) + p('M12 138 v10 M118 138 v10', 'none', 8));
  const trunk = `<span class="tk-in"></span>${svg(180, 110, r(12, 40, 156, 64, 8, '#d17a3a') + p('M12 62 H168', 'none', 3) + p('M44 40 V104 M136 40 V104', 'none', 3) + f('M44 42 h10 v60 h-10 z M126 42 h10 v60 h-10 z', '#ffd23f') + r(78, 54, 24, 22, 5, '#ffd23f') + c(90, 64, 3.5, I, 0))}<span class="tk-lid">${svg(180, 110, p('M10 42 Q10 6 90 6 Q170 6 170 42 Z', '#e2904f') + f('M44 14 h10 v26 h-10 z M126 14 h10 v26 h-10 z', '#ffd23f') + f('M24 34 q6 -18 44 -20 q-26 6 -32 20 z', '#fff', '.35'))}</span>`;
  // ---------- The garden ----------
  const hills = `<span class="g-hill a"></span><span class="g-hill b"></span>`;
  const fence = svg(400, 50, many(17, (i) => p(`M${4 + i * 24} 48 V14 l8 -9 l8 9 V48 Z`, '#fff', 3)) + p('M0 22 H400 M0 38 H400', 'none', 3), 'none');
  const bed2 = svg(400, 60, p('M6 58 Q0 26 40 24 Q120 14 200 22 Q290 14 360 24 Q400 26 394 58 Z', '#8a5a3b') + f('M16 34 q90 -14 184 -6 q100 -10 184 6 q-90 -4 -184 2 q-100 -6 -184 -2 z', '#b17a52'), 'none');
  const swing = svg(120, 170, p('M14 168 L30 8 M46 168 L30 8 M74 168 L90 8 M106 168 L90 8 M24 8 H96', 'none', 9) + `<g class="g-swing">${p('M46 10 V108 M74 10 V108', 'none', 3)}${r(38, 106, 44, 10, 4, '#ffd23f')}</g>`);
  const seesaw = svg(240, 64, p('M120 26 L146 60 H94 Z', '#ff7f9f') + `<g class="g-see">${r(6, 24, 228, 11, 5, '#ffd23f')}${p('M46 24 v-16 M194 24 v-16', 'none', 7)}${c(120, 29, 5, '#fff', 3)}</g>`);

  // ---------- What waits in a place where there is nothing of hers yet: a thing too, never a gap ----------
  const web = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" class="web"><path d="M0 0 L46 6 M0 0 L36 32 M0 0 L6 46"/><path d="M20 3 Q18 14 15 14 Q12 18 3 20 M36 5 Q32 20 27 25 Q18 30 5 36"/></g>`;
  const glint = (x, y, i) => `<path class="glint" style="--i:${i}" d="M${x} ${y - 9} l2.6 6.4 6.4 2.6 -6.4 2.6 -2.6 6.4 -2.6 -6.4 -6.4 -2.6 6.4 -2.6 z" fill="#fff3a6"/>`;
  const spider = `<g class="spider"><path d="M50 0 V52" stroke="${I}" stroke-width="1.8"/>${p('M38 58 q-10 -8 -14 2 M38 64 q-12 0 -14 10 M62 58 q10 -8 14 2 M62 64 q12 0 14 10', 'none', 2.6)}${c(50, 62, 14, '#8f6bff', 3)}${p('M42 61 q3 4 6 0 M53 61 q3 4 6 0', 'none', 2.2)}${p('M47 69 q3 2.500 6 0', 'none', 2)}<text x="68" y="48" font-size="15" class="z">💤</text></g>`;
  const EMPTY = {
    wall: svg(100, 130, c(50, 6, 4, '#b9764a', 2.4) + p('M50 8 L20 28 M50 8 L80 28', 'none', 2.4) + r(8, 26, 84, 100, 5, '#c98a4b') + r(18, 36, 64, 80, 3, '#fff6e0') + `<g transform="translate(0 36) scale(1 .9)">${spider}</g>`),
    garden: svg(150, 130, p('M14 126 V62 L75 14 L136 62 V126 Z', '#ffb347') + p('M6 66 L75 10 L144 66', 'none', 10) + p('M52 34 Q42 20 48 8 Q58 16 62 26 M98 34 Q108 20 102 8 Q92 16 88 26', '#fff6e0', 3.4) + p('M44 126 V92 Q44 62 75 62 Q106 62 106 92 V126 Z', '#3a2f5c') + web(46, 66, 0.7) + `<text x="75" y="110" font-size="24" text-anchor="middle">🐾</text>`),
    flowers: svg(80, 74, p('M14 26 H66 L58 70 H22 Z', '#e2783f') + r(8, 16, 64, 14, 5, '#f08a4b') + `<ellipse cx="40" cy="17" rx="27" ry="6" fill="#6b4226" ${o(3)}/>` + p('M40 16 q0 -8 -6 -11 M40 14 q1 -6 7 -8', 'none', 2.6)),
    shelf: svg(90, 90, p('M14 86 V20 Q14 8 26 8 Q38 8 38 20 V72 H74 V86 Z', '#ffd23f') + c(26, 24, 6, '#fff', 2.6) + c(26, 24, 2.4, I, 0) + p('M38 30 q14 4 14 22 q0 10 8 10', 'none', 6) + web(40, 10, 0.72)),
    end: svg(90, 90, p('M14 86 V20 Q14 8 26 8 Q38 8 38 20 V72 H74 V86 Z', '#ffd23f') + c(26, 24, 6, '#fff', 2.6) + c(26, 24, 2.4, I, 0) + p('M38 30 q14 4 14 22 q0 10 8 10', 'none', 6)),   // the same one, holding up the few books there are: no cobweb where there is something
    board: svg(120, 90, p('M24 22 Q60 60 96 24 Q70 74 34 66', 'none', 0).replace(`stroke="${I}" stroke-width="0"`, 'stroke="#e5383b" stroke-width="3"') + c(24, 22, 6, '#e5383b', 2.6) + c(96, 24, 6, '#3a86ff', 2.6) + `<g transform="rotate(-14 56 56)">${p('M66 62 L84 82', 'none', 9)}${c(54, 50, 17, '#dff4ff', 5)}${p('M46 46 q4 -7 11 -6', 'none', 2.6)}</g>`),
    cabinet: svg(180, 96, web(2, 2, 1.1) + `<g transform="translate(180 0) scale(-1 1)">${web(2, 2, 0.9)}</g>` + `<g transform="translate(66 6) scale(.8)">${spider}</g>` + glint(36, 70, 0) + glint(140, 58, 1) + glint(116, 82, 2)),
  };
  // the five rooms on the bar, small and without words
  const ico = (body) => svg(48, 44, body, 'xMidYMid meet');
  const ICONS = {
    garden: ico(p('M24 42 V26', 'none', 6) + p('M24 30 Q6 32 8 19 Q10 9 18 11 Q24 -1 32 9 Q42 10 40 20 Q40 31 24 30 Z', '#6ccf6a', 3) + c(17, 20, 2.6, '#ff5f7e', 0) + c(30, 17, 2.6, '#ff5f7e', 0)),
    living: ico(r(9, 7, 30, 22, 8, '#ff7f9f', 3) + r(3, 18, 10, 18, 5, '#f0607f', 3) + r(35, 18, 10, 18, 5, '#f0607f', 3) + r(9, 24, 30, 12, 4, '#ff9db5', 3) + p('M10 37 v4 M38 37 v4', 'none', 4)),
    kitchen: ico(p('M8 20 H3 M40 20 H45', 'none', 4) + p('M8 17 H40 V32 Q40 41 31 41 H17 Q8 41 8 32 Z', '#ff8fab', 3) + p('M16 11 q-4 -4 0 -8 M25 11 q-4 -4 0 -8 M34 11 q-4 -4 0 -8', 'none', 2.6) + f('M13 21 h5 v13 q-5 -1 -5 -6 z', '#fff', '.5')),
    library: ico(p('M24 11 Q14 4 4 8 V36 Q14 32 24 39 Q34 32 44 36 V8 Q34 4 24 11 Z', '#fffdf5', 3) + p('M24 11 V39', 'none', 3) + p('M10 15 q5 -1 9 2 M10 22 q5 -1 9 2 M38 15 q-5 -1 -9 2 M38 22 q-5 -1 -9 2', 'none', 2)),
    bedroom: ico(p('M4 40 V10', 'none', 5) + r(4, 23, 40, 12, 4, '#8f77e0', 3) + r(8, 16, 14, 9, 4, '#fff', 3) + p('M44 34 V40', 'none', 5) + f('M35 3 a8 8 0 1 0 8 10 a7 7 0 0 1 -8 -10 z', '#ffd23f')),
  };

  // ---------- The hats of the wardrobe, on a head whose top is at (0, 0) and 76 wide (the same order as games/hat) ----------
  const HATS = [
    p('M-26 4 L-30 -44 Q0 -54 30 -44 L26 4 Z', '#3f3d66') + f('M-27 -10 H27 L26 2 H-26 Z', '#e5383b') + p('M-46 6 Q0 -8 46 6 Q0 22 -46 6 Z', '#3f3d66'),
    p('M-60 8 Q-30 -8 0 -8 Q30 -8 60 8 Q0 26 -60 8 Z', '#ffd98a') + p('M-30 2 Q-30 -34 0 -34 Q30 -34 30 2 Q0 12 -30 2 Z', '#ffe6ae') + p('M-30 0 Q0 12 30 0', 'none', 9) + `<path d="M-30 0 Q0 12 30 0" fill="none" stroke="#ff6fb5" stroke-width="5"/>` + c(26, -2, 7, '#ff6fb5', 3),
    p('M-38 8 Q-38 -34 0 -34 Q38 -34 38 8 Z', '#3a86ff') + p('M18 2 Q62 0 66 14 Q40 18 18 10 Z', '#1f5fd0') + c(0, -34, 4, '#ffd23f', 3),
    p('M-42 8 Q-42 -36 0 -36 Q42 -36 42 8 Z', '#f4f6fb') + p('M-46 8 H46', 'none', 9) + `<path d="M-46 8 H46" stroke="#e5383b" stroke-width="4.500" stroke-linecap="round"/>` + f('M-5 -28 h10 v9 h9 v10 h-9 v9 h-10 v-9 h-9 v-10 h9 z', '#e5383b'),
    p('M-30 -14 V6 Q0 18 30 6 V-14 Z', '#3f3d66') + p('M0 -40 L58 -18 L0 2 L-58 -18 Z', '#54518a') + p('M0 -18 L40 -10 V10', 'none', 3) + p('M36 8 h8 l3 14 h-14 z', '#ffd23f', 3),
    p('M-66 -4 Q-46 14 0 10 Q46 14 66 -4 Q50 28 0 26 Q-50 28 -66 -4 Z', '#b5713d') + p('M-32 10 Q-34 -40 -14 -36 Q0 -26 14 -36 Q34 -40 32 10 Q0 18 -32 10 Z', '#c98550') + p('M-32 6 Q0 16 32 6', 'none', 7),
    p('M-26 8 L0 -62 L26 8 Q0 18 -26 8 Z', '#ff6fb5') + f('M-19 -8 L15 -20 L19 -8 L-22 6 Z M-9 -34 L6 -42 L9 -32 L-14 -20 Z', '#ffd23f') + c(0, -62, 8, '#2ec4b6', 3),
    p('M-56 10 Q0 -10 56 10 Q0 28 -56 10 Z', '#54518a') + p('M-30 6 Q-16 -30 -8 -52 Q8 -70 28 -58 Q12 -52 16 -36 Q22 -12 30 6 Q0 18 -30 6 Z', '#6a5fb8') + p('M-28 0 Q0 12 28 0', 'none', 10) + r(-7, 0, 14, 11, 2, '#ffd23f', 3),
    p('M-28 8 V-14 Q-52 -22 -38 -42 Q-26 -58 -10 -46 Q4 -64 18 -48 Q42 -56 42 -34 Q44 -18 28 -14 V8 Q0 16 -28 8 Z', '#fff') + p('M-28 -8 Q0 0 28 -8 M-10 -20 v8 M10 -20 v8', 'none', 3),
    p('M-34 12 Q-46 -62 0 -62 Q46 -62 34 12 Q0 22 -34 12 Z', '#3f3d66') + f('M-24 -34 Q-18 -52 -4 -54 Q-16 -40 -16 -20 Z', '#fff', '.25') + p('M-32 14 Q0 32 32 14', 'none', 3) + c(22, -40, 6, '#e5383b', 3),
    p('M-36 4 Q-28 -46 14 -48 Q50 -44 54 -10 Q36 -24 34 4 Z', '#e5383b') + c(54, -6, 10, '#fff', 3) + p('M-40 12 Q-46 -4 -32 -4 Q0 -14 32 -4 Q46 -4 40 12 Q0 20 -40 12 Z', '#fff'),
    p('M-34 10 L-42 -34 L-18 -14 L0 -46 L18 -14 L42 -34 L34 10 Q0 20 -34 10 Z', '#ffd23f') + c(0, -4, 6, '#e5383b', 3) + c(-20, -2, 4, '#3a86ff', 2.4) + c(20, -2, 4, '#2ec4b6', 2.4) + c(0, -48, 5, '#ff6fb5', 2.4),
  ];

  // [middle, feet, width, height] upright; sideways
  window.HouseRooms = {
    clock, HATS, EMPTY, ICONS, POT: (fill) => `<svg viewBox="0 0 140 100" aria-hidden="true">${POT(fill)}</svg>`, hat: (i) => `<svg viewBox="-72 -76 144 108" aria-hidden="true">${HATS[i] || ''}</svg>`,
    rooms: [
      { id: 'garden', name: L('El jardí', 'El jardín', 'The garden'), out: true, floor2: { up: [56, 92], side: [66, 96] }, home: [['seesaw', 0], ['seesaw', 1]],
        things: [['hills', [50, 100, 100, 100], [50, 100, 100, 100], hills], ['fence', [50, 38, 104, 9], [50, 47, 104, 14], fence],
          ['tree', [86, 40, 34, 36], [93, 62, 18, 52], '', { tap: 'tree', say: L("L'arbre", 'El árbol', 'The tree') }], ['deco', [94, 56, 15, 13], [97, 80, 10, 28], ''],
          ['garden', [50, 62, 34, 22], [21, 74, 18, 42], '', { spot: 'garden' }], ['swing', [16, 84, 32, 40], [49, 82, 16, 62], swing, { tap: 'swing', say: L('El gronxador', 'El columpio', 'The swing') }],
          ['flowers', [50, 99, 98, 14], [28, 99, 54, 25], bed2, { spot: 'flowers' }], ['seesaw', [66, 85, 56, 12], [79, 96, 34, 18], seesaw, { tap: 'seesaw', say: L('El balancí', 'El balancín', 'The seesaw') }]],
        // where up to five of her monsters stand
        herd: { up: [[12, 47], [36, 42], [60, 46], [48, 59], [82, 60]], side: [[9, 72], [23, 60], [36, 74], [63, 58], [76, 66]] },
        places: [{ id: 'swing', el: 'swing', up: [[16, 74], [40, 84]], side: [[49, 66], [61, 84]] }, { id: 'seesaw', el: 'seesaw', up: [[45, 79], [87, 79]], side: [[66, 86], [92, 86]] }] },
      { id: 'living', name: L('La sala', 'El salón', 'The living room'), floor2: { up: [80, 98], side: [90, 99] }, home: [['sofa', 0], ['sofa', 1]], wall: ['#ffd9b0', '#ffe6c9'], floor: ['#d99a62', '#c98850'],
        things: [['rug', [44, 99, 86, 10], [42, 100, 60, 16], rug('#7fd8f0', '#fff3c4')], ['window', [85, 27, 22, 20], [78, 40, 16, 30], '', { window: true }], ['lamp', [7, 83, 15, 33], [9, 92, 10, 56], lamp, { tap: 'lamp', say: L('El llum', 'La lámpara', 'The lamp') }],
          ['sofa', [38, 91, 64, 24], [40, 96, 44, 44], sofa, { tap: 'sofa', say: L('El sofà', 'El sofá', 'The sofa') }], ['deco', [66, 99, 20, 13], [70, 98, 10, 30], ''], ['wall', [37.5, 52, 65, 47], [36.5, 40, 64, 34], '', { spot: 'wall' }], ['jukebox', [83, 80, 34, 46], [90, 96, 19, 70], jukebox, { spot: 'jukebox' }]],
        places: [{ id: 'sofa', el: 'sofa', up: [[27, 88], [49, 88]], side: [[33, 93], [47, 93]] }, { id: 'jukebox', el: 'jukebox', up: [[70, 95], [90, 97]], side: [[72, 97], [82, 99]] }, { id: 'lamp', el: 'lamp', up: [[14, 96]], side: [[15, 98]] }] },
      { id: 'kitchen', name: L('La cuina', 'La cocina', 'The kitchen'), floor2: { up: [80, 98], side: [92, 99] }, home: [['table', 0], ['table', 1]], wall: ['#c9f0df', '#dcf7ea'], floor: ['#f3e3c2', '#e6cfa3'], tiles: true,
        things: [['clock', [51, 17, 14, 12], [69, 30, 9, 18], '', { tap: 'clock', say: L('El rellotge', 'El reloj', 'The clock') }], ['window', [81, 21, 30, 17], [88, 42, 18, 30], '', { window: true }], ['cabinet', [71, 47, 54, 23], [36, 47, 27, 42], cabinet, { spot: 'cabinet' }],
          ['fridge', [21, 77, 36, 56], [11, 95, 19, 74], fridge, { spot: 'fridge' }], ['stove', [73, 80, 46, 31], [37, 96, 22, 46], stove, { tap: 'stove', say: L("L'olla", 'La olla', 'The pot') }], ['table', [36, 99, 62, 15], [72, 99, 32, 25], table, { tap: 'table', say: L('La taula', 'La mesa', 'The table') }]],
        places: [{ id: 'table', el: 'table', cut: 0.34, up: [[20, 88.5], [52, 88.5]], side: [[63, 84], [81, 84]] }, { id: 'stove', el: 'stove', up: [[90, 97]], side: [[51, 98]] }, { id: 'fridge', el: 'fridge', up: [[38, 84]], side: [[24, 98]] }] },
      { id: 'library', name: L('El racó dels llibres', 'El rincón de los libros', 'The book corner'), floor2: { up: [80, 98], side: [90, 99] }, home: [['read', 0], ['read', 1]], wall: ['#bfe0f7', '#d6ecfb'], floor: ['#c98f63', '#b87d51'],
        things: [['rug', [68, 99, 62, 9], [85, 100, 30, 14], rug('#ff9db5', '#fff3c4')], ['cushion1', [58, 97, 28, 7], [78, 99, 14, 13], cushion('#8bd450')], ['cushion2', [84, 97, 28, 7], [92, 99, 14, 13], cushion('#ffb347')],
          ['case', [50, 58, 97, 56], [35, 95, 68, 88], ''], ['board', [22, 94, 42, 31], [85, 46, 23, 40], board, { spot: 'board' }]],
        places: [{ id: 'read', el: 'rug', up: [[58, 94], [84, 94]], side: [[78, 95], [92, 95]] }, { id: 'board', el: 'board', up: [[37, 97]], side: [[72, 99]] }] },
      { id: 'bedroom', name: L("L'habitació", 'La habitación', 'The bedroom'), floor2: { up: [80, 98], side: [90, 99] }, home: [['bed1', 0], ['bed2', 0]], wall: ['#d9ccff', '#e6dcff'], floor: ['#e8b98a', '#d8a573'], stars: true,
        things: [['window', [67, 24, 38, 20], [46, 38, 18, 30], '', { window: true }], ['wardrobe', [16, 74, 32, 68], [10, 94, 18, 76], wardrobe, { spot: 'hats' }], ['bed1', [51, 74, 32, 32], [34, 94, 23, 50], bed('#ff9db5', '#ff7f9f', '⭐'), { tap: 'bed', say: L('Un llit', 'Una cama', 'A bed') }],
          ['bed2', [83, 74, 32, 32], [58, 94, 23, 50], bed('#7fd8f0', '#4fb8dd', '🌙'), { tap: 'bed', say: L('Un llit', 'Una cama', 'A bed') }], ['rug', [50, 99, 90, 9], [60, 100, 60, 10], rug('#c9b6ff', '#fff3c4')], ['trunk', [50, 97, 50, 20], [85, 96, 26, 42], trunk, { spot: 'trunk' }]],
        places: [{ id: 'bed1', el: 'bed1', up: [[51, 65]], side: [[34, 80]] }, { id: 'bed2', el: 'bed2', up: [[83, 65]], side: [[58, 80]] }, { id: 'wardrobe', el: 'wardrobe', up: [[30, 88]], side: [[21, 98]] }, { id: 'trunk', el: 'trunk', cut: 0.42, up: [[50, 85.5]], side: [[85, 71]] }] },
    ],
  };
})();
