// El taller de na Tinta, inside (docs/WORLD.md): one big press with a face. A page runs along its three belts of paper, the helpers
// that are at work change who is printed on it, and the hero peels off the wet paper and does what they made of it, across the whole
// screen; two helpers at once and it ends squashed against the glass of the phone. Then it stays in the workshop as it came out.
//   She taps a helper: it goes to work (two at most, the newest ones) and the press prints · the red lever prints with whoever is at
//   work · a sheet of the rope prints that hero · a hero on the floor does its number again.
//   Each print she had never made raises the ink inside the press; at six it overflows and the workshop comes out in another colour.
// The heroes are the books she has printed (mellis.press.books, only read here): games/press/press-cast.js cuts them out of their drawings.
// What is saved with the island (api.set 'shop'): who is at work, who is out and how, the ink, the colour, and the prints already made.
(function () {
  const M = window.Mellis, W = M.world, { ids: HELPERS, gear } = W.def('press').own, N = W.note;
  const L = (ca, es, en) => ({ ca, es, en }), I = '#3a3a5c';
  const T = {
    blank: L('Aquesta pàgina encara no està impresa.', 'Esta página aún no está impresa.', 'This page isn\'t printed yet.'),
    full: L('La tinta ha vessat! Tot el taller és nou!', '¡Se ha derramado la tinta! ¡Todo el taller es nuevo!', 'The ink has gone everywhere! The whole workshop looks new!'),
    lever: L('Imprimeix!', '¡Imprime!', 'Print!'),
  };
  const NAME = { dog: L('El ca', 'El perro', 'The dog'), cow: L('La vaca', 'La vaca', 'The cow'), ghost: L('El fantasma', 'El fantasma', 'The ghost'), penguin: L('El pingüí', 'El pingüino', 'The penguin'),
    snail: L('El caragol', 'El caracol', 'The snail'), dragon: L('El drac', 'El dragón', 'The dragon'), robot: L('El robot', 'El robot', 'The robot'), mouse: L('El ratolí', 'El ratón', 'The mouse'),
    giraffe: L('La girafa', 'La jirafa', 'The giraffe'), pirate: L('El pirata', 'El pirata', 'The pirate'), croc: L('El cocodril', 'El cocodrilo', 'The crocodile'), gorilla: L('La goril·la', 'El gorila', 'The gorilla'), frog: L('La granota', 'La rana', 'The frog'), cat: L('El moix', 'El gato', 'The cat'), king: L('El rei', 'El rey', 'The king'), blot: L('La taca', 'La mancha', 'The blot') };
  const ALL = Object.keys(NAME).filter((id) => id !== 'blot');
  const COLOR = { pump: '#f0483e', copy: '#5d7fd6', flip: '#ff6fb5', roller: '#ffd23f', motor: '#ff7a2f', mixer: '#2ec4b6', stamp: '#ff6fb5', plane: '#3a9bff', scissors: '#f0483e', glue: '#7ddc8c', letters: '#ffd23f', rewind: '#ffb13d' };
  // The colours of the workshop, one after the other each time the ink spills over
  const LOOKS = [
    { wall: '#ffd3e2', wall2: '#ffbfd4', frame: '#7a5be0', frame2: '#5f43c4', inside: '#fffaf0', floor: '#e2b184', floor2: '#c98f60' },
    { wall: '#c4eede', wall2: '#a9e0cc', frame: '#1f9e92', frame2: '#147a71', inside: '#fffbf0', floor: '#e8c79a', floor2: '#cfa56f' },
    { wall: '#ffe7a0', wall2: '#ffd876', frame: '#ee5a3a', frame2: '#c43f24', inside: '#fffaf0', floor: '#d9a778', floor2: '#bd8453' },
    { wall: '#c9e0ff', wall2: '#adcfff', frame: '#2f6fdb', frame2: '#1f54b0', inside: '#fffbf2', floor: '#e4bd92', floor2: '#c99a69' },
    { wall: '#e0d0ff', wall2: '#cdb6fb', frame: '#e0559a', frame2: '#b53877', inside: '#fffaf2', floor: '#d8aa86', floor2: '#ba8560' },
    { wall: '#dcf2ab', wall2: '#c6e586', frame: '#3f9443', frame2: '#2c7030', inside: '#fffcf0', floor: '#dcb488', floor2: '#bf905f' },
  ];
  const FULL = 6;                                                     // new prints that fill the press

  // ---------- The numbers: pure, tested in scripts/test.mjs ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, ease = (p) => { const x = clamp(p); return x * x * (3 - 2 * x); };
  const WAY = ['plane', 'motor', 'stamp', 'glue'];                     // these say where it goes; the others, how it is. With two of these, the first leads
  // Who is at work after she taps `id`: the newest two. A tap on one that is already at work leaves it alone with the press
  const tapped = (on, id) => (on.includes(id) ? [id] : [...on, id].slice(-2));
  const code = (fx) => fx.map((x) => HELPERS.indexOf(x)).filter((i) => i >= 0).sort((a, b) => a - b).map((i) => String.fromCharCode(97 + i)).join('') || '-';
  // Where a hero is at the moment p (0…1) of its number: { x, y: its feet, turn, size (px), face: ±1, spin: round its own middle, air }
  // g: { w, h, floor } · fx: who is at work · power: 1…3 (the level of the best of them)
  function path(p, fx, g, power = 2) {
    const has = (x) => fx.includes(x), t = has('rewind') ? 1 - p : p, way = WAY.find(has), big = Math.min(g.w * 0.5, g.h * 0.36), tau = Math.PI * 2;
    let o;
    if (way === 'plane') {
      const laps = has('motor') ? 3 : 2, a = tau * t * laps, rx = g.w * 0.36, ry = g.h * 0.24;
      o = { x: g.w / 2 + rx * Math.sin(a), y: g.h * 0.5 + ry * Math.sin(a * 0.5 + 0.6), turn: 24 * Math.cos(a * 0.5), size: big * 0.86, face: Math.cos(a) >= 0 ? 1 : -1, air: 1 };
    } else if (way === 'motor') {                                      // round the four walls, feet on them
      const round = 2 * (g.w + g.h), d = (t * (power > 1 ? 3 : 2) % 1) * round, size = big * 0.72, soft = size * 0.4;
      const sides = [[g.w, (k) => [k, g.floor, 0]], [g.h, (k) => [g.w, g.h - k, -90]], [g.w, (k) => [g.w - k, 0, -180]], [g.h, (k) => [0, k, -270]]];
      let k = d, i = 0;
      while (i < 3 && k > sides[i][0]) k -= sides[i++][0];
      const [x, y, turn] = sides[i][1](k), out = ease(1 - Math.min(k, sides[i][0] - k) / soft) * 45 * (k < sides[i][0] / 2 ? 1 : -1);
      o = { x: clamp(x, size * 0.1, g.w - size * 0.1), y: clamp(y, size * 0.1, g.floor), turn: turn + out, size, face: 1, wall: 1 };
    } else if (way === 'stamp') {                                      // from one place to another, all over the page
      const n = 4 + power, at = Math.min(n - 1e-6, t * n), i = Math.floor(at), k = at - i, spot = (j) => [g.w * [0.24, 0.76, 0.5, 0.2, 0.8, 0.36, 0.66, 0.5][j % 8], g.h * [0.94, 0.58, 0.8, 0.5, 0.92, 0.66, 0.48, 0.92][j % 8]];
      const [ax, ay] = spot(i), [bx, by] = spot(i + 1), land = k < 0.14 ? 1 - k / 0.14 : k > 0.9 ? (k - 0.9) / 0.1 : 0;
      o = { x: mix(ax, bx, k), y: mix(ay, by, k) - Math.sin(k * Math.PI) * g.h * 0.3, turn: Math.sin(k * tau) * 12, size: big, face: bx >= ax ? 1 : -1, squash: land * 0.4, hop: i, air: Math.sin(k * Math.PI) };
    } else if (way === 'glue') {
      const a = tau * t, size = big * (has('rewind') ? 0.7 + t * 0.75 : 0.75 + t * 0.35), x = clamp(g.w / 2 - Math.cos(a) * g.w * 0.36, size * 0.42, g.w - size * 0.42); // the other way round it begins huge, and loses it all
      o = { x, y: g.floor, turn: 0, size, face: 1, spin: ((x - g.w * 0.14) / (Math.PI * size * 0.8)) * 360 };
    } else if (has('copy') && !has('flip') && g.rows) {                // the whole row of them up the belts of the press, from the floor to the top
      const n = g.rows.length, at = Math.min(n - 1e-6, t * n), i = Math.floor(at), k = at - i, run = clamp(k / 0.8), hop = clamp((k - 0.8) / 0.2), way2 = i % 2 ? -1 : 1, side = g.w * 0.4, y = g.rows[i], up = i < n - 1 ? g.rows[i + 1] : y;
      o = { x: g.w / 2 + way2 * mix(-side, side, run), y: mix(y, up, ease(hop)) - Math.sin(hop * Math.PI) * 26 - Math.abs(Math.sin(run * Math.PI * 4)) * g.h * 0.03, turn: Math.sin(run * tau * 2) * 10, size: big, face: way2, belt: 1 };
    } else {
      const a = tau * t * 1.5, step = t * 12;
      o = { x: g.w / 2 - Math.cos(a) * g.w * 0.3, y: g.floor - Math.abs(Math.sin(step * Math.PI)) * g.h * 0.07, turn: Math.sin(step * Math.PI) * 9, size: big, face: Math.sin(a) >= 0 ? 1 : -1, walk: 1 };
      if (has('flip')) {                                               // on the ceiling, feet up
        const up = ease((p - 0.1) / 0.12) * (1 - ease((p - 0.88) / 0.1));
        o.y = mix(o.y, g.h * 0.02 + (g.floor - o.y), up); o.turn += 180 * up; o.on = up;
      }
    }
    if (o.walk && has('roller') && has('rewind')) { o.x = g.w / 2 + Math.sin(t * tau * 2) * g.w * 0.05; o.size = big * 1.35; o.face = 1; o.turn = 10 + Math.sin(t * 26 * Math.PI) * 6; } // on the spot: it is the colours that run
    if (has('flip') && !o.walk) o.spin = (o.spin || 0) + 180;
    if (has('rewind')) o.face = -o.face;
    if (has('pump')) {                                                 // three puffs, and what is left of the air at the end
      const most = Math.min(g.w * 1.02, g.h * 0.92) * (way === 'motor' || way === 'plane' ? 0.62 : power > 1 ? 1 : 0.8), k = [0.1, 0.24, 0.38].reduce((n, at) => n + ease((p - at) / 0.07) / 3, 0) * (1 - ease((p - 0.84) / 0.13));
      o.size = mix(o.size, most, k);
      if (!o.wall && !o.belt) { const room = Math.max(0, g.w - o.size) / 2; o.x = clamp(o.x, g.w / 2 - room - o.size * 0.12 * (1 - k), g.w / 2 + room + o.size * 0.12 * (1 - k)); }
      if (o.air) o.y = Math.max(o.y, o.size * 0.86);
      const out = p > 0.84 ? 1 - ease((p - 0.95) / 0.05) : 0;
      if (out) { o.turn += Math.sin(p * 190) * 26 * out; o.x = clamp(o.x + Math.sin(p * 120) * g.w * 0.1 * out, 0, g.w); }
      o.puff = k;
    }
    return o;
  }
  Object.assign(W.def('press').own, { path, tapped, code, FULL, LOOKS });

  // ---------- Drawings of the place ----------
  const line = (d, w, c = I, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
  const PLANE = `<svg viewBox="0 0 200 90"><path d="M196 34 L6 8 L62 52 Z" fill="#fff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/><path d="M196 34 L62 52 L56 86 L96 56 Z" fill="#cfe0ff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/><path d="M196 34 L96 56 L128 78 Z" fill="#eef4ff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/></svg>`;
  const BOARD = `<svg viewBox="0 0 200 50"><path d="M8 8 h184 q4 16 -16 18 h-152 q-20 -2 -16 -18 z" fill="#f0483e" stroke="${I}" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="35" r="12" fill="#ffd23f" stroke="${I}" stroke-width="7"/><circle cx="150" cy="35" r="12" fill="#ffd23f" stroke="${I}" stroke-width="7"/></svg>`;
  const block = (ch, c) => `<svg viewBox="0 0 60 70"><path d="M20 60 v7 h-8 M40 60 v7 h8" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="4" width="52" height="56" rx="9" fill="${c}" stroke="${I}" stroke-width="5"/><text x="30" y="47" text-anchor="middle" font-size="42" font-weight="800" fill="${I}">${ch}</text></svg>`;
  // What the workshop leaves stuck to somebody full of glue
  const JUNK = [
    `<svg viewBox="-32 -32 64 64">${gear(0, 0, 17, '#cfd8ea')}</svg>`, block('A', '#ff8fc4'), `<svg viewBox="0 0 60 60"><path d="M40 8 L52 20 L24 48 L8 52 L12 36 Z" fill="#ffd23f" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M34 14 L46 26" stroke="${I}" stroke-width="4"/></svg>`,
    `<svg viewBox="0 0 60 70"><path d="M22 6 h16 v12 q14 6 14 20 v24 h-44 v-24 q0 -14 14 -20 z" fill="#2ec4b6" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M19 4 h22 v8 h-22 z" fill="${I}"/></svg>`, block('Ç', '#8fd8ff'),
    `<svg viewBox="0 0 60 60"><path d="M12 8 h20 v24 q20 2 18 16 q-4 8 -20 6 h-18 z" fill="#e5383b" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M12 18 h20" stroke="#fff" stroke-width="6"/></svg>`,
  ];

  // Nothing printed yet: the press has only a blot of ink to print, and it is somebody too
  const BLOB = 'M100 34 C122 8 150 26 144 54 C176 44 190 74 166 92 C194 110 176 146 148 136 C146 170 112 176 100 152 C84 178 52 168 54 138 C22 146 8 108 36 94 C10 74 28 42 58 54 C50 26 80 10 100 34 Z', blots = {};
  function blot(look = {}) {
    const key = JSON.stringify(look);
    if (blots[key]) return blots[key];
    const flat = look.hole ? '#efeafa' : look.ink, fill = flat || (look.gold ? '#ffc21a' : look.c ? look.c : look.rainbow ? 'url(#r)' : '#7a5be0'), cut = look.half ? `<clipPath id="c"><path d="${look.half === 'top' ? 'M0 0 H200 V112 L180 102 L160 114 L140 102 L120 114 L100 102 L80 114 L60 102 L40 114 L20 102 L0 112 Z' : 'M0 200 H200 V112 L180 102 L160 114 L140 102 L120 114 L100 102 L80 114 L60 102 L40 114 L20 102 L0 112 Z'}"/></clipPath>` : '';
    const face = flat ? '' : `<circle cx="78" cy="84" r="17" fill="#fff" stroke="${I}" stroke-width="5"/><circle cx="122" cy="84" r="17" fill="#fff" stroke="${I}" stroke-width="5"/><circle cx="81" cy="87" r="8" fill="${I}"/><circle cx="119" cy="87" r="8" fill="${I}"/><path d="M80 116 q20 24 40 0 z" fill="${I}" stroke="${I}" stroke-width="5" stroke-linejoin="round"/>`;
    return (blots[key] = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${cut}<linearGradient id="r" x2="0" y2="1">${['#ff4d6d', '#ff9f1c', '#ffe14d', '#3fd07a', '#3aa8ff', '#a06bff'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs><g${cut ? ' clip-path="url(#c)"' : ''}>${flat ? '' : `<path d="M78 150 v36 h-14 M122 150 v36 h14" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="${BLOB}" fill="#fff" stroke="#fff" stroke-width="18"/>`}<path d="M78 150 v36 h-14 M122 150 v36 h14" fill="none" stroke="${flat || I}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${BLOB}" fill="${fill}" stroke="${flat || I}" stroke-width="6" stroke-linejoin="round"/>${face}</g></svg>`)}`);
  }

  const css = `
  .press-w, .press-w * { box-sizing: border-box; }
  .press-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  .press-w button { border: 0; padding: 0; margin: 0; background: none; }
  .press-shake { position: absolute; inset: 0; }
  .press-back, .press-back > svg, .press-fx, .press-floor, .press-paint, .press-glass { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .press-fx, .press-paint, .press-glass, .press-slip { pointer-events: none; }
  .press-fx, .press-glass { overflow: hidden; overflow: clip; }
  .press-back text { font-family: inherit; font-weight: 800; }
  .press-gear { transform-box: fill-box; transform-origin: center; animation: press-turn 14s linear infinite; }
  .press-gear.back { animation-direction: reverse; }
  .press-run .press-gear { animation-duration: 1.1s; }
  @keyframes press-turn { to { transform: rotate(360deg); } }
  .press-lines { stroke-dasharray: 5 13; }
  .press-run .press-lines { animation: press-roll .22s linear infinite; }
  @keyframes press-roll { to { stroke-dashoffset: -18; } }
  .press-run .press-body { animation: press-shiver .13s infinite; }
  @keyframes press-shiver { 50% { transform: translate(1px, -1.6px); } }
  .press-ink { transition: transform 1.1s cubic-bezier(.3, 1.5, .5, 1); }
  .press-surf { animation: press-surf 3.4s linear infinite; }
  @keyframes press-surf { to { transform: translateX(-80px); } }
  .press-lid { transform-box: fill-box; transform-origin: 50% 0; animation: press-blink 5.2s infinite; transform: scaleY(0); }
  @keyframes press-blink { 0%, 94%, 100% { transform: scaleY(0); } 97% { transform: scaleY(1); } }
  .press-pupil { transition: transform .09s; }
  .press-seat { position: absolute; transform: translate(-50%, -100%); z-index: 12; }
  .press-seat > .w-prize { position: relative; display: block; width: 100%; }
  .press-w .w-pic.w-l0 > svg { filter: brightness(0) !important; opacity: .34 !important; }
  .press-lamp { position: absolute; left: 50%; bottom: -1px; width: 128%; aspect-ratio: 1; transform: translate(-50%, 6%) scale(.3); opacity: 0; border-radius: 50%; background: radial-gradient(circle, #fff6a8 0 34%, rgba(255, 214, 63, .75) 52%, rgba(255, 190, 40, 0) 70%); transition: transform .3s cubic-bezier(.3, 1.7, .5, 1), opacity .2s; }
  .press-seat.on .press-lamp { opacity: 1; transform: translate(-50%, 6%) scale(1); }
  .press-seat.on > .w-prize { animation: press-work .5s ease-in-out infinite; transform-origin: 50% 100%; }
  @keyframes press-work { 0%, 100% { transform: scale(1.04, .95); } 50% { transform: scale(.97, 1.05) translateY(-2px); } }
  .press-slip { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; transform-origin: 50% 100%; }
  .press-slip .press-in { transform-origin: 50% 50%; }
  .press-card { position: absolute; inset: 0; background: #fffdf4; border: 2.5px solid ${I}; border-radius: 4px; }
  .press-card.rain { background: linear-gradient(#ffb3bf, #ffe08a, #b8f0c8, #a9d8ff, #d6bcff); }
  .press-card.cut-top { clip-path: polygon(0 0, 100% 0, 100% 46%, 75% 54%, 50% 46%, 25% 54%, 0 46%); transform: translate(-9%, -17%) rotate(-9deg); } .press-card.cut-low { clip-path: polygon(0 46%, 25% 54%, 50% 46%, 75% 54%, 100% 46%, 100% 100%, 0 100%); }
  .press-tag { position: absolute; width: 46%; right: -26%; top: -20%; transform: rotate(12deg); } .press-tag svg { display: block; width: 100%; }
  .press-slip .press-ride { z-index: -1; }
  .press-slip img, .press-doll img { display: block; width: 100%; height: 100%; }
  .press-tongue { position: absolute; z-index: 13; overflow: hidden; overflow: clip; pointer-events: none; }
  .press-tongue > div { position: absolute; inset: 0; background: #fffdf4; border: 3px solid ${I}; border-top: 0; border-radius: 0 0 14px 14px; transform: translateY(-88%); transition: transform .26s cubic-bezier(.3, 1.3, .5, 1); }
  .press-tongue img { position: absolute; left: 50%; bottom: 8%; height: 78%; aspect-ratio: 1; transform: translateX(-50%); }
  .press-tongue.out > div { transform: translateY(-4px); }
  .press-lever { position: absolute; z-index: 15; touch-action: none; }
  .press-lever svg, .press-tinta svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .press-stick { transition: transform .22s cubic-bezier(.3, 1.8, .5, 1); }
  .press-tinta { position: absolute; z-index: 14; }
  .press-tinta .w { display: none; } .press-tinta[data-wears="2"] .w2, .press-tinta[data-wears="3"] .w3, .press-tinta[data-wears="4"] .w4 { display: block; }
  .press-tinta .eyes { transform-box: fill-box; transform-origin: center; animation: press-wink 4.6s infinite; }
  @keyframes press-wink { 0%, 95%, 100% { transform: none; } 97.5% { transform: scaleY(.1); } }
  .press-tinta .t-arm { transform-box: fill-box; transform-origin: 50% 0; animation: press-arm 2.4s ease-in-out infinite; }
  .press-tinta .t-arm:nth-child(even) { animation-delay: -1.2s; }
  .press-tinta .wave-arm { transform-origin: 100% 100%; }
  @keyframes press-arm { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(4deg); } }
  .press-run .press-tinta .t-arm { animation-duration: .34s; }
  .press-run .press-tinta svg { animation: press-work .34s infinite; transform-origin: 50% 100%; }
  .press-rope { position: absolute; left: 0; right: 0; top: 0; z-index: 9; overflow: hidden; overflow: clip; touch-action: pan-y; }
  .press-rope > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .press-sheet { position: absolute; left: 0; top: 0; will-change: transform; }
  .press-sheet > span { position: absolute; left: 7%; right: 7%; top: 14%; bottom: 0; background: #fffdf4; border: 2.5px solid ${I}; border-radius: 3px; transform-origin: 50% 0; animation: press-sway 3.6s ease-in-out calc(var(--i) * -.7s) infinite; }
  .press-sheet > span::before, .press-sheet > span::after { content: ''; position: absolute; top: -8px; width: 6px; height: 13px; border-radius: 3px; background: #ffb13d; border: 2px solid ${I}; }
  .press-sheet > span::before { left: 3px; } .press-sheet > span::after { right: 3px; }
  .press-sheet img { position: absolute; left: 6%; top: 8%; width: 88%; height: 88%; object-fit: contain; }
  .press-sheet.shut > span { background: #d9d5e6; } .press-sheet.shut img { opacity: .5; }
  .press-sheet.shut b { position: absolute; right: -7px; bottom: -4px; width: 20px; height: 20px; border-radius: 50%; background: #ffd23f; border: 2.5px solid ${I}; color: ${I}; font-size: 13px; line-height: 15px; text-align: center; }
  @keyframes press-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
  .press-floor { z-index: 20; pointer-events: none; }
  .press-doll { position: absolute; left: 0; top: 0; will-change: transform; transform-origin: 50% 100%; }
  button.press-doll { pointer-events: auto; }
  .press-in { position: absolute; inset: 0; transform-origin: 50% 54%; }
  .press-in > img { position: absolute; inset: 0; }
  .press-ride { position: absolute; left: -18%; width: 136%; bottom: -12%; } .press-ride svg { display: block; width: 100%; }
  .press-junk { position: absolute; width: 26%; height: 26%; } .press-junk svg { width: 100%; height: 100%; }
  .press-let { position: absolute; left: 0; top: 0; will-change: transform; transform-origin: 50% 100%; } .press-let svg { display: block; width: 100%; height: 100%; }
  .press-fx { z-index: 60; } .press-paint { z-index: 58; } .press-glass { z-index: 59; }
  .press-paint i { position: absolute; left: -12%; width: 124%; height: 18%; transform: scaleX(0); }
  .press-mark { position: absolute; }
  .press-mark img, .press-blob svg, .press-flung svg { display: block; width: 100%; height: 100%; }
  .press-puff { position: absolute; border-radius: 50%; background: #fff; border: 2.5px solid ${I}; }
  .press-star { position: absolute; width: 16px; height: 16px; } .press-star svg { display: block; width: 100%; height: 100%; }
  .press-blob { position: absolute; }
  .press-wave { position: absolute; left: -10%; width: 120%; height: 130%; top: 0; z-index: 64; pointer-events: none; transform: translateY(105%); }
  .press-wave svg { width: 100%; height: 100%; display: block; }
  [data-lever] ~ .c-bar .w-finger { visibility: hidden; }
  .press-hand { position: absolute; z-index: 70; font-size: 40px; line-height: 1; pointer-events: none; animation: press-tap 1s ease-in-out infinite; }
  @keyframes press-tap { 0%, 100% { transform: translate(-30%, 12px); } 50% { transform: translate(-30%, -4px); } }
  .press-line { position: absolute; z-index: 66; left: 50%; top: 16%; width: max-content; max-width: 88%; padding: 10px 18px; border-radius: 22px; background: #fffdf4; color: ${I}; border: 4px solid ${I}; font-weight: 800; font-size: clamp(1.1rem, 5.6vw, 1.7rem); line-height: 1.15; text-align: center; pointer-events: none; transform: translateX(-50%) scaleX(-1); }
  .press-calm * { animation: none !important; transition: none !important; }`;

  function mount(stage, api) {
    const calm = api.calm, on = () => shop.on.filter((x) => api.levels[x] && !btn(x).classList.contains('w-away'));
    let A = null, Cast = null, dead = false;
    // A hero is a drawing with filters, slow to paint many times over: each look is painted once (while its page runs along the belts) and
    // from then on it is a picture. Until it is ready, or when it is going to be very big, the drawing itself.
    let oven = Promise.resolve(); const bake = (fn) => { oven = oven.then(() => (dead ? 0 : fn())).catch(() => { /* the drawing will do */ }); };
    const baked = {}, raw = (id, look) => (id === 'blot' ? blot(look) : Cast.src(id, look));
    function pic(id, look, big) {
      const key = id + JSON.stringify(look || {});
      if (baked[key] === undefined) {
        baked[key] = '';
        const im = new Image();
        // one at a time, painted away from the page (createImageBitmap): asked of a canvas, each one stopped everything 50 to 200 ms on a tablet
        im.onload = () => bake(async () => { const m = await createImageBitmap(im, { resizeWidth: 480, resizeHeight: 480 }), c = document.createElement('canvas'); c.width = c.height = 480; c.getContext('bitmaprenderer').transferFromImageBitmap(m); return new Promise((ok) => { c.toBlob((b) => { if (b && !dead) baked[key] = URL.createObjectURL(b); ok(); }); }); });
        im.src = raw(id, look);
      }
      return (!big && baked[key]) || raw(id, look);
    }
    // everything a print will need, before it comes out
    function warm(run) {
      const l = looks(run), who = [[run.id, l], ...(run.mix ? [[run.mix, { ...l, mix: run.id }]] : [])];
      who.forEach(([id, k]) => (run.fx.includes('scissors') ? ['low', 'top'] : [null]).forEach((half) => pic(id, half ? { ...k, half } : k)));
      pic(run.id, { ...l, hole: 1 });
    }
    // What she has printed in the game: only read. The test corner, with nothing printed, pretends as many as her prizes (&books=5: that many)
    const inTest = W.FIXTURE && /[?&]books=(\d+)/.exec(location.search);
    function printed() {
      const b = M.store.get('mellis.press.books', null), mine = ALL.filter((id) => b && typeof b === 'object' && b[id] && typeof b[id] === 'object');
      if (!W.FIXTURE || (mine.length && !inTest)) return mine;
      const have = HELPERS.filter((x) => api.levels[x]).length;
      return ALL.slice(0, inTest ? +inTest[1] : have === HELPERS.length ? ALL.length : have);
    }
    const books = printed();
    const clean = (s) => {
      const o = s && typeof s === 'object' ? s : {}, list = (a) => (Array.isArray(a) ? a : []), fx = (a) => list(a).filter((x) => HELPERS.includes(x)).slice(0, 2);
      return { on: fx(o.on), out: list(o.out).filter((x) => x && books.includes(x.id)).map((x) => ({ id: x.id, fx: fx(x.fx), mix: books.includes(x.mix) ? x.mix : null, g: x.g ? 1 : 0 })), seen: o.seen && typeof o.seen === 'object' && !Array.isArray(o.seen) ? o.seen : {},
        ink: clamp(Math.floor(+o.ink) || 0, 0, FULL), wall: (Math.max(0, Math.floor(+o.wall)) || 0) % LOOKS.length, turn: Math.max(0, Math.floor(+o.turn)) || 0 };
    };
    const shop = clean(api.get('shop', {}));
    if (!shop.on.length) shop.on = HELPERS.filter((x) => api.levels[x]).slice(0, 2);
    const keep = () => api.set('shop', shop);

    stage.insertAdjacentHTML('beforeend', `<style>${css}</style><div class="press-w${calm ? ' press-calm' : ''}"><div class="press-shake"><div class="press-back"></div><div class="press-rope"></div>
      <div class="press-tongue"><div></div></div><button class="press-lever" aria-label="${M.t(T.lever)}"></button><button class="press-tinta" data-toy="hop" aria-label="Tinta"></button><div class="press-floor"></div></div>
      <div class="press-paint"></div><div class="press-fx"></div><div class="press-glass"></div></div>`);
    const box = stage.querySelector('.press-w'), $ = (c) => box.querySelector(`.press-${c}`), shaker = $('shake'), rope = $('rope'), tongue = $('tongue'), lever = $('lever'), tinta = $('tinta'), floor = $('floor'), fx = $('fx'), glass = $('glass'), paint = $('paint');
    const seats = {};
    HELPERS.forEach((id) => {
      const el = document.createElement('div');
      el.className = 'press-seat';
      el.innerHTML = '<i class="press-lamp"></i>';
      el.appendChild(api.prize(id));
      shaker.insertBefore(el, tongue);
      seats[id] = el;
    });
    const btn = (id) => seats[id].lastElementChild;

    // ---------- Where everything is ----------
    let g = null;
    function measure() {
      const w = stage.clientWidth, h = stage.clientHeight, side = w > h * 1.15, bw = side ? 512 : 360, bh = side ? 304 : 470, s = Math.min(w / bw, h / bh), more = h - bh * s;
      const ox = (w - bw * s) / 2, oy = more * 0.3, X = (x) => ox + x * s, Y = (y) => oy + y * s, tall = side ? 0 : clamp(more / s * 0.12, 0, 10); // a tall phone: deeper shelves
      const cols = side ? 6 : 4, xs = side ? [66, 142, 218, 294, 370, 446] : [47, 135.5, 224.5, 313], ys = side ? [136, 208] : [168, 252 + tall, 336 + tall * 2], left = side ? 22 : 4, right = side ? 490 : 356, bottom = side ? 221 : 351 + tall * 2, base = side ? 284 : bottom + 72 + tall;
      const at = HELPERS.map((_, i) => { const row = Math.floor(i / cols), k = (xs[i % cols] - left - 12) / (right - left - 24); return (row + (row % 2 ? 1 - k : k)) / ys.length; }); // when the page goes by each one
      return { w, h, side, s, X, Y, cols, ys, xs, at, pw: Math.max(60, (side ? 66 : 76 + tall * 0.8) * s), left, right, top: side ? 58 : 80, bottom, floorY: Y(bottom + 6), leverX: X(side ? 300 : 197), base: Y(base), rope: Math.max(58, Y(side ? 54 : 62)),
        mouth: { x: X(side ? 142 : 92), y: Y(bottom - 1), w: 108 * s, h: Math.max(56, (side ? 58 : 80) * s) }, lane: h - (side ? 10 : 20) * Math.max(1, Math.min(s, 1.3)) - (side ? 0 : clamp((h - Y(base)) * 0.45 - 28, 0, 70)), floor: h - 6, doll: Math.max(60, (side ? 62 : 72) * Math.min(1.3, s)) };
    }
    const seatAt = (i) => [g.X(g.xs[i % g.cols]), g.Y(g.ys[Math.floor(i / g.cols)])];
    // The belts, from the roll of paper to the mouth: [x, y] at the point p (0…1)
    function belt(p) {
      const n = g.ys.length, x0 = g.X(g.left + 12), x1 = g.X(g.right - 12), at = clamp(p) * n, i = Math.min(n - 1, Math.floor(at)), k = at - i, there = i % 2 ? 1 - k : k;
      return [mix(x0, x1, there), g.Y(g.ys[i]) - 5 * g.s];
    }
    function back() {
      const c = LOOKS[shop.wall], next = LOOKS[(shop.wall + 1) % LOOKS.length], { s, w, h, side } = g, dark = api.light.dark, b = (v) => v.toFixed(1), top = g.top, mid = (g.left + g.right) / 2, inside = [g.left + 9, top + 9, g.right - g.left - 18, g.bottom - top - 24];
      const wallTop = g.Y(top + 4), houses = [[0.05, 26, 20, '#ffb38a'], [0.17, 20, 30, '#ffe0a0'], [0.8, 24, 26, '#ffc7dd'], [0.92, 28, 18, '#bfe3c8']].map(([x, ww, hh, col]) => { const a = x * w, y = wallTop + 6; return `<path d="M${a - ww / 2} ${y} v${-hh} l${ww / 2} -12 l${ww / 2} 12 v${hh} z" fill="${col}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/><rect x="${a - 4}" y="${y - hh + 5}" width="8" height="9" rx="1" fill="${dark ? '#ffe27a' : '#7d9cc9'}" stroke="${I}" stroke-width="2"/>`; }).join('');
      const turns = g.ys.slice(1).map((y, i) => { const x = i % 2 ? g.left + 12 : g.right - 12, a = g.ys[i], r = (y - a) / 2; return `A${r * 0.28} ${r} 0 0 ${i % 2 ? 0 : 1} ${x} ${y}`; });
      const road = `M${g.left + 12} ${g.ys[0]} ` + g.ys.map((y, i) => `H${i % 2 ? g.left + 12 : g.right - 12} ${turns[i] || ''}`).join(' ');
      const letters = Array.from({ length: Math.ceil(w / 62) * 3 }, (_, i) => `<text x="${(i % Math.ceil(w / 62)) * 62 + (Math.floor(i / Math.ceil(w / 62)) % 2) * 31 + 8}" y="${wallTop + 52 + Math.floor(i / Math.ceil(w / 62)) * 70}" font-size="38" fill="${c.wall2}">${'AçbÑ&Rgé?mKLü!tS'[i * 5 % 16]}</text>`).join('');
      const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${I}" stroke-width="4.5"/><g class="press-pupil"><circle cx="${x}" cy="${y + 2}" r="${r * 0.5}" fill="${I}"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.12}" r="${r * 0.17}" fill="#fff"/></g><path class="press-lid" d="M${x - r} ${y} a${r} ${r} 0 0 1 ${2 * r} 0 a${r} ${r} 0 0 1 ${-2 * r} 0" fill="${c.frame}" stroke="${I}" stroke-width="4"/>`;
      const er = side ? 13 : 17, ey = top - (side ? 3 : 2), rivets = [[g.left + 6, top + 14], [g.right - 6, top + 14], [g.left + 6, g.bottom - 16], [g.right - 6, g.bottom - 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffd23f" stroke="${I}" stroke-width="1.6"/>`).join('');
      const bays = HELPERS.map((id, i) => { const x = g.xs[i % g.cols], y = g.ys[Math.floor(i / g.cols)], hw = (side ? 34 : 40), hh = (side ? 62 : 72); return `<path d="M${x - hw} ${y} v${-hh + 26} a${hw} 26 0 0 1 ${hw * 2} 0 v${hh - 26} z" fill="${COLOR[id]}" opacity=".2"/><path d="M${x - hw + 5} ${y} v${-hh + 28} a${hw - 5} 23 0 0 1 ${hw * 2 - 10} 0 v${hh - 28} z" fill="#fff" opacity=".62"/>`; }).join('');
      const boards = Array.from({ length: Math.ceil(w / 70) + 1 }, (_, i) => line(`M${mix(w / 2, i * 70, 0.7)} ${g.floorY} L${mix(w / 2, i * 70, 1.5)} ${h}`, 2.5, c.floor2)).join('');
      const wide = g.X(g.left) > 50, shelf = (x) => `<g transform="translate(${x} ${g.Y(side ? 120 : 160)})">${line('M-22 0 h44', 8)}${line('M-22 0 h44', 3.4, '#b9773f')}<path d="M-16 -4 v-16 h4 v-6 h6 v6 h4 v16 z" fill="#ff6fb5" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M4 -4 v-12 h4 v-6 h6 v6 h4 v12 z" fill="#2ec4b6" stroke="${I}" stroke-width="3" stroke-linejoin="round"/></g>`;
      $('back').innerHTML = `<svg viewBox="0 0 ${w} ${h}" stroke-linecap="round"><path d="M0 ${wallTop + 8} V${wallTop - 26} Q${w * 0.25} ${wallTop - 58} ${w * 0.5} ${wallTop - 24} T${w} ${wallTop - 30} V${wallTop + 8} z" fill="${dark ? '#2f5a58' : '#8ccf86'}"/>${houses}
        <rect x="-6" y="${wallTop}" width="${w + 12}" height="${g.floorY - wallTop + 4}" fill="${c.wall}"/>${letters}<rect x="-6" y="${wallTop - 5}" width="${w + 12}" height="10" fill="#b9773f" stroke="${I}" stroke-width="3"/>
        <rect x="-6" y="${g.floorY}" width="${w + 12}" height="${h - g.floorY + 6}" fill="${c.floor}"/>${boards}<rect x="-6" y="${g.floorY - 9}" width="${w + 12}" height="11" fill="${c.floor2}" stroke="${I}" stroke-width="3"/>
        ${[[0.1, 0.78, 26, '#ff6fb5'], [0.62, 0.52, 20, '#2ec4b6'], [0.9, 0.82, 30, '#ffd23f'], [0.4, 0.9, 16, '#3a9bff']].map(([x, y, r, col]) => `<ellipse cx="${x * w}" cy="${mix(g.floorY, h, y)}" rx="${r}" ry="${r * 0.34}" fill="${col}" opacity=".5"/>`).join('')}
        ${!side && h - g.base > 100 * s ? props() : ''}${wide ? shelf(g.X(g.left) / 2) + shelf(w - g.X(g.left) / 2) : ''}${dark ? `<rect x="-6" y="${wallTop - 6}" width="${w + 12}" height="${h}" fill="#1d1a4a" opacity=".5"/><ellipse cx="${w / 2}" cy="${g.floorY + 30}" rx="${w * 0.52}" ry="${(h - g.floorY) * 0.6}" fill="#ffdf8a" opacity=".3"/>` : ''}
        <ellipse cx="${w / 2}" cy="${g.Y(g.bottom + 15)}" rx="${(g.right - g.left) * s * 0.5}" ry="${9 * s}" fill="${I}" opacity=".25"/>
        <g transform="translate(${b(g.X(0))} ${b(g.Y(0))}) scale(${s.toFixed(4)})"><g class="press-body">
          <g transform="translate(${g.right - 44} ${top + 1})"><g class="press-gear">${gear(0, 0, side ? 12 : 15, '#ffd23f')}</g></g><g transform="translate(${g.left + 40} ${top + 2})"><g class="press-gear back">${gear(0, 0, side ? 11 : 13, '#2ec4b6')}</g></g>
          <path d="M${g.left + 26} ${g.bottom - 4} v18 M${g.right - 26} ${g.bottom - 4} v18" stroke="${I}" stroke-width="18"/>
          <rect x="${g.left}" y="${top}" width="${g.right - g.left}" height="${g.bottom - top}" rx="20" fill="${c.frame}" stroke="${I}" stroke-width="5"/><path d="M${g.left + 3} ${g.bottom - 22} h${g.right - g.left - 6} v4 q0 15 -16 15 h${-(g.right - g.left - 38)} q-16 0 -16 -15 z" fill="${c.frame2}"/>
          <clipPath id="press-in"><rect x="${inside[0]}" y="${inside[1]}" width="${inside[2]}" height="${inside[3]}" rx="13"/></clipPath><g clip-path="url(#press-in)"><rect x="${inside[0]}" y="${inside[1]}" width="${inside[2]}" height="${inside[3]}" fill="${dark ? '#fff3cf' : c.inside}"/>${bays}
            <g class="press-ink" data-tall="${inside[3]}" style="transform:translateY(${inside[3] * (1 - shop.ink / FULL)}px)"><g class="press-surf"><path d="M${inside[0]} ${inside[1] + 5} ${Array.from({ length: 12 }, () => 'q20 -11 40 0 t40 0').join(' ')} V${g.bottom + 300} H${inside[0]} z" fill="${next.frame}" opacity=".42"/></g></g></g>
          <rect x="${inside[0]}" y="${inside[1]}" width="${inside[2]}" height="${inside[3]}" rx="13" fill="none" stroke="${I}" stroke-width="3.5"/>
          ${line(road, 15)}${line(road, 9, '#fffdf4')}${line(road, 5, '#c9bfe6', 'class="press-lines" stroke-linecap="butt"')}
          ${g.ys.map((y, i) => [g.left + 12, g.right - 12].map((x) => `<circle cx="${x}" cy="${y}" r="7" fill="${i % 2 ? '#2ec4b6' : '#ff6fb5'}" stroke="${I}" stroke-width="3.5"/>`).join('')).join('')}
          ${rivets}${eye(mid - er - 1, ey, er)}${eye(mid + er + 1, ey, er)}
          <path d="M${(g.mouth.x - g.X(0)) / s - 58} ${g.bottom - 1} h116" stroke="${I}" stroke-width="19"/><path d="M${(g.mouth.x - g.X(0)) / s - 56} ${g.bottom - 1} h112" stroke="#ff8fbd" stroke-width="8"/></g></g></svg>`;
    }
    // A tall phone has more floor: the rolls of paper wait on it
    function props() {
      const k = 1.05 * g.s, y = mix(g.floorY, g.h, 0.4), roll = (x, yy) => `<g transform="translate(${x} ${yy})"><path d="M0 -15 H46 V15 H0 z" fill="#fffdf4" stroke="${I}" stroke-width="4"/><ellipse cx="46" rx="8" ry="15" fill="#e9e3d2" stroke="${I}" stroke-width="4"/><ellipse cx="46" rx="3" ry="5" fill="#b9773f" stroke="${I}" stroke-width="2.5"/></g>`;
      return `<g transform="translate(-14 ${y}) scale(${k})"><ellipse cx="30" cy="16" rx="48" ry="7" fill="${I}" opacity=".18"/>${roll(0, 0)}${roll(12, 0)}${roll(2, -29)}</g>`;
    }
    const LEVER = `<svg viewBox="0 0 70 96"><path d="M8 92 v-34 q0 -8 8 -8 h38 q8 0 8 8 v34 z" fill="#ffd23f" stroke="${I}" stroke-width="4.5" stroke-linejoin="round"/><path d="M35 58 v26" stroke="${I}" stroke-width="13" stroke-linecap="round"/><g class="press-stick"><path d="M35 66 V24" stroke="${I}" stroke-width="11" stroke-linecap="round"/><path d="M35 66 V24" stroke="#cfd8ea" stroke-width="4.5" stroke-linecap="round"/><circle cx="35" cy="21" r="17" fill="#e5383b" stroke="${I}" stroke-width="4.5"/><path d="M26 17 q3 -7 10 -7" stroke="#ff9f9f" stroke-width="4.5" fill="none" stroke-linecap="round"/></g></svg>`;
    function layout() {
      g = measure();
      HELPERS.forEach((id, i) => { const [x, y] = seatAt(i); seats[id].style.cssText = `left:${x}px;top:${y - 4 * g.s}px;width:${g.pw}px`; });
      back();
      const m = g.mouth;
      tongue.style.cssText = `left:${m.x - m.w / 2}px;top:${m.y}px;width:${m.w}px;height:${m.h}px`;
      const lw = Math.max(58, (g.side ? 58 : 64) * g.s), lh = lw * 96 / 70, base = g.base;
      lever.style.cssText = `left:${g.leverX - lw / 2}px;top:${base - lh}px;width:${lw}px;height:${lh}px`;
      const tw = (g.side ? 100 : 130) * g.s;
      tinta.style.cssText = `left:${g.X(g.side ? 424 : 295) - tw / 2}px;top:${base + (g.side ? 12 : 26) * g.s - tw * 150 / 160}px;width:${tw}px;height:${tw * 150 / 160}px`;
      rope.style.height = `${g.rope}px`;
      ropeUp();
    }

    // ---------- Her sheets on the rope, going round very slowly; a finger pulls it ----------
    let sheets = [], off = 0, pull = null, size = 54;
    const order = () => { const mine = books.slice(); return [...mine, ...ALL.filter((id) => !mine.includes(id))]; };
    const outNow = (id) => crew.some((x) => x.id === id && !x.gone) || (show && show.run.id === id) || (road && road.run.id === id);
    const madeAs = (id) => shop.out.find((x) => x.id === id);
    function looks(run) { return { ...(run.fx.includes('roller') ? { rainbow: 1 } : {}), ...(run.g ? { gold: 1 } : {}), ...(run.c ? { c: run.c } : {}), ...(run.mix && run.mix !== run.id ? { mix: run.mix } : {}) }; }
    function ropeUp() {
      size = clamp(g.rope - 6, 52, 74);
      const step = size + 6, ids = order();
      rope.innerHTML = `<svg viewBox="0 0 ${g.w} ${g.rope}" preserveAspectRatio="none"><path d="M0 9 H${g.w}" stroke="${I}" stroke-width="4"/><path d="M0 9 H${g.w}" stroke="#e8c79a" stroke-width="1.6"/></svg>`;
      sheets = ids.map((id, i) => {
        const el = document.createElement('button');
        el.className = 'press-sheet'; el.dataset.sheet = id;
        el.style.cssText = `width:${size}px;height:${size}px;--i:${i}`;
        el.innerHTML = '<span></span>';
        rope.appendChild(el);
        return { id, el, x: i * step + 5 };
      });
      sheets.forEach(sheetUp);
      hang();
    }
    function sheetUp(s) {
      const mine = books.includes(s.id), was = madeAs(s.id), empty = mine && outNow(s.id), key = `${mine}${empty}${JSON.stringify(was || '')}`;
      if (s.key === key) return;
      s.key = key;
      s.el.classList.toggle('shut', !mine);
      s.el.setAttribute('aria-label', mine ? M.t(NAME[s.id]) : '?');
      s.el.firstElementChild.innerHTML = `<img alt="" src="${pic(s.id, mine ? (empty ? { hole: 1 } : was ? looks(was) : {}) : { ink: '#3f3a5c' })}">${mine ? '' : '<b>?</b>'}`;
    }
    const sheetOf = (id) => sheets.find((s) => s.id === id);
    function hang() {
      const round = sheets.length * (size + 6), loop = round > g.w - 10;
      sheets.forEach((s) => {
        const x = loop ? (((s.x + off) % round) + round) % round : s.x + (g.w - round) / 2, at = loop && x > round - size - 6 ? x - round : x;
        s.at = at;
        s.el.style.transform = `translateX(${at.toFixed(1)}px)`;
        const seen = at > -size * 0.4 && at < g.w - size * 0.6;
        if (seen !== s.seen) { s.seen = seen; s.el.tabIndex = seen ? 0 : -1; }
      });
    }
    rope.addEventListener('pointerdown', (e) => { pull = { x: e.clientX, off, far: 0 }; });
    const drag = (e) => { if (!pull) return; const d = e.clientX - pull.x; pull.far = Math.max(pull.far, Math.abs(d)); if (pull.far > 7) { off = pull.off + d; hang(); } };
    const drop = () => { if (!pull) return; const far = pull.far; pull = null; if (far > 7) { rope.dataset.moved = 'yes'; setTimeout(() => { delete rope.dataset.moved; }, 60); } };
    window.addEventListener('pointermove', drag); window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
    rope.addEventListener('click', (e) => {
      const el = e.target.closest('.press-sheet');
      if (!el || rope.dataset.moved) return;
      if (!books.includes(el.dataset.sheet)) { W.make('hop', el.firstElementChild, true); N(300, 0, 0.25, 'sine', 0.14, 210); api.say(T.blank, el); return; }
      N(620, 0, 0.12, 'triangle', 0.14, 900);
      W.make('wave', el.firstElementChild, true);
      print(el.dataset.sheet);
    });

    // ---------- A hero: a picture on two legs of paper ----------
    // size: the picture's own side (it is drawn as big as it will be seen, then made smaller)
    function doll(run, px, o = {}) {
      const el = document.createElement(o.button ? 'button' : 'div'), look = { ...looks(run), ...(o.look || {}) }, who = o.id || run.id;
      el.className = 'press-doll';
      el.style.cssText = `width:${px}px;height:${px}px;margin:${-px}px 0 0 ${-px / 2}px`;
      el.innerHTML = `<div class="press-in">${o.half ? '' : `<img alt="" src="${pic(who, look, px > 260)}">`}</div>`;
      const inn = el.firstElementChild;
      if (o.half) inn.innerHTML = `<img alt="" src="${pic(who, { ...look, half: o.half }, px > 260)}">`;
      if (run.fx.includes('plane') && o.half !== 'top') el.insertAdjacentHTML('beforeend', `<div class="press-ride">${PLANE}</div>`);
      else if (run.fx.includes('motor') && o.half !== 'top') el.insertAdjacentHTML('beforeend', `<div class="press-ride" style="bottom:-20%">${BOARD}</div>`);
      return { el, inn, px };
    }
    const place = (d, o) => {
      const k = o.size / d.px, q = o.squash || 0;
      d.el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px) rotate(${(o.turn || 0).toFixed(1)}deg) scale(${(k * o.face * (1 + q * 0.6)).toFixed(3)}, ${(k * (1 - q)).toFixed(3)})`;
      const spin = o.spin ? `rotate(${(o.spin * o.face).toFixed(1)}deg)` : '';
      if (d.spun !== spin) { d.spun = spin; d.inn.style.transform = spin; }
    };
    const stick = (d, i) => { const a = i * 2.4 + 0.5; d.inn.insertAdjacentHTML('beforeend', `<div class="press-junk" style="left:${37 + Math.cos(a) * 36}%;top:${42 + Math.sin(a) * 34}%;transform:rotate(${i * 67}deg)">${JUNK[i % JUNK.length]}</div>`); };

    // ---------- Who is out in the workshop ----------
    let crew = [];
    const room = () => (g.side ? 4 : 3);
    function join(run, x) {
      crew.filter((c) => (run.c ? c.run.c === run.c : c.id === run.id)).forEach(leave);
      while (crew.filter((c) => !c.gone).length >= room()) leave(crew.find((c) => !c.gone));
      const d = doll(run, g.doll * (run.fx.includes('pump') ? 1.45 : 1), { button: true }), tail = [];
      d.el.dataset.hero = run.id;
      d.el.setAttribute('aria-label', M.t(NAME[run.id]));
      if (run.fx.includes('glue')) [0, 1, 2].forEach((i) => stick(d, i));
      if (run.fx.includes('scissors')) { d.inn.innerHTML = ''; ['low', 'top'].forEach((half) => d.inn.insertAdjacentHTML('beforeend', `<img alt="" src="${pic(run.id, { ...looks(run), half })}">`)); d.top = d.inn.lastElementChild; }
      if (run.fx.includes('copy')) [1, 2].forEach(() => { const c = doll(run, g.doll * 0.62); floor.appendChild(c.el); tail.push(c); });
      if (run.fx.includes('letters')) { const l = letter(word(run.id)[0], 0, g.doll * 0.42); floor.appendChild(l.el); tail.push(l); }
      floor.appendChild(d.el);
      const c = { id: run.id, run, d, tail, x, to: x, dir: 1, wait: 600, was: [], t: Math.random() * 9 };
      crew.push(c);
      return c;
    }
    function leave(c) { if (!c || c.gone) return; c.gone = true; c.d.el.remove(); c.tail.forEach((x) => x.el.remove()); crew = crew.filter((x) => x !== c); }
    // One step of everybody who is out: they walk to a place, wait, look for another one
    let lift = 0, askAt = 0, company = false;
    function stroll(dt) {
      if ((askAt -= dt) <= 0) { askAt = 500; company = !!(stage.closest('#stage') || stage.parentElement).querySelector('.w-guest'); }
      lift = mix(lift, company ? (g.side ? 36 : 30) * Math.max(1, Math.min(g.s, 1.3)) : 0, calm || dt < 17 && !lift ? 1 : Math.min(1, dt / 300));   // with visitors in front they walk further back: nobody hides anybody
      crew.forEach((c, n) => {
        const h = c.run.fx, fast = h.includes('motor') ? 2.6 : 1, v = 26 * fast * g.s * dt / 1000, half = c.d.px * 0.42;
        c.t += dt / 1000;
        if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) { const free = Array.from({ length: 9 }, () => mix(half, g.w - half, Math.random())).filter((x, i) => i > 7 || (Math.abs(x - g.leverX) > 34 + half && Math.abs(x - g.X(g.side ? 424 : 295)) > 20 + half)); /* better not resting in front of the lever, nor of Tinta */ c.to = free.sort((a, b) => far(b, c) - far(a, c))[0]; } } else {
          const d = c.to - c.x;
          if (Math.abs(d) <= v) { c.x = c.to; c.wait = h.includes('motor') ? 300 : 900 + Math.random() * 2600; } else { c.dir = Math.sign(d); c.x += c.dir * v; }
        }
        const go = c.wait <= 0, k = c.t * (h.includes('stamp') ? 1.4 : 3.4) * (go ? 1 : 0.35), hop = Math.abs(Math.sin(k * Math.PI / (h.includes('stamp') ? 1 : 2)));
        const y = g.lane - lift + (n % 2 ? 3 : -4) * g.s, air = h.includes('plane') ? 12 + Math.sin(c.t * 2) * 5 : h.includes('motor') ? c.d.px * 0.12 : 0;
        const o = { x: c.x, y: y - air - (h.includes('stamp') ? hop * 30 * g.s : go && !air ? hop * 5 * g.s : 0), turn: air ? Math.sin(c.t * 3) * 4 : Math.sin(k * Math.PI) * (go ? 6 : 2), size: c.d.px, face: c.dir * (h.includes('rewind') ? -1 : 1), spin: h.includes('flip') ? 180 : h.includes('glue') ? Math.sin(c.t * 2) * 12 : 0, squash: h.includes('stamp') ? Math.max(0, 0.22 - hop) : 0 };
        place(c.d, o);
        if (c.d.top) c.d.top.style.transform = `translate(${Math.sin(c.t * 4) * 7}%, ${-7 - Math.abs(Math.sin(c.t * 5)) * 9}%)`;
        c.was.unshift([c.x, c.dir]); c.was.length = Math.min(c.was.length, 90);
        c.tail.forEach((x, i) => { const [bx, bd] = c.was[Math.min(c.was.length - 1, (i + 1) * 28)], side = c.x + (i + 1) * -c.dir * c.d.px * 0.34; place(x, { ...o, x: mix(side, bx, 0.3), y: y + 3 - Math.abs(Math.sin((c.t - i * 0.2 - 0.2) * 5)) * 7, size: x.px, face: x.flat ? 1 : bd * (h.includes('rewind') ? -1 : 1), spin: x.flat ? 0 : o.spin }); });
      });
    }
    const still = () => { crew.forEach((c, i) => { c.wait = 1e9; c.x = g.w * (i + 0.6) / (crew.length + 0.2); }); stroll(16); };   // with reduced motion they stand in a row
    const far = (x, me) => Math.min(...crew.filter((c) => c !== me).map((c) => Math.abs((c.wait > 0 ? c.x : c.to) - x)), g.w);
    floor.addEventListener('click', (e) => {
      const el = e.target.closest('[data-hero]'), c = el && crew.find((x) => x.d.el === el);
      const l = lever.getBoundingClientRect();                         // somebody walking past the lever does not take the pull from her
      if (e.clientX > l.left && e.clientX < l.right && e.clientY > l.top && e.clientY < l.bottom) pullLever();
      else if (c) perform(c.run, c);
    });

    // ---------- Little things ----------
    const add = (html, cls, css, where = fx) => { where.insertAdjacentHTML('beforeend', `<div class="${cls}" style="${css}">${html}</div>`); return where.lastElementChild; };
    const fade = (el, frames, ms, o) => { if (!el.animate) { api.after(ms, () => el.remove()); return; } const a = el.animate(frames, { duration: ms, easing: 'ease-out', fill: 'both', ...o }); a.onfinish = () => el.remove(); };
    const smoke = (x, y, k = 16) => fade(add('', 'press-puff', `left:${x - k / 2}px;top:${y - k / 2}px;width:${k}px;height:${k}px`), [{ transform: 'scale(.5)', opacity: 1 }, { transform: `translateY(${-14 - k}px) scale(1.5)`, opacity: 0 }], 620);
    const sparkle = (x, y) => fade(add(`<svg viewBox="-10 -10 20 20">${W.def('press').own.spark(0, 0, 10, '#ffc21a')}</svg>`, 'press-star', `left:${x - 8}px;top:${y - 8}px`), [{ transform: 'scale(.3)' }, { transform: `translate(${(Math.random() - 0.5) * 60}px, ${Math.random() * 50 - 10}px) rotate(90deg) scale(1.5)`, opacity: 0 }], 800);
    const drops = (x, y, c, n = 6, k = 30) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4, s = 7 + (i % 3) * 4; fade(add('', 'press-puff', `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${c}`), [{ transform: 'scale(.4)' }, { transform: `translate(${Math.cos(a) * k}px, ${Math.sin(a) * k - 8}px)`, offset: 0.6 }, { transform: `translate(${Math.cos(a) * k * 1.2}px, ${Math.sin(a) * k + 26}px) scale(.5)`, opacity: 0 }], 620); } };
    function shake(k = 1) { if (calm || !shaker.animate) return; shaker.animate([0, -7, 6, -4, 3, 0].map((y, i) => ({ transform: `translate(${(i % 2 ? 4 : -4) * k * (i && i < 5 ? 1 : 0)}px, ${y * k}px)` })), { duration: 330 }); }
    const word = (id) => { const w = M.t(NAME[id]).split(' ').pop().toUpperCase(); return w.includes('·') ? w.replace('L·L', 'Ŀ').split('').map((x) => (x === 'Ŀ' ? 'L·L' : x)) : [...w]; };
    const INKS = ['#ff8fc4', '#ffd23f', '#7de0d2', '#8fc7ff', '#ffb36b', '#c3a6ff'];
    function letter(ch, i, px) { const el = document.createElement('div'); el.className = 'press-let'; el.style.cssText = `width:${px}px;height:${px * 7 / 6}px;margin:${-px * 7 / 6}px 0 0 ${-px / 2}px`; el.innerHTML = block(ch, INKS[i % 6]).replace('font-size="42"', `font-size="${ch.length > 1 ? 26 : 42}"`); return { el, inn: el.firstElementChild, px, flat: true }; }
    // The eyes of the press follow whatever is happening
    function look(x, y) { const e = $('back').querySelectorAll('.press-pupil'), cx = g.X((g.left + g.right) / 2), cy = g.Y(g.top), d = Math.hypot(x - cx, y - cy) || 1; e.forEach((p) => { p.style.transform = `translate(${((x - cx) / d * 7).toFixed(1)}px, ${((y - cy) / d * 7).toFixed(1)}px)`; }); }
    stage.addEventListener('pointerdown', (e) => { const r = stage.getBoundingClientRect(); look(e.clientX - r.left, e.clientY - r.top); });

    // ---------- What its line sounds like the wrong way round ----------
    async function backwards(id, quiet) {
      const book = (window.PRESS_BOOKS || []).find((b) => b.id === id), pages = book && book.pages[M.lang], first = pages && (Array.isArray(pages[0]) ? pages[0] : pages)[0], text = first ? first.text.replace(/\[([^\]/]+)\/[^\]]*\]/g, '$1') : M.t(NAME[id]);
      const el = document.createElement('p');
      el.className = 'press-line'; el.textContent = text;
      if (!quiet) box.appendChild(el);                                 // with the letters out, it is her name that goes backwards
      api.after(3400, () => el.remove());
      const babble = () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => N(260 + ((i * 53) % 190), 0.1 + i * 0.17, 0.15, 'sawtooth', 0.05, 420 - ((i * 71) % 160)));
      try {
        const ac = M.isMuted() ? null : M.audio(), sp = window.Kit && window.Kit.speech;
        if (!ac) return;
        const clips = (await sp.load()).clips[M.lang] || {}, file = clips[sp.key(M.spoken(text))];
        if (!file) { babble(); return; }
        const sound = await ac.decodeAudioData(await (await fetch(`${W.BASE}speech/${file}`)).arrayBuffer());
        if (dead || M.isMuted()) return;
        for (let c = 0; c < sound.numberOfChannels; c++) sound.getChannelData(c).reverse();
        const src = ac.createBufferSource();
        src.buffer = sound; src.connect(ac.destination); src.start();
      } catch (e) { if (!dead) babble(); }
    }

    // ---------- Printing: the page runs along the belts ----------
    let road = null, show = null, next = null, early = '', rate = 1, busyT = 0, flood = false;
    const levelOf = (fxs) => Math.max(1, ...fxs.map((x) => api.levels[x] || 1));
    function order2(id) {                                              // who is printed next: the one that has waited longest
      const list = id ? [id] : books.slice().sort((a, b) => shop.out.findIndex((x) => x.id === a) - shop.out.findIndex((x) => x.id === b));
      const who = list[0] || 'blot', fxs = on(), other = fxs.includes('mixer') ? M.pick(books.filter((b) => b !== who)) || null : null;
      return { id: who, fx: fxs, mix: other, g: fxs.length && fxs.every((x) => api.levels[x] === 3) ? 1 : 0, power: levelOf(fxs) };
    }
    const nobody = () => !HELPERS.some((x) => api.levels[x]);           // no helper yet: Tinta is alone with the press, and it goes wrong
    function print(id) {
      if (!ready2) { early = id || '*'; return; }                      // the drawings are still on their way: it will print then
      busyT = 0;
      hand(null);
      M.hush();
      if (flood) { next = id || '*'; return; }
      if (road) { if (!id || road.run.id === id) return; if (road.p > 0.25) { next = id; return; } offRoad(); }
      const run = order2(id);
      if (!id && nobody()) Object.assign(run, { id: 'blot', wrong: ['blots', 'paper', 'dark'][shop.turn++ % 3] });
      if (show) rate = 5;                                              // the number that is on hurries to its end
      crew.filter((c) => c.id === run.id).forEach((c) => { const [x, y] = [c.x, g.lane - 30]; drops(x, y, '#fff', 5); leave(c); });
      box.classList.add('press-run');
      if (calm) { road = null; box.classList.remove('press-run'); ready(run); return; }
      road = { run, p: 0, met: [], by: 0, beat: 0, size: 0.2, turn: 0, pop: 0, slips: [] };
      N(520, 0, 0.12, 'triangle', 0.16, 900);
      dress(road);
      warm(run);
      sheets.forEach(sheetUp);
      tongue.classList.remove('out');
    }
    const offRoad = () => { road.slips.forEach((el) => el.remove()); road = null; };
    // The page as it is now: every helper that has met it has left its mark on it, and the next ones will find it so
    function dress(r) {
      const has = (x) => r.met.includes(x), run = { ...r.run, fx: r.met, mix: has('mixer') ? r.run.mix : null, g: 0 }, look = looks(run), px = (g.side ? 44 : 56) * Math.min(1.25, Math.max(1, g.s));
      const card = (cls = '') => `<div class="press-card ${cls}${has('roller') ? ' rain' : ''}"><img alt="" src="${pic(r.run.id, look)}"></div>`;
      const inn = (has('scissors') ? card('cut-top') + card('cut-low') : card()) + (has('glue') ? [0, 1, 2].map((i) => `<div class="press-junk" style="width:40%;height:40%;left:${[-16, 72, 66][i]}%;top:${[58, -12, 66][i]}%">${JUNK[i]}</div>`).join('') : '') + (has('letters') ? `<div class="press-tag">${block(word(r.run.id)[0], '#ffd23f').replace('font-size="42"', `font-size="${word(r.run.id)[0].length > 1 ? 26 : 42}"`)}</div>` : '');
      const under = has('plane') ? `<div class="press-ride" style="left:-45%;width:190%">${PLANE}</div>` : has('motor') ? `<div class="press-ride" style="left:-25%;width:150%;bottom:-22%">${BOARD}</div>` : '';
      while (r.slips.length > (has('copy') ? 4 : 1)) r.slips.pop().remove();
      for (let i = r.slips.length; i < (has('copy') ? 4 : 1); i++) { const el = document.createElement('div'); el.className = 'press-slip'; el.style.zIndex = 19 - i; shaker.insertBefore(el, tongue); r.slips.push(el); }
      r.slips.forEach((el) => { el.style.cssText += `width:${px}px;height:${px}px;margin:${-px}px 0 0 ${-px / 2}px`; el.innerHTML = `<div class="press-in">${inn}</div>${under}`; });
    }
    function roll(dt) {
      const r = road, was = (x) => r.met.includes(x);
      r.p += dt / (g.side ? 940 : 1040);
      const at = r.p * 1000;
      r.pop = Math.max(0, r.pop - dt / 170); r.size = mix(r.size, was('pump') ? 1.5 : 1, Math.min(1, dt / 60)); r.turn = mix(r.turn, (was('flip') ? 180 : 0) + (was('rewind') ? 360 : 0), Math.min(1, dt / 70));
      r.slips.forEach((el, i) => {
        const p = r.p - i * 0.045, [x, y] = belt(p), up = was('plane') ? 12 + Math.sin(at / 60 + i) * 7 : was('stamp') ? Math.abs(Math.sin(at / 48 - i * 0.6)) * 26 : was('motor') ? 5 : Math.abs(Math.sin(at / 42 - i)) * 4;
        el.style.opacity = p > 0 ? 1 : 0;
        el.style.transform = `translate(${x.toFixed(1)}px, ${(y - 1 - up * g.s).toFixed(1)}px) rotate(${(Math.sin(at / 30 + i) * (was('motor') ? 2 : 5)).toFixed(1)}deg) scale(${((was('rewind') ? -1 : 1) * r.size * (i ? 0.8 : 1) * (1 + r.pop * 0.35)).toFixed(3)}, ${(r.size * (i ? 0.8 : 1) * (1 + r.pop * 0.35)).toFixed(3)})`;
        el.firstElementChild.style.transform = `rotate(${r.turn.toFixed(0)}deg)`;
        if (!i) { look(x, y - 20); if (was('motor') && (r.puff = (r.puff || 0) + dt) > 60) { r.puff = 0; smoke(x, y - 4, 13); } }
      });
      // whoever is at work does it when the page goes by, also one she has just called; the others greet it, each one with its note
      r.run.fx = on(); r.run.power = levelOf(r.run.fx); r.run.g = r.run.fx.length && r.run.fx.every((f) => api.levels[f] === 3) ? 1 : 0;
      if (r.run.fx.includes('mixer') && !r.run.mix) r.run.mix = M.pick(books.filter((b) => b !== r.run.id)) || null;
      if (!r.run.fx.includes('mixer')) r.run.mix = null;
      if (r.met.some((x) => !r.run.fx.includes(x))) { r.met = r.met.filter((x) => r.run.fx.includes(x)); dress(r); }
      HELPERS.map((id, i) => [g.at[i], id, i]).sort((a, b) => a[0] - b[0]).forEach(([when, id, i], k) => {
        if (r.p < when - 0.02) return;
        if (r.run.fx.includes(id)) {
          if (was(id)) return;
          const [sx, sy] = seatAt(i);
          r.met.push(id); r.pop = 1;
          api.poke(btn(id));
          drops(sx, sy - 34, COLOR[id], 10, 46);
          N(660 + r.met.length * 220, 0, 0.25, 'triangle', 0.2);
          dress(r); warm(r.run);
        } else if (k >= r.by) greet(id, k);
        r.by = Math.max(r.by, k + 1);
      });
      if (r.p >= 1) { offRoad(); box.classList.remove('press-run'); ready(r.run); }
    }
    function greet(id, k) {
      const el = btn(id), lv = api.levels[id];
      if (el.animate && !el.classList.contains('w-away')) el.animate(lv ? [{ transform: 'none' }, { transform: 'scale(1.16, .8)', offset: 0.2 }, { transform: `translateY(-17%) rotate(${k % 2 ? 9 : -9}deg) scale(.94, 1.1)`, offset: 0.5 }, { transform: 'scale(1.1, .9)', offset: 0.8 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], { duration: lv ? 430 : 300, easing: 'ease-out' });
      N(lv ? W.SCALE[k % 8] * (k > 7 ? 2 : 1) : 120 + k * 8, 0, lv ? 0.2 : 0.07, lv ? 'triangle' : 'square', lv ? 0.11 : 0.035);
    }
    // Out it comes: the tongue, the hero flat on the wet paper; then it peels off
    function ready(run) {
      const fresh = run.id !== 'blot' && !String(shop.seen[run.id] || '').split(',').includes(code(run.fx));
      if (run.id !== 'blot') {
        shop.out = [...shop.out.filter((x) => x.id !== run.id && x.id !== run.mix), { id: run.id, fx: run.fx.slice(), mix: run.mix, g: run.g }];
        if (fresh) { shop.seen[run.id] = [shop.seen[run.id], code(run.fx)].filter(Boolean).join(','); shop.ink = Math.min(FULL, shop.ink + 1); }
        keep();
      }
      run.fresh = fresh;
      sheets.forEach(sheetUp);
      tongue.firstElementChild.innerHTML = `<img alt="" src="${pic(run.id, looks(run))}">`;
      tongue.classList.add('out');
      N(300, 0, 0.35, 'sawtooth', 0.05, 720);
      const go = () => {
        if (show) { api.after(80, go); return; }
        tongue.firstElementChild.innerHTML = `<img alt="" src="${pic(run.id, { ...looks(run), hole: 1 })}">`;
        drops(g.mouth.x, g.mouth.y + g.mouth.h * 0.5, '#8fc7ff', 7, 40);
        N(200, 0, 0.18, 'sine', 0.25, 900);
        if (run.wrong && calm) { blots(g.mouth.x); still(); after(run); } else if (run.wrong === 'paper') paperOut(run); else if (run.wrong === 'dark') darkOut(run); else perform(run, null);
        api.after(1500, () => { if (!road) tongue.classList.remove('out'); });
        if (run.fresh) api.after(500, inkUp);
      };
      if (calm) go(); else api.after(280, go);
    }
    function inkUp() {
      const el = $('back').querySelector('.press-ink');
      el.style.transform = `translateY(${el.dataset.tall * (1 - shop.ink / FULL)}px)`;
      [0, 1, 2].forEach((i) => N(260 + i * 90, i * 0.12, 0.16, 'sine', 0.16, 420 + i * 120));
    }

    // ---------- The number: across the whole screen ----------
    function perform(run, from) {
      if (show) { rate = 5; api.after(120, () => { if (!road) perform(run, from && !from.gone ? from : null); }); return; }
      if (flood) return;
      const has = (x) => run.fx.includes(x), start = from ? { x: from.x, y: g.lane } : { x: g.mouth.x, y: g.mouth.y + g.mouth.h };
      if (from) leave(from);
      const end = { x: clamp(start.x < g.w / 2 ? g.w * 0.7 : g.w * 0.3, 40, g.w - 40), y: g.lane };
      if (calm) { join(run, end.x); still(); after(run); return; }
      const px = Math.min(g.w * (has('pump') ? 1 : 0.62), g.h * (has('pump') ? 0.9 : 0.5)) * (has('copy') ? 0.6 : 1), dolls = [], letters = [];
      const n = has('copy') ? (run.power > 1 ? 8 : 6) : 1, cast = [{ id: run.id, look: {} }];
      if (run.mix) cast.push({ id: run.mix, look: { mix: run.id } });
      cast.forEach((who, k) => { for (let i = n - 1; i >= 0; i--) {
        const lag = i * 0.048, small = n > 1 ? (has('pump') ? 0.6 : 0.62) : cast.length > 1 ? 0.8 : 1, base = { lag, small, k, i, first: !i && !k };
        if (has('scissors')) ['low', 'top'].forEach((half) => dolls.push({ ...doll(run, px, { id: who.id, look: who.look, half }), ...base, half, first: base.first && half === 'low' }));
        else dolls.push({ ...doll(run, px, { id: who.id, look: who.look }), ...base });
      } });
      dolls.forEach((d) => fx.appendChild(d.el));
      if (has('letters')) { const w = word(run.id), px2 = Math.min(g.w / (w.length + 0.7), 74, g.h * 0.24); w.forEach((ch, i) => { const l = letter(ch, i, px2); fx.appendChild(l.el); letters.push({ ...l, i, n: w.length }); }); }
      const run2 = has('roller') && has('rewind') && !WAY.some(has), stripes = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3fd07a', '#3aa8ff', '#a06bff'];
      if (run2) paint.innerHTML = `<i style="left:-20px;width:${g.w * 2 + 40}px;top:-2%;height:104%;transform-origin:0 100%;background:repeating-linear-gradient(105deg, ${stripes.map((c, i) => `${c} ${(i * g.w * 0.161).toFixed(1)}px ${((i + 1) * g.w * 0.161).toFixed(1)}px`).join(', ')})"></i>`;
      else if (has('roller')) paint.innerHTML = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3fd07a', '#3aa8ff', '#a06bff'].map((c, i) => `<i style="top:${i * 16.7 - 0.5}%;background:${c}"></i>`).join('');
      if (has('rewind')) backwards(run.id, has('letters'));
      if (has('glue') && has('rewind')) dolls.forEach((d) => { if (d.half !== 'low') for (let i = 0; i < 6; i++) stick(d, i); });
      show = { run, run2, dolls, letters, start, end, p: 0, T: 3700 + (has('letters') ? 900 : 0) + (has('stamp') ? 500 : 0), hop: -1, junk: 0, smoke: 0, puffs: 0, pair: run.fx.length > 1 || run.wrong === 'blots', splat: false, was: null };
      rate = road ? 5 : 1;
      if (has('pump')) [0.1, 0.24, 0.38].forEach((at, i) => N(160 + i * 60, at * show.T / 1000, 0.3, 'sine', 0.26, 420 + i * 160));
      if (has('motor')) N(80, 0.2, 2.6, 'sawtooth', 0.06, 240);
      if (has('plane')) { N(420, 0.2, 1, 'sine', 0.1, 1100); N(1100, 1.4, 1.2, 'sine', 0.09, 380); }
      if (has('flip')) N(260, 0.35, 0.5, 'sine', 0.18, 900);
      if (has('scissors')) [0, 0.12].forEach((t) => N(1800, 0.4 + t, 0.06, 'square', 0.08));
      if (has('roller')) [262, 294, 330, 392, 440, 523].forEach((f, i) => N(f, 0.5 + i * 0.11, 0.3, 'triangle', 0.14));
      if (!WAY.some(has)) [392, 523, 392, 659, 523, 784, 659, 784].forEach((f, i) => N(f, 0.3 + i * 0.36, 0.16, 'square', 0.04));
    }
    function act(dt) {
      const s = show, run = s.run, has = (x) => run.fx.includes(x), G = { w: g.w, h: g.h, floor: g.floor, rows: [g.floor, ...g.ys.map((y) => g.Y(y) - 5).reverse()] };
      s.p += dt * rate / s.T;
      const p = Math.min(1, s.p);
      s.dolls.forEach((d) => {
        const q = clamp((p - d.lag) / (s.dolls.length > 2 && has('copy') ? 0.66 : 1)), o = path(q, run.fx, G, run.power), apart = has('scissors') ? ease((q - 0.12) / 0.1) * (1 - ease((q - 0.84) / 0.08)) : 0;
        o.size *= d.small;
        if (d.k) { if (o.walk || o.belt || (o.spin != null && has('glue'))) { o.x = g.w - o.x; o.face = -o.face; } else { Object.assign(o, path((q + 0.12) % 1, run.fx, G, run.power)); o.size *= d.small; } }
        if (d.half === 'top') { o.y -= apart * o.size * (0.12 + Math.abs(Math.sin(q * 26)) * 0.3) * (o.on ? -1 : 1); o.turn += apart * Math.sin(q * 18) * 26; if (o.walk) o.x = mix(o.x, g.w - o.x, apart * 0.85); } else if (d.half === 'low' && !o.walk) { const b = path(clamp(q - 0.08 * apart), run.fx, G, run.power); o.x = b.x; o.y = b.y; o.turn = b.turn; }
        const first = ease(q / 0.09), last = s.pair && !d.i ? 0 : ease((q - 0.92) / 0.08), small = g.doll;
        o.x = mix(mix(s.start.x, o.x, first), s.end.x, last); o.y = mix(mix(s.start.y, o.y, first), s.end.y, last); o.size = mix(mix(small * 0.8, o.size, first), small, last);
        o.turn = mix(0, o.turn, first) * (1 - last);
        d.el.style.opacity = (d.lag && (q <= 0 || q >= 1)) ? 0 : 1;
        d.now = o;
        place(d, o);
      });
      const me = s.dolls.find((d) => d.first), o = me.now, G2 = Math.min(g.w, g.h);
      look(o.x, o.y - o.size / 2);
      if (has('stamp') && o.hop > s.hop) { s.hop = o.hop; if (p > 0.05) { print2(o); shake(has('pump') ? 1.8 : 1); N(120, 0, 0.22, 'triangle', 0.32, 55); N(300, 0.05, 0.24, 'sine', 0.14, 700); } }
      if ((has('motor') || run.g) && (s.smoke += dt * rate) > 70) { s.smoke = 0; if (has('motor')) smoke(o.x, o.y, 12 + Math.random() * 14); if (run.g) sparkle(o.x + (Math.random() - 0.5) * o.size * 0.7, o.y - Math.random() * o.size * 0.8 * (o.on ? -1 : 1)); }
      if (has('glue') && has('rewind')) { if (s.junk < 6 && p > 0.14 + s.junk * 0.12) { const n = 5 - s.junk++; s.dolls.forEach((d) => { const x = d.inn.querySelectorAll('.press-junk')[n]; if (x) x.remove(); }); fling(n, o.x, o.y - o.size * 0.5, o.size * 0.4); N(200 + s.junk * 90, 0, 0.2, 'sine', 0.24, 900); shake(0.5); } }
      else if (has('glue') && s.junk < 6 && p > 0.12 + s.junk * 0.12) { s.dolls.filter((d) => d.half !== 'low').slice(0, 4).forEach((d) => stick(d, s.junk)); s.junk++; N(500 - s.junk * 30, 0, 0.12, 'sine', 0.22, 160); }
      if (has('pump')) { const n = [0.17, 0.31, 0.45].filter((x) => p > x).length; if (n > s.puffs) { s.puffs = n; shake(n * 0.6); } if (p > 0.84 && !s.raspberry) { s.raspberry = true; M.sounds.raspberry(); } }
      if (s.run2 && paint.firstElementChild) { const wide = g.w * 0.161 * 6 / Math.sin(105 * Math.PI / 180), up = ease(p / 0.12) * (1 - ease((p - 0.8) / 0.12)); paint.firstElementChild.style.transform = `translateX(${(-((p * s.T * 0.42) % wide)).toFixed(1)}px) scaleY(${up.toFixed(3)})`; }
      else if (has('roller')) [...paint.children].forEach((b, i) => { const a = ease((p - 0.12 - i * 0.03) / 0.16), z = ease((p - 0.66 - i * 0.03) / 0.14); b.style.transform = `scaleX(${a * (1 - z)})`; b.style.transformOrigin = z > 0 ? (i % 2 ? '0 50%' : '100% 50%') : (i % 2 ? '100% 50%' : '0 50%'); });
      s.letters.forEach((l) => {
        const q = clamp(p - 0.07 * (l.i + 1) * (6 / Math.max(6, l.n)) - 0.02), b = path(q, run.fx, G, run.power), row = ease((p - 0.6) / 0.1) * (1 - ease((p - 0.95) / 0.05)), hop = Math.max(0, Math.sin(clamp((p - (has('rewind') ? 0.68 : 0.72) - l.i * (has('rewind') ? 0.1 : 0.22) / l.n) / 0.07) * Math.PI));
        const way = has('rewind') ? mix(-1, 1, ease((p - 0.81) / 0.06)) : 1, x = g.w / 2 + (l.i - (l.n - 1) / 2) * l.px * 1.04 * way, y = g.h * 0.36 - hop * l.px * 0.6, birth = ease(q / 0.04);
        l.el.style.opacity = q > 0 && p < 0.99 ? 1 : 0;
        l.el.style.zIndex = '4';
        l.el.style.transform = `translate(${mix(b.x, x, row).toFixed(1)}px, ${mix(b.y, y, row).toFixed(1)}px) rotate(${(b.turn * (1 - row) + Math.sin(p * 40 + l.i) * 5).toFixed(1)}deg) scale(${(mix(0.6, 1, row) * birth * (way || 0.01)).toFixed(3)}, ${(mix(0.6, 1, row) * birth).toFixed(3)})`;
        if (hop > 0.5 && !l.sung) { l.sung = true; N(W.SCALE[l.i % 8], 0, 0.28, 'triangle', 0.18); if (l.i === l.n - 1) api.after(500, () => { if (!dead) M.speak(M.t(NAME[run.id]), M.lang); }); }
      });
      if (p >= 1 || (s.pair && p > 0.93)) { if (s.pair && rate < 3) splat(s); else finish(s); }
    }
    // One of the things that were stuck to it shoots out, right across the screen, and comes at her
    function fling(n, x, y, k) {
      const to = [[0.16, 0.22], [0.84, 0.16], [0.5, 0.3], [0.2, 0.5], [0.8, 0.46], [0.5, 0.12]][n], dx = to[0] * g.w - x, dy = to[1] * g.h - y;
      fade(add(JUNK[n], 'press-mark press-flung', `left:${x - k / 2}px;top:${y - k / 2}px;width:${k}px;height:${k}px`), [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) rotate(300deg) scale(2.1)`, offset: 0.42, easing: 'ease-in-out' }, { transform: `translate(${dx}px, ${dy - 10}px) rotate(330deg) scale(2.2)`, offset: 0.62, easing: 'ease-in' }, { transform: `translate(${dx * 1.1}px, ${g.h}px) rotate(560deg) scale(1.6)` }], 1500 / rate);
    }
    // Its print stays a while on whatever it has jumped on
    function print2(o) {
      const s = show, c = INKS[s.hop % 6], el = add(`<img alt="" src="${pic(s.run.id, { ink: c, ...(s.run.mix ? { mix: s.run.mix } : {}) })}">`, 'press-mark', `left:${o.x - o.size / 2}px;top:${o.y - o.size}px;width:${o.size}px;height:${o.size}px`, paint);
      fade(el, [{ opacity: 0.95, transform: 'scale(1.06)' }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }], 3600);
      drops(o.x, o.y, c, 6, 44);
    }
    // Two at work: it breaks out of the workshop, against the glass of the phone
    function splat(s) {
      show = null;
      const run = s.run, main = s.dolls.filter((d) => d.half !== 'low' || run.fx.includes('scissors')), some = main.filter((d) => d.i < 5), n = some.length, colors = run.fx.length ? run.fx.map((x) => COLOR[x]) : ['#7a5be0', '#ff6fb5', '#2ec4b6'], big = Math.min(g.w * 0.96, g.h * 0.86) * (n > 2 ? 0.56 : n > 1 ? 0.72 : 1);
      const spots = n === 1 ? [[0.5, 0.52]] : n === 2 ? (g.side ? [[0.3, 0.52], [0.7, 0.5]] : [[0.36, 0.34], [0.64, 0.7]]) : [[0.28, 0.28], [0.72, 0.4], [0.32, 0.62], [0.74, 0.78], [0.5, 0.5], [0.24, 0.86], [0.78, 0.16], [0.5, 0.14], [0.5, 0.86], [0.2, 0.46]];
      s.dolls.forEach((d) => { if (some.includes(d)) d.el.style.opacity = 1; else d.el.remove(); });
      s.letters.forEach((l) => l.el.remove());
      paint.querySelectorAll('i').forEach((x) => x.remove());
      show = { run, splat: true, s, some, big, spots, colors, p: 0, T: 3000, hit: [], dolls: some };
      glass.innerHTML = '';
      N(300, 0, 0.42, 'sine', 0.2, 1500);
    }
    function squash(dt) {
      const s = show;
      s.p += dt * rate / s.T;
      const p = Math.min(1, s.p), t = p * s.T;
      s.some.forEach((d, i) => {
        const at = 420 + i * 120, [sx, sy] = s.spots[i % s.spots.length], from = d.now, k = clamp(t / at), fly = k * k, X = sx * g.w, Y = sy * g.h + s.big * 0.5, upside = (from.on > 0.5) || (from.spin && s.run.fx.includes('flip'));
        const hit = t - at, slide = ease((hit - 750) / 900), down = ease((t - s.T * 0.78) / (s.T * 0.2));
        if (hit > 0 && !s.hit[i]) {
          s.hit[i] = true;
          N(90, 0, 0.3, 'triangle', 0.4, 45); N(1400, 0, 0.09, 'square', 0.05, 300); M.buzz(30); shake(1.6);
          if (d.first || i === s.some.length - 1) N(900, 0.75, 0.8, 'sine', 0.06, 420);
          [0, 1].forEach((j) => { const c = s.run.g ? ['#ffc21a', '#ffe27a'][j] : s.colors[(i + j) % s.colors.length], z = s.big * (0.62 + 0.3 * j), x = X + (j ? 0.3 : -0.34) * s.big, y = sy * g.h + (j ? -0.26 : 0.3) * s.big; fade(add(A.splat(c), 'press-blob', `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px`, glass), [{ transform: `scale(.2) rotate(${j * 80}deg)` }, { transform: `scale(1.08) rotate(${j * 80}deg)`, offset: 0.07 }, { transform: `scale(1) rotate(${j * 80}deg)`, offset: 0.1 }, { transform: `translateY(6%) scale(1, 1.08) rotate(${j * 80}deg)`, opacity: 1, offset: 0.72 }, { transform: `translateY(30%) scale(1, 1.2) rotate(${j * 80}deg)`, opacity: 0 }], 2500 / rate); });
          for (let j = 0; j < 5; j++) { const a = i + j * 1.26; drops(X + Math.cos(a) * s.big * 0.3, sy * g.h + Math.sin(a) * s.big * 0.3, s.colors[j % s.colors.length], 3, 60); }
          if (s.run.g) for (let j = 0; j < 12; j++) sparkle(Math.random() * g.w, Math.random() * g.h * 0.8);
        }
        const wob = hit > 0 && hit < 420 ? Math.sin(hit / 34) * 0.1 * (1 - hit / 420) : 0;
        const o = hit <= 0 ? { x: mix(from.x, X, fly), y: mix(from.y, Y, fly), turn: mix(from.turn || 0, (upside ? 180 : 0) + fly * 360, fly), size: mix(from.size, s.big, fly), face: from.face, spin: upside ? 0 : from.spin }
          : { x: X, y: Y + slide * g.h * 0.16, turn: (upside ? 180 : 0) + (i % 2 ? 7 : -7) * slide, size: s.big * (1 + wob), face: from.face, squash: 0.2 + wob, spin: 0 };
        if (upside) o.y -= s.big * fly * (hit > 0 ? 1 : 1);
        if (down && d.first) { o.x = mix(o.x, s.s.end.x, down); o.y = mix(o.y, s.s.end.y, down); o.size = mix(o.size, g.doll, down); o.turn = mix(o.turn, 360, down); o.squash *= 1 - down; } else if (down) { o.y += down * g.h; }
        place(d, o);
        if (d.first) look(o.x, o.y - o.size / 2);
      });
      if (p >= 1) finish(s.s);
    }
    function finish(s) {
      s.dolls.forEach((d) => d.el.remove()); s.letters.forEach((l) => l.el.remove());
      paint.querySelectorAll('i').forEach((x) => x.remove());
      show = null; rate = 1;
      if (s.run.wrong) blots(s.end.x); else if (s.run.id !== 'blot' || !crew.length || s.run.c) { join(s.run, s.end.x); drops(s.end.x, g.lane, '#fff', 5); N(420, 0, 0.2, 'sine', 0.16, 240); }
      after(s.run);
    }
    function after(run) {
      sheets.forEach(sheetUp);
      if (shop.ink >= FULL && !road) { spill(); return; }
      if (next) { const id = next; next = null; print(id === '*' ? '' : id); }
      if (run.fresh && shop.ink < FULL) busyT = 0;
    }
    // ---------- Nobody at work yet: what a press does when an octopus drives it alone ----------
    const BLOTS = ['#ff6fb5', '#2ec4b6', '#ff9f1c', '#3a9bff', '#7ddc8c', '#7a5be0'];
    // The blot has burst into little ones, and three of them stay
    function blots(x) {
      const from = Math.floor(Math.random() * 6);
      [0, 1, 2].forEach((i) => { const c = join({ id: 'blot', fx: [], mix: null, g: 0, power: 1, c: BLOTS[(from + i * 2 + (i % 2)) % 6] }, x); c.wait = 0; c.to = g.w * [0.16, 0.5, 0.84][i]; });
      drops(x, g.lane - 20, BLOTS[from], 9, 60); drops(x, g.lane - 20, BLOTS[(from + 3) % 6], 7, 40); N(700, 0, 0.12, 'sine', 0.2, 1300); M.sounds.giggle();
    }
    const oops = (run, T, step, end) => {                              // one of them: step(p) draws the moment p, 0…1
      show = { run, dolls: [], letters: [], p: 0 };
      const me = show;
      show.wrong = (dt) => { me.p += dt * rate / T; step(Math.min(1, me.p)); if (me.p >= 1) { glass.innerHTML = ''; show = null; rate = 1; end(); after(run); } };
    };
    // The paper will not stop coming out: all over the screen, somebody printed at every turn, and back in with a rude noise
    function paperOut(run) {
      const m = g.mouth, wide = Math.max(46, 60 * g.s), W2 = g.w, H = g.h, x0 = wide * 0.8, x1 = W2 - x0, rows = g.side ? 3 : 5, top = wide * 0.75, gap = (H - top - wide * 0.7) / (rows - 1), y = (i) => H - wide * 0.7 - i * gap, turn = gap / 2;
      const way = `M${m.x} ${m.y + 8} Q${m.x} ${y(0)} ${Math.max(m.x, x0) + wide} ${y(0)} ` + Array.from({ length: rows }, (_, i) => (i % 2 ? `H${x0 + turn * 0.6}` : `H${x1 - turn * 0.6}`) + (i < rows - 1 ? ` A${turn * 0.8} ${turn} 0 0 ${i % 2 ? 1 : 0} ${i % 2 ? x0 + turn * 0.6 : x1 - turn * 0.6} ${y(i + 1)}` : '')).join(' ');
      glass.innerHTML = `<svg viewBox="0 0 ${W2} ${H}" style="position:absolute;inset:0;width:100%;height:100%" fill="none" stroke-linejoin="round"><path d="${way}" stroke="${I}" stroke-width="${wide + 6}"/><path d="${way}" stroke="#fffdf4" stroke-width="${wide}"/><path d="${way}" stroke="#ff8fbd" stroke-width="${wide - 8}" stroke-opacity=".28"/><path d="${way}" stroke="#fffdf4" stroke-width="${wide - 14}"/></svg>`;
      const paths = [...glass.querySelectorAll('path')], len = paths[0].getTotalLength(), n = Math.floor(len / (wide * 1.35)), all = [];
      paths.forEach((p) => { p.style.strokeDasharray = `${len} ${len}`; p.style.strokeDashoffset = len; });
      for (let i = 0; i < n; i++) { const d = (i + 0.6) / n * len, q = paths[0].getPointAtLength(d), el = add(`<img alt="" src="${pic('blot', { c: BLOTS[i % 6] })}" style="display:block;width:100%">`, 'press-mark', `left:${q.x - wide * 0.45}px;top:${q.y - wide * 0.45}px;width:${wide * 0.9}px;transform:scale(0)`, glass); all.push({ el, d, x: q.x, y: q.y, on: 0 }); }
      const back2 = 0.8; let rude = false;
      oops(run, 4300, (p) => {
        const out = p < back2 ? ease(p / 0.62) : 1 - ((p - back2) / (1 - back2)) ** 2, L2 = len * clamp(out);
        paths.forEach((q) => { q.style.strokeDashoffset = len - L2; });
        const tip = paths[0].getPointAtLength(L2); look(tip.x, tip.y);
        all.forEach((b, i) => { const k = L2 > b.d + wide * 0.4 ? 1 : 0; if (k && !b.on) { N(W.SCALE[i % 8], 0, 0.16, 'triangle', 0.13); } b.on = k; b.el.style.transform = `scale(${k}) rotate(${(Math.sin(p * 60 + i * 1.7) * 13).toFixed(1)}deg)`; b.el.style.transition = 'scale .1s'; });
        if (p > back2 && !rude) { rude = true; M.sounds.raspberry(); shake(1); W.make('dance', tinta.firstElementChild, true); }
      }, () => { drops(m.x, m.y + 20, '#fff', 9, 50); blots(m.x); });
    }
    // Tinta sneezes: it is all black, eyes open in the dark one after the other, and one of them finds the switch
    function darkOut(run) {
      const r = tinta.getBoundingClientRect(), s = stage.getBoundingClientRect(), cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height * 0.55, far2 = Math.hypot(Math.max(cx, g.w - cx), Math.max(cy, g.h - cy)) * 2.2;
      const hole = add('', 'press-puff', `left:${cx - far2 / 2}px;top:${cy - far2 / 2}px;width:${far2}px;height:${far2}px;background:#241a4d;transform:scale(0)`, glass), k = Math.min(g.w, g.h);
      const spots = (g.side ? [[0.14, 0.3, 0.2], [0.36, 0.7, 0.26], [0.55, 0.24, 0.17], [0.78, 0.62, 0.28], [0.9, 0.2, 0.15], [0.12, 0.8, 0.15]] : [[0.27, 0.2, 0.24], [0.74, 0.33, 0.3], [0.3, 0.52, 0.34], [0.8, 0.6, 0.18], [0.62, 0.8, 0.26], [0.18, 0.78, 0.17], [0.62, 0.12, 0.15]]).map(([x, y, z], i) => {
        const w = z * k * 1.25, el = add(`<svg viewBox="0 0 100 50"><g>${[25, 75].map((a) => `<ellipse cx="${a}" cy="25" rx="20" ry="22" fill="#fff"/><circle class="pu" cx="${a}" cy="27" r="10" fill="#241a4d"/>`).join('')}</g></svg>`, 'press-mark', `left:${x * g.w - w / 2}px;top:${y * g.h - w / 4}px;width:${w}px;transform:scaleY(0)`, glass);
        return { el, at: 0.17 + i * 0.055, x: x * g.w, y: y * g.h, w, i };
      });
      M.sounds.raspberry(); W.make('hop', tinta.firstElementChild, true); shake(1.4);
      let on2 = false;
      oops(run, 4200, (p) => {
        const wide = ease(p / 0.12) * (1 - ease((p - 0.82) / 0.16));
        hole.style.transform = `scale(${wide.toFixed(3)})`;
        spots.forEach((e) => {
          const open = ease((p - e.at) / 0.035) * (1 - ease((p - 0.8) / 0.03)), wink = Math.sin(p * 40 + e.i * 2) > 0.95 ? 0.1 : 1, a = p < 0.62 ? Math.sin(p * 16 + e.i) * 2.4 : Math.atan2(cy - e.y, cx - e.x), far3 = p < 0.62 ? 6 : 9;
          if (open > 0.4 && !e.on) { e.on = true; N(500 + e.i * 90, 0, 0.13, 'sine', 0.2, 900 + e.i * 90); }
          e.el.style.transform = `scale(1, ${(open * wink).toFixed(2)})`;
          e.el.querySelectorAll('.pu').forEach((q) => { q.style.transform = `translate(${(Math.cos(a) * far3).toFixed(1)}px, ${(Math.sin(a) * far3).toFixed(1)}px)`; });
        });
        if (p > 0.82 && !on2) { on2 = true; chord(); M.sounds.giggle(); }
      }, () => blots(cx));
    }
    // The press is full: a wave of ink through the workshop, everybody floats, and when it is gone the walls are another colour
    function spill() {
      flood = true;
      shop.ink = 0; shop.wall = (shop.wall + 1) % LOOKS.length;
      keep();
      const c = LOOKS[shop.wall];
      if (calm) { back(); flood = false; api.say(T.full, tinta); return; }
      [0, 1, 2, 3, 4, 5, 6].forEach((i) => N(130 + i * 45, i * 0.16, 0.34, 'sine', 0.18, 300 + i * 70));
      box.classList.add('press-run');
      const wave = document.createElement('div');
      wave.className = 'press-wave';
      wave.innerHTML = `<svg viewBox="0 0 480 600" preserveAspectRatio="none"><path d="M0 34 ${Array.from({ length: 6 }, () => 'q20 -30 40 0 t40 0').join(' ')} V600 H0 z" fill="${c.frame}" stroke="${I}" stroke-width="6"/><path d="M0 62 ${Array.from({ length: 6 }, () => 'q20 -22 40 0 t40 0').join(' ')} V600 H0 z" fill="${c.wall}" opacity=".35"/></svg>`;
      box.appendChild(wave);
      const surf = wave.animate([{ transform: 'translate(0, 80%)' }, { transform: 'translate(-6%, 30%)', offset: 0.18 }, { transform: 'translate(4%, -5%)', offset: 0.38 }, { transform: 'translate(-4%, -5%)', offset: 0.56 }, { transform: 'translate(3%, 105%)' }], { duration: 4300, easing: 'ease-in-out', fill: 'both' });
      Object.values(seats).forEach((el, i) => el.animate([0, 0, -26, 4, -14, 0, 0].map((y, j) => ({ transform: `translate(-50%, -100%) translateY(${y}px) rotate(${j % 2 ? 9 : -9}deg)` })).map((x, j) => (j === 0 || j === 6 ? { transform: 'translate(-50%, -100%)' } : x)), { duration: 2600, delay: 300 + i * 40, easing: 'ease-in-out' }));
      const up = -g.h * 0.6;
      crew.forEach((x, i) => { [x.d, ...x.tail].forEach((d) => [...d.el.children].forEach((part) => part.animate([{ transform: 'none' }, { transform: `translateY(${up}px) rotate(-14deg)`, offset: 0.4 }, { transform: `translateY(${up}px) rotate(14deg)`, offset: 0.56 }, { transform: 'none' }], { duration: 4300, delay: i * 90, easing: 'ease-in-out' }))); });
      floor.style.zIndex = '66';
      api.after(2050, back);
      surf.onfinish = () => { wave.remove(); floor.style.zIndex = ''; box.classList.remove('press-run'); flood = false; if (dead) return; api.say(T.full, tinta); chord(); if (next) { const id = next; next = null; print(id === '*' ? '' : id); } };
    }
    const chord = () => [523, 659, 784, 1047].forEach((f, i) => N(f, i * 0.07, 0.8, 'triangle', 0.14));

    // ---------- Her hands ----------
    const light = () => HELPERS.forEach((id) => seats[id].classList.toggle('on', on().includes(id)));
    HELPERS.forEach((id) => btn(id).addEventListener('click', (e) => {
      if (!api.levels[id] || btn(id).classList.contains('w-away')) return;
      api.used(e);
      shop.on = tapped(on(), id);
      keep(); light();
      print();
    }));
    const stickEl = () => lever.querySelector('.press-stick');
    let held = null, pulledAt = 0;
    const down = (k) => { const s = stickEl(); if (s) s.style.transform = k ? `translateY(${(k * 40).toFixed(1)}px)` : ''; };
    function pullLever() {
      if (Date.now() - pulledAt < 250) return;
      pulledAt = Date.now();
      down(1); N(180, 0, 0.12, 'square', 0.08, 90); M.buzz(14);
      api.after(260, () => down(0));
      W.make('hop', tinta.firstElementChild, true);
      print();
    }
    lever.addEventListener('pointerdown', (e) => { held = { y: e.clientY, k: 0 }; });
    const pulling = (e) => { if (!held) return; held.k = clamp((e.clientY - held.y) / 34); stickEl().style.transition = 'none'; down(held.k); };
    const release = () => { if (!held) return; const k = held.k; held = null; stickEl().style.transition = ''; if (k > 0.6) pullLever(); else down(0); };
    window.addEventListener('pointermove', pulling); window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
    lever.addEventListener('click', pullLever);
    tinta.addEventListener('click', () => {
      const r = tinta.getBoundingClientRect(), s = stage.getBoundingClientRect(), x = r.left - s.left + r.width / 2, y = r.top - s.top + r.height * 0.3;
      M.sounds.giggle(); W.make('dance', tinta.firstElementChild, true);
      INKS.slice(0, 4).forEach((c, i) => api.after(i * 130, () => drops(x, y, c, 8, 40 + i * 14)));
      busyT = 0;
    });
    // A finger on the lever until she has pulled it, and again after a while of doing nothing
    let handEl = null;
    function hand(el) { if (handEl) handEl.remove(); handEl = null; if (!el) return; const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); handEl = add('👆', 'press-hand', `left:${r.left - s.left + r.width / 2}px;top:${r.top - s.top + r.height * 0.45}px`, box); }

    // One finger at a time: while the lever's is up, the one on ▶️ waits (it may be put there later than ours: a mark on the stage, not on it)
    const alone = (on) => stage.toggleAttribute('data-lever', on);
    let whose = 0;
    if (nobody()) api.every(3600, () => {
      whose = nobody() ? 1 - whose : 0;
      if (ready2 && !road && !show && nobody()) hand(whose ? null : lever);
      alone(nobody() && !whose);
    });

    // ---------- One clock for all of it ----------
    let last = 0, raf = 0, puffAt = 0;
    function tick(now) {
      if (dead) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(60, now - (last || now));
      last = now;
      if (document.hidden) return;
      if (road) roll(dt);
      if (show) { if (show.wrong) show.wrong(dt); else if (show.splat) squash(dt); else act(dt); }
      stroll(dt);
      if (!pull && sheets.length) { off -= dt * 0.006; hang(); }
      if (!road && !show && !flood) { busyT += dt; if (busyT > 14000 && !handEl && !nobody()) hand(lever); }
      if ((puffAt += dt) > (road ? 240 : 4200)) { puffAt = 0; const x = g.X(g.right - 40), y = g.Y(g.top) - 4; smoke(x, y, 16); if (road) smoke(g.X(g.left + 40), y, 14); }
    }

    // ---------- It comes to life when the drawings of the game are here ----------
    const bring = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = W.BASE + src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    lever.innerHTML = LEVER;
    g = measure();
    let ready2 = false;
    HELPERS.forEach((id, i) => { const [x, y] = seatAt(i); seats[id].style.cssText = `left:${x}px;top:${y - 4 * g.s}px;width:${g.pw}px`; });
    back(); light();
    const loaded = (window.PressArt ? Promise.resolve() : bring('games/press/press-art.js')).then(() => (window.PressCast ? null : bring('games/press/press-cast.js'))).then(() => {
      if (dead) return;
      A = window.PressArt; Cast = window.PressCast;
      tinta.innerHTML = A.tinta();
      tinta.dataset.wears = books.length > 9 ? 4 : books.length > 5 ? 3 : books.length > 2 ? 2 : 1;
      ready2 = true;
      layout();
      shop.out.slice(-room()).forEach((x, i, l) => join({ ...x, power: levelOf(x.fx) }, g.w * (i + 0.6) / l.length * 0.9));
      if (!crew.length && books.length) join({ id: books[books.length - 1], fx: [], mix: null, g: 0, power: 1 }, g.w * 0.5);
      sheets.forEach(sheetUp);
      stroll(16);
      if (!calm) raf = requestAnimationFrame(tick); else still();
      if (nobody() || !Object.keys(shop.seen).length) { hand(lever); alone(nobody()); }
      if (!window.PRESS_BOOKS) bring('games/press/press-data.js').catch(() => {});
      if (early) print(early === '*' ? '' : early);
    }).catch((e) => console.error(e));
    let sizes = '';
    const resized = () => { if (!ready2 || dead) return; const k = `${stage.clientWidth}x${stage.clientHeight}`; if (k === sizes || !stage.clientWidth) return; const first = !sizes; sizes = k; if (first) return; if (show) { show.dolls.forEach((d) => d.el.remove()); (show.s || show).letters.forEach((l) => l.el.remove()); (show.s || show).dolls.forEach((d) => d.el.remove()); show = null; paint.innerHTML = glass.innerHTML = ''; } layout(); crew.forEach((c) => { c.x = c.to = clamp(c.x, 40, g.w - 40); }); stroll(16); };
    const watch = new ResizeObserver(resized);
    watch.observe(stage);

    return {
      arrive(id) {
        api.paint(btn(id));
        shop.on = [...on().filter((x) => x !== id), id].slice(-2);     // the newcomer goes to work at once
        keep(); light();
        api.after(3200, () => { if (!road && !show && ready2) hand(lever); });
        return btn(id);
      },
      destroy() { dead = true; Object.values(baked).forEach((u) => u && URL.revokeObjectURL(u)); cancelAnimationFrame(raf); watch.disconnect(); [['pointermove', drag], ['pointerup', drop], ['pointercancel', drop], ['pointermove', pulling], ['pointerup', release], ['pointercancel', release]].forEach(([k, f]) => window.removeEventListener(k, f)); },
      loaded,
    };
  }
  W.mount('press', mount);
})();
