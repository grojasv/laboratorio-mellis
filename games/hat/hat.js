// Què tenc al cap?: one person holds the phone on their forehead, screen out; the others make them guess the card by
// describing it without saying the word. The family judges (✅ guessed, ⏭️ pass), so this is the Mellis rule's exception 9:
// 3 hearts per timed turn through M.round({ quick: true }), a pass breaks a heart, no hearts ends the turn, and the stars
// come from the family's total. Only on the solo first visit does Capell describe cards and the phone judge.
// Prizes live on L'illa de les Mellis in La barreteria d'en Capell (world/corners/hat.js).
(function () {
  const M = window.Mellis, W = M.world;
  const { pick, shuffle } = M;
  const params = new URLSearchParams(location.search);
  const first = params.get('go') === '1';
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en }); // spoken whole sentences (recorded)
  const S = (ca, es, en) => ({ ca, es, en }); // display labels only
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const FAMILY_KEY = 'mellis.passport.family';   // shared with the passport and Ràdio Mellis: [{ id, e, name }]
  const SETUP_KEY = 'mellis.hat.setup';          // { players: [member ids], deck } as picked last time
  const MIN_PLAYERS = 2, MAX_PLAYERS = 4;
  const COLORS = ['#ff6fb5', '#9b5de5', '#2ec4b6', '#ff9f1c']; // one per player: the frame of the cards she describes
  let turnMs = 60000, countMs = 900, stopMs = 1000, finaleMs = 4600; // tests shorten these
  // stars from the family's total: 3 guessed cards per turn = ⭐⭐, 5 per turn = ⭐⭐⭐
  const goal = (stars, turns) => (stars === 3 ? 5 : 3) * turns;

  const TEXT = {
    title: S('Què tenc al cap?', '¿Qué tengo en la cabeza?', "What's on my head?"),
    intro: L('Soc en Capell, el capell més elegant del món! Triau qui juga i amb quines cartes.', '¡Soy Sombrerín, el sombrero más elegante del mundo! Elegid quién juega y con qué cartas.', "I'm Hatty, the most elegant hat in the world! Pick who's playing and which cards."),
    who: S('Qui juga?', '¿Quién juega?', "Who's playing?"),
    deck: S('Quines cartes?', '¿Qué cartas?', 'Which cards?'),
    go: S('Som-hi!', '¡Vamos!', "Let's go!"),
    turn: S('Torn {n} de {t}', 'Turno {n} de {t}', 'Turn {n} of {t}'),
    change: L('Canvi de capell!', '¡Cambio de sombrero!', 'Hat swap!'),
    swapCue: S('Canvi de capell! Mòbil al front, de costat.', '¡Cambio de sombrero! Móvil en la frente, de lado.', 'Hat swap! Phone on your forehead, sideways.'),
    step1: L("Posa't el mòbil al front, de costat, amb la pantalla cap enfora.", 'Ponte el móvil en la frente, de lado, con la pantalla hacia fuera.', 'Hold the phone on your forehead, sideways, with the screen facing out.'),
    step2: L("Qui surt a la carta l'explica sense dir la paraula. L'altra persona només pot fer mímica.", 'Quien sale en la carta la explica sin decir la palabra. La otra solo puede hacer mímica.', 'Whoever is on the card describes it without saying the word. The other one can only mime.'),
    step2two: L("T'expliquen la carta sense dir la paraula.", 'Te explican la carta sin decir la palabra.', 'They describe the card without saying the word.'),
    step3: L('Si ho endevines, tocau el verd. Passar costa un cor.', 'Si lo adivinas, tocad el verde. Pasar cuesta un corazón.', 'If you guess it, they tap the green button. A pass costs a heart.'),
    tells: S('Expliquen:', 'Explican:', 'Describing:'),
    ready: S('A punt!', '¡Ya!', 'Ready!'),
    lift: S('📱⬆️ Al front!', '📱⬆️ ¡A la frente!', '📱⬆️ Forehead!'),
    time: [
      L('Temps! Que bé que em duis!', '¡Tiempo! ¡Qué bien me lleváis!', 'Time\'s up! You look great in me!'),
      L("Temps! Mirau què m'ha caigut a dins!", '¡Tiempo! ¡Mirad qué me ha caído dentro!', 'Time\'s up! Look what fell into me!'),
      L('Temps! Soc un capell ple de cartes!', '¡Tiempo! ¡Soy un sombrero lleno de cartas!', "Time's up! I'm a hat full of cards!"),
    ],
    empty: L('Temps! Estic buit, però elegant com sempre.', '¡Tiempo! Estoy vacío, pero sigo siendo elegante.', "Time's up! I'm empty, but as elegant as ever."),
    out: L('No queden cors!', '¡No quedan corazones!', 'No hearts left!'),
    win: L('Bona feina, família!', '¡Buen trabajo, familia!', 'Well done, family!'),
    newHat: L('Un capell nou per a la capelleria!', '¡Un sombrero nuevo para la sombrerería!', 'A new hat for the hat shop!'),
    goldHat: L("Un capell d'or! Quasi tan elegant com jo!", '¡Un sombrero de oro! ¡Casi tan elegante como yo!', 'A golden hat! Almost as elegant as me!'),
    parade: L('Gran desfilada dels capells!', '¡Gran desfile de sombreros!', 'Grand Hat Parade!'),
    // a tap on Capell: he is very pleased with himself
    vain: [
      L('Eh que soc guapíssim?', '¿A que soy guapísimo?', "Aren't I gorgeous?"),
      L('No em despentineu la ploma!', '¡No me despeinéis la pluma!', "Don't mess up my feather!"),
      L('Un capell com jo no es veu cada dia.', 'Un sombrero como yo no se ve todos los días.', "You don't see a hat like me every day."),
      L('Atxim! Tenc al·lèrgia als caps despentinats!', '¡Achís! ¡Tengo alergia a las cabezas despeinadas!', "Atishoo! I'm allergic to messy hair!"),
      L('Alerta, que faig pessigolles al front!', '¡Cuidado, que hago cosquillas en la frente!', 'Careful, I tickle foreheads!'),
    ],
  };

  // On her own, she wears Capell and he describes a card from each of three family decks.
  // The first clue already tells her where to tap. The question mark brings the other clue sooner.
  const riddles = [
    {
      '🦁': [
        L("Toca l'animal que té una gran cabellera!", '¡Toca al animal que tiene una melena enorme!', 'Tap the animal with a great big mane!'),
        L('Quan rugeix, em tremola la ploma!', '¡Cuando ruge, me tiembla la pluma!', 'Its roar makes my feather shake!'),
      ],
      '🐘': [
        L("Toca l'animal que té una trompa ben llarga!", '¡Toca al animal que tiene una trompa larguísima!', 'Tap the animal with a long trunk!'),
        L('Té dues orelles com dos ventalls.', 'Tiene dos orejas como dos abanicos.', 'Its ears are like two big fans.'),
      ],
      '🦒': [
        L("Toca l'animal que té el coll més llarg!", '¡Toca al animal con el cuello más largo!', 'Tap the animal with the longest neck!'),
        L('Té taques i arriba a les fulles de dalt de tot.', 'Tiene manchas y llega a las hojas más altas.', 'It has spots and eats leaves right up in the treetops.'),
      ],
      '🐇': [
        L("Toca l'animal que fa bots i té les orelles llargues!", '¡Toca al que da saltos y tiene orejas largas!', 'Tap the one that hops and has long ears!'),
        L('Té una coa com un pompó.', 'Tiene una colita de pompón.', 'Its tail looks like a pompom.'),
      ],
    },
    {
      '🍦': [
        L("És ben fred i es fon si no te'l menges aviat!", '¡Está muy frío y se derrite si tardas en comértelo!', 'It’s cold and it melts if you eat it too slowly!'),
        L('Llepa’l de pressa, que regalima per la paperina!', '¡En un cucurucho te mancha la nariz!', 'It comes in a cone and gets on your nose!'),
      ],
      '🍉': [
        L('Verda per defora, vermella per dedins!', '¡Verde por fuera y roja por dentro!', 'Green on the outside, red on the inside!'),
        L('Té pinyols negres que pots escopir.', 'Tiene pepitas negras que puedes escupir.', 'You can spit out the little black seeds.'),
      ],
      '🎂': [
        L('Per molts d’anys! Bufa les espelmes!', '¡Pide un deseo y sopla las velas!', 'Make a wish and blow out the candles!'),
        L('El talles a trossos el dia que fas anys.', 'La cortas en trozos el día de tu cumple.', 'You cut it into slices on your birthday.'),
      ],
      '🍿': [
        L('Fan pop, pop, pop i en menges al cine!', '¡Hacen pop, pop, pop y te las comes en el cine!', 'It’s crunchy and comes in a tub at the cinema!'),
        L('Són grans de blat de moro que han esclatat.', 'Son granos de maíz que han explotado.', 'It’s made from little yellow kernels that burst open.'),
      ],
    },
    {
      '🚲': [
        L('Té dues rodes i dos pedals.', 'Tiene dos ruedas y dos pedales.', 'It has two wheels and two pedals.'),
        L('Per dur-la, posa’t un casc en lloc de dur-me a mi!', '¡Para montarte, ponte un casco en vez de llevarme a mí!', 'Wear a helmet to ride it, even if I look better!'),
      ],
      '🚀': [
        L('Tres, dos, un… cap a la Lluna!', '¡Tres, dos, uno… rumbo a la Luna!', 'Three, two, one… off to the moon!'),
        L('Surt foc per davall quan s’enlaira.', 'Al despegar le sale fuego por debajo.', 'Flames shoot out of the bottom as it blasts off.'),
      ],
      '⛵': [
        L('Va per la mar i el vent li infla les veles.', 'Va por el mar con las velas al viento.', 'The wind fills its sails out at sea.'),
        L('Si hi puges, les ones et gronxen.', 'Cuando subes, las olas te mecen.', 'Climb aboard and the waves will rock you.'),
      ],
      '🚗': [
        L('Té quatre rodes i un volant.', 'Tiene cuatro ruedas y un volante.', 'It has four wheels and a steering wheel.'),
        L('Va per la carretera i fa pip, pip!', '¡Va por la carretera y hace pi, pi!', 'It goes down the road and beeps its horn!'),
      ],
    },
  ];
  const compliments = [
    L('Eh que em queda bé?', '¿A que me queda bien?', 'Doesn’t it suit me?'),
    TEXT.vain[0],
    L('Soc un capell ple de cartes!', '¡Soy un sombrero lleno de cartas!', "I'm a hat full of cards!"),
  ];
  const invite = L('Ara, amb la família, el mòbil al front!', '¡Ahora, en familia, el móvil en la frente!', 'Next time, put the phone on your forehead and play with your family!');
  const describe = L('Ara tu! Explica’m com és sense dir-ne el nom!', '¡Ahora tú! Dime cómo es sin decir su nombre.', 'Your turn! Tell me what it’s like without saying its name!');
  const hatGuesses = {
    '🧦': L('Uns mitjons?', '¿Unos calcetines?', 'A pair of socks?'),
    '🍕': L('Una pizza?', '¿Una pizza?', 'A pizza?'),
    '🐸': L('Una granota?', '¿Una rana?', 'A frog?'),
    '🐘': L('Un elefant!', '¡Un elefante!', 'An elephant!'),
    '🦁': L('Un lleó!', '¡Un león!', 'A lion!'),
    '🐇': L('Un conill!', '¡Un conejo!', 'A rabbit!'),
  };
  const blush = L('Ai, quina vergonya! Em taparé amb la ploma!', '¡Qué vergüenza! ¡Me escondo detrás de la pluma!', 'Oh dear! Let me hide behind my feather!');
  const joy = L('Ho he endevinat! I sense despentinar-me!', '¡Lo he acertado sin despeinarme!', 'I got it! And my feather’s still perfect!');

  // Capell: a vain top hat with long lashes, a gold band and a feather
  const INK = '#3a3a5c';
  const CAPELL_SVG = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M86 40 q22 -34 8 -4 q16 -18 2 8 z" fill="#2ec4b6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="60" cy="96" rx="54" ry="14" fill="#b23a78" stroke="${INK}" stroke-width="3.5"/>
    <path d="M26 94 L30 22 Q60 10 90 22 L94 94 Q60 106 26 94 Z" fill="#c9498a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="22" rx="30" ry="8" fill="#de6ca4" stroke="${INK}" stroke-width="3"/>
    <path d="M27 78 Q60 90 93 78 L94 94 Q60 106 26 94 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <g class="eyes">
      <ellipse cx="47" cy="50" rx="6" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><ellipse cx="73" cy="50" rx="6" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="48" cy="51" r="3.2" fill="${INK}"/><circle cx="74" cy="51" r="3.2" fill="${INK}"/>
      <path d="M40 43 l-4 -4 M44 41 l-2 -5 M80 43 l4 -4 M76 41 l2 -5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path d="M50 65 q10 8 20 -1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="38" cy="62" r="5" fill="#ff8fbd" opacity=".75"/><circle cx="82" cy="62" r="5" fill="#ff8fbd" opacity=".75"/>
  </svg>`;

  // Illustrated forehead-phone diagram: understood in 2 seconds without reading!
  const FOREHEAD_SVG = `<svg viewBox="0 0 150 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="44" cy="52" r="24" fill="#ffd9b8" stroke="${INK}" stroke-width="3.2"/>
    <path d="M20 46Q22 24 44 24Q66 24 68 46Q56 36 44 38Q32 36 20 46Z" fill="#6b3f2a" stroke="${INK}" stroke-width="3"/>
    <circle cx="36" cy="54" r="3" fill="${INK}"/><circle cx="52" cy="54" r="3" fill="${INK}"/>
    <path d="M37 64Q44 70 51 64" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="14" width="48" height="24" rx="6" fill="#c9498a" stroke="${INK}" stroke-width="3"/>
    <rect x="25" y="18" width="38" height="16" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <circle cx="44" cy="26" r="4" fill="#ffd23f"/>
    <path d="M74 26H98M92 20L99 26L92 32" fill="none" stroke="#ff6fb5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="122" cy="48" r="18" fill="#ffe794" stroke="${INK}" stroke-width="3"/>
    <circle cx="116" cy="46" r="2.6" fill="${INK}"/><circle cx="128" cy="46" r="2.6" fill="${INK}"/>
    <path d="M116 55Q122 61 128 55" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M98 44Q104 40 104 48M94 39Q104 33 104 53" fill="none" stroke="#2ec4b6" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`;

  // Capell's face on the brim during a turn: reacts silently to ✅, ⏭️ and the last 10 seconds!
  function brimFaceSVG(mood) {
    if (mood === 'yay') {
      return `<svg viewBox="0 0 90 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 20q8 -12 16 0 M52 20q8 -12 16 0" fill="none" stroke="#1a1026" stroke-width="4" stroke-linecap="round"/>
        <path d="M33 28H57Q55 41 45 41Q35 41 33 28Z" fill="#ff5d8f" stroke="#1a1026" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="14" cy="30" r="6.5" fill="#ffd23f"/><circle cx="76" cy="30" r="6.5" fill="#ffd23f"/>
      </svg>`;
    }
    if (mood === 'oops') {
      return `<svg viewBox="0 0 90 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M23 13l14 10M37 13l-14 10M53 13l14 10M67 13l-14 10" stroke="#1a1026" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M35 35q5 -5 10 0t10 0" fill="none" stroke="#1a1026" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="14" cy="32" r="5.5" fill="#ff8fbd" opacity=".8"/><circle cx="76" cy="32" r="5.5" fill="#ff8fbd" opacity=".8"/>
      </svg>`;
    }
    if (mood === 'hurry') {
      return `<svg viewBox="0 0 90 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="eyes">
          <ellipse cx="30" cy="18" rx="9" ry="11" fill="#fff" stroke="#1a1026" stroke-width="3"/><ellipse cx="60" cy="18" rx="9" ry="11" fill="#fff" stroke="#1a1026" stroke-width="3"/>
          <circle cx="30" cy="19" r="3.4" fill="#1a1026"/><circle cx="60" cy="19" r="3.4" fill="#1a1026"/>
        </g>
        <ellipse cx="45" cy="35" rx="6" ry="5" fill="#1a1026"/>
        <path d="M80 8Q86 16 80 20Q74 16 80 8Z" fill="#7bdff2" stroke="#1a1026" stroke-width="2"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 90 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="eyes">
        <ellipse cx="30" cy="18" rx="8" ry="10" fill="#fff" stroke="#1a1026" stroke-width="3"/><ellipse cx="60" cy="18" rx="8" ry="10" fill="#fff" stroke="#1a1026" stroke-width="3"/>
        <circle cx="31" cy="20" r="4.4" fill="#1a1026"/><circle cx="61" cy="20" r="4.4" fill="#1a1026"/>
        <path d="M20 9 l-5 -5 M26 6 l-2 -6 M70 9 l5 -5 M64 6 l2 -6" stroke="#1a1026" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M36 34 q9 8 18 0" fill="none" stroke="#1a1026" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="14" cy="32" r="6" fill="#ff8fbd" opacity=".8"/><circle cx="76" cy="32" r="6" fill="#ff8fbd" opacity=".8"/>
    </svg>`;
  }

  // Magic hatbox SVG for the finale!
  const HATBOX_SVG = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="60" cy="102" rx="48" ry="10" fill="#9e2b6b" stroke="${INK}" stroke-width="3.5"/>
    <path d="M16 48H104V98Q60 112 16 98Z" fill="#ff6fb5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M34 48V104M60 48V106M86 48V104" stroke="#fff7e8" stroke-width="6" opacity=".6"/>
    <path d="M16 48H104V98Q60 112 16 98Z" fill="none" stroke="${INK}" stroke-width="3.5"/>
    <rect x="48" y="48" width="24" height="58" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="60" cy="48" rx="44" ry="10" fill="#461d5c" stroke="${INK}" stroke-width="3.5"/>
  </svg>`;

  // Helper to draw a prize hat from world/corners/hat.js
  const hatDef = () => W && W.def('hat');
  const hatArt = (id, lv = 2) => {
    const d = hatDef();
    if (d && d.own && d.own.hatTop) return d.own.hatTop(id, lv);
    return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#c9498a"/></svg>';
  };
  const prizeById = (id) => {
    const d = hatDef();
    return (d && d.prizes.find((p) => p.id === id)) || null;
  };

  // ---------- The decks (8 decks: 6 original + Accions + Festes) ----------
  const card = (k, pic, name) => ({ k, pic, name });
  const BODY = window.BODY_UNIT.ITEMS;
  const DECKS = [
    { id: 'animals', e: '🐾', color: '#3fb36b', name: S('Animals', 'Animales', 'Animals'),
      cards: () => window.ANIMALS.map((a) => card('a:' + a.id, a.e || a.svg, a.name)) },
    { id: 'town', e: '🏘️', color: '#ff9f1c', name: S('El poble', 'El pueblo', 'The town'),
      cards: () => window.TOWN.PLACES.flatMap((p) => [card('p:' + p.id, p.e, p.name), card('j:' + p.id, p.job.e, p.job.the)]) },
    { id: 'body', e: '🫀', color: '#ff6fb5', name: S('El cos', 'El cuerpo', 'The body'),
      cards: () => BODY.part.map((p) => card('b:' + p.id, p.e, p.the))
        .concat(Object.entries(window.BODY_UNIT.EXTRA_PARTS).map(([id, p]) => card('b:' + id, p.e, p.name)), own('body')) },
    { id: 'food', e: '🍎', color: '#e5383b', name: S('Menjar', 'Comida', 'Food'),
      cards: () => BODY.food.map((f) => card('f:' + f.id, f.e, f.name)).concat(own('food')) },
    { id: 'actions', e: '🎭', color: '#00a896', name: S('Accions', 'Acciones', 'Actions'), cards: () => own('actions') },
    { id: 'feasts', e: '🏝️', color: '#f3722c', name: S('Festes', 'Fiestas', 'Feasts'), cards: () => own('feasts') },
    { id: 'mix', e: '🧸', color: '#3a86ff', name: S('De tot', 'De todo', 'All sorts'), cards: () => own('mix') },
    { id: 'all', e: '🎁', color: '#9b5de5', name: S('Sorpresa', 'Sorpresa', 'Surprise'),
      cards: () => DECKS.filter((d) => d.id !== 'all').flatMap((d) => d.cards()) },
  ];
  function own(id) { return window.HAT_CARDS[id].map((c) => card(id + ':' + c.e, c.e, c.name)); }
  const picHTML = (c) => (c.pic[0] === '<' ? c.pic : esc(c.pic));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- The family ----------
  function family() {
    const f = M.store.get(FAMILY_KEY, null);
    return f && f.length ? f : [{ id: 'm1', e: '👧', name: '' }, { id: 'm2', e: '👧🏻', name: '' }, { id: 'm3', e: '👩', name: '' }, { id: 'm4', e: '👨', name: '' }];
  }
  const label = (m) => (m.name ? `${m.e} ${esc(m.name)}` : m.e);

  // ---------- State ----------
  const saved = M.store.get(SETUP_KEY, {});
  let chosen = family().filter((m) => (saved.players || []).includes(m.id)).map((m) => m.id);
  if (chosen.length < MIN_PLAYERS) chosen = family().slice(0, 3).map((m) => m.id);
  let deckId = DECKS.some((d) => d.id === saved.deck) ? saved.deck : null;
  let screen = 'setup';
  let players = [], turn = 0, total = 0, roundCards = [], queue = [], seen = new Set();
  let current = null, shown = 0, got = [], missed = [], endAt = 0, timer = 0, playing = false, locked = false, out = false, lock = null;
  let streak = 0, faceTimer = 0, finaleTimer = 0;
  let won = null; // { stars, prize, level, gold, again }
  const round = M.round(first ? { heartsEl: $('solo-hearts'), onOut: startSolo } : { heartsEl: $('hearts'), quick: true });

  const wearer = () => players[turn];
  const tellers = () => players.filter((p) => p !== wearer());
  const teller = () => { const t = tellers(); return t[(shown - 1) % t.length]; };

  function show(name) {
    screen = name;
    ['setup', 'solo', 'pass', 'summary'].forEach((s) => { $(s).hidden = s !== name; });
    $('play').hidden = name !== 'play';
    $('finale').hidden = name !== 'finale';
    $('win').hidden = name !== 'win';
    // The phone is on a forehead, sideways, and goes round the family like that: only the rounds may be played on their side (kit/turn.js)
    document.documentElement.toggleAttribute('data-sideways', ['pass', 'play', 'summary'].includes(name));
    window.scrollTo(0, 0);
  }
  function say(el, line, speak) {
    el.textContent = line;
    if (speak !== false) M.speak(M.spoken(speak || line), M.lang);
  }
  function setBrimMood(mood, ms) {
    clearTimeout(faceTimer);
    $('brim-face').innerHTML = brimFaceSVG(mood);
    if (ms) faceTimer = setTimeout(() => { if (playing) $('brim-face').innerHTML = brimFaceSVG($('play').classList.contains('hurry') ? 'hurry' : 'idle'); }, ms);
  }

  // ---------- First visit: three guesses, no clock, ordinary hearts ----------
  let soloCards = [], options, clue, secondTimer, speech, hatTurn, describeMs = 4000;
  function startSolo() {
    show('solo');
    round.start();
    const cards = DECKS.find(d => d.id === 'all').cards();
    soloCards = riddles.map((group, i) => {
      const pool = Object.keys(group).map(pic => cards.find(c => c.pic === pic));
      const answer = pick(pool.filter(c => c.pic !== soloCards[i]?.answer.pic));
      const others = shuffle(pool.filter(c => c !== answer)).slice(0, 2);
      return { answer, choices: shuffle([answer, ...others]) };
    });
    shown = 0;
    $('collection').innerHTML = soloCards.map(() => '<span>?</span>').join('');
    nextGuess();
  }

  function nextGuess() {
    current = soloCards[shown].answer;
    options = soloCards[shown].choices;
    locked = false;
    $('secret').hidden = false;
    $('secret').className = '';
    $('secret').textContent = '?';
    $('guesses').innerHTML = options.map(c =>
      `<button class="${!shown && c === current ? 'first-touch' : ''}">${picHTML(c)}</button>`).join('');
    tell(riddles[shown][current.pic][0]);
  }

  function soloText() {
    const pic = $('clue').dataset.pic;
    $('clue').textContent = (pic ? pic + ' ' : '') + M.t(clue);
    if (hatTurn) {
      $('no').ariaLabel = M.t(S('No', 'No', 'No'));
      $('yes').ariaLabel = M.t(S('Sí', 'Sí', 'Yes'));
    } else {
      options.forEach((c, i) => { $('guesses').children[i].ariaLabel = M.t(c.name); });
      $('secret').ariaLabel = M.t(S('Una altra pista', 'Otra pista', 'Another clue'));
    }
  }

  // A tap can come before the end of a line. Finish it before the next one starts.
  function tell(line, pic = '') {
    clue = line;
    $('clue').dataset.pic = pic;
    soloText();
    speech = new Promise(onend => M.speak(M.spoken(M.t(line)), M.lang, { onend }));
    if (!locked && !hatTurn) offerSecondClue();
    return speech;
  }
  async function offerSecondClue() {
    clearTimeout(secondTimer);
    const card = soloCards[shown];
    if (card.tried || card.second) return;
    const heard = speech;
    await heard;
    if (heard !== speech || locked || card.second || card.tried) return;
    clearTimeout(secondTimer);
    secondTimer = setTimeout(otherClue, 7000);
  }
  async function otherClue() {
    if (locked || hatTurn) return;
    const card = soloCards[shown], pair = riddles[shown][current.pic];
    card.second = true;
    clearTimeout(secondTimer);
    const heard = speech;
    await heard;
    if (!locked && heard === speech) tell(pair[clue === pair[0] ? 1 : 0]);
  }
  $('secret').onclick = otherClue;
  $('clue').onclick = async () => {
    if (locked) return;
    const heard = speech;
    await heard;
    if (!locked && heard === speech) tell(clue, $('clue').dataset.pic);
  };

  $('guesses').onclick = async e => {
    const button = e.target.closest('button');
    if (!button || locked) return;
    locked = true;
    clearTimeout(secondTimer);
    soloCards[shown].tried = true;
    $('guesses').querySelector('.first-touch')?.classList.remove('first-touch');
    const answer = $('guesses').children[options.indexOf(current)];
    const right = button === answer;
    if (right && shown === soloCards.length - 1) savePrize(round.stars());
    button.classList.add('picked');
    await speech;
    button.classList.remove('picked');
    if (!right) {
      const { reveal } = await round.wrong(current.k);
      if (!reveal) { locked = false; return; }
      if (shown === soloCards.length - 1) savePrize(round.stars());
    }

    answer.classList.add('reveal');
    const secret = $('secret');
    secret.textContent = current.pic;
    secret.className = 'turned';
    if (right) {
      M.sounds.match();
      tell(compliments[shown]);
    } else {
      clue = current.name;
      soloText();
    }
    await wait(right ? (M.calm ? 300 : 1100) : 2000);
    if (right && !M.calm) {
      const flight = M.fly(secret, $('solo-hat'), { ms: 520, spin: -160, lift: 54, scale: .2 });
      secret.hidden = true;
      await flight;
      M.sounds.clink();
      $('solo-hat').classList.add('gulp');
      await wait(350);
      $('solo-hat').classList.remove('gulp');
    }
    await speech;
    $('collection').children[shown++].textContent = current.pic;
    if (shown === soloCards.length) swapRoles(); else nextGuess();
  };

  // His turn is for fun. She can speak or mime, and only she judges what he says.
  async function swapRoles() {
    const animal = pick(['🐘', '🦁', '🐇'].filter(pic => pic !== soloCards[0].answer.pic));
    hatTurn = [...shuffle(['🧦', '🍕', '🐸']).slice(0, 2), animal];
    $('solo').classList.add('swapped');
    $('guesses').hidden = document.querySelector('.solo-score').hidden = true;
    const secret = $('secret');
    secret.hidden = false;
    secret.disabled = true;
    secret.removeAttribute('aria-label');
    secret.textContent = animal;
    $('no').after($('twin'));
    $('yes').innerHTML = $('got').innerHTML;
    $('verdict').hidden = false;
    $('verdict').className = 'listening';
    await tell(describe);
    await wait(describeMs);
    hatAsks();
  }
  function hatAsks() {
    $('verdict').className = '';
    $('solo').classList.remove('shy');
    locked = false;
    tell(hatGuesses[hatTurn[0]], hatTurn[0]);
  }
  $('verdict').onclick = async e => {
    const button = e.target.closest('button');
    if (locked || !button) return;
    locked = true;
    button.classList.add('picked');
    await speech;
    button.classList.remove('picked');
    hatTurn.shift();
    if (!hatTurn.length) {
      $('solo').classList.add('delighted');
      M.sounds.match();
      M.confetti();
      await Promise.all([tell(joy), wait(M.calm ? 250 : 1700)]);
      celebrate();
      return;
    }
    if (button === $('yes')) {
      $('solo').classList.add('shy');
      M.sounds.giggle();
      await Promise.all([tell(blush), wait(M.calm ? 250 : 1900)]);
    } else {
      M.sounds.boing();
      await wait(M.calm ? 40 : 450);
    }
    hatAsks();
  };

  // ---------- Setup ----------
  function renderSetup() {
    const fam = family();
    $('members').innerHTML = fam.map((m) =>
      `<button class="member${chosen.includes(m.id) ? ' on' : ''}" data-id="${esc(m.id)}" aria-pressed="${chosen.includes(m.id)}">
        <span class="m-e">${m.e}</span><span class="m-name">${esc(m.name || '')}</span></button>`).join('');
    $('decks').innerHTML = DECKS.map((d) =>
      `<button class="deck${d.id === deckId ? ' on' : ''}" data-id="${d.id}" aria-pressed="${d.id === deckId}" style="--c:${d.color}">
        <span class="d-e">${d.e}</span><span class="d-name">${M.t(d.name)}</span></button>`).join('');
    $('go').disabled = !(deckId && chosen.length >= MIN_PLAYERS);
    if (W) W.shadow($('for-prize'), 'hat');
  }
  $('members').addEventListener('click', (e) => {
    const b = e.target.closest('.member');
    if (!b) return;
    const id = b.dataset.id;
    const on = !chosen.includes(id);
    if (!on) chosen = chosen.filter((x) => x !== id);
    else if (chosen.length >= MAX_PLAYERS) { M.sounds.miss(); return; }
    else chosen.push(id);
    (on ? M.sounds.boing : M.sounds.pop)();
    renderSetup();
    if (on) $('members').querySelector(`[data-id="${id}"]`).classList.add('fresh');
  });
  $('decks').addEventListener('click', (e) => {
    const b = e.target.closest('.deck');
    if (!b) return;
    deckId = b.dataset.id;
    M.sounds.flip();
    renderSetup();
    $('decks').querySelector('.deck.on').classList.add('fresh');
  });
  $('say').addEventListener('click', () => say($('say'), M.t(TEXT.intro)));
  let vainAt = -1;
  $('capell').addEventListener('click', () => {
    vainAt = (vainAt + 1 + Math.floor(Math.random() * (TEXT.vain.length - 1))) % TEXT.vain.length;
    say($('say'), M.t(TEXT.vain[vainAt]));
  });
  $('go').addEventListener('click', () => {
    if ($('go').disabled) return;
    M.sounds.pop();
    startRound();
  });

  // ---------- A round: every player wears the hat once ----------
  function startRound() {
    const fam = family();
    players = fam.filter((m) => chosen.includes(m.id));
    M.store.set(SETUP_KEY, { players: players.map((m) => m.id), deck: deckId });
    turn = 0; total = 0; roundCards = []; won = null;
    const before = seen;
    seen = new Set();
    const cards = shuffle(DECKS.find((d) => d.id === deckId).cards());
    queue = cards.filter((c) => !before.has(c.k)).concat(cards.filter((c) => before.has(c.k)));
    showPass(true);
  }

  function showPass(speak) {
    show('pass');
    const w = wearer(), first = turn === 0;
    $('turn-count').textContent = `${M.t(TEXT.turn).replace('{n}', turn + 1).replace('{t}', players.length)} · ⭐⭐⭐ = ${goal(3, players.length)} 🃏`;
    $('wearer-face').textContent = w.e;
    $('wearer-name').textContent = w.name || '';
    const two = tellers().length === 1;
    $('steps').hidden = !first;
    $('swap-cue').hidden = first;
    $('swap-cue').textContent = M.t(TEXT.swapCue);
    $('step1').textContent = M.t(TEXT.step1);
    $('step2').textContent = M.t(two ? TEXT.step2two : TEXT.step2);
    $('step3').textContent = M.t(TEXT.step3);
    $('tellers').innerHTML = `${M.t(TEXT.tells)} ` + tellers().map((p) =>
      `<span class="teller" style="--c:${COLORS[players.indexOf(p)]}">${label(p)}</span>`).join(' ');
    $('ready-label').textContent = M.t(TEXT.ready);
    if (!speak) return;
    M.sounds.boing();
    const lines = first ? [TEXT.step1, two ? TEXT.step2two : TEXT.step2, TEXT.step3] : [TEXT.change, TEXT.step1];
    M.speak(M.spoken(lines.map((l) => M.t(l)).join(' ')), M.lang);
  }
  $('ready').addEventListener('click', () => { M.sounds.pop(); startTurn(); });

  // ---------- A turn ----------
  async function startTurn() {
    M.hush();
    got = []; missed = []; shown = 0; out = false; current = null; playing = false; locked = true; streak = 0;
    round.start();
    M.music.duck(true);
    setBrimMood('idle');
    $('streak').hidden = true;
    $('tally').textContent = '0';
    $('fuse').style.width = '100%';
    $('spark').style.left = '100%';
    $('secs').textContent = Math.round(turnMs / 1000);
    $('card').classList.add('wait');
    show('play');
    M.busy(true);
    try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; }
    const count = $('count'), cue = $('count-cue'), num = $('count-num');
    cue.textContent = M.t(TEXT.lift);
    count.hidden = false;
    for (const n of ['3', '2', '1']) {
      num.textContent = n;
      count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat');
      M.sounds.pop();
      await wait(countMs);
    }
    count.hidden = true;
    if (screen !== 'play') return;
    M.sounds.cuckoo();
    playing = true; locked = false;
    endAt = performance.now() + turnMs;
    nextCard();
    let lastSec = -1;
    timer = setInterval(() => {
      const left = endAt - performance.now();
      const part = Math.max(0, left / turnMs) * 100;
      $('fuse').style.width = part + '%';
      $('spark').style.left = part + '%';
      const sec = Math.max(0, Math.ceil(left / 1000));
      if (sec !== lastSec) {
        lastSec = sec;
        $('secs').textContent = sec;
        if (sec <= 10 && sec > 0) {
          M.sounds.tick();
          if (!$('play').classList.contains('hurry')) { $('play').classList.add('hurry'); setBrimMood('hurry'); }
        }
      }
      if (left <= 0) endTurn();
    }, 100);
  }

  function nextCard() {
    if (!queue.length) {
      const done = new Set(got.map((c) => c.k).concat(current ? current.k : []));
      queue = shuffle(DECKS.find((d) => d.id === deckId).cards().filter((c) => !done.has(c.k)));
    }
    current = queue.shift();
    seen.add(current.k);
    shown++;
    renderCard(true);
  }
  function renderCard(fresh) {
    if (!current) return;
    const t = teller(), word = cap(M.t(current.name));
    const c = $('card');
    c.style.setProperty('--c', COLORS[players.indexOf(t)]);
    $('card-teller').innerHTML = `${label(t)} 🗣️`;
    $('card-pic').innerHTML = picHTML(current);
    $('card-word').textContent = word;
    c.classList.remove('wait');
    fitWord();
    if (fresh) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
  }

  function leave(how) {
    if (M.calm) return;
    const ghost = $('card').cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    ghost.classList.remove('in', 'wait');
    ghost.classList.add('ghost', how);
    $('card').after(ghost);
    setTimeout(() => ghost.remove(), 600);
  }
  function burst() {
    const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    again(document.querySelector('.tally'), 'bump');
    again(document.querySelector('.brim'), 'gulp');
    if (M.calm) return;
    const bits = streak >= 3 ? ['⭐', '✨', '🎩', '⭐', '✨', '🌟', '⭐', '✨'] : ['⭐', '✨', '⭐', '✨', '⭐'];
    $('pops').innerHTML = bits.map((e, i) => {
      const a = (i / bits.length) * Math.PI * 2 + Math.random() * 0.6, d = 12 + Math.random() * 10;
      return `<span style="--dx:${(Math.cos(a) * d).toFixed(1)}cqw;--dy:${(Math.sin(a) * d * 1.6).toFixed(1)}cqh;--r:${Math.round(Math.random() * 360)}deg">${e}</span>`;
    }).join('');
  }
  function fitWord() {
    const w = $('card-word'), c = $('card'), unit = document.querySelector('.stage').offsetHeight / 100;
    if (!unit) return;
    for (let s = 17; s >= 6; s -= 0.5) {
      w.style.fontSize = (s * unit).toFixed(1) + 'px';
      if (w.scrollWidth <= w.clientWidth + 1 && c.scrollHeight <= c.clientHeight + 1) break;
    }
  }
  window.addEventListener('resize', () => { if (screen === 'play' && current) fitWord(); });

  let holdAt = 0, holdTimer = 0;
  function holdEnd() {
    clearInterval(holdTimer); holdTimer = 0;
    $('stop').classList.remove('holding');
    $('stop').style.setProperty('--hold', '0%');
  }
  $('stop').addEventListener('pointerdown', (e) => {
    if (!playing || holdTimer) return;
    e.preventDefault();
    holdAt = performance.now();
    $('stop').classList.add('holding');
    holdTimer = setInterval(() => {
      const part = (performance.now() - holdAt) / stopMs;
      $('stop').style.setProperty('--hold', Math.min(100, part * 100) + '%');
      if (part >= 1) { holdEnd(); endTurn(); }
    }, 40);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => $('stop').addEventListener(ev, holdEnd));

  function judge(ok) {
    if (!playing || locked) return;
    locked = true;
    setTimeout(() => { locked = false; }, 350);
    if (ok) {
      got.push(current);
      streak++;
      $('tally').textContent = got.length;
      M.sounds.match();
      if (streak >= 3) M.sounds.giggle();
      $('streak').hidden = streak < 3;
      $('streak').textContent = `🔥 ×${streak}`;
      M.buzz(30);
      setBrimMood('yay', 550);
      leave('up');
      burst();
      nextCard();
      return;
    }
    missed.push(current);
    streak = 0;
    $('streak').hidden = true;
    setBrimMood('oops', 600);
    leave('toss');
    round.wrong(current.k).then((r) => {
      if (r.out) { out = true; endTurn(); } else nextCard();
    });
  }
  $('got').addEventListener('click', () => judge(true));
  $('skip').addEventListener('click', () => judge(false));

  function endTurn() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    clearTimeout(faceTimer);
    holdEnd();
    $('play').classList.remove('hurry');
    if (lock) { try { lock.release(); } catch (e) { /* gone already */ } lock = null; }
    M.busy(false);
    if (!out && current) missed.push(current);
    current = null;
    total += got.length;
    roundCards.push(...got);
    M.sounds.raspberry();
    M.buzz([200, 80, 200]);
    M.music.duck(false);
    const count = $('count');
    $('count-cue').textContent = '';
    $('count-num').textContent = out ? '💔' : '⏰';
    count.hidden = false;
    count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat', 'ring');
    setTimeout(() => { count.hidden = true; count.classList.remove('ring'); showSummary(); }, 900);
  }

  // ---------- After a turn: the cards fly into the hat ----------
  const mini = (c) => `<span class="mini"><span class="mini-pic">${picHTML(c)}</span><span class="mini-word">${esc(cap(M.t(c.name)))}</span></span>`;
  function renderSummaryProg() {
    const g2 = goal(2, players.length), g3 = goal(3, players.length);
    const pct = Math.min(100, Math.round((total / g3) * 100));
    const targetStars = total >= g3 ? '⭐⭐⭐' : total >= g2 ? '⭐⭐' : '⭐';
    $('sum-prog').innerHTML = `<span>${targetStars}</span><div class="sum-bar"><div class="sum-fill" style="width:${pct}%"></div></div><span>${total}/${g3}</span>`;
  }
  function showSummary() {
    show('summary');
    const line = out ? TEXT.out : got.length ? pick(TEXT.time) : TEXT.empty;
    $('sum-say').dataset.line = Object.keys(TEXT).find((k) => TEXT[k] === line) || 'time:' + TEXT.time.indexOf(line);
    say($('sum-say'), M.t(line));
    $('sum-face').textContent = wearer().e;
    $('sum-n').textContent = '0';
    renderSummaryProg();
    $('pile').innerHTML = got.map(mini).join('');
    $('missed').innerHTML = missed.map(mini).join('');
    const hat = $('capell-sum');
    const mine = turn;
    [...$('pile').children].forEach((el, i) => {
      setTimeout(() => {
        if (screen !== 'summary' || turn !== mine) return;
        M.fly(el, hat, { html: el.querySelector('.mini-pic').innerHTML, size: 36, scale: 0.4, ms: 420, spin: 200 }).then(() => {
          if (screen !== 'summary' || turn !== mine) return;
          $('sum-n').textContent = i + 1;
          M.sounds.clink();
          hat.classList.remove('gulp'); void hat.offsetWidth; hat.classList.add('gulp');
        });
      }, 500 + i * 220);
    });
    if (M.calm) $('sum-n').textContent = got.length;
    if (got.length) setTimeout(() => {
      if (screen !== 'summary' || turn !== mine) return;
      M.sounds.match();
      const n = $('sum-n').parentNode;
      n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
    }, 500 + got.length * 220 + 500);
  }
  $('sum-next').addEventListener('click', () => {
    M.sounds.pop();
    turn++;
    if (turn < players.length) showPass(true); else finish();
  });

  // ---------- The family's total + Hat Parade Finale ----------
  function ownedHatIds() {
    const d = hatDef();
    if (!d) return ['tophat'];
    const lv = W.levels('hat');
    const have = d.prizes.filter((p) => lv[p.id]).map((p) => p.id);
    return have.length ? have : ['tophat'];
  }
  function finish() {
    const n = players.length;
    const stars = total >= goal(3, n) ? 3 : total >= goal(2, n) ? 2 : 1;
    savePrize(stars);
    celebrate();
  }
  function savePrize(stars) {
    // Save prize immediately before any animation (docs/WORLD.md)
    const gotPrize = W ? W.win('hat', stars) : { prize: 'tophat', level: stars, from: 0, fresh: true };
    won = { stars, prize: gotPrize.prize, level: gotPrize.level, gold: stars === 3, again: !!gotPrize.again };
    turn = 0;
  }
  function celebrate() {
    if (M.calm) { openWin(); return; }
    openFinale();
  }

  // Illustrated mini L'illa de les Mellis badge for the hat's flight to the island
  const ISLAND_SVG = `<svg viewBox="0 0 110 80" aria-hidden="true">
    <ellipse cx="55" cy="64" rx="48" ry="12" fill="#56cfe1" stroke="#3a3a5c" stroke-width="3.2"/>
    <path d="M16 60Q30 30 55 34Q82 28 94 60Z" fill="#74c69d" stroke="#3a3a5c" stroke-width="3.2"/>
    <rect x="41" y="34" width="28" height="22" rx="3" fill="#fff3dc" stroke="#3a3a5c" stroke-width="2.6"/>
    <path d="M38 35L44 16Q55 11 66 16L72 35Z" fill="#c9498a" stroke="#3a3a5c" stroke-width="2.6"/>
    <path d="M40 28Q55 33 70 28" fill="none" stroke="#ffd23f" stroke-width="4"/>
    <circle cx="84" cy="18" r="7" fill="#ffd23f" stroke="#3a3a5c" stroke-width="2.2"/>
  </svg>`;
  const FIN_STAR_SVG = (col) => `<svg viewBox="0 0 32 32"><path d="M16 3L19.5 11.8L29 12.6L21.8 18.8L24 28L16 23L8 28L10.2 18.8L3 12.6L12.5 11.8Z" fill="${col}" stroke="#3a3a5c" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  const worldBackdropHTML = (id) => {
    const d = hatDef();
    return d && d.own && d.own.worldBackdrop ? d.own.worldBackdrop(id) : '';
  };
  const worldEventHTML = (id) => {
    const d = hatDef();
    return d && d.own && d.own.worldEventHTML ? d.own.worldEventHTML(id) : '';
  };

  let finaleStageTimers = [];
  function clearFinaleTimers() {
    clearTimeout(finaleTimer);
    finaleStageTimers.forEach(clearTimeout);
    finaleStageTimers = [];
  }

  function openFinale() {
    clearFinaleTimers();
    show('finale');
    const finEl = $('finale');
    finEl.classList.remove('world-open', 'to-island');
    const p = prizeById(won.prize);
    $('fin-banner').textContent = p ? `${M.t(TEXT.parade)} · ${M.t(p.name)}` : M.t(TEXT.parade);
    $('fin-world').innerHTML = worldBackdropHTML(won.prize);
    $('fin-event').innerHTML = '';
    $('fin-island').innerHTML = ISLAND_SVG;
    $('fin-prize').className = `fin-prize${won.gold ? ' gold' : ''}`;
    $('fin-prize').innerHTML = hatArt(won.prize, won.level);

    // Pure SVG star burst radiating out as the hat's world opens!
    const starCols = ['#ffd23f', '#ff5d8f', '#56cfe1', '#7ed957', '#fff48f', '#a58bff'];
    $('fin-cards').innerHTML = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2, d = 110 + (i % 3) * 38;
      return `<span class="fin-card" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d - 20)}px;--r:${Math.round((i % 2 ? 1 : -1) * 50)}deg;--d:${(0.45 + i * 0.06).toFixed(2)}s">${FIN_STAR_SVG(starCols[i % starCols.length])}</span>`;
    }).join('');

    const pool = ownedHatIds();
    $('fin-cast').innerHTML = first ? M.starsHTML(won.stars) : players.map((pl, i) => {
      const hid = i === 0 ? won.prize : pool[(pool.length - i + pool.length * 3) % pool.length];
      return `<button class="fin-player" data-hi="${i}" style="--d:${(0.35 + i * 0.14).toFixed(2)}s">
        <span class="fin-hat">${hatArt(hid, hid === won.prize ? won.level : 2)}</span>
        <span class="fin-face">${pl.e}</span>
        <span class="fin-name">${esc(pl.name || '')}</span>
      </button>`;
    }).join('');

    // Stage 2: Hat opens and its living world + BIG animated event burst out across the screen!
    finaleStageTimers.push(setTimeout(() => {
      if (screen !== 'finale') return;
      finEl.classList.add('world-open');
      $('fin-event').innerHTML = worldEventHTML(won.prize);
      M.sounds.match();
    }, Math.min(500, finaleMs * 0.14)));

    // Stage 3: Island appears and the won hat stays 100% visible flying right onto L'illa de les Mellis!
    finaleStageTimers.push(setTimeout(() => {
      if (screen !== 'finale') return;
      finEl.classList.add('to-island');
      M.sounds.boing();
    }, Math.max(1000, Math.round(finaleMs * 0.54))));

    M.sounds.win();
    M.confetti();
    if (!first) M.speak(M.spoken(M.t(TEXT.parade)), M.lang);
    finaleTimer = setTimeout(() => { if (screen === 'finale') openWin(); }, finaleMs);
  }
  $('fin-cast').addEventListener('click', (e) => {
    const btn = e.target.closest('.fin-player');
    if (!btn) return;
    const pool = ownedHatIds(), next = pool[Math.floor(Math.random() * pool.length)];
    btn.querySelector('.fin-hat').innerHTML = hatArt(next, 2);
    M.sounds.boing();
    if (!M.calm && btn.animate) btn.animate([{ transform: 'none' }, { transform: 'translateY(-18px) rotate(-8deg)' }, { transform: 'none' }], { duration: 420 });
  });
  $('fin-skip').addEventListener('click', () => { clearFinaleTimers(); M.sounds.pop(); openWin(); });

  function openWin() {
    clearFinaleTimers();
    show('win');
    renderWin();
    $('win-stars').innerHTML = M.starsHTML(won.stars);
    if (W) W.gift($('gift'), 'hat');
    if (first) { M.speak(M.spoken(M.t(invite)), M.lang); return; }
    const line = won.again ? TEXT.win : won.gold ? TEXT.goldHat : TEXT.newHat;
    M.speak(M.spoken(`${M.t(TEXT.win)} ${line === TEXT.win ? '' : M.t(line)}`.trim()), M.lang);
  }
  function renderWin() {
    if (!won) return;
    $('win-world').innerHTML = worldBackdropHTML(won.prize);
    $('win-text').textContent = M.t(first ? invite : TEXT.win);
    $('win-total').textContent = total;
    const p = prizeById(won.prize);
    $('new-hat').innerHTML = `<span class="hat-prize${won.gold ? ' gold' : ''}">${hatArt(won.prize, won.level)}</span>`;
    $('new-hat-name').textContent = p ? M.t(p.name) : '';
    if (first) return;
    const pool = ownedHatIds();
    $('fam').innerHTML = players.map((pl, i) => {
      const hid = i === 0 ? won.prize : pool[(pool.length - i + pool.length * 3) % pool.length];
      return `<span class="fam-one" style="--i:${i}"><span class="fam-hat">${hatArt(hid, hid === won.prize ? won.level : 2)}</span><span class="fam-face">${pl.e}</span></span>`;
    }).join('');
  }
  $('replay-finale').addEventListener('click', () => { if (!won) return; M.sounds.pop(); openFinale(); });
  function toSetup() { show('setup'); renderText(); }
  $('again').addEventListener('click', () => { M.sounds.pop(); toSetup(); });

  // ---------- Text ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    if (first) {
      if (screen === 'solo') {
        soloText();
        if (!locked) $('clue').click();
      }
      if (screen === 'win') renderWin();
      return;
    }
    $('say').textContent = M.t(TEXT.intro);
    $('who-ask').textContent = M.t(TEXT.who);
    $('deck-ask').textContent = M.t(TEXT.deck);
    $('go-label').textContent = M.t(TEXT.go);
    renderSetup();
    if (screen === 'pass') showPass(false);
    if (screen === 'play') renderCard(false);
    if (screen === 'summary') {
      const k = $('sum-say').dataset.line || '';
      const line = k.startsWith('time:') ? TEXT.time[+k.slice(5)] : TEXT[k];
      if (line) $('sum-say').textContent = M.t(line);
      renderSummaryProg();
      $('pile').innerHTML = got.map(mini).join('');
      $('missed').innerHTML = missed.map(mini).join('');
    }
    if (screen === 'finale') {
      const p = won && prizeById(won.prize);
      $('fin-banner').textContent = p ? `${M.t(TEXT.parade)} · ${M.t(p.name)}` : M.t(TEXT.parade);
    }
    if (screen === 'win') renderWin();
  }
  M.mountControls($('controls'));
  M.onLang(renderText);
  $('capell').innerHTML = CAPELL_SVG;
  $('capell-sum').innerHTML = CAPELL_SVG;
  $('capell-win').innerHTML = CAPELL_SVG;
  $('forehead-demo').innerHTML = FOREHEAD_SVG;
  $('brim-face').innerHTML = brimFaceSVG('idle');
  M.music.button($('music'));
  M.music.play('jazz');
  renderText();

  // test hook & direct playtest addresses (?step=pass|play|summary|finale|win, &turn=2, &gold=1, &hat=witch)
  window.__hat = () => ({ screen, players, turn, total, current, got, missed, playing, out, won, hearts: round.hearts, decks: DECKS.map((d) => ({ id: d.id, cards: d.cards() })) });
  window.__hat.speed = (turn, count, stop, fin, describe) => {
    turnMs = turn; countMs = count;
    if (stop) stopMs = stop;
    if (fin != null) finaleMs = fin;
    if (describe != null) describeMs = describe;
  };

  const step = params.get('step');
  if (first) {
    document.body.classList.add('first');
    document.addEventListener('pointerdown', () => {
      if (screen === 'solo' && !locked && !hatTurn) offerSecondClue();
    });
    $('twin').innerHTML = M.mascotsSVG('wave');
    const twin = $('twin').firstElementChild;
    twin.removeAttribute('class'); // she is wearing Capell, even in costume season
    twin.querySelector('.kid:not(.kid-b)').remove();
    twin.setAttribute('viewBox', '112 30 136 150');
    $('solo-hat').innerHTML = CAPELL_SVG;
    finaleMs = 2700;
    $('fin-skip').hidden = $('again').hidden = document.querySelector('.win-total').hidden = true;
    $('replay-finale').replaceWith($('new-hat'));
    $('fam').replaceWith($('forehead-demo'));
    startSolo();
  } else if (step) {
    const fam = family();
    players = fam.slice(0, 3);
    deckId = DECKS.some((d) => d.id === params.get('deck')) ? params.get('deck') : 'actions';
    queue = shuffle(DECKS.find((d) => d.id === deckId).cards());
    turn = Math.max(0, Math.min(players.length - 1, (Number(params.get('turn')) || 1) - 1));
    const gold = params.get('gold') === '1' || params.has('gold') && params.get('gold') !== '0';
    const d = hatDef();
    const prizeId = (d && d.prizes.some((p) => p.id === params.get('hat'))) ? params.get('hat') : (d ? d.prizes[0].id : 'tophat');
    if (step === 'pass') {
      showPass(false);
    } else if (step === 'play') {
      got = []; missed = []; shown = 0; out = false; current = null; streak = 0;
      round.start();
      setBrimMood('idle');
      $('streak').hidden = true;
      $('tally').textContent = '0';
      $('fuse').style.width = '100%';
      $('spark').style.left = '100%';
      $('secs').textContent = '60';
      show('play');
      playing = true; locked = false;
      endAt = performance.now() + turnMs;
      nextCard();
    } else if (step === 'summary') {
      got = queue.slice(0, 4); missed = queue.slice(4, 5); total = 4;
      showSummary();
    } else if (step === 'finale' || step === 'win') {
      roundCards = queue.slice(0, 10);
      total = gold ? goal(3, players.length) : goal(2, players.length);
      won = { stars: gold ? 3 : 2, prize: prizeId, level: gold ? 3 : 2, gold, again: false };
      if (step === 'finale') openFinale(); else openWin();
    }
  }
})();
