// Every fixed line of the English puppet theatre (games/puppets/, and the puppets of its corner on the island) and the voice that says
// it. Read from the game's own files, run here with no browser: who has which voice is ROLE_VOICE in games/puppets/plays-data.js.
//   node speech/puppets/lines.mjs   (part of npm run speech) writes speech/puppets/parts.json and prints how much each voice says
// A line with her puppet's name in it is not here: the phone reads it. A line that two voices say is here twice, a clip for each.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { spokenForm } from '../phrases.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..'), GAME = 'games/puppets';

// A scene of a unit is made with dice (M.pick, M.shuffle, Math.random). This runs it once for every way they can fall and gives all it
// can make. A list to shuffle is only turned round, so that each thing in it comes first once: what is said depends on which wrong
// answers there are, never on their order. Three or fewer stay as they are: they are all on the screen.
const SIDES = 120;   // of the plain dice, Math.random(): the units ask it for 2, 4, 8 or 15 numbers
export const dice = () => {
  let path = [], at = 0;
  const roll = (n) => { if (at === path.length) path.push([0, n]); return path[at++][0]; };
  return {
    pick: (list) => list[roll(list.length)],
    shuffle: (list) => { const k = list.length > 3 ? roll(list.length) : 0; return [...list.slice(k), ...list.slice(0, k)]; },
    random: () => (roll(SIDES) + 0.5) / SIDES,
    every(make) {
      const out = [];
      path = [];
      do {
        at = 0;
        out.push(make());
        while (path.length && path.at(-1)[0] === path.at(-1)[1] - 1) path.pop();
        if (path.length) path.at(-1)[0]++;
      } while (path.length);
      return out;
    },
  };
};

// The game's own data, as its page loads it: { PD, V, units }.
export function theatre(root = ROOT) {
  const { every, random, ...M } = dice(), window = { Mellis: M }, box = vm.createContext({ window });
  const load = (src) => vm.runInContext(readFileSync(join(root, GAME, src), 'utf8'), box, { filename: src });
  vm.runInContext('Math', box).random = random;
  load('art.js');
  for (const [k, x] of Object.entries(window.PuppetArt)) if (typeof x === 'function') window.PuppetArt[k] = () => '';   // no drawing says anything
  load('plays-data.js');
  load('voices.js');
  for (const [, src] of readFileSync(join(root, GAME, 'index.html'), 'utf8').matchAll(/<script src="(units\/[^"]+)"/g)) load(src);
  return { PD: window.PuppetPlaysData, V: window.PuppetVoices, units: window.PuppetUnits.list(), every };
}

// [{ role, voice, text, part }], text as it is written. part: the play or the unit whose clips it comes with, «first» the first round's, «me» what
// every puppet says (All about me, the finale), «island» what is only said there.
export function lines(root = ROOT) {
  const { PD, V, units, every } = theatre(root), seen = new Set(), out = [];
  const add = (part, role, html) => {
    const text = String(html || '').replace(/<[^>]+>/g, ''), { voice } = PD.ROLE_VOICE[role], id = `${part}|${voice}|${text}`;
    if (text && !text.includes('undefined') && !seen.has(id)) { seen.add(id); out.push({ role, voice, text, part }); }
  };
  const words = (part, html) => { for (const [, w] of PD.tappableHTML(html).matchAll(/data-w="([^"]+)"/g)) add(part, 'narrator', PD.lookupWord(w).word); };   // she taps one
  for (const { id, lines: all } of PD.PLAYS) for (const { prompt, speaker, line, decoys, decoysHard } of all) {
    add(id, 'narrator', prompt);
    for (const x of [line, ...decoys, ...decoysHard]) { add(id, speaker, x); words(id, x); }
    words(id, prompt);
  }
  for (const { role, text } of [...Object.values(PD.FIRST.lines), ...PD.FIRST.asks]) add('first', role, text);
  for (const { id, scenes } of units) for (const make of Object.values(scenes)) for (const s of every(() => make({ puppet: {} }))) {
    for (const x of [s.q, s.a, s.line, `${V.SAY.thanks} ${s.q}`]) add(id, 'puppet', x);
    words(id, s.q);
    if (s.claim && s.opts.length >= 3) for (const v of s.opts) if (v !== s.ans) {   // «teach the puppet»
      const claim = s.claim(v);
      for (const x of [`${V.SAY.look} ${claim}`, claim, `${V.SAY.wrong} ${s.q}`]) add(id, 'puppet', x);
      words(id, claim);
    }
  }
  for (const { id, q, opts = [] } of V.ABOUT) {
    add('me', 'puppet', q);
    for (const { id: v } of opts) for (const x of [id === 'age' ? V.NUMS[v] : v, ...V.aboutMe({ [id]: v })]) add('me', 'puppet', x);
    if (id === 'can') for (const { id: v } of opts) add('island', 'puppet', `I can ${v}!`);
  }
  for (const x of Object.values(V.SAY)) add('me', 'puppet', x);
  const act = new Set(PD.PLAYS.flatMap((p) => p.lines.map((l) => l.speaker)));
  for (const role of Object.keys(PD.ROLE_VOICE)) if (!act.has(role) && !['narrator', 'helper'].includes(role)) for (const x of PD.HELLO) add('island', role, x);
  return out;
}

// What a phone brings when a play or a unit is opened: { part: { voice: [key, …] } }. The island's are not in it: brought when they are said.
export function parts(root = ROOT, list = lines(root)) {
  const Speech = createRequire(import.meta.url)(join(root, 'kit/speech.js')), spoken = spokenForm(root), out = {};
  for (const { voice, text, part } of list) if (part !== 'island') {
    const keys = ((out[part] = out[part] || {})[voice] = out[part][voice] || []);
    for (const s of Speech.sentences(spoken(text))) if (!keys.includes(Speech.key(s))) keys.push(Speech.key(s));
  }
  return out;
}
export const partsFile = (root) => `${JSON.stringify(parts(root), null, 1)}\n`;

// How much each voice says: [{ voice, roles, sentences, letters }], the sentences that will be clips.
export function table(root = ROOT, list = lines(root)) {
  const Speech = createRequire(import.meta.url)(join(root, 'kit/speech.js')), spoken = spokenForm(root), out = {};
  for (const { voice, role, text } of list) {
    const v = (out[voice] = out[voice] || { voice, roles: new Set(), all: new Set() });
    v.roles.add(role);
    for (const s of Speech.sentences(spoken(text))) v.all.add(s);
  }
  return Object.values(out).map(({ voice, roles, all }) => ({ voice, roles: [...roles].join(' '), sentences: all.size, letters: [...all].join('').length }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(ROOT, 'speech/puppets/parts.json'), partsFile(ROOT));
  const rows = table(), sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  for (const r of [...rows, { voice: 'all', roles: '', sentences: sum('sentences'), letters: sum('letters') }]) console.log(`${r.voice.padEnd(9)} ${String(r.sentences).padStart(5)} sentences ${String(r.letters).padStart(6)} characters  ${r.roles}`);
}
