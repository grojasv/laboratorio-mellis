// El bosc de la Nou: what is hidden in the wood, and how each round is made (no page needed: scripts/test.mjs runs it as it is).
//
// A pair is { a: face, b: face, keys: [what no other pair on the board may repeat], deck }. A face is what one card shows:
//   { t: 'pic', v }  { t: 'num', v }  { t: 'twice' | 'half', v }  { t: 'clock' | 'time', h, m }  { t: 'coins' | 'price', c }
//   { t: 'word', v }  { t: 'english', v }  { t: 'rhyme', e, w, end }  { t: 'home' | 'place', id }  { t: 'name', id, of }
// Every card has ONE right partner on the board (scripts/test.mjs tries every deck, size and language, the mix too).
// Opposites and rhymes are written for each language on its own; a board keeps the language it was dealt in.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const mixed = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const num = (v) => ({ t: 'num', v: String(v) });

  // ---------- Pictures and words ----------
  const CLASSIC = ['🦊', '🦉', '🐿️', '🦔', '🐞', '🦋', '🐌', '🐸', '🐝', '🦆', '🍄', '🌻', '🌈', '⭐', '🌙', '🎈', '🚲', '🪁', '🎨', '⚽', '🧸', '🪀', '🎺', '🚀'];
  const ENGLISH = [
    ['🍎', 'apple'], ['🐶', 'dog'], ['🐱', 'cat'], ['📖', 'book'], ['✏️', 'pencil'], ['🎒', 'schoolbag'], ['☀️', 'sun'], ['🌧️', 'rain'],
    ['❄️', 'snow'], ['🥛', 'milk'], ['🍞', 'bread'], ['🧀', 'cheese'], ['🐟', 'fish'], ['🐦', 'bird'], ['🌳', 'tree'], ['🌼', 'flower'],
    ['👟', 'shoes'], ['🧦', 'socks'], ['🧢', 'cap'], ['👗', 'dress'], ['🏠', 'house'], ['🪑', 'chair'], ['🥚', 'egg'], ['🍌', 'banana'],
  ];
  // word, its opposite, and the two pictures that act them out once they are found; two pairs that a child could cross
  // (tall with small, sad with laugh) carry the same last word and never share a board
  const OPPOSITES = {
    ca: [
      ['gran', 'petit', '🐘', '🐜', 'size'], ['alt', 'baix', '🦒', '🐢', 'size'], ['nou', 'vell', '🎁', '🏚️'], ['net', 'brut', '🧼', '🐷'], ['ple', 'buit', '🧺', '🕳️'],
      ['fred', 'calent', '🧊', '🔥', 'warm'], ['dia', 'nit', '☀️', '🌙'], ['ràpid', 'lent', '🐆', '🐌'], ['content', 'trist', '😄', '😢', 'mood'], ['llarg', 'curt', '🐍', '🐛', 'size'],
      ['dins', 'fora', '🏠', '🌳', 'way'], ['molt', 'poc', '🍒', '🫒'], ['sec', 'banyat', '🌵', '☔'], ['riure', 'plorar', '😂', '😭', 'mood'], ['entrar', 'sortir', '🚪', '🏃‍♀️', 'way'],
      ['davant', 'darrere', '🐥', '🐔'], ['blanc', 'negre', '🐑', '🐈‍⬛'], ['estiu', 'hivern', '🏖️', '⛄', 'warm'], ['comprar', 'vendre', '🛒', '🏪'], ['adormit', 'despert', '😴', '👀'],
      ['guanyar', 'perdre', '🏆', '🙈'], ['fort', 'fluix', '💪', '🪶'],
    ],
    es: [
      ['grande', 'pequeño', '🐘', '🐜', 'size'], ['alto', 'bajo', '🦒', '🐢', 'size'], ['nuevo', 'viejo', '🎁', '🏚️'], ['limpio', 'sucio', '🧼', '🐷'], ['lleno', 'vacío', '🧺', '🕳️'],
      ['frío', 'caliente', '🧊', '🔥', 'warm'], ['día', 'noche', '☀️', '🌙'], ['rápido', 'lento', '🐆', '🐌'], ['contento', 'triste', '😄', '😢', 'mood'], ['largo', 'corto', '🐍', '🐛', 'size'],
      ['dentro', 'fuera', '🏠', '🌳', 'way'], ['mucho', 'poco', '🍒', '🫒'], ['seco', 'mojado', '🌵', '☔'], ['reír', 'llorar', '😂', '😭', 'mood'], ['entrar', 'salir', '🚪', '🏃‍♀️', 'way'],
      ['delante', 'detrás', '🐥', '🐔'], ['blanco', 'negro', '🐑', '🐈‍⬛'], ['verano', 'invierno', '🏖️', '⛄', 'warm'], ['comprar', 'vender', '🛒', '🏪'], ['dormido', 'despierto', '😴', '👀'],
      ['ganar', 'perder', '🏆', '🙈'], ['fuerte', 'débil', '💪', '🪶'],
    ],
    en: [
      ['big', 'small', '🐘', '🐜', 'size'], ['tall', 'short', '🦒', '🐢', 'size'], ['new', 'old', '🎁', '🏚️'], ['clean', 'dirty', '🧼', '🐷'], ['full', 'empty', '🧺', '🕳️'],
      ['hot', 'cold', '🔥', '🧊', 'warm'], ['day', 'night', '☀️', '🌙'], ['fast', 'slow', '🐆', '🐌'], ['happy', 'sad', '😄', '😢', 'mood'], ['in', 'out', '🏠', '🌳'],
      ['wet', 'dry', '☔', '🌵'], ['laugh', 'cry', '😂', '😭', 'mood'], ['up', 'down', '🚀', '🪂'], ['black', 'white', '🐈‍⬛', '🐑'], ['summer', 'winter', '🏖️', '⛄', 'warm'],
      ['buy', 'sell', '🛒', '🏪'], ['asleep', 'awake', '😴', '👀'], ['win', 'lose', '🏆', '🙈'], ['strong', 'weak', '💪', '🪶'], ['push', 'pull', '🚜', '🪝'],
      ['first', 'last', '🥇', '🐢'], ['left', 'right', '👈', '👉'],
    ],
  };
  // the letters that rhyme, then the two things: no two pairs of a language share an ending
  const RHYMES = {
    ca: [
      ['ó', '🦁 lleó', '✈️ avió'], ['í', '🐭 ratolí', '🎻 violí'], ['ota', '🐸 granota', '⚽ pilota'], ['oma', '🍎 poma', '🪶 ploma'], ['ol', '🦉 mussol', '🐌 caragol'],
      ['era', '🍒 cirera', '🧹 granera'], ['iga', '🐜 formiga', '🌾 espiga'], ['all', '🐴 cavall', '🐓 gall'], ['ella', '🐝 abella', '🐑 ovella'], ['ena', '⛓️ cadena', '🧜‍♀️ sirena'],
      ['uga', '🐢 tortuga', '🥬 lletuga'], ['au', '🔑 clau', '🔵 blau'], ['oc', '🔥 foc', '🎲 joc'], ['el', '🧊 gel', '🍯 mel'], ['it', '🛏️ llit', '☝️ dit'],
    ],
    es: [
      ['ón', '🦁 león', '🚚 camión'], ['ato', '🐱 gato', '🦆 pato'], ['una', '🌙 luna', '🫒 aceituna'], ['eja', '🐝 abeja', '🐑 oveja'], ['eso', '🧀 queso', '💋 beso'],
      ['ave', '🔑 llave', '🚀 nave'], ['or', '🌸 flor', '🥁 tambor'], ['ol', '☀️ sol', '🐌 caracol'], ['ena', '🐋 ballena', '🧜‍♀️ sirena'], ['ano', '✋ mano', '🐛 gusano'],
      ['ana', '🐸 rana', '🍎 manzana'], ['ella', '⭐ estrella', '🍾 botella'], ['ejo', '🐰 conejo', '🪞 espejo'], ['uga', '🐢 tortuga', '🥬 lechuga'], ['ama', '🛏️ cama', '🦙 llama'],
      ['era', '🍐 pera', '🚩 bandera'], ['esa', '🍓 fresa', '👸 princesa'],
    ],
    // English rhymes by ear, so the shared sound is said here: spelling is not always the same
    en: [
      ['at', '🐱 cat', '🎩 hat'], ['og', '🐶 dog', '🐸 frog'], ['ee', '🐝 bee', '🌳 tree'], ['oon', '🌙 moon', '🥄 spoon'], ['ar', '⭐ star', '🚗 car'],
      ['ake', '🐍 snake', '🍰 cake'], ['ouse', '🐭 mouse', '🏠 house'], ['ear', '🐻 bear', '🍐 pear'], ['ing', '🤴 king', '💍 ring'], ['ox', '🦊 fox', '📦 box'],
      ['oat', '🐐 goat', '⛵ boat'], ['ose', '👃 nose', '🌹 rose'], ['ock', '🧦 sock', '⏰ clock'], ['ed', '🛏️ bed', '🔴 red'], ['eg', '🥚 egg', '🦵 leg'],
      ['ain', '🚂 train', '🌧️ rain'], ['all', '🏐 ball', '🧱 wall'],
    ],
  };
  // An animal and the home that is only its own (nobody here shares a home; the drawings are in memory-art.js)
  const HOMES = [
    ['hive', '🐝', L('el rusc', 'la colmena', 'the hive')], ['nest', '🐦', L('el niu', 'el nido', 'the nest')], ['web', '🕷️', L('la teranyina', 'la telaraña', 'the web')],
    ['kennel', '🐶', L('la caseta', 'la caseta', 'the kennel')], ['anthill', '🐜', L('el formiguer', 'el hormiguero', 'the anthill')], ['henhouse', '🐔', L('el galliner', 'el gallinero', 'the henhouse')],
    ['stable', '🐴', L("l'estable", 'el establo', 'the stable')], ['sty', '🐷', L('la soll', 'la pocilga', 'the pigsty')], ['cave', '🦇', L('la cova', 'la cueva', 'the cave')],
    ['bowl', '🐠', L('la peixera', 'la pecera', 'the fish tank')], ['burrow', '🐰', L('el cau', 'la madriguera', 'the burrow')], ['shell', '🐌', L('la closca', 'la concha', 'the shell')],
  ].map(([id, e, name]) => ({ id, e, name }));
  const PLACES = [
    ['siurell', L('el siurell', 'el siurell', 'the siurell')], ['ensaimada', L("l'ensaïmada", 'la ensaimada', 'the ensaimada')], ['xeremies', L('les xeremies', 'las xeremies', 'the xeremies')],
    ['mill', L('el molí', 'el molino', 'the windmill')], ['talaiot', L('el talaiot', 'el talayot', 'the talaiot')], ['seu', L('la Seu', 'la catedral', 'the cathedral')],
    ['dimoni', L('el dimoni', 'el dimoni', 'the dimoni')], ['sobrassada', L('la sobrassada', 'la sobrasada', 'the sobrassada')], ['llaut', L('el llaüt', 'el llaüt', 'the fishing boat')],
    ['almond', L("l'ametller", 'el almendro', 'the almond tree')], ['train', L('el tren de Sóller', 'el tren de Sóller', 'the Sóller train')], ['panada', L('la panada', 'la panada', 'the panada')],
  ].map(([id, name]) => ({ id, name }));
  const homeOf = (id) => HOMES.find((h) => h.id === id), placeOf = (id) => PLACES.find((p) => p.id === id);

  // ---------- Money (as in the market; amounts in cents) ----------
  const AMOUNTS = [30, 60, 70, 80, 120, 150, 170, 250, 300, 400, 600, 700, 900, 1200, 1500, 2500, 3500];
  function coinsOf(cents) {
    const out = [];
    [2000, 1000, 500, 200, 100, 50, 20, 10].forEach((v) => { while (cents >= v) { out.push(v); cents -= v; } });
    return out;
  }

  // ---------- Decks ----------
  const FRIENDS = [[1, 9], [2, 8], [3, 7], [4, 6], [5, 5], [10, 90], [20, 80], [30, 70], [40, 60], [50, 50]];
  const same = (e) => ({ a: { t: 'pic', v: e }, b: { t: 'pic', v: e }, keys: [e] });
  const thing = (end, s) => { const [e, w] = s.split(' '); return { t: 'rhyme', e, w, end }; };
  const DECKS = [
    {
      id: 'classic', icon: '🌰', color: '#a85a28', name: L('Iguals', 'Iguales', 'Same'),
      task: L('Troba els dibuixos iguals!', '¡Encuentra los dibujos iguales!', 'Find the two pictures that are the same!'),
      pool: () => CLASSIC.map(same),
    },
    {
      id: 'opposites', icon: '🌗', color: '#4a5fc1', name: L('Contraris', 'Contrarios', 'Opposites'),
      task: L('Troba les paraules contràries!', '¡Encuentra las palabras contrarias!', 'Find the opposite words!'),
      pool: (lang) => OPPOSITES[lang].map(([a, b, ea, eb, near]) => ({ a: { t: 'word', v: a, e: ea }, b: { t: 'word', v: b, e: eb }, keys: [a, b, ...(near ? ['~' + near] : [])] })),
    },
    {
      id: 'rhymes', icon: '🎵', color: '#b5418f', name: L('Rimes', 'Rimas', 'Rhymes'),
      task: L('Troba les paraules que rimen!', '¡Encuentra las palabras que riman!', 'Find the words that rhyme!'),
      pool: (lang) => RHYMES[lang].map(([end, a, b]) => ({ a: thing(end, a), b: thing(end, b), keys: [a.split(' ')[0], b.split(' ')[0]] })),
    },
    {
      id: 'homes', icon: '🏡', color: '#257f42', name: L('Cases', 'Casas', 'Homes'),
      task: L('On viu cada animal?', '¿Dónde vive cada animal?', 'Where does each animal live?'),
      pool: () => HOMES.map((h) => ({ a: { t: 'pic', v: h.e }, b: { t: 'home', id: h.id }, keys: [h.e] })),
    },
    {
      id: 'mallorca', icon: '🏝️', color: '#0b7b8c', name: L('Mallorca', 'Mallorca', 'Mallorca'),
      task: L('Uneix cada cosa de Mallorca amb el seu nom!', '¡Une cada cosa de Mallorca con su nombre!', 'Match each thing from Mallorca with its name!'),
      pool: () => PLACES.map((p) => ({ a: { t: 'place', id: p.id }, b: { t: 'name', id: p.id }, keys: [p.id] })),
    },
    {
      id: 'english', icon: '🇬🇧', color: '#d0312d', name: L('English', 'English', 'English'),
      task: L('Uneix el dibuix amb la paraula en anglès!', '¡Une el dibujo con la palabra en inglés!', 'Match the picture with its word!'),
      pool: () => ENGLISH.map(([e, w]) => ({ a: { t: 'pic', v: e }, b: { t: 'english', v: w }, keys: [e] })),
    },
    {
      id: 'sums', icon: '➕', color: '#b05c00', name: L('Sumes i restes', 'Sumas y restas', 'Sums'),
      task: L('Uneix cada operació amb el resultat!', '¡Une cada operación con su resultado!', 'Match each sum with its answer!'),
      pool: () => range(5, 20).map((r) => {
        let q;
        if (r <= 14 && Math.random() < 0.4) { const b = rand(2, Math.min(9, 20 - r)); q = `${r + b} − ${b}`; } else { const a = rand(2, r - 2); q = `${a} + ${r - a}`; }
        return { a: num(q), b: num(r), keys: ['n' + r] };
      }),
    },
    {
      id: 'friends', icon: '🔟', color: '#0e7a70', name: L('Amics del 10', 'Amigos del 10', 'Friends of 10'),
      task: L('Troba les parelles que fan 10 o 100!', '¡Encuentra las parejas que suman diez o cien!', 'Find the pairs that make 10 or 100!'),
      pool: () => FRIENDS.map(([a, b]) => ({ a: num(a), b: num(b), keys: ['n' + a, 'n' + b] })),
    },
    {
      id: 'doubles', icon: '🪞', color: '#8a4fd3', name: L('Dobles i meitats', 'Dobles y mitades', 'Doubles and halves'),
      task: L('Uneix cada doble i cada meitat amb el seu número!', '¡Une cada doble y cada mitad con su número!', 'Match each double and each half with its number!'),
      pool: () => [
        ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 50].map((v) => ({ a: { t: 'twice', v }, b: num(v * 2), keys: ['n' + v * 2] })),
        ...[4, 6, 8, 10, 12, 14, 16, 18, 20, 40, 60, 100].map((v) => ({ a: { t: 'half', v }, b: num(v / 2), keys: ['n' + v / 2] })),
      ],
    },
    {
      id: 'tables', icon: '✖️', color: '#c2366b', name: L('Taules del 2, del 5 i del 10', 'Tablas del 2, del 5 y del 10', 'Tables 2, 5, 10'),
      task: L('Uneix cada multiplicació amb el resultat!', '¡Une cada multiplicación con su resultado!', 'Match each multiplication with its answer!'),
      pool: () => [2, 5, 10].flatMap((t) => range(2, 10).map((k) => ({ a: num(`${t} × ${k}`), b: num(t * k), keys: ['n' + t * k] }))),
    },
    {
      id: 'clock', icon: '🕰️', color: '#2b6fd4', name: L('Rellotges', 'Relojes', 'Clocks'),
      task: L('Uneix cada rellotge amb la seva hora!', '¡Une cada reloj con su hora!', 'Match each clock with its time!'),
      pool: () => range(0, 47).map((k) => { const at = { h: Math.floor(k / 4) + 1, m: (k % 4) * 15 }; return { a: { t: 'clock', ...at }, b: { t: 'time', ...at }, keys: ['t' + k] }; }),
    },
    {
      id: 'money', icon: '💶', color: '#24845a', name: L('Doblers', 'Dinero', 'Money'),
      task: L('Uneix les monedes amb el preu!', '¡Une las monedas con el precio!', 'Match the coins with the price!'),
      pool: () => AMOUNTS.map((c) => ({ a: { t: 'coins', c }, b: { t: 'price', c }, keys: ['c' + c] })),
    },
    {
      id: 'mix', icon: '🎲', color: '#4b4b78', name: L('Mescla', 'Mezcla', 'Mix'),
      task: L('Hi ha de tot! Mira el senyal de cada carta.', '¡Hay de todo! Mira la señal de cada carta.', 'A bit of everything! Look at the sign on each card.'),
    },
  ];
  const deckOf = (id) => DECKS.find((d) => d.id === id);

  // n pairs of a deck. The mix takes one pair of n different decks. `used` = what is on the board already.
  function deal(id, n, lang, used = new Set()) {
    if (id === 'mix') {
      const out = [];
      for (const d of mixed(DECKS.filter((x) => x.id !== 'mix'))) if (out.length < n) out.push(...deal(d.id, 1, lang, used));
      return out.map((p) => ({ ...p, a: { ...p.a, badge: deckOf(p.deck).icon }, b: { ...p.b, badge: deckOf(p.deck).icon } }));
    }
    const out = [];
    for (const p of mixed(deckOf(id).pool(lang))) {
      if (out.length === n) break;
      if (p.keys.some((k) => used.has(k))) continue;
      p.keys.forEach((k) => used.add(k));
      out.push({ ...p, deck: id });
    }
    return out;
  }
  // Stars of a board: only the mismatches she could have avoided count (a card she had already seen)
  const boardStars = (slips, pairs) => (slips <= pairs / 2 ? 3 : slips <= pairs ? 2 : 1);
  // As a team: the fox takes one step for each of those, and arrives when the third star goes
  const foxSteps = (pairs) => Math.floor(pairs / 2) + 1;

  // ---------- Doors that sound: pairs she only hears (the noises are in memory-sounds.js) ----------
  const NOISES = { door: '🚪', frog: '🐸', rain: '🌧️', bell: '🔔', train: '🚂', duck: '🦆', clock: '⏰', bee: '🐝', drum: '🥁', owl: '🦉', horse: '🐴', cat: '🐱' };
  const dealNoises = (n) => mixed(Object.keys(NOISES)).slice(0, n).map((id) => ({ a: { t: 'noise', id }, b: { t: 'noise', id }, keys: [id], deck: 'sounds' }));

  // ---------- What's missing? ----------
  // things: the blanket before Pica comes, one per place. then: the blanket after (null = an empty place).
  // gap: the rest stay where they were. mess: they change places too, so no hole gives it away. swap: two change places.
  const HAMPERS = [
    ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🥝', '🍍', '🥕', '🌽', '🥦', '🍆', '🥥'],
    ['🥪', '🧀', '🥖', '🥐', '🥨', '🍪', '🍩', '🧁', '🍰', '🍫', '🍯', '🍕', '🥚', '🥞', '🍿'],
    ['⚽', '🧸', '🎈', '🎲', '🎨', '🥁', '🎺', '🎸', '🚂', '🚗', '🎯', '🧩', '🎻', '🚀', '🛹'],
    ['🧢', '🧣', '🧤', '🧦', '👟', '🎒', '👓', '👑', '💍', '👗', '🥾', '🎀', '☂️', '👖'],
    ['🍄', '🌻', '🌹', '🍁', '🐚', '🌵', '🌰', '🍀', '🐞', '🐌', '🦋', '⭐', '🌈', '🌙'],
    ['✏️', '📏', '✂️', '📖', '🔑', '🔔', '💡', '🔍', '📷', '🧲', '⏰', '🔦', '📌', '🧭'],
  ];
  const BLANKETS = [
    [[5, 1, 'gap'], [6, 1, 'gap'], [6, 2, 'swap'], [7, 1, 'mess'], [7, 2, 'gap']],
    [[6, 1, 'gap'], [7, 1, 'mess'], [7, 2, 'swap'], [8, 2, 'gap'], [8, 1, 'mess']],
    [[7, 1, 'mess'], [8, 2, 'swap'], [8, 2, 'mess'], [9, 2, 'swap'], [9, 2, 'mess']],
  ];
  function blanket([n, k, kind], hamper) {
    const all = mixed(hamper), things = all.slice(0, n), spots = mixed(range(0, n - 1));
    if (kind === 'swap') {
      const [i, j] = spots, then = things.slice();
      [then[i], then[j]] = [then[j], then[i]];
      return { kind, n, k: 2, things, then, right: [things[i], things[j]] };
    }
    const right = spots.slice(0, k).map((i) => things[i]);
    let then = things.map((x) => (right.includes(x) ? null : x));
    // everything moves: no thing where it was (so nobody can read the hole)
    if (kind === 'mess') { const start = then; do { then = mixed(start); } while (then.some((x, i) => x && x === things[i])); }
    // the wrong ones were never on the blanket, and are of the same kind
    return { kind, n, k, things, then, right, options: mixed([...right, ...all.slice(n, n + (k === 1 ? 3 : 4))]) };
  }
  function blanketRound(grow) {
    const hampers = mixed(HAMPERS);
    return BLANKETS[Math.max(0, Math.min(2, grow | 0))].map((b, i) => blanket(b, hampers[i % hampers.length]));
  }
  const solved = (q, chosen) => chosen.length === q.right.length && q.right.every((x) => chosen.includes(x));

  // ---------- The singing path ----------
  // A path is a side (0, 1 or 2) for each row of stones. Its stones sing a song everybody knows, one note each.
  const LANES = 3, MOST = 8;
  const SONGS = ['C C G G A A G F', 'E E F G G F E D', 'C D E C C D E C', 'E E E E E E E G', 'C C C D E D C E', 'E D C D E E E D', 'C C C D E E D E'].map((s) => s.split(' '));
  function newPath(len = MOST) {
    const path = [];
    while (path.length < len) {
      const next = rand(0, LANES - 1), i = path.length;
      if (i > 1 && path[i - 1] === next && path[i - 2] === next) continue;   // never three in a line
      if (i === 2 && new Set([...path, next]).size === 1) continue;
      path.push(next);
    }
    return path;
  }
  const walks = (grow) => range(0, 4).map((i) => i + (grow > 0 ? 4 : 3));   // how many stones each crossing has
  const newWalk = (grow) => ({ path: newPath(), song: pick(SONGS), sizes: walks(grow) });

  // What the feast of a round teaches the next one: three stars and it grows, one star and it shrinks
  const grown = (grow, stars, top) => Math.max(0, Math.min(top, (grow | 0) + (stars === 3 ? 1 : stars === 1 ? -1 : 0)));

  window.NouData = {
    DECKS, deckOf, deal, boardStars, foxSteps, coinsOf, HOMES, PLACES, homeOf, placeOf, OPPOSITES, RHYMES, NOISES, dealNoises,
    HAMPERS, blanketRound, solved, LANES, MOST, SONGS, newWalk, newPath, grown, mixed, pick, range,
  };
  // What each deck asks for, the rhymes, said aloud when they are found, and the English deck's words: the page's own recordings (speech/phrases.mjs)
  const rhymeLine = (a, b) => `${a}, ${b}`;
  window.NouData.rhymeLine = rhymeLine;
  window.MELLIS_LINES = () => {
    const { lang } = window.Mellis;
    return [...DECKS.map((d) => d.task[lang]), ...(RHYMES[lang] || []).map(([, a, b]) => rhymeLine(a.split(' ')[1], b.split(' ')[1])), ...(lang === 'en' ? ENGLISH.map(([, w]) => w) : [])];
  };
})();
