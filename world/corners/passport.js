// El vaixell dels llibres: the corner of the reading passport on the island (docs/WORLD.md). Every real book the family has stamped is a
// land in the sky, and the ship sails from one to the next. The crew (the prizes) goes ashore and acts out what the book is like.
// The lands are drawn by games/passport/lands.js, the same for the game; the books are only read, never copied nor changed.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';

  // ---------- The crew ----------
  const line = (w = 4, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w = 4) => `<path d="${d}" fill="${fill}" ${w ? line(w) : ''}/>`;
  const S = (d, c = INK, w = 4) => `<path d="${d}" fill="none" ${line(w, c)}/>`;
  const rope = (d, c, w) => S(d, INK, w + 8) + S(d, c, w);                       // a thick limb with its outline
  const O = (x, y, a, b, fill, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${w ? line(w) : ''}/>`;
  const C = (x, y, r, fill, w = 4) => O(x, y, r, r, fill, w);
  const R = (x, y, a, b, r, fill, w = 4) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${fill}" ${w ? line(w) : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const eye = (x, y, r = 4.6) => C(x, y, r, INK, 0) + C(x + r * 0.32, y - r * 0.36, r * 0.36, '#fff', 0);
  const pink = (x, y, d) => O(x - d, y, 4.6, 3, '#ff8fa8', 0) + O(x + d, y, 4.6, 3, '#ff8fa8', 0);
  // a quiet smile when it comes; an open mouth once it has its trick
  const mouth = (x, y, lv, k = 1) => (lv > 1 ? P(`M${x - 8 * k} ${y} q${8 * k} ${14 * k} ${16 * k} 0 Z`, '#e5383b', 2.6) : S(`M${x - 6 * k} ${y + 1} q${6 * k} ${6 * k} ${12 * k} 0`, INK, 3.2));
  const heart = (x, y, k, fill = '#ff4d6d', w = 3) => G(`translate(${x} ${y}) scale(${k})`, P('M0 9 C-14 -1 -9 -12 0 -5 C9 -12 14 -1 0 9 Z', fill, w / k));
  const star = (x, y, r, fill = '#ffd23f', w = 3) => P(Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - 0.5), q = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z', fill, w);
  const book = (x, y, a, h, fill) => R(x, y, a, h, 3, fill, 3.4) + R(x + a * 0.1, y + h * 0.28, a * 0.8, h * 0.44, 2, '#fff8e6', 0);
  const svg = (s) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;

  const DRAW = {
    // comes out of the red book it is eating
    worm: (lv) => svg(P('M50 74 Q28 62 6 70 V96 Q28 88 50 97 Q72 88 94 96 V70 Q72 62 50 74 Z', '#e5383b') + P('M50 72 Q30 60 12 66 V88 Q30 82 50 92 Q70 82 88 88 V66 Q70 60 50 72 Z', '#fff8e6', 3)
      + rope('M52 80 Q26 66 42 50 Q60 36 50 26', '#8ed94f', 18) + S('M42 71 q8 -7 17 -5 M33 57 q9 1 14 -6', '#5da82b', 3) + C(50, 26, 21, '#8ed94f')
      + S('M37 8 q-4 -8 -11 -6 M63 8 q4 -8 11 -6', INK, 3.6) + C(40, 25, 11, '#fff', 3.6) + C(61, 25, 11, '#fff', 3.6) + S('M50 24 h2', INK, 3.6) + eye(41, 26) + eye(60, 26) + mouth(50, 38, lv, 0.75)
      + (lv > 1 ? S('M18 74 h16 M19 81 h13 M67 73 h15 M70 80 h12', '#8f8ab8', 3) + P('M74 60 l10 -14 l8 5 l-10 14 z', '#ffb13d', 3) : '') + (lv > 2 ? P('M80 66 V90 l5 -5 l5 5 V68 Z', '#3a86ff', 2.6) : '')),
    gull: (lv) => svg(S('M42 82 V95 h-9 M60 82 V95 h9', '#ff9f1c', 5) + P('M70 60 L97 66 L80 78 Z', '#5d6a8a') + P('M26 34 Q24 8 48 8 Q70 8 70 32 L76 58 Q80 84 50 86 Q22 84 24 58 Z', '#fff')
      + (lv > 1 ? P('M30 24 L-1 15 Q2 30 26 34 Z', '#ffb13d', 3.4) + P('M26 34 L2 50 Q14 56 31 42 Z', '#ff9f1c', 3.4) + S('M33 20 q5 -6 10 0 M52 20 q5 -6 10 0', INK, 3.6) + O(18, 8, 3, 4.6, '#7fd4ff', 2) : P('M29 26 L2 32 Q12 42 30 38 Z', '#ffb13d', 3.4) + S('M6 33 Q18 33 29 31', INK, 2.6) + eye(39, 21) + eye(57, 21))
      + pink(48, 31, 12) + P('M70 44 Q94 32 97 48 Q86 66 58 68 Q52 54 70 44 Z', '#a9b8d8') + S('M78 60 l8 -7 M70 64 l8 -8', INK, 2.6) + (lv > 2 ? P('M30 46 Q50 56 70 44 L71 53 Q50 65 28 55 Z', '#ff5d8f', 3) : '')),
    ghost: (lv) => svg(P('M14 92 Q10 34 30 14 Q50 -4 70 14 Q90 34 86 92 Q78 100 70 90 Q60 100 50 90 Q40 100 30 90 Q22 100 14 92 Z', '#f3f5ff')
      + (lv > 2 ? [[26, 40], [74, 36], [70, 74], [28, 76]].map(([x, y]) => star(x, y, 5, '#c9b6ff', 0)).join('') : '') + S('M29 20 q8 -8 14 -4 M57 16 q8 -4 14 4', INK, 3.4) + C(37, 32, 9, '#fff', 3) + C(63, 32, 9, '#fff', 3) + eye(38, 33) + eye(62, 33)
      + (lv > 1 ? P('M38 50 q4 -6 8 0 t8 0 t8 0 v6 q-4 6 -8 0 t-8 0 t-8 0 z', '#8b5cf6', 2.6) + O(16, 30, 3.4, 5.4, '#7fd4ff', 2.2) + O(86, 24, 3.4, 5.4, '#7fd4ff', 2.2) : S('M42 52 q4 -5 8 0 t8 0', INK, 3.2))
      + C(42, 64, 6, '#c98a52', 3) + C(58, 64, 6, '#c98a52', 3) + C(50, 70, 11, '#c98a52', 3.4) + eye(46, 69, 2.2) + eye(54, 69, 2.2) + O(50, 74, 3, 2.2, INK, 0) + P('M24 66 Q34 62 42 76 Q34 86 24 80 Z M76 66 Q66 62 58 76 Q66 86 76 80 Z', '#f3f5ff', 3.4)),
    // its shell is a pile of books; one more each time it learns something
    turtle: (lv) => svg(O(28, 90, 10, 7, '#5cbf6a') + O(62, 90, 10, 7, '#5cbf6a') + P('M10 84 L0 92 L14 92 Z', '#5cbf6a', 3) + rope('M64 80 Q84 80 82 58', '#7ed98a', 14) + C(82, 48, 16, '#7ed98a') + eye(78, 45, 4) + eye(91, 45, 4) + mouth(85, 54, lv, 0.6)
      + R(6, 72, 66, 15, 5, '#3a86ff') + P('M14 76 H70 V83 H14 Z', '#fff8e6', 0) + R(12, 56, 56, 15, 5, '#ff5d8f') + P('M20 60 H66 V67 H20 Z', '#fff8e6', 0) + R(18, 41, 44, 14, 5, '#ffb13d') + P('M25 45 H60 V51 H25 Z', '#fff8e6', 0)
      + (lv > 1 ? G('rotate(-9 38 34)', R(20, 27, 38, 13, 5, '#8f6bff') + P('M27 31 H56 V36 H27 Z', '#fff8e6', 0)) : '') + (lv > 2 ? P('M42 22 Q30 16 18 22 V31 Q30 25 42 31 Q54 25 66 31 V22 Q54 16 42 22 Z', '#fff8e6', 3) + S('M42 23 V30', INK, 2.6) : '')),
    octopus: (lv) => svg(rope('M30 66 Q8 66 6 40 Q6 28 15 30', '#ff7eb6', 8) + rope('M70 66 Q92 66 94 40 Q94 28 85 30', '#ff7eb6', 8) + rope('M32 74 Q26 96 10 91', '#ff7eb6', 8) + rope('M68 74 Q74 96 90 91', '#ff7eb6', 8) + rope('M44 80 Q44 97 34 95', '#ff7eb6', 8) + rope('M56 80 Q56 97 66 95', '#ff7eb6', 8)
      + P('M22 50 Q18 8 50 8 Q82 8 78 50 Q80 84 50 84 Q20 84 22 50 Z', '#ff7eb6') + O(35, 22, 7, 5, '#ffc2dd', 0) + (lv > 2 ? O(64, 20, 5, 4, '#ffc2dd', 0) + O(50, 15, 4, 3, '#ffc2dd', 0) : '') + S('M33 41 q6 -8 12 0 M55 41 q6 -8 12 0', INK, 3.8) + pink(50, 51, 20) + mouth(50, 48, lv, 0.9) + (lv > 1 ? heart(50, 72, 1.15) : '')),
    crab: (lv) => svg(S('M26 78 L10 92 M34 84 L24 97 M74 78 L90 92 M66 84 L76 97', INK, 7) + S('M26 78 L10 92 M34 84 L24 97 M74 78 L90 92 M66 84 L76 97', '#ff6b4a', 2.4) + rope('M24 62 Q8 56 14 40', '#ff6b4a', 6) + rope('M76 62 Q92 56 86 40', '#ff6b4a', 6)
      + P('M14 44 Q-6 34 4 10 Q10 14 14 26 Q20 12 30 12 Q32 38 14 44 Z', '#ff6b4a') + P('M86 44 Q106 34 96 10 Q90 14 86 26 Q80 12 70 12 Q68 38 86 44 Z', '#ff6b4a')
      + O(50, 66, 34, 24, '#ff6b4a') + P('M18 58 Q20 34 50 34 Q80 34 82 58 Q50 46 18 58 Z', '#3a4a9c') + [[34, 46], [50, 42], [66, 46]].map(([x, y]) => C(x, y, 2.8, '#fff', 0)).join('') + P('M80 54 l14 2 l-10 6 z', '#3a4a9c', 3)
      + S('M44 50 Q60 60 76 56', INK, 3) + O(62, 62, 8, 7, INK, 0) + C(38, 62, 7, '#fff', 3) + eye(39, 63, 3.8) + mouth(50, 74, lv, 0.85) + (lv > 1 ? G('rotate(-14 20 14)', R(12, 2, 24, 8, 2, '#ffcf5a', 3) + R(34, 0, 10, 12, 2, '#c98a52', 3)) : '') + (lv > 2 ? C(17, 66, 4, '#ffd23f', 2.6) : '')),
    genie: (lv) => svg(P('M22 76 Q22 58 50 58 Q78 58 78 76 Q78 97 50 97 Q22 97 22 76 Z', '#ffb13d') + S('M24 70 Q6 66 8 80 Q12 90 26 86', INK, 9) + S('M24 70 Q6 66 8 80 Q12 90 26 86', '#ffb13d', 3) + P('M76 72 Q88 72 88 58 L98 56 Q98 84 76 88 Z', '#ffb13d') + S('M30 78 q20 10 40 0', '#fff3bf', 4) + star(50, 86, 6, '#e5383b', 0)
      + P('M92 54 Q80 46 74 56 Q60 68 40 56 Q26 46 26 32 H74 Q78 46 92 54 Z', '#5cc8ff') + C(50, 24, 20, '#5cc8ff') + P('M44 6 Q36 -2 48 -1 Q60 0 56 8 Z', '#2f3f86', 3) + S('M36 16 q5 -4 9 0 M55 16 q5 -4 9 0', '#2f3f86', 3.4) + eye(41, 23) + eye(59, 23) + mouth(50, 30, lv, 0.8) + C(30, 28, 3.4, '#ffd23f', 2.4)
      + (lv > 1 ? rope('M28 46 Q12 44 14 28', '#5cc8ff', 6) + star(13, 17, 10) + rope('M72 46 Q86 42 84 30', '#5cc8ff', 6) : rope('M28 44 Q40 56 62 48', '#5cc8ff', 6) + rope('M72 44 Q60 56 40 50', '#5cc8ff', 6)) + (lv > 2 ? S('M88 12 v8 M84 16 h8 M80 2 v5 M77.500 4.500 h5', '#ffd23f', 3) : '')),
    cloud: (lv) => svg((lv > 2 ? [['#ff5d6d', 44], ['#ffd23f', 38], ['#4fb8ff', 32]].map(([c, r]) => S(`M${50 - r} 46 A${r} ${r} 0 0 1 ${50 + r} 46`, c, 6)).join('') : '') + rope('M38 66 V84', '#b9d6f7', 5) + rope('M62 66 V84', '#b9d6f7', 5) + P('M31 80 H45 V97 H22 Q22 89 31 88 Z M55 80 H69 V88 Q78 89 78 97 H55 Z', '#ffd23f')
      + P('M20 70 Q2 68 4 52 Q6 40 18 40 Q18 18 40 20 Q52 6 68 18 Q82 20 82 36 Q97 38 96 54 Q95 70 78 70 Z', '#b9d6f7') + P('M20 62 Q30 68 50 66 Q74 68 86 60 Q84 67 76 67 H22 Z', '#8fb5e6', 0) + S('M31 38 l9 -4 M69 38 l-9 -4', INK, 3.2) + eye(37, 45, 5) + eye(63, 45, 5) + O(33, 55, 3.400, 5, '#3aa0ff', 2) + (lv > 1 ? O(67, 55, 3.400, 5, '#3aa0ff', 2) + P('M43 60 q7 -11 14 0 z', '#e5383b', 2.6) + [[14, 80], [88, 80], [8, 92], [94, 94]].map(([x, y]) => P(`M${x} ${y - 7} q6 8 0 10 q-6 -2 0 -10 z`, '#3aa0ff', 2.4)).join('') : S('M44 59 q6 -6 12 0', INK, 3.2))),
    jack: (lv) => { const y = lv > 1 ? 0 : 14, up = lv > 1 ? 46 : 58; return svg(P('M14 58 L2 44 H30 L36 58 Z', '#ffd23f') + S(`M50 62 ${Array.from({ length: 4 }, (_, i) => `L${i % 2 ? 40 : 60} ${(62 - (i + 1) * (62 - up) / 4).toFixed(1)}`).join(' ')}`, INK, 7) + S(`M50 62 ${Array.from({ length: 4 }, (_, i) => `L${i % 2 ? 40 : 60} ${(62 - (i + 1) * (62 - up) / 4).toFixed(1)}`).join(' ')}`, '#cfd8e8', 2.6) + R(16, 58, 68, 38, 5, '#3a86ff') + star(50, 77, 12) + S('M16 66 H84', INK, 3)
      + G(`translate(0 ${y})`, P('M32 20 Q10 10 8 34 Q20 26 32 32 Z', '#2ec4b6') + P('M68 20 Q90 10 92 34 Q80 26 68 32 Z', '#ff5d8f') + C(8, 36, 5, '#ffd23f', 3) + C(92, 36, 5, '#ffd23f', 3) + C(50, 29, 21, '#ffe0c2') + P('M29 26 Q32 5 50 7 Q68 5 71 26 Q50 16 29 26 Z', '#8f6bff') + C(41, 28, lv > 1 ? 6 : 4.6, '#fff', 2.6) + C(59, 28, lv > 1 ? 6 : 4.6, '#fff', 2.6) + eye(41, 28, 3) + eye(59, 28, 3) + C(50, 34, 4, '#ff4d5e', 2.6) + (lv > 1 ? O(50, 43, 5, 5.4, '#a8324f', 2.6) : S('M43 41 q7 5 14 0', INK, 3))) + (lv > 2 ? C(28, 90, 3, '#ff5d8f', 0) + C(72, 90, 3, '#ff5d8f', 0) + C(28, 72, 3, '#2ec4b6', 0) + C(72, 72, 3, '#2ec4b6', 0) : '')); },
    firefly: (lv) => svg(O(24, 30, 25, 14, '#dff4ff') + O(76, 30, 25, 14, '#dff4ff') + (lv > 1 ? S('M12 66 L4 62 M12 82 L3 86 M88 66 L96 62 M88 82 L97 86', '#ffb300', 4.6) : '') + P('M34 48 H66 L74 66 Q80 97 50 97 Q20 97 26 66 Z', lv > 1 ? '#ffe45c' : '#fff3bf') + S('M40 80 L44 64 L50 74 L56 64 L60 80', '#ff9f1c', 3.4) + P('M32 42 H68 V54 H32 Z', '#8b93b8') + S('M34 48 H66', INK, 2.6)
      + S('M41 10 Q34 0 26 4 M59 10 Q66 0 74 4', INK, 3.6) + C(50, 26, 20, '#7a5cc9') + C(42, 25, 6, '#fff', 2.6) + C(58, 25, 6, '#fff', 2.6) + eye(43, 25, 3.4) + eye(57, 25, 3.4) + mouth(50, 34, lv, 0.7) + (lv > 2 ? C(26, 4, 4, '#ffd23f', 2.6) + C(74, 4, 4, '#ffd23f', 2.6) : '')),
    giraffe: (lv) => svg(S('M30 78 V96 M44 80 V96 M62 80 V96', INK, 12) + S('M30 78 V95 M44 80 V95 M62 80 V95', '#ffc94d', 5) + S('M22 66 Q10 70 12 84', INK, 4) + P('M20 66 Q22 54 44 56 L48 22 H66 L70 70 Q70 86 48 86 H32 Q18 84 20 66 Z', '#ffc94d') + [[32, 68, 6], [48, 74, 6], [58, 62, 6], [54, 44, 5], [62, 34, 4]].map(([x, y, r]) => O(x, y, r, r * 0.8, '#c97a2b', 0)).join('')
      + S('M52 10 V3 M64 10 V3', INK, 5) + C(52, 3, 3, '#c97a2b', 2.4) + C(64, 3, 3, '#c97a2b', 2.4) + P('M46 12 L32 8 Q34 20 46 20 Z', '#ffc94d', 3.4) + P('M44 16 Q46 6 60 8 Q74 8 78 18 Q94 18 94 28 Q92 38 74 36 Q48 38 44 16 Z', '#ffc94d') + P('M80 18 Q94 18 94 28 Q92 37 78 36 Q74 26 80 18 Z', '#ffe9b0', 0) + C(58, 20, 6.400, '#fff', 3) + C(73, 20, 6.400, '#fff', 3) + eye(59, 20, 3.4) + eye(73, 20, 3.4) + (lv > 1 ? P('M76 30 q7 8 13 -1 z', '#e5383b', 2.6) : S('M78 31 q5 3 10 -1', INK, 2.8))
      + P('M46 40 H68 L69 49 H45 Z', '#ff5d8f', 3) + P('M46 46 l-9 13 l9 3 l5 -14 z', '#ff5d8f', 3) + (lv > 1 ? G('rotate(10 84 60)', book(74, 48, 20, 27, '#3a86ff')) + rope('M66 66 Q74 70 78 62', '#ffc94d', 4) : '') + (lv > 2 ? O(38, 60, 4, 3.200, '#c97a2b', 0) + O(62, 76, 4, 3.200, '#c97a2b', 0) : '')),
    // its nightcap falls to one side
    moon: (lv) => svg(P('M58 5 Q14 6 12 52 Q14 96 60 96 Q76 95 84 86 Q48 80 48 50 Q48 24 74 12 Q68 5 58 5 Z', '#ffe27a') + P('M22 66 Q30 88 56 91 Q30 98 18 70 Z', '#f3bd4a', 0) + P('M30 20 Q40 0 64 4 Q92 8 90 40 Q82 22 68 22 Q50 14 30 20 Z', '#6a7bf0') + C(90, 44, 7, '#fff', 3.4) + P('M26 24 Q48 10 74 20 L71 28 Q48 20 30 32 Z', '#fff', 3.4) + star(68, 13, 4, '#ffd23f', 0)
      + S('M22 46 q6 6 11 0 M37 44 q5 5 9 0', INK, 3.6) + O(24, 57, 4.6, 3, '#ff9f8f', 0) + (lv > 1 ? O(37, 60, 6, 7.400, '#a8324f', 2.800) : S('M31 58 q6 5 11 0', INK, 3.2)) + P('M62 66 Q74 60 84 66 Q92 60 99 66 V82 Q92 77 84 82 Q74 77 62 82 Z', '#fff8e6', 3.4) + S('M83 67 V81', INK, 2.6) + rope('M56 80 Q62 84 66 78', '#ffe27a', 4)
      + (lv > 1 ? S('M66 50 h9 l-9 9 h9 M82 34 h0', '#8f6bff', 3.6) : '') + (lv > 2 ? star(92, 56, 5, '#fff3bf', 2.4) + star(62, 40, 4, '#fff3bf', 2.4) : '')),
  };

  // ---------- Their own tricks (the shared ones are in shared/world.js) ----------
  const run = (el, frames, ms) => {
    if (M.calm || !el.animate) return new Promise((r) => setTimeout(r, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = '50% 92%';
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, ms + 300); });
  };
  const f = (x, y, r = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${sx}, ${sy})` });
  const notes = (list, gap, dur, type, vol, up) => list.forEach((n, i) => W.note(n, i * gap, dur, type, vol, up ? n * up : 0));
  const TRICK = {
    munch(el) { notes([180, 150, 190, 150, 210], 0.17, 0.1, 'square', 0.07); W.bits(el, ['A', 'B', 'C', 'Ç', 'X'], 6, { up: true, y: 0.2, color: '#5da82b' }); return run(el, [f(0, 0), f(0, 3, -8, 1.05, 0.9), f(0, -5, 8), f(0, 3, -8, 1.05, 0.9), f(0, -5, 8), f(0, 3, 0, 1.1, 0.88), f(0, 0)], 1300); },
    laugh(el) { notes([740, 660, 740, 620, 740, 580], 0.14, 0.12, 'triangle', 0.16, 0.8); W.bits(el, ['😂', '😆'], 4, { up: true }); return run(el, [f(0, 0), ...[-9, 9, -11, 11, -9, 9].map((r, i) => f(0, i % 2 ? -7 : 0, r, 1.04, i % 2 ? 1.05 : 0.92)), f(0, 0)], 1300); },
    shiver(el) { [0, 1, 2, 3, 4, 5, 6].forEach((i) => W.note(520 + (i % 2) * 60, i * 0.1, 0.1, 'sine', 0.12)); W.bits(el, ['💦'], 3, { up: true, y: 0.1 }); return run(el, [f(0, 0), f(0, 0, 0, 1.12, 0.7), ...Array.from({ length: 12 }, (_, i) => f(i % 2 ? 4 : -4, 0, 0, 1.1, 0.7)), f(0, -16, 0, 0.94, 1.1), f(0, 0)], 1600); },
    pile(el) { notes([262, 330, 392, 523], 0.22, 0.2, 'triangle', 0.18); return run(el, [f(0, 0), f(-4, 0, -7), f(4, 0, 7), f(-5, 0, -10), f(5, 0, 10), f(0, -10, 0, 0.96, 1.08), f(0, 0, 0, 1.08, 0.9), f(0, 0)], 1700); },
    hug(el) { notes([392, 494, 587, 784], 0.16, 0.4, 'sine', 0.13); W.bits(el, ['💗', '💛', '💙'], 6, { up: true }); return run(el, [f(0, 0), f(0, 0, 0, 1.28, 1.06), f(0, 0, 0, 0.78, 1.02), f(0, 0, -5, 0.8, 1.03), f(0, 0, 5, 0.8, 1.03), f(0, -8, 0, 1.12, 1.06), f(0, 0)], 1600); },
    raid(el) { notes([392, 392, 523, 392, 659], 0.15, 0.13, 'square', 0.055); return run(el, [f(0, 0), f(-34, -4, -5), f(-20, 0, 3), f(26, -4, 5), f(38, 0, -3), f(10, -26, 0, 0.95, 1.08), f(0, 0, 0, 1.1, 0.88), f(0, 0)], 1500); },
    grow(el) { W.note(260, 0, 0.7, 'sine', 0.14, 1040); W.note(1040, 0.8, 0.6, 'sine', 0.12, 330); W.bits(el, ['✨', '⭐', '✨'], 8); return run(el, [f(0, 0), f(0, 0, 0, 0.5), f(0, 0, 8, 0.4), f(0, 0, -5, 1.6), f(0, 0, 5, 1.55), f(0, 0)], 1800); },
    rain(el) { [880, 740, 990, 830, 700].forEach((n, i) => W.note(n, i * 0.16, 0.12, 'sine', 0.09, n * 0.6)); W.bits(el, ['💧'], 9, { y: 0.7, fall: 60 }); return run(el, [f(0, 0), f(0, -14, 0, 1.12, 0.94), f(-5, -14, -4, 1.02, 1.05), f(5, -14, 4, 1.02, 1.05), f(-3, -12), f(0, 0, 0, 1.05, 0.94), f(0, 0)], 1500); },
    boing(el) { W.note(170, 0, 0.5, 'sine', 0.22, 900); W.note(880, 0.42, 0.3, 'triangle', 0.13, 1320); W.bits(el, ['🎉', '⭐', '❗'], 7, { up: true }); return run(el, [f(0, 0), f(0, 0, 0, 1.2, 0.5), f(0, -26, 0, 0.8, 1.42), f(0, 0, -9, 1.06, 0.84), f(0, -8, 8, 0.96, 1.1), f(0, 0, -4, 1.03, 0.94), f(0, 0)], 1400); },
    stretch(el) { W.note(330, 0, 0.7, 'triangle', 0.15, 700); W.note(700, 0.8, 0.5, 'triangle', 0.12, 330); return run(el, [f(0, 0), f(0, 0, 0, 1.08, 0.85), f(0, 0, 0, 0.88, 1.5), f(0, 0, 8, 0.88, 1.5), f(0, 0, -6, 0.88, 1.45), f(0, 0, 0, 1.06, 0.92), f(0, 0)], 1700); },
    yawn(el) { W.note(440, 0, 1.1, 'sine', 0.13, 180); W.bits(el, ['z', 'z', 'Z'], 4, { up: true, each: 260, color: '#6a7bf0' }); return run(el, [f(0, 0), f(0, 0, -8, 1.1, 1.08), f(0, 0, 6, 1.02, 0.94), f(0, 0, 13, 1.04, 0.92), f(0, 0, 13, 1.02, 0.95), f(0, -8, 0, 0.97, 1.05), f(0, 0)], 2200); },
  };
  // own: the sticker of a book that is hers or his (games/passport/lands.js), or what it does on any land
  const CREW = [
    ['worm', L('El cuc lletraferit', 'El gusano lector', 'Bookworm'), TRICK.munch, 'open'], ['gull', L('La gavina riallera', 'La gaviota risueña', 'Laughing gull'), TRICK.laugh, 'funny', ['flies']],
    ['ghost', L('El fantasma poruc', 'El fantasma miedoso', 'Scaredy ghost'), TRICK.shiver, 'scary', ['flies']], ['turtle', L('La tortuga dels llibres', 'La tortuga de los libros', 'Book turtle'), TRICK.pile, 'tower', ['walks', 'swims']],
    ['octopus', L('El pop abraçador', 'El pulpo abrazador', 'Hugging octopus'), TRICK.hug, 'sweet', ['swims']], ['crab', L('El cranc pirata', 'El cangrejo pirata', 'Pirate crab'), TRICK.raid, 'adventure'],
    ['genie', L('El geni de la tetera', 'El genio de la tetera', 'Teapot genie'), TRICK.grow, 'magic', ['flies']], ['cloud', L('El núvol ploraner', 'La nube llorona', 'Weepy cloud'), TRICK.rain, 'sad'],
    ['jack', L('La capsa de sorpreses', 'La caja de sorpresas', 'Jack-in-the-box'), TRICK.boing, 'wow'], ['firefly', L('La cuca de llum', 'La luciérnaga', 'Firefly'), 'glow', 'learn', ['flies', 'glows']],
    ['giraffe', L('La girafa bibliotecària', 'La jirafa bibliotecaria', 'Librarian giraffe'), TRICK.stretch, 'animals'], ['moon', L('La lluna dormilega', 'La luna dormilona', 'Sleepy moon'), TRICK.yawn, 'night', ['flies', 'glows']],
  ];
  const prizes = CREW.map(([id, name, trick, , traits]) => ({ id, name, trick, draw: DRAW[id], ...(traits ? { traits } : {}) }));

  // ---------- The building: a rowing boat with a book for a sail, which ends up a flying ship ----------
  const landmark = ({ have, total }) => {
    const up = (n) => have >= Math.min(n, total), wood = '#c98a52', dark = '#9b5f35', page = '#fff8e6';
    const sail = (x, y, w, h, c) => P(`M${x} ${y + h * 0.16} Q${x - w * 0.28} ${y - h * 0.06} ${x - w * 0.5} ${y + h * 0.1} V${y + h} Q${x - w * 0.28} ${y + h * 0.84} ${x} ${y + h} Q${x + w * 0.28} ${y + h * 0.84} ${x + w * 0.5} ${y + h} V${y + h * 0.1} Q${x + w * 0.28} ${y - h * 0.06} ${x} ${y + h * 0.16} Z`, page) + S(`M${x} ${y + h * 0.16} V${y + h}`, INK, 3) + S(`M${x - w * 0.38} ${y + h * 0.34} q${w * 0.12} ${-h * 0.05} ${w * 0.26} ${h * 0.04} M${x - w * 0.38} ${y + h * 0.56} q${w * 0.12} ${-h * 0.05} ${w * 0.26} ${h * 0.04} M${x + w * 0.12} ${y + h * 0.38} q${w * 0.12} ${-h * 0.08} ${w * 0.26} ${-h * 0.04} M${x + w * 0.12} ${y + h * 0.6} q${w * 0.12} ${-h * 0.08} ${w * 0.26} ${-h * 0.04}`, c, 3.4);
    const windows = (n, x, step, y) => Array.from({ length: n }, (_, i) => C(x + i * step, y, 6, '#ffe27a', 3)).join('');
    return `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg">${up(12) ? P('M85 0 Q140 2 142 32 Q138 52 112 58 H58 Q32 52 28 32 Q30 2 85 0 Z', '#ff5d8f') + P('M85 0 Q58 22 66 58 H104 Q112 22 85 0 Z', '#ffd23f') + S('M58 58 L46 92 M112 58 L124 92 M76 58 V74 M94 58 V74', INK, 2.6) : ''}
      ${up(12) ? '' : `${S(`M85 116 V${up(6) ? 6 : up(3) ? 24 : 44}`, INK, 8)}${S(`M85 116 V${up(6) ? 6 : up(3) ? 24 : 44}`, wood, 2.6)}${up(6) ? sail(85, 10, 92, 66, '#ff5d8f') : up(3) ? sail(85, 30, 70, 52, '#3a86ff') : sail(85, 52, 48, 38, '#3a86ff')}`}
      ${up(9) ? P('M22 98 Q-6 76 4 60 Q22 66 34 90 Z M148 98 Q176 76 166 60 Q148 66 136 90 Z', '#7ed3ff') : ''}
      ${up(6) ? R(56, 80, 58, 22, 4, '#ffd9a0') + windows(3, 68, 17, 91) + S('M50 80 H120', INK, 6) : ''}
      ${up(3) ? P('M12 98 H158 Q154 134 124 138 H46 Q16 134 12 98 Z', wood) + S('M17 112 H153 M25 125 H145', dark, 3) + windows(up(9) ? 5 : 3, up(9) ? 45 : 65, 20, 116) + S('M8 98 H162', INK, 8) + S('M8 98 H162', '#ffd23f', 2.6) : P('M38 106 H132 Q126 136 106 138 H64 Q44 136 38 106 Z', wood) + S('M46 120 H124', dark, 3) + S('M34 106 H136', INK, 7) + S('M34 106 H136', '#ffd23f', 2) + S('M118 100 L150 138', INK, 6) + S('M118 100 L150 138', '#ffd9a0', 2)}
      ${up(9) ? Array.from({ length: 6 }, (_, i) => P(`M${24 + i * 21} 100 h15 l-7.500 12 z`, ['#ff5d8f', '#ffd23f', '#2ec4b6'][i % 3], 2.4)).join('') : ''}${S('M22 143 H148', '#fff', 5)}${S('M36 138 H134', INK, 4)}</svg>`;
  };

  // It has no stars: a stamped book brings somebody who already does its trick; talking about the book turns it golden
  const words = {
    next: [L('Segellau un llibre i vendrà!', '¡Sellad un libro y vendrá!', 'Stamp a book and it will come!'), L('Parlau del llibre i farà un truc!', '¡Hablad del libro y hará un truco!', 'Talk about a book and it learns a trick!'), L("Parlau del llibre i serà d'or!", '¡Hablad del libro y será de oro!', 'Talk about a book and it turns gold!')],
    play: L('Un llibre nou!', '¡Un libro nuevo!', 'A new book!'), steps: ['📖', '🛂', '🎁'],
  };
  W.add({
    id: 'passport', name: L('El vaixell dels llibres', 'El barco de los libros', 'The book ship'), words, landmark, prizes, orb: false, lamps: [], ground: ['#a8683c', '#54362c'],
    spots: { up: [[24.4, 13.1], [41.1, 13.1], [8.4, 63.3]], side: [[6.6, 52.6], [17.4, 52.6], [85, 52.6]] },
    mount: 'scene', own: { P, S, C, O, R, G, INK, star, rope, prizes, CREW },
  });
})();
