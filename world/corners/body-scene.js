// The scene of El gegant Atxim, brought when she goes in (docs/WORLD.md, "Two files"). His inhabitants and the giant of the land are in body.js.
// A see-through giant fills the screen. A tap on an inhabitant and he swallows it; a finger can also take it to the organ she wants. Inside,
// each one plays on the beat of his heart (her taps on the heart are the tempo) and does its thing to all of him; the organ decides where it
// comes out. Three taps on his nose, or all six organs full, and he sneezes: everybody flies out over the screen and comes down again. The
// last one in decides the sneeze: twelve of them, and each leaves its handkerchief on the line, which plays it again. With nobody yet his
// organs, his feet, his nose and na Bruna's bubble are a toy already. No marks, nothing to win.
//   rules (own.rules)  who goes where, when he cannot hold it, his teeth: no drawing (scripts/test.mjs)
//   PLAN, layout()     where everything is, upright and sideways, for the box there is
//   beat()             the one clock of the band (api.every); SCORE when each one plays, VOICE how it sounds, FEEL what it does to him
//   sneeze(kind)       the big moment; SHOW what each kind adds
// Saved with the island: seats (who is in each organ), hankies ({ kind: 1 }), teeth (the ones she has seen), played (the finger has been shown).
(function () {
  const M = window.Mellis, W = M.world, own = W.def('body').own;
  const L = (ca, es, en) => ({ ca, es, en });
  const { INK, SKIN, DARK, HAIR, STRAW } = own;
  const T = {
    big: L('ATXIM!', '¡ACHÍS!', 'ACHOO!'), sorry: L('Ai, perdó!', '¡Uy, perdón!', 'Oops, sorry!'), soon: L('Ui, que esternud!', '¡Uy, que estornudo!', 'Uh-oh, I am going to sneeze!'),
    tooth: L('Una dent nova!', '¡Un diente nuevo!', 'A new tooth!'), line: L('Els mocadors', 'Los pañuelos', 'The handkerchiefs'),
    head: L('El cervell', 'El cerebro', 'The brain'), lungL: L('Un pulmó', 'Un pulmón', 'A lung'), lungR: L("L'altre pulmó", 'El otro pulmón', 'The other lung'), heart: L('El cor', 'El corazón', 'The heart'),
    belly: L("L'estómac", 'El estómago', 'The stomach'), gut: L('El budell', 'El intestino', 'The gut'), nose: L('El nas', 'La nariz', 'His nose'), foot: L('El peu', 'El pie', 'His foot'), bub: L('La Bombolla', 'La Burbuja', 'The Bubble'),
  };

  // ---------- The rules ----------
  const ORGANS = ['head', 'lungL', 'heart', 'lungR', 'belly', 'gut'];
  const HOME = { hiccup: 'belly', bone: 'heart', microbe: 'gut', gas: 'belly', red: 'heart', yawn: 'head', muscle: 'lungL', snot: 'lungR', butterfly: 'belly', neuron: 'head', shiver: 'lungR', white: 'lungL' };
  const rules = {
    ORGANS, HOME,
    // The saved seats, whatever they hold: only organs there are, and only who can be here, once each
    seats(saved, here) { const out = {}, seen = new Set(); for (const o of ORGANS) { const id = saved && saved[o]; if (here.includes(id) && !seen.has(id)) { out[o] = id; seen.add(id); } } return out; },
    // Where one that he swallows goes: its favourite organ, another free one, or the place of who has been there longest (order = since when)
    free(seats, id, order) { return !seats[HOME[id]] ? HOME[id] : ORGANS.find((o) => !seats[o]) || ORGANS.find((o) => seats[o] === order[0]) || 'belly'; },
    // id goes to organ `to` (null = out). → { seats, out: who has to leave }. From an organ to a full one, the two change places
    put(seats, id, to) {
      const next = { ...seats }, from = ORGANS.find((o) => next[o] === id), was = to && next[to] !== id ? next[to] : null;
      if (from) delete next[from];
      if (to) next[to] = id;
      if (was && from) next[from] = was;
      return { seats: next, out: was && !from ? was : null };
    },
    // He cannot hold it: the six organs, or everybody she has while they are fewer (from three on)
    full: (seats, have) => { const n = ORGANS.filter((o) => seats[o]).length; return n >= 3 && n >= Math.min(ORGANS.length, have); },
    // His teeth, one for each place of the body she has finished in the game: 0 none, 1 or 2 white, 3 golden
    teeth: (lessons) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => Math.max(0, Math.min(3, Math.floor(+((lessons || {})[n]) || 0)))),
  };
  // Two bars of eight half beats. When each one plays; the second list is what it learns with its trick
  const SCORE = {
    hiccup: [[6, 14], [7, 15]], bone: [[0, 3, 6, 8, 11, 14], [2, 5, 10, 13]], microbe: [[4, 5, 12, 13], [6, 14]], gas: [[4, 12], [7]], red: [[0, 4, 8, 12], [2, 6, 10, 14]], yawn: [[0], [8]],
    muscle: [[2, 10], [6, 14]], snot: [[0, 7], [8, 15]], butterfly: [[0, 3, 6, 8, 11, 14], [4, 12]], neuron: [[1, 3, 5, 7, 9, 11, 13, 15], [0, 4, 8, 12]], shiver: [[2, 3, 10, 11], [6, 7, 14, 15]], white: [[0, 4, 8, 12], [14, 15]],
  };
  own.rules = rules; own.SCORE = SCORE;

  // ---------- Drawings ----------
  const o = (w = 3.4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, c, w) => `<path d="${d}" fill="${c}" ${o(w)}/>`, f = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const l = (d, w = 3.4, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${more}/>`;
  const c = (x, y, r, a, w = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" ${o(w)}/>`, dot = (x, y, r, a, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const svg = (box, body) => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const face = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${dot(-9, 0, 3.6, INK) + dot(9, 0, 3.6, INK) + dot(-8, -1.4, 1.2, '#fff') + dot(10, -1.4, 1.2, '#fff') + l('M-5 6 q5 5 10 0', 2.6) + dot(-16, 6, 3.6, '#ff4f78', 0.45) + dot(16, 6, 3.6, '#ff4f78', 0.45)}</g>`;
  const LUNG = `${l('M58 -4 V16 Q58 26 46 32', 13) + l('M58 -4 V16 Q58 26 46 32', 6.5, '#ffd0dc')}${p('M52 22 C40 2 16 20 8 56 C2 82 10 94 26 90 C46 86 58 78 58 58 Z', '#ff9fc4')}${f('M14 70 C10 88 22 92 32 86 C48 80 54 74 54 62 C44 78 26 82 14 70 Z', '#e86f9e', 0.5)}${l('M50 36 Q38 42 34 56 M42 46 Q30 46 24 54', 3, '#e0608f')}${face(31, 66, 0.86)}`;
  const ORGAN = {
    head: ['0 0 110 72', p('M54 68 C30 72 8 62 10 44 C0 32 10 14 26 16 C34 2 56 2 62 10 C78 2 98 12 96 26 C108 36 104 58 88 60 C80 70 64 72 54 68 Z', '#ffb9dd') + l('M26 16 Q36 22 32 32 M62 10 Q56 20 64 28 M96 26 Q84 28 82 36 M10 44 Q22 42 26 50 M88 60 Q82 52 88 46 M54 68 Q50 58 40 60 M46 14 Q44 24 50 28', 3, '#dc7fb4') + face(56, 44, 1)],
    lungL: ['0 -4 66 98', LUNG], lungR: ['0 -4 66 98', `<g transform="translate(66 0) scale(-1 1)">${LUNG.replace(face(31, 66, 0.86), '')}</g>${face(35, 66, 0.86)}`],
    heart: ['0 0 84 80', l('M34 22 Q30 6 20 6 M48 18 Q50 4 62 4', 14) + l('M34 22 Q30 6 20 6', 7, '#5b8def') + l('M48 18 Q50 4 62 4', 7, '#ff8f9f') + p('M42 76 C10 56 4 40 10 26 C18 12 36 14 42 26 C50 12 70 12 76 28 C80 44 70 60 42 76 Z', '#ef3f4f') + `<ellipse cx="22" cy="30" rx="7" ry="4.4" fill="#fff" opacity=".7" transform="rotate(-40 22 30)"/>` + face(43, 44, 1.05)],
    belly: ['0 0 116 78', p('M44 4 C42 16 46 16 36 20 C10 26 0 52 14 66 C32 82 78 78 100 60 C116 44 108 20 88 18 C76 16 66 26 60 20 C56 16 58 10 58 4 Z', '#ffb05c') + f('M16 48 Q36 40 56 48 T104 44 C104 60 84 70 58 72 C32 74 14 68 16 48 Z', '#a6dd4f', 0.85) + dot(34, 58, 4, '#d8f59a') + dot(78, 60, 5, '#d8f59a') + dot(62, 66, 3, '#d8f59a') + face(58, 40, 1.05)],
    gut: ['0 0 124 78', ((d) => l(d, 23) + l(d, 16, '#ff8f9f') + l(d, 3, '#ffc2cb', ' stroke-dasharray="5 9" opacity=".9"'))('M14 14 H98 Q111 14 111 26.500 Q111 39 98 39 H26 Q13 39 13 51.500 Q13 64 26 64 H92 L108 72') + face(62, 40, 0.95)],
  };
  // What each one throws about: [its drawing, how wide]
  const ZED = (k) => l(`M${-14 * k} ${-14 * k} H${14 * k} L${-14 * k} ${14 * k} H${14 * k}`, 15) + l(`M${-14 * k} ${-14 * k} H${14 * k} L${-14 * k} ${14 * k} H${14 * k}`, 7.5, '#a9c4ff');
  const star = (n, a, b) => `M${Array.from({ length: n * 2 }, (_, i) => { const t = i / n * Math.PI - Math.PI / 2, r = i % 2 ? b : a; return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join(' L')} Z`;
  const BIT = {
    hiccup: p(star(8, 24, 13), '#ffd23f') + p(star(8, 12, 6), '#ff7ac0', 2.6), bone: `<g transform="rotate(35)">${p('M-5 14 V-14 C-20 -12 -18 -28 -8 -26 Q-2 -25 0 -20 Q2 -25 8 -26 C18 -28 20 -12 5 -14 V14 C20 12 18 28 8 26 Q2 25 0 20 Q-2 25 -8 26 C-18 28 -20 12 -5 14 Z', '#fffdf2')}</g>`,
    microbe: l([0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i * 0.898; return `M${(Math.cos(t) * 14).toFixed(1)} ${(Math.sin(t) * 14).toFixed(1)} L${(Math.cos(t) * 24).toFixed(1)} ${(Math.sin(t) * 24).toFixed(1)}`; }).join(' '), 6) + c(0, 0, 16, '#2ec4b6') + dot(-5, -3, 3, INK) + dot(6, -3, 3, INK) + l('M-6 5 q6 6 12 0', 2.6), gas: `<circle r="23" fill="#e6d8ff" fill-opacity=".72" ${o()}/><ellipse cx="-8" cy="-9" rx="7" ry="4" fill="#fff" transform="rotate(-35 -8 -9)"/>` + dot(9, 10, 3, '#fff'),
    red: `<ellipse rx="24" ry="17" fill="#e5383b" ${o()}/><ellipse rx="13" ry="7.500" fill="#b81f33"/><ellipse cx="-10" cy="-10" rx="7" ry="3" fill="#ffa0a0"/>`, yawn: ZED(1), muscle: p('M-24 -7 h6 v-10 h9 v10 h18 v-10 h9 v10 h6 v14 h-6 v10 h-9 v-10 h-18 v10 h-9 v-10 h-6 z', '#5b6bd6'),
    snot: p('M0 -24 C10 -8 20 2 18 12 C16 24 -16 24 -18 12 C-20 2 -10 -8 0 -24 Z', '#b3dd3c') + `<ellipse cx="-7" cy="8" rx="4" ry="6" fill="#fff" opacity=".75"/>`, butterfly: p('M0 0 C-24 -28 -32 6 -5 5 C-24 10 -16 26 0 8 Z', '#ff5fa8') + p('M0 0 C24 -28 32 6 5 5 C24 10 16 26 0 8 Z', '#ffb703') + l('M0 -6 V12', 5),
    neuron: p('M6 -26 L-16 4 H-3 L-8 26 L17 -6 H3 Z', '#ffd23f'), shiver: ((d) => l(d, 10) + l(d, 4.600, '#dff6ff'))('M0 -22 V22 M-19 -11 L19 11 M-19 11 L19 -11 M-6 -20 L0 -14 L6 -20 M-6 20 L0 14 L6 20'), white: p('M-19 -19 Q-7 -19 0 -25 Q7 -19 19 -19 Q22 14 0 25 Q-22 14 -19 -19 Z', '#3a86ff') + l('M0 -13 V13 M-10 -2 H10', 6, '#fff'),
    puff: p('M-20 10 C-32 6 -26 -10 -14 -8 C-12 -22 8 -22 10 -10 C24 -14 32 4 20 10 C16 20 -14 20 -20 10 Z', '#d9efb0'), leaf: p('M-22 4 Q-4 -20 22 -4 Q4 18 -22 4 Z', '#7cc46a') + l('M-14 3 L14 -3', 2.4), drop: p('M0 -20 C8 -6 14 2 12 9 C10 19 -10 19 -12 9 C-14 2 -8 -6 0 -20 Z', '#7bdff2'), heart: p('M0 20 C-34 -2 -22 -26 -4 -15 L0 -11 L4 -15 C22 -26 34 -2 0 20 Z', '#ff5a7a'),
  };
  const CLOTH = { hiccup: '#ff9fd0', bone: '#cfe3ff', microbe: '#8fe8dd', gas: '#dcc7ff', red: '#ff9a9a', yawn: '#a9c4ff', muscle: '#ffc09a', snot: '#d8f27e', butterfly: '#ffe08a', neuron: '#c3a1ff', shiver: '#d3f3ff', white: '#ffffff' };
  // What she won in the old album, so it can come out of him: the drawings are those of the game (learn/body/body-things.js)
  const WON = 'rainbow🌈book📖stars✨bell🔔bark🐕rose🌹socks🧦bread🥖lemon🍋strawberry🍓ice🧊kitten🐈cactus🌵balloon🎈stetho🩺broccoli🥦carrot🥕apple🍎banana🍌tomato🍅loaf🍞chicken🍗wash🧼brush🪥outside⚽breakfast🥣'.match(/[a-z]+[^a-z]+/g).map((x) => /^([a-z]+)(.+)$/u.exec(x).slice(1));
  own.WON = WON;

  // ---------- His face: the eyes and the mouth of each mood. (0, 0) is between his eyes; the upper lip is at y = 40 ----------
  const E = (x, dx = 0, dy = 0, r = 15) => `<circle cx="${x}" cy="0" r="${r}" fill="#fff" ${o()}/><g class="pup"><circle cx="${x + dx}" cy="${dy}" r="7.400" fill="${INK}"/><circle cx="${x + dx + 2.6}" cy="${dy - 2.8}" r="2.500" fill="#fff"/></g>`;
  const lid = (x) => l(`M${x - 14} 2 q14 12 28 0`, 4.6), joy = (x) => l(`M${x - 14} 5 q14 -19 28 0`, 4.6), wink = (x, s) => l(`M${x - 12 * s} -8 L${x + 9 * s} 1 L${x - 12 * s} 10`, 4.6);
  const brow = (x, a, b) => p(`M${x - 17} ${a} Q${x} ${(a + b) / 2 - 12} ${x + 17} ${b} Q${x} ${(a + b) / 2 - 1} ${x - 17} ${a} Z`, HAIR, 3);
  const eyes = (a, b, t = [-22, -25]) => brow(-38, t[0], t[1]) + brow(38, t[1], t[0]) + a + b;
  const EYES = {
    open: eyes(E(-38), E(38)), joy: eyes(joy(-38), joy(38)), shut: eyes(lid(-38), lid(38), [-19, -20]), wide: eyes(E(-38, 0, 0, 18), E(38, 0, 0, 18), [-30, -33]), squint: eyes(wink(-38, 1), wink(38, -1), [-22, -14]),
    cross: eyes(E(-38, 8, 4), E(38, -8, 4), [-26, -20]), up: eyes(E(-38, 1, -7), E(38, -1, -7), [-29, -26]), love: eyes(`<g transform="translate(-38 1) scale(.8)">${BIT.heart}</g>`, `<g transform="translate(38 1) scale(.8)">${BIT.heart}</g>`),
    zap: eyes(...[-38, 38].map((x) => `<circle cx="${x}" cy="0" r="16" fill="#fff" ${o()}/>` + l(`M${x} 0 q6 -1 5 5 q-3 7 -10 3 q-8 -7 0 -14 q10 -5 14 5`, 3)), [-31, -27]), brave: eyes(E(-38, 0, -2), E(38, 0, -2), [-24, -14]), shy: eyes(E(-38, 6, 6), E(38, 6, 6), [-18, -26]),
  };
  const jaw = (low, w = 54) => p(`M${-w} 38 Q0 48 ${w} 38 Q${w + 2} ${low} 0 ${low} Q${-w - 2} ${low} ${-w} 38 Z`, '#7a2140'), tongue = (y, r = 22) => `<ellipse cx="0" cy="${y}" rx="${r}" ry="${r * 0.42}" fill="#ff7f9f"/>`;
  // Two baby teeth, his from the start; the ones above come with the places of the body she finishes
  const BABY = (y) => [-8, 8].map((x) => p(`M${x - 6.5} ${y} v-7 q6.500 -6 13 0 v7 z`, '#fff', 2.4)).join('');
  // [the mouth, are his teeth seen]
  const MOUTH = {
    grin: [jaw(74) + tongue(66, 20) + BABY(73), 1], laugh: [jaw(86) + tongue(77) + BABY(85), 1], yawn: [jaw(100, 50) + tongue(88, 26), 1], ah: [jaw(94, 48) + tongue(84, 24), 1], tight: [l('M-26 56 q7 -9 13 0 t13 0 t13 0 t13 0', 4.6), 0], o: [`<ellipse cx="0" cy="58" rx="11" ry="13" fill="#7a2140" ${o()}/>`, 0],
    chatter: [jaw(66) + `<rect x="-40" y="56" width="80" height="9" rx="3" fill="#fff" ${o(2.4)}/>` + l('M-24 56 v9 M-8 56 v9 M8 56 v9 M24 56 v9', 2), 1], puff: [l('M-7 56 q7 5 14 0', 4.6) + dot(-66, 30, 22, '#ff8fa8') + dot(66, 30, 22, '#ff8fa8'), 0], shy: [l('M-18 54 q18 14 36 0', 4.6), 0], sleep: [`<ellipse cx="0" cy="56" rx="9" ry="7" fill="#7a2140" ${o()}/>`, 0],
  };
  const MOOD = { idle: ['open', 'grin'], hiccup: ['wide', 'o'], bone: ['wide', 'grin'], microbe: ['joy', 'laugh'], gas: ['up', 'puff'], red: ['open', 'laugh'], yawn: ['shut', 'yawn'], muscle: ['brave', 'grin'], snot: ['cross', 'shy'], butterfly: ['love', 'shy'], neuron: ['zap', 'grin'], shiver: ['wide', 'chatter'], white: ['brave', 'laugh'], laugh: ['joy', 'laugh'], ah: ['up', 'ah'], hold: ['squint', 'tight'], sneeze: ['squint', 'yawn'], shy: ['shy', 'shy'], sleep: ['shut', 'sleep'], eat: ['joy', 'ah'], gulp: ['shut', 'tight'], sad: ['up', 'shy'] };
  const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5], CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];

  // ---------- Where everything is, for the box there is. y: [the one drawn at `tall`, how much of what is left over goes above it] ----------
  const PLAN = {
    up: { tall: 470, stops: [[0, 0], [28, 0.14], [104, 0.2], [206, 0.44], [300, 0.62], [376, 0.8], [470, 1]], hat: 49, seat: { head: [0, 78], lungL: [-65, 251], heart: [0, 256], lungR: [65, 251], belly: [-55, 336], gut: [56, 336] }, eye: 124, chin: 208, low: 384, foot: [70, 462, 1], face: 1 },
    side: { tall: 304, stops: [[0, 0], [22, 0.06], [92, 0.24], [164, 0.46], [304, 1]], hat: 38, seat: { head: [0, 66], lungL: [-68, 201], heart: [0, 206], lungR: [68, 201], belly: [-45, 264], gut: [50, 264] }, eye: 108, chin: 170, low: 330, foot: [116, 304, 0.72], face: 0.76 },
  };
  const css = `
  .body-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; touch-action: none; user-select: none; -webkit-user-select: none; } .body-w svg { display: block; overflow: visible; } .body-w button { background: none; border: 0; padding: 0; }
  .body-l, .body-giant, .body-all, .body-fx { position: absolute; inset: 0; } .body-l > svg { position: absolute; inset: 0; width: 100%; height: 100%; } .body-l, .body-fx { pointer-events: none; }
  .body-fx { z-index: 130; } .body-giant { transform-origin: 50% 100%; pointer-events: none; } .body-giant button, .body-giant .hit { pointer-events: auto; }
  .body-homes { position: absolute; inset: 0; pointer-events: none; } .body-homes .w-prize { pointer-events: auto; } .body-face .pup { transform: translate(var(--px, 0), var(--py, 0)); }
  .body-head, .body-torso { position: absolute; inset: 0; } .body-head { z-index: 3; }
  .body-part { position: absolute; cursor: pointer; transform-origin: 50% 60%; } .body-part > svg { width: 100%; height: 100%; pointer-events: none; } .body-part.on::before { content: ''; position: absolute; inset: -8px; border-radius: 50%; background: radial-gradient(#fffbe0 30%, #ffe27a 60%, rgba(255, 226, 122, 0) 72%); z-index: -1; }
  .body-seat { position: absolute; width: var(--s); height: var(--s); z-index: 4; pointer-events: none; } .body-seat .w-prize { pointer-events: auto; }
  .body-w .body-p { position: absolute; left: 0; top: 0; width: var(--s); touch-action: none; cursor: grab; transform-origin: 50% 90%; } .body-w .body-p.held { z-index: 140; cursor: grabbing; } .body-w .body-p.fly { z-index: 135; pointer-events: none; }
  .body-home { position: absolute; width: var(--s); height: var(--s); } .body-home > .body-p.w-lv0 { opacity: .8; }
  .body-face { position: absolute; z-index: 2; transform-origin: 50% 70%; } .body-face > svg { width: 100%; height: 100%; }
  .body-nose { position: absolute; z-index: 5; cursor: pointer; } .body-nose > svg { width: 100%; height: 100%; transition: filter .5s; } .body-nose.soon > svg { filter: saturate(calc(1 + var(--in) * .12)) brightness(calc(1 - var(--in) * .035)) drop-shadow(0 0 calc(var(--in) * 1.6px) #ff2d3f); animation: body-soon calc(3.4s - var(--in) * .35s) infinite ease-in-out; } @keyframes body-soon { 0%, 62%, 100% { transform: none; } 68%, 80% { transform: rotate(-11deg) scale(1.16); } 74%, 86% { transform: rotate(11deg) scale(1.16); } 93% { transform: scale(1.06); } } .body-nose.itch > svg { animation: body-itch .5s infinite ease-in-out alternate; } @keyframes body-itch { from { transform: scale(1) rotate(-4deg); } to { transform: scale(1.22) rotate(4deg); } }
  .body-teeth { position: absolute; z-index: 4; display: flex; justify-content: center; touch-action: none; pointer-events: auto; } .body-teeth.gone { opacity: 0; pointer-events: none; } .body-teeth i { flex: 0 0 11.5%; height: 72%; margin: 0 .2%; border: 2px solid ${INK}; border-top-width: 0; border-radius: 2px 2px 6px 6px; background: #fff; } .body-teeth i.none { background: #ff9fb8; height: 16%; border-width: 0 0 2px; border-radius: 0 0 8px 8px; opacity: .9; } .body-teeth i.gold { background: linear-gradient(#fff3b0, #ffd23f 45%, #ffb703); }
  .body-brow { position: absolute; } .body-hat { position: absolute; z-index: 6; cursor: pointer; transform-origin: 50% 90%; } .body-hat svg, .body-foot svg, .body-bub svg, .body-line svg { width: 100%; pointer-events: none; }
  .body-foot { position: absolute; z-index: 7; cursor: pointer; transform-origin: 50% 100%; } .body-bub { position: absolute; z-index: 8; cursor: pointer; }
  .body-snot { position: absolute; z-index: 6; width: calc(var(--s) * 1.5); aspect-ratio: 1; border-radius: 50%; border: 3px solid ${INK}; background: radial-gradient(circle at 32% 28%, #fff 0 9%, rgba(255, 255, 255, 0) 12%), rgba(200, 238, 110, .86); transform-origin: 10% 10%; transform: scale(0); pointer-events: none; }
  .body-bones, .body-cold, .body-up, .body-spark { opacity: 0; } .bones .body-bones, .cold .body-cold, .spark .body-spark { opacity: 1; } .arms .body-up { opacity: 1; } .arms .body-down { opacity: 0; } .spark .body-calm { opacity: 0; } .bones .body-part { opacity: .25; }
  .body-all { pointer-events: none; } .body-line { position: absolute; left: 0; right: 0; top: 0; } .body-line button { position: absolute; top: 0; cursor: pointer; transform-origin: 50% 0; } .body-line button.none { pointer-events: none; opacity: .8; } .body-line button.next { opacity: 1; animation: body-next 4.2s 1.5s infinite ease-in-out; } @keyframes body-next { 0%, 70%, 100% { transform: none; } 76%, 88% { transform: rotate(15deg) scale(1.18); } 82%, 94% { transform: rotate(-13deg) scale(1.18); } }
  .body-bit { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; } .body-bit svg { width: 100%; }
  .body-veil { position: absolute; inset: 0; z-index: 125; pointer-events: none; opacity: 0; }
  .body-word { position: absolute; left: 50%; z-index: 145; translate: -50% -50%; font-weight: 900; font-size: calc(var(--w) * .2); line-height: 1; color: #ffd23f; white-space: nowrap; pointer-events: none; -webkit-text-stroke: calc(var(--w) * .034) ${INK}; paint-order: stroke fill; } .body-word.small { font-size: calc(var(--w) * .1); color: #fff; }
  .body-splat { position: absolute; z-index: 144; pointer-events: auto; cursor: pointer; } .body-splat svg { width: 100%; }
  .body-ball { position: absolute; z-index: 132; border-radius: 50%; border: 4px solid ${INK}; background: radial-gradient(ellipse at 28% 24%, rgba(255, 255, 255, .85) 0 3%, rgba(255, 255, 255, 0) 12%), radial-gradient(circle, rgba(230, 216, 255, .2) 40%, rgba(199, 166, 255, .75)); pointer-events: none; }
  .body-hand { position: absolute; left: 0; top: 0; z-index: 141; font-size: 36px; line-height: 1; pointer-events: none; font-style: normal; }
  .body-w ~ .w-guest { width: min(18%, 72px); } @media (orientation: landscape) { .body-w ~ .w-guest { width: min(11.6%, 20dvh); } }
  body[data-night="yes"] .body-back { filter: brightness(.62) saturate(.9); }
  `;

  // ---------- The two stone terraces, the hills and the giant himself ----------
  const n1 = (n) => +n.toFixed(1);
  function valley(g, season) {
    const { w, h, s, homes, cx } = g, snow = season === 'winter', gr = snow ? ['#eef8f6', '#c3e2d2', '#aed6c1'] : season === 'autumn' ? ['#e6dc8c', '#c9cd74', '#b8bd66'] : ['#b4e48c', '#93d478', '#82c96c'];
    const far = f(`M0 ${n1(h * 0.62)} Q${w * 0.14} ${h * 0.2} ${w * 0.3} ${h * 0.42} Q${w * 0.4} ${h * 0.24} ${w * 0.54} ${h * 0.4} Q${w * 0.72} ${h * 0.12} ${w} ${h * 0.5} V${h} H0 Z`, snow ? '#dbeaf3' : '#b7d8e6', 0.9) + f(`M0 ${h * 0.7} Q${w * 0.3} ${h * 0.46} ${w * 0.52} ${h * 0.6} T${w} ${h * 0.56} V${h} H0 Z`, gr[0]);
    const tree = (x, y, k) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(k * 10) / 10})">${p('M-4 2 Q-1 -14 -7 -24 M4 2 Q3 -12 8 -24', 'none', 6)}${p('M-26 -24 C-34 -42 -14 -56 0 -48 C16 -58 34 -42 26 -26 C18 -16 -16 -14 -26 -24 Z', snow ? '#f2fbff' : season === 'spring' ? '#ffc4dc' : season === 'autumn' ? '#d9a13a' : '#6f9f5a')}${f('M-18 -34 C-14 -46 0 -46 4 -42 C-4 -40 -10 -36 -18 -34 Z', '#fff', 0.35)}</g>`;
    // Each step: its wall of dry stones and the grass on top, wider the lower it is
    const step = (x0, x1, y, k, dir) => {
      const wall = 15, n = Math.max(3, Math.round((x1 - x0) / 17)), stones = Array.from({ length: n }, (_, i) => { const a = x0 + (x1 - x0) * i / n, b = (x1 - x0) / n, q = (i * 7 + k * 5) % 4; return `<rect x="${n1(a + 1)}" y="${n1(y + 1 + q * 0.6)}" width="${n1(b - 1.6)}" height="${n1(wall - q)}" rx="4.5" fill="${['#e9dcc3', '#d9c7a6', '#cdb891', '#e2d2b4'][q]}" ${o(2.2)}/>`; }).join('');
      return `<path d="M${n1(x0 - 4)} ${n1(y + 8)} H${n1(x1 + 3)} L${n1(x1 + dir * 0 + 6)} ${h + 4} H${n1(x0 - 6)} Z" fill="${gr[k % 2 + 1]}"/>${stones}<rect x="${n1(x0 - 4)}" y="${n1(y + wall + 1)}" width="${n1(x1 - x0 + 8)}" height="6" fill="#24503f" opacity=".22"/><path d="M${n1(x0 - 4)} ${n1(y + 3)} Q${n1(x0)} ${n1(y - 6)} ${n1((x0 + x1) / 2)} ${n1(y - 4)} Q${n1(x1)} ${n1(y - 6)} ${n1(x1 + 4)} ${n1(y + 3)} Z" fill="${snow ? '#fff' : gr[0]}" ${o(2.4)}/>`;
    };
    const rows = [...new Set(homes.map((q) => q[1]))].sort((a, b) => a - b), cols = Math.max(1, homes.filter((q) => q[1] === rows[0]).length / 2), wide = cols * (s + 2);
    const COL = snow ? ['#fff', '#ffd9e6'] : season === 'autumn' ? ['#ffb703', '#e07a3f', '#fff'] : ['#ff6f8f', '#ffd23f', '#fff', '#b89cff'];
    const flower = (x, y, i) => `<path d="M${n1(x)} ${n1(y)} q${i % 2 ? 2 : -2} -6 0 -11" stroke="#3f8f45" stroke-width="2.4" fill="none" stroke-linecap="round"/>${[0, 1, 2, 3].map((k) => dot(n1(x + [0, 3.2, 0, -3.2][k]), n1(y - 12 + [-3.2, 0, 3.2, 0][k]), 2.7, COL[i % COL.length])).join('')}${dot(n1(x), n1(y - 12), 1.8, '#ff9f1c')}`;
    const bush = (x, y, k) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})">${p('M-24 2 C-32 -10 -18 -20 -10 -15 C-4 -26 12 -24 14 -14 C26 -18 32 -4 24 2 Z', snow ? '#eaf6f4' : season === 'autumn' ? '#c9a13e' : '#4f9f55', 3)}${f('M-16 -6 C-14 -14 -4 -14 -2 -12 C-8 -11 -12 -9 -16 -6 Z', '#fff', 0.4)}</g>`;
    let out = '';
    rows.forEach((y, k) => { const lean = (k % 2 ? 0 : 5); out += step(-4, wide + lean, y, k, 1) + step(w - wide - lean, w + 4, y, k + 1, -1); if (k === rows.length - 1) [0.16, 0.42, 0.7, 0.92].forEach((t, i) => { out += flower(wide * t, y + 36 + (i * 11) % 16, i) + flower(w - wide * t, y + 38 + (i * 7) % 16, i + 2); }); else out += flower(wide * 0.98, y + 1, k) + flower(w - wide * 0.985, y + 1, k + 1); if (k % 2) out += bush(wide * 0.9, y + 16 + s, 0.62); else out += bush(w - wide * 0.92, y + 16 + s, 0.62); });
    out += step(-4, g.side ? wide + 2 : g.w * 0.3, h - 3, 6, 1) + step(g.side ? w - wide - 2 : w * 0.7, w + 4, h - 3, 7, -1);
    const back = tree(wide * 0.5, rows[0] - 2, 0.8) + tree(w - wide * 0.5, rows[0] - 2, 0.7);
    return far + tree(cx - s * 1.9, h * 0.62, 0.7) + tree(cx + s * 1.9, h * 0.6, 0.6) + back + out;
  }
  function giant(g) {
    const { cx, u, Y, plan, chin, low, side, top } = g, X = (x) => n1(cx + x * u), y = (v) => n1(v), hw = 97 * g.f, sh = chin + 4;
    const wide = side ? 126 : 113;
    const body = `M${X(-60)} ${y(sh - 6)} C${X(-96)} ${y(sh)} ${X(-wide - 4)} ${y(sh + (low - sh) * 0.3)} ${X(-wide)} ${y(sh + (low - sh) * 0.66)} C${X(-wide + 4)} ${y(low + 8)} ${X(-80)} ${y(low + 18)} ${X(0)} ${y(low + 18)} C${X(80)} ${y(low + 18)} ${X(wide - 4)} ${y(low + 8)} ${X(wide)} ${y(sh + (low - sh) * 0.66)} C${X(wide + 4)} ${y(sh + (low - sh) * 0.3)} ${X(96)} ${y(sh)} ${X(60)} ${y(sh - 6)} Z`;
    const arm = (s, d, w = 32) => l(d, w * u) + l(d, w * u - 7, SKIN), hand = (x, yy, s, up) => `<g transform="translate(${n1(x)} ${n1(yy)}) scale(${n1(u * 100) / 100 * s} ${(up ? -1 : 1) * u})">${p('M-15 -6 C-20 8 -20 22 -12 24 Q-7 25 -7 17 Q-6 27 1 27 Q7 26 6 17 Q9 25 15 22 Q20 16 15 -4 C10 -14 -10 -16 -15 -6 Z', SKIN)}</g>`;
    const down = [-1, 1].map((s) => arm(s, `M${X(s * 84)} ${y(sh + 24 * u)} C${X(s * 134)} ${y(sh + 34 * u)} ${X(s * 140)} ${y(low - 40 * u)} ${X(s * 110)} ${y(low - 6 * u)}`)
      ).join(''), hands = [-1, 1].map((s) => hand(cx + s * 104 * u, low - 14 * u, s)).join('');
    const up = [-1, 1].map((s) => arm(s, `M${X(s * 84)} ${y(sh + 24 * u)} C${X(s * 150)} ${y(sh + 20 * u)} ${X(s * 142)} ${y(g.eye + 10)} ${X(s * 122)} ${y(g.eye - 34 * u)}`) + `<ellipse cx="${X(s * 126)}" cy="${y(sh + 2)}" rx="${n1(22 * u)}" ry="${n1(17 * u)}" fill="${SKIN}" ${o()}/>` + hand(cx + s * 120 * u, g.eye - 42 * u, s, true)).join('');
    const skull = `M${n1(cx - hw)} ${y(g.eye + 8)} C${n1(cx - hw * 1.02)} ${y(top + 10)} ${n1(cx - hw * 0.62)} ${y(top - 4)} ${n1(cx)} ${y(top - 4)} C${n1(cx + hw * 0.62)} ${y(top - 4)} ${n1(cx + hw * 1.02)} ${y(top + 10)} ${n1(cx + hw)} ${y(g.eye + 8)} C${n1(cx + hw * 1.08)} ${y(chin - 4)} ${n1(cx + hw * 0.6)} ${y(chin + 6)} ${n1(cx)} ${y(chin + 6)} C${n1(cx - hw * 0.6)} ${y(chin + 6)} ${n1(cx - hw * 1.08)} ${y(chin - 4)} ${n1(cx - hw)} ${y(g.eye + 8)} Z`;
    const domeLow = g.eye - 27 * g.f, dome = `M${n1(cx - hw * 0.86)} ${y(domeLow)} C${n1(cx - hw * 0.88)} ${y(top + 12)} ${n1(cx - hw * 0.5)} ${y(top + 3)} ${n1(cx)} ${y(top + 3)} C${n1(cx + hw * 0.5)} ${y(top + 3)} ${n1(cx + hw * 0.88)} ${y(top + 12)} ${n1(cx + hw * 0.86)} ${y(domeLow)} Q${n1(cx)} ${y(domeLow + 12)} ${n1(cx - hw * 0.86)} ${y(domeLow)} Z`;
    const ear = (s) => p(`M${n1(cx + s * hw * 0.96)} ${y(g.eye - 4)} c${n1(s * 18 * g.f)} ${n1(-12 * g.f)} ${n1(s * 26 * g.f)} ${n1(12 * g.f)} ${n1(s * 2 * g.f)} ${n1(30 * g.f)} z`, SKIN);
    const tuft = (s, wild) => `<g transform="translate(${n1(cx + s * hw * 0.9)} ${y(g.eye - 16 * g.f)}) scale(${n1(s * g.f * 100) / 100} ${g.f})">${wild ? p('M-6 14 L10 6 L-2 -4 L18 -10 L-4 -16 L14 -32 L-12 -24 L-10 -42 L-20 -20 Z', HAIR) : p('M-8 12 C10 16 20 6 12 -2 C22 -10 14 -22 4 -20 C2 -30 -14 -28 -14 -16 Z', HAIR)}</g>`;
    const ribs = [0, 1, 2].map((i) => { const yy = sh + (low - sh) * (0.16 + i * 0.13); return l(`M${X(-76 + i * 4)} ${y(yy + 14)} Q${X(-60)} ${y(yy - 8)} ${cx} ${y(yy)} Q${X(60)} ${y(yy - 8)} ${X(76 - i * 4)} ${y(yy + 14)}`, 13) + l(`M${X(-76 + i * 4)} ${y(yy + 14)} Q${X(-60)} ${y(yy - 8)} ${cx} ${y(yy)} Q${X(60)} ${y(yy - 8)} ${X(76 - i * 4)} ${y(yy + 14)}`, 7.5, '#fffdf2'); }).join('');
    const spine = Array.from({ length: 7 }, (_, i) => `<rect x="${X(-9)}" y="${y(sh + (low - sh) * i / 7.2)}" width="${n1(18 * u)}" height="${n1((low - sh) / 9.5)}" rx="5" fill="#fffdf2" ${o(2.6)}/>`).join('');
    const pelvis = p(`M${X(-54)} ${y(low - 34 * u)} C${X(-60)} ${y(low - 6)} ${X(-20)} ${y(low + 8)} ${cx} ${y(low - 4)} C${X(20)} ${y(low + 8)} ${X(60)} ${y(low - 6)} ${X(54)} ${y(low - 34 * u)} C${X(30)} ${y(low - 44 * u)} ${X(16)} ${y(low - 22 * u)} ${cx} ${y(low - 22 * u)} C${X(-16)} ${y(low - 22 * u)} ${X(-30)} ${y(low - 44 * u)} ${X(-54)} ${y(low - 34 * u)} Z`, '#fffdf2');
    const shorts = side ? '' : p(`M${X(-wide + 2)} ${y(low - 12)} Q${cx} ${y(low + 16)} ${X(wide - 2)} ${y(low - 12)} Q${X(wide + 8)} ${y(low + 40 * u)} ${X(88)} ${y(low + 46 * u)} H${X(-88)} Q${X(-wide - 8)} ${y(low + 40 * u)} ${X(-wide + 2)} ${y(low - 12)} Z`, '#5a8fe0') + l(`M${X(-wide + 6)} ${y(low - 2)} Q${cx} ${y(low + 26)} ${X(wide - 6)} ${y(low - 2)}`, 3, '#ffd23f') + p(`M${X(-14)} ${y(low + 10)} h${n1(28 * u)} v${n1(17 * u)} h${n1(-28 * u)} z`, '#ffd23f', 3);
    return {
      torso: svg(`0 0 ${g.w} ${g.h}`, `<g class="body-down">${down}</g><g class="body-up">${up}</g><path d="${body}" fill="#c9f7ea" fill-opacity=".94" ${o(4)}/>${f(`M${X(-wide + 7)} ${y(sh + (low - sh) * 0.62)} C${X(-92)} ${y(low + 6)} ${X(92)} ${y(low + 6)} ${X(wide - 7)} ${y(sh + (low - sh) * 0.62)} C${X(wide - 6)} ${y(low)} ${X(80)} ${y(low + 13)} ${cx} ${y(low + 13)} C${X(-80)} ${y(low + 13)} ${X(-wide + 6)} ${y(low)} ${X(-wide + 7)} ${y(sh + (low - sh) * 0.62)} Z`, SKIN, 0.8)}<path class="body-cold" d="${body}" fill="#8fc9ff" fill-opacity=".75"/>${l(`M${X(-100)} ${y(sh + 46 * u)} Q${X(-108)} ${y(sh + (low - sh) * 0.5)} ${X(-103)} ${y(low - 48 * u)}`, 6, '#fff', ' opacity=".9"')}<g class="body-bones">${spine + pelvis + ribs}${side ? '' : [-1, 1].map((s) => { const d = `M${X(s * 100)} ${y(sh + 34 * u)} C${X(s * 126)} ${y(sh + 60 * u)} ${X(s * 128)} ${y(low - 60 * u)} ${X(s * 114)} ${y(low - 26 * u)}`; return l(d, 13 * u) + l(d, 8 * u, '#fffdf2'); }).join('')}</g>${shorts}<g class="body-down">${side ? '' : hands}</g>`),
      head: svg(`0 0 ${g.w} ${g.h}`, `<g class="body-calm">${tuft(-1) + tuft(1)}</g><g class="body-spark">${tuft(-1, 1) + tuft(1, 1)}</g>${ear(-1) + ear(1)}<path d="${skull}" fill="${SKIN}" ${o(4)}/><path class="body-cold" d="${skull}" fill="#8fc9ff" fill-opacity=".8"/><path d="${dome}" fill="#eafff9" fill-opacity=".9" ${o(2.6)}/><path class="body-bones" d="${skull}" fill="#fffdf2" ${o(4)}/>${l(`M${n1(cx - hw * 0.7)} ${y(domeLow - 14 * g.f)} Q${n1(cx - hw * 0.66)} ${y(top + 18)} ${n1(cx - hw * 0.42)} ${y(top + 11)}`, 5, '#fff')}${dot(cx - hw * 0.68, g.eye + 28 * g.f, 13 * g.f, '#ff6f91', 0.5)}${dot(cx + hw * 0.68, g.eye + 28 * g.f, 13 * g.f, '#ff6f91', 0.5)}`),
    };
  }
  const HAT = svg('0 0 130 46', `${p('M30 30 Q32 3 65 3 Q98 3 100 30 Z', STRAW)}${p('M29 27 Q65 14 101 27 V34 Q65 22 29 34 Z', '#e5383b', 3)}<ellipse cx="65" cy="35" rx="61" ry="9" fill="${STRAW}" ${o()}/>${l('M20 35 Q65 43 110 35 M42 12 Q50 6 58 7', 2.2, '#d9a441')}`);
  const FOOT = (s) => svg('0 0 100 92', `<g transform="${s > 0 ? '' : 'translate(100 0) scale(-1 1)'}">${p('M22 90 C10 74 12 40 24 28 C44 16 80 22 86 40 C92 58 86 80 78 90 Z', SKIN)}${f('M30 84 C22 70 26 52 40 50 C60 46 78 56 74 72 C72 84 66 88 60 90 H34 Z', '#ff9fb0', 0.45)}<g class="toes">${[[21, 24, 14], [42, 14, 10.5], [59, 14, 9.5], [74, 20, 8.6], [86, 30, 7.4]].map(([x, y, r]) => c(x, y, r, SKIN) + dot(x - 1, y - r * 0.3, r * 0.4, '#ff9fb0', 0.5)).join('')}</g></g>`);
  const NOSE = svg('-30 -30 60 60', `${c(0, 0, 24, '#ff5a6e', 4)}<ellipse cx="-8" cy="-9" rx="7.500" ry="4.600" fill="#fff" opacity=".75" transform="rotate(-35 -8 -9)"/>${l('M-9 16 q3 -4 6 0 M4 16 q3 -4 6 0', 3)}`);
  const HANKY = (id, won = 1, line = 2.4) => svg('0 0 30 34', `${p('M2 4 Q15 8 28 4 V29 Q21.500 33 15 29 Q8.500 25 2 29 Z', won ? CLOTH[id] : '#fdfbf2', line)}${won || id ? `<g transform="translate(15 18) scale(.36)"${won ? '' : ' opacity=".3"'}>${BIT[id]}</g>` : ''}${l('M5 1 V8 M25 1 V8', 3, '#a86a2c')}`);
  const SPLAT = p('M50 10 C60 4 66 18 76 16 C92 14 96 30 86 38 C98 46 94 62 82 60 C84 76 70 78 66 70 C66 88 62 96 57 96 C52 96 52 84 50 74 C42 84 26 82 28 68 C14 72 4 58 16 48 C4 38 12 20 28 26 C30 12 42 4 50 10 Z', '#b3dd3c', 3) + `<ellipse cx="36" cy="38" rx="9" ry="5" fill="#fff" opacity=".75" transform="rotate(-35 36 38)"/>` + dot(66, 46, 5, '#86b41f', 0.6);

  function mount(stage, api) {
    const ids = W.def('body').prizes.map((x) => x.id), calm = api.calm, clamp = (a, x, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);
    stage.insertAdjacentHTML('beforeend', `<style>${css}</style><div class="body-w"><div class="body-l body-back"></div><div class="body-l body-dim body-veil" style="z-index:0"></div>
      <div class="body-line"></div>
      <div class="body-all"><div class="body-giant"><div class="body-torso"><div class="body-l" data-a="torso"></div></div><div class="body-head"><div class="body-l" data-a="head"></div></div></div><div class="body-homes"></div></div>
      <div class="body-veil body-top"></div><div class="body-fx"></div></div>`);
    const box = stage.querySelector('.body-w'), $ = (k) => box.querySelector(`.body-${k}`), all = $('all'), man = $('giant'), torso = $('torso'), head = $('head'), homes = $('homes'), fx = $('fx'), line = $('line'), dim = $('dim'), veil = $('top');
    const put = (tag, cls, html, into, label) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === 'button') { e.type = 'button'; if (label) e.setAttribute('aria-label', M.t(label)); } into.appendChild(e); return e; };
    const part = {}, seatEl = {}, homeEl = {}, btn = {}, busy = {};
    for (const x of ORGANS) { part[x] = put('button', 'body-part', svg(...ORGAN[x]), x === 'head' ? head : torso, T[x]); part[x].dataset.organ = x; }
    for (const x of ORGANS) seatEl[x] = put('div', 'body-seat', '', x === 'head' ? head : torso);
    const faceEl = put('div', 'body-face', svg('-100 -60 200 170', '<g data-f="eyes"></g><g data-f="mouth"></g>'), head), teethEl = put('div', 'body-teeth', '<i></i>'.repeat(8), head);
    const snot = put('div', 'body-snot', '', head), nose = put('button', 'body-nose', NOSE, head, T.nose), hat = put('div', 'body-hat', HAT, head);
    const feet = [-1, 1].map((s) => { const e = put('button', 'body-foot', FOOT(s), man, T.foot); e.dataset.toy = 'hop'; return e; });
    const bub = put('button', 'body-bub', '', man, T.bub);
    const here = () => ids.filter((id) => api.levels[id] && !api.away.includes(id));
    let g = null, seats = rules.seats(api.get('seats', {}), here()), since = ORGANS.map((x) => seats[x]).filter(Boolean), hankies = { ...api.get('hankies', {}) };
    const lessons = M.store.get('mellis.body.lessons', {}), won = Object.keys(M.store.get('mellis.body.stickers', {}) || {}), teeth = rules.teeth(lessons);
    const where = (id) => ORGANS.find((x) => seats[x] === id);

    // ---------- Sounds: notes of the island, and air (its noise) ----------
    let loud = 1, noise = null;
    const N = (a, at, dur, type, vol, to) => W.note(a, Math.max(0, at), dur, type, vol * loud, to);
    function air(at, dur, vol, from, to, q = 0.8) {
      const ac = M.isMuted() ? null : M.audio();
      if (!ac) return;
      if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const t = ac.currentTime + Math.max(0, at), s = ac.createBufferSource(), k = ac.createBiquadFilter(), v = ac.createGain();
      s.buffer = noise; s.loop = true; k.type = 'bandpass'; k.Q.value = q; k.frequency.setValueAtTime(from, t); if (to) k.frequency.exponentialRampToValueAtTime(to, t + dur);
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol * loud, t + Math.min(0.03, dur / 3)); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(k).connect(v).connect(ac.destination); s.start(t); s.stop(t + dur + 0.05);
    }
    const prrt = (at, k = 1) => { for (let i = 0; i < 7; i++) N((96 - i * 5) * k, at + i * 0.045, 0.06, 'sawtooth', 0.1, (70 - i * 4) * k); };
    // i: which half beat; m: the organ's octave
    const chord = (i) => CHORDS[Math.floor(i / 4) % 4];
    const VOICE = {
      hiccup(i, at, m) { N(300 * m, at, 0.09, 'triangle', 0.26, 1050 * m); N(760 * m, at + 0.1, 0.06, 'sine', 0.14, 300 * m); },
      bone(i, at, m) { const a = chord(i)[(i * 2) % 3] * 2 * m; N(a, at, 0.22, 'triangle', 0.2); N(a * 4, at, 0.05, 'sine', 0.06); },
      microbe(i, at, m) { [0, 1, 2].forEach((k) => N((1150 - k * 130) * Math.sqrt(m), at + k * 0.075, 0.055, 'square', 0.035, (1420 - k * 130) * Math.sqrt(m))); },
      gas(i, at, m) { for (let k = 0; k < 6; k++) N((150 - k * 11) * Math.sqrt(m), at + k * 0.05, 0.065, 'sawtooth', 0.085, (112 - k * 9) * Math.sqrt(m)); },
      red(i, at, m) { N(chord(i)[0] / 2 * Math.max(1, m), at, 0.24, 'triangle', 0.28); },
      yawn(i, at, m) { N(300 * m, at, 0.8, 'sine', 0.13, 760 * m); N(760 * m, at + 0.75, 1, 'sine', 0.12, 190 * m); },
      muscle(i, at, m) { air(at, 0.09, 0.34, 1500 * Math.sqrt(m)); air(at + 0.025, 0.08, 0.2, 2400); N(150 * m, at, 0.12, 'triangle', 0.16, 80 * m); },
      snot(i, at, m) { if (i % 8 === 7) { N(1500 * m, at, 0.07, 'sine', 0.2, 260 * m); air(at, 0.08, 0.2, 900); } else N(150 * m, at, 60 / bpm * 3.2, 'sine', 0.09, 620 * m); },
      butterfly(i, at, m) { const a = chord(i)[(i + 1) % 3] * 4 * Math.min(1.5, m); N(a, at, 0.34, 'sine', 0.1); N(a * 1.007, at + 0.02, 0.34, 'sine', 0.05); },
      neuron(i, at, m) { N(chord(i)[i % 3] * 4 * Math.min(1.5, m), at, 0.08, 'square', 0.032); N(chord(i)[(i + 1) % 3] * 4, at + 0.07, 0.06, 'square', 0.02); },
      shiver(i, at, m) { [0, 1, 2, 3].forEach((k) => air(at + k * 0.05, 0.028, 0.2, 3400 * Math.sqrt(m), 0, 4)); },
      white(i, at, m) { air(at, 0.1, 0.2, 2600 * Math.sqrt(m)); air(at + 0.09, 0.05, 0.1, 2600); N(chord(i)[2] * m, at, 0.14, 'triangle', 0.1); },
    };
    const OCTAVE = { head: 2, lungL: 1, lungR: 1, heart: 0.5, belly: 1, gut: 0.5 };
    // The organ changes the voice: high in the brain, an echo in the lungs, a drum in the heart, bubbles in the stomach, a slide in the gut
    function sing(id, i, at, organ, level) {
      loud = 1; VOICE[id](i, at, OCTAVE[organ]);
      if (organ === 'lungL' || organ === 'lungR') { loud = 0.4; VOICE[id](i, at + 45 / bpm, 1); loud = 1; }
      if (organ === 'heart') N(92, at, 0.16, 'sine', 0.24, 44);
      if (organ === 'belly') { N(260, at + 0.1, 0.08, 'sine', 0.1, 700); N(340, at + 0.18, 0.07, 'sine', 0.08, 900); }
      if (organ === 'gut') prrt(at + 0.06, 0.9);
      if (level === 3) N(chord(i)[2] * 8, at, 0.25, 'sine', 0.03);
    }

    // ---------- Where everything is ----------
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const side = w > h * 1.05, plan = PLAN[side ? 'side' : 'up'], k = Math.min(w / (side ? 512 : 360), h / plan.tall), over = h - plan.tall * k;
      const s = side ? clamp(57, Math.min(w * 0.134, h * 0.225), 104) : clamp(57, Math.min(w * 0.162, h * 0.124), 96), cx = w / 2;
      const Y = (y) => { let i = 1; while (i < plan.stops.length - 1 && plan.stops[i][0] < y) i++; const [a, fa] = plan.stops[i - 1], [b, fb] = plan.stops[i]; return y * k + over * (fa + (fb - fa) * (y - a) / (b - a)); };
      const u = Math.min(side ? (w - 4 * s + 16) / 276 : (w - 2 * s - 2) / 242, k * 1.12), eye = Y(plan.eye), chin = Y(plan.chin), ff = Math.min(u, (chin - eye) / (side ? 82 : 84) * (side ? 1.02 : 1)), lineH = side ? 24 * k : 28 * Math.min(1.4, k);
      // The steps: six on each side when upright, three double ones sideways (the lowest row is for visitors and the Bubble)
      const xs = side ? [s + 3 + s / 2, w - s - 3 - s / 2, s / 2 + 1, w - s / 2 - 1] : [s / 2 + 1, w - s / 2 - 1], top = lineH + s + 3, low = side ? h - Math.min(w * 0.116, innerHeight * 0.2) - 6 : h - Math.min(w * 0.18, 72) - 4;
      const row = (r, n) => top + (low - top) * r / (n - 1), spots = side ? [2, 1, 0].flatMap((r) => xs.slice(0, 2).map((x) => [x, row(r, 3)])).concat([2, 1, 0].flatMap((r) => xs.slice(2).map((x) => [x, row(r, 3)]))) : [3, 4, 2, 5, 1, 0].flatMap((r) => xs.map((x) => [x, row(r, 6)]));
      g = { w, h, s, side, plan, k, u, f: ff, cx, Y, eye, chin, low: Y(plan.low), top: Y(plan.hat), homes: spots, lineH };
      box.style.setProperty('--s', `${s}px`); box.style.setProperty('--w', `${Math.min(w, h * 1.3)}px`);
      $('back').innerHTML = svg(`0 0 ${w} ${h}`, valley(g, (api.light || {}).season));
      const art = giant(g);
      box.querySelector('[data-a=torso]').innerHTML = art.torso; box.querySelector('[data-a=head]').innerHTML = art.head;
      const at = (e, x, y, ww, hh) => { e.style.left = `${x - ww / 2}px`; e.style.top = `${y - hh / 2}px`; e.style.width = `${ww}px`; if (hh) e.style.height = `${hh}px`; };
      const big = Math.min(u, k * 1.15), SIZE = side ? { head: 100, lungL: 62, lungR: 62, heart: 78, belly: 100, gut: 102 } : { head: 108, lungL: 67, lungR: 67, heart: 78, belly: 112, gut: 116 };
      g.at = {};
      for (const x of ORGANS) {
        const [sx, sy] = plan.seat[x], X = cx + sx * u, yy = Y(sy), [, , vw, vh] = ORGAN[x][0].split(' ').map(Number), ww = SIZE[x] * big;
        at(part[x], X, yy + (x === 'heart' ? 6 * k : 0), ww, ww * vh / vw); at(seatEl[x], X, yy, s, s);
        g.at[x] = [X, yy];
      }
      at(faceEl, cx, eye + 25 * ff, 200 * ff, 170 * ff); at(teethEl, cx, eye + 56 * ff, 92 * ff, 32 * ff); at(nose, cx, eye + 20 * ff, 46 * ff, 46 * ff); at(hat, cx, g.top - 6 * u, 128 * u, 45 * u);
      snot.style.left = `${cx + 5 * ff}px`; snot.style.top = `${eye + 32 * ff}px`;
      [...teethEl.children].forEach((e, i) => { const t = (i - 3.5) / 4; e.style.translate = `0 ${(1 - t * t) * 4.6 * ff}px`; });
      feet.forEach((e, i) => { const ww = 94 * plan.foot[2] * u; at(e, cx + (i ? 1 : -1) * plan.foot[0] * u * (side ? 1 : 1.1), h - 2 - ww * 0.46, ww, ww * 0.92); });
      const bw = side ? s : Math.min(62 * k, 80); g.bub = side ? [xs[1], h - bw * 0.52] : [cx * 1.095, h - bw * 0.55]; at(bub, ...g.bub, bw, bw);
      ids.forEach((id, i) => { const e = homeEl[id], [x, y] = spots[i % spots.length]; e.style.left = `${x - s / 2}px`; e.style.top = `${y - s}px`; });
      g.mouth = [cx, eye + 60 * ff]; g.ears = [-1, 1].map((q) => [cx + q * 112 * ff, eye + 8 * ff]);
      hang();
    }

    // ---------- The line and the teeth: what fills ----------
    const slot = (i) => [(i + 0.5) * g.w / ids.length, (4.5 + 2.5 * Math.sin((i + 0.5) / ids.length * 6.283)) * g.k];
    function hang() {
      const ww = Math.min(g.w / ids.length - 2, g.lineH);
      line.style.height = '0';
      line.innerHTML = `<svg style="position:absolute;left:0;top:0;width:${g.w}px;height:${g.lineH}px" viewBox="0 0 ${g.w} ${g.lineH}">${l(`M-4 ${5 * g.k} Q${g.w * 0.25} ${11 * g.k} ${g.cx} ${6 * g.k} T${g.w + 4} ${6 * g.k}`, 2.6)}</svg>`;
      const next = here().find((id) => !hankies[id]);                  // the empty one that calls her has the shadow of who can win it
      ids.forEach((id, i) => { const e = put('button', hankies[id] ? '' : id === next ? 'none next' : 'none', HANKY(hankies[id] || id === next ? id : '', hankies[id] || 0), line, T.line), [x, y] = slot(i); e.dataset.kind = id; e.style.cssText = `left:${x - ww / 2}px;top:${y}px;width:${ww}px;height:${g.lineH + 6}px`; });
    }
    line.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && hankies[b.dataset.kind]) { flap(b); sneeze(b.dataset.kind); } });
    const flap = (b) => act(b, [{ transform: 'none' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'none' }], 500);
    const bite = (i, lv) => { teethEl.children[i].className = lv ? (lv > 2 ? 'gold' : '') : 'none'; };
    teeth.forEach((t, i) => bite(i, t));
    function tooth(i) {
      const e = teethEl.children[i];
      if (teeth[i]) { N(NOTES[i], 0, 0.5, 'triangle', 0.26); N(NOTES[i] * 2, 0, 0.3, 'sine', 0.09); if (teeth[i] > 2) { N(NOTES[i] * 3, 0.02, 0.6, 'sine', 0.05); bit('hiccup', g.mouth, [g.cx + (i - 3.5) * 26, g.eye - 10], 30, 600, { size: 20 }); } } else N(190 + i * 8, 0, 0.1, 'sine', 0.2, 120);
      act(e, [{ transform: 'none' }, { transform: 'scale(1.3, 1.6)' }, { transform: 'scale(.9, .8)' }, { transform: 'none' }], 320);
    }

    // ---------- Things that fly ----------
    const act = (e, frames, ms, more) => { if (!calm && e && e.animate) return e.animate(frames, { duration: ms, easing: 'ease-in-out', ...more }); };
    const DONE = [];
    let flying = 0;
    // kind goes from a to b (points of the box), `high` px over the straight way; size, grow (times bigger at the end), spin, delay, fall (it goes on down)
    function bit(kind, a, b, high, ms, x = {}) {
      if (calm || flying > 90 || !g) return;
      const e = put('i', 'body-bit', kind[0] === '<' ? kind : svg('-32 -32 64 64', BIT[kind]), fx), size = (x.size || 34) * clamp(0.9, g.k, 1.7), spin = x.spin === undefined ? rnd(-240, 240) : x.spin, grow = x.grow || 1, n = 8;
      flying++;
      e.style.width = `${size}px`;
      const q = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { transform: `translate(${(a[0] + (b[0] - a[0]) * t - size / 2 + (x.sway ? Math.sin(t * 9 + a[0]) * x.sway : 0)).toFixed(1)}px, ${(a[1] + (b[1] - a[1]) * t - high * 4 * t * (1 - t) - size / 2).toFixed(1)}px) rotate(${((x.turn || 0) + spin * t).toFixed(0)}deg) scale(${(0.35 + (grow - 0.35) * Math.min(1, t * (x.grow ? 1 : 4))).toFixed(2)})`, opacity: t > 0.86 && !x.stay ? 0 : 1 }; });
      const m = e.animate(q, { duration: ms, delay: x.delay || 0, easing: 'linear', fill: 'backwards' });
      m.onfinish = m.oncancel = () => { e.remove(); flying--; };
      return e;
    }
    const ring = (at, color, big = 1, ms = 620) => { if (calm) return; const e = put('i', 'body-bit', `<svg viewBox="-50 -50 100 100"><circle r="42" fill="none" stroke="${color}" stroke-width="9"/></svg>`, fx), size = 60 * g.k; e.style.width = `${size}px`; const q = `translate(${at[0] - size / 2}px, ${at[1] - size / 2}px)`; e.animate([{ transform: `${q} scale(.5)`, opacity: 0.95 }, { transform: `${q} scale(${5 * big})`, opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => e.remove(); };
    // Where it comes out: the ears, the mouth, the whole chest, the belly button or behind
    function out(kind, organ, n, x = {}) {
      const { w, h, cx, k } = g;
      if (organ === 'head') for (let i = 0; i < Math.max(2, n); i++) { const q = i % 2 ? 1 : 0, a = g.ears[q]; bit(kind, a, [a[0] + (q ? 1 : -1) * rnd(30, 90) * k, a[1] + rnd(-10, 60) * k], rnd(70, 130) * k, 1200, x); }
      if (organ === 'lungL' || organ === 'lungR') { const q = organ === 'lungL' ? -1 : 1; for (let i = 0; i < n; i++) bit(kind, g.mouth, [cx + q * w * rnd(0.3, 0.56), g.mouth[1] + rnd(-0.3, 0.42) * h], 26 * k, rnd(800, 1100), { grow: 2.3, delay: i * 70, ...x }); }
      if (organ === 'heart') { ring(g.at.heart, '#ff5a7a', 0.7); for (let i = 0, t0 = rnd(0, 6); i < n + 2; i++) { const t = t0 + i / (n + 2) * 6.283; bit(kind, g.at.heart, [cx + Math.cos(t) * w * 0.42, g.at.heart[1] + Math.sin(t) * h * 0.34], 0, 900, x); } }
      if (organ === 'belly') { const a = [cx, g.at.belly[1] + 10 * k]; for (let i = 0; i < n; i++) bit(kind, a, [cx + rnd(-0.42, 0.42) * w, h - 12], rnd(110, 210) * k, 1300, { delay: i * 60, ...x }); }
      if (organ === 'gut') for (let i = 0; i < Math.max(2, n); i++) { const q = i % 2 ? 1 : -1, a = [cx + q * 60 * g.u, g.side ? h - 26 : g.low + 34 * k]; bit(kind, a, [cx + q * w * rnd(0.36, 0.52), a[1] - rnd(0, 40) * k], 34 * k, 1200, x); if (i < 2) bit('puff', a, [cx + q * w * rnd(0.3, 0.46), a[1] - rnd(20, 60) * k], 10, 1000, { grow: 1.8, spin: 40 }); }
    }

    // ---------- How he feels ----------
    let base = 'idle', shown = '', moodT = 0, held = false;
    function mood(name, ms, force) {
      if (held && !force) return;
      clearTimeout(moodT);
      if (shown !== name) {
        shown = name;
        const [e, m] = MOOD[name];
        faceEl.querySelector('[data-f=eyes]').innerHTML = EYES[e]; faceEl.querySelector('[data-f=mouth]').innerHTML = MOUTH[m][0];
        teethEl.classList.toggle('gone', !MOUTH[m][1]);
      }
      if (ms) moodT = api.after(ms, () => mood(base, 0, force));
    }
    const classFor = {};
    const for_ = (cls, ms) => { man.classList.add(cls); clearTimeout(classFor[cls]); classFor[cls] = api.after(ms, () => man.classList.remove(cls)); };
    const shake = (e, px, n, ms) => act(e, [{ transform: 'none' }, ...Array.from({ length: n }, (_, i) => ({ transform: `translateX(${i % 2 ? px : -px}px) rotate(${i % 2 ? px * 0.12 : -px * 0.12}deg)` })), { transform: 'none' }], ms);
    const hopAll = (k = 14) => act(homes, [{ transform: 'none' }, { transform: `translateY(${-k}px)` }, { transform: 'translateY(2px)' }, { transform: 'none' }], 380);
    const FEEL = {
      hiccup() { act(man, [{ transform: 'none' }, { transform: 'translateY(-7%) scale(.98, 1.04)', offset: 0.3 }, { transform: 'scale(1.04, .95)', offset: 0.7 }, { transform: 'none' }], 420, { easing: 'ease-out' }); hopAll(20); act(hat, [{ transform: 'none' }, { transform: 'translateY(-46%) rotate(8deg)' }, { transform: 'none' }], 480); },
      bone(half) { for_('bones', half * 0.9); act(torso, [{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], 160); },
      microbe(half) { shake(man, 5, 6, half * 1.6); },
      gas() { act(head, [{ transform: 'none' }, { transform: 'scale(1.05, .95)' }, { transform: 'scale(.98, 1.05) translateY(-4px)' }, { transform: 'none' }], 420); },
      red() { act(head, [{ transform: 'none' }, { transform: 'rotate(2.500deg)' }, { transform: 'rotate(-2.500deg)' }, { transform: 'none' }], 460); act(part.heart, [{ transform: 'none' }, { transform: 'scale(1.24)' }, { transform: 'none' }], 260); },
      yawn(half) { act(head, [{ transform: 'none' }, { transform: 'translateY(-5px) scale(.97, 1.06)', offset: 0.4 }, { transform: 'translateY(-5px) scale(.97, 1.06)', offset: 0.7 }, { transform: 'none' }], half * 5); act(homes, [{ transform: 'none' }, { transform: 'translateY(8px)', offset: 0.5 }, { transform: 'none' }], half * 5); },
      muscle(half) { for_('arms', half * 1.5); act(torso, [{ transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], half * 1.5); },
      snot(half, i) {
        if (i % 8 === 7) { act(snot, [{ transform: 'scale(1.05)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], 130); return; }
        act(snot, [{ transform: 'scale(0)' }, { transform: 'scale(1.05)' }], half * (7 - i % 8), { easing: 'ease-out' });
      },
      butterfly(half) { act(head, [{ transform: 'none' }, { transform: `rotate(${4 * (turn *= -1)}deg) translateY(-2px)` }, { transform: 'none' }], half * 2.6); },
      neuron(half) { for_('spark', half * 0.8); },
      shiver(half) { for_('cold', half * 2.4); shake(man, 3, 10, half * 1.6); },
      white() { act(torso, [{ transform: 'none' }, { transform: 'scale(1.03, 1.01)' }, { transform: 'none' }], 300); act(head, [{ transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], 300); },
    };
    let turn = 1;
    const MANY = { hiccup: 4, gas: 4, yawn: 3, snot: 5, muscle: 3, microbe: 3, shiver: 5, butterfly: 2, white: 2, red: 2, bone: 2, neuron: 2 };
    // One of them does its thing: it jumps in its seat, its organ squeezes, he feels it and it comes out where that organ decides
    function feel(id, i, organ, level) {
      if (sneezing || seats[organ] !== id) return;
      const half = 30000 / bpm, el = btn[id];
      act(el, [{ transform: 'none' }, { transform: 'scale(1.16, .8)' }, { transform: 'translateY(-26%) scale(1.02, 1.12)' }, { transform: 'scale(1.1, .9)' }, { transform: 'none' }], Math.min(420, half * 1.4));
      act(part[organ], [{ transform: 'none' }, { transform: 'scale(1.14, 1.06)' }, { transform: 'scale(.96)' }, { transform: 'none' }], Math.min(400, half * 1.3));
      FEEL[id](half, i);
      mood(id, Math.max(340, half * (id === 'yawn' ? 5 : 1.5)));
      if (id === 'snot' && i % 8 !== 7) return;
      const busyOne = ['bone', 'neuron', 'red', 'white', 'butterfly', 'shiver'].includes(id);
      if (!busyOne || i % 4 < 2) out(id, organ, MANY[id] + (level === 3 ? 1 : 0));
    }

    // ---------- The beat ----------
    let bpm = clamp(66, api.get('bpm', 104), 184), step = 0, nextT = 0, touched = performance.now(), asleep = false, sneezing = false, drumming = 0, fullFor = 0;
    const band = () => since.length;
    function beat(at) {
      const i = step++ % 16, later = (fn) => api.after(at * 1000, fn), on = band() || performance.now() < drumming;
      if (i % 2 === 0) {
        if (on) N(104, at, 0.17, 'sine', 0.26, 44);
        later(() => {
          if (sneezing) return;
          act(part.heart, [{ transform: 'none' }, { transform: 'scale(1.2)' }, { transform: 'scale(1.02)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], Math.min(520, 52000 / bpm));
          if (on) { act(feet[(i / 2) % 2], [{ transform: 'none' }, { transform: `rotate(${(i / 2) % 2 ? 9 : -9}deg)` }, { transform: 'none' }], 300); if (i % 4 === 0) act(hat, [{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], 260); }
        });
      }
      for (const x of ORGANS) {
        const id = seats[x], level = api.levels[id];
        if (!id || busy[id] || !(SCORE[id][0].includes(i) || (level > 1 && SCORE[id][1].includes(i)))) continue;
        sing(id, i, at, x, level); later(() => feel(id, i, x, level));
      }
      if (rules.full(seats, here().length)) { if (!fullFor++) { nose.classList.add('itch'); if (!api.get('told', 0)) { api.set('told', 1); api.say(T.soon); } } if (fullFor > 56) sneeze(); } else if (fullFor) { fullFor = 0; nose.classList.remove('itch'); }
    }
    api.every(45, () => {
      const now = performance.now();
      if (!g || sneezing || asleep) { nextT = 0; return; }
      if (now - touched > 60000) { doze(); return; }
      if (!nextT || now - nextT > 300) nextT = now + 60;
      while (nextT < now + 110) { beat((nextT - now) / 1000); nextT += 30000 / bpm; }
    });
    // Nobody plays for a while: he falls asleep with everybody inside, and the first touch wakes him
    function doze() { asleep = true; base = 'sleep'; mood('sleep'); }
    api.every(2600, () => { if (asleep && g && !sneezing) { bit('yawn', [g.cx + 20 * g.f, g.eye + 30 * g.f], [g.cx + 90 * g.f, g.eye - 70 * g.f], 0, 2200, { size: 26, spin: 20, grow: 1.4 }); act(torso, [{ transform: 'none' }, { transform: 'scale(1.015, 1.01)' }, { transform: 'none' }], 2400); } });
    function touch() { touched = performance.now(); if (asleep) { asleep = false; base = 'idle'; mood('hiccup', 500); } hand(); }
    const played = () => { if (!api.get('played', 0)) api.set('played', 1); };

    // ---------- Her finger on him ----------
    let taps = [];
    const HIT = {
      heart(id) {
        const now = performance.now();
        taps = [...taps.filter((t) => now - t < 2400), now].slice(-5);
        if (taps.length > 1) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); if (d < 1100) { bpm = clamp(66, Math.round(60000 / d), 184); clearTimeout(HIT.t); HIT.t = api.after(900, () => api.set('bpm', bpm)); } }
        drumming = now + 5000; step = 1; nextT = now + 30000 / bpm; played();
        N(120, 0, 0.32, 'sine', 0.5, 38); N(60, 0, 0.36, 'triangle', 0.3, 34);
        ring(g.at.heart, '#ff5a7a', 1.3); if (!id) mood('hiccup', 260);
        act(man, [{ transform: 'none' }, { transform: 'scale(1.045, .95)' }, { transform: 'translateY(-3%) scale(.985, 1.03)' }, { transform: 'none' }], 320); hopAll(16);
        for (let i = 0; i < 3; i++) bit('heart', g.at.heart, [g.cx + rnd(-0.4, 0.4) * g.w, g.at.heart[1] - rnd(60, 190) * g.k], 20, 900, { size: 24, spin: 30 });
      },
      lungL(id, x = 'lungL') {
        air(0, 0.5, 0.22, 500, 1500); air(0.5, 0.8, 0.3, 1800, 380);
        act(part[x], [{ transform: 'none' }, { transform: 'scale(1.32, 1.2)', offset: 0.4 }, { transform: 'scale(.9)', offset: 0.75 }, { transform: 'none' }], 1200); mood('gas', 480);
        api.after(420, () => { if (sneezing) return; mood('ah', 620); out('leaf', x, 5); const q = x === 'lungL' ? -1 : 1; ids.forEach((id2) => { const e = homeEl[id2]; if ((e.offsetLeft < g.cx ? -1 : 1) === q) act(e, [{ transform: 'none' }, { transform: `translateX(${q * 6}px) rotate(${q * 16}deg)` }, { transform: `rotate(${-q * 8}deg)` }, { transform: 'none' }], 760); }); act(hat, [{ transform: 'none' }, { transform: `translate(${q * 8}%, -40%) rotate(${q * 16}deg)` }, { transform: 'none' }], 800); });
      },
      lungR(id) { HIT.lungL(id, 'lungR'); },
      belly() { [0, 1, 2, 3, 4].forEach((i) => N(150 + (i % 2) * 70, i * 0.09, 0.12, 'sine', 0.2, 260 - (i % 2) * 90)); act(part.belly, [{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.16)' }, { transform: 'rotate(12deg) scale(1.1)' }, { transform: 'rotate(-7deg)' }, { transform: 'none' }], 620); mood('gas', 520); api.after(460, () => { if (sneezing) return; mood('ah', 360); VOICE.gas(0, 0, 1); [0, 1, 2].forEach((i) => bit('gas', g.mouth, [g.cx + rnd(-0.36, 0.36) * g.w, -30], 0, 1700, { grow: 1.7, delay: i * 110, sway: 12 })); }); },
      gut() { prrt(0.12); prrt(0.5, 1.2); act(part.gut, [{ transform: 'none' }, { transform: 'scale(1.18, .86)' }, { transform: 'scale(.9, 1.14)' }, { transform: 'scale(1.08, .95)' }, { transform: 'none' }], 640); out('puff', 'gut', 4, { grow: 1.6 }); mood('shy', 900); act(man, [{ transform: 'none' }, { transform: 'translateY(-3%) rotate(1.500deg)' }, { transform: 'none' }], 420); },
      head() { [0, 2, 4, 7].forEach((i) => N(NOTES[i] * 2, i * 0.04, 0.12, 'square', 0.04)); act(part.head, [{ transform: 'none' }, { transform: 'scale(1.16) rotate(-5deg)' }, { transform: 'scale(1.1) rotate(5deg)' }, { transform: 'none' }], 460); for_('spark', 620); mood('neuron', 700); out('neuron', 'head', 4); },
    };
    // An organ under her finger: its own noise, and whoever is in it does its thing at once
    function strike(x, soft) {
      if (sneezing || !g) return;
      const id = seats[x];
      if (soft && x === 'heart') { N(110, 0, 0.3, 'sine', 0.4, 40); act(part.heart, [{ transform: 'none' }, { transform: 'scale(1.35)' }, { transform: 'none' }], 320); ring(g.at.heart, '#ff5a7a', 1); hopAll(12); return; }
      HIT[x](id);
      if (id) { const i = SCORE[id][0][0]; sing(id, id === 'snot' ? 7 : i, 0.02, x, api.levels[id]); feel(id, id === 'snot' ? 7 : i, x, 3); }
    }
    for (const x of ORGANS) part[x].addEventListener('pointerdown', () => { touch(); strike(x); });
    let itch = 0, itchT = 0;
    // From two inside on it tickles: his nose twitches and gets redder with each one, so that she touches it
    const tickle = () => { const n = Object.keys(seats).length; nose.classList.toggle('soon', n > 1); nose.style.setProperty('--in', n); };
    tickle();
    // Three times on the nose: a…, aaa…, atxim!
    nose.addEventListener('pointerdown', () => {
      touch();
      if (sneezing) return;
      itch++; clearTimeout(itchT); itchT = api.after(3200, () => { itch = 0; nose.style.scale = ''; });
      if (itch > 2) { itch = 0; clearTimeout(itchT); nose.style.scale = ''; played(); sneeze(); return; }
      nose.style.scale = String(1 + itch * 0.22);
      N(300 + itch * 90, 0, 0.5, 'triangle', 0.16, 520 + itch * 200); air(0, 0.5, 0.12 * itch, 500, 1500);
      mood(itch > 1 ? 'ah' : 'up_', 700);
      act(head, [{ transform: 'none' }, { transform: `translateY(${-3 * itch}px) rotate(${-2 * itch}deg)` }, { transform: 'none' }], 520);
      word(itch > 1 ? 'Aaa…' : 'A…', true, 700);
    });
    MOOD.up_ = ['cross', 'shy'];
    hat.addEventListener('pointerdown', () => { touch(); if (sneezing) return; N(520, 0, 0.3, 'sine', 0.16, 1200); act(hat, [{ transform: 'none' }, { transform: 'translateY(-90%) rotate(180deg)' }, { transform: 'translateY(-90%) rotate(340deg)' }, { transform: 'rotate(360deg)' }], 800); mood('red', 700); });
    feet.forEach((e) => e.addEventListener('pointerdown', () => { touch(); if (sneezing) return; [0, 1, 2, 3].forEach((k) => VOICE.microbe(0, k * 0.24, 1)); mood('laugh', 1000); shake(man, 4, 8, 900); act(e, [{ transform: 'none' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], 700); }));
    // The teeth: one after the other, or a finger that runs along them
    let on = -1;
    const biteAt = (e) => { const r = teethEl.getBoundingClientRect(), i = clamp(0, Math.floor((e.clientX - r.left) / r.width * 8), 7); if (i !== on) { on = i; tooth(i); } };
    teethEl.addEventListener('pointerdown', (e) => { touch(); on = -1; held = true; teethEl.setPointerCapture(e.pointerId); biteAt(e); });
    teethEl.addEventListener('pointermove', (e) => { if (held && on >= 0) biteAt(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => teethEl.addEventListener(k, () => { on = -1; if (!sneezing) held = false; }));
    // His eyes go after the finger
    box.addEventListener('pointermove', (e) => look(e)); box.addEventListener('pointerdown', (e) => { touch(); look(e); }, true);
    function look(e) { if (!g) return; const r = box.getBoundingClientRect(), x = e.clientX - r.left - g.cx, y = e.clientY - r.top - g.eye, d = Math.hypot(x, y) || 1, k = Math.min(6, d / 14); faceEl.style.setProperty('--px', `${(x / d * k).toFixed(1)}px`); faceEl.style.setProperty('--py', `${(y / d * k).toFixed(1)}px`); }

    // ---------- In and out of him ----------
    const mid = (e) => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; };
    const spotOf = (id) => { const x = where(id); if (x) return g.at[x]; const e = homeEl[id]; return [e.offsetLeft + g.s / 2, e.offsetTop + g.s / 2]; };
    const settle = (id) => (where(id) ? seatEl[where(id)] : homeEl[id]).appendChild(btn[id]);
    // It goes to its place through some points: [x, y, how big]
    function travel(id, from, pts, ms) {
      const el = btn[id];
      settle(id);
      const to = spotOf(id), q = (x) => ({ transform: `translate(${(x[0] - to[0]).toFixed(1)}px, ${(x[1] - to[1]).toFixed(1)}px) scale(${x[2] === undefined ? 1 : x[2]}) rotate(${x[3] || 0}deg)`, ...(x[4] === undefined ? {} : { offset: x[4] }) });
      if (calm) return Promise.resolve();
      busy[id] = true; el.classList.add('fly');
      return new Promise((ok) => { const m = el.animate([q(from), ...pts.map(q), { transform: 'none' }], { duration: ms, easing: 'ease-in-out' }), end = () => { if (busy[id] === m) { busy[id] = false; el.classList.remove('fly'); } ok(); }; busy[id] = m; m.onfinish = m.oncancel = end; });
    }
    const save = () => { api.set('seats', { ...seats }); tickle(); };
    function sit(id, to) {
      const was = where(id), next = rules.put(seats, id, to), other = !next.out && was && to ? seats[to] : null;
      seats = next.seats;
      since = since.filter((x) => x !== id && x !== next.out);
      if (to) since.push(id);
      save(); fullFor = 0; nose.classList.remove('itch');
      if (next.out) { const o1 = mid(btn[next.out]); N(260, 0.1, 0.2, 'sine', 0.16, 700); travel(next.out, o1, [[...g.mouth, 0.5]], 760); }
      if (other && other !== id) travel(other, mid(btn[other]), [], 380);
    }
    async function swallow(id, to) {
      if (sneezing || busy[id] || !g) return;
      played();
      const el = btn[id], from = mid(el), dest = to || rules.free(seats, id, since);
      window.WorldLife.wake(el);
      sit(id, dest);
      mood('eat', 420); N(330, 0, 0.24, 'triangle', 0.16, 700);
      N(420, 0.4, 0.18, 'sine', 0.3, 110); N(200, 0.56, 0.12, 'sine', 0.2, 340);
      api.after(430, () => { if (!sneezing) { mood('gulp', 420); act(head, [{ transform: 'none' }, { transform: 'translateY(5px) scale(1.03, .95)' }, { transform: 'none' }], 300); } });
      await travel(id, from, [[(from[0] + g.mouth[0]) / 2, Math.min(from[1], g.mouth[1]) - 34 * g.k, 0.9, 120], [...g.mouth, 0.42, 300], [g.cx, g.chin + 12, 0.36, 360, 0.72]], 900);
      welcome(id);
    }
    function welcome(id) {
      const x = where(id);
      if (!x || sneezing) return;
      const i = SCORE[id][0][0], q = id === 'snot' ? 7 : i;
      part[x].classList.add('on'); api.after(700, () => part[x].classList.remove('on'));
      sing(id, q, 0, x, api.levels[id]); feel(id, q, x, 3);
    }

    // ---------- Her finger on them: a tap and he swallows it; or she takes it where she wants ----------
    let drag = null;
    const near = (x, y) => { let best = null, far = g.s * 0.95; for (const o1 of ORGANS) { const d = Math.hypot(g.at[o1][0] - x, g.at[o1][1] - y); if (d < far) { far = d; best = o1; } } return best || (Math.abs(x - g.cx) < 80 * g.f && Math.abs(y - g.eye - 30 * g.f) < 62 * g.f ? 'mouth' : null); };
    function start(e) {
      const el = e.currentTarget, id = el.dataset.prize;
      if (drag || sneezing || !api.levels[id] || el.classList.contains('w-away') || busy[id]) return;
      drag = { id, el, x: e.clientX, y: e.clientY, pointer: e.pointerId, to: null, b: box.getBoundingClientRect() };
      el.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const { el } = drag, dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!el.dataset.moved) {
        if (Math.hypot(dx, dy) < 9) return;
        window.WorldLife.wake(el); el.getAnimations().forEach((a) => a.cancel());
        el.dataset.moved = '1'; el.classList.add('held'); man.style.zIndex = where(drag.id) ? '3' : ''; busy[drag.id] = true;
        N(440, 0, 0.09, 'triangle', 0.12, 640);
      }
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.14)`;
      const to = sneezing ? null : near(e.clientX - drag.b.left, e.clientY - drag.b.top);
      if (to !== drag.to) { drag.to = to; ORGANS.forEach((x) => part[x].classList.toggle('on', x === to)); if (to) mood(to === 'mouth' ? 'eat' : 'ah'); else mood(base); }
    }
    function end(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const { id, el, to } = drag;
      drag = null;
      if (!el.dataset.moved) return;
      const from = mid(el), was = where(id);
      el.classList.remove('held'); el.style.transform = ''; man.style.zIndex = ''; busy[id] = false; mood(base);
      ORGANS.forEach((x) => part[x].classList.remove('on'));
      api.after(60, () => { delete el.dataset.moved; });
      if (sneezing) return;
      if (e.type === 'pointerup' && to === 'mouth' && !was) { const el2 = rules.free(seats, id, since); sit(id, el2); N(420, 0.1, 0.18, 'sine', 0.3, 110); travel(id, from, [[...g.mouth, 0.42, 200], [g.cx, g.chin + 12, 0.36, 300, 0.6]], 620).then(() => welcome(id)); played(); return; }
      if (e.type === 'pointerup' && to && to !== 'mouth') { if (to !== was) sit(id, to); played(); travel(id, from, [], 240).then(() => welcome(id)); return; }
      if (was) { sit(id, null); N(300, 0, 0.16, 'sine', 0.18, 760); mood('shy', 500); }
      travel(id, from, [], 340);
    }
    for (const id of ids) {
      homeEl[id] = put('div', 'body-home', '', homes);
      const el = btn[id] = api.prize(id);
      el.classList.add('body-p');
      el.addEventListener('pointerdown', start); el.addEventListener('pointermove', move);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => el.addEventListener(k, end));
      el.addEventListener('click', (e) => {
        if (!api.levels[id] || el.classList.contains('w-away') || el.dataset.moved) return;
        touch(); api.used(e);
        if (sneezing || busy[id]) { e.stopPropagation(); return; }
        if (where(id)) { strike(where(id)); return; }               // inside: its trick, and its organ
        e.stopPropagation(); swallow(id);
      });
      settle(id);
    }

    // ---------- Na Bruna's bubble goes round the park ----------
    let tour = 0;
    bub.addEventListener('pointerdown', async () => {
      touch();
      if (sneezing) return;
      if (tour) { act(bub.firstElementChild, [{ transform: 'none' }, { transform: 'rotate(360deg)' }], 500); return; }
      const mine = ++tourN; tour = mine; played();
      const go = (pt, k, ms) => { bub.style.transition = `transform ${ms}ms ease-in-out`; bub.style.transform = pt ? `translate(${pt[0] - g.bub[0]}px, ${pt[1] - g.bub[1]}px) scale(${k})` : ''; return wait(ms); };
      N(400, 0, 0.5, 'sine', 0.14, 900); mood('eat', 900);
      await go([g.cx, g.eye + 58 * g.f], 0.8, 620);
      for (const x of ['lungL', 'heart', 'lungR', 'belly', 'gut']) { if (tour !== mine) return; await go(g.at[x], 0.9, 430); if (tour !== mine) return; strike(x, true); await wait(x === 'lungL' || x === 'lungR' ? 760 : 420); }
      if (tour !== mine) return;
      await go([g.cx + 0.3 * g.w, g.h - 60 * g.k], 1, 380); await go(null, 1, 460); bub.style.transition = '';
      if (tour === mine) tour = 0;
    });
    let tourN = 0;
    const wait = (ms) => new Promise((r) => api.after(calm ? Math.min(ms, 160) : ms, r));

    // ---------- Aaa… aaa… ----------
    function word(text, small, ms) { const e = put('b', `body-word${small ? ' small' : ''}`, '', box); e.textContent = text; e.style.top = `${small ? g.chin + 6 : (g.eye + g.at.heart[1]) / 2}px`; act(e, small ? [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.3 }, { transform: 'scale(1.2)', opacity: 1 }] : [{ transform: 'scale(.2) rotate(-14deg)' }, { transform: 'scale(1.35) rotate(5deg)', offset: 0.14 }, { transform: 'scale(1) rotate(-5deg)', offset: 0.3 }, { transform: 'scale(1.06) rotate(-4deg)', offset: 0.8 }, { transform: 'scale(1.5) rotate(-4deg)', opacity: 0 }], ms); api.after(ms, () => e.remove()); }
    const tint = (e, color, frames, ms) => { e.style.background = color; return act(e, frames.map((x) => (Array.isArray(x) ? { opacity: x[0], offset: x[1] } : { opacity: x })), ms); };
    const everyone = (fn) => ids.forEach((id, i) => { if (api.levels[id] && !busy[id]) fn(btn[id], i, id); });
    const rain = (kind, n, ms, x) => { for (let i = 0; i < n; i++) bit(kind, [rnd(0, 1) * g.w, -40], [rnd(0, 1) * g.w, g.h + 30], 0, ms * rnd(0.8, 1.2), { delay: i * ms / n * 0.6, stay: 1, ...x }); };
    // What each kind of sneeze adds, for about two seconds
    const SHOW = {
      async hiccup() { for (let i = 0; i < 4; i++) { VOICE.hiccup(0, 0, 1 + i * 0.2); mood('hiccup', 0, 1); act(all, [{ transform: 'none' }, { transform: `translateY(${-9 - i * 2}%) scale(.98, 1.04)`, offset: 0.35 }, { transform: 'scale(1.03, .95)', offset: 0.75 }, { transform: 'none' }], 480, { easing: 'ease-out' }); out('hiccup', ['lungL', 'lungR', 'heart', 'belly'][i], 6); await wait(520); } },
      async bone() { tint(dim, '#141438', [0, [0.86, 0.08], [0.86, 0.9], 0], 2500); for_('bones', 2300); mood('bone', 0, 1); [...NOTES, ...[...NOTES].reverse()].forEach((a, i) => N(a, i * 0.11, 0.2, 'triangle', 0.18)); rain('bone', 22, 1700, { size: 44 }); act(torso, Array.from({ length: 12 }, (_, i) => ({ transform: `translateY(${i % 2 ? -5 : 0}px)` })), 2000); await wait(2300); },
      async microbe() { mood('laugh', 0, 1); for (let i = 0; i < 9; i++) VOICE.microbe(0, i * 0.22, 1 + (i % 3) * 0.2); shake(man, 7, 18, 2100); everyone((e, i) => act(e, Array.from({ length: 9 }, (_, k) => ({ transform: `rotate(${k % 8 ? (k % 2 ? 14 : -14) : 0}deg)` })), 1900, { delay: i * 30 })); for (let i = 0; i < 16; i++) { const q = i % 2; bit('microbe', [q ? g.w + 40 : -40, g.h * rnd(0.3, 0.98)], [q ? -40 : g.w + 40, g.h * rnd(0.3, 0.98)], rnd(20, 80), 1700, { size: 46, delay: i * 60, stay: 1, spin: q ? -720 : 720 }); } await wait(2200); },
      async gas() {
        const e = put('div', 'body-ball', '', box), size = Math.hypot(g.w, g.h) * 1.02; e.style.cssText = `width:${size}px;height:${size}px;left:${g.cx - size / 2}px;top:${g.mouth[1] - size / 2}px`; mood('gas', 0, 1);
        for (let k = 0; k < 14; k++) N(120 + k * 14, k * 0.09, 0.1, 'sawtooth', 0.07, 100 + k * 13);
        everyone((b, i) => act(b, [{ transform: 'none' }, { transform: `translateY(${-50 - (i % 3) * 22}%) rotate(${i % 2 ? 14 : -14}deg)`, offset: 0.7 }, { transform: `translateY(${-50 - (i % 3) * 22}%)`, offset: 0.8 }, { transform: 'none' }], 1900));
        if (!act(e, [{ transform: 'scale(.02)' }, { transform: 'scale(.5, .46)', offset: 0.45 }, { transform: 'scale(.66, .72)', offset: 0.7 }, { transform: 'scale(1.02)' }], 1500, { fill: 'forwards' })) e.hidden = true;
        await wait(1500); e.remove(); N(900, 0, 0.12, 'sine', 0.4, 90); air(0, 0.2, 0.4, 900, 300); tint(veil, '#fff', [0.7, 0], 300); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283; bit('gas', [g.cx + Math.cos(t) * 60, g.h / 2 + Math.sin(t) * 60], [g.cx + Math.cos(t) * g.w * 0.7, g.h / 2 + Math.sin(t) * g.h * 0.6], 0, 900, { size: 40 }); } mood('laugh', 0, 1); await wait(800);
      },
      async red() { mood('red', 0, 1); for (let i = 0; i < 26; i++) orbit('red', i, 26, 2300); for (let i = 0; i < 4; i++) { N(110, 0, 0.3, 'sine', 0.5, 38); N(90, 0.16, 0.3, 'sine', 0.36, 36); tint(veil, 'radial-gradient(rgba(255,70,100,0) 30%, #ff4664)', [0, [0.75, 0.3], 0], 540); act(man, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 460); act(part.heart, [{ transform: 'none' }, { transform: 'scale(1.7)' }, { transform: 'none' }], 460); await wait(560); } },
      async yawn() { mood('yawn', 0, 1); VOICE.yawn(0, 0, 1); tint(veil, 'linear-gradient(#101040, #2a2a72)', [0, [0.72, 0.25], [0.72, 0.78], 0], 2600); everyone((e, i) => { act(e, [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.1, .72)', offset: 0.3 }, { transform: 'rotate(-14deg) scale(1.06, .8)', offset: 0.55 }, { transform: 'rotate(-14deg) scale(1.1, .72)', offset: 0.8 }, { transform: 'translateY(-30%)', offset: 0.9 }, { transform: 'none' }], 2500); if (i % 2) bit('yawn', mid(e), [mid(e)[0] + 14, mid(e)[1] - 90 * g.k], 0, 1800, { size: 28, spin: 30, delay: 400 + i * 60 }); }); await wait(900); mood('sleep', 0, 1); [0, 0.6].forEach((t) => { air(t, 0.5, 0.2, 240, 160, 3); }); for (let i = 0; i < 5; i++) bit('yawn', [g.cx, g.eye + 30], [g.cx + rnd(-90, 90), g.eye - 150 * g.k], 0, 1500, { size: 46, delay: i * 170, spin: 20 }); await wait(1300); [0, 1, 2, 3].forEach((i) => N(i % 2 ? 1047 : 1319, i * 0.09, 0.1, 'square', 0.06)); mood('hiccup', 0, 1); await wait(400); },
      async muscle() { mood('muscle', 0, 1); for (let i = 0; i < 3; i++) { for_('arms', 420); N(200, 0, 0.3, 'triangle', 0.2, 420); await wait(430); VOICE.muscle(0, 0, 0.7); N(70, 0, 0.5, 'sine', 0.5, 30); ring([g.cx, g.at.heart[1]], '#ffd23f', 2.4, 800); ring([g.cx, g.at.heart[1]], '#fff', 1.6, 700); shake(all, 8, 6, 340); everyone((e) => act(e, [{ transform: 'none' }, { transform: `translateY(${-60 - i * 14}%)` }, { transform: 'scale(1.16, .8)' }, { transform: 'none' }], 520)); out('muscle', 'heart', 8); await wait(400); } },
      async snot() {
        mood('snot', 0, 1);
        for (let i = 0; i < 8; i++) {
          const e = put('button', 'body-splat', svg('0 0 100 104', SPLAT), box), size = Math.min(g.w, g.h) * rnd(0.26, 0.5);
          e.setAttribute('aria-hidden', 'true'); e.style.cssText = `width:${size}px;left:${[0.02, 0.6, 0.3, 0.7, 0.05, 0.4, 0.68, 0.16][i] * g.w}px;top:${[0.05, 0.02, 0.3, 0.42, 0.52, 0.66, 0.7, 0.28][i] * g.h}px`;
          const gone = () => { if (!e.isConnected) return; e.remove(); N(500, 0, 0.12, 'sine', 0.2, 1400); [0, 1, 2].forEach(() => bit('snot', mid(e), [rnd(0, g.w), g.h + 20], 50, 700)); };
          e.addEventListener('pointerdown', () => { touch(); gone(); }); e.addEventListener('pointerenter', gone);
          N(260 - i * 14, 0, 0.14, 'sine', 0.3, 90); air(0, 0.09, 0.2, 700);
          const m = act(e, [{ transform: 'scale(.1)', offset: 0 }, { transform: 'scale(1.2)', offset: 0.04 }, { transform: 'scale(1)', offset: 0.08 }, { transform: 'translateY(6%) scale(1, 1.04)', offset: 0.4 }, { transform: `translateY(${Math.round(g.h / size * 110)}%) scale(.8, 1.5)`, offset: 1 }], 4200, { easing: 'ease-in' });
          if (m) m.onfinish = () => e.remove(); else api.after(700, () => e.remove());
          await wait(130);
        }
        await wait(1400);
      },
      async butterfly() { mood('butterfly', 0, 1); tint(dim, 'radial-gradient(circle at 50% 100%, transparent 40%, #ff8fa3 41% 46%, #ffd97a 46% 51%, #a5e88f 51% 56%, #8fd6ff 56% 61%, #c9a8ff 61% 66%, transparent 67%)', [0, [0.95, 0.2], [0.95, 0.8], 0], 2900); [0, 2, 4, 7, 4, 7].forEach((i, k) => N(NOTES[i], k * 0.2, 0.5, 'sine', 0.14)); for (let i = 0; i < 26; i++) { const e = bit('butterfly', [g.cx + rnd(-60, 60), g.mouth[1]], [rnd(-0.05, 1.05) * g.w, rnd(-0.1, 0.5) * g.h], -40, 2400, { size: rnd(34, 62), delay: i * 34, sway: 26, spin: 30, grow: 1.1 }); if (e) e.firstElementChild.animate([{ transform: 'none' }, { transform: 'scaleX(.35)' }], { duration: 150, direction: 'alternate', iterations: 18 }); } await wait(2400); },
      async neuron() { mood('neuron', 0, 1); for_('spark', 2300); for (let i = 0; i < 4; i++) { air(0, 0.16, 0.4, 3200, 900); air(0.1, 0.7, 0.24, 160, 60); tint(veil, i % 2 ? '#fff6b0' : '#e2d2ff', [0.9, 0.1, 0.6, 0], 420); const x = [0.2, 0.78, 0.36, 0.62][i] * g.w; bit(svg('0 0 100 220', p('M60 4 L18 104 H48 L22 214 L88 84 H54 L86 4 Z', '#ffd23f', 5)), [x, g.h * 0.36], [x, g.h * 0.4], 0, 420, { size: g.w * 0.3, spin: 0, grow: 1 }); everyone((e, k) => act(e, [{ transform: 'none' }, { transform: `translateY(-34%) rotate(${k % 2 ? 20 : -20}deg)` }, { transform: 'none' }], 380)); await wait(520); } },
      async shiver() { mood('shiver', 0, 1); for_('cold', 2700); tint(veil, 'radial-gradient(rgba(225,246,255,0) 34%, rgba(232,248,255,.96) 86%)', [0, [1, 0.2], [1, 0.8], 0], 3000); air(0, 2.4, 0.22, 500, 1300, 2); for (let i = 0; i < 9; i++) VOICE.shiver(0, i * 0.24, 1); for (let i = 0; i < 40; i++) { const y = rnd(-0.3, 0.8) * g.h; bit('shiver', [-40, y], [g.w + 60, y + g.h * rnd(0.3, 0.6)], rnd(-20, 20), rnd(1000, 1500), { size: rnd(20, 50), delay: i * 38, stay: 1 }); } shake(man, 4, 26, 2400); everyone((e) => shake(e, 3, 24, 2400)); await wait(2500); },
      async white() { mood('white', 0, 1); [0, 4, 7, 4, 7].forEach((i, k) => N(NOTES[i], k * 0.17, 0.28, 'square', 0.05)); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => VOICE.white(i, i * 0.17, 1)); for (let i = 0; i < 24; i++) orbit(i % 2 ? 'white' : 'gas', i, 24, 2300); for (let k = 0; k < 2; k++) { tint(veil, 'linear-gradient(115deg, transparent 38%, #fff 48% 54%, transparent 64%) 0 0 / 100% 100%', [0, 0.95, 0.95, 0], 1000); act(veil, [{ transform: 'translateX(-90%)' }, { transform: 'translateX(90%)' }], 1000); await wait(1050); } },
    };
    // Round the whole screen
    function orbit(kind, i, n, ms) {
      if (calm) return;
      const e = put('i', 'body-bit', svg('-32 -32 64 64', BIT[kind]), fx), size = 40 * g.k, t0 = i / n * 6.283;
      e.style.width = `${size}px`;
      const m = e.animate(Array.from({ length: 17 }, (_, k) => { const t = t0 + k / 16 * 6.283, r = 0.3 + 0.7 * Math.sin(Math.min(1, k / 5) * 1.571); return { transform: `translate(${(g.cx + Math.cos(t) * g.w * 0.44 * r - size / 2).toFixed(1)}px, ${(g.h / 2 + Math.sin(t) * g.h * 0.42 * r - size / 2).toFixed(1)}px) rotate(${k * 30}deg)`, opacity: k > 14 ? 0 : 1 }; }), { duration: ms });
      m.onfinish = m.oncancel = () => e.remove();
    }

    // ---------- … ATXIM! ----------
    let last = null;                                               // the last sneeze, for the tests
    async function sneeze(again) {
      if (sneezing || !g) return;
      sneezing = true; touched = performance.now(); fullFor = 0;
      if (drag) { const d = drag; drag = null; d.el.classList.remove('held'); d.el.style.transform = ''; busy[d.id] = false; delete d.el.dataset.moved; man.style.zIndex = ''; }
      const kind = again || since[since.length - 1] || null, H = g.h, inside = [...since, ...(again && !since.includes(again) && here().includes(again) && !busy[again] ? [again] : [])];
      last = { kind, inside };
      nose.classList.remove('itch'); tour = 0; held = true; asleep = false; base = 'idle';
      seats = {}; since = []; save();                              // saved before it moves: whatever happens, everybody is at home
      // Everything is drawn towards him
      for (let k = 0; k < 2; k++) {
        mood('ah', 0, 1); word(k ? 'AAAA…' : 'Aaa…', true, 640);
        N(220 + k * 110, 0, 0.62, 'triangle', 0.2, 420 + k * 260); air(0, 0.62, 0.16 + k * 0.14, 400, 1900);
        act(head, [{ transform: `translateY(${-5 * k}px) rotate(${-2 * k}deg)` }, { transform: `translateY(${-5 - 5 * k}px) rotate(${-3 - 3 * k}deg) scale(${1.03 + k * 0.04})` }], 640, { fill: 'forwards' });
        act(torso, [{ transform: 'none' }, { transform: `scale(${1.03 + k * 0.03})` }], 640, { fill: 'forwards' }); act(nose, [{ transform: 'none' }, { transform: `scale(${1.25 + k * 0.4})` }], 640, { fill: 'forwards' });
        ids.forEach((id) => { const e = homeEl[id], q = e.offsetLeft < g.cx ? 1 : -1; act(e, [{ transform: 'none' }, { transform: `translate(${q * (6 + k * 8)}px, 0) rotate(${q * (8 + k * 8)}deg)` }, { transform: 'none' }], 640); });
        for (let i = 0; i < 9; i++) bit(i % 3 ? 'leaf' : kind || 'leaf', [i % 2 ? g.w + 20 : -20, rnd(0, 1) * H], g.mouth, rnd(-30, 40), 620, { size: 28, grow: 0.4, delay: i * 14 });
        await wait(660);
      }
      mood('hold', 0, 1); await wait(430);
      // Go!
      [head, torso, nose].forEach((e) => e.getAnimations().forEach((a) => a.effect && a.effect.target === e && a.cancel()));
      mood('sneeze', 0, 1); word(M.t(T.big), false, 1700); M.buzz([60, 40, 120]);
      air(0, 0.9, 0.7, 2600, 300, 0.5); air(0, 0.25, 0.5, 5200); N(700, 0, 0.5, 'sawtooth', 0.16, 90); N(90, 0, 0.7, 'sine', 0.5, 32);
      tint(veil, '#fff', [0.95, 0], 380); shake(all, 11, 9, 560);
      act(head, [{ transform: 'scale(1.1)' }, { transform: 'translateY(14px) scale(1.18, 1.08)', offset: 0.2 }, { transform: 'translateY(8px) scale(1.08)', offset: 0.6 }, { transform: 'none' }], 1100);
      act(hat, [{ transform: 'none' }, { transform: `translate(30%, ${-H * 0.9}px) rotate(420deg)`, offset: 0.24, easing: 'linear' }, { transform: `translate(-40%, ${-H * 0.9}px) rotate(520deg)`, offset: 0.55 }, { transform: 'translate(-18%, -120%) rotate(700deg)', offset: 0.88 }, { transform: 'rotate(720deg)' }], 4200, { easing: 'ease-out' });
      for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283 + rnd(0, 0.3), a = [g.cx + Math.cos(t) * 40, g.mouth[1] + Math.sin(t) * 40]; bit(svg('-32 -32 64 64', '<rect x="-30" y="-2.500" width="60" height="5" rx="2.500" fill="#fff"/>'), a, [g.cx + Math.cos(t) * g.w * 0.9, g.mouth[1] + Math.sin(t) * H * 0.9], 0, 460, { size: 70, spin: 0, turn: t * 57.3, delay: rnd(0, 200), grow: 1.6 }); }
      for (let i = 0; i < 24; i++) { const t = rnd(0, 6.283), far = rnd(0.35, 0.75); bit(kind || 'drop', g.mouth, [g.cx + Math.cos(t) * g.w * far, g.mouth[1] + Math.sin(t) * H * far], 30, rnd(800, 1300), { size: 30, grow: 2.2, delay: i * 16 }); }
      const things = window.BODY_ART && window.BODY_ART.emo ? M.shuffle(WON.filter(([k]) => won.includes(k))).slice(0, 12) : [];
      things.forEach(([, e], i) => bit(svg('-50 -50 100 100', window.BODY_ART.emo(e, 0, 0, 92)), g.mouth, [(i + 0.5) / things.length * g.w, H - 26], rnd(0.3, 0.6) * H, rnd(1500, 2100), { size: 50, delay: 60 + i * 50 }));
      ids.forEach((id) => { if (inside.includes(id)) return; const e = homeEl[id], q = e.offsetLeft < g.cx ? -1 : 1; act(e, [{ transform: 'none' }, { transform: `translate(${q * 10}px, -${rnd(24, 46).toFixed(0)}%) rotate(${q * 200}deg)`, offset: 0.35 }, { transform: `rotate(${q * 360}deg)`, offset: 0.8 }, { transform: `rotate(${q * 360}deg) scale(1.12, .86)`, offset: 0.9 }, { transform: `rotate(${q * 360}deg)` }], 1100); });
      const home = inside.map((id, i) => shoot(id, i, inside.length));
      if (bub.style.transform) { bub.style.transition = ''; bub.style.transform = ''; }
      await wait(1150);
      if (kind) await SHOW[kind]();
      await Promise.all(home);
      [man, all, head, torso].forEach((e) => e.getAnimations().forEach((a) => a.effect && a.effect.target === e && a.playState === 'finished' && a.cancel()));
      // Sorry!
      held = false; mood('shy', 1500); if (!again) api.say(T.sorry);
      if (kind && !hankies[kind]) { hankies[kind] = 1; api.set('hankies', { ...hankies }); await present(kind); } else if (kind) { const b = line.querySelector(`[data-kind=${kind}]`); if (b) flap(b); }
      everyone((e, i) => act(e, [{ transform: 'none' }, { transform: 'translateY(-24%)' }, { transform: 'scale(1.1, .88)' }, { transform: 'none' }], 480, { delay: i * 40 }));
      sneezing = false; nextT = 0; touched = performance.now();
    }
    // Out of his mouth, past the glass of the screen, and down again with a handkerchief for a parachute
    function shoot(id, i, n) {
      const el = btn[id], from = mid(el), t = (i + 0.5) / n * 6.283 + 0.4, far = [g.cx + Math.cos(t) * g.w * 0.5, g.h * 0.46 + Math.sin(t) * g.h * 0.3], home = homeEl[id], hx = home.offsetLeft + g.s / 2, hy = home.offsetTop + g.s / 2;
      window.WorldLife.wake(el);
      api.after(calm ? 0 : 1250 + i * 90, () => { if (el.querySelector('.body-chute')) return; const c1 = put('span', 'body-chute', svg('0 0 100 74', p('M4 44 Q8 6 50 5 Q92 6 96 44 Q84 34 73 44 Q62 34 50 44 Q38 34 27 44 Q16 34 4 44 Z', CLOTH[id]) + l('M6 46 L46 72 M50 46 V72 M94 46 L54 72', 3)), el); c1.style.cssText = 'position:absolute;left:-8%;bottom:86%;width:116%;z-index:-1'; });
      return travel(id, from, [[...g.mouth, 0.5, 90, 0.08], [...far, 3.3, 300 * (i % 2 ? 1 : -1), 0.26], [far[0] + (far[0] - g.cx) * 1.4, -g.s * 3, 2.6, 520, 0.38], [hx + 24, -g.s * 1.6, 1, 0, 0.4], [hx - 14, hy * 0.35 - 30, 1, 9, 0.62], [hx + 10, hy * 0.72 - 10, 1, -9, 0.82]], 3000 + i * 90).then(() => { const c1 = el.querySelector('.body-chute'); if (c1) c1.remove(); });
    }
    // Its handkerchief, new: it opens big over everything, waits to be seen, and flies to its peg on the line
    async function present(kind) {
      const i = ids.indexOf(kind), [x, y] = slot(i), size = Math.min(190 * g.k, g.h * 0.5), small = Math.min(g.w / ids.length - 2, g.lineH) / size;
      const done = () => { hang(); const b = line.querySelector(`[data-kind=${kind}]`); act(b, [{ transform: 'none' }, { transform: 'scale(1.9) rotate(14deg)' }, { transform: 'scale(1.5) rotate(-12deg)' }, { transform: 'none' }], 700); };
      N(NOTES[4], 0, 0.3, 'triangle', 0.2); N(NOTES[5], 0.14, 0.3, 'triangle', 0.2); N(NOTES[7], 0.28, 0.6, 'triangle', 0.2);
      if (calm) { done(); return; }
      const e = put('i', 'body-bit body-flag', HANKY(kind, 1, 1), fx), c1 = [g.cx, g.h * 0.46], q = (a, k, r) => `translate(${a[0] - size / 2}px, ${a[1] - size / 2}px) scale(${k}) rotate(${r}deg)`;
      e.style.width = `${size}px`;
      ring(c1, CLOTH[kind], 1.5, 800);
      e.animate([{ transform: q(g.mouth, 0.1, -40) }, { transform: q(c1, 1.12, 9), offset: 0.2 }, { transform: q(c1, 1, -6), offset: 0.36 }, { transform: q(c1, 1, 6), offset: 0.52 }, { transform: q([c1[0], c1[1] + 14], 1.05, -4), offset: 0.62 }, { transform: q([x, y + g.lineH * 0.6], small, 0) }], { duration: 2300, easing: 'ease-in-out', fill: 'forwards' });
      await wait(1650); N(500, 0, 0.6, 'sine', 0.14, 1500);
      await wait(650); e.remove(); done(); N(NOTES[7] * 2, 0, 0.4, 'sine', 0.12);
    }

    // ---------- A finger shows it, once ----------
    let finger = null;
    function hand() { if (finger) { finger.remove(); finger = null; } }
    function point() {
      if (!g || sneezing || api.get('played', 0) || finger) return;
      const some = here(), a = some.length ? spotOf(some[0]) : g.at.heart, b = some.length ? g.mouth : a;
      if (!some.length && !W.joined().some((x) => W.read(x.id || x).have)) return; // with nothing at all the island's own finger is on ▶️
      finger = put('i', 'body-hand', '👆', box);
      const q = (x, k = 1) => ({ transform: `translate(${x[0] - 12}px, ${x[1] - 4}px) scale(${k})` });
      finger.style.transform = q(a).transform;
      act(finger, some.length ? [{ ...q(a), opacity: 0 }, { ...q(a, 0.8), opacity: 1, offset: 0.2 }, { ...q(b), opacity: 1, offset: 0.75 }, { ...q(b), opacity: 0 }] : [q(a, 1.2), q(a, 0.85), q(a, 1.2)], some.length ? 1700 : 700, { iterations: Infinity });
    }

    mood('idle');
    layout();
    const watch = new ResizeObserver(() => { if (g && (g.w !== stage.clientWidth || g.h !== stage.clientHeight)) layout(); });
    watch.observe(stage);
    if (here().length || !ids.some((id) => api.levels[id])) api.after(1300, point);
    // A tooth she has not seen yet comes out before her eyes
    const seen = String(api.get('teeth', '')).padEnd(8, '0'), fresh = teeth.map((t, i) => (t > +seen[i] ? i : -1)).filter((i) => i >= 0);
    if (fresh.length) {
      fresh.forEach((i) => bite(i, +seen[i]));
      api.set('teeth', teeth.map((t, i) => Math.max(t, +seen[i] || 0)).join(''));
      fresh.forEach((i, k) => api.after(1500 + k * 260, () => { bite(i, teeth[i]); if (!sneezing) tooth(i); }));
      api.after(1500 + fresh.length * 260, () => { if (!sneezing) { mood('laugh', 1400); api.say(T.tooth, nose); } });
    }
    // The drawings of the game: na Bruna in her bubble, and what she won
    const bring = (n) => new Promise((ok) => { const e = document.createElement('script'); e.src = `${W.BASE}learn/body/${n}.js`; e.onload = ok; e.onerror = () => { e.remove(); ok(); }; document.head.appendChild(e); });
    (async () => { if (!window.BODY_THINGS) await bring('body-things'); if (!window.BODY_ART) await bring('body-art'); if (window.BODY_ART && bub.isConnected) bub.innerHTML = svg('-46 -46 96 92', window.BODY_ART.bubble()); })();
    own.look = () => ({ seats: { ...seats }, since: [...since], sneezing, last, bpm, hankies: Object.keys(hankies), asleep, busy: ids.filter((id) => busy[id]), mood: shown, touring: !!tour });

    return {
      // The newcomer stands at home, and then he swallows it, so she sees at once what it does
      arrive(id) {
        const el = api.paint(btn[id]);
        if (!where(id)) settle(id);
        api.after(2700, () => { if (!where(id) && !drag) swallow(id); });
        return el;
      },
      destroy() { watch.disconnect(); own.look = null; },
    };
  }
  W.mount('body', mount);
})();
