// The scene of animals, El refugi: brought when she goes in (docs/WORLD.md, "Two files"). Its animals and its house are in animals.js.
// A piece of island cut from side to side. She pulls the land up and pushes it down with her finger, and it is always the same sand: what
// she digs here rises there. The height makes the place (rock, wood, meadow, beach, shallows, deep sea) and every animal looks for its own:
// with no place it waits (on a raft, in a bubble of water) and thinks of what it wants; at home it has babies and changes the land.
// A mountain pulled up to the sky bursts, and throws everybody up. No marks, nothing to win.
//   rules (own.rules)  the land as sixty-one heights (-1 the bottom, 0 the sea, 1 the sky) and who has its place where, with no drawing:
//                      scripts/test.mjs proves that the sand is never lost and that there is a land with all twelve at home
//   POWER              what each animal does when she taps it; what it does by living there is in paint()
//   frame()            the one clock. It rests under a card or a parcel, and in the background
// Saved with the island: land (the heights, in hundredths), pulled (the finger has been shown).
(function () {
  const M = window.Mellis, W = M.world, own = W.def('animals').own;
  const L = (ca, es, en) => ({ ca, es, en });
  const { ART, INK, flower } = own;
  const T = {
    pull: L('Estira la terra amb el dit!', '¡Estira la tierra con el dedo!', 'Pull the land with your finger!'),
    full: L('Tots tenen casa! Quin refugi!', '¡Todos tienen casa! ¡Qué refugio!', 'Everybody has a home! What a great refuge!'),
  };

  // ---------- The rules: the land and its places ----------
  const N = 61, IDS = ['tortuga', 'dofi', 'flamenc', 'ferreret', 'trencapinyons', 'careta', 'ratpenat', 'cavallet', 'sargantana', 'virot', 'anfos', 'voltor'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  // the first land: a mountain, a meadow, a beach, shallows and the sea
  const START = (() => {
    const at = [[0, 0.2], [0.07, 0.36], [0.17, 0.6], [0.22, 0.66], [0.28, 0.52], [0.36, 0.24], [0.46, 0.15], [0.54, 0.05], [0.58, -0.02], [0.63, -0.24], [0.7, -0.3], [0.77, -0.56], [0.88, -0.66], [1, -0.46]];
    return Array.from({ length: N }, (_, i) => { const x = i / (N - 1), k = Math.max(1, at.findIndex(([a]) => a >= x)), [a, b] = [at[k - 1], at[k]], t = (x - a[0]) / (b[0] - a[0]); return mix(a[1], b[1], t * t * (3 - 2 * t)); });
  })();
  // her finger takes the land at column `ic` to the height `to`, a step at a time; the sand it needs comes from the rest, first from beside it
  function pull(H, ic, to, step = 0.35) {
    const d = clamp((to - H[ic]) * step, -0.09, 0.09), wide = 3.6 + 3.4 * Math.abs(H[ic]), near = [];
    let more = 0;
    for (let j = 0; j < N; j++) { const q = (j - ic) / wide, w = Math.exp(-q * q), was = H[j]; H[j] = clamp(was + d * w, -1, 1); more += H[j] - was; near[j] = (1 - w) * (0.25 + Math.exp(-(((j - ic) / (wide * 3.2)) ** 2))); }
    for (let k = 0; k < 4 && Math.abs(more) > 1e-6; k++) {
      const room = H.map((h, j) => near[j] * (more > 0 ? h + 1 : 1 - h)), all = room.reduce((a, b) => a + b, 0) || 1;
      let left = more;
      for (let j = 0; j < N; j++) { const was = H[j]; H[j] = clamp(was - more * room[j] / all, -1, 1); left -= was - H[j]; }
      more = left;
    }
    return H;
  }
  // too steep a wall slides down a little
  function settle(H, k = 0.05) { for (let i = 1; i < N; i++) { const d = H[i] - H[i - 1], over = Math.abs(d) - 0.13; if (over > 0) { const m = Math.sign(d) * over * k * 4; H[i] -= m; H[i - 1] += m; } } return H; }
  // what there is: each stretch of land and of water, [from, to, its highest (or its deepest)]
  function parts(H) {
    const out = { land: [], sea: [], of: [] };
    for (let i = 0, a = 0; i <= N; i++) if (i === N || (H[i] > 0) !== (H[a] > 0)) { const dry = H[a] > 0, run = [a, i - 1, dry ? Math.max(...H.slice(a, i)) : Math.min(...H.slice(a, i))]; for (let j = a; j < i; j++) out.of[j] = run; (dry ? out.land : out.sea).push(run); a = i; }
    return out;
  }
  // how good column i is for each one: under 0, it is not its place. Then where it stands there
  const slope = (H, i) => Math.abs(H[Math.min(N - 1, i + 2)] - H[Math.max(0, i - 2)]);
  const HOME = {
    tortuga: ['ground', (H, i) => (H[i] > 0.07 && H[i] < 0.42 ? 1 - slope(H, i) * 1.6 : -1)],
    dofi: ['surface', (H, i, P) => (H[i] < -0.2 && P.of[i][1] - P.of[i][0] >= 17 ? 1 - Math.abs(i - (P.of[i][0] + P.of[i][1]) / 2) / 30 : -1)],
    flamenc: ['bed', (H, i, P) => (H[i] < -0.05 && H[i] > -0.42 && P.of[i][1] - P.of[i][0] >= 4 ? 1 - Math.abs(H[i] + 0.2) : -1)],
    ferreret: ['ground', (H, i) => (H[i] > 0.5 ? 0.4 + H[i] * 0.6 : -1)],
    trencapinyons: ['tree', (H, i) => (H[i] > 0.13 && H[i] < 0.62 ? 1 - slope(H, i) : -1)],
    careta: ['ground', (H, i, P) => (H[i] > -0.03 && H[i] < 0.11 && slope(H, i) < 0.34 && P.sea.some(([a, b]) => b - a > 5 && Math.min(Math.abs(a - i), Math.abs(b - i)) < 7) ? 1 : -1)],
    ratpenat: ['cave', (H, i) => (i > 3 && i < N - 4 && Math.min(H[i - 4], H[i + 4]) > 0.36 && H[i] > 0.42 ? 0.6 + H[i] * 0.4 : -1)],
    cavallet: ['bed', (H, i, P) => (H[i] < -0.4 && P.of[i][1] - P.of[i][0] >= 7 ? 1 : -1)],
    sargantana: ['ground', (H, i, P) => { const [a, b] = P.of[i]; return H[i] > 0.05 && a > 0 && b < N - 1 && b - a <= 17 && b - a >= 3 ? 0.6 + H[i] : -1; }],
    virot: ['ground', (H, i) => { const side = (d) => { for (let k = 1; k <= 6; k++) { const h = H[clamp(i + d * k, 0, N - 1)]; if (h < 0) return H[i] - h; } return 0; }; return H[i] > 0.22 && Math.max(side(1), side(-1)) > 0.36 ? 1 : -1; }],
    anfos: ['bed', (H, i) => (H[i] < -0.8 ? 1 : -1)],
    voltor: ['ground', (H, i) => (H[i] > 0.76 ? H[i] : -1)],
  };
  const homeless = (H) => { const P = parts(H); return IDS.filter((id) => !H.some((_, i) => HOME[id][1](H, i, P) >= 0)); };
  own.rules = { N, IDS, START, pull, settle, parts, HOME, homeless };

  // ---------- Drawings ----------
  const st = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${body}</svg>`;
  const PIC = {
    pine: svg(60, 84, `<path d="M26 82 L28 46 H34 L36 82 Z" fill="#a5683a" ${st(3)}/><path d="M8 48 Q-2 40 6 30 Q2 18 16 16 Q20 2 32 4 Q46 2 46 16 Q60 18 55 32 Q62 44 48 49 Q30 56 8 48 Z" fill="#4f9f4a" ${st(3.2)}/><path d="M13 28 q5 -7 12 -6 M26 14 q6 -4 12 0 M34 32 q6 -5 12 -1 M18 42 q6 -4 11 -1" fill="none" stroke="#9ad672" stroke-width="3" stroke-linecap="round"/>`),
    bush: svg(50, 34, `<path d="M5 32 Q-2 18 12 14 Q18 1 30 7 Q44 4 45 18 Q51 28 44 32 Z" fill="#6cb653" ${st(2.8)}/><path d="M13 20 q4 -5 9 -4 M28 14 q5 -3 9 1" fill="none" stroke="#b4e58a" stroke-width="2.6" stroke-linecap="round"/>`),
    pink: svg(24, 40, `<path d="M12 39 V18 M12 32 q-6 -1 -8 -6" fill="none" stroke="#4d8f3f" stroke-width="3" stroke-linecap="round"/>${flower(12, 13, 6, '#ff8fc4')}`),
    white: svg(24, 40, `<path d="M12 39 V18 M12 31 q6 -1 8 -6" fill="none" stroke="#4d8f3f" stroke-width="3" stroke-linecap="round"/>${flower(12, 13, 6, '#fff')}`),
    blue: svg(24, 40, `<path d="M12 39 V18 M12 32 q-6 -1 -8 -6" fill="none" stroke="#4d8f3f" stroke-width="3" stroke-linecap="round"/>${flower(12, 13, 6, '#b8a1ff')}`),
    yellow: svg(24, 40, `<path d="M12 39 V18 M12 31 q6 -1 8 -6" fill="none" stroke="#4d8f3f" stroke-width="3" stroke-linecap="round"/>${flower(12, 13, 6.4, '#ffe14d', '#ff9f1c')}`),
    lily: svg(34, 40, `<path d="M16 39 Q15 24 17 14 M16 39 Q8 30 5 18 M17 39 Q26 30 30 20" fill="none" stroke="#6fa08a" stroke-width="3.4" stroke-linecap="round"/><path d="M17 16 L8 10 L14 9 L13 1 L18 7 L24 2 L23 9 L29 11 Z" fill="#fff" ${st(2)}/><circle cx="18" cy="10" r="2.4" fill="#ffd23f"/>`),
    stone: svg(44, 30, `<path d="M3 28 Q2 12 14 9 Q24 0 34 9 Q44 14 41 28 Z" fill="#aab3c3" ${st(2.8)}/><path d="M12 15 q5 -5 11 -4" fill="none" stroke="#e3e8f0" stroke-width="3" stroke-linecap="round"/>`),
    cloud: svg(110, 60, `<path d="M18 52 Q2 50 5 36 Q8 24 22 27 Q26 6 48 8 Q66 8 70 22 Q84 14 95 26 Q110 32 104 45 Q100 53 88 52 Z" fill="#fff" ${st(3)}/><circle cx="44" cy="34" r="3.6" fill="${INK}"/><circle cx="66" cy="34" r="3.6" fill="${INK}"/><path d="M50 41 q5 5 10 0" fill="none" ${st(2.6)}/><ellipse cx="36" cy="41" rx="5" ry="3" fill="#ffb0c8"/><ellipse cx="74" cy="41" rx="5" ry="3" fill="#ffb0c8"/>`),
    bat: svg(60, 34, `<path d="M28 12 Q16 -2 2 6 Q8 14 4 26 Q14 20 18 30 Q24 24 30 32 Q36 24 42 30 Q46 20 56 26 Q52 14 58 6 Q44 -2 32 12 L34 4 L30 8 L26 4 Z" fill="#6d4a86" ${st(2.6)}/><circle cx="27" cy="17" r="2.2" fill="#ffe27a"/><circle cx="33" cy="17" r="2.2" fill="#ffe27a"/>`),
    bird: svg(80, 44, `<path d="M36 22 Q20 0 4 6 Q14 14 24 26 Z M42 22 Q56 0 74 4 Q62 14 52 26 Z" fill="#ff6f9f" ${st(2.6)}/><path d="M6 32 L22 28 Q38 20 54 26 Q64 28 74 22 Q78 28 72 30 Q60 36 48 36 Q26 38 6 32 Z" fill="#ff9dbf" ${st(2.6)}/>`),
    little: svg(50, 40, `<path d="M10 24 Q0 12 3 8 Q14 8 18 18 Z M36 24 Q48 14 47 8 Q38 8 32 18 Z M14 32 l-6 6 h9 M34 32 l7 6 h-9" fill="#7fa4bf" ${st(2.6)}/><ellipse cx="25" cy="24" rx="14" ry="12" fill="#5d86a5" ${st(2.8)}/><path d="M25 14 v20 M14 24 h22" stroke="#89b3cf" stroke-width="2.4"/><circle cx="25" cy="8" r="7.6" fill="#a9c8de" ${st(2.6)}/><circle cx="22" cy="7" r="1.7" fill="${INK}"/><circle cx="28" cy="7" r="1.7" fill="${INK}"/>`),
    leaf: svg(60, 40, `<path d="M3 26 Q4 4 30 4 Q56 4 57 26 Q44 18 30 25 Q16 18 3 26 Z" fill="#8fd64f" ${st(2.8)}/><path d="M30 6 V24 M30 12 l-12 6 M30 12 l12 6" fill="none" stroke="#4f9f4a" stroke-width="2.4" stroke-linecap="round"/>`),
    cone: svg(24, 30, `<path d="M12 2 Q24 10 21 20 Q18 29 12 29 Q6 29 3 20 Q0 10 12 2 Z" fill="#b0763f" ${st(2.4)}/><path d="M5 14 l7 5 7 -5 M4 21 l8 4 8 -4" fill="none" ${st(1.8)}/>`),
    crystal: svg(40, 34, `<path d="M4 33 L9 14 L15 9 L19 33 Z" fill="#9b7bff" ${st(2.2)}/><path d="M15 33 L20 4 L27 1 L30 33 Z" fill="#6fe3ff" ${st(2.2)}/><path d="M27 33 L31 16 L37 14 L37 33 Z" fill="#ff8fd0" ${st(2.2)}/><path d="M21 9 V27 M10 18 V29" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),
    hide: svg(96, 96, `<path d="M26 94 V56 M70 94 V56 M26 88 L70 62 M26 62 L70 88" fill="none" ${st(5)}/><path d="M26 94 V56 M70 94 V56" stroke="#c98a4b" stroke-width="2"/><path d="M14 58 V30 H82 V58 Z" fill="#d99a5b" ${st(3.4)}/><path d="M14 44 h68" stroke="#b97a42" stroke-width="2.4"/><path d="M6 32 L48 6 L90 32 Z" fill="#e5533b" ${st(3.4)}/><rect x="24" y="35" width="48" height="13" rx="3" fill="${INK}"/><circle cx="36" cy="41.5" r="3" fill="#fff"/><circle cx="44" cy="41.5" r="3" fill="#fff"/><circle cx="56" cy="41.5" r="3" fill="#fff"/><circle cx="64" cy="41.5" r="3" fill="#fff"/>`),
    hand: svg(44, 56, `<path d="M15 54 Q4 42 4 32 Q6 27 12 32 L15 35 V8 Q15 3 19.5 3 Q24 3 24 8 V24 Q38 25 40 31 Q42 44 34 54 Z" fill="#ffe0c2" ${st(3)}/><path d="M24 25 v8 M31 27 v7" ${st(2.2)} fill="none"/>`),
  };
  // what an animal with no place thinks of: the land it wants, as she would make it
  const WISH = {
    tortuga: ['#8bcf62', 'M0 34 Q16 24 28 26 Q42 28 52 22 V46 H0 Z'], dofi: ['#e9cd92', 'M0 28 Q4 44 26 45 Q48 44 52 28 V46 H0 Z'], flamenc: ['#e9cd92', 'M0 24 L10 34 H42 L52 24 V46 H0 Z', '#ff9dc4'],
    ferreret: ['#aab3c3', 'M0 46 L16 24 L26 8 L36 24 L52 46 Z'], trencapinyons: ['#5fae4b', 'M0 46 Q8 18 26 16 Q44 18 52 46 Z'], careta: ['#f3dca6', 'M0 20 Q20 24 32 32 Q42 38 52 40 V46 H0 Z'],
    ratpenat: ['#aab3c3', 'M0 46 Q6 8 26 8 Q46 8 52 46 H36 Q36 28 26 28 Q16 28 16 46 Z'], cavallet: ['#e9cd92', 'M0 24 Q4 42 26 43 Q48 42 52 24 V46 H0 Z'], sargantana: ['#e0c98f', 'M14 46 Q17 22 26 20 Q36 22 39 46 Z'],
    virot: ['#aab3c3', 'M0 46 V12 Q14 8 24 12 L27 46 Z'], anfos: ['#c9a86a', 'M0 14 H14 Q18 44 26 44 Q34 44 38 14 H52 V46 H0 Z'], voltor: ['#aab3c3', 'M8 46 L20 18 L26 1 L32 18 L44 46 Z'],
  };
  const wishSvg = (id) => { const [c, d, w = '#6fc8ee'] = WISH[id]; return `<svg viewBox="-9 -7 69 60"><path d="M2 50 Q-9 46 -5 34 Q-10 18 4 12 Q8 -4 26 -4 Q44 -5 49 10 Q61 16 57 32 Q61 46 48 50 Z" fill="#fff" ${st(3)}/><svg x="5" y="4" width="42" height="40" viewBox="0 0 52 46"><rect y="27" width="52" height="19" fill="${w}"/><path d="${d}" fill="${c}" ${st(2.6)}/>${id === 'trencapinyons' ? `<path d="M16 20 v-7 M26 17 v-8 M36 20 v-7" ${st(6)}/>` : ''}</svg></svg>`; };

  const css = `
  .animals-w { position: absolute; inset: 0; overflow: hidden; overflow: clip; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; cursor: grab; }
  .animals-w canvas { position: absolute; left: 0; top: 0; pointer-events: none; } .animals-front { z-index: 128; }
  .animals-at { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); margin: calc(var(--s) * -1) 0 0 calc(var(--s) / -2); z-index: 20; will-change: transform; pointer-events: none; }
  .animals-at.held, .animals-at.air { z-index: 126; } .animals-at.cave { z-index: 12; }
  .animals-at .animals-p { position: absolute; inset: 0; padding: 0; border: 0; background: none; display: grid; align-items: end; width: 100%; height: 100%; touch-action: none; pointer-events: auto; cursor: grab; }
  .animals-turn { position: absolute; inset: 0; transform-origin: 50% 60%; }
  .animals-raft { position: absolute; left: -8%; right: -8%; bottom: -12%; height: 20%; opacity: 0; transition: opacity .3s; pointer-events: none; } .animals-raft svg { display: block; width: 100%; height: 100%; } .raft .animals-raft { opacity: 1; }
  .animals-bub { position: absolute; inset: -14% -14% -10%; border-radius: 50%; border: 3px solid #fff; background: radial-gradient(circle at 34% 28%, rgba(255, 255, 255, .85) 0 7%, transparent 9%), linear-gradient(rgba(160, 225, 250, .25) 30%, rgba(70, 170, 225, .62) 34%); box-shadow: 0 0 0 2px rgba(58, 58, 92, .5); opacity: 0; transition: opacity .3s; pointer-events: none; z-index: -1; } .bubble .animals-bub { opacity: 1; }
  .animals-wish, .animals-dot { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 127; } .animals-wish { width: var(--s); transition: opacity .2s; opacity: 0; } .animals-wish.on { opacity: 1; } .animals-wish svg { display: block; width: 100%; overflow: visible; }
  .animals-wish > i { display: block; transform: scale(0); transition: transform .28s cubic-bezier(.3, 1.6, .6, 1); } .animals-wish.on > i { transform: none; } .animals-dot { width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; border: 2px solid ${INK}; opacity: 0; } .animals-dot.on { opacity: 1; } .animals-wish + .animals-dot, .animals-wish + .animals-dot + .animals-dot { width: 7px; height: 7px; margin: -4px 0 0 -4px; }
  .animals-leaf { position: absolute; left: -12%; right: -12%; bottom: 84%; transform: scale(0); transition: transform .25s; pointer-events: none; } .chute .animals-leaf { transform: none; } .animals-leaf svg { display: block; width: 100%; height: auto; }
  .animals-hand { position: absolute; left: 0; top: 0; width: 44px; z-index: 129; pointer-events: none; } .animals-hand svg { display: block; width: 100%; height: auto; }
  .animals-shake { animation: animals-shake .12s linear infinite alternate; } @keyframes animals-shake { from { transform: translate(-2.5px, 1px); } to { transform: translate(2.5px, -1.5px); } }`;

  // ---------- The scene ----------
  function mount(stage, api) {
    const calm = api.calm, dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = document.createElement('div'); box.className = 'animals-w'; box.dataset.at = 'rest';
    box.innerHTML = `<style>${css}</style><canvas class="animals-back"></canvas><canvas class="animals-front"></canvas>`;
    stage.appendChild(box);
    const back = box.querySelector('.animals-back'), front = box.querySelector('.animals-front'), c = back.getContext('2d'), f = front.getContext('2d');
    const saved = api.get('land', null), good = Array.isArray(saved) && saved.length === N && saved.every((v) => Number.isFinite(v) && Math.abs(v) <= 100);
    const H = good ? saved.map((v) => v / 100) : START.slice();
    const grow = new Float32Array(N), wet = new Float32Array(N), rnd = Array.from({ length: N * 3 }, (_, i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); });
    const N1 = (fq, at, dur, type, vol, to) => W.note(fq, at, dur, type, vol, to);
    let g = null, P = parts(H), t = 0, last = 0, raf = 0, beat = performance.now(), dirty = true, dead = false, partied = false;
    let tide = 0, tideTo = 0, wind = 0, dark = api.light.night, darkTo = dark, nightFor = 0, rainbow = 0, burst = null, whirl = 0, surge = 0, waves = 0, shake = 0, asking = -1, large = false, wishAt = 0;
    const bits = [], drops = [], runs = [], bubbles = [], grabs = new Map(), who = {}, near = {}, sky = { x: 0.74, y: 0.13, rain: 0, held: null };

    // ---------- Pictures for the canvas ----------
    const pics = {}, small = []; // the little ones on the screen, for her finger
    let hopped = null;
    const jumpOf = (key) => (hopped && hopped.key === key && t < hopped.end ? Math.abs(Math.sin((hopped.end - t) * 9)) * 15 : 0), little = (key, x, y, id) => { small.push({ key, x, y, id }); return jumpOf(key); };
    function load(name, text, w, h) {
      const im = new Image(); im.onload = () => { const s = document.createElement('canvas'); s.width = Math.ceil(w * dpr * 1.3); s.height = Math.ceil(h * dpr * 1.3); s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); pics[name] = { s, r: h / w }; dirty = true; };
      im.src = `data:image/svg+xml,${encodeURIComponent(text)}`;
    }
    const size = { pine: 46, bush: 34, hide: 70, cloud: 96, stone: 28, leaf: 60, hand: 44 };
    for (const k of Object.keys(PIC)) { const [, w, h] = PIC[k].match(/viewBox="0 0 (\S+) (\S+)"/).map(Number), z = size[k] || 30; load(k, PIC[k], z, z * h / w); }
    IDS.forEach((id) => load(`b-${id}`, svg(100, 100, ART[id]()), 34, 34));
    // the other sixteen of her notebook live here too, as small neighbours: their drawings come from the game
    const notes = M.store.get('mellis.animals.reserve', null), won = (notes && notes.won) || {};
    const SMALL = { ratoli: 26, erico: 28, calapet: 24, llagost: 18, puput: 26, oliba: 22, xoriguer: 30, oreneta: 24, sard: 24, ericomar: 18, artemia: 13, alzina: 58, pi: 52, ullastre: 48, arbocera: 46, posidonia: 34 }, folk = Object.keys(SMALL).filter((id) => won[id]);
    if (folk.length) (window.ReserveArt ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${W.BASE}learn/animals/reserve-art.js`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('reserve-art')); }; document.head.appendChild(s); })).then(() => {
      if (dead) return;
      folk.forEach((id) => { const d = window.ReserveArt.draw(id), m = d && d.match(/viewBox="0 0 (\S+) (\S+)"/); if (m) load(`n-${id}`, d.replace(/var\(--ink\)/g, INK).replace('<svg', `<svg width="${m[1] * 2}" height="${m[2] * 2}"`).replace(/ class="[^"]*"/, ''), SMALL[id], SMALL[id] * m[2] / m[1]); });
    }).catch(() => { /* offline before they were ever here: the refuge goes on without them */ });
    const put = (ctx, name, x, y, w, { r = 0, a = 1, flip = 0, k = 1, mid = 0 } = {}) => { const p = pics[name]; if (!p || a <= 0 || w <= 0) return; const h = w * p.r; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(flip ? -1 : 1, k); ctx.drawImage(p.s, -w / 2, mid ? -h / 2 : -h, w, h); ctx.restore(); };

    // ---------- Where everything is ----------
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const wide = w > h, S = Math.round(clamp(Math.min(w * 0.163, h * (wide ? 0.215 : 0.135)), 57, 104)), band = Math.max(wide ? 62 : 74, h * 0.15);
      const sea = h * (wide ? 0.565 : 0.6), low = h - band, top = S + 14;
      g = { w, h, S, sea, low, top, up: sea - top, down: low - sea - 3, dx: w / (N - 1), wide };
      box.style.setProperty('--s', `${S}px`);
      [back, front].forEach((k) => { k.width = Math.round(w * dpr); k.height = Math.round(h * dpr); k.style.width = `${w}px`; k.style.height = `${h}px`; });
      c.setTransform(dpr, 0, 0, dpr, 0, 0); f.setTransform(dpr, 0, 0, dpr, 0, 0);
      place(true); dirty = true;
      if (calm) frame(performance.now());
    }
    const yOf = (v) => (v > 0 ? g.sea - v * g.up : g.sea - v * g.down), vOf = (y) => (y < g.sea ? (g.sea - y) / g.up : (g.sea - y) / g.down);
    const col = (x) => clamp(Math.round(x / g.dx), 0, N - 1), hAt = (x) => { const q = clamp(x / g.dx, 0, N - 1.001), i = Math.floor(q); return mix(H[i], H[i + 1], q - i); };
    const landY = (x) => yOf(hAt(x)), waterY = () => g.sea + tide * (tide > 0 ? g.down * 0.8 : g.up * 0.5), wave = (x) => waterY() + (calm ? 0 : Math.sin(x * 0.045 + t * 1.7) * (2 + waves * 5) + Math.sin(x * 0.021 - t * 1.1) * (1.6 + waves * 4));

    // ---------- Everybody looks for its place ----------
    let gone = null;   // who is away, asked once for each picture
    const mine = (id) => api.levels[id] > 0 && !(gone || api.away).includes(id), at = (id) => mine(id) && who[id] && who[id].home;
    const yIn = (m, x, alt) => {
      if (m === 'ground' || m === 'raft') return Math.min(landY(x), waterY() + 5) + 2;
      if (m === 'tree') return Math.min(landY(x) - g.S * 0.5, waterY());
      if (m === 'cave') return Math.min(landY(x) + g.S * 1.42, g.low - 2);
      if (m === 'bed') return Math.max(landY(x), g.sea + Math.min(g.S * 0.72, g.down)) + 1;
      if (m === 'surface') return Math.max(wave(x), g.sea - g.up * 0.5) + g.S * 0.36;
      return alt;
    };
    function place(jump) {
      if (!g) return;
      P = parts(H);
      const S = g.S, lost = homeless(H), modes = ['cave', 'surface', 'bed', 'ground', 'tree'], order = [...IDS].sort((a, b) => lost.includes(a) - lost.includes(b) || modes.indexOf(HOME[a][0]) - modes.indexOf(HOME[b][0]));
      // where each one could be, and how much it would like it. A bird at home may also hover beside its place, so nobody hides on a narrow top
      const could = {}, got = {};
      for (const id of order) {
        const w = who[id], [m, fit] = HOME[id], fish = m === 'bed' || m === 'surface', bird = ['virot', 'voltor', 'trencapinyons', 'ratpenat', 'flamenc'].includes(id), list = could[id] = [], home = [];
        const see = (mode, i, home, score, alt) => {
          const side = S * (mode === 'bubble' ? 0.68 : 0.5) + 3, x = clamp(i * g.dx, side, g.w - side), y = clamp(yIn(mode, x, alt), S + 2, g.low + 1);
          list.push({ x, y, mode, home, alt, v: score - (w.x == null ? 0 : Math.abs(x - w.x) / g.w * 0.25) });
        };
        for (let i = 0; i < N; i++) { const s = fit(H, i, P); if (s >= 0) { home.push(i); see(m, i, true, 19 + s); } }
        if (home.length && ['virot', 'voltor', 'trencapinyons'].includes(id)) for (let i = 0; i < N; i += 2) { const far = Math.min(...home.map((j) => Math.abs(j - i))) * g.dx / S; if (far < 2.4) for (const k of [0.35, 1.05, 1.75]) { const alt = Math.min(landY(i * g.dx), g.sea) - S * k; if (alt > S + 2) see('hover', i, true, 18.6 - far * 0.5 - k * 0.3, alt); } }
        if (!home.length) for (let i = 0; i < N; i += 2) {
          if (fish && id !== 'flamenc') { if (H[i] < -0.3) see(id === 'dofi' ? 'surface' : 'bed', i, false, 1.2); see('bubble', i, false, 0.4, Math.min(landY(i * g.dx), g.sea) - 16); see('bubble', i, false, 0.3, S * 1.2 + 14); }
          else if (bird) { const y = Math.min(landY(i * g.dx), g.sea) - 12; for (const alt of [S + 12, S * 1.7 + 16, S * 2.4 + 20]) if (alt < y) see('sky', i, false, 1, alt); see(H[i] > 0 ? 'ground' : 'raft', i, false, 0.2, 0); }
          else { see(H[i] > 0 ? 'ground' : 'raft', i, false, 1.1, 0); const y = Math.min(landY(i * g.dx), g.sea) - 8; for (const alt of [S * 1.75, S * 2.7, S * 3.6]) if (alt < y) see('hang', i, false, 0.95, alt); }
        }
      }
      // one after another, and then three times more each one looks again with the others in their places
      const pile = (id, x, y) => order.reduce((sum, o) => { const q = o !== id && got[o]; if (!q) return sum; const a = Math.abs(q.x - x) / S, b = Math.abs(q.y - y) / S; return a < 1 && b < 1 ? sum + (1 - a) * (1 - b) * 5 + Math.max(0, 0.75 - Math.max(a, b)) * 5 : sum; }, 0);
      for (let k = 0; k < 4; k++) for (const id of order) { let best = null; for (const q of could[id]) { if (best && q.v <= best.k) continue; const v = q.v - pile(id, q.x, q.y); if (!best || v > best.k) best = { q, k: v }; } got[id] = best.q; }
      for (const id of order) {
        const w = who[id], best = { ...got[id] };
        if (best.mode === 'raft') best.mode = 'ground';
        const was = w.home, now = mine(id) && best.home;
        Object.assign(w, { tx: best.x, mode: best.mode, alt: best.alt, home: best.home });
        if (jump || w.x == null) { w.x = best.x; w.y = best.y; }
        if (now && !was) { w.since = t; w.hop = 1; if (!jump) { N1(523, 0, 0.12, 'triangle', 0.14); N1(784, 0.09, 0.2, 'triangle', 0.14); puffs(best.x, best.y - S / 2, ['#ffd23f', '#ff8fc4', '#fff'], 7); } }
        w.at.dataset.home = best.home ? 'yes' : 'no';
      }
      const all = IDS.every((id) => at(id));
      if (all && !partied && !jump) { partied = true; api.after(900, () => { if (IDS.every((id) => at(id))) { api.say(T.full); M.confetti(['💚', '🌸', '🐚', '⭐']); rainbow = 1; IDS.forEach((id, i) => api.after(i * 90, () => { who[id].hop = 1.3; N1(W.SCALE[i % 6] * (i > 5 ? 2 : 1), 0, 0.2, 'triangle', 0.12); })); } }); }
    }

    // ---------- Little things that fly: drops, leaves, petals, sparks ----------
    function puffs(x, y, colors, n, k = 1, up = 0) { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random(), v = (60 + Math.random() * 90) * k; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * k - up, r: 2 + Math.random() * 3.5, c: colors[i % colors.length], life: 0.9 + Math.random() * 0.5, g: 260 }); } }
    const splash = (x, k = 1) => { const y = wave(x); puffs(x, y, ['#fff', '#bfeeff', '#58b8ea'], Math.round(9 * k), 1.1 * k, 90 * k); N1(520, 0, 0.16, 'sine', 0.13, 180); waves = Math.min(1.5, waves + 0.3 * k); };

    // ---------- What each one does when she taps it (k: its level) ----------
    const sown = (i, v = 1) => { grow[i] = Math.max(grow[i], v); wet[i] = Math.max(wet[i], v); };
    const POWER = {
      // into its shell, and down the hill
      tortuga(w) { const i = col(w.x), a = H[Math.max(0, i - 4)], b = H[Math.min(N - 1, i + 4)]; w.body = { vx: (a < b ? -1 : 1) * 190, vy: -170, spin: 0, shell: 1, end: t + 5 }; },
      // over the land, from sea to sea
      dofi(w, k) {
        const seas = P.sea.filter(([a, b, d]) => b - a > 3 && d < -0.15).map(([a, b]) => (a + b) / 2 * g.dx), far = seas.sort((a, b) => Math.abs(b - w.x) - Math.abs(a - w.x))[0], to = far != null && Math.abs(far - w.x) > g.S ? far : clamp(g.w - w.x, g.S, g.w - g.S);
        splash(w.x, 1.4); for (let i = 0; i < k + 1; i++) api.after(i * 170, () => { const from = i ? w.home0 || w.x : w.x; if (!i) { w.home0 = w.x; w.leap = { x0: from, x1: to, k: 0, back: false }; } else runs.push({ kind: 'dolphin', x0: from, x1: to, k: 0 }); N1(700 + i * 160, 0, 0.3, 'sine', 0.12, 1500 + i * 200); });
        waves = 1.6;
      },
      flamenc(w, k) { for (let i = 0; i < 3 + k * 2; i++) runs.push({ kind: 'flock', k: -i * 0.1, x: w.x, y: w.y - g.S * 0.4, i }); [659, 784, 988].forEach((q, i) => N1(q, i * 0.1, 0.18, 'triangle', 0.12)); pinkTo = 1.6; },
      ferreret(w, k) { surge = 1 + k * 0.4; [0, 1, 2].forEach((i) => N1(1318, i * 0.24, 0.12, 'sine', 0.16)); N1(180, 0.6, 1.4, 'sawtooth', 0.05, 90); api.after(700, () => { const s = who.tortuga; if (mine('tortuga') && !s.body && stream.includes(col(s.x))) POWER.tortuga(s); }); },
      trencapinyons(w, k) { w.tour = { k: 0, x0: w.x }; let n = 0; for (let i = 1; i < N; i += 2) { const j = i; api.after(200 + i * 26, () => { if (H[j] > 0.02 && H[j] < 0.75) { sown(j, 1 + k * 0.25); seeds.add(j); N1(W.SCALE[n++ % 6] * (n > 6 ? 2 : 1), 0, 0.14, 'triangle', 0.1); if (g) puffs(j * g.dx, landY(j * g.dx) - 20, ['#8fd64f', '#4f9f4a'], 4, 0.6); } }); } },
      careta(w, k) { for (let i = 0; i < 4 + k * 2; i++) api.after(i * 190, () => { runs.push({ kind: 'hatch', x: w.x, i }); N1(880 + i * 60, 0, 0.09, 'triangle', 0.12); puffs(w.x, w.y, ['#f3dca6', '#d9b66c'], 4, 0.5); }); },
      ratpenat(w, k) { nightFor = 12 + k * 2; darkTo = 1; api.sky('#1b2150', '#1b2150'); for (let i = 0; i < 7 + k * 3; i++) runs.push({ kind: 'bat', x: w.x, y: w.y - g.S * 0.6, k: -i * 0.09, i }); [523, 494, 440, 392].forEach((q, i) => N1(q, i * 0.16, 0.3, 'sine', 0.12)); },
      cavallet(w, k) { for (let i = 0; i < 5 + k * 3; i++) api.after(i * 120, () => { bubbles.push({ x: w.x + (rnd[i] - 0.5) * g.S * 2.4, y: Math.max(w.y - g.S * 0.4, waterY() + 12), r: 9 + rnd[i + 20] * 13, vx: (rnd[i + 9] - 0.5) * 26, id: i % 4 === 1 ? 'lift' : '' }); N1(600 + rnd[i] * 700, 0, 0.1, 'sine', 0.1, 1300); }); },
      sargantana(w) { w.dash = { x: w.x, d: w.x > g.w / 2 ? -1 : 1, turns: 0 }; N1(900, 0, 0.5, 'triangle', 0.08, 1700); },
      virot(w, k) { wind = 1 + k * 0.3; sky.rain = 3.5; rainbowIn = 3.2; w.tour = { k: 0, x0: w.x }; N1(240, 0, 1.6, 'sine', 0.12, 720); for (let i = 0; i < 12; i++) bits.push({ x: -20 - i * 30, y: g.h * (0.12 + rnd[i] * 0.45), vx: 420 + rnd[i + 7] * 160, vy: 0, r: 5, c: ['#8fd64f', '#ffd23f', '#ff9f1c'][i % 3], life: 2.6, g: 12, leaf: 1 }); },
      anfos(w, k) { tideTo = 1; w.fat = 1; N1(300, 0, 1.1, 'sine', 0.16, 90); api.after(1900, () => { tideTo = -0.5 - k * 0.12; w.fat = 0; N1(90, 0, 0.6, 'sawtooth', 0.08, 420); if (g) splash(w.x, 2.2); waves = 1.6; }); api.after(4300, () => { tideTo = 0; }); },
      voltor(w) { whirl = 3.4; N1(160, 0, 3, 'sine', 0.13, 640); M.buzz([20, 40, 20, 40, 60]); IDS.forEach((id, i) => { const o = who[id]; if (mine(id) && !o.held) { o.whirl = { a: i / 12 * 6.28, r: g.w * (0.16 + (i % 3) * 0.1) }; o.body = null; o.leap = null; o.tour = null; o.dash = null; } }); },
    };
    // with reduced motion: the same event as a picture that stays a moment, and what it leaves in the land
    let still = null, stills = 0;
    const ring = (x, y, r) => ({ ring: 1, x, y, r }), many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
    const STILL = {
      tortuga(w) { const i = col(w.x), d = H[Math.max(0, i - 4)] < H[Math.min(N - 1, i + 4)] ? -1 : 1; let j = i, n = 0; while (j >= 0 && j < N && H[j] > 0.015) { sown(j, 1.35); wet[j] = 1.2; j += d; n++; } return many(Math.max(2, Math.floor(n * g.dx / 34)), (k) => ({ pic: 'b-tortuga', x: w.x + d * (k + 1) * 34, y: landY(w.x + d * (k + 1) * 34) + 2, w: 30, r: d * k * 1.1 })); },
      dofi: (w, k) => many(5 + k, (i) => { const q = i / (4 + k), x0 = g.S, x1 = g.w - g.S; return { pic: 'b-dofi', x: mix(x0, x1, q), y: g.sea - Math.sin(q * Math.PI) * (g.sea - g.S * 1.6), w: 40, r: (q - 0.5) * 2, mid: 1 }; }),
      flamenc: (w, k) => { pink = pinkTo = 1.6; return many(5 + k * 2, (i) => ({ pic: 'bird', x: g.w / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 30, y: g.S * 0.9 + Math.ceil(i / 2) * 15, w: 44, mid: 1 })); },
      ferreret: (w, k) => { surge = 1 + k * 0.4; return stream.filter((_, i) => i % 3 === 0).map((i, n) => ring(i * g.dx + (n % 2 ? 9 : -9), yOf(H[i]) - 10 - n % 3 * 6, 6 + n % 3 * 2)); },
      trencapinyons: (w, k) => { const out = []; for (let j = 1; j < N; j += 2) if (H[j] > 0.02 && H[j] < 0.75) { sown(j, 1 + k * 0.25); seeds.add(j); if (j % 6 === 1) out.push({ pic: 'cone', x: j * g.dx, y: landY(j * g.dx) - 44, w: 17, r: j }); } return out; },
      careta: (w, k) => { const s = P.sea.map(([a, b]) => (a + b) / 2 * g.dx).sort((a, b) => Math.abs(a - w.x) - Math.abs(b - w.x))[0], d = Math.sign((s == null ? g.w : s) - w.x) || 1; return many(4 + k * 2, (i) => { const x = clamp(w.x + d * (24 + i * 17), 10, g.w - 10); return { pic: 'little', x, y: Math.min(landY(x), wave(x) + 6), w: 24, flip: d < 0 }; }); },
      ratpenat: (w, k) => { nightFor = 12; dark = darkTo = 1; api.sky('#1b2150', '#1b2150'); return many(8 + k * 2, (i) => ({ pic: 'bat', x: (rnd[i] * 0.86 + 0.07) * g.w, y: g.h * (0.12 + rnd[i + 9] * 0.36), w: 32, mid: 1 })); },
      cavallet: (w, k) => many(8 + k * 3, (i) => ring(clamp(w.x + (rnd[i] - 0.5) * g.S * 4, 16, g.w - 16), mix(w.y - g.S, g.S, (i + 0.5) / (8 + k * 3)), 9 + rnd[i + 20] * 13)),
      sargantana: () => { near.gold = near.gold || new Set(); const out = []; H.forEach((v, i) => { if (v > 0.02) { sown(i, 1.35); near.gold.add(i); if (i % 6 === 2) out.push({ pic: 'b-sargantana', x: i * g.dx, y: landY(i * g.dx) + 2, w: 28 }); } }); return out; },
      virot: () => { rainbow = 1.3; for (let i = 0; i < N; i++) if (H[i] > 0) sown(i, 1.3); return many(44, (i) => ({ rain: 1, x: rnd[i] * g.w, y: g.h * 0.12 + rnd[i + 50] * (g.sea - g.h * 0.14) })); },
      anfos: () => { tide = tideTo = -0.55; w0(() => { tide = tideTo = 0; }); return []; },
      voltor: () => [...many(8, (n) => ({ swirl: 1, x: g.w / 2, y: g.low - n / 8 * (g.low - 30), r: g.w * (0.1 + n * 0.045), a: n })), ...IDS.filter(mine).map((id, i) => ({ pic: `b-${id}`, x: g.w / 2 + Math.cos(i * 2.4) * g.w * (0.12 + i * 0.026), y: g.low - 30 - i / 12 * (g.low - 80), w: 38, r: i * 1.7, mid: 1 }))],
    };
    const ends = []; const w0 = (fn) => ends.push(fn);
    function endStill() { ends.splice(0).forEach((fn) => fn()); if (nightFor > 0) { nightFor = 0; dark = darkTo = api.light.night; api.sky(); } still = null; surge = 0; rainbow = 0; pinkTo = pink = at('flamenc') ? 1 : 0; dirty = true; }
    function posed(id) { if (still) endStill(); const n = ++stills; still = STILL[id](who[id], api.levels[id]); N1(523, 0, 0.16, 'triangle', 0.13); N1(784, 0.1, 0.22, 'triangle', 0.13); dirty = true; api.after(3000, () => { if (n === stills && !dead) endStill(); }); }
    let pinkTo = 0, pink = 0, rainbowIn = 0, stream = [];
    const seeds = new Set();
    function power(id, quiet) { const w = who[id]; if (calm) { if (g && !dead && !quiet && mine(id) && !burst) posed(id); return; } if (!g || dead || !mine(id) || burst || whirl || w.body || w.leap || w.dash || w.held) return; if (!quiet) w.hop = 1; POWER[id](w, api.levels[id]); }

    // ---------- The mountain bursts ----------
    function erupt(i) {
      const crew = IDS.filter(mine);
      burst = { i, k: 0, crew, load: 0 }; shake = 1; box.classList.remove('animals-shake'); box.dataset.at = 'burst';
      grabs.clear(); M.buzz([60, 30, 120]);
      N1(70, 0, 1.6, 'sawtooth', 0.12, 40); N1(200, 0.05, 1.5, 'sine', 0.2, 1400); W.SCALE.forEach((q, n) => N1(q * 2, 0.4 + n * 0.12, 0.3, 'triangle', 0.1));
      if (!calm) crew.forEach((id, n) => { const w = who[id]; api.after(120 + n * 70, () => { if (!g || w.held) return; w.leap = w.tour = w.dash = w.whirl = null; w.x = mix(w.x, i * g.dx, 0.55); w.y = Math.min(w.y, yOf(H[i])); const to = g.w * ((n * 5 % 12) + 0.5) / 12, top = g.S * 1.15 + (n % 4) * g.h * 0.09; w.body = { vx: (to - w.x) / 3.4, vy: -Math.sqrt(1800 * Math.max(40, w.y - top)), spin: (n % 2 ? 1 : -1) * 7, fly: 1, end: t + 9 }; }); });
      api.after(calm ? 200 : 1700, () => { for (let j = 0; j < N; j++) if (H[j] > 0) sown(j, 1.3); if (at('trencapinyons')) for (let j = 0; j < N; j += 2) seeds.add(j); if (crew.length > 2) rainbowIn = 2.4; });
      if (crew.length > 7) api.after(2600, () => M.confetti(['🌸', '💧', '🌿', '⭐']));
    }
    // what comes out of it: water and stones, and something of each one who lives here
    const OUT = { tortuga: ['pink', 'white', 'blue'], trencapinyons: ['cone'], cavallet: ['bubble'], careta: ['little'], ratpenat: ['star'], sargantana: ['yellow'], virot: ['leaf'], flamenc: ['rose'], dofi: ['dolphin'], anfos: ['drop'], ferreret: ['drop'], voltor: ['feather'] };

    // ---------- One step of the world ----------
    function step(dt) {
      t += dt;
      // the land under her fingers
      if (heal) { let far = 0; for (let i = 0; i < N; i++) { const d = heal[i] - H[i]; H[i] += d * Math.min(1, dt * 7); far = Math.max(far, Math.abs(d)); } dirty = true; if (far < 0.004) { heal.forEach((v, i) => { H[i] = v; }); heal = null; place(); } }
      for (const q of grabs.values()) {
        const i = col(q.x), to = clamp(vOf(q.y - q.off), -1, 1), was = H[i];
        pull(H, i, to, 1 - Math.pow(0.06, dt)); settle(H);
        const d = H[i] - was, w = d > 0.028 && IDS.map((id) => who[id]).find((o) => !o.body && !o.held && o.mode === 'ground' && Math.abs(o.x - i * g.dx) < g.S * 0.55 && o.el && mine(o.id));
        if (w && !w.jump) w.jump = { v: -Math.min(420, d * 5200) };
        if (Math.abs(d) > 0.004) { q.moved = true; if (t - (q.sung || 0) > 0.085) { q.sung = t; const n = Math.round((H[i] + 1) * 7); N1(196 * Math.pow(2, [0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n / 5)), 0, 0.12, 'triangle', 0.08); } if (d > 0.012) puffs(i * g.dx + (Math.random() - 0.5) * 30, yOf(H[i]) + 6, H[i] > 0.55 ? ['#aab3c3'] : H[i] > 0.05 ? ['#8b6a43', '#6cb653'] : ['#e9cd92'], 1, 0.5); dirty = true; }
        q.hot = H[i] > 0.93 ? (q.hot || 0) + dt : 0;
        if (q.hot > 0) { box.classList.toggle('animals-shake', !calm); if (Math.random() < 0.4) puffs(i * g.dx, yOf(H[i]), ['#fff', '#dff4ff'], 2, 0.8, 60); N1(60 + q.hot * 60, 0, 0.1, 'sawtooth', 0.05); }
        if (q.hot > 0.85 && !burst) { erupt(i); break; }
      }
      if (!grabs.size && !burst) box.classList.remove('animals-shake');
      if (grabs.size && t - placed > 0.22) { placed = t; place(); }
      if (burst) {
        const b = burst; b.k += dt;
        if (b.k < 2.7) { pull(H, b.i, 0.34, 0.035); settle(H); for (let n = 0; n < (b.k < 0.1 ? 0 : 5); n++) { const kinds = b.crew.filter((id) => OUT[id]), id = kinds.length && Math.random() < 0.55 ? kinds[Math.floor(Math.random() * kinds.length)] : '', what = id ? OUT[id][Math.floor(Math.random() * OUT[id].length)] : Math.random() < 0.12 ? 'stone' : 'drop'; const v = g.h * (1.15 + Math.random() * 0.7); if (!calm && drops.length < 150) drops.push({ what, x: b.i * g.dx + (Math.random() - 0.5) * 12, y: yOf(H[b.i]), vx: (Math.random() - 0.5) * g.w * 0.55, vy: -v, r: Math.random() * 6, spin: (Math.random() - 0.5) * 9, s: 5 + Math.random() * 7, pink: at('flamenc') }); } waves = Math.max(waves, 1); dirty = true; }
        if (b.k > 2.7 && !b.sat) { b.sat = 1; place(); keep(); }
        if (b.k > 5.5) { burst = null; box.dataset.at = 'rest'; place(); }
      }
      // sea, sky and hours
      tide += (tideTo - tide) * Math.min(1, dt * 2.4); if (Math.abs(tide) < 0.004 && !tideTo) tide = 0;
      waves = Math.max(at('dofi') ? 0.45 : 0, waves - dt * 0.5); wind = Math.max(0, wind - dt * 0.32); surge = Math.max(0, surge - dt * 0.3);
      if (nightFor > 0) { nightFor -= dt; if (nightFor <= 0) { darkTo = api.light.night; api.sky(); } }
      dark += (darkTo - dark) * Math.min(1, dt * 1.6);
      pinkTo = Math.max(at('flamenc') ? 1 : 0, pinkTo - dt * 0.25); pink += (pinkTo - pink) * Math.min(1, dt * 1.5);
      if (rainbowIn > 0) { rainbowIn -= dt; if (rainbowIn <= 0) { rainbow = 1.3; [523, 587, 659, 784, 880].forEach((q, i) => N1(q, i * 0.07, 0.25, 'sine', 0.09)); } }
      rainbow = Math.max(0, rainbow - dt * 0.13);
      if (!sky.held) { sky.x += dt * (0.006 + wind * 0.25); if (sky.x > 1.2) sky.x = -0.2; }
      sky.rain = Math.max(0, sky.rain - dt);
      if (sky.rain > 0 || (sky.held && sky.held.moved)) { const cx = sky.x * g.w; for (let n = 0; n < 2; n++) if (drops.length < 150) drops.push({ what: 'rain', x: cx + (Math.random() - 0.5) * 84, y: sky.y * g.h + 24, vx: wind * 120, vy: 240 }); for (let i = 0; i < N; i++) if (Math.abs(i * g.dx - cx) < 50 && H[i] > 0) sown(i, Math.min(1.35, Math.max(grow[i], 0.2) + dt * 0.7)); }
      // the plants
      for (let i = 0; i < N; i++) { const dry = H[i] > 0.015 && tide > -0.3; grow[i] = clamp(grow[i] + (dry ? (grow[i] < 1 ? dt * 0.35 : -dt * 0.02) : -dt * 1.6), 0, 1.4); wet[i] = Math.max(0, wet[i] - dt * 0.05); if (!dry) seeds.delete(i); }
      // the way of the water, from the highest top to the sea
      stream = [];
      if (at('ferreret')) { let i = H.indexOf(Math.max(...H)); const right = H.slice(i).findIndex((h) => h <= 0), left = H.slice(0, i + 1).reverse().findIndex((h) => h <= 0), d = right < 0 ? -1 : left < 0 ? 1 : right <= left ? 1 : -1; while (i >= 0 && i < N && H[i] > -0.02) { stream.push(i); i += d; } }
      who0(dt); things(dt);
    }
    let placed = 0;
    // where each one is, and how it goes there
    function who0(dt) {
      whirl = Math.max(0, whirl - dt);
      for (const id of IDS) {
        const w = who[id], S = g.S;
        let rot = 0, sx = 1, sy = 1, chute = false;
        w.hop = Math.max(0, (w.hop || 0) - dt * 1.8);
        if (w.held) { w.x += (w.held.x - w.x) * 0.5; w.y += (w.held.y - w.y) * 0.5; rot = Math.sin(t * 9) * 0.12; }
        else if (w.whirl) {
          const q = w.whirl; q.a += dt * (5 + (3.4 - whirl) * 1.6); const cx = g.w / 2, up = Math.min(1, (3.4 - whirl) / 1.6);
          w.x += (clamp(cx + Math.cos(q.a) * q.r, S / 2, g.w - S / 2) - w.x) * Math.min(1, dt * 9); w.y += (g.low - S * 0.4 - up * (g.low - S * 2) * (0.35 + 0.65 * ((IDS.indexOf(id) * 7) % 12) / 12) - w.y) * Math.min(1, dt * 5); rot = q.a;
          if (!whirl) { w.whirl = null; w.body = { vx: (w.x - cx) * 1.2, vy: -120, spin: 4, fly: 1, end: t + 7 }; }
        } else if (w.body) {
          const b = w.body, gy = Math.min(landY(w.x), 1e4), inSea = hAt(w.x) < 0, floor = inSea ? wave(w.x) + S * 0.2 : gy + 2;
          b.vy += (b.fly && b.vy > 0 ? 260 : 900) * dt; if (b.fly && b.vy > 95) { b.vy = 95; chute = true; b.vx += Math.sin(t * 2.2 + IDS.indexOf(id)) * 60 * dt; }
          w.x += b.vx * dt; w.y += b.vy * dt; b.spin2 = (b.spin2 || 0) + b.spin * dt;
          if (w.x < S / 2 || w.x > g.w - S / 2) { b.vx *= -0.8; w.x = clamp(w.x, S / 2, g.w - S / 2); }
          if (w.y >= floor && b.vy > 0) {
            if (b.fly) { if (inSea) splash(w.x, 0.8); else puffs(w.x, floor, ['#e9cd92', '#fff'], 5, 0.6); N1(W.SCALE[IDS.indexOf(id) % 6], 0, 0.16, 'triangle', 0.13); w.body = null; w.hop = 0.8; }
            else if (b.shell) {
              // the shell slides: the hill pushes it, it leaves flowers, it bounces on the water
              const i = col(w.x), a = (yOf(H[Math.min(N - 1, i + 1)]) - yOf(H[Math.max(0, i - 1)])) / (2 * g.dx);
              if (inSea) { if (Math.abs(b.vx) > 90) { splash(w.x, 0.9); b.vy = -Math.abs(b.vx) * 0.55; b.vx *= 0.75; } else { splash(w.x, 0.7); b.vx = 0; b.end = 0; } }
              else { w.y = floor; const up = Math.atan(a); b.vx += (Math.sin(up) * 1150 - b.vx * 0.32) * dt; b.vy = b.vx * a > 0 ? b.vx * a : Math.min(b.vx * a, 0); if (Math.abs(b.vx) > 60) { sown(i, 1.3); wet[i] = 1.2; if (Math.random() < 0.3) puffs(w.x, floor, ['#ff8fc4', '#fff', '#b8a1ff'], 2, 0.5); } b.spin = b.vx / S * 1.4; if (t - (b.sung || 0) > 0.11 && Math.abs(b.vx) > 40) { b.sung = t; N1(260 + Math.abs(b.vx), 0, 0.07, 'triangle', 0.07); } if (Math.abs(b.vx) < 14 && Math.abs(a) < 0.12) b.end = 0; }
              if (t > b.end) { w.body = null; w.hop = 1; }
            } else { b.vy *= -0.42; w.y = floor; b.vx *= 0.7; if (inSea) splash(w.x, 0.6); if (Math.abs(b.vy) < 50) { w.body = null; w.hop = 0.6; } }
          }
          if (w.body && t > b.end && !b.shell) w.body = null;
          rot = b.spin2 * (b.fly && chute ? 0 : 1); if (chute) rot = Math.sin(t * 2.2 + IDS.indexOf(id)) * 0.2; if (b.shell) { sy = 0.82; }
        } else if (w.leap) {
          const q = w.leap; q.k += dt / 1.15; const k = Math.min(1, q.k); w.x = mix(q.x0, q.x1, k); w.y = g.sea + S * 0.3 - Math.sin(k * Math.PI) * (g.sea - S * 0.9); rot = (q.x1 > q.x0 ? 1 : -1) * (k - 0.5) * 2.1; sx = q.x1 > q.x0 ? 1 : -1;
          if (k >= 1) { splash(w.x, 1.6); if (q.back) w.leap = null; else w.leap = { x0: q.x1, x1: w.home0, k: -0.5, back: true }; }
          if (q.k < 0) { w.y = g.sea + S * 0.5; rot = 0; }
        } else if (w.dash) {
          const q = w.dash; w.x += q.d * g.w * 0.62 * dt; sx = q.d; const y = hAt(w.x) > 0 ? landY(w.x) + 2 : wave(w.x) + 2; w.y += (y - (hAt(w.x) > 0 ? 0 : Math.abs(Math.sin(t * 9)) * 26) - w.y) * 0.5; rot = Math.sin(t * 26) * 0.09;
          const i = col(w.x); if (H[i] > 0.02) { sown(i, 1.3); near.gold = near.gold || new Set(); near.gold.add(i); }
          if (w.x < S / 2 || w.x > g.w - S / 2) { w.x = clamp(w.x, S / 2, g.w - S / 2); q.d *= -1; if (++q.turns > 1) w.dash = null; }
        } else {
          let y = yIn(w.mode, w.tx, w.alt), x = w.tx;
          if (w.tour) { const q = w.tour; q.k += dt / 2.6; const k = Math.min(1, q.k); x = g.w / 2 + Math.cos(k * 6.28 + Math.acos(clamp((q.x0 - g.w / 2) / (g.w * 0.44), -1, 1))) * g.w * 0.44; y = S + 14 + Math.sin(k * 12.56) * 14 + (1 - Math.sin(Math.min(1, k * 1.2) * Math.PI)) * 0; if (k >= 1) w.tour = null; w.x += (x - w.x) * Math.min(1, dt * 7); w.y += (y - w.y) * Math.min(1, dt * 7); rot = Math.sin(t * 8) * 0.12; }
          else {
            const dx = x - w.x, fast = Math.max(Math.abs(dx) * 3.2, 40), move = Math.sign(dx) * Math.min(Math.abs(dx), fast * dt), going = Math.abs(dx) > 5;
            w.x += move;
            const walks = w.mode === 'ground' || w.mode === 'tree', y1 = going && walks ? Math.min(landY(w.x), wave(w.x) + 4) + 2 : yIn(w.mode, w.x, w.alt);
            w.y += (y1 - w.y) * Math.min(1, dt * (walks ? 22 : 6));
            if (going && !calm) { const up = Math.abs(Math.sin(t * 9 + IDS.indexOf(id))); if (walks) w.lift = up * 10; rot = Math.sin(t * 9) * 0.06; } else w.lift = (w.lift || 0) * 0.8;
            if (!going && !calm) { if (w.mode === 'surface' || w.mode === 'bubble' || w.mode === 'sky' || w.mode === 'hover' || w.mode === 'hang') w.lift = Math.sin(t * 1.6 + IDS.indexOf(id)) * 4; if (hAt(w.x) < 0 && walks) rot = Math.sin(t * 1.6 + 1) * 0.06; }
          }
          if (w.jump) { w.jump.v += 1300 * dt; w.jump.y = (w.jump.y || 0) + w.jump.v * dt; if (w.jump.y > 0) w.jump = null; }
        }
        w.puff = mix(w.puff || 0, w.fat ? 1 : 0, Math.min(1, dt * 4));
        const hop = calm ? 0 : Math.sin(Math.min(1, w.hop) * Math.PI) * 16, lift = (w.body || w.leap || w.held ? 0 : (w.lift || 0) + hop - ((w.jump && w.jump.y) || 0)), big = 1 + w.puff * 0.75;
        const blown = w.puff * (w.mode === 'bubble' ? 0.66 : 0.42), wide = S * (0.5 + blown), x = Math.round((w.puff > 0.02 ? clamp(w.x, wide, g.w - wide) : w.x) * 2) / 2, y = Math.round(Math.max(w.y - lift, S * (1.04 + blown * 1.2)) * 2) / 2, tr = `translate3d(${x}px, ${y}px, 0)`, tu = rot || sx !== 1 || sy !== 1 || big > 1.01 ? `rotate(${rot.toFixed(3)}rad) scale(${(sx * big).toFixed(3)}, ${(sy * big).toFixed(3)})` : '';
        if (tr !== w.tr) { w.tr = tr; w.at.style.transform = tr; } if (tu !== w.tu) { w.tu = tu; w.turn.style.transform = tu; }
        const cls = `animals-at${w.held ? ' held' : ''}${w.body || w.whirl || w.leap || w.tour ? ' air' : ''}${w.mode === 'cave' && !w.body && !w.held ? ' cave' : ''}${chute || (w.mode === 'hang' && !w.body && !w.held && !w.whirl && !w.leap && !w.dash && !w.tour) ? ' chute' : ''}${!w.body && !w.held && !w.leap && !w.dash && !w.tour && w.mode === 'ground' && mine(id) && Math.abs(w.x - w.tx) < 6 && landY(w.x) > waterY() + 6 && id !== 'careta' ? ' raft' : ''}${w.mode === 'bubble' && !w.body && !w.held ? ' bubble' : ''}`;
        if (cls !== w.cls) { w.cls = cls; w.at.className = cls; }
      }
      if (asking >= 0 && (who[IDS[asking]].home || burst || whirl || who[IDS[asking]].held)) think(-1);
      if (asking >= 0 && t - wishAt > 0.5) dream(wish.size || undefined);                      // somebody has come under it
    }
    // One of those with no place thinks aloud, in turns: the land it wants, in front of everything and over nobody. Touched, it is shown large
    const wish = document.createElement('div'); wish.className = 'animals-wish'; wish.innerHTML = '<i></i>'; box.append(wish);
    const dots = [0, 1, 2, 3].map(() => { const q = document.createElement('b'); q.className = 'animals-dot'; box.append(q); return q; });
    function think(i, big = false) {
      const other = i !== asking || big !== large; asking = i; large = big;
      if (other) { wish.classList.remove('on'); dots.forEach((q) => q.classList.remove('on')); }
      wish.size = 0; if (i < 0 || !other) return;
      wish.firstChild.innerHTML = wishSvg(IDS[i]); wish.spot = null; void wish.offsetWidth; dream();
    }
    function dream(size = large ? 2.1 : 1.16) {
      const w = who[IDS[asking]], S = g.S, W1 = S * size, H1 = W1 * 60 / 69; wishAt = t;
      const wide = (o) => (o.mode === 'bubble' ? 0.64 : 0.46), off = gone || api.away, bodies = IDS.filter((id) => id !== w.id).map((id) => who[id]).map((o) => [o.x - S * wide(o), o.x + S * wide(o), o.y - S * (o.mode === 'bubble' ? 1.14 : 0.92), o.y + (o.mode === 'bubble' ? S * 0.1 : 0), api.levels[o.id] > 0 && !off.includes(o.id) ? 1 : 0.4]);
      bodies.push([w.x - S * 0.46, w.x + S * 0.46, w.y - S * 0.92, w.y, 2]);
      const over = (x, y) => { let sum = 0; for (const [x0, x1, y0, y1, k] of bodies) { const a = Math.min(x + W1, x1) - Math.max(x, x0); if (a <= 0) continue; const b = Math.min(y + H1, y1) - Math.max(y, y0); if (b > 0) sum += a * b * k; } return sum; };
      let at1 = wish.spot;
      if (!at1 || over(...at1) > 30 || Math.hypot(at1[2] - w.x, at1[3] - w.y) > 12) {
        let best = Infinity;
        for (let y = 3; y <= g.low + 14 - H1; y += 9) for (let x = 4; x <= g.w - W1 - 4; x += 9) { const far = Math.hypot(x + W1 / 2 - w.x, y + H1 / 2 - w.y + S / 2), v = over(x, y) * 0.6 + Math.max(0, far - S * 0.9) + (y > w.y - S * 0.6 ? 14 : 0); if (v < best) { best = v; at1 = [x, y, w.x, w.y]; } }
        if (over(...at1) > 30 && size > 1.3) return dream(size - 0.2);      // no room for one so large: a little smaller, but over nobody
        wish.spot = at1; if (large) wish.size = size;
      }
      const [x, y] = at1, cx = x + W1 / 2, cy = y + H1 / 2, ax = w.x, ay = w.y - S / 2, far = Math.hypot(cx - ax, cy - ay) || 1, a = Math.min(0.42, S * 0.42 / far), b = Math.max(a, 1 - W1 * 0.5 / far);
      wish.style.width = `${W1}px`; wish.style.transform = `translate(${x}px, ${y}px)`; wish.classList.add('on');
      dots.forEach((q, n) => { const k = mix(a, b, (n + 0.5) / 4); q.style.transform = `translate(${mix(ax, cx, k)}px, ${mix(ay, cy, k)}px)`; q.classList.add('on'); });
    }
    const waits = () => IDS.filter((id) => mine(id) && !who[id].home);
    function turn() { if (!g || large || burst || whirl || grabs.size) return; const list = waits(); if (!list.length) return think(-1); const i = list.indexOf(IDS[asking]); think(list.length === 1 && i === 0 ? -1 : IDS.indexOf(list[(i + 1) % list.length])); }
    api.every(3400, turn); api.after(700, turn);
    let shown = 0;
    function askNow(id) { const n = ++shown; think(IDS.indexOf(id), true); api.after(2200, () => { if (n === shown && !dead && large) think(asking); }); }
    // everything else that moves
    function things(dt) {
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life <= 0) bits.splice(i, 1); }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.vy += (d.what === 'rain' ? 300 : d.vy > 0 && d.what !== 'drop' && d.what !== 'stone' ? 260 : 620) * dt; if (d.vy > 170 && !['drop', 'stone', 'rain', 'dolphin'].includes(d.what)) d.vy = 170; d.x += d.vx * dt; d.y += d.vy * dt; d.r += (d.spin || 0) * dt;
        const sea = hAt(clamp(d.x, 0, g.w)) < 0, y = sea ? wave(d.x) : landY(clamp(d.x, 0, g.w));
        if ((d.vy > 0 && d.y > y) || d.x < -60 || d.x > g.w + 60) { if (d.what !== 'rain' && d.x > 0 && d.x < g.w) { if (sea) { if (Math.random() < 0.3) puffs(d.x, y, ['#fff', '#bfeeff'], 3, 0.6); } else { sown(col(d.x), 1.3); if (d.what === 'cone') seeds.add(col(d.x)); } } drops.splice(i, 1); }
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]; b.y -= (34 + b.r) * dt; b.x += (b.vx + Math.sin(t * 2 + i) * 14 + wind * 160) * dt;
        if (b.id === 'lift' && !b.who && b.y < waterY() - 10) { const o = IDS.map((id) => who[id]).find((w) => mine(w.id) && !w.body && !w.held && !w.leap && !w.lifted && w.mode !== 'bed' && w.mode !== 'cave' && Math.hypot(w.x - b.x, w.y - g.S / 2 - b.y) < g.S); if (o) { b.who = o; o.lifted = 1; b.r = g.S * 0.72; N1(420, 0, 0.3, 'sine', 0.12, 900); } }
        if (b.who) { b.who.held = { x: b.x, y: b.y + g.S * 0.46 }; if (b.who.drag) { b.who.lifted = 0; b.who = null; } }
        if (b.y < (b.who ? g.S * 0.7 : -30) || b.pop || b.x < -30 || b.x > g.w + 30) { pop(b); bubbles.splice(i, 1); }
      }
      for (let i = runs.length - 1; i >= 0; i--) {
        const r = runs[i];
        if (r.kind === 'dolphin') { r.k += dt / 1.1; if (r.k > 1) { splash(r.x1, 1); runs.splice(i, 1); } }
        else if (r.kind === 'hatch') { const s = P.sea.map(([a, b]) => (a + b) / 2 * g.dx).sort((a, b) => Math.abs(a - r.x) - Math.abs(b - r.x))[0]; const d = Math.sign((s == null ? g.w : s) - r.x) || 1; r.d = d; r.x += d * (34 + (r.i % 3) * 7) * dt; r.y = landY(r.x); if (hAt(r.x) < -0.06 || r.x < 0 || r.x > g.w) { if (!r.swim) { r.swim = 1.6; splash(r.x, 0.4); N1(1050 + r.i * 70, 0, 0.12, 'triangle', 0.12); } r.swim -= dt; if (r.swim <= 0) runs.splice(i, 1); } }
        else if (r.kind === 'flock') { r.k += dt / 4.6; if (r.k > 1) runs.splice(i, 1); }
        else if (r.kind === 'bat') { r.k += dt / 5.5; if (r.k > 1) runs.splice(i, 1); }
      }
    }
    function pop(b) { puffs(b.x, b.y, ['#fff', '#bfeeff'], 6, 0.6); N1(900, 0, 0.08, 'sine', 0.12, 1600); if (b.who) { const w = b.who; w.held = null; w.lifted = 0; w.body = { vx: 0, vy: 0, spin: 2, fly: 1, end: t + 6 }; } }

    // ---------- Painting ----------
    const LAND = [[1, '#ffffff'], [0.84, '#f3f6fb'], [0.8, '#b9c1d0'], [0.58, '#97a2b4'], [0.5, '#6f9f5a'], [0.3, '#63b04c'], [0.13, '#8fd05f'], [0.07, '#c9d77c'], [0.035, '#f3dca0'], [-0.05, '#ecce8e'], [-0.5, '#cfb87f'], [-1, '#9c9d86']];
    const trace = (ctx, dy = 0, close = 1) => { ctx.beginPath(); ctx.moveTo(-6, yOf(H[0]) + dy); for (let i = 0; i < N; i++) { const x = i * g.dx, y = yOf(H[i]) + dy; if (i < N - 1) { const x2 = (i + 1) * g.dx, y2 = yOf(H[i + 1]) + dy; ctx.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); } else ctx.lineTo(g.w + 6, y); } if (close) { ctx.lineTo(g.w + 6, g.h + 6); ctx.lineTo(-6, g.h + 6); ctx.closePath(); } };
    const blob = (ctx, x, y, rx, ry, col2) => { ctx.fillStyle = col2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
    let landFill = null, fillFor = 0;
    function paint() {
      small.length = 0;
      const { w, h, sea, low, S } = g, wy = waterY(), sway = calm ? 0 : Math.sin(t * 1.3) * 0.03 + wind * (0.22 + Math.sin(t * 9) * 0.05);
      c.clearRect(0, 0, w, h);
      // far away: two lines of hills
      c.fillStyle = 'rgba(126, 176, 190, .5)'; c.beginPath(); c.moveTo(0, sea); for (let i = 0; i <= 12; i++) c.lineTo(i / 12 * w, sea - 26 - Math.abs(Math.sin(i * 1.9)) * h * 0.13); c.lineTo(w, sea); c.fill();
      c.fillStyle = 'rgba(120, 186, 140, .55)'; c.beginPath(); c.moveTo(0, sea + 4); c.quadraticCurveTo(w * 0.2, sea - h * 0.1, w * 0.45, sea - 10); c.quadraticCurveTo(w * 0.75, sea - h * 0.13, w, sea - 20); c.lineTo(w, sea + 4); c.fill();
      if (rainbow > 0) { c.save(); c.globalAlpha = Math.min(0.8, rainbow * 1.4); c.lineWidth = Math.max(5, w * 0.017); ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((q, i) => { c.strokeStyle = q; c.beginPath(); c.arc(w * 0.52, sea + 6, Math.min(w * 0.46, sea * 0.92) - i * c.lineWidth, Math.PI, 0); c.stroke(); }); c.restore(); }
      put(c, 'cloud', sky.x * w, sky.y * h + 26, Math.min(104, w * 0.26), { r: sway * 0.4 });
      if (at('virot') || wind) { put(c, 'cloud', ((sky.x + 0.45) % 1.4 - 0.2) * w, sky.y * h + 58, 62, { a: 0.85 }); }
      // the water
      const deep = c.createLinearGradient(0, wy, 0, low); deep.addColorStop(0, '#74d3ee'); deep.addColorStop(0.45, '#3fa3d8'); deep.addColorStop(1, '#2468a8');
      c.fillStyle = deep; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 6; x += 6) c.lineTo(x, wave(x)); c.lineTo(w, h); c.fill();
      if (pink > 0.02) for (const [a, b, d] of P.sea) { let on = false; for (let i = a; i <= b; i++) { const s = H[i] > -0.44; if (s) { const x = i * g.dx, y = wave(x); c.fillStyle = `rgba(255, 122, 176, ${(Math.min(0.92, pink * 0.86) * clamp(1 + tide * 2.6, 0, 1) * (d < -0.5 ? clamp((0.46 + H[i]) * 8, 0, 1) : 1)).toFixed(2)})`; c.fillRect(x - g.dx / 2 - 0.4, y, g.dx + 0.8, Math.max(0, yOf(H[i]) - y + 14)); on = true; } } if (on && pink > 0.5 && !calm) for (let n = 0; n < 5; n++) { const x = mix(a, b, rnd[n + 30]) * g.dx; if (hAt(x) > -0.4) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x + Math.sin(t + n) * 5, wave(x) + 5 + n % 3 * 4, 9, 2); } } }
      c.strokeStyle = 'rgba(255, 255, 255, .9)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w + 6; x += 6) c[x ? 'lineTo' : 'moveTo'](x, wave(x)); c.stroke();
      if (!calm) { c.fillStyle = 'rgba(255, 255, 255, .45)'; for (let n = 0; n < 9; n++) { const x = (rnd[n] * w + t * (5 + n)) % w, y = wy + 12 + rnd[n + 40] * (low - wy) * 0.5; c.beginPath(); c.ellipse(x, y, 9 + n % 3 * 3, 1.3, 0, 0, 7); c.fill(); } }
      // what grows and swims in it
      const meadow = at('cavallet') || won.posidonia, many = at('cavallet');
      for (let i = 0; i < N; i++) if (H[i] < -0.24 && (meadow || i % 4 === 0)) for (let n = 0; n < (many ? 3 : 1); n++) { const x = i * g.dx + (n - 1) * g.dx * 0.34, y = yOf(H[i]) + 5, l = Math.min((many ? 30 : 14) + rnd[i + n * 9] * 22, y - wy - 6), q = calm ? 3 : Math.sin(t * 1.5 + i * 0.5 + n) * 7; if (l < 6) continue; c.strokeStyle = n % 2 ? '#2f8f5f' : '#48b070'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - q * 0.3, y - l * 0.5, x + q, y - l); c.stroke(); }
      swim();
      // the caves of the bat are cut in the mountain, so they come after the land. The land:
      if (!landFill || fillFor !== h) { landFill = c.createLinearGradient(0, yOf(1), 0, yOf(-1)); const y1 = yOf(1), y2 = yOf(-1); LAND.forEach(([v, q]) => landFill.addColorStop(clamp((yOf(v) - y1) / (y2 - y1), 0, 1), q)); fillFor = h; }
      trace(c); c.fillStyle = landFill; c.fill();
      c.save(); trace(c); c.clip();
      // its sheets: each fold of the hill a little darker, the light along the top
      [[15, 'rgba(44, 74, 60, .13)'], [38, 'rgba(44, 66, 74, .13)'], [70, 'rgba(40, 52, 84, .14)'], [112, 'rgba(40, 44, 84, .16)']].forEach(([dy, q], n) => { c.beginPath(); c.moveTo(-6, h); for (let i = 0; i < N; i++) { const a = H[clamp(i + (n % 2 ? 2 : -2), 0, N - 1)]; c.lineTo(i * g.dx, yOf(a * (1 - n * 0.05)) + dy + Math.sin(i * 0.7 + n * 2) * 5); } c.lineTo(w + 6, h); c.fillStyle = q; c.fill(); });
      trace(c, 3, 0); c.strokeStyle = 'rgba(255, 255, 255, .42)'; c.lineWidth = 5; c.stroke();
      // rocks and pebbles in the ground
      for (let i = 1; i < N; i += 3) { const x = i * g.dx, y = yOf(H[i]) + 24 + rnd[i] * 44; if (H[i] > 0.52) { c.strokeStyle = 'rgba(70, 80, 104, .5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x, y - 8); c.lineTo(x + 6, y + 3); c.stroke(); } else blob(c, x, y + 12, 4 + rnd[i + 3] * 4, 3 + rnd[i + 5] * 2, 'rgba(70, 76, 60, .16)'); }
      cave();
      c.restore();
      trace(c, 0, 0); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke();
      torrent(); plants(sway); walkers();
      // the meadow in front, where the visitors stand
      const fg = c.createLinearGradient(0, low - 8, 0, h); fg.addColorStop(0, '#5fae4f'); fg.addColorStop(1, '#3c8a48'); c.fillStyle = fg; c.beginPath(); c.moveTo(-4, h + 4); c.lineTo(-4, low + 5); c.quadraticCurveTo(w * 0.25, low - 8, w * 0.5, low + 3); c.quadraticCurveTo(w * 0.78, low + 13, w + 4, low - 2); c.lineTo(w + 4, h + 4); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      for (let n = 0; n < 16; n++) { const x = (n + 0.5) / 16 * w, y = low + 16 + rnd[n + 60] * (h - low - 22); c.strokeStyle = 'rgba(190, 236, 140, .6)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 4, y - 7); c.lineTo(x, y); c.lineTo(x + 5, y - 8); c.stroke(); if (n % 3 === 0) put(c, ['pink', 'white', 'blue', 'yellow'][n % 4], x + 9, y + 4, 11, { r: sway }); }
      put(c, 'hide', w * (g.wide ? 0.93 : 0.87), h - 4, Math.min(72, (h - low) * 0.98));
      if (dark > 0.03) night();
      paintFront();
    }
    function swim() {
      const wy = waterY();
      // babies of the sea, and the neighbours of the notebook
      babies(true);
      if (pics['n-sard']) for (const [a, b, d] of P.sea) if (d < -0.45) for (let n = 0; n < 4; n++) { const q = (t * 0.045 + n * 0.09) % 1, k = q < 0.5 ? q * 2 : 2 - q * 2, x = mix(a + 2, b - 2, k) * g.dx, y = wy + (g.low - wy) * (0.5 + n % 2 * 0.12); if (yOf(hAt(x)) > y + 10) put(c, 'n-sard', x, y, 24, { flip: q >= 0.5, mid: 1 }); }
      if (pics['n-artemia']) for (const [a, b] of P.sea) for (let n = 0; n < 6; n++) { const x = mix(a, b, rnd[n + 12]) * g.dx + Math.sin(t + n) * 8, v = hAt(x); if (v < -0.08 && v > -0.4) put(c, 'n-artemia', x, wy + (yOf(v) - wy) * 0.6, 13, { mid: 1, r: Math.sin(t * 2 + n) * 0.3 }); }
      if (pics['n-ericomar']) for (let i = 2; i < N; i += 7) if (H[i] < -0.3) put(c, 'n-ericomar', i * g.dx, yOf(H[i]) + 4, 17);
    }
    function cave() {
      if (!at('ratpenat')) return;
      const w = who.ratpenat, S = g.S, x = w.tx, y = yIn('cave', x), lit = 0.35 + dark * 0.65, k = clamp((t - w.since) * 1.6, 0, 1) || (calm ? 1 : 0);
      if (!k) return;
      c.save(); c.translate(x, y + 3); c.scale(k, k);
      c.beginPath(); c.moveTo(-S * 0.86, 2); c.quadraticCurveTo(-S * 0.92, -S * 0.8, -S * 0.3, -S * 1.12); c.quadraticCurveTo(S * 0.2, -S * 1.3, S * 0.62, -S * 0.96); c.quadraticCurveTo(S * 0.98, -S * 0.6, S * 0.84, 2); c.closePath(); c.fillStyle = '#3b2d5c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.clip();
      const glow = c.createRadialGradient(0, -S * 0.3, 4, 0, -S * 0.3, S); glow.addColorStop(0, `rgba(255, 214, 120, ${lit})`); glow.addColorStop(1, 'rgba(255, 150, 160, 0)'); c.fillStyle = glow; c.fillRect(-S, -S * 1.4, S * 2, S * 1.5);
      c.fillStyle = '#5b4a82'; for (let n = -3; n < 4; n++) { c.beginPath(); c.moveTo(n * S * 0.24 - 6, -S * 1.3); c.lineTo(n * S * 0.24 + 6, -S * 1.3); c.lineTo(n * S * 0.24, -S * (0.98 - Math.abs(n) * 0.06)); c.fill(); }
      put(c, 'crystal', -S * 0.6, 3, S * 0.46, { a: 0.75 + dark * 0.25 }); put(c, 'crystal', S * 0.6, 3, S * 0.4, { flip: 1, a: 0.75 + dark * 0.25 });
      c.restore();
    }
    function torrent() {
      if (stream.length < 3) return;
      const s = stream, wide = 7 + surge * 9, pts = s.map((i) => [i * g.dx, yOf(H[i]) + 3]);
      const go = (dy = 0) => { c.beginPath(); pts.forEach(([x, y], n) => c[n ? 'lineTo' : 'moveTo'](x, y + dy)); };
      c.lineCap = c.lineJoin = 'round'; go(3); c.strokeStyle = INK; c.lineWidth = wide + 5; c.stroke(); go(3); c.strokeStyle = '#6fd3f2'; c.lineWidth = wide; c.stroke();
      go(2); c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, wide * 0.28); c.setLineDash([10, 13]); c.lineDashOffset = calm ? 0 : -t * (90 + surge * 90); c.stroke(); c.setLineDash([]);
      const [x, y] = pts[pts.length - 1]; if (!calm) for (let n = 0; n < 5; n++) blob(c, x + Math.sin(t * 5 + n * 2) * (9 + surge * 8), Math.min(y, waterY()) - Math.abs(Math.sin(t * 4 + n)) * (6 + surge * 12), 4 + n % 3, 4 + n % 3, 'rgba(255, 255, 255, .8)');
    }
    function plants(sway) {
      const wood = at('trencapinyons'), bloom = at('tortuga'), islet = at('sargantana'), isle = (i) => islet && P.of[i] === P.of[col(who.sargantana.tx)], gold = near.gold;
      const trees = [['pi', 'n-pi'], ['alzina', 'n-alzina'], ['ullastre', 'n-ullastre'], ['arbocera', 'n-arbocera']].filter(([id]) => won[id]).map(([, p]) => p);
      let tree = 0;
      for (let i = 1; i < N - 1; i++) {
        const v = H[i], k = Math.min(1, grow[i]) * (1 + Math.max(0, grow[i] - 1) * 0.6), x = i * g.dx, y = yOf(v) + 3, q = rnd[i], r = sway + (calm ? 0 : Math.sin(t * 1.4 + i) * 0.02), pop2 = { r, k: 1 };
        if (k < 0.05 || v < 0.015) continue;
        if (v < 0.07) { if (i % 4 === 1) put(c, 'lily', x, y, 19 * k, pop2); continue; }
        if (v > 0.6) { if (i % 5 === 0) put(c, 'stone', x, y + 3, 22 * k); continue; }
        if (((wood && i % 3 === 0) || (seeds.has(i) && i % 2 === 0)) && v < 0.58 && !isle(i)) { put(c, 'pine', x, y + 2, (30 + q * 12) * k, pop2); continue; }
        if (trees.length && i % 7 === 3 && v < 0.55 && !isle(i)) { const p = trees[tree++ % trees.length]; put(c, p, x, y + 2, (g.wide ? 40 : 46) * k, pop2); continue; }
        if (isle(i) || (gold && gold.has(i) && i % 2)) { put(c, 'yellow', x, y + 1, (15 + q * 5) * k, pop2); continue; }
        if (bloom || wet[i] > 0.3) { if (i % 2 || wet[i] > 0.9) { put(c, ['pink', 'white', 'blue'][i % 3], x, y + 1, (12 + q * 7) * k, pop2); continue; } }
        if (i % 6 === 2) put(c, 'bush', x, y + 3, (22 + q * 9) * k, pop2); else if (i % 3 === 1) { c.strokeStyle = '#3f8f3f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 2, y - 6 * k, x - 5 + r * 30, y - 10 * k); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - 7 * k, x + 4 + r * 30, y - 11 * k); c.stroke(); }
      }
    }
    // the babies: beside their mother or father, after a while at home; one for each level
    function babies(sea) {
      for (const id of IDS) {
        const w = who[id]; if (!at(id) || (id === 'careta')) continue;
        const fish = w.mode === 'bed' && id !== 'flamenc' || w.mode === 'surface'; if (fish !== sea) continue;
        const n = Math.min(3, api.levels[id]), s = g.S * 0.4;
        for (let i = 0; i < n; i++) {
          const k = clamp((t - w.since - 1.6 - i * 0.7) * 2.4, 0, calm ? 0 : 1) || (calm && t >= 0 ? 1 : 0); if (!k) continue;
          const side = [-1, 1, -1][i], far = [0.62, 0.66, 1.02][i], hop = calm ? 0 : Math.abs(Math.sin(t * 2.6 + i * 2 + w.x)) * 5, x = clamp(w.tx + side * far * g.S, s / 2, g.w - s / 2);
          if (sea) { const y = Math.max(w.mode === 'surface' ? wave(x) + s * 0.55 : yIn('bed', w.tx) - s * 0.2 - i * 9, waterY() + s * 0.5) + hop * 0.6; if (hAt(x) < -0.12) put(c, `b-${id}`, x, y - little(`${id}${i}`, x, y - s / 2, id), s * k, { flip: side > 0 }); }
          else if (w.mode === 'cave') { if (i < 2) put(c, `b-${id}`, w.tx + side * g.S * 0.62, yIn('cave', w.tx) - g.S * 0.62 + hop, s * 0.8 * k, { r: Math.PI }); }
          else { const v = hAt(x), y = id === 'flamenc' ? Math.min(landY(x), waterY() + s * 0.4) : Math.min(landY(x), waterY()) + 2; if (id === 'flamenc' ? v < 0.02 : v > 0) put(c, `b-${id}`, x, y - hop - little(`${id}${i}`, x, y - s / 2, id), s * k, { flip: side > 0 }); }
        }
      }
    }
    function walkers() {
      babies(false);
      // the neighbours who walk: from one end of their land to the other
      let n = 0;
      for (const id of ['ratoli', 'erico', 'calapet', 'llagost', 'puput']) { if (!pics[`n-${id}`]) continue; const run = P.land.filter(([a, b]) => b - a > 5).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (!run) break; const q = (t * (0.012 + n * 0.003) + n * 0.21) % 1, k = q < 0.5 ? q * 2 : 2 - q * 2, x = mix(run[0] + 1, run[1] - 1, k) * g.dx, jump = calm ? 0 : Math.abs(Math.sin(t * (id === 'llagost' ? 3 : 7) + n)) * (id === 'llagost' ? 15 : 2.5); put(c, `n-${id}`, x, landY(x) + 3 - jump - little(id, x, landY(x) - 10), SMALL[id], { flip: q >= 0.5 }); n++; }
      if (pics['n-oliba'] && P.land[0]) { const i = Math.round(mix(P.land[0][0], P.land[0][1], 0.8)); put(c, 'n-oliba', i * g.dx, yOf(H[i]) - 16, 20); }
      if (pics['n-xoriguer']) { const x = g.w * 0.42 + Math.sin(t * 0.3) * 30, y = g.S + 34 + Math.sin(t * 2.1) * 3; put(c, 'n-xoriguer', x, y - little('xoriguer', x, y - 12), 30); }
      if (pics['n-oreneta']) for (let i = 0; i < 4; i++) { const q = (t * 0.07 + i * 0.05) % 1.3; put(c, 'n-oreneta', (1.15 - q) * g.w, g.h * 0.2 + Math.sin(q * 14 + i) * 16 + i * 7, 22, { flip: 1 }); }
    }
    function night() {
      const { w, h } = g;
      c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(22, 26, 82, ${(dark * 0.5).toFixed(3)})`; c.fillRect(0, 0, w, h); c.restore();
      c.save(); c.globalAlpha = dark; if (nightFor > 0) { c.globalCompositeOperation = 'destination-over'; c.beginPath(); c.arc(w * 0.82, h * 0.12, 17, 0, 7); c.fillStyle = '#fff3c4'; c.fill(); for (let n = 0; n < 30; n++) blob(c, rnd[n] * w, rnd[n + 31] * g.sea * 0.7, 1.4, 1.4, `rgba(255, 255, 255, ${calm ? 0.8 : 0.5 + Math.sin(t * 2 + n) * 0.4})`); const s = c.createLinearGradient(0, 0, 0, g.sea); s.addColorStop(0, '#1b2150'); s.addColorStop(1, '#4a3f86'); c.fillStyle = s; c.fillRect(0, 0, w, h); }
      c.restore();
      // fireflies, and the light of the cave
      c.save(); c.globalAlpha = dark; const n1 = at('ratpenat') ? 22 : 8; for (let n = 0; n < n1; n++) { const x = (rnd[n + 5] * w + Math.sin(t * 0.7 + n) * 22), y = Math.min(landY(clamp(x, 0, w)), g.sea) - 10 - rnd[n + 50] * 46 + Math.cos(t * 0.9 + n * 2) * 9, a = calm ? 0.8 : 0.45 + Math.sin(t * 3 + n * 1.7) * 0.45; blob(c, x, y, 6.5, 6.5, `rgba(255, 236, 120, ${(a * 0.35).toFixed(2)})`); blob(c, x, y, 2.4, 2.4, `rgba(255, 250, 190, ${a.toFixed(2)})`); }
      if (at('ratpenat')) { const x = who.ratpenat.tx, y = yIn('cave', x) - g.S * 0.5, q = c.createRadialGradient(x, y, 8, x, y, g.S * 1.5); q.addColorStop(0, 'rgba(255, 220, 130, .5)'); q.addColorStop(1, 'rgba(255, 180, 160, 0)'); c.fillStyle = q; c.fillRect(x - g.S * 1.5, y - g.S * 1.5, g.S * 3, g.S * 3); }
      c.restore();
    }
    let clean = true;
    function paintFront() {
      const busy = bits.length || drops.length || runs.length || bubbles.length || whirl || (burst && burst.k < 3) || still;
      if (!busy && clean) return;
      f.clearRect(0, 0, g.w, g.h); clean = !busy;
      if (!busy) return;
      if (burst && burst.k < 2.9) { const k = Math.min(1, burst.k * 6) * clamp((2.9 - burst.k) * 3, 0, 1), x = burst.i * g.dx, y = yOf(H[burst.i]) + 6, wide = 15 * k, rose = at('flamenc'); const q = f.createLinearGradient(0, 0, 0, y); q.addColorStop(0, rose ? 'rgba(255, 190, 220, 0)' : 'rgba(255, 255, 255, 0)'); q.addColorStop(0.3, rose ? 'rgba(255, 190, 220, .6)' : 'rgba(225, 248, 255, .65)'); q.addColorStop(1, rose ? '#ff8fc0' : '#6fd3f2'); f.fillStyle = q; f.beginPath(); f.moveTo(x - wide * 0.6, y); f.quadraticCurveTo(x - wide * 0.7, y * 0.4, x - wide * 3.4, 0); f.lineTo(x + wide * 3.4, 0); f.quadraticCurveTo(x + wide * 0.7, y * 0.4, x + wide * 0.6, y); f.fill(); f.strokeStyle = '#fff'; f.lineWidth = 3; f.setLineDash([16, 20]); f.lineDashOffset = t * 420; f.beginPath(); f.moveTo(x, y); f.lineTo(x, 6); f.stroke(); f.setLineDash([]); }
      for (const d of still || []) {
        if (d.pic) put(f, d.pic, d.x, d.y, d.w, d);
        else if (d.rain) { f.strokeStyle = '#8fdcf7'; f.lineWidth = 2.6; f.lineCap = 'round'; f.beginPath(); f.moveTo(d.x, d.y); f.lineTo(d.x - 5, d.y - 11); f.stroke(); }
        else if (d.swirl) { f.strokeStyle = 'rgba(255, 255, 255, .75)'; f.lineWidth = 4; f.lineCap = 'round'; f.beginPath(); f.ellipse(d.x, d.y, d.r, d.r * 0.2, 0, d.a, d.a + 4.2); f.stroke(); }
        else { f.fillStyle = 'rgba(210, 244, 255, .45)'; f.strokeStyle = '#fff'; f.lineWidth = 2.6; f.beginPath(); f.arc(d.x, d.y, d.r, 0, 7); f.fill(); f.stroke(); }
      }
      if (whirl) { f.strokeStyle = 'rgba(255, 255, 255, .6)'; f.lineWidth = 4; f.lineCap = 'round'; const k = Math.min(1, whirl, 3.4 - whirl + 0.2); for (let n = 0; n < 8; n++) { const y = g.low - n / 8 * (g.low - 30), r = (g.w * 0.1 + n * g.w * 0.045) * k; f.beginPath(); f.ellipse(g.w / 2 + Math.sin(t * 5 + n) * 9, y, r, r * 0.2, 0, t * 7 + n, t * 7 + n + 4.2); f.stroke(); } }
      for (const d of drops) {
        f.globalAlpha = clamp((d.y - 4) / 34, 0, 1); // they melt into the sky before the edge of the scene
        if (d.what === 'rain') { f.strokeStyle = '#8fdcf7'; f.lineWidth = 2.6; f.lineCap = 'round'; f.beginPath(); f.moveTo(d.x, d.y); f.lineTo(d.x - d.vx * 0.03, d.y - 9); f.stroke(); }
        else if (d.what === 'drop') blob(f, d.x, d.y, d.s * 0.62, d.s * 0.8, d.pink ? '#ff9dc4' : '#8fe0f7');
        else if (d.what === 'rose') blob(f, d.x, d.y, d.s, d.s, 'rgba(255, 122, 176, .9)');
        else if (d.what === 'bubble') { f.strokeStyle = '#fff'; f.lineWidth = 2.4; f.beginPath(); f.arc(d.x, d.y, d.s + 3, 0, 7); f.stroke(); }
        else if (d.what === 'star') { f.save(); f.translate(d.x, d.y); f.rotate(d.r); f.fillStyle = '#ffe27a'; f.beginPath(); for (let n = 0; n < 10; n++) { const a = n * Math.PI / 5, r = n % 2 ? 4 : 10; f.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } f.closePath(); f.fill(); f.strokeStyle = INK; f.lineWidth = 1.6; f.stroke(); f.restore(); }
        else if (d.what === 'feather') { f.save(); f.translate(d.x, d.y); f.rotate(d.r * 0.4); blob(f, 0, 0, 12, 4, '#5d5274'); f.restore(); }
        else put(f, d.what === 'dolphin' ? 'b-dofi' : d.what, d.x, d.y, d.what === 'dolphin' ? 32 : d.what === 'leaf' ? 22 : 18, { r: d.r, mid: 1 });
      }
      f.globalAlpha = 1;
      for (const r of runs) {
        if (r.kind === 'dolphin' && r.k > 0) put(f, 'b-dofi', mix(r.x0, r.x1, r.k), g.sea - Math.sin(r.k * Math.PI) * (g.sea - g.S * 1.5), 34, { r: (r.x1 > r.x0 ? 1 : -1) * (r.k - 0.5) * 2, flip: r.x1 < r.x0, mid: 1 });
        if (r.kind === 'hatch' && r.y != null) put(f, 'little', r.x, (r.swim ? wave(r.x) + 6 : r.y + 1) - Math.abs(Math.sin(t * 12 + r.i)) * 3, 21, { flip: r.d < 0, r: Math.sin(t * 12 + r.i) * 0.12, a: r.swim ? r.swim / 1.6 : 1 });
        if (r.kind === 'flock' && r.k > 0) { const a = r.k * 6.28, x = mix(r.x, g.w / 2, Math.sin(r.k * Math.PI)) + Math.sin(a) * g.w * 0.46 - (r.i % 2 ? 1 : -1) * r.i * 5, y = r.y - Math.sin(r.k * Math.PI) * (r.y - g.S * 0.9) + r.i * 5; put(f, 'bird', x, y, 42, { flip: Math.cos(a) < 0, mid: 1, k: 0.7 + Math.abs(Math.sin(t * 11 + r.i)) * 0.45 }); }
        if (r.kind === 'bat' && r.k > 0) { const a = r.k * 9 + r.i, q = Math.sin(r.k * Math.PI); put(f, 'bat', mix(r.x, g.w / 2, q) + Math.cos(a) * g.w * 0.42 * q, mix(r.y, g.h * 0.28, q) + Math.sin(a * 1.4) * g.h * 0.2 * q, 30, { k: 0.55 + Math.abs(Math.sin(t * 16 + r.i)) * 0.6, mid: 1 }); }
      }
      for (const b of bubbles) { f.fillStyle = 'rgba(210, 244, 255, .35)'; f.strokeStyle = '#fff'; f.lineWidth = 2.6; f.beginPath(); f.arc(b.x, b.y, b.r, 0, 7); f.fill(); f.stroke(); blob(f, b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.2, b.r * 0.14, '#fff'); }
      for (const b of bits) { f.globalAlpha = clamp(b.life * 2, 0, 1); if (b.leaf) blob(f, b.x, b.y + Math.sin(b.x * 0.04) * 8, 7, 3.4, b.c); else blob(f, b.x, b.y, b.r, b.r, b.c); }
      f.globalAlpha = 1;
    }

    // ---------- The one clock ----------
    api.every(300, () => { beat = performance.now(); });
    function frame(now) {
      cancelAnimationFrame(raf);
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!g || document.hidden || now - beat > 900) return;
      if (calm && !grabs.size && !burst && !dirty && !Object.values(who).some((w) => w.held || w.body || Math.abs(w.x - w.tx) > 1) && Math.abs(tide - tideTo) < 0.01) return;
      gone = api.away; try { step(dt); paint(); } finally { gone = null; } dirty = false;
    }

    // ---------- Her fingers ----------
    const spot = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const keep = () => { api.set('land', H.map((v) => Math.round(v * 100))); if (!api.get('pulled', 0)) api.set('pulled', 1); };
    box.addEventListener('pointerdown', (e) => {
      if (!g || e.button || burst || e.target.closest('button')) return;
      const [x, y] = spot(e), b = bubbles.find((q) => Math.hypot(q.x - x, q.y - y) < q.r + 14), cx = sky.x * g.w, cy = sky.y * g.h;
      unhand();
      if (b) { b.pop = 1; return; }
      e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ }
      if (Math.abs(x - cx) < 56 && Math.abs(y - cy) < 36) { sky.held = { id: e.pointerId, dx: cx - x, dy: cy - y }; M.sounds.pop(); return; }
      if (y < Math.min(landY(x), g.sea) - 60) { wind = Math.max(wind, 0.35); return; }
      heal = null; grabs.set(e.pointerId, { x, y, off: y - landY(x), t0: t, hot: 0 });
      box.dataset.at = 'pull';
    });
    box.addEventListener('pointermove', (e) => {
      const q = grabs.get(e.pointerId), [x, y] = g ? spot(e) : [0, 0];
      if (q) { q.x = clamp(x + (q.to || 0), 0, g.w); q.y = y; }
      if (sky.held && sky.held.id === e.pointerId) { sky.x = clamp((x + sky.held.dx) / g.w, 0.08, 0.92); sky.y = clamp((y + sky.held.dy) / g.h, 0.06, 0.36); sky.held.moved = true; dirty = true; }
    });
    const up = (e) => {
      if (sky.held && sky.held.id === e.pointerId) { if (!sky.held.moved) N1(700, 0, 0.3, 'sine', 0.1, 300); sky.rain = 3; sky.held = null; }
      const q = grabs.get(e.pointerId); if (!q) return;
      grabs.delete(e.pointerId); if (q.by) { q.moved = true; api.after(80, () => { delete q.by.dataset.moved; }); }
      if (!burst) box.dataset.at = 'rest';
      if (q.moved) { place(); keep(); }
      else if (g) { const i = col(q.x), b = small.map((o) => [Math.hypot(o.x - q.x, o.y - q.y), o]).sort((a, b) => a[0] - b[0])[0]; if (b && b[0] < 26) { hopped = { key: b[1].key, end: t + 0.7 }; N1(880, 0, 0.1, 'triangle', 0.12); N1(1175, 0.09, 0.14, 'triangle', 0.12); puffs(b[1].x, b[1].y, ['#ff8fc4', '#ffd23f', '#fff'], 7, 0.6); if (b[1].id) power(b[1].id); dirty = true; return; } if (H[i] < 0 && q.y > waterY() - 8) splash(q.x, 0.9); else { sown(i, 1.3); wet[i] = 1; sown(Math.min(N - 1, i + 1), 1.2); puffs(q.x, landY(q.x), ['#8fd05f', '#ffe27a'], 6, 0.6); N1(587, 0, 0.14, 'triangle', 0.13); } }
      dirty = true;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => box.addEventListener(k, up));

    // An animal can be carried, and thrown
    function carry(el, w) {
      let d = null;
      el.addEventListener('pointerdown', (e) => { if (e.button || !mine(w.id) || !g || burst || whirl) return; unhand(); d = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, at: performance.now(), t0: performance.now() }; try { el.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ } });
      el.addEventListener('pointermove', (e) => {
        if (!d || d.id !== e.pointerId || !g) return;
        if (!d.on) { const ax = Math.abs(e.clientX - d.x), ay = Math.abs(e.clientY - d.y); if (Math.hypot(ax, ay) < 9) return;
          // a slow pull straight up or down from whoever stands on the top is for the land; sideways or quick, it is carried
          const peak = H.indexOf(Math.max(...H)) * g.dx;
          if (ay > ax * 1.6 && Math.hypot(ax, ay) / Math.max(1, performance.now() - d.t0) < 0.9 && w.mode === 'ground' && !w.body && !w.leap && !w.dash && Math.abs(w.x - peak) < g.S * 0.6 && Math.max(...H) > 0.2) { const [x, y] = spot(e), to = peak - x; el.dataset.moved = '1'; d = null; heal = null; box.dataset.at = 'pull'; grabs.set(e.pointerId, { x: peak, y, off: y - landY(peak), t0: t, hot: 0, by: el, to }); return; }
          d.on = true; el.dataset.moved = '1'; w.drag = 1; w.body = w.leap = w.dash = w.tour = null; M.sounds.pop(); }
        const [x, y] = spot(e), now = performance.now(), ms = Math.max(8, now - d.at);
        d.vx = mix(d.vx, (x - (d.px == null ? x : d.px)) / ms * 1000, 0.4); d.vy = mix(d.vy, (y - (d.py == null ? y : d.py)) / ms * 1000, 0.4); d.px = x; d.py = y; d.at = now;
        w.held = { x: clamp(x, g.S / 2, g.w - g.S / 2), y: clamp(y + g.S * 0.5, g.S, g.low) }; dirty = true;
      });
      const drop = (e) => { if (!d || d.id !== e.pointerId) return; const q = d; d = null; if (!q.on) return; w.held = null; w.drag = 0; api.after(80, () => { delete el.dataset.moved; }); w.body = calm ? null : { vx: clamp(q.vx, -700, 700), vy: clamp(q.vy, -800, 500), spin: clamp(q.vx / 60, -9, 9), end: t + 5, shell: w.id === 'tortuga' ? 1 : 0 }; };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => el.addEventListener(k, drop));
      el.addEventListener('click', () => { if (!el.dataset.moved) { if (mine(w.id) && !w.home && g) askNow(w.id); power(w.id); } });
    }
    const leafSvg = PIC.leaf.replace(/ (width|height)="\d+"/g, '');
    for (const id of IDS) {
      const a = document.createElement('div'); a.className = 'animals-at';
      a.innerHTML = `<div class="animals-turn"><i class="animals-bub"></i><i class="animals-raft"><svg viewBox="0 0 70 14" preserveAspectRatio="none"><path d="M3 4 Q35 -1 67 4 Q66 13 58 13 H12 Q4 13 3 4 Z" fill="#c98a4b" ${st(2.6)}/><path d="M12 7 h46" stroke="#e8b77c" stroke-width="2"/></svg></i><i class="animals-leaf">${leafSvg}</i></div>`;
      const el = api.prize(id); el.classList.add('animals-p'); a.firstElementChild.appendChild(el);
      who[id] = { id, at: a, turn: a.firstElementChild, el, since: -9, home: false }; carry(el, who[id]); box.insertBefore(a, front);
    }

    // ---------- A finger shows it, once: the mountain goes up with it ----------
    let hand = null;
    function unhand() { if (hand) { hand.el.remove(); grabs.delete('hand'); clearTimeout(hand.t); hand = null; place(); } }
    function show() {
      if (hand || !g || burst) return;
      const el = document.createElement('i'), x = g.w * 0.47; el.className = 'animals-hand'; el.innerHTML = PIC.hand; box.appendChild(el);
      const y0 = landY(x) + 8, y1 = y0 - g.up * 0.34; el.style.transform = `translate(${x - 18}px, ${y0}px)`;
      hand = { el }; api.say(T.pull);
      if (calm) return;
      const was = H.slice(), q = { x, y: y0, off: y0 - landY(x), t0: t, hot: 0 }, move = (a, b, ms, then) => { const s = performance.now(); const go = () => { if (!hand || dead) return; const k = Math.min(1, (performance.now() - s) / ms), e = k * k * (3 - 2 * k); q.y = mix(a, b, e); el.style.transform = `translate(${x - 18}px, ${q.y}px)`; if (k < 1) requestAnimationFrame(go); else then(); }; go(); };
      hand.t = setTimeout(() => { if (!hand || dead) return; grabs.set('hand', q); move(y0, y1, 1100, () => move(y1, y0, 1000, () => { if (!hand) return; grabs.delete('hand'); heal = was; hand.t = setTimeout(() => { if (hand) { unhand(); if (!api.get('pulled', 0) && ++shows < 3) api.after(5000, show); } }, 500); })); }, 500);
    }
    let shows = 0, heal = null; // the land as it was before the finger that shows

    layout();
    const watch = new ResizeObserver(() => { if (!g || g.w !== stage.clientWidth || g.h !== stage.clientHeight) { landFill = null; layout(); } });
    watch.observe(stage);
    for (let i = 0; i < N; i++) grow[i] = H[i] > 0 ? 1 : 0;
    raf = requestAnimationFrame(frame);
    if (!api.get('pulled', 0) && IDS.some(mine)) api.after(1100, show);
    // now and then somebody does something without being asked
    api.every(9000, () => { if (grabs.size || burst || whirl || nightFor > 0) return; const list = IDS.filter((id) => at(id) && !['voltor', 'anfos', 'ratpenat'].includes(id)); if (list.length && Math.random() < 0.5) power(M.pick(list), true); });
    own.look = () => ({ land: H.slice(), sand: H.reduce((a, b) => a + b, 0), home: IDS.filter((id) => who[id].home), away: homeless(H), burst: !!burst, bits: bits.length + drops.length, runs: runs.length, bubbles: bubbles.length, tide, dark, folk: folk.filter((id) => pics[`n-${id}`]).length, x: (id) => [who[id].x, who[id].y, who[id].mode], g });
    own.set = (land) => { land.forEach((v, i) => { H[i] = v; }); place(); dirty = true; };
    own.power = power;

    return {
      // the newcomer is in its place, and at once it shows what it does
      arrive(id) { const w = who[id]; api.paint(w.el); w.home = false; w.x = null; place(); w.x = w.tx; w.y = yIn(w.mode, w.tx, w.alt); w.body = w.leap = w.tour = w.dash = w.held = null; w.lift = 0; who0(0.001); dirty = true; if (calm) paint(); api.after(2600, () => power(id)); return w.el; },
      destroy() { dead = true; cancelAnimationFrame(raf); watch.disconnect(); if (hand) clearTimeout(hand.t); own.look = own.set = own.power = null; },
    };
  }
  W.mount('animals', mount);
})();
