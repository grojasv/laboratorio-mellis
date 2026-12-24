// The year of the island: its seasons, its feasts and its weather, all by the date it is given. Data plus small sums.
//
// TO ADD A FEAST: one entry in FEASTS. TO ADD SOMETHING OF A SEASON: a thing in its add, or a drawing in the piece itself
// (pieces.js: seasons: { autumn: 'chestnutGold' }, only: ['summer'], not: ['winter']).
window.Year = (() => {
  const { ss } = Land, DAY = 864e5, utc = (y, m, d) => Date.UTC(y, m - 1, d), dayOf = (date) => utc(date.getFullYear(), date.getMonth() + 1, date.getDate());

  // from: [month, day] it begins. snow: the height where it starts (99: none) · grass: the light on it · air: what falls ·
  // rain: how many days of ten it rains · flowers: how many little flowers in the grass (0…1)
  const SEASONS = {
    winter: { from: [12, 1], icon: '❄️', snow: 8.4, grass: [0.97, 1, 1], air: { piece: 'flake', n: 46, fall: 1.1, where: 'high' }, rain: 2, flowers: 0.1, add: [['snowman', -42.6, -20.4], ['snowman', 9.4, -42], ['snowman', -16.8, -25.8]] },
    blossom: { from: [1, 21], icon: '🌸', snow: 11.5, grass: [1, 1.03, 0.96], air: { piece: 'petal', n: 54, fall: 0.7, where: 'all' }, rain: 1, flowers: 0.5, add: [] },
    spring: { from: [3, 1], icon: '🌺', snow: 16, grass: [1, 1.04, 0.95], air: { piece: 'butterfly', n: 7, fall: 0, where: 'all' }, rain: 2, flowers: 1, add: [], swallows: 7 },
    summer: { from: [6, 15], icon: '🏖️', snow: 99, grass: [1.02, 1, 0.94], air: null, rain: 0, flowers: 0.15, add: [['umbrella', 3, 49], ['umbrella', 29.6, -43.4], ['towel', 4.6, 49.2], ['towel', 28.4, -42.8], ['hay', 25.6, -15.6], ['hay', 5.6, -5.4]], swallows: 5 },
    autumn: { from: [9, 22], icon: '🍂', snow: 99, grass: [1, 1, 0.94], air: { piece: 'leafred', n: 26, fall: 0.9, where: 'all' }, rain: 4, flowers: 0.1, add: [] },
  };
  const NAMES = Object.keys(SEASONS), SOFT = 12;   // days it takes to change from one to the next, tree by tree
  function seasonAt(date) {
    const t = dayOf(date), y = date.getFullYear();
    let best = null;
    for (const yy of [y - 1, y]) for (const id of NAMES) { const b = utc(yy, ...SEASONS[id].from); if (b <= t && (!best || b > best.b)) best = { id, b }; }
    const was = NAMES[(NAMES.indexOf(best.id) + NAMES.length - 1) % NAMES.length], k = Math.min(1, ((t - best.b) / DAY + 1) / SOFT);
    return { season: best.id, was: k < 1 ? was : best.id, k };
  }

  // Easter Sunday, by the old sum
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return utc(y, Math.floor(n / 31), (n % 31) + 1); }
  const between = ([m1, d1], [m2, d2]) => (t, y) => [y - 1, y].some((q) => t >= utc(q, m1, d1) && t <= utc(m2 < m1 ? q + 1 : q, m2, d2));

  // ---------- The feasts. when(t, year) → is it today? ----------
  // add: things on the land [[piece, x, z, options]] · lights: coloured lights on the trees by the houses · air: what falls (size: how big)
  // crowd: who comes, [{ piece, n, ring: [x, z, r] }] round something, or [{ piece, road }] walking on a road
  const GARLANDS = [['garland', -18.6, -6.6], ['garland', -26, 1.6], ['garland', -12, 0.6]];
  const FEASTS = [
    { id: 'christmas', icon: '🎄', when: between([12, 15], [1, 4]), lights: true, add: [['xmas', -21.6, 4.2], ['gifts', -19.2, 5], ['gifts', -24, 4.9, { flip: true, size: 0.8 }], ...GARLANDS] },
    { id: 'kings', icon: '👑', when: between([1, 5], [1, 6]), lights: true, add: [['xmas', -21.6, 4.2], ['gifts', -19.2, 5], ['gifts', -24, 4.9, { flip: true }], ...GARLANDS], crowd: [{ piece: 'king1', road: ['poble', 'pla'], behind: 0 }, { piece: 'king2', road: ['poble', 'pla'], behind: 1 }, { piece: 'king3', road: ['poble', 'pla'], behind: 2 }] },
    { id: 'antoni', icon: '🔥', when: between([1, 16], [1, 17]), dry: true, add: [['fire', -21.6, 4], ['fire', -14.2, 0.2], ...GARLANDS], crowd: [{ piece: 'dimoni', n: 4, ring: [-21.6, 3.8, 3] }] },
    { id: 'carnival', icon: '🎭', when: (t, y) => t >= easter(y) - 52 * DAY && t <= easter(y) - 47 * DAY, dry: true, add: [['mask', -24.8, -2.6], ['mask', -21.6, 6.4], ...GARLANDS], air: { piece: 'confetti', more: ['confetti2', 'confetti3'], n: 110, fall: 1.3, size: 1.9, where: 'all' } },
    { id: 'joan', icon: '🔥', when: between([6, 23], [6, 24]), dry: true, add: [['fire', 34.6, 52.4], ['fire', 26, 49.4], ...GARLANDS], air: { piece: 'lantern', n: 16, fall: -0.7, where: 'night' } },
  ];
  const feastAt = (date) => FEASTS.find((f) => f.when(dayOf(date), date.getFullYear())) || null;

  // ---------- The weather of the day: the same for both, never by chance ----------
  // Rain comes a while after she arrives, passes, and leaves a rainbow: she always sees how it ends
  const RAIN = { after: 40, lasts: 32, bow: 75 };
  function weatherAt(date, feast) { const h = Math.floor(Land.rng(dayOf(date) / DAY)() * 10); const s = SEASONS[seasonAt(date).season]; return h < s.rain && !(feast && feast.dry) ? 'rain' : h > 7 ? 'wind' : 'sun'; }
  // s seconds since she arrived → { rain: 0…1, bow: 0…1 }
  function sky(kind, s, out) { const a = RAIN.after, b = a + RAIN.lasts, on = kind === 'rain'; out.rain = on ? ss(a, a + 5, s) * (1 - ss(b - 5, b, s)) : 0; out.wet = on ? ss(a + 3, a + 14, s) * (1 - ss(b + RAIN.bow, b + RAIN.bow + 25, s)) : 0; out.bow = on ? ss(b - 4, b + 3, s) * (1 - ss(b + RAIN.bow, b + RAIN.bow + 12, s)) : 0; return out; }

  return { SEASONS, FEASTS, RAIN, seasonAt, feastAt, weatherAt, sky, easter };
})();
