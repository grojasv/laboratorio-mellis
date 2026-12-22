// La impremta boja: the content laid out for a person to read, node scripts/press-check.mjs [ca|es|en]
// - every order of the tiles of every BUILD line: ✓ the ones the game accepts, the rest are what it calls wrong. Read them all:
//   an order you would not mark wrong on paper goes in `also`, or the first tile is fixed, or the sentence is dropped.
// - every filling of every REPAIR line: only the ✓ one may be right.
// - every CUT line with its letters counted.
// It checks nothing by itself (scripts/test.mjs does that): it is for the reader.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const box = vm.createContext({ window: {} });
for (const f of ['press-core.js', 'press-data.js']) vm.runInContext(readFileSync(join(root, 'games/press', f), 'utf8'), box);
const { PRESS_CORE: C, PRESS_BOOKS: BOOKS } = box.window;
const only = process.argv[2];

for (const lang of ['ca', 'es', 'en'].filter((l) => !only || l === only)) {
  for (const [b, page] of BOOKS.flatMap((x) => C.pagesOf(x, lang).map((p) => [x, p]))) {
    console.log(`\n=== ${lang} · ${b.level} · ${b.title[lang]}`);
    page.forEach((src, i) => console.log(`  ${i + 1}. [${src.kinds}] ${C.plain(src.text)}`));
    for (const src of page) {
      const text = C.plain(src.text);
      if (src.kinds.includes('c')) console.log(`  cut ${C.cellsOf(text).cells.length}: ${C.cellsOf(text).cells.join('')}`);
      if (src.kinds.includes('b')) {
        const l = C.makeLine(src, 'b');
        const all = new Map();
        for (const p of C.permutations(l.tiles.map((_, k) => k).slice(l.fixed))) {
          l.ans = [...l.tiles.map((_, k) => k).slice(0, l.fixed), ...p];
          all.set(C.printed(l), C.isRight(l));
        }
        console.log(`  build, ${all.size} orders:`);
        for (const [line, ok] of all) console.log(`    ${ok ? '✓' : ' '} ${line}`);
      }
      if (src.kinds.includes('g')) {
        const l = C.makeLine(src, 'g');
        const fill = (k, ans) => (k === l.gaps.length ? [ans] : l.gaps[k].opts.flatMap((o) => fill(k + 1, [...ans, o])));
        console.log(`  repair: ${fill(0, []).map((ans) => { l.ans = ans; return `${C.isRight(l) ? '✓ ' : ''}${C.printed(l)}`; }).join('  |  ')}`);
      }
    }
  }
}
