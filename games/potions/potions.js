(function () {
  const M = window.Mellis;
  const SHELF = window.POTIONS_SHELF;
  const ROUND = 10;                       // correct answers needed per potion (levels 1–6)
  const STORE_KEY = 'mellis.potions.creatures';
  const GOLD_KEY = 'mellis.potions.gold';      // creatures won with ⭐⭐⭐

  // The creatures that hatch from finished potions and live in the garden (30 original + 8 new = 38)
  const CREATURES = [
    { e: '🐉', ca: 'Drac Flamet', es: 'Dragón Llamita', en: 'Flamey the Dragon' },
    { e: '🦄', ca: 'Unicorn Purpurina', es: 'Unicornio Purpurina', en: 'Glitter the Unicorn' },
    { e: '🐙', ca: 'Pop Gargot', es: 'Pulpo Garabato', en: 'Squiggle the Octopus' },
    { e: '🦖', ca: 'Rex Ronc', es: 'Rex Ronquido', en: 'Snory Rex' },
    { e: '🐸', ca: 'Gripau Saltiri', es: 'Sapo Saltarín', en: 'Hoppy the Toad' },
    { e: '🦊', ca: 'Guineu Llumí', es: 'Zorra Cerilla', en: 'Matchstick the Fox' },
    { e: '🐼', ca: 'Panda Mandra', es: 'Panda Pereza', en: 'Lazy the Panda' },
    { e: '🦋', ca: 'Papallona Ventall', es: 'Mariposa Abanico', en: 'Flutter the Butterfly' },
    { e: '🐢', ca: 'Tortuga Calma', es: 'Tortuga Calma', en: 'Easy the Turtle' },
    { e: '🦉', ca: 'Òliba Ulleres', es: 'Lechuza Gafitas', en: 'Specs the Owl' },
    { e: '🐳', ca: 'Balena Esquitx', es: 'Ballena Salpicón', en: 'Splash the Whale' },
    { e: '👾', ca: 'Marcià Bip', es: 'Marciano Bip', en: 'Beep the Alien' },
    { e: '🐝', ca: 'Abella Zum', es: 'Abeja Zum', en: 'Buzz the Bee' },
    { e: '🦩', ca: 'Flamenc Rosa', es: 'Flamenco Rosa', en: 'Rosy the Flamingo' },
    { e: '🐧', ca: 'Pingüí Patí', es: 'Pingüino Patín', en: 'Skate the Penguin' },
    { e: '🦔', ca: 'Eriçó Punxa', es: 'Erizo Pincho', en: 'Prickle the Hedgehog' },
    { e: '🦕', ca: 'Bronto Coll-llarg', es: 'Bronto Cuellilargo', en: 'Longneck the Dino' },
    { e: '🐨', ca: 'Koala Son', es: 'Koala Sueño', en: 'Sleepy the Koala' },
    { e: '🦥', ca: 'Peresós Mandrós', es: 'Perezoso Remolón', en: 'Dozy the Sloth' },
    { e: '🦦', ca: 'Llúdriga Remolí', es: 'Nutria Remolino', en: 'Swirl the Otter' },
    { e: '🦭', ca: 'Foca Pilota', es: 'Foca Pelota', en: 'Bouncy the Seal' },
    { e: '🦜', ca: 'Lloro Xerraire', es: 'Loro Charlatán', en: 'Chatty the Parrot' },
    { e: '🐞', ca: 'Marieta Puntets', es: 'Mariquita Puntitos', en: 'Dotty the Ladybird' },
    { e: '🦀', ca: 'Cranc Pinça', es: 'Cangrejo Pinza', en: 'Pinchy the Crab' },
    { e: '🐌', ca: 'Cargol Bavós', es: 'Caracol Babosín', en: 'Slimy the Snail' },
    { e: '🦚', ca: 'Paó Plomes', es: 'Pavo Plumas', en: 'Feathers the Peacock' },
    { e: '🐡', ca: 'Peix Globus', es: 'Pez Globo', en: 'Puffy the Pufferfish' },
    { e: '🦈', ca: 'Tauró Dentetes', es: 'Tiburón Dientecitos', en: 'Toothy the Shark' },
    { e: '👻', ca: 'Fantasmet Buh', es: 'Fantasmita Bu', en: 'Boo the Ghost' },
    { e: '🐇', ca: 'Conill Saltó', es: 'Conejo Saltón', en: 'Bounce the Bunny' },
    // New creatures added with levels 7 & 8 (indices 30..37)
    { e: '🦇', ca: 'Ratpenat Xiulet', es: 'Murciélago Silbón', en: 'Whistle the Bat' },
    { e: '🦎', ca: 'Sargantana Llamp', es: 'Lagartija Rayo', en: 'Zippy the Lizard' },
    { e: '🦢', ca: 'Cigne Ploma', es: 'Cisne Pluma', en: 'Feather the Swan' },
    { e: '🐬', ca: 'Dofí Ona', es: 'Delfín Ola', en: 'Wave the Dolphin' },
    { e: '🦘', ca: 'Cangur Bot', es: 'Canguro Bote', en: 'Boing the Kangaroo' },
    { e: '🦙', ca: 'Llama Núvol', es: 'Llama Nube', en: 'Cloud the Llama' },
    { e: '🦒', ca: 'Girafa Estel', es: 'Jirafa Estrella', en: 'Starry the Giraffe' },
    { e: '🦌', ca: 'Cérvol Branca', es: 'Ciervo Rama', en: 'Twig the Deer' },
  ];
  const NEW_CREATURE_START = 30;
  const COLORS = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#9b5de5', '#ff9f1c', '#3a86ff', '#7bd389'];
  // Vibrant high-contrast bottle colours for the shelf (white text stays crisp on all of them)
  const SHELF_COLORS = ['#e03e8c', '#18998c', '#8246d6', '#e07a16', '#2b73e8', '#2d995b'];

  const TEXT = {
    title: { ca: 'Laboratori de pocions', es: 'Laboratorio de pociones', en: 'Potion Lab' },
    ask: { ca: 'Tria un nivell!', es: '¡Elige un nivel!', en: 'Pick a level!' },
    l1: { ca: 'Fins a 20', es: 'Hasta 20', en: 'Up to 20' },
    l2: { ca: 'Fins a 100', es: 'Hasta 100', en: 'Up to 100' },
    l3: { ca: 'Repte 100', es: 'Reto 100', en: '100 Challenge' },
    l4: { ca: 'Ingredient secret', es: 'Ingrediente secreto', en: 'Secret ingredient' },
    l5: { ca: 'Doble i meitat', es: 'Doble y mitad', en: 'Double & half' },
    l5sub: { ca: '🪞 doble · meitat', es: '🪞 doble · mitad', en: '🪞 double · half' },
    l6: { ca: 'Salts màgics', es: 'Saltos mágicos', en: 'Magic hops' },
    l7: { ca: 'El prestatge', es: 'El estante', en: 'The shelf' },
    l8: { ca: 'La sèrie trencada', es: 'La serie rota', en: 'Broken series' },
    asc: { ca: 'Del petit al gran', es: 'Del pequeño al grande', en: 'Smallest to largest' },
    desc: { ca: 'Del gran al petit', es: 'Del grande al pequeño', en: 'Largest to smallest' },
    seriesPrompt: { ca: 'Completa la sèrie', es: 'Completa la serie', en: 'Complete the series' },
    stir: { ca: 'Remena!', es: '¡Remueve!', en: 'Stir!' },
    double: { ca: 'El doble de {n}', es: 'El doble de {n}', en: 'Double {n}' },
    half: { ca: 'La meitat de {n}', es: 'La mitad de {n}', en: 'Half of {n}' },
    win: { ca: 'Poció a punt! Un nou amic!', es: '¡Poción lista! ¡Un nuevo amigo!', en: 'Potion ready! A new friend!' },
    garden: { ca: 'El jardí màgic', es: 'El jardín mágico', en: 'The magic garden' },
  };
  // Bruixa Xiruca and her cat Bigotis: funny, never a hint
  const XI = {
    hello: [
      { ca: 'Soc la Xiruca! Fem una poció?', es: '¡Soy Xiruca! ¿Hacemos una poción?', en: "I'm Xiruca! Shall we brew a potion?" },
      { ca: 'Xup-xup! El calder ja bull!', es: '¡Chup-chup! ¡El caldero ya hierve!', en: 'Bubble-bubble! The cauldron is boiling!' },
      { ca: 'Avui farem una poció nova!', es: '¡Hoy haremos una poción nueva!', en: "Let's make a brand new potion!" },
    ],
    shelfHello: [
      { ca: "Quin embolic al prestatge! M'ajudes a ordenar-lo?", es: '¡Qué lío en el estante! ¿Me ayudas a ordenarlo?', en: 'What a mess on the shelf! Can you put it in order?' },
      { ca: "En Bigotis m'ha desordenat les ampolles!", es: '¡Bigotes me ha desordenado las botellas!', en: 'Whiskers jumbled all my bottles!' },
    ],
    seriesHello: [
      { ca: 'Falten dues ampolles a la fila! Quines són?', es: '¡Faltan dos botellas en la fila! ¿Cuáles son?', en: 'Two bottles are missing from the row! Which ones?' },
      { ca: 'Aquesta sèrie està trencada! Com segueix?', es: '¡Esta serie está rota! ¿Cómo sigue?', en: 'This pattern is broken! What goes in the gaps?' },
    ],
    descAlert: { ca: 'Compte! Ara del gran al petit!', es: '¡Ojo! ¡Ahora del grande al pequeño!', en: 'Watch out! Largest to smallest now!' },
    lookAgain: { ca: 'Mira-les bé i remena!', es: '¡Míralas bien y remueve!', en: 'Have a good look and stir!' },
    yes: [
      { ca: 'Bombolles!', es: '¡Burbujas!', en: 'Bubbles!' },
      { ca: 'Perfecte!', es: '¡Perfecto!', en: 'Perfect!' },
      { ca: 'Xup-xup!', es: '¡Chup-chup!', en: 'Bubble-bubble!' },
      { ca: 'Quin color més maco!', es: '¡Qué color más bonito!', en: 'What a lovely colour!' },
      { ca: 'Abracadabra!', es: '¡Abracadabra!', en: 'Abracadabra!' },
    ],
    shelfYes: [
      { ca: 'Oh! Quines espurnes més màgiques!', es: '¡Oh! ¡Qué chispas más mágicas!', en: 'Ooh! What magical sparkles!' },
      { ca: 'Clinc, clinc, bum! Quin prestatge!', es: '¡Clinc, clinc, bum! ¡Qué estante!', en: 'Clink, clink, boom! What a shelf!' },
      { ca: 'Les ampolles canten i tot!', es: '¡Hasta cantan las botellas!', en: 'Even the bottles are singing!' },
      { ca: 'Bum, xup-xup! Quina màgia!', es: '¡Bum, chup-chup! ¡Qué magia!', en: 'Pop, fizz! What magic!' },
    ],
    shelfFinale: { ca: 'Esplèndid! Quina reacció màgica!', es: '¡Espléndido! ¡Qué reacción mágica!', en: 'Splendid! What a magical chain reaction!' },
    no: [
      { ca: 'Uix, quin fum!', es: '¡Uy, qué humo!', en: 'Oops, what smoke!' },
      { ca: 'Puf! Fum de colors!', es: '¡Puf! ¡Humo de colores!', en: 'Poof! Coloured smoke!' },
      { ca: 'Ai, ai, ai… el meu barret!', es: 'Ay, ay, ay… ¡mi sombrero!', en: 'Oh dear… my hat!' },
    ],
    shelfNo: [
      { ca: 'Uix! El prestatge fa pessigolles!', es: '¡Uy! ¡El estante hace cosquillas!', en: 'Oops! The shelf is wobbling!' },
      { ca: 'Bum! Quin núvol de bombolles!', es: '¡Bum! ¡Qué nube de burbujas!', en: 'Poof! What a cloud of bubbles!' },
      { ca: 'Ai, ai, ai… el meu barret!', es: 'Ay, ay, ay… ¡mi sombrero!', en: 'Oh dear… my hat!' },
    ],
    reveal: { ca: 'Era aquesta ampolla!', es: '¡Era esta botella!', en: 'It was this bottle!' },
    revealOrder: { ca: 'Mira com anaven ordenades!', es: '¡Mira cómo iban ordenadas!', en: 'Look at the right order!' },
    revealSeries: { ca: 'Aquestes dues completaven la fila!', es: '¡Estas dos completaban la fila!', en: 'These two completed the row!' },
  };
  const CAT = {
    yes: [{ ca: 'Miau!', es: '¡Miau!', en: 'Meow!' }, { ca: 'Rrrrr…', es: 'Rrrrr…', en: 'Purrr…' }, { ca: 'Fa olor de peix?', es: '¿Huele a pescado?', en: 'Smells like fish?' }],
    chain: [
      { ca: 'Miau! Llums!', es: '¡Miau! ¡Luces!', en: 'Meow! Lights!' },
      { ca: 'No he estat jo!', es: '¡No he sido yo!', en: "Wasn't me!" },
      { ca: 'Quines bombolles!', es: '¡Qué burbujas!', en: 'Ooh, bubbles!' },
      { ca: 'Miau-màgic!', es: '¡Miau-mágico!', en: 'Meow-gical!' },
    ],
    no: [
      { ca: 'Atxim!', es: '¡Achís!', en: 'Achoo!' },
      { ca: 'Miiiau!', es: '¡Miiiau!', en: 'Meeeow!' },
      { ca: 'Les meves orelles!', es: '¡Mis orejas!', en: 'My ears!' },
    ],
  };

  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const { pick, shuffle } = M;

  // ---------- Questions (Levels 1–6, unchanged) ----------
  // 1: within 20. 2: up to 100, no carrying. 3: up to 100, carrying.
  // 4: missing number. 5: doubles & halves. 6: counting by 2, 5, 10.
  function sumQuestion(level) {
    const add = Math.random() < 0.5;
    let a, b;
    if (level === 1) {
      if (add) { a = rand(1, 19); b = rand(1, 20 - a); }
      else { a = rand(5, 20); b = rand(1, a); }
    } else if (level === 2) {
      const kind = pick(['ones', 'tens', 'both']);
      if (add) {
        const t1 = rand(1, 8), u1 = rand(0, 8);
        const t2 = kind === 'ones' ? 0 : rand(1, 9 - t1);
        const u2 = kind === 'tens' ? 0 : rand(1, 9 - u1);
        a = 10 * t1 + u1; b = 10 * t2 + u2;
      } else {
        const t1 = rand(2, 9), u1 = rand(1, 9);
        const t2 = kind === 'ones' ? 0 : rand(1, t1 - 1);
        const u2 = kind === 'tens' ? 0 : rand(1, u1);
        a = 10 * t1 + u1; b = 10 * t2 + u2;
      }
    } else {
      if (add) {
        const u1 = rand(1, 9), u2 = rand(Math.max(1, 10 - u1), 9);
        const t1 = rand(1, 8), t2 = Math.random() < 0.5 ? 0 : rand(0, 8 - t1);
        a = 10 * t1 + u1; b = 10 * t2 + u2;
      } else {
        const u1 = rand(0, 8), u2 = rand(u1 + 1, 9);
        const t1 = rand(2, 9), t2 = Math.random() < 0.5 ? 0 : rand(0, t1 - 1);
        a = 10 * t1 + u1; b = 10 * t2 + u2;
      }
    }
    const op = add ? '+' : '−';
    return { kind: 'sum', parts: [a, op, b, '=', '?'], answer: add ? a + b : a - b, slips: [1, -1, level === 1 ? 2 : 10, level === 1 ? -2 : -10], key: `${a}${op}${b}` };
  }
  function missingQuestion() {
    const add = Math.random() < 0.6;
    let a, b;
    if (Math.random() < 0.5) {          // within 20
      if (add) { a = rand(1, 15); b = rand(1, 20 - a); } else { a = rand(6, 20); b = rand(1, a - 1); }
    } else {                            // tens
      if (add) { a = rand(1, 8) * 10; b = rand(1, 9 - a / 10) * 10; } else { a = rand(3, 10) * 10; b = rand(1, a / 10 - 1) * 10; }
    }
    const c = add ? a + b : a - b;
    const op = add ? '+' : '−';
    // the hidden one: either term of a sum, or what was taken away
    const hideFirst = add && Math.random() < 0.4;
    const parts = hideFirst ? ['?', op, b, '=', c] : [a, op, '?', '=', c];
    const answer = hideFirst ? a : b;
    const big = a >= 10 && a % 10 === 0;
    // a real slip: doing the sum the other way round (adding when it should take away)
    const other = add ? c + (hideFirst ? b : a) : a + c;
    return { kind: 'missing', parts, answer, slips: [1, -1, big ? 10 : 2, big ? -10 : -2], extra: [other], key: parts.join('') };
  }
  function doubleQuestion() {
    if (Math.random() < 0.5) {
      const n = Math.random() < 0.75 ? rand(1, 20) : pick([25, 30, 35, 40, 45, 50]);
      return { kind: 'double', n, answer: n * 2, slips: [1, -1, 2, -2, 10], extra: [n + 2, n], key: 'd' + n };
    }
    const n = Math.random() < 0.75 ? rand(1, 20) * 2 : pick([50, 60, 70, 80, 90, 100]);
    return { kind: 'half', n, answer: n / 2, slips: [1, -1, 2, -2, 5], extra: [n * 2, n - 2], key: 'h' + n };
  }
  function hopQuestion() {
    const step = pick([2, 5, 10]);
    const start = step === 10 ? (Math.random() < 0.5 ? rand(1, 5) * 10 : rand(1, 9) + rand(0, 3) * 10)
      : step * rand(1, step === 2 ? 40 : 14);
    const seq = [0, 1, 2, 3].map((i) => start + i * step).filter((n) => n <= 100);
    if (seq.length < 4) return hopQuestion();
    const hole = Math.random() < 0.7 ? 3 : pick([1, 2]);
    const answer = seq[hole];
    const parts = seq.map((n, i) => (i === hole ? '?' : n));
    const others = [2, 5, 10].filter((s) => s !== step).map((s) => seq[hole - 1 >= 0 ? hole - 1 : 0] + s);
    return { kind: 'hop', parts, answer, slips: [1, -1, step, -step], extra: others, key: parts.join(',') };
  }
  function makeQuestion(lvl) {
    if (lvl <= 3) return sumQuestion(lvl);
    if (lvl === 4) return missingQuestion();
    if (lvl === 5) return doubleQuestion();
    return hopQuestion();
  }

  // Wrong options look like real slips: off by one, off by ten, the wrong step…
  function options(q) {
    const wrong = shuffle((q.extra || []).concat(shuffle(q.slips).map((d) => q.answer + d)))
      // never a number already written in the question
      .filter((n, i, all) => n >= 0 && n <= 100 && n !== q.answer && all.indexOf(n) === i && !(q.parts || []).includes(n));
    return shuffle([q.answer, wrong[0], wrong[1]]);
  }
  function questionHTML(q) {
    const hole = '<span class="q">?</span>';
    if (q.kind === 'double' || q.kind === 'half') {
      return `🪞 ${M.t(q.kind === 'double' ? TEXT.double : TEXT.half).replace('{n}', q.n)} = ${hole}`;
    }
    const sep = q.kind === 'hop' ? ', ' : ' ';
    return (q.kind === 'hop' ? '🦘 ' : '') + q.parts.map((p) => (p === '?' ? hole : p)).join(sep);
  }

  // ---------- Collection ----------
  function owned() {
    return M.store.get(STORE_KEY, []);
  }
  function golden() {
    return M.store.get(GOLD_KEY, []);
  }
  function addTo(key, c) {
    const list = M.store.get(key, []);
    if (!list.includes(c)) list.push(c);
    M.store.set(key, list);
  }
  const creatureOf = (e) => CREATURES.find((c) => c.e === e);

  // ---------- Characters ----------
  const XIRUCA_SVG = `<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M24 130 q2 -36 26 -38 q24 2 26 38 z" fill="#7b4fd6" stroke="#3a3a5c" stroke-width="3"/>
    <path d="M44 96 l6 10 l6 -10" fill="#ffd23f" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M22 66 q-10 18 -4 30 l8 -4 q-4 -12 6 -22 z M78 66 q10 18 4 30 l-8 -4 q4 -12 -6 -22 z" fill="#ff7b3a" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="68" r="24" fill="#ffd9b8" stroke="#3a3a5c" stroke-width="3"/>
    <g fill="#d9824a"><circle cx="38" cy="74" r="1.6"/><circle cx="42" cy="77" r="1.6"/><circle cx="58" cy="77" r="1.6"/><circle cx="62" cy="74" r="1.6"/></g>
    <g class="eyes"><ellipse cx="41" cy="66" rx="3.6" ry="4.6" fill="#3a3a5c"/><ellipse cx="59" cy="66" rx="3.6" ry="4.6" fill="#3a3a5c"/>
      <circle cx="42.4" cy="64.4" r="1.4" fill="#fff"/><circle cx="60.4" cy="64.4" r="1.4" fill="#fff"/></g>
    <path d="M41 80 q9 8 18 0" fill="#ff6f91" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="hat"><path d="M14 52 q36 -12 72 0 q-4 6 -36 8 q-32 -2 -36 -8 z" fill="#5b2a86" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M28 50 L48 6 q6 -6 14 2 q-6 -2 -8 4 L72 50 z" fill="#6a35a0" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/>
      <rect x="28" y="40" width="44" height="8" fill="#2ec4b6" stroke="#3a3a5c" stroke-width="2.5"/>
      <path d="M52 22 l2.5 5 5.5 .8 -4 3.8 1 5.4 -5 -2.6 -5 2.6 1 -5.4 -4 -3.8 5.5 -.8 z" fill="#ffd23f" stroke="#3a3a5c" stroke-width="1.5"/></g>
  </svg>`;
  const CAT_SVG = `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path class="cat-tail" d="M56 70 q22 -4 16 -26 q-2 -8 -8 -6" fill="none" stroke="#2b2b3a" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="40" cy="62" rx="20" ry="16" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2.5"/>
    <path d="M22 34 l2 -18 l12 10 z M58 34 l-2 -18 l-12 10 z" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M25 30 l1.5 -9 l6 5 z M55 30 l-1.5 -9 l-6 5 z" fill="#ff9ec7"/>
    <circle cx="40" cy="38" r="18" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2.5"/>
    <g class="cat-eyes"><ellipse cx="33" cy="36" rx="4" ry="5" fill="#ffd23f"/><ellipse cx="47" cy="36" rx="4" ry="5" fill="#ffd23f"/>
      <ellipse cx="33" cy="36" rx="1.4" ry="4" fill="#2b2b3a"/><ellipse cx="47" cy="36" rx="1.4" ry="4" fill="#2b2b3a"/></g>
    <path d="M38 43 h4 l-2 2.5 z" fill="#ff9ec7"/>
    <path d="M28 44 h-12 M28 47 l-11 3 M52 44 h12 M52 47 l11 3" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`;

  // Picture of 4 stepped bottles + arrow so smallest→largest vs largest→smallest is unmistakable at a glance
  function dirSVG(dir) {
    const heights = dir === 'asc' ? [9, 13, 18, 23] : [23, 18, 13, 9];
    const fills = dir === 'asc'
      ? ['#2ec4b6', '#3a86ff', '#9b5de5', '#e03e8c']
      : ['#e03e8c', '#9b5de5', '#3a86ff', '#2ec4b6'];
    const bottles = heights.map((h, i) => {
      const x = 3 + i * 16;
      const y = 28 - h;
      return `<rect x="${x + 3}" y="${y - 3}" width="6" height="3.5" rx="1.5" fill="#c98b5a" stroke="#3a3a5c" stroke-width="1.4"/>`
        + `<rect x="${x}" y="${y}" width="12" height="${h}" rx="4" fill="${fills[i]}" stroke="#3a3a5c" stroke-width="1.8"/>`;
    }).join('');
    return `<span class="dir-pic" aria-hidden="true"><svg viewBox="0 0 86 30" xmlns="http://www.w3.org/2000/svg">${bottles}`
      + `<path d="M68 16 H81 M76 11 L82 16 L76 21" fill="none" stroke="#3a3a5c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  }

  let sayTimer;
  let lastXiLine = null;
  function xiSay(line, speak) {
    lastXiLine = line;
    const el = $('say');
    el.textContent = M.t(line);
    el.hidden = false;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    if (speak) M.speak(M.spoken(M.t(line)), M.lang);
  }
  function catSay(line) {
    const el = $('cat-say');
    el.textContent = M.t(line);
    el.hidden = false;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { el.hidden = true; }, 1800);
  }
  function bob(id, cls) {
    const el = $(id);
    el.classList.remove('hop', 'super-hop', 'oops'); void el.offsetWidth; el.classList.add(cls);
  }
  function catReact(cls) {
    const el = $('cat');
    el.classList.remove('leap', 'puff'); void el.offsetWidth; el.classList.add(cls);
  }

  // ---------- Game state ----------
  let level = 1, done = 0, current = null, busy = false, seen = new Set();
  let shelfDeck = [];
  let orderItems = [];       // Level 7: 4 items in her current shelf order
  let selectedSlot = null;   // Level 7: 0..3 or null
  let rackItems = [];        // Level 8: 5-6 objects { id, value, color, placedAt }
  let placedByGap = {};      // Level 8: { [gapIndex]: rackItemId | null }
  let selected = null;       // Level 8: { type: 'rack', id } | { type: 'gap', slot } | null
  let suppressClickUntil = 0;

  const isShelfLevel = () => level >= 7;
  const roundTotal = () => (isShelfLevel() ? SHELF.SHELF_ROUND : ROUND);

  // ---------- Text ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    $('ask').textContent = M.t(TEXT.ask);
    [1, 2, 3, 4, 5, 6, 7, 8].forEach((i) => { $(`l${i}-name`).textContent = M.t(TEXT['l' + i]); });
    $('l5-sub').textContent = M.t(TEXT.l5sub);
    $('win-text').textContent = M.t(TEXT.win);
    $('garden-label').textContent = M.t(TEXT.garden);
    $('garden-title').textContent = M.t(TEXT.garden);
    const count = `${owned().filter(creatureOf).length}/${CREATURES.length}`;
    $('garden-count').textContent = count;
    $('garden-count2').textContent = count;
    if (lastXiLine && !$('play').hidden) $('say').textContent = M.t(lastXiLine);
    if (current && !$('play').hidden) {
      if (isShelfLevel()) {
        renderShelfTextOnly();
      } else {
        $('question').innerHTML = questionHTML(current);
      }
    }
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
  }
  M.mountControls($('controls'));
  M.onLang(renderText);
  ['xiruca-levels', 'xiruca'].forEach((id) => { $(id).innerHTML = XIRUCA_SVG; });
  $('cat').insertAdjacentHTML('afterbegin', CAT_SVG);
  M.music.button($('music'));
  M.music.button($('music-levels'));
  M.music.play('potion');

  // ---------- Cauldron ----------
  const liquid = $('liquid');
  const potBubbles = $('pot-bubbles');
  potBubbles.innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<circle cx="${50 + i * 20}" cy="${8 + (i % 3) * 6}" r="${4 + (i % 3) * 2}" style="animation-delay:${-i * 0.27}s"/>`).join('');

  function setLevel(n, color) {
    const total = roundTotal();
    const y = 145 - n * ((145 - 62) / total);
    liquid.style.transform = potBubbles.style.transform = `translateY(${y}px)`;
    if (color) liquid.setAttribute('fill', color);
  }

  function splash(color, count) {
    const s = $('splash');
    s.innerHTML = Array.from({ length: count || 10 }, () => {
      const dx = rand(-75, 75), dy = rand(-95, -20);
      return `<i style="background:${color};--dx:${dx}px;--dy:${dy}px"></i>`;
    }).join('');
  }
  function smoke() {
    const s = $('smoke');
    s.hidden = false;
    s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
    setTimeout(() => { s.hidden = true; }, 1500);
  }

  // ---------- Chain-reaction synth & particles (WOW for levels 7 & 8) ----------
  function playChainNote(freq, delay, dur, shimmer) {
    const ac = M.audio();
    if (!ac || M.isMuted()) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);

    if (shimmer) {
      const hi = ac.createOscillator();
      const hg = ac.createGain();
      hi.type = 'sine';
      hi.frequency.setValueAtTime(freq * 2, t0);
      hg.gain.setValueAtTime(0.0001, t0);
      hg.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 1.1);
      hi.connect(hg).connect(ac.destination);
      hi.start(t0);
      hi.stop(t0 + dur * 1.15);
    }
  }

  function spawnBottleSparks(bottleEl, color, power, isFinale) {
    if (M.calm) return;
    const r = bottleEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + 4;
    const count = isFinale ? 13 : 3 + power * 2;
    const starGlyphs = ['✨', '⭐', '🫧', '✦'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      const isStar = (power >= 3 && i % 2 === 0) || (isFinale && i % 2 === 0);
      p.className = 'chain-spark' + (isStar ? ' star' : '');
      const sz = rand(8, isFinale ? 18 : 11 + power);
      p.style.left = (cx + rand(-14, 14)) + 'px';
      p.style.top = (cy + rand(-6, 8)) + 'px';
      p.style.setProperty('--dx', rand(-45 - power * 6, 45 + power * 6) + 'px');
      p.style.setProperty('--dy', rand(-95 - power * 12, -32) + 'px');
      p.style.setProperty('--dur', (0.62 + Math.random() * 0.45).toFixed(2) + 's');
      p.style.setProperty('--rot', rand(-120, 120) + 'deg');
      if (isStar) {
        p.style.setProperty('--sz', sz + 'px');
        p.textContent = pick(starGlyphs);
      } else {
        p.style.width = sz + 'px';
        p.style.height = sz + 'px';
        p.style.background = i % 3 === 0 ? '#ffd23f' : (isFinale ? pick(COLORS) : color);
        p.style.border = '2px solid var(--ink)';
      }
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  function flyDrop(fromEl, color, delay, onLand) {
    if (M.calm) { if (onLand) setTimeout(onLand, delay); return; }
    setTimeout(() => {
      const from = fromEl.getBoundingClientRect();
      const to = $('cauldron').getBoundingClientRect();
      const drop = document.createElement('div');
      drop.className = 'flyer';
      drop.style.background = color;
      drop.style.left = from.left + from.width / 2 - 20 + 'px';
      drop.style.top = from.top + 'px';
      document.body.appendChild(drop);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height * 0.3 - from.top;
      const anim = drop.animate([
        { transform: 'translate(0,0) scale(.9)' },
        { transform: `translate(${dx * 0.5}px, ${dy - 70}px) scale(1.25)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.55)` },
      ], { duration: 480, easing: 'ease-in' });
      let landed = false;
      const land = () => { if (landed) return; landed = true; drop.remove(); if (onLand) onLand(); };
      anim.onfinish = land;
      setTimeout(land, 750);
    }, delay);
  }

  function playChainReaction(power, onDone) {
    const isFinale = power === SHELF.SHELF_ROUND;
    const bottles = [...$('shelf-slots').querySelectorAll('.s-bottle')];
    const plank = $('shelf-plank');
    plank.classList.remove('plank-glow'); void plank.offsetWidth; plank.classList.add('plank-glow');

    const baseScale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const shift = Math.pow(2, (power - 1) / 12);
    const stepMs = M.calm ? 30 : (isFinale ? 110 : 125);

    xiSay(isFinale ? XI.shelfFinale : pick(XI.shelfYes), isFinale);
    bob('xiruca', isFinale ? 'super-hop' : 'hop');
    catReact('leap');
    if (isFinale || power >= 2 || Math.random() < 0.7) catSay(pick(CAT.chain));

    bottles.forEach((el, idx) => {
      setTimeout(() => {
        const col = el.style.background || pick(COLORS);
        el.classList.add('chain-lit');
        if (isFinale) el.classList.add('chain-finale');
        playChainNote(baseScale[idx % baseScale.length] * shift, 0, isFinale ? 0.34 : 0.22, power >= 3 || isFinale);
        spawnBottleSparks(el, col, power, isFinale);
      }, idx * stepMs);
    });

    const waveEnd = bottles.length * stepMs + (isFinale ? 180 : 110);
    setTimeout(() => {
      if (isFinale) {
        // Triumphant rising sparkle chord on the last shelf!
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playChainNote(f, i * 0.06, 0.42, true));
        M.confetti(['✨', '🫧', '⭐', '🧪']);
      }
      // Arc drops from the shelf bottles into Xiruca's cauldron (more drops each shelf, ALL on the finale!)
      const dropCount = isFinale ? bottles.length : Math.min(bottles.length, Math.max(1, power));
      const launchers = bottles.slice(0, dropCount);
      const lastColor = (bottles[bottles.length - 1] && bottles[bottles.length - 1].style.background) || pick(COLORS);
      launchers.forEach((b, i) => {
        const col = b.style.background || lastColor;
        flyDrop(b, col, i * 70, i === launchers.length - 1 ? () => onDone(col) : () => splash(col, 6));
      });
    }, waveEnd);
  }

  // ---------- The Mellis rule: 3 hearts, "oh oh" + pause on mistakes, 0 hearts = new round ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => start(level) });

  function start(lvl) {
    level = lvl;
    round.start();
    done = 0;
    seen = new Set();
    selectedSlot = null;
    selected = null;
    shelfDeck = lvl === 7 ? SHELF.makeOrderRound() : (lvl === 8 ? SHELF.makeSeriesRound() : []);

    $('levels').hidden = true;
    $('win').hidden = true;
    $('garden').hidden = true;
    $('play').hidden = false;

    const playEl = $('play');
    playEl.classList.toggle('play--shelf', isShelfLevel());
    playEl.classList.toggle('play--order', lvl === 7);
    playEl.classList.toggle('play--series', lvl === 8);
    $('question').hidden = isShelfLevel();
    $('answers').hidden = isShelfLevel();
    $('shelf-stage').hidden = !isShelfLevel();
    $('bottle-rack').hidden = lvl !== 8;

    $('progress').innerHTML = '<span></span>'.repeat(roundTotal());
    liquid.style.transition = 'none';
    setLevel(0, '#7ef0e6');
    void liquid.getBoundingClientRect();
    liquid.style.transition = '';

    if (lvl === 7) xiSay(pick(XI.shelfHello), true);
    else if (lvl === 8) xiSay(pick(XI.seriesHello), true);
    else xiSay(pick(XI.hello), true);

    next();
  }

  function next() {
    if (isShelfLevel()) {
      nextShelf();
      return;
    }
    let q;
    do { q = makeQuestion(level); } while (seen.has(q.key) && seen.size < 60);
    seen.add(q.key);
    current = q;
    busy = false;
    const qel = $('question');
    qel.innerHTML = questionHTML(q);
    qel.classList.toggle('long', q.kind === 'hop' || q.kind === 'double' || q.kind === 'half');
    const colors = shuffle(COLORS.slice());
    $('answers').innerHTML = options(q).map((n, i) =>
      `<button class="bottle" data-n="${n}" style="background:${colors[i]}">${n}</button>`).join('');
  }

  // ---------- Levels 7 & 8: Shelf rendering & interactions ----------
  function nextShelf() {
    current = shelfDeck[done] || (level === 7 ? SHELF.makeOrderShelf(done) : SHELF.makeSeriesShelf(done));
    busy = false;
    selectedSlot = null;
    selected = null;
    $('shelf-plank').classList.remove('plank-glow');

    const palette = shuffle(SHELF_COLORS.slice());
    if (level === 7) {
      orderItems = current.items.map((it, i) => ({ ...it, color: palette[i % palette.length] }));
      if (current.dir === 'desc') {
        xiSay(XI.descAlert, true);
      } else if (done > 0) {
        xiSay(XI.lookAgain, false);
      }
    } else {
      rackItems = current.rack.map((val, i) => ({
        id: `r${i}`,
        value: val,
        color: palette[i % palette.length],
        placedAt: null,
      }));
      placedByGap = {};
      current.gaps.forEach((g) => { placedByGap[g] = null; });
      if (done > 0) xiSay(XI.lookAgain, false);
    }
    renderShelf();
  }

  function renderShelfTextOnly() {
    if (!current || !isShelfLevel()) return;
    renderShelfBanner();
    updateStirButton();
    if (level === 7) {
      // Update each bottle's label in place so language switch preserves order & selection
      orderItems.forEach((item, idx) => {
        const btn = $('shelf-slots').querySelector(`.s-bottle[data-slot="${idx}"]`);
        if (btn) {
          const fmt = SHELF.formatBottleLabel(item, M.lang);
          btn.innerHTML = fmt.html;
        }
      });
    }
  }

  function renderShelfBanner() {
    const banner = $('shelf-banner');
    if (level === 7) {
      const asc = current.dir === 'asc';
      banner.className = 'shelf-banner ' + (asc ? 'is-asc' : 'is-desc');
      banner.innerHTML = `${dirSVG(current.dir)}<span>${M.t(asc ? TEXT.asc : TEXT.desc)}</span>`;
      const marks = asc ? ['m1', 'm2', 'm3', 'm4'] : ['m4', 'm3', 'm2', 'm1'];
      $('shelf-marks').innerHTML = marks.map((m) => `<i class="${m}"></i>`).join('');
      $('shelf-marks').hidden = false;
    } else {
      banner.className = 'shelf-banner is-series';
      banner.innerHTML = `<span>🔗 ${M.t(TEXT.seriesPrompt)}</span>`;
      $('shelf-marks').innerHTML = '';
      $('shelf-marks').hidden = true;
    }
  }

  function bothGapsFilled() {
    return level === 8 && current && current.gaps.every((g) => placedByGap[g] != null);
  }

  function updateStirButton() {
    const btn = $('stir-btn');
    if (level === 7) {
      btn.disabled = busy;
      btn.textContent = `🧪 ${M.t(TEXT.stir)}`;
      btn.classList.toggle('is-ready', !busy);
    } else {
      const filled = current ? current.gaps.filter((g) => placedByGap[g] != null).length : 0;
      const ready = filled === 2 && !busy;
      btn.disabled = !ready;
      btn.textContent = filled === 2 ? `🧪 ${M.t(TEXT.stir)}` : `🧪 ${M.t(TEXT.stir)} (${filled}/2)`;
      btn.classList.toggle('is-ready', ready);
    }
  }

  function renderShelf(swappedSlots) {
    renderShelfBanner();
    const slotsEl = $('shelf-slots');
    if (level === 7) {
      slotsEl.innerHTML = orderItems.map((item, idx) => {
        const fmt = SHELF.formatBottleLabel(item, M.lang);
        const picked = selectedSlot === idx ? ' is-picked' : '';
        const swapped = swappedSlots && swappedSlots.includes(idx) ? ' is-swapped' : '';
        return `<div class="shelf-slot" data-slot="${idx}">`
          + `<button type="button" class="s-bottle ${fmt.cls}${picked}${swapped}" data-slot="${idx}" data-val="${item.value}" style="background:${item.color}" aria-label="${fmt.text}">${fmt.html}</button>`
          + `</div>`;
      }).join('');
      $('bottle-rack').hidden = true;
    } else {
      const gapSet = new Set(current.gaps);
      const pickingRack = selected && selected.type === 'rack';
      slotsEl.innerHTML = current.seq.map((val, idx) => {
        if (!gapSet.has(idx)) {
          return `<div class="shelf-slot" data-slot="${idx}">`
            + `<div class="s-bottle is-fixed" data-fixed="${val}" style="background:#56667a"><span class="b-num">${val}</span></div>`
            + `</div>`;
        }
        const placedId = placedByGap[idx];
        const placedItem = placedId ? rackItems.find((r) => r.id === placedId) : null;
        const isSelGap = selected && selected.type === 'gap' && selected.slot === idx;
        const targetCls = (!placedItem && (isSelGap || pickingRack)) ? ' is-target' : '';
        const swapped = swappedSlots && swappedSlots.includes(idx) ? ' is-swapped' : '';
        const inner = placedItem
          ? `<button type="button" class="s-bottle is-placed${isSelGap ? ' is-picked' : ''}${swapped}" data-gap="${idx}" data-rack-id="${placedItem.id}" data-val="${placedItem.value}" style="background:${placedItem.color}"><span class="b-num">${placedItem.value}</span></button>`
          : `<button type="button" class="gap-empty" data-gap="${idx}" aria-label="?">?</button>`;
        return `<div class="shelf-slot" data-slot="${idx}"><div class="shelf-gap${targetCls}" data-gap="${idx}">${inner}</div></div>`;
      }).join('');

      const rackEl = $('bottle-rack');
      rackEl.hidden = false;
      rackEl.style.setProperty('--rack-cols', String(rackItems.length));
      rackEl.innerHTML = rackItems.map((item, i) => {
        const isSel = selected && selected.type === 'rack' && selected.id === item.id;
        if (item.placedAt != null) {
          return `<div class="rack-spot" data-rack-idx="${i}"><button type="button" class="rack-empty" data-return="1" aria-label="↩">·</button></div>`;
        }
        return `<div class="rack-spot" data-rack-idx="${i}">`
          + `<button type="button" class="s-bottle is-rack${isSel ? ' is-picked' : ''}" data-rack-id="${item.id}" data-val="${item.value}" style="background:${item.color}"><span class="b-num">${item.value}</span></button>`
          + `</div>`;
      }).join('');
    }
    updateStirButton();
  }

  // Level 7 helper: swap two shelf slots
  function swapOrderSlots(a, b) {
    if (a === b || a < 0 || b < 0 || a >= orderItems.length || b >= orderItems.length) return;
    [orderItems[a], orderItems[b]] = [orderItems[b], orderItems[a]];
    selectedSlot = null;
    M.sounds.flip();
    renderShelf([a, b]);
  }

  // Level 8 helpers: place, move, swap, or return rack bottles safely
  function placeRackInGap(rackId, gapSlot) {
    const item = rackItems.find((r) => r.id === rackId);
    if (!item || !current.gaps.includes(gapSlot)) return;
    const prevRackId = placedByGap[gapSlot];
    const oldGap = item.placedAt;
    if (oldGap === gapSlot) { selected = null; renderShelf(); return; }
    if (oldGap != null) placedByGap[oldGap] = null;
    if (prevRackId && prevRackId !== rackId) {
      const prevItem = rackItems.find((r) => r.id === prevRackId);
      if (prevItem) {
        if (oldGap != null) {
          // Swap the two gaps directly!
          prevItem.placedAt = oldGap;
          placedByGap[oldGap] = prevItem.id;
        } else {
          prevItem.placedAt = null;
        }
      }
    }
    item.placedAt = gapSlot;
    placedByGap[gapSlot] = item.id;
    selected = null;
    M.sounds.flip();
    renderShelf(oldGap != null ? [oldGap, gapSlot] : [gapSlot]);
  }

  function returnGapToRack(gapSlot) {
    const rackId = placedByGap[gapSlot];
    if (!rackId) return;
    const item = rackItems.find((r) => r.id === rackId);
    if (item) item.placedAt = null;
    placedByGap[gapSlot] = null;
    selected = null;
    M.sounds.pop();
    renderShelf();
  }

  // ---------- Tap interaction on #shelf-stage ----------
  $('shelf-stage').addEventListener('click', (e) => {
    if (busy || !isShelfLevel() || Date.now() < suppressClickUntil) return;

    if (level === 7) {
      const btn = e.target.closest('.s-bottle[data-slot]');
      if (!btn) return;
      const slot = +btn.dataset.slot;
      if (selectedSlot === null) {
        selectedSlot = slot;
        M.sounds.pop();
        renderShelf();
      } else if (selectedSlot === slot) {
        selectedSlot = null;
        renderShelf();
      } else {
        swapOrderSlots(selectedSlot, slot);
      }
      return;
    }

    // Level 8 tap logic (supports rack→gap, gap→rack, gap↔gap, and tap-placed-again-to-return!)
    const rackBtn = e.target.closest('.s-bottle.is-rack');
    if (rackBtn) {
      const id = rackBtn.dataset.rackId;
      if (selected && selected.type === 'gap') {
        placeRackInGap(id, selected.slot);
      } else if (selected && selected.type === 'rack' && selected.id === id) {
        selected = null;
        renderShelf();
      } else {
        selected = { type: 'rack', id };
        M.sounds.pop();
        renderShelf();
      }
      return;
    }

    const gapWrap = e.target.closest('.shelf-gap[data-gap]');
    if (gapWrap) {
      const gapSlot = +gapWrap.dataset.gap;
      const hasPlaced = placedByGap[gapSlot] != null;
      if (selected && selected.type === 'rack') {
        placeRackInGap(selected.id, gapSlot);
      } else if (selected && selected.type === 'gap') {
        if (selected.slot === gapSlot) {
          if (hasPlaced) returnGapToRack(gapSlot);
          else { selected = null; renderShelf(); }
        } else if (placedByGap[selected.slot] != null) {
          placeRackInGap(placedByGap[selected.slot], gapSlot);
        } else if (hasPlaced) {
          placeRackInGap(placedByGap[gapSlot], selected.slot);
        } else {
          selected = { type: 'gap', slot: gapSlot };
          M.sounds.pop();
          renderShelf();
        }
      } else {
        selected = { type: 'gap', slot: gapSlot };
        M.sounds.pop();
        renderShelf();
      }
      return;
    }

    const returnSpot = e.target.closest('.rack-empty, #bottle-rack');
    if (returnSpot && selected && selected.type === 'gap' && placedByGap[selected.slot] != null) {
      returnGapToRack(selected.slot);
    }
  });

  // ---------- Drag-and-drop on top of tap (safe snap-back if dropped outside!) ----------
  let drag = null;
  function clearDragHighlights() {
    $('shelf-stage').querySelectorAll('.is-over').forEach((el) => el.classList.remove('is-over'));
  }
  function cleanupDrag() {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    if (drag.el) drag.el.classList.remove('is-dragging');
    clearDragHighlights();
    drag = null;
  }

  $('shelf-stage').addEventListener('pointerdown', (e) => {
    if (busy || !isShelfLevel() || e.button > 0) return;
    const el = e.target.closest(level === 7 ? '.s-bottle[data-slot]' : '.s-bottle.is-rack, .s-bottle.is-placed');
    if (!el) return;
    drag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      el,
      slot: el.dataset.slot != null ? +el.dataset.slot : null,
      gap: el.dataset.gap != null ? +el.dataset.gap : null,
      rackId: el.dataset.rackId || null,
      dragging: false,
      ghost: null,
      offX: 0,
      offY: 0,
    };
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });

  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.dragging) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.dragging = true;
      selectedSlot = null;
      selected = null;
      const r = drag.el.getBoundingClientRect();
      drag.offX = e.clientX - r.left;
      drag.offY = e.clientY - r.top;
      const ghost = drag.el.cloneNode(true);
      ghost.classList.remove('is-picked', 'is-swapped');
      ghost.classList.add('drag-ghost');
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      drag.el.classList.add('is-dragging');
      M.sounds.pop();
    }
    const gx = e.clientX - drag.offX;
    const gy = e.clientY - drag.offY;
    drag.ghost.style.transform = `translate3d(${gx}px, ${gy}px, 0) scale(1.08) rotate(-3deg)`;

    clearDragHighlights();
    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (!under) return;
    if (level === 7) {
      const slotEl = under.closest('.shelf-slot[data-slot]');
      if (slotEl && +slotEl.dataset.slot !== drag.slot) slotEl.classList.add('is-over');
    } else {
      const gapEl = under.closest('.shelf-gap[data-gap]');
      if (gapEl) gapEl.classList.add('is-over');
      else if (drag.gap != null && under.closest('#bottle-rack')) $('bottle-rack').classList.add('is-over');
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    cleanupDrag();
    if (!d.dragging) return; // normal tap will fire click
    suppressClickUntil = Date.now() + 90;

    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (level === 7) {
      const slotEl = under && under.closest('.shelf-slot[data-slot]');
      if (slotEl && +slotEl.dataset.slot !== d.slot) {
        swapOrderSlots(d.slot, +slotEl.dataset.slot);
      } else {
        renderShelf(); // dropped outside: snaps safely back!
      }
    } else {
      const gapEl = under && under.closest('.shelf-gap[data-gap]');
      if (gapEl && d.rackId) {
        placeRackInGap(d.rackId, +gapEl.dataset.gap);
      } else if (d.gap != null && under && under.closest('#bottle-rack')) {
        returnGapToRack(d.gap);
      } else {
        renderShelf(); // dropped outside: stays safely where it was!
      }
    }
  });

  window.addEventListener('pointercancel', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    cleanupDrag();
    renderShelf();
  });

  // ---------- Submit shelf (Big Stir button) ----------
  function advanceShelf(color) {
    done++;
    M.sounds.match();
    splash(color || pick(COLORS), done === SHELF.SHELF_ROUND ? 18 : 10);
    setLevel(done, color || pick(COLORS));
    const dot = $('progress').children[done - 1];
    if (dot) {
      dot.style.background = color || pick(COLORS);
      dot.classList.add('full');
    }
    const pot = $('cauldron');
    pot.classList.remove('stir'); void pot.offsetWidth; pot.classList.add('stir');
    if (done === SHELF.SHELF_ROUND) setTimeout(finish, 750);
    else setTimeout(nextShelf, 680);
  }

  $('stir-btn').addEventListener('click', () => {
    if (busy || !isShelfLevel() || !current) return;
    if (level === 8 && !bothGapsFilled()) return;

    let ok = false;
    if (level === 7) {
      ok = SHELF.checkOrder(orderItems.map((x) => x.value), current.dir);
    } else {
      const vals = {};
      current.gaps.forEach((g) => {
        const it = rackItems.find((r) => r.id === placedByGap[g]);
        vals[g] = it ? it.value : null;
      });
      ok = SHELF.checkSeries(current, vals);
    }

    selectedSlot = null;
    selected = null;

    if (!ok) {
      busy = true;
      updateStirButton();
      const shelfEl = $('wood-shelf');
      shelfEl.classList.remove('wobble'); void shelfEl.offsetWidth; shelfEl.classList.add('wobble');
      smoke();
      xiSay(pick(XI.shelfNo));
      catSay(pick(CAT.no));
      bob('xiruca', 'oops');
      catReact('puff');
      round.wrong(current.key).then(({ reveal }) => {
        if (!reveal) {
          // 1st miss: NO hint, her arrangement stays untouched so she can look again!
          busy = false;
          renderShelf();
          return;
        }
        // 2nd miss on the same shelf: show the right answer, then move on
        if (level === 7) {
          orderItems.sort((a, b) => (current.dir === 'asc' ? a.value - b.value : b.value - a.value));
          renderShelf();
          $('shelf-slots').querySelectorAll('.s-bottle').forEach((b) => b.classList.add('reveal'));
          xiSay(XI.revealOrder, true);
        } else {
          // Return all rack bottles, then place the two right ones into the gaps
          rackItems.forEach((r) => { r.placedAt = null; });
          current.gaps.forEach((g) => {
            const ansVal = current.seq[g];
            const ansItem = rackItems.find((r) => r.value === ansVal);
            if (ansItem) { ansItem.placedAt = g; placedByGap[g] = ansItem.id; }
          });
          renderShelf();
          $('shelf-slots').querySelectorAll('.s-bottle.is-placed').forEach((b) => b.classList.add('reveal'));
          xiSay(XI.revealSeries, true);
        }
        setTimeout(() => advanceShelf(pick(SHELF_COLORS)), 1900);
      });
      return;
    }

    busy = true;
    renderShelf();
    playChainReaction(done + 1, (col) => advanceShelf(col));
  });

  // ---------- Levels 1–6 click & pour (unchanged) ----------
  $('answers').addEventListener('click', (e) => {
    const btn = e.target.closest('.bottle');
    if (!btn || busy) return;
    if (+btn.dataset.n !== current.answer) {
      btn.classList.add('wrong');
      busy = true;
      smoke();
      xiSay(pick(XI.no));
      catSay(pick(CAT.no));
      bob('xiruca', 'oops');
      catReact('puff');
      round.wrong(current.key).then(({ reveal }) => {
        if (!reveal) { busy = false; return; }
        // 2nd miss: show the right bottle, then pour it
        const right = [...$('answers').children].find((b) => +b.dataset.n === current.answer);
        right.classList.add('reveal');
        xiSay(XI.reveal);
        setTimeout(() => pour(right), 1400);
      });
      return;
    }
    busy = true;
    xiSay(pick(XI.yes));
    if (Math.random() < 0.4) catSay(pick(CAT.yes));
    bob('xiruca', 'hop');
    pour(btn);
  });

  function pour(btn) {
    const color = btn.style.background;
    $('question').querySelector('.q').textContent = current.answer;
    M.sounds.pop();
    flyInto(btn, color, () => {
      done++;
      M.sounds.match();
      splash(color);
      setLevel(done, color);
      const dot = $('progress').children[done - 1];
      dot.style.background = color;
      dot.classList.add('full');
      const pot = $('cauldron');
      pot.classList.remove('stir'); void pot.offsetWidth; pot.classList.add('stir');
      if (done === ROUND) setTimeout(finish, 600);
      else setTimeout(next, 700);
    });
  }

  // A drop of the bottle's colour arcs into the cauldron.
  function flyInto(btn, color, then) {
    const from = btn.getBoundingClientRect();
    const to = $('cauldron').getBoundingClientRect();
    const drop = document.createElement('div');
    drop.className = 'flyer';
    drop.style.background = color;
    drop.style.left = from.left + from.width / 2 - 20 + 'px';
    drop.style.top = from.top + 'px';
    document.body.appendChild(drop);
    btn.classList.add('gone');
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height * 0.3 - from.top;
    const anim = drop.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy - 80}px) scale(1.3)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.6)` },
    ], { duration: 550, easing: 'ease-in' });
    // fallback: some phones pause animations (low-power mode, hidden tab) and never finish them
    let landed = false;
    const land = () => { if (landed) return; landed = true; drop.remove(); then(); };
    anim.onfinish = land;
    setTimeout(land, 900);
  }

  function finish() {
    const pot = $('cauldron');
    pot.classList.remove('stir', 'boom'); void pot.offsetWidth; pot.classList.add('boom');
    M.sounds.boing();
    setTimeout(() => {
      const have = owned();
      const freshNew = isShelfLevel()
        ? CREATURES.slice(NEW_CREATURE_START).filter((c) => !have.includes(c.e))
        : [];
      const fresh = freshNew.length ? freshNew : CREATURES.filter((c) => !have.includes(c.e));
      const creature = pick(fresh.length ? fresh : CREATURES);
      addTo(STORE_KEY, creature.e);
      const stars = round.stars();
      if (stars === 3) addTo(GOLD_KEY, creature.e);
      $('win-stars').innerHTML = M.starsHTML(stars);
      const el = $('creature');
      el.textContent = creature.e;
      el.classList.toggle('golden', stars === 3);
      el.style.background = stars === 3 ? 'radial-gradient(circle, #fff6c9, #ffd23f)' : pick(COLORS);
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      $('creature-name').textContent = M.t(creature);
      $('win').hidden = false;
      renderText();
      M.sounds.win();
      M.confetti();
      M.speak(M.spoken(`${M.t(TEXT.win)} ${M.t(creature)}`), M.lang);
    }, 800);
  }

  // ---------- The magic garden ----------
  function openGarden() {
    const have = owned().map(creatureOf).filter(Boolean), gold = golden();
    const field = $('garden-field');
    const shuffled = shuffle(have.map((_, i) => i));
    const cols = have.length > 24 ? 5 : 4;
    const rows = Math.max(3, Math.ceil(have.length / cols));
    field.innerHTML = have.map((c, i) => {
      // each creature wanders around its own spot on a loose grid, so they don't pile up
      const cell = shuffled[i];
      const x = 2 + ((cell % cols) + 0.15 + Math.random() * 0.5) / cols * 82;
      const y = 2 + (Math.floor(cell / cols) + 0.1 + Math.random() * 0.5) / rows * 80;
      return `<button class="critter${gold.includes(c.e) ? ' gold' : ''}" data-e="${c.e}"
        style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--dx:${rand(-30, 30)}px;--dy:${rand(-20, 20)}px;animation-duration:${(3 + Math.random() * 3).toFixed(1)}s;animation-delay:${(-Math.random() * 3).toFixed(1)}s">${c.e}</button>`;
    }).join('');
    $('garden-name').textContent = have.length ? '👆' : '🥚 ?';
    renderText();
    $('garden').hidden = false;
  }
  $('garden-field').addEventListener('click', (e) => {
    const b = e.target.closest('.critter');
    if (!b) return;
    const c = creatureOf(b.dataset.e);
    b.classList.remove('jump'); void b.offsetWidth; b.classList.add('jump');
    M.sounds[pick(['boing', 'giggle', 'pop'])]();
    $('garden-name').textContent = `${c.e} ${M.t(c)}`;
    M.speak(M.t(c), M.lang);
  });

  function showLevels() {
    cleanupDrag();
    $('play').hidden = true;
    $('win').hidden = true;
    $('garden').hidden = true;
    $('levels').hidden = false;
    renderText();
  }

  document.querySelectorAll('.level').forEach((b) =>
    b.addEventListener('click', () => { M.sounds.pop(); start(+b.dataset.level); }));
  $('again').addEventListener('click', () => { M.sounds.pop(); start(level); });
  $('other').addEventListener('click', () => { M.sounds.pop(); showLevels(); });
  $('to-garden').addEventListener('click', () => { M.sounds.pop(); showLevels(); openGarden(); });
  $('open-garden').addEventListener('click', () => { M.sounds.pop(); openGarden(); });
  $('close-garden').addEventListener('click', () => { M.sounds.pop(); $('garden').hidden = true; });

  renderText();
  // test hook
  window.__potions = () => ({
    current, level, done, busy, makeQuestion, options,
    roundTotal: roundTotal(), orderItems, rackItems, placedByGap, CREATURES, SHELF,
  });
})();
