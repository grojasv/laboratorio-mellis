// The game catalogue. To add a game: create games/<id>/index.html
// and add one entry here. shelf: its school subject, which is also its region of the island (see MELLIS_SHELVES at the end).
// plot: its place on the island (L'illa de les Mellis), a number of its shelf's region on the land: never changed once
// released, never used twice; npm test says the next free one.
// guide: one or two short sentences for families (what she does + what it practises), shown on families/.
// before: only when an older album of the game holds what are prizes on the island now, (read, mine) => ({ prizeId: level }): docs/WORLD.md
// A game with no guide still appears there, with its tagline.
window.MELLIS_GAMES = [
  {
    id: 'memory',
    shelf: 'maths',
    plot: 6,
    corner: 12,
    path: 'games/memory/index.html',
    go: true,
    icon: '🐿️',
    color: '#c8733a',
    name: { ca: 'El bosc de la Nou', es: 'El bosque de Nou', en: "Nou's Wood" },
    tagline: { ca: 'Què hi ha davall les fulles?', es: '¿Qué hay bajo las hojas?', en: 'What\'s under the leaves?' },
    guide: {
      ca: "Quatre jocs de memòria: parelles (càlcul, contraris, rimes, hores, doblers…), què falta, un camí que canta i portes que sonen. Sola o en equip.",
      es: "Cuatro juegos de memoria: parejas (cálculo, contrarios, rimas, horas, dinero…), qué falta, un camino que canta y puertas que suenan. Sola o en equipo.",
      en: "Four memory games: pairs (sums, opposites, rhymes, times, money…), what's missing, a singing path and noisy doors. Alone or as a team.",
    },
    // every three jars of the pantry she had before the tree house: one of its friends, golden for every three golden ones
    before(read, mine) {
      const jars = Object.values(read('mellis.memory.old', null) || read('mellis.memory.pantry', null) || {}).filter((x) => x === 1 || x === 2), got = {};
      const golden = Math.floor(jars.filter((x) => x === 2).length / 3), full = Math.floor(jars.length / 3);
      ['frog', 'firefly', 'rabbit', 'mouse', 'woodpecker', 'owl', 'ladybird', 'hedgehog', 'mole', 'cricket', 'pica', 'fox']
        .filter((id) => !mine[id]).slice(0, Math.ceil(jars.length / 3)).forEach((id, i) => { got[id] = i < golden ? 3 : i < full ? 2 : 1; });
      return got;
    },
  },
  {
    id: 'calendar',
    shelf: 'maths',
    plot: 3,
    corner: 12,
    path: 'games/calendar/index.html',
    go: true,
    icon: '📅',
    color: '#e5383b',
    name: { ca: "La roda de l'any", es: 'La rueda del año', en: 'The Wheel of the Year' },
    tagline: { ca: 'Full d’avui, roda, agenda i festes', es: 'Hoja de hoy, rueda, agenda y fiestas', en: 'Today, year wheel, planner & festivals' },
    guide: {
      ca: "Arrenca el full d’ahir, gira la roda dels mesos i mira com canvia el poble, llegeix l’agenda d’en Full, ordena dates i salta amb la granota fins a la festa del mes. Treballa els dies, les setmanes, els mesos i les estacions.",
      es: "Arranca la hoja de ayer, gira la rueda de los meses y mira cómo cambia el pueblo, lee la agenda de Hojita, ordena fechas y salta con la rana hasta la fiesta del mes. Trabaja los días, las semanas, los meses y las estaciones.",
      en: "Tear off yesterday's page, turn the wheel of the months as the village changes, read Paige's planner, order dates and hop with the frog to the month's festival. Practises days, weeks, months and seasons.",
    },
    // the month stickers, up to three a month ('0-0' … '11-2': 1, or 2 when golden)
    before(read) {
      const old = read('mellis.memory.calendar', null) || {}, got = {};
      ['dimoni', 'ametller', 'milotxa', 'drac', 'abella', 'coet', 'gelat', 'flamenc', 'raim', 'bunyol', 'castanya', 'estrella'].forEach((id, m) => {
        const won = [0, 1, 2].map((i) => old[`${m}-${i}`]).filter(Boolean);
        if (won.length) got[id] = won.includes(2) ? 3 : Math.min(won.length, 2);
      });
      return got;
    },
  },
  {
    id: 'potions',
    shelf: 'maths',
    plot: 4,
    corner: 16,
    // each customer she had already helped lives in the wood, golden if its story ended with three stars
    before(read) {
      const who = { dash: 'snail', light: 'ghost', sing: 'wolf', grow: 'mouse', float: 'elephant', rainbow: 'chameleon', bubbles: 'fish', tiny: 'dragon', bloom: 'cactus', twins: 'penguin', bounce: 'frog', snow: 'yeti', spin: 'octopus', moon: 'mole', hide: 'bunny', rain: 'duck' };
      const got = {}, bring = (key, level) => { const list = read(key, []); if (Array.isArray(list)) list.forEach((x) => { if (typeof x === 'string' && Object.hasOwn(who, x)) got[who[x]] = level; }); };
      bring('mellis.potions.discovered', 1);
      bring('mellis.potions.effects', 3);
      return got;
    },
    path: 'games/potions/index.html',
    go: true,
    icon: '🧪',
    color: '#2ec4b6',
    name: { ca: 'Laboratori de pocions', es: 'Laboratorio de pociones', en: 'Potion Lab' },
    tagline: { ca: 'Nombres, litres i mescles', es: 'Números, litros y mezclas', en: 'Numbers, litres & mixtures' },
    guide: {
      ca: "Ajuda na Xiruca a fer pocions per als amics del laboratori. Compta gotes fins a 999, ordena ampolles, mesura litres i descobreix com separar mescles.",
      es: "Ayuda a Xiruca a preparar pociones para los amigos del laboratorio. Cuenta gotas hasta 999, ordena botellas, mide litros y descubre cómo separar mezclas.",
      en: "Help Xiruca brew potions for friends in the lab. Count up to 999 drops, sort bottles, measure litres and discover how to separate mixtures.",
    },
  },
  {
    id: 'shop',
    shelf: 'maths',
    plot: 7,
    corner: 12,
    go: true,
    // every three things she had sold before the stall was on the island: one of its machines, golden for every three golden ones
    before(read, mine) {
      const sold = Object.values(read('mellis.shop.old', null) || read('mellis.shop.items', null) || {}).filter((x) => x === 1 || x === 2), got = {};
      const golden = Math.floor(sold.filter((x) => x === 2).length / 3), full = Math.floor(sold.length / 3);
      ['gum', 'scale', 'parrot', 'trolley', 'popcorn', 'icecream', 'robot', 'claw', 'scanner', 'juicer', 'balloons', 'bell']
        .filter((id) => !mine[id]).slice(0, Math.ceil(sold.length / 3)).forEach((id, i) => { got[id] = i < golden ? 3 : i < full ? 2 : 1; });
      return got;
    },
    path: 'games/shop/index.html',
    icon: '🛒',
    color: '#ff9f1c',
    name: { ca: 'El mercat de la Guardiola', es: 'El mercado de Hucha', en: "Penny's Market" },
    tagline: { ca: 'Euros, cèntims i canvi', es: 'Euros, céntimos y cambio', en: 'Euros, cents & change' },
    guide: {
      ca: "Suma preus, tria un cistell amb els doblers que tens i revisa el canvi. Practica el càlcul mental amb euros i cèntims.",
      es: "Suma precios, elige una cesta con el dinero que tienes y revisa el cambio. Practica el cálculo mental con euros y céntimos.",
      en: "Add prices, choose a basket you can afford and check the change. Practise mental maths with euros and cents.",
    },
  },
  {
    id: 'monsters',
    shelf: 'english',
    plot: 2,
    path: 'games/monsters/index.html',
    go: true,
    corner: 12,
    icon: '👾',
    color: '#9b5de5',
    name: { ca: "L'escola dels monstres", es: 'La escuela de los monstruos', en: 'Monster School' },
    tagline: { ca: 'Anglès amb monstres', es: 'Inglés con monstruos', en: 'English with monsters' },
    guide: {
      ca: "Llegeix i escolta en anglès com és el monstre, com va vestit, com se sent i què pot fer, i el construeix. Treballa la comprensió en anglès amb les paraules de l'escola.",
      es: "Lee y escucha en inglés cómo es el monstruo, qué ropa lleva, cómo se siente y qué puede hacer, y lo construye. Trabaja la comprensión en inglés con las palabras del colegio.",
      en: "Read and hear in English what the monster looks like, wears, feels and can do, then build it. Practises understanding English with the words from school.",
    },
  },
  {
    id: 'detective',
    shelf: 'language',
    plot: 7,
    corner: 23,
    // each animal she had caught before the house was on the island lives there, golden if one of its cases was; and the secret friends she had met
    before(read) {
      const who = ['fox', 'cat', 'rabbit', 'bear', 'panda', 'tiger', 'mouse', 'dog', 'koala', 'frog', 'pig', 'monkey', 'wolf', 'deer', 'raccoon', 'cow', 'seal', 'otter', 'lion', 'hedgehog'];
      const faces = [...'🦊🐱🐰🐻🐼🐯🐭🐶🐨🐸🐷🐵🐺🦌🦝🐮🦭🦦🦁🦔'], got = {}, list = (x) => (x && typeof x === 'object' ? Object.values(x) : []).filter((c) => c && typeof c === 'object');
      const met = read('mellis.detective.friend', null) || {}, stars = Array.isArray(met.stars) ? met.stars : [];
      [...list(read('mellis.detective.cases', null)), ...list(read('mellis.detective.caught', null))].forEach((c) => {
        const id = who[c.s ? faces.indexOf(c.s.animal) : c.who];
        if (id) got[id] = c.g ? 3 : got[id] || 1;
      });
      ['bru', 'guspira', 'gota'].slice(0, Math.max(0, Number(met.story) || 0)).forEach((id, i) => { got[id] = [1, 2, 3].includes(stars[i]) ? stars[i] : 1; });
      return got;
    },
    path: 'games/detective/index.html',
    go: true,
    icon: '🕵️',
    color: '#ff9f1c',
    name: { ca: 'Agència de detectives', es: 'Agencia de detectives', en: 'Detective Agency' },
    tagline: { ca: 'Rastres, sospitosos i misteris', es: 'Rastros, sospechosos y misterios', en: 'Traces, suspects & mysteries' },
    guide: {
      ca: "Cerca rastres amb la llanterna, en treu pistes i descobreix qui ha estat; també pot crear un cas per a la germana. Treballa la lògica, la lectura atenta, els nombres fins al 999 i els plànols.",
      es: "Busca rastros con la linterna, saca pistas y descubre quién ha sido; también puede crear un caso para su hermana. Trabaja la lógica, la lectura atenta, los números hasta el 999 y los planos.",
      en: "Look for traces with a torch, turn them into clues and find out who did it; she can also make a case for her sister. Practises logic, careful reading, numbers up to 999 and maps.",
    },
  },
  {
    id: 'clock',
    shelf: 'maths',
    go: true,
    plot: 2,
    path: 'games/clock/index.html',
    corner: 24,
    icon: '🕰️',
    color: '#e76f51',
    name: { ca: 'Rellotgeria Tic-Tac', es: 'Relojería Tic-Tac', en: 'Tick-Tock Clock Shop' },
    tagline: { ca: 'Aprèn a llegir el rellotge', es: 'Aprende a leer el reloj', en: 'Learn to tell the time' },
    guide: {
      ca: "Posa les agulles, practica els quarts catalans (4:15 ↔ un quart de cinc), ordena un dia al poble i calcula durades. Treballa llegir el rellotge i entendre el temps.",
      es: "Pon las agujas, practica los cuartos (4:15 ↔ las cuatro y cuarto), ordena un día en el pueblo y calcula duraciones. Trabaja leer el reloj y entender el tiempo.",
      en: "Set the hands, practise quarters (4:15 ↔ quarter past four), order a day in town and work out durations. Practises telling the time and elapsed time.",
    },
  },
  {
    id: 'crafts',
    shelf: 'make',
    plot: 2,
    path: 'games/crafts/index.html',
    go: true,
    icon: '✂️',
    corner: 12,
    color: '#3d8a6b',
    name: { ca: 'Taller Mellis', es: 'Taller Mellis', en: 'Mellis Craft Workshop' },
    tagline: { ca: 'Manualitats de paper pas a pas', es: 'Manualidades de papel paso a paso', en: 'Paper crafts step by step' },
    guide: {
      ca: "Manualitats de paper de veritat, pas a pas, amb un dibuix per a cada pas. Amb una foto, la manualitat cobra vida. Treballa seguir instruccions, la motricitat fina i provar coses.",
      es: "Manualidades de papel de verdad, paso a paso, con un dibujo para cada paso. Con una foto, la manualidad cobra vida. Trabaja seguir instrucciones, la motricidad fina y probar cosas.",
      en: "Real paper crafts, step by step, with a drawing for each step. With a photo, the craft comes alive. Practises following instructions, fine motor skills and trying things out.",
    },
  },
  {
    id: 'cheetah',
    corner: 12,
    shelf: 'maths',
    plot: 5,
    path: 'games/cheetah/index.html',
    go: true,
    icon: '🐆',
    color: '#e9a23b',
    name: { ca: 'El circuit de na Chita', es: 'El circuito de Chita', en: "Chita's Circuit" },
    tagline: { ca: 'Corre i encerta sumes i paraules', es: 'Corre y acierta sumas y palabras', en: 'Run through sums and words' },
    guide: {
      ca: "Una cursa en què s'ha de posar al carril de la resposta correcta. Treballa el càlcul ràpid i l'ortografia.",
      es: "Una carrera en la que hay que ponerse en el carril de la respuesta correcta. Trabaja el cálculo rápido y la ortografía.",
      en: "A race where she moves into the lane with the right answer. Practises quick maths and spelling.",
    },
  },
  {
    id: 'reading',
    shelf: 'language',
    plot: 2,
    corner: 16,
    // before the village was on the island: each book she had read brings the first of its story, golden if the book was, and each one she
    // had mended the second, with the stars of that day. The books stay in the game's keys (mellis.reading.*) and the village reads them there
    before(read) {
      const HOME = { dragon: ['drac', 'oliba'], alien: ['alien', 'pizza'], sock: ['mixa', 'ca'], umbrella: ['padrina', 'cabra'], fridge: ['paco', 'ratoli'], robot: ['bolt', 'mestra'], siurell: ['siurell', 'batle'], geganta: ['tonina', 'capgros'] }, got = {};
      const list = (key) => { const x = read(key, []); return Array.isArray(x) ? x : []; }, gold = list('mellis.reading.gold'), books = read('mellis.reading.books', null) || {};
      for (const id of [...list('mellis.reading.done'), ...gold]) if (Object.hasOwn(HOME, id)) got[HOME[id][0]] = gold.includes(id) ? 3 : 1;
      for (const id of Object.keys(HOME)) { const f = books[id] && books[id].fixed; if (f) got[HOME[id][1]] = Math.max(1, Math.min(3, Number(f.stars) || 1)); }
      return got;
    },
    path: 'games/reading/index.html',
    go: true,
    icon: '📖',
    color: '#3a86ff',
    name: { ca: 'Contes en veu alta', es: 'Cuentos en voz alta', en: 'Read-Aloud Stories' },
    tagline: { ca: 'Llegeix i tria què passa', es: 'Lee y elige qué pasa', en: 'Read and choose what happens' },
    guide: {
      ca: "Contes divertits per llegir en veu alta, amb una pregunta al final i un llibre que s'ha d'arreglar: posar-ne les pàgines en ordre i trobar les paraules que falten. Treballa la fluïdesa i la comprensió lectora.",
      es: "Cuentos divertidos para leer en voz alta, con una pregunta al final y un libro que hay que arreglar: poner sus páginas en orden y encontrar las palabras que faltan. Trabaja la fluidez y la comprensión lectora.",
      en: "Funny stories to read out loud, with a question at the end and a book to repair: put its pages in order and find the missing words. Practises reading fluency and comprehension.",
    },
  },
  {
    id: 'press',
    go: true,
    shelf: 'language',
    plot: 3,
    corner: 12,
    // the books she had printed: each brings a helper she does not have yet, golden the golden ones first (they stay her books, and the heroes of the workshop)
    before(read, mine) {
      const had = Object.values(read('mellis.press.old', null) || read('mellis.press.books', null) || {}).filter((b) => b && typeof b === 'object'), got = {};
      const won = had.map((b) => [b.g ? 3 : 0, (b.ca || 0) + (b.es || 0) + (b.en || 0)]).filter(([g, n]) => g || n > 0).map(([g, n]) => g || (n > 1 ? 2 : 1)).sort((a, b) => b - a);
      ['pump', 'copy', 'flip', 'roller', 'motor', 'mixer', 'stamp', 'plane', 'scissors', 'glue', 'letters', 'rewind'].filter((id) => !mine[id]).slice(0, won.length).forEach((id, i) => { got[id] = won[i]; });
      return got;
    },
    path: 'games/press/index.html',
    icon: '🖨️',
    color: '#6a4fd0',
    name: { ca: 'La impremta boja', es: 'La imprenta loca', en: 'The Silly Press' },
    tagline: { ca: 'Fes pàgines que cobren vida', es: 'Haz páginas que cobran vida', en: 'Make pages that come alive' },
    guide: {
      ca: "Separa paraules, ordena frases i hi posa les lletres que falten; després rellegeix la pàgina i la imprimeix. Treballa l'ortografia, la construcció de frases i repassar abans d'entregar.",
      es: "Separa palabras, ordena frases y pone las letras que faltan; después relee la página y la imprime. Trabaja la ortografía, la construcción de frases y repasar antes de entregar.",
      en: "She splits words, puts sentences in order and fills in missing letters, then rereads the page and prints it. Practises spelling, building sentences and checking before handing in.",
    },
  },
  {
    id: 'puppets',
    shelf: 'english',
    plot: 5,
    go: true,
    corner: 12,
    // before the theatre was on the island: each play she had performed brings one of its company (as golden as its poster), and so does
    // each different costume won. The posters, the stamps, the costumes and the films stay in the game: the theatre reads them there
    before(read, mine) {
      const old = read('mellis.puppets.old', null) || {}, plays = old.plays || read('mellis.puppets.plays', null) || {}, list = old.list || read('mellis.puppets', null), best = {}, costumes = new Set(), got = {};
      for (const k of Object.keys(plays)) { const id = k.split('::')[0]; if (['turnip', 'pigs', 'goldilocks', 'gingerbread'].includes(id)) best[id] = Math.max(best[id] || 1, Math.min(3, (plays[k] && plays[k].stars) || 1)); }
      for (const x of Array.isArray(list) ? list : []) for (const [unit, n] of Object.entries((x && x.units) || {})) if (n >= 3) costumes.add(unit);
      const won = [...Object.values(best).sort((a, b) => b - a), ...[...costumes].map(() => 2)];
      ['light', 'drum', 'rain', 'trap', 'painter', 'wind', 'tailor', 'music', 'thunder', 'fly', 'prompter', 'usher'].filter((id) => !mine[id]).slice(0, won.length).forEach((id, i) => { got[id] = won[i]; });
      return got;
    },
    path: 'games/puppets/index.html',
    icon: '🎭',
    color: '#c0392b',
    name: { ca: 'Teatre de titelles', es: 'Teatro de títeres', en: 'Puppet Show' },
    tagline: { ca: 'Titelles de fil, obres i unitats en anglès', es: 'Títeres de hilo, obras y unidades en inglés', en: 'String puppets, plays & English units' },
    guide: {
      ca: "Mou els titelles de fil (fins a dos alhora amb dos dits), grava el teu propi espectacle, representa quatre contes en anglès amb el teu titella dins el repartiment i practica les unitats de l'escola i nous temes interactius.",
      es: "Mueve los títeres de hilo (hasta dos a la vez con dos dedos), graba tu propio espectáculo, representa cuatro cuentos en inglés con tu títere en el reparto y practica las unidades del cole y nuevos temas interactivos.",
      en: "Move string puppets (two at once with two fingers), record your own show, perform four folk-tale plays in English with your puppet in the cast, and practise school units plus interactive extra topics.",
    },
  },
  {
    id: 'passport',
    shelf: 'language',
    plot: 5,
    corner: 12,
    // each book the family had stamped brings one of the crew, the oldest first; from the thirteenth on, they turn golden. The books stay as they are
    before(read) {
      const IDS = ['worm', 'gull', 'ghost', 'turtle', 'octopus', 'crab', 'genie', 'cloud', 'jack', 'firefly', 'giraffe', 'moon'], w = read('mellis.world', {}), list = read('mellis.passport.books', []);
      const by = ((((w && w.c) || {}).passport || {}).s || {}).by || {}, old = (Array.isArray(list) ? list : []).filter((b) => b && !by[b.id]);
      return Object.fromEntries(IDS.slice(0, old.length).map((id, i) => [id, old.length > IDS.length + i ? 3 : 2]));
    },
    path: 'games/passport/index.html',
    go: true,
    icon: '🛂',
    color: '#2a9d8f',
    name: { ca: 'Passaport lector', es: 'Pasaporte lector', en: 'Reading Passport' },
    tagline: { ca: 'Els llibres que llegim en família', es: 'Los libros que leemos en familia', en: 'The books we read as a family' },
    guide: {
      ca: "El passaport de la família per als llibres de paper: afegiu-los, digau què us han semblat i segellau-los. Cada llibre té la seva terra, i el dau us fa parlar de la història. Anima a llegir plegats.",
      es: "El pasaporte de la familia para los libros de papel: añadidlos, decid qué os han parecido y selladlos. Cada libro tiene su tierra, y el dado os hace hablar de la historia. Anima a leer juntos.",
      en: "The family's passport for paper books: add them, say what you thought and stamp them. Every book gets a land of its own, and the die gets you talking about the story. Encourages reading together.",
    },
  },
  {
    id: 'radio',
    shelf: 'make',
    plot: 4,
    corner: 12,
    // One singer for each premiere of before the island, as golden as those of today; the shows stay where they are, and are its boats
    before: (read, mine) => {
      const n = Math.max(0, Math.floor(+(read('mellis.radio.old', null) ?? read('mellis.radio.premieres', 0)) || 0));
      return Object.fromEntries(['shell', 'balloon', 'walrus', 'alien', 'lizard', 'fish', 'goat', 'gulls', 'disc', 'snail', 'megaphone', 'hen'].filter((id) => !mine[id]).slice(0, n).map((id) => [id, 3]));
    },
    path: 'games/radio/index.html',
    go: true,
    icon: '📻',
    color: '#6a4c93',
    name: { ca: 'Ràdio Mellis', es: 'Radio Mellis', en: 'Radio Mellis' },
    tagline: { ca: 'Contes i teatre a la ràdio', es: 'Cuentos y teatro en la radio', en: 'Radio stories and plays' },
    guide: {
      ca: "Llegiu una obra en família (n'hi ha de curtes per a dues) o escriviu un conte de tres frases en un full, revisau-lo i posau-hi veu. Practicau la lectura expressiva, l'escriptura i l'ortografia.",
      es: "Leed una obra en familia (las hay cortas para dos) o escribid un cuento de tres frases en una hoja, revisadlo y ponedle voz. Practicad la lectura expresiva, la escritura y la ortografía.",
      en: "Perform a family play (there are short ones for two) or write a three-sentence story on paper, check it and record it. Practises expressive reading, storytelling, spelling and self-editing.",
    },
  },
  {
    id: 'pop-pam-pum',
    shelf: 'make',
    plot: 6,
    corner: 12,
    // every unique cover she had collected in mellis.pop-pam-pum.records before the bandstand joined brings its musician
    before(read, mine) {
      const old = read('mellis.pop-pam-pum.old', null);
      const recs = read('mellis.pop-pam-pum.records', null);
      const list = Array.isArray(old) ? old : (Array.isArray(recs) ? recs.map((s) => s && s.cover) : []);
      const ids = ['drum', 'trumpet', 'xylophone', 'maracas', 'tuba', 'flute', 'guitar', 'accordion', 'bagpipe', 'harp', 'conga', 'cymbal'];
      const counts = {}, got = {};
      for (const c of list) if (Number.isInteger(c) && c >= 0 && c < 12) counts[c] = (counts[c] || 0) + 1;
      Object.keys(counts).forEach((c) => { const id = ids[c]; if (id && !mine[id]) got[id] = counts[c] >= 2 ? 2 : 1; });
      return got;
    },
    path: 'games/pop-pam-pum/index.html',
    go: true,
    icon: '🐙',
    color: '#008d94',
    name: { ca: 'Pop, pam, pum!', es: 'Pop, pam, pum!', en: 'Pop, pam, pum!' },
    tagline: { ca: 'Una orquestra en família', es: 'Una orquesta en familia', en: 'The Octopus Orchestra' },
    guide: {
      ca: "Inventau ritmes amb les mans, els genolls i els peus i feis torns per dirigir l’orquestra. Practicau la pulsació, la coordinació i l’escolta.",
      es: "Inventad ritmos con las manos, las rodillas y los pies y turnaos para dirigir la orquesta. Practicad el pulso, la coordinación y la escucha.",
      en: "Make rhythms with claps, knee taps and stomps and take turns conducting. Practises keeping a steady beat, coordination and listening to each other.",
    },
  },
  {
    id: 'hat',
    shelf: 'make',
    plot: 7,
    corner: 12,
    // the twelve hats from before the island (mellis.hat.hats: { 0..11: 1 won | 2 golden })
    before(read) {
      const ids = ['tophat', 'sunhat', 'cap', 'helmet', 'grad', 'cowboy', 'party', 'witch', 'chef', 'guard', 'santa', 'crown'];
      const old = read('mellis.hat.hats', null), got = {};
      if (old && typeof old === 'object' && !Array.isArray(old)) {
        ids.forEach((id, i) => { const v = old[i] || old[String(i)]; if (v === 1 || v === 2) got[id] = v === 2 ? 3 : 1; });
      }
      return got;
    },
    path: 'games/hat/index.html',
    go: true,
    icon: '🎩',
    color: '#b23a78',
    name: { ca: 'Què tenc al cap?', es: '¿Qué tengo en la cabeza?', en: "What's on my head?" },
    tagline: { ca: 'Endevina la carta en família', es: 'Adivina la carta en familia', en: 'Guess the card as a family' },
    guide: {
      ca: "Un jugador du el mòbil al front i els altres li expliquen la carta sense dir la paraula. Treballa descriure, escoltar i deduir, amb el vocabulari de les lliçons.",
      es: "Uno lleva el móvil en la frente y los demás le explican la carta sin decir la palabra. Trabaja describir, escuchar y deducir, con el vocabulario de las lecciones.",
      en: "One player holds the phone on their forehead and the others describe the card without saying the word. Practises describing, listening and working things out, with the lessons' words.",
    },
  },
  {
    id: 'cards',
    shelf: 'make',
    plot: 5,
    corner: 16,
    // Three Wonder Cards for each friend. Its own picture is first.
    packs: {
      tri: ['d01','d04','d06'], stego: ['d02','d03','d07'], ptera: ['d09','d10','d11'], rex: ['d12','d05','d08'],
      wheel: ['i01','i02','i04'], balloon: ['i08','i03','i05'], plane: ['i10','i07','i11'], rocket: ['i12','i06','i09'],
      sun: ['s01','s03','s11'], moon: ['s02','s07','s08'], saturn: ['s05','s04','s09'], comet: ['s06','s10','s12'],
      serra: ['w01','w02','w05'], reef: ['w03','w07','w11'], sand: ['w04','w08','w10'], fuji: ['w09','w06','w12'],
    },
    // The game loads this catalogue too, before its first deal. Later packs have their own parcels.
    before(read, mine) {
      if (Object.keys(mine).length) return {};
      const album = read('mellis.cards.album', null) || {}, got = {};
      for (const [id, cards] of Object.entries(this.packs)) {
        const won = cards.map((key) => album[key]).filter((v) => v === 1 || v === 2);
        if (won.length) got[id] = won.includes(2) ? 3 : Math.min(won.length, 2);
      }
      return got;
    },
    path: 'games/cards/index.html',
    go: true,
    icon: '🃏',
    color: '#1f8a68',
    name: { ca: 'La baralla de la Pica', es: 'La baraja de Pica', en: "Pip's Card Deck" },
    tagline: { ca: 'Cartes en equip i cromos de meravelles', es: 'Cartas en equipo y cromos de maravillas', en: 'Team card combos & Wonder Cards' },
    guide: {
      ca: "Un joc de cartes cooperatiu per a 2 o 3 jugadors: combinau les mans obertes i el mercat per superar 5 objectius i obrir un sobre de cromos. Treballa càlcul mental, classificació, vocabulari i jugar en equip.",
      es: "Un juego de cartas cooperativo para 2 o 3 jugadores: combinad las manos abiertas y el mercado para superar 5 objetivos y abrir un sobre de cromos. Trabaja cálculo mental, clasificación, vocabulario y jugar en equipo.",
      en: "A cooperative card game for 2 or 3 players: combine open hands and the market to beat 5 targets and rip open a pack of Wonder Cards. Practises mental maths, sorting, vocabulary and teamwork.",
    },
  },
];

