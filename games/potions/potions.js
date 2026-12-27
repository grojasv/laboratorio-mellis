(function () {
  const M = window.Mellis;
  const {orders,by,actor,show} = window.PotionOrders;
  const {draw} = window.PotionSets;
  let orderIndex = 0, order=orders[0], prize=null, stage=null;
  const FOUND='mellis.potions.discovered', STARS='mellis.potions.stars', LAST='mellis.potions.last', EFFECTS='mellis.potions.effects';
  const discovered=()=>M.store.get(FOUND,[]).filter(key=>orders.some(o=>o.trick===key));
  const SHELF = window.POTIONS_SHELF;
  const params=new URLSearchParams(location.search);
  const firstVisit=params.get('go')==='1';
  const STORE_KEY = 'mellis.potions.creatures';
  const GOLD_KEY = 'mellis.potions.gold';      // creatures won with ⭐⭐⭐

  // The creatures that hatch from finished potions and live in the garden (30 original + 8 new = 38)
  const CREATURES = [
    { e: '🐉', ca: 'Drac Flamet', es: 'Dragón Llamita', en: 'Flamey the Dragon' },
    { e: '🦄', ca: 'Unicorn Purpurina', es: 'Unicornio Purpurina', en: 'Glitter the Unicorn' },
    { e: '🐙', ca: 'Pop Gargot', es: 'Pulpo Garabato', en: 'Squiggle the Octopus' },
    { e: '🦖', ca: 'Rex Ronc', es: 'Rex Ronquido', en: 'Snory Rex' },
    { e: '🐸', ca: 'Gripau Saltiró', es: 'Sapo Saltarín', en: 'Hoppy the Toad' },
    { e: '🦊', ca: 'Guineu Llumí', es: 'Zorro Cerilla', en: 'Matchstick the Fox' },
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
    { e: '🐌', ca: 'Caragol Bavós', es: 'Caracol Babosín', en: 'Slimy the Snail' },
    { e: '🦚', ca: 'Paó Plomes', es: 'Pavo Plumas', en: 'Feathers the Peacock' },
    { e: '🐡', ca: 'Peix Globus', es: 'Pez Globo', en: 'Puffy the Pufferfish' },
    { e: '🦈', ca: 'Tauró Dentetes', es: 'Tiburón Dientecitos', en: 'Toothy the Shark' },
    { e: '👻', ca: 'Fantasmet Buh', es: 'Fantasmita Bu', en: 'Boo the Ghost' },
    { e: '🐇', ca: 'Conill Orellut', es: 'Conejo Orejón', en: 'Bounce the Bunny' },
    // 8 new magical creatures for levels 7 & 8 (indices 30..37), each with its own garden trick!
    { e: '🦇', ca: 'Ratapinyada Xiulet', es: 'Murciélago Silbón', en: 'Whistle the Bat', trick: 'hang' },
    { e: '🦎', ca: 'Sargantana Llamp', es: 'Lagartija Rayo', en: 'Zippy the Lizard', trick: 'zap' },
    { e: '🦢', ca: 'Cigne Ploma', es: 'Cisne Pluma', en: 'Feather the Swan', trick: 'glide' },
    { e: '🐬', ca: 'Dofí Ona', es: 'Delfín Ola', en: 'Wave the Dolphin', trick: 'splash' },
    { e: '🦘', ca: 'Cangur Bot', es: 'Canguro Bote', en: 'Boing the Kangaroo', trick: 'hopAcross' },
    { e: '🦙', ca: 'Llama Núvol', es: 'Llama Nube', en: 'Cloud the Llama', trick: 'cloud' },
    { e: '🦒', ca: 'Girafa Estel', es: 'Jirafa Estrella', en: 'Starry the Giraffe', trick: 'stretch' },
    { e: '🦌', ca: 'Cérvol Branca', es: 'Ciervo Rama', en: 'Twig the Deer', trick: 'bloom' },
  ];
  const NEW_CREATURE_START = 30;
  const COLORS = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#9b5de5', '#ff9f1c', '#3a86ff', '#7bd389'];
  // Vibrant high-contrast bottle colours for Level 7
  const SHELF_COLORS = ['#e03e8c', '#18998c', '#8246d6', '#e07a16', '#2b73e8', '#2d995b'];
  // Five rich jewel-toned families for Level 8 fixed bottles (one family per shelf; rack uses contrasting bright colours!)
  const SERIES_THEMES = [
    { fixed: '#3d52a8', potion: '#45d9c8', rack: ['#e03e8c', '#f28c18', '#22a67a', '#9b5de5', '#e5484d', '#1497a8'] },
    { fixed: '#1f7a68', potion: '#ff6fb5', rack: ['#e03e8c', '#8246d6', '#f28c18', '#2b73e8', '#d94848', '#b83280'] },
    { fixed: '#6b3fa0', potion: '#ffae2b', rack: ['#18998c', '#f28c18', '#e03e8c', '#2d995b', '#2b73e8', '#d94848'] },
    { fixed: '#b0532a', potion: '#3a9dff', rack: ['#2b73e8', '#18998c', '#8246d6', '#e03e8c', '#2d995b', '#0e8599'] },
    { fixed: '#9b2c63', potion: '#5ee37d', rack: ['#18998c', '#2b73e8', '#f28c18', '#2d995b', '#8246d6', '#0e8599'] },
  ];

  const TEXT = {
    title: { ca: 'Laboratori de pocions', es: 'Laboratorio de pociones', en: 'Potion Lab' },
    quarter: {ca:'Un quart de {n}',es:'Un cuarto de {n}',en:'A quarter of {n}'},
    asc: { ca: 'Del petit al gran', es: 'Del pequeño al grande', en: 'Smallest to largest' },
    desc: { ca: 'Del gran al petit', es: 'Del grande al pequeño', en: 'Largest to smallest' },
    seriesPrompt: { ca: 'Completa la sèrie', es: 'Completa la serie', en: 'Complete the pattern' },
    stir: { ca: 'Remena!', es: '¡Remueve!', en: 'Stir!' },
    double: { ca: 'El doble de {n}', es: 'El doble de {n}', en: 'Double {n}' },
    half: { ca: 'La meitat de {n}', es: 'La mitad de {n}', en: 'Half of {n}' },
    friend: { ca: 'Un amic nou!', es: '¡Un amigo nuevo!', en: 'A new friend!' },
    garden: { ca: 'El jardí màgic', es: 'El jardín mágico', en: 'The magic garden' },
  };
  // Bruixa Xiruca and her cat Bigotis: funny, varied, never a hint
  const XI = {
    hello: [
      { ca: 'Soc na Xiruca! Feim una poció?', es: '¡Soy Xiruca! ¿Hacemos una poción?', en: "I'm Xiruca! Shall we brew a potion?" },
      { ca: 'Xup-xup! El calder ja bull!', es: '¡Chup-chup! ¡El caldero ya hierve!', en: 'Bubble-bubble! The cauldron is boiling!' },
      { ca: 'Avui farem una poció nova!', es: '¡Hoy haremos una poción nueva!', en: "Let's make a brand new potion!" },
    ],
    // 9 distinct funny lines for Level 7 shelves (shuffled without repeats within a potion!)
    l7Start: [
      { ca: "Quin embolic al prestatge! M'ajudes a ordenar-lo?", es: '¡Qué lío en el estante! ¿Me ayudas a ordenarlo?', en: 'What a mess on the shelf! Can you put it in order?' },
      { ca: "En Bigotis m'ha desordenat les ampolles!", es: '¡Bigotes me ha desordenado las botellas!', en: 'Whiskers has mixed up all my bottles!' },
      { ca: 'Aquestes ampolles ballen soles!', es: '¡Estas botellas bailan solas!', en: 'These bottles are dancing all by themselves!' },
      { ca: 'Ui, quin batibull de números!', es: '¡Uy, qué batiburrillo de números!', en: 'Whoa, what a jumble of numbers!' },
      { ca: 'Qui ha remenat el meu prestatge?', es: '¿Quién ha revuelto mi estante?', en: 'Who\'s messed up my shelf?' },
      { ca: 'Quatre ampolles ben trapelles!', es: '¡Cuatro botellas traviesas!', en: 'Four cheeky bottles!' },
      { ca: 'Cada ampolla vol anar al seu lloc!', es: '¡Cada botella quiere ir a su sitio!', en: 'Every bottle wants its own spot!' },
      { ca: "Un cop d'ull abans de remenar!", es: '¡Un vistazo antes de remover!', en: 'One quick look before stirring!' },
      { ca: 'Les etiquetes tenen trampa, eh!', es: '¡Eh, que las etiquetas tienen trampa!', en: 'Watch out for sneaky labels!' },
    ],
    // 9 distinct funny lines for Level 8 shelves (shuffled without repeats within a potion!)
    l8Start: [
      { ca: 'Falten dues ampolles a la fila! Quines són?', es: '¡Faltan dos botellas en la fila! ¿Cuáles son?', en: 'Two bottles are missing from the row! Which ones?' },
      { ca: 'Aquesta sèrie està trencada! Com segueix?', es: '¡Esta serie está rota! ¿Cómo sigue?', en: 'This pattern is broken! What goes in the gaps?' },
      { ca: 'Dos buits al prestatge! A cercar les ampolles!', es: '¡Dos huecos en el estante! ¡A buscar las botellas!', en: "Two gaps on the shelf! Let's find the bottles!" },
      { ca: 'En Bigotis ha amagat dues ampolles!', es: '¡Bigotes ha escondido dos botellas!', en: 'Whiskers has hidden two bottles!' },
      { ca: 'Endavant o enrere? Mira bé els salts!', es: '¿Hacia delante o atrás? ¡Mira bien los saltos!', en: 'Forwards or backwards? Watch the jumps!' },
      { ca: 'Quins salts fan aquests números?', es: '¿Qué saltos dan estos números?', en: 'What jumps are these numbers making?' },
      { ca: 'Un, dos… ui, aquí en falten dues!', es: 'Uno, dos… ¡uy, aquí faltan dos!', en: 'One, two… oops, two are missing!' },
      { ca: 'Troba la parella perduda de la fila!', es: '¡Encuentra la pareja perdida de la fila!', en: "Find the missing pair!" },
      { ca: 'Quina pista ens donen els veïns?', es: '¿Qué pista nos dan los vecinos?', en: 'What clue do the neighbours give us?' },
    ],
    descAlert: [
      { ca: 'Alerta! Ara del gran al petit!', es: '¡Ojo! ¡Ahora del grande al pequeño!', en: 'Watch out! Largest to smallest now!' },
      { ca: "Ara a l'inrevés! Del gran al petit!", es: '¡Ahora al revés! ¡Del grande al pequeño!', en: 'Backwards now! Largest to smallest!' },
    ],
    // Hint-free magnifying-glass lines (Catalan first, Mallorca natural)
    loupeOrder: [
      { ca: "Llegim la fila d'esquerra a dreta!", es: '¡Leemos la fila de izquierda a derecha!', en: "Let's read the shelf from left to right!" },
      { ca: 'A veure com han quedat les ampolles!', es: '¡A ver cómo han quedado las botellas!', en: "Let's check how the bottles line up!" },
    ],
    loupeSeries: [
      { ca: 'Miram els salts un per un!', es: '¡Miramos los saltos uno por uno!', en: "Let's check the jumps one by one!" },
      { ca: 'A veure si tots els salts són iguals!', es: '¡A ver si todos los saltos son iguales!', en: "Let's see if every jump is the same!" },
      { ca: 'Comprovam els salts de la fila!', es: '¡Comprobamos los saltos de la fila!', en: "Let's check the jumps along the row!" },
      { ca: 'Un salt, un altre salt… mira bé!', es: 'Un salto, otro salto… ¡mira bien!', en: 'One jump, another jump… look closely!' },
    ],
    yes: [
      { ca: 'Bombolles!', es: '¡Burbujas!', en: 'Bubbles!' },
      { ca: 'Perfecte!', es: '¡Perfecto!', en: 'Perfect!' },
      { ca: 'Xup-xup!', es: '¡Chup-chup!', en: 'Bubble-bubble!' },
      { ca: 'Quin color més bonic!', es: '¡Qué color más bonito!', en: 'What a lovely colour!' },
      { ca: 'Abracadabra!', es: '¡Abracadabra!', en: 'Abracadabra!' },
    ],
    shelfYes: [
      { ca: 'Oh! Quines espurnes més màgiques!', es: '¡Hala! ¡Qué chispas más mágicas!', en: 'Ooh! What magical sparkles!' },
      { ca: 'Clinc, clinc, bum! Quin prestatge!', es: '¡Clinc, clinc, bum! ¡Qué estante!', en: 'Clink, clink, boom! What a shelf!' },
      { ca: 'Les ampolles canten i tot!', es: '¡Hasta cantan las botellas!', en: 'Even the bottles are singing!' },
      { ca: 'Bum, xup-xup! El calder vessa!', es: '¡Bum, chup-chup! ¡El caldero rebosa!', en: 'Pop, fizz! The cauldron is boiling over!' },
    ],
    shelfFinale: { ca: 'Brillant! Totes al calder!', es: '¡Brillante! ¡Todas al caldero!', en: 'Brilliant! All into the cauldron!' },
    no: [
      { ca: 'Ui, quin fum!', es: '¡Uy, qué humo!', en: 'Oops, so much smoke!' },
      { ca: 'Puf! Fum de colors!', es: '¡Puf! ¡Humo de colores!', en: 'Poof! Coloured smoke!' },
      { ca: 'Ai, ai, ai… el meu capell!', es: 'Ay, ay, ay… ¡mi sombrero!', en: 'Oh dear… my hat!' },
    ],
    shelfNo: [
      { ca: 'Ui! El prestatge fa pessigolles!', es: '¡Uy! ¡El estante hace cosquillas!', en: 'Oops! The shelf is wobbling!' },
      { ca: 'Bum! Quin núvol de bombolles!', es: '¡Bum! ¡Qué nube de burbujas!', en: 'Poof! What a cloud of bubbles!' },
      { ca: 'Ai, ai, ai… el meu capell!', es: 'Ay, ay, ay… ¡mi sombrero!', en: 'Oh dear… my hat!' },
    ],
    reveal: { ca: 'Era aquesta ampolla!', es: '¡Era esta botella!', en: 'It was this bottle!' },
    revealOrder: { ca: 'Mira com anaven ordenades!', es: '¡Mira cómo iban ordenadas!', en: 'Look at the right order!' },
    revealSeries: { ca: 'Aquestes dues completaven la fila!', es: '¡Estas dos completaban la fila!', en: 'These two completed the row!' },
  };
  const CAT = {
    yes: [{ ca: 'Miau!', es: '¡Miau!', en: 'Miaow!' }, { ca: 'Rum-rum…', es: 'Ron, ron…', en: 'Purrr…' }, { ca: 'Fa olor de peix?', es: '¿Huele a pescado?', en: 'Can I smell fish?' }],
    chain: [
      { ca: 'Miau! Llums!', es: '¡Miau! ¡Luces!', en: 'Miaow! Lights!' },
      { ca: 'No he estat jo!', es: '¡No he sido yo!', en: "It wasn't me!" },
      { ca: 'Quines bombolles!', es: '¡Qué burbujas!', en: 'Ooh, bubbles!' },
      { ca: 'Miau-màgic!', es: '¡Miau-mágico!', en: 'Miaow-gical!' },
    ],
    no: [
      { ca: 'Atxim!', es: '¡Achís!', en: 'Atishoo!' },
      { ca: 'Miiiau!', es: '¡Miiiau!', en: 'Miiiaow!' },
      { ca: 'Els meus bigotis!', es: '¡Mis bigotes!', en: 'My whiskers!' },
    ],
  };

  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const { pick, shuffle } = M;

  const {deal, options, materials, suggest} = window.PotionRecipes;
  const glass = window.PotionGlass;
  const WEAK='mellis.potions.weak';
  let deck=[], missed=false, measure=0;
  function remember(wrong) {
    const skill = isShelfLevel() ? [level, current.trap || current.step, current.dir].join(':') : current.key;
    const weak=M.store.get(WEAK,[]).filter(key=>key!==skill);
    if(wrong) weak.push(skill);
    M.store.set(WEAK,weak.slice(-18));
  }
  function questionHTML(q) {
    const hole = '<span class="q">?</span>';
    if (['double','half','quarter'].includes(q.kind)) {
      return `${M.t(TEXT[q.kind]).replace('{n}', q.n)} = ${hole}`;
    }
    if (q.kind === 'trio') {
      const [a, , b, , c] = q.parts;
      return '<u>' + a + '</u> + ' + b + ' + <u>' + c + '</u> = ' + hole;
    }
    const sep = q.kind === 'hop' ? ', ' : ' ';
    return q.parts.map((p) => (p === '?' ? hole : p)).join(sep);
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
  const gardenCount = () => `${owned().filter(creatureOf).length}/${CREATURES.length}`;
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
    <ellipse class="cat-paw" cx="23" cy="64" rx="7" ry="5" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2"/>
    <path d="M22 34 l2 -18 l12 10 z M58 34 l-2 -18 l-12 10 z" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M25 30 l1.5 -9 l6 5 z M55 30 l-1.5 -9 l-6 5 z" fill="#ff9ec7"/>
    <circle cx="40" cy="38" r="18" fill="#2b2b3a" stroke="#3a3a5c" stroke-width="2.5"/>
    <g class="cat-eyes"><ellipse cx="33" cy="36" rx="4" ry="5" fill="#ffd23f"/><ellipse cx="47" cy="36" rx="4" ry="5" fill="#ffd23f"/>
      <ellipse cx="33" cy="36" rx="1.4" ry="4" fill="#2b2b3a"/><ellipse cx="47" cy="36" rx="1.4" ry="4" fill="#2b2b3a"/></g>
    <path d="M38 43 h4 l-2 2.5 z" fill="#ff9ec7"/>
    <path d="M28 44 h-12 M28 47 l-11 3 M52 44 h12 M52 47 l11 3" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`;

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

  let sayTimer, eyeResetTimer;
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
    sayTimer = setTimeout(() => { el.hidden = true; }, 1900);
  }
  function bob(id, cls) {
    const el = $(id);
    el.classList.remove('hop', 'peek', 'super-hop', 'oops'); void el.offsetWidth; el.classList.add(cls);
  }
  function catReact(cls) {
    const el = $('cat');
    el.classList.remove('leap', 'puff', 'bat'); void el.offsetWidth; el.classList.add(cls);
  }

  // Live eye-tracking & lively scene reactions on every bottle pick/place
  function aimEyesAt(targetEl) {
    if (M.calm || !targetEl) return;
    const tr = targetEl.getBoundingClientRect();
    const tx = tr.left + tr.width / 2;
    const ty = tr.top + tr.height / 2;
    [
      { host: $('xiruca'), sel: '.eyes', reach: 2.6 },
      { host: $('cat'), sel: '.cat-eyes', reach: 2.0 },
    ].forEach(({ host, sel, reach }) => {
      const eyes = host && host.querySelector(sel);
      if (!eyes || !host.offsetParent) return;
      const r = host.getBoundingClientRect();
      const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      eyes.style.translate = `${(dx / d * reach).toFixed(2)}px ${(dy / d * reach).toFixed(2)}px`;
    });
    clearTimeout(eyeResetTimer);
    eyeResetTimer = setTimeout(() => {
      const xe = $('xiruca').querySelector('.eyes');
      const ce = $('cat').querySelector('.cat-eyes');
      if (xe) xe.style.translate = '0px 0px';
      if (ce) ce.style.translate = '0px 0px';
    }, 1800);
  }

  function sceneReactToBottle(targetEl, mode) {
    aimEyesAt(targetEl);
    if (mode === 'pick') {
      bob('xiruca', 'peek');
      catReact('bat');
    } else if (mode === 'place') {
      catReact('bat');
      const pot = $('cauldron');
      pot.classList.remove('tingle'); void pot.offsetWidth; pot.classList.add('tingle');
    }
  }

  // ---------- Game state ----------
  let level = 1, done = 0, current = null, busy = false;
  let shelfDeck = [];
  let seriesThemes = [];
  let currentTheme = null;
  let xiShelfQueue = [];
  let orderItems = [];       // Level 7: 4 items in her current shelf order
  let selectedSlot = null;   // Level 7: 0..3 or null
  let rackItems = [];        // Level 8: 5-6 objects { id, value, color, placedAt }
  let placedByGap = {};      // Level 8: { [gapIndex]: rackItemId | null }
  let selected = null;       // Level 8: { type: 'rack', id } | { type: 'gap', slot } | null
  let shelfTouched = false;  // Has she rearranged at least once on this shelf?
  let missedOnce = false;    // Did she miss once on this shelf?
  let loupeTimers = [];
  let loupeRunning = false;
  let finaleTimers = [];
  let finishFinaleCb = null;
  let suppressClickUntil = 0;

  const isShelfLevel = () => level === 7 || level === 8;
  const roundTotal = () => (isShelfLevel() ? SHELF.SHELF_ROUND : deck.length || 6);

  // ---------- Text ----------
  function renderText() {
    $('mix').ariaLabel = M.t(TEXT.stir);
    $('fan').ariaLabel = M.t(instructions.fan);
    $('pinch').ariaLabel = M.t(instructions.pinch);
    $('shaker').ariaLabel = M.t(instructions.shake);
    $('order').ariaLabel = $('wish').textContent = M.t(order.line);
    $('visitor').ariaLabel = M.t(order.line);
    $('swap-order').ariaLabel = $('other').ariaLabel = M.t({ca:'Una altra comanda',es:'Otro encargo',en:'Another order'});
    $('replay').ariaLabel = M.t({ca:'Torna-ho a veure!',es:'¡Vuelve a verlo!',en:'Watch again!'});
    $('win-text').textContent = M.t(order.after);
    $('to-garden').ariaLabel = (prize?.fresh ? M.t(TEXT.friend)+' ' : '') + (prize ? M.t(prize) : M.t(TEXT.garden));
    $('title').textContent = M.t(TEXT.title);
    $('garden-title').textContent = M.t(TEXT.garden);
    $('garden-count2').textContent = gardenCount();
    home.draw();
    if (lastXiLine && !$('play').hidden) $('say').textContent = M.t(lastXiLine);
    if (current && !$('play').hidden) {
      if (isShelfLevel()) {
        renderShelfTextOnly();
      } else if (!busy && !task) {
        const chosen=held?.dataset.n;
        drawDose();
        if (held) {
          held=[...$('answers').children].find(b=>b.dataset.n===chosen);
          held.classList.add('chosen');
          held.ariaPressed='true';
        }
      }
    }
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
  }
  M.mountControls($('controls'));
  M.onLang(() => { bench.cancel(); renderText(); if (!$('win').hidden) M.hush(); });
  ['xiruca-levels', 'xiruca', 'xiruca-lab'].forEach((id) => { $(id).innerHTML = XIRUCA_SVG; });
  $('cat').insertAdjacentHTML('afterbegin', CAT_SVG);
  M.music.button($('music'));
  M.music.button($('music-levels'));
  M.music.play('potion');

  // ---------- Cauldron ----------
  const art = window.PotionArt;
  const bench = art.mount({
    pot: $('cauldron'), rack: $('answers'), note: playNote,
    active: () => !busy && !$('play').hidden,
    onPick(btn, from) {
      if (busy || task) return;
      if (current?.guide) {
        current.guide=false;
        $('answers').querySelector('.first-touch').classList.remove('first-touch');
      }
      if (!level || from) {
        release();
        choose(btn, from);
        return;
      }
      const same=btn===held;
      release();
      M.sounds.pop();
      if (same) { requestDose(); return; }
      held=btn;
      held.classList.add('chosen');
      held.ariaPressed='true';
      $('cauldron').classList.add('confirm');
      sceneReactToBottle(btn,'pick');
      M.speak(M.spoken(M.t(instructions.confirm)),M.lang);
    },
    onStir() { if (held) { const btn=held;release();choose(btn);return; } work('mix'); splash($('cauldron').style.getPropertyValue('--brew'), 8); catReact('bat'); },
    onPinch() { work('pinch'); splash('#ffe27a', 14); bob('xiruca','hop'); },
    onBlow() { work('fan'); triggerOverflowFoam($('cauldron').style.getPropertyValue('--brew')); bob('xiruca','hop'); },
  });
  const setLevel = (n,color) => bench.fill(n/roundTotal(), color);

  function splash(color, count) {
    const s = $('splash');
    s.innerHTML = Array.from({ length: count || 10 }, () => {
      const dx = rand(-75, 75), dy = rand(-95, -20);
      return `<i style="background:${color};--dx:${dx}px;--dy:${dy}px"></i>`;
    }).join('');
  }
  function triggerOverflowFoam(color) {
    if (M.calm) return;
    const f = $('overflow-foam');
    f.style.setProperty('--foam-col', color || '#ff6fb5');
    f.hidden = false;
    f.querySelectorAll('i').forEach((dot) => {
      dot.style.animation = 'none'; void dot.offsetWidth; dot.style.animation = '';
    });
    setTimeout(() => { f.hidden = true; }, 1150);
  }
  function smoke() {
    const s = $('smoke');
    s.hidden = false;
    s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
    setTimeout(() => { s.hidden = true; }, 1500);
  }

  // ---------- Audio helpers (chain notes, neutral loupe tap, magical garden sounds) ----------
  function playNote(freq, delay, dur, type, vol, slideTo) {
    const ac = M.audio();
    if (!ac || M.isMuted()) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  function playChainNote(freq, delay, dur, shimmer) {
    playNote(freq, delay, dur, 'triangle', 0.22);
    if (shimmer) playNote(freq * 2, delay, dur * 1.1, 'sine', 0.11);
  }

  // Neutral soft chime used for the look-again magnifying glass (identical for right & wrong!)
  function playLoupeTap() {
    playNote(660, 0, 0.11, 'sine', 0.14, 720);
  }

  // ---------- Optional hint-free "Look again" magnifying-glass ritual ----------
  function stopLoupe() {
    loupeTimers.forEach(clearTimeout);
    loupeTimers = [];
    loupeRunning = false;
    $('loupe-readout').hidden = true;
    $('xi-loupe').classList.remove('scanning');
    $('inspect-btn').classList.remove('scanning');
    $('shelf-slots').querySelectorAll('.s-bottle.is-scanning').forEach((b) => b.classList.remove('is-scanning'));
  }

  function updateLoupeReady() {
    const ready = !busy && isShelfLevel() && (
      (level === 7 && (shelfTouched || missedOnce)) ||
      (level === 8 && bothGapsFilled())
    );
    $('xi-loupe').hidden = !ready;
    $('inspect-btn').hidden = !ready;
  }

  function runLoupeSweep() {
    if (busy || !isShelfLevel()) return;
    if (loupeRunning) { stopLoupe(); return; }
    const bottles = [...$('shelf-slots').querySelectorAll('.s-bottle')];
    if (!bottles.length) return;
    loupeRunning = true;
    $('xi-loupe').classList.add('scanning');
    $('inspect-btn').classList.add('scanning');
    const readout = $('loupe-readout');
    const shelf = $('wood-shelf');
    const stepMs = M.calm ? 260 : 500;

    // Hint-free voice nudge: in Level 8 Xiruca talks about checking the jumps; in Level 7 about reading the row!
    xiSay(pick(level === 8 ? XI.loupeSeries : XI.loupeOrder), true);

    bottles.forEach((btn, idx) => {
      const tid = setTimeout(() => {
        bottles.forEach((b) => b.classList.remove('is-scanning'));
        btn.classList.add('is-scanning');
        aimEyesAt(btn);
        playLoupeTap();
        // Always show the EXACT label as written — never computes sums/doubles, never hints right/wrong!
        readout.textContent = btn.dataset.label || btn.textContent.trim();
        readout.hidden = false;
        // Centre directly over THIS bottle, clamped inside the viewport at both ends
        const sr = shelf.getBoundingClientRect();
        const br = btn.getBoundingClientRect();
        const halfW = readout.offsetWidth / 2;
        const desired = (br.left + br.width / 2) - sr.left;
        const minLeft = (6 + halfW) - sr.left;
        const maxLeft = (window.innerWidth - 6 - halfW) - sr.left;
        readout.style.left = `${Math.max(minLeft, Math.min(maxLeft, desired)).toFixed(1)}px`;
        readout.style.animation = 'none'; void readout.offsetWidth; readout.style.animation = '';
      }, idx * stepMs);
      loupeTimers.push(tid);
    });

    const endTid = setTimeout(() => { stopLoupe(); }, bottles.length * stepMs + 280);
    loupeTimers.push(endTid);
  }

  $('xi-loupe').addEventListener('click', runLoupeSweep);
  $('inspect-btn').addEventListener('click', runLoupeSweep);

  // ---------- Particles, flying drops & flying numbers ----------
  function spawnBottleSparks(bottleEl, color, power, isFinale) {
    if (M.calm) return;
    const r = bottleEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + 4;
    const count = isFinale ? 10 : 2 + power * 2;
    const starGlyphs = ['✨', '⭐', '🫧', '✦'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      const isStar = (power >= 2 && i % 2 === 0) || isFinale;
      p.className = 'chain-spark' + (isStar ? ' star' : '');
      const sz = rand(8, isFinale ? 18 : 10 + power * 2);
      p.style.left = (cx + rand(-14, 14)) + 'px';
      p.style.top = (cy + rand(-6, 8)) + 'px';
      p.style.setProperty('--dx', rand(-40 - power * 8, 40 + power * 8) + 'px');
      p.style.setProperty('--dy', rand(-85 - power * 14, -28) + 'px');
      p.style.setProperty('--dur', (0.62 + Math.random() * 0.45).toFixed(2) + 's');
      p.style.setProperty('--rot', rand(-120, 120) + 'deg');
      if (isStar) {
        p.style.setProperty('--sz', sz + 'px');
        p.textContent = pick(starGlyphs);
      } else {
        p.style.width = sz + 'px';
        p.style.height = sz + 'px';
        p.style.background = i % 3 === 0 ? '#ffd23f' : color;
        p.style.border = '2px solid var(--ink)';
      }
      ($('fx-layer') || document.body).appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  function flyDrop(fromEl, color, delay, onLand) {
    if (M.calm) { if (onLand) setTimeout(onLand, delay); return; }
    const tid = setTimeout(() => {
      const from = fromEl.getBoundingClientRect();
      const to = $('cauldron').getBoundingClientRect();
      const drop = document.createElement('div');
      drop.className = 'flyer';
      drop.style.background = color;
      drop.style.left = from.left + from.width / 2 - 19 + 'px';
      drop.style.top = from.top + 'px';
      ($('fx-layer') || document.body).appendChild(drop);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height * 0.3 - from.top;
      const anim = drop.animate([
        { transform: 'translate(0,0) scale(.9)' },
        { transform: `translate(${dx * 0.5}px, ${dy - 70}px) scale(1.25)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.55)` },
      ], { duration: 460, easing: 'ease-in' });
      let landed = false;
      const land = () => { if (landed) return; landed = true; drop.remove(); if (onLand) onLand(); };
      anim.onfinish = land;
      setTimeout(land, 720);
    }, delay);
    finaleTimers.push(tid);
  }

  function flyNumberOut(fromEl, text, color) {
    if (M.calm) return;
    const from = fromEl.getBoundingClientRect();
    const to = $('cauldron').getBoundingClientRect();
    const badge = document.createElement('div');
    badge.className = 'fly-num';
    badge.textContent = text;
    badge.style.left = (from.left + from.width / 2) + 'px';
    badge.style.top = (from.top + 8) + 'px';
    badge.style.borderColor = 'var(--ink)';
    badge.style.boxShadow = `0 4px 0 var(--ink), 0 0 16px ${color}`;
    ($('fx-layer') || document.body).appendChild(badge);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height * 0.25 - from.top;
    const anim = badge.animate([
      { transform: 'translate(-50%, -50%) scale(.7)', opacity: 0.9 },
      { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${Math.min(dy, -60) - 56}px)) scale(1.22)`, opacity: 1, offset: 0.48 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.55)`, opacity: 0.15 },
    ], { duration: 560, easing: 'cubic-bezier(.25, .8, .3, 1)' });
    const clean = () => badge.remove();
    anim.onfinish = clean;
    setTimeout(clean, 720);
  }

  // Pick a bright, never-grey colour for a shelf's potion & progress dot
  function shelfPotionColor(bottles) {
    if (level === 8 && currentTheme) return currentTheme.potion;
    const placed = bottles.find((b) => !b.classList.contains('is-fixed'));
    return (placed && placed.dataset.color) || pick(SHELF_COLORS);
  }

  // ---------- Escalating WOW: Shelves 1..4 distinctly bigger, Shelf 5 = full skippable Set Piece! ----------
  function playChainReaction(power, onDone) {
    stopLoupe();
    $('stir-bar').classList.add('is-hidden');
    $('shelf-banner').hidden = true;        // the cauldron shows its face while everything rings
    const bottles = [...$('shelf-slots').querySelectorAll('.s-bottle')];
    const potionCol = shelfPotionColor(bottles);

    if (power === SHELF.SHELF_ROUND) {
      playSetPieceFinale(bottles, potionCol);
      return;
    }

    const baseScale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const shift = Math.pow(2, (power - 1) / 12);
    const stepMs = M.calm ? 30 : 120;

    xiSay(XI.shelfYes[(power - 1) % XI.shelfYes.length]);
    bob('xiruca', power >= 4 ? 'super-hop' : 'hop');
    if (power >= 2) catReact('leap');
    if (power >= 2) catSay(CAT.chain[(power - 2) % CAT.chain.length]);

    // Shelf 2+: golden plank sweep!
    if (power >= 2) {
      const plank = $('shelf-plank');
      plank.classList.remove('plank-glow'); void plank.offsetWidth; plank.classList.add('plank-glow');
    }
    // Shelf 3+: the whole shelf shakes with magic energy!
    if (power >= 3 && !M.calm) {
      const shelfEl = $('wood-shelf');
      shelfEl.classList.remove('magic-shake'); void shelfEl.offsetWidth; shelfEl.classList.add('magic-shake');
    }

    bottles.forEach((el, idx) => {
      setTimeout(() => {
        const col = el.classList.contains('is-fixed') ? potionCol : (el.dataset.color || potionCol);
        el.classList.add('chain-lit');
        playChainNote(baseScale[idx % baseScale.length] * shift, 0, 0.22 + power * 0.03, power >= 3);
        spawnBottleSparks(el, col, power, false);
      }, idx * stepMs);
    });

    const waveEnd = bottles.length * stepMs + 100;
    setTimeout(() => {
      const dropCount = Math.min(bottles.length, power);
      const launchers = bottles.slice(0, dropCount);
      launchers.forEach((b, i) => {
        const col = b.classList.contains('is-fixed') ? potionCol : (b.dataset.color || potionCol);
        flyDrop(b, col, i * 75, i === launchers.length - 1 ? () => {
          // Shelf 4: CAULDRON OVERFLOWS with coloured bubbling foam!
          if (power >= 4) {
            const pot = $('cauldron');
            pot.classList.remove('overflow'); void pot.offsetWidth; pot.classList.add('overflow');
            triggerOverflowFoam(potionCol);
          }
          onDone(potionCol);
        } : () => splash(col, 6 + power * 2));
      });
    }, waveEnd);
  }

  function clearFinaleArtifacts() {
    finaleTimers.forEach(clearTimeout);
    finaleTimers = [];
    $('finale-skip').hidden = true;
    $('cauldron').classList.remove('erupt', 'overflow');
    $('cauldron-hatch').hidden = true;
    $('overflow-foam').hidden = true;
    document.querySelectorAll('.fly-num, .flyer').forEach((el) => el.remove());
  }

  function pickRewardCreature() {
    const have = owned();
    const freshNew = isShelfLevel()
      ? CREATURES.slice(NEW_CREATURE_START).filter((c) => !have.includes(c.e))
      : [];
    const fresh = freshNew.length ? freshNew : CREATURES.filter((c) => !have.includes(c.e));
    const improve=CREATURES.filter(c=>!golden().includes(c.e));
    return pick(fresh.length ? fresh : improve.length ? improve : CREATURES);
  }

  // Shelf 5 Set Piece: bottles pour one by one in her order, numbers fly out with rising notes,
  // cauldron changes colour with each, erupts, and the new creature bursts out of it! Skippable by tap.
  function playSetPieceFinale(bottles, fallbackCol) {
    const rewardCreature = award();
    const finaleScale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const finalePalette = ['#ff6fb5', '#2ec4b6', '#ff9f1c', '#9b5de5', '#3a86ff', '#5ee37d'];
    let finished = false;

    const completeFinale = () => {
      if (finished) return;
      finished = true;
      finishFinaleCb = null;
      clearFinaleArtifacts();
      done = SHELF.SHELF_ROUND;
      const dot = $('progress').children[done - 1];
      if (dot) { dot.style.background = fallbackCol; dot.classList.add('full'); }
      setLevel(done, fallbackCol);
      perform();
    };
    finishFinaleCb = completeFinale;

    $('finale-skip').hidden = false;
    xiSay(XI.shelfFinale, true);
    bob('xiruca', 'super-hop');
    catReact('leap');
    catSay(pick(CAT.chain));

    // Calm / reduced motion: clean instant highlight + brief pause -> win card
    if (M.calm) {
      bottles.forEach((b, i) => {
        b.classList.add('chain-lit');
        playChainNote(finaleScale[i % finaleScale.length], i * 0.08, 0.25, true);
      });
      setLevel(SHELF.SHELF_ROUND, fallbackCol);
      finaleTimers.push(setTimeout(completeFinale, 450));
      return;
    }

    const plank = $('shelf-plank');
    plank.classList.remove('plank-glow'); void plank.offsetWidth; plank.classList.add('plank-glow');
    const shelfEl = $('wood-shelf');
    shelfEl.classList.remove('magic-shake'); void shelfEl.offsetWidth; shelfEl.classList.add('magic-shake');

    const pourStep = 330;
    const baseLevel = SHELF.SHELF_ROUND - 1;

    // Beat 1: Each bottle pours one by one in the exact order she arranged!
    bottles.forEach((b, i) => {
      const t = setTimeout(() => {
        const col = b.classList.contains('is-fixed')
          ? finalePalette[i % finalePalette.length]
          : (b.dataset.color || finalePalette[i % finalePalette.length]);
        const numText = b.dataset.val || b.textContent.trim();
        b.classList.add('tilt-pour');
        aimEyesAt(b);
        playChainNote(finaleScale[i % finaleScale.length], 0, 0.34, true);
        spawnBottleSparks(b, col, 4, true);
        flyNumberOut(b, numText, col);
        flyDrop(b, col, 40, () => {
          const frac = baseLevel + (i + 1) / bottles.length;
          setLevel(frac, col);
          splash(col, 10);
          const pot = $('cauldron');
          pot.classList.remove('stir'); void pot.offsetWidth; pot.classList.add('stir');
        });
        const settle = setTimeout(() => {
          b.classList.remove('tilt-pour');
          b.classList.add('poured');
        }, 260);
        finaleTimers.push(settle);
      }, i * pourStep);
      finaleTimers.push(t);
    });

    // Beat 2: Cauldron erupts!
    const eruptAt = bottles.length * pourStep + 340;
    finaleTimers.push(setTimeout(() => {
      const dot = $('progress').children[SHELF.SHELF_ROUND - 1];
      if (dot) { dot.style.background = fallbackCol; dot.classList.add('full'); }
      const pot = $('cauldron');
      pot.classList.add('erupt');
      triggerOverflowFoam('#ffd23f');
      splash('#ff6fb5', 18);
      bob('xiruca', 'super-hop');
      catReact('leap');
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => playChainNote(f, idx * 0.055, 0.42, true));
    }, eruptAt));

    // Beat 3: The newly hatched creature bursts straight out of the cauldron!
    const hatchAt = eruptAt + 520;
    finaleTimers.push(setTimeout(() => {
      const hatch = $('cauldron-hatch');
      hatch.textContent = rewardCreature.e;
      hatch.hidden = false;
      hatch.style.animation = 'none'; void hatch.offsetWidth; hatch.style.animation = '';
      M.sounds.boing();
      M.confetti(['✨', '🫧', '⭐', '🧪']);
    }, hatchAt));

    // Beat 4: Transition smoothly to the Win Card showing that same creature
    finaleTimers.push(setTimeout(completeFinale, hatchAt + 1200));
  }

  // A run of taps can outlast the lost-heart overlay. Count the taps over
  // the overlay too, so the very next tap cannot submit or skip again.
  let previousTap, repeating;
  document.addEventListener('pointerdown', e => {
    const {clientX:x, clientY:y, timeStamp:t} = e;
    repeating = previousTap && t - previousTap.t < 350 &&
      Math.hypot(x - previousTap.x, y - previousTap.y) < 24;
    previousTap = {x, y, t};
  }, true);
  document.addEventListener('click', e => {
    if (repeating && e.detail && e.target.closest('#stir-btn, #measure, #finale-skip, #effect button, #win button, #brew, #materials button')) {
      e.stopPropagation();
    }
  }, true);

  $('finale-skip').addEventListener('click', () => {
    if (finishFinaleCb) finishFinaleCb();
  });

  // ---------- The Mellis rule: 3 hearts, the sound + pause on mistakes, 0 hearts = new round ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => start(level) });

  function start(lvl) {
    stopLoupe();
    clearFinaleArtifacts();
    finishFinaleCb = null;
    release();
    level = lvl;
    round.start();
    done = 0;
    const weak = M.store.get(WEAK, []);
    deck = lvl && !isShelfLevel() ? deal(lvl, weak, deck[0]?.key, firstVisit) : [];
    $('jugs').hidden=true;
    $('play').classList.remove('science','measuring');
    selectedSlot = null;
    selected = null;
    shelfTouched = false;
    missedOnce = false;
    shelfDeck = lvl === 7 ? SHELF.makeOrderRound(weak) : (lvl === 8 ? SHELF.makeSeriesRound(weak) : []);
    seriesThemes = lvl === 8 ? shuffle(SERIES_THEMES.slice()) : [];
    xiShelfQueue = lvl === 7 ? shuffle(XI.l7Start.slice()) : (lvl === 8 ? shuffle(XI.l8Start.slice()) : []);

    closeStage();
    home.open(null);
    // Completing the short recipe must not send her straight to sums up to 100.
    if (lvl && !firstVisit) M.store.set(LAST, lvl);
    $('my-potions').hidden = $('lab-book').hidden = true;
    $('play').classList.remove('shaking');
    $('shaker').hidden = true;
    $('visitor').hidden = !level;
    $('win').hidden = true;
    $('garden').hidden = true;
    $('play').hidden = false;

    const playEl = $('play');
    playEl.classList.toggle('play--shelf', isShelfLevel());
    playEl.classList.toggle('play--order', lvl === 7);
    playEl.classList.toggle('play--series', lvl === 8);
    $('shelf-banner').hidden = !isShelfLevel();
    $('answers').hidden = isShelfLevel();
    $('shelf-stage').hidden = !isShelfLevel();
    $('bottle-rack').hidden = lvl !== 8;
    $('stir-bar').classList.remove('is-hidden');

    const herbs=['moon','leaf','flower','drop','star','wing','mushroom','heart','flake'];
    const sequence=Array.from({length:roundTotal()},(_,i)=>i===roundTotal()-1 ? order.art : herbs[(orderIndex+i*2)%herbs.length]);
    $('progress').innerHTML=sequence.map(name=>'<span data-symbol="'+name+'">'+draw(name)+'</span>').join('');
    setLevel(0, '#65ebd6');
    $('answers').classList.remove('rest');
    $('jugs').classList.remove('rest');
    $('play').classList.toggle('inventing', !lvl);
    $('studio').hidden=$('stages').hidden=lvl!==0;
    $('hearts').hidden = $('progress').hidden = lvl === 0;
    $('question').hidden = !lvl || isShelfLevel();
    if (!level) {
      current = null;
      busy = false;
      inventions.open();
      return;
    }
    task='';
    next();
  }

  function next() {
    if (isShelfLevel()) {
      $('play').classList.remove('waiting-for-stir');
      $('shelf-stage').inert=false;
      nextShelf();
      return;
    }
    $('question').hidden=false;
    $('play').classList.remove('waiting-for-stir');
    $('answers').classList.remove('rest');
    $('jugs').classList.remove('rest');
    current={...deck[done],guide:firstVisit && !done};
    measure=0;
    missed=false;
    busy=false;
    current.opts=options(current);
    drawDose();
    if (current.guide) {
      xiSay(instructions.first);
      setTimeout(() => { if (current.guide) M.speak(M.t(instructions.first),M.lang); },450);
    } else requestDose();
  }

  function drawDose() {
    const q=current;
    const measuring=level===10, science=level===11;
    $('answers').hidden=measuring;
    $('jugs').hidden=!measuring;
    $('play').classList.toggle('measuring',measuring);
    $('play').classList.toggle('science',science);
    $('question').classList.toggle('long',!['sum','missing'].includes(q.kind));
    if(measuring) {
      glass.measure(q,measure);
    } else {
      if(science) glass.ask(q); else $('question').innerHTML=questionHTML(q);
      if(!q.rack) q.rack=bottles(q.opts);
      $('answers').innerHTML=q.rack;
      if(q.guide) $('answers').querySelector('[data-n="'+q.answer+'"]').classList.add('first-touch');
      if(science) for(const btn of $('answers').children) btn.querySelector('b').textContent=M.t(materials[btn.dataset.n]);
    }
    const ingredient=$('progress').children[done].dataset.symbol;
    $('question').dataset.symbol=ingredient;
    if(!measuring && !science) {
      $('question').insertAdjacentHTML('afterbegin','<i class="herb">'+draw(ingredient)+'</i>');
      for(const b of $('answers').querySelectorAll('button')) if(!b.dataset.symbol) { b.dataset.symbol=ingredient; b.insertAdjacentHTML('beforeend','<i class="herb">'+draw(ingredient)+'</i>'); }
    }
  }

  function fillJug(delta) {
    if (busy || task || level!==10) return;
    measure=Math.min(4,Math.max(0,measure+delta));
    glass.measure(current,measure);
    playNote(210+measure*95,0,.24,'sine',.13,470+measure*95);
  }
  $('more').onclick=()=>fillJug(1);
  $('less').onclick=()=>fillJug(-1);
  $('measure').onclick=()=>choose($('measure'));

  let task = '', held = null;
  function release() {
    if (!held) return;
    held.classList.remove('chosen');
    held.ariaPressed='false';
    held=null;
    $('cauldron').classList.remove('confirm');
  }
  const instructions = {
    first: {ca:'Tria l’ampolla amb el resultat i toca el calder!',es:'¡Elige la botella con el resultado y toca el caldero!',en:'Pick the bottle with the answer and tap the cauldron!'},
    confirm:{ca:'Ara toca el calder!',es:'¡Ahora toca el caldero!',en:'Now tap the cauldron!'},
    drops: {ca:'Quantes gotes hi posam?',es:'¿Cuántas gotas echamos?',en:'How many drops go in?'},
    mix: {ca:'Remena amb el dit!',es:'¡Remueve con el dedo!',en:'Stir with your finger!'},
    fan: {ca:'Bufa per fer més foc!',es:'¡Sopla para avivar el fuego!',en:'Blow on the fire!'},
    pinch: {ca:"Tira-hi un pessic de pols d'estrelles!",es:'¡Echa una pizca de polvo de estrellas!',en:'Add a pinch of stardust!'},
    shake: {ca:"Sacseja l'ampolla!",es:'¡Agita la botella!',en:'Shake the bottle!'},
  };
  function requestDose() {
    const q=current;
    let line=instructions.drops;
    if(level===10 || level===11) {
      line=glass.prompt(q);
      if(q.target) line=Object.fromEntries(Object.entries(line).map(([k,v])=>[k,v.replace('{v}',glass.volume[q.target])]));
    } else if(q.kind==='missing') {
      line=q.parts[1]==='+'?{ca:'Quantes gotes hi falten?',es:'¿Cuántas gotas faltan?',en:'How many more drops?'}:
        {ca:'Quantes gotes en treim?',es:'¿Cuántas gotas quitamos?',en:'How many drops come out?'};
    } else if(q.kind==='hop') line=TEXT.seriesPrompt;
    else if(q.kind==='trio') {
      line={ca:'Suma primer els dos nombres subratllats!',es:'¡Suma primero los dos números subrayados!',en:'Add the two underlined numbers first!'};
    } else if(q.kind==='sum') {
      const [a,sign,delta]=q.parts;
      line=sign==='+'?{ca:`Ajunta ${a} i ${delta} gotes!`,es:`¡Junta ${a} y ${delta} gotas!`,en:`Mix ${a} and ${delta} drops!`}:
        {ca:`De ${a} gotes en cauen ${delta}. Quantes en queden?`,es:`De ${a} gotas caen ${delta}. ¿Cuántas quedan?`,en:`There are ${a} drops and ${delta} fall out. How many are left?`};
    }
    xiSay(line,true);
  }
  function work(action) {
    if (!task || busy || task!==action) return;
    busy=true;
    $('cauldron').classList.remove('need-'+task);
    task='';
    playChainNote(523,0,.26,true);
    setTimeout(next, M.calm?100:540);
  }
  // Between doses her hands do something else, twice in a recipe and never the same two in a row of orders. The last one is always
  // shaking the customer's bottle.
  const GESTURES = [['mix','pinch'],['fan','mix'],['pinch','fan']];
  function afterDose() {
    if (done===roundTotal()) { fillBottle(); return; }
    task=done===2 || done===4 ? GESTURES[orderIndex%3][done/2-1] : '';
    if (!task) {next();return;}
    $('question').hidden=true;
    $('cauldron').classList.add('need-'+task);
    $('answers').classList.add('rest');
    $('jugs').classList.add('rest');
    busy=false;
    xiSay(instructions[task],true);
  }
  let shakes=0;
  function fillBottle() {
    award();
    task='shake'; shakes=0;
    $('question').hidden=true;
    $('answers').classList.add('rest');
    $('jugs').classList.add('rest');
    $('play').classList.add('shaking');
    $('shaker').innerHTML=art.flask(order.color,0)+'<i>'+draw(order.art)+'</i>';
    $('shaker').style.setProperty('--fizz',0);
    $('shaker').hidden=false;
    M.sounds.pop();
    busy=false;
    xiSay(instructions.shake,true);
  }
  function shake() {
    if(task!=='shake' || busy) return;
    shakes++;
    const el=$('shaker');
    el.style.setProperty('--fizz',shakes);
    playNote(300+shakes*140,0,.16,'triangle',.18,520+shakes*200);
    if(!M.calm) el.querySelector('svg').animate([{rotate:'0deg'},{rotate:'-17deg',translate:'-9px -12px'},{rotate:'17deg',translate:'9px 4px'},{rotate:'-9deg'},{rotate:'0deg'}],320);
    splash(order.color,4+shakes*4);
    if(shakes<3) return;
    busy=true; task='';
    M.sounds.boing();
    triggerOverflowFoam(order.color);
    if(!M.calm) el.animate([{scale:1},{scale:1.35,offset:.4},{scale:.2,opacity:0}],{duration:620,easing:'ease-in',fill:'forwards'}).onfinish=e=>e.target.cancel();
    setTimeout(()=>perform(),M.calm?80:600);
  }
  $('shaker').onclick=shake;
  let grip=null;
  $('shaker').onpointerdown=e=>{ if(e.isPrimary) { grip={x:e.clientX,y:e.clientY,far:0}; e.currentTarget.setPointerCapture(e.pointerId); } };
  $('shaker').onpointermove=e=>{
    if(!grip || !e.isPrimary) return;
    grip.far+=Math.hypot(e.clientX-grip.x,e.clientY-grip.y); grip.x=e.clientX; grip.y=e.clientY;
    if(grip.far>110) { grip.far=0; shake(); }
  };
  $('shaker').onpointerup=$('shaker').onpointercancel=()=>{ grip=null; };
  function bottles(values) {
    if(level===11) return values.map(n=>'<button class="bottle" data-n="'+n+'" data-color="'+order.color+'"><i>'+glass.pictures[n]+'</i><b></b></button>').join('');
    const colors = shuffle(COLORS.slice());
    return values.map((n,i) => `<button class="bottle" data-n="${n}" data-color="${colors[i]}">${art.flask(colors[i],i)}<b>${n}</b></button>`).join('');
  }

  // ---------- Levels 7 & 8: Shelf rendering & interactions ----------
  function nextShelf() {
    stopLoupe();
    $('cat-say').hidden = true;
    current = shelfDeck[done] || (level === 7 ? SHELF.makeOrderShelf(done) : SHELF.makeSeriesShelf(done));
    busy = false;
    selectedSlot = null;
    selected = null;
    shelfTouched = false;
    missedOnce = false;
    $('stir-bar').classList.remove('is-hidden');
    $('shelf-plank').classList.remove('plank-glow');
    $('wood-shelf').classList.remove('magic-shake');
    $('cauldron').classList.remove('overflow', 'erupt');

    const line = xiShelfQueue[done % xiShelfQueue.length] || pick(level === 7 ? XI.l7Start : XI.l8Start);

    if (level === 7) {
      const palette = shuffle(SHELF_COLORS.slice());
      orderItems = current.items.map((it, i) => ({ ...it, color: palette[i % palette.length], shape: i }));
      if (current.dir === 'desc') {
        xiSay(pick(XI.descAlert), true);
      } else {
        xiSay(line, done === 0);
      }
    } else {
      currentTheme = seriesThemes[done % seriesThemes.length] || SERIES_THEMES[0];
      const rackCols = shuffle(currentTheme.rack.slice());
      rackItems = current.rack.map((val, i) => ({
        id: `r${i}`,
        value: val,
        color: rackCols[i % rackCols.length],
        placedAt: null,
      }));
      placedByGap = {};
      current.gaps.forEach((g) => { placedByGap[g] = null; });
      xiSay(line, done === 0);
    }
    renderShelf();
  }

  const glassOf = (color, shape, label) => art.flask(color, shape % 3) + label;
  const numbered = (color, shape, n) => glassOf(color, shape, `<span class="b-num">${n}</span>`);
  const hollow = art.flask('#0000', 0);         // the place of a bottle that is missing
  function renderShelfTextOnly() {
    if (!current || !isShelfLevel()) return;
    renderShelfBanner();
    updateStirButton();
    if (level === 7) {
      orderItems.forEach((item, idx) => {
        const btn = $('shelf-slots').querySelector(`.s-bottle[data-slot="${idx}"]`);
        if (btn) {
          const fmt = SHELF.formatBottleLabel(item, M.lang);
          btn.innerHTML = glassOf(item.color, item.shape, fmt.html);
          btn.dataset.label = fmt.text;
          btn.setAttribute('aria-label', fmt.text);
        }
      });
    }
  }

  function renderShelfBanner() {
    const banner = $('shelf-banner');
    banner.hidden = !!(task || finishFinaleCb);
    if (level === 7) {
      const asc = current.dir === 'asc';
      banner.className = 'question shelf-banner ' + (asc ? 'is-asc' : 'is-desc');
      banner.innerHTML = `${dirSVG(current.dir)}<span>${M.t(asc ? TEXT.asc : TEXT.desc)}</span>`;
      const marks = asc ? ['m1', 'm2', 'm3', 'm4'] : ['m4', 'm3', 'm2', 'm1'];
      $('shelf-marks').innerHTML = marks.map((m) => `<i class="${m}"></i>`).join('');
      $('shelf-marks').hidden = false;
    } else {
      banner.className = 'question shelf-banner is-series';
      banner.innerHTML = `<span>${M.t(TEXT.seriesPrompt)}</span>`;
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
    updateLoupeReady();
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
          + `<button type="button" class="s-bottle ${fmt.cls}${picked}${swapped}" data-slot="${idx}" data-val="${item.value}" data-label="${fmt.text.replace(/"/g, '&quot;')}" data-color="${item.color}" aria-label="${fmt.text.replace(/"/g, '&quot;')}">${glassOf(item.color, item.shape, fmt.html)}</button>`
          + `</div>`;
      }).join('');
      $('bottle-rack').hidden = true;
    } else {
      const gapSet = new Set(current.gaps);
      const pickingRack = selected && selected.type === 'rack';
      const fixedCol = (currentTheme && currentTheme.fixed) || '#3d52a8';
      slotsEl.innerHTML = current.seq.map((val, idx) => {
        if (!gapSet.has(idx)) {
          return `<div class="shelf-slot" data-slot="${idx}">`
            + `<div class="s-bottle is-fixed" data-fixed="${val}" data-val="${val}" data-label="${val}" data-color="${fixedCol}">${numbered(fixedCol, idx, val)}</div>`
            + `</div>`;
        }
        const placedId = placedByGap[idx];
        const placedItem = placedId ? rackItems.find((r) => r.id === placedId) : null;
        const isSelGap = selected && selected.type === 'gap' && selected.slot === idx;
        const targetCls = (!placedItem && (isSelGap || pickingRack)) ? ' is-target' : '';
        const swapped = swappedSlots && swappedSlots.includes(idx) ? ' is-swapped' : '';
        const inner = placedItem
          ? `<button type="button" class="s-bottle is-placed${isSelGap ? ' is-picked' : ''}${swapped}" data-gap="${idx}" data-rack-id="${placedItem.id}" data-val="${placedItem.value}" data-label="${placedItem.value}" data-color="${placedItem.color}">${numbered(placedItem.color, +placedItem.id.slice(1), placedItem.value)}</button>`
          : `<button type="button" class="gap-empty" data-gap="${idx}" aria-label="?">${hollow}<b>?</b></button>`;
        return `<div class="shelf-slot" data-slot="${idx}"><div class="shelf-gap${targetCls}" data-gap="${idx}">${inner}</div></div>`;
      }).join('');

      const rackEl = $('bottle-rack');
      rackEl.hidden = false;
      rackEl.style.setProperty('--rack-cols', String(rackItems.length));
      rackEl.innerHTML = rackItems.map((item, i) => {
        const isSel = selected && selected.type === 'rack' && selected.id === item.id;
        if (item.placedAt != null) {
          return `<div class="rack-spot" data-rack-idx="${i}"><button type="button" class="rack-empty" data-return="1" aria-label="↩">${hollow}</button></div>`;
        }
        return `<div class="rack-spot" data-rack-idx="${i}">`
          + `<button type="button" class="s-bottle is-rack${isSel ? ' is-picked' : ''}" data-rack-id="${item.id}" data-val="${item.value}" data-label="${item.value}" data-color="${item.color}">${numbered(item.color, i, item.value)}</button>`
          + `</div>`;
      }).join('');
    }
    updateStirButton();
  }

  // Level 7 helper: swap two shelf slots
  function swapOrderSlots(a, b) {
    if (a === b || a < 0 || b < 0 || a >= orderItems.length || b >= orderItems.length) return;
    stopLoupe();
    [orderItems[a], orderItems[b]] = [orderItems[b], orderItems[a]];
    selectedSlot = null;
    shelfTouched = true;
    M.sounds.flip();
    renderShelf([a, b]);
    const landed = $('shelf-slots').querySelector(`.s-bottle[data-slot="${b}"]`);
    sceneReactToBottle(landed, 'place');
  }

  // Level 8 helpers: place, move, swap, or return rack bottles safely
  function placeRackInGap(rackId, gapSlot) {
    const item = rackItems.find((r) => r.id === rackId);
    if (!item || !current.gaps.includes(gapSlot)) return;
    stopLoupe();
    const prevRackId = placedByGap[gapSlot];
    const oldGap = item.placedAt;
    if (oldGap === gapSlot) { selected = null; renderShelf(); return; }
    if (oldGap != null) placedByGap[oldGap] = null;
    if (prevRackId && prevRackId !== rackId) {
      const prevItem = rackItems.find((r) => r.id === prevRackId);
      if (prevItem) {
        if (oldGap != null) {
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
    shelfTouched = true;
    M.sounds.flip();
    renderShelf(oldGap != null ? [oldGap, gapSlot] : [gapSlot]);
    const landed = $('shelf-slots').querySelector(`.shelf-gap[data-gap="${gapSlot}"]`);
    sceneReactToBottle(landed, 'place');
  }

  function returnGapToRack(gapSlot) {
    const rackId = placedByGap[gapSlot];
    if (!rackId) return;
    stopLoupe();
    const item = rackItems.find((r) => r.id === rackId);
    if (item) item.placedAt = null;
    placedByGap[gapSlot] = null;
    selected = null;
    M.sounds.pop();
    renderShelf();
    sceneReactToBottle($('bottle-rack'), 'pick');
  }

  // ---------- Tap interaction on #shelf-stage ----------
  $('shelf-stage').addEventListener('click', (e) => {
    if (busy || !isShelfLevel() || Date.now() < suppressClickUntil) return;
    if (e.target.closest('#inspect-btn, #stir-btn')) return;

    if (level === 7) {
      const btn = e.target.closest('.s-bottle[data-slot]');
      if (!btn) return;
      stopLoupe();
      const slot = +btn.dataset.slot;
      if (selectedSlot === null) {
        selectedSlot = slot;
        M.sounds.pop();
        renderShelf();
        sceneReactToBottle($('shelf-slots').querySelector(`.s-bottle[data-slot="${slot}"]`), 'pick');
      } else if (selectedSlot === slot) {
        selectedSlot = null;
        renderShelf();
      } else {
        swapOrderSlots(selectedSlot, slot);
      }
      return;
    }

    // Level 8 tap logic (rack→gap, gap→rack, gap↔gap, tap-placed-again-to-return)
    const rackBtn = e.target.closest('.s-bottle.is-rack');
    if (rackBtn) {
      stopLoupe();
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
        sceneReactToBottle($('bottle-rack').querySelector(`.s-bottle[data-rack-id="${id}"]`), 'pick');
      }
      return;
    }

    const gapWrap = e.target.closest('.shelf-gap[data-gap]');
    if (gapWrap) {
      stopLoupe();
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
          sceneReactToBottle(gapWrap, 'pick');
        }
      } else {
        selected = { type: 'gap', slot: gapSlot };
        M.sounds.pop();
        renderShelf();
        sceneReactToBottle(gapWrap, 'pick');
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
    if (busy || task || drag || !e.isPrimary || !isShelfLevel() || e.button > 0) return;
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
      stopLoupe();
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
      sceneReactToBottle(drag.el, 'pick');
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
    if (!d.dragging) return;
    suppressClickUntil = Date.now() + 90;

    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (level === 7) {
      const slotEl = under && under.closest('.shelf-slot[data-slot]');
      if (slotEl && +slotEl.dataset.slot !== d.slot) {
        swapOrderSlots(d.slot, +slotEl.dataset.slot);
      } else {
        renderShelf();
      }
    } else {
      const gapEl = under && under.closest('.shelf-gap[data-gap]');
      if (gapEl && d.rackId) {
        placeRackInGap(d.rackId, +gapEl.dataset.gap);
      } else if (d.gap != null && under && under.closest('#bottle-rack')) {
        returnGapToRack(d.gap);
      } else {
        renderShelf();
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
    const col = color || (currentTheme && currentTheme.potion) || pick(SHELF_COLORS);
    splash(col, 10 + done * 2);
    setLevel(done, col);
    const dot = $('progress').children[done - 1];
    if (dot) {
      dot.style.background = col;
      dot.classList.add('full');
    }
    const pot = $('cauldron');
    pot.classList.remove('stir'); void pot.offsetWidth; pot.classList.add('stir');
    if (done === SHELF.SHELF_ROUND) setTimeout(finish, 700);
    else if(done===2) setTimeout(()=>{
      task='mix';
      $('play').classList.add('waiting-for-stir');
      $('shelf-stage').inert=true;
      $('shelf-banner').hidden=true;
      $('cauldron').classList.add('need-mix');
      xiSay(instructions.mix,true);
      busy=false;
    },400);
    else setTimeout(nextShelf, 680);
  }

  $('stir-btn').addEventListener('click', () => {
    if (busy || task || drag || !isShelfLevel() || !current) return;
    if (level === 8 && !bothGapsFilled()) return;
    stopLoupe();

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
      remember(true);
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
          // 1st miss: NO hint, her arrangement stays untouched & Xiruca lifts her magnifying glass!
          busy = false;
          missedOnce = true;
          renderShelf();
          return;
        }
        // 2nd miss on the same shelf: show the right answer, then move on
        const revealCol = (level === 8 && currentTheme) ? currentTheme.potion : pick(SHELF_COLORS);
        if (level === 7) {
          orderItems.sort((a, b) => (current.dir === 'asc' ? a.value - b.value : b.value - a.value));
          renderShelf();
          $('shelf-slots').querySelectorAll('.s-bottle').forEach((b) => b.classList.add('reveal'));
          xiSay(XI.revealOrder, true);
        } else {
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
        setTimeout(() => advanceShelf(revealCol), 1900);
      });
      return;
    }

    if (!missedOnce) remember(false);
    busy = true;
    renderShelf();
    playChainReaction(done + 1, (col) => advanceShelf(col));
  });

  $('toy').onclick = () => { M.sounds.pop(); start(0); };
  const inventions=window.PotionBench({
    busy:()=>busy,found:discovered,friends:()=>owned().filter(creatureOf).reverse(),
    say:xiSay,note:playNote,pot:bench,splash,leave:showLevels,shelf:()=>{ clear(); home.mine(); },
  });
  async function choose(btn, from) {
    if (busy || task) return;
    sceneReactToBottle(btn,'pick');
    if (!level) {
      busy = true;
      await inventions.drop(btn,from);
      busy=false;
      return;
    }
    if (String(current.answer) !== btn.dataset.n) {
      missed=true;
      remember(true);
      btn.classList.add('wrong');
      busy = true;
      smoke();
      xiSay(pick(XI.no));
      catSay(pick(CAT.no));
      bob('xiruca', 'oops');
      catReact('puff');
      round.wrong(current.key).then(({ reveal }) => {
        btn.classList.remove('wrong');
        if (!reveal) { busy = false; drawDose(); requestDose(); return; }
        if(level===10) {measure=current.answer;glass.measure(current,measure);}
        const right = level===10 ? $('measure') : [...$('answers').children].find(b=>b.dataset.n===String(current.answer));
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
    pour(btn, from);
  }

  async function pour(btn, from) {
    const color=done===roundTotal()-1 ? order.color : level===10 || level===11 ? COLORS[(done+orderIndex)%COLORS.length] : btn.dataset.color;
    if(!missed) remember(false);
    if (level===11) {
      await glass.prove(current);
      if(!M.calm) await new Promise(resolve=>setTimeout(resolve,500));
      await M.fly($('question'), $('cauldron'), {html:'<span class="solid">'+draw('spark')+'</span>',ms:360});
    } else if(level===10) {
      await bench.pour($('dose'),from,color);
      $('dose').classList.remove('gone');
      btn.classList.remove('reveal');
    } else {
      await bench.pour(btn,from,color,done%2 ? '<span class="solid">'+draw(btn.dataset.symbol)+'</span>' : null);
      $('question').querySelector('.q').textContent = current.answer;
    }
    done++;
    M.sounds.match();
    splash(color);
    setLevel(done, color);
    const dot = $('progress').children[done - 1];
    dot.style.background = color;
    dot.classList.add('full');
    setTimeout(afterDose,M.calm?200:650);
  }

  function award() {
    const stars=round.stars(), best=M.store.get(STARS,{});
    M.world.win('potions', stars);
    prize = pickRewardCreature();
    prize.fresh = !owned().includes(prize.e);
    addTo(FOUND,order.trick);
    addTo(STORE_KEY, prize.e);
    if (stars === 3) { addTo(GOLD_KEY, prize.e); addTo(EFFECTS, order.trick); }
    M.store.set(STARS,{...best,[level]:Math.max(best[level]||0,stars)});
    return prize;
  }
  function closeStage() { stage?.close(); stage=null; }
  // The potion does its work on the stage. When the story is over its last picture stays, and the card comes up beside it.
  function perform(replay=false) {
    closeStage();
    $('win').hidden=true;
    $('play').hidden=true;
    M.hush();
    stage=show($('effect'),order,{gold:round.stars()===3,finish(){ busy=false; showWinCard(prize,replay); }});
  }
  function showWinCard(creature,replay) {
    const stars = round.stars(), next=orders[nextOrder()], box=document.querySelector('.win-box');
    $('win-stars').innerHTML = M.starsHTML(stars);
    const el = $('creature');
    el.textContent = creature.e;
    el.classList.toggle('golden', stars === 3);
    $('other').innerHTML = actor(next.who)+'<i>▶</i>';
    renderText();
    $('win').hidden = false;
    const room = matchMedia('(orientation:landscape) and (max-height:520px)').matches ? box.offsetWidth : box.offsetHeight;
    $('effect').style.setProperty('--room', room+'px');
    M.speak(M.spoken(M.t(order.after)), M.lang);
    if (replay) return;
    M.sounds.win();
    M.confetti();
  }

  // the last shelf shown to her after two misses still finishes the potion
  function finish() { award(); perform(); }

  // ---------- The magic garden (with bespoke tricks for the 8 new creatures!) ----------
  const TRICK_FX = {
    hang: { glyphs: ['〰️', '✨', '🌙'], sound: () => { playNote(1100, 0, 0.14, 'sine', 0.16, 1650); playNote(1450, 0.14, 0.14, 'sine', 0.14, 980); } },
    zap: { glyphs: ['⚡', '✨', '🌈'], sound: () => { [700, 1050, 1400, 920].forEach((f, i) => playNote(f, i * 0.055, 0.08, 'sawtooth', 0.09)); } },
    glide: { glyphs: ['🪶', '✨', '💫'], sound: () => { [587, 740, 880, 1175].forEach((f, i) => playNote(f, i * 0.09, 0.24, 'sine', 0.14)); } },
    splash: { glyphs: ['💦', '🫧', '🌊'], sound: () => { playNote(320, 0, 0.22, 'sine', 0.2, 880); playNote(640, 0.2, 0.18, 'triangle', 0.16, 380); } },
    hopAcross: { glyphs: ['💨', '⭐', '✨'], sound: () => { [0, 0.26, 0.56].forEach((d) => playNote(220, d, 0.22, 'sine', 0.22, 540)); } },
    cloud: { glyphs: ['☁️', '🌈', '⭐'], sound: () => { [523, 659, 784, 1047].forEach((f, i) => playNote(f, i * 0.11, 0.3, 'triangle', 0.14)); } },
    stretch: { glyphs: ['⭐', '✨', '🌟'], sound: () => { playNote(280, 0, 0.45, 'triangle', 0.2, 1180); } },
    bloom: { glyphs: ['🌸', '🌼', '✨'], sound: () => { [659, 784, 988, 1319].forEach((f, i) => playNote(f, i * 0.08, 0.25, 'sine', 0.15)); } },
  };

  function spawnTrickFX(btn, glyphs) {
    if (M.calm) return;
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 6; i++) {
      const fx = document.createElement('span');
      fx.className = 'trick-fx';
      fx.textContent = glyphs[i % glyphs.length];
      fx.style.left = (cx + rand(-18, 18)) + 'px';
      fx.style.top = (cy + rand(-18, 12)) + 'px';
      fx.style.setProperty('--dx', rand(-55, 55) + 'px');
      fx.style.setProperty('--dy', rand(-85, -24) + 'px');
      ($('fx-layer') || document.body).appendChild(fx);
      setTimeout(() => fx.remove(), 1250);
    }
  }

  // what grows there: [drawing, across %, up %, size]; the sizes are in the garden's own height, so it looks the same on every phone
  const gardenPlace = '<div class="grounds" aria-hidden="true"><i class="pond"></i>' + [
    ['cloud', 6, 82, 12], ['cloud', 52, 90, 9], ['house', 74, 54, 21], ['mushroom', 4, 52, 13], ['flower', 30, 56, 6], ['flower', 60, 47, 6], ['mushroom', 88, 28, 9],
    ['flower', 3, 34, 8], ['flower', 47, 33, 7], ['leaf', 92, 8, 9], ['flower', 78, 5, 10], ['flower', 14, 6, 9], ['mushroom', 40, 4, 8],
  ].map(([name, x, y, w]) => `<i style="left:min(${x}%,100% - ${w}cqh);bottom:${y}%;--w:${w}">${draw(name)}</i>`).join('') + '</div>';
  function openGarden() {
    const have = owned().map(creatureOf).filter(Boolean), gold = golden();
    const field = $('garden-field');
    const cols = have.length > 24 ? 5 : 4;
    const rows = Math.max(3, Math.ceil(have.length / cols));
    // the grass fills up first, the sky last
    const spots = Math.max(cols * 2, have.length);
    const shuffled = shuffle(Array.from({ length: spots }, (_, i) => cols * rows - 1 - i));
    field.innerHTML = gardenPlace + have.map((c, i) => {
      const cell = shuffled[i];
      const x = 2 + ((cell % cols) + 0.15 + Math.random() * 0.5) / cols * 82;
      const y = 2 + (Math.floor(cell / cols) + 0.1 + Math.random() * 0.5) / rows * 80;
      const magicCls = c.trick ? ' magical' : '';
      return `<button class="critter${gold.includes(c.e) ? ' gold' : ''}${magicCls}" data-e="${c.e}"${c.trick ? ` data-trick="${c.trick}"` : ''}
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
    if (!c) return;

    if (c.trick && TRICK_FX[c.trick]) {
      const cls = `trick-${c.trick}`;
      // For kangaroo hopAcross, bound inward so it stays on screen!
      if (c.trick === 'hopAcross') {
        const leftPct = parseFloat(b.style.left) || 50;
        const dir = leftPct > 50 ? -1 : 1;
        b.style.setProperty('--hop1', `${dir * 38}px`);
        b.style.setProperty('--hop2', `${dir * 76}px`);
        b.style.setProperty('--hop3', `${dir * 112}px`);
      }
      b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls);
      clearTimeout(b._trickT);
      b._trickT = setTimeout(() => b.classList.remove(cls), 1800);
      TRICK_FX[c.trick].sound();
      spawnTrickFX(b, TRICK_FX[c.trick].glyphs);
    } else {
      b.classList.remove('jump'); void b.offsetWidth; b.classList.add('jump');
      M.sounds[pick(['boing', 'giggle', 'pop'])]();
    }
    $('garden-name').textContent = `${c.e} ${M.t(c)}`;
    M.speak(M.t(c), M.lang);
  });

  function clear() {
    bench.cancel();
    stopLoupe();
    clearFinaleArtifacts();
    finishFinaleCb = null;
    cleanupDrag();
    closeStage();
    busy = false;
    $('play').hidden = $('win').hidden = $('garden').hidden = $('my-potions').hidden = $('lab-book').hidden = true;
  }
  function showLevels() {
    if (busy && !$("play").hidden && $("win").hidden) return;
    clear();
    home.open('levels');
  }

  function guest(i) {
    orderIndex=((i%orders.length)+orders.length)%orders.length;
    order=orders[orderIndex];
    $('caller').innerHTML=$('visitor').innerHTML=actor(order.who);
    renderText();
    // the customer she helps is the friend who will live in the enchanted wood (world/corners/potions.js), until they are golden
    const goal = M.world.target('potions');
    if (goal && goal.id !== order.who && M.world.levels('potions')[order.who] < 3) M.world.choose('potions', order.who);
    M.world.shadow($('for-prize'), 'potions');
  }
  // the friend she plays for on the island; if that one is already at the counter, the first customer nobody has helped yet, and
  // when all have been, one whose golden ending is still missing
  function nextOrder() {
    const goal = M.world.target('potions'), wanted = goal ? orders.findIndex(o => o.who === goal.id) : -1;
    if (wanted >= 0 && wanted !== orderIndex) return wanted;
    for (const list of [discovered(), M.store.get(EFFECTS,[])]) {
      const i=orders.findIndex((o,k)=>k!==orderIndex && !list.includes(o.trick));
      if (i>=0) return i;
    }
    return (orderIndex+1)%orders.length;
  }
  function play(lvl, fromBook) {
    if (lvl===11 && (fromBook || !M.store.get(STARS,{})[11])) { clear(); home.open(null); glass.explore(()=>start(11),showLevels); }
    else start(lvl);
  }
  const home = window.PotionHome({
    play, invent:()=>start(0), found:discovered, count:gardenCount,
    suggest:()=>suggest({stars:M.store.get(STARS,{}),last:M.store.get(LAST,0),weak:M.store.get(WEAK,[]),veteran:owned().length>2}),
    stars:()=>M.store.get(STARS,{}), effects:()=>M.store.get(EFFECTS,[]),
    friends:()=>owned().map(creatureOf).filter(Boolean).reverse().map(c=>({...c,gold:golden().includes(c.e)})),
    bottles:()=>inventions.saved(), label:b=>inventions.label(b), taste:i=>{ start(0); inventions.taste(i); },
    // a story she has already won, once more: it never pays again
    watch(trick) {
      home.open(null); M.hush();
      window.PotionOrders.watch($('effect'),by(trick),{gold:M.store.get(EFFECTS,[]).includes(trick),leave:()=>home.open('shelf-room')});
    },
  });
  const requested=Number(params.get('order'));
  orderIndex=-1;
  guest(Number.isInteger(requested) && requested>0 && requested<=orders.length ? requested-1 : nextOrder());
  $('swap-order').onclick=()=>{ M.sounds.flip(); guest(orderIndex+1); $('order').click(); };
  $('order').onclick=$('visitor').onclick=()=>M.speak(M.spoken(M.t(order.line)),M.lang);
  M.world.gift($('gift'), 'potions');
  $('replay').onclick=()=>perform(true);
  $('again').addEventListener('click', () => { M.sounds.pop(); start(level); });
  $('other').addEventListener('click', () => { M.sounds.pop(); guest(nextOrder()); showLevels(); $('order').click(); });
  $('to-garden').addEventListener('click', () => { M.sounds.pop(); guest(nextOrder()); showLevels(); openGarden(); });
  $('open-garden').addEventListener('click', () => { M.sounds.pop(); openGarden(); });
  $('close-garden').addEventListener('click', () => { M.sounds.pop(); $('garden').hidden = true; });

  if (!firstVisit) home.open('levels');
  const directLevel=Number(params.get('level'));
  if(firstVisit) {
    $('win').querySelector('.win-buttons').hidden=true;
    start(1);
  } else if(params.has('effect')) { home.open(null); window.__stage=show($('effect'),{...order,...(params.get('who')&&{who:params.get('who')}),...(params.get('twist')&&{trick2:params.get('twist')})},{gold:params.has('gold'),finish(){}}); }
  else if(Number.isInteger(directLevel) && directLevel>0 && directLevel<=12) play(directLevel,true);
  else if(params.has('bench')) start(0);
  else if(params.has('book')) home.open('book');
  else if(params.has('shelf')) home.open('shelf-room');
  // test hook
  window.__potions = () => ({
    current, level, done, busy, order, task, deck, options, measure, held:held?.dataset.n,
    roundTotal: roundTotal(), orderItems, rackItems, placedByGap, CREATURES, SHELF,
    currentTheme, loupeRunning,
  });
})();
