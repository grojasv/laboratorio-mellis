// Every text the twins say with a recording, in Catalan, Spanish and English. The recorders run on the family's Mac only (npm run
// speech:ca, speech:es, speech:en). A text that is not here is read by the phone's voice: what changes at run time (a name, a number,
// a time) and what NOT_RECORDED leaves out, below.
// The lab keeps its texts in its scripts as { ca, es, en } and L(ca, es, en), so this reads every fixed text of the hub, the trophy
// room and every game and lesson of the catalogue (games.js; a new one is recorded with no change here), in the form the lab says it:
// Mellis.spoken(), the function between the "spoken:" markers in shared/app.js. One with {n} or ${…} in it is built at run time: left
// out here, and the pages that build theirs from cards list them (CARD_PAGES, below). A sentence the lab never says costs a small clip.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import vm from 'node:vm';

// The games that are never recorded, and why. Every other game and lesson in games.js is recorded by itself: a new
// one needs no line here (scripts/validate.mjs fails if a name here is not in the catalogue any more).
export const NOT_RECORDED = {
  radio: "Ràdio Mellis is the girls' own show: never clips",
  reading: 'Contes en veu alta says nothing of its own, in any language: the girls are the voice of its stories (only the three lines of its first round, in FILES)',
  puppets: 'the puppets speak English with a voice of their own for each one: speech/puppets/ (npm run speech:puppets)',
};

// The catalogue (games.js): every game (MELLIS_GAMES) and every Aprenem unit (MELLIS_LEARN), each by the folder of its page.
export function catalogue(root) {
  const box = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games.js'), 'utf8'), box);
  const dir = (e) => e.path.split('/').slice(0, -1).join('/');
  return {
    games: (box.window.MELLIS_GAMES || []).map((g) => ({ id: g.id, dir: dir(g) })),
    lessons: (box.window.MELLIS_LEARN || []).map((u) => ({ id: u.id, dir: dir(u) })),
  };
}

const scripts = (root, dir, keep = () => true) =>
  readdirSync(join(root, dir)).filter((f) => f.endsWith('.js') && keep(f)).sort().map((f) => `${dir}/${f}`);

// What is recorded, most heard first (a phone brings a game's lines only when it is opened: speech/cards.mjs).
export const FILES = (root) => {
  const { games, lessons } = catalogue(root);
  return [
    'index.html',                     // the hub: greetings, jokes and facts, the twins' reactions, secrets
    'shared/app.js',                  // the Mellis rule: no hearts left
    // L'illa de les Mellis: what the twins say there, and the names of the prizes and of the things (world/fixture.js is only for the tests)
    'world/world.js', 'world/room.js', 'world/arrival.js', 'world/life.js', 'world/wonders.js', 'world/guests.js', 'world/things.js', 'world/postcard.js', 'world/places.js', 'world/land/landmarks.js', ...scripts(root, 'world/house'),
    ...(existsSync(join(root, 'world/corners')) ? scripts(root, 'world/corners') : []),
    // the games' instructions, praise and characters (the cards, in *-data.js, are below)
    'games/reading/first.js',         // the only lines of Contes en veu alta: its first round
    ...games.filter((g) => !NOT_RECORDED[g.id]).flatMap((g) => scripts(root, g.dir, (f) => !f.endsWith('-data.js'))),
    'games/puppets/first.js',         // the theatre's first round: there the twins guide her, and the puppets keep their own voices
    // the Aprenem lessons' instructions and praise (their cards, in learn/<unit>/<unit>-data.js, are below)
    ...lessons.filter((u) => !NOT_RECORDED[u.id]).flatMap((u) => scripts(root, u.dir, (f) => !f.endsWith('-data.js'))),
  ];
};

const STR = String.raw`(?:'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\x60(?:\\.|[^\x60\\])*\x60)`;
const literal = (s) => (s[0] === '`' ? (s.includes('${') ? null : s.slice(1, -1)) : vm.runInNewContext(s));
// The text in one language of every { ca: '…', es: '…', en: '…' } and L('ca', 'es', 'en') in a file.
const ARG = { ca: 0, es: 1, en: 2 };
const END = String.raw`(?=\s*[,)}\]])`;   // the text ends there: not the first part of 'a' + b, nor what follows an «en:» inside another text
function fixed(src, lang) {
  const out = [];
  for (const m of src.matchAll(new RegExp(String.raw`\b${lang}:\s*(${STR})${END}`, 'g'))) out.push(literal(m[1]));
  for (const m of src.matchAll(new RegExp(String.raw`\bL\(\s*${`${STR}\\s*,\\s*`.repeat(ARG[lang])}(${STR})${END}`, 'g'))) out.push(literal(m[1]));
  return out.filter((s) => s && !/\{\w*\}|<\w/.test(s) && !/^[A-Z]{2}$|^[a-z]{2}-[A-Z]{2}$/.test(s)); // not a language code
}

