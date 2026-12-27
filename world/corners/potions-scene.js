// The scene of potions: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in potions.js.
// One toy, a magic cloud. A friend jumps into the cauldron and out of the chimney comes a cloud with its spell; she takes the cloud for
// a walk with her finger, and whatever it rains on is enchanted for a while: the trees, the pond, the moon, the hut, the friends too.
//   a tap on a friend   the cloud takes its spell (and keeps the one it had: two spells at once)
//   a drag, anywhere    the cloud follows her finger, with its weight, and rains where the finger is
//   two enchanted things go and meet: each gets the other's spell, everything else stops, and the two of them make something big
// Every friend has a home of its own in the wood and peeps out of it; a few are out in the open, and they change places.
// Each big thing she has seen is a lamp of the garland: a tap on it and it happens again.
// Every spell is one entry of SPELL: it moves its own layer and brings its own things, so any two of them work together.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const M = window.Mellis || Mellis, W = M.world;
  const DEF = W.def('potions'), { ink, cream, gold, pink, each, p, e, r, g, at, pair, dot, svg, ICON, COLOR, flask, wing, star, flower } = DEF.own;
  const SPELL_OF = Object.fromEntries(DEF.prizes.map((x) => [x.id, x.spell])), WHO = Object.fromEntries(DEF.prizes.map((x) => [x.spell, x.id]));
  const T = {
    drag: L('Passejau el núvol amb el dit!', '¡Pasead la nube con el dedo!', 'Take the cloud for a walk with your finger!'),
    tap: L('Tocau un amic i farà un núvol màgic!', '¡Tocad a un amigo y hará una nube mágica!', 'Tap a friend to make a magic cloud!'),
  };
  const LAST = 14000, MOST = 5;                                      // how long a spell lasts, in ms; and how many things at once
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- The drawings of the wood ----------
  const CROWN = { winter: ['#8fc6b4', '#6fae9c'], blossom: ['#ffc3dc', '#f79fc4'], spring: ['#8bd66a', '#63b850'], summer: ['#5fbf5a', '#3f9c4b'], autumn: ['#ffae4a', '#e8793a'] };
  const box = (w, h, s) => svg(s, `0 0 ${w} ${h}`);
  const ART = {
    oak(o) {
      const [a, b] = CROWN[o.season] || CROWN.summer, dots = o.season === 'winter' ? p('M24 44Q34 22 56 24Q74 2 100 18Q122 20 128 44Q110 34 98 44Q82 30 66 44Q44 34 24 44Z', '#fff', 'none') : each(7, (i) => dot([34, 62, 92, 118, 50, 104, 78][i], [58, 36, 30, 60, 84, 88, 66][i], o.season === 'autumn' ? 5 : 4.4, o.season === 'spring' || o.season === 'blossom' ? '#fff' : o.season === 'autumn' ? '#ffd76a' : '#ff6f6f'));
      return box(150, 176, p('M58 174Q66 140 60 106L40 92M92 174Q86 140 92 108L114 92M58 174H92', '#a8683c', ink, 5) + p('M60 172Q68 134 62 104H90Q84 140 90 172Z', '#a8683c', 'none')
        + p('M30 104Q4 100 8 74Q2 52 26 44Q28 16 58 20Q78 0 100 16Q126 14 128 42Q150 52 142 76Q144 102 116 104Q100 120 76 110Q50 120 30 104Z', a, ink, 5) + p('M30 100Q12 96 12 78Q30 92 52 86Q70 100 96 88Q120 94 138 78Q138 98 114 100Q98 114 76 105Q52 114 30 100Z', b, 'none') + dots);
    },
    pine(o) {
      const c = o.season === 'winter' ? '#5c9c93' : '#3f9568', cap = (y, w) => (o.season === 'winter' ? p(`M${44 - w} ${y}L44 ${y - w * 1.1}L${44 + w} ${y}Q${44 + w * .5} ${y - 5} 44 ${y + 2}Q${44 - w * .5} ${y - 5} ${44 - w} ${y}Z`, '#fff', 'none') : '');
      return box(88, 150, r(36, 126, 16, 22, '#8f5a36', 3, ink, 4.6) + [[132, 40, 52], [96, 33, 46], [60, 25, 42]].map(([y, w, h]) => p(`M${44 - w} ${y}Q44 ${y + 9} ${44 + w} ${y}L44 ${y - h}Z`, c, ink, 4.6) + p(`M${44 - w + 9} ${y - 2}Q44 ${y + 5} ${44 + w - 9} ${y - 2}L${44 + w * .5} ${y - h * .36}Q44 ${y - 8} ${44 - w * .7} ${y - 8}Z`, '#2f7a5688', 'none')).join('') + cap(38, 15) + cap(74, 17));
    },
    hut: () => box(170, 176, r(112, 14, 22, 60, '#b98a78', 2, ink, 4.4) + r(107, 6, 32, 11, '#93655a', 3, ink, 4.4) + p('M113 34H124M122 48H133M113 60H124', 'none', '#93655a', 3)
      + p('M34 172L28 96H142L136 172Z', '#f3d9b1', ink, 5) + p('M34 116L48 113M126 160L134 158M36 150L44 151', 'none', '#cda878', 4)
      + p('M4 104Q42 82 56 44Q66 14 98 20Q86 32 95 54Q114 88 166 100Q86 122 4 104Z', '#7a4bb0', ink, 5) + p('M46 74Q78 88 110 72L117 83Q80 100 38 88Z', '#ffcb39', ink, 4) + r(68, 77, 16, 15, 'none', 3, '#a87900', 4)
      + p('M44 172V144Q44 124 62 124T80 144V172Z', '#a8683c', ink, 4.4) + p('M56 172V126M68 172V126', 'none', '#7d4a28', 3) + dot(74, 150, 3, gold)
      + `<g class="po-pane">${e(110, 136, 19, '#ffe27a', 19, ink, 4.4)}</g>` + p('M91 136H129M110 117V155', 'none', ink, 3.4) + r(86, 156, 48, 6, '#a8683c', 2, ink, 3.6)),
    pond: () => box(180, 84, p('M6 46Q8 14 58 14Q84 2 122 12Q176 14 174 46Q172 80 92 80T6 46Z', '#e8d9a4', ink, 4.6) + p('M16 46Q18 22 60 22Q86 12 120 20Q166 22 164 46Q160 72 92 72T16 46Z', '#59c3ea', 'none') + p('M40 36Q52 30 64 36M108 54Q122 48 136 54M58 60Q68 56 78 60', 'none', '#fff', 4)
      + e(136, 32, 15, '#6fcf6a', 7, ink, 3.4) + p('M20 28Q12 6 18-8M28 24Q26 6 32-4', 'none', '#4fae68', 5) + e(18, -10, 4.6, '#a8683c', 10, ink, 3) + e(32, -6, 4, '#a8683c', 9, ink, 3)),
    shroom: () => box(70, 72, p('M24 38Q28 56 22 66Q34 72 48 66Q42 56 46 38Z', cream, ink, 4.4) + p('M4 40Q6 6 35 6T66 40Q36 52 4 40Z', '#ff5f6d', ink, 4.4) + dot(22, 26, 6, '#fff') + dot(42, 18, 6.6, '#fff') + dot(52, 34, 4.6, '#fff')),
    bush(o) { const [a, b] = CROWN[o.season === 'winter' ? 'winter' : 'summer']; return box(90, 56, p('M8 52Q-2 34 16 26Q20 6 42 12Q62 0 72 20Q92 24 82 52Z', a, ink, 4.4) + p('M10 50Q6 40 12 36Q24 46 40 40Q58 48 82 38Q84 46 80 50Z', b, 'none') + dot(28, 26, 4, '#ff6f9f') + dot(50, 22, 4, '#ff6f9f') + dot(66, 32, 4, '#ff6f9f')); },
    owl: () => box(60, 66, p('M10 20L8 4L24 12Q30 10 36 12L52 4L50 20Q58 44 46 60H14Q2 44 10 20Z', '#a9714b', ink, 4) + e(30, 46, 13, '#f3d9b1', 14, 'none') + e(20, 26, 10, '#fff', 10, ink, 3) + e(40, 26, 10, '#fff', 10, ink, 3) + dot(21, 27, 4.6, ink) + dot(39, 27, 4.6, ink) + p('M27 34H33L30 41Z', gold, ink, 2.4) + p('M20 62V66M40 62V66', 'none', gold, 4)),
    hedgehog: () => box(80, 56, p('M12 48L2 40L10 34L4 22L16 22L16 8L28 14L36 2L44 12L56 6L58 20L68 24L62 34L70 46Z', '#8a5a42', ink, 4) + p('M40 48Q36 26 54 24Q66 26 76 40Q74 50 40 48Z', '#f3c98f', ink, 4) + dot(56, 34, 3, ink) + dot(76, 39, 3.6, ink) + dot(52, 41, 3.4, '#ff9d9d') + p('M22 51H32M48 51H58', 'none', ink, 5)),
    xiruca: () => box(100, 132, p('M24 130Q26 94 50 92Q74 94 76 130Z', '#7b4fd6', ink, 4) + p('M44 95L50 106L56 95', gold, ink, 3) + pair(p('M22 66Q12 84 18 96L26 92Q22 80 32 70Z', '#ff7b3a', ink, 3.4)) + e(50, 68, 24, '#ffd9b8', 24, ink, 4) + dot(41, 66, 3.8, ink, 4.8) + dot(59, 66, 3.8, ink, 4.8) + dot(42.4, 64.4, 1.5, '#fff') + dot(60.4, 64.4, 1.5, '#fff')
      + dot(36, 75, 4.4, '#ff9d8a', 2.6) + dot(64, 75, 4.4, '#ff9d8a', 2.6) + p('M41 79Q50 88 59 79Z', '#ff6f91', ink, 3) + p('M14 52Q50 40 86 52Q82 58 50 60Q18 58 14 52Z', '#5b2a86', ink, 4) + p('M28 50L48 6Q54 0 62 8Q56 6 54 12L72 50Z', '#6a35a0', ink, 4) + p('M30 45L34 37H66L70 45Q50 50 30 45Z', '#2ec4b6', ink, 3) + at(star, 52, 27, 15)),
    cat: () => box(80, 82, p('M56 70Q78 66 72 44Q70 36 64 38', 'none', '#2b2b3a', 8) + e(40, 64, 20, '#2b2b3a', 16, ink, 3.4) + pair('').replace('<g', '<g') + p('M22 34L24 14L38 25ZM58 34L56 14L42 25Z', '#2b2b3a', ink, 3.4) + e(40, 40, 19, '#2b2b3a', 18, ink, 3.4) + dot(32, 38, 5, gold, 6) + dot(48, 38, 5, gold, 6) + dot(32, 38, 1.8, ink, 5) + dot(48, 38, 1.8, ink, 5) + p('M37 46H43L40 49Z', '#ff9ec7', 'none') + p('M26 47H14M26 51L15 55M54 47H66M54 51L65 55', 'none', '#fff', 1.8)),
    pot: () => box(140, 118, p('M26 96L20 114M114 96L120 114', 'none', ink, 11) + `<g class="po-fire">${each(4, (i) => g(p('M0 0Q-15-3-7-22L-2-15Q5-24 0-36Q16-24 9-11L14-15Q15 2 0 0Z', '#ff8a3a', '#c8502e', 2) + p('M0-1Q-7-6 1-19Q10-5 0-1Z', '#fff489', 'none'), 40 + i * 20, 116))}</g>`
      + p('M16 34Q-6 34 2 54Q8 64 18 58M124 34Q146 34 138 54Q132 64 122 58', 'none', ink, 9) + p('M16 34Q-6 34 2 54Q8 64 18 58M124 34Q146 34 138 54Q132 64 122 58', 'none', '#ffa955', 4) + p('M18 34Q-2 104 70 106Q142 104 122 34Z', '#4b456d', ink, 5) + p('M26 52Q20 82 40 92', 'none', '#8d86b8', 6)
      + e(70, 32, 58, '#ffbe6b', 14, ink, 5) + `<g class="po-brew">${e(70, 31, 48, 'var(--c1)', 9, 'none')}<path d="M70 22A48 9 0 0 1 70 40Q60 31 70 22Z" fill="var(--c2)"/></g>` + e(70, 31, 48, 'none', 9, ink, 3)
      + `<g class="po-boil">${each(5, (i) => e(36 + i * 17, 28 + (i % 2) * 5, 4 + (i % 3) * 1.6, i % 2 ? 'var(--c1)' : 'var(--c2)', undefined, '#fff', 1.8))}</g>` + dot(50, 66, 5, '#fff', 6.4) + dot(90, 66, 5, '#fff', 6.4) + dot(51, 67, 2.8, ink) + dot(89, 67, 2.8, ink) + p('M58 76Q70 88 82 76', 'none', '#fff', 4)),
    sky: () => box(110, 56, p('M20 52Q2 52 4 36Q6 24 20 26Q24 6 46 10Q62 2 74 16Q90 10 96 26Q110 30 104 44Q100 54 88 52Z', '#fff', ink, 4) + p('M22 47Q10 46 10 38Q30 44 50 38Q74 46 99 36Q98 46 88 47Z', '#d5ebfb', 'none')),
    sun: () => box(100, 100, each(12, (i) => g(p('M-7-34L0-49L7-34Z', '#ffb52e', ink, 3.4), 50, 50, 1, i * 30)) + e(50, 50, 32, '#ffd83d', 32, ink, 4.4) + p('M30 42Q34 28 48 26', 'none', '#fff6c8', 5)),
    moon: () => box(100, 100, e(50, 50, 38, '#fff3c4', 38, ink, 4.4) + dot(34, 34, 7, '#ecd894') + dot(68, 60, 9, '#ecd894') + dot(40, 72, 5, '#ecd894') + dot(66, 28, 4, '#ecd894')),
  };
  // Everything wakes up when the magic touches it
  const FACE = box(100, 62, `<g class="po-eyes">${dot(26, 20, 15, '#fff', 17) + dot(74, 20, 15, '#fff', 17) + e(26, 20, 15, 'none', 17, ink, 4) + e(74, 20, 15, 'none', 17, ink, 4) + dot(29, 23, 8, ink, 9.4) + dot(71, 23, 8, ink, 9.4) + dot(32, 19, 3, '#fff') + dot(74, 19, 3, '#fff')}</g>` + dot(9, 42, 8, '#ff779cbb', 5) + dot(91, 42, 8, '#ff779cbb', 5) + `<g class="po-mouth">${p('M36 38H64Q63 60 50 60T36 38Z', '#c93a5f', ink, 4) + dot(50, 55, 7, '#ff8fa8', 4)}</g>`);
  // What stands in the wood: drawing, width, where its face goes [x %, y %, width %], its feet in % of the scene (upright, sideways)
  const THINGS = {
    orb: { art: (o) => (o.dark ? ART.moon() : ART.sun()), w: 70, k: 1, face: [50, 55, 42], up: [66, 27], side: [66, 28], air: 1, note: 0 },
    cloud1: { art: ART.sky, w: 84, k: .5, face: [50, 62, 34], up: [12, 22], side: [33, 24], air: 1, note: 4 },
    cloud2: { art: ART.sky, w: 66, k: .5, face: [50, 62, 34], up: [90, 21], side: [80, 21], air: 1, note: 5 },
    pine: { art: ART.pine, w: 82, k: 1.7, face: [50, 66, 46], up: [43, 44], side: [25, 60], note: 2 },
    oak: { art: ART.oak, w: 140, k: 1.17, face: [50, 40, 38], up: [12, 48], side: [9, 64], note: 0 },
    hut: { art: ART.hut, w: 164, k: 1.03, face: [44, 82, 30], up: [75, 51], side: [84, 70], note: 1 },
    owl: { art: ART.owl, w: 40, k: 1.1, up: [27, 25], side: [18, 36], over: 1, note: 6 },
    bush: { art: ART.bush, w: 86, k: .62, face: [50, 62, 44], up: [37, 57], side: [43, 59], note: 3 },
    xiruca: { art: ART.xiruca, w: 60, k: 1.32, up: [65, 70], side: [67, 77], note: 5 },
    pot: { art: ART.pot, w: 96, k: .84, up: [47, 73.5], side: [56, 81], note: 0 },
    cat: { art: ART.cat, w: 38, k: 1.02, up: [78, 59], side: [77, 77], note: 7 },
    pond: { art: ART.pond, w: 212, k: .47, face: [58, 62, 26], up: [27, 100], side: [18, 100], flat: 1, note: 1 },
    shroom: { art: ART.shroom, w: 64, k: 1.03, face: [50, 42, 52], up: [68, 99], side: [45, 99], note: 4 },
  };
  // Where each friend lives (its feet). It peeps out from behind something that is already there (behind), or from something of its own (FRONT)
  const HOME = {
    up: { snail: [70, 90.5], ghost: [82, 49], wolf: [37, 53], mouse: [9, 57.5], elephant: [22, 49.5], chameleon: [9, 32], fish: [11, 91], dragon: [93, 37], cactus: [57, 56], penguin: [92.5, 59], frog: [45, 98], yeti: [9.5, 74], octopus: [35, 90], mole: [80, 99], bunny: [92.5, 97.5], duck: [22, 98.5] },
    side: { snail: [45.5, 87], ghost: [88, 67], wolf: [43, 54], mouse: [21, 73], elephant: [31.5, 61], chameleon: [6, 45], fish: [7, 85], dragon: [94, 52], cactus: [70.5, 69], penguin: [95, 81], frog: [31, 98], yeti: [35, 80], octopus: [24, 84], mole: [77, 98.5], bunny: [93.5, 99], duck: [14.5, 98] },
  };
  const BEHIND = { snail: ['shroom', 'shroom'], wolf: ['bush', 'bush'], elephant: ['oak', 'pine'], dragon: ['hut', 'hut'] };
  // Up in the crown and at the window: in front of the tree and of the house
  const UPON = { chameleon: 'oak', ghost: 'hut' };
  // The places in the open. The visitors take the first ones (def.spots says the same)
  const OPEN = { up: [[25, 75], [54, 87], [88, 72.5], [63, 32], [84, 86]], side: [[55.5, 99.5], [66.5, 98], [54.5, 57], [72.5, 44], [85.5, 88]] };
  // What hides the lower half of who is at home: [drawing, its width and how far down it comes, in parts of the friend]
  const water = () => box(110, 42, p('M3 12Q17 3 30 12T56 12T82 12T107 12V26Q92 41 55 41T3 26Z', '#59c3ea', 'none') + p('M3 12Q17 3 30 12T56 12T82 12T107 12', 'none', '#fff', 4));
  const FRONT = {
    chameleon(o) { const [a, b] = CROWN[o.season] || CROWN.summer; return [box(100, 56, p('M8 40Q-2 22 16 18Q22 2 42 10Q60-2 74 12Q98 12 92 34Q88 54 66 48Q48 58 34 48Q14 54 8 40Z', a, ink, 4.4) + p('M14 40Q24 44 36 38Q50 48 66 38Q80 42 88 32Q88 48 66 44Q48 53 34 43Q20 48 14 40Z', b, 'none')), 1.24, .2]; },
    ghost: () => [box(100, 46, p('M6 18H94L88 42H12Z', '#a8683c', ink, 4.4) + p('M12 27H90', 'none', '#7d4a28', 3) + each(4, (i) => at(flower, 17 + i * 22, 13, 25))), 1, .13],
    mouse: () => [box(110, 60, p('M4 56V34L72 6Q104 14 106 34V56Z', '#ffcf4a', ink, 4.6) + p('M4 34H106', 'none', ink, 4) + p('M7 32L72 9Q98 16 102 32Z', '#ffe58c', 'none') + e(28, 46, 8, '#e8a51e', 6, ink, 3) + e(64, 50, 10, '#e8a51e', 6, ink, 3) + e(90, 43, 6, '#e8a51e', 5, ink, 3) + e(66, 21, 7, '#f3bd3a', 4, ink, 3)), 1.2, .06],
    cactus: () => [box(90, 60, p('M14 22H76L68 57H22Z', '#e0713f', ink, 4.6) + r(7, 8, 76, 17, '#f08a52', 4, ink, 4.6) + p('M28 42H62', 'none', '#ffd9a0', 5)), .92, .06],
    penguin: () => [box(100, 62, p('M12 20L20 3L38 9L46-3L62 7L78 0L88 20Z', '#d5f4ff', ink, 4) + p('M10 18H90L82 59H18Z', '#5f9dff', ink, 4.6) + p('M13 32H87M16 47H84', 'none', '#3f6fc4', 5) + p('M40 22L36 56', 'none', '#a9cbff', 5)), 1.06, .06],
    yeti: () => [box(120, 60, p('M4 56Q2 32 24 32Q28 12 50 18Q66 4 84 18Q104 16 106 36Q120 42 116 56Z', '#fff', ink, 4.6) + p('M10 52Q12 42 26 44Q44 38 58 46Q80 38 104 46Q112 48 110 52Z', '#cfe8fa', 'none')), 1.3, .06],
    mole: () => [box(120, 56, p('M4 52Q12 26 32 24Q58 10 86 24Q108 28 116 52Z', '#9a6238', ink, 4.6) + p('M14 48Q24 38 40 42Q60 36 80 43Q98 38 106 48Z', '#7a4a28', 'none') + dot(38, 32, 4, '#c98d5c') + dot(70, 27, 5, '#c98d5c') + dot(88, 36, 3.6, '#c98d5c') + p('M22 24l-3-10M26 23l3-11M96 27l2-10M100 29l7-8', 'none', '#4fae68', 4)), 1.28, .04],
    bunny: () => [box(110, 62, p('M22 14L28 58H82L88 14Z', '#4a4163', ink, 4.6) + p('M25 36H85L83 49H27Z', '#ff5f8a', 'none') + e(55, 13, 50, '#5d5280', 9, ink, 4.6)), 1.14, .03],
    fish: () => [water(), 1.24, .02], octopus: () => [water(), 1.24, .02], frog: () => [water(), 1.2, .03], duck: () => [water(), 1.24, .02],
  };
  // The drawings of the twelve big things, for their lamps
  const LAMP = {
    whale: p('M74 52Q92 50 92 32Q82 30 80 38Q80 26 94 24Q102 30 98 42Q98 66 78 72Z', '#5b8fe8', ink, 4) + p('M6 52Q6 24 42 24Q76 24 84 52Q78 78 44 78T6 52Z', '#6ea4f5', ink, 4) + p('M10 60Q40 70 80 58Q72 76 44 76T10 60Z', '#eaf4ff', 'none') + dot(26, 48, 4.6, ink) + p('M42 20Q41 10 32 6M44 20Q46 10 54 6', 'none', '#fff', 5),
    comets: p('M96 6L52 40M98 24L62 54M80 4L40 32', 'none', '#fff6b0', 7) + at(star, 36, 62, 58),
    weightless: e(50, 52, 27, '#ffb35c', 27, ink, 4) + p('M30 42Q50 50 72 40M28 58Q48 66 74 56', 'none', '#ffd89a', 5) + p('M20 60Q-4 74 8 80Q30 86 66 64T94 28Q88 20 76 32', 'none', ink, 10) + p('M20 60Q-4 74 8 80Q30 86 66 64T94 28Q88 20 76 32', 'none', '#ff7fb0', 5),
    petals: at(flower, 32, 26, 40) + at(flower, 68, 46, 44) + at(flower, 36, 74, 40),
    arch: ICON.rainbow, bubbles: at(ICON.bubbles, 40, 44, 66) + at(ICON.bubbles, 76, 74, 38) + at(ICON.bubbles, 78, 24, 28),
    flood: p('M4 90V58Q22 20 56 18Q88 18 88 40Q76 30 66 40Q58 54 76 62Q90 68 98 60V90Z', '#4db8f0', ink, 5) + p('M14 72Q28 36 56 30M30 80Q36 62 48 56', 'none', '#fff', 5),
    disco: p('M50 2V20', 'none', ink, 5) + e(50, 54, 35, '#c7ccff', 35, ink, 4.4) + p('M17 44H83M15 58H85M22 72H78M50 20V88M34 24Q22 54 34 84M66 24Q78 54 66 84', 'none', '#7a7fd6', 3) + dot(36, 40, 6, '#ff88c4') + dot(62, 50, 6, '#ffe45c') + dot(42, 66, 6, '#7ff0e2'),
    fireworks: each(10, (i) => g(p('M0-14V-40', 'none', ['#ff6f9f', '#ffe45c', '#7ff0e2'][i % 3], 7) + dot(0, -45, 4.5, '#fff'), 50, 50, 1, i * 36)) + dot(50, 50, 7, '#fff'),
    wave: p('M8 92V46Q8 14 34 14T60 46V92Z', '#4fce74', ink, 5) + dot(26, 42, 5, ink) + dot(44, 42, 5, ink) + p('M24 56Q35 68 46 56', 'none', ink, 4) + p('M70 92V78Q70 64 81 64T92 78V92Z', '#ff9d3c', ink, 4.4) + dot(77, 78, 2.8, ink) + dot(85, 78, 2.8, ink),
    quake: at(ICON.bounce, 50, 34, 52) + p('M4 70L24 64L36 78L50 62L64 80L78 66L96 72V94H4Z', '#a8683c', ink, 4.6),
    choir: at(ICON.sing, 34, 40, 52) + at(ICON.sing, 70, 62, 46),
  };

  const css = `
  .po { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; --g1: #9bdc77; --g2: #5fae55; --far: #7fc98a; --far2: #a9dcb0; --path: #e7cf97; }
  [data-night="yes"] .po { --g1: #3f7f63; --g2: #24503f; --far: #2f6660; --far2: #44807a; --path: #8a8569; }
  .po-back, .po-low, .po-fx, .po-veil, .po-big { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .po-low { z-index: 2; } .po-veil { z-index: 118; background: radial-gradient(circle at 50% 40%, #1b1c5599, #12123fd9); opacity: 0; transition: opacity .7s; } .po.dim .po-veil { opacity: .72; } [data-night="yes"] .po.dim .po-veil { opacity: .5; }
  .po-hush { position: absolute; inset: 0; z-index: 158; pointer-events: none; background: radial-gradient(circle at 50% 50%, #2a2470a6, #100d3ae6 78%); opacity: 0; transition: opacity .25s; } .po.hush .po-hush { opacity: 1; } .po.hush .po-finger { opacity: 0 !important; }
  .po-fx { z-index: 168; } .po-big { z-index: 164; overflow: hidden; } .po-big .po-x svg { filter: none; }
  .po-front { position: absolute; line-height: 0; pointer-events: none; transform-origin: 50% 100%; } .po-front svg { display: block; width: 100%; height: auto; overflow: visible; }
  .po-t, .po-front, .po-shelf { transition: translate .5s cubic-bezier(.3, 1.7, .5, 1); }
  .po-line { position: absolute; left: 0; top: 0; z-index: 170; pointer-events: none; } .po-line svg { display: block; overflow: visible; }
  .po-lamp { position: absolute; z-index: 171; padding: 0; background: none; line-height: 0; translate: -50% -50%; display: grid; place-items: center; }
  .po-lamp i { display: block; border-radius: 50%; border: 3px solid #3a3a5c; background: radial-gradient(circle, #fffdf0 30%, #ffe98a); box-shadow: 0 0 9px 3px #ffe45cb3; padding: 9%; box-sizing: border-box; animation: po-glow 2.2s infinite alternate ease-in-out; } .po-lamp:nth-of-type(2n) i { animation-delay: -1.1s; } @keyframes po-glow { from { transform: rotate(-5deg); } to { transform: rotate(5deg) scale(1.05); } } .po-lamp svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .c-stage:has(> .po) > .wl-feast, #stage > .po ~ .wl-feast { display: none; }
  .po-t { position: absolute; line-height: 0; } .po-t.lit { z-index: 125 !important; } .po-t.on { will-change: transform; }
  .po-m, .po-a, .po-b { position: absolute; inset: 0; transform-origin: 50% 100%; } .po-art { position: absolute; inset: 0; transform-origin: 50% 100%; } .po-art > svg, .po-art > .w-prize { display: block; width: 100%; height: 100%; overflow: visible; }
  .po-art > .w-prize { position: absolute; inset: 0; } .po-t.scene .po-art { pointer-events: none; }
  .po-x { position: absolute; pointer-events: none; } .po-x svg { display: block; width: 100%; height: auto; overflow: visible; }
  .po-face { position: absolute; translate: -50% -50%; scale: 0; pointer-events: none; transition: scale .28s cubic-bezier(.3, 2.2, .5, 1); } .po-face svg { display: block; width: 100%; height: auto; overflow: visible; }
  .po-t.awake .po-face { scale: 1; } .po-eyes { animation: po-blink 3.4s infinite; transform-box: fill-box; transform-origin: 50% 50%; } @keyframes po-blink { 0%, 93%, 100% { transform: none; } 96.5% { transform: scaleY(.1); } }
  .po-t.sings .po-mouth { animation: po-sing .48s infinite alternate ease-in-out; transform-box: fill-box; transform-origin: 50% 0; } @keyframes po-sing { from { transform: scaleY(.4); } to { transform: scaleY(1.25); } }
  .po-fire { animation: po-fire .5s infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes po-fire { to { transform: scaleY(1.2); } }
  .po-boil > * { animation: po-boil 1.5s infinite; transform-box: fill-box; } .po-boil > :nth-child(2n) { animation-delay: -.6s; } .po-boil > :nth-child(3n) { animation-delay: -1s; } @keyframes po-boil { 0% { transform: translateY(3px) scale(.3); } 70% { transform: translateY(-9px); opacity: 1; } 100% { transform: translateY(-15px) scale(1.3); opacity: 0; } }
  [data-night="no"] .po-pane ellipse { fill: #bfe9ff; }
  .po-cloud { position: absolute; left: 0; top: 0; z-index: 155; pointer-events: none; transform-origin: 50% 50%; will-change: transform; } .po-cloud svg { display: block; width: 100%; overflow: visible; }
  .po-cloud .rain { opacity: 0; } .po-cloud.raining .rest { opacity: 0; } .po-cloud.raining .rain { opacity: 1; } .po-cloud .body { animation: po-puff 2.6s infinite ease-in-out; transform-box: fill-box; transform-origin: 50% 60%; } .po-cloud.raining .body { animation-duration: .5s; } @keyframes po-puff { 50% { transform: scale(1.04, .95); } }
  .po-finger { position: absolute; z-index: 170; width: 54px; height: 54px; font-size: 46px; line-height: 1; pointer-events: none; }
  .po-halo { border-radius: 50%; background: radial-gradient(circle, #fff9c4 0 30%, #ffe45cb0 48%, #ffd83d00 70%); }
  .po-bub { border-radius: 50%; border: 3px solid #ffffffee; background: radial-gradient(circle at 30% 24%, #ffffffee 0 7%, #a0e6ff40 9% 58%, #d59bff70 88%, #ffffffaa); }
  .po-jet { background: linear-gradient(90deg, #7cc8ffcc, #dff5ffee 45%, #5fb4ffcc); border-radius: 40% 40% 12% 12% / 12% 12% 6% 6%; border: 3px solid #ffffffcc; border-top: 0; }
  .po-wave { position: absolute; left: -12%; width: 124%; bottom: 0; height: 62%; } .po-wave svg { width: 100%; height: 100%; display: block; }
  .po-shelf { position: absolute; padding: 0; background: none; line-height: 0; } .po-shelf svg { width: 100%; height: auto; overflow: visible; display: block; }
  .po-spot { position: absolute; top: -20%; width: 46%; height: 150%; transform-origin: 50% 0; }
  @media (prefers-reduced-motion: reduce) { .po * { animation: none !important; } }`;

  // ---------- The sounds: made here, quiet when many things sing ----------
  const N = (...a) => W.note(...a), SCALE = [262, 330, 392, 523, 659, 784, 1047, 1319], TUNE = [0, 2, 4, 5, 4, 2, 3, 1];
  let voices = 0, voiceT = 0;
  const soft = (...a) => { const now = performance.now(); if (now - voiceT > 260) { voices = 0; voiceT = now; } if (voices++ < 4) N(...a); };

  // ---------- The spells. make(c): c.go(frames, ms, opts) moves its layer for ever, c.add(html, css, front) brings something along,
  // c.w and c.h its size, c.u the unit of the scene, c.by(x, y) → how far that point of the scene is from its feet ----------
  const tf = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a}deg) scale(${sx}, ${sy})` });
  // The same drawing in other colours (no filters: they are slow on a phone). The outline and the blacks stay
  const repaint = (html, turn) => html.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (all, x) => {
    const [r_, g_, b_] = (x.length === 3 ? [...x].map((k) => k + k) : x.match(/../g)).map((k) => parseInt(k, 16) / 255), hi = Math.max(r_, g_, b_), lo = Math.min(r_, g_, b_), l = (hi + lo) / 2, d = hi - lo;
    if (all.toLowerCase() === ink || l < .22) return all;
    const h = !d ? 0 : hi === r_ ? ((g_ - b_) / d) * 60 : hi === g_ ? ((b_ - r_) / d) * 60 + 120 : ((r_ - g_) / d) * 60 + 240;
    return `hsl(${Math.round(h + turn + 720) % 360}, ${d < .1 ? 90 : 88}%, ${Math.round(clamp(l, .45, .86) * 100)}%)`;
  });
  const GIANT = (w, h, u) => clamp(150 * u / Math.max(h, w * .8), 1.3, 2.3), FLIES = ['dash', 'float', 'bubbles', 'moon'];
  const SPELL = {
    dash(c) {
      const [X, Y, k] = c.sky(), wide = clamp(c.w * .8, 52 * c.u, 110 * c.u);
      [0, 1].forEach((i) => c.move(c.add(svg(wing), `width:${wide}px;top:${c.h * .42 - wide * .5}px;${i ? 'right' : 'left'}:${-wide * .62}px`), i ? [{ transform: 'scaleX(-1) rotate(26deg)' }, { transform: 'scaleX(-1) rotate(-34deg)' }] : [{ transform: 'rotate(26deg)' }, { transform: 'rotate(-34deg)' }], 150, { direction: 'alternate' }));
      c.fly_([tf(X, Y, -8, k), tf(X + 15 * c.u, Y - 11 * c.u, 9, k), tf(X, Y + 6 * c.u, 0, k), tf(X - 15 * c.u, Y - 11 * c.u, -9, k), tf(X, Y, -8, k)], 1900);
      return () => soft(rnd(500, 700), 0, .3, 'sine', .05, 240);
    },
    light(c) {
      const s = Math.max(c.w, c.h) + 28 * c.u;
      c.t.el.classList.add('lit');
      c.move(c.add('', `width:${s}px;height:${s}px;left:${(c.w - s) / 2}px;top:${(c.h - s) / 2}px`, 0, 'po-halo'), [{ transform: 'scale(.8)', opacity: .75 }, { transform: 'scale(1.12)', opacity: 1 }], 800, { direction: 'alternate' });
      c.move(c.add(svg(each(10, (i) => g(p('M-2.4-41L0-50L2.4-41Z', '#fff3a8', 'none'), 50, 50, 1, i * 36))), `width:${s * 1.14}px;left:${(c.w - s * 1.14) / 2}px;top:${(c.h - s * 1.14) / 2}px`), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 9000);
      c.go([tf(0, 0), tf(0, -5 * c.u, 0, 1.12), tf(0, 0)], 1600);
      return () => { c.fly('light', 1, 60); soft(1568, 0, .5, 'sine', .04); };
    },
    sing(c) {
      c.t.el.classList.add('sings');
      c.go([tf(0, 0, -11, 1, 1.05), tf(0, -7 * c.u, 0, 1.05, .97), tf(0, 0, 11, 1, 1.05), tf(0, -7 * c.u, 0, 1.05, .97), tf(0, 0, -11, 1, 1.05)], 1920, { easing: 'ease-in-out' });
      return (beat) => { c.fly('sing', 1, 90); soft(SCALE[(TUNE[beat % 8] + (c.t.note || 0)) % 8], 0, .34, 'triangle', .075); };
    },
    grow(c) {
      const k = c.t.spells.some((q) => FLIES.includes(q)) ? 1.35 : GIANT(c.w, c.h, c.u);
      c.go([tf(0, 0, 0, k), tf(0, 0, -3, k * 1.12, k * .98), tf(0, 0, 3, k * .98, k * 1.1), tf(0, 0, 0, k)], 1900, { easing: 'ease-in-out' });
      c.first([tf(0, 0), tf(0, 0, 0, (1 + k) / 2 + .15), tf(0, 0, 0, (1 + k) / 2 - .1), tf(0, 0, 0, k * 1.15), tf(0, 0, 0, k)], 900);
      N(90, 0, .8, 'sine', .2, 210);
      return () => {};
    },
    float(c) {
      const w = clamp(c.w * .9, 58 * c.u, 104 * c.u), [X, Y, k] = c.sky(24);
      c.move(c.add(svg(ICON.float), `width:${w}px;left:${(c.w - w) / 2}px;top:${(c.t.face ? c.h * .06 : 0) - w * .92}px`), [{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }], 1100, { direction: 'alternate', easing: 'ease-in-out' });
      c.fly_([tf(X, Y, -6, k), tf(X + 9 * c.u, Y - 9 * c.u, 6, k), tf(X - 9 * c.u, Y - 4 * c.u, -6, k), tf(X, Y, -6, k)], 3600);
      return () => {};
    },
    rainbow(c) {
      const w = c.w + 26 * c.u;
      c.move(c.add(svg(ICON.rainbow, '0 28 100 56'), `width:${w}px;left:${(c.w - w) / 2}px;bottom:${c.h * .18}px`), [{ transform: 'scale(.9)' }, { transform: 'scale(1.12)' }], 760, { direction: 'alternate', easing: 'ease-in-out' });
      const own = c.art.querySelector('svg'), was = own.innerHTML; let n = c.n;
      const turn = () => { own.innerHTML = repaint(was, (n++ * 67) % 360); };
      turn(); c.trash.push(() => { own.innerHTML = was; });
      c.go([tf(0, 0), tf(0, -8 * c.u, -4, 1.06), tf(0, 0), tf(0, -8 * c.u, 4, 1.06), tf(0, 0)], 1500);
      return () => { turn(); c.fly('rainbow', 1, 50); };
    },
    bubbles(c) {
      const s = Math.hypot(c.w, c.h) * (c.t.face ? .98 : 1.06), [X, Y, k] = c.sky();
      c.add('', `width:${s}px;height:${s}px;left:${(c.w - s) / 2}px;top:${(c.h - s) / 2}px`, 1, 'po-bub');
      c.fly_([tf(X, Y, -4, k * 1.03, k * .97), tf(X + 7 * c.u, Y - 12 * c.u, 5, k * .97, k * 1.03), tf(X - 7 * c.u, Y - 5 * c.u, -5, k * 1.03, k * .97), tf(X, Y, -4, k * 1.03, k * .97)], 3000);
      return () => { c.fly('bubbles', 2, 80); soft(rnd(500, 900), 0, .1, 'sine', .06, 1500); };
    },
    tiny(c) {
      const k = clamp(36 * c.u / c.h, .26, .56), run = 46 * c.u, leg = (i) => c.move(c.add(svg(p('M50 0V70H84', 'none', ink, 22), '0 0 100 90'), `width:${c.h * .3}px;left:${c.w / 2 - c.h * (i ? .02 : .3)}px;top:${c.h * .95}px`), [{ transform: 'rotate(34deg)' }, { transform: 'rotate(-34deg)' }], 110, { direction: 'alternate', delay: -i * 110 });
      leg(0); leg(1);
      const up = -c.h * .24 * k, hop = (a, b, n, flip) => Array.from({ length: n + 1 }, (_, i) => ({ transform: `translate(${(a + (b - a) * i / n).toFixed(1)}px, ${(up - (i % 2) * 11 * c.u).toFixed(1)}px) scale(${flip * k}, ${k})` }));
      c.go([...hop(0, run, 6, 1), ...hop(run, -run, 12, -1), ...hop(-run, 0, 6, 1)], 3600);
      c.first([tf(0, 0), tf(0, 0, 0, 1.25, .7), tf(0, up, 0, k)], 420);
      return () => soft(rnd(1300, 1900), 0, .07, 'sine', .07, 2300);
    },
    bloom(c) {
      const two = c.t.spells.length > 1, n = (c.t.air ? 8 : 7) - (two ? 2 : 0), s = clamp(c.w * .42, 26 * c.u, 46 * c.u) * (two ? .72 : 1);
      for (let i = 0; i < n; i++) { const a = c.t.air ? i / n * 6.283 : Math.PI * (1 + i / (n - 1)), x = c.w / 2 + Math.cos(a) * c.w * .48, y = c.h * (c.t.air ? .5 : .52) + Math.sin(a) * c.h * .5; c.move(c.add(svg(flower), `width:${s}px;left:${x - s / 2}px;top:${y - s / 2}px`, 1), [{ transform: 'rotate(0deg) scale(.9)' }, { transform: 'rotate(180deg) scale(1.15)' }, { transform: 'rotate(360deg) scale(.9)' }], 2600 + i * 240); }
      c.go([tf(0, 0, -5), tf(0, 0, 5), tf(0, 0, -5)], 2200, { easing: 'ease-in-out' });
      return () => c.fly('bloom', 1, 50, 1);
    },
    twins(c) {
      const d = c.w * .42, two = document.createElement('div'), from = c.art.querySelector('svg');
      two.className = 'po-x'; two.style.cssText = 'inset:0'; two.innerHTML = c.art.firstElementChild.classList.contains('w-prize') ? c.art.firstElementChild.innerHTML : from.outerHTML + (c.t.face ? `<div class="po-face" style="${c.t.faceAt};scale:1">${FACE}</div>` : '');
      c.box.insertBefore(two, c.box.firstChild); c.trash.push(() => two.remove());
      const jump = (x, s) => [tf(x, 0), tf(x, -20 * c.u, s * 6), tf(x, 0), tf(x, 0, 0, 1.08, .92), tf(x, 0)];
      c.move(two, jump(d, 1), 900, { easing: 'ease-in-out' });
      c.go(jump(-d, -1), 900, { easing: 'ease-in-out', delay: -450 }, 0);
      return () => soft(pick([587, 784]), 0, .1, 'triangle', .06);
    },
    bounce(c) {
      const w = clamp(c.w * .6, 34 * c.u, 64 * c.u), high = 54 * c.u, sp = c.add(svg(ICON.bounce), `width:${w}px;left:${(c.w - w) / 2}px;top:${c.h * .94}px;transform-origin:50% 0`);
      c.move(sp, [{ transform: 'scaleY(.35)' }, { transform: 'scaleY(1.25)', offset: .2 }, { transform: 'scaleY(.9)', offset: .5 }, { transform: 'scaleY(.35)' }], 860);
      c.go([tf(0, -w * .3, 0, 1.2, .72), { ...tf(0, -high * .72, -4, .9, 1.15), offset: .22 }, { ...tf(0, -high, 4), offset: .45 }, { ...tf(0, -high * .5, 0, .94, 1.08), offset: .78 }, tf(0, -w * .3, 0, 1.2, .72)], 860, { easing: 'ease-out' });
      return () => soft(190, 0, .22, 'sine', .09, 520);
    },
    snow(c) {
      const w = Math.max(c.w, 62 * c.u), top = c.t.face && !c.t.air ? .02 : -.06;
      c.add(box(100, 34, p('M2 30Q-2 12 18 12Q28-4 50 2Q74-4 82 11Q102 12 98 30Q90 40 82 27Q74 42 64 27Q54 42 42 27Q32 40 22 27Q10 40 2 30Z', '#fff', ink, 2.6)), `width:${w * .8}px;left:${(c.w - w * .8) / 2}px;top:${c.h * top}px`, 1);
      c.move(c.add(ART.sky(), `width:${w}px;left:${(c.w - w) / 2}px;top:${c.h * top - w * .62}px`), [{ transform: 'translateX(-5%)' }, { transform: 'translateX(5%)' }], 1300, { direction: 'alternate', easing: 'ease-in-out' });
      if (c.t.face) c.add(box(100, 34, p('M4 8Q50 26 96 8L98 20Q50 40 2 20Z', '#ff5f6d', ink, 3) + p('M70 22L74 48L90 44L84 18Z', '#ff5f6d', ink, 3)), `width:${c.w * .5}px;left:${c.w * .26}px;top:${c.h * (c.t.faceY + .1)}px`, 1);
      c.go([tf(-3 * c.u, 0), tf(3 * c.u, 0), tf(-3 * c.u, 0), tf(3 * c.u, 0), tf(0, 0), tf(0, 0, 0, 1.05, .95), tf(0, 0), tf(-3 * c.u, 0)], 900);
      return () => c.fly('snow', 3, 40, 1);
    },
    spin(c) {
      const w = c.w * 1.2, ring = (k) => c.move(c.add(box(100, 30, p('M4 15A46 11 0 0 0 96 15', 'none', '#fff', 5) + p('M10 12A40 9 0 0 0 80 20', 'none', '#7ff0e2', 4)), `width:${w}px;left:${(c.w - w) / 2}px;top:${c.h * k}px`, 1), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }], 260, { direction: 'alternate' });
      ring(.3); ring(.66);
      const q = 14 * c.u;
      c.go(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.283; return { transform: `translate(${(Math.sin(a) * q).toFixed(1)}px, ${((Math.cos(a) - 1) * q * .4).toFixed(1)}px) rotate(${(Math.sin(a) * 9).toFixed(1)}deg) scaleX(${i % 2 ? -1 : 1})` }; }), 3400);
      return () => soft(rnd(300, 420), 0, .3, 'triangle', .04, 900);
    },
    moon(c) {
      const [X, Y, k] = c.sky(), w = clamp(c.w * .5, 30 * c.u, 60 * c.u), o = 15 * c.u;
      c.move(c.add(box(100, 130, p('M10 0Q0 60 50 128Q100 60 90 0Z', '#ff8a3a', ink, 5) + p('M30 0Q24 46 50 86Q76 46 70 0Z', '#fff489', 'none')), `width:${w}px;left:${(c.w - w) / 2}px;top:${c.h * .96}px;transform-origin:50% 0`), [{ transform: 'scaleY(.7)' }, { transform: 'scaleY(1.2)' }], 90, { direction: 'alternate' });
      c.fly_(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 6.283; return tf(X + Math.sin(a) * o, Y + (Math.cos(a) - 1) * o, i * 45, k); }), 4200, 'linear');
      return () => { c.fly('light', 1, 40); soft(130, 0, .3, 'sawtooth', .03, 420); };
    },
    hide(c) {
      const d = 22 * c.u, w = clamp(c.w * .8, 44 * c.u, 84 * c.u);
      c.move(c.add(svg(ICON.hide), `width:${w}px;left:${(c.w - w) / 2}px;top:${(c.t.face && !c.t.air ? c.h * .1 : 0) - w * .62}px`, 1), [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], 700, { direction: 'alternate', easing: 'ease-in-out' });
      if (!c.t.face) c.add(FACE, `width:${c.w * .62}px;left:${c.w * .19}px;top:${c.h * .28}px`, 1);
      const v = (o, at) => ({ opacity: o, offset: at });
      c.move(c.art, [v(1, 0), v(1, .16), v(.04, .26), v(.04, .62), v(1, .72), v(1, 1)], 4200, 0, 1);
      c.go([{ ...tf(0, 0), offset: 0 }, { ...tf(0, 0), offset: .3 }, { ...tf(d, 0), offset: .42 }, { ...tf(-d, 0), offset: .58 }, { ...tf(-d * .3, 0), offset: .72 }, { ...tf(0, -16 * c.u), offset: .8 }, tf(0, 0)], 4200, { easing: 'ease-in-out' });
      return () => soft(pick([1200, 300]), 0, .25, 'sine', .04, 700);
    },
    rain(c) {
      const h = 46 * c.u, w = clamp(c.w * .36, 20 * c.u, 46 * c.u), um = clamp(c.w * .9, 54 * c.u, 104 * c.u);
      c.add('', `width:${w}px;height:${h + 8}px;left:${(c.w - w) / 2}px;top:${c.h * .93}px`, 0, 'po-jet');
      c.add(box(120, 70, p('M60 68V10', 'none', ink, 6) + p('M4 46Q8 4 60 4T116 46Q104 36 88 46Q74 36 60 46Q46 36 32 46Q16 36 4 46Z', '#ff88c4', ink, 5) + p('M32 46Q36 12 60 4Q84 12 88 46Q74 36 60 46Q46 36 32 46Z', '#fff', ink, 3.4)), `width:${um}px;left:${(c.w - um) / 2}px;top:${(c.t.face && !c.t.air ? c.h * .08 : 0) - um * .44}px`);
      const s = c.t.air ? .3 : 1;
      c.go([tf(0, -h * s, -4), tf(0, -h * .8 * s, 4), tf(0, -h * s, -4)], 1100, { easing: 'ease-in-out' });
      c.first([tf(0, 0), tf(0, -h * 1.2 * s), tf(0, -h * s, -4)], 500);
      return () => { c.fly('rain', 3, 130); soft(rnd(700, 1100), 0, .07, 'sine', .05, 1500); };
    },
  };
  // When two spells meet, the whole wood knows: each spell is of the sky, the water, the light, the body or the earth, and every pair has its own
  const KIN = { dash: 0, float: 0, moon: 0, bubbles: 1, rain: 1, snow: 1, light: 2, rainbow: 2, hide: 2, grow: 3, tiny: 3, twins: 3, bloom: 4, bounce: 4, spin: 4, sing: 4 };
  const BIG = [['comets', 'whale', 'comets', 'weightless', 'petals'], [0, 'flood', 'arch', 'bubbles', 'flood'], [0, 0, 'disco', 'disco', 'fireworks'], [0, 0, 0, 'wave', 'quake'], [0, 0, 0, 0, 'choir']];
  const bigOf = (a, b) => { const x = Math.min(KIN[a], KIN[b]), y = Math.max(KIN[a], KIN[b]); return a === 'hide' && b === 'hide' ? 'weightless' : BIG[x][y]; };   // hats under disco lights would be black on black

  function mount(stage, api) {
    const calm = api.calm, light = api.light, look = { season: light.season, dark: light.night > .5 };
    const root = document.createElement('div');
    root.className = 'po';
    root.innerHTML = `<style>${css}</style><div class="po-back"></div><canvas class="po-low"></canvas><div class="po-veil"></div><div class="po-hush"></div><div class="po-big"></div><div class="po-cloud"></div><canvas class="po-fx"></canvas>`;
    stage.appendChild(root);
    const $ = (s) => root.querySelector(s), back = $('.po-back'), bigs = $('.po-big'), cloudEl = $('.po-cloud'), fx = $('.po-fx').getContext('2d'), low = $('.po-low').getContext('2d');
    let VW = 1, VH = 1, u = 1, side = false, dead = false, box0 = { left: 0, top: 0 };
    const things = [];                                               // everything the rain can touch: the wood first, then her friends

    // ---------- What stands there ----------
    function thing(id, o) {
      const el = document.createElement('div');
      el.className = `po-t ${o.prize ? '' : 'scene'}`; el.dataset.thing = id;
      el.innerHTML = '<div class="po-m"><div class="po-a"><div class="po-b"><div class="po-art"></div></div></div></div>';
      const t = { id, el, ...o, m: el.firstElementChild, a: el.querySelector('.po-a'), box: el.querySelector('.po-b'), art: el.querySelector('.po-art'), spells: [], anims: [], trash: [], wet: 0, wetAt: 0, until: 0, n: things.length };
      if (o.face) { t.faceAt = `left:${o.face[0]}%;top:${o.face[1]}%;width:${o.face[2]}%`; t.faceY = o.face[1] / 100; t.box.insertAdjacentHTML('beforeend', `<div class="po-face" style="${t.faceAt}">${FACE}</div>`); t.face = t.box.lastElementChild; }
      things.push(t);
      root.appendChild(el);
      return t;
    }
    Object.entries(THINGS).forEach(([id, o]) => { thing(id, o).art.innerHTML = o.art(look); });
    const by = Object.fromEntries(things.map((t) => [t.id, t]));
    DEF.prizes.forEach((x) => {
      const b = api.prize(x.id), t = by[x.id] = thing(x.id, { prize: b, k: 1, w: 60 });
      t.art.appendChild(b); t.slot = null; t.since = 0;
      if (FRONT[x.id]) { const [art, w, low_] = FRONT[x.id](look), f = document.createElement('div'); f.className = 'po-front'; f.innerHTML = art; t.front = f; t.frontW = w; t.frontLow = low_; root.appendChild(f); }
      b.addEventListener('click', (ev) => { if (!api.levels[x.id] || b.classList.contains('w-away') || b.dataset.moved) return; api.used(ev); brew(x.id); });
    });
    const has = (id) => !!api.levels[id], ghostly = (t) => t.prize && (!has(t.id) || t.prize.classList.contains('w-away'));

    // Her own potions, one by one, on a stump by the cauldron: each one gives the cloud its two spells. They are only read
    const mine = M.store.get('mellis.potions.bottles', []), bottles = (Array.isArray(mine) ? mine : []).filter((x) => x && SPELL[x.trick]), shelf = document.createElement('button');
    let nth = 0;
    shelf.className = 'po-shelf'; shelf.type = 'button'; shelf.hidden = !bottles.length; shelf.setAttribute('aria-label', '🧪');
    const showBottle = () => { const b = bottles[nth % bottles.length]; if (b) shelf.innerHTML = box(60, 78, p('M8 52H52L48 76H12Z', '#a8683c', ink, 4) + e(30, 52, 23, '#e2b27c', 7, ink, 4) + flask(30, 44, 2, /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#ff88c4')); };
    showBottle();
    shelf.onclick = () => {
      if (shelf.dataset.moved) return;
      const b = bottles[nth++ % bottles.length];
      N(500, 0, .2, 'sine', .16, 1100);
      if (!calm) shelf.firstElementChild.animate([{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.15)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], 420);
      api.after(calm ? 0 : 300, () => { showBottle(); smoke([b.trick, ...(SPELL[b.trick2] && b.trick2 !== b.trick ? [b.trick2] : [])], 2); });
    };
    root.appendChild(shelf);

    // ---------- The size of everything ----------
    function layout() {
      VW = stage.clientWidth || 360; VH = stage.clientHeight || 470; side = VW > VH;
      u = side ? Math.min(VW / 512, VH / 304) : Math.min(VW / 360, VH / 470);
      things.forEach(undress);
      things.forEach((t) => {
        if (t.prize) {
          const w = homeW(), [x, y] = HOME[side ? 'side' : 'up'][t.id], fw = w * t.frontW;
          t.home = [clamp(x / 100 * VW, w / 2 - 3, VW - w / 2 + 3), Math.min(y / 100 * VH, VH - 1)];
          if (t.front) t.front.style.cssText = `width:${fw}px;left:${t.home[0] - fw / 2}px;bottom:${VH - t.home[1] - w * t.frontLow}px;z-index:${11 + Math.round(t.home[1] / VH * 100)}`;
          if (t.front && UPON[t.id]) t.front.style.zIndex = 12 + Math.round(by[UPON[t.id]][side ? 'side' : 'up'][1]);
          return;
        }
        const at_ = t[side ? 'side' : 'up'];
        t.w1 = t.w * u * (side ? .86 : 1); t.h1 = t.w1 * t.k;
        t.x = clamp(at_[0] / 100 * VW, 0, VW); t.y = Math.min(at_[1] / 100 * VH, VH - 1);
        t.z = t.air ? 3 : t.flat ? 5 : 10 + Math.round(t.y / VH * 100) + (t.over ? 32 : 0);
        t.el.style.cssText = `left:${t.x - t.w1 / 2}px;top:${t.y - t.h1}px;width:${t.w1}px;height:${t.h1}px;z-index:${t.z}`;
      });
      const open_ = OPEN[side ? 'side' : 'up'].length;
      things.forEach((t) => { if (t.prize) { if (t.slot != null && (t.slot >= open_ || ghostly(t))) t.slot = null; place(t); } });
      const s = 54 * Math.max(u, .92), [sx, sy] = side ? [85, 86] : [88, 84.5];
      shelf.style.cssText = `width:${s}px;left:${sx / 100 * VW - s / 2}px;top:${sy / 100 * VH - s * 1.3}px;z-index:${10 + sy}`;
      garland();
      root.querySelectorAll('canvas').forEach((c) => { const d = Math.min(2, window.devicePixelRatio || 1); c.width = VW * d; c.height = VH * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); });
      land();
      if (!cloud.x) { cloud.x = restAt()[0]; cloud.y = restAt()[1]; }
      cloud.x = clamp(cloud.x, 0, VW); cloud.y = clamp(cloud.y, 0, VH);
      sizeCloud(); wake();
    }
    // ---------- At home, or out in the open: each friend has its feet on its own place ----------
    const homeW = () => Math.max(57, (side ? 60 : 66) * u), openW = () => Math.max(60, (side ? 66 : 76) * u);
    function place(t) {
      const w = t.slot == null ? homeW() : openW();
      [t.x, t.y] = t.home;
      if (t.slot != null) { const [x, y] = OPEN[side ? 'side' : 'up'][t.slot]; t.x = clamp(x / 100 * VW, w / 2, VW - w / 2); t.y = Math.min(y / 100 * VH, VH - 1); }
      const b = BEHIND[t.id], low = 10 + Math.round(t.y / VH * 100);
      t.w1 = t.h1 = w; t.seen = null;
      t.z = t.slot != null ? (t.slot === 3 ? Math.max(low, by.hut.z + 1) : low) : b ? by[b[+side]].z - 1 : UPON[t.id] ? by[UPON[t.id]].z + 1 : low;
      t.el.style.cssText = `left:${t.x - w / 2}px;top:${t.y - w}px;width:${w}px;height:${w}px;z-index:${t.z}`;
      t.el.dataset.at = t.slot == null ? 'home' : 'open';
    }
    const friends = () => things.filter((t) => t.prize && !ghostly(t)), atEase = (t) => !t.spells.length && !t.busy;
    const guests = () => Math.min(3, api.guests.length);             // they stand on the first places
    const freeSlot = () => { const n = OPEN[side ? 'side' : 'up'].length; for (let i = guests(); i < n; i++) if (!(i === 4 && bottles.length && !side) && !things.some((t) => t.slot === i)) return i; return null; };
    // From where it was seen to its new place, with a hop
    function hopTo(t, slot) {
      const [x0, y0] = [t.x, t.y];
      t.slot = slot; t.since = performance.now(); place(t);
      if (calm) return;
      const dx = x0 - t.x, dy = y0 - t.y, z = t.z, up = -44 * u - Math.abs(dx) * .12, n = (t.hop = (t.hop || 0) + 1);
      t.el.style.zIndex = 113; t.busy = true;
      t.m.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx}px, ${dy}px) scale(1.12, .8)`, offset: .14 }, { transform: `translate(${dx * .5}px, ${dy * .5 + Math.min(up, up - dy * .1)}px) scale(.94, 1.08)`, offset: .55 }, { transform: 'scale(1.14, .82)', offset: .86 }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' });
      soft(420, 0, .16, 'sine', .07, 760);
      api.after(760, () => { if (t.hop === n) { t.busy = false; if (!t.spells.length) t.el.style.zIndex = z; } });
    }
    // Somebody goes home, somebody else comes out: whoever has been out the longest leaves the place
    const longest = () => friends().filter((t) => t.slot != null && atEase(t)).sort((a, b) => a.since - b.since)[0];
    function slotFor() { const f = freeSlot(); if (f != null) return f; const t = longest(); if (!t) return null; const s = t.slot; hopTo(t, null); return s; }
    function change() {
      if (finger || showing) return;
      things.forEach((t) => { if (t.prize && t.slot != null && atEase(t)) { if (ghostly(t)) { t.slot = null; place(t); } else if (t.slot < guests()) hopTo(t, null); } });
      const inside = friends().filter((t) => t.slot == null && atEase(t)), out = longest();
      if (!inside.length) return;
      const b = inside.sort((p_, q) => p_.since - q.since)[Math.floor(Math.random() * Math.min(3, inside.length))], f = freeSlot();
      if (f != null) hopTo(b, f); else if (out) { const s = out.slot; hopTo(out, null); api.after(420, () => { if (atEase(b) && b.slot == null && !things.some((t) => t.slot === s)) hopTo(b, s); }); }
    }

    // ---------- Room for the magic ----------
    // A free place in the sky for who flies: away from the others that are enchanted and from every face, as near as there is
    function freeSky(t, r_) {
      const list = [];
      things.forEach((o) => { if (o === t) return; if (o.spells.length) list.push(o.spot ? [o.spot[0], o.spot[1], o.spot[2]] : [o.x, o.y - o.h1 / 2, o.w1 * .5]); else if (o.prize) list.push([o.x, o.y - o.h1 * .62, o.w1 * .36]); else if (o.air || o.over || o.id === 'xiruca') list.push([o.x, o.y - o.h1 / 2, o.w1 * .3]); });
      stage.querySelectorAll('.w-guest').forEach((el) => { const q = el.getBoundingClientRect(); list.push([q.left - box0.left + q.width / 2, q.top - box0.top + q.height * .4, q.width * .4]); });
      const x0 = t.x, y0 = t.y - t.h1 / 2, low_ = VH * (side ? .62 : .6), top = lampLow + r_ * .7; let best = null;
      for (let y = top; y <= Math.max(top, low_); y += 13 * u) for (let x = r_; x <= VW - r_; x += 13 * u) {
        let gap = 99; for (const [a, b, q] of list) gap = Math.min(gap, (Math.hypot(a - x, b - y) - q - r_) / u);
        const score = Math.min(gap, 6) * 9 - Math.hypot(x - x0, y - y0) / u * .16;
        if (!best || score > best[2]) best = [x, y, score];
      }
      return best || [x0, y0];
    }
    // A giant takes its room: whoever is beside it moves aside (and home with it), and comes back when it is small again
    function shove() {
      const giants = things.filter((t) => t.spells.some((k) => k === 'grow' || k === 'twins') && !t.spells.some((k) => FLIES.includes(k)));
      const items = things.filter((t) => t.w1 && !t.air && !t.flat && !giants.includes(t) && !(BEHIND[t.id] && t.slot == null) && !['oak', 'hut', 'pine'].includes(t.id) && !t.spells.some((k) => FLIES.includes(k))).map((t) => ({ t, x: t.x, y: t.y - t.h1 * .5, r: Math.min(t.w1, t.h1) * .4 }));
      if (giants.length) for (let n = 0; n < 16; n++) {
        for (const a of items) {
          for (const q of giants) { const k = q.spells.includes('grow') ? GIANT(q.w1, q.h1, u) : 1, R = Math.min(q.w1 * k * .5 + (q.spells.includes('twins') ? q.w1 * .4 : 0), 100 * u), y = q.y - q.h1 * k * .5, d = Math.hypot(a.x - q.x, a.y - y) || 1, need = R + a.r - d; if (need > 0) { a.x += (a.x - q.x || 1) / d * need * .6; a.y += (a.y - y) / d * need * .6; } }
          for (const b of items) { if (a === b) continue; const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, was = Math.hypot(a.t.x - b.t.x, a.t.y - a.t.h1 * .5 - b.t.y + b.t.h1 * .5), need = Math.min(was, (a.r + b.r) * .9) - d; if (need > 0) { const p_ = need * .3 / d; a.x += (a.x - b.x) * p_; a.y += (a.y - b.y) * p_; b.x -= (a.x - b.x) * p_; b.y -= (a.y - b.y) * p_; } }
          a.x = clamp(a.x, a.t.w1 * .46, VW - a.t.w1 * .46); a.y = clamp(a.y, a.t.h1 * .5 + lampLow, VH - a.t.h1 * .5);
        }
      }
      things.forEach((t) => { t.px = t.py = 0; });
      items.forEach((a) => { a.t.px = giants.length ? a.x - a.t.x : 0; a.t.py = giants.length ? a.y - a.t.y + a.t.h1 * .5 : 0; });
      things.forEach((t) => { const b = t.prize && t.slot == null && (UPON[t.id] || (BEHIND[t.id] && BEHIND[t.id][+side])); if (b) { t.px = by[b].px; t.py = by[b].py; } const v = t.px || t.py ? `${t.px.toFixed(1)}px ${t.py.toFixed(1)}px` : ''; t.el.style.translate = v; if (t.front) t.front.style.translate = t.slot == null ? v : ''; });
    }

    // The hills, the far trees and the path from the door
    function land() {
      const h = VH * (side ? .42 : .37), W_ = VW, far = Array.from({ length: 15 }, (_, i) => { const x = i / 14 * W_, k = (18 + (i * 37) % 22) * u, y = h + Math.sin(i * 1.7) * 7 * u + 8 * u; return `<path d="M${x - k * .6} ${y}L${x} ${y - k * 1.7}L${x + k * .6} ${y}Z" fill="var(--far)"/>`; }).join('');
      const tuft = Array.from({ length: 16 }, (_, i) => { const x = (i * 61.8 + 7) % 100 / 100 * W_, y = h + (30 + (i * 47) % 100 / 100 * (VH - h - 30)); return i % 3 ? `<path d="M${x - 6} ${y}l2-8 3 6 3-9 2 9 4-6 1 8" fill="none" stroke="#2c7a4a" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` : `<g transform="translate(${x} ${y}) scale(${.11 * u})">${g(light.season === 'winter' ? ICON.snow : flower, -50, -50)}</g>`; }).join('');
      const d = by.hut, px = d.x - d.w1 * .13, py = d.y - 4;
      back.innerHTML = `<svg width="${W_}" height="${VH}" viewBox="0 0 ${W_} ${VH}"><defs><linearGradient id="po-g" x2="0" y2="1"><stop stop-color="var(--g1)"/><stop offset="1" stop-color="var(--g2)"/></linearGradient></defs>
        <path d="M0 ${h}Q${W_ * .2} ${h - 46 * u} ${W_ * .45} ${h - 8 * u}T${W_} ${h - 26 * u}V${VH}H0Z" fill="var(--far2)"/>${far}
        <path d="M-4 ${h + 14 * u}Q${W_ * .3} ${h - 12 * u} ${W_ * .62} ${h + 8 * u}T${W_ + 4} ${h + 4 * u}V${VH + 4}H-4Z" fill="url(#po-g)" stroke="${ink}" stroke-width="4"/>
        <path d="M${px - 16 * u} ${py}Q${px - 34 * u} ${py + 40 * u} ${W_ * .52} ${VH * .8}T${W_ * .5} ${VH + 4}H${W_ * .5 + 66 * u}Q${W_ * .62} ${VH * .88} ${px} ${py + 60 * u}T${px + 18 * u} ${py}Z" fill="var(--path)" opacity=".75"/>${tuft}</svg>`;
    }

    // ---------- The little things that fall and fly, on two sheets: over the wood, and on the grass ----------
    const bits = [], marks = [], pics = {};
    Object.entries(ICON).forEach(([id, s]) => { const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(svg(s).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '))}`; i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(i, 0, 0, 96, 96); pics[id] = c; }; });   // drawn once: a drawing is slow to paint, a picture is not
    const MANY = calm ? 60 : 260;
    const bit = (o) => { if (bits.length < MANY) bits.push({ vx: 0, vy: 0, g: 0, life: 1, age: 0, s: 14 * u, a: 0, va: 0, ...o }); wake(); };
    const burst = (x, y, ids, n, far = 190) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.4, 1) * far * u; bit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * u, g: 260 * u, life: rnd(.6, 1.1), pic: ids[i % ids.length], s: rnd(14, 26) * u, va: rnd(-5, 5) }); } };
    function paintBits(dt) {
      if (bits.length || flown) fx.clearRect(0, 0, VW, VH);   // an empty sheet is not wiped again
      flown = bits.length;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.age += dt;
        if (b.drop && b.y >= b.to) { land_(b); bits.splice(i, 1); continue; }
        if (b.age > b.life) { bits.splice(i, 1); continue; }
        b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        const k = b.age / b.life;
        fx.globalAlpha = b.drop ? 1 : Math.min(1, (1 - k) * 2.4);
        if (b.ring) { fx.beginPath(); fx.arc(b.x, b.y, b.ring * (1 - (1 - k) ** 3), 0, 7); fx.lineWidth = b.w * (1 - k) + 1; fx.strokeStyle = b.c; fx.stroke(); continue; }
        if (b.trail) { const l = b.trail; const gr = fx.createLinearGradient(b.x, b.y, b.x - b.vx * l, b.y - b.vy * l); gr.addColorStop(0, b.c); gr.addColorStop(1, 'rgba(255,255,255,0)'); fx.strokeStyle = gr; fx.lineWidth = b.s * .3; fx.lineCap = 'round'; fx.beginPath(); fx.moveTo(b.x, b.y); fx.lineTo(b.x - b.vx * l, b.y - b.vy * l); fx.stroke(); }
        if (b.pic && pics[b.pic]) { const s = b.s * (b.drop ? 1 : k < .15 ? k / .15 : 1); fx.save(); fx.translate(b.x, b.y); fx.rotate(b.a); fx.drawImage(pics[b.pic], -s / 2, -s / 2, s, s); fx.restore(); continue; }
        fx.fillStyle = b.c || '#fff';
        if (b.drop) { const n = b.s * .5; fx.save(); fx.translate(b.x, b.y); fx.rotate(Math.atan2(b.vy, b.vx) - Math.PI / 2); fx.beginPath(); fx.moveTo(0, -n * 2.6); fx.quadraticCurveTo(n, -n * .9, n, 0); fx.arc(0, 0, n, 0, Math.PI); fx.quadraticCurveTo(-n, -n * .9, 0, -n * 2.6); fx.fill(); fx.lineWidth = 1.8; fx.strokeStyle = ink; fx.stroke(); fx.restore(); } else { fx.beginPath(); fx.arc(b.x, b.y, b.s / 2 * (b.puff ? .5 + k : 1 - k * .6), 0, 7); fx.fill(); }
      }
      fx.globalAlpha = 1;
      if (marks.length || marked) {
        low.clearRect(0, 0, VW, VH);
        for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; m.age += dt; if (m.age > 7) { marks.splice(i, 1); continue; } const k = Math.min(1, m.age * 5) * Math.min(1, 7 - m.age); low.globalAlpha = .55 * k; low.fillStyle = m.c; low.beginPath(); low.ellipse(m.x, m.y, 15 * u * k, 6 * u * k, 0, 0, 7); low.fill(); if (m.pic && pics[m.pic]) { low.globalAlpha = k; const s = 19 * u * k; low.drawImage(pics[m.pic], m.x - s / 2, m.y - s, s, s); } }
        low.globalAlpha = 1; marked = marks.length;
      }
    }
    let marked = 0, flown = 0;

    // ---------- The cloud ----------
    const cloud = { x: 0, y: 0, vx: 0, vy: 0, spells: [], lv: 1, w: 120, rain: 0, tx: null, ty: null, idle: 0 };
    const restAt = () => (side ? [VW * .47, VH * .33] : [VW * .4, VH * .235]);
    const colors = () => { const [a, b] = cloud.spells; return [COLOR[a] || '#eaf6ff', COLOR[b] || COLOR[a] || '#bfe3ff']; };
    function sizeCloud() { cloud.w = (cloud.lv > 1 ? 132 : 116) * u * (side ? .84 : 1); cloudEl.style.width = `${cloud.w}px`; }
    // the round labels of the shop's bottles: what this cloud brings, and with two, what she is mixing
    const label = (id, x, y) => dot(x, y, 24, '#fffbea') + e(x, y, 24, 'none', 24, ink, 3.6) + at(ICON[id], x, y, 35);
    function drawCloud() {
      const [a, b] = colors(), [i, j] = cloud.spells, y = 66;
      cloudEl.innerHTML = `<svg viewBox="0 0 160 104"><defs><linearGradient id="po-c"><stop offset=".38" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/></linearGradient></defs><g stroke-linecap="round" stroke-linejoin="round"><g class="body">
        ${p('M30 96Q2 96 6 72Q4 54 26 54Q22 26 50 24Q62 2 88 10Q112 6 118 30Q142 28 140 54Q160 60 154 78Q152 98 128 96Q106 104 80 97Q54 104 30 96Z', 'url(#po-c)', ink, 5)}${p('M36 52Q34 36 52 34M66 22Q74 15 86 18', 'none', '#ffffffcc', 6)}${p('M18 76Q36 92 62 84Q96 98 146 76Q148 90 126 91Q104 98 80 91Q54 98 32 91Q18 90 18 76Z', '#00000018', 'none')}
        ${i ? (j ? label(i, 45, 40) + label(j, 115, 40) : label(i, 80, 34)) : ''}${dot(46, y + 10, 8, '#ff779c99', 5) + dot(114, y + 10, 8, '#ff779c99', 5)}
        <g class="rest">${p(`M56 ${y}Q62 ${y + 7} 68 ${y}M92 ${y}Q98 ${y + 7} 104 ${y}M73 ${y + 9}Q80 ${y + 16} 87 ${y + 9}`, 'none', ink, 4)}</g>
        <g class="rain">${p(`M56 ${y + 3}L68 ${y - 2}M104 ${y + 3}L92 ${y - 2}`, 'none', ink, 4.4) + e(80, y + 14, 8, '#7a3350', 7, ink, 3.4)}</g></g></g></svg>`;
      root.style.setProperty('--c1', a); root.style.setProperty('--c2', b); root.dataset.cloud = cloud.spells.join(' ');
      sizeCloud();
    }
    // Out of the chimney, puff by puff, comes a cloud with these spells
    function smoke(spells, lv) {
      cloud.spells = spells.slice(-2); cloud.lv = lv; api.set('smoke', cloud.spells);
      const h = by.hut, [cx, cy] = live(h, .73, .03), held = finger && finger.moved;
      [0, .12, .24, .36].forEach((t, i) => soft(160 + i * 60, t, .2, 'sine', .16, 320 + i * 90));
      for (let i = 0; i < (calm ? 2 : 12); i++) api.after(i * 45, () => bit({ x: cx + rnd(-4, 4), y: cy, vx: rnd(-46, 20) * u, vy: rnd(-120, -60) * u, life: rnd(.7, 1.2), c: colors()[i % 2], s: rnd(18, 36) * u, puff: 1 }));
      drawCloud();
      if (!held) { cloud.x = cx; cloud.y = cy; cloud.vx = -260 * u; cloud.vy = -120 * u; [cloud.tx, cloud.ty] = restAt(); cloud.rain = 0; }
      if (!calm) cloudEl.firstElementChild.animate(held ? [{ transform: 'scale(1)' }, { transform: 'scale(1.35, .8)' }, { transform: 'scale(.9, 1.15)' }, { transform: 'none' }] : [{ transform: 'scale(.12)' }, { transform: 'scale(1.2, .85)', offset: .6 }, { transform: 'scale(.92, 1.08)', offset: .8 }, { transform: 'none' }], { duration: held ? 420 : 900, easing: 'ease-out' });
      wake();
    }

    // ---------- The magic on a thing ----------
    // where it is seen now: a point of its box, in px of the stage
    function live(t, fx_ = .5, fy = .5) {
      if (!t.spells.length && !t.busy) return [t.x + (t.px || 0) + (fx_ - .5) * t.w1, t.y + (t.py || 0) + (fy - 1) * t.h1, t.w1, t.h1];
      if (!t.seen || then - t.seenAt > 90) { const q = t.art.getBoundingClientRect(); t.seen = [q.left - box0.left, q.top - box0.top, q.width, q.height]; t.seenAt = then; }
      const [x, y, w, h] = t.seen;
      return [x + w * fx_, y + h * fy, w, h];
    }
    function keep(t, el, frames, ms, o) {
      if (!el.animate) return null;
      const a = el.animate(frames, { duration: ms, iterations: Infinity, ...(o || {}) });
      if (calm) { a.pause(); a.currentTime = ms * .45; }
      t.anims.push(a);
      return a;
    }
    function context(t, i) {
      const layer = i ? t.box : t.a;
      return {
        t, n: t.n, u, w: t.w1, h: t.h1, feet: t.y, art: t.art, box: t.box, trash: t.trash,
        go: (frames, ms, o) => keep(t, layer, frames, ms, o),
        move: (el, frames, ms, o) => keep(t, el, frames, ms, o),
        first(frames, ms) { if (!calm && layer.animate) t.anims.push(layer.animate(frames, { duration: ms, easing: 'ease-out' })); },
        add(html, style, front, cls) { const x = document.createElement('div'); x.className = `po-x ${cls || ''}`; x.style.cssText = style; x.innerHTML = html; if (front) t.box.appendChild(x); else t.box.insertBefore(x, t.box.firstChild); t.trash.push(() => x.remove()); return x; },
        // where it flies: [x, y from its feet, size]. Only the first spell that flies goes there; the second one floats round it
        sky(over = 0) {
          if (t.spot && t.spot[3]) return [0, 0, 1];
          const big = t.spells.includes('grow') ? 1.35 : 1, k = Math.min(1, 88 * u / Math.max(t.w1, t.h1)) * big, r_ = Math.max(t.w1, t.h1) * k * .5 + 9 * u, [x, y] = freeSky(t, r_);
          t.spot = [x, y, r_, 1];
          return [x - t.x, y + over * u + t.h1 * k / 2 - t.y, k];
        },
        fly_(frames, ms, easing = 'ease-in-out') { if (!calm && layer.animate) { t.anims.push(layer.animate([{ transform: 'none' }, { ...tf(0, 6 * u, 0, 1.12, .84), offset: .16 }, frames[0]], { duration: 780, easing: 'ease-in-out' })); } keep(t, layer, frames, ms, { easing, delay: calm ? 0 : 780 }); },
        fly(id, n, v, falls) { if (calm) return; const [x, y, w, h] = live(t); for (let k = 0; k < n; k++) bit({ x: x + rnd(-.5, .5) * w, y: y + rnd(-.5, falls ? .1 : .3) * h, vx: rnd(-34, 34) * u, vy: (falls ? 1 : -1) * rnd(.5, 1) * v * u, g: (falls ? 60 : -30) * u, life: rnd(1, 1.7), pic: id, s: rnd(14, 24) * u, va: rnd(-2, 2) }); },
      };
    }
    function undress(t) {
      t.anims.forEach((a) => a.cancel()); t.anims = [];
      t.trash.forEach((f) => f()); t.trash = [];
      t.el.classList.remove('awake', 'lit', 'sings', 'on'); delete t.el.dataset.spell;
      const was = t.spells.length;
      t.spells = []; t.ticks = []; t.met = false; t.seen = null; t.spot = null;
      if (was && !t.busy) t.el.style.zIndex = t.z;
      dim();
    }
    function dim() {
      const on = things.some((t) => t.spells.includes('light')), was = root.classList.contains('dim');
      if (on === was) return;
      root.classList.toggle('dim', on);
      if (on) { api.sky('#2b2f77', '#10113a'); api.ground('#2d5a4c', '#173a30'); } else { api.sky(); api.ground(); }
    }
    const lively = () => things.filter((t) => t.spells.length);
    function enchant(t, spells, met) {
      undress(t);
      t.spells = spells; t.born = performance.now(); t.until = t.born + LAST + rnd(0, 2500); t.met = !!met;
      t.el.dataset.spell = spells.join(' '); t.el.classList.add('awake', 'on');
      const order = [...spells].sort((a, b) => FLIES.includes(b) - FLIES.includes(a)), flies = FLIES.includes(order[0]);   // who flies carries the other spell with it
      t.el.style.zIndex = flies ? 114 : spells.includes('grow') ? 112 : Math.max(t.z, t.prize ? t.z + 2 : 0);
      t.ticks = order.map((s, i) => SPELL[s](context(t, i)));
      shove(); dim();
      if (t.prize) W.make('hop', t.prize.firstElementChild, true);
      if (!calm) t.m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3, .66)' }, { transform: 'scale(.82, 1.28)' }, { transform: 'scale(1.1, .92)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      const k = (t.note || t.n) % 8, [x, y] = [t.x, t.y - t.h1 / 2];
      [0, 2, 4].forEach((d, i) => soft(SCALE[(k + d) % 8], i * .07, .4, 'triangle', .13));
      M.buzz(15);
      burst(x, y, spells, calm ? 2 : 9);
      const now = performance.now(), all = lively().filter((o) => o !== t && o.until > now).sort((a, b) => a.born - b.born), huge = all.filter((o) => o.spells.includes('grow'));
      while (all.length >= MOST) all.shift().until = 0;              // the oldest goes back to being itself
      if (spells.includes('grow')) while (huge.length > 1) huge.shift().until = 0;   // and two giants fill the wood
    }
    function wearOff(t) {
      const [x, y] = live(t), c = COLOR[t.spells[0]];
      undress(t); shove();
      for (let i = 0; i < 7; i++) bit({ x: x + rnd(-.3, .3) * t.w1, y: y + rnd(-.3, .3) * t.h1, vx: rnd(-50, 50) * u, vy: rnd(-60, 10) * u, life: rnd(.4, .8), c, s: rnd(14, 30) * u, puff: 1 });
      if (!calm) t.m.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.16, .88)', opacity: 1 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
      soft(700, 0, .2, 'sine', .08, 260);
    }
    // A drop arrives: whatever stands there shakes at once, and with a few more it is enchanted
    function land_(b) {
      const now = performance.now();
      for (let i = 0; i < 2; i++) bit({ x: b.x, y: b.y, vx: rnd(-90, 90) * u, vy: rnd(-130, -50) * u, g: 600 * u, life: .34, c: b.c, s: rnd(4, 8) * u });
      const t = under(b.x, b.y);
      if (!t) { if (b.x > 0 && b.x < VW && b.y > VH * (side ? .46 : .42) && marks.length < 46 && Math.random() < .5) marks.push({ x: b.x, y: b.y, age: 0, c: b.c, pic: Math.random() < .45 ? b.id : null }); visitors(b.x, b.y, now); return; }
      if (now - t.wetAt > 1500) t.wet = 0;
      t.wet++;
      if (!calm && now - (t.shook || 0) > 200) { t.shook = now; t.art.animate([{ transform: 'none' }, { transform: `scale(1.09, .9) rotate(${rnd(-4, 4)}deg)` }, { transform: 'scale(.96, 1.05)' }, { transform: 'none' }], 200); soft(SCALE[t.n % 8] * 2, 0, .07, 'sine', .06); }
      t.wetAt = now;
      if (t.wet < 3 || t.busy) return;
      t.wet = 0;
      if (ghostly(t)) return;                                        // a shadow only shivers: it is not here yet
      const mine_ = cloud.spells;
      if (!mine_.length) { if (now - (t.woke || 0) > 1400) { t.woke = now; shower(t); } return; }
      if (mine_.every((s) => t.spells.includes(s))) { t.until = now + LAST; return; }
      enchant(t, mine_.length > 1 || !t.spells.length ? [...mine_] : [t.spells[t.spells.length - 1], mine_[0]]);
    }
    // Plain water, before the first friend arrives: things wake up, laugh and shake it off
    function shower(t) {
      t.el.classList.add('awake'); clearTimeout(t.nap); t.nap = api.after(3800, () => { if (!t.spells.length) t.el.classList.remove('awake'); });
      if (!calm) t.m.animate(Array.from({ length: 9 }, (_, i) => ({ transform: i === 0 || i === 8 ? 'none' : `rotate(${i % 2 ? 6 : -6}deg) scale(1.06)` })), 620);
      const [x, y] = [t.x, t.y - t.h1 / 2];
      for (let i = 0; i < 12; i++) bit({ x, y, vx: rnd(-220, 220) * u, vy: rnd(-260, -80) * u, g: 640 * u, life: .7, c: '#9fdcff', s: rnd(5, 11) * u });
      [0, 2, 4].forEach((d, i) => soft(SCALE[((t.note || t.n) + d) % 8], i * .08, .2, 'triangle', .13));
    }
    function under(x, y) {
      let best = null;
      for (const t of things) {
        const [cx, cy, w, h] = live(t), dx = (x - cx) / (w * .5), dy = (y - cy) / (h * .52);
        if (dx * dx + dy * dy < 1 && (!best || (t.spells.length ? 0 : 0) + Number(t.el.style.zIndex) > Number(best.el.style.zIndex))) best = t;
      }
      return best;
    }
    function visitors(x, y, now) {
      if (now - (visitors.at || 0) < 500) return;
      stage.querySelectorAll('.w-guest').forEach((el) => { const q = el.getBoundingClientRect(); if (Math.abs(q.left + q.width / 2 - box0.left - x) < q.width / 2 && Math.abs(q.top + q.height / 2 - box0.top - y) < q.height / 2) { visitors.at = now; W.make(pick(['hop', 'spin', 'dance']), el.firstElementChild); burst(x, y, cloud.spells.length ? cloud.spells : ['rain'], 6); } });
    }

    // ---------- A friend jumps into the cauldron ----------
    function brew(id) {
      const t = by[id], pot = by.pot, spell = SPELL_OF[id], n = (t.jump = (t.jump || 0) + 1);
      if (t.busy || showing) return;
      const ox = t.x, oy = t.y;
      if (t.slot == null && atEase(t)) { const f = slotFor(); if (f != null) { t.slot = f; place(t); } }
      t.busy = true; t.since = performance.now(); t.hop = (t.hop || 0) + 1;
      told();
      const sx = ox - t.x, sy = oy - t.y, from = [t.x, t.y - t.h1 / 2], [mx, my] = live(pot, .5, .2), dx = mx - from[0], dy = my - from[1], top = Math.min(0, dy) - 70 * u, ms = calm ? 10 : 1500, z = t.spells.length ? t.el.style.zIndex : t.z;
      t.el.style.zIndex = 119;
      const F = (x, y, a, k, o, off) => ({ transform: `translate(${x}px, ${y}px) rotate(${a}deg) scale(${k})`, opacity: o, offset: off });
      if (!calm) t.m.animate([F(sx, sy, 0, 1, 1, 0), F(sx, sy + 6, 0, 1.08, 1, .06), F((sx + dx) * .5, Math.min(sy, dy) - 60 * u, dx > sx ? 160 : -160, .9, 1, .2), F(dx, dy, dx > 0 ? 360 : -360, .62, 1, .34), F(dx, dy + 20 * u, 0, .3, 0, .37), F(dx, dy, 0, .3, 0, .58), F(dx, dy - 40 * u, 0, .8, 1, .64), F(dx * .5, top, dx > 0 ? -160 : 160, 1.1, 1, .8), F(0, 0, dx > 0 ? -360 : 360, 1, 1, 1)], { duration: ms, easing: 'linear' });
      soft(320, 0, .3, 'sine', .15, 760);
      api.after(ms * .35, () => {
        N(200, 0, .3, 'sine', .25, 80); soft(700, .05, .2, 'sine', .1, 1400);
        const now = [...cloud.spells.filter((s) => s !== spell).slice(-1), spell], again = cloud.spells[cloud.spells.length - 1] === spell;
        const [x, y] = live(pot, .5, .24), c = COLOR[spell];
        for (let i = 0; i < (calm ? 3 : 16); i++) bit({ x: x + rnd(-24, 24) * u, y, vx: rnd(-130, 130) * u, vy: rnd(-330, -150) * u, g: 760 * u, life: .85, c, s: rnd(7, 15) * u });
        if (!calm) pot.m.animate([{ transform: 'none' }, { transform: 'scale(1.16, .82)' }, { transform: 'scale(.92, 1.12)' }, { transform: 'none' }], 480);
        if (!calm) by.xiruca.m.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'none' }], 460);
        root.style.setProperty('--c2', c);
        api.after(calm ? 0 : 380, () => smoke(again ? [spell] : now, api.levels[id] || 1));
      });
      api.after(ms, () => { t.busy = false; if (!t.spells.length) t.el.style.zIndex = z; t.seen = null; if (t.jump === n && !calm) t.m.animate([{ transform: 'scale(1.2, .78)' }, { transform: 'scale(.92, 1.1)' }, { transform: 'none' }], 300); [880, 1047, 880].forEach((f, i) => soft(f, i * .07, .08, 'sine', .09)); });
    }

    // ---------- Two spells meet ----------
    let lastBig = -9999, showing = false;
    function meetings(now) {
      if (showing || now - lastBig < 4200) return;
      const list = lively().filter((t) => !t.met && !t.busy && now - t.born > 1300);
      let best = null;
      for (const a of list) for (const b of lively()) {
        if (a === b || b.busy || now - b.born < 900) continue;
        const [ax, ay] = live(a), [bx, by_] = live(b), d = Math.hypot(ax - bx, ay - by_) - (a.spells.every((k) => b.spells.includes(k)) ? 0 : 60 * u) + ((a.prize ? 0 : 50) + (b.prize ? 0 : 50)) * u; // rather two friends than a tree
        if (d < 230 * u && (!best || d < best.d)) best = { a, b, d };
      }
      if (best) meet(best.a, best.b, now);
    }
    // They fly at each other, swap their spells, and the two of them are the stars of what comes next
    function meet(a, b, now) {
      a.met = b.met = true; lastBig = now;
      const [ax, ay] = live(a), [bx, by_] = live(b), x = (ax + bx) / 2, y = (ay + by_) / 2, s = a.spells[0], q = b.spells.find((k) => k !== s) || a.spells.find((k) => k !== s) || s;
      root.dataset.met = `${s} ${q}`;
      a.busy = b.busy = true;
      a.el.style.zIndex = b.el.style.zIndex = 116;
      const go = (t, tx, ty) => { if (!calm) t.m.animate([{ transform: 'none' }, { transform: `translate(${-tx * .2}px, ${-ty * .2}px) scale(1.08, .92)`, offset: .4 }, { transform: `translate(${tx * .86}px, ${ty * .86}px) scale(1.06, .94)` }], { duration: 560, easing: 'ease-in', fill: 'forwards' }).id = 'meet'; };
      go(a, x - ax, y - ay); go(b, x - bx, y - by_);
      N(300, 0, .5, 'sine', .14, 900);
      api.after(calm ? 60 : 540, () => {
        N(90, 0, .3, 'sine', .3, 50); [523, 659, 784, 1047, 1319].forEach((f, i) => N(f, .04 + i * .05, .5, 'triangle', .1));
        M.buzz(35);
        [a, b].forEach((t) => { t.busy = false; t.m.getAnimations && t.m.getAnimations().forEach((k) => { if (k.id === 'meet') k.cancel(); }); });
        if (s !== q) { enchant(a, [s, q], 1); enchant(b, [q, s], 1); } else { a.until = b.until = now + LAST; }
        big(bigOf(s, q), a, b, [COLOR[s], COLOR[q]], [s, q]);
      });
    }
    // ---------- What happens in the whole wood: everything stops and dims, and in the middle, large, those two ----------
    const WHALE = box(220, 120, p('M168 66Q196 60 196 36Q186 30 180 40Q184 22 206 18Q222 26 214 44Q214 82 176 94Z', '#5b8fe8', ink, 5) + p('M10 66Q10 20 78 20Q150 20 182 66Q170 108 92 110Q14 108 10 66Z', '#6ea4f5', ink, 5) + p('M14 78Q50 92 100 86Q144 84 172 80Q152 107 92 107Q24 106 14 78Z', '#eaf4ff', 'none') + p('M34 92Q50 98 66 97M50 86Q66 92 84 90', 'none', '#a9c6ee', 4) + dot(46, 58, 6.4, ink) + dot(44, 55.6, 2.2, '#fff') + dot(36, 70, 7, '#ff9db0', 4.4) + p('M22 74Q30 82 42 80', 'none', ink, 4) + p('M96 84Q92 108 112 114Q122 98 114 84Z', '#5b8fe8', ink, 5) + p('M78 20Q76 4 62-2M82 20Q84 4 98-2', 'none', '#bfe9ff', 6));
    const lit_ = api.get('seen', []), seen = (Array.isArray(lit_) ? lit_ : []).filter((k, i, a) => LAMP[k] && a.indexOf(k) === i);
    let frozen = [];
    function big(kind, a, b, c, ids) {
      if (showing) return;
      showing = true; root.dataset.big = kind; root.classList.add('hush');
      bits.length = 0;
      frozen = calm || !root.getAnimations ? [] : root.getAnimations({ subtree: true }).filter((k) => k.playState === 'running' && k.effect.target && k.effect.target.closest('.po-t, .po-cloud, .po-front'));
      frozen.forEach((k) => k.pause());
      const box_ = document.createElement('div'), v = Math.min(VW / 360, VH / 300), ms = SHOW[kind].ms || 2700, X = VW / 2, Y = VH * .53;
      box_.className = 'po-x'; box_.style.cssText = 'inset:0'; bigs.appendChild(box_);
      const o = {
        v, X, Y, c, ids, ms,
        // something of the show, w wide, with its middle at (0, 0) of the stage: the frames say where
        put(html, w, frames, opts) { const el = document.createElement('div'); el.className = 'po-x'; el.style.cssText = `left:${-w / 2}px;top:0;width:${w}px`; el.innerHTML = html; box_.appendChild(el); const h = el.offsetHeight; el.style.top = `${-h / 2}px`; if (frames) o.go(el, frames, opts); return el; },
        go(el, frames, opts) { const a_ = el.animate ? el.animate(frames, { duration: ms, fill: 'both', easing: 'ease-in-out', ...(opts || {}) }) : null; if (a_ && calm) { a_.pause(); a_.currentTime = ((opts && opts.duration) || ms) * .5; } return a_; },
        // one of the two that met, w tall or wide
        star(t, w, frames, opts) {
          const k = t.h1 / t.w1, first = t.art.firstElementChild, prize = first.classList.contains('w-prize');
          return o.put(prize ? first.innerHTML : first.outerHTML + (t.face ? `<div class="po-face" style="${t.faceAt};scale:1">${FACE}</div>` : ''), k > 1 ? w / k : w, frames, opts);
        },
        a, b, every: (n, gap, fn) => { for (let i = 0; i < (calm ? 0 : n); i++) api.after(i * gap, () => fn(i)); },
      };
      SHOW[kind].run(o);
      api.after(calm ? 1700 : ms, () => {
        box_.animate && !calm ? box_.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }) : 0;
        const fresh = !seen.includes(kind);
        if (fresh) { seen.push(kind); api.set('seen', [...seen]); }
        api.after(calm ? 0 : fresh ? 60 : 200, () => {
          const end = () => { box_.remove(); showing = false; lastBig = performance.now(); root.classList.remove('hush'); frozen.forEach((k) => { if (k.playState === 'paused') k.play(); }); frozen = []; wake(); };
          if (fresh) shine(kind, X, Y, end); else end();
        });
      });
      wake();
    }
    const at_ = (x, y, a = 0, k = 1, ky = k) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a}deg) scale(${k}, ${ky})` });
    const many = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
    const SHOW = {
      // on the back of a whale that crosses the sky
      whale: { ms: 3300, run(o) {
        const w = Math.min(300 * o.v, VW * .86), way = (dx, dy, k = 1) => many(12, (q) => { const e_ = q < .5 ? .5 - 2 * (.5 - q) ** 2 * (1 - .34) - .17 * (1 - q * 2) : .5 + 2 * (q - .5) ** 2 * .66 + .17 * (q * 2 - 1); return at_(VW + w * .6 - e_ * (VW + w * 1.2) + dx, o.Y + (side ? 64 : 26) * o.v - Math.sin(q * 3.14) * 34 * o.v + dy, [7, -7][Math.round(q)] * Math.abs(q - .5) * 2, k); });
        o.star(o.b, 92 * o.v, way(w * .1, -w * .33), { easing: 'linear' }); o.star(o.a, 92 * o.v, way(-w * .2, -w * .32), { easing: 'linear' });
        o.put(WHALE, w, way(0, 0), { easing: 'linear' });
        [0, .7, 1.5].forEach((t, i) => N(180 + i * 40, t, .9, 'sine', .16, 420 - i * 60));
        o.every(34, 92, (i) => bit({ x: rnd(0, 1) * VW, y: VH + 10, vx: rnd(-30, 30) * u, vy: -rnd(150, 300) * u, life: 2, pic: i % 3 ? 'bubbles' : o.ids[i % 2], s: rnd(18, 40) * u }));
      } },
      // riding a comet, with a rain of them behind
      comets: { run(o) {
        const tail = box(300, 120, p('M70 24L296 4L170 46L290 60L170 76L296 116L70 98Z', '#ff9d3c', 'none') + p('M80 36L230 40L170 58L232 76L80 86Z', '#ffe45c', 'none') + e(66, 60, 56, '#fff3a8', 56, ink, 5) + at(star, 66, 60, 88));
        const way = (dx, dy, k) => [at_(VW * 1.35 + dx, o.Y - 190 * o.v + dy, -24, k), at_(o.X + 44 * o.v + dx, o.Y + dy, -24, k), at_(o.X - 14 * o.v + dx, o.Y + 14 * o.v + dy, -24, k), at_(-VW * .5 + dx, o.Y + 210 * o.v + dy, -24, k)].map((f, i) => ({ ...f, offset: [0, .26, .78, 1][i] }));
        o.put(tail, 270 * o.v, way(0, 0, 1)); o.star(o.b, 100 * o.v, way(34 * o.v, -62 * o.v, 1)); o.star(o.a, 100 * o.v, way(-58 * o.v, -26 * o.v, 1));
        o.every(24, 100, (i) => { bit({ x: rnd(.2, 1.4) * VW, y: rnd(-.1, .4) * VH, vx: -rnd(300, 460) * u, vy: rnd(190, 290) * u, life: 1.3, c: o.c[i % 2], trail: .3, pic: 'light', s: rnd(20, 36) * u, va: 4 }); if (i % 3 === 0) N(1900 - (i % 5) * 160, 0, .5, 'sine', .05, 700); });
      } },
      // no weight at all: they tumble round a planet
      weightless: { ms: 3000, run(o) {
        N(200, 0, 1.4, 'sine', .12, 700); N(700, 1.8, .7, 'sine', .12, 160);
        const planet = box(200, 140, e(100, 70, 54, '#ffb35c', 54, ink, 5) + p('M54 48Q100 64 146 46M50 82Q100 100 150 78', 'none', '#ffd89a', 8) + dot(78, 34, 7, '#e8944a') + dot(120, 104, 9, '#e8944a') + p('M47 62Q-14 96 14 112Q48 126 128 90T190 28Q176 14 148 42', 'none', ink, 15) + p('M47 62Q-14 96 14 112Q48 126 128 90T190 28Q176 14 148 42', 'none', '#ff7fb0', 8));
        o.put(planet, 210 * o.v, [at_(o.X, o.Y, -8, .1), { ...at_(o.X, o.Y, 0, 1.06), offset: .14 }, { ...at_(o.X, o.Y, 8, 1), offset: .9 }, at_(o.X, o.Y, 10, .1)]);
        [o.a, o.b].forEach((t, i) => o.star(t, 104 * o.v, many(16, (q) => { const a = q * 5.4 + i * 3.14 + .5; return at_(o.X + Math.cos(a) * 122 * o.v, o.Y + Math.sin(a) * 84 * o.v, q * 400 * (i ? -1 : 1), q === 0 || q === 1 ? .2 : 1); }), { easing: 'linear' }));
        o.every(26, 100, () => bit({ x: rnd(0, 1) * VW, y: VH * rnd(.2, 1), vy: -rnd(40, 100) * u, life: 1.8, pic: 'light', s: rnd(12, 28) * u, va: 1 }));
      } },
      // a whirlwind of flowers takes them round and round
      petals: { ms: 3000, run(o) {
        N(240, 0, 2.4, 'sine', .08, 620);
        const wide = (h) => (26 + 92 * h) * o.v, up = (h) => o.Y + (118 - 236 * h) * o.v;
        for (let i = 0; i < 30; i++) { const h = (i % 10) / 9, a0 = i * 2.1; o.put(svg(i % 5 ? flower : ICON[o.ids[i % 2]]), (24 + 16 * h) * o.v, many(20, (q) => { const a = a0 + q * 15; return at_(o.X + Math.cos(a) * wide(h), up(h) + Math.sin(a) * 15 * o.v, q * 700, q === 0 || q === 1 ? 0 : 1); }), { easing: 'linear', duration: o.ms - 200, delay: h * 180 }); }
        [o.a, o.b].forEach((t, i) => o.star(t, 104 * o.v, many(20, (q) => { const a = q * 13 + i * 3.14, h = .3 + Math.sin(q * 3.14) * .3; return at_(o.X + Math.cos(a) * 66 * o.v, up(h) + Math.sin(a) * 14 * o.v, Math.sin(a) * 18, q === 0 || q === 1 ? .2 : 1); }), { easing: 'linear' }));
      } },
      // a rainbow that is a slide
      arch: { ms: 3000, run(o) {
        const R = Math.min(VW * .39, 200 * o.v), cols = ['#ff5f6d', '#ffb33d', '#fff07a', '#6ede79', '#5f9dff', '#a27bff'], by0 = o.Y + 92 * o.v, H = Math.min(190 * o.v, by0 - lampLow - 60 * o.v);
        const el = o.put(`<svg viewBox="0 0 ${VW} ${VH}">${cols.map((k, i) => { const q = R - i * 13 * o.v, h = H - i * 13 * o.v; return `<path d="M${o.X - q} ${by0}A${q} ${h} 0 0 1 ${o.X + q} ${by0}" pathLength="1" fill="none" stroke="${k}" stroke-width="${14 * o.v}" stroke-dasharray="1.05"/>`; }).join('')}</svg>`, VW, null);
        el.style.cssText = `left:0;top:0;width:${VW}px`;
        el.querySelectorAll('path').forEach((q, i) => o.go(q, [{ strokeDashoffset: 1.05 }, { strokeDashoffset: 0, offset: .2 }, { strokeDashoffset: 0 }], { delay: i * 30 }));
        const ride = (d) => many(18, (q) => { const k = Math.max(0, Math.min(1, (q - .1 - d) / .72)), a = 3.14 * (1 - k * k * (3 - 2 * k)), out = 46 * o.v; return at_(o.X + Math.cos(a) * (R + out * .4), by0 - Math.sin(a) * (H + out) - 16 * o.v, (1.57 - a) * 38, q === 0 ? .2 : 1); });
        o.star(o.b, 98 * o.v, ride(.13), { easing: 'linear' }); o.star(o.a, 98 * o.v, ride(0), { easing: 'linear' });
        W.SCALE.forEach((f, i) => N(f, i * .1, .6, 'sine', .08)); o.every(22, 100, () => bit({ x: rnd(0, 1) * VW, y: VH * rnd(.2, .9), vy: -30 * u, life: 1, pic: 'light', s: rnd(12, 28) * u, va: 2 }));
      } },
      // inside one enormous bubble, until it pops
      bubbles: { ms: 3000, run(o) {
        const up = (q) => o.Y + (90 - 100 * Math.min(1, q * 1.4)) * o.v, k = (q) => (q < .16 ? .1 + q * 5.6 : 1), way = (dx, s_) => many(14, (q, i) => at_(o.X + dx * k(q) + Math.sin(q * 9) * 6 * o.v, up(q) + Math.cos(q * 11 + dx) * 9 * o.v, Math.sin(q * 8 + dx) * 14, k(q) * s_));
        [o.a, o.b].forEach((t, i) => o.star(t, 104 * o.v, way((i ? 1 : -1) * 48 * o.v, 1), { easing: 'linear' }));
        const el = o.put('<div class="po-bub" style="aspect-ratio:1;box-sizing:border-box"></div>', 250 * o.v, [...many(12, (q) => ({ ...at_(o.X + Math.sin(q * 9) * 6 * o.v, up(q), 0, k(q) * (1 + Math.sin(q * 20) * .03), k(q) * (1 - Math.sin(q * 20) * .03)), offset: q * .88 })), { ...at_(o.X, up(1), 0, 1.3), opacity: 0, offset: .93 }, { ...at_(o.X, up(1), 0, 1.3), opacity: 0 }], { easing: 'linear' });
        api.after(o.ms * .89, () => { if (!calm) N(900, 0, .12, 'sine', .2, 1900); for (let i = 0; i < (calm ? 0 : 26); i++) { const a = i / 26 * 6.283; bit({ x: o.X + Math.cos(a) * 118 * o.v, y: up(1) + Math.sin(a) * 118 * o.v, vx: Math.cos(a) * 150 * u, vy: Math.sin(a) * 150 * u, life: .6, pic: 'bubbles', s: rnd(14, 26) * u }); } });
        o.every(36, 66, (i) => { bit({ x: rnd(0, 1) * VW, y: VH + 20 * u, vx: rnd(-30, 30) * u, vy: -rnd(170, 330) * u, life: rnd(1.7, 2.6), pic: 'bubbles', s: rnd(20, 60) * u }); if (i % 6 === 0) N(rnd(400, 800), 0, .14, 'sine', .1, rnd(1200, 1900)); });
      } },
      // a wave with the two of them surfing on it
      flood: { ms: 3300, run(o) {
        const wave = (k, c) => `<svg viewBox="0 0 400 200" preserveAspectRatio="none" style="height:${VH * .7}px"><path d="M0 ${30 + k}Q25 ${k} 50 ${30 + k}T100 ${30 + k}T150 ${30 + k}T200 ${30 + k}T250 ${30 + k}T300 ${30 + k}T350 ${30 + k}T400 ${30 + k}V200H0Z" fill="${c}" stroke="#fff" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>`;
        const rise = (d, w) => many(12, (q) => at_(o.X + Math.sin(q * 6 + d) * w * o.v, o.Y + VH * .35 + 10 * o.v + (q < .18 ? 1 - q / .18 : q > .84 ? (q - .84) / .16 : 0) * VH * .75 + Math.sin(q * 12 + d) * 7 * o.v));
        o.put(wave(0, '#2f9fe0'), VW * 1.4, rise(0, 26), { easing: 'linear' });
        const board = box(140, 30, p('M4 14Q70-6 136 10Q120 30 66 28Q20 28 4 14Z', '#ffcb39', ink, 4.6) + p('M20 15Q70 6 118 13', 'none', '#ff5f6d', 5));
        [o.a, o.b].forEach((t, i) => { const surf = (dy) => many(14, (q) => at_(o.X + (i ? 74 : -74) * o.v + Math.sin(q * 7 + i) * 28 * o.v, o.Y + 14 * o.v + dy + (q < .2 ? 1 - q / .2 : q > .84 ? (q - .84) / .16 : 0) * VH * .72 + Math.sin(q * 12 + i * 1.6) * 15 * o.v, Math.cos(q * 12 + i) * 11)); o.star(t, 104 * o.v, surf(-52 * o.v), { easing: 'linear' }); o.put(board, 128 * o.v, surf(4 * o.v), { easing: 'linear' }); });
        o.put(wave(8, '#4db8f0'), VW * 1.4, many(12, (q) => at_(o.X - Math.sin(q * 6) * 26 * o.v, o.Y + VH * .35 + 44 * o.v + (q < .2 ? 1 - q / .2 : q > .84 ? (q - .84) / .16 : 0) * VH * .75)), { easing: 'linear' });
        const fish = svg(DEF.prizes[6].draw(2).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
        [0, 1, 2].forEach((i) => o.put(fish, 54 * o.v, many(10, (q) => at_(VW * (.12 + i * .34) + q * 60 * o.v, o.Y + 150 * o.v - Math.sin(q * 3.14) * 190 * o.v, -50 + q * 110)), { duration: 1000, delay: 700 + i * 520, easing: 'linear' }));
        [0, .7, 1.5, 2.3].forEach((t) => N(120, t, .9, 'sine', .16, 300)); N(600, 2.6, .8, 'sine', .1, 110);
      } },
      // a glass ball, beams of every colour, and the two of them dancing
      disco: { ms: 3500, run(o) {
        const cols = ['#ff5f9e', '#5fe0ff', '#fff05f', '#8dff7a', ...o.c], box_ = bigs.lastElementChild;
        cols.forEach((k, i) => { const el = document.createElement('div'); el.className = 'po-spot'; el.style.cssText = `left:${i * 17 - 14}%;background:linear-gradient(${k}a6, ${k}00 88%);clip-path:polygon(46% 0, 54% 0, 100% 100%, 0 100%)`; box_.appendChild(el); if (!calm) el.animate([{ transform: 'rotate(-24deg)' }, { transform: 'rotate(24deg)' }], { duration: 560 + i * 70, iterations: 9, direction: 'alternate', easing: 'ease-in-out' }); });
        o.put(svg(LAMP.disco), 116 * o.v, [at_(o.X, -80 * o.v), { ...at_(o.X, lampLow + 58 * o.v, 6), offset: .12 }, { ...at_(o.X, lampLow + 54 * o.v, -6), offset: .5 }, at_(o.X, lampLow + 58 * o.v, 6)]);
        [o.a, o.b].forEach((t, i) => { const x = o.X + (i ? 74 : -74) * o.v, y = o.Y + 62 * o.v; o.star(t, 142 * o.v, many(16, (q, n) => at_(x + [0, -16, 0, 16][n % 4] * o.v, y - (n % 2) * 26 * o.v, [0, -13, 0, 13][(n + i * 2) % 4], (n + i * 4) % 8 > 5 ? -1 : 1, 1 + (n % 2) * .05))); });
        if (!calm) for (let b = 0; b < 7; b++) { N(b % 2 ? 180 : 80, b * .44, .16, 'sine', .28, b % 2 ? 130 : 45); N(SCALE[[2, 4, 5, 4, 3, 5, 6, 7][b]], b * .44 + .22, .16, 'square', .035); }
      } },
      // fireworks over their heads
      fireworks: { ms: 3500, run(o) {
        [o.a, o.b].forEach((t, i) => { const x = o.X + (i ? 66 : -66) * o.v, y = VH - 74 * o.v; o.star(t, 118 * o.v, many(12, (q, n) => at_(x, y - (n % 2) * (n % 4 === 1 ? 44 : 24) * o.v, (n % 2) * (i ? -9 : 9), 1, n % 2 ? 1.08 : .92))); });
        o.every(7, 430, (i) => { const fx_ = VW * [.5, .24, .76, .5, .2, .8, .5][i], fy = Math.max(lampLow + 60 * u, VH * [.32, .3, .3, .42, .4, .4, .3][i]); N(300, 0, .26, 'sine', .07, 1400); bit({ x: fx_, y: VH * .8, vy: -(VH * .8 - fy) / .26, life: .26, c: '#fff6c8', s: 12 * u, trail: .08 }); api.after(260, () => { N(110, 0, .3, 'sine', .26, 45); for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283, far = [250, 180, 110][k % 3] * u; bit({ x: fx_, y: fy, vx: Math.cos(a) * far, vy: Math.sin(a) * far, g: 90 * u, life: rnd(.9, 1.3), c: [o.c[0], o.c[1], '#fff6c8'][k % 3], pic: k % 4 ? null : o.ids[(k >> 2) % 2], s: (k % 4 ? 11 : 30) * u, trail: k % 4 ? .1 : 0 }); } }); });
      } },
      // one grows as the other shrinks, and the other way round
      wave: { ms: 3000, run(o) {
        [o.a, o.b].forEach((t, i) => o.star(t, 100 * o.v, many(6, (q, n) => { const big_ = (n + i) % 2, k = n === 0 || n === 6 ? 1 : big_ ? 2.5 : .5; return at_(o.X + ((i ? 1 : -1) * (big_ ? 40 : 108)) * o.v, o.Y + 88 * o.v - 50 * k * o.v, big_ ? (i ? 5 : -5) : 0, k); }), { easing: 'cubic-bezier(.4, 1.5, .5, 1)' }));
        if (!calm) [0, 1, 2, 3, 4].forEach((i) => N(i % 2 ? 420 : 110, i * .5, .45, 'sine', .22, i % 2 ? 110 : 420));
        o.every(20, 120, (i) => bit({ x: o.X + rnd(-150, 150) * o.v, y: o.Y + rnd(-90, 110) * o.v, vy: -40 * u, life: 1, pic: o.ids[i % 2], s: rnd(16, 34) * u, va: 2 }));
      } },
      // they jump so high that the ground cracks
      quake: { ms: 3000, run(o) {
        const y0 = o.Y + 88 * o.v; o.put(box(320, 70, p('M6 30L50 22L84 40L128 20L160 44L198 18L236 40L274 24L314 32L270 44L232 58L196 38L160 66L126 40L84 58L46 38Z', '#ff8a2a', '#fff3c4', 5) + p('M52 32L86 48L127 30L160 55L197 28L234 49L272 34', 'none', '#ffe45c', 7)), 320 * o.v, [{ ...at_(o.X, y0 + 8 * o.v, 0, 0), offset: 0 }, { ...at_(o.X, y0 + 8 * o.v, 0, 0), offset: .24 }, { ...at_(o.X, y0 + 8 * o.v, 0, .5, .8), offset: .27 }, { ...at_(o.X, y0 + 8 * o.v, 0, .5, .8), offset: .5 }, { ...at_(o.X, y0 + 8 * o.v, 0, .8, 1), offset: .53 }, { ...at_(o.X, y0 + 8 * o.v, 0, .8, 1), offset: .76 }, { ...at_(o.X, y0 + 8 * o.v, 0, 1.08, 1.2), offset: .79 }, at_(o.X, y0 + 8 * o.v, 0, 1.08, 1.2)], { easing: 'linear' });
        [o.a, o.b].forEach((t, i) => { const x = o.X + (i ? 66 : -66) * o.v, y = y0 - 62 * o.v, f = []; [0, .26, .52].forEach((k, n) => f.push({ ...at_(x, y + 6 * o.v, 0, 1.14, .82), offset: k }, { ...at_(x, y - Math.min([100, 130, 165][n] * o.v, y - lampLow - 40 * o.v), i ? 14 : -14, .94, 1.1), offset: k + .13 })); f.push({ ...at_(x, y + 8 * o.v, 0, 1.24, .7), offset: .78 }, { ...at_(x, y, 0, 1), offset: .86 }, at_(x, y)); o.star(t, 124 * o.v, f); });
        [.26, .52, .78].forEach((k, n) => api.after(o.ms * k, () => { N(74 - n * 8, 0, .4, 'sine', .36, 34); if (calm) return; M.buzz(20); root.animate(Array.from({ length: 10 }, (_, i) => ({ transform: i % 9 ? `translate(${(i % 2 ? 1 : -1) * (3 + n)}px, ${(i % 3 ? 1 : -1) * (3 + n)}px) scale(1.03)` : 'none' })), 420); for (let i = 0; i < 16; i++) bit({ x: o.X + rnd(-130, 130) * o.v, y: y0, vx: rnd(-160, 160) * u, vy: rnd(-330, -120) * u, g: 700 * u, life: .8, c: ['#a8683c', '#7a4a28', '#ffb35c'][i % 3], s: rnd(9, 20) * u }); }));
      } },
      // the two of them sing, and the notes fill the sky
      choir: { ms: 4100, run(o) {
        const song = [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0], S = [523, 587, 659, 698, 784, 880];
        song.forEach((n, i) => { if (n < 0) return; N(S[n], i * .26, .3, 'triangle', .15); N(S[n] / 2, i * .26, .3, 'sine', .1); });
        const y1 = Math.max(lampLow + 44 * o.v, o.Y - 112 * o.v), sheet = o.put(`<svg viewBox="0 0 360 90">${each(5, (i) => p(`M0 ${20 + i * 11}Q90 ${-4 + i * 11} 180 ${20 + i * 11}T360 ${20 + i * 11}`, 'none', '#ffffffb8', 3))}</svg>`, VW, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1 }]);
        sheet.style.cssText = `left:0;top:${y1 - 45 * o.v}px;width:${VW}px`;
        song.forEach((n, i) => { if (n < 0) return; const x = VW * (.08 + .84 * i / 14), y = y1 - (n - 2.4) * 11 * o.v + Math.sin(i / 14 * 12.6) * -7 * o.v; o.put(svg(ICON.sing), 40 * o.v, [{ ...at_(o.X, o.Y + 10 * o.v, 0, 0), offset: 0 }, { ...at_(x, y, 12, 1.4), offset: .4 }, at_(x, y, -6, 1)], { duration: 620, delay: i * 260 }); });
        [o.a, o.b].forEach((t, i) => o.star(t, 142 * o.v, many(15, (q, n) => at_(o.X + (i ? 74 : -74) * o.v, o.Y + 64 * o.v - (n % 2) * 10 * o.v, (n % 2 ? 8 : -8) * (i ? -1 : 1), n % 2 ? .95 : 1.04, n % 2 ? 1.08 : .95))));
      } },
    };

    // ---------- The garland: a lamp for each big thing she has seen, in the order she found them. A tap and it happens again ----------
    let lampLow = 60;
    const lampAt = (i) => { const w = VW - 40 * u; return [20 * u + w * i / 11, side ? (i % 2 ? 32 : 19) * u : (i % 2 ? 51 : 21) * u]; };
    const PAIR = { whale: ['dash', 'bubbles'], comets: ['dash', 'light'], weightless: ['float', 'grow'], petals: ['dash', 'bloom'], arch: ['rain', 'rainbow'], bubbles: ['bubbles', 'tiny'], flood: ['rain', 'bubbles'], disco: ['light', 'rainbow'], fireworks: ['light', 'bloom'], wave: ['grow', 'tiny'], quake: ['grow', 'bounce'], choir: ['sing', 'spin'] };
    function garland() {
      lampLow = (side ? 47 : 68) * u;
      root.querySelectorAll('.po-line, .po-lamp').forEach((x) => x.remove());
      const line = document.createElement('div'), y0 = 5 * u, sag = (x) => y0 + Math.sin(((x / VW * 3) % 1) * 3.14) * 9 * u, feast = light.feast, BULB = ['#ffd23f', '#ff7f9f', '#7fd8f0', '#8bd450'];
      const wire = many(36, (q) => `${(q * VW).toFixed(1)} ${sag(q * VW).toFixed(1)}`).join('L');
      line.className = 'po-line';
      line.innerHTML = `<svg width="${VW}" height="${lampLow}" viewBox="0 0 ${VW} ${lampLow}"><g fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"><path d="M${wire}"/>${each(12, (i) => { const [x, y] = lampAt(i); return `<path d="M${x} ${sag(x)}V${y - (i < seen.length ? 14 : 6) * u}"/>`; })}</g>`
        + (feast ? each(11, (i) => { const x = (lampAt(i)[0] + lampAt(i + 1)[0]) / 2, y = sag(x), c = BULB[i % 4]; return feast.lights ? `<circle cx="${x}" cy="${y + 4}" r="${4 * u}" fill="${c}" stroke="${ink}" stroke-width="2"/>` : `<path d="M${x - 7 * u} ${y}h${14 * u}v${14 * u}l${-7 * u} ${-4 * u}l${-7 * u} ${4 * u}z" fill="${c}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`; }) : '')
        + each(12, (i) => { if (i < seen.length) return ''; const [x, y] = lampAt(i); return `<circle cx="${x}" cy="${y}" r="${7 * u}" fill="#dfe8f5" fill-opacity=".8" stroke="${ink}" stroke-width="2.6"/><path d="M${x - 3 * u} ${y - 2 * u}q${u} ${-3 * u} ${4 * u} ${-2.4 * u}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`; }) + '</svg>';
      root.appendChild(line);
      seen.slice(0, 12).forEach((kind, i) => {
        const b = document.createElement('button'), [x, y] = lampAt(i), d = (side ? 34 : 37) * u, hit = Math.max(44, d);
        b.className = 'po-lamp'; b.type = 'button'; b.dataset.lamp = kind; b.setAttribute('aria-label', 'again');
        b.style.cssText = `left:${x}px;top:${y}px;width:${hit}px;height:${hit}px`;
        b.innerHTML = `<i style="width:${d}px;height:${d}px">${svg(LAMP[kind])}</i>`;
        b.onclick = () => { if (b.dataset.moved || showing) return; const [s_, q] = PAIR[kind], all = friends().filter((t) => !t.busy), one = pick(all.length ? all : [by.xiruca]), two = pick(all.filter((t) => t !== one).concat(all.length > 1 ? [] : [by.pot])); M.sounds && M.sounds.pop && M.sounds.pop(); big(kind, one, two, [COLOR[s_], COLOR[q]], [s_, q]); };
        root.appendChild(b);
      });
    }
    // A new one: its picture leaves the middle and lights the next lamp
    function shine(kind, x, y, end) {
      const i = Math.min(11, seen.indexOf(kind)), [lx, ly] = lampAt(i), done = () => { garland(); const b = root.querySelector(`[data-lamp="${kind}"]`); if (b && !calm) b.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.7)' }, { transform: 'none' }], 520); [784, 988, 1175, 1568].forEach((f, k) => N(f, k * .07, .4, 'sine', .1)); burst(lx, ly + 6 * u, ['light'], calm ? 2 : 12, 130); end(); };
      if (calm) { done(); return; }
      const el = document.createElement('div'), d = 96 * u; el.className = 'po-x'; el.style.cssText = `width:${d}px;left:${-d / 2}px;top:${-d / 2}px`; el.innerHTML = `<div class="po-lamp" style="position:static;translate:none"><i style="width:${d}px;height:${d}px">${svg(LAMP[kind])}</i></div>`; bigs.appendChild(el);
      el.animate([at_(x, y, 0, .3), { ...at_(x, y, 0, 1.25), offset: .3 }, { ...at_(x, y, 0, 1), offset: .5 }, at_(lx, ly, 360, .38)], { duration: 980, easing: 'ease-in-out', fill: 'forwards' });
      N(600, .4, .5, 'sine', .1, 1500);
      api.after(980, () => { el.remove(); done(); });
    }

    // ---------- Every picture: the cloud with its weight, its rain, and what is flying ----------
    let frame = 0, then = 0, beat = 0, beatAt = 0, meetAt = 0;
    function wake() { if (!frame && !dead) { then = performance.now(); frame = requestAnimationFrame(tick); } }
    function tick(now) {
      if (dead) return;                                              // frame stays taken until the end: wake() must never start a second loop
      const dt = clamp((now - then) / 1000, .001, .034); then = now;
      // the finger pulls it like something heavy on a spring: it comes late, leans and swings
      const pull = cloud.tx != null, [rx, ry] = pull ? [cloud.tx, cloud.ty] : restAt(), idle = !finger && now - cloud.idle > 9000, tx = pull && !idle ? rx : restAt()[0] + Math.sin(now / 2600) * 26 * u, ty = pull && !idle ? ry : restAt()[1] + Math.sin(now / 1500) * 6 * u;
      if (calm) { cloud.x = tx; cloud.y = ty; cloud.vx = cloud.vy = 0; } else {
        const k = finger ? 95 : 26, d = finger ? 13 : 7;
        cloud.vx += ((tx - cloud.x) * k - cloud.vx * d) * dt; cloud.vy += ((ty - cloud.y) * k - cloud.vy * d) * dt;
        cloud.x += cloud.vx * dt; cloud.y += cloud.vy * dt;
      }
      if (showing) { cloud.x -= cloud.vx * dt; cloud.y -= cloud.vy * dt; cloud.vx = cloud.vy = 0; }
      const v = clamp(cloud.vx / u, -700, 700), q = Math.min(.2, Math.hypot(cloud.vx, cloud.vy) / u / 3600), hh = cloud.w * .65;
      cloudEl.style.transform = `translate(${(cloud.x - cloud.w / 2).toFixed(1)}px, ${(cloud.y - hh / 2).toFixed(1)}px) rotate(${(v * .028).toFixed(1)}deg) scale(${(1 + q).toFixed(3)}, ${(1 - q).toFixed(3)})`;
      const raining = showing ? false : finger ? finger.moved || now - finger.t > 180 : now < cloud.rain;
      cloudEl.classList.toggle('raining', raining);
      if (raining) {
        cloud.wait = (cloud.wait || 0) + dt * (cloud.lv > 1 ? 58 : 42) * (calm ? .4 : 1);
        while (cloud.wait > 1) {
          cloud.wait--; cloud.n = (cloud.n || 0) + 1;
          const [a, b] = colors(), two = cloud.n % 2, id = cloud.spells.length ? cloud.spells[two && cloud.spells.length > 1 ? 1 : 0] : 'rain', y0 = cloud.y + hh * .36, aim = Math.max(y0 + 14 * u, (cloud.aim == null ? cloud.y + 96 * u : cloud.aim) + rnd(-26, 40) * u);
          bit({ drop: 1, id, x: cloud.x + rnd(-.38, .38) * cloud.w, y: y0, to: aim, vx: cloud.vx * .3 + rnd(-14, 14) * u, vy: rnd(200, 300) * u, g: 1100 * u, life: 9, c: two ? a : b, pic: cloud.n % 3 ? null : id, s: (cloud.n % 3 ? rnd(8, 12) : 22) * u, va: rnd(-4, 4) });
          if (cloud.n % 7 === 0) soft(rnd(1100, 1900), 0, .05, 'sine', .03, 700);
          if (cloud.lv === 3 && cloud.n % 2) bit({ x: cloud.x + rnd(-.5, .5) * cloud.w, y: cloud.y + rnd(-.3, .3) * hh, vx: -cloud.vx * .12, vy: 26 * u, life: rnd(.6, 1.2), pic: 'light', s: rnd(9, 20) * u, va: 3 });
        }
      }
      const on = lively();
      if (showing) on.forEach((t) => { t.until += dt * 1000; t.born += dt * 1000; }); else if (now - beatAt > 480) { beatAt = now; beat++; on.forEach((t, i) => { if (!calm && (t.spells.includes('sing') || (beat + i) % 2 === 0)) t.ticks.forEach((f) => f && f(beat + i)); }); }
      if (!showing) on.forEach((t) => { if (now > t.until && !t.busy) wearOff(t); });
      if (now - meetAt > 380) { meetAt = now; box0 = stage.getBoundingClientRect(); if (on.length > 1) meetings(now); }
      paintBits(dt);
      const busy = finger || raining || on.length || bits.length || marks.length || marked || (!calm && !document.hidden);
      frame = busy && !document.hidden ? requestAnimationFrame(tick) : 0;
    }
    const awake = () => { if (!document.hidden) wake(); };
    document.addEventListener('visibilitychange', awake);

    // ---------- One finger: a drag is the cloud's, wherever it begins; a tap is for whoever is there ----------
    let finger = null, tip = null, tipN = 0;
    const where = (ev) => { box0 = stage.getBoundingClientRect(); return [ev.clientX - box0.left, ev.clientY - box0.top]; };
    const lead = (x, y) => { cloud.tx = clamp(x, 0, VW); cloud.ty = clamp(y - 74 * u, 28 * u, VH); cloud.aim = y; cloud.idle = performance.now(); wake(); };
    root.addEventListener('pointerdown', (ev) => {
      if (finger) return;
      const [x, y] = where(ev), b = ev.target.closest && ev.target.closest('button');
      if (b) delete b.dataset.moved;
      finger = { id: ev.pointerId, x, y, b, t: performance.now() };
      if (b) finger.t = Infinity; else lead(x, y);                    // a friend under the finger: wait and see if it is a drag
    });
    root.addEventListener('pointermove', (ev) => {
      if (!finger || finger.id !== ev.pointerId) return;
      const [x, y] = where(ev);
      if (!finger.moved && Math.hypot(x - finger.x, y - finger.y) > 10) {
        finger.moved = true; told();
        if (finger.b) finger.b.dataset.moved = '1';
        try { root.setPointerCapture(ev.pointerId); } catch (err) { /* a finger already gone */ }
      }
      if (finger.moved) lead(x, y);
    });
    const lift = (ev) => {
      if (!finger || finger.id !== ev.pointerId) return;
      const f = finger; finger = null;
      if (f.moved) { cloud.rain = performance.now() + 260; if (f.b) setTimeout(() => { delete f.b.dataset.moved; }, 60); } else if (!f.b && ev.type !== 'pointercancel') { // a tap on the wood: the cloud goes there and rains
        const [x, y] = where(ev), t = under(x, y);
        lead(x, t ? clamp(y, t.y - t.h1 * .8, t.y) : y); cloud.rain = performance.now() + (calm ? 700 : 1250); told();
        if (t && !calm) t.m.animate([{ transform: 'none' }, { transform: `translateY(${-12 * u}px)` }, { transform: 'scale(1.08, .9)' }, { transform: 'none' }], 320);
        soft(SCALE[(t ? t.n : 0) % 8], 0, .16, 'triangle', .14);
      }
      cloud.idle = performance.now(); wake();
    };
    root.addEventListener('pointerup', lift);
    root.addEventListener('pointercancel', lift);
    root.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && b.dataset.moved) { ev.stopPropagation(); ev.preventDefault(); } }, true);

    // The first time, a finger shows how the cloud is taken for a walk
    function told() { if (tip) { tip.remove(); tip = null; } if (tipN < 9) { tipN = 9; api.set('did', 1); } }
    function hint() {
      if (tipN || api.get('did', 0) || M.world.ahead()) return; // the clouds of the island go first
      tipN = 1;
      tip = document.createElement('div'); tip.className = 'po-finger'; tip.textContent = '👆'; tip.setAttribute('aria-hidden', 'true');
      root.appendChild(tip); api.say(cloud.spells.length || !DEF.prizes.some((x) => has(x.id)) ? T.drag : T.tap);
      const o = by.oak, [a, b] = restAt(), x = o.x, y = o.y - o.h1 * .5;
      if (calm) { tip.style.left = `${x}px`; tip.style.top = `${y}px`; } else tip.animate([{ transform: `translate(${a}px, ${b + 20 * u}px) scale(1.2)`, opacity: 0 }, { transform: `translate(${a}px, ${b + 20 * u}px)`, opacity: 1, offset: .16 }, { transform: `translate(${x}px, ${y}px)`, offset: .66 }, { transform: `translate(${x}px, ${y}px)`, opacity: 1, offset: .86 }, { transform: `translate(${x}px, ${y}px)`, opacity: 0 }], { duration: 2400, iterations: Infinity });
    }

    // The cloud that waits for her: the last one she made, or that of the first friend she has, or only water
    const old = api.get('smoke', []), own = DEF.prizes.filter((x) => has(x.id));
    const start = (Array.isArray(old) ? old : []).filter((s) => SPELL[s] && (has(WHO[s]) || bottles.some((b) => b.trick === s || b.trick2 === s)));
    cloud.spells = start.length ? start.slice(-2) : own.length ? [own[own.length - 1].spell] : [];
    cloud.lv = Math.max(1, ...cloud.spells.map((s) => api.levels[WHO[s]] || 1));
    cloud.idle = performance.now();
    const first = friends().sort(() => Math.random() - .5);
    for (let i = guests(), n = 0; n < first.length; i++) { if (i >= 5) break; if (i === 4 && bottles.length) continue; first[n++].slot = i; }
    layout(); drawCloud();
    api.every(5200, change);
    api.after(1500, hint);
    const ro = window.ResizeObserver && new ResizeObserver(() => { if (stage.clientWidth !== VW || stage.clientHeight !== VH) layout(); });
    if (ro) ro.observe(stage);
    return {
      // It comes, and as soon as it has landed it jumps into the cauldron to show the cloud it brings
      arrive(id) {
        const t = by[id];
        undress(t); api.paint(t.prize);
        const f = slotFor(); if (f != null) { t.slot = f; t.since = performance.now(); place(t); }
        api.after(calm ? 300 : 3000, () => { if (!t.busy && !finger) brew(id); });
        return t.prize;
      },
      destroy() { dead = true; if (ro) ro.disconnect(); if (frame) cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', awake); },
    };
  }
  W.mount('potions', mount);
})();
