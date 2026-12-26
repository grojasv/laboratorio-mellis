// "El meu poble": everything the unit knows, with no drawing and no rule in it: the places of a made-up town and who works there, what
// people need, before and now, what goes in each bin… Plain data: La baralla de la Pica and Què tenc al cap? read PLACES too.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  // in = "a l'escola" (for "La mestra treballa a l'escola"); kind = the family of the place (La baralla de la Pica)
  const P = (id, e, kind, name, inn, fact, job) => ({ id, e, kind, name, in: inn, fact, job });
  const J = (e, the, does, toolE, tool) => ({ e, the, does, tool: { e: toolE, the: tool } });

  const N = (place, who, e, t) => ({ id: place + '-' + who, place, who, e, t });
  const W = (id, bin, t) => ({ id, bin, t });
  const C = (id, r, t) => ({ id, r, t });

  window.TOWN = {
    PLACES: [
      P('school', '🏫', 'fun', L('Escola', 'Colegio', 'School'), L("a l'escola", 'en el colegio', 'at the school'),
        L("A l'escola aprenem a llegir, escriure i comptar, i feim amics.", 'En el colegio aprendemos a leer, escribir y contar, y hacemos amigos.', 'At school we learn to read, write and count, and make friends.'),
        J('👩‍🏫', L('la mestra', 'la maestra', 'the teacher'), L('ensenya a llegir i a comptar', 'enseña a leer y a contar', 'teaches reading and counting'), '✏️', L('el llapis i la pissarra', 'el lápiz y la pizarra', 'pencils and the board'))),
      P('health', '🏥', 'help', L('Centre de salut', 'Centro de salud', 'Health centre'), L('al centre de salut', 'en el centro de salud', 'at the health centre'),
        L('Al centre de salut i a l\'hospital ens curen quan estam malalts o ens feim mal.', 'En el centro de salud y en el hospital nos curan cuando estamos enfermos o nos hacemos daño.', 'At the health centre and the hospital they help us when we\'re ill or hurt.'),
        J('👩‍⚕️', L('la metgessa', 'la médica', 'the doctor'), L('cura la gent malalta', 'cura a la gente enferma', 'helps ill people get better'), '🩺', L('el fonendoscopi', 'el estetoscopio', 'a stethoscope'))),
      P('townhall', '🏛️', 'help', L('Ajuntament', 'Ayuntamiento', 'Town hall'), L("a l'ajuntament", 'en el ayuntamiento', 'at the town hall'),
        L("A l'ajuntament es decideix com cuidar el poble: carrers, parcs, escoles...", 'En el ayuntamiento se decide cómo cuidar el pueblo: calles, parques, colegios...', 'At the town hall they decide how to look after the town: streets, parks, schools...'),
        J('🧑‍💼', L('la batlessa', 'la alcaldesa', 'the mayor'), L('organitza el poble', 'organiza el pueblo', 'runs the town'), '📋', L('els documents', 'los documentos', 'documents'))),
      P('bakery', '🥖', 'shop', L('Forn de pa', 'Panadería', 'Bakery'), L('al forn de pa', 'en la panadería', 'at the bakery'),
        L('Al forn de pa hi compram pa, coques i ensaïmades.', 'En la panadería compramos pan, cocas y ensaimadas.', 'At the bakery we buy bread, cakes and ensaimadas.'),
        J('👨‍🍳', L('el forner', 'el panadero', 'the baker'), L('fa el pa cada matí', 'hace el pan cada mañana', 'bakes bread every morning'), '🌾', L('la farina', 'la harina', 'flour'))),
      P('market', '🧺', 'shop', L('Mercat', 'Mercado', 'Market'), L('al mercat', 'en el mercado', 'at the market'),
        L('Al mercat hi ha parades de fruita, verdura, carn i peix fresc.', 'En el mercado hay puestos de fruta, verdura, carne y pescado fresco.', 'The market has stalls with fresh fruit, veg, meat and fish.'),
        J('👩‍🌾', L('la venedora', 'la vendedora', 'the stallholder'), L('ven fruita i verdura', 'vende fruta y verdura', 'sells fruit and veg'), '⚖️', L('la balança', 'la balanza', 'scales'))),
      P('pharmacy', '⚕️', 'shop', L('Farmàcia', 'Farmacia', 'Pharmacy'), L('a la farmàcia', 'en la farmacia', 'at the pharmacy'),
        L('A la farmàcia hi compram els medicaments que ens recepta la metgessa.', 'En la farmacia compramos las medicinas que nos receta la médica.', 'At the pharmacy we get the medicine the doctor tells us to take.'),
        J('🧑‍⚕️', L('el farmacèutic', 'el farmacéutico', 'the pharmacist'), L('ens dona els medicaments', 'nos da las medicinas', 'gives us our medicine'), '💊', L('els medicaments', 'las medicinas', 'medicine'))),
      P('library', '📚', 'fun', L('Biblioteca', 'Biblioteca', 'Library'), L('a la biblioteca', 'en la biblioteca', 'at the library'),
        L('A la biblioteca hi agafam llibres en préstec. Després els hem de tornar!', 'En la biblioteca cogemos libros prestados. ¡Luego hay que devolverlos!', 'At the library we borrow books. Then we must bring them back!'),
        J('👩‍💼', L('la bibliotecària', 'la bibliotecaria', 'the librarian'), L('cuida els llibres i ens ajuda a trobar-ne', 'cuida los libros y nos ayuda a encontrarlos', 'looks after the books and helps us find them'), '📖', L('els llibres', 'los libros', 'books'))),
      P('park', '🌳', 'fun', L('Parc', 'Parque', 'Park'), L('al parc', 'en el parque', 'in the park'),
        L('Al parc jugam, correm i passejam entre arbres i flors.', 'En el parque jugamos, corremos y paseamos entre árboles y flores.', 'In the park we play, run and walk among trees and flowers.'),
        J('👨‍🌾', L('el jardiner', 'el jardinero', 'the gardener'), L('cuida les plantes del parc', 'cuida las plantas del parque', 'looks after the plants in the park'), '🌷', L('les flors i les plantes', 'las flores y las plantas', 'flowers and plants'))),
      P('fire', '🚒', 'help', L('Bombers', 'Bomberos', 'Fire station'), L('al parc de bombers', 'en el parque de bomberos', 'at the fire station'),
        L('Al parc de bombers hi ha els bombers, que apaguen focs i rescaten la gent.', 'En el parque de bomberos están los bomberos, que apagan fuegos y rescatan a la gente.', 'Firefighters work at the fire station: they put out fires and rescue people.'),
        J('👩‍🚒', L('la bombera', 'la bombera', 'the firefighter'), L('apaga focs i rescata la gent', 'apaga fuegos y rescata a la gente', 'puts out fires and rescues people'), '🧯', L("l'extintor i la mànega", 'el extintor y la manguera', 'the extinguisher and the hose'))),
      P('police', '🚓', 'help', L('Comissaria', 'Comisaría', 'Police station'), L('a la comissaria', 'en la comisaría', 'at the police station'),
        L('A la comissaria hi treballa la policia, que ajuda la gent i vigila que tot vagi bé.', 'En la comisaría trabaja la policía, que ayuda a la gente y vigila que todo vaya bien.', 'The police work at the police station: they help people and keep everyone safe.'),
        J('👮', L('el policia', 'el policía', 'the police officer'), L('ajuda la gent i vigila', 'ayuda a la gente y vigila', 'helps people and keeps them safe'), '🚨', L('el cotxe amb sirena', 'el coche con sirena', 'the car with a siren'))),
      P('post', '📮', 'shop', L('Correus', 'Correos', 'Post office'), L('a correus', 'en Correos', 'at the post office'),
        L('A correus hi enviam cartes i paquets.', 'En Correos enviamos cartas y paquetes.', 'At the post office we send letters and parcels.'),
        J('🧑‍🦱', L('el carter', 'el cartero', 'the postman'), L('reparteix les cartes per les cases', 'lleva las cartas a las casas', 'brings letters to people\'s homes'), '✉️', L('les cartes', 'las cartas', 'letters'))),
      P('station', '🚉', 'fun', L('Estació', 'Estación', 'Station'), L("a l'estació", 'en la estación', 'at the station'),
        L("A l'estació hi agafam el tren per anar a altres pobles i ciutats.", 'En la estación cogemos el tren para ir a otros pueblos y ciudades.', 'At the station we catch the train to other towns and cities.'),
        J('👩‍✈️', L('la maquinista', 'la maquinista', 'the train driver'), L('condueix el tren', 'conduce el tren', 'drives the train'), '🚆', L('el tren', 'el tren', 'the train'))),
    ],

    // ---------- 1. Un dia al poble: what people need. Each has ONE right place among the twelve (scripts/test-town.mjs).
    // who: how the neighbour is drawn (town-art.js) · e: what they carry
    NEEDS: [
      N('school', 'kid', '🎒', L('Avui tenc matemàtiques i no vull fer tard!', '¡Hoy tengo matemáticas y no quiero llegar tarde!', "I have maths today and I don't want to be late!")),
      N('school', 'kid2', '🌋', L("He d'explicar els volcans a tota la classe.", 'Tengo que explicar los volcanes a toda la clase.', 'I have to tell the whole class about volcanoes.')),
      N('health', 'kid3', '🤒', L('Tenc febre i em fa mal la panxa.', 'Tengo fiebre y me duele la barriga.', 'I\'ve got a temperature and a tummy ache.')),
      N('health', 'man', '🤕', L('He caigut i no puc moure el braç.', 'Me he caído y no puedo mover el brazo.', "I fell over and I can't move my arm.")),
      N('townhall', 'old', '🪑', L('Vull demanar més bancs per a la plaça.', 'Quiero pedir más bancos para la plaza.', 'I want to ask for more benches in the square.')),
      N('townhall', 'woman', '💡', L("El fanal del meu carrer no s'encén. Qui ho pot arreglar?", 'La farola de mi calle no se enciende. ¿Quién puede arreglarla?', "The lamp in my street doesn't work. Who can get it fixed?")),
      N('bakery', 'oldman', '🥖', L('Vull un pa acabat de sortir del forn.', 'Quiero un pan recién salido del horno.', 'I want a loaf fresh from the oven.')),
      N('bakery', 'kid', '🎂', L('Avui faig anys i vull una ensaïmada ben grossa!', '¡Hoy cumplo años y quiero una ensaimada bien grande!', "It's my birthday and I want a great big ensaimada!")),
      N('market', 'woman2', '🍅', L('Necessit tomàtigues i peix fresc per dinar.', 'Necesito tomates y pescado fresco para comer.', 'I need tomatoes and fresh fish for lunch.')),
      N('market', 'man2', '🍎', L('Vull dos quilos de pomes i una lletuga.', 'Quiero dos kilos de manzanas y una lechuga.', 'I want two kilos of apples and a lettuce.')),
      N('pharmacy', 'woman', '🧾', L("La metgessa m'ha receptat un xarop per a la tos.", 'La médica me ha recetado un jarabe para la tos.', 'The doctor says I need some cough syrup.')),
      N('pharmacy', 'man', '🩹', L("M'he quedat sense tiretes i sense crema per al sol.", 'Me he quedado sin tiritas y sin crema para el sol.', 'I\'ve run out of plasters and sun cream.')),
      N('library', 'kid2', '🐉', L('Vull un llibre de dracs per llegir a casa.', 'Quiero un libro de dragones para leer en casa.', 'I want to borrow a dragon book to read at home.')),
      N('library', 'oldman', '📕', L("Ja he acabat aquest llibre i l'he de tornar.", 'Ya he acabado este libro y tengo que devolverlo.', 'I\'ve finished this book and I must take it back.')),
      N('park', 'kid3', '🛝', L('Avui em vull tirar pel tobogan més alt!', '¡Hoy quiero tirarme por el tobogán más alto!', 'Today I want to go down the highest slide!')),
      N('park', 'woman2', '🐕', L('El meu ca té ganes de córrer entre els arbres.', 'Mi perro tiene ganas de correr entre los árboles.', 'My dog wants to run among the trees.')),
      N('fire', 'woman', '🔥', L("Socors! Surt fum d'una finestra!", '¡Socorro! ¡Sale humo de una ventana!', 'Help! Smoke is coming out of a window!')),
      N('fire', 'old', '🐈', L("El meu moix ha pujat a un arbre i no sap davallar!", '¡Mi gato se ha subido a un árbol y no sabe bajar!', "My cat has climbed a tree and can't get down!")),
      N('police', 'man2', '🚲', L("M'han pres la bicicleta!", '¡Me han robado la bicicleta!', 'Somebody has stolen my bike!')),
      N('police', 'kid', '🧸', L("M'he perdut i no trob els meus pares.", 'Me he perdido y no encuentro a mis padres.', "I'm lost and I can't find my mum and dad.")),
      N('post', 'kid2', '✉️', L('Vull enviar una carta a la padrina.', 'Quiero enviar una carta a la abuela.', 'I want to send a letter to Grandma.')),
      N('post', 'man', '📦', L("Aquest paquet ha d'arribar fins a Menorca.", 'Este paquete tiene que llegar hasta Menorca.', 'This parcel has to get all the way to Menorca.')),
      N('station', 'old', '🧳', L('Vull anar a la ciutat amb tren.', 'Quiero ir a la ciudad en tren.', 'I want to take the train to the city.')),
      N('station', 'woman2', '💐', L('La meva tia arriba amb el tren de les cinc.', 'Mi tía llega en el tren de las cinco.', 'My aunt is coming on the five o\'clock train.')),
    ],

    // ---------- 6. Abans i ara: the same square in three times. mid = the 1960s, old = about 1900.
    ERAS: {
      old: L('Fa molt de temps', 'Hace mucho tiempo', 'A long time ago'),
      mid: L('Quan la padrina era petita', 'Cuando la abuela era pequeña', 'When Grandma was little'),
      now: L('Ara', 'Ahora', 'Now'),
    },
    // what she can touch in the square, and what it was in each time
    SPOTS: {
      water: {
        old: L("Omplien les gerres a la font del poble.", 'Llenaban las jarras en la fuente del pueblo.', 'They filled their jars at the town pump.'),
        mid: L("L'aigua començava a arribar a les cases.", 'El agua empezaba a llegar a las casas.', 'Water was beginning to reach the houses.'),
        now: L("L'aigua surt de l'aixeta a cada casa.", 'El agua sale del grifo en cada casa.', 'Water comes out of the tap in every home.'),
      },
      light: {
        old: L('Els fanals eren de gas i els encenien un per un.', 'Las farolas eran de gas y las encendían una a una.', 'The street lamps burned gas and were lit one by one.'),
        mid: L('Els fanals ja eren elèctrics.', 'Las farolas ya eran eléctricas.', 'The street lamps were already electric.'),
        now: L('Els fanals són de LED i gasten molt poc.', 'Las farolas son de LED y gastan muy poco.', 'Street lamps are LED and use little electricity.'),
      },
      ride: {
        old: L('La gent anava a peu o amb carro.', 'La gente iba a pie o en carro.', 'People walked or went by cart.'),
        mid: L('Hi havia pocs cotxes i eren petits.', 'Había pocos coches y eran pequeños.', 'There were few cars and they were small.'),
        now: L('Hi ha molts cotxes, i alguns són elèctrics.', 'Hay muchos coches, y algunos son eléctricos.', 'There are lots of cars, and some are electric.'),
      },
      phone: {
        old: L('Per donar notícies, escrivien cartes.', 'Para dar noticias, escribían cartas.', 'To send news, they wrote letters.'),
        mid: L('Poques cases tenien telèfon. Anaven a la cabina.', 'Pocas casas tenían teléfono. Iban a la cabina.', 'Few homes had a telephone. They went to the phone box.'),
        now: L('Molta gent du el telèfon a la butxaca.', 'Mucha gente lleva el teléfono en el bolsillo.', 'Many people carry their phone in their pocket.'),
      },
      wash: {
        old: L('Al safareig, les dones rentaven a mà.', 'En el lavadero, las mujeres lavaban a mano.', 'At the washing place, women washed by hand.'),
        mid: L('Arribaven les primeres rentadores.', 'Llegaban las primeras lavadoras.', 'The first washing machines were arriving.'),
        now: L('Renta la màquina, i a casa hi ajudam tots.', 'Lava la máquina, y en casa ayudamos todos.', 'The machine does the washing, and at home we all help.'),
      },
      school: {
        old: L("Molts nins i nines no anaven a escola: feien feina.", 'Muchos niños y niñas no iban al colegio: trabajaban.', "Many children didn't go to school: they worked."),
        mid: L('Nines i nins anaven a classes separades.', 'Niñas y niños iban a clases separadas.', 'Girls and boys were taught in separate classes.'),
        now: L('Nines i nins aprenen junts.', 'Niñas y niños aprenden juntos.', 'Girls and boys learn together.'),
      },
      shop: {
        old: L('Compraven a pes i duien la senalla de casa.', 'Compraban a peso y llevaban el cesto de casa.', 'They bought by weight and brought a basket from home.'),
        mid: L('Tornaven les botelles buides a la botiga.', 'Devolvían las botellas vacías a la tienda.', 'They took the empty bottles back to the shop.'),
        now: L('També compram per internet.', 'También compramos por internet.', 'We also shop online.'),
      },
      play: {
        old: L('Jugaven amb baldufes i nines de pedaç.', 'Jugaban con peonzas y muñecas de trapo.', 'They played with spinning tops and rag dolls.'),
        mid: L('Jugaven a corda, a la xarranca i a bolles.', 'Jugaban a la comba, a la rayuela y a las canicas.', 'They played skipping, hopscotch and marbles.'),
        now: L('Jugam al parc, i a vegades amb una pantalla.', 'Jugamos en el parque, y a veces con una pantalla.', 'We play in the park, and sometimes with a screen.'),
      },
      vote: {
        old: L('Les dones no podien votar ni ser batlesses.', 'Las mujeres no podían votar ni ser alcaldesas.', 'Women couldn\'t vote or be mayors.'),
        mid: L('Gairebé tots els batles eren homes.', 'Casi todos los alcaldes eran hombres.', 'Nearly all the mayors were men.'),
        now: L('Dones i homes voten i poden governar.', 'Mujeres y hombres votan y pueden gobernar.', 'Women and men vote and can govern.'),
      },
    },
    // what does not belong: in: the times where it can be hidden (it did not exist yet in any of them)
    STRAY: [
      { id: 'mobile', in: ['old', 'mid'] },
      { id: 'flattv', in: ['old', 'mid'] },
      { id: 'scooter', in: ['old', 'mid'] },
      { id: 'solar', in: ['old', 'mid'] },
      { id: 'drone', in: ['old', 'mid'] },
      { id: 'laptop', in: ['old', 'mid'] },
      { id: 'traffic', in: ['old'] },
      { id: 'plane', in: ['old'] },
    ],
    // three things that did the same job, from the oldest to today's
    ORDERS: [
      { id: 'ride', say: L('Per anar pel món', 'Para ir por el mundo', 'To get around'), items: [['cart', L('El carro', 'El carro', 'The cart')], ['sixty', L('El cotxe petit', 'El coche pequeño', 'The little car')], ['ecar', L('El cotxe elèctric', 'El coche eléctrico', 'The electric car')]] },
      { id: 'talk', say: L('Per enviar notícies', 'Para enviar noticias', 'To send news'), items: [['letter', L('La carta', 'La carta', 'The letter')], ['dial', L('El telèfon de disc', 'El teléfono de disco', 'The dial telephone')], ['mobile', L('El mòbil', 'El móvil', 'The mobile phone')]] },
      { id: 'wash', say: L('Per rentar la roba', 'Para lavar la ropa', 'To wash clothes'), items: [['board', L('El safareig', 'El lavadero', 'The washing place')], ['wringer', L('La rentadora de corrons', 'La lavadora de rodillos', 'The roller washing machine')], ['washer', L('La rentadora automàtica', 'La lavadora automática', 'The automatic washing machine')]] },
      { id: 'write', say: L('Per escriure', 'Para escribir', 'To write'), items: [['quill', L('La ploma i la tinta', 'La pluma y la tinta', 'The quill and ink')], ['typewriter', L("La màquina d'escriure", 'La máquina de escribir', 'The typewriter')], ['laptop', L("L'ordinador portàtil", 'El ordenador portátil', 'The laptop')]] },
      { id: 'news', say: L('Per saber què passa', 'Para saber qué pasa', 'To hear the news'), items: [['radio', L('La ràdio', 'La radio', 'The wireless')], ['bwtv', L('La tele en blanc i negre', 'La tele en blanco y negro', 'The black-and-white TV')], ['flattv', L('La tele plana', 'La tele plana', 'The flat TV')]] },
      { id: 'cook', say: L('Per cuinar', 'Para cocinar', 'To cook'), items: [['hearth', L('El foc de llenya', 'El fuego de leña', 'The wood fire')], ['gas', L('La cuina de butà', 'La cocina de butano', 'The gas cooker')], ['hob', L("La cuina d'inducció", 'La cocina de inducción', 'The induction hob')]] },
      { id: 'music', say: L('Per escoltar música', 'Para escuchar música', 'To listen to music'), items: [['gramophone', L('El gramòfon', 'El gramófono', 'The gramophone')], ['turntable', L('El tocadiscs', 'El tocadiscos', 'The record player')], ['phones', L('Els auriculars', 'Los auriculares', 'The headphones')]] },
    ],
    // a real question to ask at home
    ASK: [
      L('A què jugaves quan eres petita?', '¿A qué jugabas cuando eras pequeña?', 'What did you play when you were little?'),
      L('Què berenaves els diumenges al matí?', '¿Qué desayunabas los domingos?', 'What did you have for breakfast on Sundays?'),
      L('Qui rentava la roba a ca teva?', '¿Quién lavaba la ropa en tu casa?', 'Who washed the clothes at your home?'),
      L('Quina feina volies fer de gran?', '¿Qué querías ser de mayor?', 'What did you want to be when you grew up?'),
      L('Quina cançó et cantaven per dormir?', '¿Qué canción te cantaban para dormir?', 'What song did they sing you to sleep?'),
      L('Què hi havia abans on ara hi ha cases?', '¿Qué había antes donde ahora hay casas?', 'What used to be where there are houses now?'),
    ],

    // ---------- 7. El poble és de tots. The bins as they are in the Balearic towns.
    BINS: {
      paper: L('Paper i cartó', 'Papel y cartón', 'Paper and card'),
      pack: L('Envasos', 'Envases', 'Packaging'),
      glass: L('Vidre', 'Vidrio', 'Glass'),
      food: L('Orgànica', 'Orgánica', 'Food waste'),
      rest: L('Rebuig', 'Resto', 'Other rubbish'),
    },
    // each goes in ONE bin
    WASTE: [
      W('newspaper', 'paper', L('El diari', 'El periódico', 'The newspaper')), W('box', 'paper', L('La capsa de cartó', 'La caja de cartón', 'The cardboard box')),
      W('bottle', 'pack', L('La botella de plàstic', 'La botella de plástico', 'The plastic bottle')), W('can', 'pack', L('La llauna', 'La lata', 'The can')), W('carton', 'pack', L('El cartó de llet', 'El cartón de leche', 'The milk carton')),
      W('gbottle', 'glass', L('La botella de vidre', 'La botella de vidrio', 'The glass bottle')), W('jar', 'glass', L('El pot de vidre', 'El tarro de vidrio', 'The glass jar')),
      W('apple', 'food', L('El cor de la poma', 'El corazón de la manzana', 'The apple core')), W('banana', 'food', L('La pell del plàtan', 'La piel del plátano', 'The banana skin')),
      W('nappy', 'rest', L('El bolquer brut', 'El pañal sucio', 'The dirty nappy')), W('brush', 'rest', L('El raspall de dents vell', 'El cepillo de dientes viejo', 'The old toothbrush')),
    ],
    // the four Rs, in the order of the curriculum, and what each one is
    RS: {
      reduce: { name: L('Reduir', 'Reducir', 'Reduce'), t: L('Reduir és gastar menys.', 'Reducir es gastar menos.', 'Reduce means using less.') },
      reuse: { name: L('Reutilitzar', 'Reutilizar', 'Reuse'), t: L('Reutilitzar és tornar a fer servir una cosa.', 'Reutilizar es volver a usar una cosa.', 'Reuse means using something again.') },
      repair: { name: L('Reparar', 'Reparar', 'Repair'), t: L('Reparar és adobar el que està espatllat.', 'Reparar es arreglar lo que está roto.', 'Repair means mending what\'s broken.') },
      recycle: { name: L('Reciclar', 'Reciclar', 'Recycle'), t: L('Reciclar és fer una cosa nova amb una de vella.', 'Reciclar es hacer una cosa nueva con una vieja.', 'Recycle means making something new out of something old.') },
    },
    CASES: [
      C('bag', 'reduce', L('Em donen una bossa de plàstic per a una sola poma.', 'Me dan una bolsa de plástico para una sola manzana.', 'I\'m given a plastic bag for just one apple.')),
      C('tap', 'reduce', L("L'aixeta raja mentre em rent les dents.", 'El grifo está abierto mientras me lavo los dientes.', 'The tap runs while I brush my teeth.')),
      C('jumper', 'reuse', L("El jersei m'ha quedat petit, però està com a nou.", 'El jersey me ha quedado pequeño, pero está como nuevo.', 'My jumper is too small for me, but it\'s as good as new.')),
      C('sheet', 'reuse', L("Aquest full només està escrit d'una cara.", 'Esta hoja solo está escrita por una cara.', 'This sheet has writing on one side only.')),
      C('bike', 'repair', L('La bicicleta té una roda punxada.', 'La bicicleta tiene una rueda pinchada.', 'The bike has a flat tyre.')),
      C('bear', 'repair', L("A l'osset se li ha descosit un braç.", 'Al osito se le ha descosido un brazo.', "The teddy's arm has come unstitched.")),
      C('shards', 'recycle', L("La botella de vidre s'ha romput en mil trossos.", 'La botella de vidrio se ha roto en mil trozos.', 'The glass bottle has broken into a thousand pieces.')),
      C('cans', 'recycle', L('Aquestes llaunes buides estan ben aixafades.', 'Estas latas vacías están aplastadas.', 'These empty cans are squashed flat.')),
    ],
    // what the square can get: she chooses, there is no wrong one
    WISHES: {
      trees: L('Més arbres', 'Más árboles', 'More trees'),
      swings: L('Uns gronxadors', 'Unos columpios', 'Some swings'),
      bikes: L('Un aparcament de bicis', 'Un aparcamiento de bicis', 'A bike rack'),
      books: L('Una caseta de llibres', 'Una caseta de libros', 'A little book house'),
    },
  };
})();
