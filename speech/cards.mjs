// speech/cards.json: which clips are a page's cards ({ "learn/animals": [key, …], … }, in every language that records them), so a phone
// brings them only once that page is opened (shared/app.js). The other clips are the lab's own lines and come down by themselves.
// `npm run speech` and `npm run speech:ca` write it again; scripts/validate.mjs checks it.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARD_PAGES, cardLines, spokenForm, texts } from './phrases.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export function cardKeys(root) {
  const Speech = createRequire(import.meta.url)(join(root, 'kit/speech.js')), spoken = spokenForm(root);
  const { cards = [] } = JSON.parse(readFileSync(join(root, 'speech/config.json'), 'utf8'));
  const keys = (list) => list.flatMap((t) => Speech.sentences(spoken(t))).filter((s) => /\p{L}/u.test(s)).map(Speech.key);
  const lab = new Set(['ca', 'es'].flatMap((lang) => keys(texts(root, lang))));
  return Object.fromEntries(CARD_PAGES(root).map((dir) => [dir, [...new Set(cards.flatMap((lang) => keys(cardLines(root, dir, lang))))].filter((k) => !lab.has(k)).sort()]));
}
export const cardsFile = (root) => `{\n${Object.entries(cardKeys(root)).map(([dir, keys]) => `${JSON.stringify(dir)}:${JSON.stringify(keys)}`).join(',\n')}\n}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(join(ROOT, 'speech/cards.json'), cardsFile(ROOT));
