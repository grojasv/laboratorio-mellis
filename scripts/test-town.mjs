// "El meu poble" without a browser: every need, trade, sign, route, program, era, bin and R has one right answer, every thing has its
// drawing, and thousands of deals of the seven missions can always be solved and never start solved.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let seed = 7;
const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(random() * a.length)];
// no browser behind the drawings: whatever they ask for takes everything and gives nothing
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : nothing), set: () => true, apply: () => nothing });
const window = { Mellis: new Proxy({ shuffle, pick }, { get: (o, k) => (k in o ? o[k] : nothing) }) };
const box = vm.createContext({ window, document: nothing, Math: Object.create(Math, { random: { value: random } }) });
const load = (f) => vm.runInContext(readFileSync(new URL(`../learn/town/${f}.js`, import.meta.url), 'utf8'), box, { filename: f });
['town-data', 'town-core', 'town-art', 'town-houses', 'town-ground', 'town-inside'].forEach(load);
window.TK = nothing;
['town-era', 'town-time', 'town-care'].forEach(load);
const { TOWN: T, TOWN_CORE: C, TOWN_ART: A, TOWN_INSIDE, TOWN_TIME_ART: TIME, TOWN_CARE_ART: CARE, TOWN_ERA: ERA } = window;

const LANGS = ['ca', 'es', 'en'], ids = T.PLACES.map((p) => p.id);
const all = (x) => LANGS.forEach((l) => assert.ok(x && typeof x[l] === 'string' && x[l].trim(), JSON.stringify(x)));
const unique = (list, what) => assert.equal(new Set(list).size, list.length, what);
const drawn = (svg, what) => { assert.ok(typeof svg === 'string' && svg.length > 40 && !/undefined|NaN/.test(svg), `${what} has its drawing`); };
const NB = 1000;
const test = (name, fn) => { fn(); console.log(`✓ ${name}`); };

test('town: twelve places, each with its worker, sign, front, roof and inside, and one door of its own', () => {
  assert.equal(ids.length, 12);
  for (const p of T.PLACES) { // the park is open ground: no front, no roof
    [p.name, p.in, p.fact, p.job.the, p.job.does, p.job.tool.the].forEach(all);
    [[A.sign(p.id), 'sign'], ...(p.id === 'park' ? [] : [[A.front(p.id), 'front'], [A.roof(p.id), 'roof']]), [A.person(p.id), 'worker'], [TOWN_INSIDE(p.id, '0 0 200 172'), 'inside']].forEach(([s, w]) => drawn(s, `${p.id} ${w}`));
    assert.equal(C.placeAt(C.door(p.id)), p.id);
    assert.match(TOWN_INSIDE(p.id, ''), /hitme/, `${p.id}: one thing to do inside`);
  }
  unique(Object.values(C.AT).map((a) => a.node), 'doors');
  LANGS.forEach((l) => { unique(T.PLACES.map((p) => p.name[l]), `names ${l}`); unique(T.PLACES.map((p) => p.job.the[l]), `workers ${l}`); unique(T.PLACES.map((p) => p.job.tool.e), 'tools'); });
  for (const a of C.NODES) for (const b of C.NODES) { const w = C.way(a, b); assert.ok(w && w[0] === a && w[w.length - 1] === b && w.every((n, i) => !i || C.near(w[i - 1]).includes(n)), `${a} → ${b}`); }
});

test('town: a day has eight neighbours with eight different doors, one rush that never comes first, and what she missed comes back', () => {
  for (const n of T.NEEDS) { all(n.t); assert.ok(ids.includes(n.place) && A.LOOK[n.who], n.e); }
  ids.forEach((id) => assert.ok(T.NEEDS.filter((n) => n.place === id).length >= 2, id));
  // no need names its own door: she has to know it
  for (const n of T.NEEDS) for (const l of LANGS) assert.ok(!n.t[l].toLowerCase().includes(T.PLACES.find((p) => p.id === n.place).name[l].toLowerCase()), n.t[l]);
  for (let i = 0; i < NB; i++) {
    const weak = shuffle(ids.slice()).slice(0, 3), day = C.dayDeal(8, weak).map((x) => x.place);
    unique(day, 'places'); assert.equal(day.length, 8);
    assert.ok(day.indexOf('fire') >= 3 && weak.filter((x) => day.includes(x)).length >= 2, String(day));
    const at = C.waitAt(day[0], null), w = C.way(at, C.door(day[0]));
    assert.ok(w.length >= 4 && w.length <= 9);
    const j = C.jobsDeal(6, 4, weak); unique(j.who, 'who'); unique(j.tools, 'tools'); assert.equal(j.who.length + j.tools.length, 10);
  }
});

test('town: first visit deals three distinct neighbours ending with fire, near their doors, and varies on restart', () => {
  let prev = null;
  for (let i = 0; i < NB; i++) {
    const deal = C.firstDeal(prev);
    assert.equal(deal.length, 3);
    unique(deal.map((x) => x.place), 'first-visit places');
    unique(deal.map((x) => x.who), 'first-visit neighbours');
    assert.equal(deal[2].place, 'fire');
    assert.equal(C.way(deal[0].at, C.door(deal[0].place)).length, 2, 'first neighbour stands right beside the door');
    assert.equal(C.way(deal[1].at, C.door(deal[1].place)).length, 4, 'second neighbour stands around the corner');
    assert.equal(C.way(deal[2].at, C.door(deal[2].place)).length, 4, 'third neighbour stands near the fire station');
    if (prev) {
      assert.notEqual(deal[0].place, prev[0].place, 'restart changes the first neighbour');
      assert.notEqual(deal[2].id, prev[2].id, 'restart changes the fire call');
    }
    prev = deal;
  }
});

