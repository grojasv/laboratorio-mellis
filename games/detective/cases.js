// A case is language-independent. Keep the same people, clues and ending when the language changes.
(function () {
  const { pick, shuffle, store } = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const locations = [
    { id: 'bakery', icon: '🧁', name: L('Forn de mitjanit', 'Panadería de medianoche', 'Midnight Bakery') },
    { id: 'circus', icon: '🎪', name: L('Circ dels estels', 'Circo de las estrellas', 'Starlight Circus') },
    { id: 'castle', icon: '🏰', name: L('Castell de la lluna', 'Castillo de la luna', 'Moon Castle') },
    { id: 'train', icon: '🚂', name: L('Estació del núvol', 'Estación de la nube', 'Cloud Station') },
    { id: 'forest', icon: '🌳', name: L('Bosc encantat', 'Bosque encantado', 'Enchanted Forest') },
    { id: 'museum', icon: '🏛️', name: L('Museu dels somnis', 'Museo de los sueños', 'Museum of Dreams') },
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
        L('Les cuques de llum hi fan de candeles!', '¡Las luciérnagas hacen de velas!', 'The fireflies are being the candles!')),
      story('letter', '✉️', L('Qui ha deixat la carta?', '¿Quién ha dejado la carta?', 'Who left the letter?'),
        L('Us convid a un pícnic a la lluna!', '¡Os invito a un pícnic en la luna!', 'You’re invited to a picnic on the moon!')),
      story('flour', '👣', L('Qui ha trepitjat la farina?', '¿Quién ha pisado la harina?', 'Who left floury footprints?'),
        L('Ensenyava als ratolins a ballar claqué!', '¡Enseñaba a los ratones a bailar claqué!', 'I was teaching the mice to tap dance!')),
      story('bread', '🥖', L('Qui ha fet un pa tan llarg?', '¿Quién ha hecho un pan tan largo?', 'Who made such a long loaf?'),
        L('Tota la classe volia compartir un entrepà!', '¡Toda la clase quería compartir un bocadillo!', 'The whole class wanted to share one sandwich!')),
      story('jam', '🍓', L('Qui ha escrit amb melmelada?', '¿Quién ha escrito con mermelada?', 'Who wrote in jam?'),
        L('Era una carta per berenar. Ja me l’he menjada!', 'Era una carta para desayunar. ¡Ya me la he comido!', 'It was a breakfast letter. I ate it!')),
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
      story('drum', '🥁', L('Qui ha fet callar el tambor?', '¿Quién ha silenciado el tambor?', 'Who silenced the drum?'),
        L('Hi he posat un coixí. El lleó dorm!', 'Le he puesto un cojín. ¡El león duerme!', 'I put a cushion on it. The lion is asleep!')),
    ],
    castle: [
      story('crown', '👑', L('Qui té la corona de la reina?', '¿Quién tiene la corona de la reina?', 'Who has the queen’s crown?'),
        L('La reina me l’ha deixada per fer una foto!', '¡La reina me la ha prestado para hacer una foto!', 'The queen lent it to me for a photo!')),
      story('key', '🗝️', L('Qui ha amagat la clau?', '¿Quién ha escondido la llave?', 'Who hid the key?'),
        L('És sota la catifa. Però quina de les cent?', 'Está bajo la alfombra. ¿Pero cuál de las cien?', 'It’s under the rug. But which of the hundred rugs?')),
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
        L('Eren iguals! Ara tenc vint parells de patins!', '¡Eran iguales! ¡Ahora tengo veinte pares de patines!', 'They looked alike! Now I have twenty pairs of skates!')),
      story('whistle', '🎵', L('Qui ha fet miolar el tren?', '¿Quién ha hecho maullar al tren?', 'Who made the train meow?'),
        L('He gravat el meu moix per al xiulet nou!', '¡He grabado a mi gato para el nuevo silbato!', 'I recorded my cat for the new whistle!')),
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
        L('Em va dir que n’estava tip, dels puntets!', '¡Me dijo que ya se había cansado de los lunares!', 'It told me it was tired of spots!')),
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

  // Bit positions match the five accessories in the portraits. Index 0 is absent, 1 present.
  const features = [
    ['👓', L('Sense ulleres', 'Sin gafas', 'No glasses'), L('Amb ulleres', 'Con gafas', 'Glasses')],
    ['🧢', L('Sense gorra', 'Sin gorra', 'No cap'), L('Gorra blava', 'Gorra azul', 'Blue cap')],
    ['🎀', L('Sense llacet', 'Sin pajarita', 'No bow tie'), L('Llacet vermell', 'Pajarita roja', 'Red bow tie')],
    ['⭐', L('Sense estrella', 'Sin estrella', 'No star'), L('Estrella daurada', 'Estrella dorada', 'Gold star')],
    ['🧥', L('Abric lila', 'Abrigo morado', 'Purple coat'), L('Abric verd', 'Abrigo verde', 'Green coat')],
  ];

  function feature(look, bit) {
    const [icon, off, on] = features[bit];
    const present = !!(look & (1 << bit));
    return { bit, text: present ? on : off, icon: present || bit === 4 ? icon : '🚫' + icon };
  }

  // Save a bounded list of IDs, never the translated text. Keep playing in memory if storage is blocked.
  const key = 'mellis.detective.recent';
  const saved = store.get(key, {});
  const history = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  const range = n => Array.from({ length: n }, (_, i) => i);
  const outfits = range(32);

  // Try every option once before reusing one. After that, keep a rolling exclusion window
  // so the order doesn't settle into a predictable cycle. A chosen destination still counts.
  function draw(name, ids, avoid, count = 1, chosen) {
    const previous = history[name];
    const seen = Array.isArray(previous) ? [...new Set(previous.filter(id => ids.includes(id)))] : [];
    const recent = seen.slice(-avoid);
    const available = shuffle(ids.filter(id => !recent.includes(id)));
    const next = ids.includes(chosen) ? [chosen] : [
      ...available.filter(id => !seen.includes(id)),
      ...available.filter(id => seen.includes(id)),
    ].slice(0, count);
    history[name] = [...seen.filter(id => !next.includes(id)), ...next];
    return next;
  }

  function make(level, destination) {
    const count = level === 3 ? 5 : level === 2 ? 4 : 3;
    const [location] = draw('places', locations.map(place => place.id), 3, 1, destination);
    const options = stories[location];
    const [id] = draw(location, options.map(s => s.id), 4);
    const mystery = options.find(s => s.id === id);
    const [who] = draw('cast', characters.map(c => c.id), 10);
    const [look] = draw('outfits', outfits, 5);
    const puzzles = draw('puzzles', range(15), 8, count);
    store.set(key, history);

    // Every clue rules out one specific lookalike. The rest of the outfit can vary freely
    // on features no witness mentioned. Any subset of k clues leaves exactly count + 1 - k people.
    const bits = shuffle(range(features.length)).slice(0, count);
    const mask = bits.reduce((n, bit) => n | (1 << bit), 0);
    const clues = bits.map((bit, i) => ({ ...feature(look, bit), puzzle: puzzles[i] }));
    const others = shuffle(characters.filter(c => c.id !== who));
    const people = bits.map((bit, i) => ({
      ...others[i], look: ((look ^ (1 << bit)) & mask) | (pick(outfits) & ~mask),
    }));
    people.push({ ...characters[who], look });
    shuffle(people);
    return { ...mystery, location, clues, people, answer: people.findIndex(c => c.id === who) };
  }

  window.DCases = { locations, characters, make, feature, stories: Object.values(stories).flat() };
})();
