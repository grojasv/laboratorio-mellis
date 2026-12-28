// Tests for the logic that runs without a page: node scripts/test.mjs
// Most of the lab's logic lives inside each game's page script (it needs the DOM), so it is covered by the browser
// test instead. What does run without a page, as it is (no code moved), is tested here:
// - Teatre de titelles: the school units (games/puppets/units/*.js) and their scene makers. Every scene, made many
//   times with every puppet colour, has a question, an answer among 2–4 different options, a label or picture for each
//   option, a stage, and (for "teach the puppet") a wrong claim only where there are 3+ options, as units.js says.
// - L'escola dels monstres: the orders of the six levels, the marking, the words that come back and the room in the school.
// - El bosc de la Nou: every deck of pairs (one right partner for every card), the blanket of Què falta? and the singing path.
// - La baralla de la Pica: the Wonder Cards, the dealing and the booster packs.
// - Taller Mellis: the crafts of the season, the cork board's storage, and the geometry of the folded paper.
// - Passaport lector: the questions of the die, and the lands of old and odd books.
// - El conte desendreçat (Contes en veu alta): both sheets of every branch of every story, their accepted orders, their
//   linking words in the three languages, and three questions per story.
// - Bons amics: every story and feeling, and every act, mission and finale played on a stage that only checks.
// The units use Mellis.shuffle / Mellis.pick from shared/app.js, which needs a page; plain versions stand in for them.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
import { corners as cornerDefs, housesFile } from './houses.mjs';
import { NOW, OLD } from './house-saves.mjs';
import * as theatre from '../speech/puppets/lines.mjs';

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

test('puppets: extra topic packs are marked extra, have 6 distinct topics (>= 2 interactive, >= 3 opts always), never called Unit 3', () => {
  const extras = units.filter((u) => u.extra);
  assert.ok(extras.length >= 4, `expected 4 extra topic packs, got ${extras.length}`);
  const samplePuppet = { colour: 'pink', eyes: 'round', hair: 'none', extra: 'none' };
  for (const u of extras) {
    assert.ok(!/unit\s*3/i.test(u.name), `extra pack ${u.id} must never be called Unit 3`);
    assert.ok(u.order < 0, `extra pack ${u.id} order should stay below school units`);
    const topics = Object.keys(u.scenes);
    assert.ok(topics.length >= 6, `extra pack ${u.id} needs >= 6 distinct scene types so a 6-scene show never repeats, got ${topics.length}`);
    let doCount = 0;
    for (const t of topics) {
      let isDo = false;
      for (let i = 0; i < 12; i++) {
        const s = u.scenes[t]({ puppet: samplePuppet });
        assert.ok(s.opts.length >= 3, `${u.id}.${t}: extra pack scenes must have >= 3 options, got ${s.opts.length}`);
        if (s.interactive) isDo = true;
      }
      if (isDo) doCount++;
    }
    assert.ok(doCount >= 2, `extra pack ${u.id} needs >= 2 interactive DO scenes, got ${doCount}`);
  }
  assert.equal(units[0].id, 'u2', 'newest school unit stays first');
});

test('puppets: every role has a recorded voice of its own, and all they say is in the list to record', () => {
  const list = theatre.lines(root), cast = JSON.parse(readFileSync(join(root, 'speech/puppets/cast.json'), 'utf8')).voices;
  const box = vm.createContext({ window: { Mellis: { shuffle, pick }, PuppetArt: A } });
  for (const f of ['plays-data', 'voices']) vm.runInContext(readFileSync(join(root, `games/puppets/${f}.js`), 'utf8'), box, { filename: f });
  const { PuppetPlaysData: { PLAYS, ROLE_VOICE }, PuppetVoices: { SAY } } = box.window;
  assert.deepEqual([...new Set(Object.values(ROLE_VOICE).map((r) => r.voice))].sort(), Object.keys(cast).sort(), 'the voices of ROLE_VOICE are the ones in cast.json');
  for (const [name, v] of Object.entries(cast)) assert.ok(str(v.who) && (v.voice || v.instruct || v.ref), `cast.json, ${name}: who it is and a voice`);
  const has = new Set(list.map((x) => `${x.voice}|${x.text}`)), said = (role, text) => assert.ok(has.has(`${ROLE_VOICE[role].voice}|${text.replace(/<[^>]+>/g, '')}`), `${role}: «${text}» is not in the list`);
  for (const pl of PLAYS) {
    const who = [...new Set(['narrator', ...pl.lines.map((l) => l.speaker)])];
    assert.equal(new Set(who.map((r) => ROLE_VOICE[r].voice)).size, who.length, `${pl.id}: two who speak in it share a voice`);
    for (const l of pl.lines) { said('narrator', l.prompt); for (const x of [l.line, ...l.decoys, ...l.decoysHard]) said(l.speaker, x); }
  }
  said('wolf', "I'll huff and I'll puff and I'll blow your house down!"); said('narrator', 'turnip'); said('puppet', 'I am seven years old.'); said('puppet', 'Atishoo!');
  // the list is made by trying every way the dice can fall: whatever they give here has to be in it
  for (const u of units) for (const make of Object.values(u.scenes)) for (let i = 0; i < 150; i++) {
    const s = make({ puppet: { colour: 'pink', eyes: 'round', hair: 'tuft', extra: 'none' } });
    for (const x of [s.q, s.a, s.line, `${SAY.thanks} ${s.q}`]) if (x) said('puppet', x);
    if (s.claim && s.opts.length > 2) for (const v of s.opts) if (v !== s.ans) said('puppet', `${SAY.look} ${s.claim(v)}`);
  }
});

test('puppets: folk-tale plays have 7 valid lines, hard decoys, role voices, castable roles, and whole-phrase + word glossary', () => {
  const pCtx = vm.createContext({ window: {} });
  vm.runInContext(readFileSync(join(root, 'games/puppets/plays-data.js'), 'utf8'), pCtx, { filename: 'games/puppets/plays-data.js' });
  const { PLAYS, ROLE_VOICE, lookupWord } = pCtx.window.PuppetPlaysData;
  assert.equal(PLAYS.length, 4, 'four folk-tale plays');
  for (const pl of PLAYS) {
    assert.ok(str(pl.id) && str(pl.icon) && str(pl.backdrop), `play ${pl.id}: basics`);
    assert.ok(Array.isArray(pl.castableRoles) && pl.castableRoles.length >= 2, `play ${pl.id}: castable roles`);
    for (const l of LANGS) assert.ok(str(pl.title?.[l]) && str(pl.tagline?.[l]), `play ${pl.id}: title/tagline in ${l}`);
    assert.ok(pl.lines.length >= 6 && pl.lines.length <= 8, `play ${pl.id}: ${pl.lines.length} lines`);
    assert.ok(pl.lines.some((ln) => ln.chorus), `play ${pl.id}: has repeated chorus lines`);
    for (const [i, ln] of pl.lines.entries()) {
      const w = `${pl.id}[${i}]`;
      assert.ok(str(ln.prompt) && str(ln.line) && str(ln.speaker), `${w}: prompt, line, speaker`);
      assert.ok(ROLE_VOICE[ln.speaker], `${w}: voice config for ${ln.speaker}`);
      assert.ok(Array.isArray(ln.cast) && ln.cast.length >= 1 && ln.cast.length <= 6, `${w}: 1..6 puppets on stage`);
      assert.ok(ln.cast.some((c) => c.id === ln.speaker), `${w}: speaker ${ln.speaker} must be on stage`);
      assert.ok(Array.isArray(ln.decoys) && ln.decoys.length === 2, `${w}: 2 absurd decoys`);
      assert.ok(Array.isArray(ln.decoysHard) && ln.decoysHard.length === 2, `${w}: 2 story-coherent hard decoys`);
      const wordCount = (s) => s.trim().split(/\s+/).filter(Boolean).length;
      assert.ok(wordCount(ln.prompt) <= 8, `${w}: narrator prompt too long (${wordCount(ln.prompt)} words): ${ln.prompt}`);
      for (const dh of ln.decoysHard) {
        assert.ok(wordCount(dh) <= 7, `${w}: hard decoy too long (${wordCount(dh)} words): ${dh}`);
      }
      assert.equal(new Set([ln.line, ...ln.decoys]).size, 3, `${w}: duplicate option`);
      assert.equal(new Set([ln.line, ...ln.decoysHard]).size, 3, `${w}: duplicate hard option`);
    }
  }
  const hit = lookupWord('turnip');
  assert.ok(hit && hit.ca === 'nap' && hit.es === 'nabo', 'glossary translates turnip');
  assert.equal(lookupWord('under')?.ca, 'davall', 'glossary keeps Balearic davall');
  assert.equal(lookupWord('fox')?.ca, 'guineu', 'glossary uses guineu');
  assert.equal(lookupWord('sticks')?.ca, 'branques', 'glossary uses branques');
  assert.equal(lookupWord('huff-puff')?.ca, 'bufaré i esbufegaré', 'whole-phrase gloss for huff & puff');
});

