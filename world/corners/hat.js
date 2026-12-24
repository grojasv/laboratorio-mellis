// La capelleria d'en Capell: the corner of Què tenc al cap? on L'illa de les Mellis (docs/WORLD.md).
// Twelve alive hats with bold silhouettes, their shared world backdrops, and their tricks; the shop scene lives in hat-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  const INK = '#3a3a5c';
  const O = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const P = (d, fill = 'none', w = 4, c = INK) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
  const C = (x, y, r, fill, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const E = (x, y, rx, ry, fill, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
  const R = (x, y, w, h, rx, fill, sw = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
  const star = (x, y, r, fill, sw = 2.5) => P('M' + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.48 : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join('L') + 'Z', fill, sw);

  const svg = (body) => `<svg viewBox="0 0 100 100">${body}</svg>`;

  // Cute expressive face on each hat prize (shy smile at lv1, happy open laugh at lv2+)
  const face = (x, y, lv, gap = 11, k = 1, light = false) => {
    const eye = (ex) => C(ex, y, 4.4 * k, light ? '#fff' : INK, 0)
      + (light ? C(ex, y, 2.3 * k, INK, 0) : C(ex + 1.4 * k, y - 1.5 * k, 1.6 * k, '#fff', 0));
    const cheek = (cx) => C(cx, y + 6 * k, 3 * k, '#ff8fbd', 0);
    const mouth = lv >= 2
      ? P(`M${x - 6.5 * k} ${y + 5.5 * k}H${x + 6.5 * k}Q${x + 5.5 * k} ${y + 14.5 * k} ${x} ${y + 14.5 * k}Q${x - 5.5 * k} ${y + 14.5 * k} ${x - 6.5 * k} ${y + 5.5 * k}Z`, '#e54b6b', 2.8)
      : P(`M${x - 5 * k} ${y + 6.5 * k}Q${x} ${y + 11 * k} ${x + 5 * k} ${y + 6.5 * k}`, 'none', 3, light ? '#fff' : INK);
    return eye(x - gap) + eye(x + gap) + cheek(x - gap * 1.6) + cheek(x + gap * 1.6) + mouth;
  };

  // Pure wearable hat art (no face): used both inside prize draw() and when stacked on models in hat-scene.js & games/hat/
  const HAT_BODY = {
    tophat(lv) {
      const ears = lv >= 2 ? P('M64 26Q60 2 71 4Q78 6 73 28Z', '#fffdf8', 3.5) + P('M67 24Q65 10 70 11Q73 12 71 24Z', '#ffb3d9', 0)
        + P('M75 28Q84 4 92 10Q96 16 83 32Z', '#fffdf8', 3.5) + P('M78 27Q84 12 88 15Q90 18 82 28Z', '#ffb3d9', 0) : '';
      const feather = P('M77 44Q98 18 89 40Q99 30 85 52Z', '#2ec4b6', 3);
      const dots = lv >= 3 ? star(38, 76, 4.5, '#fff6c9', 1.6) + star(62, 76, 4.5, '#fff6c9', 1.6) : '';
      return ears + feather
        + E(50, 88, 45, 9, '#9e2b6b')
        + P('M22 86L26 24Q50 14 74 24L78 86Q50 96 22 86Z', '#c9498a')
        + E(50, 24, 24, 6.5, '#e06da8', 3.5)
        + P('M23 70Q50 80 77 70L78 85Q50 95 22 85Z', '#ffd23f', 3.5) + dots;
    },
    sunhat(lv) {
      const flower = lv >= 2
        ? [0, 60, 120, 180, 240, 300].map((a) => {
            const rad = a * Math.PI / 180;
            return C(74 + Math.cos(rad) * 8, 56 + Math.sin(rad) * 8, 4.5, '#ffd23f', 2.4);
          }).join('') + C(74, 56, 5, '#b85d19', 2.4)
        : '';
      const beads = lv >= 3 ? [30, 40, 50, 60, 70].map((x) => C(x, 68, 2.6, '#2ec4b6', 1.5)).join('') : '';
      const bow = P('M18 68L8 59V77Z M18 68L28 60V76Z', '#ff5d8f', 3) + C(18, 68, 4, '#ff5d8f', 2.6);
      return P('M4 76Q50 56 96 76Q94 94 50 96Q6 94 4 76Z', '#f6c85f')
        + P('M14 78Q50 67 86 78', 'none', 2.5, '#d1982e')
        + P('M22 72Q22 24 50 24Q78 24 78 72Q50 80 22 72Z', '#ffe082')
        + P('M22 64Q50 74 78 64L78 73Q50 82 22 73Z', '#ff5d8f', 3.5)
        + bow + beads + flower;
    },
    cap(lv) {
      const bolt = lv >= 2 ? P('M72 20L63 36H72L66 50L82 32H73Z', '#ffd23f', 3) : '';
      const stripes = lv >= 3 ? P('M28 32Q46 28 60 36M24 44Q44 40 62 46', 'none', 3, '#ff5d8f') : '';
      return P('M44 74Q74 70 96 82Q92 94 64 92Q44 92 38 86Z', '#1f6feb')
        + P('M12 82Q12 24 50 24Q82 24 84 74Q50 86 12 82Z', '#3a86ff')
        + P('M50 24Q42 50 44 80', 'none', 3, '#1f6feb')
        + C(50, 22, 6, '#ffd23f', 3.5)
        + stripes + bolt;
    },
    helmet(lv) {
      const beam = lv >= 2 ? P('M84 34L98 22V48Z', '#fff3a1', 0) + R(74, 30, 12, 12, 3, '#ffd23f', 3) : '';
      const stripe = lv >= 3 ? P('M18 68Q50 78 82 68', 'none', 4, '#fff8d8') : '';
      return beam
        + P('M8 80Q8 26 50 24Q92 26 92 80L96 90Q50 98 4 90Z', '#e5383b')
        + P('M42 26Q50 12 58 26V52H42Z', '#ffd23f', 3.5)
        + P('M6 80Q50 92 94 80L96 90Q50 98 4 90Z', '#c1121f', 3.5)
        + star(50, 39, 7, '#fffdf5', 2)
        + stripe;
    },
    grad(lv) {
      const bulb = lv >= 2 ? C(82, 22, 9, '#fff3a1', 3) + P('M78 31H86M80 35H84', 'none', 3) : '';
      const trim = lv >= 3 ? P('M10 42L50 26L90 42', 'none', 3, '#ffd23f') : '';
      return bulb
        + P('M24 50V82Q50 96 76 82V50Z', '#5a45a8')
        + P('M4 42L50 22L96 42L50 62Z', '#7459d1')
        + trim
        + P('M50 42L16 50V76', 'none', 4, '#ffd23f')
        + P('M10 76H22L24 90H8Z', '#ffd23f', 3)
        + C(50, 42, 4.5, '#ffd23f', 2.5);
    },
    cowboy(lv) {
      const lasso = lv >= 2 ? E(86, 36, 11, 15, 'none', 4) + E(86, 36, 11, 15, 'none', 2) : '';
      const starBadge = lv >= 2 ? star(50, 38, 8.5, '#ffd23f', 2.4) : '';
      const stitch = lv >= 3 ? P('M18 76Q50 90 82 76', 'none', 2.6, '#ffe082') : '';
      return (lv >= 2 ? `<ellipse cx="86" cy="36" rx="10" ry="15" fill="none" stroke="${INK}" stroke-width="6"/><ellipse cx="86" cy="36" rx="10" ry="15" fill="none" stroke="#ffd23f" stroke-width="2.6"/>` : '')
        + P('M4 66Q12 96 50 94Q88 96 96 66Q84 74 74 72Q50 82 26 72Q16 74 4 66Z', '#b86b35')
        + P('M24 72L30 28Q40 16 50 26Q60 16 70 28L76 72Q50 82 24 72Z', '#d68949')
        + P('M25 62Q50 72 75 62L76 73Q50 83 24 73Z', '#e5383b', 3.5)
        + starBadge + stitch;
    },
    party(lv) {
      const horn = lv >= 2 ? P('M72 72L96 58Q98 66 90 72Q82 76 74 79Z', '#2ec4b6', 3) + C(94, 62, 4, '#ffd23f', 2.4) : '';
      const dots = lv >= 3 ? C(40, 48, 3.2, '#fff', 0) + C(58, 56, 3.2, '#fff', 0) + C(50, 38, 3.2, '#fff', 0) : '';
      return horn
        + P('M20 88L50 18L80 88Q50 98 20 88Z', '#ff6fb5')
        + P('M34 55L66 55L71 67L29 67Z', '#ffd23f', 0)
        + P('M41 38L59 38L63 48L37 48Z', '#2ec4b6', 0)
        + P('M20 88L50 18L80 88Q50 98 20 88Z', 'none', 4)
        + [24, 37, 50, 63, 76].map((x) => C(x, 89, 6.5, '#ffd23f', 3)).join('')
        + C(50, 17, 10, '#ffd23f', 3.5)
        + dots;
    },
    witch(lv) {
      const moon = lv >= 2 ? P('M56 30A9 9 0 1 0 56 46A6.5 6.5 0 1 1 56 30Z', '#ffd23f', 2.5) : '';
      const wand = lv >= 2 ? P('M78 72L94 34', 'none', 5, INK) + P('M78 72L94 34', 'none', 2.4, '#c77dff') + star(94, 32, 7.5, '#ffd23f', 2) : '';
      const stars = lv >= 3 ? star(38, 46, 4.5, '#ffd23f', 1.5) + star(64, 52, 4, '#2ec4b6', 1.5) : '';
      return wand
        + E(50, 86, 46, 10, '#4f2d8c')
        + P('M22 82L44 16Q56 12 72 22Q58 26 60 36L78 82Q50 92 22 82Z', '#693cb8')
        + P('M25 69Q50 78 75 69L78 81Q50 91 22 81Z', '#ff9f1c', 3.5)
        + R(43, 70, 14, 13, 3, '#ffd23f', 3)
        + moon + stars;
    },
    chef(lv) {
      const spoon = lv >= 2 ? P('M74 62L92 26', 'none', 6, INK) + P('M74 62L92 26', 'none', 3, '#e09f56') + E(92, 23, 6.5, 9, '#e09f56', 3) : '';
      const hearts = lv >= 3 ? C(34, 83, 3.2, '#ff5d8f', 1.5) + C(50, 85, 3.2, '#ffd23f', 1.5) + C(66, 83, 3.2, '#ff5d8f', 1.5) : '';
      return spoon
        + P('M24 66Q8 58 12 40Q16 24 34 26Q40 12 50 14Q60 12 66 26Q84 24 88 40Q92 58 76 66Z', '#fffdf7')
        + P('M38 30Q36 46 38 62M50 26V62M62 30Q64 46 62 62', 'none', 2.8, '#c9d2e3')
        + P('M24 62H76V89Q50 97 24 89Z', '#fffdf7')
        + P('M24 76Q50 84 76 76V89Q50 97 24 89Z', '#2ec4b6', 3.5)
        + hearts;
    },
    guard(lv) {
      const plume = lv >= 2 ? P('M14 50Q2 30 14 20Q24 24 22 48Z', '#e5383b', 3.5) : '';
      const horn = lv >= 2 ? P('M78 72L96 64V80Z', '#ffd23f', 3) : '';
      const braid = lv >= 3 ? P('M30 28Q50 38 70 28', 'none', 3.5, '#ffd23f') : '';
      return plume + horn
        + P('M22 86Q16 56 22 26Q26 12 50 12Q74 12 78 26Q84 56 78 86Q50 94 22 86Z', '#3b3355')
        + P('M20 76Q50 94 80 76', 'none', 6, '#ffd23f')
        + P('M20 76Q50 94 80 76', 'none', 2.4, INK)
        + R(24, 72, 52, 8, 3, '#e5383b', 3)
        + braid;
    },
    santa(lv) {
      const holly = lv >= 2 ? P('M18 68Q8 58 18 52Q26 56 26 68Z M32 68Q42 58 32 52Q24 56 24 68Z', '#2fb364', 2.8) + C(25, 66, 3.8, '#e5383b', 2) : '';
      const bell = lv >= 2 ? C(86, 62, 9, '#ffd23f', 3.2) + P('M80 65H92', 'none', 2.4) : C(86, 60, 9.5, '#fffdf7', 3.5);
      const flakes = lv >= 3 ? star(42, 42, 4, '#fff', 1.2) + star(60, 48, 3.5, '#fff', 1.2) : '';
      return P('M18 76Q22 20 56 18Q84 20 88 54L74 56Q68 38 56 44L78 76Z', '#e5383b')
        + bell
        + R(10, 72, 74, 21, 10, '#fffdf7', 4)
        + holly + flakes;
    },
    crown(lv) {
      const glint = lv >= 2 ? star(14, 22, 7, '#fff6c9', 2) + star(86, 22, 7, '#fff6c9', 2) : '';
      const pearls = lv >= 3 ? [26, 38, 50, 62, 74].map((x) => C(x, 86, 3, '#fffdf7', 2)).join('') : '';
      return glint
        + P('M22 68Q24 26 50 26Q76 26 78 68Z', '#9b5de5')
        + P('M14 88L10 34L32 52L50 22L68 52L90 34L86 88Q50 96 14 88Z', '#ffd23f')
        + C(10, 31, 5.5, '#ff5d8f', 3) + C(50, 19, 6.5, '#ff5d8f', 3) + C(90, 31, 5.5, '#ff5d8f', 3)
        + C(50, 44, 5.5, '#e5383b', 2.4) + C(28, 60, 4.5, '#2ec4b6', 2.4) + C(72, 60, 4.5, '#3a86ff', 2.4)
        + pearls;
    },
  };

  // Where the face sits on each hat prize: [x, y, gap, scale, lightEyes]
  const FACE_AT = {
    tophat: [50, 49, 10, 0.95, false],
    sunhat: [50, 46, 10, 0.92, false],
    cap: [44, 53, 10, 0.95, false],
    helmet: [50, 61, 12, 0.96, false],
    grad: [50, 68, 10, 0.88, true],
    cowboy: [50, 50, 10, 0.9, false],
    party: [50, 66, 9, 0.86, false],
    witch: [50, 54, 9.5, 0.9, true],
    chef: [50, 46, 11, 0.95, false],
    guard: [50, 48, 11, 0.96, true],
    santa: [46, 56, 10, 0.9, false],
    crown: [50, 68, 11, 0.92, false],
  };

  const hatTop = (id, lv = 2) => svg(HAT_BODY[id](lv));
  const draw = (id) => (lv) => {
    const [fx, fy, gap, k, light] = FACE_AT[id];
    return svg(HAT_BODY[id](lv) + face(fx, fy, lv, gap, k, light));
  };

  // ---------- Signature tricks for each of the 12 hats ----------
  const N = W.note, bits = (el, s, n, o) => W.bits(el, s, n, o);
  const at = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${a}deg) scale(${sx}, ${sy})` }), rest = at(0, 0);
  const run = (el, frames, ms, origin = '50% 92%') => {
    if (M.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = origin;
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((ok) => { a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 300); });
  };
  const tune = (list, gap, type = 'triangle', vol = 0.14, dur = 0.2) => list.forEach((f, i) => f && N(f, i * gap, dur, type, vol));
  const TRICK = {
    tophat(el) { tune([523, 659, 784, 1047], 0.12, 'sine', 0.13); bits(el, ['🐰', '✨', '🕊️'], 7, { up: true, y: 0.1 }); return run(el, [rest, at(0, 8, 0, 1.16, 0.8), at(0, -42, -12, 0.92, 1.15), at(0, -34, 12), at(0, 0, 0, 1.12, 0.88), rest], 1400); },
    sunhat(el) { tune([659, 784, 880, 1047, 880], 0.16, 'sine', 0.12); bits(el, ['🌻', '☀️', '🕶️'], 6, { up: true, y: 0.1 }); return run(el, [rest, at(-10, -14, -14), at(12, -24, 14), at(-8, -14, -10), rest], 1500); },
    cap(el) { N(320, 0, 0.35, 'sawtooth', 0.06, 980); N(980, 0.45, 0.3, 'triangle', 0.14, 520); bits(el, ['⚡', '⚽', '💨'], 7); return run(el, [rest, at(-18, 0, -12), at(24, -44, 180), at(10, -30, 360), at(0, 0, 360, 1.15, 0.85), at(0, 0, 360)], 1300, '50% 60%'); },
    helmet(el) { [0, 0.26, 0.52, 0.78].forEach((t, i) => N(i % 2 ? 780 : 540, t, 0.22, 'sine', 0.14, i % 2 ? 540 : 780)); bits(el, ['🚨', '💧', '💦'], 8, { up: true, y: 0.1 }); return run(el, [rest, at(0, -10, -10, 1.08), at(0, -10, 10, 1.08), at(0, -18, -10, 1.12), at(0, 0, 0, 1.1, 0.9), rest], 1300); },
    grad(el) { tune([523, 659, 784, 988, 1047], 0.14, 'triangle', 0.14); bits(el, ['💡', '📚', '⭐'], 7, { up: true, y: 0.1 }); return run(el, [rest, at(0, -28, -8), at(0, -56, 360, 1.08), at(0, -24, 360), at(0, 0, 360, 1.1, 0.9), at(0, 0, 360)], 1500, '50% 50%'); },
    cowboy(el) { tune([392, 494, 587, 392, 659, 784], 0.12, 'triangle', 0.15); bits(el, ['🤠', '⭐', '🐎'], 6, { up: true }); return run(el, [rest, at(-14, -20, -16), at(14, 0, 8), at(-14, -26, -18), at(14, -12, 16), rest], 1400); },
    party(el) { tune([523, 659, 784, 1047, 784, 1047], 0.11, 'square', 0.06); bits(el, ['🎉', '🎈', '🎊', '✨'], 10, { up: true, y: 0 }); return run(el, [rest, at(0, 8, 0, 1.18, 0.78), at(-12, -38, -15), at(12, -44, 15), at(0, -24, -8), rest], 1400); },
    witch(el) { tune([784, 932, 1175, 1397, 1568], 0.12, 'sine', 0.11); bits(el, ['✨', '🌙', '🐸', '🪄'], 9); return run(el, [rest, at(0, -22, -10, 1.06), at(12, -52, 14, 0.96), at(-12, -46, -14, 1.08), at(0, -18, 6), rest], 1600); },
    chef(el) { tune([392, 523, 659, 523, 784], 0.14, 'triangle', 0.14); bits(el, ['🥞', '🥐', '🥄', '✨'], 8, { up: true, y: 0, fall: 50 }); return run(el, [rest, at(0, 6, 0, 1.15, 0.84), at(0, -34, -14, 0.95, 1.14), at(0, 6, 0, 1.14, 0.86), at(0, -28, 14), rest], 1400); },
    guard(el) { [0, 0.24, 0.48, 0.72].forEach((t, i) => N(i % 2 ? 330 : 220, t, 0.14, 'square', 0.07)); N(659, 0.96, 0.35, 'sawtooth', 0.06); bits(el, ['🎺', '💂', '😂'], 6, { up: true }); return run(el, [rest, at(-10, -10, -4), at(0, 0, 0), at(10, -10, 4), at(0, 0, 0), at(0, -24, 8, 1.12), rest], 1500); },
    santa(el) { tune([659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659], 0.1, 'sine', 0.11, 0.14); bits(el, ['❄️', '🔔', '🎁'], 9, { fall: 55, y: 0 }); return run(el, [rest, at(-8, -14, -12), at(8, -14, 12), at(-8, -18, -12), at(8, -18, 12), rest], 1500); },
    crown(el) { tune([523, 523, 784, 1047], 0.16, 'triangle', 0.16, 0.32); bits(el, ['👑', '💎', '✨', '⭐'], 10, { up: true, y: 0 }); return run(el, [rest, at(0, -8, 0, 1.16), at(0, -34, -8, 1.12), at(0, -34, 8, 1.12), at(0, -42, 0, 1.2), rest], 1500); },
  };

  // Same order as HATS in games/hat/hat.js and before() in games.js. Never rename an id!
  const prizes = [
    ['tophat', L('El copalta', 'La chistera', 'The top hat'), ['walks', 'glows']],
    ['sunhat', L('La pamela', 'La pamela', 'The sun hat'), ['flies', 'dances']],
    ['cap', L('La gorra', 'La gorra', 'The cap'), ['walks', 'rolls']],
    ['helmet', L('El casc', 'El casco', 'The helmet'), ['walks', 'glows']],
    ['grad', L('El birret', 'El birrete', 'The graduation cap'), ['flies']],
    ['cowboy', L('El capell de vaquer', 'El sombrero vaquero', 'The cowboy hat'), ['walks', 'dances']],
    ['party', L('El capell de festa', 'El gorro de fiesta', 'The party hat'), ['walks', 'dances']],
    ['witch', L('El capell de bruixa', 'El sombrero de bruja', "The witch's hat"), ['flies', 'glows']],
    ['chef', L('El capell de cuinera', 'El gorro de cocinera', "The chef's hat"), ['walks']],
    ['guard', L('El capell de guàrdia', 'El gorro de guardia', "The guard's hat"), ['walks', 'sings']],
    ['santa', L('El capell del Pare Noel', 'El gorro de Papá Noel', "Santa's hat"), ['flies', 'sings']],
    ['crown', L('La corona', 'La corona', 'The crown'), ['walks', 'glows']],
  ].map(([id, name, traits]) => ({ id, name, traits, trick: TRICK[id], draw: draw(id) }));

  // ---------- The landmark on the island: grows visibly at 0, 1..5, 6..11, and 12 (all) ----------
  const mine = (n) => {
    const lv = (W.levels && W.levels('hat')) || {};
    return [...prizes].sort((a, b) => !!lv[b.id] - !!lv[a.id]).slice(0, n);
  };
  const showHat = (z, x, y, w) => (z ? hatTop(z.id, 2).replace('<svg ', `<svg x="${x}" y="${y - w}" width="${w}" height="${w}" overflow="visible" `) : '');
  const miniCapell = (x, y, s, gold) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${P('M14 -10Q28 -30 18 -12Q28 -22 18 -4Z', '#2ec4b6', 3)}
    ${E(0, 12, 24, 6, gold ? '#e0a800' : '#9e2b6b', 3.5)}
    ${P('M-16 11L-13 -16Q0 -23 13 -16L16 11Q0 17 -16 11Z', gold ? '#ffd23f' : '#c9498a', 3.5)}
    ${P('M-15 3Q0 9 15 3L16 11Q0 17 -16 11Z', gold ? '#ff5d8f' : '#ffd23f', 3)}
    ${C(-6, -5, 2.3, INK, 0)}${C(6, -5, 2.3, INK, 0)}${P('M-5 1Q0 5 5 1', 'none', 2.4)}
  </g>`;

  function landmark({ have, total, gold }) {
    const all = have >= total, big = have >= 6;
    const ground = '<ellipse cx="85" cy="138" rx="80" ry="8" fill="#c7a57a"/>';
    const who = mine(Math.min(have, all ? 5 : big ? 4 : 3));
    const awn = (x, y, w, h, n) => {
      const k = w / n;
      return Array.from({ length: n }, (_, i) =>
        P(`M${x + i * k} ${y}H${x + (i + 1) * k}V${y + h}a${k / 2} ${k / 2.2} 0 0 1 ${-k} 0Z`, i % 2 ? '#fff7e8' : '#c9498a', 2.4)
      ).join('');
    };

    // 0 prizes: a small wooden hat rack under a striped awning
    if (!have) {
      return `<svg viewBox="0 0 170 146">${ground}
        ${P('M48 136V66M122 136V66', 'none', 5)}
        ${R(46, 94, 78, 42, 3, '#f7dec1', 3)}
        ${P('M58 112H112M68 112V104M85 112V104M102 112V104', 'none', 3.5, '#8a5a3c')}
        ${awn(38, 52, 94, 15, 6)}
        ${miniCapell(85, 42, 0.72, false)}
      </svg>`;
    }

    // 1..5 prizes: cosy ground-floor hat boutique with curved display window
    if (!big) {
      return `<svg viewBox="0 0 170 146">${ground}
        ${R(36, 62, 98, 74, 5, '#fff3dc', 3.5)}
        ${P('M26 64L42 42H128L144 64Z', '#b23a78', 3.5)}
        ${awn(30, 62, 110, 13, 7)}
        ${R(44, 86, 54, 38, 10, '#d8f3ff', 3)}
        ${showHat(who[0], 47, 121, 24)}${showHat(who[1], 71, 121, 24)}
        ${P('M106 136V98Q106 88 116 88Q126 88 126 98V136Z', '#2ec4b6', 3)}
        ${C(121, 116, 2.2, '#ffd23f', 0)}
        ${miniCapell(85, 32, 0.85, gold)}
      </svg>`;
    }

    // 6..11 prizes: two-storey barreteria shaped like a giant top hat on top of the shop!
    const lamps = [22, 148].map((x) =>
      P(`M${x} 136V96`, 'none', 4) + C(x, 92, 6, '#ffe27a', 2.5)
    ).join('');
    if (!all) {
      return `<svg viewBox="0 0 170 146">${ground}${lamps}
        ${R(30, 74, 110, 62, 4, '#fff3dc', 3.5)}
        ${R(38, 92, 46, 34, 8, '#ffe794', 3)}${R(112, 92, 22, 34, 6, '#d8f3ff', 3)}
        ${showHat(who[0], 39, 124, 22)}${showHat(who[1], 61, 124, 22)}${showHat(who[2], 112, 124, 22)}
        ${P('M89 136V100Q89 91 98 91Q107 91 107 100V136Z', '#2ec4b6', 3)}
        ${awn(26, 72, 118, 12, 8)}
        ${E(85, 72, 66, 9, '#9e2b6b', 3.5)}
        ${P('M46 70L52 24Q85 15 118 24L124 70Q85 78 46 70Z', '#c9498a', 3.5)}
        ${P('M48 56Q85 64 122 56L124 69Q85 77 46 69Z', '#ffd23f', 3)}
        ${C(85, 42, 14, '#ffe794', 3)}${showHat(who[3], 74, 53, 22)}
        ${P('M114 30Q138 4 124 28Q136 18 120 38Z', '#2ec4b6', 3)}
      </svg>`;
    }

    // 12 (all): Grand 3-tiered magic hat tower with bunting flags & shining finial!
    const flags = P('M18 72Q85 90 152 72', 'none', 2) + Array.from({ length: 9 }, (_, i) => {
      const fx = 28 + i * 14, k = (fx - 85) / 67, fy = 72 + 10 * (1 - k * k);
      return P(`M${fx - 4} ${fy}H${fx + 4}L${fx} ${fy + 9}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][i % 4], 1.6);
    }).join('');
    return `<svg viewBox="0 0 170 146">${ground}${lamps}
      ${R(24, 78, 122, 58, 5, '#fff3dc', 3.5)}
      ${R(32, 94, 42, 34, 8, '#ffe794', 3)}${R(96, 94, 42, 34, 8, '#ffe794', 3)}
      ${showHat(who[0], 33, 126, 20)}${showHat(who[1], 53, 126, 20)}${showHat(who[2], 97, 126, 20)}${showHat(who[3], 117, 126, 20)}
      ${P('M76 136V100Q76 91 85 91Q94 91 94 100V136Z', '#2ec4b6', 3)}
      ${awn(20, 74, 130, 12, 8)}
      ${E(85, 74, 70, 9, gold ? '#e0a800' : '#9e2b6b', 3.5)}
      ${P('M40 72L47 34Q85 24 123 34L130 72Q85 80 40 72Z', gold ? '#ff6fb5' : '#c9498a', 3.5)}
      ${P('M42 58Q85 66 128 58L130 71Q85 79 40 71Z', '#ffd23f', 3)}
      ${C(85, 48, 13, '#ffe794', 3)}${showHat(who[4], 75, 58, 20)}
      ${P('M120 38Q148 10 132 36Q146 26 126 46Z', '#2ec4b6', 3)}
      ${P('M58 32L63 14Q85 8 107 14L112 32Q85 38 58 32Z', gold ? '#ffd23f' : '#8f6bff', 3)}
      ${star(85, 8, 9, gold ? '#fff6c9' : '#ffd23f', 2.4)}
      ${flags}
    </svg>`;
  }

  // Shared full-bleed living world backdrops (0 0 400 320): includes animated inhabitants so games/hat/ finale feels alive!
  function worldBackdrop(id) {
    const cloud = (x, y, s = 1, fill = '#fffdf8') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-24 6Q-28 -8 -14 -8Q-10 -22 6 -16Q20 -20 22 -4Q32 -2 28 10H-22Q-30 10 -24 6Z', fill, 2.6)}</g>`;
    const hill = (d, fill) => P(d, fill, 3.2);
    const rays = (cx, cy, r1, r2, n, col) => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
    }).join('');
    const scenes = {
      tophat: `<rect width="400" height="320" fill="#2c174d"/>
        ${rays(200, 120, 40, 190, 14, '#ffd23f')}
        ${star(62, 54, 9, '#ffd23f', 2)}${star(342, 62, 10, '#ff8fbd', 2)}${star(120, 96, 6, '#fff6c9', 1.6)}${star(286, 44, 7, '#56cfe1', 1.6)}
        ${P('M0 0H118Q108 150 0 220Z', '#c1121f', 3.5)}${P('M400 0H282Q292 150 400 220Z', '#c1121f', 3.5)}
        ${P('M0 0H400V34Q350 56 300 34Q250 56 200 34Q150 56 100 34Q50 56 0 34Z', '#e5383b', 3.5)}
        ${R(0, 232, 400, 88, 0, '#b5653d', 3.5)}${P('M0 258H400M0 286H400', 'none', 2.4, '#8d4828')}
        ${P('M152 246L158 198H242L248 246Z', '#6a2c70', 3.5)}${E(200, 198, 52, 9, '#9e2b6b', 3.5)}
        <!-- Stage rabbits & dove -->
        ${P('M180 194Q172 152 188 156Q196 158 192 194Z M220 194Q228 152 212 156Q204 158 208 194Z', '#fffdf8', 3)}
        ${C(200, 192, 16, '#fffdf8', 3)}${C(194, 190, 2.2, INK, 0)}${C(206, 190, 2.2, INK, 0)}${C(200, 195, 2.2, '#ff8fbd', 0)}
        ${P('M58 258Q52 230 64 232Q70 234 66 258Z M76 258Q82 230 70 232Q64 234 68 258Z', '#fffdf8', 2.6)}${C(67, 260, 13, '#fffdf8', 2.8)}${C(63, 258, 2, INK, 0)}${C(71, 258, 2, INK, 0)}
        ${P('M312 114Q298 98 310 94Q320 98 320 110Q332 98 340 106Q336 120 322 120Z', '#fffdf8', 2.6)}${C(319, 114, 2, INK, 0)}`,
      sunhat: `<rect width="400" height="320" fill="#70d6ff"/>
        ${C(324, 62, 30, '#ffd23f', 3.2)}${rays(324, 62, 38, 52, 10, '#fff3b0')}
        ${cloud(86, 56, 1.1)}${cloud(218, 42, .85)}
        ${P('M124 98Q136 86 148 98Q160 86 172 98', 'none', 3.2, '#fff')}
        ${hill('M-10 198Q78 138 164 188Q240 154 316 198Z', '#8ecae6')}
        <rect y="182" width="400" height="72" fill="#219ebc" stroke="${INK}" stroke-width="3.2"/>
        ${P('M26 206Q66 196 106 206T186 206T266 206T346 206', 'none', 3.5, '#d8f6ff')}
        <!-- Sailboat & lighthouse -->
        ${P('M140 202H178L170 212H148Z', '#d98a4e', 2.6)}${P('M158 202V168L176 196Z', '#fffdf8', 2.4)}${P('M156 202V176L142 196Z', '#ff5d8f', 2.4)}
        ${P('M298 184L308 106H332L342 184Z', '#fff8eb', 3)}${R(304, 128, 32, 16, 0, '#e5383b', 2.4)}${R(300, 156, 40, 14, 0, '#e5383b', 2.4)}${P('M304 106L320 84L336 106Z', '#e5383b', 3)}
        ${P('M0 236Q130 210 250 232Q330 244 400 226V320H0Z', '#ffe29a', 3.5)}
        ${P('M44 270Q18 196 60 156', 'none', 9, '#8d5a2b')}${P('M60 156Q16 136 6 168Q36 162 60 156ZM60 156Q98 134 114 166Q84 164 60 156ZM60 156Q52 114 86 124Q76 144 60 156Z', '#4ea84f', 3)}
        ${R(284, 248, 56, 36, 4, '#f4c76b', 3)}${R(292, 232, 14, 16, 2, '#f4c76b', 2.6)}${R(318, 232, 14, 16, 2, '#f4c76b', 2.6)}
        <!-- Happy beach crabs -->
        ${P('M68 274Q56 260 66 254M104 274Q116 260 106 254', 'none', 3.6, '#ff5d8f')}${E(86, 278, 18, 11, '#ff5d8f', 3)}${C(79, 271, 3.2, '#fff', 1.8)}${C(93, 271, 3.2, '#fff', 1.8)}${C(79, 271, 1.4, INK, 0)}${C(93, 271, 1.4, INK, 0)}
        ${P('M232 276Q222 264 230 258M262 276Q272 264 264 258', 'none', 3.2, '#ff5d8f')}${E(247, 280, 15, 9, '#ff5d8f', 2.8)}${C(241, 274, 2.8, '#fff', 1.6)}${C(253, 274, 2.8, '#fff', 1.6)}`,
      cap: `<rect width="400" height="320" fill="#6ec6ff"/>
        ${C(72, 58, 26, '#ffd23f', 3)}${cloud(214, 48, 1.05)}${cloud(336, 68, .85)}
        ${P('M0 102Q200 132 400 102', 'none', 2.6)}${[44, 96, 148, 200, 252, 304, 356].map((x, i) => P(`M${x - 12} ${108 + Math.sin(x / 65) * 8}H${x + 12}L${x} ${130 + Math.sin(x / 65) * 8}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#3a86ff'][i % 4], 2.2)).join('')}
        ${hill('M0 220Q110 156 220 220Q310 176 400 220V320H0Z', '#74c69d')}
        ${P('M0 170Q70 250 154 252H246Q330 250 400 170V320H0Z', '#dbe5f4', 3.6)}
        ${P('M0 184Q70 264 154 266H246Q330 264 400 184', 'none', 7, '#3a86ff')}
        ${R(54, 264, 52, 12, 6, '#ff5d8f', 3)}${C(66, 278, 5, '#ffd23f', 2.4)}${C(94, 278, 5, '#ffd23f', 2.4)}${C(80, 246, 13, '#a9b2c9', 2.8)}${C(75, 244, 2, INK, 0)}${C(85, 244, 2, INK, 0)}
        ${R(292, 260, 52, 12, 6, '#2ec4b6', 3)}${C(304, 274, 5, '#ffd23f', 2.4)}${C(332, 274, 5, '#ffd23f', 2.4)}`,
      helmet: `<rect width="400" height="320" fill="#90e0ef"/>
        ${cloud(72, 54, 1)}${cloud(320, 48, .9)}
        ${R(76, 86, 248, 166, 8, '#e5383b', 3.6)}${R(66, 72, 268, 20, 6, '#ffd23f', 3.4)}
        ${R(134, 142, 132, 110, 12, '#3d2a52', 3.4)}${P('M134 166H266M134 190H266M134 214H266', 'none', 2.5, '#6e528c')}
        ${C(200, 114, 18, '#ffd23f', 3)}${star(200, 114, 10, '#fff6c9', 2)}
        ${R(0, 248, 400, 72, 0, '#b0b9cc', 3.5)}
        ${P('M32 254L66 130M58 254L92 130M38 232H62M45 206H69M52 180H76M59 154H83', 'none', 4, '#ffd23f')}
        <!-- Orange cat rescued on the ladder & fire hose -->
        ${P('M62 118L58 102L68 112M82 118L86 102L76 112', '#ffac37', 2.6)}${C(72, 124, 14, '#ffac37', 3)}${C(67, 122, 2, INK, 0)}${C(77, 122, 2, INK, 0)}
        ${P('M312 264Q346 196 382 222', 'none', 8, '#56cfe1')}`,
      grad: `<rect width="400" height="320" fill="#5e3a6e"/>
        ${R(16, 24, 128, 224, 6, '#a5683a', 3.5)}${R(256, 24, 128, 224, 6, '#a5683a', 3.5)}
        ${[76, 134, 192].map((y) => `<line x1="22" y1="${y}" x2="138" y2="${y}" stroke="${INK}" stroke-width="4"/><line x1="262" y1="${y}" x2="378" y2="${y}" stroke="${INK}" stroke-width="4"/>`).join('')}
        ${[[28, 36, '#ff5d8f'], [52, 36, '#ffd23f'], [76, 36, '#2ec4b6'], [100, 36, '#70d6ff'], [268, 36, '#ffd23f'], [294, 36, '#ff8fab'], [320, 36, '#74c69d'], [346, 36, '#a58bff']].map(([x, y, c]) => R(x, y, 20, 38, 3, c, 2.4)).join('')}
        ${C(200, 96, 46, '#2b2d5c', 3.5)}${star(184, 82, 7, '#ffd23f', 1.6)}${star(218, 108, 6, '#fff6c9', 1.6)}${C(212, 82, 12, '#fff48f', 2)}
        ${R(0, 244, 400, 76, 0, '#c9884e', 3.5)}${E(200, 280, 120, 22, '#9b5de5', 3)}
        <!-- Wise owl & glowing bulbs -->
        ${C(74, 122, 17, '#9a6b43', 3)}${C(67, 120, 6, '#fff6df', 2.2)}${C(81, 120, 6, '#fff6df', 2.2)}${C(67, 120, 2.2, INK, 0)}${C(81, 120, 2.2, INK, 0)}
        ${C(324, 118, 13, '#fff48f', 2.6)}${R(317, 130, 14, 9, 2, '#9ea6b8', 2.2)}`,
      cowboy: `<rect width="400" height="320" fill="#ffbe76"/>
        ${P('M0 160H400V320H0Z', '#f6e58d', 0)}${C(324, 72, 32, '#ff7979', 3.2)}
        ${P('M0 194L62 126H118L154 194Z M254 194L290 132H346L400 194Z', '#e07a5f', 3.2)}
        ${R(0, 192, 400, 128, 0, '#f4a261', 3.4)}
        ${P('M48 228V166M32 190H48M48 182H64M32 190V172M64 182V164', 'none', 10, '#2a9d8f')}
        ${R(96, 198, 208, 66, 22, '#ff6b6b', 3.8)}${R(86, 224, 30, 44, 12, '#e5383b', 3.4)}${R(284, 224, 30, 44, 12, '#e5383b', 3.4)}
        ${P('M124 264L114 286M276 264L286 286', 'none', 6, '#8d5a2b')}
        ${R(322, 248, 34, 20, 8, '#c87d44', 2.8)}${C(322, 238, 10, '#c87d44', 2.8)}${C(319, 236, 2, INK, 0)}`,
      party: `<rect width="400" height="320" fill="#3b1d68"/>
        ${P('M200 0L40 240H110Z', '#ff5d8f', 0)}${P('M200 0L290 240H360Z', '#56cfe1', 0)}${P('M200 0L154 240H246Z', '#ffd23f', 0)}
        ${C(200, 46, 26, '#e2e8f6', 3.2)}${P('M176 46H224M200 20V72', 'none', 2, INK)}
        ${P('M0 84Q200 124 400 84', 'none', 2.6)}${[40, 92, 144, 256, 308, 360].map((x, i) => P(`M${x - 14} ${94 + (i % 2 ? 8 : 0)}H${x + 14}L${x} ${120 + (i % 2 ? 8 : 0)}Z`, ['#ff5d8f', '#ffd23f', '#2ec4b6'][i % 3], 2.2)).join('')}
        ${E(62, 146, 22, 28, '#ff5d8f', 3)}${E(338, 140, 22, 28, '#2ec4b6', 3)}
        ${R(0, 232, 400, 88, 0, '#5a2d91', 3.4)}
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 50, 236 + (i % 2) * 32, 50, 32, 0, ['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'][i % 4], 2.2)).join('')}`,
      witch: `<rect width="400" height="320" fill="#1e1545"/>
        ${C(314, 68, 32, '#fff5b8', 3)}${star(66, 52, 8, '#ffd23f', 1.8)}${star(158, 38, 7, '#a8ff78', 1.8)}${star(232, 64, 6, '#ff8fbd', 1.6)}
        ${P('M0 248L58 106L116 248Z M284 248L342 106L400 248Z M72 248L124 146L176 248Z', '#2c4c48', 3.2)}
        ${P('M0 240Q200 214 400 240V320H0Z', '#376b4c', 3.4)}
        ${P('M148 228Q144 282 200 282Q256 282 252 228Z', '#3b3355', 3.8)}${E(200, 228, 54, 12, '#7ed957', 3.4)}
        ${C(180, 198, 12, '#7ed957', 2.6)}${C(218, 186, 15, '#a8ff78', 2.6)}${C(202, 162, 9, '#7ed957', 2.4)}
        <!-- Happy forest frogs -->
        ${C(72, 256, 6, '#7ed957', 2.4)}${C(92, 256, 6, '#7ed957', 2.4)}${E(82, 268, 18, 12, '#7ed957', 3)}${C(72, 256, 2, INK, 0)}${C(92, 256, 2, INK, 0)}
        ${C(308, 254, 6, '#7ed957', 2.4)}${C(328, 254, 6, '#7ed957', 2.4)}${E(318, 266, 18, 12, '#7ed957', 3)}${C(308, 254, 2, INK, 0)}${C(328, 254, 2, INK, 0)}`,
      chef: `<rect width="400" height="320" fill="#fff4df"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 50, 124, 50, 44, 0, i % 2 ? '#ffe3b3' : '#fff9ee', 1.8)).join('')}
        ${R(36, 36, 108, 74, 8, '#8be0ff', 3.2)}${P('M90 36V110M36 73H144', 'none', 2.6)}
        ${R(256, 34, 112, 74, 6, '#e09f56', 3.2)}${R(266, 46, 36, 26, 4, '#e5383b', 2.4)}${R(314, 46, 42, 26, 4, '#2ec4b6', 2.4)}
        ${R(0, 214, 400, 106, 0, '#f0d8b6', 3.5)}${R(0, 206, 400, 18, 4, '#e09f56', 3.2)}
        ${R(140, 182, 120, 68, 16, '#e5383b', 3.8)}${E(200, 182, 60, 12, '#ffd23f', 3.4)}
        ${C(176, 156, 14, '#fff3b0', 2.6)}${C(218, 148, 16, '#ffe082', 2.6)}
        ${P('M52 266Q76 236 100 266Q88 274 76 268Q64 274 52 266Z', '#ffb74d', 3)}${C(69, 256, 2.2, INK, 0)}${C(83, 256, 2.2, INK, 0)}`,
      guard: `<rect width="400" height="320" fill="#9bd8ff"/>
        ${cloud(72, 48, 1)}${cloud(322, 54, .95)}
        ${R(42, 96, 316, 146, 6, '#fff3dc', 3.5)}${P('M152 242V156Q200 120 248 156V242Z', '#ffd23f', 3.4)}
        ${R(42, 74, 34, 24, 2, '#e5383b', 3)}${R(324, 74, 34, 24, 2, '#e5383b', 3)}
        ${R(76, 134, 44, 54, 18, '#70d6ff', 3)}${R(280, 134, 44, 54, 18, '#70d6ff', 3)}
        ${R(0, 238, 400, 82, 0, '#d9c098', 3.5)}${P('M146 238H254L290 320H110Z', '#e5383b', 3.2)}
        ${R(68, 224, 24, 36, 5, '#e5383b', 2.8)}${C(80, 214, 11, '#ffe3c4', 2.8)}${R(70, 188, 20, 22, 8, '#3b3355', 2.8)}
        ${R(308, 224, 24, 36, 5, '#e5383b', 2.8)}${C(320, 214, 11, '#ffe3c4', 2.8)}${R(310, 188, 20, 22, 8, '#3b3355', 2.8)}`,
      santa: `<rect width="400" height="320" fill="#182459"/>
        ${C(324, 62, 28, '#fff8c9', 3)}${star(64, 48, 8, '#ffd23f', 1.8)}${star(164, 38, 6, '#fff', 1.5)}${star(244, 68, 7, '#ffd23f', 1.6)}
        ${P('M0 320V214L78 164L154 214L232 170L314 216L400 162V320Z', '#7c4558', 3.5)}
        ${P('M0 216L78 164L154 216L232 170L314 218L400 164', 'none', 9, '#fffdf7')}
        ${R(54, 148, 26, 38, 2, '#c1121f', 3)}${R(314, 152, 26, 38, 2, '#c1121f', 3)}
        ${P('M96 244Q200 272 304 244L290 204Q240 222 200 222Q156 222 110 198Z', '#e5383b', 3.8)}
        ${P('M80 264Q200 288 320 262Q338 256 332 238', 'none', 6, '#ffd23f')}
        ${C(72, 232, 13, '#c87d44', 2.8)}${C(72, 236, 4, '#e5383b', 1.6)}`,
      crown: `<rect width="400" height="320" fill="#5a2278"/>
        ${rays(200, 128, 36, 180, 12, '#ffd23f')}
        ${R(24, 34, 40, 210, 5, '#ffe794', 3.4)}${R(336, 34, 40, 210, 5, '#ffe794', 3.4)}
        ${P('M120 244V88Q200 32 280 88V244Z', '#c1121f', 3.8)}${P('M134 244V102Q200 54 266 102V244Z', '#e5383b', 3)}
        ${star(200, 74, 14, '#ffd23f', 2.4)}
        ${R(0, 240, 400, 80, 0, '#d9a54c', 3.5)}${P('M134 240H266L308 320H92Z', '#c1121f', 3.2)}
        ${E(78, 272, 20, 13, '#ffac37', 2.8)}${C(64, 258, 10, '#ffac37', 2.8)}${C(61, 257, 1.8, INK, 0)}${C(67, 257, 1.8, INK, 0)}`,
    };
    return `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[id] || scenes.tophat}</svg>`;
  }

  // ---------- 12 BIG Full-Screen Animated World Events (1.5-2s spectacles shared by hat-scene.js AND games/hat/ finale!) ----------
  function worldEventHTML(id) {
    const bunny = `<svg viewBox="0 0 64 64">${P('M22 30Q16 6 26 8Q32 10 29 30Z M42 30Q48 6 38 8Q32 10 35 30Z', '#fffdf8', 3.2)}${E(32, 42, 18, 15, '#fffdf8', 3.2)}${C(26, 39, 2.6, INK, 0)}${C(38, 39, 2.6, INK, 0)}${C(32, 44, 2.6, '#ff8fbd', 0)}</svg>`;
    const crabSurf = `<svg viewBox="0 0 76 62">${R(8, 44, 60, 11, 5.5, '#ffd23f', 3)}${P('M20 28Q10 14 20 8M56 28Q66 14 56 8', 'none', 4, '#ff5d8f')}${E(38, 32, 18, 12, '#ff5d8f', 3.2)}${C(31, 25, 3.6, '#fff', 2)}${C(45, 25, 3.6, '#fff', 2)}${C(31, 25, 1.6, INK, 0)}${C(45, 25, 1.6, INK, 0)}</svg>`;
    const bulb = `<svg viewBox="0 0 56 64">${P('M28 4V10M8 16L13 20M48 16L43 20M4 32H10M46 32H52', 'none', 3.4, '#ffd23f')}${C(28, 30, 16, '#fff48f', 3.2)}${R(20, 44, 16, 12, 4, '#9ea6b8', 3)}${P('M22 34Q28 22 34 34', 'none', 2.8, '#ff9f1c')}</svg>`;
    const frog = `<svg viewBox="0 0 64 56">${C(20, 18, 8, '#7ed957', 3)}${C(44, 18, 8, '#7ed957', 3)}${E(32, 34, 22, 15, '#7ed957', 3.2)}${C(20, 18, 3, INK, 0)}${C(44, 18, 3, INK, 0)}${P('M20 38Q32 46 44 38', 'none', 3)}</svg>`;
    const bee = `<svg viewBox="0 0 60 48">${E(25, 14, 9, 11, '#e2f4ff', 2.6)}${E(37, 14, 9, 11, '#e2f4ff', 2.6)}${E(30, 28, 17, 12, '#ffd23f', 3.2)}${P('M23 18V38M31 17V39M39 19V37', 'none', 3.6)}${C(19, 26, 2.4, INK, 0)}</svg>`;
    const catChute = `<svg viewBox="0 0 64 78">${P('M8 28Q32 -2 56 28Z', '#ffd23f', 3)}${P('M14 28L26 52M50 28L38 52M32 28V52', 'none', 2)}${C(32, 58, 13, '#ffac37', 3)}${C(28, 56, 2, INK, 0)}${C(36, 56, 2, INK, 0)}</svg>`;
    const skate = `<svg viewBox="0 0 72 44">${P('M4 18H22M8 28H24', 'none', 3.6, '#ffd23f')}${R(16, 16, 48, 12, 6, '#3a86ff', 3)}${C(28, 32, 5.5, '#ff5d8f', 2.6)}${C(52, 32, 5.5, '#ff5d8f', 2.6)}</svg>`;
    const croissant = `<svg viewBox="0 0 60 46">${P('M8 32Q30 4 52 32Q42 38 30 33Q18 38 8 32Z', '#ffb74d', 3.2)}${C(24, 24, 2.2, INK, 0)}${C(36, 24, 2.2, INK, 0)}</svg>`;
    const gift = (c, r) => `<svg viewBox="0 0 52 54">${R(8, 16, 36, 32, 5, c, 3)}${P('M26 16V48M8 32H44', 'none', 5, r)}${P('M26 16Q14 4 18 14M26 16Q38 4 34 14', 'none', 3.2, r)}</svg>`;
    const balloon = (c) => `<svg viewBox="0 0 48 64">${E(24, 22, 17, 20, c, 3)}${C(18, 15, 3.5, 'rgba(255,255,255,.65)', 0)}${P('M24 42Q19 52 26 62', 'none', 2.4)}</svg>`;
    const jewel = (c) => `<svg viewBox="0 0 48 48">${P('M12 12H36L44 24L24 44L4 24Z', c, 3)}${P('M12 12L24 44L36 12M4 24H44', 'none', 2)}</svg>`;

    const items = {
      tophat: Array.from({ length: 10 }, (_, i) =>
        `<span class="he-actor he-hop" style="--x0:${44 + (i % 3) * 6}%;--y0:74%;--dx:${Math.round((i - 4.5) * 42)}px;--dy:${-140 - (i % 3) * 55}px;--dl:${(i * 0.08).toFixed(2)}s">${bunny}</span>`
      ).join(''),
      sunhat: `<div class="he-sweep he-wave"><svg viewBox="0 0 800 220" preserveAspectRatio="none" overflow="visible">
          ${P('M-40 260V88Q20 26 84 82T204 72T324 80T444 70T564 78T684 68T840 84V260Z', '#56cfe1', 5)}
          ${P('M-30 96Q26 38 86 90T206 80T326 88T446 78T566 86T686 76T830 92', 'none', 8, '#e6fcff')}
        </svg></div>`
        + [0, 1, 2].map((i) => `<span class="he-actor he-surf" style="--y0:${56 + i * 7}%;--dl:${(i * 0.22).toFixed(2)}s">${crabSurf}</span>`).join(''),
      cap: Array.from({ length: 7 }, (_, i) =>
        `<span class="he-actor he-zoom" style="--y0:${18 + i * 10}%;--dl:${(i * 0.12).toFixed(2)}s">${skate}</span>`
      ).join(''),
      helmet: `<div class="he-sweep he-spray"><svg viewBox="0 0 440 280" preserveAspectRatio="none" overflow="visible">
          ${P('M-40 310Q190 14 480 145', 'none', 24, '#56cfe1')}${P('M-40 310Q190 14 480 145', 'none', 10, '#e6fcff')}
          ${P('M0 310Q210 56 480 185', 'none', 10, '#ffd23f')}
        </svg></div>`
        + [18, 48, 76].map((x, i) => `<span class="he-actor he-fall" style="--x0:${x}%;--dl:${(i * 0.24).toFixed(2)}s">${catChute}</span>`).join(''),
      grad: Array.from({ length: 8 }, (_, i) =>
        `<span class="he-actor he-rise" style="--x0:${10 + i * 11.5}%;--dl:${(i * 0.12).toFixed(2)}s">${bulb}</span>`
      ).join(''),
      cowboy: `<div class="he-lasso-big"><svg viewBox="0 0 360 220" overflow="visible">
          <ellipse cx="180" cy="110" rx="146" ry="52" fill="none" stroke="${INK}" stroke-width="11"/>
          <ellipse cx="180" cy="110" rx="146" ry="52" fill="none" stroke="#ffd23f" stroke-width="5.5"/>
          ${star(56, 76, 16, '#ff5d8f', 2.4)}${star(306, 134, 16, '#ffd23f', 2.4)}${star(180, 46, 18, '#ffd23f', 2.4)}
        </svg></div>`,
      party: `<div class="he-disco-beams"></div>`
        + ['#ff5d8f', '#ffd23f', '#2ec4b6', '#9b5de5', '#ff9f45', '#56cfe1', '#ff6fb5', '#7ed957', '#ffd23f', '#ff5d8f'].map((c, i) =>
          `<span class="he-actor he-rise" style="--x0:${6 + i * 9.5}%;--dl:${(i * 0.09).toFixed(2)}s">${balloon(c)}</span>`
        ).join(''),
      witch: Array.from({ length: 9 }, (_, i) =>
        `<span class="he-actor he-hop" style="--x0:${12 + i * 9.5}%;--y0:76%;--dx:${Math.round((i % 2 ? 1 : -1) * 58)}px;--dy:${-155 - (i % 3) * 45}px;--dl:${(i * 0.1).toFixed(2)}s">${frog}</span>`
      ).join(''),
      chef: Array.from({ length: 8 }, (_, i) =>
        `<span class="he-actor he-hop" style="--x0:${14 + i * 10}%;--y0:78%;--dx:${Math.round((i - 3.5) * 34)}px;--dy:${-165 - (i % 3) * 40}px;--dl:${(i * 0.1).toFixed(2)}s">${croissant}</span>`
      ).join(''),
      guard: Array.from({ length: 8 }, (_, i) =>
        `<span class="he-actor he-buzz" style="--y0:${20 + i * 8.5}%;--dl:${(i * 0.12).toFixed(2)}s">${bee}</span>`
      ).join(''),
      santa: `<div class="he-sleigh-fly"><svg viewBox="0 0 220 96">
          ${P('M26 66Q84 82 142 66L132 34Q96 48 64 48Q40 48 20 30Z', '#e5383b', 3.6)}
          ${P('M12 78Q84 94 156 76Q168 72 164 60', 'none', 5, '#ffd23f')}
          ${P('M140 52H186', 'none', 2.8, '#ffd23f')}
          ${C(192, 48, 13, '#c87d44', 3)}${C(204, 48, 4, '#e5383b', 1.6)}
        </svg></div>`
        + [14, 32, 50, 68, 84].map((x, i) => `<span class="he-actor he-fall" style="--x0:${x}%;--dl:${(0.2 + i * 0.18).toFixed(2)}s">${gift(['#e5383b', '#2ec4b6', '#ff5d8f', '#ffd23f', '#9b5de5'][i], '#fff6c9')}</span>`).join(''),
      crown: ['#ffd23f', '#ff5d8f', '#56cfe1', '#7ed957', '#a58bff', '#ffd23f', '#ff9f45', '#ff5d8f'].map((c, i) =>
        `<span class="he-actor he-hop" style="--x0:${46 + (i % 3) * 4}%;--y0:64%;--dx:${Math.round((i - 3.5) * 48)}px;--dy:${-145 - (i % 3) * 48}px;--dl:${(i * 0.09).toFixed(2)}s">${jewel(c)}</span>`
      ).join(''),
    };
    return items[id] || items.tophat;
  }

  W.add({
    id: 'hat',
    name: L("La capelleria d'en Capell", 'La sombrerería de Sombrerín', "Hatty's Hat Shop"),
    landmark,
    prizes,
    mount: 'scene',
    own: { INK, O, P, C, E, R, star, svg, hatTop, prizes, worldBackdrop, worldEventHTML },
    orb: false,
    sky: ['#f3d8c1', '#3b2048'],
    ground: ['#9b5b3c', '#3d2247'],
    // Visitors rest firmly on grounded floor cushions / wooden stools inside the shop (never floating!)
    spots: { up: [[14, 53], [86, 53], [28, 51]], side: [[9, 88], [22, 88], [36, 88]] },
  });
})();
