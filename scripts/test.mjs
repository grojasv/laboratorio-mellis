// Tests for the logic that runs without a page: node scripts/test.mjs
// Most of the lab's logic lives inside each game's page script (it needs the DOM), so it is covered by the browser
// test instead. What does run without a page, as it is (no code moved), is tested here:
// - Teatre de titelles: the school units (games/puppets/units/*.js) and their scene makers. Every scene, made many
//   times with every puppet colour, has a question, an answer among 2–4 different options, a label or picture for each
//   option, a stage, and (for "teach the puppet") a wrong claim only where there are 3+ options, as units.js says.
// The units use Mellis.shuffle / Mellis.pick from shared/app.js, which needs a page; plain versions stand in for them.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message.split('\n').slice(0, 8).join('\n  ')}`); }
}

// ---------- the puppet units, loaded in the order games/puppets/index.html loads them ----------
const html = readFileSync(join(root, 'games/puppets/index.html'), 'utf8');
const files = [...html.matchAll(/<script src="((?:art|units\/[\w-]+)\.js)"><\/script>/g)].map((m) => `games/puppets/${m[1]}`);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const ctx = vm.createContext({ window: { Mellis: { shuffle, pick } } });
for (const f of files) vm.runInContext(readFileSync(join(root, f), 'utf8'), ctx, { filename: f });
const { PuppetUnits: U, PuppetArt: A } = ctx.window;
const units = U.list();
const LANGS = ['ca', 'es', 'en'];
const str = (s) => typeof s === 'string' && s.trim().length > 0;

test('puppets: every unit file in the folder is loaded by the page', () => {
  assert.ok(files.includes('games/puppets/art.js') && files.includes('games/puppets/units/units.js'), `loaded: ${files.join(', ')}`);
  const inFolder = readdirSync(join(root, 'games/puppets/units')).filter((f) => f.endsWith('.js')).map((f) => `games/puppets/units/${f}`);
  assert.deepEqual(inFolder.filter((f) => !files.includes(f)), [], 'a unit file the page does not load');
  assert.ok(units.length >= 2, `${units.length} units`);
});

test('puppets: units have a stable id, their own order, a name, a poster, a backdrop and a costume', () => {
  const ids = new Set(), orders = new Set();
  for (const u of units) {
    assert.ok(/^[\w-]+$/.test(u.id) && !ids.has(u.id), `unit id ${u.id} missing or repeated (it keys saved stamps)`);
    assert.ok(Number.isFinite(u.order) && !orders.has(u.order), `unit ${u.id}: order missing or repeated`);
    ids.add(u.id); orders.add(u.order);
    assert.ok(str(u.name) && str(u.icon), `unit ${u.id}: name and icon`);
    assert.ok(u.poster && u.backdrop, `unit ${u.id}: poster and backdrop`);
    assert.ok(u.costume && str(u.costume.id) && str(u.costume.emoji) && str(u.costume.svg), `unit ${u.id}: costume`);
    for (const l of LANGS) assert.ok(str(u.costume.name?.[l]), `unit ${u.id}: costume name in ${l}`);
    assert.equal(U.costume(u.costume.id), u.costume, `unit ${u.id}: its costume is found by id`);
    assert.ok(Object.keys(u.scenes || {}).length > 0, `unit ${u.id}: no scenes`);
  }
  assert.ok(U.costume('magic'), 'the surprise mix has its costume');
  assert.equal(U.list()[0].order, Math.max(...units.map((u) => u.order)), 'newest first');
});

test('puppets: every scene, many times over, has a question, the answer among 2–4 options, and a way to show each option', () => {
  const colours = Object.keys(A.COLOURS);
  let made = 0;
  for (const u of units) {
    for (const [topic, make] of Object.entries(u.scenes)) {
      for (let i = 0; i < 150; i++) {
        const puppet = { colour: colours[i % colours.length], eyes: 'round', hair: 'none', extra: 'none' };
        const s = make({ puppet });
        const w = `${u.id}:${topic}`;
        made++;
        assert.ok(str(s.q) && str(s.a), `${w}: question and answer line`);
        assert.ok(str(s.stage), `${w}: a stage`);
        assert.ok(Array.isArray(s.opts) && s.opts.length >= 2 && s.opts.length <= 4, `${w}: ${s.opts?.length} options`);
        assert.equal(new Set(s.opts.map(String)).size, s.opts.length, `${w}: options repeat: ${s.opts.join(' | ')}`);
        assert.ok(s.opts.includes(s.ans), `${w}: the answer ${s.ans} is not an option`);
        for (const v of s.opts) {
          const shown = s.pic ? s.pic(v) : s.label ? s.label(v) : v;
          assert.ok(str(String(shown)), `${w}: option ${v} shows nothing`);
        }
        if (s.line !== undefined) assert.ok(str(s.line), `${w}: an empty finale line`);
        if (s.claim) {
          assert.ok(s.opts.length >= 3, `${w}: "teach the puppet" needs 3+ options`);
          for (const v of s.opts) if (v !== s.ans) assert.ok(str(s.claim(v)), `${w}: no claim for ${v}`);
        }
      }
    }
  }
  assert.ok(made > 0);
});

