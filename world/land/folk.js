// More of the box of drawn pieces (pieces.js): the villagers and what grows and flies (the feasts, the bare
// trees and the little train are in later-art.js). Same style, same rules.
//
// A VILLAGER is one line in WHO: how it looks (person, below), what it holds, and tap: what it does when it is touched (life.js, VERBS).
// Each one is drawn twice, at work (a) and answering or in the other half of the movement (b): `${id}` and `${id}:b`.
(() => {
  const { add, INK: I, LAMP, tools: { p, f, l, c, e, r, g, puff, leaf, eye, shut, smile, cheek, spread, SH, win, door, trunk } } = Pieces;

  // ---------- People: 60 × 80, the feet at the bottom, a big head so that the face is seen ----------
  const SKIN = { a: '#ffd9bd', b: '#f2bd95', c: '#c98a5e' };
  const arm = (x0, y0, x1, y1, col, skin) => { const bx = (x0 + x1) / 2 + (x1 < x0 ? -3 : 3), by = (y0 + y1) / 2 + 2; return l(`M${x0} ${y0} Q${bx} ${by} ${x1} ${y1}`, I, 9.4) + l(`M${x0} ${y0} Q${bx} ${by} ${x1} ${y1}`, col, 5) + c(x1, y1, 3.7, skin, 2.4); };
  const BACK = {
    long: (h) => p('M13 26 Q12 6 30 6 Q48 6 47 26 L49 46 Q30 52 11 46 Z', h, 3), bob: (h) => p('M12 28 Q10 6 30 6 Q50 6 48 28 L48 37 Q30 42 12 37 Z', h, 3),
    tails: (h) => p('M14 20 Q2 18 3 32 Q8 36 14 28 Z M46 20 Q58 18 57 32 Q52 36 46 28 Z', h, 3), bun: (h) => c(30, 5.5, 6.4, h, 3), curly: (h) => p(puff(30, 20, 19, 16, 9), h, 3),
  };
  const FRONT = { // what falls on the forehead
    side: (h) => p('M15 24 Q14 8 30 8 Q46 8 45 24 Q42 15 30 16 Q22 17 15 24 Z', h, 2.8), fringe: (h) => p('M15 22 Q15 8 30 8 Q45 8 45 22 Q38 18 34 20 Q30 17 26 20 Q21 18 15 22 Z', h, 2.8), old: (h) => p('M15 25 Q11 22 14 16 Q17 19 16 25 Z M45 25 Q49 22 46 16 Q43 19 44 25 Z', h, 2.6), none: () => '',
  };
  const HAT = {
    straw: (k = '#ff5f7e') => e(30, 14, 23, 6, '#ffe08a', 3) + p('M18 13 Q18 1 30 1 Q42 1 42 13 Q30 17 18 13 Z', '#ffe08a', 3) + l('M18.6 11 Q30 15 41.4 11', k, 3.4), chef: () => p('M19 15 V11 Q10 10 14 5 Q18 1 24 4 Q30 0 36 4 Q42 1 46 5 Q50 10 41 11 V15 Q30 18 19 15 Z', '#fff', 3) + l('M26 12 V8 M34 12 V8', 'rgba(58,58,92,.3)', 2),
    cap: (k = '#3a86c8') => p('M15 17 Q15 3 30 3 Q45 3 45 17 Q30 13 15 17 Z', k, 3) + p('M14 17 Q4 15 5 20 Q14 23 25 16 Z', k, 2.8), scarf: (k = '#ff5f7e') => p('M13 27 Q11 5 30 5 Q49 5 47 27 Q43 14 30 14 Q17 14 13 27 Z', k, 3) + c(22, 10, 1.6, '#fff', 0) + c(31, 8.4, 1.6, '#fff', 0) + c(39, 11, 1.6, '#fff', 0),
    wool: (k = '#ff9f1c') => p('M15 19 Q15 3 30 3 Q45 3 45 19 Z', k, 3) + r(13, 15, 34, 6, 3, '#fff', 2.6) + c(30, 2, 4, '#fff', 2.6), beret: (k = '#ff5f5f') => p('M12 15 Q10 4 30 3 Q51 4 48 13 Q46 19 30 16 Q18 14 12 15 Z', k, 3) + l('M31 3 V-1', I, 3), none: () => '',
  };
  function person(o, b) {
    const s = SKIN[o.skin || 'a'], h = o.hair || '#6b4a34', [x0, y0, x1, y1] = (b && o.armsB) || o.arms || [12, 58, 48, 58], top = o.top || '#ff8fa3', step = b ? 2 : 0;
    return (o.behind ? o.behind(b) : '') + (BACK[o.back] ? BACK[o.back](h) : '') +
      (o.skirt ? l('M25 70 V77 M35 70 V77', I, 7) + l('M25 70 V76 M35 70 V76', s, 3) : p(`M20 60 H40 L41 ${77 - step} H32 L30 68 L28 ${75 + step} H19 Z`, o.legs || '#4a7ab8', 3)) + e(24, 77.5 - (o.skirt ? 0 : step), 5.4, 2.8, o.shoes || '#7d4f2e', 2.4) + e(36.4, 77.5, 5.4, 2.8, o.shoes || '#7d4f2e', 2.4) +
      (o.skirt ? p('M21 42 H39 L46 71 Q30 77 14 71 Z', o.skirt, 3) : '') + p('M19 44 Q20 38 30 38 Q40 38 41 44 L42 62 Q30 66 18 62 Z', top, 3) + f('M34 39 Q40 40 40.4 45 L41 61 L34 63 Z', SH) +
      (o.apron ? p('M22 48 H38 L40 69 Q30 73 20 69 Z', o.apron, 2.6) : '') + (o.stripes ? l('M19 47 H41 M18.6 53 H41.4 M18.4 59 H41.6', o.stripes, 3) : '') + (o.neck ? p('M20 40 Q30 47 40 40 L39 45 Q30 51 21 45 Z', o.neck, 2.4) : '') +
      c(30, 25, 15.4, s, 3) + (o.beard ? p('M16 28 Q17 42 30 43 Q43 42 44 28 Q38 35 30 32.6 Q22 35 16 28 Z', o.beard, 2.6) : '') +
      (b && o.glad !== false ? l('M20.6 26 q3.4 -4 6.8 0 M32.6 26 q3.4 -4 6.8 0', I, 2.4) + p('M25 31 Q30 39 35 31 Z', '#e0526a', 2) : (o.nap ? shut(24, 26) + shut(36, 26) : eye(24, 26, 2.7) + eye(36, 26, 2.7)) + smile(30, 32, 3.6)) + cheek(19.6, 30.4, 2.9) + cheek(40.4, 30.4, 2.9) + (o.glasses ? c(24, 26, 5, 'rgba(255,255,255,.4)', 2) + c(36, 26, 5, 'rgba(255,255,255,.4)', 2) : '') +
      (FRONT[o.front] || FRONT.side)(h) + (HAT[(o.hat || ['none'])[0]])((o.hat || [])[1]) + (o.held ? o.held(b) : '') + arm(21, 46, x0, y0, o.sleeve || top, s) + arm(39, 46, x1, y1, o.sleeve || top, s) + (o.front2 ? o.front2(b) : '');
  }
  const ensaimada = (x, y, s = 1) => c(x, y, 7 * s, '#f0b35c', 2.6) + l(`M${x} ${y} q${3 * s} ${-3 * s} ${4 * s} ${s} q${-s} ${5 * s} ${-6 * s} ${3 * s} q${-4 * s} ${-5 * s} ${2 * s} ${-8 * s}`, '#b8742c', 1.8);
  const WHO = {
    baker: { tap: 'give:ensaimada', o: { skin: 'a', hair: '#8a5a3a', front: 'none', hat: ['chef'], beard: '#8a5a3a', top: '#fff', apron: '#ffe9bf', legs: '#8fa3cc', arms: [8, 52, 52, 52], armsB: [6, 38, 54, 38], front2: (b) => { const y = b ? 32 : 47; return p(`M2 ${y} H58 L54 ${y + 5} H6 Z`, '#c98a4f', 2.6) + ensaimada(14, y - 5) + ensaimada(30, y - 6) + ensaimada(46, y - 5); } } },
    potter: { tap: 'give:siurell', o: { skin: 'b', hair: '#3a2c3a', back: 'bun', front: 'fringe', top: '#5fc6b8', skirt: '#3a9fb8', apron: '#fff', arms: [16, 56, 47, 54], armsB: [16, 56, 40, 40], front2: (b) => { const [x, y] = b ? [40, 34] : [50, 48]; return p(`M${x - 5} ${y + 9} L${x - 3} ${y - 3} H${x + 3} L${x + 5} ${y + 9} Z`, '#fff', 2.4) + c(x, y - 6, 4, '#fff', 2.4) + l(`M${x - 3} ${y + 3} h6`, '#ff5f5f', 2.2) + l(`M${x - 2} ${y + 7} h5`, '#3f9d5c', 2.2); } } },
    granny: { tap: 'hug', o: { skin: 'a', hair: '#e8e4f0', back: 'bun', front: 'side', glasses: true, top: '#b79bff', skirt: '#8f6bff', neck: '#fff', arms: [20, 57, 40, 57], armsB: [20, 57, 52, 34], behind: () => l('M8 40 V78 M8 58 H50 M50 58 V78', I, 6.4) + l('M8 40 V78 M8 58 H50 M50 58 V78', '#c98a4f', 2.8), front2: (b) => p('M20 58 Q30 54 40 58 L43 70 Q38 67 34 71 Q30 67 26 71 Q22 67 17 70 Z', '#ff8cc6', 2.4) + (b ? '' : l('M20 60 L36 52 M40 60 L25 52', '#9aa7c8', 2.2)) + c(10, 75, 4, '#ff8cc6', 2) } },
    piper: { tap: 'music', o: { skin: 'b', hair: '#4a3428', hat: ['beret', '#ff5f5f'], top: '#fff', neck: '#ff5f5f', legs: '#3a4a7a', arms: [18, 54, 44, 55], armsB: [18, 50, 44, 52], front2: (b) => p(b ? 'M34 45 Q58 38 57 56 Q50 66 36 60 Z' : 'M35 47 Q56 42 55 56 Q49 64 37 59 Z', '#a85a3a', 2.6) + l('M52 44 L58 24 M47 43 L50 28', I, 5) + l('M52 44 L58 24 M47 43 L50 28', '#e0b45c', 2) + l('M36 48 L31 35', I, 3.4) + l('M38 58 L27 71', I, 5) + l('M38 58 L27 71', '#7d4f2e', 2) } },
    post: { tap: 'letter', wide: 96, o: { skin: 'b', hair: '#d9774a', back: 'tails', hat: ['cap', '#ffd23f'], top: '#ffd23f', legs: '#3a86c8', arms: [44, 56, 50, 56], armsB: [44, 56, 50, 30] } },
    orangelady: { tap: 'give:oneorange', o: { skin: 'c', hair: '#3a2430', back: 'curly', front: 'none', hat: ['straw', '#3f9d6c'], top: '#ffb347', skirt: '#3f9d6c', arms: [12, 58, 48, 58], armsB: [12, 58, 50, 30], front2: (b) => p('M9 58 H51 L46 72 H14 Z', '#c98a4f', 2.8) + l('M12 63 H48 M14 68 H46', 'rgba(58,58,92,.35)', 2) + c(20, 56, 5.4, '#ff9f1c', 2.2) + c(30, 54, 5.4, '#ff9f1c', 2.2) + c(40, 56, 5.4, '#ff9f1c', 2.2) + (b ? c(51, 23, 5.4, '#ff9f1c', 2.2) : '') } },
    miller: { tap: 'wind', o: { skin: 'a', hair: '#c9a24a', hat: ['cap', '#fff'], beard: '#f2e2b8', top: '#8fc8e8', apron: '#fff', legs: '#7d6a8c', arms: [10, 60, 44, 52], armsB: [6, 34, 54, 34], front2: (b) => (b ? '' : p('M38 50 Q46 46 54 50 Q59 62 54 74 Q46 77 38 74 Q34 62 38 50 Z', '#f0dcb0', 2.8) + l('M41 50 q5 3 10 0', '#c98a4f', 2.6)) } },
    kite: { tap: 'kite', walks: 1.5, o: { skin: 'a', hair: '#5a3a28', front: 'fringe', top: '#ff6f6f', stripes: '#fff', legs: '#3a86c8', arms: [10, 56, 49, 30], armsB: [10, 34, 49, 26] } },
    kite2: { tap: 'hop:hello', walks: 1.5, o: { skin: 'c', hair: '#2e2030', back: 'tails', front: 'fringe', top: '#ffd23f', skirt: '#ff8cc6', arms: [9, 50, 51, 50], armsB: [8, 30, 52, 30] } },
    shepherd: { tap: 'whistle', walks: 0.5, o: { skin: 'b', hair: '#8f8a9a', beard: '#d8d4e0', hat: ['straw', '#7d4f2e'], top: '#a8c86a', legs: '#7d5a3a', neck: '#ffe9bf', arms: [16, 56, 51, 50], armsB: [27, 37, 51, 44], behind: () => l('M52 78 V24 Q52 14 45 16 Q41 18 44 23', I, 6) + l('M52 78 V24 Q52 14 45 16 Q41 18 44 23', '#c98a4f', 2.6) } },
    vintner: { tap: 'give:grape', walks: 0.5, o: { skin: 'a', hair: '#a84a3a', back: 'bob', front: 'fringe', hat: ['scarf', '#8f6bff'], top: '#e8a0c8', skirt: '#7a4a9c', arms: [12, 58, 48, 58], armsB: [12, 58, 51, 32], front2: (b) => p('M10 58 H50 L46 71 H14 Z', '#c98a4f', 2.8) + spread(5, (i) => c(17 + i * 6.4, 56 - (i % 2) * 3, 3.8, '#8f4fc0', 1.8)) + (b ? c(49, 26, 3, '#8f4fc0', 1.6) + c(54, 26, 3, '#8f4fc0', 1.6) + c(51.4, 21, 3, '#8f4fc0', 1.6) : '') } },
    keeper: { tap: 'lantern', o: { skin: 'c', hair: '#2a2438', back: 'long', hat: ['wool', '#3a6fc8'], top: '#ffd23f', legs: '#ff9f1c', shoes: '#3a86c8', arms: [14, 58, 50, 48], armsB: [14, 58, 52, 28], front2: (b) => { const y = b ? 28 : 48; return l(`M52 ${y} v5`, I, 2.6) + p(`M46 ${y + 18} V${y + 7} Q52 ${y + 2} 58 ${y + 7} V${y + 18} Z`, LAMP, 2.6) + l(`M45 ${y + 18} H59`, I, 4); } } },
    forester: { tap: 'give:cone', walks: 0.6, o: { skin: 'b', hair: '#e0a040', back: 'bob', hat: ['cap', '#3f9d5c'], top: '#6fae5a', legs: '#a8703f', neck: '#ff9f1c', arms: [10, 60, 48, 56], armsB: [10, 60, 52, 32], front2: (b) => (b ? '' : p('M38 56 H58 L56 68 H41 Z', '#c98a4f', 2.6) + e(44, 54, 4, 5, '#a8703f', 2) + e(52, 54, 4, 5, '#a8703f', 2)) } },
    fisher: { tap: 'give:fish', o: { skin: 'b', hair: '#f0eef6', beard: '#f0eef6', hat: ['cap', '#2f5fa8'], top: '#fff', stripes: '#3a86c8', legs: '#2f5fa8', shoes: '#ffd23f', arms: [14, 58, 46, 58], armsB: [8, 34, 52, 34], front2: (b) => (b ? '' : p('M4 60 Q30 50 56 60 Q58 74 46 78 Q30 72 14 78 Q2 74 4 60 Z', 'rgba(140,220,200,.75)', 2.4) + l('M12 58 L22 76 M22 56 L36 75 M34 56 L48 77 M48 58 L38 75 M36 56 L22 75 M24 56 L10 76', 'rgba(58,58,92,.5)', 1.6) + c(8, 62, 3, '#ff9f1c', 1.8) + c(52, 62, 3, '#ff9f1c', 1.8)) } },
    rope: { tap: 'skip', skips: true, o: { skin: 'a', hair: '#e8b84a', back: 'tails', front: 'fringe', top: '#8fdcff', skirt: '#ff6f91', arms: [8, 50, 52, 50], armsB: [6, 46, 54, 46], behind: (b) => (b ? p('M7 46 Q-4 -12 30 -12 Q64 -12 53 46', 'none', 3) : ''), front2: (b) => (b ? '' : p('M9 51 Q0 79 30 79 Q60 79 51 51', 'none', 3)) } },
    salter: { tap: 'give:spark', walks: 0.4, o: { skin: 'c', hair: '#4a3428', front: 'side', hat: ['straw', '#ff8cc6'], top: '#fff', legs: '#6fd0e8', arms: [18, 56, 48, 50], armsB: [10, 34, 52, 36], behind: () => l('M54 20 L46 78', I, 5.4) + l('M54 20 L46 78', '#dba066', 2.4) + l('M36 77 H56', I, 5) } },
  };
  const bike = () => c(20, 66, 12, 'rgba(255,255,255,.35)', 3.2) + c(76, 66, 12, 'rgba(255,255,255,.35)', 3.2) + l('M20 66 L36 48 H64 L48 66 Z M36 48 L48 66 L20 66 M64 48 L76 66 M62 42 L66 50 M56 42 H66', I, 5) + l('M20 66 L36 48 H64 L48 66 Z M36 48 L48 66 M64 48 L76 66', '#ff5f7e', 2.2) + r(8, 36, 20, 15, 3, '#c98a4f', 2.8) + p('M8 40 L18 46 L28 40', 'none', 2);
  for (const [id, w] of Object.entries(WHO)) for (const b of [0, 1]) add(id + (b ? ':b' : ''), w.wide ? [w.wide, 80] : [60, 80], w.wide ? () => bike() + g('translate(12 -6) scale(.92)', person(w.o, b)) : () => person(w.o, b), { solid: 0.8, tap: w.tap, folk: true, room: w.o && w.o.behind ? [4, 15] : null, walks: w.walks, skips: w.skips, big2: true });
  Pieces.WHO = WHO;

  // what they give, fly and hold
  const bit = (id, box, art) => add(id, box, art, { mid: true, bit: true });
  bit('ensaimada', [24, 24], () => ensaimada(12, 12, 1.3));
  bit('siurell', [22, 30], () => p('M6 28 L8 12 H14 L16 28 Z', '#fff', 2.4) + c(11, 8, 5, '#fff', 2.4) + l('M8 17 h6', '#ff5f5f', 2.4) + l('M7 22 h8', '#3f9d5c', 2.4));
  bit('grape', [24, 30], () => [[7, 12], [13, 10], [18, 13], [10, 18], [16, 19], [12, 25]].map(([x, y]) => c(x, y, 4, '#8f4fc0', 2)).join('') + p('M12 8 Q14 2 20 3 Q18 9 12 8 Z', '#6cbd5c', 2));
  bit('chestnutbit', [22, 20], () => p('M3 12 Q4 3 11 2 Q19 3 20 12 Q12 20 3 12 Z', '#9c4a28', 2.4) + f('M5 13 Q11 10 18 13 Q12 18 5 13 Z', '#e8c090'));
  bit('envelope', [30, 22], () => r(2, 2, 26, 18, 2, '#fff', 2.6) + l('M3 4 L15 13 L27 4', I, 2.2) + p('M15 17 q-4 -3 -4 -5 a2 2 0 0 1 4 0 a2 2 0 0 1 4 0 q0 2 -4 5 Z', '#ff5f8f', 1.4));
  bit('leafred', [18, 14], () => p('M2 11 Q2 2 15 2 Q16 12 2 11 Z', '#e8653a', 2.2));
  bit('confetti', [12, 12], () => r(2, 3, 8, 6, 1, '#ff5f8f', 0)); bit('confetti2', [12, 12], () => r(2, 3, 8, 6, 1, '#ffd23f', 0)); bit('confetti3', [12, 12], () => c(6, 6, 4, '#4fc3e0', 0));
  bit('rainline', [8, 40], () => l('M5 2 L3 38', '#d8f0ff', 3)); bit('splat', [26, 12], () => l('M4 8 Q13 0 22 8 M7 4 l-3 -3 M19 4 l3 -3 M13 3 v-3', '#e8f8ff', 2.4));
  bit('speed', [90, 14], () => l('M3 7 Q30 1 52 7 T87 6', '#fff', 3.4));
  bit('ball', [26, 26], () => c(13, 13, 11, '#ff5f7e', 2.8) + f('M4 9 Q13 16 22 9 Q20 4 13 2.6 Q6 4 4 9 Z', '#ffd23f') + c(10, 8, 2.4, '#fff', 0));
  bit('kitefly', [46, 70], () => p('M23 2 L42 22 L23 48 L4 22 Z', '#ff5f8f', 3) + f('M23 4 L40 22 L23 22 Z', '#ffd23f') + f('M23 22 V46 L6 22 Z', '#4fc3e0') + l('M4 22 H42 M23 3 V47', I, 2) + p('M23 48 q8 6 0 11 q-6 5 1 9', 'none', 2.6) + p('M20 55 l7 5 l1 -6 Z', '#ffd23f', 1.8));
  bit('line', [6, 60], () => l('M3 2 V58', '#fff', 3)); bit('crown', [40, 28], () => p('M4 25 L2 6 L12 14 L20 2 L28 14 L38 6 L36 25 Q20 30 4 25 Z', '#ffd23f', 3) + c(20, 19, 2.6, '#ff5f7e', 0));
  bit('lantern', [30, 40], () => p('M5 32 Q0 6 15 3 Q30 6 25 32 Z', LAMP, 2.6) + l('M7 32 H23', I, 3.4) + p('M12 32 q3 -7 6 0 Z', '#ff8c2e', 0));
  add('paraigua', [78, 52], () => l('M39 50 V12', I, 4) + p('M3 28 Q8 4 39 3 Q70 4 75 28 Q68 23 62 28 Q56 22 50 28 Q45 22 39 28 Q33 22 28 28 Q22 22 16 28 Q10 23 3 28 Z', '#ff5f7e', 3) + f('M28 25 Q29 9 39 5 Q49 9 50 25 Q45 21 39 26 Q33 21 28 25 Z', '#ffd9a0'), {});
  add('puddle', [90, 26], () => f('M6 14 Q20 2 48 5 Q82 4 85 14 Q80 24 44 23 Q12 24 6 14 Z', 'rgba(140,200,240,.85)') + l('M24 10 q10 -4 22 -1', '#fff', 2.6), { flat: true, tap: 'splash' });

  // ---------- The year on the land ----------
  const chest = (k1, k2, k3, more = '') => trunk(54, 70, 118, 9) + leaf(28, 56, 25, 19, 10, k1, k2, k3) + leaf(82, 54, 25, 19, 10, k1, k2, k3) + leaf(55, 32, 39, 27, 12, k1, k2, k3) + more;
  add('chestnut', [110, 120], () => chest('#3f8a4a', '#58a856', '#8acb70'), { sway: 0.5, solid: 1.7, tap: 'shake:chestnut', seasons: { autumn: 'chestnutGold', winter: 'chestnutBare', blossom: 'chestnutBare' } });
  const vine = (k1, k2, k3, fruit) => l('M35 44 V20', I, 6) + l('M35 44 V20', '#7a5648', 2.8) + leaf(20, 20, 15, 10, 7, k1, k2, k3) + leaf(50, 20, 15, 10, 7, k1, k2, k3) + leaf(35, 13, 16, 10, 8, k1, k2, k3) + (fruit ? [[18, 29], [35, 25], [52, 29]].map(([x, y]) => c(x - 3, y, 3.2, fruit, 1.6) + c(x + 3, y, 3.2, fruit, 1.6) + c(x, y + 5, 3.2, fruit, 1.6)).join('') : '');
  add('vine', [70, 46], () => vine('#4c9a4e', '#6cbd5c', '#a7e285'), { sway: 0.3, solid: 0.7, tap: 'shake:grape', seasons: { autumn: 'vineRed', winter: 'vineBare', blossom: 'vineBare' } });
  add('mushrooms', [44, 32], () => p('M11 31 V20 H19 V31 Z', '#fff3df', 2.6) + p('M3 21 Q4 8 15 8 Q26 8 27 21 Q15 25 3 21 Z', '#ff5f4f', 2.8) + c(11, 14, 2.2, '#fff', 0) + c(18, 12, 2, '#fff', 0) + c(21, 18, 1.6, '#fff', 0) + p('M30 31 V25 H36 V31 Z', '#fff3df', 2.4) + p('M24 25 Q25 16 33 16 Q41 16 42 25 Q33 28 24 25 Z', '#c98a4f', 2.6), { solid: 0.4, tap: 'pop:spark', only: ['autumn'] });
  const wild = (x, y, col, s = 1) => l(`M${x} ${y} v${14 * s}`, '#4a9a4e', 2.6) + spread(5, (i) => { const a = i * 1.2566 - 1.57; return c(+(x + Math.cos(a) * 4 * s).toFixed(1), +(y + Math.sin(a) * 4 * s).toFixed(1), 3 * s, col, 0); }) + c(x, y, 2.2 * s, '#ffd23f', 0);
  add('violets', [44, 30], () => wild(9, 13, '#9f7bff', 0.9) + wild(22, 9, '#b79bff', 1.05) + wild(35, 14, '#8f6bff', 0.9), { sway: 1, solid: 0.3, tap: 'shake:butterfly', not: ['summer', 'autumn'] });
  add('sunflower', [40, 66], () => l('M20 64 V24', I, 5) + l('M20 64 V24', '#4f9f52', 2.6) + p('M20 50 Q8 50 6 40 Q17 38 20 48 Z M20 44 Q32 44 34 34 Q23 32 20 42 Z', '#5fae54', 2.4) + spread(12, (i) => g(`rotate(${i * 30} 20 17)`, p('M20 9 Q16 3 20 0 Q24 3 20 9 Z', '#ffc21a', 1.8))) + c(20, 17, 8.4, '#8a5230', 2.6) + eye(17, 16, 1.6) + eye(23, 16, 1.6) + smile(20, 19, 2), { sway: 0.7, solid: 0.4, tap: 'hop:hello', only: ['summer'] });

  add('station', [150, 116], () => r(4, 100, 142, 14, 3, '#d9cbb2') + r(20, 48, 66, 54, 2, '#fffaf0') + f('M66 50 H84 V100 H66 Z', SH) + p('M10 52 L24 24 H82 L142 46 V54 H10 Z', '#3a9fb8') + l('M138 52 V100', I, 6) + l('M138 52 V100', '#ffd23f', 2.6) + door(32, 100, 18, 32, '#ff5f7e') + win(60, 62, '#3a9fb8') + c(52, 36, 9, '#fff', 3) + l('M52 36 V31 M52 36 L56 38', I, 2.4) + r(94, 84, 34, 5, 2, '#dba066', 2.6) + l('M98 89 V100 M124 89 V100', I, 4) + r(84, 14, 4, 12, 1, '#ff5f5f', 2.4) + p('M88 12 h18 v11 h-18 Z', '#ff5f5f', 2.6), { solid: 2.6, tap: 'house', lamps: [[-8, 48, 28], [40, 56, 26]] });
  add('sleepers', [90, 50], () => spread(3, (i) => r(8 + i * 5, 36 - i * 12, 66 - i * 8, 10, 2, i % 2 ? '#c98a4f' : '#a8703f', 3)) + l('M70 46 L88 14', I, 6) + l('M70 46 L88 14', '#b9c3dc', 2.6), { solid: 1.4, tap: 'build' });
})();
