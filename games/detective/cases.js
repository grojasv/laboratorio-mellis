// The places, the animals, the 36 mysteries and how a case is dealt. A case is language-independent: the same people, traces
// and ending when the language changes. Needs clues.js first.
(function () {
  const { pick, shuffle, store } = window.Mellis;
  const D = window.DClues, { range } = D;
  const L = (ca, es, en) => ({ ca, es, en });
  const locations = [
    { id: 'bakery', icon: '🧁', spots: { floor: [[17, 90], [36, 76], [61, 91], [84, 85]], top: [[53, 46], [10, 41], [66, 40], [35, 34]], wall: [[59, 21], [83, 36], [22, 17]] }, name: L('Forn de mitjanit', 'Panadería de medianoche', 'Midnight Bakery') },
    { id: 'circus', icon: '🎪', spots: { floor: [[36, 61], [52, 72], [78, 70], [44, 93]], top: [[22, 64], [61, 82], [28, 84], [88, 57]], wall: [[28, 34], [73, 36], [10, 28]] }, name: L('Circ dels estels', 'Circo de las estrellas', 'Starlight Circus') },
    { id: 'castle', icon: '🏰', spots: { floor: [[24, 88], [51, 86], [71, 76], [37, 71]], top: [[19, 55], [83, 74], [66, 46], [9, 62]], wall: [[12, 25], [40, 32], [82, 40], [27, 18]] }, name: L('Castell de la lluna', 'Castillo de la luna', 'Moon Castle') },
    { id: 'train', icon: '🚂', spots: { floor: [[43, 82], [73, 90], [29, 68], [66, 57]], top: [[58, 68], [87, 78], [14, 84], [37, 50]], wall: [[72, 21], [89, 45], [30, 21], [12, 33]] }, name: L('Estació del núvol', 'Estación de la nube', 'Cloud Station') },
    { id: 'forest', icon: '🌳', spots: { floor: [[48, 72], [40, 91], [47, 56], [70, 88]], top: [[29, 64], [57, 83], [74, 50], [86, 76]], wall: [[10, 23], [53, 36], [86, 34], [30, 14]] }, name: L('Bosc encantat', 'Bosque encantado', 'Enchanted Forest') },
    { id: 'museum', icon: '🏛️', spots: { floor: [[45, 74], [28, 72], [66, 75], [20, 62]], top: [[13, 84], [46, 90], [84, 80], [15, 50]], wall: [[8, 36], [94, 40], [61, 48], [72, 19]] }, name: L('Museu dels somnis', 'Museo de los sueños', 'Museum of Dreams') },
  ];

  // The number is also the portrait and album ID. Keep old friends in place as the town grows.
  const animals = ['🦊', '🐱', '🐰', '🐻', '🐼', '🐯', '🐭', '🐶', '🐨', '🐸', '🐷', '🐵', '🐺', '🦌', '🦝', '🐮', '🦭', '🦦', '🦁', '🦔'];
  const characters = [
    ['Pip', L('Apunt els secrets amb tinta invisible!', '¡Apunto los secretos con tinta invisible!', 'I write secrets in invisible ink!')],
    ['Mochi', L('Puc fer la migdiada dempeus!', '¡Puedo dormir la siesta de pie!', 'I can nap standing up!')],
    ['Bean', L('Avui he après a xiular!', '¡Hoy he aprendido a silbar!', 'I learnt to whistle today!')],
    ['Dot', L('Jo compt fins i tot les pigues!', '¡Yo cuento hasta las pecas!', 'I even count freckles!')],
    ['Roo', L('Sempre salt els dos darrers graons!', '¡Siempre salto los dos últimos escalones!', 'I always jump the last two steps!')],
    ['Coco', L('Saps fer bombolles quadrades?', '¿Sabes hacer burbujas cuadradas?', 'Can you blow square bubbles?')],
    ['Lila', L('Tenc una col·lecció de botons brillants!', '¡Colecciono botones brillantes!', 'I collect shiny buttons!')],
    ['Teo', L('Si em pos nerviós, faig singlot!', '¡Si me pongo nervioso, me entra hipo!', 'I get hiccups when I’m nervous!')],
    ['Nina', L('El meu caragol es diu Llampec!', '¡Mi caracol se llama Rayo!', 'My snail is called Lightning!')],
    ['Tic', L('Reconec cada rellotge pel so!', '¡Reconozco cada reloj por el sonido!', 'I know every clock by its tick!')],
    ['Uma', L('Invent finals nous per als contes!', '¡Invento finales nuevos para los cuentos!', 'I invent new endings for stories!')],
    ['Max', L('Parl tres idiomes i un poc de moix!', '¡Hablo tres idiomas y un poco de gato!', 'I speak three languages and a little cat!')],
    ['Kiki', L('Dibuix mapes de tresors imaginaris!', '¡Dibujo mapas de tesoros imaginarios!', 'I draw maps of imaginary treasure!')],
    ['Ot', L('Tenc un mitjó per a cada dia!', '¡Tengo un calcetín para cada día!', 'I have a sock for every day!')],
    ['Pepa', L('Només cant quan plou!', '¡Solo canto cuando llueve!', 'I only sing when it rains!')],
    ['Nil', L('Els meus avions de paper fan piruetes!', '¡Mis aviones de papel hacen piruetas!', 'My paper planes do flips!')],
    ['Mimi', L('Assaig cares de sorpresa davant el mirall!', '¡Practico caras de sorpresa en el espejo!', 'I practise surprised faces in the mirror!')],
    ['Bongo', L('Tot em serveix de tambor!', '¡Todo me sirve de tambor!', 'I can turn anything into a drum!')],
    ['Sol', L('Pos nom a tots els núvols!', '¡Pongo nombre a todas las nubes!', 'I give every cloud a name!')],
    ['Toto', L('El meu truc de màgia? Desaparèixer dins la banyera!', '¿Mi truco de magia? ¡Desaparecer en la bañera!', 'My magic trick? Vanishing in the bath!')],
  ].map(([name, line], id) => ({ id, name, line, emoji: animals[id] }));

  // Each confession can be told in the first person by any member of the cast.
  const story = (id, item, title, ending) => ({ id, item, title, ending });
  const stories = {
    bakery: [
      story('cake', '🎂', L('Qui s’ha endut el pastís?', '¿Quién se ha llevado la tarta?', 'Who took the cake?'),
        L('Les cuques de llum hi fan de candeles!', '¡Las luciérnagas hacen de velas!', 'The fireflies are the candles!')),
      story('letter', '✉️', L('Qui ha deixat la carta?', '¿Quién ha dejado la carta?', 'Who left the letter?'),
        L('Us convid a un pícnic a la lluna!', '¡Os invito a un pícnic en la luna!', 'You’re invited to a picnic on the moon!')),
      story('flour', '👣', L('Qui ha trepitjat la farina?', '¿Quién ha pisado la harina?', 'Who left floury footprints?'),
        L('Ensenyava als ratolins a ballar claqué!', '¡Enseñaba a los ratones a bailar claqué!', 'I was teaching the mice to tap dance!')),
      story('bread', '🥖', L('Qui ha fet un pa tan llarg?', '¿Quién ha hecho un pan tan largo?', 'Who made such a long loaf?'),
        L('Tota la classe volia compartir un entrepà!', '¡Toda la clase quería compartir un bocadillo!', 'The whole class wanted to share one sandwich!')),
      story('jam', '🍓', L('Qui ha escrit amb melmelada?', '¿Quién ha escrito con mermelada?', 'Who wrote in jam?'),
        L('Era una carta per berenar. Ja me l’he menjada!', 'Era una carta para desayunar. ¡Ya me la he comido!', 'It was a letter for breakfast. I’ve eaten it!')),
      story('cookies', '🍪', L('Qui ha foradat les galetes?', '¿Quién ha hecho agujeros en las galletas?', 'Who poked holes in the biscuits?'),
        L('Són rodes per al meu cotxe de xocolata!', '¡Son ruedas para mi coche de chocolate!', 'They’re wheels for my chocolate car!')),
    ],
    circus: [
      story('butterflies', '🦋', L('Qui ha amollat les papallones?', '¿Quién ha soltado las mariposas?', 'Who let the butterflies out?'),
        L('Volien provar el trapezi sense xarxa!', '¡Querían probar el trapecio sin red!', 'They wanted to try the trapeze without a net!')),
      story('nose', '🔴', L('Qui té el nas del pallasso?', '¿Quién tiene la nariz del payaso?', 'Who has the clown’s nose?'),
        L('El meu ninot de neu necessitava un nas!', '¡Mi muñeco de nieve necesitaba una nariz!', 'My snowman needed a nose!')),
      story('popcorn', '🍿', L('Qui ha fet ploure crispetes?', '¿Quién ha hecho llover palomitas?', 'Who made it rain popcorn?'),
        L('He confós les crispetes amb el confeti!', '¡He confundido las palomitas con el confeti!', 'I mixed up the popcorn and the confetti!')),
      story('balloons', '🎈', L('Qui ha lligat globus a la carpa?', '¿Quién ha atado globos a la carpa?', 'Who tied balloons to the tent?'),
        L('Demà feim una funció als núvols!', '¡Mañana actuamos en las nubes!', 'Tomorrow we’re putting on a show in the clouds!')),
      story('cards', '🃏', L('Qui ha doblegat les cartes?', '¿Quién ha doblado las cartas?', 'Who folded the playing cards?'),
        L('Mirau! Ara són una família de granotes!', '¡Mirad! ¡Ahora son una familia de ranas!', 'Look! Now they’re a family of frogs!')),
      story('drum', '🥁', L('Qui ha fet callar el tambor?', '¿Quién ha hecho callar al tambor?', 'Who silenced the drum?'),
        L('Hi he posat un coixí. El lleó dorm!', 'Le he puesto un cojín. ¡El león duerme!', 'I put a cushion on it. The lion is asleep!')),
    ],
    castle: [
      story('crown', '👑', L('Qui té la corona de la reina?', '¿Quién tiene la corona de la reina?', 'Who has the queen’s crown?'),
        L('La reina me l’ha deixada per fer una foto!', '¡La reina me la ha prestado para hacer una foto!', 'The queen lent it to me for a photo!')),
      story('key', '🗝️', L('Qui ha amagat la clau?', '¿Quién ha escondido la llave?', 'Who hid the key?'),
        L('És sota la catifa. Però quina de les cent?', 'Está bajo la alfombra. Pero ¿cuál de las cien?', 'It’s under the rug. But which of the hundred rugs?')),
      story('flag', '🏳️', L('Qui ha canviat la bandera?', '¿Quién ha cambiado la bandera?', 'Who changed the flag?'),
        L('És el meu llençol. Aquí dalt s’asseca de seguida!', 'Es mi sábana. ¡Aquí arriba se seca enseguida!', 'It’s my sheet. It dries so fast up here!')),
      story('moat', '🫧', L('Qui ha omplert el fossat d’escuma?', '¿Quién ha llenado el foso de espuma?', 'Who filled the moat with bubbles?'),
        L('Els cocodrils volien un bany de bombolles!', '¡Los cocodrilos querían un baño de burbujas!', 'The crocodiles wanted a bubble bath!')),
      story('bell', '🔔', L('Qui ha tocat la campana?', '¿Quién ha tocado la campana?', 'Who rang the bell?'),
        L('El gegant no sentia el despertador!', '¡El gigante no oía el despertador!', 'The giant slept through the alarm clock!')),
      story('throne', '🪑', L('Qui ha posat rodes al tron?', '¿Quién ha puesto ruedas al trono?', 'Who put wheels on the throne?'),
        L('El rei s’ha apuntat a una cursa!', '¡El rey se ha apuntado a una carrera!', 'The king has entered a race!')),
    ],
    train: [
      story('bags', '🧳', L('Qui ha canviat les maletes?', '¿Quién ha cambiado las maletas?', 'Who swapped the suitcases?'),
        L('Eren iguals! Ara tenc vint parells de patins!', '¡Eran iguales! ¡Ahora tengo veinte pares de patines!', 'They looked alike! Now I’ve got twenty pairs of skates!')),
      story('whistle', '🎵', L('Qui ha fet miolar el tren?', '¿Quién ha hecho maullar al tren?', 'Who made the train miaow?'),
        L('He gravat el meu moix per al xiulet nou!', '¡He grabado a mi gato para el silbato nuevo!', 'I recorded my cat for the new whistle!')),
      story('ticket', '🎟️', L('Qui ha picat tots els bitllets?', '¿Quién ha picado todos los billetes?', 'Who punched all the tickets?'),
        L('Si els mirau a contrallum, hi veureu estrelles!', '¡Si los miráis al trasluz, veréis estrellas!', 'Hold them up to the light to see stars!')),
      story('clock', '🕰️', L('Qui ha aturat el rellotge?', '¿Quién ha parado el reloj?', 'Who stopped the clock?'),
        L('Volia cinc minuts més per dir adeu!', '¡Quería cinco minutos más para despedirme!', 'I wanted five more minutes to say goodbye!')),
      story('ducks', '🦆', L('Qui ha omplert el vagó d’ànecs?', '¿Quién ha llenado el vagón de patos?', 'Who filled the train with ducks?'),
        L('Van a la mar i tenen tarifa de grup!', '¡Van al mar y tienen tarifa de grupo!', 'They’re off to the sea on a group ticket!')),
      story('scarf', '🧣', L('Qui ha fet una bufanda per al tren?', '¿Quién ha tejido una bufanda para el tren?', 'Who knitted a scarf for the train?'),
        L('Treia fum pel nas. Em pensava que tenia fred!', 'Echaba humo por la nariz. ¡Pensé que tenía frío!', 'Its nose was steaming. I thought it was cold!')),
    ],
    forest: [
      story('dragon', '🐉', L('Qui ha despertat el drac?', '¿Quién ha despertado al dragón?', 'Who woke the dragon?'),
        L('He esternudat i ara el drac també esternuda!', '¡He estornudado y ahora el dragón también estornuda!', 'I sneezed and now the dragon is sneezing too!')),
      story('honey', '🍯', L('Qui ha dibuixat un camí de mel?', '¿Quién ha dibujado un camino de miel?', 'Who made the honey trail?'),
        L('Les formigues no trobaven la festa!', '¡Las hormigas no encontraban la fiesta!', 'The ants couldn’t find the party!')),
      story('leaves', '🍂', L('Qui ha agranat les fulles?', '¿Quién ha barrido las hojas?', 'Who swept up the leaves?'),
        L('He fet un llit gegant per als eriçons!', '¡He hecho una cama gigante para los erizos!', 'I made a giant bed for the hedgehogs!')),
      story('acorn', '🌰', L('Qui ha enterrat la gla?', '¿Quién ha enterrado la bellota?', 'Who buried the acorn?'),
        L('Vull una casa a l’arbre. Primer em fa falta l’arbre!', 'Quiero una casa en un árbol. ¡Primero necesito el árbol!', 'I want a tree house. First I need a tree!')),
      story('lights', '🏮', L('Qui ha encès els fanalets?', '¿Quién ha encendido los farolillos?', 'Who lit the lanterns?'),
        L('Faig de guia a les arnes que van d’excursió!', '¡Soy guía de las polillas que van de excursión!', 'I’m leading the moths on a night hike!')),
      story('mushroom', '🍄', L('Qui ha cosit un capell al bolet?', '¿Quién le ha cosido un gorro a la seta?', 'Who made the mushroom a hat?'),
        L('Em va dir que n’estava tip, dels puntets!', '¡Me dijo que ya se había cansado de los lunares!', 'It told me it was tired of its spots!')),
    ],
    museum: [
      story('dino', '🦕', L('Qui ha pintat el dinosaure de rosa?', '¿Quién ha pintado el dinosaurio de rosa?', 'Who painted the dinosaur pink?'),
        L('És llum rosa! Mirau què passa si l’apag!', '¡Es luz rosa! ¡Mirad qué pasa si la apago!', 'It’s pink light! Watch what happens when I switch it off!')),
      story('portrait', '🖼️', L('Qui ha penjat el retrat cap per avall?', '¿Quién ha puesto el retrato del revés?', 'Who turned the portrait upside down?'),
        L('Avui ens visita una classe de ratapinyades!', '¡Hoy nos visita una clase de murciélagos!', 'A class of bats is visiting today!')),
      story('moon', '🌙', L('Qui ha tret la lluna del cel?', '¿Quién ha quitado la luna del cielo?', 'Who took the moon out of the sky?'),
        L('L’he canviada de quadre perquè conegués el sol!', '¡La he cambiado de cuadro para que conociera al sol!', 'I moved it to another painting to meet the sun!')),
      story('statue', '🧦', L('Qui ha posat mitjons a l’estàtua?', '¿Quién le ha puesto calcetines a la estatua?', 'Who put socks on the statue?'),
        L('Li he tocat els peus i els tenia gelats!', '¡Le he tocado los pies y estaban helados!', 'I touched its feet and they were freezing!')),
      story('gem', '💎', L('Qui ha mogut el diamant?', '¿Quién ha movido el diamante?', 'Who moved the diamond?'),
        L('Al sol fa arcs de Sant Martí a la paret!', '¡Al sol pinta arcoíris en la pared!', 'In the sun it paints rainbows on the wall!')),
      story('space', '🚀', L('Qui ha pujat al coet?', '¿Quién ha subido al cohete?', 'Who climbed into the rocket?'),
        L('He pitjat el botó vermell i ha sonat música!', '¡He pulsado el botón rojo y ha sonado música!', 'I pressed the red button and music came out!')),
    ],
  };

  // Save a bounded list of IDs, never the translated text. Keep playing in memory if storage is blocked.
  const key = 'mellis.detective.recent', weakKey = 'mellis.detective.weak';
  const saved = store.get(key, {});
  const history = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  const outfits = range(32);
  const seenBefore = (name, ids) => (Array.isArray(history[name]) ? [...new Set(history[name].filter(id => ids.includes(id)))] : []);

  // Try every option once before reusing one. After that, keep a rolling exclusion window
  // so the order doesn't settle into a predictable cycle. A chosen destination still counts.
  function draw(name, ids, avoid, count = 1, chosen) {
    const seen = seenBefore(name, ids);
    const keep = Math.min(avoid, ids.length - count), recent = keep > 0 ? seen.slice(-keep) : [];
    const available = shuffle(ids.filter(id => !recent.includes(id)));
    const next = ids.includes(chosen) ? [chosen] : [
      ...available.filter(id => !seen.includes(id)),
      ...available.filter(id => seen.includes(id)),
    ].slice(0, count);
    history[name] = [...(Array.isArray(history[name]) ? history[name].filter(id => !next.includes(id)) : []), ...next].slice(-40);
    return next;
  }

  // The traces she missed come back in a later case, until she reads one right with no slip.
  function weak() {
    const list = store.get(weakKey, []);
    return Array.isArray(list) ? list.filter(k => D.names.includes(k)) : [];
  }
  function review(kind, missed) {
    const list = weak().filter(k => k !== kind);
    if (missed) list.push(kind);
    store.set(weakKey, list.slice(-6));
  }

  // Which traces: something to look at, something to work out and, from the second level on, always a number too.
  // Never two about the animal's body, nor more than two that write something on the suspects' cards.
  const PLAN = [[], ['wear', 'reason', 'any'], ['wear', 'reason', 'number', 'any'], ['wear', 'reason', 'reason', 'number', 'any']];
  function choose(level, who) {
    const past = seenBefore('kinds', D.names), missed = weak(), chosen = [];
    const rank = k => (missed.includes(k) ? -20 : past.indexOf(k)) + Math.random() * 4;
    const chips = () => chosen.filter(k => D.KINDS[k].chip).length;
    for (const want of PLAN[level]) {
      const free = D.names.filter(k => !chosen.includes(k) && D.possible(k, who, level + 2) &&
        (want === 'any' ? D.KINDS[k].group === 'body' || D.KINDS[k].group === 'number' || (level > 1 && D.KINDS[k].group === 'wear') : D.KINDS[k].group === want) &&
        !(D.body[k] && chosen.some(c => D.body[c])) && !(D.KINDS[k].chip && chips() >= (level === 1 ? 1 : 2)));
      chosen.push(free.sort((a, b) => rank(a) - rank(b))[0]);
    }
    history.kinds = [...past.filter(k => !chosen.includes(k)), ...chosen];
    return shuffle(chosen);
  }

  // What the trace of each kind says about this culprit.
  function evidence(kind, who, bit, level) {
    switch (kind) {
      case 'photo': case 'mirror': case 'music': case 'witness': return { kind, bit: bit.bit, on: bit.on };
      case 'tuft': case 'prints': case 'shadow': return { kind, is: D.groupOf(D.body[kind], who) };
      case 'lock': return { kind, is: level === 3 ? pick([2, 3, 4, 'more', 'less']) : pick([2, 3, 4]) };
      case 'scales': return { kind, is: pick(['more', 'less']), limit: level === 1 ? pick([25, 30, 35, 40]) : level === 2 ? pick([35, 40, 45, 50]) : pick([38, 43, 47, 52, 56]) };
      case 'watch': return { kind, is: pick(['before', 'after']), at: 60 * pick([4, 5, 6]) + (level === 1 ? pick([0, 30]) : pick([0, 15, 30, 45])) };
      case 'route': return { kind, is: pick(Object.keys(D.SAY.stain)) };
      case 'order': return { kind, is: pick([true, false]) };
      case 'reach': return { kind };
    }
  }
  // Everybody's number, stain or wet fur: `fail` is the one person this trace rules out. Near misses on purpose (438 is not on floor 3).
  function dress(clue, people, fail) {
    const ok = shuffle(people.filter(p => p !== fail));
    if (clue.kind === 'lock') {
      const two = shuffle(range(89).map(n => n + 11).filter(n => n % 10));
      ok.forEach((p, i) => { p.room = 100 * (Number(clue.is) || (clue.is === 'more' ? pick([5, 6, 7, 9]) : pick([1, 2, 3, 4]))) + two[i]; });
      const f = Number(clue.is);
      fail.room = f ? pick([100 * (f + pick([-1, 1])) + f * 10 + pick([1, 6, 8]), 100 * (f + pick([2, 3, 4])) + 10 * pick([1, 2, 5]) + f]) : clue.is === 'more' ? pick([389, 497, 478]) : pick([502, 511, 610]);
    }
    if (clue.kind === 'scales') {
      const up = clue.is === 'more' ? 1 : -1, steps = shuffle([1, 3, 6, 8, 11, 14]);
      ok.forEach((p, i) => { p.kg = clue.limit + up * steps[i]; });
      fail.kg = clue.limit - up * pick([2, 4, 7, 9]);
    }
    if (clue.kind === 'watch') {
      const early = clue.is === 'before' ? -1 : 1, steps = shuffle([15, 30, 45, 60, 75, 90].slice(0, Math.max(4, ok.length)));
      ok.forEach((p, i) => { p.time = clue.at + early * steps[i]; });
      fail.time = clue.at - early * pick([15, 30, 45]);
    }
    if (clue.kind === 'route') {
      ok.forEach(p => { p.stain = clue.is; });
      fail.stain = pick(Object.keys(D.SAY.stain).filter(s => s !== clue.is));
    }
    if (clue.kind === 'order') {
      ok.forEach(p => { p.wet = clue.is; });
      fail.wet = !clue.is;
    }
    if (clue.kind === 'reach') clue.not = fail.id;
  }

  // Every trace rules out exactly one lookalike, who fits all the others. So all of them are needed, only one animal is left,
  // and any k traces leave count + 1 - k people. spec = { who, look, kinds, bits? }: also the way a girl's own case is made.
  function deal(level, spec) {
    const { who, look, kinds } = spec, count = kinds.length;
    const wearing = kinds.filter(k => D.wearKinds.includes(k));
    // A trace shows a thing the culprit has on (only a witness or the mirror can speak of what was missing).
    const has = bit => bit === 4 || !!(look & (1 << bit));
    const bits = shuffle(range(5)), mine = {};
    for (const k of [...wearing].sort((a, b) => /photo|music/.test(b) - /photo|music/.test(a))) {
      const free = bits.filter(b => !Object.values(mine).some(m => m.bit === b));
      const bit = spec.bits?.[k] ?? (/photo|music/.test(k) ? free.find(has) : free[0]);
      mine[k] = { bit, on: !!(look & (1 << bit)) };
    }
    const mask = Object.values(mine).reduce((n, m) => n | (1 << m.bit), 0);
    const clues = kinds.map(k => evidence(k, who, mine[k], level));

    const culprit = { id: who, look };
    const people = [culprit], used = new Set([who]);
    clues.forEach(clue => {
      const pool = characters.map(c => c.id).filter(id => !used.has(id) && clues.every(c => {
        const groups = D.body[c.kind];
        return !groups || (D.groupOf(groups, id) && (D.groupOf(groups, id) === c.is) === (c !== clue));
      }));
      const id = pick(pool);
      used.add(id);
      const own = mine[clue.kind];
      people.push({ id, look: ((look ^ (own ? 1 << own.bit : 0)) & mask) | (pick(outfits) & ~mask) });
    });
    clues.forEach((clue, i) => dress(clue, people, people[i + 1]));
    shuffle(people);
    clues.forEach(clue => { clue.task = D.TASKS[clue.kind](level, clue, people); });
    return { level, clues, people: people.map(p => ({ name: characters[p.id].name, ...p })), answer: people.indexOf(culprit) };
  }

  // Where each trace lies: on the right kind of surface and never two side by side.
  function lay(place, clues) {
    const { spots } = locations.find(l => l.id === place);
    for (let far = 24; ; far = Math.max(0, far - .02)) {
      const at = clues.map(c => pick(D.KINDS[c.kind].on.flatMap(s => spots[s])));
      if (at.every((a, i) => at.every((b, j) => i <= j || Math.hypot((a[0] - b[0]) * 1.5, a[1] - b[1]) > far))) return at;
    }
  }

  // A case one twin makes for the other: which traces can still be left behind, so that it always comes out.
  function allowed(kind, chosen, { who, look, level }) {
    const shows = [...chosen, kind].filter(k => /photo|music/.test(k)).length;
    return !chosen.includes(kind) && chosen.length < level + 2 && D.possible(kind, who, level + 2) && !(D.body[kind] && chosen.some(c => D.body[c])) &&
      !(D.KINDS[kind].chip && chosen.filter(c => D.KINDS[c].chip).length >= 2) && shows <= 1 + range(4).filter(b => look & (1 << b)).length;
  }
  // { story, who, look, kinds, at, level, by }, or null if what was saved is not a whole case.
  function mended(c) {
    const int = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
    if (!c || !find(c.story) || !int(c.who, characters.length) || !int(c.look, 32) || !int(c.level - 1, 3) || !Array.isArray(c.kinds) || !Array.isArray(c.at)) return null;
    const { story, who, look, kinds, at, level } = c;
    if (kinds.length !== level + 2 || at.length !== kinds.length || !kinds.every((k, i) => D.KINDS[k] && allowed(k, kinds.slice(0, i), c))) return null;
    if (!at.every(p => Array.isArray(p) && p.length === 2 && p.every(n => n >= 0 && n <= 100))) return null;
    return { story, who, look, kinds, at, level, by: c.by === 2 ? 2 : 1, done: !!c.done };
  }
  // New suspects and new tasks each time; the culprit, the place and the traces are hers.
  const from = c => ({ ...find(c.story), location: placeOf(c.story), ...deal(c.level, c), spots: c.at });

  // `solved`: the mysteries she has in her casebook. The others come first; `story` is one she chose there.
  function make(level, destination, { solved = [], story } = {}) {
    const ids = place => stories[place].map(s => s.id), open = list => list.filter(id => !solved.includes(id));
    const places = locations.map(place => place.id), left = places.filter(place => open(ids(place)).length);
    const [location] = draw('places', destination || !left.length ? places : left, 3, 1, destination);
    const [id] = draw(location, open(ids(location)).length ? open(ids(location)) : ids(location), 4, 1, story);
    const [who] = draw('cast', characters.map(c => c.id), 10);
    const kinds = choose(level, who);
    let [look] = draw('outfits', outfits, 5);
    // enough things on for the traces that show one (the coat always counts)
    const shown = kinds.filter(k => /photo|music/.test(k)).length;
    for (const bit of shuffle(range(4))) if (range(4).filter(b => look & (1 << b)).length + 1 < shown + 1) look |= 1 << bit;
    store.set(key, history);
    const round = deal(level, { who, look, kinds });
    return { ...find(id), location, ...round, spots: lay(location, round.clues) };
  }

  // The first round (?go=1) has a little mystery of its own, so none of the 36 is spent or told. Two traces that are read at a glance:
  // a thing that fell and a tuft of fur. Each rules out one suspect, and everybody wears one thing, so nobody stands out before them.
  const CLEAR = { orange: [0, 5, 18], brown: [3, 17], grey: [8, 12, 14], white: [2] };   // nobody whose colour could be argued about
  const UNLIKE = { orange: ['grey', 'white'], brown: ['grey', 'white'], grey: ['orange', 'brown', 'white'] };
  function first() {
    const is = pick(Object.keys(UNLIKE)), [who, alike] = shuffle([...CLEAR[is]]), [bit, other] = shuffle(range(3));
    const person = (id, b) => ({ id, name: characters[id].name, look: 1 << b }), culprit = person(who, bit);
    const people = shuffle([culprit, person(alike, other), person(pick(CLEAR[pick(UNLIKE[is])]), bit)]);
    // the first trace about the middle of the painting, the other one a walk away
    const { id: location, spots } = pick(locations), free = [...spots.floor, ...spots.top];
    const near = pick(free.filter(([x, y]) => Math.abs(x - 50) <= 18 && y <= 76));
    const far = pick(free.filter(([x, y]) => y <= 88 && Math.hypot((x - near[0]) * 1.5, y - near[1]) > 38));
    return { id: 'gift', item: '🎁', ending: L('Era una sorpresa per a tu!', '¡Era una sorpresa para ti!', 'It was a surprise for you!'), location, spots: [near, far],
      clues: shuffle([{ kind: 'photo', bit, on: true }, { kind: 'tuft', is }]), people, answer: people.indexOf(culprit) };
  }
  const all = Object.values(stories).flat();
  const find = id => all.find(s => s.id === id), placeOf = id => Object.keys(stories).find(p => stories[p].some(s => s.id === id));
  const characterName = id => characters[id].name;

  window.DCases = { locations, characters, make, first, deal, lay, find, placeOf, allowed, mended, from, review, weak, characterName, byPlace: stories, stories: all };
})();
