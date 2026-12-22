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

test('radio: three independent reels, one changed picture, a detective pattern with two real examples', () => {
  const box = vm.createContext({ window: { Mellis: { pick } } });
  vm.runInContext(readFileSync(join(root, 'games/radio/premiere-data.js'), 'utf8'), box);
  const { reels, patterns, roll, detective, posterTitle, demos, reactions } = box.window.RADIO_PROMPTS;
  box.document = { getElementById: () => null };
  vm.runInContext(readFileSync(join(root, 'games/radio/theatre.js'), 'utf8'), box);
  const { envelope, directions, backdrop } = box.window.RadioTheatre;
  const levels = envelope({ getChannelData: () => [0, 0, 0.1, -0.1, 0.7, -0.7] }, 0.12);
  assert.ok(levels[0] === 0 && levels[1] > 0 && levels[2] > levels[1]);
  for (const x of reels[1]) assert.ok(!backdrop(x.sound).includes('undefined'));
  for (const x of reels[2]) assert.ok(directions[x.e]);
  assert.equal(reactions.length, reels[2].length);
  assert.equal(posterTitle([14, 13, 13]).ca, 'La padrina, la plaça i les graneres voladores');
  assert.equal(posterTitle([2, 5, 8]).ca, "El pop, l'illa i l'onada gegant");
  assert.equal(reels.length, 3);
  for (const lang of LANGS) {
    const titles = new Set();
    for (const a of reels[0].keys()) for (const b of reels[1].keys()) for (const c of reels[2].keys()) {
      titles.add(posterTitle([a, b, c])[lang]);
    }
    assert.equal(titles.size, reels[0].length * reels[1].length * reels[2].length);
    assert.ok(demos.every(s => s[lang].split(' ').length === 3 && s[lang].endsWith('.')));
    for (const reel of reels) {
      assert.ok(reel.length >= 12);
      assert.equal(new Set(reel.map(c => c.e)).size, reel.length);
      for (const card of reel) {
        assert.ok(str(card.name[lang]) && card.name[lang].split(' ').length <= 2);
        assert.ok(str(card.sound));
      }
    }
    assert.ok(patterns[lang].length >= (lang === 'en' ? 4 : 6));
    for (const [part, a, b] of patterns[lang]) {
      assert.ok(str(part) && a !== b && a.includes(part) && b.includes(part));
    }
    for (let i = 0; i < 300; i++) {
      const before = roll(), after = roll(before, i % 3);
      before.forEach((v, j) => assert.equal(after[j] !== v, j === i % 3));
      assert.ok(patterns[lang].includes(detective(after, lang)));
    }
  }
});

console.log(`test: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);
