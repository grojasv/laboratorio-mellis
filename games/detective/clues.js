// The traces of a case: thirteen kinds, what each one tells about the culprit, and the task she solves to read it.
// Pure logic with no page, so scripts/test-detective.mjs can go through all of it. What is saved or passed on is plain data,
// never a translated text, so a case stays the same when the language changes.
//   person = { id, look, stain, wet, room, kg, time }   look = five bits (see WEAR); stain, room, kg and time only when a trace asks
//   clue   = { kind, …what it says…, task }
(function () {
  const { pick, shuffle } = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const range = n => Array.from({ length: n }, (_, i) => i);
  const sample = (items, n) => shuffle([...items]).slice(0, n);

  // ---------- What a trace can say ----------
  const WEAR = [
    [L('Duia ulleres.', 'Llevaba gafas.', 'They wore glasses.'), L('No duia ulleres.', 'No llevaba gafas.', 'They had no glasses.')],
    [L('Duia una gorra blava.', 'Llevaba una gorra azul.', 'They wore a blue cap.'), L('No duia gorra.', 'No llevaba gorra.', 'They had no cap.')],
    [L('Duia un llacet vermell.', 'Llevaba una pajarita roja.', 'They wore a red bow tie.'), L('No duia llacet.', 'No llevaba pajarita.', 'They had no bow tie.')],
    [L('Duia una estrella daurada.', 'Llevaba una estrella dorada.', 'They wore a gold star.'), L('No duia estrella.', 'No llevaba estrella.', 'They had no star.')],
    [L('Duia un abric verd.', 'Llevaba un abrigo verde.', 'They wore a green coat.'), L('Duia un abric lila.', 'Llevaba un abrigo morado.', 'They wore a purple coat.')],
  ];
  // Only animals whose fur, ears or feet are clear to see are in a group. The others never share a case with that trace.
  const FUR = { orange: [0, 5, 18], brown: [3, 11, 17], grey: [6, 8, 12, 14], white: [2, 4, 15] };
  const FOOT = { paw: [0, 1, 5, 7, 12, 18], hoof: [10, 13, 15], web: [9, 16, 17] };
  const EARS = { sharp: [0, 1, 12, 14], round: [3, 4, 5, 6, 8, 11, 17, 18], long: [2], antler: [13] };
  const SAY = {
    fur: {
      orange: L('Té el pèl taronja.', 'Tiene el pelo naranja.', 'They have orange fur.'),
      brown: L('Té el pèl marró.', 'Tiene el pelo marrón.', 'They have brown fur.'),
      grey: L('Té el pèl gris.', 'Tiene el pelo gris.', 'They have grey fur.'),
      white: L('Té el pèl blanc.', 'Tiene el pelo blanco.', 'They have white fur.'),
    },
    foot: {
      paw: L('Té coixinets a les potes.', 'Tiene almohadillas en las patas.', 'They have soft pads on their paws.'),
      hoof: L('Camina amb peülles.', 'Camina con pezuñas.', 'They walk on hooves.'),
      web: L('Té els peus fets per nedar.', 'Tiene los pies hechos para nadar.', 'Their feet are made for swimming.'),
    },
    ears: {
      sharp: L('Té les orelles punxegudes.', 'Tiene las orejas de punta.', 'They have pointed ears.'),
      round: L('Té les orelles rodones.', 'Tiene las orejas redondas.', 'They have round ears.'),
    },
    room: {
      2: L('Dorm a la segona planta.', 'Duerme en la segunda planta.', 'They sleep on the second floor.'),
      3: L('Dorm a la tercera planta.', 'Duerme en la tercera planta.', 'They sleep on the third floor.'),
      4: L('Dorm a la quarta planta.', 'Duerme en la cuarta planta.', 'They sleep on the fourth floor.'),
      more: L('La seva habitació passa del número cinc-cents.', 'Su habitación pasa del número quinientos.', 'Their room number is over five hundred.'),
      less: L('La seva habitació no arriba al número cinc-cents.', 'Su habitación no llega al número quinientos.', 'Their room number is under five hundred.'),
    },
    kg: {
      more: L('El prestatge s’ha romput. Pesa més!', 'La balda se ha roto. ¡Pesa más!', 'The shelf broke. They weigh more!'),
      less: L('La corda no s’ha romput. Pesa menys!', 'La cuerda no se ha roto. ¡Pesa menos!', 'The rope didn’t break. They weigh less!'),
    },
    time: {
      before: L('Va arribar abans d’aquesta hora.', 'Llegó antes de esta hora.', 'They arrived before this time.'),
      after: L('Va arribar després d’aquesta hora.', 'Llegó después de esta hora.', 'They arrived after this time.'),
    },
    stain: {
      paint: L('Té una taca de pintura blava.', 'Tiene una mancha de pintura azul.', 'They have a blue paint stain.'),
      honey: L('Té una taca de mel.', 'Tiene una mancha de miel.', 'They have a honey stain.'),
      flour: L('Té una taca de farina.', 'Tiene una mancha de harina.', 'They have a flour stain.'),
      mud: L('Té una taca de fang.', 'Tiene una mancha de barro.', 'They have a mud stain.'),
    },
    wet: {
      true: L('El gerro va caure mentre plovia. Cerca algú banyat!', 'El jarrón se cayó mientras llovía. ¡Busca a alguien mojado!', 'The vase fell while it was raining. Look for someone wet!'),
      false: L('El gerro va caure abans de ploure. Cerca algú eixut!', 'El jarrón se cayó antes de llover. ¡Busca a alguien seco!', 'The vase fell before the rain. Look for someone dry!'),
    },
    reach: L('Les portes estaven tancades. No hi podia arribar!', 'Las puertas estaban cerradas. ¡No podía llegar!', 'The doors were locked. They couldn’t get there!'),
  };

  // ---------- The witnesses: what the photo can show, and what each one says about it ----------
  const FACTS = [
    { id: 'rain', yes: L('Plovia molt.', 'Llovía mucho.', 'It was raining hard.'), no: L('Feia molt de sol.', 'Hacía mucho sol.', 'It was very sunny.') },
    { id: 'night', yes: L('Era de nit.', 'Era de noche.', 'It was night-time.'), no: L('Era migdia.', 'Era mediodía.', 'It was midday.') },
    { id: 'door', yes: L('La porta estava tancada.', 'La puerta estaba cerrada.', 'The door was closed.'), no: L('La porta estava oberta.', 'La puerta estaba abierta.', 'The door was open.') },
    { id: 'candle', yes: L('La candela estava encesa.', 'La vela estaba encendida.', 'The candle was lit.'), no: L('La candela estava apagada.', 'La vela estaba apagada.', 'The candle was out.') },
  ];
  const NOTHING = [
    L('Jo només he sentit passes.', 'Yo solo he oído pasos.', 'I only heard footsteps.'),
    L('Jo no he vist res més.', 'Yo no he visto nada más.', 'I didn’t see anything else.'),
    L('Jo m’he adormit tot d’una.', 'Yo me he dormido enseguida.', 'I fell asleep straight away.'),
  ];

  // ---------- The kinds ----------
  // on: where the trace can lie; group: how a case mixes them; chip: a number or a picture written on every suspect's card.
  const KINDS = {
    photo: { group: 'wear', on: ['top', 'floor'] },
    mirror: { group: 'wear', on: ['wall'] },
    music: { group: 'wear', on: ['top'] },
    witness: { group: 'reason', on: ['wall', 'top'] },
    route: { group: 'reason', on: ['floor', 'top'] },
    reach: { group: 'reason', on: ['top', 'floor'] },
    order: { group: 'reason', on: ['wall'] },
    tuft: { group: 'body', on: ['top', 'floor'] },
    prints: { group: 'body', on: ['floor'], chip: 'foot' },
    shadow: { group: 'body', on: ['wall'] },
    lock: { group: 'number', on: ['top', 'floor'], chip: 'room' },
    scales: { group: 'number', on: ['floor', 'top'], chip: 'kg' },
    watch: { group: 'number', on: ['floor', 'top'], chip: 'time' },
  };
  const names = Object.keys(KINDS);
  const wearKinds = ['photo', 'mirror', 'music', 'witness'];
  const groupOf = (groups, id) => Object.keys(groups).find(k => groups[k].includes(id));
  const body = { tuft: FUR, prints: FOOT, shadow: EARS };

  // Does this person fit what the trace says?
  function fits(clue, p) {
    switch (clue.kind) {
      case 'photo': case 'mirror': case 'music': case 'witness': return !!(p.look & (1 << clue.bit)) === clue.on;
      case 'tuft': return groupOf(FUR, p.id) === clue.is;
      case 'prints': return groupOf(FOOT, p.id) === clue.is;
      case 'shadow': return groupOf(EARS, p.id) === clue.is;
      case 'lock': return clue.is === 'more' ? p.room > 500 : clue.is === 'less' ? p.room < 500 : Math.floor(p.room / 100) === clue.is;
      case 'scales': return clue.is === 'more' ? p.kg > clue.limit : p.kg < clue.limit;
      case 'watch': return clue.is === 'before' ? p.time < clue.at : p.time > clue.at;
      case 'route': return p.stain === clue.is;
      case 'order': return !!p.wet === clue.is;
      case 'reach': return p.id !== clue.not;
    }
  }
  function text(clue) {
    switch (clue.kind) {
      case 'photo': case 'mirror': case 'music': case 'witness': return WEAR[clue.bit][clue.on ? 0 : 1];
      case 'tuft': return SAY.fur[clue.is];
      case 'prints': return SAY.foot[clue.is];
      case 'shadow': return SAY.ears[clue.is];
      case 'lock': return SAY.room[clue.is];
      case 'scales': return SAY.kg[clue.is];
      case 'watch': return SAY.time[clue.is];
      case 'route': return SAY.stain[clue.is];
      case 'order': return SAY.wet[clue.is];
      case 'reach': return SAY.reach;
    }
  }

  // Can this trace tell the culprit from the others? Fur, ears and feet need enough animals alike in the lineup.
  function possible(kind, who, count) {
    if (!body[kind]) return true;
    const is = groupOf(body[kind], who);
    return !!is && body[kind][is].length >= count && (kind !== 'shadow' || is in SAY.ears);
  }

  // ---------- The tasks (level 1 to 3). Each has one right answer and never starts solved ----------
  function options(right, others, n) {
    return shuffle([right, ...sample([...new Set(others)].filter(x => x !== right), n - 1)]);
  }
  const TASKS = {
    photo(level) {
      const n = [3, 4, 6][level - 1];
      let order = shuffle(range(n));
      while (order.every((x, i) => x === i)) order = shuffle(range(n));
      return { cols: level === 3 ? 3 : n, order };
    },
    mirror(level, clue) {
      const all = range(5).flatMap(bit => [{ bit, on: true }, { bit, on: false }]);
      const same = all.find(o => o.bit === clue.bit && o.on !== clue.on);
      const rest = sample(all.filter(o => o.bit !== clue.bit), level === 1 ? 1 : 2);
      return { options: shuffle([{ bit: clue.bit, on: clue.on }, same, ...rest]) };
    },
    music(level) {
      const notes = level === 1 ? 3 : 4, long = level + 2;
      let tune = range(long).map(() => 1 + pick(range(notes)));
      while (new Set(tune).size < 2) tune = range(long).map(() => 1 + pick(range(notes)));
      return { notes, tune };
    },
    // The photo is not always the same night, so the same sentence is true in one case and impossible in another.
    witness(level, clue) {
      const [rain, night] = pick([[true, true], [true, false], [false, false]]);
      const state = [rain, night, pick([true, false]), pick([true, false])];
      const facts = shuffle(range(FACTS.length)), n = level === 3 ? 4 : 3;
      const lines = [
        { fact: facts[0], says: state[facts[0]], bit: clue.bit, on: clue.on },
        { fact: facts[1], says: !state[facts[1]], bit: clue.bit, on: !clue.on },
        ...sample(range(NOTHING.length), n - 2).map((nothing, i) => ({ fact: facts[i + 2], says: state[facts[i + 2]], nothing })),
      ];
      return { state, lines: shuffle(lines) };
    },
    tuft(level, clue) {
      const n = level === 1 ? 4 : 6, right = sample(FUR[clue.is], level === 1 ? 2 : 3);
      const others = Object.keys(FUR).filter(k => k !== clue.is).flatMap(k => FUR[k]);
      return { animals: shuffle([...right, ...sample(others, n - right.length)]) };
    },
    prints(level) { return { options: shuffle(['paw', 'hoof', 'web', ...(level > 1 ? ['hand'] : [])]), turn: pick([-150, -120, 110, 160]) }; },
    shadow(level) { return { options: shuffle(['sharp', 'round', 'long', ...(level > 1 ? ['antler'] : [])]) }; },
    lock(level, clue) {
      const floor = Number(clue.is) || (clue.is === 'more' ? pick([6, 7, 8]) : pick([1, 3, 4]));
      const digits = [floor, ...sample(range(10).filter(d => d && d !== floor), 2)];
      if (level === 3) digits[pick([1, 2])] = 0;   // 304: a place with nothing in it
      // the card says the number by its parts; from the second level on, not in the order they are written
      const parts = shuffle([0, 1, 2]);
      return { digits, parts: level === 1 ? [0, 1, 2] : parts.every((x, i) => x === i) ? [2, 0, 1] : parts };
    },
    scales(level, clue) {
      const weights = [];
      for (let rest = clue.limit; rest;) { const w = [20, 10, 5, 2, 1].find(x => x <= rest); weights.push(w); rest -= w; }
      if (level > 1) weights.splice(0, 1, 10, 10);
      return { weights: shuffle(weights), options: options(clue.limit, [clue.limit + 10, clue.limit - 10, clue.limit + 5, clue.limit - 5].filter(x => x > 0), level === 1 ? 3 : 4) };
    },
    watch(level, clue) {
      const at = clue.at, near = level === 1 ? [at + 60, at - 60, at + 30] : [at + 60, at - 60, at + 15, at - 15, at + 30];
      return { options: options(at, near, level === 1 ? 3 : 4) };
    },
    // Walk a plan by its arrows (level 3: by the compass) and see which tub the walker stepped in.
    route(level, clue) {
      const size = level === 1 ? 4 : 5, legs = level + 1, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (;;) {
        const start = [pick(range(size)), pick(range(size))], seen = new Set([start.join()]), moves = [];
        let at = start, last = -1;
        while (moves.length < legs) {
          const next = shuffle(range(4).filter(d => last < 0 || (d % 2 !== last % 2))).flatMap(d => shuffle([1, 2, 3]).map(n => [d, n]))
            .find(([d, n]) => range(n).every(i => {
              const x = at[0] + DIR[d][0] * (i + 1), y = at[1] + DIR[d][1] * (i + 1);
              return x >= 0 && y >= 0 && x < size && y < size && !seen.has([x, y].join());
            }));
          if (!next) break;
          const [d, n] = next;
          for (let i = 0; i < n; i++) { at = [at[0] + DIR[d][0], at[1] + DIR[d][1]]; seen.add(at.join()); }
          moves.push(next);
          last = d;
        }
        if (moves.length < legs || moves.every(([, n]) => n === 1)) continue;
        const cell = ([x, y]) => y * size + x, end = cell(at);
        const free = shuffle(range(size * size).filter(c => c !== end && c !== cell(start) && !seen.has([c % size, Math.floor(c / size)].join())));
        const stains = shuffle(Object.keys(SAY.stain).filter(s => s !== clue.is));
        if (free.length < 5) continue;
        return {
          size, start: cell(start), end, moves,
          tubs: Object.fromEntries([[end, clue.is], ...stains.map((s, i) => [free[i], s])]),
          things: Object.fromEntries(free.slice(3, 3 + size).map((c, i) => [c, i])),
        };
      }
    },
    // A plan of rooms: from one of them (sometimes two) no open door leads to the treasure.
    reach(level, clue, people) {
      const cols = 3, rows = level === 1 ? 2 : 3, rooms = range(cols * rows);
      const near = r => [r % cols && r - 1, r % cols < cols - 1 && r + 1, r >= cols && r - cols, r < cols * (rows - 1) && r + cols].filter(x => x !== false && x >= 0);
      for (;;) {
        const alone = new Set([pick(rooms)]);
        if (level > 1 && rooms.length - 2 > people.length) alone.add(pick(near([...alone][0])));
        const main = rooms.filter(r => !alone.has(r)), open = [];
        const grow = (from, pool) => {
          const got = new Set([from]);
          for (let more = true; more;) {
            const ways = shuffle([...got].flatMap(a => near(a).filter(b => pool.includes(b) && !got.has(b)).map(b => [a, b])));
            more = ways.length > 0;
            if (more) { got.add(ways[0][1]); open.push(ways[0]); }
          }
          return got.size === pool.length;
        };
        if (!grow(main[0], main) || !grow([...alone][0], [...alone])) continue;
        const seats = shuffle([...main]), target = seats.pop();
        const doors = {};
        for (const a of rooms) for (const b of near(a)) if (a < b) {
          const way = open.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
          const apart = alone.has(a) !== alone.has(b);
          doors[a + '-' + b] = way ? 'open' : apart ? 'shut' : pick(['shut', 'wall', 'wall']);
        }
        const seat = {};
        for (const p of people) seat[p.id] = p.id === clue.not ? pick([...alone]) : seats.pop();
        if (Object.values(seat).some(r => r === undefined)) continue;
        return { cols, rows, doors, seat, target };
      }
    },
    // Photos of one night. The candle only gets shorter; the vase stands until it falls, and the rain comes and stops.
    order(level, clue) {
      const n = level === 1 ? 3 : 4;
      // [is it raining?, is the vase broken?]: the photo before it fell and the one after always agree about the weather
      const night = clue.is
        ? (n === 3 ? [[0, 0], [1, 0], [1, 1]] : pick([[[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 0], [0, 0], [1, 0], [1, 1]]]))
        : (n === 3 ? [[0, 0], [0, 1], [1, 1]] : pick([[[0, 0], [0, 1], [1, 1], [0, 1]], [[0, 0], [0, 0], [0, 1], [1, 1]]]));
      const photos = night.map(([rain, broken], i) => ({ candle: n - i, rain: !!rain, broken: !!broken }));
      let order = shuffle(range(n));
      while (order.every((x, i) => x === i)) order = shuffle(range(n));
      return { photos, order };
    },
  };

  window.DClues = { KINDS, names, wearKinds, WEAR, SAY, FACTS, NOTHING, FUR, FOOT, EARS, body, groupOf, fits, text, possible, TASKS, range, sample };
})();