test('town: the plan takes four signs that nothing else tells, and the dog\'s three ways turn at least once', () => {
  C.MAPPED.forEach((id) => drawn(A.sign(id), id));
  for (let i = 0; i < NB; i++) {
    const { blanks, routes } = C.planDeal();
    unique(blanks, 'blanks'); assert.ok(blanks.length === 4 && !blanks.includes('square') && !blanks.includes('park'));
    assert.equal(routes.length, 3); unique(routes.map((r) => r.to), 'ends');
    for (const r of routes) assert.ok(r.way.length >= 5 && C.bends(r.way) >= 1 && r.way[0] === C.door(r.from) && r.way[r.way.length - 1] === C.door(r.to));
  }
});

test('town: en Bip can always reach the parcel, in seven orders or fewer, and only one of the three flags is where it stops', () => {
  for (let i = 0; i < NB; i++) {
    for (const d of C.botDeal()) { const e = C.run(d.start, d.best); assert.ok(!e.bump && e.n === C.door(d.place) && d.best.length >= 2 && d.best.length <= 7, JSON.stringify(d)); }
    const read = C.readDeal(3); assert.equal(read.length, 3);
    for (const r of read) {
      const e = C.run(r.start, r.prog);
      assert.ok(!e.bump && e.n === r.end && C.turns(r.prog) >= 1);
      assert.equal(r.opts.length, 3); unique(r.opts, 'flags'); assert.ok(r.opts.includes(r.end) && !r.opts.includes(r.start.n));
      assert.ok(r.opts.includes(C.run(r.start, C.mirror(r.prog)).n), 'one flag is left and right mixed up');
    }
  }
});

test('town: every thing of the square in its three times, what cannot be there yet, and the orders from the oldest to today\'s', () => {
  Object.values(T.ERAS).forEach(all);
  assert.deepEqual(Object.keys(T.SPOTS).sort(), [...ERA.ROUND].sort(), 'every thing that changes has its words');
  Object.entries(T.SPOTS).forEach(([k, s]) => ['old', 'mid', 'now'].forEach((e) => { all(s[e]); drawn(ERA.SPOT[k][e](), `${k} ${e}`); }));
  Object.keys(ERA.WITH).forEach((id) => ['old', 'mid', 'now'].forEach((e) => drawn(ERA.houseOf(id, e), `${id} ${e}`)));
  for (const s of T.STRAY) { assert.ok(TIME.HIDE[s.id] && s.in.includes('old') && !s.in.includes('now'), s.id); drawn(TIME.IT[s.id], s.id); }
  unique(T.ORDERS.flatMap((o) => o.items.slice(0, 2).map((x) => x[0])), 'things of other times');
  for (const o of T.ORDERS) { all(o.say); assert.equal(o.items.length, 3); for (const [id, name] of o.items) { all(name); drawn(TIME.IT[id], id); } LANGS.forEach((l) => unique(o.items.map((x) => x[1][l]), o.id)); }
  T.ASK.forEach(all);
  for (let i = 0; i < NB; i++) {
    const d = C.timeDeal(); unique(d.stray.flatMap((s) => s.ids), 'strays');
    d.stray.forEach((s) => s.ids.forEach((id) => assert.ok(T.STRAY.find((x) => x.id === id).in.includes(s.era), `${id} in ${s.era}`)));
    assert.equal(String(d.stray.map((s) => s.ids.length)), '2,3'); unique(d.orders.map((o) => o.id), 'orders');
    d.orders.forEach((o) => { const right = T.ORDERS.find((x) => x.id === o.id).items.map((x) => x[0]); assert.ok(String(o.shown) !== String(right) && String([...o.shown].sort()) === String([...right].sort())); });
  }
});

test('town: each thing goes in one bin, each case is one R, and every wish can be put in the square', () => {
  Object.values(T.BINS).forEach(all); unique(T.WASTE.map((w) => w.id), 'waste');
  for (const w of T.WASTE) { all(w.t); assert.ok(T.BINS[w.bin]); drawn(CARE.IT[w.id], w.id); }
  for (const c of T.CASES) { all(c.t); assert.ok(T.RS[c.r]); assert.equal(CARE.CASE[c.id].length, 2); CARE.CASE[c.id].forEach((s) => drawn(s, c.id)); assert.notEqual(CARE.CASE[c.id][0], CARE.CASE[c.id][1], `${c.id} changes`); }
  Object.keys(T.RS).forEach((r) => { all(T.RS[r].name); all(T.RS[r].t); assert.ok(T.CASES.filter((c) => c.r === r).length >= 2, r); });
  Object.values(T.WISHES).forEach(all);
  for (let i = 0; i < NB; i++) {
    const d = C.careDeal(); unique(d.waste, 'waste'); assert.equal(d.waste.length, 7);
    assert.equal(new Set(d.waste.map((id) => T.WASTE.find((w) => w.id === id).bin)).size, 5, 'every bin is needed');
    assert.equal(new Set(d.cases.map((id) => T.CASES.find((c) => c.id === id).r)).size, 4, 'one case of each R');
  }
});
console.log('town: all good');