// ---------- La Reserva de les Mellis (Aprenem: els animals) ----------
const reserveCtx = vm.createContext({ window: {} });
vm.runInContext(readFileSync(join(root, 'learn/animals/reserve-data.js'), 'utf8'), reserveCtx);
const RES = reserveCtx.window.RESERVE_DATA;
test('animals: every question that can be dealt has one right answer among three or more, and none is a repeat', () => {
  // the class of a photo is the class of the animal, and there is always more to get wrong than right
  for (const q of RES.PHOTOS) {
    assert.ok(q.ok.length >= 1 && q.ok.length <= 3 && q.ok.every((id) => RES.SAFARI.includes(id)), q.id);
    if (!q.hard) assert.deepEqual([...q.ok].sort(), [...RES.SAFARI].filter((id) => RES.SPECIES[id].group === q.id).sort(), q.id);
  }
  // when one is gone: nobody above it has food, the one it ate grows, the next one down is eaten too much
  for (const c of RES.CHAINS) {
    c.who.forEach((_, gone) => assert.deepEqual([...RES.levels(c, gone)], [...c.who].map((__, i) => (i >= gone ? 0 : gone - i === 1 ? 4 : gone - i === 2 ? 1 : 2)), `${c.id} without ${c.who[gone]}`));
    for (const k of Object.keys(RES.IF[c.id])) assert.ok(RES.IF[c.id][k].length === 2 && RES.IF[c.id][k].every((x) => x.ca && x.es && x.en), `${c.id} ${k}`), assert.equal(RES.fate(c, +k[0], +k[1]), +k[1] === k[0] - 1 ? 'more' : 'less', `${c.id} ${k}`);
    // who has to come back eats what there is too much of; no other option hunts it in that place
    const at = c.who.indexOf(c.sick.who);
    assert.ok(at > 0 && !c.sick.other.includes(c.sick.who) && c.sick.other.every((id) => RES.SPECIES[id] && c.who.indexOf(id) !== at), c.id);
  }
  // how it is born follows from its class (the ferreret and the seahorse, whose fathers carry the eggs, are never asked)
  for (const [id, [way]] of Object.entries(RES.BORN)) assert.equal(way, { mammal: 'belly', bird: 'land', reptile: 'land', amphibian: 'water', fish: 'water' }[RES.SPECIES[id].group], id);
  assert.ok(!RES.BORN.ferreret && !RES.BORN.cavallet);
  for (const id of Object.keys(RES.DEAL)) {
    const seen = {}, all = new Set();
    for (let i = 0; i < 200; i++) {
      const dealt = RES.DEAL[id](Math.random, (k) => seen[k] || 0), qs = [...(id === 'chain' ? dealt.flatMap((d) => [...d.questions]) : dealt)];
      assert.ok(qs.length >= 5 && qs.length <= 7, `${id}: ${qs.length} questions`);
      assert.equal(new Set(qs.map((q) => q.key)).size, qs.length, `${id}: the same question twice in a round`);
      for (const q of qs) {
        seen[q.id] = (seen[q.id] || 0) + 1; all.add(q.id);
        if (q.kind === 'order') { assert.deepEqual([...q.deal].sort(), [0, 1, 2, 3]); assert.notDeepEqual([...q.deal], [0, 1, 2, 3], 'dealt already in order'); continue; }
        if (q.kind === 'photo') continue;
        // the sack: some things go and some stay, and the answer is the whole set
        if (q.kind === 'sort') { const go = q.ok.split(','); assert.ok(q.options.length >= 5 && go.length >= 2 && go.length <= q.options.length - 2 && go.every((x) => q.options.includes(x)) && !go.includes('banc'), q.id); continue; }
        assert.ok(q.options.length >= 3 && new Set(q.options).size === q.options.length && q.options.includes(q.ok), JSON.stringify(q.id));
      }
      if (id === 'chain') for (const d of dealt) seen[d.chain.id] = (seen[d.chain.id] || 0) + 1;
      // out of hearts, wherever it was: the new round asks nothing of the lost one
      const lost = new Set([...qs.map((q) => q.id), ...(id === 'chain' ? dealt.map((d) => d.chain.id) : [])]);
      const next = RES.DEAL[id](Math.random, (k) => seen[k] || 0, (k) => lost.has(k)), nqs = [...(id === 'chain' ? next.flatMap((d) => [...d.questions]) : next)];
      assert.equal(nqs.length, qs.length, `${id}: the new round is shorter`);
      assert.ok(nqs.every((q) => q && !lost.has(q.id)), `${id}: a question of the lost round comes back`);
      if (i === 7) assert.ok(all.size >= { safari: 14, chain: 14, beak: 14, birth: 14, seed: 13, care: 9 }[id], `${id}: ${all.size} questions in eight rounds, what she has not seen comes first`);
    }
  }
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
        for (let run = 0; run < 150; run++) {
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
            const combos = deal.hands.reduce((all, h) => all.flatMap((c) => h.map((x) => [...c, x])), [[]]);
            assert.ok(combos.some((c) => !deal.target.check(c)), `${w}: every combination is right, so she cannot miss`);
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

test('cards: first round (?go=1) deals 3 unique goals with Pica, market swap on goal 3, and fresh deals on restart', () => {
  let prev = null;
  for (let run = 0; run < 200; run++) {
    const first = PICA.dealFirstRound(prev);
    assert.equal(first.rounds.length, 3);
    if (prev) {
      assert.notEqual(first.keys.suit, prev.suit, 'restart brings a different colour');
      assert.notEqual(first.keys.sum, prev.sum, 'restart brings a different sum');
      assert.notEqual(first.keys.match, prev.match, 'restart brings a different matching number');
    }
    prev = first.keys;

    first.rounds.forEach((deal, idx) => {
      assert.equal(deal.hands.length, 2);
      assert.equal(deal.hands[0].length, 1, `goal ${idx + 1}: Pica holds 1 fixed card`);
      assert.equal(deal.hands[1].length, 3, `goal ${idx + 1}: child holds 3 cards`);
      const all = [...deal.hands.flat(), ...deal.market];
      assert.equal(new Set(all.map((c) => c.uid)).size, all.length, `goal ${idx + 1}: no duplicate cards`);
      for (const l of LANGS) {
        assert.ok(str(deal.target.title?.[l]), `goal ${idx + 1}: title.${l}`);
        if (deal.target.say) assert.ok(str(deal.target.say[l]), `goal ${idx + 1}: say.${l}`);
      }
      const directWins = deal.hands[1].filter((c) => deal.target.check([deal.hands[0][0], c]));
      if (idx < 2) {
        assert.equal(deal.market.length, 0, `goal ${idx + 1}: no market`);
        assert.equal(directWins.length, 1, `goal ${idx + 1}: exactly 1 right card in hand`);
        assert.equal(directWins[0].uid, deal.rightUid);
      } else {
        assert.equal(deal.market.length, 2, 'goal 3: 2 market cards');
        assert.equal(directWins.length, 0, 'goal 3: no direct match in hand');
        const marketWins = deal.market.filter((c) => deal.target.check([deal.hands[0][0], c]));
        assert.equal(marketWins.length, 1, 'goal 3: exactly 1 matching card in market');
        assert.equal(marketWins[0].uid, deal.rightUid);
        const nonMatchVals = [...deal.hands[1], ...deal.market.filter((c) => c.uid !== deal.rightUid)].map((c) => c.value);
        assert.equal(new Set(nonMatchVals).size, 4, 'goal 3: all 4 non-matching numbers are distinct');
        const sol = PICA.findValidCombo(deal.hands, deal.market, deal.target);
        assert.ok(sol && sol.swap && sol.swap.player === 1, 'goal 3: solved by swapping child hand with market');
      }
    });
  }
});

// ---------- El conte desendreçat: strips and linking words for every branch of every story ----------
const readCtx = vm.createContext({ window: {} });
for (const f of ['stories', 'repair-data', 'props', 'repair-art']) vm.runInContext(readFileSync(join(root, `games/reading/${f}.js`), 'utf8'), readCtx, { filename: f });
const { MELLIS_STORIES: STORIES, MELLIS_REPAIR: R, MELLIS_REPAIR_ART: ART } = readCtx.window;
const plain = (x) => JSON.parse(JSON.stringify(x)); // arrays of the other context, for deepEqual
const everySheet = (fn) => { let n = 0; for (const s of STORIES) for (const p of R.paths(s)) for (const w of R.SHEETS) { fn(s, plain(p), w, R.sheet(s.id, p, w), `${s.id} ${p.join('-')} ${w}`); n++; } return n; };

test('reading: every branch of every story has its sheets of 4 strips (A, B, and A2, B2 with other Catalan words), from that branch, in its order, with 2 missing words', () => {
  assert.deepEqual(Object.keys(R.BOOKS).sort(), plain(STORIES.map((s) => s.id)).sort(), 'a story without strips, or strips without a story');
  for (const s of STORIES) assert.deepEqual(Object.keys(R.BOOKS[s.id]).sort(), Object.keys(s.nodes).sort(), `${s.id}: its nodes`);
  const n = everySheet((s, path, which, sh, w) => {
    assert.ok(R.validPath(s, path), w);
    assert.equal(sh.strips.length, 4, `${w}: strips`);
    assert.equal(sh.strips.filter((x) => x.gap).length, 2, `${w}: missing words`);
    const at = plain(sh.strips.map((x) => path.indexOf(x.node)));
    assert.ok(at.every((x, i) => x >= 0 && (!i || x >= at[i - 1])), `${w}: a strip from another branch or out of order`);
    assert.equal(at[3], path.length - 1, `${w}: the ending has no strip`);
  });
  assert.equal(n, 128, 'branches × sheets');
  const icons = STORIES.flatMap((s) => [...Object.values(s.nodes).map((x) => x.choices), ...Object.values(s.choiceSets || {})].filter(Array.isArray).flat().map((c) => c.icon));
  assert.deepEqual(plain(icons.filter((i) => !ART.icon(i).includes('<svg'))), [], 'a choice with no drawing (props.js)');
  everySheet((s, path, which, sh, w) => { for (const x of sh.strips) for (const a of ART.actors(x.pic)) assert.ok(a.html.includes('<svg') && (!a.on || a.on.includes('<svg')), `${w}: ${a.id} has no drawing (props.js)`); });
  assert.deepEqual([plain(R.sheetsFor('ca')), plain(R.sheetsFor('es')), plain(R.sheetsFor('en'))], [['A', 'B', 'A2', 'B2'], ['A', 'B'], ['A', 'B']]);
  assert.ok(!R.validPath(STORIES[0], ['start', 'a']) && !R.validPath(STORIES[0], null) && !R.validPath(STORIES[0], ['start', 'zz', 'e1']), 'odd saved paths are refused');
});

test('reading: the accepted orders are orders of the 4 strips, the story\'s own comes first, and a loose strip only swaps with the next', () => {
  everySheet((s, path, which, sh, w) => {
    assert.deepEqual(plain(sh.orders[0]), [0, 1, 2, 3], w);
    assert.equal(sh.orders.length, 1 + sh.strips.filter((x, i) => x.loose && i < 3).length, w);
    for (const o of sh.orders) { assert.deepEqual(plain(o).sort(), [0, 1, 2, 3], w); assert.ok(R.accepted(sh, o), w); }
    assert.ok(!R.accepted(sh, [3, 2, 1, 0]) && !R.accepted(sh, [0, 1, 2]), `${w}: a wrong order is accepted`);
  });
});

test('reading: strips are short sentences with no order clue; each gap has three different words, one line per language', () => {
  const CLUE = { ca: /^(i|però|perquè|per això|llavors|després|ara|abans|al final|finalment|primer|un dia|aleshores)\b/i, es: /^(y|pero|porque|por eso|entonces|después|ahora|antes|al final|primero|un día|luego)\b/i, en: /^(and|but|because|so(?! much)|then|now|before|after|finally|first|one day|in the end|at last)\b/i };
  const seen = {};
  for (const [id, nodes] of Object.entries(R.BOOKS)) for (const [node, b] of Object.entries(nodes)) for (const which of ['A', 'B']) for (const s of b[which] || []) {
    const w = `${id} ${node} ${which} «${s.text.en}»`;
    assert.equal(!!s.ca2, s.text.ca.includes('/'), `${w}: a second Catalan ending for every strip with a gap, and only for them`);
    for (const l of s.ca2 ? [...LANGS, 'ca2'] : LANGS) {
      const x = R.parse(l === 'ca2' ? s.ca2 : s.text[l]);
      if (l === 'ca2') { const first = R.parse(s.text.ca); assert.equal(x.short, first.short, `${w}: the same strip`); assert.notEqual(x.before + x.words[0] + x.after, first.before + first.words[0] + first.after, `${w}: other words`); }
      assert.equal(!!x.words, s.text.ca.includes('/'), `${w}: ${l} has its gap in the same strip`);
      assert.ok(x.short.length <= 64, `${w}: ${l} is ${x.short.length} letters long`);
      assert.ok(/^[«'"¡¿]?\p{Lu}/u.test(x.short) && /[.!]$/.test(x.short) && !/[,;:]\.$/.test(x.short), `${w}: ${l} is not a whole sentence: ${x.short}`);
      assert.ok(!CLUE[l.slice(0, 2)].test(x.short), `${w}: ${l} opens with an order clue`);
      const key = `${id} ${l} ${x.short}`;
      assert.ok(!seen[key], `${w}: this strip is repeated in the story`); seen[key] = 1;
      if (!x.words) continue;
      assert.equal(new Set(x.words).size, 3, `${w}: ${l} words`);
      assert.ok(x.words.every((v) => v.trim() === v && v), `${w}: ${l} an empty word`);
      const start = /[.!?] $/.test(x.before); // a word that opens a sentence has a capital in all three, one inside has none
      assert.ok(x.words.every((v) => /^\p{Lu}/u.test(v) === start), `${w}: ${l} capitals give the word away`);
      assert.ok(/\s$/.test(x.before) && /^[\s,]/.test(x.after), `${w}: ${l} spaces round the gap`);
    }
  }
});

function drawable(pic, w) {
  if (pic.includes('@guest-')) return;       // drawn as somebody of the story in R.sheet: checked there
  const a = ART.actors(pic);
  assert.ok(a.length >= 1 && a.length <= 4 && a.every((x) => str(x.html) && !/^@/.test(x.html) && !/^@/.test(x.on || '')), `${w}: ${pic}`);
}
test('reading: every strip and every part with no strip has its scenery and one to four characters the page can draw', () => {
  for (const [id, nodes] of Object.entries(R.BOOKS)) for (const [node, b] of Object.entries(nodes)) {
    assert.ok(ART.PLACES.includes(b.place) && str(ART.GROUND[b.place]), `${id} ${node}: place ${b.place}`);
    if (!b.A.length || !b.B.length) drawable(b.pic, `${id} ${node}`);   // the scene of a part with no strip
    for (const which of ['A', 'B']) for (const s of b[which] || []) {
      drawable(s.pic, `${id} ${node} ${which}`);
      assert.ok(str(ART.thumb({ ...s, place: b.place })), `${id} ${node}: thumb`);
    }
  }
});

test('reading: the pictures show who and how many the strip says, and whoever she met on her way', () => {
  everySheet((s, path, which, sh, w) => {
    for (const x of sh.strips) {
      drawable(x.pic, w);
      const ids = ART.actors(x.pic).map((a) => a.id), says = (re) => re.test(x.text.en);
      if (says(/twins/i)) assert.ok(ids.includes('@twins'), `${w}: two twins, not one girl: ${x.pic}`);
      if (says(/\balien\b/i)) assert.ok(ids.some((i) => /^@alien/.test(i)), `${w}: its three eyes: ${x.pic}`);
      if (says(/^(Mixa|Detective Mixa)/)) assert.ok(ids.includes('🐱+@cap'), `${w}: ${x.pic}`);
      if (says(/giant bubble/)) assert.ok(x.pic.includes('@bubble-giant'), w);
      if (s.id === 'sock') assert.ok(!ids.includes(path.includes('a') ? '🐶' : '🐭'), `${w}: the other thief: ${x.pic}`);
      if (s.id === 'fridge') assert.ok(!ids.includes(path.includes('a1') ? '🐭' : '🦜'), `${w}: the other visitor: ${x.pic}`);
    }
  });
});

test('reading: three different questions per story, each with three different answers in every language', () => {
  for (const s of STORIES) {
    assert.equal(s.questions.length, 3, s.id);
    for (const l of LANGS) assert.equal(new Set(s.questions.map((q) => q.q[l])).size, 3, `${s.id}: ${l} questions`);
    for (const q of s.questions) for (const l of LANGS) { assert.equal(q.options.length, 3); assert.equal(new Set(q.options.map((o) => o[l])).size, 3, `${s.id}: ${l} ${q.q[l]}`); }
  }
});

// ---------- La impremta boja: the pages, the checks and what a printed page brings ----------
const pressCtx = vm.createContext({ window: {} });
for (const f of ['games/press/press-data.js', 'games/press/press-core.js', 'games/press/press-art.js']) vm.runInContext(readFileSync(join(root, f), 'utf8'), pressCtx, { filename: f });
const { PRESS_BOOKS: PRESS, PRESS_FIRST, PRESS_CORE: PC, PressArt: PA } = pressCtx.window;

test('press: 15 books in 3 levels, four-line pages in each language (two in Catalan), a drawing each', () => {
  assert.equal(PRESS.length, 15);
  for (const n of [1, 2, 3]) assert.equal(PRESS.filter((b) => b.level === n).length, 5, `level ${n}`);
  assert.equal([...PA.ids].sort().join(), [...PRESS.map((b) => b.id)].sort().join(), 'a drawing per book');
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
test('press: fifteen new books first, never the same page twice running, then a gatecrasher in each of the next three printings; gold only with three stars', () => {
  let saved = {}, last = null;
  for (const level of [1, 2, 3]) for (let i = 0; i < 5; i++) {
    const b = PC.next(PRESS, level, 'ca', saved, last);
    assert.ok(b.level === level && b.id !== last && !saved[b.id], `a new book of level ${level}`);
    const r = PC.reward(saved, b.id, 'ca', 2, false);
    assert.ok(r.fresh && r.visitor == null && !r.gold);
    saved = r.next; last = b.id;
  }
  assert.equal(Object.keys(saved).length, 15);
  for (let i = 0; i < 15; i++) {                         // three more rounds of level 1: a gatecrasher every time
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
test('press: first-round mini-pages are two short cut lines ending on act 4, with no apostrophes or hyphens, and restart picks another', () => {
  assert.ok(PRESS_FIRST.length >= 4);
  for (const p of PRESS_FIRST) {
    assert.ok(PA.ids.includes(p.id), `${p.id} has a drawing`);
    assert.equal(p.acts.length, 2);
    assert.equal(p.acts[1], 4, `${p.id} ends on act 4 for the hero leap`);
    for (const l of LANGS) {
      const j = PC.firstJob(p, l);
      assert.equal(j.lines.length, 2, `${p.id} ${l}: two lines`);
      for (const x of j.lines) {
        assert.equal(x.kind, 'c');
        assert.ok(!/[’'-]/.test(x.text), `${p.id} ${l}: no apostrophe or hyphen in "${x.text}"`);
        assert.ok(x.cells.length <= 12, `${p.id} ${l}: "${x.text}" fits in two rows (${x.cells.length})`);
        assert.ok(x.right.size >= 2 && x.right.size <= 4, `${p.id} ${l}: 2–4 words in "${x.text}"`);
        if (l === 'ca') assert.ok(!/[¡¿]/.test(x.text), `${p.id}: no opening ¡/¿ in Catalan`);
        PC.solve(x);
        assert.ok(PC.isRight(x) && PC.printed(x) === x.text);
      }
    }
    for (let i = 0; i < 20; i++) assert.notEqual(PC.nextFirst(PRESS_FIRST, p.id).id, p.id, 'restart brings another page');
  }
});

// ---------- Taller Mellis: the crafts of these days, the cork board that never drops a photo, paper that does not stretch ----------
const craftsCtx = vm.createContext({ window: {} });
for (const f of ['core', 'art', 'winter', 'dimoni']) vm.runInContext(readFileSync(join(root, `games/crafts/crafts-${f}.js`), 'utf8'), craftsCtx, { filename: `crafts-${f}.js` });
const { CRAFT_CORE: CC, CRAFT_ART: CA, CRAFT_DRAW: CD, CRAFT_GEO: CG } = craftsCtx.window;

test('crafts: the season comes first (New Year, then the Kings), nothing of Halloween in December, always something on top', () => {
  const src = readFileSync(join(root, 'games/crafts/crafts.js'), 'utf8');
  const crafts = [...src.matchAll(/id: '(\w+)',(.*)/g)].map(([, id, rest]) => ({
    id, any: /any: true/.test(rest), day: (/day: '([\d-]+)'/.exec(rest) || [])[1], when: ((/when: \['([\d-]+)', '([\d-]+)'\]/.exec(rest) || []).slice(1)),
  }));
  assert.deepEqual(crafts.map((c) => c.id).sort(), Object.keys(CA).sort(), 'every craft has its drawings');
  const on = (d) => CC.season(crafts, new Date(`${d}T12:00`)), ids = (d) => plain(on(d).now.map((c) => c.id));
  assert.deepEqual(ids('2026-12-23'), ['fortune', 'lantern', 'camel', 'snow', 'star']);
  assert.deepEqual(ids('2027-01-01').slice(0, 2), ['lantern', 'camel'], 'New Year gone by, the Kings come first');
  assert.equal(ids('2027-01-06')[0], 'camel');
  assert.equal(ids('2027-01-08')[0], 'dimoni', 'the Kings gone by, Sant Antoni comes first');
  assert.deepEqual(ids('2026-10-20'), ['ghosts', 'mummy']);
  for (let d = new Date('2026-01-01T12:00'); d.getFullYear() < 2028; d.setDate(d.getDate() + 1)) {
    const { now, rest } = CC.season(crafts, d);
    assert.ok(now.length > 0 && now.length + rest.length === crafts.length, `${d.toDateString()}: every craft is somewhere`);
  }
});
test('crafts: 60 photos and more stay; a full phone refuses the new one, keeps the old ones and leaves room for the other games', () => {
  const phone = (max) => { const m = new Map(), size = (k, v) => [...m].reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), k.length + v.length); return { m, getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k), setItem(k, v) { if (size(k, String(v)) > max) throw new Error('QuotaExceededError'); m.set(k, String(v)); } }; };
  const s = phone(2e6), b = CC.board(s), photo = 'x'.repeat(25000);
  let n = 0;
  while (b.add({ id: `p${n}`, craft: 'camel', photo }) === 'ok') n++;
  assert.ok(n > 60, `${n} photos fit`);
  assert.equal(b.load().length, n); assert.equal(b.load()[n - 1].id, 'p0', 'the first photo is still there');
  b.update('p0', { cut: [1, 2, 1.5, 0], lv: 3 }); b.update('nobody', { lv: 3 });
  assert.deepEqual(plain(b.load()[n - 1]), { id: 'p0', craft: 'camel', photo, cut: [1, 2, 1.5, 0], lv: 3 }, 'coming alive keeps the photo as it was'); assert.equal(b.load().length, n);
  s.setItem('mellis.other', 'y'.repeat(50000));
  assert.deepEqual([...s.m.keys()].sort(), [CC.KEY, 'mellis.other'].sort(), 'nothing left behind');
  assert.equal(b.add({ id: 'drawing', craft: 'camel', photo: null }), 'ok', 'a drawing still fits');
  s.removeItem('mellis.other');
  b.remove('p0'); b.remove('p1');
  assert.equal(b.add({ id: 'new', craft: 'camel', photo }), 'ok', 'room made by her');
  const none = CC.board({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } });
  assert.equal(none.add({ id: 'a', photo }), 'ok'); assert.equal(none.load().length, 1, 'a phone that saves nothing keeps it while the page is open');
});
test('crafts: the snowflake opens from the cuts drawn (each snip starts and ends on a fold), and folded paper never stretches', () => {
  const w = CD.slice(100), angle = ([x, y]) => Math.atan2(y, x) * 180 / Math.PI, near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m}: ${a}, not ${b}`);
  assert.equal((CA.snow.preview().match(/<g transform="rotate/g) || []).length, 8, 'three folds, eight slices');
  for (const [a, tip, b] of w.snips) { near(angle(a), angle(b), 'both ends on the same fold'); assert.ok([90, 135].some((d) => Math.abs(angle(a) - d) < 1e-6)); assert.ok(angle(tip) > 90 && angle(tip) < 135, 'the tip inside the slice'); }
  near(angle(w.rim[0]), 90, 'the end cut starts on one fold'); near(angle(w.rim.at(-1)), 135, 'and ends on the other');
  const d = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), O = [0, 0, 0];
  const poses = [...Array(11)].map((_, i) => ({ up: i / 10 })).concat([0, 1].flatMap((way) => [0.1, 0.3, 0.6].map((wide) => ({ wide, way }))));
  for (const pose of poses) { const { T, P } = CG.teller(pose); T.forEach((t, i) => { near(d(t, O), Math.SQRT2, 'middle to tip'); for (const p of [P[i], P[(i + 1) % 4]]) { near(d(p, O), 1, 'middle to side'); near(d(p, t), 1, 'side to tip'); } }); }
  // the talking mouth: its two triangles keep their sides at every opening, and it fits on half an A4
  const { CUT, RISE, CUTLINE, HALF, LONG } = CG.demon;
  for (const deg of [89, 80, 60, 42, 25, 8]) { const a = deg * Math.PI / 180, m = CG.mouth(a, CUT, RISE), E = [CUT * Math.sin(a), CUT * Math.cos(a), 0]; for (const [tip, z] of [[m.up, RISE], [m.down, -RISE]]) { near(d(tip, [0, 0, z]), RISE, 'the lip along the fold'); near(d(tip, E), CUT, 'the lip along the cut'); } }
  assert.ok(CUTLINE.every(([x, y]) => x >= 0 && x <= HALF && y >= 0 && y <= LONG), 'the face fits on the folded sheet');
  assert.ok(CG.ROUND / Math.PI > 8.4, 'a phone with its case (8.3 cm) stands inside the lantern'); assert.ok(CG.REST > 17, 'and does not stick out');
});

// ---------- Laboratori de pocions: Levels 7 (order) & 8 (broken series) ----------
const potionsCtx = vm.createContext({ window: {} });
vm.runInContext(readFileSync(join(root, 'games/potions/potions-shelf.js'), 'utf8'), potionsCtx, { filename: 'games/potions/potions-shelf.js' });
const PS = potionsCtx.window.POTIONS_SHELF;

test('potions: every ingredient has just one measure, real slips, a complete recipe and a new first step on retry', () => {
  const box = vm.createContext({ window: { Mellis: { shuffle } } });
  for (const f of ['recipes','brew','cast','scenery','orders']) vm.runInContext(readFileSync(join(root, 'games/potions/' + f + '.js'), 'utf8'), box);
  const { pool, deal, options, materials, mixtures, suggest } = box.window.PotionRecipes;
  const { orders } = box.window.PotionOrders;
  assert.equal(new Set(orders.map(o => o.trick)).size, 16);
  for (const o of orders) assert.ok(LANGS.every(l => str(o.line[l])));
  for (const mix of mixtures) assert.ok(LANGS.every(l => (mix.seen || mix.name) && [mix.seen, mix.name, mix.apart].every(t => !t || str(t[l]))), mix.id);
  // the level of the big button: a new girl, one who played before the shop was there, a level to improve, too many misses, the next one
  assert.deepEqual([{}, { veteran: true }, { last: 6, stars: { 6: 2 } }, { last: 1, stars: { 1: 3 }, weak: ['5:a', '5:b', '5:c'] }, { last: 1, stars: { 1: 3, 2: 3 } }].map(suggest), [1, 3, 6, 5, 4]);
  const tools = { iron: 'magnet', sand: 'filter', rocks: 'sieve', salt: 'sun', sugar: 'sun' };
  const solves = (q, n) => {
    const [a, op, b, , c] = q.parts.map(v => v === '?' ? n : v);
    switch (q.kind) {
      case 'sum': case 'missing': return (op === '+' ? a + b : a - b) === c;
      case 'trio': return a + b + c === n && (a + c) % 10 === 0;
      case 'double': return a * 2 === n;
      case 'half': return n * 2 === a;
      case 'quarter': return n * 4 === a;
      case 'hop': return q.parts.every((v, i) => (v === '?' ? n : v) === a + i * q.step);
      case 'litres': case 'scale': return n === parseInt(a, 10);
      case 'topUp': return n + parseInt(a, 10) === parseInt(op, 10);
      case 'sun': case 'separate': return n === tools[q.id];
      case 'dissolve': return n === 'salt' || n === 'sugar';
      case 'float': return n === 'oil';
      case 'sink': return n === 'sand' || n === 'rocks';
      default: assert.fail(q.kind);
    }
  };
  const short = deal(1, [], '', true);
  const retry = deal(1, short.map(q => q.key), short[0].key, true);
  assert.notEqual(short[0].key, retry[0].key);
  for (const cards of [short, retry]) {
    assert.equal(cards.map(q => q.parts[1]).join(''), '+−+−');
    assert.equal(new Set(cards.map(q => q.key)).size, 4);
    for (const q of cards) assert.ok(Math.max(q.parts[0], q.parts[2], q.answer) <= 10 && solves(q, q.answer));
  }
  for (const level of [1,2,3,4,5,6,9,10,11,12]) {
    const all = level === 12 ? [] : pool(level);
    if (level === 9) assert.equal(Math.max(...all.map(q => q.answer)), 999);
    assert.equal(new Set(all.map(q => q.key)).size, all.length);
    for (const q of all) {
      const shown = options(q);
      assert.equal(new Set(shown).size, 3, q.key);
      assert.ok(shown.includes(q.answer));
      const possible = level === 10 ? [1,2,3,4] : [q.answer, ...q.choices];
      assert.deepEqual([...possible.filter(n => solves(q, n))], [q.answer], q.key);
      for (const n of possible) {
        if (level === 11) {
          assert.ok(LANGS.every(l => str(materials[n][l]) && str(q.line[l])));
          assert.equal(['sun','separate'].includes(q.kind), ['sun','filter','sieve','magnet'].includes(n));
        } else {
          assert.ok(Number.isInteger(n) && n > 0 && n <= 999);
          if (n === q.answer || level === 10) continue;
          assert.ok(!q.parts.includes(n), q.key);
          const diff = Math.abs(q.answer - n);
          const slip = [1,2,10,100].includes(diff) || (level === 5 && [q.n / 2,q.n + 2].includes(n))
            || (level === 6 && [2,5,10].includes(n - q.answer + q.step))
            || (q.kind === 'trio' && n === q.parts[0] + q.parts[2]);
          assert.ok(slip, q.key + ' gives ' + n);
        }
      }
    }
    for (let i = 0; i < 32; i++) {
      const deck = deal(level);
      const again = deal(level, deck.map(q => q.key), deck[0].key);
      assert.notEqual(again[0].key, deck[0].key);
      for (const d of [deck, again]) {
        assert.equal(new Set(d.map(q => q.key)).size, 6);
        for (const q of d) assert.ok(solves(q, q.answer));
      }
    }
  }
});


test('potions: number words (0..120) in CA (Mallorca normative), ES and EN are complete and well-spelled', () => {
  assert.equal(PS.numberWords(0, 'ca'), 'zero');
  assert.equal(PS.numberWords(17, 'ca'), 'desset');
  assert.equal(PS.numberWords(18, 'ca'), 'devuit');
  assert.equal(PS.numberWords(19, 'ca'), 'denou');
  assert.equal(PS.numberWords(21, 'ca'), 'vint-i-u');
  assert.equal(PS.numberWords(28, 'ca'), 'vint-i-vuit');
  assert.equal(PS.numberWords(47, 'ca'), 'quaranta-set');
  assert.equal(PS.numberWords(59, 'ca'), 'cinquanta-nou');
  assert.equal(PS.numberWords(80, 'ca'), 'vuitanta');
  assert.equal(PS.numberWords(100, 'ca'), 'cent');
  assert.equal(PS.numberWords(101, 'ca'), 'cent u');
  assert.equal(PS.numberWords(110, 'ca'), 'cent deu');
  assert.equal(PS.numberWords(117, 'ca'), 'cent desset');
  assert.equal(PS.numberWords(118, 'ca'), 'cent devuit');
  assert.equal(PS.numberWords(119, 'ca'), 'cent denou');

  assert.equal(PS.numberWords(16, 'es'), 'dieciséis');
  assert.equal(PS.numberWords(22, 'es'), 'veintidós');
  assert.equal(PS.numberWords(26, 'es'), 'veintiséis');
  assert.equal(PS.numberWords(47, 'es'), 'cuarenta y siete');
  assert.equal(PS.numberWords(100, 'es'), 'cien');
  assert.equal(PS.numberWords(101, 'es'), 'ciento uno');

  assert.equal(PS.numberWords(40, 'en'), 'forty');
  assert.equal(PS.numberWords(47, 'en'), 'forty-seven');
  assert.equal(PS.numberWords(100, 'en'), 'one hundred');
  assert.equal(PS.numberWords(101, 'en'), 'one hundred one');

  for (let n = 0; n <= 120; n++) {
    for (const l of LANGS) {
      const w = PS.numberWords(n, l);
      assert.ok(str(w) && !/undefined|NaN/.test(w), `numberWords(${n}, ${l}) = "${w}"`);
    }
    assert.ok(!/[¡¿]/.test(PS.numberWords(n, 'ca')), `Catalan word ${n} has ¡/¿`);
  }
});

test('potions level 7 (El prestatge): 1,500 rounds — no duplicates, never pre-sorted, both directions, expressions, words & near-100 finale', () => {
  const dirsSeen = new Set(), kindsSeen = new Set(), trapsSeen = new Set();
  for (let r = 0; r < 1500; r++) {
    const round = PS.makeOrderRound(r % 2 ? ['7:words:desc'] : []);
    if (r % 2) assert.equal(round[3].dir, 'desc');
    assert.equal(round.length, PS.SHELF_ROUND, 'round length');
    assert.equal(round[0].dir, 'asc', 'first shelf starts smallest-to-largest');
    assert.ok(round.some((s) => s.dir === 'desc'), 'every round practises largest-to-smallest too');

    for (let i = 0; i < round.length; i++) {
      const s = round[i];
      dirsSeen.add(s.dir);
      trapsSeen.add(s.trap);
      assert.equal(s.items.length, 4, `shelf ${i}: 4 bottles`);
      const vals = s.items.map((x) => x.value);
      assert.equal(new Set(vals).size, 4, `shelf ${i}: strictly distinct values (${vals.join(',')})`);
      assert.ok(vals.every((v) => Number.isInteger(v) && v >= 1 && v <= 150), `shelf ${i}: sane bounds (${vals.join(',')})`);
      assert.equal(PS.checkOrder(vals, s.dir), false, `shelf ${i}: never dealt already sorted`);
      assert.equal(PS.checkOrder(s.sortedValues, s.dir), true, `shelf ${i}: sortedValues passes checkOrder`);
      for (const it of s.items) {
        kindsSeen.add(it.kind);
        if (it.kind === 'expr') {
          const calc = it.op === '+' ? it.a + it.b : it.a - it.b;
          assert.equal(calc, it.value, `expr ${it.a}${it.op}${it.b} !== ${it.value}`);
        } else if (it.kind === 'double') {
          assert.equal(it.n * 2, it.value, `double ${it.n} !== ${it.value}`);
        }
        for (const l of LANGS) {
          const fmt = PS.formatBottleLabel(it, l);
          assert.ok(str(fmt.text) && str(fmt.html), `label ${it.kind}/${it.value} in ${l}`);
        }
      }
      if (i === round.length - 1) {
        assert.ok(Math.min(...vals) < 100 && Math.max(...vals) > 100, `finale crosses 100: ${vals.join(',')}`);
      }
    }
  }
  assert.deepEqual([...dirsSeen].sort(), ['asc', 'desc']);
  for (const k of ['num', 'expr', 'double', 'word']) assert.ok(kindsSeen.has(k), `level 7 includes ${k} bottles`);
  for (const tr of ['reversed', 'acrossTen', 'mental', 'words', 'hundred']) assert.ok(trapsSeen.has(tr), `level 7 includes ${tr} trap`);
});

test('potions level 8 (La sèrie trencada): 1,500 rounds — unique answer verified, all steps 2/3/4/5/10, forwards & backwards, crossing 100', () => {
  const stepsSeen = new Set(), dirsSeen = new Set();
  for (let r = 0; r < 1500; r++) {
    const round = PS.makeSeriesRound(r % 2 ? ['8:4:-1'] : []);
    if (r % 2) assert.ok(round[3].step === 4 && round[3].dir === -1);
    assert.equal(round.length, PS.SHELF_ROUND, 'round length');
    assert.ok(round.some((s) => s.dir === 1) && round.some((s) => s.dir === -1), 'every round has forwards & backwards');

    for (let i = 0; i < round.length; i++) {
      const p = round[i];
      stepsSeen.add(p.step);
      dirsSeen.add(p.dir);
      const v = PS.verifySeriesUnique(p);
      assert.equal(v.ok, true, `shelf ${i}: ${v.reason} (${p.seq.join(',')} gaps ${p.gaps.join(',')} rack ${p.rack.join(',')})`);
      assert.equal(v.solutions, 1, `shelf ${i}: unique solution`);
      const [g1, g2] = p.gaps;
      assert.equal(PS.checkSeries(p, { [g1]: p.seq[g1], [g2]: p.seq[g2] }), true);
      assert.equal(PS.checkSeries(p, { [g1]: p.seq[g2], [g2]: p.seq[g1] }), false);
      if (i === round.length - 1) {
        assert.ok(Math.min(...p.seq) < 100 && Math.max(...p.seq) > 100, `finale crosses 100: ${p.seq.join(',')}`);
      }
    }
  }
  assert.deepEqual([...stepsSeen].sort((a, b) => a - b), [2, 3, 4, 5, 10]);
  assert.deepEqual([...dirsSeen].sort((a, b) => a - b), [-1, 1]);
});

test('potions: spelling fix "Soc", 38 unique creatures (8 with distinct garden tricks), >=8 lines per shelf level', () => {
  const src = readFileSync(join(root, 'games/potions/potions.js'), 'utf8');
  assert.ok(!src.includes('Sóc'), 'old spelling "Sóc" removed from games/potions/potions.js');
  assert.ok(src.includes('Soc na Xiruca'), 'updated spelling "Soc" present');
  const creaturesBlock = src.match(/const CREATURES = \[([\s\S]*?)\];/)?.[1] || '';
  const emojis = [...creaturesBlock.matchAll(/\{\s*e:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(emojis.length, 38, `expected 38 creatures, got ${emojis.length}`);
  assert.equal(new Set(emojis).size, 38, 'all 38 creature emojis are unique');
  const tricks = [...creaturesBlock.matchAll(/trick:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(tricks.length, 8, '8 new creatures have magical garden tricks');
  assert.equal(new Set(tricks).size, 8, 'all 8 garden tricks are unique');
  const l7Lines = (src.match(/l7Start:\s*\[([\s\S]*?)\],/)?.[1] || '').match(/\bca:\s*['"]/g) || [];
  const l8Lines = (src.match(/l8Start:\s*\[([\s\S]*?)\],/)?.[1] || '').match(/\bca:\s*['"]/g) || [];
  assert.ok(l7Lines.length >= 8, `l7Start has ${l7Lines.length} lines (need >=8)`);
  assert.ok(l8Lines.length >= 8, `l8Start has ${l8Lines.length} lines (need >=8)`);
});

test('radio lighthouse: every singer changes a voice in its own way, a tune is sung on its notes with her syllables, and nobody is lost on the balconies', () => {
  const box = { Mellis: { world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } };
  for (const f of ['radio', 'radio-scene']) new Function('window', readFileSync(join(root, `world/corners/${f}.js`), 'utf8'))(box);
  const { dsp, rules, TUNES, PLAYS } = box.def.own, ids = box.def.prizes.map((x) => x.id), voice = dsp.babble(), secs = (x) => x.length / dsp.SR, near = (a, b, by) => Math.abs(a / b - 1) < by;
  const key = dsp.key(voice);
  assert.ok(key > 200 && key < 340, `the lighthouse's own voice: ${key}`);
  assert.deepEqual(Object.keys(dsp.FX).sort(), [...ids].sort(), 'one change for each singer');
  const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.02);
  const said = ids.flatMap((id) => [1, 2].map((lv) => [`${id} ${lv}`, dsp.say(voice, [[id, lv]])]));
  said.forEach(([who, x], i) => {
    assert.ok(x.every(Number.isFinite) && dsp.peak(x) > 0.5 && dsp.peak(x) < 1 && secs(x) <= 12, who);
    assert.ok(!same(x, dsp.say(voice, [])), `${who} is heard`);
    said.slice(0, i).forEach(([other, y]) => assert.ok(!same(x, y), `${who} is not ${other}`));
  });
  assert.ok(near(dsp.key(dsp.FX.walrus(voice, 1)), key * 0.6, 0.08), 'low');
  assert.ok(near(secs(dsp.FX.snail(voice, 1)), secs(voice) * 1.8 / 0.86, 0.03), 'slow');
  assert.deepEqual([...dsp.FX.lizard(voice, 1)], [...voice].reverse(), 'backwards');
  assert.ok(secs(dsp.say(dsp.stretch(voice, 5), [['snail', 3], ['hen', 3], ['shell', 3]])) <= 12, 'however much they add up, it ends');
  assert.equal(dsp.trim(new Float32Array(dsp.SR)).length, 0, 'silence is nobody\'s voice');
  assert.equal(dsp.trim(new Float32Array(dsp.SR).map((_, i) => (i % 97 === 0 ? 0.004 : 0))).length, 0, 'nor is a quiet room');
  const room = (g, v) => new Float32Array(dsp.SR * 2).map((_, i) => ((i * 7919 % 101) / 50 - 1) * g + (i > dsp.SR && i < dsp.SR * 1.5 ? voice[i - dsp.SR] * v : 0));
  assert.equal(dsp.trim(room(0.003, 0)).length, 0, 'nor is the noise of the phone'); const soft = secs(dsp.trim(room(0.002, 0.03))); assert.ok(soft > 0.3 && soft < 0.9, `a girl who speaks softly is heard, and only she: ${soft}`);
  // the tunes: whole bars, a bass for each, and sung in tune also with a whisper
  for (const id of Object.keys(TUNES)) { const t = dsp.score(id); assert.equal(t.beats, TUNES[id][2].split(' ').length * 4, id); assert.ok(t.notes.every((n) => n.hz > 180 && n.hz < 600 && n.third < n.hz), id); }
  const syl = dsp.syllables(voice), whisper = dsp.low(voice.map((v, i) => v * Math.sin(i * i * 0.37)), 1500); // no key at all
  assert.ok(syl.length >= 3 && syl.every(([a, b]) => b > a && b <= voice.length));
  for (const hz of [196, 330, 440]) { assert.ok(near(dsp.key(dsp.sing(voice, syl[1], hz, 0.6, key)), hz, 0.02), `${hz}`); assert.ok(near(dsp.key(dsp.sing(whisper, [0, 9000], hz, 0.6, 0)), hz, 0.04), `a whisper on ${hz}`); }
  const song = dsp.song(voice, ['walrus', 'goat', 'balloon'], rules.tune(['walrus', 'goat', 'balloon']));
  assert.ok(song.x.every(Number.isFinite) && song.secs > 8 && song.secs < 18 && new Set(song.notes.map((n) => n[2])).size === 3);
  assert.equal(new Set(ids.map((id) => rules.tune([id]))).size, 6, 'the six tunes are all somebody\'s');
  // the balconies: three at most, the oldest leaves, a second tap comes down, odd saves are cleaned
  let up = []; for (const id of ids.slice(0, 4)) up = rules.tap(up, id);
  assert.deepEqual([...up], ids.slice(1, 4)); assert.deepEqual([...rules.tap(up, ids[2])], [ids[1], ids[3]]);
  assert.deepEqual([...rules.stand(['hen', 'nobody', 'hen', 'goat', 5], ['hen', 'goat'])], ['hen', 'goat']); assert.deepEqual([...rules.stand('odd', ids)], []);
  assert.ok(rules.ready(['hen'], 1) && !rules.ready(['hen'], 2) && !rules.ready([], 0) && rules.ready(['hen', 'goat', 'fish'], 12));
  // everybody has a place of their own, big enough, upright and sideways, on small phones and on tall ones
  for (const [w, h, min] of [[360, 478, 70], [360, 440, 60], [390, 680, 74], [516, 304, 57], [700, 340, 57]]) {
    const g = box.def.own.plan(w, h), at = ids.map((id) => g.homes[id]); assert.ok(g.s >= min, `${w}×${h}: ${g.s}`);
    at.forEach(([x, y], i) => { assert.ok(x > -2 && x + g.s < w + 2 && y > -2 && y + g.s <= h, `${w}×${h} ${ids[i]}`); at.slice(0, i).forEach(([a, b], j) => assert.ok(Math.hypot(x - a, y - b) > g.s * 0.74, `${w}×${h} ${ids[i]} on ${ids[j]}`)); });
  }
  // each play has its sail and its house
  const plays = {}; new Function('window', readFileSync(join(root, 'games/radio/radio-stories.js'), 'utf8'))(plays);
  assert.deepEqual([...PLAYS].sort(), plays.RADIO_STORIES.map((s) => s.id).sort());
  // the premieres of before the island bring one singer each, once, whatever was written since
  const g = {}; new Function('window', readFileSync(join(root, 'games.js'), 'utf8'))(g);
  const before = g.MELLIS_GAMES.find((x) => x.id === 'radio').before, from = (o) => (k, d) => (k in o ? o[k] : d);
  assert.deepEqual(before(from({ 'mellis.radio.premieres': 2 }), { shell: 1 }), { balloon: 3, walrus: 3 });
  assert.deepEqual(before(from({ 'mellis.radio.premieres': 5, 'mellis.radio.old': 0 }), {}), {}); assert.deepEqual(before(from({ 'mellis.radio.premieres': 'odd' }), {}), {});
  assert.equal(Object.keys(before(from({ 'mellis.radio.old': 40 }), {})).length, 12);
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


// ---------- L'illa de les Mellis: the rules of shared/world.js, and every corner's file (docs/WORLD.md) ----------
const worldSrc = readFileSync(join(root, 'shared/world.js'), 'utf8');
const rules = new Function(`${worldSrc.slice(worldSrc.indexOf('// rules:start'), worldSrc.indexOf('// rules:end'))}\nreturn rules;`)();
test('island: what a round brings', () => {
  const ids = ['a', 'b', 'c'];
  const w = (levels, chosen, stars) => { const r = rules.win(ids, levels, chosen, stars); return `${r.prize}${r.from}>${r.level}${r.again ? ' again' : ''}`; };
  assert.equal(rules.target(ids, {}, null), 'a', 'the first shadow');
  assert.equal(rules.target(ids, { a: 1 }, null), 'b', 'the next shadow');
  assert.equal(rules.target(ids, { a: 1 }, 'a'), 'a', 'the one she chose, while it can improve');
  assert.equal(rules.target(ids, { a: 3 }, 'a'), 'b', 'a golden one cannot');
  assert.equal(rules.target(ids, { a: 3, b: 2, c: 1 }, null), 'c', 'no shadows: the lowest');
  assert.equal(rules.target(ids, { a: 3, b: 3, c: 3 }, 'a'), null, 'all golden');
  assert.equal(w({}, null, 1), 'a0>1');
  assert.equal(w({}, 'c', 3), 'c0>3');
  assert.equal(w({ a: 1 }, 'a', 2), 'a1>2', 'the chosen one improves');
  assert.equal(w({ a: 2 }, 'a', 1), 'b0>1', 'it would not improve: the next shadow');
  assert.equal(w({ a: 2, b: 1, c: 2 }, 'a', 1), 'b1>2', 'no shadows: the lowest goes up with any round');
  assert.equal(w({ a: 2, b: 2, c: 3 }, null, 2), 'a2>2 again', 'only three stars make gold');
  assert.equal(w({ a: 3, b: 3, c: 3 }, null, 3), 'a3>3 again');
});
test('island: any sequence of rounds brings something, never lowers a level and ends all golden', () => {
  const ids = Array.from({ length: 12 }, (_, i) => `p${i}`);
  for (let t = 0; t < 200; t++) {
    const lv = {};
    for (let n = 0; n < 60; n++) {
      const chosen = Math.random() < 0.4 ? pick(ids) : null, shadows = ids.some((x) => !lv[x]), r = rules.win(ids, lv, chosen, 1 + Math.floor(Math.random() * 3));
      assert.ok(r.level >= r.from && r.from === (lv[r.prize] || 0) && r.level <= 3);
      if (shadows) assert.ok(r.level > r.from, 'something new while there are shadows');
      lv[r.prize] = r.level;
    }
    for (let n = 0; n < 12; n++) { const r = rules.win(ids, lv, null, 3); lv[r.prize] = r.level; }
    assert.deepEqual(rules.count(ids, lv), { have: 12, total: 12, gold: 12 });
  }
});
test('island: parcels of the same prize join, visitors take turns, odd saved data is cleaned', () => {
  assert.deepEqual(rules.pack([{ p: 'a', l: 1, f: 0 }], { prize: 'a', level: 3, from: 1 }), [{ p: 'a', l: 3, f: 0, n: 2 }], 'two rounds in one parcel');
  let v = [];
  for (const p of ['a', 'b', 'c', 'd']) v = rules.visit(v, 'x', p, 'y');
  assert.deepEqual(v.map((x) => x.p), ['b', 'c', 'd'], 'the oldest of four goes home');
  assert.deepEqual(rules.visit(v, 'x', 'c', 'z').filter((x) => x.p === 'c'), [{ c: 'x', p: 'c', to: 'z' }], 'in one place at a time');
  assert.equal(rules.visit(v, 'x', 'c', null).length, 2, 'home again');
  // what she had won in a game's last album comes over once, with no parcels, and nothing goes down
  const s = rules.clean({ c: { a: { p: { x: 2, z: 1 }, w: [{ p: 'z', l: 1, f: 0 }] } } });
  assert.ok(!rules.bring(s, 'a', {}) && !s.b, 'an empty album: it can still come from a backup');
  assert.ok(rules.bring(s, 'a', { x: 1, y: 3, z: 3, bad: 7 }));
  assert.deepEqual(rules.clean(s), { f: 2, c: { a: { p: { x: 2, y: 3, z: 3 }, t: null, w: [{ p: 'z', l: 3, f: 0 }], s: {} } }, v: [], l: { c: 'a', p: 'y' }, b: { a: ['x', 'y'] } }, 'the parcel she has just won still waits, now golden');
  assert.ok(!rules.bring({ ...s, b: { a: [] } }, 'a', { k: 3 }), 'only once');
  for (const odd of [null, 7, 'x', [], { c: 3, v: 'no' }, { c: { a: null, b: [] }, v: [null, {}] }]) assert.deepEqual([rules.clean(odd).v.length, Object.keys(rules.clean(odd).c).length], [0, 0]);
  const c = rules.clean(JSON.parse('{"c":{"a":{"p":{"x":3,"y":9,"__proto__":1,"z":1},"w":[{"p":"x","l":3,"f":7},{"p":"no","l":1}],"t":{}}},"v":[{"c":"a","p":"x","to":"b"},{"c":"a","p":"z","to":"b"}]}'));
  assert.deepEqual(c, { f: 2, c: { a: { p: { x: 3, z: 1 }, t: null, w: [{ p: 'x', l: 3, f: 0 }], s: {} } }, v: [{ c: 'a', p: 'x', to: 'b' }] });
  assert.deepEqual(rules.clean(c), c, 'cleaning twice changes nothing');
  assert.deepEqual(rules.clean({ ...c, l: { c: 'a', p: 'x' } }).l, { c: 'a', p: 'x' }, 'the last prize she opened');
  for (const l of [{ c: 'a', p: 'no' }, { c: 'zz', p: 'x' }, 3, null]) assert.ok(!('l' in rules.clean({ ...c, l })));
});
// A mellis.world as version 1.59 of the island wrote it, never to be edited: whatever comes later has to open it whole.
const WORLD_1 = '{"c":{"clock":{"p":{"classic":3,"king":1,"pizza":2},"t":"cool","w":[{"p":"pizza","l":2,"f":1}],"s":{"hour":17}},"cheetah":{"p":{"whale":3},"t":null,"w":[],"s":{"track":["whale",null,"bridge"]}},"crafts":{"p":{"boat":1},"t":null,"w":[],"s":{}}},"v":[{"c":"clock","p":"classic","to":"cheetah"}],"l":{"c":"clock","p":"king"},"b":{"clock":[],"crafts":["boat"]}}';
test('island: what was saved opens without loss, and what this version does not know stays', () => {
  const was = JSON.parse(WORLD_1);
  assert.deepEqual(rules.clean(JSON.parse(WORLD_1)), { ...was, f: rules.FORMAT }, 'the saved world of today, whole');
  const later = { ...was, f: 9, o: ['lighthouse'], y: { circle: 1 }, land: { tree1: [3, 4] }, v: [{ ...was.v[0], since: 5 }], l: { ...was.l, at: 7 } };
  later.c = { ...was.c, clock: { ...was.c.clock, w: [{ ...was.c.clock.w[0], gold: 1 }], hat: 'red' }, tomorrow: { p: { x: 1 }, t: null, w: [], s: {}, z: [1] } };
  assert.deepEqual(rules.clean(JSON.parse(JSON.stringify(later))), later, 'a newer one goes through this version and comes out the same');
  assert.ok(!Object.keys(rules.clean(JSON.parse('{"__proto__":{"x":1},"a b":2}'))).some((k) => !'fcv'.includes(k)));
});
test('island: a new child finds three houses, every round opens a step more, and nothing changes for who had played', () => {
  const g0 = {}; new Function('window', readFileSync(join(root, 'games.js'), 'utf8'))(g0); const GAMES = [...g0.MELLIS_GAMES, ...g0.MELLIS_LEARN];
  const shelves = rules.STEPS, open = (s) => shelves.filter((x) => rules.isOpen(s, x)).length, fresh = () => rules.clean(null), prize = (id) => ({ [id]: { p: { x: 1 }, t: null, w: [], s: {} } });
  assert.deepEqual([...shelves].sort(), [...new Set(GAMES.filter((g) => g.plot).map((g) => g.shelf))].sort(), 'every shelf with a house has its step');
  for (const id of rules.FIRST) { const g = GAMES.find((x) => x.id === id); assert.ok(g && g.go && g.shelf === shelves[0], `${id} is of the first shelf, and begins by itself`); }
  // who had played: all of it, for ever, and nothing is written down
  for (const s of [{ ...fresh(), c: prize('clock') }, rules.clean(JSON.parse(WORLD_1))]) { assert.ok(!rules.begin(s) && !s.u && rules.isWhole(s) && open(s) === 5); rules.further(s); assert.ok(!s.u && !rules.reveal(s)); }
  // a new one: three houses; a prize opens its own house too
  let s = fresh(); assert.ok(rules.begin(s) && !rules.begin(s) && !rules.isWhole(s)); assert.equal(open(s), 0);
  assert.ok(rules.isOpen(s, 'maths', rules.FIRST[0]) && !rules.isOpen(s, 'maths', 'clock')); s.c = prize('clock'); assert.ok(rules.isOpen(s, 'maths', 'clock'));
  // two rounds in a row: both are kept, seen one after the other, also from what was saved
  assert.ok(!rules.isAhead(s)); rules.further(s); rules.further(s); assert.ok(rules.isAhead(s) && open(s) === 0, 'not before she sees the clouds go'); s = rules.clean(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([rules.reveal(s), rules.reveal(s), rules.reveal(s)], ['maths', 'language', '']); assert.equal(open(s), 2);
  for (let i = 0; i < 9; i++) rules.further(s); assert.deepEqual([rules.reveal(s), rules.reveal(s), rules.reveal(s), rules.reveal(s)], ['world', 'english', 'make', '']); assert.ok(rules.isWhole(s));
  // the button of the list, and odd data: never a door that stays shut
  const all = fresh(); rules.begin(all); rules.openAll(all); assert.ok(rules.isWhole(all) && !rules.reveal(all));
  for (const u of [{}, { n: 'x', s: null }, { n: -1, s: 2.5 }, { n: 99, s: 99 }]) assert.ok(rules.isWhole(rules.clean({ u })), JSON.stringify(u)); assert.ok(!rules.clean({ u: 3 }).u);
  assert.deepEqual(rules.clean({ u: { n: 1, s: 4, later: 1 } }).u, { n: 1, s: 1, later: 1 });
});
test('island: who comes to visit, one each day she opens it, and nothing is lost if she does not come', () => {
  assert.equal(rules.guest(null, '2026-06-10', 2), null, 'not before the third prize');
  let g; const come = (day, have = 9) => rules.guest(g, day, have);
  assert.deepEqual(come('2026-06-10'), { i: 0, n: 0, done: false });
  g = rules.helped(g, '2026-06-10');
  assert.deepEqual([come('2026-06-10'), come('2026-06-11'), come('2026-09-30')], [{ i: 0, n: 1, done: true }, { i: 1, n: 1, done: false }, { i: 1, n: 1, done: false }], 'the same one waits, however long');
  g = rules.helped(rules.helped(g, '2026-06-11'), '2026-06-11');
  assert.deepEqual(g, { n: 2, d: '2026-06-11' }, 'one tile a day');
  assert.deepEqual(rules.helped({ n: 'x', d: 3, more: 1 }, 'a'), { n: 1, d: 'a', more: 1 });
  assert.deepEqual(rules.clean({ g: { n: 5, d: 'a' } }).g, { n: 5, d: 'a' });
});
test('island: a corner nobody touches paints less and less, keeps its place, and wakes up at the first touch', () => {
  let now = 0, timers = [], frames = [], heard = {}, open = true; const w = vm.createContext({ performance: { now: () => now }, setTimeout: (fn, ms) => { timers.push({ fn, at: now + (ms || 0) }); return timers.at(-1); }, clearTimeout: (x) => { timers = timers.filter((y) => y !== x); }, addEventListener: (e, fn) => { heard[e] = fn; } }); w.window = w;
  w.requestAnimationFrame = (fn) => { frames.push(fn); return frames.length; }; w.cancelAnimationFrame = () => {};
  const move = (iterations) => ({ playState: 'running', playbackRate: 1, currentTime: 100, effect: { getTiming: () => ({ iterations }), getKeyframes: () => [{ offset: 0, transform: 'none' }] } }), blink = move(Infinity), hop = move(1); w.document = { hidden: false, getAnimations: () => [blink, hop] };
  const pass = (ms) => { for (const end = now + ms; now < end;) { now += 5; const due = timers.filter((x) => x.at <= now); timers = timers.filter((x) => x.at > now); due.forEach((x) => x.fn()); if (now % 15 === 0) { const f = frames; frames = []; f.forEach((fn) => fn(now)); } } };
  let drawn = 0; const scene = () => { drawn++; w.requestAnimationFrame(scene); }, count = (ms) => { const was = drawn; pass(ms); return (drawn - was) / (ms / 1000); };
  vm.runInContext(readFileSync(join(root, 'world/cool.js'), 'utf8'), w); w.WorldCool.start(() => open); scene();
  assert.ok(count(4000) > 55, 'full while she plays'); pass(2000);
  assert.ok(count(3000) < 34 && w.WorldCool.every === 33); assert.deepEqual([blink.playbackRate, hop.playbackRate], [0, 1], 'only what never ends is taken by hand');
  const at = blink.currentTime; pass(2000); assert.ok(Math.abs(blink.currentTime - at - 2000) < 150, 'and it keeps its pace');
  pass(12000); assert.ok(count(3000) < 17); pass(45000); assert.ok(count(4000) < 10); pass(120000); assert.ok(count(6000) <= 3);
  heard.pointerdown(); assert.equal(blink.playbackRate, 1); assert.ok(count(2000) > 55, 'the first touch brings it all back');
  open = false; pass(30000); assert.ok(count(2000) > 55 && w.WorldCool.every === 0, 'never in the middle of a parcel');
});
test('island: under a parcel the scene stands still, and a camera paints it again only when it stops', () => {
  let timers = [], frames = [], plays = 0; const stage = { isConnected: true, contains: (x) => x === 'in' }, w = vm.createContext({ performance: { now: () => 0 }, setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: (n) => { timers[n - 1] = null; }, addEventListener() {} }); w.window = w;
  w.requestAnimationFrame = (fn) => { frames.push(fn); return frames.length; }; w.cancelAnimationFrame = () => {};
  const move = (target) => ({ playState: 'running', playbackRate: 1, effect: { target, getTiming: () => ({ iterations: Infinity }), getKeyframes: () => [] }, pause() { this.playState = 'paused'; }, play() { this.playState = 'running'; plays++; } }), inside = move('in'), over = move('over');
  w.document = { hidden: false, getAnimations: () => [inside, over], getElementById: () => stage }; vm.runInContext(readFileSync(join(root, 'world/cool.js'), 'utf8'), w); const C = w.WorldCool; C.start(() => true);
  const next = () => { const f = frames; frames = []; f.forEach((fn) => fn(1)); }; let drawn = 0; next(); const free = C.hold(); w.requestAnimationFrame(() => { drawn++; }); C.ask(() => { drawn += 10; }); next();
  assert.deepEqual([drawn, inside.playState, over.playState], [10, 'paused', 'running'], 'only what covers it is drawn'); free(); next(); free();
  assert.deepEqual([drawn, inside.playState, plays], [11, 'running', 1], 'and then it goes on where it was');
  const el = { style: {} }; C.zoom(el, 1); assert.equal(el.style.willChange, undefined, 'the first look moves nothing'); C.zoom(el, 1.5); C.zoom(el, 2); assert.equal(el.style.willChange, 'transform');
  timers.filter(Boolean).at(-1)(); assert.equal(el.style.willChange, '', 'sharp when it stops');
});
test('island: a visitor always asks for something that one of the friends who come can do', () => {
  const w = vm.createContext({}); w.window = w;
  for (const f of ['guests', 'land/regions', 'land/pieces', 'land/shape', 'land/meetings', 'land/visits-art', 'land/visits-scenes', 'land/visits']) vm.runInContext(readFileSync(join(root, `world/${f}.js`), 'utf8'), w, { filename: f });
  const { Visits, VisitScenes, Murals, WorldGuests, Meetings, Pieces, Land, Toys } = w, own = [...Object.keys(Visits.ACTS)], str2 = (x) => typeof x === 'string' && x.length > 3;
  assert.deepEqual([...own].sort(), [...Visits.WISH].sort());
  assert.deepEqual(Object.keys(VisitScenes).sort(), [...own].sort(), 'a scene for each wish');
  for (const [k, sc] of Object.entries(VisitScenes)) {
    assert.ok(sc.s >= 4 && sc.s <= 6 && sc.on.every(([at]) => at >= 0 && at < sc.s), `${k}: 4 to 6 seconds`);
    for (let s = 0; s <= sc.s; s += 0.1) for (const i of [-1, 0, 3]) { const o = {}, me = { splashed: [1, 1, 1, 1] }; if (i < 0) sc.guest(o, s); else sc.friend(o, s, { i, n: 4, one: i === 0, x: -20, z: 48, gx: -18.8, gz: 56, me }); assert.ok(Object.values(o).flat().every((v) => typeof v === 'boolean' || Number.isFinite(v)), `${k} at ${s.toFixed(1)}`); }
  }
  for (const k of own) for (const l of ['ca', 'es', 'en']) assert.ok(str2(WorldGuests.wish[k][l]) && Pieces.svg(`wish-${k}`), `${k} in ${l}`);
  for (const id of Array.from({ length: 40 }, (_, i) => `p${i}`)) assert.ok(Meetings.natureOf(id, ['walks']).some((x) => own.includes(x)), 'anybody can do something');
  for (let i = 0; i < 60; i++) for (const n of [1, 2, 3, 5, 9, 20]) {
    const all = Array.from({ length: n }, (_, k) => ({ traits: ['walks', own[(k * 7 + i) % own.length]] })), q = Visits.choose(i, all);
    assert.ok(q.can.includes(true) && q.who.length <= 4 && new Set(q.who).size === q.who.length && q.who.length >= Math.min(n, 2), `visitor ${i} with ${n} prizes`);
    assert.deepEqual(JSON.stringify(Visits.choose(i, all)), JSON.stringify(q), 'no luck');
  }
  const some = [{ traits: ['sings'] }, { traits: ['flies'] }, { traits: ['strong'] }]; for (const k of ['sings', 'flies', 'strong']) assert.equal(Visits.choose(1, some, k).wish, k, 'the wish its sign has already shown');
  assert.equal(Visits.choose(3, []), null);
  assert.ok(Murals.WHO >= 12 && Murals.PICTURES >= 6 && new Set(Array.from({ length: 12 }, (_, i) => Murals.cell(i).join())).size === 12);
  assert.deepEqual([0, 1, 12, 13, 24, 73].map((n) => Object.values(Murals.of(n)).join()), ['0,0', '0,1', '0,12', '1,1', '1,12', '0,1']);
  for (let i = 0; i < Murals.WHO; i++) assert.ok(/<path/.test(Pieces.svg(`guest${i}`)));
  assert.deepEqual([...Toys.ROOMS.visit], [...Toys.more.visit.at, Toys.more.visit.room]);
  assert.ok(Land.REGIONS.some((g) => g.id === Toys.more.visit.region));
});
test('island: the wonders come one after the other, and an open one never closes', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], see = (have, open) => rules.wonders(list, have, open).map((w) => `${w.id}${w.open ? '!' : w.stage}`).join(' ');
  assert.deepEqual([0, 2, 3, 4, 99].map((n) => see(n)), ['a0', 'a1', 'a2', 'a3', 'a3'], 'only the next one is being built');
  assert.deepEqual([see(4, ['a']), see(7, ['a']), see(10, ['a']), see(0, ['a', 'b'])], ['a! b0', 'a! b1', 'a! b3', 'a! b! c0']);
  assert.equal(see(500, ['a', 'b', 'c']), 'a! b! c!');
  for (let n = 1; n <= 16; n++) {                                       // a list of any length: the first two where they were, never two together, within reach
    const at = Array.from({ length: n }, (_, i) => rules.wonderAt(i + 1, n));
    assert.deepEqual(at.slice(0, 2), [4, 10].slice(0, n));
    assert.ok(at.every((x, i) => !i || x - at[i - 1] >= 6) && at[n - 1] <= 120 && (n < 8 || at[n - 1] === 120), `${n}: ${at}`);
  }
  // Its sign: as many places as prizes it needs, six at most; and the last of all, which has a scale for every game
  assert.deepEqual([0, 3, 4].map((n) => rules.wonders(list, n, []).map((w) => `${w.sat}/${w.seats}`)[0]), ['0/4', '3/4', '4/4']);
  const all = (n) => [{ id: 'x', have: n }, { id: 'y', have: 9 }, { id: 'z', have: 0 }], last1 = (n) => rules.wonders([...list, { id: 'd', team: true }], 5, ['a'], all(n)).find((w) => w.id === 'd');
  assert.deepEqual([last1(0).scales.map((s) => s.k), last1(1).scales.map((s) => s.k), last1(3).stage, last1(3).of], [[0, 2, 0], [1, 2, 0], 2, 3]);
  assert.equal(rules.wonders([{ id: 'd', team: true }, ...list], 5, ['a'], all(1)).map((w) => w.id).join(), 'd,a,b', 'it does not take a turn from the others');
  // Everybody can reach all of them: the corners that have joined give prizes enough, with no corner that is still to come
  const box = { window: {} };
  for (const f of ['games.js', 'world/wonders.js']) vm.runInNewContext(readFileSync(join(root, f), 'utf8'), box);
  const prizes = [...box.window.MELLIS_GAMES, ...box.window.MELLIS_LEARN].reduce((n, g) => n + (g.corner || 0), 0), last = (() => { const n = box.window.WorldWonders.filter((w) => !w.team).length; return rules.wonderAt(n, n); })();
  assert.ok(prizes >= last, `${prizes} prizes to win, and the last wonder asks for ${last}`);
});
test("the twins' house: every game brings what it keeps today, nothing from an empty phone, and odd data never breaks it", () => {
  let saved = {};
  const sw = readFileSync(join(root, 'sw.js'), 'utf8'), store = { get: (k, d) => (saved[k] == null ? d : JSON.parse(JSON.stringify(saved[k]))) }, photo = 'data:image/jpeg;base64,AA', world = { on: () => false, joined: () => [] };
  const w = vm.createContext({ console, setTimeout, Blob, window: { Mellis: { store, world } } });
  vm.runInContext(readFileSync(join(root, 'games.js'), 'utf8'), w);
  for (const f of ['world/house/brings.js', 'world/house/rooms.js']) vm.runInContext(`(function () { const { Mellis, MELLIS_GAMES, MELLIS_LEARN } = window; ${readFileSync(join(root, f), 'utf8')} }).call(window)`, w);
  const brings = w.window.HouseBrings, spots = ['books', 'tales', 'stamps', ...w.window.HouseRooms.rooms.flatMap((r) => r.things.map((t) => (t[4] || {}).spot))], games = [...w.window.MELLIS_GAMES, ...w.window.MELLIS_LEARN].map((g) => g.id);
  const look = (data) => { saved = data; const out = {}; for (const b of brings.filter((x) => !x.later)) { const all = b.read(store.get, { W: world }); assert.ok(Array.isArray(all), b.game); assert.equal(new Set(all.map((x) => x.id)).size, all.length, `${b.game}: every thing has its own id`); out[key(b)] = all.length; } return out; }, key = (b) => `${b.game} ${b.spot}${b.game === 'detective' && b.who ? ' friends' : ''}`;
  for (const b of brings) {
    assert.ok(games.includes(b.game) && spots.includes(b.spot), `${b.game}: a game of the lab, and a place in the house`);
    for (const l of LANGS) assert.ok(str(b.line[l]), `${b.game}: what the twins say of its empty place, in ${l}`);
    for (const f of [...(b.files || [])]) assert.ok(existsSync(join(root, f)) && sw.includes(`'./${f}'`), `${b.game}: ${f}`);
    assert.ok(b.read && b.art && (b.show || b.play || b.spot === 'hats'), `${b.game}: it is read, drawn, and seen or heard (a hat is worn)`);
  }
  // As the games write it today, and as their first versions wrote it (house-saves.mjs): both open here
  const today = NOW;
  for (const r of w.window.HouseRooms.rooms) {                          // the places where she puts the twins, upright and sideways
    assert.ok(w.window.HouseRooms.ICONS[r.id] && r.home.length === 2 && String(r.home[0]) !== String(r.home[1]), `${r.id}: its drawing on the bar, and a place for each twin`);
    for (const p of r.places) assert.ok(r.things.some((t) => t[0] === p.el) && p.up.length === p.side.length && [...p.up, ...p.side].flat().every((v) => v > 0 && v < 100), `${r.id}, ${p.id}`);
    for (const [id, n] of r.home) assert.ok(r.places.find((p) => p.id === id).up[n], `${r.id}: home, ${id}`);
  }
  const have = look(today), before = look(OLD), empty = look({});
  for (const b of brings.filter((x) => !x.later)) assert.ok(have[key(b)] > 0 && (before[key(b)] > 0 || ['potions cabinet', 'detective board friends'].includes(key(b))), `${key(b)} brings what it keeps`);
  assert.deepEqual([have['crafts wall'], have['monsters garden'], have['press books'], have['hat hats'], have['puppets tales'], have['potions cabinet']], [7, 7, 12, 5, 2, 3]);
  // The detectives: her casebook, the newest first; without one, the oldest album; and before that, only a number
  const board = (data) => { saved = data; return JSON.parse(JSON.stringify(brings.find((b) => b.spot === 'board' && !b.who).read(store.get))); };
  assert.deepEqual(board(NOW).slice(0, 2), [{ id: 'c-cookies', story: 'cookies', who: 19, look: 8, gold: true }, { id: 'c-cake', story: 'cake', who: 3, look: 9, gold: true }]);
  assert.deepEqual(board(OLD).map((x) => [x.e, x.gold]), [['🦊', true], ['🐸', false]]);
  assert.deepEqual(board({ 'mellis.detective.solved': '7', 'mellis.detective.gold': 1, 'mellis.detective.recent': { cast: [1, 4] } }).map((x) => [x.who, x.gold]).slice(0, 3), [[4, true], [1, false], [undefined, false]]);
  assert.ok(Object.values(empty).every((n) => n === 0), JSON.stringify(empty));
  const keys = Object.keys(today);
  for (const odd of [7, 'x', true, [], {}, [null, 7, 'x', [], {}, { s: 3, puppet: 'a', takes: 1 }], { a: null, dog: 5, ca: { ca: 'x' }, 0: 'z' }]) {
    saved = Object.fromEntries(keys.map((k) => [k, odd]));
    for (const b of brings.filter((x) => !x.later)) assert.ok(Array.isArray(b.read(store.get, { W: world })), `${b.game} with ${JSON.stringify(odd)}`);
  }
});
test('island: her own hand: two to choose from with no luck, nothing is lost, and what is not known stays', () => {
  const list = [{ id: 'tree', many: 2 }, { id: 'lamp' }, { id: 'duck' }], h = rules.hand(null), came = [];
  assert.equal(rules.pick(h, 'tree'), 0, 'nothing to choose');
  rules.due(h, {}); rules.due(h, { n: 7 });                             // two parcels, eight rounds
  for (let i = 0; i < 8; i++) { const [t] = rules.offer(list, h); came.push(t); assert.equal(rules.pick(h, t), i + 1); }
  assert.equal(h.d, 0);
  assert.deepEqual(came.join(), 'tree,lamp,duck,tree,tree,lamp,duck,tree');
  for (let i = 0, g = rules.hand(null); i < 60; i++) {                  // whichever she takes, the other is one of the two next time
    const two = rules.offer(list, g), one = Math.floor(Math.random() * 2);
    rules.give(g, two[one]);
    assert.ok(two[0] !== two[1] && rules.offer(list, g).includes(two[1 - one]), 'the other comes again');
  }
  assert.deepEqual([0, 3, 4, 20, 500].map((n) => rules.start(list, n).l.length), [0, 0, 3, 4, 5], 'a few to start with');
  assert.ok(rules.put(h, 2, [1.234, -5], true) && rules.put(h, 3, [0, 0]) && !rules.put(h, 99, [0, 0]));
  assert.deepEqual(h.l.slice(1, 3), [{ i: 2, t: 'lamp', x: 1.2, z: -5, f: 1 }, { i: 3, t: 'duck', x: 0, z: 0 }]);
  rules.put(h, 2, null);
  assert.deepEqual(h.l[1], { i: 2, t: 'lamp' }, 'back in the bag');
  assert.equal(rules.elsewhere(rules.start(list, 9)), false, 'a new island is already of the land of now');
  const before = { l: [{ i: 1, t: 'lamp', x: 1, z: 2, f: 1, fuel: 9 }, { i: 2, t: 'duck' }], d: 1, n: 2, more: 1 }, east = (x, z) => [x + 10, z];
  assert.ok(rules.elsewhere(before) && rules.moved(before, east) && !rules.moved(before, east), 'the land changed its shape: once');
  assert.deepEqual(before, { l: [{ i: 1, t: 'lamp', x: 11, z: 2, f: 1, fuel: 9 }, { i: 2, t: 'duck' }], d: 1, n: 2, more: 1, m: rules.LAND });
  const later = { l: [{ i: 4, t: 'rocket', x: 3, z: 3, fuel: 9 }, { i: 4, t: 'lamp' }, { t: 'x' }, 7], d: -2, more: 1 };
  assert.deepEqual(rules.hand(later), { l: [later.l[0]], d: 0, n: 0, more: 1 });
  assert.equal(rules.clean({ h: later }).h, later);
  const w = { window: {} };
  vm.runInContext(readFileSync(join(root, 'world/things.js'), 'utf8'), vm.createContext(w));
  const ids = w.window.WorldThings.list.map((t) => t.id);
  assert.ok(ids.length >= 24 && new Set(ids).size === ids.length);
  for (const t of w.window.WorldThings.list) { assert.ok(rules.ID.test(t.id) && t.piece && [undefined, 'land', 'sea', 'both'].includes(t.on), t.id); for (const l of LANGS) assert.ok(str(t.name[l]), `${t.id}: name in ${l}`); }
});
// What is added to the land is one entry of data (docs/WORLD.md, "To add"): this walks over all of them, also those that will come
test('island: every meeting, every wonder and every thing is whole, and nothing she puts is ever in the way', () => {
  const w = vm.createContext({}); w.window = w;
  for (const f of ['wonders', 'land/regions', 'land/pieces', 'land/folk', 'land/later-art', 'things', 'land/shape', 'land/life', 'land/year', 'land/toys-art', 'land/toys', 'land/dragon', 'land/meetings', 'land/hand', 'land/moved']) vm.runInContext(readFileSync(join(root, `world/${f}.js`), 'utf8'), w, { filename: f });
  const { Land, Pieces, Toys, Meetings, Hand, WorldThings, WorldWonders, Life } = w, box = Pieces.box, fine = (v) => v.every((x) => x == null || typeof x === 'boolean' || Number.isFinite(x));
  const drawn = (id) => /<(path|circle|ellipse|rect|text|g)/.test(Pieces.svg(id));
  const plots = Land.REGIONS.flatMap((g) => g.plots), built = Land.build(plots.map(([x, z]) => ({ plot: { x, z }, joined: true }))), wet = ([x, z]) => built.height(x, z) < 0.2;

  // The meetings: by what they are like, and somebody of whom nothing is known has one too
  const { KINDS } = Meetings, WAYS = ['walks', 'flies', 'swims'], more = [...new Set(KINDS.flatMap((k) => [...k.who, k.more || '*']).flatMap((x) => x.split('|')).filter((x) => /^\w+$/.test(x)))];
  assert.ok(KINDS.length >= 8 && new Set(KINDS.map((k) => k.id)).size === KINDS.length);
  for (const k of KINDS) {
    assert.ok(k.s > 3 && box[k.bit], k.id);
    for (let n = 2; n <= (k.more ? 4 : 2); n++) for (let i = 0; i < n; i++) for (let s = 0; s <= k.s; s += 0.23) {
      const at = k.at(i, n, s, { turn: 1, all: Array(n), ballAt: () => ({ from: 0, to: 1, k: s % 1 }) });
      assert.ok(fine(at) && Math.hypot(at[0], at[2]) < 14 && at[1] > -1 && at[1] < 16, `${k.id}: number ${i} of ${n} after ${s} s is at ${at}`);
    }
  }
  const met = new Set(), who = WAYS.flatMap((x) => [[x], ...more.filter((y) => !WAYS.includes(y)).map((y) => [x, y])]).map((t, i) => ({ traits: Meetings.natureOf(`new${i}`, t) }));
  for (const a of who) for (const b of who) for (const night of [0, 1]) { const list = Meetings.suits(a, b, { night, land: !(a.traits.includes('swims') || b.traits.includes('swims')) }); assert.ok(list.length > 1, `${a.traits} with ${b.traits}: only the one for anybody`); list.forEach((k) => met.add(k.id)); }
  assert.equal(met.size, KINDS.length, 'no meeting is out of reach');
  assert.ok(Meetings.natureOf('nobody', undefined).length > 1);

  // The wonders: the same ones in both lists, each on ground of its own, with all its drawings
  assert.equal([...WorldWonders].map((x) => x.id).sort().join(), Object.keys(Toys.list).sort().join());
  for (const [id, d] of Object.entries(Toys.list)) assert.deepEqual([...Toys.ROOMS[id]], [...d.at, d.room], `${id}: its ground, in regions.js`);
  for (const { id, name, says } of WorldWonders) {
    const d = Toys.get(id); for (const l of LANGS) assert.ok(str(name[l]) && str(says[l]), `${id}: its words in ${l}`);
    assert.ok(Land.REGIONS.some((g) => g.id === d.region) && d.room > 0 && (d.start || d.down || d.own) && fine(d.view(true)) && fine(d.view(false)), id);
    const W = { ground: built.height, calm: false, byPiece: () => [], pieces() {} }, me = { w: { scales: [{ id: 'clock', k: 0 }, { id: 'shop', k: 2 }] } };
    for (const q of [...d.put(W, me), ...(d.site ? [0, 1, 2].flatMap((n) => d.site(W, n, me)) : [])]) assert.ok(box[q.piece] && drawn(q.piece) && fine([q.x, q.z]), `${id}: ${q.piece}`);
    for (const [x, z] of plots) assert.ok(!(Math.abs(d.at[0] - x) < 5 && d.at[1] > z - 3 && d.at[1] < z + 7), `${id} is on the plot at ${x}, ${z}`);
  }

  // The dragon: a scale for each game, whole or not; it goes up part after part, greets every house she takes it to, and lies down again
  {
    const said = [], homes = new Map(plots.map(([x, z], i) => [`g${i}`, { corner: `g${i}`, x, y: built.height(x, z), z }])), scales = [...homes.keys()].map((id) => ({ id, k: 2 })), D = Toys.get('drac'), nothing = () => {};
    const W = { now: 1000, calm: false, live: [], art: {}, homes, ground: built.height, byPiece: () => [], pieces: nothing, voice: nothing, bit: nothing, burst: nothing, move: nothing, sprout: nothing, after: nothing, screen: (x, y, z) => ({ x, y: z, s: 1 }), point: (x, z) => ({ x, z }), island: { near: nothing, says: (...a) => said.push(a.join()) } }, me = { w: { scales } };
    assert.equal(D.site(W, 0, me).filter((q) => q.part === 'scale').length, plots.length); D.put(W, me); D.start(W, me);
    const go = (s, on) => { for (let i = 0; i < s * 30; i++) { W.now += 33; D.move(W, me, 0.033, on); } };
    for (const t of homes.values()) { me.finger = [t.x, t.z]; go(16, true); assert.ok(me.met.has(t.corner) && me.y > 5, t.corner); }
    assert.deepEqual(said, ['full,drac']); assert.equal(me.chain.length, plots.length + 1);
    me.chain.forEach((q, i) => i && assert.ok(Math.hypot(q.x - me.chain[i - 1].x, q.y - me.chain[i - 1].y, q.z - me.chain[i - 1].z) < 3, `part ${i} stays with the others`));
    D.stop(W, me); go(40, false); assert.ok(!me.up && Math.hypot(me.x + 83, me.z - 11.4) < 1.2, 'back on its islet');
  }

  // Her things: each has a drawing, an answer, and a place of its own wherever she lets it go
  const ground = Hand.ground(built);
  for (const t of WorldThings.list) {
    const p = box[t.piece], r = t.solid || (p && p.solid) || 0.8, [verb] = ((p && p.tap) || '').split(':'); assert.ok(p && drawn(t.piece) && (t.touch || Life.VERBS[verb]), t.id);
    assert.ok(!/<text|\p{Extended_Pictographic}/u.test(WorldThings.svg(t.id)), `${t.id}: drawn, never an emoji`);
    for (const x of t.hears || []) assert.ok(WorldThings.get(x), `${t.id} hears ${x}`);
    for (const s of Object.keys(t.looks || {})) assert.ok(drawn(`${t.piece}-${s}`), `${t.id} in ${s}`);
    if (t.use) for (let i = 0; i < t.use.n; i++) for (let s = 0; s <= t.use.s; s += 0.31) assert.ok(fine(t.use.at(i, t.use.n, s, { id: t.id, x: 0, y: 0, z: 0 }, { now: s * 1000, calm: false })), `${t.id}: who uses it after ${s} s`);
    for (let k = 0; k < 120; k++) {
      const x = ((k * 37) % 170) - 88, z = ((k * 71) % 190) - 95, at = ground.near(x, z, r, t.on, () => true), where = `${t.id} let go at ${x}, ${z}: ${at}`;
      assert.ok(at && ground.free(...at, r, t.on), where);
      if (t.on !== 'both') assert.equal(wet(at), t.on === 'sea', where);
      for (const [a, b] of plots) assert.ok(t.on === 'sea' || !(Math.abs(at[0] - a) < 4.6 && at[1] > b - 3 && at[1] < b + 9.4), `${where} is on a plot`);
      for (const [a, b, c] of Object.values(Toys.ROOMS)) assert.ok(Math.hypot(at[0] - a, at[1] - b) > c - 1, `${where} is on a wonder`);
      for (const [a, , b] of built.rails) assert.ok(t.on === 'sea' || Math.hypot(at[0] - a, at[1] - b) > 1, `${where} is on the rails`);
    }
  }

  // What was put on the land before it was Mallorca (world/land/moved.js): beside the same house, floating if it floated, and none is lost
  const old = { make: [[23.2, 13.8], [-18.8, 25]], maths: [[6.4, -30], [31.4, 3]], language: [[-26.8, -30.4], [-2, -41]], world: [[-35.4, 2.8], [-43, 13.8]], english: [[-35.4, 25.2], [6.2, 36]] }, NUM = { make: [1, 5], maths: [1, 6], language: [3, 7], world: [1, 3], english: [1, 3] }, all = [];
  for (const [shelf, list] of Object.entries(old)) list.forEach(([x, z], i) => { for (const [a, b] of [[-3, 4], [5, 1], [3, 4], [-5, 0]]) all.push({ t: WorldThings.list.filter((d) => d.on !== 'sea')[all.length % 24], at: [x + a, z + b], home: Land.plot(shelf, NUM[shelf][i]) }); });
  for (const at of [[-27, 60], [-3, 70], [50, 0], [46, 44], [-53, 10], [10, -80]]) all.push({ t: WorldThings.list.find((d) => d.on === 'sea'), at });
  const stand = []; for (const { t, at, home } of all) {
    const room = t.solid || box[t.piece].solid || 0.8, to = ground.near(...w.Moved.to(...at, t.on === 'sea'), room, t.on, (x, z) => stand.every(([a, b, c]) => Math.hypot(a - x, b - z) > c + room), 60), what = `${t.id}, before at ${at}: ${to}`;
    assert.ok(to, what); stand.push([...to, room]); if (home) assert.ok(Math.hypot(home.x - to[0], home.z - to[1]) < 24, `${what}, far from its house`); else assert.ok(wet(to), what);
  }
});
test('island: every game has a plot of its own, for ever', () => {
  const box = { window: {} };
  vm.runInContext(readFileSync(join(root, 'games.js'), 'utf8'), vm.createContext(box));
  const all = [...box.window.MELLIS_GAMES, ...box.window.MELLIS_LEARN];
  for (const s of box.window.MELLIS_SHELVES) {
    const mine = all.filter((g) => g.shelf === s.id), taken = mine.map((g) => g.plot), next = Array.from({ length: 99 }, (_, i) => i + 1).find((n) => !taken.includes(n));
    for (const g of mine) assert.ok(g.plot >= 1 && taken.filter((n) => n === g.plot).length === 1, `${g.id}: plot ${g.plot} of ${s.id} is taken or missing (games.js); the next free one is ${next}`);
  }
});
// Every joined corner of a copy of the lab (dir), checked against docs/WORLD.md
function cornersIn(dir) {
  const box = { window: {} };
  vm.runInContext(readFileSync(join(dir, 'games.js'), 'utf8'), vm.createContext(box));
  const all = [...box.window.MELLIS_GAMES, ...box.window.MELLIS_LEARN], sw = readFileSync(join(dir, 'sw.js'), 'utf8');
  const tricks = JSON.parse(/const TRICKS = (\[[^\]]+\])/.exec(worldSrc)[1].replace(/'/g, '"'));
  assert.ok(!sw.includes('world/fixture.js'), 'the test corners are never in PRECACHE');
  for (const g of all.filter((x) => x.corner)) {
    const file = `world/corners/${g.id}.js`, got = [], w = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => got.push(d) } } });
    w.window = w;
    vm.runInContext(readFileSync(join(dir, file), 'utf8'), w, { filename: file });
    const d = got[0];
    assert.ok(got.length === 1 && d.id === g.id, `${file}: adds '${g.id}' once`);
    assert.ok(sw.includes(`'./${file}'`), `${file}: in PRECACHE`);
    if (d.mount === 'scene') { // its scene, in a file of its own: it only needs what this one hands over and the land's drawings
      vm.runInContext(readFileSync(join(root, 'world/land/pieces.js'), 'utf8'), w);
      const scene = `world/corners/${g.id}-scene.js`;
      let fn = null;
      Object.assign(w.Mellis.world, { def: () => d, mount: (id, f) => { fn = id === g.id && f; } });
      vm.runInContext(readFileSync(join(dir, scene), 'utf8'), w, { filename: scene });
      assert.ok(typeof fn === 'function' && sw.includes(`'./${scene}'`), `${scene}: mounts '${g.id}', and is in PRECACHE`);
    }
    assert.ok(d.prizes.length >= 12 && d.prizes.length === g.corner, `${file}: ${d.prizes.length} prizes, corner: ${g.corner} in games.js`);
    assert.equal(new Set(d.prizes.map((p) => p.id)).size, d.prizes.length, `${file}: a repeated prize id`);
    for (const p of d.prizes) for (const x of p.traits || []) assert.ok(/^(walks|flies|swims|sings|dances|rolls|strong|runs|glows|sleeps|plays)$/.test(x), `${file}: ${p.id} '${x}'`);
    for (const l of LANGS) assert.ok(str(d.name[l]), `${file}: name in ${l}`);
    for (const x of d.words ? [...(d.words.next || []), d.words.play] : []) if (x) for (const l of LANGS) assert.ok(str(x[l]), `${file}: its own words in ${l}`);
    if (g.id === 'crafts') assert.equal(/const IDS = \[([^\]]+)\]/.exec(worldSrc)[1].replace(/[' ]/g, ''), d.prizes.map((p) => p.id).join(), 'the cork board brings the prizes of its corner (BEFORE in shared/world.js)');
    if (g.id === 'cards') {
      assert.deepEqual(Object.values(g.packs).flat().sort(), Array.from(WONDERS, (c) => c.id).sort());
      for (const p of d.prizes) {
        const theme = g.packs[p.id];
        const pack = PICA.openBooster(3, {}, WONDERS, theme);
        assert.equal(pack.drawn[2].card.id, theme[0], 'the friend on the golden card');
        assert.equal(g.before(() => pack.nextAlbum, {})[p.id], 3);
      }
    }
    if (g.id === 'shop') { // 36 things sold, 7 of them golden: the whole stall; with a machine already there, only new ones
      const old = Object.fromEntries(Array.from({ length: 36 }, (_, i) => [i, i < 7 ? 2 : 1])), all = g.before((k, x) => (k === 'mellis.shop.items' ? old : x), {});
      assert.deepEqual([Object.keys(all).join(), Object.values(all).join('')], [d.prizes.map((p) => p.id).join(), '332222222222'], 'what she had sold brings the machines of her stall');
      assert.deepEqual(Object.keys(g.before((k, x) => (k === 'mellis.shop.old' ? { a: 1 } : x), { gum: 1 })), ['scale']);
    }
    if (g.id === 'puppets') { // two plays (three stars and one) and two costumes: four of the company, the golden one first; what she has is not brought again
      const old = { 'mellis.puppets.plays': { 'turnip::1': { stars: 1 }, 'pigs::1': { stars: 3 }, 'pigs::2': { stars: 2 } }, 'mellis.puppets': [{ units: { u1: 3, u2: 2 } }, { units: { u1: 5, mix: 3 } }] }, read = (k, x) => old[k] ?? x;
      assert.deepEqual({ ...g.before(read, {}) }, { light: 3, drum: 1, rain: 2, trap: 2 }, 'her plays and her costumes bring the first of the company');
      assert.deepEqual(Object.keys(g.before(read, { light: 1, rain: 1 })).join(), 'drum,trap,painter,wind');
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.puppets.old' ? { plays: {}, list: [] } : read(k, x)), {}) }, {}, 'what she has done since then has already brought its own');
    }
    if (g.id === 'press') { // four books: a golden one, one printed twice, one in two languages, one once; what she printed after the island came does not count
      const old = { dog: { ca: 1 }, cow: { ca: 1, g: 1 }, ghost: { es: 2, v: 1 }, robot: { ca: 1, en: 1 }, pirate: null, croc: 'x' }, read = (k, x) => (k === 'mellis.press.books' ? old : x);
      assert.deepEqual({ ...g.before(read, {}) }, { pump: 3, copy: 2, flip: 2, roller: 1 }, 'her books bring the helpers of the workshop');
      assert.deepEqual(Object.keys(g.before(read, { pump: 1, flip: 1 })).join(), 'copy,roller,motor,mixer');
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.press.old' ? {} : read(k, x)), {}) }, {}, 'what she has printed since then has already brought its own');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {});
      const { ids, tapped, path, code } = d.own, page = { w: 360, h: 470, floor: 464, rows: [464, 285, 216, 147] };
      assert.deepEqual([tapped([], 'pump'), tapped(['pump'], 'flip'), tapped(['pump', 'flip'], 'glue'), tapped(['pump', 'flip'], 'pump'), tapped(['pump'], 'pump')].map((x) => [...x].join()), ['pump', 'pump,flip', 'flip,glue', 'pump', 'pump'], 'two at work, the newest; one already at work is left alone with the press');
      assert.equal(code(['flip', 'pump']), code(['pump', 'flip']), 'the same print, whoever came first');
      const seen = new Set();
      for (const a of [null, ...ids]) for (const b of [null, ...ids]) { // every number she can make: it stays in sight and never breaks
        const fx = [...new Set([a, b].filter(Boolean))], where = fx.join(' + ') || 'nobody';
        seen.add(code(fx));
        for (let i = 0; i <= 60; i++) {
          const o = path(i / 60, fx, page, 3);
          assert.ok([o.x, o.y, o.turn, o.size].every(Number.isFinite), `press corner, ${where}: a number at ${i}`);
          assert.ok(o.x > -5 && o.x < 365 && o.y > -5 && o.y < 475 && o.size > 60 && o.size < 480, `press corner, ${where}: out of sight at ${i} (${[o.x, o.y, o.size].map(Math.round)})`);
        }
      }
      assert.equal(seen.size, 1 + 12 + 66, 'every one and every pair is a print of its own');
    }
    if (g.id === 'detective') { // whoever she had caught, golden if one of the cases was; an old sticker; the friend she had met; and nothing strange breaks it
      const was = { cases: { cake: { who: 3, g: 1 }, space: { who: 4, g: 0 }, x: null }, caught: [{ who: 3, g: false }, { s: { animal: '🦊' }, g: true }, 7], friend: { story: 1, stars: [2] } };
      assert.deepEqual({ ...g.before((k, x) => was[k.split('.').pop()] ?? x, {}) }, { bear: 3, panda: 1, fox: 3, bru: 2 }, 'the animals she had caught live in the house');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {});
    }
    if (g.id === 'reading') { // each book she had read brings the first of its story, each one mended the second; both live where the book says
      const was = { done: ['dragon', 'sock', 'x'], gold: ['sock'], books: { dragon: { path: ['start', 'a', 'e1'], fixed: { path: ['start', 'a', 'e1'], sheet: 'A', stars: 2 } }, alien: { path: ['start', 'b', 'e2'] } } };
      const all = plain({ ...g.before((k, x) => was[k.split('.').pop()] ?? x, {}) });
      assert.deepEqual(all, { drac: 1, mixa: 3, oliba: 2 }, 'her books bring who lives in them');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {});
      const full = { done: Object.keys(d.own.HOME), books: Object.fromEntries(Object.keys(d.own.HOME).map((k) => [k, { fixed: { stars: 1 } }])) };
      assert.deepEqual(Object.keys(g.before((k, x) => full[k.split('.').pop()] ?? x, {})).sort(), Object.values(plain(d.own.HOME)).flat().sort(), 'games.js and the corner agree on who lives where');
      assert.deepEqual(Object.values(plain(d.own.HOME)).flat().sort(), plain(d.prizes.map((p) => p.id)).sort(), 'everybody has a book');
      assert.deepEqual(Object.keys(d.own.HOME).sort(), plain(STORIES.map((s) => s.id)).sort(), 'every story has its place in the village');
    }
    if (g.id === 'hat') { // hats won before the island (mellis.hat.hats: { 0..11: 1 | 2 }) come over with the right levels
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.hat.hats' ? { 0: 1, 7: 2, 11: 2, 99: 1 } : x), {}) }, { tophat: 1, witch: 3, crown: 3 }, 'old hats come over to the hat shop');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {}, 'odd old hat data never breaks migration');
      const lm = [0, 3, 6, 12].map((have) => d.landmark({ have, total: 12, gold: have === 12 }));
      assert.equal(new Set(lm).size, 4, 'hat shop landmark grows visibly at 0, 3, 6 and 12');
    }
    if (g.id === 'passport') { // every book stamped before the island brings one of the crew, the oldest first; the thirteenth turns the first one golden
      const ids = d.prizes.map((p) => p.id), books = Array.from({ length: 13 }, (_, i) => ({ id: `b${i}` })), was = (l, by) => g.before((k, x) => (k === 'mellis.passport.books' ? l : k === 'mellis.world' ? { c: { passport: { s: { by } } } } : x), {});
      assert.deepEqual([Object.keys(was(books)).join(), Object.values(was(books)).join('')], [ids.join(), '322222222222']);
      assert.deepEqual({ ...was([books[0], null, books[1]], { b1: { p: 'moon' } }) }, { [ids[0]]: 2 }, 'a book that has already brought somebody brings nobody else');
      assert.deepEqual([{ ...was([]) }, { ...g.before(() => 'broken', {}) }], [{}, {}]);
    }
    if (g.id === 'potions') { // each customer she had helped, golden if the story ended with three stars; and nothing strange breaks it
      const was = { discovered: ['dash', 'light', '__proto__', 7], effects: ['light'] };
      assert.deepEqual({ ...g.before((k, x) => was[k.split('.').pop()] ?? x, {}) }, { snail: 1, ghost: 3 }, 'the customers she had helped live in the wood');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {});
      assert.deepEqual(Object.values(g.before((k, x) => (k === 'mellis.potions.effects' ? d.prizes.map((p) => p.spell) : x), {})).join(''), '3'.repeat(16), 'every spell has its friend');
    }
    if (g.id === 'friends') { // the hearts of the unit: golden where the lesson had its three stars; anything strange brings nobody
      const old = { 'mellis.friends.stickers': { '1-0': 1, '1-2': 1, '6-2': 1, '9-9': 1 }, 'mellis.friends.lessons': { 1: 3, 6: 2 } };
      assert.deepEqual({ ...g.before((k, x) => old[k] ?? x, {}) }, { nur: 3, laia: 3, guiem: 1 }, 'the friends she had helped sit on the tree');
    }
    if (g.id === 'pop-pam-pum') { // unique pre-island record covers bring their musicians (level 2 when repeated), never touching saved songs
      const recs = [{ cover: 0, bpm: 72, patterns: [5, 10, 1] }, { cover: 0, bpm: 90, patterns: [9, 6, 5] }, { cover: 8, bpm: 72, patterns: [5, 10, 1] }, { cover: 99, bpm: 72, patterns: [1, 1, 1] }];
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.pop-pam-pum.records' ? recs : x), {}) }, { drum: 2, bagpipe: 1 }, 'old records bring their musicians');
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.pop-pam-pum.records' ? recs : x), { drum: 3 }) }, { bagpipe: 1 }, 'already-owned musicians are not brought again');
      assert.deepEqual({ ...g.before((k, x) => (k === 'mellis.pop-pam-pum.old' ? [] : k === 'mellis.pop-pam-pum.records' ? recs : x), {}) }, {}, 'post-island songs do not double-migrate');
      assert.deepEqual({ ...g.before(() => 'broken', {}) }, {});
    }
    for (const p of d.prizes) {
      assert.ok(rules.ID.test(p.id), `${file}: prize id ${p.id}`);
      for (const l of LANGS) assert.ok(str(p.name[l]), `${file} ${p.id}: name in ${l}`);
      assert.ok(p.trick == null || typeof p.trick === 'function' || tricks.includes(p.trick), `${file} ${p.id}: trick ${p.trick}`);
      for (const lv of [0, 1, 2, 3]) {
        const svg = p.draw(lv).trim(), head = /^<svg[^>]*>/.exec(svg)?.[0] || '';
        assert.ok(/viewBox="[^"]+"/.test(head) && /<\/svg>$/.test(svg), `${file} ${p.id}: draw(${lv}) is one <svg viewBox>`);
        assert.ok(!/ (width|height|class|style)=/.test(head), `${file} ${p.id}: only viewBox on its <svg>`);
        assert.ok(!/ (id|class)=|var\(--|url\(|<(text|image|foreignObject)\b/.test(svg), `${file} ${p.id}: stands alone (no ids, classes, variables, text or pictures)`);
      }
    }
  }
}
test('passport: six kinds of six questions, all different, in three languages; an old or odd book is read without breaking', () => {
  const store = {}, el = { addEventListener() {} }, w = vm.createContext({ console, document: { getElementById: () => el }, Mellis: { pick, lang: 'ca', t: (x) => x.ca, store: { get: (k, x) => (k in store ? store[k] : x) }, world: {} } });
  w.window = w;
  for (const f of ['lands', 'talk']) vm.runInContext(readFileSync(join(root, `games/passport/${f}.js`), 'utf8'), w, { filename: `${f}.js` });
  const { QUESTIONS: Q, FACES3D } = w.BOOK_TALK, B = w.BOOK_LANDS, all = Object.values(Q).flatMap((k) => [...k.list]);
  assert.deepEqual([...FACES3D].map((f) => f[0]).sort(), Object.keys(Q).sort(), 'a face of the die for every kind');
  assert.ok(Object.values(Q).every((k) => k.list.length === 6 && k.e && LANGS.every((l) => str(k.name[l]))));
  for (const l of LANGS) { assert.ok(all.every((x) => str(x[l]) && x[l].length <= 66), `every question in ${l}, short`); assert.equal(new Set(all.map((x) => x[l])).size, 36, `none twice in ${l}`); }
  store['mellis.passport.books'] = [{ emoji: '📗' }, null, 7, { id: 'x', title: '<b>', readers: { m1: 9, m2: 0, m3: 'a', zz: 2 }, tags: ['scary', 'scary', 'no', 'sad', 'wow', 'magic'], cover: 'http://a/b.png' }, { tags: 'funny', readers: null }];
  const books = [...B.books()];
  assert.equal(books.length, 3);
  assert.deepEqual(books.map((b) => [...B.tagsOf(b)].join()), ['', 'scary,sad,wow', '']);
  assert.deepEqual(books.map((b) => [...B.readersOf(b)].map((m) => m.id + m.face).join()), ['', 'm20', '']);
  assert.ok(books.every((b) => /^<span class="bl-emoji"/.test(B.cover(b))), 'only a photo of this phone is drawn');
  assert.ok(B.MEDALS.every((m) => typeof m.ok(books) === 'boolean') && B.TAGS.every((t) => /<path|<ellipse/.test(B.svg(t.id))));
  store['mellis.passport.books'] = 'broken'; store['mellis.passport.family'] = [];
  assert.deepEqual([B.books().length, B.family().length], [0, 4]);
});
test('island: every joined game has its corner, as docs/WORLD.md asks', () => cornersIn(root));
test('island: every game and lesson has joined: its prizes have no other place', () => {
  const w = { window: {} }; vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), w);
  assert.deepEqual([...w.window.MELLIS_GAMES, ...w.window.MELLIS_LEARN].filter((g) => !g.corner).map((g) => g.id), []);
});
// What a phone needs before it sees the island: no corner's file, and room for everybody who is still to come
test('island: the land starts with no corner, under 200 KB for all twenty-one, and every house is the one its corner draws', () => {
  const page = readFileSync(join(root, 'world/index.html'), 'utf8'), own = [...page.matchAll(/(?:src|href)="([^":]+\.(?:js|css))"/g)].map((m) => join('world', m[1])).filter((f) => f.startsWith('world/') || f === 'shared/world.js');
  assert.ok(own.includes('world/houses.js') && !own.some((f) => /corners|toys|meetings|house\//.test(f)), own.join());
  const size = (f) => gzipSync(readFileSync(join(root, f)), { level: 9 }).length, houses = size('world/houses.js'), defs = cornerDefs(root), n = Object.keys(defs).length;
  const all = own.reduce((sum, f) => sum + size(f), 0), full = all + (houses / n) * Math.max(0, 21 - n);
  assert.ok(full < 200e3, `${Math.round(all / 1000)} KB now, ${Math.round(full / 1000)} KB with twenty-one corners`);
  assert.equal(readFileSync(join(root, 'world/houses.js'), 'utf8'), housesFile(root), 'npm run houses');
  const w = vm.createContext({ window: {} }); vm.runInContext(readFileSync(join(root, 'world/houses.js'), 'utf8'), w);
  for (const [id, d] of Object.entries(defs)) for (let have = 0; have <= d.prizes.length; have++) for (let gold = 0; gold <= have; gold++) assert.ok(w.window.WorldHouses.art(id, { have, gold }) === d.landmark({ have, total: d.prizes.length, gold }), `${id}: ${have} prizes, ${gold} golden`);
});
test('island: the hub draws the same coast, with every house on its plot', () => {
  const w = { window: {} }, hub = readFileSync(join(root, 'index.html'), 'utf8'), at = ([x, z]) => [Math.round(x), Math.round(z * 0.74)];
  vm.runInNewContext(readFileSync(join(root, 'world/land/regions.js'), 'utf8'), w);
  const { COAST, REGIONS } = w.window.Land, steps = COAST.map(at).map(([x, y], i, all) => (i ? [x - all[i - 1][0], y - all[i - 1][1]] : [x, y]));
  const coast = `id="wd-coast" d="m${steps.flat().join(' ').replace(/ -/g, '-')}z"`;
  assert.ok(hub.includes(coast), `the coast changed (COAST of world/land/regions.js); in index.html: ${coast}`);
  const plots = `const PLOTS = { ${REGIONS.filter((r) => r.shelf).map((r) => `${r.shelf}: '${r.plots.flatMap(at).join(' ')}'`).join(', ')} };`;
  assert.ok(hub.includes(plots), `the plots changed; in index.html: ${plots}`);
});
test('island: every region says where it is in ten words, and every real place has its ground, its region and its words', () => {
  const w = vm.createContext({ Mellis: { world: {}, t: (x) => x.ca } }); w.window = w;
  for (const f of ['land/regions', 'land/pieces', 'land/landmarks-art', 'land/landmarks', 'places']) vm.runInContext(readFileSync(join(root, `world/${f}.js`), 'utf8'), w, { filename: f });
  const { Land, Toys, WorldLandmarks: marks, WorldPlaces: { PLACES } } = w, langs = ['ca', 'es', 'en'];
  assert.equal(Object.keys(PLACES).sort().join(), Land.REGIONS.map((g) => g.id).sort().join());
  for (const [id, p] of Object.entries(PLACES)) for (const l of langs) assert.ok(p.line[l] && p.line[l].split(/\s+/).length <= 10, `${id} ${l}: ${p.line[l]}`);
  assert.equal(Object.values(PLACES).flatMap((p) => p.marks).sort().join(), marks.map((m) => m.id).sort().join());
  for (const m of marks) { assert.ok(Toys.ROOMS[m.id] && w.Pieces.svg(m.piece), m.id); for (const l of langs) assert.ok(m.name[l] && m.says[l], `${m.id} ${l}`); }
});
test('island: scripts/new-corner.mjs writes a corner that already keeps every rule', () => {
  const lab = mkdtempSync(join(tmpdir(), 'lab-')), box = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), box);
  const g = [...box.window.MELLIS_GAMES, ...box.window.MELLIS_LEARN].find((x) => !x.corner);
  if (!g) return;                                                  // everybody has joined
  for (const f of ['games.js', 'sw.js', 'world/corners', g.path]) cpSync(join(root, f), join(lab, f), { recursive: true });
  execFileSync(process.execPath, [join(root, 'scripts/new-corner.mjs'), g.id], { env: { ...process.env, LAB_ROOT: lab } });
  cornersIn(lab);
  assert.ok(readFileSync(join(lab, g.path), 'utf8').includes(`world/corners/${g.id}.js"></script>`), 'the page loads it');
  rmSync(lab, { recursive: true });
});

// ---------- El circuit de na Chita ----------
test('cheetah: complete spelling families, sums, mixed gates and fresh practice after misses', () => {
  let weak = [];
  const M = { pick, shuffle, lang: 'ca', isMuted: () => true, t: v => v[M.lang], world: { add() {} },
    store: { get: () => weak, set: (_, v) => { weak = v; } } };
  const box = vm.createContext({ window: { Mellis: M } });
  for (const file of ['data', 'quiz']) vm.runInContext(readFileSync(join(root, 'games/cheetah/cheetah-' + file + '.js'), 'utf8'), box);
  vm.runInContext(readFileSync(join(root, 'world/corners/cheetah.js'), 'utf8'), box);
  const { CHITA_WORDS: words, CHITA_QUIZ: quiz, CHITA_TRACK: track } = box.window;
  weak = [{ skill: 'num:hundred', value: '10 + ? = 100' }];
  const short = quiz.makeRace('num', [], true);
  const retry = quiz.makeRace('num', short, true);
  assert.equal(new Set([...short, ...retry].map(q => q.show)).size, 10);
  for (const q of [...short, ...retry]) assert.ok(q.skill === 'num:add' && +q.answer <= 10);
  assert.equal(new Set(track.pieces.map(p => p.id)).size, 12);
  const lap = track.readLap(['whale', 'bridge', 'whale', null, 'orbit', 'unknown'], { whale:1, orbit:3, unknown:1 });
  assert.equal(lap.length, 12);
  assert.deepEqual([...lap.slice(0,6)], ['whale', null, null, null, 'orbit', null], 'only won pieces, once, in saved positions');
  for (const piece of track.pieces) {
    assert.ok(piece.shape.length === 2 && piece.shape.every(Number.isFinite));
    assert.ok(track.land[piece.landscape] && piece.feature && piece.gold && piece.draw(1) !== piece.draw(3));
  }
  for (const lang of LANGS) {
    M.lang = lang;
    const answers = new Set(), traps = [];
    for (const rows of Object.values(words[lang])) {
      assert.ok(rows.length >= 2);
      for (const row of rows) {
        const [picture, ...opts] = row.split(' ');
        assert.ok(picture && opts.length === 3 && new Set(opts).size === 3, row);
        assert.ok(opts.every(o => /^\p{Lu}{2,9}$/u.test(o)), row);
        assert.ok(!answers.has(opts[0]), row);
        answers.add(opts[0]); traps.push(...opts.slice(1));
      }
    }
    assert.ok(answers.size >= { ca: 72, es: 72, en: 60 }[lang]);
    assert.ok(!traps.some(t => answers.has(t)));
    for (const [type, pairs] of Object.entries(quiz.sums)) for (const pair of pairs) {
      const q = quiz.numQ(type, pair), [a, b] = pair;
      const answer = { series: a + b * 3, minus: a - b, missing: b, hundred: 100 - a, half: a / 2 }[type] ?? a + b;
      assert.equal(q.answer, String(answer), q.show);
      assert.equal(q.show.replace('?', (type === 'half' ? ' = ' : '') + q.answer), q.full);
      assert.ok(q.opts.length === 3 && new Set(q.opts).size === 3 && q.opts.includes(q.answer));
      assert.ok(q.opts.every(n => Number.isInteger(+n) && +n >= 0 && +n <= 100));
    }
    const gate = quiz.numQ('add', [4, 3]);
    const base = quiz.seconds(gate, 11.5);
    assert.ok(base > 5.8 && base < 6.2 && quiz.seconds(gate, 14) < base);
    for (const extra of [{ intro: true }, { review: true }, { skill: 'num:series' }, { kind: 'pic', opts: ['GRANERA'] }]) {
      assert.ok(quiz.seconds({ ...gate, ...extra }, 11.5) > base);
    }
    assert.equal(quiz.seconds({ ...gate, skill: 'num:series', review: true }, 8), 9);
    for (const [type, pair, slip] of [['minus', [12, 4], '16'], ['half', [14], '28'], ['ten', [12, 10], '13'],
      ['hundred', [30, 70], '80'], ['series', [5, 5], '17']]) {
      assert.ok(quiz.numQ(type, pair).opts.includes(slip), type);
    }
    weak = [];
    const skills = new Set();
    for (let i=0; i<100; i++) {
      const qs = quiz.makeRace('mix');
      assert.equal(qs.filter(q => q.kind === 'num').length, 5);
      assert.equal(new Set(qs.map(q => q.show || q.answer)).size, 10);
      qs.forEach(q => skills.add(q.skill));
    }
    assert.ok(skills.has('num:double') && skills.has('num:missing'));
    const first = quiz.makeRace('mix');
    first.slice(0,3).forEach(q => quiz.mark(q, false));
    quiz.mark(first[0], true); // a retry does not remove a miss
    assert.equal(weak.length, 3);
    const review = quiz.makeRace('mix', first).filter(q => q.review);
    assert.equal(review.length, 2);
    review.forEach((q,i) => {
      assert.equal(q.skill, first[i].skill);
      assert.notEqual(q.show || q.answer, first[i].show || first[i].answer);
      quiz.mark(q, true);
    });
    assert.equal(weak.length, 1);
  }
});

// ---------- Rellotgeria Tic-Tac: 6 levels, 24 customers, 16 waits, 8 day plans, 24 tower cuckoos, weak tracker ----------
// Inject an IN-PLACE shuffle (matching shared/app.js Mellis.shuffle) so mutation bugs are caught immediately!
const shuffleInPlace = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clockCorner = [];
const clockCtx = vm.createContext({ window: { Mellis: { shuffle: shuffleInPlace, pick, lang: 'ca', world: { add: (d) => clockCorner.push(d) } } } });
vm.runInContext(readFileSync(join(root, 'world/corners/clock.js'), 'utf8'), clockCtx, { filename: 'world/corners/clock.js' });
vm.runInContext(readFileSync(join(root, 'games/clock/clock-core.js'), 'utf8'), clockCtx, { filename: 'games/clock/clock-core.js' });
const { CLOCK_CORE: CLK } = clockCtx.window;

test('clock: the first round is a day in four o\'clocks: later each time, and every line says its hour in the three languages', () => {
  const first = CLK.firstRound('', 0)[0].ans.H;
  for (const avoid of [first, CLK.firstRound('', first)[0].ans.H]) {   // no hearts left: another day
    const day = CLK.firstRound('', avoid);
    assert.ok(day.length === 4 && day[0].ans.H !== avoid);
    day.forEach((q, i) => {
      assert.ok(q.ans.m === 0 && q.from < q.ans.H * 60 && (!i || q.from === day[i - 1].ans.H * 60) && CLK.key(q.ans) !== q.from % 720);
      for (const l of ['ca', 'es', 'en']) assert.ok(new RegExp(`\\b${CLK.HOURS[l][q.ans.h]}\\b`).test(q.who.say[l]), q.who.say[l]);
    });
  }
});

test('clock: 24 distinct tower cuckoos, 24 customers with reasons & actions, 16 duration stories, 8 day plans, old reader removed', () => {
  const tower = clockCorner[0];
  assert.ok(tower && tower.prizes.length === 24, '24 tower cuckoos');
  const svgs = new Set();
  for (const c of tower.prizes) {
    const s1 = c.draw(1);
    assert.ok(!svgs.has(s1), `${c.id}: distinct drawing`);
    svgs.add(s1);
  }
  const l0 = tower.landmark({ have: 0, total: 24, gold: 0 });
  const l6 = tower.landmark({ have: 6, total: 24, gold: 0 });
  const l12 = tower.landmark({ have: 12, total: 24, gold: 0 });
  const l24 = tower.landmark({ have: 24, total: 24, gold: 24 });
  assert.equal(new Set([l0, l6, l12, l24]).size, 4, 'tower landmark grows visually at 0, 6, 12 and 24');

  const ACTS = new Set(['launch', 'chomp', 'brush', 'race', 'ring', 'sparkle', 'snooze', 'zap']);
  assert.equal(CLK.CUSTOMERS.length, 24, '24 customers');
  for (const c of CLK.CUSTOMERS) {
    assert.ok(str(c.e) && str(c.thing) && c.hours.length >= 3, `customer ${c.id}`);
    assert.ok(ACTS.has(c.act), `customer ${c.id}: valid act ${c.act}`);
    for (const l of LANGS) {
      assert.ok(str(c.say?.[l]) && c.say[l].includes('{t}'), `customer ${c.id}: say.${l} has {t}`);
      assert.ok(str(c.ask?.[l]) && !c.ask[l].includes('{t}'), `customer ${c.id}: ask.${l} is fixed sentence`);
    }
    assert.ok(!/[¡¿]/.test(c.say.ca) && !/[¡¿]/.test(c.ask.ca), `customer ${c.id}: Catalan punctuation`);
  }
  assert.equal(CLK.WAITS.length, 16, '16 duration stories');
  for (const w of CLK.WAITS) {
    assert.ok(ACTS.has(w.act), `wait ${w.id}: valid act ${w.act}`);
    for (const l of LANGS) assert.ok(str(w.say?.[l]) && w.say[l].includes('{d}'), `wait ${w.id}: say.${l}`);
  }
  assert.equal(CLK.DAY_PLANS.length, 8, '8 day plans');
  for (const p of CLK.DAY_PLANS) {
    assert.equal(p.moments.length, 4, `plan ${p.id}: 4 moments`);
    assert.deepEqual(Array.from(p.moments, (m) => m.period), ['mati', 'migdia', 'horabaixa', 'vespre']);
    for (let i = 1; i < p.moments.length; i++) {
      assert.ok(p.moments[i].H * 60 + p.moments[i].m > p.moments[i - 1].H * 60 + p.moments[i - 1].m, `plan ${p.id}: chronological moments`);
    }
    assert.ok(p.activities.length >= 2, `plan ${p.id}: 2+ activities`);
    for (const l of LANGS) assert.ok(str(p.askOrder?.[l]), `plan ${p.id}: askOrder.${l}`);
    for (const a of p.activities) {
      assert.ok(CLK.DURATIONS.includes(a.d), `plan ${p.id}: valid duration ${a.d}`);
      for (const l of LANGS) assert.ok(str(a.ask?.[l]) && !a.ask[l].includes('{'), `plan ${p.id}: fixed ask.${l}`);
    }
  }
});

test('clock: 500 Village rounds always have chronological ordered & unsolved cards, Hard mixes words & 24h, restart avoids same first, weak clears only in later rounds', () => {
  assert.equal(CLK.words({ h: 4, m: 15, H: 16 }, false, 'ca'), 'un quart de cinc');
  assert.equal(CLK.words({ h: 4, m: 25, H: 16 }, false, 'ca'), 'dos quarts menys cinc de cinc');
  assert.equal(CLK.words({ h: 4, m: 15, H: 16 }, false, 'es'), 'las cuatro y cuarto');
  assert.equal(CLK.words({ h: 4, m: 15, H: 16 }, false, 'en'), 'quarter past four');

  // 500 rounds of Level 6 with in-place Mellis.shuffle: check REAL chronological H*60+m times
  let dayOrderCount = 0;
  for (let run = 0; run < 500; run++) {
    const qs = CLK.makeRound(6, {});
    assert.equal(qs.length, 5);
    assert.equal(new Set(qs.map((q) => q.plan.id)).size, 5, '5 distinct day plans');
    for (const q of qs) {
      if (q.mode === 'day-order') {
        dayOrderCount++;
        assert.equal(q.ordered.length, 3);
        assert.equal(q.cards.length, 3);
        assert.ok(CLK.isChronological(q.ordered), `ordered is strictly chronological: ${q.ordered.map((m) => m.H + ':' + m.m)}`);
        assert.ok(!CLK.isChronological(q.cards), `cards never start already solved: ${q.cards.map((m) => m.H + ':' + m.m)}`);
        assert.deepEqual(
          Array.from(q.cards, CLK.absMins).sort((a, b) => a - b),
          Array.from(q.ordered, CLK.absMins),
          'cards are a permutation of ordered',
        );
      } else {
        assert.equal(q.durOpts.length, 3);
        assert.ok(q.durOpts.includes(q.d) && new Set(q.durOpts).size === 3);
      }
    }
  }
  assert.ok(dayOrderCount >= 1000, `checked ${dayOrderCount} day-order questions`);

  // Other levels + restart never opens with the same customer/story/plan
  for (const lvl of [1, 2, 3, 4, 5, 6]) {
    let prevFirst = null;
    for (let run = 0; run < 40; run++) {
      const qs = CLK.makeRound(lvl, {}, prevFirst ? { avoidIds: [prevFirst] } : {});
      assert.equal(qs.length, 5, `level ${lvl}: 5 questions`);
      if (prevFirst) assert.notEqual(qs[0].who.id, prevFirst, `level ${lvl}: restart avoids same first (${prevFirst})`);
      prevFirst = qs[0].who.id;
      if (lvl === 3) {
        const fmts = new Set(qs.filter((q) => q.mode !== 'words').map((q) => q.format));
        assert.ok(fmts.has('words') && fmts.has('h24'), `Hard mixes words & 24h (got ${[...fmts]})`);
      }
      if (lvl === 5) {
        for (const q of qs) {
          assert.ok([15, 30, 45].includes(q.ans.m), `Quarts minute is 15/30/45 (got ${q.ans.m})`);
          assert.equal(new Set([CLK.key(q.ans), ...q.decoys.map(CLK.key)]).size, 3, 'Quarts: 3 distinct options');
        }
      }
    }
  }

  // Weak items lifecycle: CANNOT be cleared in the same round it was missed; takes 2 LATER rounds
  let w = {};
  const missedR1 = new Set(['m15']), creditedR1 = new Set();
  w = CLK.recordWeakMiss(w, 'm15');
  assert.equal(w.m15, 0);
  w = CLK.recordWeakRight(w, 'm15', { missedThisRound: missedR1, creditedThisRound: creditedR1 });
  w = CLK.recordWeakRight(w, 'm15', { missedThisRound: missedR1, creditedThisRound: creditedR1 });
  assert.equal(w.m15, 0, 'right answers in the SAME round as a miss never credit it');
  const nextRound = CLK.makeRound(5, w);
  assert.ok(nextRound.some((q) => q.ans.m === 15), 'missed quart returns in next Taller dels quarts round');
  // Later round 2: even 2 right answers only credit once (streak -> 1)
  const creditedR2 = new Set();
  w = CLK.recordWeakRight(w, 'm15', { missedThisRound: new Set(), creditedThisRound: creditedR2 });
  w = CLK.recordWeakRight(w, 'm15', { missedThisRound: new Set(), creditedThisRound: creditedR2 });
  assert.equal(w.m15, 1, 'needs 2 separate later rounds to clear');
  // Later round 3: 1 right answer clears it!
  w = CLK.recordWeakRight(w, 'm15', { missedThisRound: new Set(), creditedThisRound: new Set() });
  assert.equal('m15' in w, false, 'cleared after 2 later rounds');
});

// ---------- La roda de l'any (games/calendar): verified feasts, edge dates, missions & weak skills ----------
const calCtx = vm.createContext({ window: { Mellis: { shuffle, pick, lang: 'ca' } } });
for (const f of ['games/calendar/calendar-data.js', 'games/calendar/calendar-core.js', 'games/calendar/calendar-art.js', 'games/calendar/calendar-finale.js']) {
  vm.runInContext(readFileSync(join(root, f), 'utf8'), calCtx, { filename: f });
}
const { CAL_DATA: CALD, CAL_CORE: CALC, CAL_ART: CALA, CAL_FINALE: CALF } = calCtx.window;

test('calendar: verified Easter Sunday, Carnival Sunday (Easter - 49d) and Spain equinoxes/solstices for 2026-2031', () => {
  // Verified from Timeanddate + Wikipedia/US Census (Easter), Mallorca sources (Sa Rua = Easter - 49d), IGN + Timeanddate Palma (seasons)
  const expectedEaster = { 2026: '2026-04-05', 2027: '2027-03-28', 2028: '2028-04-16', 2029: '2029-04-01', 2030: '2030-04-21', 2031: '2031-04-13' };
  const expectedCarnival = { 2026: '2026-02-15', 2027: '2027-02-07', 2028: '2028-02-27', 2029: '2029-02-11', 2030: '2030-03-03', 2031: '2031-02-23' };
  const expectedSeasons = { 2026: [20, 21, 23, 21], 2027: [20, 21, 23, 22], 2028: [20, 20, 22, 21], 2029: [20, 21, 22, 21], 2030: [20, 21, 23, 21], 2031: [20, 21, 23, 22] };
  const fmt = (o) => `${o.y}-${String(o.m + 1).padStart(2, '0')}-${String(o.d).padStart(2, '0')}`;
  for (const y of [2026, 2027, 2028, 2029, 2030, 2031]) {
    const E = CALD.easterSunday(y), C = CALD.carnivalSunday(y);
    assert.equal(fmt(E), expectedEaster[y], `Easter ${y}`);
    assert.equal(fmt(C), expectedCarnival[y], `Carnival ${y}`);
    assert.equal(new Date(E.y, E.m, E.d).getDay(), 0, `Easter ${y} is Sunday`);
    assert.equal(new Date(C.y, C.m, C.d).getDay(), 0, `Carnival ${y} is Sunday`);
    assert.equal(CALC.daysBetween(new Date(C.y, C.m, C.d), new Date(E.y, E.m, E.d)), 49, `Carnival ${y} is 49d before Easter`);
    assert.deepEqual(plain(CALD.seasonDaysOf(y)), expectedSeasons[y], `Seasons ${y}`);
    const evs = CALC.eventsOf(y);
    assert.ok(evs.some((e) => e.id === 'sant-antoni' && e.m === 0 && e.d === 17), `Sant Antoni ${y}`);
    assert.ok(evs.some((e) => e.id === 'les-verges' && e.m === 9 && e.d === 21), `Les Verges ${y}`);
    assert.ok(evs.some((e) => e.id === 'sant-jordi' && e.m === 3 && e.d === 23), `Sant Jordi ${y}`);
    assert.ok(evs.some((e) => e.id === 'sant-joan' && e.m === 5 && e.d === 24), `Sant Joan ${y}`);
  }
});

test('calendar: ?today edge dates (Dec 31, Jan 1, Feb 28 leap & non-leap, Feb 29, month-end, DST)', () => {
  // Dec 31 -> yesterday Dec 30, today feast Nit de Cap d'Any, next feast Cap d'Any (2027-01-01) in 1 day
  const d31 = CALC.parseToday('?today=2026-12-31');
  assert.equal(CALC.toISO(d31), '2026-12-31');
  assert.equal(CALC.toISO(CALC.yesterdayOf(d31)), '2026-12-30');
  const f31 = CALC.nextFeast(d31);
  assert.equal(f31.todayFeast?.id, 'nit-cap-any');
  assert.equal(f31.next?.id, 'cap-any');
  assert.equal(f31.next?.y, 2027);
  assert.equal(f31.days, 1);

  // Jan 1 -> yesterday Dec 31 of PREVIOUS year, today feast Cap d'Any, next feast Reis in 5 days
  const j1 = CALC.parseToday('?today=2027-01-01');
  assert.equal(CALC.toISO(CALC.yesterdayOf(j1)), '2026-12-31');
  const fj1 = CALC.nextFeast(j1);
  assert.equal(fj1.todayFeast?.id, 'cap-any');
  assert.equal(fj1.next?.id, 'reis');
  assert.equal(fj1.days, 5);

  // Feb 28 non-leap (2027) -> next feast Illes Balears in 1 day; Feb 28 leap (2028) -> in 2 days!
  const f28Non = CALC.nextFeast(CALC.parseToday('?today=2027-02-28'));
  assert.equal(f28Non.next?.id, 'illes-balears');
  assert.equal(f28Non.days, 1);
  const f28Leap = CALC.nextFeast(CALC.parseToday('?today=2028-02-28'));
  assert.equal(f28Leap.next?.id, 'illes-balears');
  assert.equal(f28Leap.days, 2);

  // Feb 29 leap (2028) -> yesterday Feb 28, next feast Illes Balears in 1 day; invalid Feb 29 2027 falls back safely
  const feb29 = CALC.parseToday('?today=2028-02-29');
  assert.equal(CALC.toISO(feb29), '2028-02-29');
  assert.equal(CALC.toISO(CALC.yesterdayOf(feb29)), '2028-02-28');
  assert.equal(CALC.nextFeast(feb29).days, 1);
  assert.equal(CALC.daysIn(2028, 1), 29);
  assert.equal(CALC.daysIn(2027, 1), 28);
  const badFeb29 = CALC.parseToday('?today=2027-02-29', new Date(2027, 4, 10));
  assert.equal(CALC.toISO(badFeb29), '2027-05-10');

  // Last day of April (Apr 30) -> Festa del Treball in 1 day; DST-crossing difference is exact integer
  const apr30 = CALC.parseToday('?today=2026-04-30');
  assert.equal(CALC.nextFeast(apr30).next?.id, 'treball');
  assert.equal(CALC.nextFeast(apr30).days, 1);
  assert.equal(CALC.daysBetween(new Date(2026, 2, 28), new Date(2026, 2, 30)), 2, 'DST spring forward exact days');
  assert.equal(CALC.daysBetween(new Date(2026, 9, 24), new Date(2026, 9, 26)), 2, 'DST fall back exact days');
});

test('calendar: all data texts, 12 villages, and every mission across all 5 levels & 12 months have 1 clear right answer and never start solved', () => {
  // Check CAL_DATA completeness & Catalan rules
  assert.equal(CALD.VILLAGE_MONTHS.length, 12);
  for (let m = 0; m < 12; m++) {
    const vm = CALD.VILLAGE_MONTHS[m];
    for (const l of LANGS) {
      assert.ok(str(vm.title[l]) && str(vm.celebrate[l]), `village month ${m} ${l}`);
    }
    assert.ok(!/[¡¿]/.test(vm.title.ca) && !/[¡¿]/.test(vm.celebrate.ca), `village month ${m}: Catalan punctuation`);
    const svg = CALA.villageSVG(m, { stage: 6, feast: true, gold: m === 0, tall: true });
    assert.ok(svg.includes('viewBox="0 0 360 460"'), `tall village SVG ${m}`);
    for (const gold of [false, true]) {
      const fSvg = CALF.finaleSVG(m, { gold, lang: 'ca' });
      assert.ok(fSvg.includes('viewBox="0 -100 360 500"') && fSvg.includes('preserveAspectRatio="xMidYMax slice"'), `finale SVG ${m} gold=${gold}`);
      const actors = [...fSvg.matchAll(/data-actor="([^"]+)"/g)].map((x) => x[1]);
      assert.ok(actors.length >= 3 && actors.includes('full'), `finale ${m}: >=3 tappable actors incl. full (got ${actors})`);
    }
    assert.ok(CALA.fullSVG('GEN', { month: m }).includes('class="eyes"'), `costumed Full ${m}`);
    assert.ok(!/Es Vermar/.test(vm.title.ca) && !/Es Vermar/.test(vm.celebrate.ca), `month ${m}: el/la Vermar`);
  }
  assert.equal(CALD.VILLAGE_MONTHS[9].title.ca, 'Bunyols per les Verges', 'per les Verges wording');
  assert.ok(CALA.frogSVG().includes('frog-svg'), 'frog SVG');
  assert.ok(CALA.seasonWheelSVG({ lang: 'ca', selectedIdx: 0 }).includes('season-wheel-svg'), 'season wheel SVG');
  for (const [aid, act] of Object.entries(CALD.PLANNER_ACTIVITIES)) {
    for (const l of LANGS) {
      assert.ok(str(act.name[l]) && str(act.opt[l]) && str(act.ask[l]) && str(act.after[l]), `planner activity verbs ${aid} ${l}`);
    }
    assert.ok(CALA.activitySVG(aid).includes('train-pic'), `train illustration ${aid}`);
  }
  assert.ok(CALA.activitySVG(null).includes('train-pic'), 'train rest illustration');
  // Daily village moments + animated vignette SVGs
  const mEve = CALC.dailyVillageMoment(CALC.parseToday('?today=2026-12-24'), CALC.nextFeast(CALC.parseToday('?today=2026-12-24')), 'ca');
  assert.equal(mEve.kind, 'eve');
  assert.ok(str(mEve.text) && CALA.dailyVignetteSVG(mEve.art, 11).includes('<svg'), 'Dec 24 eve prep + vignette');
  const mDay1 = CALC.dailyVillageMoment(CALC.parseToday('?today=2026-05-10'), CALC.nextFeast(CALC.parseToday('?today=2026-05-10')), 'ca');
  const mDay2 = CALC.dailyVillageMoment(CALC.parseToday('?today=2026-05-11'), CALC.nextFeast(CALC.parseToday('?today=2026-05-11')), 'ca');
  assert.equal(mDay1.kind, 'daily');
  assert.notEqual(mDay1.text, mDay2.text, 'consecutive days show different village moments');
  assert.ok(CALA.dailyVignetteSVG(mDay1.art, 4).includes('daily-vig-svg'), 'ordinary day animated vignette');
  // Every level × every month × both non-leap (2026) and leap (2028) years
  let checked = 0;
  for (const y of [2026, 2028]) {
    for (let m = 0; m < 12; m++) {
      const today = new Date(y, m, Math.min(15, CALC.daysIn(y, m)));
      for (const lvl of [1, 2, 3, 4, 5]) {
        const qs = CALC.buildRound(lvl, y, m, today, { greeted: false });
        assert.equal(qs.length, CALC.ROUND, `y=${y} m=${m} lvl=${lvl}: 6 missions`);
        if (lvl === 4) {
          const yrDates = qs.filter((q) => q.skill === 'order-year-dates');
          const moDates = qs.filter((q) => q.skill === 'order-dates');
          assert.ok(yrDates.length >= 2 && yrDates.length >= moDates.length * 2, `L4 uses >=2/3 cross-month misleading dates (yr=${yrDates.length}, mo=${moDates.length})`);
          for (const yd of yrDates) {
            const ds = yd.ordered.map((c) => c.dayNum);
            assert.ok(ds[0] > ds[1] || ds[1] > ds[2], `L4 cross-month dates mislead by day number (${ds})`);
          }
          for (let i = 1; i < qs.length; i++) assert.notEqual(qs[i].skill, qs[i - 1].skill, `L4 never repeats same instruction consecutively`);
        }
        for (const q of qs) {
          checked++;
          assert.ok(q.right && q.right.length >= 1, `${q.key}: has right answer`);
          for (const l of LANGS) {
            const t = q.text(l);
            assert.ok(str(t) && t.length <= 92, `${q.key} ${l} len=${t.length}: «${t}»`);
            if (l === 'ca') assert.ok(!/[¡¿]/.test(t), `${q.key} ca has ¡/¿: ${t}`);
          }
          if (q.kind === 'order') {
            assert.equal(q.ordered.length, 3, `${q.key}: 3 ordered cards`);
            assert.ok(q.ordered[0].rank < q.ordered[1].rank && q.ordered[1].rank < q.ordered[2].rank, `${q.key}: strictly increasing rank`);
            const alreadySorted = q.cards.every((c, i) => i === 0 || q.cards[i - 1].rank < c.rank);
            assert.equal(alreadySorted, false, `${q.key}: order mission must never start solved`);
            assert.deepEqual(plain(q.cards.map((c) => c.id)).sort(), plain(q.ordered.map((c) => c.id)).sort(), `${q.key}: same 3 cards`);
          }
          if (q.kind === 'wheel') {
            assert.equal(q.right.length, 1, `${q.key}: single right month`);
            assert.ok(!q.right.includes(q.startM), `${q.key}: wheel must never start solved`);
            if (q.skill === 'wheel-feast') assert.equal(q.hideIcons, true, `${q.key}: feast icons hidden on wheel`);
          }
          if (q.kind === 'wheel-season') {
            assert.equal(q.right.length, 1, `${q.key}: single right season`);
            assert.ok(q.startSeason && !q.right.includes(q.startSeason), `${q.key}: season wheel must never start solved`);
            assert.ok(CALD.PURE_SEASON_MONTHS.includes(q.monthIdx), `${q.key}: unambiguous pure season month`);
          }
          if (q.ids) {
            assert.equal(new Set(q.ids.map(String)).size, q.ids.length, `${q.key}: unique options`);
            assert.ok(q.right.every((r) => q.ids.map(String).includes(String(r))), `${q.key}: right answer is in options`);
            assert.ok(q.ids.some((id) => !q.right.map(String).includes(String(id))), `${q.key}: wrong option exists`);
          }
          if (q.kind === 'planner' && q.plannerTap) {
            assert.equal(q.right.length, 1, `${q.key}: single right planner day`);
            const act = q.week[q.right[0]];
            assert.equal(q.week.filter((x) => x === act).length, 1, `${q.key}: tapped planner activity is unique in the week`);
          }
        }
      }
    }
  }
  assert.ok(checked >= 720, `checked ${checked} calendar missions`);

  // Weak skills lifecycle & injection
  let w = CALC.recordWeakMiss({}, 'order-feasts');
  assert.equal(w['order-feasts'], 0);
  const nextR = CALC.buildRound(4, 2026, 3, new Date(2026, 3, 15), { weak: w });
  assert.ok(nextR.some((q) => q.skill === 'order-feasts' && q.review), 'missed skill returns in next round');
  w = CALC.recordWeakRight(w, 'order-feasts');
  assert.equal(w['order-feasts'], 1);
  w = CALC.recordWeakRight(w, 'order-feasts');
  assert.equal('order-feasts' in w, false, 'clears after 2 clean right answers');
});

// The till accepts equivalent coin combinations. Each order has just one
// amount, one affordable basket, or one verdict (and one corrected amount).
test('market: every order is solvable and unambiguous, missed sums return, dealing never consumes stock', () => {
  const market = { window: { Mellis: { shuffle: a => a.reverse() } } }; // in place, like the app
  for (const f of ['market', 'market-art']) vm.runInNewContext(readFileSync(join(root, 'games/shop/' + f + '.js'), 'utf8'), market);
  const { Market: m, MarketArt: art } = market.window;
  const items = m.stock.map(i => i.e).join('');
  assert.equal(new Set(m.stock.map(i => i.e)).size, 36);
  // Prices teach what things cost: these limits are written here on their own, not read from the game.
  const real = { '✏️': [50, 150], '🍪': [50, 200], '🥐': [100, 200], '🎈': [100, 300], '🍦': [200, 300], '⚽': [500, 1200], '🛴': [2000, 4000], '🍎': [30, 100], '🎒': [1500, 3500] };
  for (const [e, [min, max]] of Object.entries(real)) {
    const item = m.stock.find(i => i.e === e);
    assert.ok(item.min >= min && item.max <= max, e);
  }
  for (const item of m.stock) {
    assert.ok(item.min >= 10 && item.min < item.max && item.max <= 5000 && item.max <= item.min * 6, item.e);
    if (item.action === 'eat' || item.action === 'drink') assert.ok(item.max <= 900, item.e + ': food is not a treasure');
  }
  const dear = (items, prices) => items.forEach((item, i) => assert.ok(m.fits(item, prices[i]), `${item.e} for ${prices[i]} cents`));
  for (const item of m.stock) {
    for (const lang of LANGS) assert.ok(str(item.name[lang]) && str(item.line[lang]));
    assert.doesNotMatch(art.product(item.e) + art.pal('nou', [item, item]), /undefined|NaN/);
  }
  for (let level = 1; level <= 8; level++) {
    const pool = m.orders(level);
    assert.equal(new Set(pool.map(q => q.key)).size, pool.length);
    for (const q of pool) {
      const total = q.prices.reduce((a, b) => a + b);
      assert.equal(total, q.price);
      if (level === 6) {
        assert.equal(q.choices.length, 3);
        assert.equal(q.choices.filter(([a, b]) => a + b <= q.paid).length, 1);
        assert.ok(total <= q.paid);
      } else {
        const target = level === 8 ? 100 - q.paid : q.paid ? q.paid - total : total;
        assert.equal(q.target, target);
        const coins = m.fewest(target, level);
        assert.ok(coins.length > 0 && coins.length <= 10 && coins.every(v => m.wallet[level].includes(v)));
        assert.equal(m.sum(coins), target);
        assert.ok(m.wallet[level].some(v => v !== target));
        if (level === 7) {
          assert.ok(q.offer > 0 && q.offer < q.paid);
          assert.equal(m.sum(m.fewest(q.offer, level)), q.offer);
          assert.equal(q.offer === q.target, q.offer + total === q.paid);
        }
      }
      const weak = m.review([], q.key, true);
      const batch = m.deal(level, weak, q.key);
      assert.equal(batch.length, 8);
      assert.equal(new Set(batch.map(b => b.who)).size, 8);
      assert.notEqual(batch[0].key, q.key);
      assert.ok(batch.some(b => b.key === q.key));
      for (const b of batch) {
        assert.ok(b.items.length === b.prices.length && b.items.every(Boolean));
        dear(b.items, level === 6 ? b.options.find(o => o.items === b.items).prices : b.prices);
        if (level === 6) {
          assert.equal(new Set(b.options.flatMap(o => o.items)).size, 6);
          b.options.forEach(o => dear(o.items, o.prices));
        }
      }
      if (level !== 6) assert.equal(new Set(batch.flatMap(b => b.items)).size, batch.flatMap(b => b.items).length);
      if (level === 7) assert.equal(batch.filter(b => b.target === b.offer).length, 4);
      assert.equal(m.review(weak, q.key, false).length, 0);
      assert.equal(m.stock.map(i => i.e).join(''), items);
    }
  }
  const intro = m.deal(1, [], '', true);
  assert.equal(intro.length, 4);
  assert.equal(new Set(intro.map(b => b.who)).size, 4);
  assert.equal(new Set(intro.map(b => b.items[0].e)).size, 4);
  assert.deepEqual([...intro.map(b => b.price)].sort((a, b) => a - b), [100, 200, 300, 400]);
  assert.ok([100, 200].includes(intro[0].price) && [100, 200].includes(intro[1].price));
  intro.forEach(b => dear(b.items, b.prices));
  assert.notEqual(m.deal(1, [], intro[0].key, true)[0].key, intro[0].key);
});

// ---------- L'escola dels monstres ----------
const mctx = vm.createContext({ window: { Mellis: { shuffle, pick } } });
vm.runInContext(readFileSync(join(root, 'games/monsters/monsters-data.js'), 'utf8'), mctx);
const School = mctx.window.MonsterSchool;
const same = (x) => JSON.parse(JSON.stringify(x));   // out of the other context, so deepEqual compares only the values

test('monsters: every order of every level can be built, reads short, and guessing or stripping never solves it', () => {
  for (let level = 1; level <= 6; level++) {
    let prev = null;
    for (let i = 0; i < 1500; i++) {
      const order = School.newOrder(level, i % 5, { prev, weak: i % 3 ? {} : { 'color:red': 2, 'top:horns': 1, 'feel:sad': 2, 'can:hop': 1 } });
      const text = School.textOf(order), say = `level ${level}: ${text}`;
      if (prev) assert.notEqual(text, School.textOf(prev), 'the same order twice running');
      assert.ok(School.sentences(order).length <= 2 && text.split(' ').length <= 20, `${say} (too long)`);
      assert.ok(order.tabs.length <= 7, `${say}: ${order.tabs.length} tabs`);
      // every word asked for has its tab, and every action or food its chip
      for (const f of Object.keys(order.need)) assert.ok(order.tabs.includes({ pcolor: 'pattern', cant: 'can', likes: 'food', nolikes: 'food' }[f] || f), `${say}: no tab for ${f}`);
      for (const [f, tray] of [['can', 'can'], ['cant', 'can'], ['likes', 'food'], ['nolikes', 'food']]) if (order.need[f]) assert.ok(order.tray[tray].includes(order.need[f]), `${say}: no chip`);
      // "NO horns": it arrives with them on, and handing it in as it comes, or right but with the horns, is wrong
      for (const [p, id] of Object.entries(order.never)) {
        assert.equal(order.start[p], id, `${say}: it does not arrive with ${id}`);
        assert.ok(order.need[p] === undefined, `${say}: asks for ${p} and forbids it`);
        assert.ok(School.wrongWords(order, { ...School.DEFAULTS, ...order.need, [p]: id }).some((w) => w.key === `${p}:${id}`), `${say}: still wearing it and right`);
      }
      assert.ok(School.wrongWords(order, order.start).length, `${say}: right before she starts`);
      const right = { ...School.DEFAULTS, ...same(order.need) };
      assert.deepEqual(same(School.wrongWords(order, right)), [], `${say}: the right monster is wrong`);
      for (const f of Object.keys(order.need)) { const less = { ...right }; delete less[f]; assert.ok(School.wrongWords(order, less).length, `${say}: right without ${f}`); }
      prev = order;
    }
  }
});

test('monsters: the first round asks for a pupil and a friend, in rows of three, and a new start brings others', () => {
  let prev = null;
  for (let i = 0; i < 400; i++) {
    const order = School.firstOrder(i % 2, prev), say = School.textOf(order);
    assert.match(say, i % 2 ? /^An? \w+ monster with (a hat|big ears)\. It can (dance|fly)!$/ : /^A \w+ monster with (one eye|three eyes)!$/);
    assert.deepEqual(Object.keys(order.rows), Object.keys(order.need));
    for (const [p, ids] of Object.entries(order.rows)) assert.ok(new Set(ids).size === 3 && ids.includes(order.need[p]) && ids.every((id) => School.find(p, id)), `${say}: the row of ${p}`);
    if (prev) assert.notEqual(order.need.color, prev.need.color);
    prev = order;
  }
});

test('monsters: a missed word comes back and then rests; a colour is known after three right ones', () => {
  const weak = School.missed({}, 'color:green');
  let seen = 0;
  for (let i = 0; i < 200; i++) if (School.newOrder(1, 0, { weak }).need.color === 'green') seen++;
  assert.ok(seen > 100, `the missed colour came back in ${seen} of 200 orders`);
  const order = { need: { color: 'green', eyes: 3 }, never: {} };
  let know = { words: {}, weak };
  for (let i = 0; i < 2; i++) { assert.ok(!School.knows(know, 'color:green')); know = School.learned(know, order, new Set()); }
  assert.ok(!know.weak['color:green'], 'after two right ones it is no longer due');
  know = School.learned(know, order, new Set());
  assert.ok(School.knows(know, 'color:green'));
  assert.equal(School.learned({ words: {}, weak: {} }, order, new Set(['color:green'])).words['color:green'] || 0, 0, 'with help it is not learnt yet');
});

test('monsters: the megaphone says good English, calls the right ones and tells who can', () => {
  const box = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['monsters', 'monsters-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const { order, report, match, PARTS, DO } = box.def.english, say = (...a) => order(School, ...a).text;
  assert.equal(say('color:green', 'top:horns', 'can:fly'), 'Green monsters with horns, fly!');
  assert.equal(say('color:blue', 'size:big', 'food:cake'), 'Big blue monsters, eat the cake!');
  assert.equal(say('', 'wear:boots', 'can:catch'), 'Monsters wearing boots, catch the ball!');
  assert.equal(say('', '', 'can:bike'), 'Monsters, ride a bike!');
  for (const k of [...PARTS, ...DO]) assert.ok(School.wordOf(k), `${k} is a word of the game`);
  const all = [{ color: 'green' }, { color: 'green', back: 'wings' }, { color: 'red', can: 'fly' }, { color: 'green', back: 'wings', cant: 'fly' }];
  assert.deepEqual(same(match(School, all, ['color:green'], 'can:fly').map((m) => [all.indexOf(m.s), m.ok])), [[1, true], [3, false], [0, false]], 'only the green ones; the ones with something to show first');
  assert.ok(match(School, [{ color: 'red', nolikes: 'cake' }], [], 'food:cake')[0].ok === false);
  assert.deepEqual([report(School, 'can:fly', 1, 0), report(School, 'can:fly', 3, 1), report(School, 'can:fly', 0, 2), report(School, 'food:cake', 1, 0), report(School, 'food:cake', 2, 1)],
    ['It can fly!', "Three can fly, but one can't!", "They can't fly!", 'It likes cake!', "Two like cake, but one doesn't!"]);
});

test('monsters: the old ones still describe themselves, and the school keeps 300 without dropping any', () => {
  assert.equal(School.describe({ color: 'green', eyes: 3, arms: 2, size: 'big', top: 'hat', mouth: 'teeth' }), 'A big green monster with three eyes, a hat and sharp teeth!');
  assert.ok(School.describe({ color: 'purple', eyes: 1, arms: 4, size: 'small', back: 'wings', pattern: 'spots', pcolor: 'yellow' }).includes('yellow spots'));
  let album = [];
  for (let i = 0; i < 300; i++) album = School.add(album, { id: String(i) });
  assert.equal(album.length, 300);
  assert.equal(School.add(album, { id: 'x' }), null, 'full: it waits at the door');
});

// ---------- L'ametler dels amics (world/corners/friends-scene.js) ----------
test('the friends\' almond tree: two hands each, a third ribbon lets go of the oldest, it reaches everybody tied, and a ring is a ring', () => {
  const box = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['friends', 'friends-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const { tie, chain, ring, tier, pace } = box.def.own.ribbons, ids = box.def.prizes.map((p) => p.id);
  let list = tie([], 'nur', 'jan');
  assert.equal(tie(list, 'jan', 'nur'), list, 'the same two again: nothing changes');
  assert.equal(tie(list, 'nur', 'nur'), list, 'nobody is tied to themselves');
  list = tie(tie(list, 'jan', 'laia'), 'laia', 'nur');
  assert.deepEqual(same(ring(list, 'jan')).sort(), ['jan', 'laia', 'nur']);
  assert.deepEqual(same(chain(list, 'nur')).map((x) => `${x.from}>${x.id}${x.step}`), ['nur>jan1', 'nur>laia1']);
  list = tie(list, 'nur', 'biel');
  assert.deepEqual(same(list), [['jan', 'laia'], ['laia', 'nur'], ['nur', 'biel']], 'the oldest one is let go');
  assert.equal(ring(list, 'nur'), null);
  assert.deepEqual(same(chain(list, 'biel')).map((x) => x.id), ['nur', 'laia', 'jan'], 'from hand to hand, to the end');
  assert.equal(ring(tie([], 'nur', 'jan'), 'nur'), null, 'two are not a ring');
  let all = [];
  ids.forEach((id, i) => { all = tie(all, id, ids[(i + 1) % ids.length]); });
  assert.equal(ring(all, 'pol').length, 18, 'the eighteen of them can make one ring');
  assert.deepEqual([2, 3, 5, 6, 9, 10, 17, 18].map(tier), [0, 1, 1, 2, 2, 3, 3, 4], 'the longer the chain, the bigger its end');
  for (let n = 1; n < 18; n++) assert.ok(pace(n) * n <= 5200 && pace(n) >= 290, 'a long chain runs: nobody waits for it');
  let seed = 7;                                                    // whatever she ties, nobody has more than two
  const any = () => ids[(seed = (seed * 48271) % 2147483647) % ids.length];
  for (let i = 0; i < 4000; i++) { all = tie(all, any(), any()); const n = {}; all.flat().forEach((id) => { n[id] = (n[id] || 0) + 1; }); assert.ok(Object.values(n).every((x) => x <= 2)); assert.ok(chain(all, 'nur').length < 18); ring(all, any()); }
});

// ---------- La casa de l'arbre (world/corners/memory-scene.js) ----------
test('tree house: whatever the order, everything that goes down the way gets to Nou; the party is within reach, and the pantry of before brings its friends once', () => {
  const box = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['memory', 'memory-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const { rules: R, WAYS } = box.def.own, ids = box.def.prizes.map((p) => p.id);
  assert.deepEqual([...R.FIRST].sort(), [...ids].sort(), 'each one has its place');
  assert.deepEqual(same(R.order(['fox', 'fox', 'x', 7, 'owl'], ids)).slice(0, 2), ['fox', 'owl']);
  assert.equal(new Set(R.order(['fox', 'fox', 'x', 7, 'owl'], ids)).size, 12);
  for (const w of Object.values(WAYS)) assert.deepEqual([...w.way.map((q) => q[2]).filter((x) => typeof x === 'number')], [...ids.keys()], 'twelve places, one after another');
  const go = (order, level, way) => {                               // one walnut, the longest it can take: how many lanterns it lights
    let made = 1, steps = 0;
    const lit = new Set();
    const all = [{ once: [], next: 0 }];
    while (all.length) {
      const it = all.pop();
      while (it.next < R.PLACES) {
        const i = it.next, id = order[i], d = R.deed(id, level, it, i, way, R.MOST - made);
        Object.assign(it, d.gift);
        if (it.light) R.lights(i).forEach((k) => lit.add(k));
        assert.ok(++steps < 3000 && d.to >= 0 && d.to <= R.PLACES, `${order} at ${level}: it never ends`);
        if (R.ONCE.includes(id)) it.once = [...it.once, id];
        for (let k = 0; k < (d.n || 0); k++) all.push({ ...it, next: i + 1 });
        if (d.extra) all.push({ ...it, next: d.to });
        made += (d.n || 0) + (d.extra ? 1 : 0);
        it.next = d.to;
      }
    }
    assert.ok(made <= R.MOST, 'never more than fit');
    return lit.size;
  };
  for (const way of Object.values(WAYS)) for (const level of [1, 2, 3]) {
    const first = Array.from({ length: 20 }, () => go(R.FIRST, level, way)), all = Array.from({ length: 1500 }, () => go(shuffle(ids), level, way)).filter((n) => n === R.PLACES).length / 15;
    assert.ok(Math.min(...first) > 6 && Math.max(...first) < R.PLACES, `the first order lights ${first}: many, and never all`);
    assert.ok(all > 8 && all < 35, `${all} % of the orders light the whole tree at once`);
  }
  const games = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), games);
  const g = games.window.MELLIS_GAMES.find((x) => x.id === 'memory'), jars = (n, gold) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`x-${i}`, i < gold ? 2 : 1])), was = (keys, mine = {}) => Object.entries(g.before((k, x) => keys[k] || x, mine)).join(' ');
  assert.deepEqual([was({ 'mellis.memory.pantry': jars(8, 3) }), was({ 'mellis.memory.old': {}, 'mellis.memory.pantry': jars(8, 3) }), was({ 'mellis.memory.pantry': jars(1, 0) }, { frog: 1 })], ['frog,3 firefly,2 rabbit,1', '', 'firefly,1']);
  assert.deepEqual(Object.keys(g.before((k, x) => (k.endsWith('pantry') ? jars(40, 40) : x), {})), [...ids]);
});

// ---------- El nostre poble (world/corners/town-scene.js) ----------
test('our town: each friend has one other who can live next door, the tower is never lower with one more, the giants keep to the streets, and the signs of before bring their neighbours', () => {
  const box = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['town', 'town-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const { rules: R } = box.def.own, ids = same(box.def.prizes.map((p) => p.id)), slots = [...ids.keys()];
  assert.deepEqual(same(R.FIRST).sort(), [...ids].sort(), 'each one has a plot');
  assert.deepEqual(same(R.PAIRS.flat()).sort(), [...ids].sort(), 'and one friend');
  for (const id of ids) assert.equal(R.partner(R.partner(id)), id);
  assert.deepEqual(same(R.order(['post', 'post', 'x', 7])).slice(0, 2).concat(R.order('broken').length, new Set(R.order(['post', 'post'])).size), ['post', R.FIRST.find((x) => x !== 'post'), 12, 12]);
  for (const side of [false, true]) {
    assert.ok(slots.every((i) => slots.some((j) => R.next(i, j, side))), 'no plot is alone');
    assert.ok(slots.every((i) => slots.every((j) => R.next(i, j, side) === R.next(j, i, side))));
    assert.ok(R.PAIRS.some(([a, b]) => !R.next(R.FIRST.indexOf(a), R.FIRST.indexOf(b), side)), 'she has somebody to move');
  }
  for (const side of [false, true]) for (const n of slots) {
    const now = same(R.tower(n + 1, side)), was = same(R.tower(n, side));
    assert.equal(now.reduce((a, b) => a + b, 0), n + 1, 'everybody climbs');
    assert.ok(now.length >= was.length && now.every((x, i) => !i || x <= now[i - 1]), `${n + 1}: ${now}`);
  }
  const vx = [10, 50, 90], sy = [20, 40, 60, 80], roll = () => (Math.random() < .5 ? [pick(vx), 20 + Math.random() * 60] : [10 + Math.random() * 80, pick(sy)]);
  for (let i = 0; i < 300; i++) {
    const a = roll(), b = roll(), way = [a, ...same(R.way(a, b, vx, sy))];
    assert.deepEqual(way.at(-1), b);
    way.slice(1).forEach((q, k) => { const p = way[k]; const on = (c, street) => street.some((x) => Math.abs(x - p[c]) < .5 && Math.abs(x - q[c]) < 1); assert.ok(on(0, vx) || on(1, sy), 'always along a street'); });
  }
  const games = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), games);
  const g = games.window.MELLIS_LEARN.find((x) => x.id === 'town'), was = (keys) => ({ ...g.before((k, x) => keys[k] || x) }), old = { places: { school: 1, bakery: 1 }, jobs: { bakery: 1, health: 1 } };
  assert.deepEqual([was({ 'mellis.town.learned': old }), was({ 'mellis.town.old': { places: {}, jobs: {} }, 'mellis.town.learned': old }), was({ 'mellis.town.learned': 'broken' })], [{ baker: 2, teacher: 1, doctor: 1 }, {}, {}]);
  const all = Object.fromEntries(['school', 'health', 'townhall', 'bakery', 'market', 'pharmacy', 'library', 'park', 'fire', 'police', 'post', 'station'].map((x) => [x, 1]));
  assert.deepEqual(Object.keys(was({ 'mellis.town.learned': { places: all, jobs: all } })).sort(), [...ids].sort());
});

