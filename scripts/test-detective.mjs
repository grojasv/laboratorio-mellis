// Run the real case generator without a DOM, including reloads with the same JSON save.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = new vm.Script(readFileSync(new URL('../games/detective/cases.js', import.meta.url), 'utf8'));
const key = 'mellis.detective.recent';
let seed = 42;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pick = a => a[Math.floor(random() * a.length)];
const store = {
  get(k, fallback) { assert.equal(k, key); return this.json ? JSON.parse(this.json) : fallback; },
  set(k, value) { assert.equal(k, key); this.json = JSON.stringify(value); return true; },
};
function load(storage = store) {
  const window = { Mellis: { store: storage, shuffle, pick } };
  script.runInNewContext({ window });
  return window.DCases;
}
const langs = ['ca', 'es', 'en'];
function localized(text) {
  for (const lang of langs) assert.ok(typeof text[lang] === 'string' && text[lang].trim());
}
function unique(values) {
  assert.equal(new Set(values).size, values.length);
}

let cases = load();
const { characters, locations, stories } = cases;
assert.equal(characters.length, 20);
assert.equal(stories.length, 36);
assert.deepEqual(Array.from(locations, l => l.id), ['bakery', 'circus', 'castle', 'train', 'forest', 'museum']);
unique(characters.map(p => p.name));
unique(stories.map(s => s.id));
characters.forEach((p, i) => {
  assert.equal(p.id, i);
  assert.ok(p.emoji && p.name);
  localized(p.line);
});
for (const place of locations) {
  localized(place.name);
  assert.ok(place.icon);
}
for (const story of stories) {
  localized(story.title);
  localized(story.ending);
  assert.ok(story.item);
}
for (const lang of langs) {
  unique(stories.map(s => s.title[lang]));
  unique(stories.map(s => s.ending[lang]));
  unique(characters.map(p => p.line[lang]));
}
const labels = [
  ['No glasses', 'Glasses'], ['No cap', 'Blue cap'], ['No bow tie', 'Red bow tie'],
  ['No star', 'Gold star'], ['Purple coat', 'Green coat'],
];

function check(round, level) {
  const { people, answer, clues } = round;
  const story = stories.find(s => s.id === round.id);
  assert.equal(round.title.en, story.title.en);
  assert.equal(round.ending.en, story.ending.en);
  assert.equal(round.item, story.item);
  assert.equal(people.length, level + 3);
  assert.equal(clues.length, level + 2);
  assert.ok(people[answer]);
  unique(people.map(p => p.id));
  unique(people.map(p => p.look));
  unique(clues.map(c => c.bit));
  unique(clues.map(c => c.puzzle));
  for (const person of people) {
    assert.equal(person.name, characters[person.id].name);
    assert.ok(Number.isInteger(person.look) && person.look >= 0 && person.look < 32);
  }
  for (const clue of clues) {
    localized(clue.text);
    assert.ok(clue.icon);
    assert.ok(Number.isInteger(clue.puzzle) && clue.puzzle >= 0 && clue.puzzle < 15);
    assert.equal(clue.text.en, labels[clue.bit][(people[answer].look >> clue.bit) & 1]);
  }

  // Try every subset, since the player can visit the clues in any order.
  for (let subset = 0; subset < 1 << clues.length; subset++) {
    let count = people.length, mask = 0;
    for (let i = 0; i < clues.length; i++) {
      if (!(subset & (1 << i))) continue;
      mask |= 1 << clues[i].bit;
      count--;
    }
    const matches = people.filter(p => !((p.look ^ people[answer].look) & mask));
    assert.equal(matches.length, count, 'each clue eliminates one new suspect');
    if (count === 1) assert.equal(matches[0], people[answer]);
  }
}

const recent = new Map();
function fresh(name, values, avoid, total) {
  const history = recent.get(name) || [];
  const previous = history.slice(-avoid);
  for (const id of values) {
    assert.ok(!previous.includes(id), name + ' repeated too soon: ' + id);
    if (history.length < total) assert.ok(!history.includes(id), name + ' skipped a new option');
    history.push(id);
  }
  recent.set(name, history);
}
const pools = new Map(locations.map(l => [l.id, new Set()]));
for (let i = 0; i < 10000; i++) {
  // Start with a full tour, reloading on every case to exercise untouched location histories.
  if (i < 36 || i % 127 === 0) cases = load();
  const level = 1 + (i % 3);
  const forced = i < 36 ? locations[i % 6].id : null;
  const round = cases.make(level, forced);
  check(round, level);
  if (forced) assert.equal(round.location, forced);
  fresh('places', [round.location], 3, 6);
  fresh(round.location, [round.id], 4, 6);
  fresh('cast', [round.people[round.answer].id], 10, 20);
  fresh('outfits', [round.people[round.answer].look], 5, 32);
  fresh('puzzles', round.clues.map(c => c.puzzle), 8, 15);
  pools.get(round.location).add(round.id);
}
assert.equal(new Set([...pools.values()].flatMap(pool => [...pool])).size, stories.length);
for (const pool of pools.values()) assert.equal(pool.size, 6);
assert.ok(store.json.length < 1024, 'history must stay bounded');

// The selected place may repeat, including when a failed round restarts in private browsing.
for (const saved of ['invalid', [], { places: 8, cast: [null, 100], bakery: {}, puzzles: ['old'] }]) {
  const blocked = load({ get: () => saved, set: () => false });
  const ids = new Set();
  for (let i = 0; i < 6; i++) {
    const round = blocked.make(1, 'bakery');
    assert.equal(round.location, 'bakery');
    ids.add(round.id);
  }
  assert.equal(ids.size, 6);
  check(blocked.make(3, 'unknown-location'), 3);
}
console.log('detective: 10,000 cases, all clue subsets, 36 stories, reloads and blocked storage passed');
