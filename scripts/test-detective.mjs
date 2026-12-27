// The detective cases without a browser: every case has exactly one culprit and needs every trace, and every task of every
// kind has one right answer and never starts solved. Real dealer, seeded chance, reloads with the same JSON save.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = ['clues', 'cases'].map(f => new vm.Script(readFileSync(new URL(`../games/detective/${f}.js`, import.meta.url), 'utf8')));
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
const memory = () => ({
  data: {},
  get(k, fallback) { return this.data[k] ? JSON.parse(this.data[k]) : fallback; },
  set(k, value) { this.data[k] = JSON.stringify(value); return true; },
});
const store = memory();
function load(storage = store) {
  const window = { Mellis: { store: storage, shuffle, pick } }, math = Object.create(Math, { random: { value: random } });
  const box = vm.createContext({ window, Math: math });
  code.forEach(script => script.runInContext(box));
  return window;
}
const langs = ['ca', 'es', 'en'];
const localized = text => { for (const lang of langs) assert.ok(typeof text[lang] === 'string' && text[lang].trim(), JSON.stringify(text)); };
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
const unique = values => assert.equal(new Set(values).size, values.length);

let { DCases: cases, DClues: D } = load();
const { characters, locations, stories } = cases;
assert.equal(characters.length, 20);
assert.equal(stories.length, 36);
same(Array.from(locations, l => l.id), ['bakery', 'circus', 'castle', 'train', 'forest', 'museum']);
unique(characters.map(p => p.name));
unique(stories.map(s => s.id));
characters.forEach((p, i) => { assert.equal(p.id, i); localized(p.line); });
locations.forEach(l => localized(l.name));
for (const story of stories) { localized(story.title); localized(story.ending); }
for (const lang of langs) for (const list of [stories.map(s => s.title), stories.map(s => s.ending), characters.map(p => p.line)]) unique(list.map(x => x[lang]));
assert.equal(D.names.length, 13);
const say = [...D.WEAR.flat(), ...Object.entries(D.SAY).flatMap(([k, v]) => (k === 'reach' ? [v] : Object.values(v)))];
say.forEach(localized);
for (const lang of langs) unique(say.map(x => x[lang]));
[...D.FACTS.flatMap(f => [f.yes, f.no]), ...D.NOTHING].forEach(localized);

// ---------- one right answer in every task ----------
const TASK = {
  photo: ({ order, cols }) => { same([...order].sort((a, b) => a - b), order.map((_, i) => i)); assert.ok(order.some((n, i) => n !== i)); assert.equal(order.length % cols, 0); },
  mirror: ({ options }, c) => { unique(options.map(o => o.bit + ':' + o.on)); assert.equal(options.filter(o => o.bit === c.bit && o.on === c.on).length, 1); },
  music: ({ notes, tune }) => { assert.ok(new Set(tune).size > 1 && tune.every(n => n >= 1 && n <= notes)); },
  witness: ({ state, lines }, c) => {
    unique(lines.map(l => l.fact));
    assert.ok(state[0] || !state[1], 'no sun at night');
    const lies = l => l.says !== state[l.fact];
    assert.equal(lines.filter(lies).length, 1, 'one of them cannot be true');
    const tells = lines.filter(l => l.bit != null);
    assert.equal(tells.length, 2);
    const right = tells.find(l => !lies(l));
    assert.ok(right.bit === c.bit && right.on === c.on && tells.some(lies));
  },
  tuft: ({ animals }, c) => {
    unique(animals);
    const right = animals.filter(a => D.groupOf(D.FUR, a) === c.is);
    assert.ok(right.length >= 2 && right.length < animals.length && animals.every(a => D.groupOf(D.FUR, a)));
  },
  prints: ({ options }, c) => { unique(options); assert.ok(options.includes(c.is)); },
  shadow: ({ options }, c) => { unique(options); assert.ok(options.includes(c.is)); },
  lock: ({ digits, parts }, c) => {
    assert.ok(digits.length === 3 && digits[0] > 0);
    unique(digits); same([...parts].sort(), [0, 1, 2]);
    const n = Number(digits.join(''));
    assert.ok(c.is === 'more' ? n > 500 : c.is === 'less' ? n < 500 : digits[0] === c.is);
  },
  scales: ({ weights, options }, c) => { assert.equal(weights.reduce((a, b) => a + b), c.limit); unique(options); assert.ok(options.includes(c.limit) && options.every(n => n > 0) && weights.length <= 6); },
  watch: ({ options }, c) => { unique(options); assert.ok(options.includes(c.at) && options.every(m => m % 15 === 0 && m >= 60 && m < 13 * 60)); },
  route: ({ size, start, end, moves, tubs, things }, c) => {
    let x = start % size, y = Math.floor(start / size);
    for (const [d, n] of moves) {
      x += [0, 1, 0, -1][d] * n; y += [-1, 0, 1, 0][d] * n;
      assert.ok(x >= 0 && y >= 0 && x < size && y < size);
    }
    assert.equal(y * size + x, end);
    assert.notEqual(start, end);
    assert.equal(tubs[end], c.is);
    assert.equal(Object.values(tubs).filter(s => s === c.is).length, 1);
    assert.equal(Object.keys(tubs).length, 4);
    unique([start, ...Object.keys(tubs).map(Number), ...Object.keys(things).map(Number)]);
  },
  reach: ({ cols, rows, doors, seat, target }, c, people) => {
    const walk = from => {
      const seen = new Set([from]);
      for (const r of seen) for (const [k, state] of Object.entries(doors)) {
        const [a, b] = k.split('-').map(Number);
        if (state === 'open' && (a === r || b === r)) seen.add(a === r ? b : a);
      }
      return seen;
    };
    const can = walk(target);
    assert.equal(Object.keys(seat).length, people.length);
    unique([target, ...Object.values(seat)]);
    for (const p of people) assert.equal(can.has(seat[p.id]), p.id !== c.not);
    assert.ok(Object.values(seat).every(r => r < cols * rows));
  },
  order: ({ photos, order }, c) => {
    for (let i = 1; i < photos.length; i++) {
      assert.ok(photos[i].candle < photos[i - 1].candle, 'the candle tells the order');
      assert.ok(photos[i].broken >= photos[i - 1].broken, 'a broken vase stays broken');
    }
    const i = photos.findIndex(p => p.broken);
    assert.ok(i > 0 && photos[i - 1].rain === photos[i].rain, 'the photos before and after the fall agree about the rain');
    assert.equal(photos[i].rain, c.is);
    assert.ok(photos.some(p => p.rain));
    same([...order].sort(), photos.map((_, i) => i));
    assert.ok(order.some((n, i) => n !== i));
  },
};