// ---------- La baralla de la Pica: 48 Wonder Cards + constructive dealing + booster pack ----------
const cardScripts = [
  'learn/animals/animals-data.js',
  'learn/body/body-data.js',
  'learn/town/town-data.js',
  'games/cards/wonders-data.js',
  'games/cards/space-data.js',
  'games/cards/dinos-data.js',
  'games/cards/inventions-data.js',
  'games/cards/cards-engine.js',
];
const cardsCtx = vm.createContext({ window: { Mellis: { shuffle, pick } } });
for (const f of cardScripts) vm.runInContext(readFileSync(join(root, f), 'utf8'), cardsCtx, { filename: f });
const { PICA_WONDERS: WONDERS, PICA_ENGINE: PICA } = cardsCtx.window;

test('cards: 48 Wonder Cards across 4 sets of 12 with unique ids, exact rarities, CA/ES/EN facts and unique SVG ids', () => {
  assert.equal(WONDERS.length, 48, `expected 48 Wonder Cards, got ${WONDERS.length}`);
  const ids = new Set(), nums = new Set(), svgIds = new Set();
  const bySet = {};
  for (const c of WONDERS) {
    assert.ok(/^[\w-]+$/.test(c.id) && !ids.has(c.id), `card id ${c.id} missing or repeated`);
    assert.ok(Number.isInteger(c.num) && c.num >= 1 && c.num <= 48 && !nums.has(c.num), `card ${c.id}: invalid/duplicate num ${c.num}`);
    ids.add(c.id); nums.add(c.num);
    (bySet[c.set] = bySet[c.set] || []).push(c);
    assert.ok(str(c.emoji) && str(c.color), `card ${c.id}: emoji and color`);
    for (const l of LANGS) {
      assert.ok(str(c.name?.[l]), `card ${c.id}: missing name.${l}`);
      assert.ok(str(c.fact?.[l]), `card ${c.id}: missing fact.${l}`);
      assert.ok(!/https?:|@/.test(c.fact[l]), `card ${c.id}: url/email in fact.${l}`);
    }
    assert.ok(!/[¡¿]/.test(c.fact.ca) && !/[¡¿]/.test(c.name.ca), `card ${c.id}: opening ¡/¿ in Catalan`);
    assert.ok(str(c.svg) && c.svg.includes('viewBox="0 0 160 120"'), `card ${c.id}: SVG viewBox 160x120`);
    assert.ok(!/<(?:text|script|style)\b/i.test(c.svg), `card ${c.id}: forbidden SVG tag`);
    for (const m of c.svg.matchAll(/\bid="([^"]+)"/g)) {
      assert.ok(!svgIds.has(m[1]), `card ${c.id}: duplicate SVG id "${m[1]}" across the 48 cards`);
      svgIds.add(m[1]);
    }
  }
  assert.deepEqual(Object.keys(bySet).sort(), ['dinos', 'inventions', 'space', 'wonders']);
  for (const [set, list] of Object.entries(bySet)) {
    assert.equal(list.length, 12, `set ${set} has ${list.length} cards`);
    const counts = { common: 0, rare: 0, legendary: 0 };
    list.forEach((c) => { counts[c.rarity] = (counts[c.rarity] || 0) + 1; });
    assert.deepEqual(counts, { common: 7, rare: 4, legendary: 1 }, `set ${set} rarity split`);
  }
});

test('cards: constructive dealing guarantees >= 1 valid combo across all decks, difficulties and 2/3 players', () => {
  for (const deck of ['numbers', 'nature', 'words', 'mix']) {
    for (const difficulty of ['starter', 'expert']) {
      for (const players of [2, 3]) {
        for (let run = 0; run < 15; run++) {
          const session = PICA.dealSession({ deck, difficulty, players, count: 5 });
          assert.equal(session.length, 5);
          for (const deal of session) {
            const w = `${deck}/${difficulty}/${players}p/${deal.target.id}`;
            assert.equal(deal.hands.length, players, `${w}: hands count`);
            assert.equal(deal.market.length, 2, `${w}: market count`);
            const allCards = [...deal.hands.flat(), ...deal.market];
            assert.equal(new Set(allCards.map((c) => c.uid)).size, allCards.length, `${w}: duplicate cards on table`);
            for (const h of deal.hands) assert.equal(h.length, 3, `${w}: hand size 3`);
            for (const l of LANGS) assert.ok(str(deal.target.title?.[l]), `${w}: title.${l}`);
            const solved = PICA.findValidCombo(deal.hands, deal.market, deal.target);
            assert.ok(solved && deal.target.check(solved.combo), `${w}: unsolvable deal!`);
          }
        }
      }
    }
  }
});

