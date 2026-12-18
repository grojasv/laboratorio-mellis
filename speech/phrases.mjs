// Every Spanish text the twins say with a recording (kit/tools/speech.mjs records them: npm run speech). A text that is not
// here is read by the phone's voice, as before: Catalan and English, texts built at run time (names, numbers, a time) and
// the lesson cards' contents. Ràdio Mellis is never recorded (it is the girls' own show).
// The lab keeps its texts in its scripts as { ca, es, en } and L(ca, es, en), so this reads every fixed Spanish text of the
// hub, the trophy room and every game and lesson of the catalogue (games.js; a new one is recorded with no change here) (one with {n} or ${…} in it is built at run time: left out) in the form the lab says it: Mellis.spoken(), the
// function between the "spoken:" markers in shared/app.js. A sentence the lab never says costs a small clip and nothing else.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

// The games whose Spanish is never recorded, and why. Every other game and lesson in games.js is recorded by itself: a new
// one needs no line here (scripts/validate.mjs fails if a name here is not in the catalogue any more).
export const NOT_RECORDED = {
  radio: "Ràdio Mellis is the girls' own show: never clips",
  reading: 'Contes en veu alta never speaks Spanish (the girls read the stories)',
  puppets: 'the puppets speak English only',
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

// What is recorded, most heard first (the clips stay under about 10 MB).
export const FILES = (root) => {
  const { games, lessons } = catalogue(root);
  return [
    'index.html',                     // the hub: greetings, jokes and facts, the twins' reactions, secrets
    'shared/app.js',                  // the Mellis rule: "oh, oh", no hearts left
    'trophies/index.html',
    // the games' instructions, praise and characters (large card-fact data files in *-data.js use the phone's voice, like learn/)
    ...games.filter((g) => !NOT_RECORDED[g.id]).flatMap((g) => scripts(root, g.dir, (f) => !f.endsWith('-data.js'))),
    // the Aprenem lessons' instructions and praise (their cards, in learn/<unit>/<unit>-data.js, use the phone's voice)
    ...lessons.filter((u) => !NOT_RECORDED[u.id]).flatMap((u) => scripts(root, u.dir, (f) => !f.endsWith('-data.js'))),
  ];
};

const STR = String.raw`(?:'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\x60(?:\\.|[^\x60\\])*\x60)`;
const literal = (s) => (s[0] === '`' ? (s.includes('${') ? null : s.slice(1, -1)) : vm.runInNewContext(s));
// The Spanish of every { …, es: '…', … } and L('ca', 'es', 'en') in a file.
function spanish(src) {
  const out = [];
  for (const m of src.matchAll(new RegExp(String.raw`\bes:\s*(${STR})`, 'g'))) out.push(literal(m[1]));
  for (const m of src.matchAll(new RegExp(String.raw`\bL\(\s*${STR}\s*,\s*(${STR})`, 'g'))) out.push(literal(m[1]));
  return out.filter((s) => s && !/\{\w*\}|<\w/.test(s) && !/^[A-Z]{2}$|^[a-z]{2}-[A-Z]{2}$/.test(s)); // not a language code
}

export default function phrases({ root }) {
  const read = (f) => readFileSync(join(root, f), 'utf8');
  const app = read('shared/app.js');
  const spoken = new Function(`${app.slice(app.indexOf('// spoken:start'), app.indexOf('// spoken:end'))}\nreturn spoken;`)();
  const es = FILES(root).flatMap((f) => spanish(read(f)));
  // What's new: the twins read each item's title and text as one line (index.html, openNews)
  for (const n of JSON.parse(read('data/news.json'))) es.push(`${n.title.es} ${(n.say || n.text).es}`); // say: the spoken form, when there is one
  return { es: es.map(spoken).filter((s) => /\p{L}/u.test(s)) };
}