// The cards: what the lessons, La baralla de la Pica and La impremta boja say from their *-data.js files. Most of it is built at run
// time from a card's words («La vaca» + «és herbívora: menja plantes»), so the page itself lists its finished lines: window.MELLIS_LINES(),
// next to the code that says them, run here with no browser behind it. Only for the languages in "cards" of speech/config.json.
export const CARD_PAGES = (root) => {
  const { games, lessons } = catalogue(root);
  return [...lessons, ...games].map((x) => x.dir)
    .filter((dir) => existsSync(join(root, dir, 'index.html')) && scripts(root, dir).some((f) => readFileSync(join(root, f), 'utf8').includes('window.MELLIS_LINES =')));
};
export function cardLines(root, dir, lang) {
  const nothing = new Proxy(function () {}, { // whatever the page asks a browser for: it takes everything and gives nothing
    get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : nothing), set: () => true, apply: () => nothing, construct: () => nothing,
  });
  const defs = {}, world = new Proxy({ add: (d) => (defs[d.id] = d), def: (id) => defs[id] || nothing }, { get: (o, k) => (k in o ? o[k] : nothing) });   // a corner's file hands its drawings to its unit
  const M = new Proxy({ lang, t: (x) => x[lang], pick: (a) => a[0], shuffle: (a) => a, store: { get: (_, d) => d, set() {} }, spoken: (s) => s, world }, { get: (o, k) => (k in o ? o[k] : nothing) });
  const window = { Mellis: M };
  const quiet = Object.fromEntries(['addEventListener', 'removeEventListener', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'scrollTo'].map((k) => [k, () => 0]));
  Object.assign(window, quiet, { matchMedia: () => nothing });
  const box = vm.createContext({ ...quiet, performance, matchMedia: () => nothing, window, document: nothing, navigator: nothing, location: { search: '', hash: '' } });
  for (const [, src] of readFileSync(join(root, dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
    const file = join(root, dir, src);
    if (/^(kit|shared)\W/.test(relative(root, file))) continue;
    vm.runInContext(readFileSync(file, 'utf8'), box, { filename: file });
  }
  return [...window.MELLIS_LINES()].map(String);
}

// The form a line is said and looked up in: the function between the "spoken:" markers in shared/app.js.
export function spokenForm(root) {
  const app = readFileSync(join(root, 'shared/app.js'), 'utf8');
  return new Function(`${app.slice(app.indexOf('// spoken:start'), app.indexOf('// spoken:end'))}\nreturn spoken;`)();
}

// Every text of a language as it is written, most heard first (the recorders want its ! and …). only(dir): not every page.
export function texts(root, lang, { cards = false, only = () => true } = {}) {
  const read = (f) => readFileSync(join(root, f), 'utf8');
  const out = [
    ...FILES(root).filter((f) => only(f.split('/').slice(0, -1).join('/'))).flatMap((f) => fixed(read(f), lang)),
    ...(cards ? CARD_PAGES(root).filter(only).flatMap((dir) => cardLines(root, dir, lang)) : []),
  ];
  // What's new: the twins read each item's title and text as one line (index.html, openNews)
  if (only('data')) for (const n of JSON.parse(read('data/news.json'))) out.push(`${n.title[lang]} ${(n.say || n.text)[lang]}`); // say: the spoken form, when there is one
  return out;
}

// Each spelling row starts with a picture followed by the word Chita says.
export function heardWords(root) {
  const box = { window: {} };
  vm.runInNewContext(readFileSync(join(root, 'games/cheetah/cheetah-data.js'), 'utf8'), box);
  return Object.values(box.window.CHITA_WORDS.ca).flat().map(row => row.split(' ')[1].toLowerCase());
}

export default function phrases({ root }) {
  const spoken = spokenForm(root), { cards = [] } = JSON.parse(readFileSync(join(root, 'speech/config.json'), 'utf8'));
  const of = (lang) => texts(root, lang, { cards: cards.includes(lang) }).map(spoken).filter((s) => /\p{L}/u.test(s));
  // The words the Cheetah asks her to listen to: many phones have no Catalan voice, so there they are only heard when recorded.
  return { ca: [...of('ca'), ...heardWords(root)], es: of('es'), en: of('en') };
}