test('cards: booster pack respects star count, 3-star golden foil guarantee and duplicate fusion', () => {
  for (const stars of [1, 2, 3]) {
    const res = PICA.openBooster(stars, {}, WONDERS);
    assert.equal(res.drawn.length, stars);
    if (stars === 3) {
      const last = res.drawn[2];
      assert.equal(last.gold, true, '3-star last card must be Golden Foil');
      assert.equal(res.nextAlbum[last.card.id], 2);
    }
  }
  // Duplicate fusion: if every card is owned at level 1, any drawn card must fuse to level 2!
  const allOwned = Object.fromEntries(WONDERS.map((c) => [c.id, 1]));
  const fused = PICA.openBooster(2, allOwned, WONDERS);
  for (const d of fused.drawn) {
    assert.equal(d.gold, true);
    assert.equal(d.status, 'fused');
    assert.equal(fused.nextAlbum[d.card.id], 2);
  }
});

// ---------- La impremta boja: the pages, the checks and what a printed page brings ----------
const pressCtx = vm.createContext({ window: {} });
for (const f of ['games/press/press-data.js', 'games/press/press-core.js', 'games/press/press-art.js']) vm.runInContext(readFileSync(join(root, f), 'utf8'), pressCtx, { filename: f });
const { PRESS_BOOKS: PRESS, PRESS_CORE: PC, PressArt: PA } = pressCtx.window;

