// Gates are dealt from two independent decks. A missed skill stays in the queue until
// she gets a fresh example right first time, even if she leaves before the next race.
(function () {
  const M = window.Mellis, { shuffle } = M;
  const WEAK = 'mellis.cheetah.weak';
  const L = (ca, es, en) => ({ ca, es, en });
  const GATES = 10;
  const range = (n, start = 1) => Array.from({ length: n }, (_, i) => i + start);
  const pairs = range(9).flatMap(a => range(9).map(b => [a, b]));
  const sums = {
    add: pairs.filter(([a, b]) => a + b <= 10),
    double: range(9, 2).map(a => [a, a]),
    cross: pairs.filter(([a, b]) => a + b > 10 && a !== b),
    minus: range(13, 8).flatMap(a => range(Math.min(a, 9) - 1, 2).map(b => [a, b])),
    missing: pairs.filter(([a, b]) => a > 1 && b > 1),
    near: range(6, 4).flatMap(a => [[a, a + 1], [a + 1, a]]),
    half: range(10).concat(15, 20).map(a => [2 * a]),
    ten: [6, 12, 23, 35, 44, 58, 61, 79].flatMap(a => [[a, 10], [a + 10, -10]]),
    hundred: range(9).map(a => [10 * a, 100 - 10 * a]),
    series: [2, 5, 10].flatMap(b => [b, 2 * b, 3 * b, 4 * b].map(a => [a, b])),
  };
  function numQ(type, [a, b]) {
    const skill = 'num:' + type;
    const sub = type === 'minus' || b < 0;
    if (b < 0) b = -b;
    const missing = type === 'missing' || type === 'hundred';
    const op = sub ? '−' : '+';
    const word = sub ? L('menys', 'menos', 'minus') : L('més', 'más', 'plus');
    const makes = L('fan', 'son', 'is');
    const c = sub ? a - b : a + b;
    let ans = missing ? b : c;
    let show = missing ? `${a} + ? = ${c}` : `${a} ${op} ${b} = ?`;
    let full = `${a} ${op} ${b} = ${c}`;
    const sum = () => `${a} ${M.t(word)} ${b}`;
    let line = missing ? M.t(L(`${a} més quants fan ${c}?`, `¿${a} más cuántos son ${c}?`, `${a} plus what makes ${c}?`)) : null;
    let solution;
    if (type === 'half') {
      ans = a / 2;
      line = M.t(L(`La meitat de ${a}`, `La mitad de ${a}`, `Half of ${a}`));
      show = line + '?';
      full = line + ' = ' + ans;
      solution = line + M.t(L(' és ', ' es ', ' is ')) + ans;
    } else if (type === 'series') {
      ans = a + b * 3;
      const start = [a, a + b, a + b * 2];
      show = start.join(' · ') + ' · ?';
      full = start.concat(ans).join(' · ');
      line = start.join(', ') + '. ' + M.t(L('Quin ve ara?', '¿Cuál sigue?', 'What comes next?'));
      solution = start.concat(ans).join(', ');
    }
    // Put the common slip first. Fill any gaps (a repeated choice, or a negative
    // number at the start of the number line) with counting errors.
    const slips = {
      add: [Math.abs(a - b), Math.max(a, b) + 1],
      cross: [ans - 10, 10, 2 * a],
      near: [2 * a, 2 * b],
      double: [a + 2, a],
      minus: [a + b, ans + 1],
      missing: [c + a, a],
      half: [a * 2, a >= 10 ? Math.floor(a / 10) * 5 : a - 2, a],
      ten: [a + (sub ? -1 : 1), a + (sub ? 10 : -10), a],
      hundred: [ans + 10, ans - 10, a],
      series: shuffle([2, 5, 10].filter(step => step !== b)).map(step => ans - b + step),
    };
    const choices = [...slips[type], ...shuffle([ans - 1, ans + 1, ans + 2])];
    const opts = [...new Set([ans, ...choices.filter(n => n >= 0 && n <= 100)])].slice(0, 3).map(String);
    return { kind: 'num', skill, show, full, opts, answer: opts[0], say: () => line || sum(), fullSay: () => solution || `${sum()} ${M.t(makes)} ${c}` };
  }
  const canHear = word => !M.isMuted() && M.recorded(word, M.lang);
  function words() {
    return Object.entries(window.CHITA_WORDS[M.lang]).flatMap(([family, rows]) => rows.map(row => {
      const [e, ...opts] = row.split(' '), answer = opts[0], say = () => answer.toLowerCase();
      return { kind: 'pic', skill: M.lang + ':' + family, e, opts, answer, full: e + ' ' + answer, say, fullSay: say };
    }));
  }
  function queue() {
    const list = M.store.get(WEAK, []);
    return Array.isArray(list) ? list.filter(x => typeof x?.skill === 'string' && typeof x.value === 'string') : [];
  }
  const value = q => q.show || q.answer;
  function mark(q, right) {
    if (q.tried) return;
    q.tried = true;
    if (right && !q.review) return;
    const list = queue().filter(x => x.skill !== q.skill);
    if (!right) list.push({ skill: q.skill, value: value(q) });
    M.store.set(WEAK, list.slice(-10));
  }
  function makeRace(mode, previous = [], firstVisit = false) {
    const weak = queue().filter(x => !firstVisit || x.skill === 'num:add');
    const reviews = weak.filter(x => x.skill.startsWith('num:') ? mode !== 'abc' && Object.hasOwn(sums, x.skill.slice(4))
      : mode !== 'num' && x.skill.startsWith(M.lang + ':') && Object.hasOwn(window.CHITA_WORDS[M.lang], x.skill.slice(3))).slice(0, 2);
    const used = new Set([...previous.map(value), ...weak.map(x => x.value)]);
    const deck = firstVisit ? [] : shuffle(words());
    const types = firstVisit ? Array(5).fill('add') : ['add', ...shuffle(['double', 'near', 'ten', 'half']), ...shuffle(['missing', 'cross', 'minus', 'series', 'hundred'])];
    if (mode === 'mix') types.splice(0, types.length, 'add', ...shuffle(types.slice(1)).slice(0, 4));
    let letters = 0;
    const seen = new Set();
    return Array.from({ length: firstVisit ? types.length : GATES }, (_, i) => {
      const num = mode === 'num' || (mode === 'mix' && i % 2 === 0);
      const review = reviews.find(x => x.skill.startsWith('num:') === num);
      let q;
      if (num) {
        const type = review ? review.skill.slice(4) : types[0];
        const at = types.indexOf(type);
        if (at >= 0) types.splice(at, 1);
        for (const pair of shuffle(sums[type].slice())) {
          const candidate = numQ(type, pair);
          if (candidate.show === review?.value) continue;
          q = candidate;
          if (!used.has(q.show)) break;
        }
      } else {
        const pool = deck.filter(x => !review || (x.skill === review.skill && x.answer !== review.value));
        q = pool.find(x => !used.has(x.answer)) || pool[0];
        deck.splice(deck.indexOf(q), 1);
        if (++letters % 2 === 0 && canHear(q.say())) q.kind = 'heard';
      }
      if (review) {
        reviews.splice(reviews.indexOf(review), 1);
        q.review = true;
      }
      used.add(value(q));
      q.key = 'q' + i;
      const kind = num ? q.skill : q.kind;
      q.intro = !seen.has(kind);
      seen.add(kind);
      return q;
    });
  }
  // Seconds of road at the current pace. The gate moves for this entire interval.
  function seconds(q, pace) {
    const extra = (q.intro ? .7 : 0) + (q.review ? 1 : 0) +
      (q.skill === 'num:series' ? 1.4 : 0) +
      (q.kind !== 'num' && q.opts.some(o => o.length >= 7) ? 1.2 : 0);
    return Math.min(9, 68 / pace + extra);
  }
  window.CHITA_QUIZ = { GATES, seconds, makeRace, canHear, mark, sums, numQ };
})();
