// The land of the island, as data: regions, hills, fields, walls, what grows and who lives where. No drawing and no sums here:
// shape.js works out the rest (the coast, the heights, the flat ground under each house, the paths, the rails).
//
// Units: 1 = about a child's step. x grows to the east, z to the south (towards her), y up.
//
// THE ISLAND IS MALLORCA, north up. Its coast is the real one (Natural Earth 1:10m, public domain), 154 points brought down to 85:
// x = (km east of 2.35° E − 48) × 1.5, z = (km south of 39.97° N − 43) × 2.05; where(lon, lat) in shape.js says it. A few places are bigger
// than they are, or nearer, to be recognised and to have room: docs/WORLD.md, "The land is Mallorca".
//
// TO ADD A REGION: one more entry in REGIONS. Only id, name, at, land and plots are needed.
//   id, name    the sign. shelf: the hub's shelf whose games live here (without it, a place with no houses of games)
//   at          its middle, where the camera goes · view: how much is seen from there, across an upright phone · north: how much farther
//               north it looks on an upright phone, when what is to be seen first is there (Palma: la Seu, over the bay)
//   sign        [x, z] where its name is from high up: over the sea beside it whenever it can be, so that the land is seen
//   land        [[x, z, radius]…] the ground that is its own inside the coast (COAST, below): its colour, and what grows all over it
//   islets      [[x, z, radius]…] ground of its own out at sea: circles that melt together
//   lakes, ponds [[x, z, radius]…] water inside: the pink one of the salt, and plain water
//   hills       [{ at, r, h, kind }] kind: 'peak' | 'dome' | 'terraces' | 'soft' (never rock)
//   plots       [[x, z]…] where the games' houses stand: the place in the list is the game's plot number in games.js, so a plot
//               is NEVER moved nor taken out once a game has it; new ones go at the end. Only the games that have joined, and the
//               next one or two, are seen: the others are meadow until their day
//               Laid like bricks, so that every house, its prizes and its name have room when all the games have moved in: rows 11 apart
//               (z), houses 16.5 apart in a row (x), one row shifted by half a house from the next, and none on the rails or a path
//   road        the region it is joined to by a path (none: an islet)
//   tint        the colour of its ground, by season (base: the others)
//   grow        [{ piece, n, gap, at: [x, z, r], high, shore }] what is scattered: all over the region, or in one patch (at)
//   walls       [[[x, z]…]…] dry stone · fields: [[x, z, wide, deep, turn]…] ploughed ground
//   things      [[piece, x, z, { …options }]…] placed by hand
//   animals     [{ piece, n, at, roam, wade }] · folk: [{ who, at, roam | path, … }] the villagers (crowd.js), drawn in folk.js
window.Land = (() => {
  const L = (ca, es, en) => ({ ca, es, en });

  const REGIONS = [
    { id: 'poble', shelf: 'make', name: L('Palma', 'Palma', 'Palma'), at: [-20, 8], sign: [-38, 24], view: 50, north: 8,
      land: [[-20, -2, 13], [-42, -2, 9], [-50, 14, 13], [-10, 14, 12], [2, 14, 9], [18, 14, 7], [-9, 28, 11]], plots: [[-52.4, 12.6], [-44.6, 1.2], [18.4, 11.8], [-13.2, 33], [-13.6, 11.8], [-4.8, 22.6], [-3, 43.6]],
      square: [-18.6, -2.2, 5.8],
      tint: { base: '#9bd873', summer: '#c3d97c', autumn: '#a9cf72' },
      things: [
        ['casa', -18.6, -11], ['fountain', -18.6, -1.6], ['house3', -11.4, -4.6], ['house1', -25.2, -6.4],
        ['lamp', -23.6, -5.6], ['lamp', -13.8, -7.4], ['lamp', -23.2, 1.4], ['lamp', -13.8, 2.6], ['bench', -17.2, 4.4], ['stall1', -22.8, -0.8], ['stall2', -14, -0.8],
        ['cypress', -24.6, -12.6], ['cypress', -23.4, -13.4], ['palm', -37.4, 3.6], ['palm', -25.6, 4.4], ['palm', -23.8, 7.6], ['llaut', -30.6, 11.6, { sea: true }], ['sail', -39, 23, { sea: true, flip: true }],
      ],
      grow: [{ piece: 'orange', n: 9, gap: 2.6, at: [10.2, 13.4, 4] }, { piece: 'daisies', n: 24, gap: 1.2, at: [-10.4, 27, 3] }, { piece: 'bush', n: 7, gap: 3 }, { piece: 'lavender', n: 14, gap: 1.2, at: [-52, 3, 3.4] }, { piece: 'olive', n: 9, gap: 3 }, { piece: 'pine', n: 9, gap: 2.4, at: [-51, 20, 5] }, { piece: 'tuft', n: 60, gap: 1 }],
      animals: [{ piece: 'cat', n: 2, at: [-18, 1], roam: 4.5 }, { piece: 'hen', n: 3, at: [10.4, 17.4], roam: 2.4 }],
      folk: [{ who: 'baker', at: [-21.6, 0.8] }, { who: 'potter', at: [-13.4, 0.8] }, { who: 'granny', at: [-15.6, 4] }, { who: 'piper', at: [-19, 2] }, { who: 'post', path: true }, { who: 'orangelady', at: [10.4, 12], roam: 1.6 }] },

    { id: 'pla', shelf: 'maths', name: L('Es Pla', 'Es Pla', 'Es Pla'), at: [13, -10], sign: [21, 9], view: 50,
      land: [[-4, -20, 11], [10, -22, 12], [18, -10, 13], [32, -9, 8], [10, 0, 10], [26, 1, 7]], hills: [{ at: [17.8, -26], r: 8, h: 1.6, kind: 'dome' }],
      plots: [[18.4, -10.6], [7.8, -25], [1.2, -14], [-8.6, -25], [34.8, -10.6], [25.6, 0.8], [9.2, 0.6]],
      tint: { base: '#b5dd70', spring: '#a9dc74', summer: '#ecd273', blossom: '#a5dc72', autumn: '#c9d272' },
      fields: [[10, -7.4, 6, 4, 0.1]],
      things: [['mill', 26, -14.6], ['mill', -8.4, -14.6], ['pump', 0.4, -4.6], ['hay', 17.4, 3.4], ['trough', 10.6, -14.6], ['lamp', 14.4, -21.6], ['lamp', 21.6, -21.4], ['lamp', 17.4, -3]],
      walls: [[[-4, -7.4], [0.4, -8]], [[24, -5], [29, -5.6]], [[14, -17], [18.6, -17.4]]],
      grow: [{ piece: 'almond', n: 14, gap: 2.6, at: [9.8, -13, 5] }, { piece: 'almond', n: 9, gap: 2.6, at: [26.6, -9, 4] }, { piece: 'sunflower', n: 30, gap: 0.95, at: [17.4, 0, 3.6] }, { piece: 'poppies', n: 30, gap: 1.1, at: [-0.4, -4, 4] }, { piece: 'cactus', n: 4, gap: 5 }, { piece: 'olive', n: 6, gap: 3 }, { piece: 'tuft', n: 50, gap: 1 }],
      animals: [{ piece: 'sheep', n: 5, at: [10, -9.6], roam: 3 }, { piece: 'sheep2', n: 1, at: [11, -9], roam: 3 }, { piece: 'donkey', n: 1, at: [21.6, -23.4], roam: 1 }],
      folk: [{ who: 'miller', at: [15, -22.6], roam: 1.2 }, { who: 'kite', at: [26, -5.4], roam: 1.6 }, { who: 'kite2', at: [28.6, -5], roam: 1.4 }] },

    { id: 'serra', shelf: 'language', name: L('Serra de Tramuntana', 'Sierra de Tramuntana', 'Tramuntana Mountains'), at: [-26, -30], sign: [-50, -54], view: 56,
      land: [[-62, -4, 10], [-50, -16, 11], [-36, -22, 11], [-24, -36, 13], [-12, -48, 14], [2, -56, 14], [14, -68, 12]],
      hills: [...[[-65, -7, 7, 8], [-59.6, -10.8, 7.6, 10.5], [-54, -15.4, 8.4, 13], [-50, -21.4, 7.4, 10], [-46.4, -24.4, 8, 12], [-41, -28.6, 7.4, 11], [-36.4, -34.4, 8.6, 14], [-31.8, -38.8, 7.2, 11], [-27.6, -45, 7.6, 12], [-23.6, -49.4, 8, 14], [-14, -55, 13, 25], [-5, -64, 9, 15], [2, -69, 10, 17], [9.6, -72.6, 8.6, 13], [16.6, -75, 7.4, 9.5]].map(([x, z, r, h]) => ({ at: [x, z], r, h, kind: 'peak' })), { at: [-12, -46], r: 20, h: 5.5, kind: 'terraces' }, { at: [-44, -15], r: 15, h: 3.6, kind: 'terraces' }],
      plots: [[-62, 0.4], [-29.4, -17.6], [-40.6, -12.4], [-37.4, -29], [-15.4, -38.2], [18.8, -63.2], [0.8, -43.2]],
      tint: { base: '#92cf7c', summer: '#bcc97a', autumn: '#b4c56c' },
      things: [['cypress', -42.6, -17], ['cypress', -41, -16.4], ['house1', -54.6, -8], ['house2', -50.6, -6], ['house2', -10, -47.6], ['well', 9.6, -48.6], ['trough', -24.4, -17.4], ['lamp', -52.6, -4], ['lamp', -7.2, -45], ['lamp', 9, -52]],
      walls: [[[-60, -8.6], [-55, -9]], [[-29, -20], [-24.4, -19.4]], [[8.6, -45], [12.6, -48]]],
      grow: [{ piece: 'olive', n: 30, gap: 2.8 }, { piece: 'chestnut', n: 9, gap: 2.8, at: [12, -52, 6] }, { piece: 'vine', n: 20, gap: 1.3, at: [-25.4, -17, 4] }, { piece: 'pine2', n: 24, gap: 2.4, high: true }, { piece: 'rock', n: 11, gap: 4 }, { piece: 'lavender', n: 16, gap: 1.2, at: [-8, -33, 3.4] }, { piece: 'orange', n: 6, gap: 2.4, at: [-30, -39, 4] }, { piece: 'tuft', n: 40, gap: 1 }],
      animals: [{ piece: 'goat', n: 4, at: [6, -52.4], roam: 3.6 }],
      folk: [{ who: 'shepherd', at: [9.6, -54.4], roam: 1.2 }, { who: 'vintner', at: [-24, -15.4], roam: 1.2 }] },

    { id: 'far', name: L('Cap de Formentor', 'Cabo de Formentor', 'Cape Formentor'), at: [36, -80], sign: [66, -92], view: 40, road: 'serra',
      land: [[27, -77, 6], [34, -82, 6], [41, -86.6, 6]], hills: [{ at: [23, -77], r: 6.4, h: 7, kind: 'peak' }, { at: [40.6, -86], r: 8, h: 3.6, kind: 'dome' }],
      plots: [], ends: [39.6, -84], tint: { base: '#a9d67c', summer: '#d6cf84', autumn: '#b9cf7c' },
      things: [['lighthouse', 41.4, -86.2], ['bench', 37.4, -82.4], ['rock', 44, -84.4], ['rock', 36, -86.6], ['buoy', 53, -80, { sea: true }], ['buoy', 25, -88, { sea: true }]],
      grow: [{ piece: 'rock', n: 5, gap: 3 }, { piece: 'lavender', n: 20, gap: 1.1, at: [31, -80, 4] }, { piece: 'daisies', n: 14, gap: 1.4, at: [36, -84, 4] }, { piece: 'pine', n: 6, gap: 2.4, at: [27, -76, 4] }, { piece: 'tuft', n: 24, gap: 1 }],
      animals: [{ piece: 'rabbit', n: 3, at: [32, -80], roam: 3 }],
      folk: [{ who: 'keeper', at: [38.6, -83.4] }] },

    { id: 'pinar', shelf: 'world', name: L('Llevant', 'Llevant', 'Llevant'), at: [46, -24], sign: [66, -62], view: 50,
      land: [[34, -64, 8], [27, -57, 6], [22, -46, 9], [33, -34, 9], [48, -30, 12], [62, -30, 12], [58, -15, 11], [44, -20, 9], [29, -22, 7]], ponds: [[24, -51.4, 3.6], [22.4, -47.6, 3]], hills: [{ at: [37, -65], r: 6, h: 5, kind: 'dome' }, { at: [63, -36], r: 9, h: 5, kind: 'dome' }],
      plots: [[17.4, -42.8], [34.4, -34.6], [27.8, -21.8], [51.2, -10.8], [53, -33.2], [44.6, -22], [61.6, -22]],
      tint: { base: '#79c16a', summer: '#92c26c', autumn: '#92bd62' },
      things: [['bonfire', 43.6, -31.4], ['bench', 41.6, -29.6], ['lamp', 43.4, -12.4], ['lamp', 25.4, -30.6]],
      grow: [{ piece: 'reeds', n: 22, gap: 1.3, shore: true }, { piece: 'pine', n: 14, gap: 2.2, at: [62, -34, 7] }, { piece: 'pine', n: 12, gap: 2.2, at: [44, -33, 5] }, { piece: 'pine', n: 10, gap: 2.2, at: [59, -13, 5] }, { piece: 'pine', n: 9, gap: 2.2, at: [36, -65, 6] }, { piece: 'pine', n: 9, gap: 2.2, at: [36, -26, 5] }, { piece: 'pine2', n: 16, gap: 2.4 }, { piece: 'mushrooms', n: 24, gap: 1.4 }, { piece: 'bush', n: 9, gap: 2.4 }, { piece: 'rock', n: 5, gap: 4 }, { piece: 'violets', n: 26, gap: 1.1, at: [44, -14, 3.6] }, { piece: 'tuft', n: 46, gap: 1 }],
      animals: [{ piece: 'squirrel', n: 3, at: [62, -33], roam: 5 }, { piece: 'rabbit', n: 2, at: [44, -14], roam: 3 }],
      folk: [{ who: 'forester', path: true, pace: 1.1 }] },

    { id: 'cala', shelf: 'english', name: L('Cales de Santanyí', 'Calas de Santanyí', 'Santanyí coves'), at: [38, 28], sign: [66, 12], view: 50,
      land: [[46, 3, 8], [54, 7, 7], [42, 16, 11], [30, 22, 8], [38, 34, 11], [36, 48, 9], [20, 58, 8], [21, 67, 5]],
      plots: [[41.2, 23], [44, 0.6], [25, 23], [34.6, 11.8], [34.8, 34.2], [18.8, 53.6]],
      tint: { base: '#a3d877', summer: '#cbd27a', autumn: '#b2cf74' },
      things: [['pier', 39.4, 58, { up: 0.5, sea: true }], ['escar', 41.4, 47.6], ['escar', 38.6, 46.6], ['llaut', 46.4, 58, { sea: true }], ['llaut2', 34.4, 65, { sea: true, flip: true }], ['sail', 50, 47, { sea: true }], ['umbrella', 26.6, 50.6], ['towel', 27.4, 52], ['palm', 24.8, 47.6], ['palm', 43.6, 43.6], ['buoy', 41, 66, { sea: true }], ['garland', 30, 45.6]],
      grow: [{ piece: 'palm', n: 7, gap: 4 }, { piece: 'pine', n: 10, gap: 2.6, at: [43, 38, 6] }, { piece: 'pine', n: 6, gap: 2.4, at: [21, 64, 4] }, { piece: 'bush', n: 6, gap: 3 }, { piece: 'cactus', n: 4, gap: 4 }, { piece: 'daisies', n: 20, gap: 1.2, at: [26, 38, 3.4] }, { piece: 'tuft', n: 34, gap: 1 }], animals: [],
      folk: [{ who: 'fisher', at: [40.4, 50.6] }, { who: 'rope', at: [36.4, 47.4] }] },

    { id: 'salines', name: L('Es Trenc', 'Es Trenc', 'Es Trenc'), at: [6, 42], sign: [-10, 58], view: 44, road: 'poble',
      land: [[8, 42, 11], [-10, 44, 8], [2, 48, 6], [8, 32, 8]], lakes: [[10.4, 43.6, 5.6], [16.6, 43.8, 4.4]],
      plots: [], tint: { base: '#c3dc82', summer: '#e6d58c', autumn: '#cfd084' },
      things: [['salt', -13.4, 43.4], ['salt', -10.8, 45.6], ['salt', -14, 46], ['pump', 22.6, 43.4], ['lamp', 4.6, 38.4], ['lamp', 14.4, 37.2]],
      grow: [{ piece: 'reeds', n: 26, gap: 1.5, shore: true }, { piece: 'pine', n: 7, gap: 3 }, { piece: 'bush', n: 5, gap: 3 }, { piece: 'poppies', n: 30, gap: 1.1, at: [16.4, 33.6, 4] }, { piece: 'tuft', n: 40, gap: 1 }],
      animals: [{ piece: 'flamingo', n: 9, at: [11.4, 43.6], roam: 5, wade: true }],
      folk: [{ who: 'salter', at: [5.6, 48.4], roam: 1.2 }] },

    { id: 'cabrera', name: L('Cabrera', 'Cabrera', 'Cabrera'), at: [6.4, 83.6], sign: [-14, 86], view: 30,
      land: [], islets: [[4.4, 84.6, 4.2], [8.6, 82.8, 3.6]], hills: [{ at: [4.4, 84], r: 6, h: 3.6, kind: 'dome' }], plots: [], tint: { base: '#b9cf7c', summer: '#d8cd84', autumn: '#bfcb7c' },
      things: [['llaut2', 12.4, 88, { sea: true }], ['rock', 1.4, 83], ['rock', 9.4, 85.6]],
      grow: [{ piece: 'pine', n: 5, gap: 2.2 }, { piece: 'lavender', n: 8, gap: 1.2 }, { piece: 'tuft', n: 12, gap: 1 }], animals: [{ piece: 'goat', n: 2, at: [7.4, 83.6], roam: 2 }] },

    // The islet that is a dragon asleep, like the real one: off the west tip, lying from the south-west to the north-east
    { id: 'drac', name: L('Sa Dragonera', 'Sa Dragonera', 'Sa Dragonera'), at: [-79.4, 8.4], sign: [-80, 17.5], view: 24,
      land: [], islets: [[-80.6, 9, 2.2], [-79, 6.2, 2.4], [-77.5, 3.4, 2.1], [-76.6, 1, 1.5]], hills: [{ at: [-79.4, 6.8], r: 5, h: 2, kind: 'soft' }, { at: [-77.2, 3], r: 4.4, h: 1.4, kind: 'soft' }], plots: [],
      tint: { base: '#74c973', summer: '#8fc96f' },
      things: [['drac', -83.2, 11.4, { sea: true, up: -0.35, size: 1.15 }], ['spine', -80, 8.6, { size: 0.9 }], ['spine', -79, 6.6, { size: 1.1 }], ['spine', -78, 4.6, { size: 1.15 }], ['spine', -76.8, 2.6, { size: 0.95 }], ['tail', -74.9, -1, { sea: true, size: 0.9 }]],
      grow: [{ piece: 'daisies', n: 3, gap: 2 }, { piece: 'tuft', n: 6, gap: 1 }], animals: [] },
  ];

  // The coast, point by point: from the end of the Serra round Cap de Formentor, down the east, along the south and back by the bay of Palma
  const COAST = [[3, -75.5], [12.5, -78.5], [22, -81], [31.5, -87], [40, -90], [45.5, -88.5], [45.5, -84], [37, -79.5], [30.5, -76], [26, -73], [23.5, -72.5], [23.5, -67.5], [29.5, -65.5], [40, -69], [41.5, -65.5], [36.5, -61], [29.5, -58], [27.5, -52], [29.5, -47], [32.5, -42.5], [40.5, -38], [49.5, -38], [57.5, -46.5], [62, -44.5], [68.5, -39], [73.5, -38], [73, -30.5], [68.5, -14.5], [64.5, -10.5], [64, -2], [53.5, 13.5], [49, 24.5], [48, 36], [45, 44], [42.5, 50.5], [40.5, 55.5], [37.5, 56.5], [36, 54], [31.5, 53.3], [27, 54.5], [25, 58], [26, 62.5], [22.5, 69.5], [19.5, 72], [15.5, 64], [12, 60.5], [10.5, 53.5], [6.5, 50], [0.5, 51], [-11, 50], [-16, 47], [-19, 41.5], [-20.5, 29], [-22, 27.5], [-20, 18], [-21.5, 13.5], [-27.5, 6.5], [-32.5, 4], [-39.5, 8], [-44.5, 12.5], [-47, 20.5], [-50, 25], [-54, 26], [-56.5, 17.5], [-58.5, 11], [-66.5, 13.5], [-69, 8], [-71, 5.5], [-71.2, -3], [-71, -7], [-56.5, -17.5], [-50.5, -27], [-43.5, -29.5], [-37.5, -38.5], [-33.5, -43], [-25.5, -53.5], [-21, -56.5], [-12.5, -66], [-6.5, -68]];

  // The roads that join the regions (a region can also bring its own, with road)
  const ROADS = [['poble', 'pla'], ['poble', 'serra'], ['pla', 'pinar'], ['pla', 'cala'], ['serra', 'pla'], ['pinar', 'cala']];
  // ◀ ▶ go round the island in this order; a region that is not here joins at the end
  const LOOP = ['poble', 'pla', 'cala', 'pinar', 'far', 'serra', 'drac', 'salines', 'cabrera'];
  // The little train, from Palma to Sóller through the mountains, and back round the plain, past the corners. station: the house where it
  // waits; halt: the point of the rails in front of it; pile: the sleepers while they are being laid
  const RAILS = { lap: [[-2.2, 6.6], [-1.6, 1.6], [-4.4, -3.4], [-7, -8], [-10.2, -12.4], [-13.4, -17], [-16.4, -21], [-18, -26], [-21, -30], [-25, -33.8], [-22.6, -38.4], [-18, -41.2], [-12.6, -41], [-7.8, -38.4], [-4.2, -34.4], [-0.8, -30.6], [3.6, -27.6], [9, -27.6], [14.6, -28.2], [19.6, -29], [24, -25.8], [29, -24.6], [34.4, -24.8], [37, -21.4], [37.8, -16], [41, -11.6], [42, -6.6], [39.6, -1.8], [37, 2.4], [38.6, 7.2], [42, 11], [41.4, 16.6], [36, 19.4], [31, 19], [27, 20], [21.6, 21], [16, 21.4], [11.4, 19.8], [6, 21.2], [0.6, 21], [-4, 18.4], [-5, 13]], station: [-6.8, 3.6], halt: [-2.6, 6.6], pile: [-9.4, 8.2] };

  return { REGIONS, COAST, ROADS, LOOP, RAILS };
})();

