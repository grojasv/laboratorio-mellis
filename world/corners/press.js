// El taller de na Tinta: the corner of La impremta boja on the island (docs/WORLD.md). The twelve helpers of Tinta's press: each one
// changes in its own way whoever comes out of the paper. The workshop where they do it is in press-scene.js.
(function () {
  const W = window.Mellis.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const I = '#3a3a5c', cream = '#fff6dc', pink = '#ff6fb5', teal = '#2ec4b6', sun = '#ffd23f', blue = '#3a9bff', red = '#f0483e', purple = '#7a5be0', mint = '#7ddc8c', steel = '#cfd8ea';
  // ---------- Drawing ----------
  const p = (d, c = 'none', w = 4, s = I) => `<path d="${d}" fill="${c}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const e = (x, y, rx, ry, c, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${w ? ` stroke="${I}" stroke-width="${w}"` : ''}/>`;
  const r = (x, y, w, h, c, rx = 4, b = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"${b ? ` stroke="${I}" stroke-width="${b}"` : ''}/>`;
  const g = (v, x = 0, y = 0, k = 1, a = 0) => `<g transform="translate(${x} ${y})${a ? ` rotate(${a})` : ''}${k !== 1 ? ` scale(${k})` : ''}">${v}</g>`;
  const flip = (v, x = 100) => `<g transform="translate(${x} 0) scale(-1 1)">${v}</g>`;
  const svg = (v) => `<svg viewBox="0 0 100 100"><g stroke-linecap="round" stroke-linejoin="round">${v}</g></svg>`;
  const eyes = (x, y, gap = 10, k = 5.6) => [-1, 1].map((s) => e(x + s * gap, y, k, k * 1.18, '#fff', 2.6) + e(x + s * gap + k * 0.18, y + k * 0.16, k * 0.5, k * 0.6, I, 0) + e(x + s * gap + k * 0.42, y - k * 0.28, k * 0.2, k * 0.2, '#fff', 0)).join('');
  // calm as it arrives, laughing once it knows its trick
  const mouth = (x, y, lv, k = 1) => (lv > 1 ? p(`M${x - 7 * k} ${y - 1} q${7 * k} ${11 * k} ${14 * k} 0 z`, '#7a2340', 2.6) : p(`M${x - 5 * k} ${y} q${5 * k} ${5 * k} ${10 * k} 0`, 'none', 3));
  const blush = (x, y, gap) => [-1, 1].map((s) => e(x + s * gap, y, 3.8, 2.8, '#ff8fbd', 0)).join('');
  const face = (x, y, lv, gap = 10, k = 5.6) => eyes(x, y, gap, k) + mouth(x, y + k * 2, lv, k / 5.6) + blush(x, y + k * 1.5, gap + k * 1.4);
  const feet = (a, b, c, y = 95) => e(a, y, 8, 4.4, c, 3.4) + e(b, y, 8, 4.4, c, 3.4);
  const spark = (x, y, k, c) => p(`M${x} ${y - k} q${k * 0.2} ${k * 0.8} ${k} ${k} q-${k * 0.8} ${k * 0.2} -${k} ${k} q-${k * 0.2} -${k * 0.8} -${k} -${k} q${k * 0.8} -${k * 0.2} ${k} -${k}`, c, 0);

  const DRAW = {
    // the bellows: round cheeks and a brass nose
    pump: (lv) => p('M72 34 L96 14 L99 30 L78 48 z', sun) + (lv > 1 ? p('M88 7 q4 -7 9 -4 M97 38 q4 3 2 8', 'none', 3.4, '#8fb8e8') : '')
      + feet(32, 60, '#a5542e') + p('M12 34 q-9 22 4 44 M6 40 q-6 16 2 32', 'none', 4)
      + e(46, 56, 36, 35, red) + p('M20 38 q-8 18 2 38 M30 31 q-10 26 2 52', 'none', 3.4, '#a82a2a') + p('M58 24 q16 8 20 22', 'none', 5, '#ffa79b')
      + e(47, 58, 25, 24, '#ff8d7e', 0) + eyes(47, 50, 11, 6.4) + e(28, 63, 6.4, 5.4, '#ffc3b4', 0) + e(66, 63, 6.4, 5.4, '#ffc3b4', 0) + e(47, 69, lv > 1 ? 6 : 4, lv > 1 ? 7 : 4.4, '#7a2340', 2.8),
    // the copier: out comes another one like it
    copy: (lv) => p('M16 40 L10 14 L74 8 L84 38 z', '#a9b6d6') + p('M22 36 L18 19 L69 14 L76 34 z', lv > 1 ? '#d6ffb0' : '#e8eef9', 0)
      + r(14, 38, 72, 50, '#5d7fd6', 9) + r(20, 38, 60, 8, lv > 1 ? '#a8ff6a' : '#dfe7ff', 2, 3) + face(50, 60, lv, 12, 6.6)
      + (lv > 1 ? g(r(0, 0, 32, 24, '#fff', 2, 3) + g(eyes(16, 9, 5, 3.2) + p('M12 16 q4 4 8 0', 'none', 2.4)), 64, 72, 1, 8) : r(66, 76, 24, 7, '#fff', 1, 3)) + r(20, 86, 12, 11, I, 3, 0) + r(50, 86, 12, 11, I, 3, 0),
    // the hourglass, always falling over
    flip: (lv) => r(20, 84, 60, 12, '#b9773f', 5) + r(20, 4, 60, 12, '#b9773f', 5) + p('M27 16 h46 q2 24 -17 34 q19 10 17 34 h-46 q-2 -24 17 -34 q-19 -10 -17 -34', '#e2f6ff')
      + p('M31 78 q19 -20 38 0 l0 5 h-38 z', pink, 0) + p('M34 32 q16 6 32 0 q-3 10 -14 16 h-4 q-11 -6 -14 -16', pink, 0) + (lv > 1 ? p('M50 48 V70', 'none', 3.4, pink) : '') + face(50, 25, lv, 9, 5.2)
      + p('M27 16 v68 M73 16 v68', 'none', 4.4, '#8a5a34') + (lv > 1 ? p('M8 38 q-6 14 2 26 l-7 -1 M10 64 l2 -7 M92 62 q6 -14 -2 -26 l7 1 M90 36 l-2 7', 'none', 3.6, purple) : ''),
    // the paint roller
    roller: (lv) => p('M88 26 h6 v24 h-44 v14', 'none', 9) + p('M88 26 h6 v24 h-44 v14', 'none', 3.6, steel) + feet(41, 59, red) + r(41, 60, 18, 34, sun, 7)
      + r(8, 6, 80, 38, pink, 13) + (lv > 1 ? ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3fd07a', '#3aa8ff'].map((c, i) => p(`M${17 + i * 14.4} 42 v${[8, 17, 10, 6, 12][i]}`, 'none', 10) + p(`M${17 + i * 14.4} 40 v${[10, 19, 12, 8, 14][i]}`, 'none', 5.4, c)).join('') : p('M22 43 v7 M66 43 v10', 'none', 8) + p('M22 41 v9 M66 41 v12', 'none', 4, pink))
      + p('M18 13 h52', 'none', 4.6, '#ffc4e0') + face(48, 24, lv, 13, 6.2),
    // the little engine, goggles on
    motor: (lv) => (lv > 1 ? e(9, 40, 7, 6, '#fff', 3) + e(17, 28, 5, 4.4, '#fff', 3) : '') + p('M24 62 h-14 v-10 M24 74 h-18 v-8', 'none', 9) + p('M24 62 h-14 v-10 M24 74 h-18 v-8', 'none', 3.6, steel)
      + p('M22 80 q-4 -44 30 -46 h16 q26 4 24 46 z', red) + r(46, 18, 22, 17, steel, 3) + p('M50 24 h14 M50 29 h14', 'none', 2.6) + p('M70 38 q12 5 14 18', 'none', 5, '#ff9c8d')
      + e(34, 84, 13, 13, I, 0) + e(34, 84, 6, 6, sun, 0) + e(78, 84, 13, 13, I, 0) + e(78, 84, 6, 6, sun, 0) + p('M24 53 H92', 'none', 6) + e(48, 54, 11, 11, '#e2f6ff', 4.4) + e(73, 54, 11, 11, '#e2f6ff', 4.4) + e(50, 55, 4.6, 5.4, I, 0) + e(75, 55, 4.6, 5.4, I, 0) + mouth(61, 70, lv, 1),
    // the mixing jar: two inks that will not agree
    mixer: (lv) => p('M30 60 L22 14 h56 L70 60 z', '#e2f6ff') + p(`M28 ${lv > 1 ? 26 : 38} q11 -8 22 0 v34 h-18 z`, teal, 0) + p(`M50 ${lv > 1 ? 26 : 38} q12 8 ${lv > 1 ? 24 : 22} 0 L69 60 h-19 z`, '#ff9f1c', 0) + p(`M50 ${lv > 1 ? 24 : 36} q-12 10 0 18 q12 8 0 18`, 'none', 4, '#fff') + p('M30 60 L22 14 h56 L70 60 z') + p('M78 20 q18 0 14 17 q-3 12 -18 12', 'none', 5)
      + r(18, 7, 64, 10, purple, 5) + e(50, 5, 7, 5, sun, 3.4) + p('M24 60 h52 l8 32 h-68 z', purple) + feet(32, 68, I, 94) + face(50, 71, lv, 12, 6),
    // the stamp on a spring
    stamp: (lv) => p(lv > 1 ? 'M34 62 l32 5 l-32 7 l32 7 l-32 7 l32 4' : 'M36 70 l28 5 l-28 6 l28 6 l-28 5', 'none', 8) + p(lv > 1 ? 'M34 62 l32 5 l-32 7 l32 7 l-32 7 l32 4' : 'M36 70 l28 5 l-28 6 l28 6 l-28 5', 'none', 3, steel) + r(26, 91, 48, 7, pink, 3, 3.6)
      + g(p('M42 34 h16 l5 18 h-26 z', '#d99a56') + e(50, 21, 22, 18, '#e8b06a') + p('M37 13 q6 -7 15 -6', 'none', 4, '#ffdca6') + r(17, 50, 66, 15, '#c47a3c', 5) + r(21, 62, 58, 8, pink, 2, 3.6) + face(50, 20, lv, 9, 5.4), 0, lv > 1 ? -2 : 2),
    // the paper crane
    plane: (lv) => p('M44 82 v12 M58 82 v12', 'none', 4) + p('M40 95 h9 M54 95 h9', 'none', 4) + p('M66 60 L98 30 L84 74 z', '#7db4ff') + p(lv > 1 ? 'M36 60 L22 4 L66 46 z' : 'M36 60 L46 8 L68 50 z', '#a9cfff') + p(lv > 1 ? 'M44 58 L78 2 L74 60 z' : 'M44 58 L74 12 L74 60 z', '#5b98f2')
      + p('M22 60 L78 56 L62 86 L40 86 z', blue) + p('M22 60 L78 56 L50 72 z', '#8fc3ff', 3) + p('M34 74 L20 26 L4 34 L20 38 L26 76 z', '#a9cfff') + p('M20 26 L4 34 L20 38 z', sun, 3.4) + e(20, 33, 0, 0, I, 0) + eyes(48, 68, 9, 5.4) + mouth(48, 78, lv, 0.8),
    // the scissors, on tiptoe
    scissors: (lv) => p(lv > 1 ? 'M52 48 L22 98 L16 84 L43 42 z' : 'M53 48 L36 98 L29 86 L44 42 z', steel) + p(lv > 1 ? 'M48 48 L78 98 L84 84 L57 42 z' : 'M47 48 L64 98 L71 86 L56 42 z', '#eef3fb') + p('M42 46 L34 34 M58 46 L66 34', 'none', 13) + p('M42 46 L34 34 M58 46 L66 34', 'none', 6, red)
      + e(27, 23, 19, 18, red) + e(73, 23, 19, 18, red) + e(27, 23, 11, 10.4, '#fff', 3.4) + e(73, 23, 11, 10.4, '#fff', 3.4) + e(30, 25, 5, 6, I, 0) + e(70, 25, 5, 6, I, 0) + e(32, 22, 2, 2, '#fff', 0) + e(72, 22, 2, 2, '#fff', 0) + e(50, 50, 7, 7, sun, 3.4) + (lv > 1 ? p('M43 33 q7 9 14 0 z', '#7a2340', 2.6) : p('M45 34 q5 4 10 0', 'none', 3)),
    // the glue pot, sticky to the feet
    glue: (lv) => p('M8 96 q-6 -10 10 -11 h64 q17 1 10 11 z', '#fff3b8') + p('M42 24 L46 4 h8 L58 24 z', '#ff9f1c') + (lv > 1 ? p('M50 4 q-14 2 -16 14 q0 6 -5 8', 'none', 8) + p('M50 4 q-14 2 -16 14 q0 6 -5 8', 'none', 3.6, '#fff3b8') : '')
      + p('M30 24 h40 q14 6 14 22 v44 h-68 v-44 q0 -16 14 -22 z', mint) + p('M16 50 q8 10 16 1 q8 14 18 2 q9 12 17 0 q8 8 17 -2 v-6 q-2 -14 -14 -20 h-40 q-13 5 -14 19 z', '#fff3b8', 3.4) + face(50, 68, lv, 12, 6.4)
      + (lv > 1 ? g(e(0, 0, 9, 9, steel, 3) + e(0, 0, 3, 3, I, 0), 82, 36) + g(r(-7, -7, 14, 14, pink, 2, 3), 17, 78, 1, -18) : ''),
    // three type blocks, one on the other
    letters: (lv) => feet(34, 64, I, 95) + g(r(-22, 0, 44, 32, teal, 6) + face(0, 13, lv, 10, 5.6), 50, 62) + g(r(-19, 0, 38, 30, sun, 6) + p('M-6 7 v16 M-6 7 h6 q6 1 5 5 q-1 3 -5 3 h-6 M0 15 q8 1 7 5 q-1 3 -7 3 h-6', 'none', 3.8), lv > 1 ? 55 : 51, 33, 1, lv > 1 ? 7 : 2) + g(r(-17, 0, 34, 29, pink, 6) + p('M-8 22 L0 6 L8 22 M-5 16 h10', 'none', 3.8), lv > 1 ? 44 : 49, 5, 1, lv > 1 ? -11 : -3),
    // the gramophone that only plays backwards
    rewind: (lv) => p('M60 62 q12 -10 4 -26', 'none', 9) + p('M60 62 q12 -10 4 -26', 'none', 4, sun) + p('M66 40 Q40 44 12 50 Q-2 24 16 2 Q40 22 70 28 z', '#ffb13d') + e(14, 26, 10, 24, '#7a2340') + p('M30 18 q14 9 30 13', 'none', 4, '#ffe2a0')
      + r(18, 62, 64, 30, '#c0573c', 7) + e(50, 61, 26, 6, I, 0) + e(50, 60, 8, 2.4, pink, 0) + face(50, 74, lv, 12, 5.8) + feet(30, 70, '#7a3522') + (lv > 1 ? p('M92 62 a11 11 0 1 0 3 12 M92 62 l1 -9 M92 62 l-9 -1', 'none', 4, purple) : ''),
  };
  // In the order they arrive: the loudest changes first
  const WHO = [
    ['pump', L('Na Manxa', 'Fuelle', 'Puffy')], ['copy', L('En Repetit', 'Repetido', 'Ditto')], ['flip', L('En Capgirell', 'Voltereta', 'Topsy')], ['roller', L('En Corró', 'Rodillo', 'Rolly')],
    ['motor', L('En Motoret', 'Motorín', 'Zoomy')], ['mixer', L('Na Mescla', 'Mezclita', 'Mixie')], ['stamp', L('En Segell', 'Sellito', 'Stampy')], ['plane', L('En Plec', 'Pliegue', 'Foldy')],
    ['scissors', L('Na Tisora', 'Tijerita', 'Snippy')], ['glue', L('Na Cola', 'Pegote', 'Gluey')], ['letters', L("N'Abecé", 'Abecé', 'Abbie Cee')], ['rewind', L('En Revés', 'Revés', 'Rewind')],
  ];
  // ---------- What each one does when it is touched: in its place, quick, never far from it ----------
  const N = W.note, still = { transform: 'none' };
  const act = (frames, ms, sound, at = '50% 100%') => (el) => {
    if (sound) sound(el);
    if (window.Mellis.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 300));
    el.style.transformOrigin = at;
    return new Promise((ok) => { const a = el.animate(frames, { duration: ms, easing: 'ease-in-out' }); a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 200); });
  };
  const f = (...list) => [still, ...list.map((t) => ({ transform: t })), still];
  const TRICK = {
    pump: act(f('scale(1.1, .8)', 'scale(1.34, 1.3)', 'scale(1.34, 1.3) rotate(3deg)', 'scale(.84, .94)', 'scale(1.05)'), 1100, () => { N(180, 0, 0.4, 'sine', 0.2, 420); N(420, 0.5, 0.5, 'sawtooth', 0.05, 110); }),
    copy: act(f('translateX(-14%)', 'translateX(14%)', 'translateX(-12%)', 'translateX(10%)'), 700, () => [0, 1, 2, 3].forEach((i) => N(660, i * 0.13, 0.08, 'square', 0.06))),
    flip: act(f('translateY(-14%) rotate(90deg)', 'translateY(-14%) rotate(180deg)', 'rotate(180deg)', 'translateY(-14%) rotate(270deg)', 'rotate(360deg)'), 1300, () => { N(700, 0, 0.4, 'sine', 0.14, 200); N(200, 0.7, 0.4, 'sine', 0.14, 760); }, '50% 50%'),
    roller: act(f('translateX(-24%) rotate(-10deg)', 'translateX(24%) rotate(10deg)', 'translateX(-16%) rotate(-8deg)', 'translateX(10%) rotate(5deg)'), 1100, () => [262, 330, 392, 523].forEach((x, i) => N(x, i * 0.16, 0.24, 'triangle', 0.15))),
    motor: act(f('translateX(-6%) rotate(-3deg)', 'translateX(5%) rotate(3deg)', 'translateX(-6%) rotate(-10deg)', 'translateX(30%) rotate(-12deg)', 'translateX(-8%)'), 900, () => { N(70, 0, 0.8, 'sawtooth', 0.08, 220); N(900, 0.62, 0.12, 'square', 0.05); N(900, 0.78, 0.18, 'square', 0.05); }),
    mixer: act(f('rotate(9deg) scale(1.05, .95)', 'rotate(-9deg)', 'rotate(9deg)', 'rotate(-9deg)', 'rotate(7deg)', 'scale(.94, 1.12)'), 1000, () => [0, 1, 2, 3, 4, 5].forEach((i) => N(240 + (i % 2) * 90, i * 0.13, 0.15, 'triangle', 0.12, 330))),
    stamp: act(f('scale(1.2, .7)', 'translateY(-34%) scale(.92, 1.14)', 'scale(1.2, .72)', 'translateY(-18%)', 'scale(1.08, .88)'), 900, () => { N(240, 0, 0.3, 'sine', 0.18, 620); N(110, 0.42, 0.2, 'triangle', 0.3, 60); }),
    plane: act(f('translateY(-20%) rotate(-10deg)', 'translate(-14%, -30%) rotate(-18deg)', 'translate(14%, -30%) rotate(14deg)', 'translateY(-10%)'), 1200, () => { N(500, 0, 0.5, 'sine', 0.12, 1200); N(1200, 0.55, 0.5, 'sine', 0.1, 480); }),
    scissors: act(f('scale(.84, 1.08)', 'scale(1.18, .92)', 'scale(.84, 1.08)', 'scale(1.18, .92)', 'scale(.94, 1.03)'), 800, () => [0, 1].forEach((i) => { N(1900, i * 0.26, 0.05, 'square', 0.06); N(1300, 0.09 + i * 0.26, 0.07, 'square', 0.06); })),
    glue: act(f('scale(.9, 1.22)', 'scale(1.16, .84)', 'scale(.92, 1.16)', 'scale(1.06, .94)'), 1000, () => { N(150, 0, 0.45, 'sine', 0.2, 340); N(620, 0.46, 0.12, 'sine', 0.2, 190); }),
    letters: act(f('rotate(-9deg)', 'rotate(10deg)', 'rotate(-10deg)', 'rotate(6deg)', 'scale(1.06, .92)'), 1000, () => [523, 587, 659].forEach((x, i) => N(x, i * 0.2, 0.18, 'square', 0.06))),
    rewind: act(f('rotate(-6deg) scale(1.08)', 'rotate(-20deg)', 'rotate(6deg) scale(1.06)', 'rotate(-8deg)'), 1000, () => [784, 659, 523, 392].forEach((x, i) => N(x * 1.6, i * 0.16, 0.18, 'triangle', 0.12, x))),
  };

  // ---------- The workshop from outside: a press with a face that becomes a house, and sticks its tongue out ----------
  const O = `stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const gear = (x, y, k, c) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<rect x="${-k * 0.2}" y="${-k * 1.28}" width="${k * 0.4}" height="${k * 0.5}" rx="2" fill="${c}" ${O} transform="rotate(${i * 45})"/>`).join('')}<circle r="${k}" fill="${c}" ${O}/><circle r="${k * 0.36}" fill="#fff" ${O}/></g>`;
  const eye = (x, y, k) => `<circle cx="${x}" cy="${y}" r="${k}" fill="#fff" ${O}/><circle cx="${x + k * 0.2}" cy="${y + k * 0.25}" r="${k * 0.5}" fill="${I}"/><circle cx="${x + k * 0.38}" cy="${y}" r="${k * 0.18}" fill="#fff"/>`;
  function landmark({ have, total, gold }) {
    const s = have >= total ? 3 : have >= 12 ? 3 : have >= 6 ? 2 : have > 0 ? 1 : 0, body = gold >= total ? '#ffc93c' : '#7a5be0', side = gold >= total ? '#e09a00' : '#5a3fc0', top = [72, 60, 46, 38][s], wide = [34, 42, 50, 53][s], x0 = 84 - wide, x1 = 84 + wide;
    const tongue = `<path d="M62 116 h44 v${[14, 16, 18, 20][s]} q0 9 -10 9 h-24 q-10 0 -10 -9 z" fill="#fffdf4" ${O}/><path d="M71 126 h26 M71 ${s ? 135 : 130} h16" stroke="#ff6fb5" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    const windows = s > 1 ? [x0 + 12, x1 - 26].map((x) => `<rect x="${x}" y="84" width="14" height="17" rx="7" class="lit" ${O}/>`).join('') : '';
    const belts = s ? `<path d="M${x0 + 6} ${top + 34} H${x1 - 6}" stroke="${I}" stroke-width="12" stroke-linecap="round"/><path d="M${x0 + 6} ${top + 34} H${x1 - 6}" stroke="#fffdf4" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 8"/>` : '';
    const chimney = s > 1 ? `<path d="M${x1 - 30} ${top + 4} v-20 h16 v20 z" fill="#f0483e" ${O}/><path d="M${x1 - 34} ${top - 16} h24" ${O} fill="none"/><circle cx="${x1 - 14}" cy="${top - 26}" r="6" fill="#ffd23f" ${O}/>${s > 2 ? `<circle cx="${x1 - 2}" cy="${top - 24}" r="4.4" fill="#ff6fb5" ${O}/>` : ''}` : '';
    const rope = s > 2 ? `<path d="M6 46 Q30 62 ${x0 + 4} 50" fill="none" ${O}/>${[[12, '#ffb3d9'], [27, '#bfe9ff']].map(([x, c], i) => `<rect x="${x - 6}" y="${54 + i * 3}" width="13" height="16" rx="1" fill="${c}" ${O}/>`).join('')}<path d="M6 46 V142" ${O} fill="none"/>` : '';
    return `<svg viewBox="0 0 170 146"><ellipse cx="84" cy="141" rx="${wide + 18}" ry="5" fill="${I}" opacity=".18"/>${rope}${chimney}${s ? gear(x1 + 1, 104, 11 + s * 2.4, '#ffd23f') : ''}${s > 2 ? gear(x0 - 2, 112, 13, '#2ec4b6') : ''}
      <path d="M${x0} 134 V${top + 12} Q${x0} ${top} ${x0 + 12} ${top} H${x1 - 12} Q${x1} ${top} ${x1} ${top + 12} V134 z" fill="${body}" ${O}/><path d="M${x0 + 3} 108 H${x1 - 3} V131 H${x0 + 3} z" fill="${side}"/>${belts}${windows}
      ${eye(84 - 17, top + 2, 12 + s)}${eye(84 + 17, top + 2, 12 + s)}<path d="M54 112 h60" stroke="${I}" stroke-width="13" stroke-linecap="round"/><path d="M56 112 h56" stroke="#ff8fbd" stroke-width="4" stroke-linecap="round"/>${tongue}<path d="M${x0 + 4} 134 v7 M${x1 - 4} 134 v7" stroke="${I}" stroke-width="9" stroke-linecap="round"/>
      ${s ? `<path d="M${x1 - 8} 122 q18 -6 16 -20" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round"/><circle cx="${x1 + 8}" cy="98" r="8" fill="#e5383b" ${O}/>` : ''}</svg>`;
  }

  W.add({
    id: 'press',
    name: L('El taller de na Tinta', 'El taller de Tinta', "Inky's workshop"),
    landmark,
    prizes: WHO.map(([id, name]) => ({ id, name, draw: (level) => svg(DRAW[id](level)), trick: TRICK[id], traits: id === 'plane' ? ['flies'] : ['walks'] })),
    mount: 'scene',
    own: { ids: WHO.map(([id]) => id), gear, spark },
    ground: ['#c98a5a', '#4a3350'],
    orb: false,
    spots: { up: [[13, 99], [37, 99.5], [63, 99]], side: [[8, 99], [46, 99.5], [69, 99]] },
  });
})();
