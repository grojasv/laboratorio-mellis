// Pure generators, number-word formatters and verifiers for Laboratori de pocions
// Level 7 ("El prestatge", ordering) and Level 8 ("La sèrie trencada", broken series).
// Loaded as a classic script before potions.js and also tested directly in Node (scripts/test.mjs).
(function () {
  const SHELF_ROUND = 5;
  const SERIES_STEPS = [2, 3, 4, 5, 10];
  const GAP_PAIRS = [
    [3, 5], [2, 5], [1, 4], [2, 4], [1, 5], [0, 3], [0, 4], [2, 3], [3, 4],
  ];

  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- Number words (0..199) in CA (standard / Balearic IEC), ES (RAE) and EN ----------
  // Stored as arrays/functions (not { es: '...' } objects) so speech/phrases.mjs does not record 100+ bare numbers.
  const CA_ONES = [
    'zero', 'u', 'dos', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou',
    'deu', 'onze', 'dotze', 'tretze', 'catorze', 'quinze', 'setze', 'desset', 'devuit', 'denou',
  ];
  const CA_TENS = ['', '', 'vint', 'trenta', 'quaranta', 'cinquanta', 'seixanta', 'setanta', 'vuitanta', 'noranta'];

  const ES_ONES = [
    'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
    'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
    'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
  ];
  const ES_TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

  const EN_ONES = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
  ];
  const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  function numberWords(n, lang) {
    if (!Number.isInteger(n) || n < 0 || n >= 200) return String(n);
    if (lang === 'es') {
      if (n < 30) return ES_ONES[n];
      if (n < 100) {
        const t = Math.floor(n / 10), u = n % 10;
        return u ? `${ES_TENS[t]} y ${ES_ONES[u]}` : ES_TENS[t];
      }
      return n === 100 ? 'cien' : `ciento ${numberWords(n - 100, 'es')}`;
    }
    if (lang === 'en') {
      if (n < 20) return EN_ONES[n];
      if (n < 100) {
        const t = Math.floor(n / 10), u = n % 10;
        return u ? `${EN_TENS[t]}-${EN_ONES[u]}` : EN_TENS[t];
      }
      return n === 100 ? 'one hundred' : `one hundred ${numberWords(n - 100, 'en')}`;
    }
    // Catalan (default, IEC D-U-C rule)
    if (n < 20) return CA_ONES[n];
    if (n < 30) return n === 20 ? 'vint' : `vint-i-${CA_ONES[n - 20]}`;
    if (n < 100) {
      const t = Math.floor(n / 10), u = n % 10;
      return u ? `${CA_TENS[t]}-${CA_ONES[u]}` : CA_TENS[t];
    }
    return n === 100 ? 'cent' : `cent ${numberWords(n - 100, 'ca')}`;
  }

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  const doubleWord = (lang) => (lang === 'en' ? 'double' : 'doble');

  // Renders a Level 7 bottle item in the active language so mid-game language switches stay seamless.
  function formatBottleLabel(item, lang) {
    const l = lang === 'es' || lang === 'en' ? lang : 'ca';
    if (item.kind === 'num') {
      const t = String(item.value);
      return { text: t, html: `<span class="b-num">${t}</span>`, isLabel: false, cls: 'is-num' };
    }
    if (item.kind === 'expr') {
      const t = `${item.a} ${item.op} ${item.b}`;
      return { text: t, html: `<span class="b-tag b-expr">${escHtml(t)}</span>`, isLabel: true, cls: 'is-expr' };
    }
    if (item.kind === 'double') {
      const w = doubleWord(l);
      const t = `${w} ${item.n}`;
      return {
        text: t,
        html: `<span class="b-tag b-double"><small>${w}</small><b>${item.n}</b></span>`,
        isLabel: true,
        cls: 'is-double',
      };
    }
    const w = numberWords(item.value, l);
    // Insert <wbr> at natural word/morpheme boundaries so long words wrap cleanly at >=16px on 360px phones.
    let safeHtml = escHtml(w).replace(/-/g, '-<wbr>');
    if (l === 'es') {
      safeHtml = safeHtml.replace(/^(veinti|dieci)(?=\p{L})/u, '$1<wbr>');
    } else if (l === 'en') {
      safeHtml = safeHtml.replace(/(teen|ty)(?=\p{L})/u, '$1<wbr>');
    }
    const longCls = w.length >= 11 ? ' is-long' : '';
    return { text: w, html: `<span class="b-tag b-word${longCls}">${safeHtml}</span>`, isLabel: true, cls: 'is-word' };
  }

  // ---------- Level 7: "El prestatge" (ordering 4 bottles) ----------
  function isSorted(vals, dir) {
    for (let i = 1; i < vals.length; i++) {
      if (dir === 'asc' ? vals[i] <= vals[i - 1] : vals[i] >= vals[i - 1]) return false;
    }
    return true;
  }

  function checkOrder(vals, dir) {
    return Array.isArray(vals) && vals.length === 4 && new Set(vals).size === 4 && isSorted(vals, dir);
  }

  // Shuffle so the initial shelf is NEVER already solved and at least 2 bottles are out of place.
  function scrambleItems(items, dir) {
    const target = items.slice().sort((a, b) => (dir === 'asc' ? a.value - b.value : b.value - a.value));
    const targetVals = target.map((x) => x.value);
    for (let tries = 0; tries < 40; tries++) {
      const cand = shuffle(items);
      const vals = cand.map((x) => x.value);
      if (isSorted(vals, dir)) continue;
      const moved = vals.filter((v, i) => v !== targetVals[i]).length;
      if (moved >= 2) return cand;
    }
    // Deterministic fallback: rotate by 1 and swap last two (never sorted for 4 distinct items)
    return [target[1], target[3], target[0], target[2]];
  }

  // Turn a numeric value into a snappy mental expression for a 7-8 year old.
  function makeMentalItem(value, allowDouble) {
    const options = [];
    if (allowDouble && value % 2 === 0 && value >= 14 && value <= 70) {
      options.push({ kind: 'double', n: value / 2, value });
    }
    const tens = Math.floor(value / 10) * 10;
    const ones = value % 10;
    if (tens >= 10 && ones >= 1 && ones <= 9) {
      options.push({ kind: 'expr', a: tens, op: '+', b: ones, value });
      const nextTen = tens + 10;
      const diff = nextTen - value;
      if (diff >= 1 && diff <= 9) {
        options.push({ kind: 'expr', a: nextTen, op: '−', b: diff, value });
      }
    } else if (value >= 20 && ones === 0) {
      const d = pick([2, 3, 4, 5]);
      options.push({ kind: 'expr', a: value - d, op: '+', b: d, value });
      options.push({ kind: 'expr', a: value + d, op: '−', b: d, value });
    }
    if (value >= 101 && value <= 115) {
      options.push({ kind: 'expr', a: 100, op: '+', b: value - 100, value });
    }
    if (value >= 91 && value <= 99) {
      options.push({ kind: 'expr', a: 100, op: '−', b: 100 - value, value });
    }
    return options.length ? pick(options) : { kind: 'num', value };
  }

  function reversedDigitSet() {
    const a = rand(1, 7);
    const b = rand(a + 1, 9);
    const core = [10 * a + b, 10 * b + a];
    const extras = shuffle([10 * a + a, 10 * b, 10 * b + b, 10 * a, 10 * a + b - 1, 10 * b + a - 1])
      .filter((n, i, all) => n >= 10 && n <= 99 && !core.includes(n) && all.indexOf(n) === i);
    return core.concat(extras.slice(0, 2));
  }

  function acrossTenSet() {
    const t = rand(2, 9) * 10;
    // Always include t-1 and either t or t+1 so the set genuinely crosses the decade boundary.
    const pool = [t - 2, t - 1, t, t + 1, t + 2].filter((n) => n >= 10 && n <= 99);
    const must = [t - 1, Math.random() < 0.5 ? t : t + 1].filter((n) => pool.includes(n));
    const rest = shuffle(pool.filter((n) => !must.includes(n)));
    return must.concat(rest.slice(0, 4 - must.length));
  }

  function nearHundredSet() {
    const mode = pick(['zeroTrap', 'tightCross', 'decadeCross']);
    let set;
    if (mode === 'zeroTrap') {
      const templates = [
        [89, 98, 101, 110],
        [90, 99, 100, 109],
        [88, 98, 108, 118],
        [91, 99, 101, 119],
        [89, 99, 109, 110],
        [87, 97, 107, 110],
        [92, 98, 102, 120],
        [85, 95, 105, 115],
        [93, 99, 103, 113],
        [86, 96, 106, 116],
        [94, 99, 104, 114],
        [89, 100, 101, 111],
      ];
      set = pick(templates).slice();
    } else if (mode === 'tightCross') {
      const below = shuffle([96, 97, 98, 99]).slice(0, 2);
      const above = shuffle([100, 101, 102, 103, 104]).slice(0, 2);
      // Guarantee at least one strictly > 100
      if (Math.max(...above) <= 100) above[1] = 101;
      set = below.concat(above);
    } else {
      const u = rand(1, 9);
      const candidates = [80 + u, 90 + u, 100 + u, 110 + u, 100, 99, 101, 110];
      const below = shuffle(candidates.filter((n) => n < 100)).filter((n, i, a) => a.indexOf(n) === i).slice(0, 2);
      const above = shuffle(candidates.filter((n) => n > 100)).filter((n, i, a) => a.indexOf(n) === i).slice(0, 2);
      set = below.concat(above);
    }
    return set;
  }

  function makeOrderShelf(shelfIdx, opts) {
    const o = opts || {};
    const idx = Math.max(0, Math.min(SHELF_ROUND - 1, shelfIdx || 0));
    const dir = o.dir === 'asc' || o.dir === 'desc'
      ? o.dir
      : (idx < 2 ? 'asc' : (Math.random() < 0.45 ? 'desc' : 'asc'));

    let vals;
    let trap;
    let items;

    if (idx === 0) {
      trap = Math.random() < 0.55 ? 'reversed' : 'acrossTen';
      vals = trap === 'reversed' ? reversedDigitSet() : acrossTenSet();
      items = vals.map((value) => ({ kind: 'num', value }));
    } else if (idx === 1) {
      trap = o.prevTrap === 'reversed' ? 'acrossTen' : (o.prevTrap === 'acrossTen' ? 'reversed' : pick(['reversed', 'acrossTen']));
      vals = trap === 'reversed' ? reversedDigitSet() : acrossTenSet();
      items = vals.map((value) => ({ kind: 'num', value }));
    } else if (idx === 2) {
      // Small sums / doubles mixed in a tight cluster so mental maths is genuinely needed
      trap = 'mental';
      const base = Math.random() < 0.5 ? acrossTenSet() : (() => {
        const start = rand(22, 66);
        const offsets = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
        return offsets.map((d) => start + d);
      })();
      vals = base;
      const exprSlots = shuffle([0, 1, 2, 3]).slice(0, 2);
      let usedDouble = false;
      items = vals.map((value, i) => {
        if (!exprSlots.includes(i)) return { kind: 'num', value };
        const it = makeMentalItem(value, !usedDouble);
        if (it.kind === 'double') usedDouble = true;
        return it;
      });
    } else if (idx === 3) {
      // Numbers written as words (plus optional small sum) on a tricky set
      trap = 'words';
      vals = Math.random() < 0.5 ? reversedDigitSet() : acrossTenSet();
      const order = shuffle([0, 1, 2, 3]);
      const wordSlots = order.slice(0, 2);
      const exprSlot = Math.random() < 0.5 ? order[2] : -1;
      items = vals.map((value, i) => {
        if (wordSlots.includes(i)) return { kind: 'word', value };
        if (i === exprSlot) return makeMentalItem(value, true);
        return { kind: 'num', value };
      });
    } else {
      // Finale shelf: three-digit numbers near 100 (always crossing 100!)
      trap = 'hundred';
      vals = nearHundredSet();
      const mix = Math.random();
      if (mix < 0.45) {
        items = vals.map((value) => ({ kind: 'num', value }));
      } else if (mix < 0.78) {
        // 1 quick near-100 mental expression
        const pickIdx = rand(0, 3);
        items = vals.map((value, i) => (i === pickIdx ? makeMentalItem(value, false) : { kind: 'num', value }));
      } else {
        // 1 word near 100
        const pickIdx = rand(0, 3);
        items = vals.map((value, i) => (i === pickIdx ? { kind: 'word', value } : { kind: 'num', value }));
      }
    }

    // Safety invariant: strictly 4 unique values
    if (new Set(items.map((x) => x.value)).size !== 4) {
      return makeOrderShelf(idx, o);
    }

    const scrambled = scrambleItems(items, dir).map((it, i) => ({ ...it, id: `b${i}` }));
    const sortedValues = scrambled.map((x) => x.value).sort((a, b) => (dir === 'asc' ? a - b : b - a));
    return {
      kind: 'order',
      shelfIdx: idx,
      trap,
      dir,
      items: scrambled,
      sortedValues,
      key: `ord:${idx}:${dir}:${sortedValues.join(',')}`,
    };
  }

  function makeOrderRound(weak = []) {
    // Guarantee shelves 0-1 are 'asc' and at least one of shelves 2-4 is 'desc'
    const dirs = ['asc', 'asc', 'asc', 'asc', 'asc'];
    const descCount = Math.random() < 0.55 ? 1 : 2;
    const descIndices = shuffle([2, 3, 4]).slice(0, descCount);
    descIndices.forEach((i) => { dirs[i] = 'desc'; });

    // The two opening traps already recur every time. For a missed later
    // shelf, bring the same skill back in the same direction with new values.
    const traps = ['mental', 'words', 'hundred'];
    for (const key of weak) {
      const [, trap, dir] = key.split(':');
      if (!key.startsWith('7:') || !traps.includes(trap) || !dirs.includes(dir)) continue;
      const at = traps.indexOf(trap) + 2;
      const other = dirs.indexOf(dir, 2);
      [dirs[at], dirs[other]] = [dirs[other], dirs[at]];
      break;
    }
    const round = [];
    const seen = new Set();
    let prevTrap = null;
    for (let i = 0; i < SHELF_ROUND; i++) {
      let shelf;
      for (let t = 0; t < 25; t++) {
        shelf = makeOrderShelf(i, { dir: dirs[i], prevTrap });
        if (!seen.has(shelf.key)) break;
      }
      seen.add(shelf.key);
      prevTrap = shelf.trap;
      round.push(shelf);
    }
    return round;
  }

  // ---------- Level 8: "La sèrie trencada" (6-slot series with 2 gaps, 5-6 rack bottles) ----------
  function verifySeriesUnique(puzzle) {
    if (!puzzle || !Array.isArray(puzzle.seq) || puzzle.seq.length !== 6) {
      return { ok: false, solutions: 0, reason: 'seq length must be 6' };
    }
    const { seq, gaps, rack, step, dir } = puzzle;
    if (!SERIES_STEPS.includes(step) || (dir !== 1 && dir !== -1)) {
      return { ok: false, solutions: 0, reason: 'invalid step or dir' };
    }
    if (!Array.isArray(gaps) || gaps.length !== 2 || gaps[0] < 0 || gaps[1] > 5 || gaps[0] >= gaps[1]) {
      return { ok: false, solutions: 0, reason: 'invalid gap indices' };
    }
    for (let i = 0; i < 6; i++) {
      if (!Number.isInteger(seq[i]) || seq[i] < 0) return { ok: false, solutions: 0, reason: 'negative or non-integer seq' };
      if (i > 0 && seq[i] - seq[i - 1] !== step * dir) return { ok: false, solutions: 0, reason: 'seq not constant step' };
    }
    if (!Array.isArray(rack) || rack.length < 5 || rack.length > 6) {
      return { ok: false, solutions: 0, reason: 'rack must have 5 or 6 bottles' };
    }
    if (new Set(rack).size !== rack.length) {
      return { ok: false, solutions: 0, reason: 'duplicate values in rack' };
    }
    const visible = new Set(seq.filter((_, i) => i !== gaps[0] && i !== gaps[1]));
    for (const v of rack) {
      if (!Number.isInteger(v) || v < 0) return { ok: false, solutions: 0, reason: 'invalid rack value' };
      if (visible.has(v)) return { ok: false, solutions: 0, reason: `rack value ${v} repeats visible bottle` };
    }
    const [g1, g2] = gaps;
    if (!rack.includes(seq[g1]) || !rack.includes(seq[g2])) {
      return { ok: false, solutions: 0, reason: 'answer missing from rack' };
    }

    // Brute-force every ordered pair of distinct rack bottles in (g1, g2) and check for ANY arithmetic progression
    let solutions = 0;
    let matchedTrue = false;
    for (let i = 0; i < rack.length; i++) {
      for (let j = 0; j < rack.length; j++) {
        if (i === j) continue;
        const cand = seq.slice();
        cand[g1] = rack[i];
        cand[g2] = rack[j];
        const d = cand[1] - cand[0];
        if (d === 0) continue;
        let isAP = true;
        for (let k = 2; k < 6; k++) {
          if (cand[k] - cand[k - 1] !== d) { isAP = false; break; }
        }
        if (isAP) {
          solutions++;
          if (rack[i] === seq[g1] && rack[j] === seq[g2]) matchedTrue = true;
        }
      }
    }
    if (solutions !== 1 || !matchedTrue) {
      return { ok: false, solutions, reason: `expected 1 unique solution, found ${solutions}` };
    }
    return { ok: true, solutions: 1, reason: '' };
  }

  function checkSeries(puzzle, placedByGap) {
    if (!puzzle || !placedByGap) return false;
    const [g1, g2] = puzzle.gaps;
    return placedByGap[g1] === puzzle.seq[g1] && placedByGap[g2] === puzzle.seq[g2];
  }

  function makeSeriesShelf(shelfIdx, opts) {
    const o = opts || {};
    const idx = Math.max(0, Math.min(SHELF_ROUND - 1, shelfIdx || 0));

    for (let attempt = 0; attempt < 60; attempt++) {
      let step, dir, start, rackSize;
      if (idx === 0) {
        step = o.step || pick([2, 5, 10]);
        dir = o.dir || 1;
        rackSize = 5;
      } else if (idx === 1) {
        step = o.step || pick([2, 3, 5, 10]);
        dir = o.dir || -1;
        rackSize = 5;
      } else if (idx === 2) {
        step = o.step || pick([3, 4]);
        dir = o.dir || pick([1, -1]);
        rackSize = 5;
      } else if (idx === 3) {
        step = o.step || pick(SERIES_STEPS);
        dir = o.dir || pick([1, -1]);
        rackSize = 6;
      } else {
        // Shelf 4 (finale): crosses 100!
        step = o.step || pick(SERIES_STEPS);
        dir = o.dir || pick([1, -1]);
        rackSize = 6;
      }

      const span = 5 * step;
      if (idx === 4 || o.crossHundred) {
        if (dir === 1) {
          // start < 100 and start + 5*step > 100
          const lo = Math.max(10, 101 - span);
          const hi = 99;
          start = rand(lo, hi);
        } else {
          // start > 100 and start - 5*step < 100
          const lo = 101;
          const hi = 99 + span;
          start = rand(lo, hi);
        }
      } else if (dir === 1) {
        const maxStart = Math.max(4, 98 - span);
        start = step === 10 && Math.random() < 0.4
          ? rand(1, Math.max(1, Math.floor(maxStart / 10))) * 10
          : rand(2, maxStart);
      } else {
        const minStart = span + 2;
        const maxStart = 99;
        start = step === 10 && Math.random() < 0.4
          ? rand(Math.ceil(minStart / 10), Math.floor(maxStart / 10)) * 10
          : rand(minStart, maxStart);
      }

      const seq = [0, 1, 2, 3, 4, 5].map((i) => start + i * step * dir);
      if (seq.some((n) => n < 0 || n > 160)) continue;
      if ((idx === 4 || o.crossHundred) && !(Math.min(...seq) < 100 && Math.max(...seq) > 100)) continue;

      const gaps = pick(GAP_PAIRS).slice();
      const [g1, g2] = gaps;
      const ans1 = seq[g1], ans2 = seq[g2];
      const visible = new Set(seq.filter((_, i) => i !== g1 && i !== g2));

      // Real-slip distractor pools
      const offByOne = shuffle([ans1 + 1, ans1 - 1, ans2 + 1, ans2 - 1]);
      const wrongStep = [];
      for (const g of gaps) {
        const nbr = g > 0 && !gaps.includes(g - 1) ? g - 1 : (g < 5 && !gaps.includes(g + 1) ? g + 1 : (g > 0 ? g - 1 : g + 1));
        const sign = g > nbr ? dir : -dir;
        for (const s of SERIES_STEPS) {
          if (s !== step) wrongStep.push(seq[nbr] + sign * s);
        }
      }
      const wrongWay = [];
      for (const g of gaps) {
        if (g > 0) wrongWay.push(seq[g - 1] - dir * step);
        if (g < 5) wrongWay.push(seq[g + 1] + dir * step);
      }
      wrongWay.push(seq[0] - dir * step, seq[5] + dir * step, ans1 - 2 * dir * step, ans2 - 2 * dir * step);
      const fallback = shuffle([
        ans1 + 10, ans1 - 10, ans2 + 10, ans2 - 10,
        ans1 + 2, ans1 - 2, ans2 + 2, ans2 - 2,
        ans1 + step, ans1 - step, ans2 + step, ans2 - step,
      ]);

      const chosen = new Set([ans1, ans2]);
      const valid = (v) => Number.isInteger(v) && v >= 0 && v <= 170 && !visible.has(v) && !chosen.has(v);
      const distractors = [];
      const takeFrom = (pool) => {
        for (const v of shuffle(pool)) {
          if (valid(v)) {
            chosen.add(v);
            distractors.push(v);
            return true;
          }
        }
        return false;
      };

      // Pick one of each real-slip category first
      takeFrom(offByOne);
      takeFrom(wrongStep);
      takeFrom(wrongWay);
      // Fill remaining rack slots (up to rackSize - 2 distractors)
      const combined = shuffle([...wrongStep, ...offByOne, ...wrongWay, ...fallback]);
      for (const v of combined) {
        if (distractors.length >= rackSize - 2) break;
        if (valid(v)) {
          chosen.add(v);
          distractors.push(v);
        }
      }
      if (distractors.length < rackSize - 2) continue;

      const rack = shuffle([ans1, ans2, ...distractors]);
      const puzzle = {
        kind: 'series',
        shelfIdx: idx,
        seq,
        gaps,
        step,
        dir,
        rack,
        crossesHundred: Math.min(...seq) < 100 && Math.max(...seq) > 100,
        key: `ser:${seq.join(',')}:${gaps.join('-')}`,
      };
      if (verifySeriesUnique(puzzle).ok) return puzzle;
    }
    throw new Error('Failed to generate unique series puzzle');
  }

  function makeSeriesRound(weak = []) {
    // Guarantee both forward and backward directions across the 5 shelves (at least 2 of each!)
    // Shelf 3 accepts every step. Keep both directions in the round.
    const review = weak.find(k => /^8:(2|3|4|5|10):-?1$/.test(k))?.split(':');
    const dir2 = review ? -Number(review[2]) : pick([1, -1]);
    const dirs = [1, -1, dir2, -dir2, pick([1, -1])];
    const round = [];
    const seen = new Set();
    for (let i = 0; i < SHELF_ROUND; i++) {
      let shelf;
      for (let t = 0; t < 25; t++) {
        shelf = makeSeriesShelf(i, { dir: dirs[i], step: i === 3 && review ? Number(review[1]) : undefined, crossHundred: i === 4 });
        if (!seen.has(shelf.key)) break;
      }
      seen.add(shelf.key);
      round.push(shelf);
    }
    return round;
  }

  window.POTIONS_SHELF = {
    SHELF_ROUND,
    SERIES_STEPS,
    numberWords,
    formatBottleLabel,
    checkOrder,
    makeOrderShelf,
    makeOrderRound,
    verifySeriesUnique,
    checkSeries,
    makeSeriesShelf,
    makeSeriesRound,
  };
})();
