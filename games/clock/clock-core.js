// Core time phrases, content (24 customers, 16 duration stories, 8 day plans),
// question generation for all 6 levels, and weak-item tracking (mellis.clock.weak).
// Plain script (no DOM needed) so scripts/test.mjs can test every level directly.
(function () {
  const M = window.Mellis || {};
  const ROUND = 5;
  const WEAK_KEY = 'mellis.clock.weak';
  const mod = (n, d) => ((n % d) + d) % d;
  const pick = (a) => (M.pick ? M.pick(a) : a[Math.floor(Math.random() * a.length)]);
  // Always copy before shuffling: Mellis.shuffle mutates in place!
  const shuffle = (a) => {
    const out = a.slice();
    if (M.shuffle) return M.shuffle(out);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  // ---------- Telling the time ----------
  // A time is { h: 1…12, m: 0…55, H: 0…23 (24 h, for the sky and Hard) }.
  const HOURS = {
    ca: ['dotze', 'una', 'dues', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze'],
    es: ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'],
    en: ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  };
  const caArt = (h) => (h === 1 ? 'la una' : 'les ' + HOURS.ca[h]);
  const caDe = (h) => (h === 1 || h === 11 ? "d'" : 'de ') + HOURS.ca[h];
  const esArt = (h) => (h === 1 ? 'la una' : 'las ' + HOURS.es[h]);
  const en = (h) => HOURS.en[h];
  // One form per 5-minute mark (index m / 5); h = this hour, n = the next one.
  // Reviewed time phrases: every time phrase in the game comes from PHRASES.
  const PHRASES = {
    ca: [
      (h) => `${caArt(h)} en punt`,
      (h) => `${caArt(h)} i cinc`,
      (h) => `${caArt(h)} i deu`,
      (h, n) => `un quart ${caDe(n)}`,
      (h, n) => `un quart i cinc ${caDe(n)}`,
      (h, n) => `dos quarts menys cinc ${caDe(n)}`,
      (h, n) => `dos quarts ${caDe(n)}`,
      (h, n) => `dos quarts i cinc ${caDe(n)}`,
      (h, n) => `dos quarts i deu ${caDe(n)}`,
      (h, n) => `tres quarts ${caDe(n)}`,
      (h, n) => `tres quarts i cinc ${caDe(n)}`,
      (h, n) => `${caArt(n)} menys cinc`,
    ],
    es: [
      (h) => `${esArt(h)} en punto`,
      (h) => `${esArt(h)} y cinco`,
      (h) => `${esArt(h)} y diez`,
      (h) => `${esArt(h)} y cuarto`,
      (h) => `${esArt(h)} y veinte`,
      (h) => `${esArt(h)} y veinticinco`,
      (h) => `${esArt(h)} y media`,
      (h, n) => `${esArt(n)} menos veinticinco`,
      (h, n) => `${esArt(n)} menos veinte`,
      (h, n) => `${esArt(n)} menos cuarto`,
      (h, n) => `${esArt(n)} menos diez`,
      (h, n) => `${esArt(n)} menos cinco`,
    ],
    en: [
      (h) => `${en(h)} o'clock`,
      (h) => `five past ${en(h)}`,
      (h) => `ten past ${en(h)}`,
      (h) => `quarter past ${en(h)}`,
      (h) => `twenty past ${en(h)}`,
      (h) => `twenty-five past ${en(h)}`,
      (h) => `half past ${en(h)}`,
      (h, n) => `twenty-five to ${en(n)}`,
      (h, n) => `twenty to ${en(n)}`,
      (h, n) => `quarter to ${en(n)}`,
      (h, n) => `ten to ${en(n)}`,
      (h, n) => `five to ${en(n)}`,
    ],
  };
  // Part of the day for a 24 h hour
  const PERIODS = {
    ca: (H) => (H >= 5 && H < 12 ? 'del matí' : H < 14 && H >= 12 ? 'del migdia' : H >= 14 && H < 20 ? 'de l’horabaixa' : H >= 20 && H < 22 ? 'del vespre' : 'de la nit'),
    es: (H) => (H >= 5 && H < 12 ? 'de la mañana' : H >= 12 && H < 14 ? 'del mediodía' : H >= 14 && H < 21 ? 'de la tarde' : 'de la noche'),
    en: (H) => (H >= 5 && H < 12 ? 'in the morning' : H >= 12 && H < 18 ? 'in the afternoon' : H >= 18 && H < 21 ? 'in the evening' : 'at night'),
  };
  function words(t, withPeriod, lang) {
    const l = lang || M.lang || 'ca';
    const s = PHRASES[l][t.m / 5](t.h, t.h % 12 + 1);
    return withPeriod ? `${s} ${PERIODS[l](t.H)}` : s;
  }
  const pad = (m) => String(m).padStart(2, '0');
  const digital = (t, h24) => `${h24 ? (t.H || '00') : t.h}:${pad(t.m)}`;
  const ART_24 = { ca: (H) => (H === 1 ? 'la' : 'les'), es: (H) => (H === 1 ? 'la' : 'las'), en: () => '' };
  const SPOKEN_24 = {
    ca: (t) => `${ART_24.ca(t.H)} ${t.H}${t.m ? ' i ' + t.m : ' en punt'}`,
    es: (t) => `${ART_24.es(t.H)} ${t.H}${t.m ? ' y ' + t.m : ' en punto'}`,
    en: (t) => `${t.H}:${pad(t.m)}`,
  };
  const SPOKEN_12 = {
    ca: (t) => `${ART_24.ca(t.h)} ${t.h} i ${t.m}`,
    es: (t) => `${ART_24.es(t.h)} ${t.h} y ${t.m}`,
    en: (t) => `${t.h}:${pad(t.m)}`,
  };
  const key = (t) => (t.h % 12) * 60 + t.m;
  const absMins = (m) => m.H * 60 + m.m;
  const fromKey = (k, H) => {
    const h = Math.floor(mod(k, 720) / 60) || 12, m = mod(k, 60);
    return { h, m, H: H === undefined ? h : H };
  };
  const skyOf = (H) => (H >= 6 && H < 8 ? 'dawn' : H >= 8 && H < 18 ? 'day' : H >= 18 && H < 21 ? 'dusk' : 'night');
  const skyIcon = (H) => (skyOf(H) === 'night' ? '🌙' : '☀️');
  // For day-order cards: evening/vespre (20:00+) shows moon so 8:15 morning vs 20:15 evening is always distinguishable
  const dayIcon = (H) => (H >= 20 || H < 6 ? '🌙' : '☀️');

  const DURATIONS = [15, 30, 45, 60, 90, 120];
  const durWords = {
    15: { ca: "un quart d'hora", es: 'un cuarto de hora', en: 'a quarter of an hour' },
    30: { ca: 'mitja hora', es: 'media hora', en: 'half an hour' },
    45: { ca: "tres quarts d'hora", es: 'tres cuartos de hora', en: 'three quarters of an hour' },
    60: { ca: 'una hora', es: 'una hora', en: 'one hour' },
    90: { ca: 'una hora i mitja', es: 'una hora y media', en: 'an hour and a half' },
    120: { ca: 'dues hores', es: 'dos horas', en: 'two hours' },
  };

  // ---------- 6 Levels ----------
  const LEVELS = {
    1: { id: 1, style: 'pizza', step: 30, mins: [0, 30, 0, 30] },
    2: { id: 2, style: 'pizza', step: 15, mins: [15, 45, 15, 45, 30, 0] },
    3: { id: 3, style: 'classic', step: 5, mins: [5, 10, 20, 25, 35, 40, 50, 55, 15, 45, 30, 0], h24: true },
    4: { id: 4, style: 'classic', step: 15, mins: [0, 15, 30, 45], durs: DURATIONS, expert: true },
    5: { id: 5, style: 'pizza', step: 15, mins: [15, 30, 45], quarts: true },
    6: { id: 6, style: 'classic', step: 15, mins: [0, 15, 30, 45], durs: DURATIONS, village: true },
  };
  const onGrid = (t, lv) => (lv.expert || lv.village || lv.step === 5 ? t.m % lv.step === 0 : lv.mins.includes(t.m));

  // ---------- 24 Customers (Catalan first & Mallorcan, then Spanish, then English) ----------
  // `act` chooses one of 8 reusable prop animations that play on a right answer:
  // launch | chomp | brush | race | ring | sparkle | snooze | zap
  const CUSTOMERS = [
    {
      id: 'bear', e: '🐻', thing: '🍯', act: 'chomp', hours: [7, 8, 9, 10],
      say: { ca: "Desperta'm a {t}, que vull berenar de mel!", es: '¡Despiértame a {t}, que quiero desayunar miel!', en: 'Wake me up at {t}! I want honey for breakfast!' },
      ask: { ca: 'Quina hora és? Ja tenc ganes de mel!', es: '¿Qué hora es? ¡Ya tengo ganas de miel!', en: 'What time is it? I\'m hungry for honey!' },
    },
    {
      id: 'rooster', e: '🐓', thing: '🎺', act: 'ring', hours: [5, 6, 7],
      say: { ca: 'He de cantar a {t}! Quiquiriquic!', es: '¡Tengo que cantar a {t}! ¡Quiquiriquí!', en: 'I must crow at {t}! Cock-a-doodle-doo!' },
      ask: { ca: 'Quina hora marca? He de despertar tot el poble!', es: '¿Qué hora marca? ¡Tengo que despertar a todo el pueblo!', en: 'What time does it say? I have to wake the whole town!' },
    },
    {
      id: 'vampire', e: '🧛', thing: '🦇', act: 'launch', hours: [20, 21, 22, 23],
      say: { ca: "Desperta'm a {t}, que jo de dia dorm!", es: '¡Despiértame a {t}, que de día duermo!', en: 'Wake me up at {t}! I sleep all day!' },
      ask: { ca: 'Quina hora és? Encara fa sol allà fora?', es: '¿Qué hora es? ¿Todavía hace sol ahí fuera?', en: 'What time is it? Is the sun still out there?' },
    },
    {
      id: 'princess', e: '👸', thing: '👑', act: 'sparkle', hours: [18, 19, 20],
      say: { ca: 'El ball comença a {t}. No vull fer tard!', es: 'El baile empieza a {t}. ¡No quiero llegar tarde!', en: "The ball starts at {t}. I can't be late!" },
      ask: { ca: 'Quina hora marca? Que se m’escapa el ball!', es: '¿Qué hora marca? ¡Que se me escapa el baile!', en: 'What time is it? I might miss the royal ball!' },
    },
    {
      id: 'trex', e: '🦖', thing: '🪥', act: 'brush', hours: [15, 16, 17],
      say: { ca: 'Tenc dentista a {t}. Quina por!', es: 'Tengo dentista a {t}. ¡Qué miedo!', en: 'I\'m going to the dentist at {t}. Eek!' },
      ask: { ca: 'Quina hora és? Tenc tanta por del dentista!', es: '¿Qué hora es? ¡Qué miedo me da el dentista!', en: 'What time is it? I\'m so scared of the dentist!' },
    },
    {
      id: 'astro', e: '👩‍🚀', thing: '🚀', act: 'launch', hours: [9, 10, 11, 14, 15],
      say: { ca: 'El meu coet surt a {t} cap a Mart!', es: '¡Mi cohete sale a {t} hacia Marte!', en: 'My rocket blasts off to Mars at {t}!' },
      ask: { ca: 'Quina hora marca? El meu coet ja s’escalfa!', es: '¿Qué hora marca? ¡Mi cohete ya está en marcha!', en: 'What time does it show? My rocket is warming up!' },
    },
    {
      id: 'turtle', e: '🐢', thing: '⏰', act: 'ring', hours: [8, 9, 10, 11],
      say: { ca: "Sempre faig tard! Vull l'alarma a {t}.", es: '¡Siempre llego tarde! Quiero la alarma a {t}.', en: "I'm always late! I need my alarm for {t}." },
      ask: { ca: 'Quina hora és? Segur que torn a fer tard!', es: '¿Qué hora es? ¡Seguro que vuelvo a llegar tarde!', en: 'What time is it? I bet I\'m late again!' },
    },
    {
      id: 'owl', e: '🦉', thing: '🌙', act: 'launch', hours: [20, 21, 22, 23],
      say: { ca: 'Vaig a volar de nit a {t}. Uuu-uuu!', es: 'Salgo a volar de noche a {t}. ¡Uuu-uuu!', en: 'I\'m flying out tonight at {t}. Twit-twoo!' },
      ask: { ca: 'Uuu-uuu! Quina hora marca el rellotge aquesta nit?', es: '¡Uuu-uuu! ¿Qué hora marca el reloj esta noche?', en: 'Twit-twoo! What time is it tonight?' },
    },
    {
      id: 'witch', e: '🧙‍♀️', thing: '🧹', act: 'launch', hours: [18, 19, 20, 21],
      say: { ca: 'La meva poció màgica bull a {t}!', es: '¡Mi poción mágica hierve a {t}!', en: 'My magic potion boils at {t}!' },
      ask: { ca: 'Quina hora és? Que la poció m’esquitxa la granera!', es: '¿Qué hora es? ¡Que la poción me salpica la escoba!', en: 'What time is it? My potion is splashing my broom!' },
    },
    {
      id: 'pig', e: '🐷', thing: '🍕', act: 'chomp', hours: [12, 13, 14],
      say: { ca: 'Vull dinar pizza a {t}!', es: '¡Quiero comer pizza a {t}!', en: 'I want pizza for lunch at {t}!' },
      ask: { ca: 'Quina hora marca? Ja sent olor de pizza!', es: '¿Qué hora marca? ¡Ya huelo la pizza!', en: 'What time is it? I can smell pizza already!' },
    },
    {
      id: 'dog', e: '🐶', thing: '🦴', act: 'chomp', hours: [16, 17, 18, 19],
      say: { ca: 'Em toca passejar pel parc a {t}. Bup, bup!', es: 'Me toca pasear por el parque a {t}. ¡Guau!', en: 'My walk in the park is at {t}. Woof!' },
      ask: { ca: 'Bup, bup! Quina hora és? Vull sortir a córrer!', es: '¡Guau! ¿Qué hora es? ¡Quiero salir a correr!', en: 'Woof! What time is it? I want to go for a run!' },
    },
    {
      id: 'robot', e: '🤖', thing: '🔌', act: 'zap', hours: [9, 13, 16, 22],
      say: { ca: "M'endoll a carregar a {t}. Bip-bup!", es: 'Me enchufo a cargar a {t}. ¡Bip-bup!', en: 'I have to recharge at {t}. Beep-boop!' },
      ask: { ca: 'Bip-bup! Quina hora és? Em queda poca bateria!', es: '¡Bip-bup! ¿Qué hora es? ¡Me queda poca batería!', en: 'Beep-boop! What time is it? My battery is low!' },
    },
    {
      id: 'cat', e: '🐱', thing: '🧶', act: 'snooze', hours: [14, 15, 16, 17],
      say: { ca: 'A {t} faré una becaina damunt la teulada. Mèu!', es: 'A {t} echaré una siesta en el tejado. ¡Miau!', en: 'At {t} I have a nap on the roof. Miaow!' },
      ask: { ca: 'Mèu! Quina hora marca? Necessit fer una becaina!', es: '¡Miau! ¿Qué hora marca? ¡Necesito una siesta!', en: 'Miaow! What time is it? I need a catnap!' },
    },
    {
      id: 'baker', e: '👨‍🍳', thing: '🥐', act: 'chomp', hours: [6, 7, 8],
      say: { ca: 'Les ensaïmades surten del forn a {t}!', es: '¡Las ensaimadas salen del horno a {t}!', en: 'The warm buns come out of the oven at {t}!' },
      ask: { ca: 'Quina hora és? Que se’m cremen les ensaïmades!', es: '¿Qué hora es? ¡Que se me queman las ensaimadas!', en: 'What time is it? My buns are going to burn!' },
    },
    {
      id: 'octopus', e: '🐙', thing: '🥁', act: 'ring', hours: [17, 18, 19, 20],
      say: { ca: 'Toc vuit tambors a la plaça a {t}!', es: '¡Toco ocho tambores en la plaza a {t}!', en: 'I play eight drums in the square at {t}!' },
      ask: { ca: 'Quina hora marca? Tenc vuit baquetes llestes!', es: '¿Qué hora marca? ¡Tengo ocho baquetas listas!', en: 'What time is it? I\'ve got eight drumsticks ready!' },
    },
    {
      id: 'pirate', e: '🏴‍☠️', thing: '🗺️', act: 'sparkle', hours: [10, 11, 12, 13],
      say: { ca: 'El mapa del tresor només s’obre a {t}!', es: '¡El mapa del tesoro solo se abre a {t}!', en: 'My treasure map only opens at {t}!' },
      ask: { ca: 'Arr! Quina hora és? Cerc el tresor de l’illa!', es: '¡Arr! ¿Qué hora es? ¡Busco el tesoro de la isla!', en: 'Arr! What time is it? I\'m hunting for treasure!' },
    },
    {
      id: 'frog', e: '🐸', thing: '🎵', act: 'ring', hours: [18, 19, 20, 21],
      say: { ca: 'El cor de granotes canta a la bassa a {t}!', es: '¡El coro de ranas canta en la charca a {t}!', en: 'The frog choir sings at the pond at {t}!' },
      ask: { ca: 'Rac, rac! Quina hora és? He d’afinar la veu!', es: '¡Croac! ¿Qué hora es? ¡Tengo que afinar la voz!', en: 'Ribbit! What time is it? I must warm up my voice!' },
    },
    {
      id: 'grandma', e: '👵', thing: '🧺', act: 'chomp', hours: [11, 12, 13],
      say: { ca: 'He de recollir la coca calenta del forn a {t}!', es: '¡Tengo que recoger la coca del horno a {t}!', en: 'I have to fetch my warm bread at {t}!' },
      ask: { ca: 'Quina hora marca, nina? Vull la coca ben calenta!', es: '¿Qué hora marca, cielo? ¡Quiero la coca calentita!', en: 'What time is it, dear? I want my bread nice and warm!' },
    },
    {
      id: 'hero', e: '🦸‍♀️', thing: '🧦', act: 'race', hours: [9, 10, 11, 12],
      say: { ca: 'A {t} he de salvar un calcetí escapat!', es: '¡A {t} tengo que salvar un calcetín fugado!', en: 'At {t} I have to rescue a runaway sock!' },
      ask: { ca: 'Quina hora és? La meva capa vola tota sola!', es: '¿Qué hora es? ¡Mi capa vuela sola!', en: 'What time is it? My cape is flying on its own!' },
    },
    {
      id: 'penguin', e: '🐧', thing: '🍦', act: 'chomp', hours: [15, 16, 17, 18],
      say: { ca: 'El meu gelat d’ametlla és a {t}. No vull fondre’m!', es: 'Me toca helado de almendra a {t}. ¡No quiero derretirme!', en: 'My ice-cream break is at {t}. I mustn\'t melt!' },
      ask: { ca: 'Quina hora marca? Quina calor que fa!', es: '¿Qué hora marca? ¡Qué calor hace!', en: 'What time is it? It\'s much too hot out here!' },
    },
    {
      id: 'fox', e: '🦊', thing: '🎩', act: 'sparkle', hours: [17, 18, 19, 20],
      say: { ca: 'Trec un conill del capell a {t}!', es: '¡Saco un conejo del sombrero a {t}!', en: 'I pull a rabbit out of my hat at {t}!' },
      ask: { ca: 'Quina hora és? El públic ja pica de mans!', es: '¿Qué hora es? ¡El público ya está aplaudiendo!', en: 'What time is it? The audience is already clapping!' },
    },
    {
      id: 'bee', e: '🐝', thing: '🌻', act: 'zap', hours: [8, 9, 10, 11],
      say: { ca: 'Tenc reunió al gira-sol gros a {t}. Bzzz!', es: 'Tengo reunión en el girasol grande a {t}. ¡Bzzz!', en: 'I have a meeting at the big sunflower at {t}. Bzzz!' },
      ask: { ca: 'Bzzz! Quina hora marca? Les flors ja s’obren!', es: '¡Bzzz! ¿Qué hora marca? ¡Las flores ya se abren!', en: 'Bzzz! What time is it? The flowers are opening!' },
    },
    {
      id: 'ghost', e: '👻', thing: '🕯️', act: 'snooze', hours: [21, 22, 23],
      say: { ca: 'He d’assajar el meu millor buuu a {t}!', es: '¡Tengo que ensayar mi mejor buuu a {t}!', en: 'I must practise my best boo at {t}!' },
      ask: { ca: 'Buuu! Quina hora és? Ja és hora de fer riure?', es: '¡Buuu! ¿Qué hora es? ¿Ya toca dar sustos de risa?', en: 'Boo! What time is it? Is it time for funny frights?' },
    },
    {
      id: 'snail', e: '🐌', thing: '🚲', act: 'race', hours: [7, 8, 9, 10],
      say: { ca: 'La cursa de bicis comença a {t}! Ja hi vaig!', es: '¡La carrera de bicis empieza a {t}! ¡Allá voy!', en: 'The bike race starts at {t}! Here I come!' },
      ask: { ca: 'Quina hora és? He de sortir prest per arribar!', es: '¿Qué hora es? ¡Tengo que salir pronto para llegar!', en: 'What time is it? I must set off early!' },
    },
  ];

  // ---------- 16 Duration Stories (Expert level) ----------
  const WAITS = [
    { id: 'pizza', e: '🐷', thing: '🍕', act: 'chomp', hours: [11, 12, 13, 18], say: { ca: 'La meva pizza ha d’estar {d} al forn.', es: 'Mi pizza tarda {d} en el horno.', en: 'My pizza needs {d} in the oven.' } },
    { id: 'cake', e: '🐻', thing: '🎂', act: 'chomp', hours: [9, 10, 15, 16], say: { ca: 'El meu pastís de mel triga {d} a coure’s.', es: 'Mi pastel de miel tarda {d} en hacerse.', en: 'My honey cake needs {d} to bake.' } },
    { id: 'train', e: '🐢', thing: '🚂', act: 'race', hours: [8, 9, 10, 15], say: { ca: 'El meu tren triga {d} a arribar al poble.', es: 'Mi tren tarda {d} en llegar al pueblo.', en: 'My train takes {d} to get to town.' } },
    { id: 'nap', e: '🧛', thing: '😴', act: 'snooze', hours: [14, 15, 16], say: { ca: 'La meva becaina cap per avall dura {d}.', es: 'Mi siesta boca abajo dura {d}.', en: 'My upside-down nap lasts {d}.' } },
    { id: 'film', e: '🦖', thing: '🎬', act: 'sparkle', hours: [16, 17, 18], say: { ca: 'La pel·lícula de dinosaures dura {d}.', es: 'La película de dinosaurios dura {d}.', en: 'The dinosaur film lasts {d}.' } },
    { id: 'moon', e: '👩‍🚀', thing: '🚀', act: 'launch', hours: [9, 10, 11, 14], say: { ca: 'El viatge a la Lluna dura {d}.', es: 'El viaje a la Luna dura {d}.', en: 'The trip to the Moon takes {d}.' } },
    { id: 'ensaimada', e: '👨‍🍳', thing: '🥐', act: 'chomp', hours: [6, 7, 8], say: { ca: 'La massa de l’ensaïmada ha de reposar {d}.', es: 'La masa de la ensaimada tiene que reposar {d}.', en: 'My pastry dough needs to rest for {d}.' } },
    { id: 'bath', e: '🐙', thing: '🛁', act: 'brush', hours: [17, 18, 19], say: { ca: 'El meu bany d’espuma de vuit braços dura {d}.', es: 'Mi baño de espuma de ocho brazos dura {d}.', en: 'My eight-arm bubble bath takes {d}.' } },
    { id: 'yarn', e: '🐱', thing: '🧶', act: 'brush', hours: [10, 11, 15, 16], say: { ca: 'El moix triga {d} a desenredar la llana.', es: 'El gato tarda {d} en desenredar la lana.', en: 'The cat takes {d} to untangle the wool.' } },
    { id: 'concert', e: '🐸', thing: '🎵', act: 'ring', hours: [18, 19, 20], say: { ca: 'El concert de granotes dura {d}.', es: 'El concierto de ranas dura {d}.', en: 'The frog concert lasts {d}.' } },
    { id: 'soup', e: '👵', thing: '🍲', act: 'chomp', hours: [11, 12, 13], say: { ca: 'L’arròs brut de la padrina bull durant {d}.', es: 'La sopa de la abuela hierve durante {d}.', en: "Grandma's stew cooks for {d}." } },
    { id: 'boat', e: '🏴‍☠️', thing: '⛵', act: 'race', hours: [9, 10, 14, 15], say: { ca: 'El llaüt triga {d} a arribar a l’illa.', es: 'El barco tarda {d} en llegar a la isla.', en: 'The boat takes {d} to sail to the island.' } },
    { id: 'snowman', e: '🐧', thing: '☃️', act: 'sparkle', hours: [10, 11, 15, 16], say: { ca: 'El pingüí triga {d} a fer un ninot de neu gegant.', es: 'El pingüino tarda {d} en hacer un muñeco de nieve gigante.', en: 'The penguin takes {d} to build a giant snowman.' } },
    { id: 'potion', e: '🧙‍♀️', thing: '🧪', act: 'brush', hours: [17, 18, 19], say: { ca: 'La meva poció de bombolles bull durant {d}.', es: 'Mi poción de burbujas hierve durante {d}.', en: 'My bubble potion brews for {d}.' } },
    { id: 'garden', e: '🐌', thing: '🚲', act: 'race', hours: [8, 9, 10, 16], say: { ca: 'El caragol triga {d} a travessar l’hort.', es: 'El caracol tarda {d} en cruzar el huerto.', en: 'The snail takes {d} to cross the garden.' } },
    { id: 'bone', e: '🐶', thing: '🦴', act: 'chomp', hours: [15, 16, 17, 18], say: { ca: 'El ca triga {d} a amagar el seu os.', es: 'El perro tarda {d} en esconder su hueso.', en: 'The dog takes {d} to hide its bone.' } },
  ];

  // ---------- 8 Small Day Plans (Level 6: Un dia al poble) ----------
  // Short 2–4 word captions so day cards stay >= 13 px and scale cleanly at 130% text.
  // Each moment has `do` (action animation) + `fx` (secondary prop/effect) for the full-stage Day Show.
  const DAY_PLANS = [
    {
      id: 'bernat', e: '👨‍🍳', thing: '🥐', act: 'chomp',
      askOrder: { ca: "Ordena el dia d'en Bernat, el forner!", es: '¡Ordena el día de Bernat, el panadero!', en: "Put Bernat the baker's day in order!" },
      moments: [
        { period: 'mati', H: 7, m: 30, e: '🥐', do: 'steam', fx: '♨️', text: { ca: 'Enforna ensaïmades', es: 'Hornea ensaimadas', en: 'Bakes warm pastries' } },
        { period: 'migdia', H: 13, m: 0, e: '🥖', do: 'drop', fx: '🧺', text: { ca: 'Ven pa calent', es: 'Vende pan caliente', en: 'Sells warm bread' } },
        { period: 'horabaixa', H: 17, m: 15, e: '😴', do: 'nap', fx: '💤', text: { ca: 'Becaina damunt els sacs', es: 'Siesta sobre los sacos', en: 'Naps on flour sacks' } },
        { period: 'vespre', H: 20, m: 30, e: '🧹', do: 'sweep', fx: '💨', text: { ca: 'Agrana la farina', es: 'Barre la harina', en: 'Sweeps the flour' } },
      ],
      activities: [
        { e: '🥐', act: 'chomp', H: 7, m: 30, d: 90, ask: { ca: "En Bernat ha enfornat ensaïmades. Quant ha durat?", es: 'Bernat ha horneado ensaimadas. ¿Cuánto ha durado?', en: 'Bernat baked pastries. How long did it take?' } },
        { e: '🥖', act: 'race', H: 12, m: 15, d: 45, ask: { ca: "En Bernat ha repartit coques pel poble. Quant ha durat?", es: 'Bernat ha repartido cocas por el pueblo. ¿Cuánto ha durado?', en: 'Bernat delivered loaves around town. How long did it take?' } },
      ],
    },
    {
      id: 'clara', e: '👩‍🌾', thing: '🍊', act: 'chomp',
      askOrder: { ca: 'Ordena el dia de na Clara, la pagesa!', es: '¡Ordena el día de Clara, la granjera!', en: "Put Clara the farmer's day in order!" },
      moments: [
        { period: 'mati', H: 8, m: 15, e: '🍊', do: 'drop', fx: '🧺', text: { ca: 'Cull taronges', es: 'Recoge naranjas', en: 'Picks oranges' } },
        { period: 'migdia', H: 12, m: 45, e: '🍲', do: 'steam', fx: '♨️', text: { ca: 'Dina arròs brut', es: 'Come sopa caliente', en: 'Eats hot stew' } },
        { period: 'horabaixa', H: 16, m: 30, e: '🐐', do: 'drink', fx: '💧', text: { ca: 'Aigua a les cabres', es: 'Agua a las cabras', en: 'Waters the goats' } },
        { period: 'vespre', H: 20, m: 15, e: '⭐', do: 'fly', fx: '✨', text: { ca: 'Mira els estels', es: 'Mira las estrellas', en: 'Watches the stars' } },
      ],
      activities: [
        { e: '🍊', act: 'chomp', H: 8, m: 15, d: 60, ask: { ca: "Na Clara ha collit taronges. Quant ha durat?", es: 'Clara ha recogido naranjas. ¿Cuánto ha durado?', en: 'Clara picked oranges. How long did it take?' } },
        { e: '🐐', act: 'brush', H: 16, m: 30, d: 30, ask: { ca: 'Na Clara ha pentinat les cabres. Quant ha durat?', es: 'Clara ha peinado a las cabras. ¿Cuánto ha durado?', en: 'Clara brushed the goats. How long did it take?' } },
      ],
    },
    {
      id: 'toni', e: '👨‍✈️', thing: '⛵', act: 'race',
      askOrder: { ca: "Ordena el dia d'en Toni, el pescador!", es: '¡Ordena el día de Toni, el pescador!', en: "Put Toni the fisherman's day in order!" },
      moments: [
        { period: 'mati', H: 7, m: 30, e: '⛵', do: 'sail', fx: '🌊', text: { ca: 'Surt amb el llaüt', es: 'Sale en barca', en: 'Sails his boat' } },
        { period: 'migdia', H: 13, m: 15, e: '🐟', do: 'sweep', fx: '🫧', text: { ca: 'Renta les xarxes', es: 'Lava las redes', en: 'Washes the nets' } },
        { period: 'horabaixa', H: 17, m: 45, e: '🍦', do: 'drink', fx: '✨', text: { ca: "Gelat d'ametlla", es: 'Helado de almendra', en: 'Almond ice cream' } },
        { period: 'vespre', H: 21, m: 0, e: '🎸', do: 'music', fx: '🎶', text: { ca: 'Canta vora la mar', es: 'Canta junto al mar', en: 'Sings by the sea' } },
      ],
      activities: [
        { e: '⛵', act: 'race', H: 7, m: 0, d: 120, ask: { ca: "En Toni ha navegat amb el llaüt. Quant ha durat?", es: 'Toni ha navegado en barca. ¿Cuánto ha durado?', en: 'Toni went out in his boat. How long for?' } },
        { e: '🍦', act: 'chomp', H: 17, m: 45, d: 15, ask: { ca: "En Toni s'ha menjat un gelat gegant. Quant ha durat?", es: 'Toni se ha comido un helado gigante. ¿Cuánto ha durado?', en: 'Toni ate a giant ice cream. How long did it take?' } },
      ],
    },
    {
      id: 'neus', e: '👩‍🏫', thing: '📚', act: 'sparkle',
      askOrder: { ca: 'Ordena el dia de na Neus, la mestra!', es: '¡Ordena el día de Neus, la maestra!', en: "Put Neus the teacher's day in order!" },
      moments: [
        { period: 'mati', H: 9, m: 0, e: '🔔', do: 'music', fx: '🎶', text: { ca: "Obre l'escola", es: 'Abre el cole', en: 'Opens the school' } },
        { period: 'migdia', H: 13, m: 30, e: '🍎', do: 'drop', fx: '🧺', text: { ca: 'Dina al pati', es: 'Come en el patio', en: 'Eats lunch outside' } },
        { period: 'horabaixa', H: 16, m: 15, e: '📚', do: 'read', fx: '✨', text: { ca: 'Conte de gegants', es: 'Cuento de gigantes', en: 'Reads about giants' } },
        { period: 'vespre', H: 20, m: 0, e: '🚲', do: 'sail', fx: '💨', text: { ca: 'Torna en bici', es: 'Vuelve en bici', en: 'Rides home' } },
      ],
      activities: [
        { e: '📚', act: 'sparkle', H: 16, m: 15, d: 45, ask: { ca: 'Na Neus ha llegit un conte de gegants. Quant ha durat?', es: 'Neus ha leído un cuento de gigantes. ¿Cuánto ha durado?', en: 'Neus read a story about giants. How long did it take?' } },
        { e: '🎨', act: 'brush', H: 10, m: 30, d: 90, ask: { ca: 'Na Neus ha pintat un mural a classe. Quant ha durat?', es: 'Neus ha pintado un mural en clase. ¿Cuánto ha durado?', en: 'Neus painted a mural in class. How long did it take?' } },
      ],
    },
    {
      id: 'pere', e: '🐶', thing: '🚒', act: 'race',
      askOrder: { ca: "Ordena el dia d'en Pere, el ca bomber!", es: '¡Ordena el día de Pere, el perro bombero!', en: "Put Pere the fire dog's day in order!" },
      moments: [
        { period: 'mati', H: 8, m: 0, e: '🚒', do: 'sweep', fx: '🫧', text: { ca: 'Renta el camió', es: 'Lava el camión', en: 'Washes the fire engine' } },
        { period: 'migdia', H: 12, m: 30, e: '🦴', do: 'read', fx: '✨', text: { ca: 'Rosega un os', es: 'Roe un hueso', en: 'Chews a bone' } },
        { period: 'horabaixa', H: 17, m: 0, e: '🐱', do: 'fly', fx: '🌳', text: { ca: 'Rescata un moix', es: 'Rescata un gato', en: 'Rescues a cat' } },
        { period: 'vespre', H: 20, m: 45, e: '🛋️', do: 'nap', fx: '💤', text: { ca: 'Dorm a la catifa', es: 'Duerme en la alfombra', en: 'Sleeps on the rug' } },
      ],
      activities: [
        { e: '🚒', act: 'brush', H: 8, m: 0, d: 60, ask: { ca: "En Pere ha rentat el camió de bombers. Quant ha durat?", es: 'Pere ha lavado el camión de bomberos. ¿Cuánto ha durado?', en: 'Pere washed the fire engine. How long did it take?' } },
        { e: '🐱', act: 'launch', H: 17, m: 0, d: 30, ask: { ca: "En Pere ha rescatat un moix. Quant ha durat?", es: 'Pere ha rescatado a un gato. ¿Cuánto ha durado?', en: 'Pere rescued a cat. How long did it take?' } },
      ],
    },
    {
      id: 'margalida', e: '👩‍🎤', thing: '🎺', act: 'ring',
      askOrder: { ca: 'Ordena el dia de na Margalida, la xeremiera!', es: '¡Ordena el día de Margalida, la gaitera!', en: "Put Margalida the piper's day in order!" },
      moments: [
        { period: 'mati', H: 9, m: 30, e: '🎺', do: 'music', fx: '🎵', text: { ca: 'Assaja xeremies', es: 'Ensaya la gaita', en: 'Practises the pipes' } },
        { period: 'migdia', H: 13, m: 0, e: '🥪', do: 'read', fx: '✨', text: { ca: 'Dina pa amb oli', es: 'Come pan con aceite', en: 'Eats bread and oil' } },
        { period: 'horabaixa', H: 17, m: 30, e: '🎉', do: 'music', fx: '🎶', text: { ca: 'Toca a la festa', es: 'Toca en la fiesta', en: 'Plays at the party' } },
        { period: 'vespre', H: 21, m: 15, e: '🍵', do: 'steam', fx: '♨️', text: { ca: 'Pren camamilla', es: 'Toma manzanilla', en: 'Drinks warm tea' } },
      ],
      activities: [
        { e: '🎉', act: 'ring', H: 18, m: 0, d: 120, ask: { ca: 'Na Margalida ha tocat a la festa. Quant ha durat?', es: 'Margalida ha tocado en la fiesta. ¿Cuánto ha durado?', en: 'Margalida played at the party. How long for?' } },
        { e: '🎺', act: 'ring', H: 9, m: 30, d: 45, ask: { ca: 'Na Margalida ha assajat una cançó nova. Quant ha durat?', es: 'Margalida ha ensayado una canción nueva. ¿Cuánto ha durado?', en: 'Margalida practised a new song. How long for?' } },
      ],
    },
    {
      id: 'biel', e: '🚴', thing: '💌', act: 'race',
      askOrder: { ca: "Ordena el dia d'en Biel, el carter!", es: '¡Ordena el día de Biel, el cartero!', en: "Put Biel the postman's day in order!" },
      moments: [
        { period: 'mati', H: 8, m: 45, e: '💌', do: 'drop', fx: '📮', text: { ca: 'Reparteix cartes', es: 'Reparte cartas', en: 'Delivers letters' } },
        { period: 'migdia', H: 12, m: 15, e: '🥤', do: 'drink', fx: '💧', text: { ca: 'Beu aigua fresca', es: 'Bebe agua fresca', en: 'Drinks cool water' } },
        { period: 'horabaixa', H: 16, m: 45, e: '📦', do: 'drop', fx: '👵', text: { ca: 'Paquet a la padrina', es: 'Paquete a la abuela', en: 'Takes Grandma a parcel' } },
        { period: 'vespre', H: 20, m: 30, e: '🛁', do: 'sweep', fx: '🫧', text: { ca: "Bany d'espuma", es: 'Baño de espuma', en: 'Has a bubble bath' } },
      ],
      activities: [
        { e: '💌', act: 'race', H: 8, m: 45, d: 90, ask: { ca: "En Biel ha repartit cartes pel poble. Quant ha durat?", es: 'Biel ha repartido cartas por el pueblo. ¿Cuánto ha durado?', en: 'Biel delivered letters around town. How long did it take?' } },
        { e: '🛁', act: 'brush', H: 20, m: 30, d: 15, ask: { ca: "En Biel ha fet un bany d'espuma. Quant ha durat?", es: 'Biel se ha dado un baño de espuma. ¿Cuánto ha durado?', en: 'Biel had a bubble bath. How long for?' } },
      ],
    },
    {
      id: 'joana', e: '👩‍🔬', thing: '🪁', act: 'launch',
      askOrder: { ca: 'Ordena el dia de na Joana, la inventora!', es: '¡Ordena el día de Joana, la inventora!', en: "Put Joana the inventor's day in order!" },
      moments: [
        { period: 'mati', H: 9, m: 15, e: '🤖', do: 'read', fx: '⚡', text: { ca: 'Munta un robot', es: 'Monta un robot', en: 'Builds a robot' } },
        { period: 'migdia', H: 13, m: 30, e: '🍝', do: 'steam', fx: '♨️', text: { ca: 'Dina macarrons', es: 'Come macarrones', en: 'Eats hot pasta' } },
        { period: 'horabaixa', H: 17, m: 30, e: '🪁', do: 'fly', fx: '💨', text: { ca: 'Vola un estel', es: 'Vuela una cometa', en: 'Flies a kite' } },
        { period: 'vespre', H: 21, m: 0, e: '🔭', do: 'fly', fx: '🌙', text: { ca: 'Mira la Lluna', es: 'Mira la Luna', en: 'Watches the Moon' } },
      ],
      activities: [
        { e: '🪁', act: 'launch', H: 17, m: 30, d: 60, ask: { ca: 'Na Joana ha fet volar el seu estel. Quant ha durat?', es: 'Joana ha hecho volar su cometa. ¿Cuánto ha durado?', en: 'Joana flew her giant kite. How long for?' } },
        { e: '🔭', act: 'sparkle', H: 21, m: 0, d: 30, ask: { ca: 'Na Joana ha mirat la Lluna. Quant ha durat?', es: 'Joana ha mirado la Luna. ¿Cuánto ha durado?', en: 'Joana watched the Moon. How long for?' } },
      ],
    },
  ];

  // ---------- The first round (?go=1): a day of the cuckoo who waits in her parcel, in four o'clocks ----------
  const CUCKOO_DAYS = [
    [
      { H: 7, thing: '⏰', act: 'ring', say: { ca: 'El cucut es desperta a les set. Gira l’agulla curta!', es: 'El cuco se despierta a las siete. ¡Gira la aguja corta!', en: 'The cuckoo wakes up at seven. Turn the short hand!' } },
      { H: 14, thing: '🍝', act: 'chomp', say: { ca: 'Dina a les dues!', es: '¡Come a las dos!', en: 'Lunch is at two!' } },
      { H: 17, thing: '⚽', act: 'launch', say: { ca: 'Juga a pilota a les cinc!', es: '¡Juega a la pelota a las cinco!', en: 'Football is at five!' } },
      { H: 21, thing: '💤', act: 'snooze', say: { ca: 'I a dormir, a les nou!', es: '¡Y a dormir, a las nueve!', en: 'And bedtime is at nine!' } },
    ],
    [
      { H: 8, thing: '⏰', act: 'ring', say: { ca: 'El cucut es desperta a les vuit. Gira l’agulla curta!', es: 'El cuco se despierta a las ocho. ¡Gira la aguja corta!', en: 'The cuckoo wakes up at eight. Turn the short hand!' } },
      { H: 13, thing: '🍕', act: 'chomp', say: { ca: 'Dina a la una!', es: '¡Come a la una!', en: 'Lunch is at one!' } },
      { H: 18, thing: '🚲', act: 'race', say: { ca: 'Va en bici a les sis!', es: '¡Va en bici a las seis!', en: 'The bike ride is at six!' } },
      { H: 22, thing: '💤', act: 'snooze', say: { ca: 'I a dormir, a les deu!', es: '¡Y a dormir, a las diez!', en: 'And bedtime is at ten!' } },
    ],
  ];
  // bird: its drawing. avoid: the first hour of the day she has just had. from: where the hands wait, in minutes of the day
  function firstRound(bird, avoid) {
    const day = pick(CUCKOO_DAYS.filter((d) => d[0].H !== avoid));
    return day.map((a, i) => ({
      mode: 'set', format: 'words', who: { id: 'cuckoo', e: bird, ...a }, decoys: [],
      ans: { h: a.H % 12 || 12, m: 0, H: a.H }, from: (i ? day[i - 1].H : a.H - 3) * 60,
    }));
  }

  // ---------- Weak items (mellis.clock.weak) ----------
  // Map of { [key]: rightCount (0 or 1) }. Missing a quart/minute or duration adds it with 0;
  // getting it right cleanly in LATER rounds increments it (at most once per round, never in
  // the same round it was missed); at 2 it is cleared.
  function readWeak(store) {
    const s = store || M.store;
    const raw = s ? s.get(WEAK_KEY, {}) : {};
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {};
  }
  function saveWeak(map, store) {
    const s = store || M.store;
    if (s) s.set(WEAK_KEY, map);
    return map;
  }
  function weakKeyOf(q) {
    if (!q) return null;
    if (q.mode === 'day-order') return null;
    if (q.mode === 'elapsed' || q.d != null) return 'd' + q.d;
    if (q.ans && typeof q.ans.m === 'number') return 'm' + q.ans.m;
    return null;
  }
  function recordWeakMiss(map, wk) {
    const next = { ...(map || {}) };
    if (wk) next[wk] = 0;
    return next;
  }
  function recordWeakRight(map, wk, opts) {
    const next = { ...(map || {}) };
    const o = opts || {};
    if (!wk || !Object.prototype.hasOwnProperty.call(next, wk)) return next;
    if (o.missedThisRound && o.missedThisRound.has(wk)) return next;
    if (o.creditedThisRound && o.creditedThisRound.has(wk)) return next;
    const count = (+next[wk] || 0) + 1;
    if (count >= 2) delete next[wk];
    else next[wk] = count;
    if (o.creditedThisRound) o.creditedThisRound.add(wk);
    return next;
  }
  function weakTargetsFor(lv, weakMap) {
    const map = weakMap || {};
    const allowedMins = new Set(lv.mins || []);
    const allowedDurs = new Set(lv.durs || []);
    const mins = [], durs = [];
    for (const k of Object.keys(map)) {
      if (k.startsWith('m')) {
        const m = +k.slice(1);
        if (allowedMins.has(m)) mins.push(m);
      } else if (k.startsWith('d')) {
        const d = +k.slice(1);
        if (allowedDurs.has(d)) durs.push(d);
      }
    }
    return { mins: shuffle(mins), durs: shuffle(durs) };
  }

  // ---------- Decoys ----------
  function decoys(ans, n, lv, extra) {
    const out = [], seen = new Set([key(ans)]);
    const add = (t) => {
      if (!t || out.length >= n) return;
      const k = key(t);
      if (seen.has(k) || !onGrid(t, lv)) return;
      seen.add(k);
      out.push({ ...t, H: (t.h % 12) + (ans.H >= 12 ? 12 : 0) });
    };
    const near = (dh, m) => fromKey((ans.h + dh) * 60 + (m === undefined ? ans.m : m), ans.H);
    const otherMins = [...new Set(lv.mins)].filter((m) => m !== ans.m);
    const pool = lv.quarts
      ? [
          ...(extra || []),
          near(1),
          near(-1),
          otherMins.length ? near(0, pick(otherMins)) : null,
          otherMins.length ? near(1, pick(otherMins)) : null,
          near(2),
        ].filter(Boolean)
      : [
          ...(extra || []),
          lv.h24 && ans.H > 12 && ans.H - 10 <= 12 ? { h: ans.H - 10, m: ans.m, H: ans.H } : null,
          near(pick([1, -1])),
          ans.m % 5 === 0 && ans.m > 0 ? { h: ans.m / 5, m: (ans.h % 12) * 5 } : null,
          otherMins.length ? near(0, pick(otherMins)) : null,
          near(pick([1, -1]), pick(lv.mins)),
          near(1), near(-1), near(2), near(0, mod(ans.m + 30, 60)),
        ].filter(Boolean);
    pool.forEach(add);
    for (let i = 0; out.length < n && i < 40; i++) add(near(pick([-3, -2, -1, 0, 1, 2, 3]), pick(lv.mins)));
    return out;
  }

  function durDecoys(d) {
    const idx = DURATIONS.indexOf(d);
    const near = [];
    if (idx > 0) near.push(DURATIONS[idx - 1]);
    if (idx < DURATIONS.length - 1) near.push(DURATIONS[idx + 1]);
    if (idx > 1) near.push(DURATIONS[idx - 2]);
    if (idx < DURATIONS.length - 2) near.push(DURATIONS[idx + 2]);
    const rest = shuffle(DURATIONS.filter((x) => x !== d && !near.includes(x)));
    return shuffle(near).concat(rest).slice(0, 2);
  }

  // Always returns a fresh permutation that is NOT in ascending chronological order (by real H*60+m).
  function isChronological(arr) {
    for (let i = 1; i < arr.length; i++) {
      if (absMins(arr[i]) <= absMins(arr[i - 1])) return false;
    }
    return true;
  }
  function shuffledNotSorted(arr) {
    const base = arr.slice();
    for (let tries = 0; tries < 24; tries++) {
      const s = shuffle(base);
      if (!isChronological(s)) return s;
    }
    return [base[1], base[2], base[0]];
  }

  // Pick ROUND items from list ensuring index 0 never has id in avoidFirst set.
  function pickRoundPool(list, avoidIds) {
    const pool = shuffle(list);
    if (avoidIds && avoidIds.size) {
      const idx = pool.findIndex((x) => !avoidIds.has(x.id));
      if (idx > 0) [pool[0], pool[idx]] = [pool[idx], pool[0]];
    }
    return pool.slice(0, ROUND);
  }

  // ---------- Round generator (all 6 levels) ----------
  function makeRound(levelId, weakMap, opts) {
    const lv = LEVELS[levelId] || LEVELS[1];
    const weak = weakTargetsFor(lv, weakMap);
    const avoidIds = new Set((opts && opts.avoidIds) || (opts && opts.avoidFirstId ? [opts.avoidFirstId] : []));
    const used = new Set();

    if (lv.village) {
      const plans = pickRoundPool(DAY_PLANS, avoidIds);
      const modes = ['day-order', 'elapsed', 'day-order', 'elapsed', pick(['day-order', 'elapsed'])];
      let wdi = 0;
      return plans.map((plan, i) => {
        const mode = modes[i];
        if (mode === 'day-order') {
          const skip = Math.floor(Math.random() * 4);
          const ordered = plan.moments.filter((_, idx) => idx !== skip).sort((a, b) => absMins(a) - absMins(b));
          const cards = shuffledNotSorted(ordered);
          return {
            mode: 'day-order', who: plan, plan,
            ordered, cards,
            ans: { h: ordered[0].H % 12 || 12, m: ordered[0].m, H: ordered[0].H },
          };
        }
        const act = pick(plan.activities);
        let d = act.d;
        if (wdi < weak.durs.length && wdi < 2) d = weak.durs[wdi++];
        const now = { h: act.H % 12 || 12, m: act.m, H: act.H };
        const end = fromKey(key(now) + d, act.H + Math.floor((act.m + d) / 60));
        const durOpts = shuffle([d, ...durDecoys(d)]);
        return {
          mode: 'elapsed', who: plan, plan, act,
          now, ans: end, d, durOpts,
        };
      });
    }

    if (lv.expert) {
      const stories = pickRoundPool(WAITS, avoidIds);
      const modes = ['set'].concat(shuffle(['clocks', 'words', 'set', 'clocks']));
      return stories.map((w, i) => {
        const forcedDur = i < 2 && weak.durs[i] !== undefined ? weak.durs[i] : null;
        let q;
        for (let tries = 0; tries < 12; tries++) {
          const d = forcedDur !== null ? forcedDur : pick(DURATIONS);
          const H0 = pick(w.hours || [9, 10, 11, 15, 16, 17, 18]);
          const now = { h: H0 % 12 || 12, m: pick(lv.mins), H: H0 };
          const end = fromKey(key(now) + d, H0 + Math.floor((now.m + d) / 60));
          const extra = [fromKey(key(end) + 15), fromKey(key(end) - 15), now, fromKey(key(now) - d), fromKey(key(end) + 60)];
          q = { mode: modes[i], who: w, ans: end, now, d, decoys: decoys(end, 2, lv, shuffle(extra)) };
          if (!used.has(key(end))) break;
        }
        used.add(key(q.ans));
        return q;
      });
    }

    // Levels 1, 2, 3 (Hard), 5 (Taller dels quarts)
    const customers = pickRoundPool(CUSTOMERS, avoidIds);
    const modes = lv.quarts
      ? ['set'].concat(shuffle(['dig2words', 'words2dig', 'dig2clock', pick(['set', 'dig2words', 'words2dig'])]))
      : ['set'].concat(shuffle(['clocks', 'words', 'set', pick(['clocks', 'words'])]));

    let hardFormats = null;
    if (lv.h24) {
      const nonWordsIdx = modes.map((m, i) => (m !== 'words' ? i : -1)).filter((i) => i >= 0);
      const half = Math.ceil(nonWordsIdx.length / 2);
      const fmts = shuffle(nonWordsIdx.map((_, j) => (j < half ? 'words' : 'h24')));
      hardFormats = {};
      nonWordsIdx.forEach((idx, j) => { hardFormats[idx] = fmts[j]; });
    }

    const weakSlots = new Set();
    if (weak.mins.length) {
      const slotOrder = shuffle([0, 1, 2, 3, 4]);
      for (let k = 0; k < Math.min(2, weak.mins.length); k++) weakSlots.add(slotOrder[k]);
    }
    let wm = 0;

    return customers.map((c, i) => {
      const mode = modes[i];
      const forcedMin = weakSlots.has(i) ? weak.mins[wm++ % weak.mins.length] : null;
      let q;
      for (let tries = 0; tries < 16; tries++) {
        const H = pick(c.hours);
        const m = forcedMin !== null ? forcedMin : pick(lv.mins);
        const ans = { h: H % 12 || 12, m, H };
        const format = lv.h24 ? (hardFormats[i] || 'words') : (mode === 'dig2clock' ? 'dig12' : 'words');
        q = { mode, format, who: c, ans, decoys: decoys(ans, 2, lv) };
        if (!used.has(key(ans))) break;
      }
      used.add(key(q.ans));
      return q;
    });
  }

  window.CLOCK_CORE = {
    ROUND, WEAK_KEY, HOURS, PHRASES, PERIODS, DURATIONS, durWords, LEVELS,
    CUSTOMERS, WAITS, DAY_PLANS, CUCKOO_DAYS, firstRound,
    mod, pad, words, digital, ART_24, SPOKEN_24, SPOKEN_12, key, absMins, fromKey, skyOf, skyIcon, dayIcon, onGrid,
    isChronological, decoys, durDecoys, makeRound,
    readWeak, saveWeak, weakKeyOf, recordWeakMiss, recordWeakRight, weakTargetsFor,
  };
})();