// ---------- one culprit, and every trace needed ----------
function check(round, level, made) {
  const { people, answer, clues } = round;
  assert.equal(clues.length, level + 2);
  assert.equal(people.length, level + 3);
  assert.ok(people[answer]);
  unique(people.map(p => p.id));
  unique(clues.map(c => c.kind));
  assert.ok(clues.filter(c => D.KINDS[c.kind].chip).length <= 2, 'at most two things written on a card');
  assert.ok(clues.filter(c => D.body[c.kind]).length <= 1);
  if (!made) assert.ok(clues.some(c => D.KINDS[c.kind].group === 'wear') && clues.some(c => D.KINDS[c.kind].group === 'reason'));
  unique(clues.filter(c => c.bit != null).map(c => c.bit));
  for (const p of people) {
    assert.equal(p.name, characters[p.id].name);
    assert.ok(Number.isInteger(p.look) && p.look >= 0 && p.look < 32);
  }
  for (const key of ['room', 'kg', 'time']) {
    const told = people.map(p => p[key]).filter(x => x !== undefined);
    if (told.length) { assert.equal(told.length, people.length, key + ' on every card'); unique(told); assert.ok(told.every(n => n > 0 && n < 1000)); }
  }
  for (const c of clues) {
    localized(D.text(c));
    assert.ok(D.fits(c, people[answer]), c.kind + ' fits the culprit');
    assert.equal(people.filter(p => !D.fits(c, p)).length, 1, c.kind + ' rules out one animal');
    if (/photo|music/.test(c.kind)) assert.ok(c.on || c.bit === 4, 'a picture shows a thing, never its absence');
    TASK[c.kind](c.task, c, people);
  }
  // Any order, any subset: k traces leave count + 1 - k people. So one is left only with all of them.
  for (let subset = 0; subset < 1 << clues.length; subset++) {
    const seen = clues.filter((_, i) => subset & (1 << i));
    const left = people.filter(p => seen.every(c => D.fits(c, p)));
    assert.equal(left.length, people.length - seen.length);
    if (left.length === 1) assert.equal(left[0], people[answer]);
  }
}

