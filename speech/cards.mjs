// speech/cards.json: which clips belong to one page ({ "learn/animals": [key, …], "games/shop": [key, …], … }, the three
// languages together): what a game or a lesson says, and its cards. A phone brings them only once that page is opened, and only the
// ones of the language in use (shared/app.js). The other clips, the hub's and the shared ones, come down by themselves, so a new game
// adds nothing to that. `npm run speech` writes it again, and so does each recorder; scripts/validate.mjs checks it.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARD_PAGES, NOT_RECORDED, cardLines, catalogue, heardWords, spokenForm, texts } from './phrases.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), LANGS = ['ca', 'es', 'en'];
export function cardKeys(root) {
  const Speech = createRequire(import.meta.url)(join(root, 'kit/speech.js')), spoken = spokenForm(root);
  const { cards = [] } = JSON.parse(readFileSync(join(root, 'speech/config.json'), 'utf8'));
  const keys = (list) => list.flatMap((t) => Speech.sentences(spoken(t))).filter((s) => /\p{L}/u.test(s)).map(Speech.key);
  const { games, lessons } = catalogue(root), withCards = new Set(CARD_PAGES(root));
  const pages = [...lessons, ...games].filter((x) => !NOT_RECORDED[x.id]).map((x) => x.dir).concat('world', 'games/puppets');   // world: the island, with its corners; puppets: only its first round
  const pageOf = (dir) => (dir.startsWith('world/') ? 'world' : dir), isPage = new Set(pages);
  const lab = new Set(LANGS.flatMap((lang) => keys(texts(root, lang, { only: (dir) => !isPage.has(pageOf(dir)) }))));
  return Object.fromEntries(pages.map((dir) => [dir, [...new Set([
    ...LANGS.flatMap((lang) => keys(texts(root, lang, { only: (d) => pageOf(d) === dir }))),
    ...(withCards.has(dir) ? cards.flatMap((lang) => keys(cardLines(root, dir, lang))) : []),
    ...(dir === 'games/cheetah' ? keys(heardWords(root)) : []),
  ])].filter((k) => !lab.has(k)).sort()]));
}
export const cardsFile = (root) => `{\n${Object.entries(cardKeys(root)).map(([dir, keys]) => `${JSON.stringify(dir)}:${JSON.stringify(keys)}`).join(',\n')}\n}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(join(ROOT, 'speech/cards.json'), cardsFile(ROOT));
