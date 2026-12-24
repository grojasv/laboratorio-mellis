// La nostra parada: the market's corner on the island (docs/WORLD.md). Twelve machines with a face live under the counter of a
// Mallorcan market stall that grows with them. Its scene, where they are all used on the customers, is in shop-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- The machines. A smile when they come; a mouth wide open, and what their trick needs, from two stars ----------
  const ink = '#3a3a5c', pink = '#ff7899', mint = '#50dbc5', sun = '#ffcc51', blue = '#73bdff', violet = '#aa8bff', cream = '#fff3d4', orange = '#ff9f45', green = '#7fd66f', red = '#ff5f6d', glass = '#dff5ff', wood = '#d98f4e', teal = '#268e98';
  const svg = (body) => `<svg viewBox="0 0 100 100"><g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const c = (x, y, r, fill, stroke = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const r = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
  const balls = (list, size, colors = [pink, mint, sun, blue, violet]) => list.map(([x, y], i) => c(x, y, size, colors[i % colors.length])).join('');
  const shine = (d) => p(d, 'none', 'stroke="#fff"');
  const wheels = (...xs) => xs.map((x) => c(x, 88, 9, '#6a5a94') + c(x, 88, 2.4, cream, 'none')).join('');
  const face = (x, y, on, gap = 10, k = 1) => '<g>' + [x - gap, x + gap].map((e) => c(e, y, 4.4 * k, ink, 'none') + c(e + 1.4 * k, y - 1.5 * k, 1.6 * k, '#fff', 'none')).join('') + '</g>'
    + [x - gap * 1.65, x + gap * 1.65].map((e) => c(e, y + 6 * k, 2.8 * k, '#ff90a3', 'none')).join('')
    + (on ? p(`M${x - 6 * k} ${y + 5 * k}H${x + 6 * k}Q${x + 5 * k} ${y + 14 * k} ${x} ${y + 14 * k}Q${x - 5 * k} ${y + 14 * k} ${x - 6 * k} ${y + 5 * k}Z`, '#b8405e', 'stroke-width="3"') : p(`M${x - 4 * k} ${y + 6 * k}Q${x} ${y + 10 * k} ${x + 4 * k} ${y + 6 * k}`, 'none', 'stroke-width="3"'));
  const puffs = (list, size) => list.map(([x, y]) => c(x, y, size, '#fffbe6') + c(x + size * .5, y + size * .2, size * .3, '#ffe39a', 'none')).join('');

  const DRAW = {
    gum: (on, gold) => (on ? c(84, 22, 14, '#ff9ecb') + shine('M77 18Q80 13 85 13') : '') + p('M27 56H73L83 97H17Z', red) + c(50, 36, 31, glass) + balls([[29, 46], [41, 53], [55, 54], [69, 48], [34, 33], [66, 34]], 6.5) + r(22, 58, 56, 11, 5, sun) + face(50, 78, on, 11) + shine('M30 21Q36 13 45 11') + (gold ? balls([[8, 90], [92, 90]], 7) : ''),
    scale: (on, gold) => p('M50 34V84') + p(on ? 'M12 46L88 22' : 'M12 34H88') + (on ? p('M-2 60H26Q23 77 12 77Q1 77 -2 60ZM12 47V59', pink) + p('M74 37H102Q99 54 88 54Q77 54 74 37ZM88 23V36', blue) + balls([[5, 55], [17, 54]], 6, [sun, mint]) : p('M0 52H28Q25 69 14 69Q3 69 0 52ZM14 35V51', pink) + p('M72 52H100Q97 69 86 69Q75 69 72 52ZM86 35V51', blue)) + p('M22 97Q27 80 50 80Q73 80 78 97Z', violet) + c(50, 38, 21, mint) + face(50, 35, on, 8, .9) + (gold ? balls([[88, 32]], 5, [pink]) : ''),
    parrot: (on, gold) => p('M12 95H88M50 95V84') + p('M58 70L90 90L64 90Z', blue) + p('M26 48Q26 16 52 16Q80 18 78 50Q76 86 50 86Q26 82 26 48Z', red) + p('M36 66Q50 54 64 66Q64 82 50 83Q36 80 36 66Z', '#ffe08a', 'stroke="none"') + p(on ? 'M70 48L100 24Q104 60 73 69Z' : 'M57 48Q82 46 78 71Q62 74 57 48Z', on ? green : mint) + p('M52 16Q50 4 60 2Q59 10 62 17', sun) + c(43, 36, 14, '#fff') + c(41, 36, 5, ink, 'none') + c(43, 34, 1.8, '#fff', 'none') + p(on ? 'M31 34L7 31Q10 45 29 46ZM29 47L14 54Q21 61 33 55Z' : 'M31 34Q9 33 16 54Q28 52 33 45Z', orange) + (gold ? p('M64 26Q72 18 80 24', 'none', `stroke="${blue}"`) : ''),
    trolley: (on, gold) => (on ? p('M34 30L28 6L43 9L48 30Z', wood) + c(63, 21, 11, pink) + p('M78 30L83 8L92 12L89 30Z', green) + p('M-3 44H9M-6 58H9M-2 72H12', 'none', `stroke="${teal}"`) : '') + p('M3 18H17L30 76H86') + p('M19 28H98L87 64H28Z', blue) + p('M36 29L40 63M82 29L76 63', 'none', 'stroke="#3f86cf" stroke-width="3"') + r(38, 34, 41, 24, 11, cream) + face(58, 42, on, 9, .85) + wheels(36, 80) + (gold ? balls([[50, 13]], 7, [sun]) : ''),
    popcorn: (on, gold) => (on ? puffs([[12, 14], [33, 5], [68, 5], [89, 15]], 7) : '') + puffs([[24, 37], [76, 37], [37, 29], [63, 29], [50, 33]], 11) + p('M15 41H85L76 97H24Z', red) + p('M34 42H45L46 96H38ZM55 42H66L62 96H54Z', cream) + r(25, 55, 50, 30, 14, cream) + face(50, 64, on, 11) + (gold ? puffs([[4, 88], [97, 88]], 7) : ''),
    icecream: (on, gold) => p('M50 50V22') + p('M10 32Q14 8 50 8Q86 8 90 32Q80 38 73 31Q62 39 50 31Q38 39 27 31Q20 38 10 32Z', pink) + p('M35 31Q38 12 50 8Q62 12 65 31Q58 36 50 31Q42 36 35 31Z', cream) + (on ? p('M76 58L68 42Q76 32 84 42ZM24 58L16 42Q24 32 32 42Z', sun) + c(76, 37, 9, mint) + c(24, 37, 9, violet) : '') + r(9, 52, 82, 32, 10, '#bfe9ff') + r(24, 57, 52, 23, 11, cream) + face(50, 65, on, 11, .85) + wheels(27, 73) + (gold ? c(50, 45, 6, pink) : ''),
    robot: (on, gold) => p(on ? 'M10 62Q-4 46 6 34M90 62Q104 46 94 34' : 'M10 62Q-2 70 4 80M90 62Q102 70 96 80') + p('M35 15V7M65 15V7') + c(35, 6, 4, red) + c(65, 6, 4, red) + r(20, 14, 60, 38, 12, mint) + r(28, 20, 44, 26, 9, cream) + face(50, 29, on, 11, .9) + r(11, 53, 78, 38, 9, violet) + [26, 42, 58, 74].map((x) => c(x, 62, 4, sun)).join('') + (on ? r(5, 75, 90, 17, 6, '#8a6be0') + r(17, 69, 24, 12, 2, '#a6d8b0') + balls([[56, 74], [71, 74]], 6, [sun]) : r(18, 72, 64, 14, 5, '#8a6be0') + p('M44 79H56')) + p('M24 97V92M76 97V92') + (gold ? p('M41 52L41 60M59 52L59 60', 'none', `stroke="${pink}"`) : ''),
    claw: (on, gold) => p('M13 97V20Q13 8 25 8H75Q87 8 87 20V97Z', '#8a6be0') + r(22, 16, 56, 40, 6, glass) + balls([[32, 50], [44, 51], [57, 50], [68, 50]], 7) + p(on ? 'M50 16V27M39 40Q38 27 50 27Q62 27 61 40' : 'M36 16V23M28 34Q27 23 36 23Q45 23 44 34') + (on ? c(50, 40, 8, sun) : '') + r(24, 61, 52, 29, 12, cream) + face(50, 71, on, 11, .9) + p('M87 70H97V54') + c(97, 50, 5.5, red) + (gold ? balls([[7, 92]], 6, [pink]) : ''),
    scanner: (on, gold) => (on ? p('M24 32L0 16M22 43L-4 43M24 54L0 70', 'none', `stroke="${red}" stroke-width="5"`) : '') + p('M52 60H82L89 92H64Z', teal) + p('M50 64Q44 78 60 77') + p('M31 28Q31 10 49 10H77Q97 10 97 30V44Q97 62 78 62H49Q31 62 31 44Z', green) + p('M31 24V48H21V24Z', on ? red : cream) + face(66, 32, on, 11, 1.05) + r(52, 86, 45, 11, 5, violet) + (gold ? balls([[42, 18]], 3.4, [sun]) : ''),
    juicer: (on, gold) => p('M29 38Q47 2 65 38Z', orange) + p('M47 12V37M37 24L40 38M57 24L54 38') + p('M18 38H76V52Q76 68 47 68Q18 68 18 52Z', glass) + p('M21 52Q47 60 73 52Q72 66 47 66Q22 66 21 52Z', on ? orange : '#ffe3b0', 'stroke="none"') + p('M76 46H90V60') + r(13, 66, 66, 31, 12, sun) + face(46, 76, on, 12) + (on ? p('M81 64H101L98 97H85Z', glass) + p('M83 76H99L97 95H86Z', red) + p('M94 64L99 48') : '') + (gold ? balls([[8, 30]], 6, [pink]) : ''),
    balloons: (on, gold) => p('M38 62L22 32M50 62V32M62 62L78 32') + (on ? p('M43 62L34 14M57 62L66 14') + c(34, 13, 12, mint) + c(66, 13, 12, violet) : '') + c(20, 27, 16, pink) + c(80, 28, 16, blue) + c(50, 31, 16, sun) + shine('M12 23Q14 18 18 17M72 24Q74 19 78 18') + r(14, 56, 72, 30, 11, orange) + r(27, 60, 46, 22, 11, cream) + face(50, 67, on, 10, .85) + wheels(30, 70) + (gold ? c(97, 60, 6, pink) : ''),
    bell: (on, gold) => (on ? p('M8 38L-3 29M92 38L103 29M3 56H-7M97 56H107', 'none', `stroke="${teal}"`) : '') + r(43, 12, 14, 18, 6, pink) + p('M9 80Q9 26 50 26Q91 26 91 80Z', blue) + p('M12 66Q50 78 88 66L91 80H9Z', '#4c8fe0', 'stroke="none"') + p('M9 80Q9 26 50 26Q91 26 91 80Z') + face(50, 51, on, 14, 1.1) + shine('M21 57Q24 43 36 37') + r(2, 80, 96, 16, 8, teal) + (gold ? balls([[16, 88], [84, 88]], 3, [sun]) : ''),
  };
  const draw = (id) => (level) => svg(DRAW[id](level >= 2, level >= 3));

  // ---------- Their tricks ----------
  const N = W.note, bits = (el, signs, n, o) => W.bits(el, signs, n, o);
  const at = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${a}deg) scale(${sx}, ${sy})` });
  const run = (el, frames, ms, origin = '50% 95%') => {
    if (M.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = origin;
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((ok) => { a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 300); });
  };
  const beats = (n, gap, fn) => { for (let i = 0; i < n; i++) fn(i, i * gap); };
  const rest = at(0, 0);
  const TRICK = {
    gum(el) { N(180, 0, .9, 'sine', .16, 620); N(150, .95, .12, 'square', .12, 60); setTimeout(() => bits(el, ['🩷', '💥'], 7), M.calm ? 0 : 950); return run(el, [rest, at(0, 0, 0, 1.12, .92), at(0, 0, 0, 1.28, 1.2), at(0, 0, 0, 1.42, 1.34), at(0, 8, 0, .8, .7), at(0, -12, 0, 1.05), rest], 1500); },
    scale(el) { beats(6, .22, (i, t) => N(i % 2 ? 330 : 262, t, .2, 'triangle', .16)); return run(el, [rest, at(-6, 0, -20), at(6, 0, 20), at(-6, 0, -24), at(6, 0, 24), at(-3, 0, -10), rest], 1500); },
    parrot(el) { beats(6, .16, (i, t) => N([980, 1320, 980, 1500, 1180, 1700][i], t, .13, 'sawtooth', .05, [1300, 960, 1400, 1100, 1650, 1200][i])); bits(el, ['💬', '❗'], 3, { up: true, y: .1 }); return run(el, [rest, at(-4, -8, -14), at(4, 0, 12), at(-4, -8, -14), at(4, 0, 12), at(0, -40, 0, 1.1), at(0, 0, 0, 1.12, .88), rest], 1500); },
    trolley(el) { N(140, 0, .5, 'sawtooth', .05, 420); N(420, .5, .5, 'sawtooth', .05, 140); bits(el, ['💨'], 4, { y: .85 }); return run(el, [rest, at(-14, 0, -6), at(90, 0, 10), at(96, -6, -14), at(-70, 0, -8), at(-74, -6, 12), at(6, 0, 2), rest], 1500); },
    popcorn(el) { beats(7, .17, (i, t) => N(500 + i * 90, t, .06, 'square', .09, 160)); bits(el, ['🍿'], 9, { up: true, y: 0, fall: 60 }); return run(el, [rest, at(0, -14, -7), at(0, 0, 0, 1.08, .92), at(0, -22, 8), at(0, 0, 0, 1.1, .9), at(0, -34, -9), at(0, 0, 0, 1.14, .84), rest], 1300); },
    icecream(el) { [659, 784, 880, 784, 1047, 880, 1319].forEach((f, i) => N(f, i * .16, .24, 'sine', .13)); bits(el, ['🍦', '❄️'], 5, { up: true, y: 0 }); return run(el, [rest, at(-10, 0, -9), at(10, 0, 9), at(-10, 0, -9), at(10, 0, 9), rest], 1300); },
    robot(el) { beats(8, .15, (i, t) => N([262, 523, 262, 659][i % 4], t, .07, 'square', .06)); const q = [[0, 0], [0, -12], [-10, -12], [-10, 12], [10, 12], [10, -12], [0, 0]].flatMap(([x, a], i) => [{ ...at(x, i % 2 ? -8 : 0, a), offset: i / 7 }, { ...at(x, i % 2 ? -8 : 0, a), offset: i / 7 + .11 }]); return run(el, [...q, { ...rest, offset: 1 }], 1300); },
    claw(el) { N(300, 0, .5, 'sine', .12, 760); N(760, 1.05, .28, 'sine', .14, 120); return run(el, [rest, at(0, 4, 0, 1.06, .92), at(0, -60, 0, .92, 1.1), at(-14, -58, -10), at(14, -58, 10), at(0, 0, 0, 1.24, .7), at(0, -8), rest], 1500); },
    scanner(el) { beats(3, .3, (i, t) => N(1568 + i * 220, t, .12, 'square', .08)); bits(el, ['🔴', '✨'], 6); return run(el, [rest, at(-9, 0, -8, 1.12), rest, at(-9, 0, -8, 1.12), rest, at(-14, 0, -12, 1.2), rest], 1100); },
    juicer(el) { beats(5, .13, (i, t) => N(200 + i * 60, t, .12, 'sawtooth', .05, 320 + i * 80)); bits(el, ['🍊', '💧'], 6, { y: .1, up: true }); return run(el, [rest, at(0, 0, -5, 1.1, .85), at(0, 0, 180, .95), at(0, -10, 360), at(0, 0, 360, 1.15, .82), at(0, 0, 360)], 1100, '50% 60%'); },
    balloons(el) { N(260, 0, 1.1, 'sine', .11, 880); N(880, 1.1, .8, 'sawtooth', .04, 130); return run(el, [rest, at(0, -30, 5), at(-12, -66, -7), at(12, -84, 7), { ...at(50, -60, 200, .9), offset: .72 }, { ...at(-40, -34, 420, .85), offset: .84 }, at(0, 0, 720, 1.1, .85), at(0, 0, 720)], 1900, '50% 60%'); },
    bell(el) { beats(3, .3, (i, t) => { N(1568, t, .8, 'sine', .15); N(1568 * 2.76, t, .3, 'sine', .04); }); bits(el, ['🔔', '♪'], 5, { up: true, y: 0 }); return run(el, [rest, at(0, 4, 0, 1.1, .8), at(0, -14, -9), at(0, 4, 0, 1.1, .8), at(0, -14, 9), at(0, 4, 0, 1.1, .8), rest], 1000); },
  };
  // In the order they arrive. Never rename an id: it is what is saved (and BEFORE in shared/world.js lists them)
  const prizes = [
    ['gum', L('La màquina dels xiclets', 'La máquina de los chicles', 'Gumball machine'), ['walks', 'plays']],
    ['scale', L('La balança ballarina', 'La balanza bailarina', 'Dancing scales'), ['walks', 'dances']],
    ['parrot', L('El lloro xerrador', 'El loro charlatán', 'Chatty parrot'), ['flies', 'sings']],
    ['trolley', L('El carretó boig', 'El carrito loco', 'Crazy trolley'), ['walks', 'rolls']],
    ['popcorn', L('La crispetera botadora', 'La palomitera saltarina', 'Jumping popcorn maker'), ['walks', 'plays']],
    ['icecream', L('El carretó dels gelats', 'El carrito de los helados', 'Ice cream cart'), ['walks', 'sings']],
    ['robot', L('El robot de caixa', 'El robot cajero', 'Till robot'), ['walks', 'dances']],
    ['claw', L('El ganxo agafatot', 'El gancho pillatodo', 'Grab-it-all claw'), ['walks', 'strong']],
    ['scanner', L('El lector que fa bip', 'El lector que hace bip', 'Beeping scanner'), ['walks', 'glows']],
    ['juicer', L("L'espremedora de colors", 'El exprimidor de colores', 'Rainbow juicer'), ['walks', 'rolls']],
    ['balloons', L('El carret dels globus', 'El carrito de los globos', 'Balloon cart'), ['flies', 'dances']],
    ['bell', L('La campaneta copiona', 'La campanilla copiona', 'Copycat bell'), ['walks', 'sings']],
  ].map(([id, name, traits]) => ({ id, name, traits, trick: TRICK[id], draw: draw(id) }));

  // ---------- The stall on the land: a table under a sunshade, then a stall, then a whole market with everything of the island ----------
  const O = (w = 3) => `stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const s = (d, fill = 'none', w = 3) => `<path d="${d}" fill="${fill}" ${O(w)}/>`;
  const dot = (x, y, q, fill, w = 2) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${fill}" ${O(w)}/>`;
  // roba de llengües: the island's own cloth, with its blue tongues
  const cloth = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff8e6" ${O()}/>` + Array.from({ length: Math.floor((w - 4) / 9) }, (_, i) => {
    const cx = x + (w - Math.floor((w - 4) / 9) * 9) / 2 + 4.5 + i * 9, low = i % 2 ? 5 : 0;
    return `<path d="M${cx} ${y + 2 + low}l3 5 -1.4 2 2.4 4 -4 ${h - 19} -4 ${19 - h} 2.4 -4 -1.4 -2z" fill="${i % 2 ? '#7fb2e8' : '#2f6fc0'}"/>`;
  }).join('') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${O()}/>`;
  const awning = (x, y, w, h, n, color) => { const k = w / n; return Array.from({ length: n }, (_, i) => `<path d="M${x + 6 + i * (w - 12) / n} ${y}h${(w - 12) / n}L${x + (i + 1) * k} ${y + h}a${k / 2} ${k / 2.4} 0 0 1 ${-k} 0z" fill="${i % 2 ? '#fff8e6' : color}" ${O(2.5)}/>`).join(''); };
  const crate = (x, y, fruit, w = 26) => Array.from({ length: 3 }, (_, i) => dot(x + 5 + i * (w - 10) / 2, y - 2, 4.8, fruit)).join('') + dot(x + w / 2 - 4, y - 8, 4.8, fruit) + dot(x + w / 2 + 5, y - 8, 4.8, fruit) + `<rect x="${x}" y="${y}" width="${w}" height="10" rx="1.5" fill="${wood}" ${O(2.5)}/>`;
  const tomatoes = (x, y) => s(`M${x} ${y}v26`, 'none', 2) + [0, 1, 2, 3].map((i) => dot(x - 3.6, y + 7 + i * 6, 3.6, '#ff5a45', 1.8) + dot(x + 3.6, y + 9 + i * 6, 3.6, '#ff7a4d', 1.8)).join('');
  const sobrassada = (x, y) => s(`M${x} ${y}v5`, 'none', 2) + s(`M${x} ${y + 4}q7 3 6 13t-6 12q-7 -3 -6 -12t6 -13z`, '#d9442f', 2.4) + s(`M${x - 5} ${y + 14}h10`, 'none', 1.8);
  const ensaimada = (x, y, q, fill) => dot(x, y, q, fill, 3) + s(`M${x} ${y}q${q * .3} ${-q * .35} ${q * .42} ${q * .1}t${-q * .7} ${q * .32}t${-q * .15} ${-q * .85}t${q * 1.18} ${q * .1}t${-q * .5} ${q * 1.1}`, 'none', 2.6) + [[-.5, -.55], [.1, -.78], [.68, .3], [-.7, .25], [-.05, .7]].map(([a, b]) => `<circle cx="${x + a * q}" cy="${y + b * q}" r="1.2" fill="#fff"/>`).join('');
  const piggy = (x, y, k, fill) => `<g transform="translate(${x} ${y}) scale(${k})">${s('M-14 10v8M14 10v8', 'none', 7)}${s('M-20 -12L-22 -27L-7 -20M20 -12L22 -27L7 -20', fill, 4)}<ellipse rx="25" ry="20" fill="${fill}" ${O(4)}/><circle cx="-10" cy="-4" r="3" fill="${ink}"/><circle cx="10" cy="-4" r="3" fill="${ink}"/><ellipse cy="5" rx="9" ry="6" fill="#ff86b1" ${O(3)}/><circle cx="-3" cy="5" r="1.6" fill="${ink}"/><circle cx="3" cy="5" r="1.6" fill="${ink}"/><path d="M-7 -18h14" ${O(4)}/></g>`;
  // Hers, the first ones to have come, behind the counter
  const mine = (n) => { const lv = (W.levels && W.levels('shop')) || {}; return [...prizes].sort((a, b) => !!lv[b.id] - !!lv[a.id]).slice(0, n); };
  const stand = (z, x, y, w) => z.draw(1).replace('<svg ', `<svg x="${x}" y="${y - w}" width="${w}" height="${w}" overflow="visible" `);
  function landmark({ have, total, gold }) {
    const all = have >= total, big = have >= 6, pigs = gold ? '#ffd23f' : '#ffb4d2', who = mine(Math.min(have, big ? 5 : 3));
    const ground = '<ellipse cx="85" cy="136" rx="82" ry="9" fill="#c9a877"/>';
    if (!have) return `<svg viewBox="0 0 170 146">${ground}
      ${s('M85 122V34', 'none', 5)}${s('M40 52Q46 24 85 20Q124 24 130 52Q119 58 108 51Q96 59 85 51Q74 59 62 51Q51 58 40 52Z', '#35a06b')}${s('M69 52Q72 28 85 20Q98 28 101 52Q92 57 85 51Q78 57 69 52Z', '#fff8e6')}
      ${s('M46 134l6 -28M124 134l-6 -28', 'none', 4)}${cloth(42, 98, 86, 24)}${s('M36 98h98', 'none', 5)}${piggy(85, 81, .7, '#ffb4d2')}</svg>`;
    const wing = (x, color, goods) => `${s(`M${x + 3} 134V72M${x + 43} 134V72`, 'none', 4)}<rect x="${x + 3}" y="76" width="40" height="34" fill="#8a5a3c"/>${goods}${awning(x - 3, 58, 52, 13, 4, color)}${cloth(x, 108, 46, 26)}`;
    const flags = (y, sag) => s(`M10 ${y}Q85 ${y + sag * 2} 160 ${y}`, 'none', 1.8) + Array.from({ length: 11 }, (_, i) => { const x = 18 + i * 13.4, k = (x - 85) / 75, fy = y + sag * (1 - k * k); return `<path d="M${x - 4} ${fy}h8l-4 8z" fill="${['#ff6884', '#ffd23f', '#50dbc5', '#73bdff'][i % 4]}" ${O(1.6)}/>`; }).join('');
    const lamps = [36, 134].map((x) => `<circle cx="${x}" cy="${all ? 48 : 62}" r="4.4" fill="#ffe27a" ${O(1.8)}/>`).join('');
    return `<svg viewBox="0 0 170 146">${ground}
      ${all ? `${s('M46 60V36h78v24', '#f0d9a8')}${s('M38 38L85 16L132 38Z', '#e0714f')}` : ''}
      ${big ? wing(1, '#e5533d', crate(6, 98, orange, 20) + tomatoes(35, 73)) + wing(123, '#2f7fd0', sobrassada(130, 72) + sobrassada(158, 72) + crate(134, 98, '#ffe14d', 21)) : ''}
      ${s('M42 134V56M128 134V56', 'none', 5)}<rect x="42" y="66" width="86" height="42" fill="#7a4b33"/>
      ${have >= 3 && !big ? tomatoes(50, 67) + sobrassada(120, 67) : ''}
      ${who.slice(0, 3).map((z, i, l) => stand(z, 85 - l.length * 14 + i * 28 + .5, 107, 27)).join('')}
      ${awning(36, 46, 98, 18, 7, '#35a06b')}${cloth(39, 106, 92, 28)}${s('M34 106h102', 'none', 5)}
      ${who.slice(3).map((z, i) => stand(z, [2, 134][i], 60, 34)).join('')}
      ${all ? ensaimada(85, 45, 13, '#ffce7a') + flags(63, 6) + piggy(85, 18, .6, pigs) : big ? ensaimada(85, 32, 14, '#ffce7a') : piggy(85, 37, .5, pigs)}
      ${big ? lamps : ''}</svg>`;
  }

  W.add({
    id: 'shop', name: L('La nostra parada', 'Nuestro puesto', 'Our Market Stall'), landmark, prizes, mount: 'scene', own: { ink, svg, p, c, puffs, prizes },
    orb: false, ground: ['#b8753f', '#4a3148'],
    spots: { up: [[11, 23], [89, 23], [11, 51]], side: [[7, 31], [54, 31], [7, 65]] },
  });
})();