// The wonders' ground, [x, z, how much of it]: nothing grows there and nothing is put there, also before they come. The wonders themselves
// (toys.js, toys-art.js) are brought by map.js once the first picture is up, and fill list
// (more: what is played like a wonder and is not one of them: who comes to visit, visits.js)
window.Toys = { list: {}, more: {}, MARKS: ['seu', 'moli', 'tren', 'formentor', 'drach', 'salines', 'talaiot', 'lluc', 'dragonera', 'albufera'], get: (id) => Toys.list[id] || Toys.more[id] || null, ROOMS: {
  visit: [31.5, 51.2, 5.4], lighthouse: [41.4, -86.2, 3.4], train: [-6.8, 3.6, 4.4], wheel: [7.6, 31.2, 6.4], fireworks: [-34, 22, 4.6], balloon: [2.6, 11.6, 4], submarine: [-8, 72, 5], whale: [-47, 42, 5], cable: [7.8, -59.8, 4.4], drac: [-78.6, 5.4, 2],
  // …and the landmarks' (MARKS; landmarks.js): the real places of the island, each where it is. They are there from the first day
  seu: [-31.4, 0.4, 5.6], moli: [17.8, -25, 3.4], tren: [-26.8, -40.2, 3.8], formentor: [34, -82.6, 3], drach: [54, 5.6, 3.4], salines: [-12.4, 44.4, 3.4], talaiot: [-15.6, 22.4, 3.4], lluc: [-2.4, -52.4, 3.6], dragonera: [-78.6, 5.4, 3], albufera: [24.4, -49.8, 4] } };