const recent = new Map();
function fresh(name, values, avoid, total) {
  const history = recent.get(name) || [], previous = history.slice(-avoid);
  for (const id of values) {
    assert.ok(!previous.includes(id), name + ' repeated too soon: ' + id);
    if (history.length < total) assert.ok(!history.includes(id), name + ' skipped a new option');
    history.push(id);
  }
  recent.set(name, history);
}
const met = new Set(), kinds = [new Map(), new Map(), new Map(), new Map()], told = new Set();
for (let i = 0; i < 12000; i++) {
  if (i < 36 || i % 127 === 0) ({ DCases: cases, DClues: D } = load());   // a reload starts from what was saved
  const level = 1 + (i % 3), forced = i < 36 ? locations[i % 6].id : null;
  const round = cases.make(level, forced);
  check(round, level);
  if (forced) assert.equal(round.location, forced);
  assert.ok(cases.byPlace[round.location].some(s => s.id === round.id));
  assert.equal(round.spots.length, round.clues.length);
  round.spots.forEach((a, n) => round.spots.forEach((b, m) => assert.ok(n <= m || Math.hypot((a[0] - b[0]) * 1.5, a[1] - b[1]) > 16, 'traces side by side')));
  fresh('places', [round.location], 3, 6);
  fresh(round.location, [round.id], 4, 6);
  fresh('cast', [round.people[round.answer].id], 10, 20);
  met.add(round.id);
  for (const c of round.clues) { kinds[level].set(c.kind, (kinds[level].get(c.kind) || 0) + 1); told.add(D.text(c).ca); }
}
assert.equal(met.size, 36);
for (const level of [1, 2, 3]) for (const k of D.names) {
  // no fur colour has the five animals the third level needs
  if (level < 3 || k !== 'tuft') assert.ok(kinds[level].get(k) > 40, `level ${level} never brings ${k}`);
}
assert.equal(told.size, say.length, 'every sentence a trace can say is used');
assert.ok(JSON.stringify(store.data).length < 1500, 'history must stay bounded');

// A kind she missed comes back in the next case that can bring it, and leaves the list once she reads it right.
cases.review('reach', true);
same(Array.from(cases.weak()), ['reach']);
assert.ok([1, 2, 3].some(() => cases.make(2).clues.some(c => c.kind === 'reach')));
cases.review('reach', false);
assert.equal(cases.weak().length, 0);

// ---------- a case one twin makes for the other: whatever she chooses, it comes out ----------
for (let i = 0; i < 4000; i++) {
  const level = 1 + (i % 3), draft = { story: pick(stories).id, who: i % 20, look: i % 32, kinds: [], at: [], level, by: 1 + (i % 2) };
  while (draft.kinds.length < level + 2) {
    const free = D.names.filter(k => cases.allowed(k, draft.kinds, draft));
    assert.ok(free.length, 'she can always leave one more trace');
    draft.kinds.push(pick(free)); draft.at.push([50, 50]);
  }
  assert.ok(D.names.every(k => !cases.allowed(k, draft.kinds, draft)));
  const saved = cases.mended(JSON.parse(JSON.stringify(draft))), round = cases.from(saved);
  check(round, level, true);
  assert.equal(round.people[round.answer].id, draft.who);
  assert.equal(round.people[round.answer].look, draft.look);
  same(round.clues.map(c => c.kind), draft.kinds);
  assert.ok(cases.byPlace[round.location].some(s => s.id === draft.story));
}
for (const bad of [null, 'x', {}, { story: 'cake', who: 0, look: 1, level: 1, kinds: ['tuft', 'prints', 'lock'], at: [[1, 1], [1, 1], [1, 1]] }, { story: 'cake', who: 99, look: 1, level: 1, kinds: ['route', 'order', 'lock'], at: [[1, 1], [1, 1], [1, 1]] }]) assert.equal(cases.mended(bad), null);

