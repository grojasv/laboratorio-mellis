// La Reserva de les Mellis: the living things of the Balearic Islands, and every question of the unit (learn/animals/).
// Real species, checked facts of 2nd of primary. Pure data and pure functions, so scripts/test.mjs can go through all of it.
// (animals-data.js, the old cards, belongs to La baralla de la Pica and Què tenc al cap? now; the unit only shows the ones she had won.)
(function () {
  const L = (ca, es, en) => ({ ca, es, en });

  // group: mammal | bird | reptile | amphibian | fish | invertebrate | plant
  // is: what it is and how we know (said when she finds it) · more: one true thing about its life (the notebook)
  // How we know what each one is: the same few sentences for everybody, after its name (so each is recorded only once)
  const KNOW = {
    mammal: L('Té pèl i dona llet: és un mamífer.', 'Tiene pelo y da leche: es un mamífero.', 'It has fur and gives milk: it\'s a mammal.'),
    spines: L('Té pues, però dona llet: és un mamífer.', 'Tiene púas, pero da leche: es un mamífero.', 'It has spines, but it gives milk: it\'s a mammal.'),
    flies: L('Vola, però dona llet: és un mamífer.', 'Vuela, pero da leche: es un mamífero.', 'It flies, but it gives milk: it\'s a mammal.'),
    swims: L('Neda, però dona llet: és un mamífer.', 'Nada, pero da leche: es un mamífero.', 'It swims, but it gives milk: it\'s a mammal.'),
    bird: L('Té plomes i bec: és un ocell.', 'Tiene plumas y pico: es un ave.', 'It has feathers and a beak: it\'s a bird.'),
    dives: L('Busseja, però té plomes: és un ocell.', 'Bucea, pero tiene plumas: es un ave.', 'It dives, but it has feathers: it\'s a bird.'),
    reptile: L('Té escates i la pell seca: és un rèptil.', 'Tiene escamas y la piel seca: es un reptil.', 'It has scales and dry skin: it\'s a reptile.'),
    insea: L('Viu a la mar, però respira aire: és un rèptil.', 'Vive en el mar, pero respira aire: es un reptil.', 'It lives in the sea, but it breathes air: it\'s a reptile.'),
    amphibian: L("De petit viu dins l'aigua: és un amfibi.", 'De pequeño vive en el agua: es un anfibio.', 'It lives in water when it\'s little: it\'s an amphibian.'),
    fish: L("Respira davall l'aigua: és un peix.", 'Respira bajo el agua: es un pez.', 'It breathes underwater: it\'s a fish.'),
    invertebrate: L('No té ossos: és un invertebrat.', 'No tiene huesos: es un invertebrado.', 'It has no bones: it\'s an invertebrate.'),
    insect: L('Té sis potes: és un insecte.', 'Tiene seis patas: es un insecto.', 'It has six legs: it\'s an insect.'),
    plant: L('Té arrels i fulles: és una planta.', 'Tiene raíces y hojas: es una planta.', 'It has roots and leaves: it\'s a plant.'),
    posidonia: L('Té arrels i flors: és una planta.', 'Tiene raíces y flores: es una planta.', 'It has roots and flowers: it\'s a plant.'),
  };
  const after = (name, x) => L(`${name.ca}. ${x.ca}`, `${name.es}. ${x.es}`, `${name.en}. ${x.en}`);
  const SPECIES = {
    erico: { group: 'mammal', know: 'spines', name: L("L'eriçó", 'El erizo', 'The hedgehog'),
      more: L('Surt de nit a cercar caragols.', 'Sale de noche a buscar caracoles.', 'It comes out at night to look for snails.') },
    ratpenat: { group: 'mammal', know: 'flies', name: L('La ratapinyada', 'El murciélago', 'The bat'),
      more: L('Dorm penjada.', 'Duerme colgado.', 'It sleeps hanging upside down.') },
    dofi: { group: 'mammal', know: 'swims', name: L('El dofí', 'El delfín', 'The dolphin'),
      more: L('Respira per un forat del cap.', 'Respira por un agujero de la cabeza.', 'It breathes through a hole in its head.') },
    ratoli: { group: 'mammal', know: 'mammal', name: L('El ratolí de bosc', 'El ratón de campo', 'The wood mouse'),
      more: L("Guarda aglans per a l'hivern.", 'Guarda bellotas para el invierno.', 'It stores acorns for the winter.') },
    oliba: { group: 'bird', know: 'bird', name: L("L'òliba", 'La lechuza', 'The barn owl'),
      more: L('Sent un ratolí a les fosques.', 'Oye un ratón a oscuras.', 'It can hear a mouse in the dark.') },
    flamenc: { group: 'bird', know: 'bird', name: L('El flamenc', 'El flamenco', 'The flamingo'),
      more: L('Neix gris, i el menjar el torna rosa.', 'Nace gris, y la comida lo vuelve rosa.', 'It\'s born grey, and its food turns it pink.') },
    virot: { group: 'bird', know: 'dives', name: L('El virot', 'La pardela balear', 'The Balearic shearwater'),
      more: L('Només fa niu a les nostres illes.', 'Solo hace el nido en nuestras islas.', 'It only nests on our islands.') },
    xoriguer: { group: 'bird', know: 'bird', name: L('El xoriguer', 'El cernícalo', 'The kestrel'),
      more: L("S'atura en l'aire i es deixa caure.", 'Se para en el aire y se deja caer.', 'It stops in the air and drops.') },
    trencapinyons: { group: 'bird', know: 'bird', name: L('El trencapinyons', 'El piquituerto', 'The crossbill'),
      more: L('Obre les pinyes amb el bec creuat.', 'Abre las piñas con el pico cruzado.', 'It opens pine cones with its crossed beak.') },
    puput: { group: 'bird', know: 'bird', name: L('La puput', 'La abubilla', 'The hoopoe'),
      more: L('Obre la cresta com un ventall.', 'Abre la cresta como un abanico.', 'It opens its crest like a fan.') },
    voltor: { group: 'bird', know: 'bird', name: L('El voltor negre', 'El buitre negro', 'The black vulture'),
      more: L("És l'ocell més gros de les illes.", 'Es el ave más grande de las islas.', 'It\'s the biggest bird on the islands.') },
    oreneta: { group: 'bird', know: 'bird', name: L("L'oreneta", 'La golondrina', 'The swallow'),
      more: L("Ve d'Àfrica cada primavera.", 'Viene de África cada primavera.', 'It comes from Africa every spring.') },
    tortuga: { group: 'reptile', know: 'reptile', name: L('La tortuga de terra', 'La tortuga de tierra', 'The tortoise'),
      more: L("A l'hivern dorm enterrada.", 'En invierno duerme enterrada.', 'It sleeps under the ground in winter.') },
    careta: { group: 'reptile', know: 'insea', name: L('La tortuga marina', 'La tortuga marina', 'The sea turtle'),
      more: L('Confon les bosses amb meduses.', 'Confunde las bolsas con medusas.', 'It mistakes bags for jellyfish.') },
    sargantana: { group: 'reptile', know: 'reptile', name: L('La sargantana balear', 'La lagartija balear', 'The Balearic lizard'),
      more: L('Si perd la coa, li torna a créixer.', 'Si pierde la cola, le vuelve a crecer.', 'If it loses its tail, it grows back.') },
    ferreret: { group: 'amphibian', know: 'amphibian', name: L('El ferreret', 'El ferreret', 'The Mallorcan midwife toad'),
      more: L('El pare duu els ous a les potes.', 'El padre lleva los huevos en las patas.', 'The father carries the eggs on his legs.') },
    calapet: { group: 'amphibian', know: 'amphibian', name: L('El calàpet', 'El sapo verde', 'The green toad'),
      more: L('Caça insectes amb la llengua.', 'Caza insectos con la lengua.', 'It catches insects with its tongue.') },
    anfos: { group: 'fish', know: 'fish', name: L("L'anfós", 'El mero', 'The grouper'),
      more: L('Caça peixos i pops des de la cova.', 'Caza peces y pulpos desde su cueva.', 'It hunts fish and octopus from its cave.') },
    sard: { group: 'fish', know: 'fish', name: L('El sard', 'El sargo', 'The sea bream'),
      more: L('Romp eriçons de mar amb les dents.', 'Rompe erizos de mar con los dientes.', 'It breaks sea urchins with its teeth.') },
    cavallet: { group: 'fish', know: 'fish', name: L('El cavallet de mar', 'El caballito de mar', 'The seahorse'),
      more: L("S'agafa a la posidònia amb la coa.", 'Se agarra a la posidonia con la cola.', 'It holds on to the seagrass with its tail.') },
    ericomar: { group: 'invertebrate', know: 'invertebrate', name: L("L'eriçó de mar", 'El erizo de mar', 'The sea urchin'),
      more: L('Té la boca davall el cos.', 'Tiene la boca debajo del cuerpo.', 'Its mouth is under its body.') },
    llagost: { group: 'invertebrate', know: 'insect', name: L('El llagost', 'El saltamontes', 'The grasshopper'),
      more: L('Bota enfora amb les potes de darrere.', 'Salta lejos con las patas de atrás.', 'It jumps a long way with its back legs.') },
    artemia: { group: 'invertebrate', know: 'invertebrate', name: L("L'artèmia", 'La artemia', 'The brine shrimp'),
      more: L('Neda panxa enlaire.', 'Nada boca arriba.', 'It swims on its back.') },
    posidonia: { group: 'plant', know: 'posidonia', name: L('La posidònia', 'La posidonia', 'Posidonia seagrass'),
      more: L('Fa boscos davall la mar.', 'Hace bosques bajo el mar.', 'It makes forests under the sea.') },
    alzina: { group: 'plant', know: 'plant', name: L("L'alzina", 'La encina', 'The holm oak'),
      more: L('El seu fruit és la gla.', 'Su fruto es la bellota.', 'Its fruit is the acorn.') },
    pi: { group: 'plant', know: 'plant', name: L('El pi blanc', 'El pino carrasco', 'The Aleppo pine'),
      more: L('Té les fulles primes com agulles.', 'Tiene las hojas finas como agujas.', 'Its leaves are as thin as needles.') },
    ullastre: { group: 'plant', know: 'plant', name: L("L'ullastre", 'El acebuche', 'The wild olive tree'),
      more: L('Fa olives petites.', 'Da aceitunas pequeñas.', 'It has tiny olives.') },
    arbocera: { group: 'plant', know: 'plant', name: L("L'arbocera", 'El madroño', 'The strawberry tree'),
      more: L('Té flors i fruits alhora.', 'Tiene flores y frutos a la vez.', 'It has flowers and fruit at the same time.') },
  };
  for (const [id, x] of Object.entries(SPECIES)) { x.id = id; x.is = after(x.name, KNOW[x.know]); }

  // ---------- 1. The safari: who is where, and the photos she is asked for ----------
  // Three places side by side; at: [x %, y %] of the place where it stands, size in units, hide: what it comes out from
  const PLACES = [
    { id: 'wood', animals: { erico: [22, 88, 24], oliba: [76, 41, 23], ratpenat: [21, 68, 23], tortuga: [70, 92, 27] } },
    { id: 'shore', animals: { ferreret: [20, 90, 23], sargantana: [76, 66, 25], flamenc: [52, 60, 34], calapet: [74, 93, 23] } },
    { id: 'sea', animals: { dofi: [30, 45, 40], careta: [74, 61, 34], cavallet: [22, 86, 19], anfos: [66, 88, 33], virot: [70, 27, 30] } },
  ];
  const SAFARI = PLACES.flatMap((p) => Object.keys(p.animals));
  const inGroup = (g) => SAFARI.filter((id) => SPECIES[id].group === g);
  // easy: a class · hard: two things at once, where the slip is (it flies, so it must be a bird…)
  const PHOTOS = [
    { id: 'mammal', ok: inGroup('mammal'), ask: L("Cerc un mamífer.", 'Busco un mamífero.', 'I\'m looking for a mammal.') },
    { id: 'bird', ok: inGroup('bird'), ask: L("Cerc un ocell.", 'Busco un ave.', 'I\'m looking for a bird.') },
    { id: 'reptile', ok: inGroup('reptile'), ask: L("Cerc un rèptil.", 'Busco un reptil.', 'I\'m looking for a reptile.') },
    { id: 'amphibian', ok: inGroup('amphibian'), ask: L("Cerc un amfibi.", 'Busco un anfibio.', 'I\'m looking for an amphibian.') },
    { id: 'fish', ok: inGroup('fish'), ask: L("Cerc un peix.", 'Busco un pez.', 'I\'m looking for a fish.') },
    { id: 'flies', hard: 1, ok: ['ratpenat'], ask: L("Cerc un mamífer que vola.", 'Busco un mamífero que vuela.', 'I\'m looking for a mammal that flies.') },
    { id: 'seamammal', hard: 1, ok: ['dofi'], ask: L("Cerc un mamífer que viu a la mar.", 'Busco un mamífero que vive en el mar.', 'I\'m looking for a mammal that lives in the sea.') },
    { id: 'seareptile', hard: 1, ok: ['careta'], ask: L("Cerc un rèptil que viu a la mar.", 'Busco un reptil que vive en el mar.', 'I\'m looking for a reptile that lives in the sea.') },
    { id: 'night', hard: 1, ok: ['oliba'], ask: L("Cerc un ocell que caça de nit.", 'Busco un ave que caza de noche.', 'I\'m looking for a bird that hunts at night.') },
    { id: 'spines', hard: 1, ok: ['erico'], ask: L("Cerc un mamífer amb pues.", 'Busco un mamífero con púas.', 'I\'m looking for a mammal with spines.') },
    { id: 'upright', hard: 1, ok: ['cavallet'], ask: L("Cerc un peix que neda dret.", 'Busco un pez que nada de pie.', 'I\'m looking for a fish that swims standing up.') },
    { id: 'shell', hard: 1, ok: ['tortuga', 'careta'], ask: L("Cerc un rèptil amb closca.", 'Busco un reptil con caparazón.', 'I\'m looking for a reptile with a shell.') },
    { id: 'divebird', hard: 1, ok: ['virot'], ask: L("Cerc un ocell que busseja.", 'Busco un ave que bucea.', 'I\'m looking for a bird that dives.') },
    { id: 'pink', hard: 1, ok: ['flamenc'], ask: L("Cerc un ocell rosa de potes llargues.", 'Busco un ave rosa de patas largas.', 'I\'m looking for a pink bird with long legs.') },
  ];

  // ---------- 2. Who eats whom ----------
  const SUN = L('Es fa el menjar amb el sol.', 'Se hace la comida con el sol.', 'It makes its food with sunlight.');
  // who: from the plant up · eats[i]: what who[i] does · sick: the place gone wrong, and who mends it
  const CHAINS = [
    { id: 'sea', place: 'sea', who: ['posidonia', 'ericomar', 'sard', 'anfos'],
      eats: [after(SPECIES.posidonia.name, SUN),
        L("L'eriçó menja posidònia.", 'El erizo come posidonia.', 'The urchin eats seagrass.'),
        L('El sard menja eriçons.', 'El sargo come erizos.', 'The sea bream eats urchins.'),
        L("L'anfós menja sards.", 'El mero come sargos.', 'The grouper eats sea bream.')],
      sick: { who: 'sard', other: ['anfos', 'flamenc', 'oliba'], ask: L('Hi ha massa eriçons. Qui ha de tornar?', 'Hay demasiados erizos. ¿Quién tiene que volver?', 'There are too many urchins. Who has to come back?') } },
    { id: 'wood', place: 'wood', who: ['alzina', 'ratoli', 'oliba'],
      eats: [after(SPECIES.alzina.name, SUN),
        L('El ratolí menja aglans.', 'El ratón come bellotas.', 'The mouse eats acorns.'),
        L("L'òliba menja ratolins.", 'La lechuza come ratones.', 'The barn owl eats mice.')],
      sick: { who: 'oliba', other: ['tortuga', 'trencapinyons', 'calapet'], ask: L('Hi ha massa ratolins. Qui ha de tornar?', 'Hay demasiados ratones. ¿Quién tiene que volver?', 'There are too many mice. Who has to come back?') } },
    { id: 'islet', place: 'islet', who: ['herba', 'llagost', 'sargantana', 'xoriguer'],
      eats: [after(L("L'herba", 'La hierba', 'The grass'), SUN),
        L('El llagost menja herba.', 'El saltamontes come hierba.', 'The grasshopper eats grass.'),
        L('La sargantana menja llagosts.', 'La lagartija come saltamontes.', 'The lizard eats grasshoppers.'),
        L('El xoriguer menja sargantanes.', 'El cernícalo come lagartijas.', 'The kestrel eats lizards.')],
      sick: { who: 'sargantana', other: ['tortuga', 'flamenc', 'trencapinyons'], ask: L('Hi ha massa llagosts. Qui ha de tornar?', 'Hay demasiados saltamontes. ¿Quién tiene que volver?', 'There are too many grasshoppers. Who has to come back?') } },
    { id: 'salt', place: 'salt', who: ['microalga', 'artemia', 'flamenc'],
      eats: [after(L("L'alga petita", 'El alga pequeña', 'The tiny alga'), SUN),
        L("L'artèmia menja algues.", 'La artemia come algas.', 'The brine shrimp eats algae.'),
        L('El flamenc menja artèmies.', 'El flamenco come artemias.', 'The flamingo eats brine shrimps.')],
      sick: { who: 'flamenc', other: ['oliba', 'trencapinyons', 'tortuga'], ask: L('Hi ha massa artèmies. Qui ha de tornar?', 'Hay demasiadas artemias. ¿Quién tiene que volver?', 'There are too many brine shrimps. Who has to come back?') } },
  ];
  // How many there are of each when one is gone (2 = as always, 4 = too many, 1 = few, 0 = none): the one above has no food and
  // goes; the one below is eaten by nobody and grows; the next one down is eaten by too many.
  function levels(chain, gone) {
    return chain.who.map((_, i) => (gone < 0 ? 2 : i === gone ? 0 : i > gone ? 0 : i === gone - 1 ? 4 : i === gone - 2 ? 1 : 2));
  }
  // Four short truths that say every change she sees, whoever it is about
  const BECAUSE = { more: L("Sense caçador, n'hi ha més.", 'Sin cazador, hay más.', 'With no hunter, there are more.'),
    hungry: L("Sense menjar, se'n van.", 'Sin comida, se van.', 'With no food, they go away.'),
    grows: L('Ningú no en menja, i creix.', 'Nadie se la come, y crece.', 'Nobody eats it, so it grows.'),
    eaten: L('Massa boques: quasi no en queda.', 'Demasiadas bocas: casi no queda.', 'Too many mouths: hardly any left.'),
    plant: L('Sense plantes, no queda ningú.', 'Sin plantas, no queda nadie.', 'Without plants, nobody is left.'),
    back: L('Ha tornat, i tot està bé.', 'Ha vuelto, y todo está bien.', 'It\'s back, and all is well.') };
  const FATE = { more: L('Més', 'Más', 'More'), less: L('Menys', 'Menos', 'Fewer'), same: L('Igual', 'Igual', 'The same') };
  // She lifts them out herself; then the question. Each is the name of the living thing, already recorded, and one sentence for all
  const nameOf = (id) => ({ herba: L("L'herba", 'La hierba', 'The grass'), microalga: L("L'alga petita", 'El alga pequeña', 'The tiny alga'), alzina: L('Les aglans', 'Las bellotas', 'The acorns') }[id] || SPECIES[id].name);
  const OUT = L('A la cistella!', '¡A la cesta!', 'Into the basket!'), THEN = L('Què passarà?', '¿Qué pasará?', 'What will happen?');
  // by place: who is gone and who it is about, counted from the plant (0)
  const PAIRS = { sea: ['21', '20', '23', '12', '32'], wood: ['21', '20', '12'], islet: ['21', '20', '12', '32'], salt: ['21', '20', '12'] };
  const IF = Object.fromEntries(CHAINS.map((c) => [c.id, Object.fromEntries(PAIRS[c.id].map((k) => { return [k, [after(nameOf(c.who[k[0]]), OUT), after(nameOf(c.who[k[1]]), THEN)]]; }))]));
  function fate(chain, gone, of) { const n = levels(chain, gone)[of]; return n > 2 ? 'more' : n < 2 ? 'less' : 'same'; }

  // ---------- 3. The beak that fits ----------
  // how: what she sees it do
  const BEAKS = {
    filter: { bird: 'flamenc', how: L("És un colador: treu l'aigua.", 'Es un colador: saca el agua.', 'It\'s a sieve: it lets the water out.') },
    cross: { bird: 'trencapinyons', how: L('Amb la punta creuada, obre la pinya.', 'Con la punta cruzada, abre la piña.', 'With its crossed tip, it opens the pine cone.') },
    long: { bird: 'puput', how: L('Llarg, arriba al fons de la terra.', 'Largo, llega al fondo de la tierra.', 'It\'s long, so it reaches deep into the ground.') },
    hook: { bird: 'voltor', how: L('De ganxo, esqueixa la carn.', 'De gancho, desgarra la carne.', 'It\'s hooked, so it tears the meat.') },
    wide: { bird: 'oreneta', how: L('Ample, caça moscards al vol.', 'Ancho, caza mosquitos al vuelo.', 'It\'s wide, so it catches mosquitoes in flight.') },
  };
  const join = (a, b) => L(`${a.ca} ${b.ca}`, `${a.es} ${b.es}`, `${a.en} ${b.en}`);
  const WHICH = L('Quin bec necessita?', '¿Qué pico necesita?', 'Which beak does it need?');
  const ASK_BEAK = {
    filter: join(L('El flamenc vol artèmies.', 'El flamenco quiere artemias.', 'The flamingo wants shrimps.'), WHICH),
    cross: join(L('El trencapinyons vol pinyons.', 'El piquituerto quiere piñones.', 'The crossbill wants pine seeds.'), WHICH),
    long: join(L('La puput cerca un cuc davall terra.', 'La abubilla busca un gusano bajo tierra.', 'The hoopoe is after a grub under the ground.'), WHICH),
    hook: join(L('El voltor ha trobat carn.', 'El buitre ha encontrado carne.', 'The vulture has found meat.'), WHICH),
    wide: join(L("L'oreneta caça mentre vola.", 'La golondrina caza mientras vuela.', 'The swallow hunts as it flies.'), WHICH),
  };
  // the other way round: here is the beak, what is it for?
  const ASK_MEAL = L('Què pot menjar amb aquest bec?', '¿Qué puede comer con este pico?', 'What can it eat with this beak?');
  const MEALS = { filter: L('Artèmies', 'Artemias', 'Shrimps'), cross: L('Pinyons', 'Piñones', 'Pine seeds'), long: L('Un cuc', 'Un gusano', 'A grub'), hook: L('Carn', 'Carne', 'Meat'), wide: L('Moscards', 'Mosquitos', 'Mosquitoes') };
  const LEGS = L('Quines potes té?', '¿Qué patas tiene?', 'Which feet does it have?');
  const FEET = {
    long: { bird: 'flamenc', name: L('Llargues', 'Largas', 'Long'), ask: join(L("El flamenc camina dins l'aigua.", 'El flamenco camina por el agua.', 'The flamingo walks in the water.'), LEGS),
      how: L('Així no es banya la panxa.', 'Así no se moja la barriga.', 'That keeps its tummy dry.') },
    claws: { bird: 'oliba', name: L('Amb urpes', 'Con garras', 'With claws'), ask: join(L("L'òliba agafa ratolins.", 'La lechuza coge ratones.', 'The barn owl grabs mice.'), LEGS),
      how: L('Es tanquen com un ganxo.', 'Se cierran como un gancho.', 'They close like a hook.') },
    web: { bird: 'virot', name: L('Amb membrana', 'Con membrana', 'Webbed'), ask: join(L('El virot neda i busseja.', 'La pardela nada y bucea.', 'The shearwater swims and dives.'), LEGS),
      how: L("La pell empeny l'aigua.", 'La piel empuja el agua.', 'The skin pushes the water.') },
    perch: { bird: 'trencapinyons', name: L('De dits prims', 'De dedos finos', 'Thin toes'), ask: join(L("El trencapinyons s'agafa a les branques.", 'El piquituerto se agarra a las ramas.', 'The crossbill holds on to twigs.'), LEGS),
      how: L('Tres dits davant i un darrere.', 'Tres dedos delante y uno detrás.', 'Three toes in front and one behind.') },
  };

  // ---------- 4. The night of the births ----------
  // four moments of a life, in the only order they can happen
  const LIVES = {
    careta: [L('La mare enterra els ous.', 'La madre entierra los huevos.', 'The mother buries her eggs.'),
      L("Surten de l'ou.", 'Salen del huevo.', 'They hatch from the eggs.'),
      L('Corren cap a la mar.', 'Corren hacia el mar.', 'They run to the sea.'),
      L('Creixen molts anys.', 'Crecen muchos años.', 'They grow for many years.')],
    ferreret: [L('El pare duu els ous a les potes.', 'El padre lleva los huevos en las patas.', 'The father carries the eggs on his legs.'),
      L("Dins l'aigua neixen els capgrossos.", 'En el agua nacen los renacuajos.', 'The tadpoles hatch in the water.'),
      L('Al capgròs li surten potes.', 'Al renacuajo le salen patas.', 'The tadpole grows legs.'),
      L("Ja és gran, i surt de l'aigua.", 'Ya es mayor, y sale del agua.', 'Now it\'s big, and it leaves the water.')],
    voltor: [L("Un sol ou, dalt d'un pi.", 'Un solo huevo, en un pino.', 'Just one egg, up in a pine tree.'),
      L('Surt el poll, tot de plomissol.', 'Sale el pollo, todo de plumón.', 'Out comes the chick, all fluff.'),
      L('Li surten plomes negres.', 'Le salen plumas negras.', 'Its black feathers grow.'),
      L('Obre les ales i vola.', 'Abre las alas y vuela.', 'It opens its wings and flies.')],
    dofi: [L('Creix dins la panxa de sa mare.', 'Crece en la barriga de su madre.', "It grows in its mother's tummy."),
      L('Neix, i puja a respirar.', 'Nace, y sube a respirar.', 'It\'s born, and it goes up to breathe.'),
      L('Pren llet de sa mare.', 'Toma leche de su madre.', "It drinks its mother's milk."),
      L('Ja és gran i caça peixos.', 'Ya es mayor y caza peces.', 'Now it\'s big, and it hunts fish.')],
  };
  const WAYS = { land: L("D'un ou, fora de l'aigua", 'De un huevo, fuera del agua', 'From an egg, out of the water'), water: L("D'un ou, dins l'aigua", 'De un huevo, en el agua', 'From an egg, in the water'), belly: L('De la panxa de sa mare', 'De la barriga de su madre', "From its mother's tummy") };
  const HOW = L('Com neix?', '¿Cómo nace?', 'How is it born?'), born = (id) => after(SPECIES[id].name, HOW);
  // one reason for each class, so the five sentences are the same for everybody
  const WHY = { mammal: L('És un mamífer: neix de la panxa.', 'Es un mamífero: nace de la barriga.', 'It\'s a mammal: it comes from its mother\'s tummy.'),
    bird: L("És un ocell: els pares coven l'ou.", 'Es un ave: los padres incuban el huevo.', 'It\'s a bird: the parents keep the egg warm.'),
    reptile: L('És un rèptil: enterra els ous.', 'Es un reptil: entierra los huevos.', 'It\'s a reptile: it buries its eggs.'),
    amphibian: L('És un amfibi: neix un capgròs.', 'Es un anfibio: nace un renacuajo.', 'It\'s an amphibian: it hatches as a tadpole.'),
    fish: L("És un peix: pon els ous dins l'aigua.", 'Es un pez: pone los huevos en el agua.', 'It\'s a fish: it lays its eggs in the water.') };
  const BORN = Object.fromEntries(Object.entries({ careta: 'land', virot: 'land', sargantana: 'land', oliba: 'land', calapet: 'water', sard: 'water', anfos: 'water', dofi: 'belly', ratpenat: 'belly', erico: 'belly' }).map(([id, way]) => [id, [way, born(id), WHY[SPECIES[id].group]]]));

  // ---------- 5. The seed ----------
  const PARTS = {
    root: { name: L("L'arrel", 'La raíz', 'The root'), ask: L("Quina part beu l'aigua?", '¿Qué parte bebe el agua?', 'Which part drinks the water?'), how: L("L'arrel beu i aguanta la planta.", 'La raíz bebe y sujeta la planta.', 'The root drinks and holds the plant in place.') },
    stem: { name: L('El tronc', 'El tronco', 'The trunk'), ask: L("Quina part puja l'aigua a les fulles?", '¿Qué parte sube el agua a las hojas?', 'Which part takes the water up to the leaves?'), how: L("El tronc puja l'aigua.", 'El tronco sube el agua.', 'The trunk takes the water up.') },
    leaf: { name: L('La fulla', 'La hoja', 'The leaf'), ask: L('Quina part fa el menjar amb el sol?', '¿Qué parte hace la comida con el sol?', 'Which part makes food with sunlight?'), how: L('La fulla fa el menjar.', 'La hoja hace la comida.', 'The leaf makes the food.') },
    flower: { name: L('La flor', 'La flor', 'The flower'), ask: L("Quina part visita l'abella?", '¿Qué parte visita la abeja?', 'Which part does the bee visit?'), how: L('Amb el pol·len, la flor es torna fruit.', 'Con el polen, la flor se vuelve fruto.', 'With pollen, the flower turns into a fruit.') },
    fruit: { name: L('El fruit', 'El fruto', 'The fruit'), ask: L('Quina part guarda les llavors?', '¿Qué parte guarda las semillas?', 'Which part holds the seeds?'), how: L('A dins hi ha les llavors.', 'Dentro están las semillas.', 'The seeds are inside.') },
  };
  const WHO = { plant: L('Les plantes', 'Las plantas', 'Plants'), animal: L('Els animals', 'Los animales', 'Animals'), both: L('Tots dos', 'Los dos', 'Both') };
  const LIFE = {
    sun: ['plant', L('Qui fa el seu menjar amb el sol?', '¿Quién hace su comida con el sol?', 'Who makes food with sunlight?'), L('Només les plantes.', 'Solo las plantas.', 'Only plants.')],
    rooted: ['plant', L('Qui beu per les arrels?', '¿Quién bebe por las raíces?', 'Who drinks through roots?'), L('Només les plantes.', 'Solo las plantas.', 'Only plants.')],
    walk: ['animal', L('Qui va a cercar el menjar?', '¿Quién va a buscar la comida?', 'Who goes to look for food?'), L('Només els animals.', 'Solo los animales.', 'Only animals.')],
    drink: ['both', L('Qui necessita aigua?', '¿Quién necesita agua?', 'Who needs water?'), L('Tots dos: són éssers vius.', 'Los dos: son seres vivos.', 'Both: they\'re living things.')],
    grow: ['both', L('Qui neix, creix i mor?', '¿Quién nace, crece y muere?', 'Who is born, grows and dies?'), L('Tots dos: són éssers vius.', 'Los dos: son seres vivos.', 'Both: they\'re living things.')],
    babies: ['both', L('Qui pot tenir fills?', '¿Quién puede tener hijos?', 'Who can have babies?'), L('Tots dos: són éssers vius.', 'Los dos: son seres vivos.', 'Both: they\'re living things.')],
  };
  const NEEDS = { water: L('Aigua', 'Agua', 'Water'), light: L('Llum', 'Luz', 'Light'), snack: L('Un entrepà', 'Un bocadillo', 'A sandwich'), blanket: L('Una manta', 'Una manta', 'A blanket') };
  const LACKS = L('Què li falta?', '¿Qué le falta?', 'What does it need?');
  const SICK = {
    water: [join(L('Té la terra seca.', 'Tiene la tierra seca.', 'Its soil is dry.'), LACKS), L('Quan beu, les fulles pugen.', 'Cuando bebe, las hojas suben.', 'When it drinks, its leaves stand up.')],
    light: [join(L('Està groga, a les fosques.', 'Está amarilla, a oscuras.', 'It\'s in the dark, and it\'s gone yellow.'), LACKS), L('Amb el sol, torna a ser verda.', 'Con el sol, vuelve a ser verde.', 'In the sun, it turns green again.')],
  };

  // ---------- 6. The beach after the storm ----------
  // Five things to do with her hands. Every group has two or more, so a new round never repeats one.
  // sort: what goes into the sack (go) and what stays · place: one thing and three places for it · help: what to do first · tap: how open
  const CARE = {
    sort: {
      a: { go: ['botella', 'bossa', 'llauna'], stay: ['banc', 'petxina', 'sepia'] },
      b: { go: ['xancla', 'xarxeta', 'got'], stay: ['banc', 'tronc', 'ploma'] },
    },
    help: {
      net: { scene: 'net', options: ['phone', 'pull', 'sea'], ok: 'phone', ask: L('Una tortuga dins una xarxa! Què feim?', '¡Una tortuga en una red! ¿Qué hacemos?', 'A turtle in a net! What do we do?'), how: L('Telefonam al 112. Ells la sabran curar.', 'Llamamos al 112. Ellos la sabrán curar.', 'We ring 112. They know how to help it.') },
      nest: { scene: 'nest', options: ['phone', 'touch', 'flash'], ok: 'phone', ask: L('Una tortuga ve a pondre ous! Què feim?', '¡Una tortuga viene a poner huevos! ¿Qué hacemos?', 'A turtle has come to lay eggs! What do we do?'), how: L('Telefonam al 112. No la tocam.', 'Llamamos al 112. No la tocamos.', 'We ring 112. We don\'t touch it.') },
    },
    walk: {
      path: { obj: 'nina', spots: ['wood', 'dune', 'nest'], ok: 'wood', ask: L('Per on anam a la mar?', '¿Por dónde vamos al mar?', 'Which way do we go to the sea?'), how: L('Així no trepitjam les plantes.', 'Así no pisamos las plantas.', 'So we don\'t step on the plants.') },
      towel: { obj: 'tovallola', spots: ['sand', 'dune', 'nest'], ok: 'sand', ask: L('On posam la tovallola?', '¿Dónde ponemos la toalla?', 'Where do we put the towel?'), how: L('Enfora de les dunes.', 'Lejos de las dunas.', 'Away from the dunes.') },
    },
    calm: {
      anchor: { obj: 'ancora', spots: ['bare', 'meadow', 'cave'], ok: 'bare', ask: L("On amollam l'àncora?", '¿Dónde echamos el ancla?', 'Where do we drop the anchor?'), how: L("A l'arena. L'àncora arrenca la posidònia.", 'En la arena. El ancla arranca la posidonia.', 'On the sand. An anchor pulls up the seagrass.') },
      music: { obj: 'altaveu', spots: ['far', 'nest', 'bats'], ok: 'far', ask: L('On posam la música?', '¿Dónde ponemos la música?', 'Where do we play the music?'), how: L('El renou espanta els pares.', 'El ruido espanta a los padres.', 'Noise scares the parents.') },
    },
    tap: {
      teeth: { ok: 'off', ask: L("Et raspalles les dents. Com ha d'estar l'aixeta?", 'Te cepillas los dientes. ¿Cómo tiene que estar el grifo?', 'You\'re brushing your teeth. What about the tap?'), how: L("Tancada: l'aigua dolça és un tresor.", 'Cerrado: el agua dulce es un tesoro.', 'Off: fresh water is a treasure.') },
      rinse: { ok: 'low', ask: L("T'esbandeixes les mans. Com ha d'estar l'aixeta?", 'Te aclaras las manos. ¿Cómo tiene que estar el grifo?', 'You\'re rinsing your hands. What about the tap?'), how: L('Amb un raig petit ja basta.', 'Con un chorrito ya basta.', 'A small trickle is enough.') },
    },
  };
  const ASK_SORT = L("Posa dins el sac el que no és de la platja.", 'Mete en el saco lo que no es de la playa.', 'Put what doesn\'t belong on the beach in the sack.');
  const HOW_SORT = L("La posidònia seca protegeix l'arena.", 'La posidonia seca protege la arena.', 'The dry seagrass protects the sand.');
  const DO = { phone: L('Avisar', 'Avisar', 'Ring'), pull: L('Estirar la xarxa', 'Tirar de la red', 'Pull the net'), sea: L('Tornar-la a la mar', 'Devolverla al mar', 'Put it back in the sea'), touch: L('Tocar-la', 'Tocarla', 'Touch it'), flash: L('Fer-li fotos amb flaix', 'Hacerle fotos con flash', 'Take photos with a flash'),
    off: L('Tancada', 'Cerrado', 'Off'), low: L('Un raig petit', 'Un chorrito', 'A trickle'), full: L('Oberta', 'Abierto', 'Fully on') };

  // ---------- a solved example of each kind of question, about something the missions never ask ----------
  const EX = {
    photo: { ask: L("Cerc un insecte.", 'Busco un insecto.', 'I\'m looking for an insect.'), o: [['sard'], ['llagost'], ['puput']], ok: 1, why: KNOW.insect },
    if: { ask: L('No hi ha aranyes. I les mosques?', 'No hay arañas. ¿Y las moscas?', 'There are no spiders. What about the flies?'), o: [['🪰🪰🪰🪰', FATE.more], ['🪰', FATE.less], ['🪰🪰', FATE.same]], ok: 0, why: BECAUSE.more },
    sick: { ask: L('Hi ha massa pugons. Qui ha de tornar?', 'Hay demasiados pulgones. ¿Quién tiene que volver?', 'There are too many greenfly. Who has to come back?'), o: [['🐌'], ['🐞'], ['🐝']], ok: 1, why: L('La marieta menja pugons.', 'La mariquita come pulgones.', 'The ladybird eats greenfly.') },
    plantsick: { ask: join(L("El peix és fora de l'aigua.", 'El pez está fuera del agua.', 'The fish is out of the water.'), LACKS), o: [['🧦'], ['💧'], ['🥪']], ok: 1, why: L("Dins l'aigua pot respirar.", 'En el agua puede respirar.', 'It can breathe in the water.') },
    beak: { ask: join(L("L'ànec cerca menjar dins el fang.", 'El pato busca comida en el barro.', 'The duck looks for food in the mud.'), WHICH), o: [['✂️'], ['🥄'], ['🪝']], ok: 1, why: L('Un bec pla com una cullera.', 'Un pico plano como una cuchara.', 'A beak as flat as a spoon.') },
    meal: { ask: L('Què caça una llengua llarga?', '¿Qué caza una lengua larga?', 'What does a long tongue catch?'), o: [['🥕'], ['🦗'], ['🥜']], ok: 1, why: L('Un grill.', 'Un grillo.', 'A cricket.') },
    feet: { ask: join(L("El camell camina damunt l'arena.", 'El camello camina sobre la arena.', 'The camel walks on the sand.'), LEGS), o: [['📍'], ['🥞'], ['🪝']], ok: 1, why: L("Amples, i així no s'enfonsa.", 'Anchas, y así no se hunde.', 'Wide, so it doesn\'t sink.') },
    order: { ask: L('Com creix la papallona?', '¿Cómo crece la mariposa?', 'How does a butterfly grow?'), o: [['🥚'], ['🐛'], ['🦋']], ok: -1, why: L('Ou, eruga i papallona.', 'Huevo, oruga y mariposa.', 'Egg, caterpillar, butterfly.') },
    born: { ask: after(L('La gallina', 'La gallina', 'The hen'), HOW), o: [['🥚🌿', WAYS.land], ['🥚💧', WAYS.water], ['🤰', WAYS.belly]], ok: 0, why: WHY.bird },
    part: { ask: L('Quina part punxa, a la rosa?', '¿Qué parte de la rosa pincha?', 'Which part of the rose is sharp?'), o: [['🌹'], ['🍃'], ['📌']], ok: 2, why: L('Les espines.', 'Las espinas.', 'The thorns.') },
    life: { ask: L('Qui té ulls?', '¿Quién tiene ojos?', 'Who has eyes?'), o: [['🌳', WHO.plant], ['🦎', WHO.animal], ['🌳🦎', WHO.both]], ok: 1, why: L('Només els animals.', 'Solo los animales.', 'Only animals.') },
    sort: { ask: L('Què no és del bosc?', '¿Qué no es del bosque?', 'What doesn\'t belong in the wood?'), o: [['🍂'], ['🛞'], ['🍄']], ok: 1, why: L('La roda.', 'La rueda.', 'The tyre.') },
    help: { ask: L('Un ocellet ha caigut del niu! Què feim?', '¡Un pajarito se ha caído del nido! ¿Qué hacemos?', 'A little bird has fallen from its nest! What do we do?'), o: [['🏠'], ['🧑‍🌾'], ['🍬']], ok: 1, why: L('Avisam una persona gran.', 'Avisamos a una persona mayor.', 'We tell a grown-up.') },
    place: { ask: L('On feim el foc?', '¿Dónde hacemos el fuego?', 'Where do we light a fire?'), o: [['🌲'], ['🍳'], ['🌾']], ok: 1, why: L('A la cuina, mai al bosc.', 'En la cocina, nunca en el bosque.', 'In the kitchen, never in the wood.') },
    tap: { ask: L("Surts de l'habitació. Com ha d'estar el llum?", 'Sales de la habitación. ¿Cómo tiene que estar la luz?', 'You\'re leaving the room. What about the light?'), o: [['💡'], ['🌑'], ['🔦']], ok: 1, why: L('Apagat.', 'Apagada.', 'Off.') },
  };
  // only written on the screen, never said: they need no recording
  const WRITTEN = {
    book: L('El quadern de la reserva', 'El cuaderno de la reserva', 'The reserve notebook'),
    came: L('Han vengut a viure a la reserva:', 'Han venido a vivir a la reserva:', 'They\'ve come to live in the reserve:'),
    gold: L('Amb tres estrelles, són daurats!', '¡Con tres estrellas, son dorados!', 'With three stars, they\'re golden!'),
    old: L("Els teus cromos d'abans", 'Tus cromos de antes', 'Your old stickers'),
    groups: {
    mammal: L('Mamífers', 'Mamíferos', 'Mammals'), bird: L('Ocells', 'Aves', 'Birds'), reptile: L('Rèptils', 'Reptiles', 'Reptiles'), amphibian: L('Amfibis', 'Anfibios', 'Amphibians'),
    fish: L('Peixos', 'Peces', 'Fish'), invertebrate: L('Invertebrats', 'Invertebrados', 'Invertebrates'), plant: L('Plantes', 'Plantas', 'Plants'),
    },
  };

  // ---------- dealing a round ----------
  // rnd() gives 0…1; seen(id) says how many times she has had that question or place (the least seen come first)
  const shuffled = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = (list, n, rnd, seen) => shuffled(list, rnd).map((q) => [seen(q.id || q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
  // no(id): asked in the round she has just lost. The new one has none of them (every pool below is big enough for that)
  const never = () => false;
  const DEAL = {
    // three classes and three with two clues; a question whose only answer she has just photographed is not asked twice
    safari(rnd, seen, no = never) {
      const left = PHOTOS.filter((q) => !no(q.id));
      const easy = fresh(left.filter((q) => !q.hard), 3, rnd, seen);
      const hard = fresh(left.filter((q) => q.hard), 6 - easy.length, rnd, seen);
      return [...easy, ...hard].map((q) => ({ kind: 'photo', id: q.id, key: q.id, ok: q.ok, ask: q.ask }));
    },
    chain(rnd, seen, no = never) {
      const picked = fresh(CHAINS.filter((c) => !no(c.id)), 2, rnd, seen);
      return picked.map((chain) => {
        const pairs = Object.keys(IF[chain.id]).map((k) => ({ id: `${chain.id}.${k}`, gone: +k[0], of: +k[1] }));
        const up = pairs.filter((p) => fate(chain, p.gone, p.of) === 'more'), down = pairs.filter((p) => fate(chain, p.gone, p.of) === 'less');
        const two = shuffled([fresh(up, 1, rnd, seen)[0], fresh(down, 1, rnd, seen)[0]], rnd);
        return { chain, questions: [...two.map((p) => ({ kind: 'if', id: p.id, key: p.id, gone: p.gone, of: p.of, lift: IF[chain.id][`${p.gone}${p.of}`][0], ask: IF[chain.id][`${p.gone}${p.of}`][1], options: ['more', 'less', 'same'], ok: fate(chain, p.gone, p.of) })),
          { kind: 'sick', id: chain.id + '.sick', key: chain.id + '.sick', gone: chain.who.indexOf(chain.sick.who), ask: chain.sick.ask, options: shuffled([chain.sick.who, ...chain.sick.other], rnd), ok: chain.sick.who }] };
      });
    },
    beak(rnd, seen, no = never) {
      const all = Object.keys(BEAKS), feet = Object.keys(FEET);
      const others = (list, id) => shuffled([id, ...shuffled(list.filter((x) => x !== id), rnd).slice(0, 3)], rnd);
      // two birds that need a beak and two beaks that need a meal, four different ones
      const left = (k, but) => all.filter((b) => !no(k + b) && !but.includes(b)).map((b) => ({ id: k + b, b }));
      let need, meal; do { need = fresh(left('b.', []), 2, rnd, seen); meal = fresh(left('m.', need.map((q) => q.b)), 2, rnd, seen); } while (meal.length < 2);
      return [...shuffled([...need.map(({ id, b }) => ({ kind: 'beak', id, key: id, bird: BEAKS[b].bird, ask: ASK_BEAK[b], options: others(all, b), ok: b })),
        ...meal.map(({ id, b }) => ({ kind: 'meal', id, key: id, bird: BEAKS[b].bird, ask: ASK_MEAL, options: others(all, b), ok: b }))], rnd),
        ...fresh(feet.map((f) => ({ id: 'f.' + f, f })).filter((q) => !no(q.id)), 2, rnd, seen).map(({ id, f }) => ({ kind: 'feet', id, key: id, bird: FEET[f].bird, ask: FEET[f].ask, options: others(feet, f), ok: f }))];
    },
    birth(rnd, seen, no = never) {
      const lives = fresh(Object.keys(LIVES).filter((id) => !no(id)), 2, rnd, seen);
      const mix = (n) => { let a; do a = shuffled([0, 1, 2, 3].slice(0, n), rnd); while (a.every((x, i) => x === i)); return a; }; // never dealt already in order
      // one of each way, so "from an egg" is never the answer to everything
      const born = ['land', 'water', 'belly'].map((w) => fresh(Object.keys(BORN).filter((id) => BORN[id][0] === w && !no('n.' + id)).map((id) => ({ id: 'n.' + id, who: id })), 1, rnd, seen)[0]);
      return [...lives.map((id) => ({ kind: 'order', id, key: 'o.' + id, who: id, deal: mix(4) })),
        ...shuffled(born, rnd).map(({ id, who }) => ({ kind: 'born', id, key: id, who, ask: BORN[who][1], options: ['land', 'water', 'belly'], ok: BORN[who][0], how: BORN[who][2] }))];
    },
    seed(rnd, seen, no = never) {
      const left = (...ids) => ids.filter((id) => !no(id));
      const parts = fresh(left(...Object.keys(PARTS).map((p) => 'p.' + p)).map((id) => ({ id, p: id.slice(2) })), 3, rnd, seen);
      const both = left('l.drink', 'l.grow', 'l.babies'), one = left('l.sun', 'l.rooted', 'l.walk');
      let life = [fresh(both, 1, rnd, seen)[0], fresh(one, 1, rnd, seen)[0]];
      if (parts.length < 3) life = [...life, ...fresh([...both, ...one].filter((id) => !life.includes(id)), 3 - parts.length, rnd, seen)];
      life = life.map((id) => id.slice(2));
      const sick = fresh(left('s.water', 's.light'), 1, rnd, seen)[0].slice(2);
      return [...parts.map(({ id, p }) => ({ kind: 'part', id, key: id, ask: PARTS[p].ask, ok: p, options: Object.keys(PARTS), how: PARTS[p].how })),
        { kind: 'sick', id: 's.' + sick, key: 's.' + sick, state: sick, ask: SICK[sick][0], options: shuffled(Object.keys(NEEDS), rnd), ok: sick, how: SICK[sick][1] },
        ...shuffled(life, rnd).map((id) => ({ kind: 'life', id: 'l.' + id, key: 'l.' + id, ask: LIFE[id][1], options: ['plant', 'animal', 'both'], ok: LIFE[id][0], how: LIFE[id][2] }))];
    },
    // the five things to do on the beach, one of each
    care(rnd, seen, no = never) {
      const one = (g) => fresh(Object.keys(CARE[g]).map((k) => ({ id: `${g}.${k}`, k })).filter((q) => !no(q.id)), 1, rnd, seen)[0];
      return ['sort', 'help', 'walk', 'calm', 'tap'].map((g) => {
        const { id, k } = one(g), x = CARE[g][k], base = { id, key: id, ask: x.ask, how: x.how };
        if (g === 'sort') return { ...base, kind: 'sort', ask: ASK_SORT, how: HOW_SORT, options: shuffled([...x.go, ...x.stay], rnd), ok: [...x.go].sort().join() };
        if (g === 'help') return { ...base, kind: 'help', scene: x.scene, options: shuffled(x.options, rnd), ok: x.ok };
        if (g === 'tap') return { ...base, kind: 'tap', act: k, options: ['off', 'low', 'full'], ok: x.ok };
        return { ...base, kind: 'place', what: k, obj: x.obj, options: shuffled(x.spots, rnd), ok: x.ok };
      });
    },
  };

  // Who comes to live in the reserve after each mission (the safari: whoever is in her photos; the chain: the two she has mended)
  const WINS = {
    beak: ['flamenc', 'trencapinyons', 'puput', 'voltor', 'oreneta'],
    seed: ['arbocera', 'pi', 'ullastre'],
    care: ['careta', 'posidonia', 'virot'],
  };

  window.RESERVE_DATA = { SPECIES, KNOW, PLACES, SAFARI, PHOTOS, CHAINS, IF, FATE, BECAUSE, levels, fate, BEAKS, ASK_BEAK, ASK_MEAL, MEALS, FEET, LIVES, WAYS, BORN, PARTS, WHO, LIFE, NEEDS, SICK, CARE, ASK_SORT, HOW_SORT, DO, DEAL, WINS, EX, WRITTEN };
})();
