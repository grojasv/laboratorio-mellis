// La baralla de la Pica — pure game engine (constructive dealing, combo checks, booster packs).
// Runs in the browser (window.PICA_ENGINE) and in Node without a DOM (scripts/test.mjs).
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const UI = (ca, es, en) => ({ ca, es, en }); // visual-only labels (not spoken aloud, so not recorded as Spanish clips)
  const M = () => window.Mellis || {};
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- Metadata ----------
  const SETS = [
    { id: 'wonders', icon: '🌋', color: '#2ec4b6', name: UI('Meravelles del món', 'Maravillas del mundo', 'World Wonders') },
    { id: 'space', icon: '🚀', color: '#3a86ff', name: UI('Espai', 'Espacio', 'Space') },
    { id: 'dinos', icon: '🦕', color: '#3fb36b', name: UI('Dinosaures', 'Dinosaurios', 'Dinosaurs') },
    { id: 'inventions', icon: '💡', color: '#ff9f1c', name: UI('Invents', 'Inventos', 'Inventions') },
  ];

  const DECKS = [
    { id: 'numbers', icon: '🔢', color: '#ff9f1c', name: UI('Números', 'Números', 'Numbers'),
      sub: UI('Sumes, escales i colors', 'Sumas, escaleras y colores', 'Sums, runs & colours') },
    { id: 'nature', icon: '🐾', color: '#3fb36b', name: UI('Natura i món', 'Naturaleza y mundo', 'Nature & World'),
      sub: UI('Animals, cos i poble', 'Animales, cuerpo y pueblo', 'Animals, body & town') },
    { id: 'words', icon: '🔤', color: '#3a86ff', name: UI('Paraules · EN', 'Palabras · EN', 'Words · EN'),
      sub: UI('Vocabulari i categories', 'Vocabulario y categorías', 'Vocabulary & groups') },
    { id: 'mix', icon: '🎲', color: '#9b5de5', name: UI('Mescla', 'Mezcla', 'Mix'),
      sub: UI('Un poc de tot!', '¡Un poco de todo!', 'A bit of everything!') },
  ];

  const SUITS = [
    { id: 'wonders', icon: '🌋', color: '#2ec4b6' },
    { id: 'dinos', icon: '🦕', color: '#3fb36b' },
    { id: 'space', icon: '🚀', color: '#3a86ff' },
    { id: 'inventions', icon: '💡', color: '#ff9f1c' },
  ];

  // ---------- Words & English play-card data (compact tuples: [emoji, en, ca, es, cat]) ----------
  const WORD_CATS = {
    fruit: { icon: '🍓', color: '#ff6fb5' },
    animal: { icon: '🐾', color: '#ff9f1c' },
    school: { icon: '🎒', color: '#3a86ff' },
    weather: { icon: '🌈', color: '#2ec4b6' },
    clothes: { icon: '🧢', color: '#9b5de5' },
    food: { icon: '🍕', color: '#e5383b' },
  };
  const WORD_TUPLES = [
    // fruit (8)
    ['🍎', 'apple', 'poma', 'manzana', 'fruit'],
    ['🍌', 'banana', 'plàtan', 'plátano', 'fruit'],
    ['🍓', 'strawberry', 'maduixa', 'fresa', 'fruit'],
    ['🍇', 'grape', 'raïm', 'uva', 'fruit'],
    ['🍊', 'orange', 'taronja', 'naranja', 'fruit'],
    ['🍐', 'pear', 'pera', 'pera', 'fruit'],
    ['🍒', 'cherry', 'cirera', 'cereza', 'fruit'],
    ['🍉', 'watermelon', 'síndria', 'sandía', 'fruit'],
    // animal (8)
    ['🐱', 'cat', 'moix', 'gato', 'animal'],
    ['🐶', 'dog', 'ca', 'perro', 'animal'],
    ['🐸', 'frog', 'granota', 'rana', 'animal'],
    ['🦆', 'duck', 'ànec', 'pato', 'animal'],
    ['🐻', 'bear', 'os', 'oso', 'animal'],
    ['🦊', 'fox', 'guineu', 'zorro', 'animal'],
    ['🦉', 'owl', 'mussol', 'búho', 'animal'],
    ['🐘', 'elephant', 'elefant', 'elefante', 'animal'],
    // school (8)
    ['📚', 'book', 'llibre', 'libro', 'school'],
    ['✏️', 'pencil', 'llapis', 'lápiz', 'school'],
    ['🎒', 'bag', 'motxilla', 'mochila', 'school'],
    ['📏', 'ruler', 'regle', 'regla', 'school'],
    ['✂️', 'scissors', 'tisores', 'tijeras', 'school'],
    ['🖍️', 'crayon', 'cera', 'cera', 'school'],
    ['🪑', 'chair', 'cadira', 'silla', 'school'],
    ['🎨', 'eraser', 'goma', 'goma', 'school'],
    // weather (8)
    ['☀️', 'sun', 'sol', 'sol', 'weather'],
    ['🌧️', 'rain', 'pluja', 'lluvia', 'weather'],
    ['❄️', 'snow', 'neu', 'nieve', 'weather'],
    ['💨', 'wind', 'vent', 'viento', 'weather'],
    ['🌈', 'rainbow', 'arc de Sant Martí', 'arcoíris', 'weather'],
    ['☁️', 'cloud', 'núvol', 'nube', 'weather'],
    ['⚡', 'storm', 'tempesta', 'tormenta', 'weather'],
    ['🧊', 'ice', 'gel', 'hielo', 'weather'],
    // clothes (8)
    ['🧢', 'hat', 'gorra', 'gorra', 'clothes'],
    ['👟', 'shoe', 'sabata', 'zapato', 'clothes'],
    ['🧥', 'coat', 'abric', 'abrigo', 'clothes'],
    ['🧦', 'sock', 'mitjó', 'calcetín', 'clothes'],
    ['👗', 'dress', 'vestit', 'vestido', 'clothes'],
    ['🧣', 'scarf', 'bufanda', 'bufanda', 'clothes'],
    ['🧤', 'glove', 'guant', 'guante', 'clothes'],
    ['👕', 'shirt', 'samarreta', 'camiseta', 'clothes'],
    // food (8)
    ['🍞', 'bread', 'pa', 'pan', 'food'],
    ['🧀', 'cheese', 'formatge', 'queso', 'food'],
    ['🥚', 'egg', 'ou', 'huevo', 'food'],
    ['🍰', 'cake', 'pastís', 'pastel', 'food'],
    ['🍕', 'pizza', 'pizza', 'pizza', 'food'],
    ['🥣', 'soup', 'sopa', 'sopa', 'food'],
    ['🥛', 'milk', 'llet', 'leche', 'food'],
    ['🍪', 'cookie', 'galeta', 'galleta', 'food'],
  ];

  // ---------- Card Pool Builders ----------
  function buildNumbersPool(difficulty) {
    const max = difficulty === 'expert' ? 16 : 9;
    const pool = [];
    for (let v = 1; v <= max; v++) {
      for (const s of SUITS) {
        pool.push({
          uid: `num-${v}-${s.id}`,
          kind: 'number',
          value: v,
          suit: s.id,
          icon: s.icon,
          color: s.color,
        });
      }
    }
    return pool;
  }

  function buildNaturePool() {
    const pool = [];
    const animals = window.ANIMALS || [];
    const groups = window.ANIMAL_GROUPS || {};
    for (const a of animals) {
      const g = groups[a.group] || { color: '#3fb36b' };
      pool.push({
        uid: `ani-${a.id}`,
        kind: 'nature',
        domain: 'animal',
        emoji: a.e || '',
        svg: a.svg || '',
        color: g.color || '#3fb36b',
        label: a.name,
        group: a.group,
        diet: a.diet,
        birth: a.birth,
        habitat: a.habitat,
        move: a.move,
      });
    }
    const body = window.BODY_UNIT;
    if (body && body.ITEMS && body.ITEMS.food) {
      const foodColors = { veg: '#3fb36b', grain: '#e0a458', protein: '#e5383b', sometimes: '#ff6fb5' };
      for (const f of body.ITEMS.food) {
        pool.push({
          uid: `food-${f.id}`,
          kind: 'nature',
          domain: 'food',
          emoji: f.e,
          color: foodColors[f.v] || '#3fb36b',
          label: f.name,
          foodGroup: f.v,
          healthy: f.v !== 'sometimes',
        });
      }
    }
    if (body && body.CATS && body.CATS.sense) {
      for (const [sid, s] of Object.entries(body.CATS.sense)) {
        pool.push({
          uid: `sense-${sid}`,
          kind: 'nature',
          domain: 'sense',
          emoji: s.icon,
          color: s.color || '#9b5de5',
          label: s.name,
          senseId: sid,
        });
      }
    }
    const town = window.TOWN;
    if (town && town.PLACES) {
      const townColors = { shop: '#ff9f1c', help: '#e5383b', fun: '#3a86ff' };
      for (const p of town.PLACES) {
        pool.push({
          uid: `town-${p.id}`,
          kind: 'nature',
          domain: 'town',
          emoji: p.e,
          color: townColors[p.kind] || '#ff9f1c',
          label: p.name,
          townKind: p.kind,
        });
      }
    }
    return pool;
  }

  function buildWordsPool() {
    return WORD_TUPLES.map(([emoji, en, ca, es, cat]) => ({
      uid: `word-${en}`,
      kind: 'word',
      emoji,
      en,
      ca,
      es,
      cat,
      color: WORD_CATS[cat].color,
      first: en[0].toLowerCase(),
      vowel: /^[aeiou]/i.test(en),
      len: en.length,
    }));
  }

  // ---------- Target Generators ----------
  // Each target returns: { id, deck, icon, title: {ca,es,en}, check(combo), badSlots(combo), buildSolution(pool, players) }
  // A combo is an array of `players` cards (length 2 or 3).

  function allMatchBad(combo, pred) {
    return combo.map((c, i) => (pred(c) ? -1 : i)).filter((i) => i >= 0);
  }

  function roleMatchCheck(combo, preds) {
    if (combo.length !== preds.length) return false;
    // Try every permutation of preds (length 2 or 3 -> at most 6 perms)
    const perms = preds.length === 2
      ? [[0, 1], [1, 0]]
      : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    return perms.some((p) => p.every((pi, slot) => preds[pi](combo[slot])));
  }

  function roleMatchBad(combo, preds) {
    // Pick permutation with most matches; mismatched slots are the rest
    const perms = preds.length === 2
      ? [[0, 1], [1, 0]]
      : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    let bestBad = combo.map((_, i) => i);
    for (const p of perms) {
      const bad = [];
      p.forEach((pi, slot) => { if (!preds[pi](combo[slot])) bad.push(slot); });
      if (bad.length < bestBad.length) bestBad = bad;
    }
    return bestBad;
  }

  function numbersTargets(players, difficulty) {
    const isExp = difficulty === 'expert';
    const list = [];

    // 1. Exact sum targets (weighted higher: core arithmetic!)
    const sums = players === 3
      ? (isExp ? [15, 18, 20, 24, 27, 30] : [9, 10, 12, 14, 15, 16])
      : (isExp ? [12, 15, 18, 20, 22, 25] : [7, 8, 9, 10, 11, 12]);
    for (const total of sums) {
      list.push({
        id: `num-sum-${total}`,
        deck: 'numbers',
        icon: '➕',
        title: {
          ca: `Sumau ${total}!`,
          es: `¡Sumad ${total}!`,
          en: `Add up to ${total}!`,
        },
        check: (combo) => combo.reduce((s, c) => s + c.value, 0) === total,
        badSlots: (combo, sol) => diffSlots(combo, sol),
        buildSolution(pool) {
          for (let tries = 0; tries < 80; tries++) {
            const picked = [];
            let rem = total;
            let ok = true;
            for (let i = 0; i < players - 1; i++) {
              const minRest = players - 1 - i;
              const maxVal = Math.min(isExp ? 16 : 9, rem - minRest);
              if (maxVal < 1) { ok = false; break; }
              const cands = pool.filter((c) => c.value >= 1 && c.value <= maxVal && !picked.some((p) => p.uid === c.uid));
              if (!cands.length) { ok = false; break; }
              const chosen = pick(cands);
              picked.push(chosen);
              rem -= chosen.value;
            }
            if (!ok) continue;
            const last = pool.filter((c) => c.value === rem && !picked.some((p) => p.uid === c.uid));
            if (last.length) return [...picked, pick(last)];
          }
          return null;
        },
      });
    }

    // 2. Consecutive sequence / run
    list.push({
      id: 'num-run',
      deck: 'numbers',
      icon: '🪜',
      title: players === 3
        ? L('Tres números seguits!', '¡Escalera de 3 seguidos!', 'A run of 3 in a row!')
        : L('Dos números seguits!', '¡Dos números seguidos!', 'Two numbers in a row!'),
      check: (combo) => {
        const vals = combo.map((c) => c.value).sort((a, b) => a - b);
        for (let i = 1; i < vals.length; i++) if (vals[i] !== vals[i - 1] + 1) return false;
        return true;
      },
      badSlots: (combo, sol) => diffSlots(combo, sol),
      buildSolution(pool) {
        const maxStart = (isExp ? 16 : 9) - players + 1;
        const start = 1 + Math.floor(Math.random() * maxStart);
        const res = [];
        for (let i = 0; i < players; i++) {
          const cands = pool.filter((c) => c.value === start + i && !res.some((r) => r.uid === c.uid));
          if (!cands.length) return null;
          res.push(pick(cands));
        }
        return shuffle(res);
      },
    });

    // 3. All same colour suit
    list.push({
      id: 'num-same-suit',
      deck: 'numbers',
      icon: '🎨',
      title: L('Totes del mateix color!', '¡Todas del mismo color!', 'All the same colour!'),
      check: (combo) => combo.every((c) => c.suit === combo[0].suit),
      badSlots: (combo) => {
        const counts = {};
        combo.forEach((c) => { counts[c.suit] = (counts[c.suit] || 0) + 1; });
        const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
        return allMatchBad(combo, (c) => c.suit === best);
      },
      buildSolution(pool) {
        const suit = pick(SUITS).id;
        return shuffle(pool.filter((c) => c.suit === suit)).slice(0, players);
      },
    });

    // 4. All different colours
    list.push({
      id: 'num-rainbow',
      deck: 'numbers',
      icon: '🌈',
      title: L('Cada carta d’un color!', '¡Colores todos distintos!', 'All different colours!'),
      check: (combo) => new Set(combo.map((c) => c.suit)).size === combo.length,
      badSlots: (combo) => {
        const seen = new Set(), bad = [];
        combo.forEach((c, i) => { if (seen.has(c.suit)) bad.push(i); else seen.add(c.suit); });
        return bad.length ? bad : combo.map((_, i) => i);
      },
      buildSolution(pool) {
        const suits = shuffle(SUITS).slice(0, players);
        return suits.map((s) => pick(pool.filter((c) => c.suit === s.id)));
      },
    });

    // 5. All even
    list.push({
      id: 'num-even',
      deck: 'numbers',
      icon: '✌️',
      title: L('Tot nombres parells!', '¡Todos números pares!', 'All even numbers!'),
      check: (combo) => combo.every((c) => c.value % 2 === 0),
      badSlots: (combo) => allMatchBad(combo, (c) => c.value % 2 === 0),
      buildSolution: (pool) => shuffle(pool.filter((c) => c.value % 2 === 0)).slice(0, players),
    });

    // 6. All odd
    list.push({
      id: 'num-odd',
      deck: 'numbers',
      icon: '☝️',
      title: L('Tot nombres senars!', '¡Todos números impares!', 'All odd numbers!'),
      check: (combo) => combo.every((c) => c.value % 2 === 1),
      badSlots: (combo) => allMatchBad(combo, (c) => c.value % 2 === 1),
      buildSolution: (pool) => shuffle(pool.filter((c) => c.value % 2 === 1)).slice(0, players),
    });

    // 7. Matching pair (or exact double in 2p)
    list.push({
      id: 'num-pair',
      deck: 'numbers',
      icon: '🪞',
      title: players === 3
        ? L('Almenys dues iguals!', '¡Al menos dos iguales!', 'At least two matching!')
        : L('Dues cartes iguals!', '¡Dos cartas iguales!', 'Two matching numbers!'),
      check: (combo) => new Set(combo.map((c) => c.value)).size < combo.length,
      badSlots: (combo, sol) => diffSlots(combo, sol),
      buildSolution(pool) {
        const max = isExp ? 16 : 9;
        const v = 1 + Math.floor(Math.random() * max);
        const pair = shuffle(pool.filter((c) => c.value === v)).slice(0, 2);
        if (players === 2) return pair;
        const extra = pick(pool.filter((c) => !pair.some((p) => p.uid === c.uid)));
        return shuffle([...pair, extra]);
      },
    });

    if (isExp && players === 3) {
      // 8. Skip-by-2 sequence (e.g. 2, 4, 6 or 5, 7, 9)
      list.push({
        id: 'num-skip2',
        deck: 'numbers',
        icon: '🦘',
        title: L('Salts de 2 en 2!', '¡Saltos de 2 en 2!', 'Jump by 2s!'),
        check: (combo) => {
          const vals = combo.map((c) => c.value).sort((a, b) => a - b);
          return vals[1] - vals[0] === 2 && vals[2] - vals[1] === 2;
        },
        badSlots: (combo, sol) => diffSlots(combo, sol),
        buildSolution(pool) {
          const start = 1 + Math.floor(Math.random() * 12);
          return shuffle([start, start + 2, start + 4].map((v) => pick(pool.filter((c) => c.value === v))));
        },
      });
    }

    return list;
  }

  function natureTargets(players, difficulty) {
    const isExp = difficulty === 'expert';
    const allPred = (id, icon, title, pred) => ({
      id, deck: 'nature', icon, title,
      check: (combo) => combo.every(pred),
      badSlots: (combo) => allMatchBad(combo, pred),
      buildSolution(pool) {
        const cands = shuffle(pool.filter(pred));
        return cands.length >= players ? cands.slice(0, players) : null;
      },
    });
    const roleTarget = (id, icon, title, preds) => ({
      id, deck: 'nature', icon, title,
      check: (combo) => roleMatchCheck(combo, preds),
      badSlots: (combo) => roleMatchBad(combo, preds),
      buildSolution(pool) {
        const chosen = [];
        for (const pr of preds) {
          const cands = shuffle(pool.filter((c) => pr(c) && !chosen.some((x) => x.uid === c.uid)));
          if (!cands.length) return null;
          chosen.push(cands[0]);
        }
        return shuffle(chosen);
      },
    });

    const list = [
      allPred('nat-mammal', '🐾', L('Tot mamífers!', '¡Todos mamíferos!', 'All mammals!'),
        (c) => c.domain === 'animal' && c.group === 'mammal'),
      allPred('nat-bird', '🪶', L('Tot ocells!', '¡Todas aves!', 'All birds!'),
        (c) => c.domain === 'animal' && c.group === 'bird'),
      allPred('nat-water', '🌊', L("Tots viuen a l'aigua!", '¡Todos viven en el agua!', 'All live in water!'),
        (c) => c.domain === 'animal' && c.habitat === 'water'),
      allPred('nat-fly', '🦋', L('Tots poden volar!', '¡Todos pueden volar!', 'All can fly!'),
        (c) => c.domain === 'animal' && c.move === 'fly'),
      allPred('nat-ovi', '🥚', L("Tots neixen d'un ou!", '¡Todos nacen de un huevo!', 'All hatch from eggs!'),
        (c) => c.domain === 'animal' && c.birth === 'ovi'),
      allPred('nat-inv', '🐌', L('Tot invertebrats!', '¡Todos invertebrados!', 'All invertebrates!'),
        (c) => c.domain === 'animal' && c.group === 'invertebrate'),
      allPred('nat-healthy', '🥦', L('Tot menjar saludable!', '¡Toda comida saludable!', 'All healthy food!'),
        (c) => c.domain === 'food' && c.healthy),
      allPred('nat-town', '🏘️', L('Tot llocs del poble!', '¡Todos sitios del pueblo!', 'All places in town!'),
        (c) => c.domain === 'town'),
      allPred('nat-senses', '👀', L('Tot sentits del cos!', '¡Todos sentidos del cuerpo!', 'All human senses!'),
        (c) => c.domain === 'sense'),
    ];

    if (players === 3) {
      list.push(
        roleTarget('nat-habitats', '🌍', L('Mar, aire i terra: un de cada!', '¡1 mar + 1 aire + 1 tierra!', '1 sea + 1 sky + 1 land!'), [
          (c) => c.domain === 'animal' && c.habitat === 'water',
          (c) => c.domain === 'animal' && c.habitat === 'air',
          (c) => c.domain === 'animal' && c.habitat === 'land',
        ]),
        roleTarget('nat-groups', '🦁', L('Un mamífer, un ocell i un peix!', '¡1 mamífero + 1 ave + 1 pez!', '1 mammal + 1 bird + 1 fish!'), [
          (c) => c.domain === 'animal' && c.group === 'mammal',
          (c) => c.domain === 'animal' && c.group === 'bird',
          (c) => c.domain === 'animal' && c.group === 'fish',
        ]),
        roleTarget('nat-town-mix', '🏙️', L('Botiga, ajuda i oci: un de cada!', '¡1 tienda + 1 ayuda + 1 ocio!', '1 shop + 1 helper + 1 fun place!'), [
          (c) => c.domain === 'town' && c.townKind === 'shop',
          (c) => c.domain === 'town' && c.townKind === 'help',
          (c) => c.domain === 'town' && c.townKind === 'fun',
        ])
      );
      if (isExp) {
        list.push(
          roleTarget('nat-sea-mammal', '🐋', L('Un mamífer del mar i dos peixos!', '¡1 mamífero marino + 2 peces!', '1 sea mammal + 2 fish!'), [
            (c) => c.domain === 'animal' && c.group === 'mammal' && c.habitat === 'water',
            (c) => c.domain === 'animal' && c.group === 'fish',
            (c) => c.domain === 'animal' && c.group === 'fish',
          ]),
          allPred('nat-herb', '🌿', L('Tot herbívors!', '¡Todos herbívoros!', 'All herbivores!'),
            (c) => c.domain === 'animal' && c.diet === 'herb')
        );
      }
    } else {
      list.push(
        roleTarget('nat-sea-sky', '🌊', L('Un animal de mar i un que vola!', '¡1 animal de mar + 1 que vuela!', '1 sea animal + 1 flyer!'), [
          (c) => c.domain === 'animal' && c.habitat === 'water',
          (c) => c.domain === 'animal' && c.move === 'fly',
        ]),
        roleTarget('nat-mammal-bird', '🦜', L('Un mamífer i un ocell!', '¡1 mamífero + 1 ave!', '1 mammal + 1 bird!'), [
          (c) => c.domain === 'animal' && c.group === 'mammal',
          (c) => c.domain === 'animal' && c.group === 'bird',
        ])
      );
    }

    return list;
  }

  function wordsTargets(players, difficulty) {
    const isExp = difficulty === 'expert';
    const allPred = (id, icon, title, pred) => ({
      id, deck: 'words', icon, title,
      check: (combo) => combo.every(pred),
      badSlots: (combo) => allMatchBad(combo, pred),
      buildSolution(pool) {
        const cands = shuffle(pool.filter(pred));
        return cands.length >= players ? cands.slice(0, players) : null;
      },
    });
    const roleTarget = (id, icon, title, preds) => ({
      id, deck: 'words', icon, title,
      check: (combo) => roleMatchCheck(combo, preds),
      badSlots: (combo) => roleMatchBad(combo, preds),
      buildSolution(pool) {
        const chosen = [];
        for (const pr of preds) {
          const cands = shuffle(pool.filter((c) => pr(c) && !chosen.some((x) => x.uid === c.uid)));
          if (!cands.length) return null;
          chosen.push(cands[0]);
        }
        return shuffle(chosen);
      },
    });

    const list = [
      allPred('w-fruit', '🍓', L('Tot fruites!', '¡Todas frutas!', 'All fruits!'), (c) => c.cat === 'fruit'),
      allPred('w-animal', '🦊', L('Tot animals!', '¡Todos animales!', 'All animals!'), (c) => c.cat === 'animal'),
      allPred('w-school', '🎒', L("Tot coses de l'escola!", '¡Todas del cole!', 'All school things!'), (c) => c.cat === 'school'),
      allPred('w-weather', '🌈', L('Tot coses del temps!', '¡Todas del tiempo!', 'All weather words!'), (c) => c.cat === 'weather'),
      allPred('w-clothes', '🧢', L('Tot roba!', '¡Toda ropa!', 'All clothes!'), (c) => c.cat === 'clothes'),
      allPred('w-food', '🍕', L('Tot menjar!', '¡Toda comida!', 'All food!'), (c) => c.cat === 'food'),
      allPred('w-vowel', '🔤', L('Vocal inicial en anglès!', '¡Empiezan por vocal (EN)!', 'All start with a vowel!'), (c) => c.vowel),
    ];

    if (players === 3) {
      list.push(
        roleTarget('w-mix-1', '🧺', L('Fruita, animal i roba!', '¡1 fruta + 1 animal + 1 ropa!', '1 fruit + 1 animal + 1 clothes!'), [
          (c) => c.cat === 'fruit',
          (c) => c.cat === 'animal',
          (c) => c.cat === 'clothes',
        ]),
        roleTarget('w-mix-2', '☀️', L('Escola, temps i menjar!', '¡1 cole + 1 tiempo + 1 comida!', '1 school + 1 weather + 1 food!'), [
          (c) => c.cat === 'school',
          (c) => c.cat === 'weather',
          (c) => c.cat === 'food',
        ])
      );
    } else {
      list.push(
        roleTarget('w-pair-1', '🍓', L('Una fruita i un animal!', '¡1 fruta + 1 animal!', '1 fruit + 1 animal!'), [
          (c) => c.cat === 'fruit',
          (c) => c.cat === 'animal',
        ]),
        roleTarget('w-pair-2', '🎒', L('Una d’escola i una de roba!', '¡1 cole + 1 ropa!', '1 school + 1 clothes!'), [
          (c) => c.cat === 'school',
          (c) => c.cat === 'clothes',
        ])
      );
    }

    if (isExp) {
      list.push(
        allPred('w-short', '✂️', L('En anglès, 3 o 4 lletres!', '¡Palabras cortas (3–4 letras EN)!', 'Short words (3–4 letters)!'),
          (c) => c.len <= 4),
        allPred('w-long', '📏', L('En anglès, 6 lletres o més!', '¡Palabras largas (6+ letras EN)!', 'Long words (6+ letters)!'),
          (c) => c.len >= 6),
        {
          id: 'w-same-letter',
          deck: 'words',
          icon: '🔠',
          title: L('En anglès, la mateixa inicial!', '¡Misma letra inicial (EN)!', 'Same first letter!'),
          check: (combo) => combo.every((c) => c.first === combo[0].first),
          badSlots: (combo) => {
            const counts = {};
            combo.forEach((c) => { counts[c.first] = (counts[c.first] || 0) + 1; });
            const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
            return allMatchBad(combo, (c) => c.first === best);
          },
          buildSolution(pool) {
            const byFirst = {};
            pool.forEach((c) => { (byFirst[c.first] = byFirst[c.first] || []).push(c); });
            const groups = Object.values(byFirst).filter((g) => g.length >= players);
            if (!groups.length) return null;
            return shuffle(pick(groups)).slice(0, players);
          },
        }
      );
    }

    return list;
  }

  function diffSlots(combo, sol) {
    if (!sol || sol.length !== combo.length) return combo.map((_, i) => i);
    const bad = combo.map((c, i) => (c.uid === sol[i].uid ? -1 : i)).filter((i) => i >= 0);
    return bad.length ? bad : combo.map((_, i) => i);
  }

  // ---------- Exhaustive Solver (verifies solvability & provides reveal example) ----------
  function combosOf(hands) {
    if (hands.length === 2) {
      const out = [];
      for (const a of hands[0]) for (const b of hands[1]) out.push([a, b]);
      return out;
    }
    const out = [];
    for (const a of hands[0]) for (const b of hands[1]) for (const c of hands[2]) out.push([a, b, c]);
    return out;
  }

  function findValidCombo(hands, market, target) {
    // 1. Direct solution from current hands (0 swaps)
    for (const combo of combosOf(hands)) {
      if (target.check(combo)) return { combo, swap: null };
    }
    // 2. Solution with 1 optional swap between any player's hand and the 2-card market
    for (let p = 0; p < hands.length; p++) {
      for (let hi = 0; hi < hands[p].length; hi++) {
        for (let mi = 0; mi < market.length; mi++) {
          const nextHands = hands.map((h, idx) => (idx === p ? h.map((c, j) => (j === hi ? market[mi] : c)) : h));
          for (const combo of combosOf(nextHands)) {
            if (target.check(combo)) return { combo, swap: { player: p, handIndex: hi, marketIndex: mi } };
          }
        }
      }
    }
    return null;
  }

  // ---------- Constructive Deal Generator ----------
  function getPool(subDeck, difficulty) {
    if (subDeck === 'numbers') return buildNumbersPool(difficulty);
    if (subDeck === 'nature') return buildNaturePool();
    return buildWordsPool();
  }

  function getTargets(subDeck, players, difficulty) {
    if (subDeck === 'numbers') return numbersTargets(players, difficulty);
    if (subDeck === 'nature') return natureTargets(players, difficulty);
    return wordsTargets(players, difficulty);
  }

  // Constructively deals 1 target: hands (players × 3 cards) + market (2 cards) guaranteed solvable.
  function dealTarget({ deck, difficulty, players, excludeIds }) {
    const subDeck = deck === 'mix' ? pick(['numbers', 'nature', 'words']) : deck;
    const pool = getPool(subDeck, difficulty);
    const allTargets = getTargets(subDeck, players, difficulty);
    const excl = new Set(excludeIds || []);
    let candidates = allTargets.filter((t) => !excl.has(t.id));
    if (!candidates.length) candidates = allTargets;
    candidates = shuffle(candidates);

    // A few goes at each target; `last` takes any solvable deal.
    const goes = [...candidates, ...candidates, ...candidates, ...candidates];
    for (const [g, target] of goes.entries()) {
      const last = g >= candidates.length * 3;
      const sol = target.buildSolution(pool, players);
      if (!sol || sol.length !== players) continue;

      const used = new Set(sol.map((c) => c.uid));
      const rest = shuffle(pool.filter((c) => !used.has(c.uid)));
      const takeOne = () => rest.pop();

      // Decide whether to place 1 solution card in the Market (~30% of targets) so Market swaps shine
      const viaMarket = Math.random() < 0.3 && rest.length >= players * 2 + 3;
      const market = [];
      const hands = Array.from({ length: players }, () => []);

      const marketSwapPlayer = viaMarket ? Math.floor(Math.random() * players) : -1;
      for (let p = 0; p < players; p++) {
        if (p === marketSwapPlayer) {
          market.push(sol[p]);
          const decoy = takeOne();
          if (decoy) hands[p].push(decoy);
        } else {
          hands[p].push(sol[p]);
        }
      }
      // Fill each player's hand to 3 cards
      for (let p = 0; p < players; p++) {
        while (hands[p].length < 3 && rest.length) hands[p].push(takeOne());
        hands[p] = shuffle(hands[p]);
      }
      // Fill Market to 2 cards
      while (market.length < 2 && rest.length) market.push(takeOne());
      const shuffledMarket = shuffle(market);

      const verified = findValidCombo(hands, shuffledMarket, target);
      // Every combination right = nothing to think about, and she could never miss: deal again.
      if (verified && (last || !combosOf(hands).every((combo) => target.check(combo)))) {
        return {
          subDeck,
          target,
          hands,
          market: shuffledMarket,
          solution: verified,
        };
      }
    }
    throw new Error(`Could not constructively deal target for ${deck}/${difficulty}/${players}p`);
  }

  function dealSession({ deck, difficulty, players, count }) {
    const n = count || 5;
    const seen = [];
    const rounds = [];
    const mixOrder = deck === 'mix' ? shuffle(['numbers', 'nature', 'words', 'numbers', 'nature']).slice(0, n) : null;
    for (let i = 0; i < n; i++) {
      const d = mixOrder ? mixOrder[i] : deck;
      const deal = dealTarget({ deck: d, difficulty, players, excludeIds: seen });
      seen.push(deal.target.id);
      rounds.push(deal);
    }
    return rounds;
  }

  // ---------- Booster Pack & Album Fusion ----------
  // album: { [cardId]: 1 | 2 } (1 = owned, 2 = golden foil)
  // stars: 1 | 2 | 3 -> pack has `stars` cards; for 3 stars the last card is guaranteed Golden Foil!
  function openBooster(stars, album, wonders) {
    const count = Math.max(1, Math.min(3, stars || 1));
    const owned = { ...(album || {}) };
    const cards = (wonders || []).slice();
    if (!cards.length) return { drawn: [], nextAlbum: owned };

    const weights = { common: 65, rare: 27, legendary: 8 };
    const pickWeighted = (pool) => {
      const scored = pool.map((c) => {
        let w = weights[c.rarity] || 20;
        const lv = owned[c.id] || 0;
        if (lv === 0) w *= 2.2;      // gently favour unowned cards
        else if (lv === 1) w *= 1.0; // duplicates fuse into gold!
        else w *= 0.25;              // already golden: much less likely unless album is nearly all gold
        return { c, w };
      });
      const total = scored.reduce((s, x) => s + x.w, 0);
      let r = Math.random() * total;
      for (const x of scored) {
        r -= x.w;
        if (r <= 0) return x.c;
      }
      return scored[scored.length - 1].c;
    };

    const drawn = [];
    const pickedIds = new Set();
    for (let i = 0; i < count; i++) {
      const isGuaranteedGold = count === 3 && i === count - 1;
      let pool = cards.filter((c) => !pickedIds.has(c.id));
      if (!pool.length) pool = cards;
      // For guaranteed golden foil, prefer cards not already golden
      if (isGuaranteedGold) {
        const nonGold = pool.filter((c) => (owned[c.id] || 0) < 2);
        if (nonGold.length) pool = nonGold;
      }
      const card = pickWeighted(pool);
      pickedIds.add(card.id);
      const prev = owned[card.id] || 0;
      let nextLevel = prev;
      let status = 'new'; // 'new' | 'fused' | 'gold' | 'extra'
      if (isGuaranteedGold) {
        nextLevel = 2;
        status = prev === 1 ? 'fused' : 'gold';
      } else if (prev === 0) {
        nextLevel = 1;
        status = 'new';
      } else if (prev === 1) {
        nextLevel = 2;
        status = 'fused';
      } else {
        nextLevel = 2;
        status = 'extra';
      }
      owned[card.id] = nextLevel;
      drawn.push({ card, gold: nextLevel === 2, status, prevLevel: prev });
    }
    return { drawn, nextAlbum: owned };
  }

  window.PICA_ENGINE = {
    SETS,
    DECKS,
    SUITS,
    WORD_CATS,
    WORD_TUPLES,
    buildNumbersPool,
    buildNaturePool,
    buildWordsPool,
    findValidCombo,
    dealTarget,
    dealSession,
    openBooster,
  };
})();
