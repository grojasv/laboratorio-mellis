// What a phone keeps after months of play, for the tests of the twins' house: NOW, as every game writes it today, and OLD, as the first
// versions wrote it. When a game changes what it saves, change it in NOW, and leave the old shape in OLD.
const photo = (c) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 40" width="300" height="400"><rect width="30" height="40" fill="${c}"/><circle cx="15" cy="20" r="9" fill="white"/></svg>`)}`;
const COLOURS = ['tomato', 'gold', 'teal', 'orchid', 'skyblue', 'limegreen', 'coral', 'plum'];
const monster = (color, eyes, more) => ({ color, eyes, arms: 2, size: 'normal', ...more });

export const NOW = {
  'mellis.crafts.board': ['lantern', 'star', 'snow', 'fortune', 'ghosts', 'mummy', 'camel'].map((craft, i) => ({ id: `p${i}`, craft, date: '2026-12-01T10:00:00.000Z', photo: i === 1 ? null : photo(COLOURS[i]), cut: [0, 0, 1, 0], lv: i % 2 ? 3 : 1, prize: i % 2 ? 'cat' : undefined })),
  'mellis.pop-pam-pum.records': [{ cover: 0, bpm: 90, patterns: [5, 10, 15] }, { cover: 7, bpm: 120, patterns: [1, 4, 0] }],
  'mellis.monsters.album': [monster('green', 2, { top: 'horns', mouth: 'smile', feel: 'happy', wear: ['scarf'], can: 'dance', likes: 'pizza' }), monster('pink', 1, { pattern: 'spots', pcolor: 'blue', back: 'wings', cant: 'swim' }), monster('blue', 5, { size: 'big', mouth: 'teeth', nolikes: 'soup' }), monster('red', 3), monster('yellow', 4, { top: 'hat' }), monster('purple', 2, { back: 'tail' })].map((s, i) => ({ s, id: 10 - i, ...(i % 2 ? { g: 1 } : {}) })),
  'mellis.monsters.waiting': [{ s: monster('orange', 2, { can: 'climb' }), id: 11 }],
  'mellis.potions.creatures': ['🐸', '🦄', '🐙', '🦋', '🐢', '🦉', '🐝', '🐳', '🦎'], 'mellis.potions.gold': ['🦄', '🐝'],
  'mellis.potions.bottles': [{ color: '#ff5fa8', trick: 'dash', trick2: 'light', sound: 1, name: [0, 1, 2] }, { color: '#2ec4d6', trick: 'moon', sound: 5, name: [5, 5, 5] }, { color: '#5fd068', trick: 'snow', trick2: 'rain', sound: 3, name: [3, 0, 4] }],
  'mellis.press.books': Object.fromEntries(['dog', 'cow', 'ghost', 'penguin', 'snail', 'dragon', 'robot', 'mouse', 'giraffe', 'pirate', 'croc', 'gorilla'].map((id, i) => [id, { ca: 1 + (i % 4), ...(i % 2 ? { en: 1, g: 1 } : {}), v: i % 4, c: 1 }])),
  'mellis.reading.done': ['dragon', 'sock', 'siurell', 'geganta'], 'mellis.reading.gold': ['sock'], 'mellis.reading.books': { dragon: { path: ['start'], q: 1, sheet: 'A', fixed: { path: ['start'], sheet: 'A', stars: 3 } }, siurell: { path: ['start', 'b', 'e2'], q: 0 } },
  'mellis.passport.books': COLOURS.map((c, i) => ({ id: i + 1, date: '2026-12-01', title: `Llibre ${i + 1}`, cover: i % 2 ? photo(c) : null, emoji: '📘', color: '#2ec4b6', lang: 'ca', readers: { m1: i % 5, m2: 4 }, tags: [] })),
  'mellis.detective.cases': { cake: { who: 3, look: 9, g: 1 }, letter: { who: 0, look: 4, g: 0 }, flour: { who: 7, look: 31, g: 1 }, bread: { who: 12, look: 16, g: 0 }, jam: { who: 5, look: 2, g: 0 }, cookies: { who: 19, look: 8, g: 1 }, butterflies: { who: 15, look: 1, g: 0 }, crown: { who: 9, look: 5, g: 1 }, space: { who: 16, look: 21, g: 0 }, gem: { who: 13, look: 10, g: 1 }, nothing: { who: 1, look: 1, g: 0 } },
  'mellis.detective.caught': [{ id: 'cookies', who: 19, look: 8, g: true, trail: 1 }, { id: 'cake', who: 3, look: 9, g: false, trail: 0 }],
  'mellis.detective.solved': '9', 'mellis.detective.gold': 3, 'mellis.detective.friend': { story: 2, traces: 4, stars: [3, 2] }, 'mellis.detective.recent': { cast: [1, 4] },
  'mellis.puppets': [{ id: 1, puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow', costume: 'farmer' }, me: { age: 7 }, stickers: 4, units: { u1: 3 } }, { id: 2, puppet: { colour: 'green', eyes: 'googly', hair: 'spiky', extra: 'none' }, me: { age: 7 }, stickers: 1, units: {} }, { id: 3, puppet: { colour: 'blue', eyes: 'round', hair: 'curly', extra: 'crown' }, me: { age: 7 }, units: {} }],
  'mellis.puppets.plays': { 'turnip::1': { playId: 'turnip', profileId: '1', stars: 3, played: 2, hasRec: true, castMap: { player: '1', grandad: 'folk', mouse: '2' } }, 'pigs::2': { playId: 'pigs', profileId: '2', stars: 2, played: 1, hasRec: false, castMap: { pig3: '2', wolf: '1' } }, turnip: { stars: 1 } },
  'mellis.hat.hats': { 0: 1, 3: 2, 5: 2, 8: 1, 11: 2 },
  'mellis.cards.album': { w01: 1, w02: 2, s03: 1 }, 'mellis.body.stickers': { heart: 1, lungs: 1 }, 'mellis.animals.cards': { fox: 1 }, 'mellis.town.learned': { places: { bakery: 1 }, jobs: {} }, 'mellis.friends.stickers': { a: 1 },
};
export const OLD = {
  'mellis.crafts.board': [{ id: 'p1', craft: 'star', date: '2026-10-31T10:00:00.000Z', photo: photo('gold') }, { id: 'p2', craft: 'ghosts', date: '2026-10-31T10:00:00.000Z', photo: photo('teal') }],
  'mellis.pop-pam-pum.records': [{ cover: 3, bpm: 100, patterns: [1, 2, 3] }],
  'mellis.monsters.album': [{ s: { color: 'green', eyes: 1, arms: 2, top: 'horns', mouth: 'smile' }, g: 1 }, { s: { color: 'orange', eyes: 3, arms: 6, back: 'tail' } }],
  'mellis.potions.creatures': ['🐸', '🦄'],
  'mellis.press.books': { dog: { ca: 1 } },
  'mellis.reading.done': ['dragon'],
  'mellis.passport.books': [{ id: 1, date: '2026-10-25', title: 'Un llibre', emoji: '📗', color: '#ff6fb5', readers: { m1: 3 } }],
  'mellis.detective.solved': '4', 'mellis.detective.caught': [{ s: { animal: '🦊', hat: '🎩' }, item: '🎂', g: true }, { s: { animal: '🐸' }, item: '🥖' }],
  'mellis.puppets': [{ id: 5, puppet: { colour: 'yellow', eyes: 'round', hair: 'tuft', extra: 'hat' }, me: { age: 7 }, stickers: 2 }, { color: 'red' }],
  'mellis.puppets.plays': { turnip: { stars: 2, played: 1 } },
  'mellis.hat.hats': { 2: 1 }, 'mellis.cards.album': { w01: 1 }, 'mellis.town.learned': { places: { bakery: 1 }, jobs: {} }, // a jar for each game that is not on the island yet
};
