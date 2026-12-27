// Texts that are only shown, never said (so they need no recording: speech/phrases.mjs leaves the *-data.js files out).
window.DLabels = {
  // the mirror's words, by what they are about (see WEAR in clues.js): with it, without it
  mirror: [
    [{ ca: 'AMB ULLERES', es: 'CON GAFAS', en: 'GLASSES' }, { ca: 'SENSE ULLERES', es: 'SIN GAFAS', en: 'NO GLASSES' }],
    [{ ca: 'AMB GORRA', es: 'CON GORRA', en: 'BLUE CAP' }, { ca: 'SENSE GORRA', es: 'SIN GORRA', en: 'NO CAP' }],
    [{ ca: 'AMB LLACET', es: 'CON PAJARITA', en: 'BOW TIE' }, { ca: 'SENSE LLACET', es: 'SIN PAJARITA', en: 'NO BOW TIE' }],
    [{ ca: 'AMB ESTRELLA', es: 'CON ESTRELLA', en: 'GOLD STAR' }, { ca: 'SENSE ESTRELLA', es: 'SIN ESTRELLA', en: 'NO STAR' }],
    [{ ca: 'ABRIC VERD', es: 'ABRIGO VERDE', en: 'GREEN COAT' }, { ca: 'ABRIC LILA', es: 'ABRIGO MORADO', en: 'PURPLE COAT' }],
  ],
  // the parts of a number: one of them, several of them
  parts: [
    [{ ca: 'centena', es: 'centena', en: 'hundred' }, { ca: 'centenes', es: 'centenas', en: 'hundreds' }],
    [{ ca: 'desena', es: 'decena', en: 'ten' }, { ca: 'desenes', es: 'decenas', en: 'tens' }],
    [{ ca: 'unitat', es: 'unidad', en: 'one' }, { ca: 'unitats', es: 'unidades', en: 'ones' }],
  ],
  initials: [{ ca: 'C', es: 'C', en: 'H' }, { ca: 'D', es: 'D', en: 'T' }, { ca: 'U', es: 'U', en: 'O' }],
  compass: [{ ca: 'N', es: 'N', en: 'N' }, { ca: 'E', es: 'E', en: 'E' }, { ca: 'S', es: 'S', en: 'S' }, { ca: 'O', es: 'O', en: 'W' }],
  dir: [{ ca: 'amunt', es: 'arriba', en: 'up' }, { ca: 'a la dreta', es: 'a la derecha', en: 'right' }, { ca: 'avall', es: 'abajo', en: 'down' }, { ca: 'a l’esquerra', es: 'a la izquierda', en: 'left' }],
  row: { ca: 'fila', es: 'fila', en: 'row' }, column: { ca: 'columna', es: 'columna', en: 'column' },
  meow: { ca: 'MÈU!', es: '¡MIAU!', en: 'MIAOW!' }, soft: { ca: 'puf…', es: 'puf…', en: 'puff…' },
  gift: { ca: 'Qui ha amagat el regal?', es: '¿Quién ha escondido el regalo?', en: 'Who hid the present?' },   // the first round's own mystery
  photo: { ca: 'Foto', es: 'Foto', en: 'Photo' }, piece: { ca: 'Tros', es: 'Trozo', en: 'Piece' }, option: { ca: 'Opció', es: 'Opción', en: 'Option' },
  who: { ca: 'Qui és?', es: '¿Quién es?', en: 'Who is it?' }, make: { ca: 'Crea un cas', es: 'Crea un caso', en: 'Make a case' },
  watch: { ca: 'Mira-ho!', es: '¡Míralo!', en: 'Watch it!' }, again: { ca: 'Torna-ho a veure', es: 'Volver a verlo', en: 'Watch it again' }, skip: { ca: 'Salta', es: 'Saltar', en: 'Skip' },
  sketch: { ca: 'Fes el retrat', es: 'Haz el retrato', en: 'Make the portrait' }, done: { ca: 'Ja està', es: 'Ya está', en: 'Done' }, solve: { ca: 'El resolc jo!', es: '¡Lo resuelvo yo!', en: 'I’ll solve it!' },
  friends: { giant: { ca: 'En Bru', es: 'Bru', en: 'Bru' }, star: { ca: 'Na Guspira', es: 'Chispa', en: 'Sparkle' }, water: { ca: 'Na Gota', es: 'Gota', en: 'Drip' } },
  closed: { ca: 'Cas per resoldre', es: 'Caso por resolver', en: 'Unsolved case' }, stamp: { ca: 'CAS RESOLT', es: 'CASO RESUELTO', en: 'CASE CLOSED' },
  study: { ca: 'Estudi', es: 'Estudio', en: 'Study' }, hall: { ca: 'Sala gran', es: 'Sala grande', en: 'Great hall' }, party: { ca: 'Festa!', es: '¡Fiesta!', en: 'Party!' }, prize: { ca: 'Nou al despatx!', es: '¡Nuevo en el despacho!', en: 'New in the office!' },
  // what the office is filled with (book.js)
  prizes: {
    plant: { ca: 'La planta', es: 'La planta', en: 'The plant' }, globe: { ca: 'El globus terraqüi', es: 'El globo terráqueo', en: 'The globe' }, trophy: { ca: 'El trofeu', es: 'El trofeo', en: 'The trophy' },
    clock: { ca: 'El rellotge de cucut', es: 'El reloj de cuco', en: 'The cuckoo clock' }, telescope: { ca: 'El telescopi', es: 'El telescopio', en: 'The telescope' }, cat: { ca: 'El moix dormilega', es: 'El gato dormilón', en: 'The sleepy cat' },
    bunting: { ca: 'Les banderetes', es: 'Los banderines', en: 'The bunting' }, snowman: { ca: 'El ninot de neu', es: 'El muñeco de nieve', en: 'The snowman' }, disco: { ca: 'La bolla de miralls', es: 'La bola de espejos', en: 'The mirror ball' },
    gem: { ca: 'El diamant', es: 'El diamante', en: 'The diamond' }, rocket: { ca: 'El coet', es: 'El cohete', en: 'The rocket' }, sky: { ca: 'El sostre d’estrelles', es: 'El techo de estrellas', en: 'The ceiling of stars' },
    car: { ca: 'El cotxe de xocolata', es: 'El coche de chocolate', en: 'The chocolate car' }, tent: { ca: 'La carpa voladora', es: 'La carpa voladora', en: 'The flying tent' }, throne: { ca: 'El tron amb rodes', es: 'El trono con ruedas', en: 'The throne on wheels' },
    train: { ca: 'El tren que miola', es: 'El tren que maúlla', en: 'The train that miaows' }, mushroom: { ca: 'El bolet abrigat', es: 'La seta abrigada', en: 'The cosy mushroom' }, dino: { ca: 'El dinosaure rosa', es: 'El dinosaurio rosa', en: 'The pink dinosaur' },
    suit1: { ca: 'La gorra de mar', es: 'La gorra de mar', en: 'The sailor’s cap' }, suit2: { ca: 'El capell de bruixot', es: 'El sombrero de mago', en: 'The wizard’s hat' }, suit3: { ca: 'La corona', es: 'La corona', en: 'The crown' }, compass: { ca: 'La brúixola', es: 'La brújula', en: 'The compass' },
  },
  more: { ca: 'Més', es: 'Más', en: 'More' }, less: { ca: 'Menys', es: 'Menos', en: 'Less' }, wipe: { ca: 'Neteja', es: 'Limpia', en: 'Wipe' }, lamp: { ca: 'Llum', es: 'Luz', en: 'Lamp' },
};
