// L'escola dels monstres: the words, the levels, the orders and what she knows (no page needed: scripts/test.mjs runs it as it is).
//
// A monster (saved in mellis.monsters.album as { s: monster, g: 1 golden, id }):
//   { color, eyes: 1–5, arms: 2|4|6, size, pattern?, pcolor?, top?, mouth?, back?,            since the first version
//     feel?, wear?: [ids], can?, cant?, likes?, nolikes? }                                    new: one id each, wear is a list
// An order: { level, need: the same fields, never: { part: id }, tabs: [tab ids], tray: { can: [ids], food: [ids] }, start: monster }
//   (the first round's orders have `rows: { part: [ids] }` instead: every choice on one panel, with no tabs)
//   A field in neither need nor never is free. `start` is the monster as it walks in: it WEARS what `never` forbids.
// A word has a key, 'part:id' ('eyes:3', 'can:climb', 'food:soup'); a pattern's colour is a 'color:' word like any other.
//   mellis.monsters.words { key: times built right }   a colour built right 3 times loses its coloured backing
//   mellis.monsters.weak  { key: times it must still come back }   words she missed or asked the meaning of
// The English is what she reads and hears; ca / es are only the help for one tapped word.
(function () {
  const M = window.Mellis;

  // ---------- Words ----------
  const COLORS = [
    { id: 'green', hex: '#6fd36f', en: 'green', ca: 'verd', es: 'verde' },
    { id: 'purple', hex: '#a86bea', en: 'purple', ca: 'lila', es: 'morado' },
    { id: 'orange', hex: '#ff9f1c', en: 'orange', ca: 'taronja', es: 'naranja' },
    { id: 'blue', hex: '#4aa3ff', en: 'blue', ca: 'blau', es: 'azul' },
    { id: 'pink', hex: '#ff8cc6', en: 'pink', ca: 'rosa', es: 'rosa' },
    { id: 'red', hex: '#ff5a5a', en: 'red', ca: 'vermell', es: 'rojo' },
    { id: 'yellow', hex: '#ffd23f', en: 'yellow', ca: 'groc', es: 'amarillo' },
  ];
  const EYES = [
    { id: 1, en: 'one eye', ca: 'un ull', es: 'un ojo' },
    { id: 2, en: 'two eyes', ca: 'dos ulls', es: 'dos ojos' },
    { id: 3, en: 'three eyes', ca: 'tres ulls', es: 'tres ojos' },
    { id: 4, en: 'four eyes', ca: 'quatre ulls', es: 'cuatro ojos' },
    { id: 5, en: 'five eyes', ca: 'cinc ulls', es: 'cinco ojos' },
  ];
  const ARMS = [
    { id: 2, en: 'two arms', ca: 'dos braços', es: 'dos brazos' },
    { id: 4, en: 'four arms', ca: 'quatre braços', es: 'cuatro brazos' },
    { id: 6, en: 'six arms', ca: 'sis braços', es: 'seis brazos' },
  ];
  // no = the word after "NO" (no "a"), when it is not the same
  const TOPS = [
    { id: 'horns', en: 'horns', ca: 'banyes', es: 'cuernos' },
    { id: 'hat', en: 'a hat', no: 'hat', ca: 'un capell', es: 'un sombrero' },
    { id: 'ears', en: 'big ears', ca: 'orelles grans', es: 'orejas grandes' },
    { id: 'bow', en: 'a bow', no: 'bow', ca: 'un llaç', es: 'un lazo' },
  ];
  const MOUTHS = [
    { id: 'smile', en: 'a big smile', no: 'big smile', ca: 'un gran somriure', es: 'una gran sonrisa' },
    { id: 'teeth', en: 'sharp teeth', ca: 'dents punxegudes', es: 'dientes afilados' },
    { id: 'tongue', en: 'a long tongue', no: 'long tongue', ca: 'una llengua llarga', es: 'una lengua larga' },
  ];
  const BACKS = [
    { id: 'tail', en: 'a tail', no: 'tail', ca: 'una cua', es: 'una cola' },
    { id: 'wings', en: 'wings', ca: 'ales', es: 'alas' },
  ];
  const PATTERNS = [
    { id: 'spots', en: 'spots', ca: 'taques', es: 'manchas' },
    { id: 'stripes', en: 'stripes', ca: 'ratlles', es: 'rayas' },
  ];
  const SIZES = [
    { id: 'small', en: 'small', ca: 'petit', es: 'pequeño' },
    { id: 'normal' },
    { id: 'big', en: 'big', ca: 'gran', es: 'grande' },
  ];
  // Unit 1 · feelings and clothes, Unit 2 · actions (games/puppets/units/), plus fly
  const FEELINGS = [
    { id: 'happy', en: 'happy', ca: 'content', es: 'contento' },
    { id: 'sad', en: 'sad', ca: 'trist', es: 'triste' },
    { id: 'angry', en: 'angry', ca: 'enfadat', es: 'enfadado' },
    { id: 'scared', en: 'scared', ca: 'espantat', es: 'asustado' },
  ];
  const CLOTHES = [
    { id: 'tshirt', en: 'a T-shirt', ca: 'una samarreta', es: 'una camiseta' },
    { id: 'trousers', en: 'trousers', ca: 'uns calçons', es: 'unos pantalones' },
    { id: 'dress', en: 'a dress', ca: 'un vestit', es: 'un vestido' },
    { id: 'scarf', en: 'a scarf', ca: 'una bufanda', es: 'una bufanda' },
    { id: 'gloves', en: 'gloves', ca: 'uns guants', es: 'unos guantes' },
    { id: 'boots', en: 'boots', ca: 'unes botes', es: 'unas botas' },
  ];
  const ACTIONS = [
    { id: 'hop', en: 'hop', ca: 'fer bots', es: 'dar saltitos' },
    { id: 'climb', en: 'climb', ca: 'enfilar-se', es: 'trepar' },
    { id: 'dance', en: 'dance', ca: 'ballar', es: 'bailar' },
    { id: 'catch', en: 'catch', ca: 'agafar la pilota', es: 'atrapar la pelota' },
    { id: 'football', en: 'play football', ca: 'jugar a futbol', es: 'jugar al fútbol' },
    { id: 'bike', en: 'ride a bike', ca: 'anar amb bicicleta', es: 'montar en bici' },
    { id: 'draw', en: 'draw', ca: 'dibuixar', es: 'dibujar' },
    { id: 'read', en: 'read', ca: 'llegir', es: 'leer' },
    { id: 'write', en: 'write', ca: 'escriure', es: 'escribir' },
    { id: 'fly', en: 'fly', ca: 'volar', es: 'volar' },
  ];
  const FOODS = [
    { id: 'apples', en: 'apples', ca: 'les pomes', es: 'las manzanas' },
    { id: 'bananas', en: 'bananas', ca: 'els plàtans', es: 'los plátanos' },
    { id: 'cheese', en: 'cheese', ca: 'el formatge', es: 'el queso' },
    { id: 'milk', en: 'milk', ca: 'la llet', es: 'la leche' },
    { id: 'eggs', en: 'eggs', ca: 'els ous', es: 'los huevos' },
    { id: 'bread', en: 'bread', ca: 'el pa', es: 'el pan' },
    { id: 'soup', en: 'soup', ca: 'la sopa', es: 'la sopa' },
    { id: 'cake', en: 'cake', ca: 'el pastís', es: 'la tarta' },
  ];
  // the small words that turn a sentence round (they can be tapped too, but never "come back": every order has them)
  const SMALL = {
    no: { en: 'NO', ca: 'sense', es: 'sin' },
    can: { en: 'can', ca: 'pot', es: 'puede' },
    cant: { en: "can't", ca: 'no pot', es: 'no puede' },
    likes: { en: 'likes', ca: 'li agrada', es: 'le gusta' },
    nolikes: { en: "doesn't like", ca: 'no li agrada', es: 'no le gusta' },
    wearing: { en: 'wearing', ca: 'du posat', es: 'lleva puesto' },
  };

  const LISTS = { color: COLORS, pattern: PATTERNS, eyes: EYES, arms: ARMS, top: TOPS, mouth: MOUTHS, back: BACKS, size: SIZES, feel: FEELINGS, wear: CLOTHES, can: ACTIONS, food: FOODS };
  const find = (list, id) => LISTS[list].find((o) => o.id === id);
  // fields that hold one id of a list with another name
  const LIST_OF = { cant: 'can', likes: 'food', nolikes: 'food', pcolor: 'color' };
  const keyOf = (field, id) => `${LIST_OF[field] || field}:${id}`;
  const wordOf = (key) => { const [list, id] = key.split(':'); return LISTS[list] && LISTS[list].find((o) => String(o.id) === id); };

  // The tabs of the building panel, in the order they are shown. None = the part can be left out (✖️).
  const TABS = ['color', 'size', 'pattern', 'eyes', 'arms', 'top', 'mouth', 'back', 'wear', 'feel', 'can', 'food'];
  const TAB_INFO = {
    color: { icon: '🎨', name: { ca: 'Color', es: 'Color', en: 'Colour' } }, size: { icon: '📏', name: { ca: 'Mida', es: 'Tamaño', en: 'Size' } },
    pattern: { icon: '🐆', name: { ca: 'Taques i ratlles', es: 'Manchas y rayas', en: 'Spots and stripes' } }, eyes: { icon: '👀', name: { ca: 'Ulls', es: 'Ojos', en: 'Eyes' } },
    arms: { icon: '💪', name: { ca: 'Braços', es: 'Brazos', en: 'Arms' } }, top: { icon: '🎩', name: { ca: 'Al cap', es: 'En la cabeza', en: 'On its head' } },
    mouth: { icon: '👄', name: { ca: 'Boca', es: 'Boca', en: 'Mouth' } }, back: { icon: '🦇', name: { ca: "A l'esquena", es: 'En la espalda', en: 'On its back' } },
    wear: { icon: '👕', name: { ca: 'Roba', es: 'Ropa', en: 'Clothes' } }, feel: { icon: '😊', name: { ca: 'Com se sent', es: 'Cómo se siente', en: 'How it feels' } },
    can: { icon: '🤸', name: { ca: 'Què pot fer', es: 'Qué puede hacer', en: 'What it can do' } }, food: { icon: '🍎', name: { ca: 'Què li agrada', es: 'Qué le gusta', en: 'What it likes' } },
  };
  const NONE = ['pattern', 'top', 'mouth', 'back', 'feel'];
  const DEFAULTS = { arms: 2, size: 'normal' };
  const CLASH = { dress: ['tshirt', 'trousers'], tshirt: ['dress'], trousers: ['dress'] };   // never worn together

  // ---------- Levels: each one adds one new thing, said in a short second sentence ----------
  // parts: how many parts the first sentence names, monster by monster. With its colour, a NO and the second sentence an order
  // never holds more than five things to remember (scripts/test.mjs counts them).
  const LEVELS = {
    1: { parts: [2, 2, 3, 3, 3], tabs: ['color', 'eyes', 'top', 'mouth'], pool: ['eyes', 'top', 'mouth'] },
    2: { parts: [2, 2, 2, 2, 2], tabs: ['color', 'size', 'pattern', 'eyes', 'arms', 'back', 'wear'], pool: ['size', 'pattern', 'eyes', 'arms', 'back'], then: 'wear' },
    3: { parts: [1, 1, 2, 2, 2], tabs: ['color', 'pattern', 'eyes', 'arms', 'top', 'back', 'feel'], pool: ['pattern', 'eyes', 'arms', 'top', 'back'], then: 'feel', no: true },
    4: { parts: [2, 2, 1, 1, 2], tabs: ['color', 'size', 'eyes', 'arms', 'top', 'back', 'can'], pool: ['size', 'eyes', 'arms', 'top', 'back'], then: 'can' },
    5: { parts: [2, 2, 1, 1, 2], tabs: ['color', 'pattern', 'eyes', 'mouth', 'top', 'back', 'food'], pool: ['pattern', 'eyes', 'mouth', 'top', 'back'], then: 'food' },
    6: { parts: [2, 2, 2, 2, 2], pool: ['size', 'pattern', 'eyes', 'arms', 'top', 'mouth', 'back'], then: ['wear', 'feel', 'can', 'food'], listen: true },
  };
  const NEGATABLE = ['top', 'back', 'pattern', 'mouth'];
  const TRAY = 5;       // chips of actions or foods offered at a time
  const TAB_MAX = 7;    // tabs that fit on the smallest phone at 44 px

  // ---------- Orders ----------
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const rand = (n) => Math.floor(Math.random() * n);

  // One value for a field: a word that must come back, most of the time; never the one the last order used.
  function choose(field, { prev = {}, weak = {}, not = [] } = {}) {
    const list = LIST_OF[field] || field;
    let ids = LISTS[list].map((o) => o.id).filter((id) => !not.includes(id));
    if (field === 'arms') ids = [4, 6];
    if (field === 'size') ids = ['small', 'big'];
    const used = [].concat(prev[field] === undefined ? [] : prev[field]);
    const fresh = ids.filter((id) => !used.includes(id));
    if (fresh.length) ids = fresh;
    const back = ids.filter((id) => weak[`${list}:${id}`]);
    return M.pick(back.length && Math.random() < 0.75 ? back : ids);
  }

  // The parts of the first sentence: the ones with a word to bring back go first, most of the time.
  function chooseParts(pool, n, weak) {
    const due = pool.filter((p) => Object.keys(weak).some((k) => k.startsWith(`${p}:`)));
    const first = Math.random() < 0.75 ? M.shuffle(due.slice()).slice(0, 1) : [];
    return first.concat(M.shuffle(pool.filter((p) => !first.includes(p)))).slice(0, n);
  }

  // newOrder(level, step, { prev, weak }): step = 0–4 in the round; the last three ask for a little more than the first two
  function newOrder(level, step = 0, { prev = null, weak = {} } = {}) {
    const L = LEVELS[level], more = step >= 2;
    const last = prev ? prev.need : {};
    let need, never;
    do {
      need = { color: choose('color', { prev: last, weak }) };
      never = {};
      const then = Array.isArray(L.then) ? M.pick(L.then.filter((t) => !prev || t !== prev.then)) : L.then;
      const sayNo = L.no || (!!L.listen && more && Math.random() < 0.5);
      const pool = L.pool.filter((p) => !(then === 'feel' && p === 'mouth'));
      chooseParts(pool, L.parts[step], weak).forEach((p) => {
        need[p] = choose(p, { prev: last, weak });
        if (p === 'pattern') need.pcolor = choose('pcolor', { weak, not: [need.color] });   // two words, one thing to look at
      });
      if (sayNo) {
        const free = pool.filter((p) => NEGATABLE.includes(p) && need[p] === undefined);
        if (free.length) { const p = M.pick(free); never[p] = choose(p, { prev: prev ? prev.never : {}, weak }); }
      }
      if (then === 'wear') {
        const a = choose('wear', { prev: last, weak });
        need.wear = [a];
        if (more && level === 2) need.wear.push(choose('wear', { weak, not: [a].concat(CLASH[a] || []) }));
        need.wear.sort((x, y) => CLOTHES.findIndex((c) => c.id === x) - CLOTHES.findIndex((c) => c.id === y));
      } else if (then === 'feel') need.feel = choose('feel', { prev: last, weak });
      else if (then === 'can' || then === 'food') {
        const [yes, no] = then === 'can' ? ['can', 'cant'] : ['likes', 'nolikes'];
        const both = more && !sayNo, one = Math.random() < 0.5 ? yes : no;
        const avoid = [last[yes], last[no]].filter(Boolean);
        if (both || one === yes) need[yes] = choose(yes, { weak, not: avoid });
        if (both || one === no) need[no] = choose(no, { weak, not: avoid.concat(need[yes] || []) });
      }
      need.then = then;
    } while (prev && textOf({ need, never }) === textOf(prev));
    const then = need.then;
    delete need.then;

    const order = { level, then, need, never, tray: {} };
    // the tabs: always the same ones in a level; in the listening level, the ones it needs among others
    if (L.tabs) order.tabs = L.tabs;
    else {
      const must = new Set(['color', ...tabsOf(need), ...Object.keys(never)]);
      const sockets = ['can', 'food'];
      const rest = TABS.filter((t) => !must.has(t) && !(t === 'mouth' && must.has('feel')) && !(t === 'feel' && must.has('mouth')));
      const others = M.shuffle(rest);
      while (must.size < TAB_MAX && others.length) {
        const t = others.pop();
        if (sockets.includes(t) && sockets.some((x) => must.has(x))) continue;   // one kind of chips at a time
        if ((t === 'feel' && must.has('mouth')) || (t === 'mouth' && must.has('feel'))) continue;
        must.add(t);
      }
      order.tabs = TABS.filter((t) => must.has(t));
    }
    for (const [tab, yes, no] of [['can', 'can', 'cant'], ['food', 'likes', 'nolikes']]) {
      if (!order.tabs.includes(tab)) continue;
      const ids = [need[yes], need[no]].filter(Boolean);
      const others = M.shuffle(LISTS[tab].map((o) => o.id).filter((id) => !ids.includes(id)));
      order.tray[tab] = M.shuffle(ids.concat(others).slice(0, TRAY));
    }
    order.start = startOf(order);
    return order;
  }

  // The first round (?go=1): a pupil, and then a friend for it. Words any 7-year-old knows, and three things to choose from in each row.
  const FIRST = [
    { color: ['green', 'blue', 'pink'], eyes: [1, 3] },
    { color: ['orange', 'purple', 'yellow'], top: ['hat', 'ears'], can: ['dance', 'fly'] },
  ];
  const FIRST_ROWS = { eyes: [1, 2, 3], top: ['hat', 'ears', 'horns'], can: ['dance', 'fly', 'football'] };
  // prev: the last order of all, so a new start never asks for the same again
  function firstOrder(step, prev) {
    const need = {}, rows = {}, not = prev ? prev.need : {};
    Object.entries(FIRST[step]).forEach(([p, ids]) => {
      need[p] = M.pick(ids.filter((id) => id !== not[p]));
      rows[p] = p === 'color' ? M.shuffle([need[p], ...M.shuffle(FIRST.flatMap((f) => f.color).filter((id) => id !== need[p])).slice(0, 2)])
        : p === 'eyes' ? FIRST_ROWS[p] : M.shuffle(FIRST_ROWS[p].slice());
    });
    return { level: 0, need, never: {}, rows, tabs: Object.keys(rows), tray: rows.can ? { can: rows.can } : {}, start: { ...DEFAULTS } };
  }

  // The monster as it walks in. "NO horns" means something only if it has them on: it arrives wearing every forbidden part, and
  // one more that may stay (one the order asks for, or one it says nothing about), so taking everything off is not the answer.
  function startOf({ need, never, tabs }) {
    const s = { ...DEFAULTS };
    const no = Object.keys(never);
    if (!no.length) return s;
    no.forEach((p) => { s[p] = never[p]; });
    const may = NEGATABLE.filter((p) => tabs.includes(p) && !no.includes(p));
    if (may.length) {
      const asked = may.filter((p) => need[p] !== undefined);
      const p = M.pick(asked.length && Math.random() < 0.6 ? asked : may);
      s[p] = need[p] !== undefined ? need[p] : M.pick(LISTS[p]).id;
      if (p === 'pattern' && need.pcolor) s.pcolor = need.pcolor;
    }
    if (s.pattern && !s.pcolor) s.pcolor = M.pick(COLORS.filter((c) => c.id !== need.color)).id;
    return s;
  }

  const TAB_OF = { pcolor: 'pattern', cant: 'can', likes: 'food', nolikes: 'food' };
  function tabsOf(need) { return [...new Set(Object.keys(need).map((f) => TAB_OF[f] || f))]; }

  // ---------- Marking ----------
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  // The words she got wrong, as { field, tab, key }
  function wrongWords({ need, never }, s) {
    const bad = [];
    const add = (field, id) => bad.push({ field, tab: TAB_OF[field] || field, key: keyOf(field, id) });
    Object.keys(need).forEach((f) => {
      if (f === 'wear') {
        const on = s.wear || [];
        if (sameSet(on, need.wear)) return;
        const missing = need.wear.filter((id) => !on.includes(id));
        (missing.length ? missing : need.wear).forEach((id) => add('wear', id));
      } else if (s[f] !== need[f] && !(f === 'pcolor' && s.pattern === undefined)) add(f, need[f]);
    });
    Object.keys(never).forEach((f) => { if (s[f] === never[f]) add(f, never[f]); });
    return bad;
  }
  const wrongParts = (order, s) => [...new Set(wrongWords(order, s).map((w) => w.tab))];
  // Every word of an order that can come back
  function keysOf({ need, never }) {
    return [...new Set(Object.keys(need).flatMap((f) => [].concat(need[f]).map((id) => keyOf(f, id)))
      .concat(Object.keys(never || {}).map((f) => keyOf(f, never[f]))))];
  }

  // ---------- What she knows ----------
  const KNOWN = 3, COMES_BACK = 2, WEAK_MAX = 24;
  // A word she missed or asked about comes back in two later orders.
  function missed(weak, key) {
    if (!wordOf(key)) return weak;                       // can, likes, NO: every order has them
    const out = { ...weak, [key]: COMES_BACK };
    const keys = Object.keys(out);
    if (keys.length > WEAK_MAX) delete out[keys.find((k) => k !== key)];
    return out;
  }
  // A finished monster: its words count as built right, except the ones she missed or asked about on the way.
  function learned({ words, weak }, order, helped) {
    const w = { ...words }, k = { ...weak };
    keysOf(order).forEach((key) => {
      if (helped.has(key)) return;
      w[key] = (w[key] || 0) + 1;
      if (k[key] && --k[key] <= 0) delete k[key];
    });
    return { words: w, weak: k };
  }
  const knows = ({ words, weak }, key) => (words[key] || 0) >= KNOWN && !weak[key];

  // ---------- English ----------
  // A sentence is a list of strings and words { key, en, no?, hex? }; `small` words have a key of their own.
  const small = (id) => ({ key: `small:${id}`, en: SMALL[id].en, small: id });
  const word = (field, id, no) => { const w = find(LIST_OF[field] || field, id); return { key: keyOf(field, id), en: (no && w.no) || w.en, hex: w.hex }; };
  function list(items, and) {                            // [[…tokens], …] → a, b and c
    return items.flatMap((it, i) => (i === 0 ? it : [i === items.length - 1 ? ` ${and} ` : ', ', ...it]));
  }
  function first({ need, never }) {
    const bits = ['eyes', 'pattern', 'arms', 'top', 'mouth', 'back'].filter((p) => need[p] !== undefined).map((p) =>
      (p === 'pattern' && need.pcolor ? [word('pcolor', need.pcolor), ' ', word('pattern', need.pattern)] : [word(p, need[p])]));
    const adj = [need.size && need.size !== 'normal' && word('size', need.size), word('color', need.color)].filter(Boolean);
    const out = [/^[aeiou]/.test(adj[0].en) ? 'An ' : 'A ', ...adj.flatMap((a) => [a, ' ']), 'monster'];
    if (bits.length) out.push(' with ', ...list(bits, 'and'));
    const no = Object.keys(never || {});
    if (no.length) out.push(', but ', ...list(no.map((p) => [small('no'), ' ', word(p, never[p], true)]), 'and'));
    return out;
  }
  // The short sentences that follow, by kind: { kind, id, tokens }
  function rest(s) {
    const out = [];
    if (s.feel) out.push({ kind: 'feel', tokens: ["It's ", word('feel', s.feel)] });
    if (s.wear && s.wear.length) out.push({ kind: 'wear', tokens: ["It's ", small('wearing'), ' ', ...list(s.wear.map((id) => [word('wear', id)]), 'and')] });
    [['can', 'cant'], ['likes', 'nolikes']].forEach(([yes, no]) => {
      const a = s[yes] && ['It ', small(yes), ' ', word(yes, s[yes])], b = s[no] && [`${s[yes] ? 'it' : 'It'} `, small(no), ' ', word(no, s[no])];
      if (a || b) out.push({ kind: yes, tokens: [...(a || []), ...(a && b ? [', but '] : []), ...(b || [])] });
    });
    return out;
  }
  // The sentences of an order: [{ kind: 'body' | 'wear' | …, tokens }], each with its own end
  function sentences(order) {
    const all = [{ kind: 'body', tokens: first(order) }, ...rest(order.need)];
    return all.map((x, i) => ({ ...x, tokens: [...x.tokens, i === all.length - 1 ? '!' : '.'] }));
  }
  const plain = (tokens) => tokens.map((t) => (typeof t === 'string' ? t : t.small === 'no' ? 'no' : t.en)).join('');   // voices read "NO" as "number"
  const textOf = (order) => sentences(order).map((x) => plain(x.tokens)).join(' ');
  // One short sentence about one thing: say('can', 'hop') → "It can hop!"
  function say(field, id) {
    const s = field === 'wear' ? { wear: [].concat(id) } : { [field]: id };
    const x = rest(s)[0];
    return x ? `${plain(x.tokens)}!` : '';
  }
  // A finished monster said as an order (old monsters too: they have no feeling, clothes or actions)
  function describe(s) {
    const need = { color: s.color || 'green' };
    ['size', 'eyes', 'arms', 'top', 'mouth', 'back', 'pattern'].forEach((p) => { if (s[p] !== undefined && s[p] !== DEFAULTS[p] && find(p, s[p])) need[p] = s[p]; });
    if (need.pattern) need.pcolor = s.pcolor || s.color;
    if (!['eyes', 'arms', 'top', 'mouth', 'back', 'pattern'].some((p) => need[p] !== undefined)) need.arms = s.arms || 2;
    ['feel', 'wear', 'can', 'cant', 'likes', 'nolikes'].forEach((f) => { if (s[f]) need[f] = s[f]; });
    return textOf({ need, never: {} });
  }

  // ---------- Her monsters: room for about 300, and never one lost without her saying so ----------
  const ALBUM_MAX = 300;
  // add(list, entry) → the new list, or null when there is no room (the page keeps the monster waiting at the door)
  const add = (album, entry) => (album.length >= ALBUM_MAX ? null : [entry, ...album]);

  // ---------- What one monster is and can do: the school's corner on the island uses it (world/corners/monsters.js) ----------
  // Does this monster have the word? has(s, 'top:horns'), has(s, 'wear:boots'), has(s, 'color:green')
  function has(s, key) {
    const [part, raw] = key.split(':'), id = /^\d+$/.test(raw) ? +raw : raw;
    return part === 'wear' ? (s.wear || []).includes(id) : (s[part] === undefined ? DEFAULTS[part] : s[part]) === id;
  }
  // What she plugged in decides; otherwise only wings fly, and every monster can do the rest.
  const able = (s, action) => (s.can === action ? true : s.cant === action ? false : action === 'fly' ? s.back === 'wings' : true);

  window.MonsterSchool = {
    COLORS, LISTS, SMALL, TABS, TAB_INFO, NONE, DEFAULTS, CLASH, LEVELS, NEGATABLE, ALBUM_MAX, KNOWN, COMES_BACK,
    find, wordOf, keyOf, newOrder, firstOrder, startOf, wrongWords, wrongParts, keysOf, missed, learned, knows,
    sentences, plain, textOf, say, describe, add, has, able, clone, rand,
  };
})();
