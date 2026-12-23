// Pure content and verified calendar dates for La roda de l'any (El calendari d'en Full).
// Plain script (no DOM needed) so scripts/test.mjs can verify every date, feast, planner and text.
// Kept in *-data.js so speech/phrases.mjs records only the fixed spoken host lines in calendar.js.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });

  const DAYS = {
    ca: ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'],
    es: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
    en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  };
  const DAYS_PL = {
    ca: ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabtes', 'diumenges'],
    es: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'],
    en: ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'],
  };
  const DOW = {
    ca: ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'],
    es: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
    en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  };
  const MONTHS = {
    ca: ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'],
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  };
  const MONTHS_SHORT = {
    ca: ['GEN', 'FEB', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OCT', 'NOV', 'DES'],
    es: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
    en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  };
  const ORD = {
    ca: ['primer', 'segon', 'tercer', 'quart'],
    es: ['primer', 'segundo', 'tercer', 'cuarto'],
    en: ['first', 'second', 'third', 'fourth'],
  };
  const ORD_SHORT = {
    ca: ['1r', '2n', '3r'],
    es: ['1.º', '2.º', '3.º'],
    en: ['1st', '2nd', '3rd'],
  };

  const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
  const SEASON_NAME = {
    winter: L('hivern', 'invierno', 'winter'),
    spring: L('primavera', 'primavera', 'spring'),
    summer: L('estiu', 'verano', 'summer'),
    autumn: L('tardor', 'otoño', 'autumn'),
  };
  const SEASON_ICON = { winter: '❄️', spring: '🌸', summer: '☀️', autumn: '🍂' };
  const MONTH_SEASON = [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter',
  ];
  // Months that sit 100% inside one astronomical season (never straddling an equinox or solstice).
  const PURE_SEASON_MONTHS = [0, 1, 3, 4, 6, 7, 9, 10];

  // ---------- Verified important dates (Mallorca + Spain) ----------
  // Checked in two independent sources (BOE + CAIB/BOIB; Viquipèdia + Ajuntament de Binissalem / festes.org / Ara Balears / Última Hora).
  // `perA` / `finsA` hold natural prepositions in Catalan when needed (e.g. "per als Reis", "per al Dia de les Illes Balears").
  // `tells: true` means the name gives away its month, so never asked in "Which month is X in?".
  // `feast: true` means it participates in the daily countdown and "order 3 feasts" questions.
  const FIXED_FEASTS = [
    { id: 'cap-any', m: 1, d: 1, e: '🎉', feast: true, name: L("Cap d'Any", 'Año Nuevo', "New Year's Day") },
    { id: 'reis', m: 1, d: 6, e: '👑', feast: true, name: L('Reis', 'Reyes', "Three Kings' Day"), caPerA: 'per als Reis', caFinsA: 'fins als Reis' },
    { id: 'sant-antoni', m: 1, d: 17, e: '🔥', feast: true, name: L('Sant Antoni', 'Sant Antoni', 'Sant Antoni') },
    { id: 'illes-balears', m: 3, d: 1, e: '🏝️', feast: true, name: L('el Dia de les Illes Balears', 'el Día de las Islas Baleares', 'Balearic Islands Day') },
    { id: 'sant-jordi', m: 4, d: 23, e: '📚', feast: true, name: L('Sant Jordi', 'Sant Jordi', 'Sant Jordi, Book Day') },
    { id: 'treball', m: 5, d: 1, e: '💪', feast: true, name: L('la Festa del Treball', 'el Día del Trabajo', 'Labour Day') },
    { id: 'sant-joan', m: 6, d: 24, e: '🎆', feast: true, name: L('Sant Joan', 'San Juan', 'Sant Joan') },
    { id: 'mare-deu-agost', m: 8, d: 15, e: '🏖️', feast: true, tells: true, name: L("la Mare de Déu d'Agost", 'la Virgen de Agosto', 'Assumption Day') },
    { id: 'festa-nacional', m: 10, d: 12, e: '🇪🇸', feast: true, name: L('la Festa Nacional', 'la Fiesta Nacional', "Spain's National Day") },
    { id: 'les-verges', m: 10, d: 21, e: '🍩', feast: true, name: L('les Verges', 'las Vírgenes', 'Les Verges') },
    { id: 'halloween', m: 10, d: 31, e: '🎃', feast: true, name: L('Halloween', 'Halloween', 'Halloween') },
    { id: 'tots-sants', m: 11, d: 1, e: '🌰', feast: true, name: L('Tots Sants', 'Todos los Santos', "All Saints' Day") },
    { id: 'constitucio', m: 12, d: 6, e: '📜', feast: true, name: L('el Dia de la Constitució', 'el Día de la Constitución', 'Constitution Day') },
    { id: 'nadal', m: 12, d: 25, e: '🎄', feast: true, name: L('Nadal', 'Navidad', 'Christmas Day') },
    { id: 'nit-cap-any', m: 12, d: 31, e: '🕛', feast: true, name: L("la Nit de Cap d'Any", 'Nochevieja', "New Year's Eve") },
  ];

  // Verified Spain (CET/CEST, Palma de Mallorca) astronomical equinoxes and solstices for 2026–2031
  // (Sources: IGN Observatorio Astronómico Nacional + Timeanddate Palma).
  // Format: [springMarDay, summerJunDay, autumnSepDay, winterDecDay].
  const SEASON_STARTS = {
    2026: [20, 21, 23, 21],
    2027: [20, 21, 23, 22],
    2028: [20, 20, 22, 21],
    2029: [20, 21, 22, 21],
    2030: [20, 21, 23, 21],
    2031: [20, 21, 23, 22],
  };

  // Approximate CET/CEST equinox/solstice days for years outside 2026–2031 (Meeus linear formula).
  function seasonDaysOf(y) {
    if (SEASON_STARTS[y]) return SEASON_STARTS[y];
    const dy = (y - 2000) / 1000;
    const fromJD = (jd, tzHours) => {
      const ms = (jd + tzHours / 24 - 2440587.5) * 86400000;
      return new Date(ms).getUTCDate();
    };
    return [
      fromJD(2451623.80984 + 365242.37404 * dy, 1), // March equinox (CET +1)
      fromJD(2451716.56767 + 365241.62603 * dy, 2), // June solstice (CEST +2)
      fromJD(2451810.21715 + 365242.01767 * dy, 2), // Sept equinox (CEST +2)
      fromJD(2451900.05952 + 365242.74049 * dy, 1), // Dec solstice (CET +1)
    ];
  }

  // Gregorian Easter Sunday (Meeus/Jones/Butcher algorithm). Verified 2026–2031 against Timeanddate + Wikipedia/US Census.
  function easterSunday(y) {
    const a = y % 19;
    const b = Math.floor(y / 100);
    const c = y % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mo = Math.floor((h + l - 7 * m + 114) / 31);
    const da = ((h + l - 7 * m + 114) % 31) + 1;
    return { y, m: mo - 1, d: da };
  }

  // Carnival Sunday (Sa Rua / Domingo de Carnaval): 7 Sundays = 49 days before Easter Sunday (3 days before Ash Wednesday).
  function carnivalSunday(y) {
    const E = easterSunday(y);
    const dt = new Date(y, E.m, E.d - 49);
    return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };
  }

  // ---------- 12 Village Months (for the wheel, changing village backdrop & round finale) ----------
  // Each month's feast/scene is also ready to become a prize in Phase B's island corner.
  const VILLAGE_MONTHS = [
    {
      id: 'sant-antoni', m: 0, icon: '🔥', season: 'winter',
      title: L('Sant Antoni i els foguerons', 'Sant Antoni y las hogueras', 'Sant Antoni bonfires'),
      celebrate: L('S’encén el fogueró de Sant Antoni i ballen els dimonis!', '¡Se enciende la hoguera de Sant Antoni y bailan los dimonis!', 'The Sant Antoni bonfire roars and the dimonis dance!'),
    },
    {
      id: 'ametllers', m: 1, icon: '🌸', season: 'winter',
      title: L('Ametllers florits i Carnaval', 'Almendros en flor y Carnaval', 'Almond blossom & Carnival'),
      celebrate: L('Els ametllers floreixen i el poble s’omple de disfresses!', '¡Los almendros florecen y el pueblo se llena de disfraces!', 'The almond trees bloom and Carnival fills the village!'),
    },
    {
      id: 'balears', m: 2, icon: '🪁', season: 'spring',
      title: L('Dia de les Illes i primavera', 'Día de las Islas y primavera', 'Balearic Day & spring'),
      celebrate: L('Festa a la plaça i milotxes al vent de primavera!', '¡Fiesta en la plaza y cometas al viento de primavera!', 'Party in the square and kites in the spring breeze!'),
    },
    {
      id: 'pasqua', m: 3, icon: '🥟', season: 'spring',
      title: L('Panades de Pasqua i Sant Jordi', 'Panades de Pascua y Sant Jordi', 'Easter panades & Sant Jordi'),
      celebrate: L('Taula de panades, roses vermelles i llibres oberts!', '¡Mesa de panades, rosas rojas y libros abiertos!', 'Easter panades, red roses and open books!'),
    },
    {
      id: 'flors', m: 4, icon: '🌼', season: 'spring',
      title: L('Maig de flors i abelles', 'Mayo de flores y abejas', 'May flowers & bees'),
      celebrate: L('El poble esclata de roselles, margalides i abelles!', '¡El pueblo estalla de amapolas, margaritas y abejas!', 'Poppies, daisies and busy bees fill the village!'),
    },
    {
      id: 'sant-joan', m: 5, icon: '🎆', season: 'summer',
      title: L('Focs de Sant Joan', 'Fuegos de San Juan', 'Sant Joan fires'),
      celebrate: L('Fogueres de Sant Joan i focs artificials sobre el poble!', '¡Hogueras de San Juan y fuegos artificiales sobre el pueblo!', 'Sant Joan bonfires and fireworks light up the sky!'),
    },
    {
      id: 'gelats', m: 6, icon: '🍦', season: 'summer',
      title: L('Estiu de velers i gelats', 'Verano de veleros y helados', 'Summer sails & ice cream'),
      celebrate: L('Gelats a la plaça i barques blanques sobre la mar!', '¡Helados en la plaza y barcas blancas sobre el mar!', 'Ice cream in the square and white sails on the sea!'),
    },
    {
      id: 'mar-agost', m: 7, icon: '🏖️', season: 'summer',
      title: L('La mar d’agost', 'El mar de agosto', 'The August sea'),
      celebrate: L('Capbussada d’agost, síndria ben freda i sol radiant!', '¡Chapuzón de agosto, sandía fresquita y sol radiante!', 'August swim, cool watermelon and bright sunshine!'),
    },
    {
      id: 'vermar', m: 8, icon: '🍇', season: 'autumn',
      title: L('La verema i el Vermar', 'La vendimia y el Vermar', 'Grape harvest & Vermar'),
      celebrate: L('Cistells de raïm dolç i la festa del Vermar al poble!', '¡Cestas de uva dulce y la fiesta del Vermar en el pueblo!', 'Baskets of sweet grapes and the Vermar feast in the village!'),
    },
    {
      id: 'verges', m: 9, icon: '🍩', season: 'autumn',
      title: L('Bunyols per les Verges', 'Buñuelos por las Vírgenes', 'Les Verges bunyols'),
      celebrate: L('Volen els bunyols calents i sona la música a la plaça!', '¡Vuelan los buñuelos calientes y suena la música en la plaza!', 'Warm bunyols fly and music fills the square!'),
    },
    {
      id: 'tots-sants', m: 10, icon: '🌰', season: 'autumn',
      title: L('Castanyes de Tots Sants', 'Castañas de Todos los Santos', 'All Saints chestnuts'),
      celebrate: L('Castanyes ben calentes entre fulles daurades de tardor!', '¡Castañas bien calentitas entre hojas doradas de otoño!', 'Warm roasted chestnuts under golden autumn leaves!'),
    },
    {
      id: 'nadal', m: 11, icon: '🎄', season: 'winter',
      title: L('El pessebre de Nadal', 'El belén de Navidad', 'The Christmas crib'),
      celebrate: L('L’estrella il·lumina el pessebre i totes les cases del poble!', '¡La estrella ilumina el belén y todas las casas del pueblo!', 'The star shines over the crib and every house!'),
    },
  ];

  // ---------- En Full's Weekly Train Activities (natural verbs in CA / ES / EN) ----------
  const PLANNER_ACTIVITIES = {
    swim: {
      e: '🏊', name: L('nedar', 'nadar', 'swim'),
      opt: L('Anar a nedar', 'Ir a nadar', 'Go swimming'),
      ask: L('va a nedar', 'va a nadar', 'go swimming'),
      after: L("d'anar a nedar", 'de ir a nadar', 'swimming'),
    },
    music: {
      e: '🎸', name: L('música', 'música', 'music'),
      opt: L('Tocar música', 'Tocar música', 'Play music'),
      ask: L('toca música', 'toca música', 'play music'),
      after: L('de tocar música', 'de tocar música', 'playing music'),
    },
    library: {
      e: '📚', name: L('biblioteca', 'biblioteca', 'library'),
      opt: L('Anar a la biblioteca', 'Ir a la biblioteca', 'Go to the library'),
      ask: L('va a la biblioteca', 'va a la biblioteca', 'go to the library'),
      after: L("d'anar a la biblioteca", 'de ir a la biblioteca', 'going to the library'),
    },
    paint: {
      e: '🎨', name: L('pintar', 'pintar', 'paint'),
      opt: L('Pintar un quadre', 'Pintar un cuadro', 'Paint a picture'),
      ask: L('pinta', 'pinta', 'paint'),
      after: L('de pintar', 'de pintar', 'painting'),
    },
    bike: {
      e: '🚲', name: L('bici', 'bici', 'bike'),
      opt: L('Anar en bici', 'Ir en bici', 'Ride a bike'),
      ask: L('va en bici', 'va en bici', 'ride a bike'),
      after: L("d'anar en bici", 'de ir en bici', 'riding a bike'),
    },
    party: {
      e: '🎂', name: L('festa', 'fiesta', 'party'),
      opt: L('Anar de festa', 'Ir de fiesta', 'Have a party'),
      ask: L('té festa', 'tiene fiesta', 'have a party'),
      after: L('de la festa', 'de la fiesta', 'the party'),
    },
    football: {
      e: '⚽', name: L('futbol', 'fútbol', 'football'),
      opt: L('Jugar a futbol', 'Jugar al fútbol', 'Play football'),
      ask: L('juga a futbol', 'juega al fútbol', 'play football'),
      after: L('de jugar a futbol', 'de jugar al fútbol', 'playing football'),
    },
    picnic: {
      e: '🧺', name: L('pícnic', 'pícnic', 'picnic'),
      opt: L('Fer un pícnic', 'Hacer pícnic', 'Have a picnic'),
      ask: L('fa un pícnic', 'hace pícnic', 'have a picnic'),
      after: L('de fer un pícnic', 'de hacer pícnic', 'having a picnic'),
    },
    bake: {
      e: '🧁', name: L('cuinar', 'cocinar', 'bake'),
      opt: L('Cuinar pastissos', 'Cocinar pasteles', 'Bake cakes'),
      ask: L('cuina', 'cocina', 'bake'),
      after: L('de cuinar', 'de cocinar', 'baking'),
    },
    park: {
      e: '🌳', name: L('parc', 'parque', 'park'),
      opt: L('Anar al parc', 'Ir al parque', 'Go to the park'),
      ask: L('va al parc', 'va al parque', 'go to the park'),
      after: L("d'anar al parc", 'de ir al parque', 'going to the park'),
    },
    theatre: {
      e: '🎭', name: L('teatre', 'teatro', 'theatre'),
      opt: L('Anar al teatre', 'Ir al teatro', 'Go to the theatre'),
      ask: L('va al teatre', 'va al teatro', 'go to the theatre'),
      after: L("d'anar al teatre", 'de ir al teatro', 'going to the theatre'),
    },
    beach: {
      e: '🏖️', name: L('platja', 'playa', 'beach'),
      opt: L('Anar a la platja', 'Ir a la playa', 'Go to the beach'),
      ask: L('va a la platja', 'va a la playa', 'go to the beach'),
      after: L("d'anar a la platja", 'de ir a la playa', 'going to the beach'),
    },
  };

  // 8 varied 7-day weeks (Mon..Sun). Each week has:
  // - 1 activity repeated twice (so "How many days does Full have X?" = 2, while single activities = 1)
  // - 3 unique single-day activities
  // - 2 free days (null)
  // - at least 2 unique activities followed immediately the next day by a planned activity
  const PLANNER_WEEKS = [
    ['music', 'swim', 'library', 'swim', null, 'party', null],
    ['paint', 'football', null, 'football', 'library', null, 'picnic'],
    [null, 'swim', 'bake', 'swim', 'park', 'bike', null],
    ['library', null, 'music', 'paint', 'music', 'theatre', null],
    ['football', 'library', 'football', null, 'bake', null, 'beach'],
    ['bike', 'paint', null, 'paint', 'theatre', 'picnic', null],
    [null, 'music', 'park', 'music', 'library', 'party', null],
    ['swim', 'bake', 'swim', 'bike', null, 'beach', null],
  ];

  // ---------- Stickers (12 months × 3, matching shared/rewards.js & mellis.memory.calendar) ----------
  const STICKERS = [
    ['👑', '⛄', '🎿'], ['🎭', '🥞', '💌'], ['🌱', '🪁', '🐣'], ['🌹', '📚', '☔'],
    ['🌼', '🐝', '🍓'], ['🔥', '🎆', '🍒'], ['🏖️', '🍦', '🏊'], ['🍉', '⛱️', '🌻'],
    ['🎒', '🍇', '✏️'], ['🎃', '🍄', '🦇'], ['🌰', '🍠', '🍂'], ['🎄', '🎁', '⭐'],
  ];

  // Movable & season-start event names (kept in *-data.js so speech/phrases.mjs stays lean)
  const EXTRA_EVENT_NAMES = {
    'spring-start': L('el primer dia de primavera', 'el primer día de primavera', 'the first day of spring'),
    'summer-start': L("el primer dia d'estiu", 'el primer día de verano', 'the first day of summer'),
    'autumn-start': L('el primer dia de tardor', 'el primer día de otoño', 'the first day of autumn'),
    'winter-start': L("el primer dia d'hivern", 'el primer día de invierno', 'the first day of winter'),
    pasqua: L('Pasqua', 'Pascua', 'Easter Sunday'),
    carnaval: L('Carnaval', 'Carnaval', 'Carnival'),
  };

  // ---------- Daily tear-off village surprises (preparations on eve of feasts + unique daily moments) ----------
  const EVE_PREPS = {
    'cap-any': L('Al poble preparen els dotze grans de raïm per a mitjanit!', '¡En el pueblo preparan las doce uvas para medianoche!', 'The village is getting the twelve grapes ready for midnight!'),
    reis: L('Els carrers s’omplen de fanalets esperant la cavalcada dels Reis!', '¡Las calles se llenan de farolillos esperando a los Reyes!', 'Lanterns line the streets waiting for the Three Kings parade!'),
    'sant-antoni': L('Apilen llenya a la plaça i els dimonis assagen el ball!', '¡Apilan leña en la plaza y los dimonis ensayan el baile!', 'Logs are stacked in the square and the dimonis practise their dance!'),
    carnaval: L('Tothom cus disfresses i penja banderoles de colors al poble!', '¡Todos cosen disfraces y cuelgan banderines de colores!', 'Everyone is sewing costumes and hanging colourful bunting!'),
    'illes-balears': L('Guarneixen la plaça amb banderoles per al Dia de les Illes!', '¡Adornan la plaza con banderines para el Día de las Islas!', 'The square is decked with flags for Balearic Islands Day!'),
    pasqua: L('Al forn ja fan olor les panades i els robiols de Pasqua!', '¡En el horno ya huelen las panades y los robiols de Pascua!', 'Easter panades and robiols are baking in the village oven!'),
    'sant-jordi': L('Munten les parades de roses vermelles i llibres a la plaça!', '¡Montan las paradas de rosas rojas y libros en la plaza!', 'Stalls of red roses and books are going up in the square!'),
    'sant-joan': L('Preparen les fogueres a la platja per a la nit de Sant Joan!', '¡Preparan las hogueras en la playa para la noche de San Juan!', 'Beach bonfires are being built for Sant Joan night!'),
    'les-verges': L('Escalfen les paelles per fer bunyols i afinen les guitarres!', '¡Calientan las sartenes para hacer buñuelos y afinan guitarras!', 'Pans are warming for bunyols and guitars are being tuned!'),
    halloween: L('Buiden carabasses i encenen espelmes a les finestres!', '¡Vacían calabazas y encienden velas en las ventanas!', 'Pumpkins are carved and candles glow in the windows!'),
    'tots-sants': L('Encenen el braser de les castanyes per a Tots Sants!', '¡Encienden el brasero de las castañas para Todos los Santos!', 'The chestnut brazier is lighting up for All Saints Day!'),
    nadal: L('Acaben de posar l’estrella del pessebre i els llums de Nadal!', '¡Terminan de poner la estrella del belén y las luces de Navidad!', 'The star goes up over the crib and Christmas lights switch on!'),
    default: L('El poble es posa ben guapo: demà hi ha festa!', '¡El pueblo se pone guapo: mañana hay fiesta!', 'The village is decorating: tomorrow is a feast day!'),
  };

  const DAILY_MOMENTS = {
    winter: [
      { e: '🐈', art: 'cat', text: L('Un moix s’escalfa al sol damunt una paret del poble.', 'Un gato se calienta al sol sobre una pared del pueblo.', 'A cat warms up in the sun on a stone village wall.') },
      { e: '🥐', art: 'baker', text: L('El forner treu ensaïmades calentes al carrer.', 'El panadero saca ensaimadas calentitas a la calle.', 'The baker brings warm ensaïmades out to the square.') },
      { e: '🌸', art: 'almond', text: L('Dos ametllers del camí han tret els primers brots blancs.', 'Dos almendros del camino han sacado los primeros brotes.', 'Two almond trees down the lane opened their first blossoms.') },
      { e: '🔔', art: 'bell', text: L('Avui fa fresqueta: les campanes sonen ben clares.', 'Hoy hace fresquito: las campanas suenan bien claras.', 'Crisp winter air: the bell tower rings extra clear today.') },
      { e: '🍊', art: 'orange', text: L('Els tarongers de la plaça són plens de taronges lluents.', 'Los naranjos de la plaza están llenos de naranjas.', 'The orange trees in the square are bright with ripe oranges.') },
      { e: '🐦', art: 'robin', text: L('Un pit-roig canta al balcó de la casa groga.', 'Un petirrojo canta en el balcón de la casa amarilla.', 'A robin is singing on the yellow house balcony.') },
      { e: '☁️', art: 'clouds', text: L('Els núvols fan forma d’ovelles sobre la serra.', 'Las nubes tienen forma de ovejas sobre la sierra.', 'Fluffy clouds shaped like sheep drift over the hills.') },
    ],
    spring: [
      { e: '🐦', art: 'swallow', text: L('Les orenetes fan el niu dalt del campanar del poble.', 'Las golondrinas hacen el nido en lo alto del campanario.', 'Swallows are building a nest high in the bell tower.') },
      { e: '🌼', art: 'poppy', text: L('El prat del poble s’ha omplert de margalides i roselles.', 'El prado del pueblo se ha llenado de margaritas y amapolas.', 'The village meadow burst with daisies and red poppies.') },
      { e: '🐝', art: 'bee', text: L('Tres abelles ballen d’una flor a una altra a la plaça.', 'Tres abejas bailan de flor en flor en la plaza.', 'Three busy bees are dancing from flower to flower.') },
      { e: '🪁', art: 'kite', text: L('Avui bufa un vent suau perfecte per fer volar milotxes.', 'Hoy sopla una brisa suave perfecta para volar cometas.', 'A gentle breeze blows—perfect for flying kites today.') },
      { e: '🍓', art: 'berry', text: L('Al mercat del poble hi ha cistells de maduixes dolces.', 'En el mercado del pueblo hay cestas de fresas dulces.', 'Baskets of sweet strawberries arrived at the market.') },
      { e: '🦋', art: 'butterfly', text: L('Una papallona blava descansa a la font de la plaça.', 'Una mariposa azul descansa en la fuente de la plaza.', 'A blue butterfly rests beside the village fountain.') },
      { e: '🌈', art: 'rainbow', text: L('Després de quatre gotes ha sortit un petit arc de Sant Martí.', 'Tras cuatro gotas ha salido un pequeño arco iris.', 'After a tiny shower, a little rainbow arched over town.') },
    ],
    summer: [
      { e: '⛵', art: 'boat', text: L('Tres velers blancs naveguen tranquils per la badia.', 'Tres veleros blancos navegan tranquilos por la bahía.', 'Three white sailboats glide calmly across the bay.') },
      { e: '🍦', art: 'icecream', text: L('El carro dels gelats toca la campaneta a la plaça!', '¡El carro de los helados toca la campanilla en la plaza!', 'The ice-cream cart rings its bell in the square!') },
      { e: '🍉', art: 'melon', text: L('Tallen síndria ben freda sota l’ombra de les parres.', 'Cortan sandía fresquita a la sombra de las parras.', 'Cool watermelon slices are shared under the shady vines.') },
      { e: '🌲', art: 'pine', text: L('Les cigales canten ben fort als pins del turó.', 'Las cigarras cantan bien fuerte en los pinos de la colina.', 'Cicadas are singing loudly in the hillside pine trees.') },
      { e: '🌊', art: 'waves', text: L('L’aigua de la cala brilla avui com un mirall turquesa.', 'El agua de la cala brilla hoy como un espejo turquesa.', 'The cove water sparkles like a turquoise mirror today.') },
      { e: '🌻', art: 'sunflower', text: L('Tots els gira-sols del camp miren cap al mateix costat.', 'Todos los girasoles del campo miran hacia el mismo lado.', 'Every sunflower in the field turned to face the sun.') },
      { e: '⭐', art: 'stars', text: L('Aquest vespre el cel serà ben clar per cercar estrelles.', 'Esta noche el cielo estará despejado para buscar estrellas.', 'Clear sky tonight—perfect for spotting bright stars.') },
    ],
    autumn: [
      { e: '🍇', art: 'grape', text: L('Les vinyes del poble llueixen fulles daurades i vermelles.', 'Las viñas del pueblo lucen hojas doradas y rojas.', 'The village vineyards glow with gold and crimson leaves.') },
      { e: '🍂', art: 'leaves', text: L('El vent fa ballar les fulles seques pel mig de la plaça.', 'El viento hace bailar las hojas secas por la plaza.', 'The autumn breeze spins dry leaves across the square.') },
      { e: '🌰', art: 'chestnut', text: L('Ja comencen a caure castanyes i glans pel bosc.', 'Ya empiezan a caer castañas y bellotas por el bosque.', 'Chestnuts and acorns are dropping in the woods today.') },
      { e: '🍄', art: 'mushroom', text: L('Després de la pluja han sortit bolets vora els pins.', 'Después de la lluvia han salido setas junto a los pinos.', 'After the rain, mushrooms popped up under the pines.') },
      { e: '🦉', art: 'owl', text: L('Una òliba curiosa guaita des de la torre al capvespre.', 'Una lechuza curiosa se asoma a la torre al anochecer.', 'A curious owl peeks out from the bell tower at dusk.') },
      { e: '🎃', art: 'pumpkin', text: L('A l’hort del poble ha crescut una carabassa gegant!', '¡En el huerto del pueblo ha crecido una calabaza gigante!', 'A giant pumpkin grew in the village garden today!') },
      { e: '📖', art: 'book', text: L('Un horabaixa tranquil perfecte per llegir un bon conte.', 'Una tarde tranquila perfecta para leer un buen cuento.', 'A cosy afternoon—just right for reading a good story.') },
    ],
  };

  window.CAL_DATA = {
    DAYS, DAYS_PL, DOW, MONTHS, MONTHS_SHORT, ORD, ORD_SHORT,
    SEASONS, SEASON_NAME, SEASON_ICON, MONTH_SEASON, PURE_SEASON_MONTHS,
    FIXED_FEASTS, EXTRA_EVENT_NAMES, SEASON_STARTS, seasonDaysOf, easterSunday, carnivalSunday,
    VILLAGE_MONTHS, PLANNER_ACTIVITIES, PLANNER_WEEKS, STICKERS,
    EVE_PREPS, DAILY_MOMENTS,
  };
})();
