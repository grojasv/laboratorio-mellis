// The land of the island, as data: regions, hills, fields, walls, what grows and who lives where. No drawing and no sums here:
// shape.js works out the rest (the coast, the heights, the flat ground under each house, the paths, the rails).
//
// Units: 1 = about a child's step. x grows to the east, z to the south (towards her), y up.
//
// TO ADD A REGION: one more entry in REGIONS. Only id, name, at, land and plots are needed.
//   id, name    the sign. shelf: the hub's shelf whose games live here (without it, a place with no houses of games)
//   at          its middle, where the camera goes · view: how much is seen from there, across an upright phone
//   land        [[x, z, radius]…] the ground it brings: circles that melt into the island, or an islet if they are apart
//   bays, lakes [[x, z, radius]…] what the sea takes back · water inside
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
    { id: 'poble', shelf: 'make', name: L('El poble', 'El pueblo', 'The village'), at: [-3, 9], view: 44,
      land: [[-4, 6, 21], [12, 10, 16], [-22, 16, 14]], plots: [[23.2, 13.8], [-18.4, 2.6], [-10.8, -9], [15.2, 2], [-18.8, 25], [15, 24.6], [-27.6, 13.8]],
      square: [-2, 7, 6.4],
      tint: { base: '#9bd873', summer: '#c3d97c', autumn: '#a9cf72' },
      things: [
        ['casa', -2, -1.8], ['fountain', -2, 7.6], ['church', 5.4, -3.2], ['house3', 5.6, 4.8], ['house1', -8.8, 11.6], ['house1', 2.8, 15.4], ['house2', -3.4, 17.6],
        ['lamp', -7, 3.6], ['lamp', 2.8, 3.4], ['lamp', -6.6, 12], ['lamp', 2.8, 11.8], ['bench', -0.6, 13.6], ['stall1', -6.6, 8.6], ['stall2', 3, 8.6],
        ['cypress', -8.6, -3.4], ['cypress', -7.4, -2.6], ['well', 9, 16.4],
      ],
      grow: [{ piece: 'orange', n: 9, gap: 2.6, at: [14.6, 14.4, 4.4] }, { piece: 'daisies', n: 24, gap: 1.2, at: [-10.4, 22, 4.4] }, { piece: 'bush', n: 5, gap: 3 }, { piece: 'lavender', n: 14, gap: 1.2, at: [-19, 13, 3.4] }, { piece: 'olive', n: 6, gap: 3 }, { piece: 'tuft', n: 46, gap: 1 }],
      animals: [{ piece: 'cat', n: 2, at: [-1, 10], roam: 4.5 }, { piece: 'hen', n: 3, at: [-10, 16.4], roam: 2.4 }],
      folk: [{ who: 'baker', at: [-5.2, 10] }, { who: 'potter', at: [4.6, 10] }, { who: 'granny', at: [2, 13] }, { who: 'piper', at: [-2, 11] }, { who: 'post', path: true }, { who: 'orangelady', at: [7.4, 18], roam: 1.6 }] },

    { id: 'pla', shelf: 'maths', name: L('Els molins', 'Los molinos', 'The windmills'), at: [26, -11], view: 50,
      land: [[20, -18, 18], [32, -26, 15], [36, -4, 14], [28, 9, 15], [40, 12, 12]], hills: [{ at: [33, -31], r: 11, h: 2.4, kind: 'dome' }],
      plots: [[6.4, -30], [14.6, -19], [22.8, -8.2], [31.2, -19.6], [39.2, -8.4], [31.4, 3], [39.4, 13.8]],
      tint: { base: '#b5dd70', spring: '#a9dc74', summer: '#ecd273', blossom: '#a5dc72', autumn: '#c9d272' },
      fields: [[2.6, -14.6, 6, 4, 0.1]],
      things: [['mill', 24.4, -33], ['mill', 32.6, -32], ['mill', 40.6, -28], ['pump', 6.6, -18.6], ['hay', 41.6, -19.6], ['trough', 16.4, -9], ['lamp', 28.6, -29], ['lamp', 36.8, -26.4], ['lamp', 8.4, -12]],
      walls: [[[12, -25], [18, -25.6]], [[46, -14], [41, -15.6]], [[44, 2], [39.6, 3.4]]],
      grow: [{ piece: 'almond', n: 14, gap: 2.6, at: [12.4, -9.6, 5.4] }, { piece: 'almond', n: 9, gap: 2.6, at: [43, -20, 6] }, { piece: 'sunflower', n: 34, gap: 0.95, at: [41.4, 4, 4] }, { piece: 'poppies', n: 30, gap: 1.1, at: [6, -8.4, 4.4] }, { piece: 'cactus', n: 4, gap: 5 }, { piece: 'olive', n: 6, gap: 3 }, { piece: 'tuft', n: 50, gap: 1 }],
      animals: [{ piece: 'sheep', n: 5, at: [13, -7.6], roam: 3.4 }, { piece: 'sheep2', n: 1, at: [12, -7], roam: 3 }, { piece: 'donkey', n: 1, at: [38, -25.4], roam: 1 }],
      folk: [{ who: 'miller', at: [36.6, -28.6], roam: 1.2 }, { who: 'kite', at: [2.6, -10], roam: 1.6 }, { who: 'kite2', at: [5.4, -9.4], roam: 1.4 }] },

    { id: 'serra', shelf: 'language', name: L('La Serra', 'La Sierra', 'The mountains'), at: [-12, -39], view: 50,
      land: [[-18, -51, 22], [0, -57, 19], [-28, -36, 16], [4, -41, 18]],
      hills: [{ at: [-26, -66], r: 13, h: 17, kind: 'peak' }, { at: [-10, -71], r: 14, h: 22, kind: 'peak' }, { at: [6, -67], r: 11, h: 14, kind: 'peak' }, { at: [-38, -54], r: 9, h: 11, kind: 'peak' }, { at: [-13, -56], r: 26, h: 7.5, kind: 'terraces' }],
      plots: [[-35, -41], [-10.4, -30], [-26.8, -30.4], [14.4, -41.4], [-18.6, -41.2], [-10.2, -52.4], [-2, -41], [-26.8, -52.4]],
      tint: { base: '#92cf7c', summer: '#bcc97a', autumn: '#b4c56c' },
      things: [['house2', -10.3, -43.6], ['cypress', -12.4, -45], ['cypress', -8.2, -44.8], ['house1', -27, -43.4], ['well', -18.6, -28.4], ['trough', -2.2, -28.6], ['lamp', -14.6, -45.6], ['lamp', -23.4, -44], ['lamp', 3.4, -48]],
      walls: [[[-44, -28], [-37, -28.6]], [[-6, -25], [1, -25.6]], [[2, -46.6], [9, -47]]],
      grow: [{ piece: 'olive', n: 30, gap: 2.8 }, { piece: 'chestnut', n: 9, gap: 2.8, at: [-39, -34, 6] }, { piece: 'vine', n: 26, gap: 1.3, at: [6.3, -40, 5] }, { piece: 'pine2', n: 20, gap: 2.4, high: true }, { piece: 'rock', n: 9, gap: 4 }, { piece: 'lavender', n: 16, gap: 1.2, at: [-2, -26, 3.6] }, { piece: 'tuft', n: 34, gap: 1 }],
      animals: [{ piece: 'goat', n: 4, at: [-39, -30], roam: 3.6 }],
      folk: [{ who: 'shepherd', at: [-36.4, -29.6], roam: 1.2 }, { who: 'vintner', at: [6.2, -41.8], roam: 1.2 }] },

    { id: 'far', name: L('El far', 'El faro', 'The lighthouse'), at: [31, -56], view: 38, road: 'pla',
      land: [[25, -47, 12], [31, -60, 9], [36, -70, 6]], hills: [{ at: [34, -67], r: 13, h: 5, kind: 'dome' }],
      plots: [], ends: [34, -65], tint: { base: '#a9d67c', summer: '#d6cf84', autumn: '#b9cf7c' },
      things: [['lighthouse', 35, -67.4], ['bench', 30.6, -63], ['rock', 38.4, -64], ['rock', 30, -70], ['buoy', 45, -61, { sea: true }], ['buoy', 23, -75, { sea: true }]],
      walls: [[[26, -53], [30, -55.4], [35, -55]]],
      grow: [{ piece: 'rock', n: 5, gap: 3 }, { piece: 'lavender', n: 30, gap: 1.1, at: [28, -51, 5] }, { piece: 'daisies', n: 14, gap: 1.4, at: [33, -60, 4] }, { piece: 'pine', n: 5, gap: 3 }, { piece: 'tuft', n: 30, gap: 1 }],
      animals: [{ piece: 'rabbit', n: 3, at: [27, -56], roam: 4 }],
      folk: [{ who: 'keeper', at: [32.4, -64.4] }] },

    { id: 'pinar', shelf: 'world', name: L('El pinar', 'El pinar', 'The pine wood'), at: [-32, -10], view: 48,
      land: [[-24, -10, 20], [-38, 2, 13], [-41, -15, 12], [-10, -18, 13], [-41, 14, 11]], hills: [{ at: [-31, -20], r: 11, h: 2, kind: 'dome' }],
      plots: [[-35.4, 2.8], [-26.8, -8.4], [-43, 13.8], [-35, -19.6], [-18.6, -19.4], [-2, -19.4], [-43.2, -8]],
      tint: { base: '#79c16a', summer: '#92c26c', autumn: '#92bd62' },
      things: [['bonfire', -43.4, 1.6], ['bench', -46, 3], ['lamp', -36.4, -12], ['lamp', -13, -13.6]],
      grow: [{ piece: 'pine', n: 22, gap: 2.2, at: [-27, -20, 6] }, { piece: 'pine', n: 16, gap: 2.2, at: [-34, -5, 6] }, { piece: 'pine', n: 12, gap: 2.2, at: [-10.6, -18.6, 4.4] }, { piece: 'pine', n: 10, gap: 2.2, at: [-44, 2, 5] }, { piece: 'pine2', n: 14, gap: 2.4 }, { piece: 'mushrooms', n: 24, gap: 1.4 }, { piece: 'bush', n: 9, gap: 2.4 }, { piece: 'rock', n: 5, gap: 4 }, { piece: 'violets', n: 30, gap: 1.1, at: [-18.6, -6.4, 4] }, { piece: 'tuft', n: 46, gap: 1 }],
      animals: [{ piece: 'squirrel', n: 3, at: [-27, -21], roam: 6 }, { piece: 'rabbit', n: 2, at: [-18, -8], roam: 3 }],
      folk: [{ who: 'forester', path: true, pace: 1.1 }] },

    { id: 'cala', shelf: 'english', name: L('La cala', 'La cala', 'The cove'), at: [-18, 41], view: 48,
      land: [[-25, 36, 17], [-37, 31, 13], [-8, 43, 17], [-35, 50, 9], [3, 50, 12], [7, 38, 9], [-43, 37, 10]], bays: [[-22, 61, 11.5], [-16, 68, 11]],
      plots: [[-35.4, 25.2], [-27, 36.6], [6.2, 36], [-2, 47.2], [-10.4, 36], [-43, 36]],
      tint: { base: '#a3d877', summer: '#cbd27a', autumn: '#b2cf74' },
      things: [['pier', -27, 54.6, { up: 0.5 }], ['escar', -33.4, 51], ['escar', -30.4, 49.8], ['escar', -10.4, 50.6], ['llaut', -27.4, 61, { sea: true }], ['llaut2', -9.6, 58.4, { sea: true, flip: true }], ['sail', -30, 65, { sea: true }], ['umbrella', -35.4, 54], ['towel', -33.8, 54.5], ['palm', -25.6, 48], ['palm', -12.6, 48], ['buoy', -8, 67, { sea: true }], ['garland', -20.6, 47], ['garland', -29, 47.6], ['bonfire', -38.4, 51.6]],
      grow: [{ piece: 'palm', n: 8, gap: 4 }, { piece: 'pine', n: 9, gap: 2.6, at: [6, 48, 5] }, { piece: 'bush', n: 5, gap: 3 }, { piece: 'cactus', n: 4, gap: 4 }, { piece: 'daisies', n: 20, gap: 1.2, at: [-18.6, 38, 3.4] }, { piece: 'tuft', n: 30, gap: 1 }], animals: [],
      folk: [{ who: 'fisher', at: [-29.4, 51.6] }, { who: 'rope', at: [-36.4, 47.8] }] },

    { id: 'salines', name: L('Les salines', 'Las salinas', 'The salt lake'), at: [28, 36], view: 44, road: 'poble',
      land: [[27, 35, 19], [18, 48, 12], [35, 24, 13]], lakes: [[27, 38, 8.4], [33.4, 34, 5]],
      plots: [], tint: { base: '#c3dc82', summer: '#e6d58c', autumn: '#cfd084' },
      things: [['salt', 17.4, 43.6], ['salt', 20, 46], ['salt', 23.4, 48], ['pump', 37, 43], ['lamp', 15, 41], ['lamp', 36.4, 27.6]],
      grow: [{ piece: 'reeds', n: 26, gap: 1.5, shore: true }, { piece: 'pine', n: 7, gap: 3 }, { piece: 'bush', n: 5, gap: 3 }, { piece: 'poppies', n: 36, gap: 1.1, at: [37, 25, 5] }, { piece: 'tuft', n: 40, gap: 1 }],
      animals: [{ piece: 'flamingo', n: 9, at: [27, 38], roam: 6, wade: true }],
      folk: [{ who: 'salter', at: [16, 47], roam: 1.2 }] },

    // The islet that is a dragon asleep, like the real one
    { id: 'drac', name: L('La Dragonera', 'La Dragonera', 'La Dragonera'), at: [12, 76], view: 36,
      land: [[8, 76, 5], [13, 76.4, 6], [18, 76.6, 5]], hills: [{ at: [12.4, 76], r: 10.5, h: 4.4, kind: 'soft' }], plots: [],
      tint: { base: '#74c973', summer: '#8fc96f' },
      things: [['drac', 4.4, 79.6, { sea: true, up: -0.35, size: 1.95 }], ['spine', 7.6, 75.4, { size: 1.5 }], ['spine', 10.4, 75.2, { size: 1.9 }], ['spine', 13.4, 75.2, { size: 2.1 }], ['spine', 16.4, 75.3, { size: 1.8 }], ['spine', 19, 75.6, { size: 1.4 }], ['tail', 23.4, 78, { sea: true, size: 1.9 }]],
      grow: [{ piece: 'daisies', n: 5, gap: 2 }, { piece: 'tuft', n: 10, gap: 1 }], animals: [] },
  ];

  // The roads that join the regions (a region can also bring its own, with road)
  const ROADS = [['poble', 'pla'], ['poble', 'pinar'], ['poble', 'cala'], ['pinar', 'serra'], ['serra', 'pla']];
  // ◀ ▶ go round the island in this order; a region that is not here joins at the end
  const LOOP = ['poble', 'pla', 'far', 'serra', 'pinar', 'cala', 'drac', 'salines'];
  // The little train: the rails go round by these points, past the corners. station: the house where it waits; halt: the point of the
  // rails in front of it; pile: the sleepers while they are being laid
  const RAILS = { lap: [[6.4, 23.4], [15, 21.6], [23, 24], [30, 22], [31.4, 15.6], [28.6, 12.4], [23.6, 10.4], [22.8, 4.6], [24.8, 1.2], [30, 0], [31.2, -5], [29.4, -10], [23.8, -12.2], [22.8, -18], [22.2, -25.6], [15, -30.6], [6.4, -32.4], [-2, -31.2], [-10.4, -32.4], [-18.6, -31.4], [-27, -33], [-34, -30.4], [-33.4, -24.4], [-27.8, -20.8], [-26.8, -16], [-28.8, -11.8], [-34, -9.6], [-35, -4], [-33, 0.2], [-28, 1.8], [-26.6, 6], [-29, 11.2], [-34, 13], [-35, 18], [-33, 21.4], [-26, 23.6], [-18.8, 22], [-10, 24.2]], station: [1.4, 20.8], halt: [6, 23.6], pile: [10.4, 21] };

  return { REGIONS, ROADS, LOOP, RAILS };
})();

// The wonders' ground, [x, z, how much of it]: nothing grows there and nothing is put there, also before they come. The wonders themselves
// (toys.js, toys-art.js) are brought by map.js once the first picture is up, and fill list
// (more: what is played like a wonder and is not one of them: who comes to visit, visits.js)
window.Toys = { list: {}, more: {}, get: (id) => Toys.list[id] || Toys.more[id] || null, ROOMS: {
  visit: [-18.8, 48, 6.2],
  lighthouse: [35, -67.4, 3.4], train: [1.4, 20.8, 4.4], wheel: [29, 50, 6.4], fireworks: [-17.5, 63, 4.6], balloon: [16, -50, 4], submarine: [-3, 72, 5], whale: [-53, -3, 5], cable: [6.5, -51.4, 4.4], drac: [12.4, 75.4, 2] } };
