// The scene of memory, La casa de l'arbre: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its tree are in memory.js.
// One long gutter winds down a twisted tree past twelve places, no two of them alike. She pulls the rope, the basket tips and what is in it
// rolls down to Nou; each prize that lives by the way does something to it that lasts (light, paint, music, speed, two of it) or changes its
// way (over the next one, up, down, anywhere). She drags them to other places, or into the basket, and then they are the ones who roll. The
// way has things of its own (a bell, a leaf, a puddle…), so it is a toy before the first prize. No marks, nothing to win.
//   rules (own.rules)  what each one does, with no drawing: scripts/test.mjs proves that every order ends
//   WAYS               the way, the places and the tree, set by hand for upright and for sideways; layout() fits them to the box there is
//   frame(dt)          the one clock: what rolls, the rope and the basket. It rests under a card or a parcel (api.every)
// Saved with the island: places (the twelve ids in the order of the way), pulled, moved (the finger has been shown).
(function () {
  const M = window.Mellis, W = M.world, own = W.def('memory').own;
  const L = (ca, es, en) => ({ ca, es, en });
  const { INK, NOU, bare } = own;
  const T = {
    all: L('Mirau, tot l’arbre fa llum!', '¡Mirad, todo el árbol brilla!', 'Look, the whole tree is shining!'),
    rope: L('Estira la corda!', '¡Tira de la cuerda!', 'Pull the rope!'),
  };

  // ---------- The way down and the tree ----------
  // way: [x, y, what is there] (a number = a place, in/out = behind the trunk, a word = a thing of the way), in a box of `box`; runs: the
  // places each stretch has; seats: what each place is; trunk: [x, y, half its width]; limbs: [from, bend, to, how thick]
  const WAYS = {
    up: {
      box: [298, 480], runs: [3, 3, 2, 2, 2],
      way: [[300, 56], [256, 74, 0], [222, 92], [196, 95, 'bell'], [168, 88], [142, 88, 1], [112, 92], [80, 112, 'leaf'], [38, 118, 2], [15, 128], [14, 146], [34, 156], [64, 160], [92, 172, 3], [134, 186, 'logs'], [180, 180, 4], [222, 180], [262, 196, 5], [286, 206], [288, 224], [258, 240], [224, 250, 6], [184, 259, 'in'], [108, 264, 'out'], [58, 268, 7], [18, 276], [13, 294], [34, 306], [66, 316, 'shroom'], [118, 332, 8], [172, 344, 'puddle'], [232, 340, 9], [280, 350], [287, 370], [262, 384], [222, 390, 'wheel'], [176, 402, 10], [118, 412], [60, 418, 11], [18, 428], [13, 446], [30, 464], [70, 468], [212, 468]],
      trunk: [[128, -20, 15], [146, 60, 17], [138, 108, 22], [158, 146, 28], [180, 178, 38], [166, 222, 30], [142, 262, 30], [132, 304, 27], [146, 350, 30], [172, 392, 40], [152, 440, 44], [142, 500, 100]],
      limbs: [[146, 58, 200, 34, 306, 12, 15], [140, 104, 84, 84, 8, 104, 13], [172, 214, 236, 222, 306, 176, 15], [144, 256, 90, 226, 4, 226, 14], [136, 316, 220, 372, 306, 330, 15], [160, 376, 90, 398, 6, 366, 13]],
      seats: ['swing', 'cabin red', 'nest', 'hammock', 'hollow', 'cabin yellow', 'net', 'cabin purple', 'fungus', 'swing', 'hollow', 'cap'], hang: { 0: 20, 5: 150, 7: 200, 9: 286 },
      leaves: [[10, 26, 46], [92, 14, 50], [206, 8, 46], [288, 20, 44], [6, 92, 30], [232, 142, 26], [296, 150, 30], [4, 214, 32], [292, 300, 34], [110, 224, 22], [8, 366, 30], [84, 366, 20], [292, 408, 26]],
      front: [[-6, 6, 40, 20], [118, -14, 34, -12], [300, 2, 34, -30], [-10, 196, 24, 60], [306, 268, 24, -70], [-12, 392, 26, 40]],
    },
    side: {
      box: [450, 305], runs: [5, 3, 4],
      way: [[452, 48], [410, 64, 0], [388, 78], [362, 82, 'bell'], [340, 74], [318, 72, 1], [270, 80], [222, 72, 2], [176, 74], [128, 84, 3], [84, 88, 'leaf'], [38, 98, 4], [13, 108], [12, 128], [40, 146], [84, 160, 5], [146, 170, 'logs'], [214, 160, 6], [272, 158, 'shroom'], [332, 168, 7], [386, 170, 'puddle'], [430, 180], [438, 204], [424, 226], [394, 238, 8], [340, 246], [286, 240, 9], [262, 238, 'in'], [204, 240, 'out'], [160, 244, 10], [112, 248, 'wheel'], [64, 246, 11], [20, 256], [13, 276], [34, 294], [90, 297], [366, 297]],
      trunk: [[250, -20, 16], [226, 34, 18], [236, 84, 22], [222, 124, 28], [214, 156, 38], [228, 200, 28], [234, 238, 30], [226, 272, 44], [222, 330, 96]],
      limbs: [[230, 26, 330, 22, 460, 4, 14], [226, 30, 120, 26, -8, 8, 13], [232, 92, 120, 120, -8, 106, 14], [230, 100, 340, 122, 460, 96, 14], [224, 186, 330, 210, 460, 178, 14], [228, 208, 120, 214, -8, 186, 13]],
      seats: ['swing', 'hammock', 'cabin red', 'nest', 'cabin yellow', 'net', 'hollow', 'cabin purple', 'swing', 'cap', 'cabin blue', 'fungus'], hang: { 0: 6, 4: 14, 7: 112, 8: 180, 10: 200 },
      leaves: [[4, 8, 40], [84, 0, 42], [170, 2, 34], [286, -2, 40], [380, 0, 38], [448, 22, 36], [4, 128, 26], [130, 128, 22], [290, 116, 22], [446, 110, 28], [6, 206, 26], [330, 206, 18], [448, 218, 24]],
      front: [[-8, 0, 32, 20], [140, -14, 28, -10], [440, -6, 30, -30], [-12, 170, 22, 60]],
    },
  };
  // How one goes from a stretch to another: the place above, the one below, the first one of the stretch above
  for (const w of Object.values(WAYS)) {
    const x = [], run = [];
    w.way.forEach((q) => { if (typeof q[2] === 'number') x[q[2]] = q[0]; });
    w.runs.forEach((n, r) => { for (let k = 0; k < n; k++) run.push(r); });
    const near = (i, r, none) => { const all = run.map((q, j) => j).filter((j) => run[j] === r); return all.length ? all.sort((a, b) => Math.abs(x[a] - x[i]) - Math.abs(x[b] - x[i]))[0] : none; };
    w.up = x.map((_, i) => near(i, run[i] - 1, -1)); w.down = x.map((_, i) => near(i, run[i] + 1, x.length)); w.first = x.map((_, i) => run.indexOf(Math.max(0, run[i] - 1)));
  }

  // ---------- The rules ----------
  const PLACES = 12, MOST = 12;                                    // MOST: things in one run, however many times they are split
  // In the order of the way, until she moves them. One or two lanterns stay dark with it: which one to move is hers to find out
  const FIRST = ['mouse', 'woodpecker', 'firefly', 'owl', 'ladybird', 'cricket', 'frog', 'fox', 'rabbit', 'hedgehog', 'mole', 'pica'];
  const ONCE = ['rabbit', 'owl', 'pica'];                          // they send it back: once to each thing, so every run ends
  const rules = {
    PLACES, MOST, FIRST, ONCE,
    // The saved order, whatever it holds: each prize once, the new ones where there is room
    order(saved, ids) {
      const all = [...new Set([...(Array.isArray(saved) ? saved : []), ...FIRST, ...ids])].filter((x) => ids.includes(x));
      return all.slice(0, PLACES);
    },
    // The lanterns hang between two places: one that glows lights the two beside it
    lights: (i) => [i - 1, i].filter((k) => k >= 0),
    // What stays on a thing; whoever rolls down has its own from the start (the firefly in the basket glows)
    gift(id, level) {
      const more = level > 1, d = id === 'firefly' ? { light: more ? 2 : 1 } : id === 'ladybird' ? { paint: more ? 2 : 1 } : id === 'cricket' ? { song: more ? 2 : 1 } : id === 'mouse' ? { fast: more ? 99 : 4 } : null;
      return level === 3 ? { ...d, gold: 1 } : d;
    },
    // What `id` does at `level` to a thing at place `at`: { to: the next place it will meet (12 = Nou), … }. way = one of WAYS, room = how many more there may be
    deed(id, level, it, at, way, room, rnd = Math.random) {
      const more = level > 1, up = way.up[at], d = { to: at + 1 };
      if (ONCE.includes(id) && it.once.includes(id)) return d;
      if (id === 'frog') { d.to = Math.min(PLACES, at + (more ? 3 : 2)); d.how = 'spit'; }
      if (id === 'rabbit') { d.how = 'kick'; if (up >= 0) d.to = more && way.up[up] >= 0 ? way.up[up] : up; }
      if (id === 'owl') { d.how = 'carry'; d.to = more ? 0 : way.first[at]; }
      if (id === 'mole') { d.how = 'dig'; d.to = way.down[at]; if (more && room) d.extra = '🌰'; }
      if (id === 'pica') { d.how = 'carry'; do d.to = Math.floor(rnd() * PLACES); while (Math.abs(d.to - at) < 2); if (more && room) d.extra = '💍'; }
      if (id === 'woodpecker') { d.how = 'peck'; d.n = Math.min(more ? 2 : 1, room); }
      if (id === 'hedgehog') d.how = 'roll';
      if (['firefly', 'ladybird', 'cricket', 'mouse'].includes(id)) d.how = 'touch';
      if (id === 'fox') { d.how = 'cups'; d.swap = true; }
      const gift = rules.gift(id, level);
      if (gift) d.gift = gift;
      return d;
    },
  };
  own.rules = rules; own.WAYS = WAYS;

  // ---------- The foods of her pantry (the game keeps them: 'deck-i': 1, or 2 when golden) ----------
  const FOODS = {
    classic: ['🌰', '🥜', '🍄', '🫐', '🍯'], sums: ['🍎', '🍐', '🍊', '🍋', '🍇'], friends: ['🍓', '🍒', '🍑', '🥝', '🍌'], doubles: ['🥕', '🌽', '🥦', '🎃', '🫛'],
    clock: ['🧀', '🥖', '🥐', '🥨', '🧇'], money: ['🍪', '🍩', '🧁', '🍫', '🍬'], english: ['🥞', '🍰', '🥧', '🍮', '🍭'], mix: ['🍉', '🍍', '🥥', '🥭', '🍈'],
  };
  function pantry() {
    const p = M.store.get('mellis.memory.pantry', null);
    if (!p || typeof p !== 'object') return [];
    return Object.keys(p).map((k) => { const [d, i] = k.split('-'); return { food: (FOODS[d] || [])[i], gold: p[k] === 2 }; }).filter((x) => x.food && x.food !== '🌰');
  }

  // ---------- Drawings ----------
  const o = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (box, body) => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const NUT = svg('0 0 40 40', `<path d="M3 18 Q4 5 20 3 Q36 5 37 18 L34 20 Q34 37 20 38 Q6 37 6 20 Z" fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round"/><path d="M6 17 Q6 37 20 38 Q34 37 34 17 Z" fill="#c67a35" ${o()}/><path d="M12 20 q0 9 5 13" fill="none" stroke="#f0b878" stroke-width="3.4" stroke-linecap="round"/><path d="M3 18 Q4 5 20 5 Q36 5 37 18 Q20 24 3 18 Z" fill="#7d4a2a" ${o()}/><path d="M20 5 V1.6" ${o(4)}/><path d="M10 12 l5 5 M18 9 l6 8 M27 9 l4 6" stroke="#5d331b" stroke-width="2" stroke-linecap="round"/>`);
  const SHELL = svg('0 0 60 26', `<path d="M2 3 Q4 24 30 24 Q56 24 58 3 Q30 11 2 3 Z" fill="#b0703a" ${o(3.4)}/><path d="M14 12 q3 6 8 8 M46 12 q-3 6 -8 8 M30 12 v8" fill="none" stroke="#7d4a2a" stroke-width="2.4" stroke-linecap="round"/>`);
  const LAMP = (c) => svg('0 0 30 44', `<path d="M15 0 V10" ${o(2.6)}/><path d="M9 12 Q15 5 21 12 Z" fill="#8a5a3c" ${o(2.6)}/><path d="M7 13 H23 L25 33 Q15 38 5 33 Z" fill="#8fa3b8" ${o(2.6)}/><g><path d="M7 13 H23 L25 33 Q15 38 5 33 Z" fill="${c}" ${o(2.6)}/><path d="M15 17 q6 7 0 13 q-6 -6 0 -13 z" fill="#fffbe0"/></g><path d="M8 38 H22" ${o(3)}/>`);
  const LIGHTS = ['#ffd23f', '#ff8fc4', '#7be0ff', '#a5e65a'];
  const HOLE = svg('0 0 60 26', `<path d="M4 24 Q6 6 30 5 Q54 6 56 24 Z" fill="#8a5a34" ${o()}/><ellipse cx="30" cy="16" rx="15" ry="6.5" fill="#3d2438" ${o(2.4)}/>`);
  const CUP = svg('0 0 40 36', `<path d="M4 34 Q2 6 20 5 Q38 6 36 34 Z" fill="#8f4fd6" ${o()}/><path d="M5 26 q15 5 30 0" stroke="#ffd23f" stroke-width="4" fill="none"/><circle cx="20" cy="15" r="3" fill="#ffd23f"/>`);
  const BASKET = svg('0 0 60 50', `<path d="M5 14 L12 47 H48 L55 14 Z" fill="#d99a4e" ${o()}/><path d="M9 25 H51 M11 36 H49 M22 15 L25 46 M38 15 L35 46" stroke="#a86a2c" stroke-width="2.6"/><rect x="2" y="9" width="56" height="9" rx="4.5" fill="#efb567" ${o()}/>`);
  const WHEEL = svg('0 0 50 50', `<circle cx="25" cy="25" r="21" fill="#efb567" ${o()}/><path d="M25 6 V44 M6 25 H44 M12 12 L38 38 M38 12 L12 38" stroke="#a86a2c" stroke-width="3"/><circle cx="25" cy="25" r="6" fill="#e5533b" ${o()}/>`);

  // ---------- The tree, for the box there is: [behind, the way, in front of what rolls] ----------
  const LEAF = { blossom: ['#7cbf7a', '#ffc4dc', '#ffe3ee', '#ff9cc4'], spring: ['#6fbf62', '#8fd477', '#b5e693', '#ffb7d5'], summer: ['#4fae5b', '#6cc466', '#9bdc7c', '#c9ef9a'], autumn: ['#d9772e', '#f09a37', '#f9bd4d', '#ffe08a'], winter: ['#4c9a83', '#69b39a', '#9ad3bd', '#ffffff'] };
  const ROOF = { red: ['#e5533b', '#ff8a6b'], yellow: ['#ffb52e', '#ffd873'], purple: ['#8f6bff', '#b9a2ff'], blue: ['#38a3e8', '#8fd3ff'] };
  const f1 = (n) => n.toFixed(1), dot = (x, y, r, c, more = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${more}/>`;
  // A clump of leaves: round shapes, the light on top of them, and leaves (or blossom, or snow) here and there
  function clump(r, tone, k = 0) {
    const [a, b, c, d] = tone, n = 7, out = [];
    for (let i = 0; i < n; i++) { const q = i / n * 6.283 + k; out.push(dot(Math.cos(q) * r * 0.62, Math.sin(q) * r * 0.42, r * (0.42 + ((i * 3 + k) % 4) * 0.035), a)); }
    out.push(dot(0, 0, r * 0.6, a));
    [[-0.42, -0.3, 0.3], [0.1, -0.42, 0.34], [0.5, -0.16, 0.26], [-0.1, 0.1, 0.24]].forEach(([x, y, q]) => out.push(dot(x * r, y * r, q * r, b)));
    [[-0.5, -0.4, 0.13], [0.04, -0.56, 0.16], [0.5, -0.28, 0.11]].forEach(([x, y, q]) => out.push(dot(x * r, y * r, q * r, c)));
    [[-0.7, 0.12, 20], [-0.24, 0.32, -30], [0.34, 0.24, 14], [0.74, 0.02, -24], [0.2, -0.12, 40]].forEach(([x, y, q], i) => out.push(`<path transform="translate(${f1(x * r)} ${f1(y * r)}) rotate(${q + k * 9})" d="M-7 0 Q0 -7 8 0 Q0 6 -7 0 Z" fill="${i % 2 ? d : c}"/>`));
    return out.join('');
  }
  // A spray that hangs in front, near the eye
  const spray = (r, tone) => `<path d="M${-r} 0 Q0 ${-r * 0.2} ${r} ${r * 0.1}" stroke="#7a4d2e" stroke-width="4" fill="none" stroke-linecap="round"/>` + [-0.8, -0.45, -0.1, 0.25, 0.6, 0.95].map((x, i) => `<path transform="translate(${f1(x * r)} ${f1((i % 2 ? 1 : -1) * r * 0.06)}) rotate(${i % 2 ? 62 : -48})" d="M0 0 Q${f1(r * 0.2)} ${f1(-r * 0.24)} ${f1(r * 0.62)} 0 Q${f1(r * 0.2)} ${f1(r * 0.24)} 0 0 Z" fill="${tone[i % 2]}"/><path transform="translate(${f1(x * r)} ${f1((i % 2 ? 1 : -1) * r * 0.06)}) rotate(${i % 2 ? 62 : -48})" d="M3 0 H${f1(r * 0.5)}" stroke="${tone[2]}" stroke-width="1.8" stroke-linecap="round"/>`).join('');

  function tree(g, season) {
    const { w, h, W, X, Y, k, size, at, floor, plan } = g, tone = LEAF[season] || LEAF.summer, snow = season === 'winter', O = (n) => o(n * Math.min(1.35, k));
    // The wood far away: paler the farther it is, and the sky over it
    const far = (y0, step, c, tall) => { let d = `M-10 ${h} V${f1(y0)}`; for (let x = -10, i = 0; x < w + 20; x += step, i++) { const t = tall * (0.5 + ((i * 37) % 10) / 14); d += ` Q${f1(x + step * 0.1)} ${f1(y0 - t)} ${f1(x + step / 2)} ${f1(y0 - t)} Q${f1(x + step * 0.9)} ${f1(y0 - t)} ${f1(x + step)} ${f1(y0)}`; } return `<path d="${d} V${h} Z" fill="${c}"/>`; };
    const mist = { autumn: ['#f7e3bd', '#efcf9a', '#dfb87c'], winter: ['#e6f3f5', '#cfe7e8', '#b0d6d3'] }[season] || ['#d3f0d2', '#b4e2b8', '#93d09b'];
    const stems = (y0, n, c, q) => Array.from({ length: n }, (_, i) => { const x = (i + 0.3 + ((i * 7) % 5) / 9) * w / n; return `<path d="M${f1(x)} ${h} L${f1(x + q * 0.2)} ${f1(y0)} L${f1(x + q * 0.8)} ${f1(y0)} L${f1(x + q)} ${h} Z" fill="${c}"/>`; }).join('');
    const wood = far(h * 0.42, w / 4.4, mist[0], h * 0.2) + far(h * 0.6, w / 5.6, mist[1], h * 0.2) + stems(h * 0.6, 6, mist[2], 9) + far(h * 0.84, w / 7, mist[2], h * 0.12);
    const rays = [0.18, 0.42, 0.68].map((x, i) => `<path d="M${f1(w * x)} -10 L${f1(w * x + 26 + i * 8)} -10 L${f1(w * x - 60 + i * 12)} ${h} L${f1(w * x - 140 + i * 12)} ${h} Z" fill="#fffbe0" opacity=".2"/>`).join('');
    const grass = `<path d="M-5 ${h + 5} V${floor - 6} Q${w * 0.25} ${floor - 20} ${w * 0.5} ${floor - 8} T${w + 5} ${floor - 14} V${h + 5} Z" fill="${snow ? '#8fcfa0' : '#79c267'}"/>` + Array.from({ length: 11 }, (_, i) => { const x = (i * 0.097 + 0.02) * w, y = floor + 6 - (i % 3) * 5; return `<path d="M${f1(x)} ${y} q-2 -7 -5 -9 M${f1(x)} ${y} q1 -8 5 -10" stroke="${snow ? '#5fae7c' : '#4f9c45'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }).join('');
    // The trunk twists: its two sides, and the grain that goes round with it
    const spine = curve(plan.trunk.map(([x, y, q]) => [X(x), Y(y), q * k])).filter((_, i) => i % 3 === 0), sideOf = (q) => spine.map(([x, y, half]) => [x + half * q, y]);
    const line = (p) => p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(' L');
    const bark = `<path d="M${line(sideOf(-1))} L${line(sideOf(1).reverse())} Z" fill="#b0743f" ${O(3.4)}/><path d="M${line(sideOf(-0.8))} L${line(sideOf(-0.42).reverse())} Z" fill="#cc9159"/><path d="M${line(sideOf(0.62))} L${line(sideOf(0.94).reverse())} Z" fill="#8f5a30"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.floor(spine.length * (0.06 + i * 0.15)), part = spine.slice(a, a + Math.floor(spine.length * 0.2)); return `<path d="M${line(part.map(([x, y, half], j) => [x + half * (0.75 - 1.5 * j / part.length), y]))}" fill="none" stroke="#7d4a27" stroke-width="${f1(2.6 * k)}" stroke-linecap="round"/>`; }).join('');
    const limb = ([x0, y0, cx, cy, x1, y1, t]) => {
      const p = [X(x0), Y(y0)], c = [X(cx), Y(cy)], e = [X(x1), Y(y1)], q = t * k, d = (a, b) => `M${f1(p[0])} ${f1(p[1] - a)} Q${f1(c[0])} ${f1(c[1] - a * 0.7)} ${f1(e[0])} ${f1(e[1] - b)} L${f1(e[0])} ${f1(e[1] + b)} Q${f1(c[0])} ${f1(c[1] + a * 0.7)} ${f1(p[0])} ${f1(p[1] + a)} Z`;
      return `<path d="${d(q * 0.8, q * 0.22)}" fill="#a86c3b" ${O(3.2)}/><path d="M${f1(p[0])} ${f1(p[1] - q * 0.3)} Q${f1(c[0])} ${f1(c[1] - q * 0.24)} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${snow ? '#fff' : '#cc9159'}" stroke-width="${f1(q * 0.3)}" stroke-linecap="round"/>`;
    };
    // What each place is
    const s = size, rope = (x, y, x1, y1) => `<path d="M${f1(x)} ${f1(y)} L${f1(x1)} ${f1(y1)}" ${o(5)}/><path d="M${f1(x)} ${f1(y)} L${f1(x1)} ${f1(y1)}" stroke="#f0c982" stroke-width="2"/>`;
    const near = [], SEAT = {
      cabin(x, y, i, c) {
        const a = s * 0.66, t = y - s * 1.02, [r0, r1] = ROOF[c], up = plan.hang[i] != null ? rope(x - a * 0.6, t, x - a * 0.4, Y(plan.hang[i])) + rope(x + a * 0.6, t, x + a * 0.4, Y(plan.hang[i])) : '';
        const roof = `M${f1(x - a - 7)} ${f1(t + 5)} Q${f1(x - a * 0.4)} ${f1(t - s * 0.12)} ${f1(x)} ${f1(t - s * 0.4)} Q${f1(x + a * 0.4)} ${f1(t - s * 0.12)} ${f1(x + a + 7)} ${f1(t + 5)} Z`;
        near.push(`<path d="M${f1(x - a)} ${f1(t + 4)} V${f1(y + 7)} M${f1(x + a)} ${f1(t + 4)} V${f1(y + 7)}" ${o(9 * k)}/><path d="M${f1(x - a)} ${f1(t + 6)} V${f1(y + 6)} M${f1(x + a)} ${f1(t + 6)} V${f1(y + 6)}" stroke="#d99a5b" stroke-width="${f1(4.4 * k)}" stroke-linecap="round"/><path class="shade" d="M${f1(x - a)} ${f1(t + 4)} V${f1(y + 7)} M${f1(x + a)} ${f1(t + 4)} V${f1(y + 7)}" stroke="#171a4a" stroke-width="${f1(9 * k)}" stroke-linecap="round"/>`);
        return `${up}<path d="M${f1(x - a)} ${f1(t)} H${f1(x + a)} V${f1(y + 6)} H${f1(x - a)} Z" fill="#ffe6b0" ${O(3)}/><path d="M${f1(x - a)} ${f1(t + s * 0.36)} h${f1(a * 2)} M${f1(x - a)} ${f1(t + s * 0.7)} h${f1(a * 2)}" stroke="#eec688" stroke-width="2.4"/><path d="${roof}" fill="${r0}" ${O(3.2)}/><path d="M${f1(x - a * 0.7)} ${f1(t)} Q${f1(x - a * 0.2)} ${f1(t - s * 0.1)} ${f1(x)} ${f1(t - s * 0.27)}" fill="none" stroke="${r1}" stroke-width="${f1(4.4 * k)}" stroke-linecap="round"/>` +
          (snow ? `<path d="M${f1(x - a * 0.5)} ${f1(t - s * 0.14)} Q${f1(x)} ${f1(t - s * 0.52)} ${f1(x + a * 0.5)} ${f1(t - s * 0.14)} q-6 7 -${f1(a * 0.25)} 1 q-6 8 -${f1(a * 0.25)} 1 q-6 8 -${f1(a * 0.25)} 0 q-5 6 -${f1(a * 0.25)} -2 Z" fill="#fff"/>` : '') +
          (c === 'red' ? `<path d="M${f1(x)} ${f1(t - s * 0.38)} V${f1(t - s * 0.68)} l${f1(s * 0.26)} ${f1(s * 0.1)} l-${f1(s * 0.26)} ${f1(s * 0.1)}" fill="#ff6fb5" ${O(2.6)}/>` : '');
      },
      hollow(x, y) { const a = s * 0.54, t = y - s * 1.08; return `<path d="M${f1(x - a)} ${f1(y + 4)} Q${f1(x - a * 1.16)} ${f1(t)} ${f1(x)} ${f1(t)} Q${f1(x + a * 1.16)} ${f1(t)} ${f1(x + a)} ${f1(y + 4)} Z" fill="#8f5a30" ${O(3.2)}/><path d="M${f1(x - a + 6)} ${f1(y + 4)} Q${f1(x - a)} ${f1(t + 7)} ${f1(x)} ${f1(t + 7)} Q${f1(x + a)} ${f1(t + 7)} ${f1(x + a - 6)} ${f1(y + 4)} Z" fill="#ffe3a0" ${O(2.4)}/>`; },
      swing(x, y, i) { const a = s * 0.52, t = Y(plan.hang[i]); return rope(x - a, y + 6, x - a * 0.5, t) + rope(x + a, y + 6, x + a * 0.5, t) + `<path d="M${f1(x - a - 5)} ${f1(y + 3)} H${f1(x + a + 5)} Q${f1(x + a)} ${f1(y + 20 * k)} ${f1(x)} ${f1(y + 21 * k)} Q${f1(x - a)} ${f1(y + 20 * k)} ${f1(x - a - 5)} ${f1(y + 3)} Z" fill="#e5533b" ${O(3)}/><path d="M${f1(x - a * 0.5)} ${f1(y + 15 * k)} Q${f1(x)} ${f1(y + 19 * k)} ${f1(x + a * 0.5)} ${f1(y + 15 * k)}" stroke="#ff9d86" stroke-width="3" fill="none" stroke-linecap="round"/>`; },
      nest(x, y) { const a = s * 0.6; return `<path d="M${f1(x - a)} ${f1(y - s * 0.26)} Q${f1(x - a)} ${f1(y + s * 0.34)} ${f1(x)} ${f1(y + s * 0.34)} Q${f1(x + a)} ${f1(y + s * 0.34)} ${f1(x + a)} ${f1(y - s * 0.26)} Q${f1(x)} ${f1(y - s * 0.02)} ${f1(x - a)} ${f1(y - s * 0.26)} Z" fill="#c08a4c" ${O(3)}/><path d="M${f1(x - a * 0.9)} ${f1(y - s * 0.06)} l${f1(a * 0.8)} ${f1(s * 0.28)} M${f1(x - a * 0.4)} ${f1(y - s * 0.02)} l${f1(a)} ${f1(s * 0.24)} M${f1(x + a * 0.9)} ${f1(y - s * 0.06)} l${f1(-a * 0.8)} ${f1(s * 0.28)} M${f1(x - a - 5)} ${f1(y - s * 0.34)} l10 14 M${f1(x + a + 6)} ${f1(y - s * 0.36)} l-10 14" stroke="#7d4a27" stroke-width="2.6" stroke-linecap="round" fill="none"/>`; },
      hammock(x, y, i) { const a = s * 0.86, d = `M${f1(x - a)} ${f1(y - s * 0.42)} Q${f1(x - a * 0.6)} ${f1(y + 4)} ${f1(x)} ${f1(y + 5)} Q${f1(x + a * 0.6)} ${f1(y + 4)} ${f1(x + a)} ${f1(y - s * 0.42)}`; return rope(x - a, y - s * 0.4, x - a - s * 0.24, y - s * 0.86) + rope(x + a, y - s * 0.4, x + a + s * 0.24, y - s * 0.86) + `<path d="${d}" fill="none" ${o(23 * k)}/><path d="${d}" fill="none" stroke="#2ec4b6" stroke-width="${f1(17 * k)}"/><path d="${d}" fill="none" stroke="#fff3d6" stroke-width="${f1(17 * k)}" stroke-dasharray="${f1(7 * k)} ${f1(11 * k)}"/>`; },
      net(x, y) { const a = s * 0.8, t = y - s * 0.62, d = `M${f1(x - a)} ${f1(t)} Q${f1(x - a * 0.7)} ${f1(y + 9)} ${f1(x)} ${f1(y + 10)} Q${f1(x + a * 0.7)} ${f1(y + 9)} ${f1(x + a)} ${f1(t)}`; let m = ''; for (let q = -3; q <= 3; q++) m += `M${f1(x + q * a / 4)} ${f1(y - s * 0.5 + (3 - Math.abs(q)) * s * 0.02)} Q${f1(x + q * a / 4.6)} ${f1(y - s * 0.1)} ${f1(x + q * a / 6)} ${f1(y + 9 - Math.abs(q))} `; return `<path d="${d} Q${f1(x)} ${f1(y - s * 0.3)} ${f1(x - a)} ${f1(t)} Z" fill="#fff8e0" opacity=".5"/><path d="${m} M${f1(x - a * 0.9)} ${f1(y - s * 0.34)} Q${f1(x)} ${f1(y + s * 0.04)} ${f1(x + a * 0.9)} ${f1(y - s * 0.34)} M${f1(x - a * 0.76)} ${f1(y - s * 0.12)} Q${f1(x)} ${f1(y + s * 0.12)} ${f1(x + a * 0.76)} ${f1(y - s * 0.12)}" fill="none" stroke="#e08a3c" stroke-width="2.4"/><path d="${d}" fill="none" ${o(6)}/><path d="${d}" fill="none" stroke="#f0a24a" stroke-width="2.6"/>${rope(x - a, t, x - a - 4, t - s * 0.3)}${rope(x + a, t, x + a + 4, t - s * 0.3)}`; },
      fungus(x, y) { const a = s * 0.68; return `<path d="M${f1(x - a)} ${f1(y + 4)} Q${f1(x - a * 0.8)} ${f1(y + s * 0.4)} ${f1(x)} ${f1(y + s * 0.38)} Q${f1(x + a * 0.8)} ${f1(y + s * 0.4)} ${f1(x + a)} ${f1(y + 4)} Z" fill="#ff8a5c" ${O(3)}/><path d="M${f1(x - a * 0.6)} ${f1(y + s * 0.2)} Q${f1(x)} ${f1(y + s * 0.34)} ${f1(x + a * 0.6)} ${f1(y + s * 0.2)}" stroke="#ffd0b0" stroke-width="${f1(4 * k)}" stroke-dasharray="1 ${f1(10 * k)}" stroke-linecap="round" fill="none"/>`; },
      cap(x, y) { const a = s * 0.78, t = y - s * 0.94; return `<path d="M${f1(x - s * 0.46)} ${f1(t)} Q${f1(x - s * 0.42)} ${f1(y - s * 0.4)} ${f1(x - s * 0.54)} ${f1(y + 8)} H${f1(x + s * 0.54)} Q${f1(x + s * 0.42)} ${f1(y - s * 0.4)} ${f1(x + s * 0.46)} ${f1(t)} Z" fill="#fff3dc" ${O(3)}/><path d="M${f1(x - a)} ${f1(t + 6)} Q${f1(x - a * 0.86)} ${f1(t - s * 0.46)} ${f1(x)} ${f1(t - s * 0.46)} Q${f1(x + a * 0.86)} ${f1(t - s * 0.46)} ${f1(x + a)} ${f1(t + 6)} Q${f1(x)} ${f1(t - 6)} ${f1(x - a)} ${f1(t + 6)} Z" fill="#f0443e" ${O(3.2)}/>${dot(x - a * 0.5, t - s * 0.12, 5 * k, '#fff')}${dot(x + a * 0.04, t - s * 0.27, 6.4 * k, '#fff')}${dot(x + a * 0.56, t - s * 0.1, 4.4 * k, '#fff')}`; },
    };
    const seats = at.map(([x, y], i) => { const [what, c] = plan.seats[i].split(' '); return SEAT[what](x, y - 3, i, c); });
    // The way: the same gutter from the basket to Nou, so it is followed at a glance; painted where it turns
    const d = `M${line(g.lane.filter((_, i) => i % 3 === 0))}`, turn = g.turns.map(([a, b], i) => [`M${line(g.lane.slice(a, b))}`, ['#ff6fb5', '#4fc3f7', '#9b7bff', '#ff9f1c'][i % 4]]);
    const way = `<path d="${d}" fill="none" ${o(17 * k)}/><path d="${d}" fill="none" stroke="#c98a4b" stroke-width="${f1(11.5 * k)}" stroke-linecap="round"/>` + turn.map(([p, c]) => `<path d="${p}" fill="none" stroke="${c}" stroke-width="${f1(11.5 * k)}" stroke-linecap="round"/>`).join('') + `<path d="${d}" fill="none" stroke="#fff0c4" stroke-width="${f1(5 * k)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e9bd78" stroke-width="${f1(5 * k)}" stroke-dasharray="1.6 ${f1(11 * k)}"/>`;
    // The trunk goes over the way where it passes behind; the same piece comes before what rolls, but only while it goes by
    const [a, b] = g.behind.map((i) => g.lane[i][1]), y1 = Math.max(a, b) + 11 * k, piece = (y0, body) => `<svg x="0" y="${f1(y0)}" width="${W}" height="${f1(y1 - y0)}" viewBox="0 ${f1(y0)} ${W} ${f1(y1 - y0)}">${body}</svg>`;
    const over = piece(Math.min(a, b) - 11 * k, bark), wrap = piece(Math.min(a, b) - g.n - 4, `${bark}<path class="shade" d="M${line(sideOf(-1))} L${line(sideOf(1).reverse())} Z" fill="#171a4a"/>`);
    const all = (body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
    return [
      all(wood + rays + grass),
      all(plan.limbs.map(limb).join('') + bark + seats.join('') + way + over),
      all(`<g class="wrap">${wrap}</g>${near.join('')}`), tone];
  }

  // ---------- The things of the way: they are there from the first day ----------
  const THINGS = {
    bell: svg('0 0 40 60', `<path d="M20 0 V16" ${o(3)}/><path d="M6 44 Q10 40 10 28 Q10 15 20 15 Q30 15 30 28 Q30 40 34 44 Z" fill="#ffcf3f" ${o(3.2)}/><path d="M15 25 q0 -5 4 -6" stroke="#fff6c8" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="20" cy="48" r="4.6" fill="#e59a1c" ${o(2.6)}/>`),
    leaf: svg('0 0 80 40', `<path d="M2 20 Q24 -4 76 16 Q48 42 2 20 Z" fill="#7ed957" ${o(3.2)}/><path d="M6 20 Q36 14 66 17 M26 17 l6 -8 M40 16 l7 -6 M28 19 l8 8 M42 18 l8 6" stroke="#3f9b45" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
    shroom: svg('0 0 50 44', `<path d="M18 22 Q20 34 15 42 H35 Q30 34 32 22 Z" fill="#fff3dc" ${o(3)}/><path d="M3 24 Q5 3 25 3 Q45 3 47 24 Q25 31 3 24 Z" fill="#ff5a92" ${o(3.2)}/><circle cx="15" cy="15" r="3.6" fill="#fff"/><circle cx="28" cy="10" r="4.4" fill="#fff"/><circle cx="38" cy="18" r="3" fill="#fff"/>`),
    puddle: svg('0 0 70 26', `<path d="M4 12 Q8 3 24 5 Q42 -1 56 5 Q70 8 65 15 Q58 24 36 22 Q8 24 4 12 Z" fill="#5cc8f5" ${o(3)}/><path d="M16 10 q9 -4 18 -1 M42 9 q7 -2 12 1" stroke="#dff6ff" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    wheel: svg('0 0 60 70', `<path d="M30 30 V68" ${o(6)}/><path d="M30 30 V67" stroke="#c98a4b" stroke-width="2.4"/><g><circle cx="30" cy="30" r="27" fill="none"/><path d="M30 30 Q14 22 24 4 Q36 10 30 30 Z" fill="#ff6fb5" ${o(2.8)}/><path d="M30 30 Q38 14 56 24 Q50 36 30 30 Z" fill="#ffd23f" ${o(2.8)}/><path d="M30 30 Q46 38 36 56 Q24 50 30 30 Z" fill="#4fc3f7" ${o(2.8)}/><path d="M30 30 Q22 46 4 36 Q10 24 30 30 Z" fill="#7ed957" ${o(2.8)}/><circle cx="30" cy="30" r="4.6" fill="#fff" ${o(2.6)}/></g>`),
    log: svg('0 0 16 34', `<rect x="2" y="2" width="12" height="30" rx="5" fill="currentColor" ${o(3)}/><path d="M6 7 v14" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`),
  };

  // A smooth line through the points (all their numbers go along)
  function curve(p, step = 14) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < step; j++) { const t = j / step, t2 = t * t, t3 = t2 * t; out.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3))); }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  const css = `
  .memory-w { position: absolute; inset: 0; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  .memory-w button { padding: 0; border: 0; background: none; touch-action: none; }
  .memory-tree, .memory-tree svg, .memory-front, .memory-front svg { position: absolute; left: 0; top: 0; display: block; pointer-events: none; } .memory-front { z-index: 130; }
  .memory-leaf { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; animation: memory-sway var(--t) ease-in-out infinite alternate; } .memory-leaf svg { position: absolute; overflow: visible; width: 10px; height: 10px; left: 0; top: 0; } .memory-leaf.near { z-index: 131; animation-name: memory-wave; }
  @keyframes memory-sway { from { transform: translate(-3px, 1px) rotate(-1.6deg); } to { transform: translate(4px, -2px) rotate(2deg); } } @keyframes memory-wave { from { transform: rotate(-4deg); } to { transform: rotate(6deg); } }
  .memory-calm .memory-leaf { animation: none; } [data-night="yes"] .memory-leaf.near, .memory-party .memory-leaf.near { filter: brightness(.62) saturate(.9); }
  .memory-veil { position: absolute; inset: 0; background: #171a4a; opacity: var(--v); transition: opacity 1.1s; pointer-events: none; }
  .memory-w { --v: 0; } .memory-dusk { --v: .16; } .memory-glow { --v: .32; } [data-night="yes"] .memory-w { --v: .42; } [data-night="yes"] .memory-glow, .memory-w.memory-party { --v: .6; }
  .memory-front .wrap { opacity: 0; } .memory-front.on .wrap { opacity: 1; }
  .memory-front .wrap .shade { opacity: calc(var(--v) * .7) !important; }
  .memory-front .shade { opacity: var(--v); transition: opacity 1.1s; } .memory-tree[data-a="sky"] { transition: opacity 1.1s; } [data-night="yes"] .memory-tree[data-a="sky"], .memory-party .memory-tree[data-a="sky"] { opacity: .5; }
  .memory-nook { position: absolute; left: 0; top: 0; border-radius: 6px; clip-path: inset(0 round 6px); background: radial-gradient(ellipse at 50% 70%, #ffe9a0 30%, #ffbe55); opacity: 0; transition: opacity 1.1s; pointer-events: none; }
  [data-night="yes"] .memory-nook, .memory-glow .memory-nook, .memory-party .memory-nook { opacity: .86; }
  .memory-at { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); pointer-events: none; }
  .memory-at::before { content: ''; position: absolute; inset: -14%; border-radius: 50%; background: radial-gradient(circle, rgba(255, 253, 232, .6) 30%, rgba(255, 253, 232, 0) 68%); }
  .memory-at.in::before { display: none; }
  .memory-at::after { content: ''; position: absolute; inset: -4px; border-radius: 22px; border: 4px dashed #fff; opacity: 0; transition: opacity .15s; } .memory-carry .memory-at::after { opacity: .8; } .memory-at.on::after { opacity: 1; border: 5px solid #ffb703; background: rgba(255, 226, 122, .6); }
  .memory-w .memory-p { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); display: grid; align-items: end; cursor: grab; z-index: 10; }
  .memory-w .memory-p.held { z-index: 140; filter: drop-shadow(0 8px 6px rgba(40, 30, 80, .45)); } .memory-w .memory-p.fly { z-index: 137; } .memory-w .memory-p.act { z-index: 125; } .memory-w .memory-p.out { visibility: hidden; }
  .memory-lamp { position: absolute; left: 0; top: 0; width: var(--l); transform-origin: 50% 0; z-index: 9; pointer-events: none; } .memory-lamp svg { display: block; width: 100%; overflow: visible; }
  .memory-lamp g { opacity: 0; transition: opacity .3s; } .memory-lamp.lit g { opacity: 1; }
  .memory-lamp::before { content: ''; position: absolute; inset: -110% -170%; border-radius: 50%; background: radial-gradient(circle, var(--c), transparent 68%); opacity: 0; transition: opacity .3s; } .memory-lamp.lit::before { opacity: .95; }
  .memory-it { position: absolute; left: 0; top: 0; width: var(--n); height: var(--n); margin: calc(var(--n) / -2) 0 0 calc(var(--n) / -2); z-index: 126; pointer-events: none; font-style: normal; will-change: transform; }
  .memory-it b { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(var(--n) * .92); line-height: 1; will-change: transform; } .memory-it b svg { width: 100%; display: block; overflow: visible; } .memory-it b.food { font-size: calc(var(--n) * .8); } .memory-it b.food::before { content: ''; position: absolute; inset: -8%; z-index: -1; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px rgba(58, 45, 92, .25); }
  .memory-it.up { z-index: 136; }
  .memory-it.rider { --n: calc(var(--s) * .86); } .memory-it.rider b { align-items: end; } .memory-it.rider b > .memory-shell { position: absolute; left: -4%; right: -4%; bottom: -12%; }
  .memory-it::before { content: ''; position: absolute; inset: -65%; border-radius: 50%; background: radial-gradient(circle, #fff6b0 20%, rgba(255, 220, 80, .55) 40%, transparent 68%); opacity: 0; } .memory-it.light::before { opacity: 1; } .memory-it.light2::before { inset: -85%; } .memory-it.pile::before { inset: -30%; opacity: .8; } .memory-it.pile:not(.light)::before { opacity: 0; } .memory-it.pile u { display: none; }
  .memory-it.paint b { filter: drop-shadow(0 0 0 #fff) hue-rotate(-35deg) saturate(2.2); }
  .memory-it.gold::after { content: ''; position: absolute; inset: -16%; z-index: -1; border-radius: 50%; background: radial-gradient(circle, #ffd23f 55%, rgba(255, 194, 26, .6) 62%, transparent 72%); }
  .memory-it u { position: absolute; text-decoration: none; font-size: 15px; line-height: 1; left: 50%; top: -14px; translate: -50% 0; } .memory-it.rider u.hat { font-size: 24px; top: -18px; }
  .memory-dot { position: absolute; left: 0; top: 0; z-index: 124; pointer-events: none; width: calc(var(--n) * .42); height: calc(var(--n) * .42); margin: calc(var(--n) * -.21) 0 0 calc(var(--n) * -.21); border-radius: 50%; font: normal calc(var(--n) * .5)/calc(var(--n) * .42) sans-serif; color: #ffb300; }
  .memory-hole, .memory-cups { position: absolute; left: 0; top: 0; z-index: 127; pointer-events: none; } .memory-hole { width: calc(var(--s) * 1.05); z-index: 9; transform-origin: 50% 100%; } .memory-hole svg { display: block; width: 100%; }
  .memory-cups i { position: absolute; width: calc(var(--n) * 1.15); left: calc(var(--n) * -.57); top: calc(var(--n) * -.7); } .memory-cups svg { display: block; width: 100%; }
  .memory-tongue { position: absolute; left: 0; top: 0; height: 10px; border: 2px solid ${INK}; border-radius: 6px; background: #ff7fa5; transform-origin: 0 50%; z-index: 125; pointer-events: none; }
  .memory-thing { position: absolute; left: 0; top: 0; z-index: 7; cursor: pointer; } .memory-thing svg { display: block; width: 100%; overflow: visible; pointer-events: none; } .memory-thing.over { z-index: 124; } .memory-thing::after { content: ''; position: absolute; inset: 50% auto auto 50%; width: 46px; height: 46px; margin: -23px; border-radius: 50%; }
  .memory-thing.logs { display: flex; gap: 2px; } .memory-thing.logs span { flex: 1; } .memory-thing.wheel g { transform-box: fill-box; transform-origin: 50% 50%; }
  .memory-w .memory-rope { position: absolute; right: 0; top: 0; bottom: 0; width: var(--col); z-index: 20; cursor: grab; }
  .memory-line { position: absolute; top: 20px; width: 6px; border-radius: 3px; border: 2px solid ${INK}; background: #efc27a; overflow: hidden; pointer-events: none; }
  .memory-line i { position: absolute; left: 0; right: 0; top: -40px; bottom: -40px; background: repeating-linear-gradient(155deg, #efc27a 0 6px, #b97f3c 6px 9px); }
  .memory-wheel { position: absolute; width: 42px; right: 7px; top: 0; z-index: 2; pointer-events: none; } .memory-wheel svg { display: block; width: 100%; }
  .memory-knot { position: absolute; right: 0; width: 28px; height: 44px; pointer-events: none; z-index: 3; } .memory-knot::before { content: ''; position: absolute; left: 4px; top: 6px; width: 20px; height: 32px; border-radius: 10px; border: 3px solid ${INK}; background: repeating-linear-gradient(0deg, #ff6fb5 0 6px, #ffd23f 6px 12px); }
  .memory-basket { position: absolute; left: 0; top: 0; width: 46px; z-index: 22; pointer-events: none; transform-origin: 50% 20%; } .memory-basket > svg { position: relative; display: block; width: 100%; z-index: 2; }
  .memory-basket.on > svg { filter: drop-shadow(0 0 5px #ffb703) drop-shadow(0 0 5px #ffb703); }
  .memory-basket span { position: absolute; bottom: 58%; width: 24px; font-size: 21px; line-height: 1; translate: -50% 0; z-index: 1; } .memory-basket span.rider { width: 40px; bottom: 44%; } .memory-basket span svg { display: block; width: 100%; }
  .memory-w .memory-nou { position: absolute; left: 0; top: 0; width: var(--nou); z-index: 123; transform-origin: 50% 95%; } .memory-nou svg { display: block; width: 100%; overflow: visible; }
  .memory-hand { position: absolute; left: 0; top: 0; z-index: 141; font-size: 34px; line-height: 1; pointer-events: none; font-style: normal; }
  .memory-w ~ .w-guest { width: clamp(52px, 15.5%, 60px); } @media (orientation: landscape) { .memory-w ~ .w-guest { width: 54px; } }
  `;

  function mount(stage, api) {
    const ids = own.ids = W.def('memory').prizes.map((p) => p.id), N = W.note, calm = api.calm;
    const order = rules.order(api.get('places', []), ids), at = (id) => order.indexOf(id);
    stage.insertAdjacentHTML('beforeend', `<style>${css}</style><div class="memory-w"><div class="memory-tree" data-a="sky"></div><div class="memory-tree" data-a="tree"></div><div class="memory-veil"></div><div class="memory-front"></div>
      <button class="memory-rope" aria-label="${M.t(T.rope)}"><span class="memory-line" data-l="0"><i></i></span><span class="memory-line" data-l="1"><i></i></span><span class="memory-wheel">${WHEEL}</span><span class="memory-knot"></span></button>
      <div class="memory-basket"></div><button class="memory-nou" data-toy="hop" aria-label="Nou">${svg('0 0 120 110', bare(NOU))}</button></div>`);
    const box = stage.querySelector('.memory-w'), $ = (c) => box.querySelector(`.memory-${c}`), rope = $('rope'), basket = $('basket'), nou = $('nou');
    const nooks = [0, 1, 2, 3, 4, 5].map(() => { const el = document.createElement('div'); el.className = 'memory-nook'; box.insertBefore(el, rope); return el; }); // the rooms of the trunk stay lit in the dark
    const spot = order.map((_, i) => { const el = document.createElement('div'); el.className = 'memory-at'; box.insertBefore(el, rope); return el; });
    const lamps = order.map((_, i) => { const el = document.createElement('div'); el.className = 'memory-lamp'; el.style.setProperty('--c', LIGHTS[i % 4]); el.innerHTML = LAMP(LIGHTS[i % 4]); box.insertBefore(el, rope); return el; });
    const btn = {}, busy = {}, things = [];
    let leaves = [], changed = true;
    box.classList.toggle('memory-calm', calm);
    let g = null, items = [], pile = [], load = [{}], lift = 0, pulling = null, tipping = false, resting = 0, made = 0, partied = false, bar = 0, foods = pantry(), nextFood = 0, landed = 0;

    // ---------- Where everything is ----------
    const xOf = (i) => g.at[i][0], yOf = (i) => g.at[i][1];
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const side = w > h * 1.05, plan = WAYS[side ? 'side' : 'up'], col = side ? 66 : 62, W = w - col, ground = Math.max(58, Math.min(104, h * 0.15)), floor = h - 8;
      const size = Math.max(57, Math.min(side ? W * 0.15 : W * 0.24, h * (side ? 0.187 : 0.121), 104)), k = size / 58;
      const marks = plan.way.filter((q) => typeof q[2] === 'number'), span = (n) => [Math.min(...marks.map((q) => q[n])), Math.max(...marks.map((q) => q[n]))], [xa, xb] = span(0), [ya, yb] = span(1), base = plan.way[plan.way.length - 1][1];
      const x0 = size * 0.5 + 9, x1 = W - size * 0.72, y0 = size + 14, y1 = floor - ground * 0.8;
      const X = (x) => x0 + (x - xa) / (xb - xa) * (x1 - x0), Y = (y) => (y <= yb ? y0 + (y - ya) / (yb - ya) * (y1 - y0) : y1 + (y - yb) / (base - yb) * (floor - 3 - y1));
      g = { w, h, W, side, plan, col, size, k, X, Y, floor, n: Math.max(34, size * 0.6), cx: X(plan.trunk[3][0]) };
      g.nou = Math.min(ground * 1.02, 88); g.nouX = W - g.nou * 0.52;
      // The way: a point every 3 px. The feet of who lives there are on it; what rolls goes over it
      const edge = 9 * k + 2, raw = plan.way.map(([x, y]) => [Math.max(edge, Math.min(W - 3 - (y > yb ? g.nou * 0.9 : 0), X(x))), Y(y)]), STEP = 24, fine = curve(raw, STEP), lane = [fine[0]], at = [];
      let last = fine[0], left = 3;
      fine.forEach((p, i) => {
        let d = Math.hypot(p[0] - last[0], p[1] - last[1]);
        while (d >= left) { const t = left / d; last = [last[0] + (p[0] - last[0]) * t, last[1] + (p[1] - last[1]) * t]; lane.push(last); d -= left; left = 3; }
        left -= d; last = p;
        if (i % STEP === 0) at[i / STEP] = lane.length - 1;
      });
      g.lane = lane; g.end = (lane.length - 1) * 3;
      const up = g.n / 2 - 3 * k;
      g.way = lane.map(([x, y]) => [x, y - up]);
      g.mark = []; g.at = []; g.behind = []; g.spots = [];
      plan.way.forEach((q, i) => { const t = q[2]; if (typeof t === 'number') { g.mark[t] = at[i] * 3; g.at[t] = lane[at[i]]; } else if (t === 'in' || t === 'out') g.behind.push(at[i]); else if (t) g.spots.push([t, at[i] * 3]); });
      // It turns where the way goes from a stretch to the next one
      g.turns = plan.way.map((q, i) => i).filter((i) => i > 1 && i < plan.way.length - 2 && (raw[i][0] - raw[i - 1][0]) * (raw[i + 1][0] - raw[i][0]) <= 0).map((i) => [at[Math.max(0, i - 2)], at[Math.min(at.length - 1, i + 2)] + 1]).filter((t, i, all) => !i || t[0] >= all[i - 1][1] - 4);
      g.v = g.end / 7.6;
      box.style.setProperty('--s', `${size}px`); box.style.setProperty('--n', `${g.n}px`); box.style.setProperty('--nou', `${g.nou}px`); box.style.setProperty('--col', `${col}px`); box.style.setProperty('--l', `${20 * Math.min(1.4, k)}px`);
      const [sky, wood, front, tone] = tree(g, (api.light || {}).season);
      box.querySelector('[data-a="sky"]').innerHTML = sky; box.querySelector('[data-a="tree"]').innerHTML = wood; $('front').innerHTML = front;
      leaves.forEach((e) => e.remove());
      const hang = (cls, x, y, body, i, where) => { const e = document.createElement('div'); e.className = `memory-leaf${cls}`; e.style.cssText = `left:${x}px;top:${y}px;--t:${2.6 + (i * 7 % 5) * 0.5}s;animation-delay:-${i * 0.7}s`; e.innerHTML = `<svg viewBox="0 0 10 10" aria-hidden="true">${body}</svg>`; box.insertBefore(e, where); return e; };
      leaves = [...plan.leaves.map(([x, y, q], i) => hang('', X(x), y < ya ? y * k : Y(y), clump(q * k, tone, i), i, box.querySelector('[data-a="tree"]'))), ...plan.front.map(([x, y, q, a], i) => hang(' near', X(x), y < ya ? y : Y(y), `<g transform="rotate(${a})">${spray(q * k, tone)}</g>`, i + 3, null))];
      order.forEach((_, i) => {
        spot[i].classList.toggle('in', /cabin|hollow|cap/.test(plan.seats[i]));
        spot[i].style.transform = `translate(${xOf(i) - size / 2}px, ${yOf(i) - size - 3}px)`;
        const s = g.mark[i] + Math.min(size * 0.8, ((g.mark[i + 1] || g.end) - g.mark[i]) / 2), [x, y] = lane[Math.round(s / 3)];
        lamps[i].style.left = `${x - 10 * Math.min(1.4, k)}px`; lamps[i].style.top = `${y + 6 * k}px`;
      });
      const lit = plan.seats.map((q, i) => i).filter((i) => /cabin|hollow|cap/.test(plan.seats[i]));
      nooks.forEach((el, j) => { const i = lit[j]; el.hidden = i == null; if (i != null) { const a = size * (plan.seats[i] === 'hollow' ? 0.44 : plan.seats[i] === 'cap' ? 0.4 : 0.6), t = size * 0.94; el.style.cssText = `width:${a * 2}px;height:${t}px;transform:translate(${xOf(i) - a}px, ${yOf(i) - t + 1}px)`; } });
      setThings();
      nou.style.left = `${g.nouX - g.nou / 2}px`; nou.style.top = `${g.floor - g.nou * 0.93}px`;
      g.low = g.floor - 40; g.high = 22; g.bx = W + 24;
      [[g.bx - 3, 0], [w - 17, 1]].forEach(([x, l]) => { const e = box.querySelector(`[data-l="${l}"]`); e.style.left = `${x - W}px`; e.style.height = `${(l ? g.h * 0.72 : g.low) - 20}px`; });
      seats(); hoist(); pile.forEach(heap); items.forEach(show);
    }
    const seat = (id) => { const i = at(id); return [xOf(i) - g.size / 2, yOf(i) - g.size - 3]; };
    function seats() { for (const id of ids) { const [x, y] = seat(id), el = btn[id]; el.style.left = `${x}px`; el.style.top = `${y}px`; } }

    // ---------- The things of the way: they answer to what rolls, and to a finger ----------
    const LOGS = [523, 587, 659, 784, 880];
    function setThings() {
      things.forEach((t) => t.el.remove()); things.length = 0;
      const k = g.k, SIZE = { bell: [26, -0.5, -1.28], leaf: [62, -0.5, -0.42], shroom: [38, -0.5, -0.72], puddle: [48, -0.5, -0.42], wheel: [44, -0.5, -1.02], logs: [66, -0.5, -0.5] };
      g.spots.forEach(([what, s]) => {
        const [x, y] = g.lane[Math.round(s / 3)], [ww, ax, ay] = SIZE[what], el = document.createElement('div'), wide = ww * k;
        el.className = `memory-thing ${what}`;
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = what === 'logs' ? LOGS.map((_, i) => `<span style="color:${COLOURS[i]}">${THINGS.log}</span>`).join('') : THINGS[what];
        const [vw, vh] = (THINGS[what] || THINGS.log).match(/viewBox="0 0 (\d+) (\d+)/).slice(1).map(Number), tall = (what === 'logs' ? wide / 5 : wide) * vh / vw;
        const a = g.lane[Math.max(0, Math.round(s / 3) - 6)], b = g.lane[Math.round(s / 3) + 6], tilt = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, lean = what === 'bell' || what === 'wheel' ? 0 : tilt > 90 ? tilt - 180 : tilt < -90 ? tilt + 180 : tilt;
        el.style.cssText = `width:${wide}px;left:${x + wide * ax}px;top:${y + tall * ay - (what === 'bell' ? g.n * 0.5 : 0)}px;rotate:${lean}deg`;
        box.insertBefore(el, rope);
        const t = { what, el, s, b: b[0] > a[0] ? 1 : -1 };
        el.addEventListener('pointerdown', () => play(t));
        things.push(t);
      });
      things.sort((p, q) => p.s - q.s);
    }
    // it = what rolls over it (nobody when it is her finger)
    function play(t, it) {
      const el = t.el, dir = t.b;
      if (t.what === 'bell') { N(1319, 0, 0.9, 'sine', 0.16); N(1976, 0, 0.6, 'sine', 0.07); el.style.transformOrigin = '50% 0'; act(el, [{ transform: 'none' }, { transform: `rotate(${-34 * dir}deg)` }, { transform: `rotate(${26 * dir}deg)` }, { transform: `rotate(${-16 * dir}deg)` }, { transform: `rotate(${8 * dir}deg)` }, { transform: 'none' }], 1100); W.bits(el, ['♪'], 2, { up: true, color: '#e59a1c' }); }
      if (t.what === 'leaf') { N(260, 0, 0.16, 'sine', 0.16, 180); N(240, 0.2, 0.3, 'sine', 0.16, 720); el.style.transformOrigin = dir > 0 ? '0 50%' : '100% 50%'; act(el, [{ transform: 'none' }, { transform: `rotate(${20 * dir}deg) scaleY(.8)`, offset: 0.3 }, { transform: `rotate(${-26 * dir}deg)`, offset: 0.55 }, { transform: `rotate(${10 * dir}deg)`, offset: 0.8 }, { transform: 'none' }], 700); if (it) it.q = [still(190, null, (p) => { it.y += p * 1.2; }), hop(it, 1.3, 0.75, 460)]; }
      if (t.what === 'shroom') { N(180, 0, 0.32, 'sine', 0.22, 620); el.style.transformOrigin = '50% 100%'; act(el, [{ transform: 'none' }, { transform: 'scale(1.3, .5)' }, { transform: 'scale(.8, 1.35)' }, { transform: 'scale(1.12, .88)' }, { transform: 'none' }], 560); if (it) it.q = [still(110), hop(it, 1.5, 1.1, 640)]; }
      if (t.what === 'puddle') { N(900, 0, 0.12, 'sine', 0.12, 300); N(500, 0.06, 0.2, 'sine', 0.12, 1100); act(el, [{ transform: 'none' }, { transform: 'scale(1.2, .7)' }, { transform: 'scale(.92, 1.15)' }, { transform: 'none' }], 480); W.bits(el, ['💧'], 6, { up: true, fall: 26 }); if (it) it.wet = 9; }
      if (t.what === 'wheel') { [0, 1, 2, 3].forEach((i) => N(500 + i * 90, i * 0.06, 0.08, 'triangle', 0.09)); act(el.querySelector('g'), [{ transform: 'rotate(0deg)' }, { transform: `rotate(${dir * 900}deg)` }], 1600, { easing: 'cubic-bezier(.1, .7, .3, 1)' }); W.bits(el, ['✦'], 2, { up: true, color: '#ff6fb5' }); }
      if (t.what === 'logs') [...el.children].forEach((e, i) => { const j = dir > 0 ? i : 4 - i, wait = j * (it ? 66 * g.k * 0.2 / g.v * 1000 / (it.fast ? 2 : 1) : 90); N(LOGS[j], wait / 1000, 0.3, 'triangle', 0.2); act(e, [{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], 260, { delay: wait }); });
    }
    // Over the way and down on it a little farther, never past the next one it has to meet
    const hop = (it, far, high, ms) => { let a, to; return { ms, on() { a = [it.x, it.y]; to = Math.min(it.s + g.size * far, (it.next < PLACES ? g.mark[it.next] : g.end) - 5); it.air = 1; }, f(t) { const b = point(to); it.x = a[0] + (b[0] - a[0]) * t; it.y = a[1] + (b[1] - a[1]) * t - g.size * high * 4 * t * (1 - t); it.turn += 11; if (t === 1) { it.s = to; it.air = 0; N(240, 0, 0.08, 'triangle', 0.12); } } }; };
    const point = (s) => g.way[Math.max(0, Math.min(g.way.length - 1, Math.round(s / 3)))];
    const before = (to) => (to >= PLACES ? g.end - 6 : Math.max(0, g.mark[to] - g.size * 0.62));

    // ---------- What rolls ----------
    const act = (el, frames, ms, more) => { if (!calm && el.animate) return el.animate(frames, { duration: ms, easing: 'ease-in-out', ...more }); };
    const jump = (el, k = 26) => act(el, [{ transform: 'none' }, { transform: 'scale(1.1, .86)' }, { transform: `translateY(-${k}%) scale(.95, 1.07)` }, { transform: 'scale(1.08, .9)' }, { transform: 'none' }], 460);
    const face = (it) => (it.id ? `${it.id === 'hedgehog' ? '' : `<span class="memory-shell">${SHELL}</span>`}${W.pic('memory', it.id, api.levels[it.id])}` : it.food || NUT);
    const COLOURS = ['#ff5a92', '#ff9f1c', '#ffd23f', '#6fce6f', '#4fc3f7', '#9b5de5'];
    function make(what) {
      const it = { once: [], x: 0, y: 0, k: 1, turn: 0, s: 0, next: 0, wait: 0, q: [], far: 0, ...what };
      it.el = document.createElement('i');
      it.el.className = 'memory-it';
      box.appendChild(it.el);
      dress(it);
      items.push(it);
      return it;
    }
    function dress(it) {
      it.el.className = `memory-it${it.id ? ' rider' : ''}${it.light ? ` light${it.light > 1 ? ' light2' : ''}` : ''}${it.paint ? ' paint' : ''}${it.gold ? ' gold' : ''}`;
      it.el.innerHTML = `<b${it.food ? ' class="food"' : ''}>${face(it)}</b>${it.hat ? '<u class="hat">🎩</u>' : it.song ? '<u>🎵</u>' : ''}`;
      show(it);
    }
    function show(it) {
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${(it.y - (it.id ? g.size * 0.14 : 0)).toFixed(1)}px) scale(${it.k})`;
      const b = it.el.firstElementChild, up = it.q.length > 0;
      if (b) b.style.transform = `rotate(${it.id && it.id !== 'hedgehog' ? Math.sin(it.turn / 40) * 9 : it.turn}deg)`;
      if (up !== it.up && !it.el.classList.contains('pile')) { it.up = up; it.el.classList.toggle('up', up); } // in the air it goes before the trunk and the leaves
    }
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
    // Through the air to the way, just before the place it will meet
    const arc = (it, to, high, ms, on) => { let a; return { ms, on() { a = [it.x, it.y]; if (on) on(); }, f(t) { const b = Array.isArray(to) ? to : point(before(to)); it.x = a[0] + (b[0] - a[0]) * t; it.y = a[1] + (b[1] - a[1]) * t - high * 4 * t * (1 - t); it.turn += 9; } }; };
    const still = (ms, on, f) => ({ ms, on, f });
    const land = (it, to) => still(1, () => { it.next = to; it.s = before(to); it.k = 1; });
    const free = (id, el) => () => { busy[id] = false; if (el) el.classList.remove('fly'); };

    // What rolls is the star: a tail behind it, of its colour, its light or its gold; of water after the puddle
    let dots = 0;
    function trail(it, d) {
      it.far += d;
      if (calm || it.far < g.n * (it.paint ? 0.36 : 0.42) || dots > 90) return;
      it.far = 0; bar++;
      const e = document.createElement('i'), wet = it.wet > 0 && it.wet--, gold = it.gold && !wet && bar % 2, y = it.y + (it.paint || wet ? g.n * 0.34 : gold ? (bar % 3 - 1) * g.n * 0.3 : 0);
      e.className = 'memory-dot';
      if (gold) e.textContent = '✦'; else e.style.background = wet ? '#5cc8f5' : it.paint ? COLOURS[bar % (it.paint > 1 ? 6 : 2)] : it.light ? '#ffe45c' : '#fff';
      box.insertBefore(e, it.el); dots++;
      const p = `translate(${it.x.toFixed(1)}px, ${y.toFixed(1)}px)`, a = e.animate([{ transform: `${p} scale(${it.fast ? 1.9 : 1.6})`, opacity: 0.85 }, { transform: `${p} scale(${gold ? 1.3 : 0.9})`, opacity: 0.75, offset: 0.6 }, { transform: `${p} scale(.15)`, opacity: 0 }], it.paint && !wet ? 2600 : 620);
      a.onfinish = a.oncancel = () => { e.remove(); dots--; };
    }

    const SONG = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], NOTE = [523, 587, 659, 698, 784, 880];
    let sung = 0;
    const swing = (el, k = 1) => act(el, [{ transform: 'none' }, { transform: `rotate(${20 * k}deg)` }, { transform: `rotate(${-15 * k}deg)` }, { transform: `rotate(${8 * k}deg)` }, { transform: 'none' }], 900);
    const isLit = (x) => x.classList.contains('lit');
    // What glows lights the lanterns beside it. They stay lit, run after run, until somebody lives in another place: so the dark ones are seen
    function lamp(i, it) {
      swing(lamps[i]);
      if (!it.light) return;
      for (const k of rules.lights(i)) if (!isLit(lamps[k])) { lamps[k].classList.add('lit'); swing(lamps[k], 1.4); N(1175 + k * 40, 0, 0.5, 'sine', 0.07); }
      box.classList.add('memory-dusk');
      if (!partied && lamps.every(isLit)) party();
    }
    function party() {
      partied = true;
      box.classList.add('memory-party');
      api.sky('#1c1c52'); api.ground('#24503f');
      [523, 659, 784, 1047, 1319].forEach((f, k) => N(f, k * 0.09, 1.1, 'triangle', 0.14));
      M.buzz([30, 40, 80]); M.confetti(['🏮', '⭐', '✨']);
      api.say(T.all);
      ids.forEach((id, k) => { if (api.levels[id] && !btn[id].classList.contains('out')) api.after(k * 50, () => { window.WorldLife.wake(btn[id]); W.make('dance', btn[id].firstElementChild, k > 0); }); });
      jump(nou, 60);
      api.after(8000, () => { box.classList.remove('memory-party'); api.sky(); api.ground(); });
    }

    // They see it coming: they lean out to look, get ready…
    const big = (id, frames, ms, more) => { const el = btn[id]; el.classList.add('act'); clearTimeout(el._act); el._act = setTimeout(() => el.classList.remove('act'), ms + 60); return act(el, frames, ms, more); };
    const here = (id) => api.levels[id] && !btn[id].classList.contains('w-away') && !btn[id].classList.contains('out') && !btn[id].dataset.moved;
    function see(it, i) {
      const id = order[i];
      it.seen = i;
      if (!here(id) || busy[id]) return;
      window.WorldLife.wake(btn[id]);
      const d = it.x < xOf(i) ? -1 : 1;
      big(id, [{ transform: 'none' }, { transform: `translate(${d * 9}%, -12%) rotate(${d * 11}deg) scale(1.16)`, offset: 0.35 }, { transform: `translate(${d * 9}%, -12%) rotate(${d * 11}deg) scale(1.16)`, offset: 0.65 }, { transform: 'scale(1.26, .78)' }], 520);
    }
    // … do it, and are very proud
    const proud = (id) => { if (!here(id)) return; big(id, [{ transform: 'none' }, { transform: 'scale(1.3, .74)' }, { transform: 'translateY(-34%) scale(1.22, 1.3) rotate(-9deg)' }, { transform: 'translateY(-34%) scale(1.26) rotate(9deg)' }, { transform: 'scale(1.26, .8)' }, { transform: 'scale(.95, 1.08)' }, { transform: 'none' }], 760); W.bits(btn[id], ['⭐', '✨'], 3, { up: true }); };

    // It meets the one who lives at place i
    function meet(it, i) {
      const id = order[i], el = btn[id], level = api.levels[id];
      it.next = i + 1;
      lamp(i, it);
      if (it.song) { const n = SONG[sung++ % SONG.length]; N(NOTE[n], 0, 0.34, 'triangle', 0.2); if (it.song > 1) N(NOTE[n] / 2, 0, 0.4, 'triangle', 0.14); W.bits(it.el, ['♪'], 1, { up: true, y: 0, color: '#9b5de5' }); } else N(300 + (PLACES - i) * 22, 0, 0.09, 'triangle', 0.12);
      if (it.fast && it.fast < 99) it.fast--;
      if (!here(id)) { if (!level) act(el, [{ transform: 'none' }, { transform: 'rotate(-8deg) scale(1.08)' }, { transform: 'rotate(8deg) scale(1.08)' }, { transform: 'none' }], 420); return; }
      if (busy[id]) { jump(el, 12); return; }                      // it has its hands full: this one goes by
      window.WorldLife.wake(el);
      const d = rules.deed(id, level, it, i, g.plan, MOST - made);
      if (!d.how) { jump(el, 30); return; }
      if (rules.ONCE.includes(id)) it.once = [...it.once, id];
      DO[d.how](it, d, el, id, i);
    }
    const give = (it, d) => { Object.assign(it, d.gift); if (d.gift) { dress(it); box.classList.toggle('memory-glow', items.some((x) => x.light)); } };
    const after = (id) => still(1, () => proud(id));
    const mouth = (id, up = 0.45) => { const [x, y] = seat(id); return [x + g.size / 2, y + g.size * (1 - up)]; };
    const DO = {
      touch(it, d, el, id, i) {                                       // light, paint, music, speed: one turn round it, and it stays
        const a = [it.x, it.y], sign = id === 'mouse' ? 1 : -1;
        big(id, [{ transform: 'scale(1.26, .78)' }, { transform: `translate(${sign * 16}%, 8%) rotate(${sign * 20}deg) scale(1.3)` }, { transform: `translate(${-sign * 16}%, 2%) rotate(${-sign * 20}deg) scale(1.3)` }, { transform: `translate(${sign * 10}%, 8%) rotate(${sign * 14}deg) scale(1.3)` }, { transform: 'none' }], 620);
        it.q = [still(560, null, (t) => { it.k = 1 + Math.sin(t * Math.PI) * 0.55; it.y = a[1] - Math.sin(t * Math.PI) * g.size * 0.3; it.turn = a[0] + t * 540; }), still(1, () => {
          it.k = 1; give(it, d);
          if (id === 'firefly') { lamp(i, it); [784, 1047, 1319].forEach((f, k) => N(f, k * 0.06, 0.4, 'sine', 0.09)); W.bits(it.el, ['✨'], 4); }
          if (id === 'ladybird') { N(520, 0, 0.2, 'sine', 0.13, 900); W.bits(it.el, ['●', '●', '●'], 5, { color: '#ff5a92' }); }
          if (id === 'cricket') { [659, 784, 659, 880].forEach((f, k) => N(f, k * 0.08, 0.12, 'sawtooth', 0.05)); W.bits(el, ['♪', '♫'], 3, { up: true, color: '#9b5de5' }); }
          if (id === 'mouse') { N(300, 0, 0.35, 'sawtooth', 0.05, 1300); W.bits(it.el, ['💨'], 2); }
        }), after(id)];
      },
      spit(it, d, el, id) {                                        // the tongue, a gulp, and out over the next one
        busy[id] = true;
        const m = mouth(id, 0.5), a = [it.x, it.y], len = Math.hypot(a[0] - m[0], a[1] - m[1]) || 1, t = document.createElement('i');
        t.className = 'memory-tongue'; t.style.width = `${len}px`;
        const lick = (k) => { t.style.transform = `translate(${m[0]}px, ${m[1]}px) rotate(${Math.atan2(a[1] - m[1], a[0] - m[0])}rad) scaleX(${k})`; };
        N(260, 0, 0.12, 'sawtooth', 0.06, 700);
        it.q = [still(150, () => { box.appendChild(t); lick(0.1); }, (p) => lick(p)), still(170, null, (p) => { lick(1 - p * 0.9); it.x = a[0] + (m[0] - a[0]) * p; it.y = a[1] + (m[1] - a[1]) * p; it.k = 1 - p * 0.7; }),
          still(560, () => { t.remove(); it.k = 0; N(170, 0.1, 0.22, 'sine', 0.2, 90); big(id, [{ transform: 'none' }, { transform: 'scale(1.6, 1.1)' }, { transform: 'scale(1.42, 1.3)' }, { transform: 'scale(1.7, 1.06)' }, { transform: 'scale(.86, 1.4)' }, { transform: 'none' }], 660); }),
          still(1, () => { it.k = 1; give(it, d); N(240, 0, 0.3, 'square', 0.06, 900); W.bits(el, ['💦'], 3, { up: true }); }), arc(it, d.to, g.size * 0.8, 660), still(1, free(id)), land(it, d.to), after(id)];
      },
      kick(it, d, el, id, i) {                                     // up to another branch; from the first one, high and down again
        const up = d.to < i, a = [it.x, it.y];
        N(150, 0, 0.12, 'square', 0.1); N(300, 0.1, 0.4, 'sine', 0.16, 1000);
        big(id, [{ transform: 'scale(1.3, .7)' }, { transform: 'scale(1.4, .6)' }, { transform: 'translateY(-60%) rotate(-16deg) scale(1.25)' }, { transform: 'scale(1.3, .74)' }, { transform: 'none' }], 640);
        give(it, d);
        it.q = [still(130), ...(up ? [arc(it, d.to, g.size * 0.6, 820)] : [arc(it, a, g.size * 1.2, 620), arc(it, a, g.size * 0.5, 380, () => N(330, 0, 0.12, 'sine', 0.12))]), up ? land(it, d.to) : still(1), after(id)];
      },
      carry(it, d, el, id, i) {                                    // the owl and Pica fly with it, let it go and come home
        busy[id] = true;
        el.classList.add('fly');
        const [hx, hy] = seat(id), c = [hx + g.size / 2, hy + g.size * 0.96];
        let a, flap = 0;
        const hold = () => { it.x = a[0]; it.y = a[1]; el.style.transform = `translate(${a[0] - c[0]}px, ${a[1] - g.n * 0.5 - c[1]}px) rotate(${Math.sin(flap++ / 2) * 9}deg) scale(1.22)`; };
        const fly = (to, high, ms) => { let from; return still(ms, () => { from = [it.x, it.y]; N(500, 0, ms / 1000, 'sine', 0.07, 900); }, (t) => { const p = ease(t), b = to(); a = [from[0] + (b[0] - from[0]) * p, from[1] + (b[1] - from[1]) * p - high * 4 * p * (1 - p)]; hold(); }); };
        const goal = () => { const b = point(before(d.to)); return [b[0], b[1] - g.size * 0.25]; };
        const far = Math.hypot(goal()[0] - it.x, goal()[1] - it.y), home = () => {
          const from = el.style.transform;
          el.style.transform = '';
          const back = act(el, [{ transform: from }, { transform: 'none' }], 620);
          const home2 = () => { free(id, el)(); proud(id); };
          if (back) { back.onfinish = home2; back.oncancel = free(id, el); } else home2();
        };
        if (id === 'pica') { N(1100, 0, 0.09, 'square', 0.06, 700); N(1100, 0.12, 0.09, 'square', 0.06, 700); } else { N(392, 0, 0.22, 'sine', 0.16); N(330, 0.24, 0.4, 'sine', 0.16); }
        it.q = [...(id === 'pica' ? [fly(() => [g.cx + (it.x > g.cx ? -1 : 1) * g.W * 0.24, g.h * 0.36], 20, 620)] : []), fly(goal, 26, Math.min(1200, 420 + far * 1.6)),
          still(1, () => { give(it, d); home(); if (d.extra) more(it, { food: d.extra }, 420); }), arc(it, d.to, 0, 170), land(it, d.to)];
      },
      dig(it, d, el, id) {                                         // down the hole, and out of another one a branch below
        busy[id] = true;
        const a = [it.x, it.y], b = point(before(d.to)), hole = (x, y) => { const e = document.createElement('i'); e.className = 'memory-hole'; e.innerHTML = HOLE; box.appendChild(e); e.style.left = `${x - g.size * 0.52}px`; e.style.top = `${y + g.n / 2 - g.size * 0.4}px`; act(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 220); return e; };
        let one, two;
        N(140, 0, 0.3, 'sawtooth', 0.07, 60);
        big(id, [{ transform: 'scale(1.26, .78)' }, { transform: 'rotate(-14deg) scale(1.3)' }, { transform: 'rotate(14deg) scale(1.3)' }, { transform: 'translateY(36%) scale(1.2, .36)' }, { transform: 'translateY(36%) scale(1.2, .36)' }, { transform: 'none' }], 1200);
        it.q = [still(240, () => { one = hole(a[0], a[1]); W.bits(one, ['●'], 5, { color: '#8a5a34', up: true }); }), still(200, null, (t) => { it.k = 1 - t; it.y = a[1] + 6 * t; }),
          still(420, () => { it.k = 0; two = hole(b[0], b[1]); [0, 1, 2].forEach((k) => N(110 + k * 20, k * 0.12, 0.09, 'square', 0.06)); }),
          still(1, () => { it.x = b[0]; it.y = b[1]; it.k = 1; give(it, d); N(300, 0, 0.2, 'sine', 0.15, 700); W.bits(two, ['●'], 5, { color: '#8a5a34', up: true }); if (d.extra) more(it, {}, 480); }),
          arc(it, d.to, g.size * 0.7, 460), still(1, () => { free(id)(); proud(id); [one, two].forEach((e) => { const x = act(e, [{ transform: 'none' }, { transform: 'scale(0)' }], 200); if (x) x.onfinish = () => e.remove(); else e.remove(); }); }), land(it, d.to)];
      },
      peck(it, d, el, id) {                                            // knock, knock, knock: and there are two
        const f = [{ transform: 'none' }];
        for (let k = 0; k < 3; k++) f.push({ transform: 'rotate(-20deg) scale(1.26)' }, { transform: 'translate(6%, 8%) rotate(30deg) scale(1.26)' });
        big(id, [...f, { transform: 'none' }], 620);
        [0, 1, 2].forEach((k) => N(900, 0.12 + k * 0.17, 0.05, 'square', 0.1, 500));
        it.q = [still(620, null, (t) => { it.k = 1 + Math.abs(Math.sin(t * 9.4)) * 0.22; }), still(1, () => {
          it.k = 1; give(it, d);
          W.bits(it.el, d.n ? ['🪵', '✨'] : ['🪵'], 5);
          for (let k = 1; k <= d.n; k++) more(it, it.id ? {} : { food: it.food }, k * 330);
          if (d.n) N(700, 0, 0.25, 'triangle', 0.16, 1300);
        }), after(id)];
      },
      cups(it, d, el, id) {                                        // three cups go round: what comes out is another thing
        busy[id] = true;
        const c = document.createElement('div'), x = it.x, y = it.y;
        c.className = 'memory-cups'; c.innerHTML = `<i>${CUP}</i>`.repeat(3); c.style.transform = `translate(${x}px, ${y}px)`;
        big(id, [{ transform: 'scale(1.26, .78)' }, { transform: 'rotate(-16deg) scale(1.24)' }, { transform: 'rotate(16deg) scale(1.24)' }, { transform: 'rotate(-16deg) scale(1.24)' }, { transform: 'none' }], 900);
        const move = (t) => [0, 1, 2].forEach((k) => { const q = t * 6.283 + k * 2.094; c.children[k].style.transform = `translate(${Math.sin(q) * g.n * 0.85}px, ${Math.cos(q) * 6}px)`; c.children[k].style.zIndex = Math.round(Math.cos(q) * 5) + 6; });
        it.q = [still(900, () => { box.appendChild(c); it.k = 0; [0, 1, 2, 3].forEach((k) => N(400 + k * 60, k * 0.2, 0.08, 'triangle', 0.14)); }, (t) => move(t * 2)),
          still(1, () => { c.remove(); it.k = 1; if (it.id) it.hat = true; else { it.food = (M.pick((foods.length ? foods.map((f) => f.food) : ['🍄', '🍓', '🍐', '🥕', '🍩']).filter((x) => x !== it.food)) || '🍓'); } give(it, d); dress(it); free(id)(); [784, 988, 1319].forEach((f, k) => N(f, k * 0.07, 0.3, 'sine', 0.1)); W.bits(it.el, ['✨', '⭐'], 6); }), still(260, null, (t) => { it.k = 1 + Math.sin(t * Math.PI) * 0.6; }), after(id)];
      },
      roll(it, d, el, id, i) {                                     // it curls up and goes down behind it
        give(it, d);
        N(200, 0, 0.3, 'triangle', 0.14, 500);
        el.classList.add('out');
        const r = make({ id, s: it.s, next: i + 1, wait: 0, x: mouth(id)[0], y: mouth(id)[1] });
        r.q = [arc(r, [it.x, it.y], g.size * 0.3, 420), still(120)];
      },
    };
    // One more, that has had what `it` had, and comes a little later
    function more(it, what, wait) {
      if (made >= MOST) return;
      made++;
      const { once, light, paint, song, fast, gold } = it, x = make({ once: [...once], light, paint, song, fast, gold, ...what, x: it.x, y: it.y, s: it.s, next: it.next, late: wait });
      x.from = it;
    }

    // ---------- The end: a heap by Nou; whoever has come down in a shell runs home ----------
    const heap = (it, k) => { const r = k < 7 ? 0 : 1, w = g.nou * 0.17; it.k = 0.6; it.x = g.nouX - g.nou * 0.72 + (r ? k - 6.5 : k) * w; it.y = g.floor + 5 - g.n * 0.28 - r * g.n * 0.36; it.turn = (k * 47) % 60 - 30; it.el.classList.remove('up'); it.el.classList.add('pile'); it.el.style.zIndex = 126 - r; show(it); };
    function done(it) {
      items = items.filter((x) => x !== it);
      N(523 * 2 ** ((landed++ % 8) / 12 * 2), 0, 0.25, 'triangle', 0.16);
      jump(nou, 22);
      if (it.id) {
        const [x, y] = seat(it.id);
        items.push(it);
        it.home = true;
        it.q = [arc(it, [x + g.size / 2, y + g.size * 0.6], g.size, 800), still(1, () => { items = items.filter((q) => q !== it); it.el.remove(); btn[it.id].classList.remove('out'); jump(btn[it.id]); N(660, 0, 0.2, 'triangle', 0.15, 990); rest(); })];
        return;
      }
      pile.push(it);
      if (pile.length > MOST) { pile.shift().el.remove(); pile.forEach(heap); } // one basket after another without waiting: the last twelve
      else heap(it, pile.length - 1);
      act(it.el.firstElementChild, [{ transform: 'translateY(-60%)' }, { transform: 'none' }], 200);
      rest();
    }
    function rest() {
      if (items.length) return;
      box.classList.remove('memory-glow');
      if (pile.length > 5 && !calm) { M.confetti(['🌰', '⭐']); W.bits(nou, ['💛', '⭐'], 6); }
      made = 0; landed = 0;
      nou.dataset.toy = 'hop';
      const dark = lamps.filter((x) => !isLit(x));                 // the ones still dark swing, one after another
      if (dark.length < PLACES) dark.forEach((x, k) => api.after(500 + k * 160, () => swing(x, 1.3)));
      if (!api.get('moved', 0) && ids.filter((id) => api.levels[id]).length > 1) api.after(500, () => finger('move'));
    }

    // ---------- The rope and the basket ----------
    const inBasket = (x) => (x.id ? `<span class="rider">${W.pic('memory', x.id, api.levels[x.id])}</span>` : `<span>${x.food || NUT}</span>`);
    function fill() { basket.innerHTML = load.map(inBasket).join('') + BASKET; [...basket.querySelectorAll('span[class="rider"], :scope > span')].forEach((e, i) => { e.style.left = `${load.length === 1 ? 50 : load.length === 2 ? 30 + i * 40 : 22 + i * 28}%`; }); }
    function hoist() {
      if (!g) return;
      const y = g.low + (g.high - g.low) * lift;
      basket.style.transform = `translate(${g.bx - 23}px, ${y}px)${tipping ? ' rotate(-58deg)' : ''}`;
      $('wheel').firstElementChild.style.transform = `rotate(${lift * 540}deg)`;
      box.querySelectorAll('.memory-line i').forEach((e, i) => { e.style.transform = `translateY(${((i ? 1 : -1) * lift * (g.low - g.high)) % 18}px)`; });
      $('knot').style.top = `${g.h * 0.36 + ((lift * 3) % 1) * g.h * 0.12}px`;
    }
    function pull(d) {
      if (tipping || !load.length) return;
      const was = lift;
      lift = Math.min(1, lift + d);
      if (Math.floor(was * 9) !== Math.floor(lift * 9)) N(150 + lift * 190, 0, 0.07, 'square', 0.05);
      resting = 0;
      hoist();
      if (lift >= 1) tip();
    }
    function tip() {
      tipping = true;
      hand();
      delete nou.dataset.toy;                                      // while something rolls everybody is in their place, not visiting Nou
      ids.forEach((id) => { if (btn[id]._trip) window.WorldLife.wake(btn[id]); });
      if (!api.get('pulled', 0)) api.set('pulled', 1);
      if (!items.length) { pile.forEach((x) => { const a = act(x.el, [{ opacity: 1 }, { opacity: 0 }], 300); if (a) a.onfinish = () => x.el.remove(); else x.el.remove(); }); pile = []; made = 0; if (changed || partied) { changed = partied = false; lamps.forEach((x) => x.classList.remove('lit')); box.classList.remove('memory-dusk'); } }
      hoist();
      act(basket, [{ transform: `translate(${g.bx - 23}px, ${g.high}px)` }, { transform: `translate(${g.bx - 23}px, ${g.high}px) rotate(-58deg)` }], 260);
      N(420, 0, 0.3, 'sine', 0.14, 200);
      load.forEach((x, i) => {
        made++;
        const it = make({ ...x, ...(x.id ? rules.gift(x.id, api.levels[x.id]) : null), x: g.bx - 14, y: g.high + 12, late: 0 });
        it.q = [still(1 + i * 620), arc(it, point(0), g.size * 0.35, 420)];
        it.k = i ? 0 : 1;
        if (i) it.q[0].f = null, it.q.splice(1, 0, still(1, () => { it.k = 1; }));
      });
      const many = load.length;
      load = []; fill();
      api.after(500 + many * 600, () => { tipping = false; falling = true; hoist(); });
    }
    let falling = false, auto = false;
    function down(dt) {
      lift = Math.max(0, lift - dt / 700);
      hoist();
      if (lift) return;
      falling = false;
      N(160, 0, 0.12, 'triangle', 0.16);
      throwIn({});
    }
    // Nou puts one more thing in
    function throwIn(what) {
      const x = load.length; load.push(what);
      jump(nou, 20);
      if (calm) { fill(); return; }
      const e = document.createElement('i');
      e.className = 'memory-it'; e.innerHTML = `<b>${what.food || NUT}</b>`; box.appendChild(e);
      const p = (px, py) => ({ transform: `translate(${px}px, ${py}px)` });
      e.animate([p(g.nouX, g.floor - g.nou * 0.5), p((g.nouX + g.bx) / 2, g.low - 46), p(g.bx - 8 + x * 6, g.low + 4)], { duration: 340, easing: 'ease-in' }).onfinish = () => { e.remove(); fill(); N(420 + x * 90, 0, 0.1, 'triangle', 0.16); };
    }
    nou.addEventListener('click', () => {
      window.WorldLife.wake(nou);
      if (lift > 0.02 || tipping || falling || load.length >= 3) { jump(nou, 40); M.sounds.pop(); return; }
      const f = foods.length ? foods[nextFood++ % foods.length] : null;
      throwIn(f ? { food: f.food, ...(f.gold ? { gold: 1 } : {}) } : {});
    });
    rope.addEventListener('pointerdown', (e) => {
      if (pulling) return;
      pulling = { id: e.pointerId, y: e.clientY, far: 0 };
      auto = false;
      rope.setPointerCapture(e.pointerId);
    });
    rope.addEventListener('pointermove', (e) => {
      if (!pulling || pulling.id !== e.pointerId) return;
      const d = e.clientY - pulling.y;
      pulling.y = e.clientY;
      pulling.far += Math.abs(d);
      if (d > 0) { pull(d / (g.h * 0.62)); if (Math.floor(pulling.far / 40) !== Math.floor((pulling.far - d) / 40)) jump(nou, 8); }
    });
    const letGo = (e) => { if (!pulling || pulling.id !== e.pointerId) return; const tap = pulling.far < 8; pulling = null; if (tap && e.type === 'pointerup') auto = true; };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => rope.addEventListener(k, letGo));
    rope.addEventListener('click', (e) => { if (!e.detail) auto = true; }); // a keyboard

    // ---------- The clock ----------
    let raf = 0, last = 0, alive = 0;
    function frame(dt) {
      if (auto) pull(dt / 1000); else if (lift && !pulling && !tipping && !falling && (resting += dt) > 1800) pull(dt / 900); // left half way: Nou finishes
      if (tipping || lift === 0) auto = false;
      if (falling) down(dt);
      for (const it of [...items]) {
        if (it.late > 0) {                                         // born from another one: it waits its turn beside it
          it.late -= dt;
          it.k = 0;
          if (it.late <= 0) { it.k = 1; if (it.from) { it.s = it.s || 0; } }
          show(it);
          continue;
        }
        if (it.q.length) {
          let left = dt;
          while (it.q.length && left > 0) {
            const q = it.q[0];
            if (!q.at) { q.at = 0.001; if (q.on) q.on(); }
            const use = Math.min(left, q.ms - q.at);
            q.at += use; left -= Math.max(use, 0.001);
            if (q.f) q.f(calm ? 1 : Math.min(1, q.at / q.ms));
            if (q.at >= q.ms - 0.002 && it.q[0] === q) it.q.shift();
          }
          show(it);
          continue;
        }
        const was = it.s, v = g.v * (it.fast ? 2 : 1) * (it.id === 'hedgehog' ? 1.15 : 1), goal = it.next < PLACES ? g.mark[it.next] : g.end;
        it.s = Math.min(goal, it.s + v * dt / 1000);
        if (it.next < PLACES && it.seen !== it.next && goal - it.s < v * 0.5) see(it, it.next);
        const p = point(it.s), dir = p[0] - it.x;
        if (!calm || it.s === goal) { it.x = p[0]; it.y = p[1]; }
        it.turn += (dir < 0 ? -1 : 1) * (it.s - was) / (g.n * 0.5) * 57;
        trail(it, it.s - was);
        show(it);
        for (const t of things) if (t.s > was && t.s <= it.s) play(t, it);
        if (it.q.length) continue;
        if (it.next < PLACES && it.s === goal) meet(it, it.next); else if (it.s >= g.end) done(it);
      }
    }
    const behind = () => { const [a, b] = g.behind; $('front').classList.toggle('on', items.some((it) => !it.q.length && !(it.late > 0) && it.s > a * 3 - g.n && it.s < b * 3 + g.n)); };
    const moving = () => items.length || auto || falling || lift || pulling;
    function tick(now) {
      raf = 0;
      if (now - alive > 220 || document.hidden || !moving()) return;
      const dt = Math.min(48, Math.max(0, now - last));
      last = now;
      if (g) { frame(dt); behind(); }
      raf = requestAnimationFrame(tick);
    }
    api.every(90, () => { alive = performance.now(); if (!raf && moving()) { last = alive; raf = requestAnimationFrame(tick); } });

    // ---------- Her finger: to another place, or into the basket ----------
    let drag = null;
    const near = (x, y) => { let best = -1, far = g.size * 0.85; order.forEach((_, i) => { const d = Math.hypot(xOf(i) - x, yOf(i) - g.size / 2 - y); if (d < far) { far = d; best = i; } }); return best; };
    const open = () => !tipping && !falling && lift < 0.3 && load.length < 3;
    function start(e) {
      const el = e.currentTarget, id = el.dataset.prize;
      if (drag || !api.levels[id] || el.classList.contains('w-away') || busy[id]) return;
      drag = { id, el, x: e.clientX, y: e.clientY, r: box.getBoundingClientRect(), pointer: e.pointerId, to: -1 };
      el.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const { el, r } = drag, dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!el.dataset.moved) {
        if (Math.hypot(dx, dy) < 8) return;
        window.WorldLife.wake(el);
        el.getAnimations().forEach((a) => a.cancel());
        el.dataset.moved = '1'; el.classList.add('held'); box.classList.add('memory-carry');
        hand(); N(440, 0, 0.09, 'triangle', 0.12, 600);
      }
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      drag.to = x > g.w - g.col - 4 ? (open() ? 'basket' : -1) : near(x, y);
      spot.forEach((s, i) => s.classList.toggle('on', i === drag.to && i !== at(drag.id)));
      basket.classList.toggle('on', drag.to === 'basket');
    }
    function end(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const { id, el, to } = drag;
      drag = null;
      if (!el.dataset.moved) return;
      const from = el.getBoundingClientRect();
      el.classList.remove('held'); box.classList.remove('memory-carry'); basket.classList.remove('on');
      spot.forEach((s) => s.classList.remove('on'));
      el.style.transform = '';
      api.after(80, () => { delete el.dataset.moved; });
      if (e.type === 'pointerup' && to === 'basket') { el.classList.add('out'); load.push({ id }); fill(); M.sounds.pop(); jump(nou, 24); return; }
      if (e.type === 'pointerup' && to >= 0 && to !== at(id)) {
        const other = order[to], was = btn[other].getBoundingClientRect(), i = at(id);
        order[i] = other; order[to] = id; changed = true;
        api.set('places', order.slice()); if (!api.get('moved', 0)) api.set('moved', 1);
        seats();
        slide(btn[other], was); M.sounds.pop();
      }
      slide(el, from);
      N(330, 0.06, 0.12, 'triangle', 0.16, 500);
    }
    const slide = (el, was) => { const r = el.getBoundingClientRect(); act(el, [{ transform: `translate(${was.left - r.left}px, ${was.top - r.top}px)` }, { transform: 'scale(1.1, .88)', offset: 0.8 }, { transform: 'none' }], 300); };

    // ---------- A finger shows it, once: the rope, and later that they can be moved ----------
    let shown = null;
    function hand() { if (shown) { shown.remove(); shown = null; } }
    function finger(what) {
      hand();
      if (!g) return;
      shown = document.createElement('i');
      shown.className = 'memory-hand'; shown.textContent = '👆';
      box.appendChild(shown);
      const p = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });
      if (what === 'rope') { const x = g.w - 32, a = p(x, g.h * 0.4), b = p(x, g.h * 0.62); shown.style.transform = a.transform; act(shown, [{ ...a, opacity: 0 }, { ...a, opacity: 1, offset: 0.15 }, { ...b, opacity: 1, offset: 0.75 }, { ...b, opacity: 0 }], 1700, { iterations: Infinity }); return; }
      const mine = order.map((id, i) => i).filter((i) => api.levels[order[i]]), i = mine[0], j = mine[1], q = (k) => p(xOf(k) - 8, yOf(k) - g.size * 0.35);
      if (calm) { hand(); return; }
      act(shown, [{ ...q(i), opacity: 0 }, { ...q(i), opacity: 1, offset: 0.2 }, { ...q(j), opacity: 1, offset: 0.8 }, { ...q(j), opacity: 0 }], 1500, { iterations: 2 }).onfinish = hand;
    }

    for (const id of ids) {
      const el = btn[id] = api.prize(id);
      el.classList.add('memory-p');
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointermove', move);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => el.addEventListener(k, end));
      box.insertBefore(el, rope);
    }
    fill();
    layout();
    const watch = new ResizeObserver(() => { if (g && (g.w !== stage.clientWidth || g.h !== stage.clientHeight)) layout(); });
    watch.observe(stage);
    if (!api.get('pulled', 0) && ids.some((id) => api.levels[id])) api.after(900, () => { if (!lift) finger('rope'); }); // with nobody yet the island's finger is on ▶️
    own.look = () => ({ order: [...order], items: items.map((x) => ({ id: x.id, food: x.food, next: x.next, light: x.light, paint: x.paint, song: x.song, fast: x.fast, gold: x.gold })), pile: pile.length, lit: lamps.filter(isLit).length, load: load.length, lift, made });

    return {
      // The newcomer is in its place, and at once a walnut comes to show what it does
      arrive(id) {
        foods = pantry(); changed = true;
        const el = api.paint(btn[id]);
        el.classList.remove('out');
        api.after(2600, () => { if (items.length || tipping || !g) return; const i = at(id), it = make({ next: i, s: Math.max(0, g.mark[i] - g.size * 1.9), late: 1 }); made++; [it.x, it.y] = point(it.s); });
        return el;
      },
      destroy() { cancelAnimationFrame(raf); watch.disconnect(); own.look = null; },
    };
  }
  W.mount('memory', mount);
})();
