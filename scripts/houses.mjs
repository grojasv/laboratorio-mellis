// world/houses.js: the building of every corner, at each of its sizes, and its name: all the land needs of a corner until she comes near
// (its prizes, tricks and words stay in world/corners/<id>.js). Nobody writes it by hand: `npm run houses` makes it from the corners'
// own landmark(), and scripts/test.mjs fails when it is not up to date.
//   { <id>: { n: name, t: how many prizes, f: pieces of drawing (between two '), v: [each different drawing, as the numbers of its pieces],
//     s: [for 0, 1, 2… prizes: [golden ones from which, drawing, …]] } }
// The page weighs less with one sign (SHORT) for what is written again and again: art() writes it in full.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export function corners(root) { // the light file of every corner that has joined, run on its own → { id: def }
  const defs = {}, window = {}, M = (window.Mellis = { lang: 'ca', t: (x) => x.ca, store: { get: (k, d) => d, set() {} }, sounds: {}, world: { add: (d) => (defs[d.id] = d) } });
  const box = vm.createContext({ window, Mellis: M, console, setTimeout, clearTimeout, document: { documentElement: { lang: 'ca' } }, matchMedia: () => ({ matches: false }) });
  vm.runInContext(readFileSync(join(root, 'games.js'), 'utf8'), box);
  const ids = [...window.MELLIS_GAMES, ...window.MELLIS_LEARN].filter((g) => g.corner).map((g) => g.id);
  for (const id of ids) vm.runInContext(readFileSync(join(root, `world/corners/${id}.js`), 'utf8'), box, { filename: `world/corners/${id}.js` });
  return Object.fromEntries(ids.map((id) => [id, defs[id]]));
}
const SHORT = { ';': '<g transform="translate(', '&': '" width="', '+': '" height="', '*': '" fill="none"', '?': '" ry="', '!': '" rx="', _: '<ellipse cx="', '|': ' stroke-linecap="round" stroke-linejoin="round"', '}': '<circle cx="', '{': '" cy="',
  '@': '<path d="', $: '" fill="#', '^': ' stroke-linejoin="round" stroke-linecap="round"', '~': ' stroke="#3a3a5c" stroke-width="', '[': ' stroke-width="', ']': '"/>' };
const brief = (x) => { if (/[';&+*?!_|}{@$^~[\]`\\]/.test(x)) throw new Error(`houses: a drawing uses one of the signs of SHORT: ${x.slice(0, 120)}`); return Object.entries(SHORT).reduce((q, [c, t]) => q.split(t).join(c), x); };
export function housesFile(root) {
  const out = Object.entries(corners(root)).map(([id, d]) => {
    const total = d.prizes.length, f = [], v = [], seen = new Map(), at = new Map();
    const s = Array.from({ length: total + 1 }, (_, have) => {
      const row = [];
      for (let gold = 0, last = -1; gold <= have; gold++) {
        const svg = d.landmark({ have, total, gold });
        if (!seen.has(svg)) { seen.set(svg, v.length); v.push(svg.split(/(?=<)/).map((x) => { if (!at.has(x)) { at.set(x, f.length); f.push(x); } return at.get(x); })); }
        if (seen.get(svg) !== last) row.push(gold, last = seen.get(svg));
      }
      return row;
    });
    // what follows in every drawing in the same order is one piece: fewer numbers
    const next = new Map(), before = new Map(), ends = new Set();
    for (const w of v) { ends.add(w[w.length - 1]); before.set(w[0], new Set([...(before.get(w[0]) || []), -1])); w.forEach((x, i) => { if (i) { next.set(w[i - 1], new Set([...(next.get(w[i - 1]) || []), x])); before.set(x, new Set([...(before.get(x) || []), w[i - 1]])); } }); }
    const joins = (a, b) => !ends.has(a) && (next.get(a) || new Set()).size === 1 && (before.get(b) || new Set()).size === 1;
    const g = [], num = new Map(), short = v.map((w) => { const o = []; for (let i = 0; i < w.length;) { let j = i + 1; while (j < w.length && joins(w[j - 1], w[j])) j++; const key = w.slice(i, j).map((x) => f[x]).join(''); if (!num.has(key)) { num.set(key, g.length); g.push(key); } o.push(num.get(key)); i = j; } return o; });
    return `  ${JSON.stringify(id)}: { n: ${JSON.stringify(d.name)}, t: ${total},\n    f: \`${g.map(brief).join("'")}\`,\n    v: ${JSON.stringify(short)},\n    s: ${JSON.stringify(s)} }`;
  });
  return `// Written by \`npm run houses\` (scripts/houses.mjs) from world/corners/: never by hand.
window.WorldHouses = {
  short: ${JSON.stringify(SHORT)},
  art(id, { have, gold }) { const h = this.all[id], row = h && h.s[Math.min(have, h.t)]; if (!row) return ''; let i = 0; while (i + 2 < row.length && row[i + 2] <= gold) i += 2; const f = h.f.split("'"); return h.v[row[i + 1]].map((x) => f[x]).join('').replace(/[;&+*?!_|}{@$^~[\\]]/g, (c) => this.short[c]); },
  name(id) { return this.all[id] ? this.all[id].n : null; },
  all: {
${out.join(',\n')}
  },
};
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(join(process.env.LAB_ROOT || ROOT, 'world/houses.js'), housesFile(process.env.LAB_ROOT || ROOT));
