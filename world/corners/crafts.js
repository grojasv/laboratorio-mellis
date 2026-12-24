// El poble de paper: the corner of the Taller on the island (docs/WORLD.md). Twelve folded friends live in a paper landscape,
// and her own crafts, cut out of her photos, walk about among them. The toy, from the first prize: she blows with her finger,
// and everything made of paper sways, spins or flies off.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- The prizes: folded paper, each side of a fold in its own shade ----------
  const INK = '#3a3a5c', O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const paper = (d, fill) => `<path d="${d}" fill="${fill}" ${O}/>`;
  const shade = (d, o = 0.16) => `<path d="${d}" fill="#2a1f5c" opacity="${o}"/>`;
  const fold = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity=".6"/>`;
  const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
  // a shy smile when it comes; an open mouth once it has its trick
  const face = (x, y, lv, w = 14, r = 5) => `${eye(x - w, y, r)}${eye(x + w, y, r)}${lv > 1 ? `<path d="M${x - 7} ${y + 6} q7 13 14 0 Z" fill="#e5383b" ${O.replace('"4"', '"2.5"')}/>` : `<path d="M${x - 5} ${y + 7} q5 5 10 0" fill="none" ${O.replace('"4"', '"3"')}/>`}`;
  // the third time, patterned paper
  const spots = (lv, pts, fill = '#fff') => (lv > 2 ? pts.map(([x, y, r = 4]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity=".75"/>`).join('') : '');
  const svg = (body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const quarter = (fills) => fills.map((f, i) => `<g transform="rotate(${i * 90} 50 38)"><path d="M50 38 L50 5 L76 14 Z" fill="${f}" ${O}/><path d="M50 38 L76 14 L64 27 Z" fill="#2a1f5c" opacity=".2"/></g>`).join('');
  const DRAW = {
    boat: (lv) => svg(`${lv > 1 ? `<path d="M50 16 V2 L68 8 L50 14" fill="#ffd23f" ${O}/>` : ''}${paper('M50 14 L80 62 L20 62 Z', '#fff6e0')}${shade('M50 14 L80 62 L50 62 Z')}${paper('M3 60 L97 60 L78 97 L22 97 Z', '#3a86ff')}${shade('M50 60 L97 60 L78 97 L50 97 Z')}${spots(lv, [[18, 70], [30, 90], [70, 90], [82, 70]])}${face(50, 74, lv)}`),
    frog: (lv) => svg(`${paper('M20 44 L20 14 L44 30 Z M80 44 L80 14 L56 30 Z', '#7ed957')}${paper('M16 74 L2 97 L34 97 Z M84 74 L98 97 L66 97 Z', '#4fb83a')}${paper('M50 24 L80 38 L90 74 L50 95 L10 74 L20 38 Z', '#7ed957')}${shade('M50 24 L80 38 L90 74 L50 95 Z')}${fold('M20 38 L50 62 L80 38')}${spots(lv, [[26, 72], [38, 82], [74, 72], [62, 82]], '#e9ffb0')}${face(50, 47, lv, 19, 6)}`),
    kite: (lv) => svg(`<path d="M50 76 q14 6 2 13 t6 9" fill="none" ${O}/>${lv > 1 ? `<path d="M56 84 l10 -6 v11 z M54 84 l-10 -5 v11 z" fill="#ffd23f" ${O.replace('"4"', '"3"')}/>` : ''}${paper('M50 3 L86 36 L50 78 L14 36 Z', '#ff5d8f')}<path d="M50 3 L86 36 L50 36 Z M50 78 L14 36 L50 36 Z" fill="#ffd23f"/><path d="M50 3 V78 M14 36 H86" stroke="${INK}" stroke-width="2.5" opacity=".7"/><path d="M50 3 L86 36 L50 78 L14 36 Z" fill="none" ${O}/>${spots(lv, [[38, 22], [62, 22], [38, 56], [62, 56]])}<ellipse cx="50" cy="40" rx="24" ry="15" fill="#fff" ${O.replace('"4"', '"2.5"')}/>${face(50, 37, lv, 11, 4.5)}`),
    cat: (lv) => svg(`${paper('M74 97 L97 62 L88 56 L64 84 Z', '#7289d6')}${paper('M36 50 L64 50 L82 97 L18 97 Z', '#94a8ee')}${shade('M50 50 L64 50 L82 97 L50 97 Z')}${paper('M24 4 L40 18 L60 18 L76 4 L82 38 L50 62 L18 38 Z', '#94a8ee')}${shade('M50 18 L60 18 L76 4 L82 38 L50 62 Z')}${spots(lv, [[34, 88], [44, 74], [58, 80], [68, 90]])}${face(50, 34, lv, 14)}${lv > 1 ? `<path d="M36 60 L64 60 L58 70 L42 70 Z" fill="#e5383b" ${O.replace('"4"', '"3"')}/>` : ''}`),
    pinwheel: (lv) => svg(`<path d="M50 40 V97" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M50 40 V96" stroke="#f1b36b" stroke-width="4" stroke-linecap="round"/><g data-turn="50 38">${quarter(['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'])}${spots(lv, [[56, 16], [73, 44], [44, 60], [27, 32]])}</g><circle cx="50" cy="38" r="15" fill="#fff" ${O}/>${face(50, 35, lv, 6, 3)}`),
    fish: (lv) => svg(`${paper('M66 60 L97 32 L88 60 L97 90 Z', '#ff9f1c')}${paper('M36 34 L58 16 L62 46 Z', '#ff9f1c')}${paper('M3 60 L38 28 L74 60 L38 95 Z', '#22c3d6')}${shade('M3 60 L38 95 L74 60 Z')}${fold('M38 28 L50 60 L38 95')}${spots(lv, [[58, 56], [52, 70], [44, 46], [40, 80]])}${eye(26, 54, 6)}${lv > 1 ? `<circle cx="8" cy="36" r="5" fill="#fff" ${O.replace('"4"', '"2.5"')}/><circle cx="16" cy="22" r="7" fill="#fff" ${O.replace('"4"', '"2.5"')}/><path d="M10 66 l10 3 l-8 6 z" fill="#e5383b" ${O.replace('"4"', '"2.5"')}/>` : `<path d="M12 68 q5 3 9 0" fill="none" ${O.replace('"4"', '"3"')}/>`}`),
    tulip: (lv) => svg(`<path d="M50 56 V97" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M50 56 V96" stroke="#4fb83a" stroke-width="5" stroke-linecap="round"/>${paper('M50 95 L14 62 L36 92 Z M50 95 L86 62 L64 92 Z', '#7ed957')}${paper('M50 64 L20 46 L22 4 L38 20 L50 3 L62 20 L78 4 L80 46 Z', '#ff4d5e')}${shade('M50 64 L50 3 L62 20 L78 4 L80 46 Z')}${fold('M22 4 L50 64 L78 4')}${spots(lv, [[30, 28], [70, 28], [36, 50], [64, 50]])}${face(50, 36, lv, 13)}`),
    plane: (lv) => svg(`${lv > 1 ? `<path d="M4 92 q10 -8 18 -2 t18 -2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 8"/>` : ''}${paper('M97 8 L42 66 L48 95 L60 74 Z', '#e07b12')}${paper('M97 8 L3 44 L42 66 Z', '#ffb13d')}${paper('M97 8 L60 74 L88 88 Z', '#ffb13d')}${shade('M97 8 L60 74 L88 88 Z')}${spots(lv, [[24, 44], [78, 68]])}${eye(44, 44)}${eye(62, 32)}${lv > 1 ? `<path d="M50 47 q10 6 12 -6 Z" fill="#e5383b" ${O.replace('"4"', '"2.5"')}/>` : `<path d="M53 46 q6 0 7 -5" fill="none" ${O.replace('"4"', '"3"')}/>`}`),
    fan: (lv) => { const at = (a, r) => [50 + r * Math.cos(a * Math.PI / 180), 92 - r * Math.sin(a * Math.PI / 180)].map((n) => n.toFixed(1)).join(' '); const n = 8, a0 = 168, st = (180 - 24) / n; return svg(`${Array.from({ length: n }, (_, i) => `<path d="M50 92 L${at(a0 - i * st, i % 2 ? 62 : 48)} L${at(a0 - (i + 1) * st, i % 2 ? 48 : 62)} Z" fill="${i % 2 ? '#fff6e0' : '#2ec4b6'}" ${O.replace('"4"', '"3"')}/>`).join('')}${spots(lv, [[18, 66], [82, 66], [34, 44], [66, 44]], '#ff5d8f')}<circle cx="50" cy="74" r="22" fill="#fff" ${O}/>${face(50, 71, lv, 9, 4)}<circle cx="50" cy="94" r="4" fill="${INK}"/>${lv > 1 ? `<path d="M50 94 q-16 2 -14 -10 M50 94 q16 2 14 -10" fill="none" stroke="#ff5d8f" stroke-width="4" stroke-linecap="round"/>` : ''}`); },
    butterfly: (lv) => svg(`<path d="M46 34 Q40 16 28 12 M54 34 Q60 16 72 12" fill="none" ${O}/>${paper('M50 50 L3 18 L10 56 L30 64 L18 96 L44 80 Z', '#ff8ad1')}${paper('M50 50 L97 18 L90 56 L70 64 L82 96 L56 80 Z', '#ff8ad1')}${shade('M50 50 L97 18 L90 56 L70 64 L82 96 L56 80 Z')}${spots(lv > 1 ? 3 : 0, [[18, 38, 6], [82, 38, 6], [28, 82, 5], [72, 82, 5]], '#ffe45c')}${lv > 2 ? spots(3, [[28, 52, 4], [72, 52, 4]]) : ''}${paper('M50 28 L62 44 L50 92 L38 44 Z', '#8f6bff')}${face(50, 46, lv, 5.5, 3)}`),
    dragon: (lv) => svg(`<path d="M48 88 V97 M72 88 V97 M92 86 V97" ${O}/>${[0, 1, 2, 3, 4].map((i) => { const x = 34 + i * 12.4, a = i % 2 ? 76 : 62, b = i % 2 ? 62 : 76; return `<path d="M${x} ${a - 8} L${x + 12.4} ${b - 8} V${b + 16} L${x} ${a + 16} Z" fill="${i % 2 ? '#ffd23f' : '#ff7b2e'}" ${O}/>`; }).join('')}${paper('M20 22 L10 2 L32 18 Z M34 20 L48 4 L44 28 Z', '#ffd23f')}${paper('M4 34 L22 18 L44 22 L50 48 L38 72 L10 70 Z', '#ff4d3d')}${shade('M4 34 L10 70 L38 72 L24 48 Z')}${spots(lv, [[42, 74], [55, 72], [67, 76], [80, 72]])}${face(26, 40, lv, 10, 4.5)}${lv > 1 ? `<path d="M10 74 L-4 88 L8 86 L6 98 L18 86 L24 94 L24 76 Z" fill="#ffd23f" ${O.replace('"4"', '"3"')}/>` : ''}`),
    crane: (lv) => svg(`${paper('M44 74 L4 36 L26 82 Z', '#c9b6ff')}${paper('M56 74 L82 26 L74 84 Z', '#c9b6ff')}${paper('M82 26 L98 38 L80 40 Z', '#ffb13d')}${paper('M24 80 L40 4 L58 60 L76 82 L50 97 Z', '#a78bfa')}${shade('M40 4 L58 60 L76 82 L50 97 Z')}${fold('M40 4 L50 97')}${spots(lv, [[40, 34], [36, 54], [50, 62], [62, 78]])}${eye(79, 36, 3.6)}${face(48, 76, lv, 9, 4)}${lv > 1 ? `<path d="M97 38 l0 16 m0 0 l-6 8 h12 z" fill="#ff5d8f" ${O.replace('"4"', '"2.5"')}/>` : ''}`),
  };

  // ---------- Their own tricks (the shared ones are in shared/world.js) ----------
  const run = (el, frames, ms, easing = 'ease-in-out') => {
    if (M.calm || !el.animate) return new Promise((r) => setTimeout(r, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = '50% 90%';
    const a = (el._trick = el.animate(frames, { duration: ms, easing }));
    return new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, ms + 300); });
  };
  const f = (x, y, r = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${sx}, ${sy})` });
  // the blades of what turns: whirl(el, turns)
  const whirl = (el, turns, ms) => { el.querySelectorAll('[data-turn]').forEach((g) => { if (M.calm || !g.animate) return; const [x, y] = g.dataset.turn.split(' '); g.style.transformOrigin = `${x}px ${y}px`; g.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${turns * 360}deg)` }], { duration: ms, easing: 'cubic-bezier(.2, .7, .2, 1)' }); }); };
  const TRICK = {
    jumps(el) { [0, 1, 2].forEach((i) => W.note(240 + i * 90, i * 0.45, 0.32, 'sine', 0.2, 620 + i * 160)); return run(el, [f(0, 0), f(0, 6, 0, 1.2, 0.75), f(-22, -70, -10, 0.9, 1.15), f(-30, 0, 0, 1.2, 0.8), f(6, -80, 8, 0.9, 1.15), f(30, 0, 0, 1.2, 0.8), f(14, -60, -6, 0.9, 1.15), f(0, 0, 0, 1.15, 0.85), f(0, 0)], 1700); },
    loop(el) { W.note(280, 0, 0.8, 'sine', 0.13, 1200); W.note(1200, 0.8, 0.9, 'sine', 0.11, 300); W.bits(el, ['☁️'], 3, { y: 0.9 }); return run(el, [f(0, 0), f(-18, 6, 8), f(60, -30, -20), f(90, -100, -90), f(20, -130, -180), f(-50, -70, -270), f(-20, 0, -350), f(0, 0, -360)], 2200); },
    whirl(el) { [0, 1, 2, 3, 4, 5].forEach((i) => W.note(420 + i * 110, i * 0.11, 0.14, 'triangle', 0.12, 560 + i * 130)); whirl(el, 5, 2200); return run(el, [f(0, 0), f(0, 3, -4, 1.06, 0.95), f(0, -8, 4), f(0, -3, -3), f(0, 0)], 1500); },
    squeeze(el) { [330, 262, 392, 330, 523].forEach((n, i) => W.note(n, i * 0.24, 0.24, 'sawtooth', 0.05)); W.bits(el, ['🔥'], 5, { y: 0.5 }); return run(el, [f(0, 0), f(0, 0, 0, 0.6, 1.12), f(0, 0, 0, 1.22, 0.92), f(0, 0, 0, 0.65, 1.1), f(0, 0, 0, 1.25, 0.9), f(0, 0)], 1500); },
    flap(el) { [0, 1, 2, 3].forEach((i) => W.note(520, i * 0.28, 0.2, 'sine', 0.12, 880)); return run(el, [f(0, 0), f(0, -26, -6, 1, 0.72), f(0, -48, 4, 1, 1.14), f(0, -58, -5, 1, 0.72), f(0, -74, 5, 1, 1.14), f(0, -60, -4, 1, 0.76), f(0, -34, 3, 1, 1.1), f(0, 0, 0, 1.06, 0.92), f(0, 0)], 1900); },
  };
  // how each one goes about the island
  const GOES = {
    boat: ['swims', 'strong'], frog: ['walks', 'plays'], kite: ['flies', 'dances'], cat: ['walks', 'sings'], pinwheel: ['walks', 'rolls'], fish: ['swims', 'dances'],
    plane: ['flies', 'runs'], tulip: ['walks', 'dances'], fan: ['walks', 'plays'], butterfly: ['flies', 'dances'], dragon: ['walks', 'sings'], crane: ['flies', 'strong'],
  };
  const prizes = [
    ['boat', L('El barquet', 'El barquito', 'Little boat'), 'splash'], ['frog', L('La granota botadora', 'La rana saltarina', 'Jumping frog'), TRICK.jumps],
    ['kite', L("L'estel", 'La cometa', 'Kite'), 'dance'], ['cat', L('El moix de paper', 'El gato de papel', 'Paper cat'), 'sing'],
    ['pinwheel', L('El molinet', 'El molinillo', 'Pinwheel'), TRICK.whirl], ['fish', L('El peix', 'El pez', 'Fish'), 'splash'],
    ['plane', L("L'avió de paper", 'El avión de papel', 'Paper plane'), TRICK.loop], ['tulip', L('La tulipa', 'El tulipán', 'Tulip'), 'dance'],
    ['fan', L('El ventall', 'El abanico', 'Fan'), 'wave'], ['butterfly', L('La papallona', 'La mariposa', 'Butterfly'), 'fly'],
    ['dragon', L('El drac acordió', 'El dragón acordeón', 'Accordion dragon'), TRICK.squeeze], ['crane', L('La grua', 'La grulla', 'Crane'), TRICK.flap],
  ].map(([id, name, trick]) => ({ id, name, trick, traits: GOES[id], draw: DRAW[id] }));

  // ---------- The landmark: a pop-up book, and a village that stands up as she wins ----------
  const house = (x, y, w, h, wall, roof) => `<path d="M${x} ${y} v${-h} h${w} v${h} Z" fill="${wall}" ${O}/><path d="M${x + w / 2} ${y - h} h${w / 2} v${h} h${-w / 2} Z" fill="#2a1f5c" opacity=".12"/><path d="M${x - 5} ${y - h} L${x + w / 2} ${y - h - w * 0.62} L${x + w + 5} ${y - h} Z" fill="${roof}" ${O}/><path d="M${x + w / 2 - 5} ${y} v-14 h10 v14" fill="#7a4a2a" ${O.replace('"4"', '"3"')}/>`;
  const book = ({ have, total }) => {
    const up = (n) => have >= Math.min(n, total);
    return `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg">${up(12) ? `<path d="M22 30 Q85 62 148 30" fill="none" ${O.replace('"4"', '"2.5"')}/>${['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff', '#ff9f1c'].map((c, i) => `<path d="M${34 + i * 23} ${[37, 43, 45, 43, 37][i]} l14 0 l-7 14 Z" fill="${c}" ${O.replace('"4"', '"2.5"')}/>`).join('')}` : ''}
    ${up(9) ? house(68, 108, 34, 62, '#fff6e0', '#8f6bff') : ''}${up(3) ? house(20, 112, 34, 34, '#ffd9a0', '#ff5d8f') : `<path d="M20 112 v-34 h34 v34" fill="none" ${O.replace('"4"', '"2.5" stroke-dasharray="6 7"')} opacity=".5"/>`}
    ${up(6) ? `<path d="M130 112 L138 58 h10 L156 112 Z" fill="#fff6e0" ${O}/><g transform="translate(143 60)">${[20, 110, 200, 290].map((a, i) => `<path transform="rotate(${a})" d="M0 0 L0 -32 L14 -25 Z" fill="${['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][i]}" ${O.replace('"4"', '"3"')}/>`).join('')}</g><circle cx="143" cy="60" r="4" fill="${INK}"/>` : `<path d="M116 112 v-34 h34 v34" fill="none" ${O.replace('"4"', '"2.5" stroke-dasharray="6 7"')} opacity=".5"/>`}
    ${up(1) ? `<path d="M56 116 l12 -30 l12 30 Z" fill="#4fb83a" ${O}/>` : ''}${up(8) ? `<path d="M100 118 l11 -26 l11 26 Z" fill="#7ed957" ${O}/>` : ''}
    <path d="M85 108 Q48 98 6 110 V136 Q48 124 85 136 Q122 124 164 136 V110 Q122 98 85 108 Z" fill="#fff6e0" ${O}/><path d="M85 108 Q122 98 164 110 V136 Q122 124 85 136 Z" fill="#2a1f5c" opacity=".12"/><path d="M85 108 V136" ${O}/><path d="M20 118 Q48 111 72 119 M98 119 Q122 111 150 118" fill="none" stroke="#7ed957" stroke-width="5" stroke-linecap="round"/></svg>`;
  };

  // the row of her own crafts, and of the visitors: upright and sideways
  const ROW = [[87.5, 77, 66, 78], [12.5, 77, 22, 82], [62.5, 77, 50, 78], [37.5, 77, 36, 78]];
  const spotsFor = (i, j) => [0, 1, 2].map((k) => [ROW[k][i], ROW[k][j]]);

  // It has no rounds and no stars: she makes one, tries it and changes one thing
  const words = {
    next: [L('Feis una manualitat i vendrà!', '¡Haced una manualidad y vendrá!', 'Make a craft and it will come!'), L('Provau-la i farà un truc!', '¡Probadla y hará un truco!', 'Try it and it learns a trick!'), L("Canviau-ne una cosa i tornarà d'or!", '¡Cambiadle una cosa y será de oro!', 'Change one thing and it turns gold!')],
    play: L('A fer-ne una!', '¡A hacer una!', "Let's make one!"), steps: ['▶️', '✂️', '🎁'],
  };
  W.add({ id: 'crafts', name: L('El poble de paper', 'El pueblo de papel', 'Paper Town'), words, orb: false, lamps: { up: [[7, 70], [93, 70]], side: [[4, 77], [96, 77]] }, ground: ['#2f9fd0', '#1b5f86'], landmark: book, prizes, spots: { up: spotsFor(0, 1), side: spotsFor(2, 3) }, mount: 'scene', own: { O, INK, ROW, prizes } });
})();
