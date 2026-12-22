// La impremta boja, the part without a page: reads the lines of press-data.js, makes a job (one page to work), says what a
// worked line looks like in print and whether it is right, and picks the next page. Used by press.js, the tests and
// scripts/press-check.mjs.
//   a worked line: { kind, text, ... , ans }
//     c cut    cells: ['E', 'l', …] (marks stay with their letter), right: Set of cells that start a word, ans: Set of them
//     b build  tiles, order (the tray), fixed (tiles already in place), ans: [tile index…]
//     g repair parts: [string | { right, opts }], ans: [chosen option or null, …]
(function () {
  const MAX_CELLS = 21, LINES = 4, VISITS = 3;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // 'Es ba[ny/ni]a.' → ['Es ba', { right: 'ny', opts: ['ny', 'ni'] }, 'a.']
  const gapParts = (text) => text.split(/(\[[^\]]+\])/).filter(Boolean)
    .map((p) => (p[0] === '[' ? { right: p.slice(1, -1).split('/')[0], opts: p.slice(1, -1).split('/') } : p));
  const plain = (text) => gapParts(text).map((p) => p.right == null ? p : p.right).join('');

  // One tap per letter: apostrophes, hyphens, the middle dot and the final marks stay with the letter before them, ¿ ¡ with the one after.
  function cellsOf(text) {
    const cells = [], starts = new Set();
    let open = '', word = false;
    for (const ch of text) {
      if (ch === ' ') { word = false; continue; }
      if (/[¿¡]/.test(ch)) { open += ch; continue; }
      if (!/\p{L}/u.test(ch)) { cells[cells.length - 1] += ch; continue; }
      if (!word) { starts.add(cells.length); word = true; }
      cells.push(open + ch);
      open = '';
    }
    return { cells, starts };
  }

  const tilesOf = (s) => s.replace(/^\*/, '').split('|');
  const fixedOf = (s) => (s[0] === '*' ? 1 : 0);
  // The marks round the sentence, which the press puts on whatever the order: ['¡', '!']
  const marks = (s) => [(s.match(/^[¿¡]+/) || [''])[0], (s.match(/[.!?]+$/) || [''])[0]];

  function makeLine(src, kind) {
    const text = plain(src.text), l = { kind, text, jams: 0, wasWrong: false, printed: false, shown: false };
    if (kind === 'c') { const c = cellsOf(text); return { ...l, cells: c.cells, right: c.starts, ans: new Set([0]) }; }
    if (kind === 'b') {
      const tiles = tilesOf(src.tiles), fixed = fixedOf(src.tiles), rest = tiles.map((_, i) => i).slice(fixed);
      let order = shuffle(rest.slice());
      while (order.every((t, i) => t === rest[i])) order = shuffle(order); // never already in order
      return { ...l, tiles, fixed, order, accepted: [tiles.join(' '), ...src.also], ans: tiles.slice(0, fixed).map((_, i) => i) };
    }
    const parts = gapParts(src.text), gaps = parts.filter((p) => p.right != null);
    gaps.forEach((g) => { g.show = shuffle(g.opts.slice()); });
    return { ...l, parts, gaps, ans: gaps.map(() => null) };
  }

  // The line as it is printed with her answer (a gap still open shows as _)
  function printed(l) {
    if (l.kind === 'c') return l.cells.map((c, i) => (i && l.ans.has(i) ? ' ' : '') + c).join('');
    if (l.kind === 'b') { const [a, z] = marks(l.text); return a + cap(l.ans.map((i) => l.tiles[i]).join(' ')) + z; }
    let n = 0;
    return l.parts.map((p) => (p.right == null ? p : l.ans[n++] ?? '_')).join('');
  }
  function complete(l) {
    if (l.kind === 'c') return l.ans.size > 1;
    if (l.kind === 'b') return l.ans.length === l.tiles.length;
    return l.ans.every((a) => a != null);
  }
  function isRight(l) {
    if (l.kind === 'c') return l.ans.size === l.right.size && [...l.right].every((i) => l.ans.has(i));
    if (l.kind === 'b') return l.accepted.includes(l.ans.map((i) => l.tiles[i]).join(' '));
    return l.gaps.every((g, i) => l.ans[i] === g.right);
  }
  // The right answer, put in place (the 2nd miss shows it)
  function solve(l) {
    if (l.kind === 'c') l.ans = new Set(l.right);
    else if (l.kind === 'b') l.ans = l.tiles.map((_, i) => i);
    else l.ans = l.gaps.map((g) => g.right);
    return l;
  }

  // The pages of a book in a language (one, or several that take turns)
  const pagesOf = (book, lang) => (Array.isArray(book.pages[lang][0]) ? book.pages[lang] : [book.pages[lang]]);
  // times: how often this book was printed before in this language. Its pages take turns, and each one's lines change kind
  // when its turn comes again.
  const kindOf = (src, turn) => src.kinds[turn % src.kinds.length];
  const job = (book, lang, times) => {
    const pages = pagesOf(book, lang), page = times % pages.length;
    return { book, lang, times, page, lines: pages[page].map((src) => makeLine(src, kindOf(src, Math.floor(times / pages.length)))) };
  };

  // The next page of a level: a book she does not have, then a page not printed in this language, then the one printed least.
  // Never the page she has just had (`last`).
  // saved: { [book id]: { ca, es, en: times printed, v: gatecrashers, g: golden, c: caught it herself } }
  function next(books, level, lang, saved, last) {
    const of = (b) => saved[b.id] || {};
    const score = (b) => { const s = of(b); return (saved[b.id] ? 1 : 0) + (s[lang] || 0) * 10 + ((s.v || 0) + (s.g ? 1 : 0)) * 0.1; };
    const list = shuffle(books.filter((b) => b.level === level && b.id !== last));
    return list.sort((a, b) => score(a) - score(b))[0];
  }
  // What a finished page brings: { fresh (a new book), visitor (a new gatecrasher's place, or null), gold (golden just now) }
  function reward(saved, id, lang, stars, caught) {
    const s = saved[id] || {}, fresh = !saved[id];
    const visitor = !fresh && (s.v || 0) < VISITS ? s.v || 0 : null;
    const out = { ...s, [lang]: (s[lang] || 0) + 1 };
    if (visitor != null) out.v = visitor + 1;
    if (stars === 3) out.g = 1;
    if (caught) out.c = 1;
    return { fresh, visitor, gold: stars === 3 && !s.g, next: { ...saved, [id]: out } };
  }

  const permutations = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));

  window.PRESS_CORE = { MAX_CELLS, LINES, VISITS, gapParts, plain, cellsOf, tilesOf, fixedOf, marks, makeLine, printed, complete, isRight, solve, pagesOf, kindOf, job, next, reward, permutations, cap };
})();