// "Aprenem" (we learn): school subjects as short interactive lessons, one card per unit.
window.MELLIS_LEARN = [
  {
    id: 'animals',
    shelf: 'world',
    plot: 2,
    corner: 12,
    // the twelve that live on the island and had already come to her notebook, as golden as there; the other sixteen are its small neighbours, read from the notebook itself
    before(read) {
      const won = (read('mellis.animals.old', null) || read('mellis.animals.reserve', null) || {}).won || {}, got = {};
      ['tortuga', 'dofi', 'flamenc', 'ferreret', 'trencapinyons', 'careta', 'ratpenat', 'cavallet', 'sargantana', 'virot', 'anfos', 'voltor'].forEach((id) => { if (won[id] === 1 || won[id] === 2) got[id] = won[id] === 2 ? 3 : 1; });
      return got;
    },
    path: 'learn/animals/index.html',
    go: true,
    icon: '🐾',
    color: '#3fb36b',
    name: { ca: 'Els animals', es: 'Los animales', en: 'Animals' },
    tagline: { ca: 'La reserva natural de les illes', es: 'La reserva natural de las islas', en: 'A nature reserve on the islands' },
    guide: {
      ca: "Sis missions a una reserva amb animals i plantes de les Balears: fa fotos, prova becs, fa créixer un arbre, cuida una platja i veu què passa quan falta algú.",
      es: "Seis misiones en una reserva con animales y plantas de Baleares: hace fotos, prueba picos, hace crecer un árbol, cuida una playa y ve qué pasa cuando falta alguien.",
      en: "Six missions in a reserve with real animals and plants of the Balearic Islands: she takes photos, tries beaks, grows a tree, looks after a beach and sees what happens when one is missing.",
    },
  },
  {
    id: 'body',
    shelf: 'world',
    go: true,
    plot: 5,
    corner: 12,
    // every six stickers of the album she had before the giant was on the island: one of his inhabitants, golden for every place with three stars
    before(read, mine) {
      const old = read('mellis.body.old', null) || { stickers: read('mellis.body.stickers', null), lessons: read('mellis.body.lessons', null) }, got = {};
      const n = Object.values(old.stickers || {}).filter((x) => x === 1).length, best = Object.values(old.lessons || {}).filter((x) => x > 0).sort((a, b) => b - a);
      ['hiccup', 'bone', 'microbe', 'gas', 'red', 'yawn', 'muscle', 'snot', 'butterfly', 'neuron', 'shiver', 'white']
        .filter((id) => !mine[id]).slice(0, Math.ceil(n / 6)).forEach((id, i) => { got[id] = Math.min(3, best[i] || 1); });
      return got;
    },
    path: 'learn/body/index.html',
    icon: '🫀',
    color: '#ff6fb5',
    name: { ca: 'El cos humà', es: 'El cuerpo humano', en: 'The Human Body' },
    tagline: { ca: 'Un viatge per dins na Bruna', es: 'Un viaje por dentro de Bruna', en: 'A journey inside Bruna' },
    guide: {
      ca: "Entra dins el cos de na Bruna i el fa funcionar: sentits, ossos, cor, digestió, plats equilibrats, seguretat a casa, descans i emocions.",
      es: "Entra en el cuerpo de Bruna y lo hace funcionar: sentidos, huesos, corazón, digestión, platos equilibrados, seguridad en casa, descanso y emociones.",
      en: "She goes inside Bruna's body and makes it work: senses, bones, heart, digestion, balanced meals, safety at home, rest and feelings.",
    },
  },
  {
    id: 'town',
    shelf: 'world',
    plot: 7,
    corner: 12,
    path: 'learn/town/index.html',
    go: true,
    icon: '🏘️',
    color: '#ff9f1c',
    name: { ca: 'El meu poble', es: 'Mi pueblo', en: 'My Town' },
    tagline: { ca: 'Avui el dus tu', es: 'Hoy lo llevas tú', en: 'Today you\'re in charge' },
    guide: {
      ca: "Du la gent on l'ajudaran, llegeix el plànol des del globus, programa un robot i viatja al poble d'abans. Practica llocs i oficis, plànols, història i convivència.",
      es: "Lleva a la gente adonde puedan ayudarla, lee el plano desde el globo, programa un robot y viaja al pueblo de antes. Practica lugares y oficios, planos, historia y convivencia.",
      en: "She takes people to whoever can help them, reads the plan from a balloon, programs a robot and travels to the town of long ago. Practises places and jobs, maps, history and getting on together.",
    },
    // each place whose sign she had learned brings the neighbour who works there; with their job too, at the second level
    before(read) {
      const old = read('mellis.town.old', null) || read('mellis.town.learned', null) || {}, places = old.places || {}, jobs = old.jobs || {}, got = {};
      const WHO = { bakery: 'baker', school: 'teacher', health: 'doctor', park: 'gardener' };
      ['bakery', 'park', 'fire', 'post', 'library', 'health', 'police', 'market', 'school', 'pharmacy', 'station', 'townhall'].forEach((id) => {
        const n = (places[id] ? 1 : 0) + (jobs[id] ? 1 : 0);
        if (n) got[WHO[id] || id] = n;
      });
      return got;
    },
  },
  {
    id: 'friends',
    shelf: 'world',
    plot: 4,
    corner: 18,
    // each friend she had helped before the almond tree was on the island, golden if that lesson had its three stars
    before(read) {
      const hearts = read('mellis.friends.stickers', null) || {}, best = read('mellis.friends.lessons', null) || {}, got = {};
      ['nur', 'jan', 'laia', 'biel', 'aina', 'pol', 'marc', 'bel', 'samir', 'tomeu', 'lin', 'nil', 'luka', 'martina', 'toni', 'neus', 'sira', 'guiem']
        .forEach((id, i) => { const l = Math.floor(i / 3) + 1; if (hearts[`${l}-${i % 3}`]) got[id] = best[l] === 3 ? 3 : 1; });
      return got;
    },
    path: 'learn/friends/index.html',
    go: true,
    icon: '💛',
    color: '#c2185b',
    name: { ca: 'Bons amics', es: 'Buenos amigos', en: 'Good Friends' },
    tagline: { ca: 'Amistat i emocions', es: 'Amistad y emociones', en: 'Friendship & feelings' },
    guide: {
      ca: "Divuit històries d'escola: tria què fa, ho fa amb el dit, veu com se sent l'altre i pot tornar enrere. Posa nom a les emocions i aprèn a calmar-se respirant.",
      es: "Dieciocho historias de colegio: elige qué hace, lo hace con el dedo, ve cómo se siente el otro y puede volver atrás. Pone nombre a las emociones y aprende a calmarse respirando.",
      en: "Eighteen school stories: she chooses what to do, does it with her finger, sees how the other one feels and can go back. She names feelings and learns to calm down by breathing.",
    },
  },
];

// The shelves: the school subjects, in this order (the island's list and the families page). Every game and lesson has one `shelf`.
window.MELLIS_SHELVES = [
  { id: 'maths', icon: '🔢', color: '#ff9f1c', name: { ca: 'Números', es: 'Números', en: 'Numbers' } },
  { id: 'language', icon: '🔤', color: '#9b5de5', name: { ca: 'Lletres i contes', es: 'Letras y cuentos', en: 'Words & stories' } },
  { id: 'english', icon: '🇬🇧', color: '#3a86ff', name: { ca: 'English', es: 'English', en: 'English' } },
  { id: 'world', icon: '🌍', color: '#3fb36b', name: { ca: 'El món', es: 'El mundo', en: 'Our world' } },
  { id: 'make', icon: '🎨', color: '#ff6fb5', name: { ca: 'En família', es: 'En familia', en: 'Family time' } },
];
