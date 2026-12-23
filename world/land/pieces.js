// The shared box of drawn pieces: every tree, house, animal, boat and light of the island, in one style.
// A piece is one entry: { box: [w, h], art: () => svg body, … }. 30 units of the box = 1 unit of land; the feet stand on the
// middle of the bottom edge. Nothing here knows how the land is drawn, so any look (or a corner, or a wonder) can use it.
//   sway   how much the wind moves it (0…1)            solid  room it needs on the ground (radius, for the scatter)
//   parts  [{ piece, at: [x, y] from the feet, spin }]   lamps  [[x, y, size, colour]] lights that come on at night
//   tap    what it does when it is touched (life.js, VERBS): 'shake:orange', 'hop:baa', 'spin'…
// Paint a window or a lamp with LAMP and it lights up by itself when night falls.
window.Pieces = (() => {
  const I = '#3a3a5c', LAMP = '#ffe27a', SH = 'rgba(42,31,92,.17)', LT = 'rgba(255,255,255,.42)';
  const n1 = (v) => +v.toFixed(1);
  const at = (sw) => `stroke="${I}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, fill, sw = 3.6) => `<path d="${d}" fill="${fill || 'none'}" ${at(sw)}/>`;
  const f = (d, fill, op) => `<path d="${d}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
  const l = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ''}/>`;
  const c = (x, y, r, fill, sw = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${sw ? at(sw) : ''}/>`;
  const e = (x, y, rx, ry, fill, sw = 3.2, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${sw ? at(sw) : ''}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
  const r = (x, y, w, h, rx, fill, sw = 3.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${sw ? at(sw) : ''}/>`;
  const g = (t, body) => `<g transform="${t}">${body}</g>`;
  // a rounded cloud of leaves (or of wool, or of smoke)
  const puff = (cx, cy, rx, ry, n, turn = 0) => {
    const pt = (i) => { const a = turn + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; };
    let d = '';
    for (let i = 0; i <= n; i++) {
      const [x, y] = pt(i), [px, py] = pt(i - 1), R = Math.hypot(x - px, y - py) * 0.58;
      d += i ? `A${n1(R)} ${n1(R)} 0 0 1 ${n1(x)} ${n1(y)}` : `M${n1(x)} ${n1(y)}`;
    }
    return `${d}Z`;
  };
  // with volume: dark below, the colour, light above
  const leaf = (cx, cy, rx, ry, n, dark, mid, light, turn) => p(puff(cx, cy, rx, ry, n, turn), dark) +
    f(puff(cx - rx * 0.05, cy - ry * 0.13, rx * 0.93, ry * 0.83, n, turn), mid) + f(puff(cx - rx * 0.2, cy - ry * 0.36, rx * 0.56, ry * 0.42, Math.max(5, n - 2), turn), light);
  const eye = (x, y, s = 2.4) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${I}"/><circle cx="${x + s * 0.35}" cy="${y - s * 0.35}" r="${s * 0.36}" fill="#fff"/>`;
  const shut = (x, y, s = 3) => l(`M${x - s} ${y} q${s} ${s} ${s * 2} 0`, I, 2.2);
  const smile = (x, y, s = 3) => l(`M${x - s} ${y} q${s} ${s * 1.2} ${s * 2} 0`, I, 2);
  const cheek = (x, y, s = 2.6) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#ff8f9f" opacity=".7"/>`;
  const spread = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // ---------- Buildings ----------
  // a wall with its shaded side, a tiled roof, windows with shutters
  const tiles = (x0, x1, y0, y1, inset, col, dark) => p(`M${x0} ${y1} L${x0 + inset} ${y0} H${x1 - inset} L${x1} ${y1} Q${(x0 + x1) / 2} ${y1 + 5} ${x0} ${y1} Z`, col) +
    f(`M${(x0 + x1) / 2 + 8} ${y0 + 2} H${x1 - inset} L${x1 - 2} ${y1 - 1} H${(x0 + x1) / 2 + 14} Z`, dark, '.55') +
    spread(Math.floor((x1 - x0) / 13), (i) => { const x = x0 + 9 + i * 13, t = x0 + inset + ((x - x0) * (x1 - x0 - 2 * inset)) / (x1 - x0); return l(`M${n1(x)} ${y1 - 3} L${n1(x + (t - x) * 0.72)} ${n1(y1 - (y1 - y0) * 0.72)}`, 'rgba(120,40,30,.34)', 2.2); });
  const wall = (x, y, w, h, col) => r(x, y, w, h, 2, col) + f(`M${x + w * 0.68} ${y + 2} H${x + w - 2} V${y + h - 2} H${x + w * 0.68} Z`, SH) + f(`M${x + 2} ${y + h - 7} h${w - 4} v5 h${4 - w} Z`, SH);
  const win = (x, y, shutter, w = 12, h = 16) => r(x, y, w, h, 2, LAMP, 2.6) + l(`M${x + w / 2} ${y + 1} v${h - 2} M${x + 1} ${y + h * 0.45} h${w - 2}`, I, 1.6) +
    (shutter ? r(x - 7, y - 1, 7, h + 2, 1.5, shutter, 2.4) + r(x + w, y - 1, 7, h + 2, 1.5, shutter, 2.4) : '');
  const door = (x, y, w, h, col) => p(`M${x} ${y} v${-(h - w / 2)} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2} Z`, col, 3) + l(`M${x + w / 2} ${y - 2} V${y - h + 3}`, 'rgba(42,31,92,.35)', 1.8) + c(x + w * 0.76, y - h * 0.4, 1.6, '#ffd23f', 0);
  const pot = (x, y, col = '#ff6f91') => p(`M${x - 5} ${y - 7} h10 l-2 7 h-6 Z`, '#d9774a', 2.4) + f(puff(x, y - 11, 7, 5, 6), '#4fae5a') + c(x - 3, y - 13, 2.4, col, 0) + c(x + 3, y - 12, 2.4, col, 0) + c(x, y - 16, 2.2, col, 0);
  const chimney = (x, y, col) => r(x, y, 11, 20, 1, col, 3) + r(x - 2, y - 4, 15, 6, 2, '#c75b39', 2.8);

  const A = {}; // the box
  const add = (id, box, art, more) => { A[id] = { id, box, art, ...more }; };

  // ---------- Trees and plants ----------
  const trunk = (x, y0, y1, w, col = '#a8703f') => p(`M${x - w} ${y1} Q${x - w * 0.3} ${(y0 + y1) / 2} ${x - w * 0.6} ${y0} H${x + w * 0.6} Q${x + w * 0.4} ${(y0 + y1) / 2} ${x + w} ${y1} Z`, col) + f(`M${x + w * 0.1} ${y0} h${w * 0.4} q${-w * 0.1} ${(y1 - y0) / 2} ${w * 0.3} ${y1 - y0 - 2} h${-w * 0.5} Z`, SH);
  add('pine', [96, 118], () => trunk(48, 60, 116, 7) + l('M48 78 L30 60 M49 72 L66 58', I, 7) + l('M48 78 L30 60 M49 72 L66 58', '#a8703f', 3.4) +
    leaf(26, 52, 20, 13, 8, '#2f7a4f', '#3f9d5c', '#63bd6d') + leaf(70, 50, 21, 13, 8, '#2f7a4f', '#3f9d5c', '#63bd6d') + leaf(48, 32, 34, 20, 11, '#2f7a4f', '#45a860', '#74cb74'), { sway: 0.6, solid: 1.3, tap: 'shake:cone' });
  add('pine2', [70, 128], () => trunk(35, 86, 126, 6) + p('M35 6 Q46 26 56 40 Q50 42 48 42 Q58 58 65 68 Q57 71 53 70 Q60 84 67 96 Q36 108 3 96 Q12 84 17 70 Q12 71 5 68 Q14 56 22 42 Q18 42 14 40 Q26 26 35 6 Z', '#2f7a4f') +
    f('M34 12 Q42 27 48 37 Q36 43 22 37 Q30 26 34 12 Z M34 46 Q46 45 55 64 Q34 74 13 64 Q23 57 26 46 Z M32 75 Q46 76 56 92 Q30 100 12 92 Q20 84 22 75 Z', '#45a860') + f('M32 20 Q34 30 30 35 Q26 34 26 32 Z M26 50 Q28 60 18 63 Q22 56 26 50 Z M24 79 Q24 90 16 91 Q20 86 24 79 Z', '#7fd083'), { sway: 0.5, solid: 1.1, tap: 'shake:cone' });
  add('olive', [100, 92], () => p('M36 90 Q46 78 41 66 Q38 56 26 50 L32 45 Q44 50 49 58 Q53 48 64 42 L70 47 Q60 56 59 66 Q58 78 68 90 Q52 84 36 90 Z', '#9b7a58') + l('M50 84 Q53 72 51 63 M57 83 Q55 74 55 66', 'rgba(42,31,92,.4)', 2.4) + c(50, 74, 3, '#6d5340', 2) +
    leaf(25, 42, 21, 15, 9, '#6f9162', '#8fb078', '#b5d099') + leaf(75, 40, 21, 15, 9, '#6f9162', '#8fb078', '#b5d099') + leaf(50, 24, 30, 18, 11, '#6f9162', '#98b97f', '#c1daa5') + spread(9, (i) => e(16 + (i * 29) % 70, 20 + (i * 17) % 32, 1.9, 2.7, '#4d5b3f', 0)), { sway: 0.4, solid: 1.3, tap: 'shake:bird' });
  const almondWood = (col = '#7a5648') => p('M41 100 Q46 84 43 72 Q36 58 20 46 L25 42 Q38 50 45 58 Q46 44 40 26 L46 24 Q53 40 52 56 Q60 44 74 38 L78 43 Q64 54 57 70 Q55 84 60 100 Q50 95 41 100 Z', col) + l('M50 92 Q51 80 50 70', 'rgba(42,31,92,.4)', 2.2);
  add('almond', [100, 102], () => almondWood() + leaf(24, 42, 20, 15, 9, '#4c9a4e', '#6cbd5c', '#9ada79') + leaf(76, 40, 20, 15, 9, '#4c9a4e', '#6cbd5c', '#9ada79') + leaf(48, 24, 29, 19, 10, '#4c9a4e', '#73c462', '#a7e285'), { sway: 0.6, solid: 1.4, tap: 'shake:leaf', seasons: { winter: 'almondBare', blossom: 'almondPink', spring: 'almondNew', autumn: 'almondOchre' }, near: { winter: 'almondLit' } });
  add('almondBare', [100, 102], () => almondWood('#a87c5c') + l('M26 44 L14 36 M30 48 L22 60 M42 32 L32 18 M44 34 L54 14 M70 41 L84 28 M70 42 L88 48 M58 52 L62 32', I, 6) + l('M26 44 L14 36 M30 48 L22 60 M42 32 L32 18 M44 34 L54 14 M70 41 L84 28 M70 42 L88 48 M58 52 L62 32', '#a87c5c', 2.8) +
    l('M14 36 Q18 50 24 58 M32 20 Q42 30 54 16 Q70 34 84 28 Q82 42 88 48 M24 44 Q42 44 62 33', 'rgba(58,58,92,.55)', 1.8) + [[14, 38], [19, 51], [24, 60], [34, 23], [43, 27], [54, 17], [66, 28], [84, 30], [87, 47], [34, 45], [48, 42], [62, 34], [74, 40]].map(([x, y], i) => c(x, y, 4.8, [LAMP, '#ff7f9f', '#7fd8f0', LAMP, '#8ed36b'][i % 5], 2)).join(''), { sway: 0.3, solid: 1.4, tap: 'shake:leafdry', lamps: [[-22, 52, 34], [6, 76, 36, '#ffb0c8'], [30, 62, 34]] });
  add('almondPink', [100, 102], () => almondWood() + leaf(24, 42, 21, 16, 9, '#e87fae', '#ffb3d1', '#ffe3ee') + leaf(76, 40, 21, 16, 9, '#e87fae', '#ffb3d1', '#ffe3ee') + leaf(49, 24, 31, 20, 11, '#e87fae', '#ffc0da', '#fff0f6') +
    spread(11, (i) => { const x = 12 + (i * 31) % 77, y = 14 + (i * 13) % 37; return c(x, y, 3.4, '#fff', 0) + c(x, y, 1.4, '#ff6f9f', 0); }), { sway: 0.6, solid: 1.4, tap: 'shake:petal' });
  add('orange', [84, 92], () => trunk(42, 58, 90, 6) + leaf(42, 36, 34, 28, 12, '#2c7d45', '#3fa356', '#6fcc6c') + [[22, 30], [38, 48], [58, 26], [62, 46], [40, 20], [26, 48]].map(([x, y]) => c(x, y, 6, '#ff9f1c', 2.6) + c(x - 2, y - 2, 1.7, '#ffd9a0', 0)).join(''), { sway: 0.4, solid: 1.2, tap: 'shake:orange' });
  add('cypress', [40, 124], () => trunk(20, 100, 122, 4) + p('M20 4 Q36 44 35 84 Q34 106 20 108 Q6 106 5 84 Q4 44 20 4 Z', '#2b7350') + f('M19 14 Q29 46 27 80 Q24 98 16 100 Q8 92 9 78 Q9 44 19 14 Z', '#3b9562') + f('M17 28 Q22 52 18 78 Q12 82 12 70 Q12 46 17 28 Z', '#68ba7d'), { sway: 0.5, solid: 0.7, tap: 'shake:leaf' });
  add('palm', [100, 116], () => p('M46 114 Q48 82 52 44 L60 44 Q59 82 60 114 Z', '#b98452') + spread(6, (i) => l(`M${48 + i * 0.5} ${106 - i * 11} q5 4 10 0`, I, 2)) +
    [[-1, 26, 8, 40], [-1, 34, 0, 62], [1, 26, 8, 40], [1, 34, 0, 62], [-1, 12, 16, 16], [1, 12, 16, 16]].map(([s, dx, up, dy]) => p(`M56 42 Q${56 + s * dx * 0.7} ${28 - up} ${56 + s * (dx + 14)} ${24 + dy * 0.62} Q${56 + s * dx * 0.75} ${36 - up * 0.4} 56 42 Z`, dy > 50 ? '#2f8a52' : '#4db866', 3.2)).join('') + c(51, 45, 4.4, '#e39b3c', 2.4) + c(60, 47, 4.4, '#e39b3c', 2.4), { sway: 0.8, solid: 1, tap: 'shake:date' });
  add('bush', [60, 38], () => leaf(30, 22, 25, 13, 9, '#3b8f4d', '#5fb85d', '#93da7c'), { sway: 0.3, solid: 0.8, tap: 'shake:butterfly' });
  add('lavender', [54, 40], () => spread(7, (i) => l(`M${27 + (i - 3) * 2} 38 Q${27 + (i - 3) * 5} 26 ${27 + (i - 3) * 7} ${14 + Math.abs(i - 3) * 3}`, '#5c9a58', 3) + e(27 + (i - 3) * 7, 11 + Math.abs(i - 3) * 3, 3.4, 8, i % 2 ? '#a07be8' : '#8a5fd6', 2, (i - 3) * 8)), { sway: 0.9, solid: 0.6, tap: 'shake:butterfly' });
  add('cactus', [64, 68], () => [[30, 48, 13, 18, 0], [16, 28, 10, 13, -18], [44, 26, 11, 14, 16], [31, 16, 9, 12, 4]].map(([x, y, rx, ry, t]) => e(x, y, rx, ry, '#5aa565', 3.4, t) + e(x - 2, y - 3, rx * 0.6, ry * 0.62, '#83c97c', 0, t)).join('') + [[12, 14], [48, 11], [55, 20], [33, 4], [22, 6]].map(([x, y]) => e(x, y, 3.6, 4.6, '#ff5f7e', 2.2)).join('') + l('M26 48 h0 M34 42 h0 M33 54 h0 M14 26 h0 M46 28 h0 M31 17 h0', I, 2.4), { sway: 0.1, solid: 0.9, tap: 'hop' });
  const flower = (x, y, col, s = 1) => l(`M${x} ${y} v${14 * s}`, '#4a9a4e', 2.6) + spread(5, (i) => { const a = i * 1.2566 - 1.57; return c(n1(x + Math.cos(a) * 4 * s), n1(y + Math.sin(a) * 4 * s), 3 * s, col, 0); }) + c(x, y, 2.2 * s, '#ffd23f', 0);
  add('poppies', [44, 30], () => flower(10, 12, '#ff5a4f') + flower(23, 8, '#ff5a4f', 1.15) + flower(35, 14, '#ff7a6b', 0.9), { sway: 1, solid: 0.3, tap: 'shake:butterfly', only: ['spring', 'blossom'] });
  add('daisies', [44, 30], () => flower(9, 14, '#fff', 0.9) + flower(21, 9, '#fff', 1.1) + flower(34, 13, '#fff0a8'), { sway: 1, solid: 0.3, tap: 'shake:butterfly' });
  add('sprout', [44, 30], () => flower(22, 10, '#ff8cc6', 1.35), { sway: 1 });
  add('reeds', [46, 48], () => spread(6, (i) => l(`M${23 + (i - 2.5) * 3} 47 Q${23 + (i - 2.5) * 5} 28 ${23 + (i - 2.5) * 8} ${12 + (i % 3) * 5}`, i % 2 ? '#7fae5b' : '#5f9550', 3.4)) + e(13, 13, 3, 7, '#a8703f', 2.2, -12) + e(33, 10, 3, 7, '#a8703f', 2.2, 12), { sway: 1, solid: 0.5, tap: 'shake:butterfly' });
  add('tuft', [26, 14], () => l('M6 13 Q6 7 2 4 M12 13 Q12 6 13 1 M18 13 Q18 7 23 4', '#4f9f52', 3), { sway: 1, solid: 0 });

  // ---------- Stone ----------
  const stone = (x, y, rx, ry, col, t = 0) => e(x, y, rx, ry, col, 2.8, t) + e(x - rx * 0.2, y - ry * 0.3, rx * 0.5, ry * 0.36, LT, 0, t);
  add('rock', [64, 46], () => p('M4 44 Q2 26 16 18 Q26 2 42 8 Q60 14 61 44 Q32 48 4 44 Z', '#cfc4b4') + f('M38 10 Q56 16 58 42 H40 Q46 26 38 10 Z', SH) + f('M14 22 Q24 8 36 10 Q28 18 22 26 Z', LT), { solid: 1, tap: 'hop' });
  add('wall', [34, 27], () => stone(9, 19, 8.4, 6.6, '#d9cbb2') + stone(25, 19, 8, 6.8, '#c8b89e') + stone(17, 9.5, 9, 6.4, '#e6dac2', -5), { flat: true, tap: 'hop' });
  add('salt', [66, 46], () => p('M4 44 Q22 38 32 6 Q44 38 62 44 Q32 49 4 44 Z', '#fff') + f('M33 9 Q44 38 60 43 Q46 45 36 44 Q40 28 33 9 Z', '#cfe0f5') + l('M20 34 h0 M28 24 h0 M26 38 h0', '#a9c3e6', 3), { solid: 1.2, tap: 'spark' });

  // ---------- The village ----------
  add('house1', [118, 112], () => chimney(80, 14, '#fff3df') + wall(18, 50, 82, 60, '#fffaf0') + tiles(8, 110, 24, 54, 16, '#e8794c', '#b84a39') + win(32, 66, '#3f9d6c') + win(74, 66, '#3f9d6c') + door(51, 110, 18, 32, '#3f9d6c') + pot(40, 110) + pot(84, 110, '#ffd23f'), { solid: 2.2, tap: 'house', smoke: [27, 104], lamps: [[-21, 36, 26], [21, 36, 26]] });
  add('house2', [112, 134], () => wall(14, 44, 84, 88, '#f3d9a4') + spread(9, (i) => l(`M${22 + (i * 31) % 62} ${58 + i * 8} h9`, 'rgba(160,110,50,.45)', 2.2)) + tiles(5, 107, 18, 48, 14, '#dd6b45', '#a8433a') + win(28, 58, '#3a86c8') + win(72, 58, '#3a86c8') + r(22, 80, 68, 4, 1, '#c79b5f', 2.6) + p('M40 132 v-22 a16 16 0 0 1 32 0 v22 Z', '#7d4f2e', 3) + l('M56 130 V96', 'rgba(42,31,92,.4)', 2) + pot(24, 80, '#ff8cc6') + pot(88, 80, '#ff8cc6'), { solid: 2.1, tap: 'house', lamps: [[-22, 68, 26], [22, 68, 26]] });
  add('house3', [92, 150], () => chimney(58, 10, '#ffc9b5') + wall(12, 44, 68, 104, '#ffc9b5') + tiles(4, 88, 20, 48, 13, '#e8794c', '#b84a39') + win(22, 58, '#2e8b8b') + win(56, 58, '#2e8b8b') + win(22, 88, '#2e8b8b') + r(48, 104, 30, 4, 1, '#fff3df', 2.6) + door(54, 104, 16, 26, '#2e8b8b') + l('M50 104 v-10 h26 v10 M56 104 v-10 M63 104 v-10 M70 104 v-10', I, 2) + door(26, 148, 18, 30, '#a8703f') + pot(60, 148), { solid: 1.8, tap: 'house', smoke: [18, 142], lamps: [[-18, 82, 24], [16, 82, 24], [-18, 52, 24]] });
  // The twins' house: two of everything
  add('casa', [178, 156], () => chimney(132, 26, '#fff3df') + wall(16, 70, 146, 84, '#fff6e6') + tiles(4, 90, 26, 74, 36, '#ff7f6b', '#c94f56') + tiles(88, 174, 26, 74, 36, '#8f6bff', '#5f43c4') +
    [[47, '#ff8cc6'], [131, '#b79bff']].map(([x, col]) => c(x, 58, 11, col, 3.4) + c(x, 58, 6.6, LAMP, 2.6) + win(x - 7, 84, col, 14, 18) + door(x - 11, 154, 22, 36, col === '#ff8cc6' ? '#ff6f91' : '#8f6bff')).join('') +
    r(78, 100, 22, 20, 3, '#fff', 3) + p('M89 116 q-8 -6 -8 -10 a4 4 0 0 1 8 -1 a4 4 0 0 1 8 1 q0 4 -8 10 Z', '#ff5f7e', 2) + pot(24, 154, '#ff8cc6') + pot(89, 154, '#ffd23f') + pot(154, 154, '#b79bff') + p('M20 74 q8 10 16 0 q8 10 16 0 q8 10 16 0 M108 74 q8 10 16 0 q8 10 16 0 q8 10 16 0', 'none', 2.4), { solid: 3.2, tap: 'house', smoke: [48, 134], lamps: [[-42, 62, 34], [42, 62, 34], [-42, 98, 24], [42, 98, 24]] });
  add('church', [128, 150], () => wall(40, 66, 80, 82, '#f3d9a4') + tiles(32, 126, 44, 70, 22, '#dd6b45', '#a8433a') + wall(8, 34, 40, 114, '#f7e2b8') + p('M2 38 L28 4 L54 38 Z', '#3a9fb8') + f('M28 8 L50 36 H32 Z', SH) + c(28, 3, 3, '#ffd23f', 2.4) + p('M18 62 v-10 a10 10 0 0 1 20 0 v10 Z', '#5a4636', 2.8) + p('M22 60 q0 -10 6 -10 q6 0 6 10 Z', '#ffd23f', 2.2) + c(80, 84, 10, LAMP, 3) + l('M80 75 v18 M71 84 h18', I, 1.8) + door(68, 148, 24, 36, '#7d4f2e'), { solid: 2.4, tap: 'bell', lamps: [[16, 66, 28]] });
  add('mill', [86, 142], () => r(4, 118, 78, 22, 2, '#e6cfa0') + p('M20 118 L27 50 H59 L66 118 Z', '#fffaf0') + f('M46 52 H57 L63 116 H48 Z', SH) + p('M20 52 Q43 8 66 52 Q43 58 20 52 Z', '#e8794c') + f('M46 30 Q58 34 63 51 H48 Z', '#b84a39', '.6') + win(37, 66, null, 12, 14) + door(34, 118, 18, 26, '#3a86c8'), { solid: 1.8, tap: 'spin', parts: [{ piece: 'sails', at: [0, 92], spin: 0.5 }], lamps: [[0, 68, 46], [0, 12, 40]] });
  add('sails', [136, 136], () => spread(6, (i) => g(`rotate(${i * 60} 68 68)`, p('M68 68 L66 6 M68 68', 'none', 4.4) + p('M67 14 Q88 18 84 52 L68 56 Z', i % 2 ? '#fff' : ['#ff8fa3', '#ffd23f', '#6fd0e8'][i / 2], 3) + l('M68 28 L84 32 M68 42 L84 44', 'rgba(58,58,92,.5)', 1.8))) + c(68, 68, 7, '#ffd23f', 3.4), { mid: true });
  add('pump', [60, 126], () => l('M30 40 L12 124 M30 40 L48 124 M18 96 H42 M23 72 H37 M18 96 L37 72 M42 96 L23 72', I, 7) + l('M30 40 L12 124 M30 40 L48 124 M18 96 H42 M23 72 H37 M18 96 L37 72 M42 96 L23 72', '#d7e3ea', 2.8), { solid: 0.8, tap: 'spin', parts: [{ piece: 'fan', at: [0, 88], spin: 1.1 }] });
  add('fan', [80, 80], () => spread(12, (i) => g(`rotate(${i * 30} 40 40)`, p('M40 38 L34 6 Q40 2 46 6 Z', ['#ff5f5f', '#fff'][i % 2], 2.4))) + c(40, 40, 6, '#ffd23f', 3), { mid: true });
  add('lighthouse', [104, 214], () => p('M4 212 Q8 190 30 188 H78 Q98 190 102 212 Z', '#cfc4b4') + r(60, 160, 38, 30, 2, '#fffaf0') + p('M55 162 L79 144 L103 162 Z', '#e8794c') + win(74, 168, null, 10, 12) + p('M24 190 L33 66 H61 L70 190 Z', '#fffaf0') + f('M31 92 H63 L65 118 H29 Z M27 144 H67 L69 170 H25 Z', '#ff5f5f') + f('M50 68 H60 L68 188 H54 Z', SH) + p('M24 190 L33 66 H61 L70 190 Z', 'none') + r(26, 58, 42, 9, 3, '#3a86c8') + r(34, 34, 26, 25, 3, LAMP) + l('M43 35 v23 M51 35 v23', I, 2.4) + p('M28 36 Q47 6 66 36 Z', '#ff5f5f') + c(47, 13, 3.4, '#ffd23f', 2.6) + door(39, 190, 16, 26, '#3a86c8'), { solid: 2.4, tap: 'beam', beam: [-5, 168], lamps: [[-5, 168, 70], [27, 38, 22]] });
  add('fountain', [92, 72], () => e(46, 58, 42, 13, '#d9cbb2') + e(46, 54, 35, 9, '#6fd0e8', 2.8) + p('M40 56 L42 30 H50 L52 56 Z', '#e6dac2', 3) + e(46, 30, 20, 6, '#d9cbb2', 3) + e(46, 28, 15, 3.6, '#a5ebf5', 2) + l('M46 26 Q46 6 46 10 M44 22 Q34 6 28 26 M48 22 Q58 6 64 26 M30 34 Q28 44 26 52 M62 34 Q64 44 66 52', '#e9fbff', 3.4), { solid: 1.8, tap: 'splash' });
  add('well', [70, 84], () => l('M16 54 V18 M54 54 V18', I, 8) + l('M16 54 V18 M54 54 V18', '#a8703f', 3.4) + p('M6 22 L35 4 L64 22 Z', '#e8794c') + l('M35 20 V42', '#7d4f2e', 2.4) + p('M29 40 h12 l-2 10 h-8 Z', '#8ab4c8', 2.6) + p('M8 54 H62 L58 82 H12 Z', '#d9cbb2') + e(35, 54, 27, 7, '#e6dac2') + e(35, 54, 19, 4, '#2c4a7a', 2) + l('M20 68 h10 M40 74 h9 M44 65 h8', 'rgba(58,58,92,.45)', 2.2), { solid: 1.3, tap: 'splash' });
  add('lamp', [30, 84], () => l('M15 82 V26', I, 6) + l('M15 82 V26', '#5a7a8c', 2.4) + p('M7 26 L10 10 H20 L23 26 Z', LAMP, 3) + p('M5 11 L15 2 L25 11 Z', '#4a6476', 2.8) + r(9, 78, 12, 5, 2, '#4a6476', 2.6), { solid: 0.5, tap: 'glow', lamps: [[0, 64, 44]] });
  add('bench', [58, 30], () => l('M12 16 V29 M46 16 V29', I, 5) + r(5, 4, 48, 6, 2, '#c98a4f', 2.8) + r(3, 14, 52, 6, 2, '#dba066', 2.8), { solid: 1, tap: 'hop' });
  const stall = (a, b, goods) => l('M12 70 V28 M76 70 V28', I, 6) + l('M12 70 V28 M76 70 V28', '#c98a4f', 2.4) + r(8, 44, 72, 26, 2, '#dba066') + goods + p('M4 30 L14 6 H74 L84 30 Z', a) + f('M22 7 H34 L30 30 H16 Z M46 7 H58 L62 30 H44 Z', b) + spread(5, (i) => p(`M${4 + i * 16} 30 a8 7 0 0 0 16 0 Z`, i % 2 ? b : a, 2.8));
  add('stall1', [88, 72], () => stall('#ff5f5f', '#fff', spread(6, (i) => c(18 + i * 10.5, 43, 5.4, ['#ff9f1c', '#ff5f5f', '#8ed36b'][i % 3], 2.2))), { solid: 1.6, tap: 'pop:orange', lamps: [[0, 36, 30]] });
  add('stall2', [88, 72], () => stall('#3a9fb8', '#fff3a8', spread(4, (i) => p(`M${14 + i * 17} 44 q0 -12 7 -12 q7 0 7 12 Z`, ['#d99a4e', '#ffb3d1', '#d99a4e', '#fff6e6'][i], 2.2))), { solid: 1.6, tap: 'pop:heart', lamps: [[0, 36, 30]] });
  add('pier', [136, 42], () => l('M14 40 V20 M48 41 V20 M88 41 V20 M122 40 V20', I, 9) + l('M14 40 V20 M48 41 V20 M88 41 V20 M122 40 V20', '#7d4f2e', 4) + r(3, 9, 130, 13, 3, '#dba066') + l('M20 10 v11 M38 10 v11 M56 10 v11 M74 10 v11 M92 10 v11 M110 10 v11', 'rgba(58,58,92,.5)', 2.2) + r(120, 0, 8, 12, 2, '#a8703f', 2.6), { flat: true, tap: 'hop' });
  add('escar', [84, 78], () => wall(8, 30, 68, 46, '#fffaf0') + tiles(2, 82, 10, 34, 10, '#e8794c', '#b84a39') + p('M20 76 V58 a22 20 0 0 1 44 0 V76 Z', '#3a9fe0', 3.2) + l('M31 74 V46 M42 74 V40 M53 74 V46', 'rgba(42,31,92,.35)', 2.4), { solid: 1.6, tap: 'house', tint: ['#3a9fe0', '#ff5f5f', '#3f9d6c'], lamps: [[0, 24, 24]] });
  add('umbrella', [66, 62], () => l('M34 60 L31 18', I, 5) + l('M34 60 L31 18', '#fff', 2) + p('M3 28 Q10 3 30 4 Q54 5 62 26 Q54 21 47 27 Q39 20 32 27 Q24 21 17 28 Q10 23 3 28 Z', '#ffd23f') + f('M17 26 Q17 10 29 6 Q32 12 32 25 Q24 21 17 26 Z M47 25 Q46 10 34 6 Q56 8 60 24 Q53 21 47 25 Z', '#ff6f91'), { solid: 1, tap: 'spinhop' });
  add('towel', [60, 26], () => p('M8 4 H52 L58 24 H2 Z', '#6fd0e8', 2.8) + f('M12 5 h8 l-2 18 h-9 Z M30 5 h8 l3 18 h-9 Z', '#fff'), { flat: true, tap: 'hop' });
  add('trough', [60, 30], () => p('M4 6 H56 L50 28 H10 Z', '#c98a4f') + e(30, 7, 25, 5, '#ffe08a', 2.8), { solid: 1, tap: 'pop:leafdry' });
  add('hay', [64, 46], () => p('M4 44 V22 Q6 6 32 5 Q58 6 60 22 V44 Z', '#f2c14e') + l('M10 20 Q32 14 54 20 M8 32 Q32 26 56 32', '#c98f2c', 2.6) + c(32, 24, 10, '#e0a83c', 2.6) + l('M32 24 m-5 0 a5 5 0 1 1 5 5', '#a8703f', 2.2), { solid: 1.1, tap: 'pop:hen' });

  // ---------- Plots that sleep: something funny waits on each (the sign shows the game that will wake it) ----------
  const board = (x, y) => l(`M${x} ${y} V${y - 26}`, I, 6) + l(`M${x} ${y} V${y - 26}`, '#a8703f', 2.6) + r(x - 17, y - 52, 34, 28, 5, '#ffe9bf', 3.4);
  const under = (body, eyes) => body + eyes.map(([x, y]) => c(x, y, 6.5, '#fff', 2.6) + c(x + 1.5, y + 0.5, 3, I, 0)).join('');
  // something under a sheet: only its eyes and its feet show
  add('sheet', [150, 112], () => e(54, 106, 10, 5, '#ff9f1c', 3) + e(88, 106, 10, 5, '#ff9f1c', 3) + p('M10 104 Q18 90 20 62 Q24 18 58 14 Q74 2 92 16 Q124 24 124 64 Q126 92 134 104 Q122 98 112 105 Q100 98 90 105 Q78 98 68 105 Q56 98 46 105 Q34 98 26 105 Q18 99 10 104 Z', 'SHEET') + f('M92 18 Q122 28 122 64 Q124 90 130 101 Q120 97 112 102 Q104 60 92 18 Z', SH) + l('M44 30 Q36 52 38 78 M72 22 Q68 44 70 66', 'rgba(255,255,255,.6)', 4) + under(r(48, 50, 44, 20, 10, '#2a1f3c', 3), [[60, 60], [80, 60]]) + p('M96 82 l12 -3 l1 11 l-12 3 Z', '#ffd23f', 2.4), { solid: 3.4, tap: 'peek', big: true });
  // a building site that has gone to sleep: the crane wears a nightcap
  add('site', [170, 140], () => l('M18 138 V56 M60 138 V56 M102 138 V56 M12 136 H108 M12 98 H108 M12 60 H108 M18 98 L60 60 M60 136 L102 98', I, 7) + l('M18 138 V56 M60 138 V56 M102 138 V56 M12 136 H108 M12 98 H108 M12 60 H108 M18 98 L60 60 M60 136 L102 98', '#ffc65c', 3) + r(24, 104, 32, 31, 2, 'SHEET', 3) + r(62, 118, 36, 17, 2, '#e8794c', 3) + l('M62 126 h36 M74 118 v8 M86 126 v9', I, 2) +
    p('M122 138 L128 50 H146 L152 138 Z', '#ffd23f') + l('M126 112 L150 86 M128 86 L148 64 M148 112 L128 86', I, 2.6) + p('M114 26 Q118 12 138 12 Q158 12 160 32 V52 H114 Z', '#ffb21c') + shut(127, 34, 4.5) + shut(146, 34, 4.5) + smile(137, 42, 3.6) + p('M114 22 Q122 -2 152 6 Q168 12 166 34 Q160 20 156 18 Q134 10 114 22 Z', '#6a9bff', 3) + c(166, 37, 5, '#fff', 2.6), { solid: 3.4, tap: 'peek', big: true });
  // an egg nobody knows about
  add('egg', [120, 108], () => p('M10 104 Q14 82 34 88 Q44 78 60 86 Q78 78 88 88 Q106 82 112 104 Q60 112 10 104 Z', '#e0b45c') + l('M20 98 l16 -6 M40 102 l18 -10 M70 92 l20 10 M92 94 l12 6', '#a87a2c', 2.8) + p('M60 8 Q92 30 90 64 Q86 92 60 92 Q34 92 30 64 Q28 30 60 8 Z', 'SHEET') + f('M66 14 Q90 34 88 64 Q84 90 62 90 Q80 60 66 14 Z', SH) + c(48, 40, 6, '#fff', 0) + c(68, 30, 5, '#fff', 0) + c(74, 60, 7, '#fff', 0) + c(44, 68, 5, '#fff', 0) + e(46, 30, 5, 9, LT, 0, 24), { solid: 3, tap: 'peek', big: true });
  // a tent that snores
  add('tent', [140, 104], () => p('M6 100 L62 14 L134 100 Z', 'SHEET') + f('M64 18 L130 98 H86 Z', SH) + p('M38 100 L62 40 L84 100 Z', '#3a2c4a') + p('M62 40 L38 100 H28 Z', '#fff3df', 3) + l('M62 14 V4', I, 3.6) + p('M62 4 l16 4 l-16 6 Z', '#ffd23f', 2.6) + e(54, 98, 9, 5, '#ffb3d1', 2.8) + e(70, 98, 9, 5, '#ffb3d1', 2.8), { solid: 3.4, tap: 'peek', big: true });
  // a mole with a helmet
  add('mole', [130, 88], () => p('M6 84 Q14 50 40 46 Q64 30 90 46 Q118 52 124 84 Q64 94 6 84 Z', '#a87247') + f('M84 46 Q116 54 120 82 Q104 86 88 86 Q98 64 84 46 Z', SH) + e(34, 72, 5, 3, '#7d4f2e', 0) + e(92, 74, 6, 3, '#7d4f2e', 0) + p('M40 58 Q40 22 65 22 Q90 22 90 58 Q66 68 40 58 Z', '#6f6a8c') + e(65, 48, 13, 9, '#ffc9d6', 2.8) + e(65, 43, 5, 3.6, '#ff6f91', 2.4) + shut(54, 36, 3.6) + shut(76, 36, 3.6) + p('M42 30 Q44 6 65 6 Q86 6 88 30 Q66 22 42 30 Z', '#ffd23f') + r(38, 27, 54, 6, 3, '#ffb21c', 2.8) + e(42, 58, 7, 5, '#ffc9d6', 2.6) + e(88, 58, 7, 5, '#ffc9d6', 2.6), { solid: 3, tap: 'peek', big: true });
  add('board', [40, 56], () => board(20, 55), { tap: 'hop' });

  // ---------- Boats and the sea ----------
  const llaut = (hull, band) => l('M58 74 V8', I, 6) + l('M58 74 V8', '#c98a4f', 2.4) + p('M58 10 Q104 28 108 60 L58 66 Z', '#fff6e0') + f('M58 40 Q90 44 106 58 L58 64 Z', SH) + p('M54 16 Q30 36 24 62 L54 64 Z', '#ffd9a0') + p('M4 68 Q2 60 10 60 Q58 74 112 58 Q120 58 116 68 Q108 92 88 94 H30 Q12 92 4 68 Z', hull) + f('M6 72 Q58 86 114 70 L111 77 Q58 92 9 79 Z', band) + p('M4 68 Q2 60 10 60 Q58 74 112 58 Q120 58 116 68 Q108 92 88 94 H30 Q12 92 4 68 Z', 'none') + eye(100, 74, 3.4) + smile(106, 80, 2.4);
  add('llaut', [122, 98], () => llaut('#fff', '#3a9fe0'), { solid: 2, tap: 'toot', float: true });
  add('llaut2', [122, 98], () => llaut('#fff', '#3f9d6c'), { solid: 2, tap: 'toot', float: true });
  add('sail', [92, 122], () => l('M44 98 V6', I, 5) + p('M48 8 Q84 46 80 86 L48 90 Z', '#fff') + f('M48 52 Q74 56 80 84 L48 89 Z', '#ff8fa3') + p('M40 18 Q16 52 12 84 L40 88 Z', '#fff') + p('M4 96 H88 Q82 118 66 118 H24 Q10 116 4 96 Z', '#ff5f5f') + f('M8 98 H84 L82 104 H10 Z', '#fff'), { solid: 2, tap: 'toot', float: true });
  add('circus', [210, 170], () => p('M10 122 H200 Q196 164 160 166 H50 Q14 164 10 122 Z', '#ff5f8f') + f('M12 128 H198 L196 138 H14 Z', '#ffd23f') + [40, 74, 108, 142, 176].map((x) => c(x, 149, 6, LAMP, 2.8)).join('') + p('M46 122 V78 H164 V122 Z', '#fff') + f('M62 80 h16 v40 h-16 Z M96 80 h16 v40 h-16 Z M130 80 h16 v40 h-16 Z', '#ff5f5f') + p('M36 80 Q84 62 105 18 Q126 62 174 80 Q105 92 36 80 Z', '#fff') + f('M105 20 Q92 60 62 83 L84 86 Q100 56 105 20 Z M105 20 Q118 60 148 83 L126 86 Q110 56 105 20 Z', '#ff5f5f') + p('M36 80 Q84 62 105 18 Q126 62 174 80 Q105 92 36 80 Z', 'none') + p('M92 122 V104 a13 13 0 0 1 26 0 V122 Z', '#3a2c4a') + l('M105 18 V4', I, 3.6) + p('M105 4 l20 5 l-20 7 Z', '#8f6bff', 2.8) + l('M16 120 Q10 60 105 6 Q200 60 194 120', I, 2.2) + spread(8, (i) => { const t = i / 7, x = 14 + t * 182; return c(n1(x), n1(120 - Math.sin(t * 3.14) * 78 - (t > 0.3 && t < 0.7 ? 20 : 0)), 4, ['#ffd23f', '#6fd0e8', '#ff8cc6', '#8ed36b'][i % 4], 2); }) +
    g('translate(24 82)', c(0, 22, 13, '#9aa7c8', 3) + e(-11, 18, 7, 9, '#b9c3dc', 2.8) + p('M6 26 Q22 30 20 12', 'none', 7) + l('M6 26 Q22 30 20 12', '#9aa7c8', 3.6) + eye(3, 19, 2.6) + p('M-7 9 L0 -6 L9 8 Z', '#ffd23f', 2.6)) + g('translate(184 92)', c(0, 14, 10, '#ffc65c', 3) + c(-7, 6, 3.4, '#ffc65c', 2.4) + c(7, 6, 3.4, '#ffc65c', 2.4) + eye(-4, 13, 2) + eye(4, 13, 2) + smile(0, 17, 2.6)), { tap: 'toot', float: true, big: true, lamps: [[0, 70, 90, '#ffb0d0']] });
  add('whale', [150, 92], () => p('M6 74 Q4 34 52 28 Q96 24 112 56 Q118 44 112 26 Q124 28 130 38 Q138 28 148 30 Q148 52 130 60 Q122 88 88 90 H26 Q10 90 6 74 Z', '#4a8fe0') + f('M8 72 Q30 80 70 72 Q92 68 104 78 Q98 88 86 88 H28 Q12 88 8 72 Z', '#dff1ff') + l('M22 78 q10 5 20 4 M52 80 q12 0 20 -4', 'rgba(58,90,150,.5)', 2.4) + eye(30, 58, 4.4) + smile(16, 66, 5) + cheek(38, 67, 4) + f('M30 42 Q50 32 76 36 Q56 38 40 46 Z', LT), { tap: 'spout', float: true, big: true });
  add('dolphin', [84, 56], () => p('M4 40 Q14 14 42 12 Q46 2 56 2 Q54 10 56 15 Q74 22 80 44 Q82 52 74 54 Q72 40 58 32 Q38 28 20 42 Q10 46 4 40 Z', '#7aa7d8') + f('M10 40 Q30 24 58 32 Q38 28 20 42 Z', '#e8f4ff') + eye(20, 30, 2.6), { mid: true });
  add('fish', [48, 32], () => p('M4 16 Q14 2 30 8 L44 2 Q40 16 44 30 L30 24 Q14 30 4 16 Z', '#ff9f1c', 3) + f('M8 16 Q16 8 28 12 Q18 14 10 18 Z', '#ffd9a0') + eye(13, 14, 2.2), { mid: true });
  add('buoy', [34, 44], () => p('M8 36 L13 14 H21 L26 36 Z', '#ff5f5f', 3) + f('M11 26 H23 L24 31 H10 Z', '#fff') + c(17, 9, 5, LAMP, 2.8) + e(17, 37, 14, 5, '#fff', 3), { tap: 'glow', float: true, lamps: [[0, 34, 26, '#ff9a9a']] });
  // The islet that is a dragon: the hill is its body; these are the parts that stick out
  add('drac', [128, 116], () => p('M98 26 L112 6 L110 34 M74 20 L78 2 L90 22', '#ffe9bf', 3.4) + p('M10 92 Q4 66 30 58 Q36 20 74 18 Q112 18 118 58 Q122 90 112 114 H60 Q18 114 10 92 Z', '#63bd6d') + f('M84 22 Q112 26 114 60 Q118 90 108 112 H88 Q104 70 84 22 Z', SH) + f('M36 50 Q44 28 68 25 Q52 38 48 54 Z', LT) + p('M10 92 Q12 78 34 78 Q60 80 62 96 Q58 113 32 112 Q12 108 10 92 Z', '#9adb84') + e(22, 88, 3, 4, I, 0) + e(38, 87, 3, 4, I, 0) + l('M18 100 Q34 107 54 98', I, 3) + cheek(68, 82, 7), { tap: 'dragon', big: true, face: [[62, 56]] });
  add('dracEyes0', [128, 116], () => l('M52 56 q10 9 20 0 M88 56 q9 8 18 0', I, 4), {});
  add('dracEyes1', [128, 116], () => e(62, 54, 12, 14, '#fff', 3.4) + e(97, 54, 10, 13, '#fff', 3.4) + e(59, 56, 6, 9, '#ff9f1c', 0) + e(94, 56, 5.4, 8.6, '#ff9f1c', 0) + e(59, 57, 3, 7, I, 0) + e(94, 57, 2.8, 7, I, 0) + c(56, 51, 2.4, '#fff', 0) + c(92, 51, 2.2, '#fff', 0), {});
  add('spine', [44, 40], () => p('M4 39 Q8 10 26 3 Q38 18 41 39 Z', '#ffb84d') + f('M26 6 Q36 20 38 37 H28 Q32 20 26 6 Z', SH), { tap: 'hop' });
  add('tail', [90, 72], () => p('M4 71 Q30 70 42 50 Q50 34 56 24 L46 18 Q70 14 82 4 Q86 24 78 42 L69 32 Q64 58 48 71 Z', '#63bd6d') + f('M46 70 Q62 56 68 34 L64 30 Q56 56 36 70 Z', SH), { tap: 'wag' });

  // ---------- Animals ----------
  const legs = (xs, y, h, col) => xs.map((x) => l(`M${x} ${y} v${h}`, I, 6.4) + l(`M${x} ${y} v${h - 1}`, col, 2.8)).join('');
  const sheep = (wool, dark, face) => legs([18, 26, 38, 45], 36, 9, face) + p(puff(31, 26, 20, 13, 10), dark, 3.2) + f(puff(30, 24, 18, 10.5, 10), wool) + e(11, 21, 8, 9, face, 3) + e(17, 15, 5, 3, face, 2.4, 24) + eye(9, 20, 2) + f(puff(12, 13, 6, 3.4, 6), wool);
  add('sheep', [56, 47], () => sheep('#fffaf0', '#dcd2e6', '#f6cfae'), { tap: 'hop:baa', walks: 0.5 });
  add('sheep2', [56, 47], () => sheep('#8b7f9e', '#6c6080', '#57496b'), { tap: 'hop:baa', walks: 0.5 });
  add('goat', [58, 56], () => legs([18, 26, 40, 47], 42, 13, '#c98a4f') + p('M12 34 Q14 26 30 27 Q48 25 51 34 Q53 46 44 46 H22 Q12 46 12 34 Z', '#dba066', 3.2) + l('M50 32 l5 -6', I, 4) + p('M4 24 Q4 14 13 12 Q22 12 23 22 Q23 34 16 36 Q6 34 4 24 Z', '#dba066', 3) + p('M10 13 Q8 2 0 2 M17 12 Q20 2 27 4', 'none', 5.4) + l('M10 13 Q8 2 1 2 M17 12 Q20 2 26 4', '#fff3df', 2.2) + p('M9 36 l4 8 l3 -9', '#fff3df', 2.4) + eye(11, 22, 2.2), { tap: 'leap:goat', walks: 0.8 });
  add('donkey', [74, 66], () => legs([22, 30, 48, 56], 48, 17, '#8d86a8') + p('M16 40 Q18 30 36 31 Q58 29 61 40 Q63 54 52 54 H28 Q16 54 16 40 Z', '#a7a0c0', 3.4) + p('M61 38 Q70 42 68 54', 'none', 3.4) + p('M2 30 Q2 20 14 16 Q26 14 28 26 Q28 42 18 42 Q4 40 2 30 Z', '#a7a0c0', 3.2) + p('M12 17 Q6 4 12 1 Q18 4 17 16 Z M21 17 Q22 4 28 3 Q31 10 26 20 Z', '#a7a0c0', 3) + e(8, 33, 7, 6, '#efe9f7', 2.6) + eye(16, 25, 2.4) + p('M24 32 Q38 38 56 31 L58 42 Q40 48 24 42 Z', '#ff8c69', 2.8), { tap: 'hop:donkey', walks: 0.4 });
  add('hen', [38, 38], () => l('M16 30 v7 M23 30 v7', I, 3) + p('M4 14 Q4 6 11 5 Q18 6 19 14 Q28 18 33 9 Q38 24 28 31 Q14 36 8 26 Q4 20 4 14 Z', '#fff', 3) + p('M8 6 q-1 -5 3 -4 q3 -3 5 2', '#ff5f5f', 2.2) + p('M4 13 l-4 2 l4 3 Z', '#ff9f1c', 2) + eye(10, 12, 1.9) + l('M17 22 q6 4 11 -1', '#d3c7e0', 2.6), { tap: 'hop:hen', walks: 0.7 });
  add('cat', [44, 42], () => p('M34 38 Q44 34 40 18', 'none', 6.4) + l('M34 38 Q44 34 40 18', '#ff9f4a', 3) + p('M12 40 Q10 24 22 22 Q35 22 36 40 Z', '#ffb066', 3.2) + p('M4 6 L10 9 Q16 7 22 9 L28 6 Q30 24 16 25 Q2 24 4 6 Z', '#ffb066', 3.2) + eye(11, 15, 2) + eye(21, 15, 2) + l('M15 19 h2', '#ff5f7e', 2.4) + l('M28 28 q3 5 2 10', 'rgba(170,80,20,.5)', 2.6), { tap: 'hop:meow', walks: 0.9 });
  add('rabbit', [34, 42], () => p('M11 18 Q4 2 10 1 Q16 3 15 17 Z M18 17 Q18 2 24 2 Q28 8 22 19 Z', '#e8d2bd', 2.8) + p('M6 34 Q4 16 16 16 Q28 17 30 34 Q28 41 17 41 Q8 41 6 34 Z', '#e8d2bd', 3) + c(29, 35, 4, '#fff', 2.4) + eye(12, 25, 2) + c(8, 28, 1.6, '#ff6f91', 0), { tap: 'leap:hen', walks: 1.4 });
  add('flamingo', [48, 72], () => l('M26 44 V70 M26 58 l8 -6 l-6 -8', I, 3.4) + p('M14 34 Q16 24 32 26 Q46 28 46 34 Q38 46 26 45 Q14 44 14 34 Z', '#ff9ec7', 3.2) + f('M22 32 Q34 28 43 34 Q34 42 24 40 Z', '#ff7fb2') + l('M17 34 Q4 26 12 16 Q18 10 13 6', I, 8.4) + l('M17 34 Q4 26 12 16 Q18 10 13 6', '#ff9ec7', 4.2) + e(12, 7, 5.6, 4.8, '#ff9ec7', 2.8) + p('M7 7 Q0 8 3 14 Q7 13 9 10 Z', '#fff3df', 2.2) + f('M3 14 Q0 10 3 9 L6 12 Z', I) + eye(12, 6, 1.6), { tap: 'flock', walks: 0.25 });
  add('flamingoFly', [84, 48], () => l('M50 26 L80 32 M50 28 L78 38', I, 3) + p('M30 22 Q42 14 56 22 Q60 30 46 32 Q34 32 30 22 Z', '#ff9ec7', 3) + p('M38 20 Q44 0 62 2 Q58 16 50 22 Z', '#ff7fb2', 3) + p('M40 26 Q46 44 60 45 Q58 32 50 26 Z', '#ffc0da', 3) + l('M31 24 Q18 22 8 20', I, 7) + l('M31 24 Q18 22 8 20', '#ff9ec7', 3.4) + p('M9 17 Q0 18 1 25 Q6 25 10 22 Z', '#3a3a5c', 2), { mid: true });
  add('gull', [52, 30], () => p('M26 20 Q14 2 1 8 Q14 12 20 23 Q26 29 32 23 Q38 12 51 8 Q38 2 26 20 Z', '#fff', 2.8) + f('M1 8 L8 10 L5 6 Z M51 8 L44 10 L47 6 Z', I) + p('M24 26 l2 4 l2 -4 Z', '#ff9f1c', 1.8), { mid: true });
  add('gull2', [52, 30], () => p('M26 12 Q12 14 3 26 Q16 18 21 20 Q26 24 31 20 Q36 18 49 26 Q40 14 26 12 Z', '#fff', 2.8) + p('M24 21 l2 5 l2 -5 Z', '#ff9f1c', 1.8), { mid: true });
  add('bird', [30, 26], () => p('M4 12 Q6 3 15 5 Q22 6 28 2 Q28 16 18 20 Q6 22 4 12 Z', '#6fb8ff', 2.6) + p('M4 11 l-4 2 l4 2 Z', '#ff9f1c', 1.8) + eye(9, 10, 1.7), { mid: true });
  add('butterfly', [30, 26], () => p('M15 13 Q4 0 2 8 Q2 14 13 14 Q4 16 6 22 Q12 26 15 14 Q18 26 24 22 Q26 16 17 14 Q28 14 28 8 Q26 0 15 13 Z', '#ffb3f0', 2.4) + l('M15 9 v11', I, 2.6), { mid: true });
  add('squirrel', [42, 42], () => p('M24 38 Q42 40 39 20 Q37 6 27 9 Q33 18 25 26 Z', '#d9774a', 3) + p('M10 40 Q8 24 18 22 Q28 24 28 40 Z', '#e8925f', 3) + p('M6 18 Q5 8 15 8 Q24 9 23 18 Q20 26 13 25 Q7 24 6 18 Z', '#e8925f', 3) + eye(12, 16, 1.9), { mid: false, tap: 'pop:cone' });

  // ---------- Christmas ----------
  add('xmas', [150, 214], () => trunk(75, 176, 212, 9) + r(56, 194, 38, 18, 3, '#ff5f5f') + p('M75 22 Q92 48 108 68 Q98 74 92 73 Q108 98 124 116 Q112 124 104 121 Q120 146 138 170 Q76 198 12 170 Q30 146 46 121 Q38 124 26 116 Q42 98 58 73 Q52 74 42 68 Q58 48 75 22 Z', '#257a4a') + f('M73 32 Q86 52 96 65 Q78 78 54 65 Q66 50 73 32 Z M70 78 Q92 80 110 112 Q74 132 40 112 Q56 98 62 78 Z M66 126 Q96 128 122 166 Q70 188 26 166 Q44 148 50 126 Z', '#38a05c') +
    l('M52 64 Q76 84 100 66 M38 112 Q74 138 114 112 M24 162 Q74 198 128 162', '#ffd23f', 4) + [[60, 70], [82, 76], [96, 70], [48, 120], [66, 128], [88, 127], [106, 118], [36, 170], [56, 180], [78, 184], [100, 179], [118, 170], [74, 52], [70, 100], [92, 102], [60, 150], [90, 152]].map(([x, y], i) => c(x, y, 5.4, [LAMP, '#ff5f7e', '#6fd0e8', '#ff8cc6'][i % 4], 2.2)).join('') + p('M75 2 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z', LAMP, 3), { solid: 2, tap: 'party', big: true, lamps: [[0, 196, 40], [-22, 90, 60, '#ffb0c8'], [24, 60, 60, '#a5e6ff'], [0, 130, 60]] });
  add('gifts', [80, 46], () => r(6, 16, 30, 28, 3, '#6fd0e8') + l('M21 17 v26', '#ff5f7e', 6) + r(40, 8, 32, 36, 3, '#ff8cc6') + l('M56 9 v34 M41 25 h30', '#ffd23f', 6) + p('M21 16 q-12 -10 -4 -12 q5 0 4 12 q0 -13 6 -12 q6 3 -6 12', '#ff5f7e', 2.4), { tap: 'pop:star' });
  add('snowman', [64, 88], () => c(32, 66, 21, '#fff') + f('M38 47 Q52 52 51 68 Q48 84 34 85 Q48 68 38 47 Z', '#cfe0f5') + c(32, 32, 16, '#fff') + l('M12 58 L0 48 M52 58 L64 46', '#7d4f2e', 4) + eye(26, 29, 2.4) + eye(38, 29, 2.4) + p('M32 33 l-13 4 l13 3 Z', '#ff9f1c', 2.4) + smile(33, 41, 4) + p('M16 46 Q32 54 48 46 L46 53 Q40 55 38 55 L42 70 L33 68 L32 56 Q22 56 18 53 Z', '#ff5f5f', 2.8) + r(19, 14, 26, 5, 2, '#3a3a5c', 2) + r(23, 0, 18, 15, 2, '#4a4a78', 2.8) + l('M24 11 h16', '#ff5f5f', 3), { solid: 1, tap: 'hop:snow' });
  add('garland', [150, 60], () => l('M4 58 V12 M146 58 V12', I, 6) + l('M4 58 V12 M146 58 V12', '#a8703f', 2.4) + l('M4 12 Q75 46 146 12', I, 2.6) + spread(9, (i) => { const t = (i + 0.5) / 9, x = 4 + t * 142, y = 12 + 4 * 17 * t * (1 - t); return c(n1(x), n1(y + 4), 5, [LAMP, '#ff7f9f', LAMP, '#7fd8f0'][i % 4], 2.2); }), { tap: 'glow', lamps: [[-44, 38, 34], [0, 28, 34, '#ffb0c8'], [44, 38, 34]] });
  add('bonfire', [70, 72], () => p('M35 4 Q58 26 54 46 Q50 64 34 64 Q16 62 16 44 Q18 34 26 28 Q28 36 33 34 Q28 20 35 4 Z', '#ff8c2e') + f('M35 26 Q48 40 44 52 Q40 61 33 61 Q24 58 26 48 Q30 46 32 42 Q36 38 35 26 Z', LAMP) + l('M12 66 L58 56 M12 56 L58 66', I, 10) + l('M12 66 L58 56 M12 56 L58 66', '#a8703f', 5), { solid: 1.2, tap: 'spark', lamps: [[0, 30, 90, '#ffa04a']] });

  // ---------- Sky ----------
  add('cloud', [160, 82], () => f(puff(80, 46, 66, 24, 9, 0.3), '#c9dcf6') + f(puff(78, 40, 62, 24, 9, 0.3), '#fff'), { mid: true });
  add('cloud2', [110, 60], () => f(puff(55, 34, 42, 16, 7, 0.2), '#c9dcf6') + f(puff(54, 29, 39, 16, 7, 0.2), '#fff'), { mid: true });
  add('cloudWet', [160, 82], () => f(puff(80, 46, 66, 24, 9, 0.3), '#8fa3cc') + f(puff(78, 40, 62, 24, 9, 0.3), '#c3d2ee') + shut(66, 40, 5) + shut(92, 40, 5) + smile(79, 48, 4) + cheek(56, 48, 5) + cheek(102, 48, 5), { mid: true });
  add('sun', [110, 110], () => spread(12, (i) => g(`rotate(${i * 30} 55 55)`, f('M55 4 L61 20 H49 Z', '#ffc21a'))) + c(55, 55, 32, '#ffd94f', 4) + c(47, 46, 13, 'rgba(255,255,255,.35)', 0) + eye(46, 54, 3.4) + eye(64, 54, 3.4) + smile(55, 62, 6) + cheek(39, 62, 4) + cheek(71, 62, 4), { mid: true });
  add('moon', [90, 90], () => p('M58 8 A38 38 0 1 0 82 62 A32 32 0 0 1 58 8 Z', '#fff2b8') + shut(36, 48, 5) + smile(38, 60, 4) + cheek(28, 58, 4), { mid: true });

  // ---------- Little things that fly out ----------
  const bit = (id, box, art) => add(id, box, art, { mid: true, bit: true });
  bit('cone', [22, 26], () => p('M11 2 Q20 8 19 16 Q16 24 11 24 Q6 24 3 16 Q2 8 11 2 Z', '#a8703f', 2.6) + l('M5 12 q6 4 12 0 M5 17 q6 4 12 0', I, 1.8));
  bit('oneorange', [24, 24], () => c(12, 13, 9, '#ff9f1c', 2.8) + c(9, 10, 2.6, '#ffd9a0', 0) + l('M12 4 q4 -3 6 -1', '#3f9d5c', 3));
  bit('petal', [14, 12], () => f('M2 8 Q2 1 8 2 Q13 4 12 9 Q7 12 2 8 Z', '#ffc0da') + f('M4 8 Q4 4 8 4 Q7 8 4 8 Z', '#fff'));
  bit('leafbit', [18, 14], () => p('M2 11 Q2 2 15 2 Q16 12 2 11 Z', '#7fcf6b', 2.2));
  bit('leafdry', [18, 14], () => p('M2 11 Q2 2 15 2 Q16 12 2 11 Z', '#e0a83c', 2.2));
  bit('date', [16, 20], () => e(8, 11, 5, 7, '#c9702e', 2.4));
  bit('flake', [16, 16], () => c(8, 8, 5.4, '#fff', 0) + c(8, 8, 7, 'rgba(255,255,255,.35)', 0));
  bit('star', [30, 30], () => p('M15 2 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z', LAMP, 2.6));
  bit('heart', [28, 26], () => p('M14 24 Q2 15 3 8 Q6 1 14 7 Q22 1 25 8 Q26 15 14 24 Z', '#ff5f8f', 2.6));
  bit('note', [22, 28], () => l('M9 22 V4 L19 2 V18', I, 3) + e(6, 22, 4.4, 3.4, I, 0) + e(16, 18, 4.4, 3.4, I, 0));
  bit('drop', [16, 20], () => p('M8 2 Q14 10 13 14 Q11 18 8 18 Q5 18 3 14 Q2 10 8 2 Z', '#8fdcff', 2));
  bit('smoke', [40, 40], () => f(puff(20, 20, 14, 13, 7), '#fff', '.85'));
  bit('zzz', [30, 30], () => l('M4 4 h9 l-9 10 h9', I, 7) + l('M4 4 h9 l-9 10 h9', '#fff', 3.4) + l('M18 16 h7 l-7 8 h7', I, 6) + l('M18 16 h7 l-7 8 h7', '#fff', 2.8));
  bit('ring', [90, 40], () => `<ellipse cx="45" cy="20" rx="40" ry="16" fill="none" stroke="#fff" stroke-width="5"/>`);
  bit('wake', [120, 26], () => f('M4 14 Q60 -2 116 14 Q60 26 4 14 Z', '#fff', '.75'));
  bit('spark', [24, 24], () => f('M12 0 Q13 11 24 12 Q13 13 12 24 Q11 13 0 12 Q11 11 12 0 Z', '#fff7c2'));

  // Drawings of the lab that are used as they are
  const twins = () => { // the twins' balloon: envelope, the two of them, basket
    const Art = window.WorldArt, M = window.Mellis;
    if (!Art || !M) return '';
    const box = document.createElement('div');
    box.innerHTML = Art.balloon('wave');
    const svgs = [...box.querySelectorAll('span > svg')], V = (s) => (s.getAttribute('viewBox') || '0 0 100 100').split(/[ ,]+/).map(Number);
    if (svgs.length < 3) return '';
    const put = (s, x, y, w) => { const v = V(s), k = s.cloneNode(true); k.setAttribute('x', x); k.setAttribute('y', y); k.setAttribute('width', w); k.setAttribute('height', (w * v[3]) / v[2]); k.removeAttribute('class'); return k.outerHTML; };
    return { env: svgs[0], pair: svgs[1], basket: svgs[2], put, V };
  };

  const wrap = (id, body, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box[0]} ${box[1]}" overflow="visible">${body}</svg>`;
  return { box: A, add, svg: (id) => wrap(id, A[id].art(), A[id].box), twins, INK: I, LAMP, tools: { p, f, l, c, e, r, g, puff, leaf, eye, shut, smile, cheek, spread, SH, win, door, trunk } };
})();