// ---------- the drawings, the 36 reconstructions and the three secret friends ----------
{
  const window = { Mellis: { store: memory(), shuffle, pick, t: x => x.ca } }, box = vm.createContext({ window, Math: Object.create(Math, { random: { value: random } }) });
  for (const f of ['art', 'clues', 'cases', 'traces', 'props', 'friends', 'plays', 'labels-data', 'book']) vm.runInContext(readFileSync(new URL(`../games/detective/${f}.js`, import.meta.url), 'utf8'), box);
  const F = window.DFriends;
  same(Object.keys(window.DPlays).sort(), [...stories.map(s => s.id), ...F.STORIES.map(s => s.id), 'party', 'gift'].sort());
  same(Object.keys(window.DBeats).sort(), [...stories.map(s => s.id), 'gift'].sort());   // every culprit says goodbye
  const { read, PRIZES } = window.DBook, e = { who: 3, look: 9 };
  unique(PRIZES.map(p => p.id));
  for (const p of PRIZES) { localized(window.DLabels.prizes[p.id]); assert.ok(!/undefined|NaN/.test(p.draw())); }
  same(PRIZES.filter(p => p.place).map(p => p.place), locations.map(l => l.id));   // a finished place always gives one
  same(read(null, [{ ...e, id: 'cake', g: false }, { s: {}, item: '🧁' }, null, { ...e, id: 'cake', g: true }]), { cake: { ...e, g: 1 } });   // the first time, from the album
  same(read({ moon: { ...e, g: 0 }, nobody: e, gem: { who: 99, look: 1 }, key: 'x' }, 'x'), { moon: { ...e, g: 0 } });
  assert.equal(F.STORIES.length, 3);
  for (const s of F.STORIES) {
    assert.equal(s.traces.length, 6);
    assert.equal(Object.keys(s.looks).length, 3);
    s.traces.forEach(([art, text]) => { localized(text); assert.ok(art.startsWith('<svg')); });
    localized(s.line); localized(window.DLabels.friends[s.id]);
    for (const [k, values] of Object.entries(s.looks)) { assert.ok(values.length === 2 && values.includes(s.is[k])); values.forEach(v => assert.ok(!F.part(k, v).includes('undefined'))); }
    assert.ok(!/undefined|NaN/.test(F.draw(s.id)));
    for (let i = 0; i < 30; i++) { const look = F.sketch(s); assert.equal(Object.keys(look).filter(k => look[k] !== s.is[k]).length, 2, 'the portrait never starts right'); }
  }
  same(F.read(null), { story: 0, traces: 0, stars: [] });
  same(F.read({ story: 1, traces: 4, stars: [3] }), { story: 1, traces: 4, stars: [3] });
  same(F.read({ story: 9, traces: 9, stars: 'x' }), { story: 3, traces: 0, stars: [1, 1, 1] });
}

// Every case is a new one until the 36 are solved, wherever she goes; one can also be asked for by name.
{
  const { DCases } = load(memory()), solved = [];
  for (let i = 0; i < 36; i++) {
    const { id } = DCases.make(1 + i % 3, null, { solved });
    assert.ok(!solved.includes(id), 'a solved case came back too soon: ' + id);
    solved.push(id);
  }
  assert.ok(DCases.make(1, 'castle', { solved }).id);
  assert.equal(DCases.make(2, 'museum', { solved, story: 'moon' }).id, 'moon');
}

// ---------- the first round: three suspects and two traces that leave one, not one of the 36, and nothing saved ----------
{
  const box = memory(), { DCases, DClues } = load(box), dealt = new Set();
  for (let i = 0; i < 3000; i++) {
    const { id, ending, location, spots, clues, people, answer } = DCases.first();
    assert.ok(!DCases.find(id));
    localized(ending);
    same(clues.map(c => c.kind).sort(), ['photo', 'tuft']);
    unique(people.map(p => p.id));
    assert.equal(people.length, 3);
    same(people.filter(p => clues.every(c => DClues.fits(c, p))), [people[answer]]);
    for (const c of clues) assert.equal(people.filter(p => !DClues.fits(c, p)).length, 1, 'each trace rules out one');
    unique(people.filter(p => !clues.every(c => DClues.fits(c, p))).map(p => clues.findIndex(c => !DClues.fits(c, p))));
    for (const p of people) assert.ok([1, 2, 4].includes(p.look), 'everybody wears one thing');
    assert.ok(DCases.locations.some(l => l.id === location) && spots.length === 2 && spots.every(Boolean));
    dealt.add([location, answer, people[answer].id, people[answer].look].join());
  }
  assert.ok(dealt.size > 200);
  same(box.data, {});
}

// A blocked or broken save still deals, also when the chosen place repeats.
for (const saved of ['invalid', [], { places: 8, cast: [null, 100], bakery: {}, kinds: ['old'], puzzles: [3] }]) {
  const blocked = load({ get: () => saved, set: () => false }).DCases, ids = new Set();
  for (let i = 0; i < 6; i++) {
    const round = blocked.make(1, 'bakery');
    assert.equal(round.location, 'bakery');
    ids.add(round.id);
  }
  assert.equal(ids.size, 6);
}
console.log('detective: 12,000 cases with one culprit who needs every trace, 13 kinds of task with one answer, 36 stories acted out and dealt once each, 4,000 cases made by a twin, 3,000 first rounds, three secret friends, reloads and blocked storage passed');