// ---------- El refugi (world/corners/animals-scene.js) ----------
test('refuge: whatever her finger does the sand is never lost and the land stays whole; the first land has a home for eight and two pulls make one for all twelve; the notebook of before brings its animals once', () => {
  const box = vm.createContext({ console, Mellis: { world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['animals', 'animals-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const R = box.def.own.rules, ids = box.def.prizes.map((p) => p.id), sand = (H) => H.reduce((a, b) => a + b, 0), all = sand(R.START);
  const go = (H, i, to, times = 60) => { for (let k = 0; k < times; k++) { R.pull(H, i, to); R.settle(H); } return H; };
  assert.deepEqual([...R.IDS], [...ids], 'the scene and the corner speak of the same animals');
  assert.deepEqual([...R.homeless(R.START.slice())], ['sargantana', 'virot', 'anfos', 'voltor'], 'eight find their place in the first land');
  assert.deepEqual([...R.homeless(go(go(R.START.slice(), 24, -0.9), 9, 0.9))], [], 'a deep hole and a high mountain: everybody at home');
  for (let n = 0; n < 60; n++) {
    const H = R.START.slice();
    for (let k = 0; k < 12; k++) go(H, Math.floor(Math.random() * R.N), Math.random() * 2 - 1, 25);
    assert.ok(Math.abs(sand(H) - all) < 1e-3, `sand ${sand(H)} of ${all}`);
    assert.ok(H.every((v) => v >= -1.001 && v <= 1.001) && H.some((v) => v > 0) && H.some((v) => v < 0), 'there is always land and sea');
  }
  const top = go(R.START.slice(), 12, 1, 80);
  assert.ok(top[12] > 0.93, 'a mountain can be pulled as high as it bursts');
  const games = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), games);
  const before = games.window.MELLIS_LEARN.find((x) => x.id === 'animals').before, was = (keys) => ({ ...before((k, x) => keys[k] || x, {}) });
  const kept = { won: { tortuga: 2, dofi: 1, puput: 2, x: 7 } };
  assert.deepEqual([was({ 'mellis.animals.reserve': kept }), was({ 'mellis.animals.reserve': kept, 'mellis.animals.old': { won: {} } }), was({})], [{ tortuga: 3, dofi: 1 }, {}, {}]);
});

// ---------- El bosc de la Nou (games/memory/memory-data.js) ----------
const wood = { Mellis: { lang: 'ca' } };
new Function('window', readFileSync(join(root, 'games/memory/memory-data.js'), 'utf8'))(wood);
const Nou = wood.NouData;

// A judge that does not read the pairs' own keys: what each card means, worked out again from what it shows.
// English is not spelt as it sounds, so its rhymes are written here by their sound.
const SOUND = {
  cat: 'at', hat: 'at', dog: 'og', frog: 'og', bee: 'ee', tree: 'ee', moon: 'oon', spoon: 'oon', star: 'ar', car: 'ar', snake: 'eik', cake: 'eik', mouse: 'aus', house: 'aus', bear: 'ear', pear: 'ear',
  king: 'ing', ring: 'ing', fox: 'ox', box: 'ox', goat: 'out', boat: 'out', nose: 'ous', rose: 'ous', sock: 'ok', clock: 'ok', bed: 'ed', red: 'ed', egg: 'eg', leg: 'eg', train: 'ein', rain: 'ein', ball: 'ol', wall: 'ol',
};
const LIVES = { hive: '🐝', nest: '🐦', web: '🕷️', kennel: '🐶', anthill: '🐜', henhouse: '🐔', stable: '🐴', sty: '🐷', cave: '🦇', bowl: '🐠', burrow: '🐰', shell: '🐌' };
const bare = (f) => f.t === 'num' && /^\d+$/.test(f.v);
const worth = (f) => {
  if (f.t === 'twice') return f.v * 2;
  if (f.t === 'half') return f.v / 2;
  if (f.t !== 'num') return null;
  const [, a, op, b] = f.v.match(/^(\d+)(?: ([+−×]) (\d+))?$/);
  return !op ? +a : op === '+' ? +a + +b : op === '−' ? a - b : a * b;
};
function together(a, b, lang, deck) {
  const is = (x, y) => (a.t === x && b.t === y ? [a, b] : a.t === y && b.t === x ? [b, a] : null);
  let p;
  if (a.badge !== b.badge) return false;                               // the mix: each card carries its deck's sign
  if (a.t === 'pic' && b.t === 'pic') return a.v === b.v;
  if (a.t === 'word' && b.t === 'word') return Nou.OPPOSITES[lang].some(([x, y]) => (x === a.v && y === b.v) || (x === b.v && y === a.v));
  if (a.t === 'rhyme' && b.t === 'rhyme') return lang === 'en' ? SOUND[a.w] === SOUND[b.w] : a.w.endsWith(b.end) || b.w.endsWith(a.end);
  if ((p = is('pic', 'home'))) return LIVES[p[1].id] === p[0].v;
  if ((p = is('pic', 'english'))) return Nou.DECKS.find((d) => d.id === 'english').pool(lang).some((x) => x.a.v === p[0].v && x.b.v === p[1].v);
  if ((p = is('place', 'name'))) return p[0].id === p[1].id;
  if ((p = is('clock', 'time'))) return p[0].h === p[1].h && p[0].m === p[1].m;
  if ((p = is('coins', 'price'))) return Nou.coinsOf(p[0].c).reduce((s, v) => s + v, 0) === p[1].c;
  if (deck === 'friends' || a.badge === '🔟') return bare(a) && bare(b) && [10, 100].includes(+a.v + +b.v);
  if (worth(a) !== null && worth(b) !== null) return bare(a) !== bare(b) && worth(a) === worth(b);
  return false;
}
test('memory: every card of every deck, in every size and language, has one right partner', () => {
  for (const d of Nou.DECKS) for (const lang of LANGS) for (const size of [6, 8, 10]) for (let i = 0; i < 60; i++) {
    const pairs = Nou.deal(d.id, size, lang), cards = pairs.flatMap((p, k) => [{ f: p.a, k }, { f: p.b, k }]);
    assert.equal(pairs.length, size, `${d.id} ${lang}: ${pairs.length} pairs for ${size}`);
    const near = pairs.flatMap((p) => p.keys.filter((k) => k[0] === '~'));
    assert.equal(new Set(near).size, near.length, `${d.id} ${lang}: two pairs a child could cross (${near})`);
    cards.forEach((c, x) => {
      const right = cards.filter((o, y) => y !== x && together(c.f, o.f, lang, d.id));
      assert.deepEqual(right.map((o) => o.k), [c.k], `${d.id} ${lang}: ${JSON.stringify(c.f)} goes with ${right.map((o) => JSON.stringify(o.f)).join(' and ') || 'nothing'}`);
    });
  }
});
test('memory: the words of a deck never repeat, and no word rhymes with another pair', () => {
  for (const lang of LANGS) {
    const words = Nou.OPPOSITES[lang].flatMap(([a, b]) => [a, b]);
    assert.equal(new Set(words).size, words.length, `${lang}: a word has two opposites`);
    const said = Nou.RHYMES[lang].flatMap(([end, ...two]) => two.map((s) => ({ end, w: s.split(' ')[1], e: s.split(' ')[0] })));
    assert.equal(new Set(said.map((r) => r.e)).size, said.length, `${lang}: two rhymes share a picture`);
    if (lang !== 'en') for (const r of said) assert.ok(r.w.endsWith(r.end), `${r.w} does not end in -${r.end}`);
    if (lang === 'en') assert.deepEqual(said.filter((r) => !SOUND[r.w]).map((r) => r.w), [], 'a rhyme with no sound written here');
  }
});
test('memory, What\'s missing?: one right answer, never on the blanket already, and nothing gives it away', () => {
  for (const g of [0, 1, 2]) for (let i = 0; i < 300; i++) for (const q of Nou.blanketRound(g)) {
    const w = JSON.stringify(q);
    assert.equal(new Set(q.things).size, q.n, w);
    const changed = q.things.filter((x, k) => q.then[k] !== x);
    if (q.kind === 'swap') assert.deepEqual([...changed].sort(), [...q.right].sort(), w);
    else {
      assert.deepEqual(q.things.filter((x) => !q.then.includes(x)).sort(), [...q.right].sort(), w);
      assert.equal(q.options.filter((x) => q.things.includes(x)).length, q.k, `a wrong option was on the blanket: ${w}`);
      assert.equal(new Set(q.options).size, q.k === 1 ? 4 : 6, w);
      if (q.kind === 'mess') assert.ok(q.then.every((x, k) => x !== q.things[k]), `something stayed in its place: ${w}`);
      else assert.deepEqual(changed.sort(), [...q.right].sort(), w);
    }
    // of every choice of k, only one is right
    const from = q.options || q.things, choices = q.k === 1 ? from.map((x) => [x]) : from.flatMap((x, a) => from.slice(a + 1).map((y) => [x, y]));
    assert.equal(choices.filter((c) => Nou.solved(q, c)).length, 1, w);
    assert.ok(!Nou.solved(q, []) && !Nou.solved(q, [q.right[0], q.right[0]].slice(0, q.k === 1 ? 0 : 2)), w);
  }
});
test('memory, the singing path: a walk that grows, never three stones in a line, a note for each; and rounds that adapt', () => {
  for (let i = 0; i < 400; i++) {
    const { path, song, sizes } = Nou.newWalk(i % 2);
    assert.deepEqual([...sizes], i % 2 ? [4, 5, 6, 7, 8] : [3, 4, 5, 6, 7]);
    assert.ok(path.length >= sizes[4] && song.length >= sizes[4]);
    path.forEach((c, k) => assert.ok(c >= 0 && c < Nou.LANES && !(k > 1 && path[k - 1] === c && path[k - 2] === c), path.join()));
  }
  assert.deepEqual([[0, 3], [2, 3], [1, 2], [1, 1], [0, 1]].map(([g, s]) => Nou.grown(g, s, 2)), [1, 2, 1, 0, 0]);
  for (const n of [4, 6, 8, 10]) assert.ok(Nou.boardStars(Nou.foxSteps(n) - 1, n) === 3 && Nou.boardStars(Nou.foxSteps(n), n) < 3, 'the fox arrives when the third star goes');
  assert.equal(new Set(Nou.dealNoises(6).map((p) => p.a.id)).size, 6);
});

// ---------- Aprenem: El cos humà (learn/body/body-data.js) ----------
const BODY = cardsCtx.window.BODY_UNIT;
test('body: every question of the eight places has one right answer among three or more, whatever comes out', () => {
  const ids = (l) => l.map((o) => (typeof o === 'string' ? o : o.id));
  const once = (q, where) => { const o = ids(q.options); assert.ok(o.length >= 3 && new Set(o).size === o.length, `${where}: ${o}`); assert.equal(o.filter((x) => x === q.right).length, 1, `${where}: ${q.right} once in ${o}`); };
  const clues = BODY.BOX.map((b) => [b.touch, b.hearing, b.smell].join());
  assert.equal(new Set(clues).size, clues.length, 'no two things in the box give the same three clues');
  const seen = {}, saw = (k, id) => { (seen[k] = seen[k] || new Set()).add(id); };
  const different = (l, where) => assert.equal(new Set(l).size, l.length, `${where}: ${l}`);
  for (let i = 0; i < 1500; i++) {
    const m = BODY.maker(Math.random);
    assert.equal(new Set(m.wonders().map((w) => w.v)).size, 4, 'four senses');
    const b = m.box(); saw('box', b.it.id); once({ right: b.it.id, options: b.options }, 'box');
    // 2. three gaps and five bones, so there are always three or more to choose from
    const bones = m.bones(); different(bones.all, 'bones'); assert.ok(bones.gone.length === 3 && bones.all.length === 5 && bones.gone.every((x) => bones.all.includes(x))); bones.gone.forEach((x) => saw('bones', x));
    different(m.joints(1), 'joints'); different(m.orders().map((o) => o.path[0]), 'orders');
    // 3. the three paces, one of each
    assert.equal(new Set(m.doing().map((d) => d.pace)).size, 3, 'three paces');
    m.jobs(1).forEach((j) => { saw('jobs', j.id); assert.ok(BODY.CHEST[j.id], j.id); });
    // 5. on the belt, one food for each machine at least, and each food has one machine only; a treat has none
    const belt = m.belt(); different(ids(belt), 'belt'); assert.equal(belt.length, 5);
    ['engine', 'crane', 'shield', 'fun'].forEach((g) => assert.ok(belt.some((f) => f.g === g), `belt without ${g}`));
    // the plate: what is asked for is on the table, with one treat and one food that no longer fits
    const t = m.table(); different(ids(t.foods), 'table'); const n = (g) => t.foods.filter((f) => f.g === g).length;
    assert.ok(Object.entries(t.room).every(([g, k]) => n(g) >= k) && n('fun') === 1 && t.foods.length === 6, 'table');
    once(m.drink(), 'drink'); m.helps(1).forEach((q) => once(q, q.ask.en));
    different(ids(m.germs(2)), 'germs'); different(ids(m.rooms(2)), 'rooms');
    // 7. where she can be taken: the right place, and none that would do as well
    m.signs(3).forEach((q) => { saw('signs', q.id); different(q.spots, q.id); assert.ok(q.spots.length >= 3 && q.spots.includes(q.id)); (q.not || []).forEach((x) => assert.ok(!q.spots.includes(x), `${q.id}: ${x} would be right too`)); });
    const c = m.calm(); different(ids(c.items), 'calm'); assert.deepEqual([c.right.length, c.items.length, c.items.filter((x) => BODY.AWAKE.some((w) => w.id === x.id)).length], [2, 5, 3]);
    m.moments(3).forEach((q) => { saw('moments', q.id); once(q, q.id); });
  }
  for (let ms = 100; ms < 3000; ms += 20) assert.ok(BODY.maker(Math.random).beats(ms).length < 3, `tapping every ${ms} ms, always the same, never does for the three`);
  assert.equal(new Set(BODY.GUT.map((g) => g.act)).size, BODY.GUT.length, 'each stop of the gut has its own gesture');
  for (const [k, n] of [['box', BODY.BOX], ['bones', Object.keys(BODY.BONES)], ['signs', BODY.SIGNS], ['moments', BODY.MOMENTS]]) assert.equal(seen[k].size, n.length, `every one of ${k} comes out`);
  BODY.ROOMS.forEach((r) => assert.ok(r.things.length === 6 && r.things.includes(r.danger), `${r.id}: its danger is among its six things`));
  BODY.ORDERS.forEach((o) => assert.ok(o.path.length === 3 && o.path[1] === 'brain' && o.path.every((n) => BODY.NODES[n]), `${o.id}: a sense, the brain, the muscles`));
});
test('body: its stickers of before are all still there, and other games still find their cards', () => {
  const all = Object.values(BODY.ITEMS).flat();
  assert.deepEqual([new Set(all.map((i) => i.id)).size, all.length], [69, 69], 'no repeated id, none lost');
  for (const id of ['rainbow', 'cactus', 'head', 'foot', 'broccoli', 'candy', 'wash', 'sofa']) assert.ok(all.some((i) => i.id === id), `${id} is still there`);
  assert.deepEqual([BODY.PLACES.length, BODY.S.length], [8, 9]);
  BODY.PLACES.forEach((p) => assert.ok(BODY.ITEMS[p.stickers], `${p.key} gives stickers`));
  assert.ok(BODY.ITEMS.food.every((f) => f.v) && BODY.ITEMS.part.every((p) => p.the) && Object.keys(BODY.CATS.sense).length === 5 && Object.keys(BODY.EXTRA_PARTS).length === 6);
});
test('giant: nobody is ever lost in his organs, he can always sneeze, his teeth are her places, and the album of before brings its friends once', () => {
  const box = vm.createContext({ console, Mellis: { shuffle, pick, world: { add: (d) => { box.def = d; }, def: () => box.def, mount() {} } } });
  box.window = box;
  for (const f of ['body', 'body-scene']) vm.runInContext(readFileSync(join(root, `world/corners/${f}.js`), 'utf8'), box);
  const { rules: R, SCORE, WON } = box.def.own, ids = box.def.prizes.map((p) => p.id), same = (x) => JSON.parse(JSON.stringify(x));
  for (const id of ids) assert.ok(R.ORGANS.includes(R.HOME[id]) && SCORE[id].flat().every((n) => n >= 0 && n < 16) && SCORE[id][0].length && SCORE[id][1].length, `${id}: a place it likes and its own rhythm, more with its trick`);
  assert.deepEqual(same(R.seats({ head: 'yawn', heart: 'yawn', gut: 'x', tail: 'gas', belly: 'gas' }, ['yawn', 'gas'])), { head: 'yawn', belly: 'gas' }, 'whatever was saved');
  assert.deepEqual([same(R.seats(null, ids)), same(R.put({ head: 'gas', gut: 'red' }, 'gas', 'gut'))], [{}, { seats: { gut: 'gas', head: 'red' }, out: null }], 'two inside change places');
  assert.deepEqual(same(R.put({ head: 'gas' }, 'red', 'head')), { seats: { head: 'red' }, out: 'gas' });
  for (let round = 0; round < 60; round++) {                       // any order: swallowed, taken out, moved; and one place, one inhabitant
    let seats = {}, since = [];
    for (let n = 0; n < 30; n++) {
      const id = pick(ids), out = Object.values(seats).includes(id) && n % 3 === 0, r = R.put(seats, id, out ? null : R.free(seats, id, since)), was = Object.values(seats);
      seats = r.seats; since = since.filter((x) => x !== id && x !== r.out).concat(out ? [] : id);
      assert.deepEqual([...Object.values(seats)].sort(), [...since].sort());
      assert.equal(new Set(since).size, since.length);
      if (r.out) assert.ok(was.length === 6 && !since.includes(r.out), 'somebody only leaves when there is no room');
    }
  }
  const has = (n) => Object.fromEntries(R.ORGANS.slice(0, n).map((o, i) => [o, ids[i]]));
  assert.deepEqual([[2, 2], [3, 3], [5, 12], [6, 12], [4, 4]].map(([n, have]) => R.full(has(n), have)), [false, true, false, true, true], 'full: the six, or everybody she has from three on');
  assert.deepEqual([same(R.teeth({ 1: 3, 4: 1, 8: 9, x: 2 })), same(R.teeth('broken'))], [[3, 0, 0, 1, 0, 0, 0, 3], [0, 0, 0, 0, 0, 0, 0, 0]]);
  const items = Object.values(BODY.ITEMS).flat();
  for (const [id, e] of WON) assert.equal(items.find((x) => x.id === id)?.e, e, `${id}: what flies out of him is a sticker of the game`);
  const games = { window: {} };
  vm.runInContext(readFileSync(join(root, 'games.js'), 'utf8'), vm.createContext(games));
  const g = games.window.MELLIS_LEARN.find((x) => x.id === 'body'), old = (n) => Object.fromEntries(items.slice(0, n).map((x) => [x.id, 1]));
  const was = (keys, mine = {}) => Object.entries(g.before((k, x) => keys[k] ?? x, mine)).map((x) => x.join(' ')).join();
  assert.equal(was({}), '');
  assert.equal(was({ 'mellis.body.stickers': old(13), 'mellis.body.lessons': { 1: 1, 2: 3, 5: 2 } }), 'hiccup 3,bone 2,microbe 1', 'one for every six stickers, golden for a place with three stars');
  assert.equal(was({ 'mellis.body.stickers': old(7) }, { hiccup: 1 }), 'bone 1,microbe 1', 'never one she has');
  assert.equal(was({ 'mellis.body.old': { stickers: old(6) }, 'mellis.body.stickers': old(69) }), 'hiccup 1', 'what she has won since then has brought its own');
  assert.deepEqual([was({ 'mellis.body.stickers': old(69) }).split(',').length, was({ 'mellis.body.stickers': 'broken', 'mellis.body.lessons': 7 })], [12, '']);
});

// ---------- Bons amics: every word, and every play acted on a stage that only checks what it is asked for ----------
test('friends: 18 stories with one answer that mends them, in three languages, and every act, mission and finale asks for people, faces, things, places and noises that exist', () => {
  let def = null;
  const M = { t: (x) => x.ca, lang: 'ca', isMuted: () => true, calm: true, world: { add: (d) => { def = d; }, def: () => def } }, window = { Mellis: M };
  const box = vm.createContext({ window, Mellis: M });
  for (const f of ['world/corners/friends', ...['friends-data', 'people', 'props', 'places', 'stage', 'plays', 'calm'].map((n) => `learn/friends/${n}`)]) vm.runInContext(readFileSync(join(root, `${f}.js`), 'utf8'), box, { filename: f });
  const { KIDS, FEELINGS, LESSONS } = window.FRIENDS, { MOODS, KIDS: PEOPLE, pose } = window.FriendsPeople, { T, PLACES, LIFE } = window.FriendsProps, { PLAYS, FINALES, crowd, helped, ALL } = window.FriendsPlays, { NOISE } = window.FriendsStage;
  const three = (x, where) => ['ca', 'es', 'en'].forEach((l) => assert.ok(typeof x[l] === 'string' && x[l].trim() && !/\s{2}| $/.test(x[l]), `${where}: ${l}`));
  const mood = (m, where) => assert.ok(MOODS[m] !== undefined, `${where}: no mood ${m}`);
  // the stage that checks: it knows who and what there is, and gives back times as the real one does
  let where = '';
  const real = { range: (n) => Array.from({ length: n }, (_, i) => i) };
  const thing = (o) => ({ x: 50, y: 80, k: 1, s: 1, r: 0, o: 1, high: 50, wide: 34, ...o, el: { style: {}, querySelector: (q) => { assert.ok(!/undefined/.test(q), where + q); return { style: {} }; } }, hop: { style: {} }, tilt: { style: {} } });
  const known = (list) => [].concat(list).forEach((n) => assert.ok(T[n], `${where}: no drawing ${n}`));
  const num = (...a) => a.forEach((n) => assert.ok(n === undefined || Number.isFinite(n), `${where}: a time or a place that is not a number`));
  const s = new Proxy({
    ...real, mouth: (m) => pose(m).mouth, put: (n, o = {}) => { known(n); num(o.x, o.y, o.k); return thing(o); }, hold: (t, side, n) => { known(n); return { gone() {} }; },
    kid: (id, x, o = {}) => { assert.ok(PEOPLE[id], `${where}: nobody called ${id}`); num(x); if (o.mood) mood(o.mood, where); return thing({ id, x, mood: 'happy', ...o }); },
    feel: (t, m, at = 0, ms = 340) => { assert.ok(t && t.el, where); mood(m, where); num(at); t.mood = m; return at + ms; }, join: (list, m = 'joy', at = 0) => { mood(m, where); return at + 900; },
    sound: (n, at = 0) => { assert.ok(NOISE[n], `${where}: no noise ${n}`); num(at); return at; }, place: (n, at = 0) => { assert.ok(PLACES[n], `${where}: no place ${n}`); return at + 400; },
    others: (m, at = 0) => { mood(m, where); return at + 600; }, alone() {}, upright: () => true, rolls: (id) => !!PEOPLE[id].chair, twin: (id, x, o = {}) => s.kid(id, x, o), cam: (v, at = 0, ms = 600) => { num(v.x, v.k, v.tall, at); return at + ms; },
    light: (k, at = 0, ms = 600) => { assert.ok(['blue', 'gold', 'red', 'dusk', 'soft', 'night', 'day'].includes(k), `${where}: light ${k}`); return at + ms; },
    say: (t, w, at = 0, ms = 1400) => { assert.ok(t && t.el && w && !/undefined/.test(w), where); if (Array.isArray(w)) known(w); num(at); return thing({ done: at + ms }); },
    burst: (n, x, y, at = 0) => { known(n); num(x, y, at); return at + 800; }, rain: (n, at = 0, ms = 2400) => { known(n); return at + ms; }, path: (t, p, at = 0, ms = 1000) => { p.forEach((q) => num(...q)); [t.x, t.y] = p[p.length - 1]; return at + ms; },
    to: (t, o, at = 0, ms = 500) => { assert.ok(t && t.el, where); num(o.x, o.y, o.s, o.r, at); Object.assign(t, o); return at + ms; }, arc: (t, o, at = 0, ms = 500) => { num(o.x, o.y, at); Object.assign(t, o); return at + ms; }, walk: (t, x, at = 0, ms = 600) => { num(x, at); t.x = x; return at + ms; },
  }, { get: (o, k) => { if (k in o) return o[k]; const at = { show: 1, hide: 1, pop: 1, face: 2, hop: 1, shake: 1, squash: 1, arm: 4, wave: 2, talk: 1, nod: 1, no: 1, sit: 1, stand: 1, run: 2, quake: 0, look: 2, flash: 0, wide: 0 }[k]; assert.notEqual(at, undefined, `${where}: the stage has no ${String(k)}`); return (...a) => { if (at) assert.ok(a[0], `${where}: ${String(k)} of nobody`); if (k !== 'look') num(a[at]); else num(...a); return (a[at] || 0) + 300; }; } });

  const stories = LESSONS.flatMap((l) => l.stories);
  assert.deepEqual(same(stories.map((q) => q.kid)), same(def.prizes.map((p) => p.id)), 'the friend of each story is a prize of the island, in the same order');
  Object.entries(LIFE).forEach(([p, list]) => { assert.ok(PLACES[p], p); list.forEach((x) => assert.ok(PEOPLE[x.id], `${p}: ${x.id}`)); });
  assert.equal(stories.length, 18);
  assert.equal(new Set(stories.map((q) => q.id)).size, 18);
  assert.equal(Object.keys(PLAYS).sort().join(), Array.from(stories, (q) => q.id).sort().join());
  assert.equal(LESSONS.slice(0, 3).flatMap((l) => l.stories.map((q) => q.id)).join(), 'nur,jan,laia,swing,cookies,game,water,ball,castle', 'the hearts of the old unit stay with their stories');
  Object.entries(FEELINGS).forEach(([k, f]) => { mood(k, k); three(f.who, k); f.me.forEach((m) => three(m, k)); ['ca', 'es', 'en'].forEach((l) => assert.equal(f.adj[l].length, 2)); });
  for (const q of stories) {
    [q.name, q.text, q.end].forEach((x) => three(x, q.id));
    assert.ok(KIDS[q.kid] && PLACES[q.place] && q.e.length === 3 && q.choices.length === 3, q.id);
    assert.equal(q.choices.map((c) => !!c.ok).join(), 'true,false,false', q.id);
    q.choices.forEach((c) => { three(c.t, q.id); three(c.res, q.id); });
    for (const f of [q.feel, q.after]) if (f) { assert.equal(new Set([f.mood, ...f.others]).size, 3, q.id); f.others.forEach((m) => { assert.ok(FEELINGS[m] && !FEELINGS[f.mood].near.includes(m) && !FEELINGS[m].near.includes(f.mood), `${q.id}: ${m} is too close to ${f.mood}`); }); }
    for (const me of ['rosa', 'lila']) for (const way of [0, 1, 2]) {
      where = `${q.id}, way ${way}`;
      const play = PLAYS[q.id](s, me);
      assert.ok(play.open() > 1000 && play.ways.length === 3, where);
      const w = play.ways[way];
      if (way) { assert.ok(w() > 1500, where); continue; }
      w.a();
      for (const one of [].concat(typeof w.hand === 'function' ? w.hand() : w.hand)) {
        const h = typeof one === 'function' ? one() : one;
        assert.ok(h.breathe || typeof h.each === 'function', where);
        if (h.each) for (let i = 0; i < (h.n || 1); i++) { if (typeof h.x === 'function') num(...h.x((h.n || 1) - i)); assert.ok(h.each(s, i) > 0, where); }
      }
      assert.ok(w.b() > 0, where); if (w.c) assert.ok(w.c() > 0, where);
    }
  }
  for (const l of LESSONS) {
    three(l.name, l.id);
    assert.equal(new Set(l.crowd).size, l.crowd.length);
    assert.equal(l.ask.length, 3);
    l.ask.forEach((m) => assert.ok(l.crowd.includes(m)));
    l.crowd.forEach((a) => l.crowd.forEach((b) => assert.ok(!FEELINGS[a].near.includes(b), `mission ${l.id}: ${a} and ${b} side by side`)));
    where = `mission ${l.id}`;
    const list = crowd(s, l.crowd.map((m, i) => ({ id: ALL[i], mood: m })));
    list.forEach((t) => assert.ok(helped(s, 'rosa', t) > 0));
    where = `finale ${l.id}`;
    assert.ok(FINALES[l.id](s, 'lila', 'rosa') > 4000, where);
  }
});

console.log(`test: ${passed} passed${failed ? `, ${failed} FAILED` : ''}`);
if (failed) process.exit(1);
