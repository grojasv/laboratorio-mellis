// Every Spanish text the twins say with a recording (kit/tools/speech.mjs records them: npm run speech). A text that is not
// here is read by the phone's voice, as before: Catalan and English, texts built at run time (names, numbers, a time) and
// the lesson cards' contents. Ràdio Mellis is never recorded (it is the girls' own show).
// The lab keeps its texts in its scripts as { ca, es, en } and L(ca, es, en), so this reads every fixed Spanish text of the
// files below (one with {n} or ${…} in it is built at run time: left out) in the form the lab says it: Mellis.spoken(), the
// function between the "spoken:" markers in shared/app.js. A sentence the lab never says costs a small clip and nothing else.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

// What is recorded, most heard first (the clips stay under about 10 MB).
const FILES = (root) => [
  'index.html',                     // the hub: greetings, jokes and facts, the twins' reactions, secrets
  'shared/app.js',                  // the Mellis rule: "oh, oh", no hearts left
  'trophies/index.html',
  // the games' instructions, praise and characters (not Ràdio Mellis; Contes en veu alta and the puppets never speak Spanish)
  ...['calendar', 'cheetah', 'clock', 'crafts', 'detective', 'memory', 'monsters', 'passport', 'potions', 'shop']
    .flatMap((g) => readdirSync(join(root, 'games', g)).filter((f) => f.endsWith('.js')).map((f) => `games/${g}/${f}`)),
  // the Aprenem lessons' instructions and praise (their cards, in learn/<unit>/<unit>-data.js, use the phone's voice)
  ...['animals', 'body', 'friends', 'town'].map((u) => `learn/${u}/${u}.js`),
];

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
  const box = { window: {} };
  vm.runInNewContext(read('news.js'), box);
  for (const n of box.window.MELLIS_NEWS || []) es.push(`${n.title.es} ${n.text.es}`);
  return { es: es.map(spoken).filter((s) => /\p{L}/u.test(s)) };
}