test('press: 12 books in 3 levels, four-line pages in each language (two in Catalan), a drawing each, the same ids in shared/rewards.js', () => {
  assert.equal(PRESS.length, 12);
  for (const n of [1, 2, 3]) assert.equal(PRESS.filter((b) => b.level === n).length, 4, `level ${n}`);
  assert.equal([...PA.ids].sort().join(), [...PRESS.map((b) => b.id)].sort().join(), 'a drawing per book');
  const reader = /const PRESS = \{([^}]*)\}/.exec(readFileSync(join(root, 'shared/rewards.js'), 'utf8'))[1];
  assert.equal([...reader.matchAll(/(\w+): '([^']+)'/g)].map((m) => m[1] + m[2]).join(), PRESS.map((b) => b.id + b.e).join(), 'the trophy room knows them, in the same order');
  for (const b of PRESS) for (const l of LANGS) {
    assert.ok(str(b.title[l]), `${b.id}: title.${l}`);
    const pages = PC.pagesOf(b, l);
    assert.ok(pages.length >= (l === 'ca' ? 2 : 1), `${b.id} ${l}: ${pages.length} pages`);
    pages.forEach((p) => assert.equal(p.length, PC.LINES, `${b.id} ${l}: four lines`));
    if (l === 'ca') pages.flat().forEach((x) => assert.ok(!/[¡¿]/.test(x.text), `${b.id}: opening ¡/¿ in Catalan`));
  }
});
test('press: every line can be worked in each of its ways: letters that fit, five moving tiles at most, two gaps at most, no wrong choice that is also right', () => {
  for (const b of PRESS) for (const l of LANGS) for (const src of PC.pagesOf(b, l).flat()) {
    const w = `${b.id} ${l} «${PC.plain(src.text)}»`;
    assert.ok(/^[cbg]{1,3}$/.test(src.kinds), `${w}: kinds ${src.kinds}`);
    assert.ok(/^[¿¡]?\p{Lu}.*[.!?]$/u.test(PC.plain(src.text)), `${w}: starts with a capital, ends with its mark`);
    if (src.kinds.includes('c')) assert.ok(PC.cellsOf(PC.plain(src.text)).cells.length <= PC.MAX_CELLS, `${w}: too long to cut`);
    if (src.kinds.includes('g')) {
      const gaps = PC.gapParts(src.text).filter((p) => p.right != null);
      assert.ok(gaps.length >= 1 && gaps.length <= 2, `${w}: ${gaps.length} gaps`);
      gaps.forEach((g) => assert.ok(g.opts.length >= 2 && g.opts.length <= 3 && new Set(g.opts).size === g.opts.length, `${w}: options ${g.opts}`));
    }
    if (src.kinds.includes('b')) {
      const tiles = [...PC.tilesOf(src.tiles)];
      assert.ok(tiles.length - PC.fixedOf(src.tiles) <= 5 && tiles.length >= 3, `${w}: ${tiles.length} tiles`);
      assert.equal(new Set(tiles).size, tiles.length, `${w}: a tile twice`);
      const [a, z] = PC.marks(PC.plain(src.text));
      assert.equal(a + PC.cap(tiles.join(' ')) + z, PC.plain(src.text), `${w}: the tiles make the line`);
      for (const other of src.also) assert.deepEqual(PC.permutations(tiles).filter((p) => p.join(' ') === other).length, 1, `${w}: "${other}" is not an order of its tiles`);
    }
    for (const kind of src.kinds) {
      const x = PC.makeLine(src, kind);
      assert.ok(!PC.isRight(x) && !PC.complete(x), `${w} ${kind}: not done yet`);
      PC.solve(x);
      assert.ok(PC.complete(x) && PC.isRight(x), `${w} ${kind}: solved is right`);
      assert.equal(PC.printed(x), PC.plain(src.text), `${w} ${kind}: prints clean`);
    }
  }
});
test('press: no wrong choice makes a real word that a silly page could defend (a goat bleats: bala; the wave: ola; the drink: rum)', () => {
  const traps = { ca: ['bala', 'balen', 'bales', "l'ola", 'bombola', 'baca'], es: ['pero', 'baro', 'caro', 'coro', 'hola'], en: ['rum', 'bred', 'their', 'flower', 'sale'] };
  for (const b of PRESS) for (const l of LANGS) for (const src of PC.pagesOf(b, l).flat()) {
    const parts = PC.gapParts(src.text);
    const all = parts.reduce((out, p) => out.flatMap((s) => (p.right == null ? [s + p] : p.opts.map((o) => s + o))), ['']);
    for (const s of all.filter((x) => x !== PC.plain(src.text))) for (const w of traps[l]) assert.ok(!` ${s.toLowerCase().replace(/[¡¿.!?]/g, '')} `.includes(` ${w} `), `${b.id} ${l}: "${s}" has "${w}"`);
  }
});
test('press: the tiles never lie in the tray in an order that is right, so tapping them left to right does not pay', () => {
  for (const b of PRESS) for (const lang of ['ca', 'es', 'en']) for (const src of PC.pagesOf(b, lang).flat().filter((x) => x.kinds.includes('b'))) {
    const tiles = PC.tilesOf(src.tiles), fixed = PC.fixedOf(src.tiles), ways = PC.permutations(tiles).filter((p) => !fixed || p[0] === tiles[0]);
    assert.ok(ways.some((p) => ![tiles.join(' '), ...src.also].includes(p.join(' '))), `${b.id} (${lang}): every order is right`);
    for (let n = 0; n < 60; n++) {
      const l = PC.makeLine(src, 'b');
      l.ans = [...l.ans, ...l.order];
      assert.ok(!PC.isRight(l), `${b.id} (${lang}): "${PC.printed(l)}"`);
    }
  }
});
test('press: a page mixes its tasks: all three kinds the first time, at least two every other time', () => {
  for (const b of PRESS) for (const l of LANGS) for (const times of [0, 1, 2, 3, 4, 5]) {
    const kinds = new Set(PC.job(b, l, times).lines.map((x) => x.kind)).size;
    assert.ok(kinds >= (times < PC.pagesOf(b, l).length ? 3 : 2), `${b.id} ${l}, printing ${times + 1}: ${kinds} kinds`);
  }
});
test('press: a page in progress comes back exactly, with its misses, and odd saved data is no page', () => {
  const book = PRESS.find((b) => b.id === 'dog');
  for (const lang of LANGS) for (const times of [0, 1]) {
    const j = { ...PC.job(book, lang, times), at: 1, step: 'work', editing: false };
    PC.solve(j.lines[0]);
    const s = JSON.parse(JSON.stringify(PC.pack({ book, lang, jobs: { [lang]: j } })));
    const was = PC.unpack(PRESS, s);
    assert.ok(was, `${lang} ${times}: it comes back`);
    assert.equal(JSON.stringify(PC.pack(was)), JSON.stringify(s), 'the same page, letter by letter');
    // in the proof, one line missed once
    j.lines.forEach((x) => PC.solve(x));
    Object.assign(j, { step: 'proof' });
    Object.assign(j.lines[0], { printed: true });
    Object.assign(j.lines[1], { jams: 1, jamAns: 'x' });
    assert.equal(JSON.stringify(PC.unpack(PRESS, PC.pack({ book, lang, jobs: { [lang]: j } })).misses), JSON.stringify({ [`dog-${lang}-1`]: 1 }));
    // she left while the 2nd miss was being shown: the right line is there
    const odd = PC.pack({ book, lang, jobs: { [lang]: j } });
    odd.jobs[lang].lines[1].jams = 2;
    if (odd.jobs[lang].lines[1].kind === 'b') odd.jobs[lang].lines[1].ans.reverse().sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : 0));
    const back = PC.unpack(PRESS, odd).jobs[lang].lines[1];
    assert.ok(back.shown && PC.isRight(back) && !back.printed);
  }
  const good = () => JSON.parse(JSON.stringify(PC.pack({ book, lang: 'ca', jobs: { ca: { ...PC.job(book, 'ca', 0), at: 0, step: 'work' } } })));
  assert.ok(PC.unpack(PRESS, good()));
  const bad = [null, 'x', 7, [], {}, { v: 1, id: 'dog' }];
  for (const f of [(s) => { s.id = 'unicorn'; }, (s) => { s.v = 2; }, (s) => { s.jobs.ca.at = 9; }, (s) => { s.jobs.ca.step = 'proof'; }, (s) => { s.jobs.ca.lines.pop(); }, (s) => { s.jobs.ca.lines[0].ans = [99]; },
    (s) => { s.jobs.ca.lines[0].text = 'Una altra.'; }, (s) => { s.jobs.ca.lines[0].printed = true; }, (s) => { s.jobs.ca.lines[0].jams = -1; }, (s) => { s.jobs.ca.lines.forEach((l) => { l.jams = 1; }); }]) { const s = good(); f(s); bad.push(s); }
  bad.forEach((s, i) => assert.equal(PC.unpack(PRESS, s), null, `odd ${i}`));
  assert.equal(JSON.stringify(PC.cleanBooks(PRESS, { dog: { ca: 2, v: 9, g: 1 }, cow: 'x', ghost: { ca: -1 }, moose: { ca: 1 }, snail: null })), JSON.stringify({ dog: { ca: 2, v: 3, g: 1 } }));
  for (const x of [null, 'x', 5, []]) assert.equal(JSON.stringify(PC.cleanBooks(PRESS, x)), '{}');
});
test('press: the same marks and capital whatever the order, so only the words can look wrong', () => {
  const src = PRESS.flatMap((b) => PC.pagesOf(b, 'es').flat()).find((x) => x.kinds.includes('b') && !x.tiles.startsWith('*') && x.text.startsWith('¡')) || PC.pagesOf(PRESS[0], 'es').flat().find((x) => x.kinds.includes('b'));
  const x = PC.makeLine(src, 'b');
  x.ans = x.tiles.map((_, i) => i).reverse();
  assert.ok(/^[¿¡]?\p{Lu}.*[.!?]$/u.test(PC.printed(x)), PC.printed(x));
});
test('press: twelve new books first, never the same page twice running, then a gatecrasher in each of the next three printings; gold only with three stars', () => {
  let saved = {}, last = null;
  for (const level of [1, 2, 3]) for (let i = 0; i < 4; i++) {
    const b = PC.next(PRESS, level, 'ca', saved, last);
    assert.ok(b.level === level && b.id !== last && !saved[b.id], `a new book of level ${level}`);
    const r = PC.reward(saved, b.id, 'ca', 2, false);
    assert.ok(r.fresh && r.visitor == null && !r.gold);
    saved = r.next; last = b.id;
  }
  assert.equal(Object.keys(saved).length, 12);
  for (let i = 0; i < 12; i++) {                         // three more rounds of level 1: a gatecrasher every time
    const b = PC.next(PRESS, 1, 'ca', saved, last);
    assert.notEqual(b.id, last);
    const r = PC.reward(saved, b.id, 'ca', 3, i === 0);
    assert.ok(!r.fresh && r.visitor != null, `round ${i}: someone sneaks in`);
    saved = r.next; last = b.id;
  }
  for (const b of PRESS.filter((x) => x.level === 1)) assert.ok(saved[b.id].v === PC.VISITS && saved[b.id].g === 1, `${b.id} is full and golden`);
  assert.equal(PC.reward(saved, 'dog', 'ca', 1, false).next.dog.g, 1, 'gold is never lost');
  for (const id of PA.ids) assert.equal(new Set(PA.guestsOf(id)).size, 3, `${id}: three different gatecrashers`);
});

console.log(`test: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);
