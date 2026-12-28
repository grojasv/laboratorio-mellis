// El cos humà: what the eight places inside na Bruna teach (texts, questions, facts). No drawing here: each place has its own file.
// Topics: the Balearic curriculum for 1st and 2nd (science CE 4 and its contents: senses, locomotor system, nutrients, daily meals, rest,
// screens, preventing illness and accidents at home, emotions). Checked with: AASM (9 to 12 hours of sleep at 6-12), AEP (screens before
// bed), EinaSalut CAIB (el plat saludable), Consells de salut CAIB (accidents at home). A resting heart of 70 to 110 beats a minute at 7.
// Everything the twins say is in SPOKEN (at the end), so it can be recorded; the rest is only read on the screen.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- What is read on the screen and said ----------
  const V = {
    hello: L('Hola! Som na Bruna. Pujau a la Bombolla i veniu a veure com funcion per dins!', '¡Hola! Soy Bruna. ¡Subid a la Burbuja y venid a ver cómo funciono por dentro!', "Hello! I'm Bruna. Hop into the Bubble and come and see how I work inside!"),
    where: L('On anam avui?', '¿Adónde vamos hoy?', 'Where shall we go today?'),
    mission: L('Ara na Bruna et necessita!', '¡Ahora Bruna te necesita!', 'Now Bruna needs you!'),
    all: L('Tot el cos de na Bruna funciona gràcies a tu!', '¡Todo el cuerpo de Bruna funciona gracias a ti!', "Bruna's whole body works, thanks to you!"),
  };

  // Only read on the screen (or by a screen reader), never said
  const UI = {
    title: L('Aprenem: el cos humà', 'Aprendemos: el cuerpo humano', "Let's learn: the human body"),
    next: L('Continua', 'Continuar', 'Next'), again: L('Una altra vegada', 'Otra vez', 'Again'), map: L('Torna a na Bruna', 'Volver a Bruna', 'Back to Bruna'), ok: L("D'acord", 'De acuerdo', 'OK'), example: L('Un exemple', 'Un ejemplo', 'An example'), listen: L('Escolta', 'Escuchar', 'Listen'),
    hic: L('Hic!', '¡Hip!', 'Hic!'), grr: L('Grrr!', '¡Grrr!', 'Grrr!'),
  };

  // ---------- 1. The senses ----------
  const SENSES = {
    sight: { color: '#3a86ff', name: L('Vista', 'Vista', 'Sight'), organ: L('els ulls', 'los ojos', 'the eyes'),
      fact: L('Amb els ulls veim colors, formes i coses que es mouen.', 'Con los ojos vemos colores, formas y cosas que se mueven.', 'With our eyes we see colours, shapes and things that move.'),
      said: L('Els ulls! Per veure empram la vista.', '¡Los ojos! Para ver usamos la vista.', 'The eyes! They give us our sense of sight.') },
    hearing: { color: '#9b5de5', name: L('Oïda', 'Oído', 'Hearing'), organ: L("l'orella", 'la oreja', 'the ear'),
      fact: L('Amb les orelles sentim sons: música, veus, renous...', 'Con las orejas oímos sonidos: música, voces, ruidos...', 'With our ears we hear sounds: music, voices, noises...'),
      said: L("Les orelles! Per sentir empram l'oïda.", '¡Las orejas! Para oír usamos el oído.', 'The ears! They give us our sense of hearing.') },
    smell: { color: '#ff6fb5', name: L('Olfacte', 'Olfato', 'Smell'), organ: L('el nas', 'la nariz', 'the nose'),
      fact: L('Amb el nas notam les olors: bones... i pudents!', 'Con la nariz notamos los olores: buenos... ¡y apestosos!', 'With our nose we smell things: nice ones... and stinky ones!'),
      said: L("El nas! Per olorar empram l'olfacte.", '¡La nariz! Para oler usamos el olfato.', 'The nose! It gives us our sense of smell.') },
    taste: { color: '#ff9f1c', name: L('Gust', 'Gusto', 'Taste'), organ: L('la llengua', 'la lengua', 'the tongue'),
      fact: L('Amb la llengua notam si el menjar és dolç, salat, àcid o amarg.', 'Con la lengua notamos si la comida es dulce, salada, ácida o amarga.', 'With our tongue we can tell if food is sweet, salty, sour or bitter.'),
      said: L('La llengua! Per tastar empram el gust.', '¡La lengua! Para saborear usamos el gusto.', 'The tongue! It gives us our sense of taste.') },
    touch: { color: '#2ec4b6', name: L('Tacte', 'Tacto', 'Touch'), organ: L('la mà', 'la mano', 'the hand'),
      fact: L('Amb la pell notam si una cosa és freda, calenta, suau... o si punxa!', 'Con la piel notamos si algo está frío, caliente, suave... ¡o si pincha!', 'With our skin we feel if something is cold, hot, soft... or prickly!'),
      said: L('La pell! Per tocar empram el tacte.', '¡La piel! Para tocar usamos el tacto.', 'The skin! It gives us our sense of touch.') },
  };
  // What na Bruna wants to know, and the one sense that tells her. pic: what stands in front of her (before → after).
  const Q = (id, v, before, after, ca, es, en) => ({ id, v, before, after, ask: L(ca, es, en) });
  const WONDERS = [
    Q('balloon', 'sight', 'grey:🎈', '🎈', 'Quin color té el globus?', '¿De qué color es el globo?', 'What colour is the balloon?'),
    Q('stars', 'sight', 'night:', '✨', 'Quantes estrelles hi ha al cel?', '¿Cuántas estrellas hay en el cielo?', 'How many stars are there in the sky?'),
    Q('letter', 'sight', 'blur:✉️', '💌', 'Què diu la carta?', '¿Qué dice la carta?', 'What does the letter say?'),
    Q('singer', 'hearing', 'door:', '🎤', 'Algú canta darrere la porta. Qui és?', 'Alguien canta detrás de la puerta. ¿Quién es?', 'Someone is singing behind the door. Who is it?'),
    Q('cat', 'hearing', 'night:', '🐈', "És fosc i no es veu res. On miola el moix?", 'Está oscuro y no se ve nada. ¿Dónde maúlla el gato?', "It's dark and she can't see. Where is the cat miaowing?"),
    Q('phone', 'hearing', 'bag:', '📱', 'El telèfon és dins una de les bosses. En quina sona?', 'El teléfono está dentro de una de las bolsas. ¿En cuál suena?', 'The phone is inside one of the bags. Which one is ringing?'),
    Q('cake', 'smell', 'wall:', '🎂', 'Passa pel carrer. Com sap que la veïnada fa un pastís?', 'Pasa por la calle. ¿Cómo sabe que la vecina hace un pastel?', 'She\'s walking by. How does she know the neighbour is baking a cake?'),
    Q('sock', 'smell', '🧦', '🧦', 'Els dos mitjons semblen iguals. Quin fa pudor?', 'Los dos calcetines parecen iguales. ¿Cuál huele mal?', 'The two socks look the same. Which one is stinky?'),
    Q('rose', 'smell', '🌹', '🌹', 'Aquesta rosa té perfum?', '¿Esta rosa tiene perfume?', 'Does this rose have a scent?'),
    Q('soup', 'taste', '🍲', '🧂', 'La sopa ja té prou sal?', '¿La sopa ya tiene bastante sal?', 'Is there enough salt in the soup?'),
    Q('lemonade', 'taste', '🍋', '🍯', 'La llimonada és massa àcida?', '¿La limonada está demasiado ácida?', 'Is the lemonade too sour?'),
    Q('icecream', 'taste', '🍦', '🍦', "El gelat és dolç o salat?", '¿El helado es dulce o salado?', 'Is the ice cream sweet or salty?'),
    Q('bath', 'touch', '🛁', '🛁', "L'aigua del bany és freda o calenta?", '¿El agua del baño está fría o caliente?', 'Is the bath water cold or hot?'),
    Q('pillow', 'touch', '🛏️', '🛏️', 'El coixí és blan o dur?', '¿La almohada es blanda o dura?', 'Is the pillow soft or hard?'),
    Q('jumper', 'touch', '🧶', '🧶', 'Aquest jersei pica?', '¿Este jersey pica?', 'Is this jumper itchy?'),
  ];
  // The mystery box: three clues (hand, ear, nose) single out one thing. Every thing has its own three.
  const CLUES = {
    touch: { soft: L('És una cosa suau.', 'Es una cosa suave.', 'It feels soft.'), hard: L('És una cosa dura.', 'Es una cosa dura.', 'It feels hard.'), sharp: L('És una cosa que punxa.', 'Es una cosa que pincha.', 'It feels prickly.') },
    hearing: { loud: L('Quan la sacseja, sona.', 'Cuando la agita, suena.', 'It rings when she shakes it.'), quiet: L('Quan la sacseja, no sona.', 'Cuando la agita, no suena.', 'It makes no sound when she shakes it.') },
    smell: { nice: L('Fa bona olor.', 'Huele bien.', 'It smells nice.'), bad: L('Fa pudor.', 'Huele mal.', 'It smells bad.'), none: L('No fa olor.', 'No huele a nada.', 'It has no smell.') },
  };
  const CLUE_PIC = { soft: '🪶', hard: '🧱', sharp: '📌', loud: '🔊', quiet: '🔇', nice: '🌸', bad: '🤢', none: '⭕' };
  const BOX = [
    { id: 'teddy', e: '🧸', touch: 'soft', hearing: 'quiet', smell: 'none' }, { id: 'bell', e: '🔔', touch: 'hard', hearing: 'loud', smell: 'none' },
    { id: 'rose', e: '🌹', touch: 'sharp', hearing: 'quiet', smell: 'nice' }, { id: 'cactus', e: '🌵', touch: 'sharp', hearing: 'quiet', smell: 'none' },
    { id: 'soap', e: '🧼', touch: 'hard', hearing: 'quiet', smell: 'nice' }, { id: 'sock', e: '🧦', touch: 'soft', hearing: 'quiet', smell: 'bad' },
    { id: 'stone', e: '🪨', touch: 'hard', hearing: 'quiet', smell: 'none' }, { id: 'cheese', e: '🧀', touch: 'hard', hearing: 'quiet', smell: 'bad' },
    { id: 'bread', e: '🥐', touch: 'soft', hearing: 'quiet', smell: 'nice' },
  ];
  const S1 = {
    explore: L('El món de na Bruna és gris i callat. Toca els cinc sentits i desperta-los!', 'El mundo de Bruna es gris y callado. ¡Toca los cinco sentidos y despiértalos!', "Bruna's world is grey and silent. Tap the five senses and wake them up!"),
    how: L('Com ho pot saber?', '¿Cómo puede saberlo?', 'How can she find out?'),
    box: L('Na Bruna du els ulls tapats. Toca la mà, l\'orella i el nas: et donaran pistes.', 'Bruna lleva los ojos tapados. Toca la mano, la oreja y la nariz: te darán pistas.', 'Bruna has a blindfold on. Tap the hand, the ear and the nose: they\'ll give you clues.'),
    what: L('Què hi ha dins la capsa?', '¿Qué hay dentro de la caja?', 'What\'s in the box?'),
    wow: L('Els cinc sentits alhora: així coneixem el món!', 'Los cinco sentidos a la vez: ¡así conocemos el mundo!', 'All five senses at once: that\'s how we get to know the world!'),
  };
  // The first round (?go=1): na Bruna is asleep and something rattles in a pot. Sense by sense she finds out what it is, and eats it all.
  // order: the two senses that work while she sleeps; found: what each sense tells her, only read
  const FIRST = {
    asleep: { hearing: L("Na Bruna dorm. Toca-li l'orella!", 'Bruna duerme. ¡Tócale la oreja!', 'Bruna is asleep. Tap her ear!'), smell: L('Na Bruna dorm. Toca-li el nas!', 'Bruna duerme. ¡Tócale la nariz!', 'Bruna is asleep. Tap her nose!') },
    ask: { hearing: L("Quin renou fa l'olla?", '¿Qué ruido hace la olla?', 'What noise is the pot making?'), smell: L('Fa bona olor?', '¿Huele bien?', 'Does it smell nice?'), sight: L("De quin color és l'olla?", '¿De qué color es la olla?', 'What colour is the pot?') },
    dishes: [
      { id: 'popcorn', color: '#e5383b', order: ['hearing', 'smell'],
        ask: { touch: L('Crispetes! Són blanes o dures?', '¡Palomitas! ¿Son blandas o duras?', 'Popcorn! Is it soft or hard?'), taste: L('Són dolces o salades?', '¿Son dulces o saladas?', 'Is it sweet or salty?') },
        found: { hearing: L('Pop!', '¡Pop!', 'Pop!'), sight: L('Vermella!', '¡Roja!', 'Red!'), touch: L('Blanes!', '¡Blandas!', 'Soft!'), taste: L('Salades!', '¡Saladas!', 'Salty!') } },
      { id: 'doughnuts', color: '#3a86ff', order: ['smell', 'hearing'],
        ask: { touch: L('Bunyols! Són blans o durs?', '¡Buñuelos! ¿Son blandos o duros?', 'Doughnuts! Are they soft or hard?'), taste: L('Són dolços o salats?', '¿Son dulces o salados?', 'Are they sweet or salty?') },
        found: { hearing: L('Xxxt!', '¡Chsss!', 'Sizzle!'), sight: L('Blava!', '¡Azul!', 'Blue!'), touch: L('Blans!', '¡Blandos!', 'Soft!'), taste: L('Dolços!', '¡Dulces!', 'Sweet!') } },
    ],
    mmm: L('Mmm!', '¡Mmm!', 'Mmm!'),
    out: L('Qui ha botat de dins na Bruna? És per a tu!', '¿Quién ha saltado de dentro de Bruna? ¡Es para ti!', "Who jumped out of Bruna? It's for you!"),
  };

  // ---------- 2. Bones, muscles and orders ----------
  const BONES = {
    skull: { name: L('crani', 'cráneo', 'skull'), fact: L('El crani protegeix el cervell.', 'El cráneo protege el cerebro.', 'The skull protects the brain.') },
    ribs: { name: L('costelles', 'costillas', 'ribs'), fact: L('Les costelles protegeixen el cor i els pulmons.', 'Las costillas protegen el corazón y los pulmones.', 'The ribs protect the heart and the lungs.') },
    spine: { name: L('columna', 'columna', 'spine'), fact: L("La columna ens aguanta l'esquena dreta.", 'La columna nos mantiene la espalda recta.', 'The spine holds our back up straight.') },
    pelvis: { name: L('pelvis', 'pelvis', 'pelvis'), fact: L('La pelvis uneix la columna amb les cames.', 'La pelvis une la columna con las piernas.', 'The pelvis joins the spine to the legs.') },
    femur: { name: L('fèmur', 'fémur', 'thigh bone'), fact: L("El fèmur, dins la cuixa, és l'os més llarg del cos.", 'El fémur, dentro del muslo, es el hueso más largo del cuerpo.', 'The thigh bone is the longest bone in the body.') },
    hand: { name: L('ossos de la mà', 'huesos de la mano', 'hand bones'), fact: L('A cada mà hi ha vint-i-set ossos petits.', 'En cada mano hay veintisiete huesos pequeños.', 'There are twenty-seven little bones in each hand.') },
    foot: { name: L('ossos del peu', 'huesos del pie', 'foot bones'), fact: L('Els ossos dels peus ens aguanten drets.', 'Los huesos de los pies nos sostienen de pie.', 'The bones in our feet hold us up.') },
  };
  const TOUCH = { spine: ['ribs', 'pelvis'], femur: ['pelvis', 'spine'] }; // too near one another to be two gaps at once
  const JOINTS = {
    neck: { name: L('el coll', 'el cuello', 'the neck'), stuck: L('Vol mirar cap al cel, però el cap no es mou.', 'Quiere mirar al cielo, pero la cabeza no se mueve.', 'She wants to look up at the sky, but her head won\'t move.') },
    shoulder: { name: L("l'espatlla", 'el hombro', 'the shoulder'), stuck: L('Vol aixecar tot el braç, però el braç no se separa del cos.', 'Quiere levantar todo el brazo, pero el brazo no se separa del cuerpo.', 'She wants to lift her whole arm, but her arm won\'t leave her side.') },
    elbow: { name: L('el colze', 'el codo', 'the elbow'), stuck: L('Vol menjar, però el braç no es doblega pel mig.', 'Quiere comer, pero el brazo no se dobla por la mitad.', 'She wants to eat, but her arm won\'t bend in the middle.') },
    wrist: { name: L('el canell', 'la muñeca', 'the wrist'), stuck: L('Vol dir adeu, però la mà no gira.', 'Quiere decir adiós, pero la mano no gira.', 'She wants to wave, but her hand won\'t turn.') },
    hip: { name: L('el maluc', 'la cadera', 'the hip'), stuck: L('Vol aixecar tota la cama, però no puja.', 'Quiere levantar toda la pierna, pero no sube.', 'She wants to lift her whole leg, but it won\'t go up.') },
    knee: { name: L('el genoll', 'la rodilla', 'the knee'), stuck: L('Vol córrer, però la cama no es doblega pel mig.', 'Quiere correr, pero la pierna no se dobla por la mitad.', 'She wants to run, but her leg won\'t bend in the middle.') },
    ankle: { name: L('el turmell', 'el tobillo', 'the ankle'), stuck: L('Vol posar-se de puntetes, però el peu no es mou.', 'Quiere ponerse de puntillas, pero el pie no se mueve.', 'She wants to stand on tiptoe, but her foot won\'t move.') },
  };
  // A message travels: a sense notices, the brain decides, muscles move.
  const NODES = {
    eyes: { e: '👀', name: L('ulls', 'ojos', 'eyes') }, ears: { e: '👂', name: L('orelles', 'orejas', 'ears') }, nose: { e: '👃', name: L('nas', 'nariz', 'nose') },
    brain: { e: '🧠', name: L('cervell', 'cerebro', 'brain') }, arms: { e: '💪', name: L('braços', 'brazos', 'arms') }, legs: { e: '🦵', name: L('cames', 'piernas', 'legs') },
  };
  const ORDERS = [
    { id: 'ball', e: '⚽', path: ['eyes', 'brain', 'arms'], move: 'catch', ask: L('Veu venir una pilota i l\'atrapa amb les mans.', 'Ve venir una pelota y la atrapa con las manos.', 'She sees a ball coming and catches it with her hands.') },
    { id: 'music', e: '🎵', path: ['ears', 'brain', 'legs'], move: 'dance', ask: L('Sent música i mou els peus.', 'Oye música y mueve los pies.', 'She hears music and moves her feet.') },
    { id: 'bakery', e: '🥖', path: ['nose', 'brain', 'legs'], move: 'walk', ask: L('Olora pa calent i camina cap al forn.', 'Huele pan caliente y camina hacia la panadería.', 'She smells warm bread and walks to the bakery.') },
    { id: 'friend', e: '👋', path: ['eyes', 'brain', 'arms'], move: 'wave', ask: L('Veu una amiga i la saluda amb la mà.', 'Ve a una amiga y la saluda con la mano.', 'She sees a friend and waves to her.') },
    { id: 'bell', e: '🔔', path: ['ears', 'brain', 'legs'], move: 'run', ask: L('Sent la campana i corr cap a la fila.', 'Oye la campana y corre hacia la fila.', 'She hears the bell and runs to line up.') },
    { id: 'clap', e: '👏', path: ['ears', 'brain', 'arms'], move: 'cheer', ask: L('Sent una cançó i pica de mans.', 'Oye una canción y da palmas.', 'She hears a song and claps her hands.') },
  ];
  const S2 = {
    explore: L("Aquí hi ha l'esquelet de na Bruna. Toca els ossos i estira-li les mans i els peus!", 'Aquí está el esqueleto de Bruna. ¡Toca los huesos y tira de sus manos y sus pies!', "This is Bruna's skeleton. Tap the bones and pull her hands and feet!"),
    bones: L('Els ossos formen l\'esquelet: ens aguanten i protegeixen el cos. En tenim més de 200!', 'Los huesos forman el esqueleto: nos sostienen y protegen el cuerpo. ¡Tenemos más de doscientos!', 'Bones make up the skeleton: they hold us up and protect the body. We have more than two hundred!'),
    muscles: L('Els músculs estiren els ossos i ens fan moure. El cor també és un múscul!', 'Los músculos tiran de los huesos y hacen que nos movamos. ¡El corazón también es un músculo!', 'Muscles pull the bones and make us move. The heart is a muscle too!'),
    missing: L('Falten ossos! Arrossega cada un al seu lloc.', '¡Faltan huesos! Arrastra cada uno a su sitio.', 'Some bones are missing! Drag each one to its place.'),
    joint: L("Posa oli a l'articulació encallada!", '¡Pon aceite en la articulación atascada!', 'Put oil on the joint that\'s stuck!'),
    path: L('Per on va el missatge? Passa-hi el dit, lloc per lloc!', '¿Por dónde va el mensaje? ¡Pasa el dedo, sitio por sitio!', 'Where does the message go? Slide your finger from place to place!'),
    chain: L('Els sentits avisen, el cervell decideix i els músculs es mouen.', 'Los sentidos avisan, el cerebro decide y los músculos se mueven.', 'The senses notice, the brain decides and the muscles move.'),
    wow: L('Ossos, articulacions i músculs: a ballar!', 'Huesos, articulaciones y músculos: ¡a bailar!', "Bones, joints and muscles: let's dance!"),
  };

  // ---------- 3. Heart and lungs ----------
  // The heart she beats with her finger, in milliseconds from one beat to the next: what is good for each pace (wide on purpose), and how it
  // goes on by itself once it has learnt it
  const PACES = { slow: { from: 700, to: 2600, ms: 1100 }, mid: { from: 380, to: 1000, ms: 680 }, fast: { from: 0, to: 500, ms: 380 } };
  const DOING = [
    { id: 'sleep', pace: 'slow', move: 'sleep', ask: L('Na Bruna dorm.', 'Bruna duerme.', 'Bruna is asleep.') },
    { id: 'nap', pace: 'slow', move: 'sleep', ask: L('Na Bruna fa la sesta.', 'Bruna se echa la siesta.', 'Bruna is having a nap.') },
    { id: 'stairs', pace: 'mid', move: 'climb', ask: L('Na Bruna puja l\'escala, xino-xano.', 'Bruna sube la escalera, pasito a pasito.', 'Bruna is climbing the stairs, taking her time.') },
    { id: 'walk', pace: 'mid', move: 'walk', ask: L('Na Bruna passeja.', 'Bruna pasea.', 'Bruna is going for a walk.') },
    { id: 'bus', pace: 'fast', move: 'run', ask: L("Na Bruna corr darrere l'autobús!", '¡Bruna corre detrás del autobús!', 'Bruna is running after the bus!') },
    { id: 'rope', pace: 'fast', move: 'jump', ask: L('Na Bruna bota i bota sense aturar-se.', 'Bruna salta y salta sin parar.', 'Bruna is jumping up and down without stopping.') },
  ];
  const JOBS = [
    { id: 'heart', ask: L('Empeny la sang per tot el cos. Qui és?', 'Empuja la sangre por todo el cuerpo. ¿Quién es?', 'It pushes the blood all around the body. What is it?') },
    { id: 'lungs', ask: L("S'omplen d'aire i es buiden. Qui són?", 'Se llenan de aire y se vacían. ¿Quiénes son?', 'They fill with air and empty again. What are they?') },
    { id: 'blood', ask: L("Duu l'oxigen de viatge per tot el cos. Qui és?", 'Lleva el oxígeno de viaje por todo el cuerpo. ¿Quién es?', 'It carries the oxygen all around the body. What is it?') },
    { id: 'windpipe', ask: L("És un tub i l'aire hi passa per anar als pulmons. Qui és?", 'Es un tubo y el aire pasa por él para ir a los pulmones. ¿Quién es?', 'It\'s a tube, and air goes down it to the lungs. What is it?') },
    { id: 'ribs', ask: L('Són ossos i fan de gàbia per protegir-nos el pit. Qui són?', 'Son huesos y hacen de jaula para proteger el pecho. ¿Quiénes son?', 'They\'re bones, and they make a cage to protect the chest. What are they?') },
  ];
  const CHEST = {
    heart: { name: L('el cor', 'el corazón', 'the heart'), fact: L('El cor empeny la sang per tot el cos, de dia i de nit.', 'El corazón empuja la sangre por todo el cuerpo, de día y de noche.', 'The heart pushes the blood all around the body, day and night.') },
    lungs: { name: L('els pulmons', 'los pulmones', 'the lungs'), fact: L("Els pulmons agafen l'oxigen de l'aire.", 'Los pulmones cogen el oxígeno del aire.', 'The lungs take oxygen from the air.') },
    blood: { name: L('la sang', 'la sangre', 'the blood'), fact: L("La sang duu l'oxigen i l'aliment a cada racó.", 'La sangre lleva el oxígeno y el alimento a cada rincón.', 'Blood takes oxygen and food to every corner.') },
    windpipe: { name: L('la tràquea', 'la tráquea', 'the windpipe') },
    ribs: { name: L('les costelles', 'las costillas', 'the ribs') },
  };
  const S3 = {
    explore: L('Som dins el pit! Toca el cor, toca la sang i mantén el dit damunt un pulmó.', '¡Estamos dentro del pecho! Toca el corazón, toca la sangre y mantén el dedo sobre un pulmón.', 'We\'re inside the chest! Tap the heart, tap the blood and hold your finger on a lung.'),
    pace: L('Toca el cor al ritme que necessita!', '¡Toca el corazón al ritmo que necesita!', 'Tap the heart at the pace she needs!'),
    learnt: L('El cor ja ho sap fer tot sol!', '¡El corazón ya sabe hacerlo solo!', 'Now the heart can do it by itself!'),
    oxygen: L("Els pulmons han agafat oxigen. Qui el duu per tot el cos? Arrossega-l'hi!", 'Los pulmones han cogido oxígeno. ¿Quién lo lleva por todo el cuerpo? ¡Arrástralo hasta allí!', 'The lungs have taken in oxygen. Who carries it all around the body? Drag it there!'),
    blow: L('Umple els pulmons d\'aire: mantén el dit... i amolla!', 'Llena los pulmones de aire: mantén el dedo... ¡y suelta!', 'Fill the lungs with air: hold your finger down... and let go!'),
    wow: L("El cor i els pulmons fan feina junts. Quina bufada!", 'El corazón y los pulmones trabajan juntos. ¡Qué soplido!', 'The heart and the lungs work together. What a puff!'),
  };

  // ---------- 4. The journey of the food ----------
  const GUT = [
    { id: 'mouth', name: L('la boca', 'la boca', 'the mouth'), act: 'chew', guide: L('Les dents tallen i trituren el menjar. Toca-les!', 'Los dientes cortan y trituran la comida. ¡Tócalos!', 'The teeth cut and crush the food. Tap them!') },
    { id: 'pipe', name: L("l'esòfag", 'el esófago', 'the food pipe'), act: 'push', guide: L("L'esòfag l'empeny cap avall. Ajuda'l amb el dit!", 'El esófago la empuja hacia abajo. ¡Ayúdalo con el dedo!', 'The food pipe pushes it down. Help it with your finger!') },
    { id: 'stomach', name: L("l'estómac", 'el estómago', 'the stomach'), act: 'mix', guide: L("L'estómac ho remena tot amb els seus sucs. Fes voltes amb el dit!", 'El estómago lo remueve todo con sus jugos. ¡Da vueltas con el dedo!', 'The stomach stirs it all with its juices. Go round and round with your finger!') },
    { id: 'small', name: L("l'intestí prim", 'el intestino delgado', 'the small intestine'), act: 'absorb', guide: L("Des de l'intestí prim, el que és bo per al cos passa a la sang. Toca-ho!", 'Desde el intestino delgado, lo que es bueno para el cuerpo pasa a la sangre. ¡Tócalo!', 'In the small intestine, the good things in food pass into the blood. Tap it!') },
    { id: 'large', name: L("l'intestí gros", 'el intestino grueso', 'the large intestine'), act: 'water', guide: L("L'intestí gros recull l'aigua. El que sobra es torna caca!", 'El intestino grueso recoge el agua. ¡Lo que sobra se convierte en caca!', 'The large intestine takes out the water. What\'s left over turns into poo!') },
  ];
  const SNACKS = [
    { id: 'apple', e: '🍎', ask: L('Na Bruna menja una poma. Guia-la pel camí que fa dins el cos!', 'Bruna come una manzana. ¡Guíala por el camino que recorre dentro del cuerpo!', 'Bruna is eating an apple. Guide it on its way through the body!') },
    { id: 'melon', e: '🍉', ask: L('Na Bruna menja síndria. Guia-la pel camí que fa dins el cos!', 'Bruna come sandía. ¡Guíala por el camino que recorre dentro del cuerpo!', 'Bruna is eating watermelon. Guide it on its way through the body!') },
    { id: 'pasta', e: '🍝', ask: L('Na Bruna menja pasta. Guia-la pel camí que fa dins el cos!', 'Bruna come pasta. ¡Guíala por el camino que recorre dentro del cuerpo!', 'Bruna is eating pasta. Guide it on its way through the body!') },
    { id: 'cheese', e: '🧀', ask: L('Na Bruna menja formatge. Guia\'l pel camí que fa dins el cos!', 'Bruna come queso. ¡Guíalo por el camino que recorre dentro del cuerpo!', 'Bruna is eating cheese. Guide it on its way through the body!') },
  ];
  // Where food never goes: the slips children make (the lungs, the heart).
  const NOT_GUT = ['lungs', 'heart'];
  const S4 = {
    explore: L('Pa amb oli! Seguim-lo amb la Bombolla fins al final del camí.', '¡Pan con aceite! Lo seguimos con la Burbuja hasta el final del camino.', "Bread with olive oil! Let's follow it in the Bubble to the end of its journey."),
    does: L('Quina feina es fa aquí? Fes-la amb el dit!', '¿Qué trabajo se hace aquí? ¡Hazlo con el dedo!', 'What\'s the job here? Do it with your finger!'),
    wow: L("El que és bo ja corr per la sang. I la caca, al vàter!", 'Lo que es bueno ya corre por la sangre. Y la caca, ¡al váter!', 'The good things are already racing through the blood. And the poo goes down the loo!'),
  };

  // ---------- 5. The kitchen of the body: nutrients and a day's meals ----------
  const MACHINES = {
    engine: { name: L('Motor', 'Motor', 'Engine'), color: '#ff9f1c',
      fact: L("El pa, la pasta, l'arròs i les patates tenen hidrats de carboni: ens donen energia.", 'El pan, la pasta, el arroz y las patatas tienen hidratos de carbono: nos dan energía.', 'Bread, pasta, rice and potatoes have carbohydrates: they give us energy.') },
    crane: { name: L('Grua', 'Grúa', 'Crane'), color: '#e5383b',
      fact: L('La carn, el peix, els ous i els llegums tenen proteïnes: ens ajuden a créixer i a fer músculs.', 'La carne, el pescado, los huevos y las legumbres tienen proteínas: nos ayudan a crecer y a hacer músculos.', 'Meat, fish, eggs and beans have protein: they help us grow and build muscles.') },
    shield: { name: L('Escut', 'Escudo', 'Shield'), color: '#3fb36b',
      fact: L("La fruita i la verdura ens donen vitamines. N'hem de menjar molta cada dia!", 'La fruta y la verdura nos dan vitaminas. ¡Tenemos que comer mucha cada día!', 'Fruit and vegetables give us vitamins. We should eat lots every day!') },
    water: { name: L('Aigua', 'Agua', 'Water'), color: '#5bc0eb',
      fact: L("Beure aigua és molt important: el nostre cos és ple d'aigua!", 'Beber agua es muy importante: ¡nuestro cuerpo está lleno de agua!', 'Drinking water is very important: our body is full of water!') },
  };
  // g: engine (cereals and potatoes) · crane (protein) · shield (fruit and vegetables) · water · fun (now and then)
  const F = (id, e, g, ca, es, en) => ({ id, e, g, name: L(ca, es, en) });
  const FOODS = [
    F('loaf', '🍞', 'engine', 'pa', 'pan', 'bread'), F('pasta', '🍝', 'engine', 'pasta', 'pasta', 'pasta'), F('rice', '🍚', 'engine', 'arròs', 'arroz', 'rice'), F('potato', '🥔', 'engine', 'patata', 'patata', 'potato'),
    F('chicken', '🍗', 'crane', 'pollastre', 'pollo', 'chicken'), F('egg', '🥚', 'crane', 'ou', 'huevo', 'egg'), F('fish', '🐟', 'crane', 'peix', 'pescado', 'fish'),
    F('broccoli', '🥦', 'shield', 'bròquil', 'brócoli', 'broccoli'), F('carrot', '🥕', 'shield', 'pastanaga', 'zanahoria', 'carrot'), F('tomato', '🍅', 'shield', 'tomàtiga', 'tomate', 'tomato'), F('salad', '🥬', 'shield', 'lletuga', 'lechuga', 'lettuce'),
    F('apple', '🍎', 'shield', 'poma', 'manzana', 'apple'), F('banana', '🍌', 'shield', 'plàtan', 'plátano', 'banana'), F('orange', '🍊', 'shield', 'taronja', 'naranja', 'orange'),
    F('water', '💧', 'water', 'aigua', 'agua', 'water'),
    F('lollipop', '🍭', 'fun', 'piruleta', 'piruleta', 'lollipop'), F('donut', '🍩', 'fun', 'dònut', 'dónut', 'doughnut'), F('soda', '🥤', 'fun', 'refresc', 'refresco', 'fizzy drink'), F('candy', '🍬', 'fun', 'caramel', 'caramelo', 'sweet'), F('cake', '🎂', 'fun', 'pastís', 'tarta', 'cake'),
  ];
  // The plate: half fruit and vegetables, a quarter cereals or potato, a quarter protein, and water.
  const MEALS = [
    { id: 'lunch', e: '☀️', ask: L('És hora de dinar.', 'Es hora de comer.', "It's lunchtime.") },
    { id: 'dinner', e: '🌙', ask: L('És hora de sopar.', 'Es hora de cenar.', "It's dinner time.") },
  ];
  const S5 = {
    explore: L('Dins el cos hi ha tres màquines. Dona menjar a na Bruna i mira quina es posa en marxa!', 'Dentro del cuerpo hay tres máquinas. ¡Da de comer a Bruna y mira cuál se pone en marcha!', 'There are three machines inside the body. Feed Bruna and see which one starts up!'),
    plate: L('Mig plat de fruita i verdura, un quart de pa, pasta o arròs, i un quart de peix, ous, carn o llegums.', 'Medio plato de fruta y verdura, un cuarto de pan, pasta o arroz, y un cuarto de pescado, huevos, carne o legumbres.', 'Half a plate of fruit and vegetables, a quarter of bread, pasta or rice, and a quarter of fish, eggs, meat or beans.'),
    feed: L("Les màquines s'han aturat! Posa a cada una el menjar que la fa anar.", '¡Las máquinas se han parado! Pon en cada una la comida que la hace funcionar.', 'The machines have stopped! Give each one the food that makes it go.'),
    fill: L('Posa cada menjar a la part del plat que li toca!', '¡Pon cada comida en la parte del plato que le toca!', 'Put each food in its own part of the plate!'),
    drink: L('Quina beguda és per a cada dia? Dona-li!', '¿Qué bebida es para cada día? ¡Dásela!', 'Which drink is for every day? Give it to her!'),
    enjoy: L('I avui és festa: també hi ha pastís! El menjam de tant en tant, ben a gust. Bon profit!', 'Y hoy es fiesta: ¡también hay tarta! La comemos de vez en cuando, muy a gusto. ¡Buen provecho!', "And today there's a party, so there's cake too! We have it now and then, and we enjoy it. Yum!"),
    wow: L('Amb menjar de tota casta, totes les màquines fan feina!', 'Con comida de todo tipo, ¡todas las máquinas trabajan!', 'With all kinds of food, all the machines are working!'),
  };

  // ---------- 6. The shield: germs and a safe home ----------
  const C = (id, e, ca, es, en) => ({ id, e, name: L(ca, es, en) });
  const GERMS = [ // three things she does with her own hands
    { id: 'cough', ask: L('Li ve tos! Mou-li el braç perquè els microbis no volin.', '¡Va a toser! Muévele el brazo para que los microbios no vuelen.', 'She\'s about to cough! Move her arm so the germs don\'t fly about.') },
    { id: 'knee', ask: L("S'ha fet un tallet al genoll. Cura'l tu, pas a pas!", 'Se ha hecho un cortecito en la rodilla. ¡Cúralo tú, paso a paso!', 'She has a little cut on her knee. Look after it, step by step!') },
    { id: 'tissue', ask: L("S'ha mocat. On va el mocador de paper?", 'Se ha sonado. ¿Adónde va el pañuelo de papel?', 'She has blown her nose. Where does the tissue go?') },
  ];
  // Each room has one danger among six things; n'Osset, the cloth bear, shows what happens, and she puts it right with her finger.
  const ROOMS = [
    { id: 'kitchen', danger: 'pan', things: ['pan', 'fridge', 'fruit', 'plant', 'clock', 'chair'], ask: L('Cerca el perill de la cuina!', '¡Busca el peligro de la cocina!', 'Find the danger in the kitchen!'),
      fix: L('El mànec de la paella surt cap a fora. Gira\'l cap a dins!', 'El mango de la sartén asoma hacia fuera. ¡Gíralo hacia dentro!', 'The pan handle is sticking out. Turn it inwards!'), },
    { id: 'bath', danger: 'puddle', things: ['puddle', 'bathtub', 'towel', 'mirror', 'duck', 'mat'], ask: L('Cerca el perill del bany!', '¡Busca el peligro del baño!', 'Find the danger in the bathroom!'),
      fix: L('En terra hi ha aigua i es pot patinar. Eixuga-la!', 'Hay agua en el suelo y se puede resbalar. ¡Sécala!', 'There\'s water on the floor and someone could slip. Mop it up!'), },
    { id: 'stairs', danger: 'toys', things: ['toys', 'rail', 'picture', 'lamp', 'window', 'cat'], ask: L("Cerca el perill de l'escala!", '¡Busca el peligro de la escalera!', 'Find the danger on the stairs!'),
      fix: L('Hi ha un patinet a un escaló. Guarda\'l al seu lloc!', 'Hay un patinete en un escalón. ¡Guárdalo en su sitio!', 'There\'s a scooter on a step. Put it back where it belongs!'), },
    { id: 'laundry', danger: 'bleach', things: ['bleach', 'washer', 'basket', 'shirt', 'broom', 'sun'], ask: L('Cerca el perill de la bugaderia!', '¡Busca el peligro del lavadero!', 'Find the danger in the laundry room!'),
      fix: L('Hi ha una botella de lleixiu en terra, i és verí. No la toquis: avisa un adult!', 'Hay una botella de lejía en el suelo, y es veneno. No la toques: ¡avisa a un adulto!', "There's a bottle of bleach on the floor, and it's poison. Don't touch it: call a grown-up!"), },
    { id: 'bedroom', danger: 'stool', things: ['stool', 'bed', 'lamp', 'books', 'teddy', 'rug'], ask: L('Cerca el perill de l\'habitació!', '¡Busca el peligro de la habitación!', 'Find the danger in the bedroom!'),
      fix: L("Hi ha una cadira davall la finestra oberta. Allunya-la!", 'Hay una silla debajo de la ventana abierta. ¡Aléjala!', 'There\'s a chair under the open window. Move it away!'), },
  ];
  const S6 = {
    explore: L("Els microbis són tan petits que no es veuen. Avui la Bombolla els fa grossos. Fora microbis!", 'Los microbios son tan pequeños que no se ven. Hoy la Burbuja los hace grandes. ¡Fuera microbios!', "Germs are so tiny that we can't see them. Today the Bubble makes them big. Germs, go away!"),
    wash: [
      L("Primer, l'aigua!", '¡Primero, el agua!', 'First, the water!'), L('Ara, el sabó!', '¡Ahora, el jabón!', 'Now, the soap!'),
      L('Frega molt bé per tot, també entre els dits!', '¡Frota muy bien por todas partes, también entre los dedos!', 'Scrub well all over, between the fingers too!'),
      L('Esbandeix-les!', '¡Acláralas!', 'Rinse!'), L("I eixuga-les!", '¡Y sécalas!', 'And dry!'),
    ],
    bye: L('Mans netes! Els microbis ja són de viatge.', '¡Manos limpias! Los microbios ya van de viaje.', 'Clean hands! The germs are off on a trip.'),
    number: L("El número d'emergències és l'u, u, dos. Recorda'l!", 'El número de emergencias es el uno, uno, dos. ¡Recuérdalo!', 'The emergency number is one, one, two. Remember it!'),
    call: L('Algú s\'ha fet molt de mal i no hi ha cap adult. Marca el número d\'emergències!', 'Alguien se ha hecho mucho daño y no hay ningún adulto. ¡Marca el número de emergencias!', 'Someone is badly hurt and there\'s no grown-up around. Dial the emergency number!'),
    called: L('Molt bé! Diem què ha passat i on som.', '¡Muy bien! Decimos qué ha pasado y dónde estamos.', 'Well done! We say what\'s happened and where we are.'),
    wow: L('Mans netes i casa segura: quin escut!', 'Manos limpias y casa segura: ¡qué escudo!', 'Clean hands and a safe home: what a shield!'),
  };

  // ---------- 7. The night: what the body asks for, rest and screens ----------
  const NEEDS = ['sleep', 'drink', 'eat', 'move', 'eyes', 'warm']; // six things in her room, one for each need
  const SIGNS = [
    { id: 'sleep', not: ['eyes'], ask: L('Fa badalls i es frega els ulls.', 'Bosteza y se frota los ojos.', 'She\'s yawning and rubbing her eyes.') },
    { id: 'drink', ask: L('Ha suat molt i té la boca seca.', 'Ha sudado mucho y tiene la boca seca.', 'She has sweated a lot and her mouth is dry.') },
    { id: 'eat', ask: L('La panxa li fa renou: grrr!', 'La barriga le hace ruido: ¡grrr!', 'Her tummy is rumbling: grrr!') },
    { id: 'move', ask: L('Fa molta estona que seu i té les cames adormides.', 'Lleva mucho rato sentada y tiene las piernas dormidas.', 'She\'s been sitting for ages and her legs have pins and needles.') },
    { id: 'eyes', not: ['sleep'], ask: L('Ha mirat la tauleta molta estona i li couen els ulls.', 'Ha mirado la tableta mucho rato y le pican los ojos.', 'She\'s been looking at the tablet for a long time and her eyes are stinging.') },
    { id: 'warm', not: ['move'], ask: L('Tremola i té la pell de gallina.', 'Tiembla y tiene la piel de gallina.', 'She\'s shivering and has goose bumps.') },
  ];
  const CALM = [
    C('bath', '🛁', 'un bany tebi', 'un baño templado', 'a warm bath'), C('story', '📖', 'un conte', 'un cuento', 'a story'), C('teeth', '🪥', 'rentar-se les dents', 'lavarse los dientes', 'brushing her teeth'),
    C('dim', '🕯️', 'un llumet fluix', 'una lucecita suave', 'a soft little light'), C('lullaby', '🎶', 'música suau', 'música suave', 'soft music'),
  ];
  const AWAKE = [
    C('tablet', '📱', 'la tauleta dins el llit', 'la tableta en la cama', 'the tablet in bed'), C('console', '🎮', 'un videojoc', 'un videojuego', 'a video game'), C('ball', '⚽', 'futbol al passadís', 'fútbol en el pasillo', 'football in the hall'),
    C('cola', '🥤', 'un refresc de cola', 'un refresco de cola', 'a cola drink'), C('tv', '📺', 'la tele ben forta', 'la tele muy alta', 'the telly on loud'), C('drum', '🥁', 'tocar el tambor', 'tocar el tambor', 'playing the drums'),
  ];
  const NIGHT = {
    brain: L('Mentre dorms, el cervell endreça tot el que has après.', 'Mientras duermes, el cerebro ordena todo lo que has aprendido.', 'While you sleep, your brain tidies up everything you have learnt.'),
    bones: L('Mentre dorms, el cos creix i es repara.', 'Mientras duermes, el cuerpo crece y se repara.', 'While you sleep, your body grows and mends itself.'),
    battery: L('Dormir unes 10 hores fa que el cos i el cervell descansin i creixin.', 'Dormir unas diez horas hace que el cuerpo y el cerebro descansen y crezcan.', 'About ten hours of sleep helps the body and brain to rest and grow.'),
    tablet: L('La llum de les pantalles desperta el cervell. Apaga-les abans d\'anar al llit!', 'La luz de las pantallas despierta el cerebro. ¡Apágalas antes de ir a la cama!', 'The light from screens wakes the brain up. Turn them off before bed!'),
  };
  const S7 = {
    explore: L('És de nit i na Bruna dorm. Toca què passa dins el seu cap!', 'Es de noche y Bruna duerme. ¡Toca lo que pasa dentro de su cabeza!', 'It\'s night and Bruna is asleep. Tap to see what goes on inside her head!'),
    needs: L('Què li demana el cos? Duu-la on toca!', '¿Qué le pide el cuerpo? ¡Llévala donde toca!', 'What does her body need? Take her there!'),
    calm: L("És hora d'anar a dormir. Dona-li el que l'ajuda a agafar son!", 'Es hora de ir a dormir. ¡Dale lo que la ayuda a coger el sueño!', 'It\'s bedtime. Give her what helps her feel sleepy!'),
    more: L('Una cosa més, i dormirà!', '¡Una cosa más, y se dormirá!', 'One more thing, and she\'ll sleep!'),
    wow: L('Bona nit, Bruna. Quins somnis!', 'Buenas noches, Bruna. ¡Qué sueños!', 'Good night, Bruna. What dreams!'),
    morning: L('Bon dia! El cos ha descansat i té ganes de jugar.', '¡Buenos días! El cuerpo ha descansado y tiene ganas de jugar.', 'Good morning! Her body has rested and she\'s ready to play.'),
  };

  // ---------- 8. Feelings in the body ----------
  const FEELS = {
    joy: { e: '😄', color: '#ffd23f', name: L('alegria', 'alegría', 'joy'), fact: L("L'alegria ens omple d'energia i ens fa riure.", 'La alegría nos llena de energía y nos hace reír.', 'Joy fills us with energy and makes us laugh.') },
    fear: { e: '😨', color: '#7b8cff', name: L('por', 'miedo', 'fear'), fact: L('La por fa córrer el cor i tremolar les cames. Ens avisa dels perills.', 'El miedo hace correr el corazón y temblar las piernas. Nos avisa de los peligros.', 'Fear makes our heart race and our legs shake. It warns us of danger.') },
    anger: { e: '😠', color: '#ff5a4f', name: L('ràbia', 'rabia', 'anger'), fact: L('La ràbia ens encalenteix la cara i ens fa estrènyer els punys.', 'La rabia nos calienta la cara y nos hace apretar los puños.', 'Anger makes our face hot and our fists tight.') },
    sad: { e: '😢', color: '#5bc0eb', name: L('tristesa', 'tristeza', 'sadness'), fact: L('La tristesa ens fa un nus a la gola i ganes de plorar.', 'La tristeza nos hace un nudo en la garganta y nos da ganas de llorar.', 'Sadness gives us a lump in the throat and makes us want to cry.') },
    nerves: { e: '😬', color: '#c58bff', name: L('nervis', 'nervios', 'nerves'), fact: L('Els nervis fan papallones a la panxa.', 'Los nervios hacen mariposas en la barriga.', 'Nerves give us butterflies in the tummy.') },
    shy: { e: '😳', color: '#ff8fbf', name: L('vergonya', 'vergüenza', 'shyness'), fact: L('La vergonya ens posa les galtes vermelles.', 'La vergüenza nos pone las mejillas rojas.', 'Shyness turns our cheeks red.') },
  };
  const MOMENTS = [
    { id: 'show', f: 'nerves', ask: L('Demà canta davant tota l\'escola i nota papallones a la panxa.', 'Mañana canta delante de toda la escuela y nota mariposas en la barriga.', 'Tomorrow she\'s singing in front of the whole school, and she has butterflies in her tummy.') },
    { id: 'dog', f: 'fear', ask: L('Un ca molt gros lladra de cop. El cor li corr i les cames li tremolen.', 'Un perro muy grande ladra de repente. El corazón le va muy deprisa y le tiemblan las piernas.', 'A very big dog suddenly barks. Her heart races and her legs shake.') },
    { id: 'tower', f: 'anger', ask: L('Li han esbucat la torre a posta. Té la cara calenta i els punys estrets.', 'Le han tirado la torre a propósito. Tiene la cara caliente y los puños apretados.', 'Someone knocked down her tower on purpose. Her face is hot and her fists are tight.') },
    { id: 'moving', f: 'sad', ask: L("La seva amiga se'n va a viure lluny. Té un nus a la gola.", 'Su amiga se va a vivir lejos. Tiene un nudo en la garganta.', 'Her friend is moving far away. She has a lump in her throat.') },
    { id: 'party', f: 'joy', ask: L("Els cosins han vengut per sorpresa. No pot aturar de botar i de riure!", 'Los primos han venido por sorpresa. ¡No puede parar de saltar y de reír!', "Her cousins have made a surprise visit. She can't stop jumping and laughing!") },
    { id: 'pyjama', f: 'shy', ask: L("Ha anat a l'escola amb sabatilles! Tothom la mira i té les galtes vermelles.", '¡Ha ido al colegio en zapatillas de casa! Todos la miran y tiene las mejillas rojas.', 'She has gone to school in her slippers! Everyone is looking and her cheeks are red.') },
  ];
  const HELPS = [ // the first option helps; the others make her feel worse, and she tries again (rule 7)
    { id: 'anger', f: 'anger', ask: L('Té molta ràbia. Què l\'ajuda?', 'Tiene mucha rabia. ¿Qué la ayuda?', 'She\'s very angry. What helps?'), opts: [C('say', '🗣️', 'respirar i dir què li passa', 'respirar y decir qué le pasa', "breathe and say what's wrong"), C('kick', '🦶', 'pegar coces a la porta', 'dar patadas a la puerta', 'kick the door'), C('shout', '📢', 'cridar a la germana', 'gritar a su hermana', 'shout at her sister')] },
    { id: 'sad', f: 'sad', ask: L('Està trista. Què l\'ajuda?', 'Está triste. ¿Qué la ayuda?', 'She\'s sad. What helps?'), opts: [C('tell', '🤗', 'contar-ho i rebre una abraçada', 'contarlo y recibir un abrazo', 'tell someone and get a hug'), C('hide', '🤐', 'no dir-ho mai a ningú', 'no decírselo nunca a nadie', 'never tell anyone'), C('laugh', '🎭', 'fer veure que riu', 'hacer como que se ríe', 'pretend to laugh')] },
    { id: 'fear', f: 'fear', ask: L('Té por de la fosca. Què l\'ajuda?', 'Le da miedo la oscuridad. ¿Qué la ayuda?', 'She\'s afraid of the dark. What helps?'), opts: [C('light', '🕯️', 'dir-ho i encendre un llumet', 'decirlo y encender una lucecita', 'say so and put a little light on'), C('film', '👻', 'mirar una pel·lícula de por', 'ver una película de miedo', 'watch a scary film'), C('alone', '🙊', 'tremolar tota sola', 'temblar ella sola', 'shiver all alone')] },
    { id: 'nerves', f: 'nerves', ask: L("Té nervis per la funció. Què l'ajuda?", 'Está nerviosa por la función. ¿Qué la ayuda?', 'She\'s nervous about the show. What helps?'), opts: [C('breathe', '🌬️', 'respirar a poc a poc', 'respirar despacio', 'breathe slowly'), C('run', '🏃‍♀️', "amagar-se i no cantar", 'esconderse y no cantar', 'hide and not sing'), C('awake', '🌚', 'no dormir en tota la nit', 'no dormir en toda la noche', 'stay awake all night')] },
  ];
  const S8 = {
    explore: L('Les emocions es noten dins el cos. Toca cada nigul i mira què canvia!', 'Las emociones se notan dentro del cuerpo. ¡Toca cada nube y mira qué cambia!', 'We feel emotions inside the body. Tap each cloud and see what changes!'),
    feel: L('Posa-li dins el pit el que sent!', '¡Ponle en el pecho lo que siente!', 'Put what she feels inside her chest!'),
    worse: L('Ui! Ara se sent pitjor. Prova una altra cosa.', '¡Uy! Ahora se siente peor. Prueba otra cosa.', 'Oh! Now she feels worse. Try something else.'),
    not: L("Mira-la bé: què li passa al cos?", 'Mírala bien: ¿qué le pasa a su cuerpo?', 'Look closely: what\'s happening in her body?'),
    better: L('Molt millor. Ja respira tranquil·la.', 'Mucho mejor. Ya respira tranquila.', 'Much better. She\'s breathing calmly now.'),
    breathe: L('Respira amb ella: mantén el dit perquè agafi aire, i amolla.', 'Respira con ella: mantén el dedo para que coja aire, y suelta.', 'Breathe with her: hold your finger down to breathe in, and let go.'),
    wow: L('Totes les emocions venen, ens diuen alguna cosa i se\'n van.', 'Todas las emociones vienen, nos dicen algo y se van.', 'Every feeling comes, tells us something, and goes.'),
  };

  // ---------- Worked examples, only when she asks (❔): a question that is never in the round, already solved ----------
  const EXAMPLES = {
    sense: { pics: ['🌶️', '👅'], text: L('Una sopa pica? Ho sap amb la llengua, perquè la tasta.', '¿Una sopa pica? Lo sabe con la lengua, porque la prueba.', 'Is the soup spicy? She finds out with her tongue, by tasting it.') },
    box: { pics: ['🪶', '🔊', '⭕', '🧸🔔'], text: L('Suau, sona i no fa olor: és un ninot amb un cascavell!', 'Suave, suena y no huele a nada: ¡es un muñeco con cascabel!', 'It\'s soft, it rings and it has no smell: it\'s a doll with a bell!') },
    bone: { pics: ['🩻', '➡️', '🦴'], text: L('Mira la forma i el lloc del forat, i cerca un os que hi càpiga.', 'Mira la forma y el lugar del hueco, y busca un hueso que quepa.', 'Look at the shape and place of the gap, and find a bone that fits.') },
    joint: { pics: ['🚪', '🔩'], text: L('Una porta gira per la frontissa. El cos es doblega per les articulacions!', 'Una puerta gira por la bisagra. ¡El cuerpo se dobla por las articulaciones!', 'A door turns on its hinge. The body bends at the joints!') },
    path: { pics: ['👂', '🧠', '👄'], text: L('Sent un acudit, el cervell l\'entén i la boca riu.', 'Oye un chiste, el cerebro lo entiende y la boca se ríe.', 'She hears a joke, the brain gets it and the mouth laughs.') },
    pace: { pics: ['🧗‍♀️', '🐆'], text: L('Com més feina fan els músculs, més de pressa batega el cor.', 'Cuanto más trabajan los músculos, más deprisa late el corazón.', 'The harder the muscles work, the faster the heart beats.') },
    job: { pics: ['🧠', '💭'], text: L('Pensa i ho controla tot. Qui és? El cervell!', 'Piensa y lo controla todo. ¿Quién es? ¡El cerebro!', 'It thinks and controls everything. What is it? The brain!') },
    gut: { pics: ['👄', '⬇️', '🚽'], text: L('Recorda el viatge del pa amb oli: sempre va cap avall, d\'un lloc al següent.', 'Recuerda el viaje del pan con aceite: siempre va hacia abajo, de un sitio al siguiente.', 'Remember the journey of the bread: it always goes down, from one place to the next.') },
    machine: { pics: ['🫘', '🏗️'], text: L('Els ciurons tenen moltes proteïnes: van a la grua!', 'Los garbanzos tienen muchas proteínas: ¡van a la grúa!', 'Chickpeas have lots of protein: they go to the crane!') },
    plate: { pics: ['🍚', '🐟', '➡️', '🥦'], text: L('Hi ha arròs i peix, però res de fruita ni verdura. Idò falta bròquil!', 'Hay arroz y pescado, pero nada de fruta ni verdura. ¡Pues falta brócoli!', 'There\'s rice and fish, but no fruit or vegetables. So it needs some broccoli!') },
    germ: { pics: ['🦠', '🧼'], text: L("Pensa on aniran els microbis: cap a algú altre, o cap a l'aigüera?", 'Piensa adónde irán los microbios: ¿hacia otra persona o hacia el desagüe?', 'Think about where the germs will go: to someone else, or down the plughole?') },
    danger: { pics: ['🧦', '🤕', '🧺'], text: L('Un mitjó en terra i algú que hi passa corrent. Podria caure? Idò és un perill!', 'Un calcetín en el suelo y alguien que pasa corriendo. ¿Podría caerse? ¡Pues es un peligro!', 'A sock on the floor and someone running by. Could they fall? Then it\'s a danger!') },
    need: { pics: ['🥵', '💧'], text: L('El cos sempre avisa. Si tens set, et demana aigua.', 'El cuerpo siempre avisa. Si tienes sed, te pide agua.', "The body always tells you. If you're thirsty, it's asking for water.") },
    calm: { pics: ['🤫', '😴'], text: L('El que és fluix, tebi i tranquil fa venir son. El renou i les pantalles la fan fugir.', 'Lo que es suave, templado y tranquilo da sueño. El ruido y las pantallas lo ahuyentan.', 'Soft, warm and quiet things make us sleepy. Noise and screens chase sleep away.') },
  };

  // ---------- The eight places ----------
  const PLACES = [
    { id: 1, key: 'senses', icon: '👀', color: '#3a86ff', name: L('Els cinc sentits', 'Los cinco sentidos', 'The five senses'), stickers: 'sense' },
    { id: 2, key: 'bones', icon: '🦴', color: '#9b5de5', name: L('Ossos i músculs', 'Huesos y músculos', 'Bones and muscles'), stickers: 'part' },
    { id: 3, key: 'chest', icon: '🫀', color: '#e5383b', name: L('El cor i els pulmons', 'El corazón y los pulmones', 'Heart and lungs'), stickers: 'chest' },
    { id: 4, key: 'gut', icon: '🥪', color: '#ff9f1c', name: L('El viatge del menjar', 'El viaje de la comida', 'The food journey'), stickers: 'food' },
    { id: 5, key: 'kitchen', icon: '🍽️', color: '#3fb36b', name: L('Les màquines del cos', 'Las máquinas del cuerpo', "The body's machines"), stickers: 'food' },
    { id: 6, key: 'shield', icon: '🛡️', color: '#2ec4b6', name: L("L'escut", 'El escudo', 'The shield'), stickers: 'habit' },
    { id: 7, key: 'night', icon: '🌙', color: '#5b6bd6', name: L('La nit', 'La noche', 'The night'), stickers: 'habit' },
    { id: 8, key: 'feels', icon: '💛', color: '#ff6fb5', name: L('Les emocions', 'Las emociones', 'Feelings'), stickers: 'feel' },
  ];

  // ---------- The album (mellis.body.stickers): the 53 of always, and those of the new places ----------
  const I = (id, e, ca, es, en) => ({ id, e, name: L(ca, es, en) });
  const ITEMS = {
    sense: [I('rainbow', '🌈', "l'arc de Sant Martí", 'el arcoíris', 'the rainbow'), I('book', '📖', 'un conte', 'un cuento', 'a story'), I('stars', '✨', 'les estrelles', 'las estrellas', 'the stars'), I('bell', '🔔', 'la campana', 'la campana', 'the bell'), I('music', '🎵', 'la música', 'la música', 'music'),
      I('bark', '🐕', 'un ca que lladra', 'un perro que ladra', 'a barking dog'), I('rose', '🌹', 'una rosa', 'una rosa', 'a rose'), I('socks', '🧦', 'mitjons pudents', 'calcetines apestosos', 'stinky socks'), I('bread', '🥖', 'pa acabat de fer', 'pan recién hecho', 'fresh bread'), I('lemon', '🍋', 'una llimona àcida', 'un limón ácido', 'a sour lemon'),
      I('strawberry', '🍓', 'una maduixa dolça', 'una fresa dulce', 'a sweet strawberry'), I('salty', '🥨', 'una galeta salada', 'una galleta salada', 'a salty pretzel'), I('ice', '🧊', 'el gel fred', 'el hielo frío', 'cold ice'), I('kitten', '🐈', 'un moixet suau', 'un gatito suave', 'a soft kitten'), I('cactus', '🌵', 'un cactus que punxa', 'un cactus que pincha', 'a prickly cactus')],
    part: [I('head', '🙂', 'el cap', 'la cabeza', 'the head'), I('neck', '🦒', 'el coll', 'el cuello', 'the neck'), I('trunk', '👕', 'el tronc', 'el tronco', 'the trunk'), I('arm', '💪', 'el braç', 'el brazo', 'the arm'), I('elbow', '🦾', 'el colze', 'el codo', 'the elbow'), I('hand', '✋', 'la mà', 'la mano', 'the hand'), I('leg', '🦵', 'la cama', 'la pierna', 'the leg'), I('knee', '🧎', 'el genoll', 'la rodilla', 'the knee'), I('foot', '🦶', 'el peu', 'el pie', 'the foot')],
    chest: [I('heart', '🫀', 'el cor', 'el corazón', 'the heart'), I('lungs', '🫁', 'els pulmons', 'los pulmones', 'the lungs'), I('blood', '🩸', 'la sang', 'la sangre', 'the blood'), I('air', '🌬️', "l'aire", 'el aire', 'the air'), I('race', '🏃‍♀️', 'la cursa', 'la carrera', 'the race'), I('nap', '😴', 'el repòs', 'el reposo', 'resting'), I('balloon', '🎈', 'el globus', 'el globo', 'the balloon'), I('stetho', '🩺', "l'estetoscopi", 'el estetoscopio', 'the stethoscope')],
    food: [I('broccoli', '🥦', 'el bròquil', 'el brócoli', 'broccoli'), I('carrot', '🥕', 'la pastanaga', 'la zanahoria', 'the carrot'), I('apple', '🍎', 'la poma', 'la manzana', 'the apple'), I('banana', '🍌', 'el plàtan', 'el plátano', 'the banana'), I('tomato', '🍅', 'la tomàtiga', 'el tomate', 'the tomato'), I('loaf', '🍞', 'el pa', 'el pan', 'bread'), I('pasta', '🍝', 'la pasta', 'la pasta', 'pasta'), I('rice', '🍚', "l'arròs", 'el arroz', 'rice'), I('chicken', '🍗', 'el pollastre', 'el pollo', 'chicken'), I('egg', '🥚', "l'ou", 'el huevo', 'the egg'), I('fish', '🐟', 'el peix', 'el pescado', 'fish'), I('beans', '🫘', 'els llegums', 'las legumbres', 'beans'), I('lollipop', '🍭', 'la piruleta', 'la piruleta', 'the lollipop'), I('donut', '🍩', 'el dònut', 'el dónut', 'the doughnut'), I('fries', '🍟', 'les patates fregides', 'las patatas fritas', 'chips'), I('soda', '🥤', 'el refresc', 'el refresco', 'fizzy drinks'), I('candy', '🍬', 'els caramels', 'los caramelos', 'candy')],
    habit: [I('wash', '🧼', 'mans netes', 'manos limpias', 'clean hands'), I('brush', '🪥', 'dents netes', 'dientes limpios', 'clean teeth'), I('outside', '⚽', "jugar a l'aire lliure", 'jugar al aire libre', 'playing outside'), I('drink', '💧', 'beure aigua', 'beber agua', 'drinking water'), I('early', '😴', 'dormir prest', 'dormir pronto', 'an early night'), I('breakfast', '🥣', 'berenar bé', 'desayunar bien', 'a good breakfast'), I('cough', '🤧', 'tossir dins el colze', 'toser en el codo', 'coughing into your elbow'), I('late', '🌙', 'la lluna', 'la luna', 'the moon'), I('screens', '📱', 'pantalles apagades', 'pantallas apagadas', 'screens off'), I('dirty', '🚽', 'el vàter', 'el váter', 'the toilet'), I('sweets', '🍭', 'de tant en tant', 'de vez en cuando', 'now and then'), I('sofa', '🛋️', 'el sofà', 'el sofá', 'the sofa')],
    feel: Object.entries(FEELS).map(([id, f]) => ({ id: 'f-' + id, e: f.e, name: f.name })).concat([I('f-calm', '😌', 'la calma', 'la calma', 'calm'), I('f-hug', '🤗', "l'abraçada", 'el abrazo', 'the hug')]),
  };

  // What two games take from here (names and pictures): the food, senses and parts of La baralla de la Pica (games/cards/cards-engine.js)
  // and of Què tenc al cap? (games/hat/hat.js). Food says which group it is of, a part how it is called on a card.
  const GROUPS = { veg: ['broccoli', 'carrot', 'apple', 'banana', 'tomato'], grain: ['loaf', 'pasta', 'rice'], protein: ['chicken', 'egg', 'fish', 'beans'], sometimes: ['lollipop', 'donut', 'fries', 'soda', 'candy'] };
  ITEMS.food.forEach((f) => { f.v = Object.keys(GROUPS).find((g) => GROUPS[g].includes(f.id)); });
  const ONE = { arm: L('un braç', 'un brazo', 'an arm'), elbow: L('un colze', 'un codo', 'an elbow'), hand: L('una mà', 'una mano', 'a hand'), leg: L('una cama', 'una pierna', 'a leg'), knee: L('un genoll', 'una rodilla', 'a knee'), foot: L('un peu', 'un pie', 'a foot') };
  ITEMS.part.forEach((p) => { p.the = ONE[p.id] || p.name; });
  const ICON = { sight: '👁️', hearing: '👂', smell: '👃', taste: '👅', touch: '✋' };
  const CATS = { sense: Object.fromEntries(Object.keys(ICON).map((k) => [k, { icon: ICON[k], color: SENSES[k].color, name: SENSES[k].name }])) };
  const EXTRA_PARTS = {
    wrist: { e: '⌚', name: L('el canell', 'la muñeca', 'the wrist') }, ankle: { e: '🧦', name: L('el turmell', 'el tobillo', 'the ankle') }, eyes: { e: '👀', name: L('els ulls', 'los ojos', 'the eyes') },
    nose: { e: '👃', name: L('el nas', 'la nariz', 'the nose') }, ears: { e: '👂', name: L('les orelles', 'las orejas', 'the ears') }, mouth: { e: '👄', name: L('la boca', 'la boca', 'the mouth') },
  };

  // ---------- The rounds (pure: the tests run them over everything). r = random number maker, 0 to 1 ----------
  const maker = (r) => {
    const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const some = (a, n) => shuffle(a).slice(0, n);
    const one = (a) => a[Math.floor(r() * a.length)];
    const same = (a, b) => ['touch', 'hearing', 'smell'].filter((k) => a[k] === b[k]).length;
    const opts = (list) => ({ right: list[0].id, options: shuffle(list) });
    const make = {
      // four wonders of four different senses
      wonders: () => some(Object.keys(SENSES), 4).map((v) => one(WONDERS.filter((w) => w.v === v))),
      // a hidden thing and three others, each sharing at least one clue with it (one clue alone never tells)
      box() {
        const it = one(BOX);
        const near = shuffle(BOX.filter((b) => b !== it)).sort((a, b) => same(b, it) - same(a, it));
        return { it, options: shuffle([it, ...near.slice(0, 3)]) };
      },
      // three gaps that are not on top of one another, and five bones floating: those three and two that belong nowhere
      bones() {
        const gone = [];
        shuffle(Object.keys(BONES)).forEach((b) => { if (gone.length < 3 && !gone.some((g) => (TOUCH[b] || []).includes(g) || (TOUCH[g] || []).includes(b))) gone.push(b); });
        return { gone, all: shuffle([...gone, ...some(Object.keys(BONES).filter((b) => !gone.includes(b)), 2)]) };
      },
      joints: (n) => some(Object.keys(JOINTS), n),
      orders() { const a = one(ORDERS); return [a, one(ORDERS.filter((o) => o.path[0] !== a.path[0]))]; },
      doing: () => shuffle(Object.keys(PACES)).map((p) => one(DOING.filter((d) => d.pace === p))),
      // which paces a beat every ms milliseconds is good for: tapping always the same never does for the three
      beats: (ms) => Object.keys(PACES).filter((p) => ms >= PACES[p].from && ms <= PACES[p].to),
      jobs: (n) => some(JOBS.filter((j) => j.id !== 'blood'), n), // the blood has its own question: who carries the oxygen?
      snack: (not) => one(SNACKS.filter((s) => s.id !== not)),
      // five foods on the belt: one for each machine, a treat, and one more
      belt() {
        const it = ['engine', 'crane', 'shield', 'fun'].map((g) => one(FOODS.filter((f) => f.g === g)));
        return shuffle([...it, one(FOODS.filter((f) => ['engine', 'crane', 'shield'].includes(f.g) && !it.includes(f)))]);
      },
      // an empty plate and six foods: two for the half, one for each quarter, a treat, and one more that does not fit in any more
      table() {
        const of = (g, n) => some(FOODS.filter((f) => f.g === g), n), extra = one(['engine', 'crane']);
        const foods = [...of('shield', 2), ...of('engine', extra === 'engine' ? 2 : 1), ...of('crane', extra === 'crane' ? 2 : 1), ...of('fun', 1)];
        return { meal: one(MEALS), room: { shield: 2, engine: 1, crane: 1 }, foods: shuffle(foods) };
      },
      drink: () => ({ right: 'water', options: shuffle([C('water', '🥛', 'aigua', 'agua', 'water'), FOODS.find((f) => f.id === 'soda'), C('shake', '🧋', 'batut', 'batido', 'milkshake')]) }),
      germs: (n) => some(GERMS, n),
      rooms: (n) => some(ROOMS, n),
      // where she can take her: a thing that would do as well is not in the room
      signs: (n) => some(SIGNS, n).map((q) => ({ ...q, spots: NEEDS.filter((k) => !(q.not || []).includes(k)) })),
      // two things that help her sleep and three that wake her up
      calm() { const right = some(CALM, 2); return { right: right.map((c) => c.id), items: shuffle([...right, ...some(AWAKE, 3)]) }; },
      moments: (n) => some(MOMENTS, n).map((m) => ({ ...m, right: m.f, options: shuffle([m.f, ...some(Object.keys(FEELS).filter((f) => f !== m.f), 3)]) })),
      helps: (n) => some(HELPS, n).map((h) => ({ ...h, ...opts(h.opts) })),
    };
    return make;
  };

  // Every line the twins say (all of them fixed sentences), for the recorder and the tests
  const walk = (v) => (!v || typeof v !== 'object' ? [] : 'ca' in v ? [v] : Object.values(v).flatMap(walk));
  const SPOKEN = [
    ...walk([V, S1, S2, S3, S4, S5, S6, S7, S8, NIGHT, CLUES]),
    ...walk([FIRST.asleep, FIRST.ask, FIRST.dishes.map((d) => d.ask), FIRST.out]),
    ...PLACES.map((p) => p.name),
    ...Object.values(SENSES).flatMap((s) => [s.fact, s.said]),
    ...[WONDERS, ORDERS, DOING, JOBS, SNACKS, MEALS, GERMS, ROOMS, SIGNS, MOMENTS, HELPS].flat().map((q) => q.ask),
    ...[BONES, CHEST, MACHINES, FEELS].flatMap((g) => Object.values(g).map((x) => x.fact)).filter(Boolean),
    ...Object.values(JOINTS).map((j) => j.stuck), ...GUT.map((g) => g.guide), ...ROOMS.map((r) => r.fix),
    ...Object.values(EXAMPLES).map((x) => x.text),
  ];

  window.BODY_UNIT = {
    V, UI, FIRST, SENSES, WONDERS, CLUES, CLUE_PIC, BOX, BONES, JOINTS, NODES, ORDERS, PACES, DOING, JOBS, CHEST, GUT, SNACKS, NOT_GUT, MACHINES, FOODS, MEALS,
    GERMS, ROOMS, NEEDS, SIGNS, CALM, AWAKE, NIGHT, FEELS, MOMENTS, HELPS, EXAMPLES, PLACES, ITEMS, CATS, EXTRA_PARTS, SPOKEN,
    S: [null, S1, S2, S3, S4, S5, S6, S7, S8], maker,
  };
})();
