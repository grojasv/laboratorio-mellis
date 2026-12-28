// Taller Mellis: real paper crafts, IKEA-style. Tisoreta shows each step, she builds it on the table
// and taps ✅ Fet!; at the end she cuts her craft out of a photo of it with a window of its shape, and it comes alive
// (crafts-live.js). It stays on the cork board, from where it can come alive again, also the photos of before.
// A creative activity: no hearts, no wrong answers (CLAUDE.md, Mellis rule exception 8).
(() => {
  const M = window.Mellis;
  const ART = window.CRAFT_ART;
  const L = (ca, es, en) => ({ ca, es, en });
  const CORE = window.CRAFT_CORE, LIVE = window.CRAFT_LIVE;
  const board = CORE.board(window.localStorage);

  const TEXT = {
    title: L('Taller Mellis', 'Taller Mellis', 'Mellis Craft Workshop'),
    now: L('Ara toca!', '¡Ahora toca!', 'Just right for now!'),
    any: L('Per a qualsevol dia', 'Para cualquier día', 'For any day'),
    drawer: L('El calaix de les altres', 'El cajón de las otras', 'The drawer with the others'),
    idea: L('Una idea', 'Una idea', 'An idea'),
    light: L('Encén la llum', 'Enciende la luz', 'Light it up'),
    blow: L('Bufa i toca aquí!', '¡Sopla y toca aquí!', 'Blow, and tap here!'),
    need: L('Què necessites?', '¿Qué necesitas?', 'What you need'),
    go: L('Som-hi!', '¡Vamos!', "Let's go!"),
    done: L('Fet!', '¡Hecho!', 'Done!'),
    finished: L('Ho has fet tu sola!', '¡Lo has hecho tú sola!', 'You made it all by yourself!'),
    photo: L('Fes-li una foto', 'Hazle una foto', 'Take a photo'),
    noPhoto: L('Fes-ho amb el dibuix', 'Hazlo con el dibujo', 'Use the drawing'),
    alive: L('Cobra vida!', '¡Cobra vida!', 'Bring it to life!'),
    cutIt: L('Retalla!', '¡Recorta!', 'Cut it out!'),
    change: L('Canvia una cosa', 'Cambia una cosa', 'Change one thing'),
    didIt: L('Ja ho he provat!', '¡Ya lo he probado!', 'I\'ve tried it!'),
    later: L('Un altre dia', 'Otro día', 'Another day'),
    toBoard: L('Al suro', 'Al corcho', 'To the board'),
    board: L('El nostre suro', 'Nuestro corcho', 'Our cork board'),
    empty: L('Encara no hi ha res penjat. Fes una manualitat!', 'Todavía no hay nada colgado. ¡Haz una manualidad!', 'Nothing pinned up yet. Make a craft!'),
    remove: L('La treim del suro?', '¿La quitamos del corcho?', 'Take it down?'),
    full: L('El suro és ple!', '¡El corcho está lleno!', 'The board is full!'),
    fullWhy: L('Cap foto no es perd: tu tries.', 'No se pierde ninguna foto: tú eliges.', 'No photo gets lost: you choose.'),
    makeRoom: L('Trec una foto vella', 'Quito una foto vieja', 'Take an old one down'),
    asDrawing: L('Hi penj un dibuix', 'Cuelgo un dibujo', 'Pin up a drawing'),
  };
  const SAY = {
    hello: L('Hola! Soc na Tisoreta. Què feim avui?', '¡Hola! Soy Tijereta. ¿Qué hacemos hoy?', "Hi! I'm Snippy. What shall we make today?"),
    ready: L('Primer, prepara-ho tot a la taula!', '¡Primero, prepáralo todo en la mesa!', 'First, get everything ready on the table!'),
    cheers: [
      L('Snip-snap, perfecte!', '¡Tris, tras! ¡Perfecto!', 'Snip-snap, perfect!'),
      L('Molt bé!', '¡Muy bien!', 'Well done!'),
      L('Quina traça!', '¡Qué maña!', 'What clever hands!'),
      L('Ets una artista!', '¡Eres una artista!', "You're an artist!"),
      L('Genial, la següent!', '¡Genial, la siguiente!', 'Brilliant! Next one!'),
    ],
    photo: L('Fes-li una foto des de damunt i cobrarà vida!', '¡Hazle una foto desde arriba y cobrará vida!', 'Take a photo from above and it will come alive!'),
    window: L("Mou la foto amb el dit, fins que la teva manualitat ompli la finestra.", 'Mueve la foto con el dedo, hasta que tu manualidad llene la ventana.', 'Move the photo with your finger until your craft fills the window.'),
    tried: L('Que bé! I si canvies una cosa?', '¡Qué bien! ¿Y si cambias una cosa?', 'Lovely! What if you change one thing?'),
    lantern: L('El telèfon farà de flama. Mai una espelma, que el paper crema!', 'El teléfono hará de llama. ¡Nunca una vela, que el papel arde!', 'The phone will be the flame. Never a candle: paper burns!'),
    over: L("Posa el telèfon dret, amb un mitjó a cada costat, i tapa'l amb el fanalet.", 'Pon el teléfono de pie, con un calcetín a cada lado, y tápalo con el farolillo.', 'Stand the phone up, with a sock on each side, and put the lantern over it.'),
    full: L('El suro és ple! Vols treure una foto vella, o penjam un dibuix?', '¡El corcho está lleno! ¿Quieres quitar una foto vieja, o colgamos un dibujo?', 'The board is full! Shall we take an old photo down, or pin up a drawing?'),
    choose: L('Toca la foto que vulguis treure.', 'Toca la foto que quieras quitar.', 'Tap the photo you want to take down.'),
  };
  // The first round (?go=1): her own flake, and an invitation to make a real one, which waits in the menu until she pins another craft
  const FIRST = {
    mine: L("És teu: no n'hi ha cap altre d'igual!", '¡Es tuyo: no hay otro igual!', "It's yours: there's no other like it!"),
    real: L('Un altre dia, en feim un de paper de veritat?', 'Otro día, ¿hacemos uno de papel de verdad?', 'Another day, shall we make a real paper one?'),
    today: L('Feim un floc de paper de veritat?', '¿Hacemos un copo de papel de verdad?', 'Shall we make a real paper snowflake?'),
  };
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';
  const NAME = { ca: 'Tisoreta', es: 'Tijereta', en: 'Snippy' };

  // materials: emoji + name (paper ones get a colour swatch)
  const MAT = {
    white: { paper: '#ffffff', t: L('Paper blanc', 'Papel blanco', 'White paper') },
    yellow: { paper: '#ffd23f', t: L('Paper groc (millor si és gruixut, o una capsa de cereals)', 'Papel amarillo (mejor si es grueso, o una caja de cereales)', 'Yellow paper (thick paper is best, or a cereal box)') },
    scissors: { e: '✂️', t: L('Tisores', 'Tijeras', 'Scissors') },
    pencil: { e: '✏️', t: L('Llapis', 'Lápiz', 'Pencil') },
    marker: { e: '🖊️', t: L('Retolador negre', 'Rotulador negro', 'Black felt-tip pen') },
    glue: { e: '🧴', t: L('Barra de cola', 'Barra de pegamento', 'Glue stick') },
    white2: { paper: '#ffffff', t: L('Dos fulls blancs', 'Dos folios blancos', 'Two sheets of white paper') },
    colours: { e: '🖍️', t: L('Colors', 'Colores', 'Colouring pencils') },
    phone: { e: '📱', t: L('Un telèfon: farà de flama. Mai una espelma, que el paper crema!', 'Un teléfono: hará de llama. ¡Nunca una vela, que el papel arde!', 'A phone to be the flame. Never a candle: paper burns!') },
    box: { e: '📦', t: L('Una capsa de cereals buida, oberta i plana', 'Una caja de cereales vacía, abierta y plana', 'An empty cereal box, opened out flat') },
    plate: { e: '🍽️', t: L('Un plat petit, que càpiga damunt la capsa', 'Un plato pequeño, que quepa sobre la caja', 'A small plate that fits on the box') },
    roll: { e: '🧻', t: L('Un rotllo de paper de vàter (buit!)', 'Un rollo de papel higiénico (¡vacío!)', 'An empty toilet roll') },
  };

  const CRAFTS = [
    {
      id: 'fortune', emoji: '🔮', color: '#ff6fb5', mins: 25, view: 'sway', when: ['12-15', '01-10'], day: '12-31', any: true,
      name: L("Endevinador de l'any nou", 'Comecocos de año nuevo', 'New Year fortune teller'), tag: L("Cap d'Any", 'Nochevieja', "New Year's Eve"),
      need: ['white', 'scissors', 'pencil', 'colours'],
      steps: [
        L('Fes un quadrat: doblega una punta fins a l\'altra vora i talla la tira que sobra.', 'Haz un cuadrado: dobla una esquina hasta el otro borde y corta la tira que sobra.', 'Make a square: fold a corner to the other edge and cut off the extra strip.'),
        L("Obre'l i doblega'l per l'altra diagonal. Torna'l a obrir: la creu marca el mig.", 'Ábrelo y dóblalo por la otra diagonal. Vuelve a abrirlo: la cruz marca el centro.', 'Open it and fold it along the other diagonal. Open it again: the cross shows the middle.'),
        L('Doblega les quatre puntes fins al mig.', 'Dobla las cuatro puntas hasta el centro.', 'Fold the four corners to the middle.'),
        L("Gira'l: les puntes queden davall.", 'Dale la vuelta: las puntas quedan debajo.', 'Turn it over: the corners are now underneath.'),
        L('Una altra vegada: les quatre puntes fins al mig.', 'Otra vez: las cuatro puntas hasta el centro.', 'Once more: the four corners to the middle.'),
        L("Doblega'l per la meitat i obre'l. Ara, per l'altra meitat, i obre'l.", 'Dóblalo por la mitad y ábrelo. Ahora, por la otra mitad, y ábrelo.', 'Fold it in half and open it. Now in half the other way, and open it.'),
        L("Escriu un número a cada triangle, de l'u al vuit.", 'Escribe los números del uno al ocho, uno en cada triángulo.', 'Write the numbers 1 to 8, one in each triangle.'),
        L('Obre cada solapa i, darrere de cada número, escriu o dibuixa un desig ben curt.', 'Abre cada solapa y, detrás de cada número, escribe o dibuja un deseo muy corto.', 'Open each flap and, behind each number, write or draw a very short wish.'),
        L("Tanca les solapes i gira'l. Pinta cada quadrat d'un color.", 'Cierra las solapas y dale la vuelta. Pinta cada cuadrado de un color.', 'Close the flaps and turn it over. Colour each square.'),
        L('Posa els números cap amunt. Fica un dit davall cada quadrat i ajunta les puntes.', 'Pon los números hacia arriba. Mete un dedo debajo de cada cuadrado y junta las puntas.', 'Put the numbers facing up. Slip a finger under each square and bring the points together.'),
        L("A jugar! Obre'l i tanca'l una vegada per cada lletra d'un color. Tria un número i llegeix el desig.", '¡A jugar! Ábrelo y ciérralo una vez por cada letra de un color. Elige un número y lee el deseo.', "Let's play! Open and close it once for each letter of a colour. Pick a number and read the wish."),
      ],
      ideas: { 7: [
        L('Volaràs!', '¡Volarás!', 'You will fly!'),
        L('Trobaràs un tresor.', 'Encontrarás un tesoro.', 'You will find treasure.'),
        L('Un moix et farà una besada.', 'Un gato te dará un beso.', 'A cat will kiss you.'),
        L('Plourà xocolata.', 'Lloverá chocolate.', 'It will rain chocolate.'),
        L('Tendràs una amiga nova.', 'Tendrás una amiga nueva.', 'You will make a new friend.'),
        L('Et creixerà una cua!', '¡Te crecerá una cola!', 'You will grow a tail!'),
        L('Riuràs tot un dia.', 'Reirás un día entero.', 'You will laugh all day.'),
        L('Ballaràs amb un pingüí.', 'Bailarás con un pingüino.', 'You will dance with a penguin.'),
        L('Un pop serà amic teu.', 'Un pulpo será tu amigo.', 'An octopus will be your friend.'),
        L('Veuràs una estrella fugaç.', 'Verás una estrella fugaz.', 'You will see a shooting star.'),
        L('Seràs invisible una hora.', 'Serás invisible una hora.', 'You will be invisible for an hour.'),
        L('Un ca et dirà bon dia.', 'Un perro te dirá buenos días.', 'A dog will say good morning.'),
      ] },
    },
    {
      id: 'lantern', emoji: '🏮', color: '#ff9f1c', mins: 25, view: 'glow', when: ['12-15', '01-06'], day: '01-05', light: true,
      name: L('Fanalet dels Reis', 'Farolillo de los Reyes', 'Three Kings lantern'), tag: L('Nit de Reis', 'Noche de Reyes', 'Three Kings\' Night'),
      need: ['white2', 'colours', 'scissors', 'pencil', 'glue', 'phone'],
      steps: [
        L("Pinta una cara d'un full, ben plena de color.", 'Pinta un folio por una cara, bien lleno de color.', 'Colour one side of a sheet, all over.'),
        L("Gira'l: la pintura, cap a la taula. Doblega'l per la meitat, a la llarga.", 'Dale la vuelta: la pintura, hacia la mesa. Dóblalo por la mitad, a lo largo.', 'Turn it over, colours facing the table. Fold it in half the long way.'),
        L('El plec, a dalt. Dibuixa una línia a dos dits de la vora de baix.', 'El pliegue, arriba. Dibuja una línea a dos dedos del borde de abajo.', 'Fold at the top. Draw a line two fingers above the bottom edge.'),
        L('Talla des del plec fins a la línia, moltes vegades. No passis la línia!', 'Corta desde el pliegue hasta la línea, muchas veces. ¡No pases la línea!', 'Cut from the fold down to the line, lots of times. Stop at the line!'),
        L('Obre el full a poc a poc.', 'Abre el folio poco a poco.', 'Open the sheet slowly.'),
        L('Fes un tub, amb la pintura per fora, i aferra una vora damunt l\'altra.', 'Haz un tubo, con la pintura por fuera, y pega un borde sobre el otro.', 'Make a tube, colours outside, and glue one edge over the other.'),
        L('Estreny-lo un poc de dalt a baix: farà panxa!', 'Apriétalo un poco de arriba abajo: ¡le saldrá barriga!', 'Press it down a little: it gets a round tummy!'),
        L("Retalla una tira de l'altre full i aferra-la a dalt: és l'ansa.", 'Recorta una tira del otro folio y pégala arriba: es el asa.', 'Cut a strip from the other sheet and glue it on top: the handle.'),
      ],
    },
    {
      id: 'camel', emoji: '🐪', color: '#e9a13b', mins: 30, view: 'still', when: ['12-15', '01-06'], day: '01-06',
      name: L('Camell balancí', 'Camello balancín', 'Rocking camel'), tag: L('Dia de Reis', 'Día de Reyes', 'Three Kings\' Day'),
      need: ['box', 'plate', 'white', 'pencil', 'scissors', 'colours', 'glue'],
      steps: [
        L('Posa el plat damunt la cara llisa del cartó i ressegueix-lo.', 'Pon el plato sobre la cara lisa del cartón y dibuja su borde.', 'Put the plate on the plain side of the card and draw around it.'),
        L('Retalla el cercle.', 'Recorta el círculo.', 'Cut out the circle.'),
        L("Gira'l i doblega'l per la meitat: el dibuix de la capsa queda a dins.", 'Dale la vuelta y dóblalo por la mitad: el dibujo de la caja queda dentro.', 'Turn it over and fold it in half: the box picture ends up inside.'),
        L("Obre'l un poc i posa'l dret, amb el plec a dalt. Es gronxa!", 'Ábrelo un poco y ponlo de pie, con el pliegue arriba. ¡Se balancea!', 'Open it a little and stand it up, fold on top. It rocks!'),
        L('Dibuixa un camell al cartó que sobra, amb les potes ben gruixades.', 'Dibuja un camello en el cartón que sobra, con las patas bien gruesas.', 'Draw a camel on the leftover card, with nice thick legs.'),
        L("Retalla'l i pinta'l.", 'Recórtalo y píntalo.', 'Cut it out and colour it.'),
        L('Aferra les potes al mig cercle. Que no surtin per baix!', 'Pega las patas al medio círculo. ¡Que no salgan por abajo!', "Glue the legs on the half circle. They mustn't stick out below!"),
        L('Dibuixa un rei al paper blanc, retalla\'l i aferra\'l darrere el gep.', 'Dibuja un rey en el papel blanco, recórtalo y pégalo detrás de la joroba.', 'Draw a king on white paper, cut him out and glue him behind the hump.'),
        L("Toca'l i es gronxa! Amb tres camells, ja tens la cavalcada.", '¡Tócalo y se balancea! Con tres camellos, ya tienes la cabalgata.', 'Give it a tap and it rocks! Make three and you have the Three Kings\' parade.'),
      ],
    },
    {
      id: 'dimoni', emoji: '😈', color: '#e5484d', mins: 20, view: 'still', when: ['12-27', '01-17'], day: '01-17',
      name: L('Dimoni xerraire', 'Dimoni parlanchín', 'Chatty dimoni'), tag: L('Sant Antoni', 'Sant Antoni', 'Sant Antoni'),
      need: ['white', 'pencil', 'scissors', 'colours'],
      steps: [
        L('Doblega el full per la meitat, com un llibre.', 'Dobla el folio por la mitad, como un libro.', 'Fold the sheet in half, like a book.'),
        L("Dibuixa mitja cara de dimoni, amb una banya i una orella. El plec és el mig de la cara.", 'Dibuja media cara de dimoni, con un cuerno y una oreja. El pliegue es el centro de la cara.', 'Draw half a dimoni face, with one horn and one ear. The fold is the middle of the face.'),
        L("Retalla els dos papers junts. No tallis el plec!", 'Recorta los dos papeles juntos. ¡No cortes el pliegue!', "Cut both layers together. Don't cut the fold!"),
        L('La boca: mesura tres dits des del plec i fes un tall recte.', 'La boca: mide tres dedos desde el pliegue y haz un corte recto.', 'The mouth: measure three fingers from the fold and cut straight.'),
        L('Doblega les dues puntes del tall: una cap amunt i una cap avall. Marca-ho fort!', 'Dobla las dos puntas del corte: una hacia arriba y otra hacia abajo. ¡Márcalo fuerte!', 'Fold the two points of the cut: one up and one down. Press hard!'),
        L("Torna-les a lloc, gira el paper i doblega-les també per aquesta cara.", 'Vuelve a ponerlas en su sitio, gira el papel y dóblalas también por este lado.', 'Put them back, turn the paper over and fold them on this side too.'),
        L("Desdoblega-les i obre'l com un llibre. Estira els dos triangles cap a tu.", 'Desdóblalas y ábrelo como un libro. Tira de los dos triángulos hacia ti.', 'Unfold them and open it like a book. Pull the two triangles towards you.'),
        L("Tanca'l amb els triangles a dins i prem fort. Obre'l: ja té boca!", 'Ciérralo con los triángulos dentro y aprieta fuerte. Ábrelo: ¡ya tiene boca!', 'Close it with the triangles inside and press hard. Open it: it has a mouth!'),
        L("Pinta'l: ulls, celles, dents… com més graciós, millor!", 'Píntalo: ojos, cejas, dientes… ¡cuanto más gracioso, mejor!', 'Colour it: eyes, eyebrows, teeth… the funnier, the better!'),
        L("Agafa'l pels costats. Tanca'l un poc i obre'l: xerra!", 'Cógelo por los lados. Ciérralo un poco y ábrelo: ¡habla!', 'Hold it by the sides. Close it a little and open it: it talks!'),
      ],
    },
    {
      id: 'ghosts', when: ['10-01', '11-02'], day: '10-31', emoji: '👻', color: '#9b5de5', mins: 15, view: 'sway',
      name: L('Garlanda de fantasmes', 'Guirnalda de fantasmas', 'Ghost garland'),
      need: ['white', 'scissors', 'pencil', 'marker'],
      steps: [
        L('Talla un full per la meitat, pel costat llarg.', 'Corta un folio por la mitad, por el lado largo.', 'Cut a sheet in half the long way.'),
        L('Doblega la tira per la meitat.', 'Dobla la tira por la mitad.', 'Fold the strip in half.'),
        L('Doblega la punta de dalt cap enrere fins al plec, i la de baix cap a l\'altre costat: fa una ziga-zaga.', 'Dobla la punta de arriba hacia atrás hasta el pliegue, y la de abajo hacia el otro lado: sale un zigzag.', 'Fold the top end back to the fold, and the bottom end the other way: it makes a zigzag.'),
        L('Dibuixa un fantasma. Les mans han de tocar les dues vores!', 'Dibuja un fantasma. ¡Las manos tienen que tocar los dos bordes!', 'Draw a ghost. Its hands must touch both edges!'),
        L('Retalla el fantasma. No tallis les mans!', 'Recorta el fantasma. ¡No cortes las manos!', "Cut out the ghost. Don't cut the hands!"),
        L('Desplega a poc a poc… quants fantasmes!', 'Despliega poco a poco… ¡cuántos fantasmas!', 'Unfold slowly… so many ghosts!'),
        L('Dibuixa\'ls les cares: buuu!', 'Dibújales las caras: ¡buuu!', 'Draw their faces: boooo!'),
      ],
    },
    {
      id: 'mummy', when: ['10-01', '11-02'], day: '10-31', emoji: '🧻', color: '#e76f51', mins: 15, view: 'wobble',
      name: L('Mòmia de rotllo', 'Momia de rollo', 'Toilet-roll mummy'),
      need: ['roll', 'white', 'scissors', 'glue', 'marker'],
      steps: [
        L('Retalla tires llargues de paper blanc.', 'Recorta tiras largas de papel blanco.', 'Cut long strips of white paper.'),
        L('Posa cola per tot el rotllo.', 'Pon pegamento por todo el rollo.', 'Put glue all over the roll.'),
        L('Enrotlla les tires, un poc tortes. Deixa un forat per als ulls!', 'Enrolla las tiras, un poco torcidas. ¡Deja un hueco para los ojos!', 'Wrap the strips around, a bit wonky. Leave a gap for the eyes!'),
        L('Retalla dos cercles blancs i pinta un punt negre a cada un.', 'Recorta dos círculos blancos y pinta un punto negro en cada uno.', 'Cut two white circles and draw a black dot on each.'),
        L('Aferra els ulls al forat. Hola, mòmia!', 'Pega los ojos en el hueco. ¡Hola, momia!', 'Glue the eyes in the gap. Hello, mummy!'),
      ],
    },
    {
      id: 'snow', when: ['11-20', '02-28'], emoji: '❄️', color: '#3a86ff', mins: 10, view: 'twirl',
      name: L('Floc de neu', 'Copo de nieve', 'Paper snowflake'),
      need: ['white', 'scissors'],
      steps: [
        L('Fes un quadrat: doblega una punta fins a l\'altra vora i talla la tira que sobra.', 'Haz un cuadrado: dobla una esquina hasta el otro borde y corta la tira que sobra.', 'Make a square: fold a corner to the other edge and cut off the extra strip.'),
        L('Doblega el quadrat en triangle.', 'Dobla el cuadrado en triángulo.', 'Fold the square into a triangle.'),
        L('Doblega el triangle per la meitat.', 'Dobla el triángulo por la mitad.', 'Fold the triangle in half.'),
        L('Una altra vegada per la meitat!', '¡Otra vez por la mitad!', 'Fold it in half one more time!'),
        L('Retalla formetes als costats i arrodoneix la punta. No tallis tot el costat!', 'Recorta formas en los lados y redondea la punta. ¡No cortes todo el lado!', "Snip little shapes on the sides and round the end. Don't cut the whole side!"),
        L('Desplega a poc a poc… sorpresa!', 'Despliega poco a poco… ¡sorpresa!', 'Unfold slowly… surprise!'),
      ],
    },
    {
      id: 'star', when: ['11-20', '01-06'], any: true, emoji: '⭐', color: '#f4a261', mins: 20, view: 'spin',
      name: L('Estrella 3D', 'Estrella 3D', '3D star'),
      need: ['yellow', 'pencil', 'scissors'],
      steps: [
        L('Doblega el paper per la meitat.', 'Dobla el papel por la mitad.', 'Fold the paper in half.'),
        L('Dibuixa 5 punts com en un rellotge: a les 12, les 2, les 5, les 7 i les 10.', 'Dibuja cinco puntos como en un reloj: en las doce, las dos, las cinco, las siete y las diez.', 'Draw 5 dots like on a clock: at 12, 2, 5, 7 and 10.'),
        L('Uneix els punts saltant-ne un cada vegada: surt una estrella!', 'Une los puntos saltándote uno cada vez: ¡sale una estrella!', 'Join the dots, skipping one each time: a star appears!'),
        L('Retalla l\'estrella per la vora, amb el paper doblegat: en surten dues d\'iguals!', 'Recorta la estrella por el borde, con el papel doblado: ¡salen dos iguales!', 'Cut around the star with the paper still folded: you get two the same!'),
        L('Estrella 1: talla des de la punta de dalt fins al mig.', 'Estrella 1: corta desde la punta de arriba hasta el centro.', 'Star 1: cut from the top point to the middle.'),
        L('Estrella 2: talla des de baix, entre les dues potes, fins al mig.', 'Estrella 2: corta desde abajo, entre las dos patas, hasta el centro.', 'Star 2: cut from the bottom, between the two legs, to the middle.'),
        L('Encaixa-les creuades… i ja s\'aguanta dreta!', 'Encájalas cruzadas… ¡y ya se sostiene de pie!', 'Slide them together to make a cross… and it stands up!'),
      ],
    },
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = (t) => M.speak(M.spoken(M.t(t)), M.lang);
  let craft = null, step = 0, cheer = 0, lastPin = null, waiting = null, drawer = false, ideaAt = -1;
  let cutting = null, live = null, liveCut = false;
  // ?today=2027-01-05 shows the crafts of another day (to look at them, and for the tests)
  const forced = new URLSearchParams(location.search).get('today'), today = () => (/^\d{4}-\d\d-\d\d$/.test(forced || '') ? new Date(`${forced}T12:00`) : new Date());

  // ---------- Pinning ----------
  const loadBoard = board.load;
  // photos: the same photo, big and then smaller, or [] for the drawing. False: there is no room for it.
  function pin(photos, screen) {
    for (const photo of photos.length ? photos : [null]) {
      const item = { id: `p${Date.now()}`, craft: craft.id, date: new Date().toISOString(), photo, lv: 1 };
      if (photo) item.cut = [0, 0, 1, 0];               // already framed by her: the window goes in the middle
      if (screen) item.screen = 1;                      // made with her finger: the real one is still to come
      if (board.add(item) === 'ok') { lastPin = item.id; return true; }
    }
    return false;
  }

  // ---------- Tisoreta ----------
  function tisoSay(line, speak = true) {
    document.querySelectorAll('.tiso-say').forEach((b) => { b.textContent = M.t(line); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
    document.querySelectorAll('.tiso-host').forEach((h) => { h.classList.remove('snip'); void h.offsetWidth; h.classList.add('snip'); });
    if (speak) say(line);
  }

  // ---------- 3D-ish model of the finished craft ----------
  function model(c, live = false) {
    if (c.view === 'spin') {
      const half = [ART.star.half(), ART.star.half('#f2b705')];  // the crossing star is a shade darker
      return `<div class="p3d"><div class="spin">${[0, 90, 180, 270].map((a, i) => `<div class="hp" style="transform:rotateY(${a}deg)">${half[i % 2]}</div>`).join('')}</div></div>`;
    }
    return `<div class="p3d"><div class="${c.view}">${(live && ART[c.id].live || ART[c.id].preview)()}</div></div>`;
  }

  // ---------- Screens ----------
  const SCREENS = ['first', 'home', 'intro', 'build', 'done', 'cut', 'alive'];
  function show(name) {
    if (live && name !== 'alive') { live.stop(); live = null; }
    $('change').hidden = true;
    SCREENS.forEach((s) => { $(s).hidden = s !== name; });
    window.scrollTo(0, 0);
  }

  function renderHome() {
    const pins = loadBoard(), { now, rest, special } = CORE.season(CRAFTS, today()), real = toMake(pins);
    if (real) { [now, rest].forEach((l) => l.includes(real) && l.splice(l.indexOf(real), 1)); now.unshift(real); }   // first, the one she made on the screen
    const card = (c, i) => {
      const n = pins.filter((p) => p.craft === c.id).length;
      return `<button class="craft${i === 0 ? ' first' : ''}" data-id="${c.id}" style="--c:${c.color}">
        <span class="c-pic">${ART[c.id].preview()}</span>
        <span class="c-text">${i >= 0 && special && c.tag ? `<i class="c-tag">${M.t(c.tag)}</i>` : ''}<b>${M.t(c.name)}</b>
        <small>⏱️ ${c.mins}′ · ${stepsLabel(c)}${n ? ` · 📌${n}` : ''}</small></span></button>`;
    };
    $('crafts').innerHTML = `<h2 class="season">${special ? '✨ ' : ''}${M.t(special ? TEXT.now : TEXT.any)}</h2><div class="craft-row">${now.map(card).join('')}</div>
      ${rest.length ? `<button class="drawer-btn" id="drawer-btn" aria-expanded="${drawer}"><span>${M.t(TEXT.drawer)}</span><span class="peek">${rest.map((c) => c.emoji).join(' ')}</span></button>
      <div class="craft-row in-drawer"${drawer ? '' : ' hidden'}>${rest.map((c) => card(c, -1)).join('')}</div>` : ''}`;
    $('board-count').textContent = pins.length || '';
  }
  const toMake = (pins) => (pins.length && pins[0].screen ? CRAFTS.find((c) => c.id === pins[0].craft) : null);
  const stepsLabel = (c) => `${c.steps.length} ${M.t(L('passos', 'pasos', 'steps'))}`;

  function openIntro(c) {
    craft = c;
    show('intro');
    renderIntro();
    tisoSay(c.light ? SAY.lantern : SAY.ready);
  }
  function renderIntro() {
    $('intro-title').textContent = `${craft.emoji} ${M.t(craft.name)}`;
    $('intro-model').innerHTML = model(craft);
    playOnce($('intro-model'));
    $('need-title').textContent = M.t(TEXT.need);
    $('need').innerHTML = craft.need.map((k) => {
      const m = MAT[k];
      const icon = m.paper ? `<span class="swatch" style="background:${m.paper}"></span>` : `<span class="m-e">${m.e}</span>`;
      return `<li${M.t(m.t).length > 16 ? ' class="wide"' : ''}>${icon}<span>${M.t(m.t)}</span></li>`;
    }).join('');
    $('go').textContent = `✂️ ${M.t(TEXT.go)}`;
    $('intro-light').hidden = !craft.light;             // the night she uses it, with no need to go through the steps again
    $('intro-light').setAttribute('aria-label', M.t(TEXT.light));
    const prize = $('play-for');                         // the prize she plays for, when the screen has room for it
    prize.hidden = false;
    M.world.shadow(prize, 'crafts');
    prize.hidden = document.documentElement.scrollHeight > window.innerHeight + 1;
  }

  function openStep(i, speak = true, keepCheer = false) {
    step = i; ideaAt = -1;
    show('build');
    if (!keepCheer) document.querySelector('.fet-row .tiso-say').textContent = '';
    renderStep();
    if (speak) say(craft.steps[step]);
  }
  function renderStep() {
    const n = craft.steps.length;
    $('step-num').textContent = step + 1;
    $('step-of').textContent = `/ ${n}`;
    $('progress').innerHTML = craft.steps.map((_, k) => `<span class="${k < step ? 'on' : k === step ? 'now' : ''}"></span>`).join('');
    $('art').innerHTML = ART[craft.id].steps[step]();
    playOnce($('art'));
    $('caption').textContent = M.t(craft.steps[step]);
    renderIdea();
    $('fet').textContent = `✅ ${M.t(TEXT.done)}`;
  }
  // Some steps come with ideas (what to write in the fortune teller): each tap, another one.
  const ideas = () => (craft.ideas || {})[step];
  function renderIdea() {
    $('idea').hidden = !ideas();
    $('build').classList.toggle('with-idea', !!ideas());
    if (ideas()) $('idea').textContent = `💡 ${M.t(ideaAt < 0 ? TEXT.idea : ideas()[ideaAt % ideas().length])}`;
  }
  // Starts the drawing just put on the screen. The browser must lay it out first: Chrome does not repaint a moving drawing
  // whose clock started before its first layout, and it stood still for its whole first loop.
  // With "reduce motion" it plays once and stays on its last picture; a tap plays it again.
  let still = 0;
  function playOnce(box) {
    clearTimeout(still);
    const s = box.querySelector('svg[data-secs]');
    if (!s || !s.setCurrentTime) return;
    s.getBoundingClientRect();                        // lays it out now: keep it before the clock starts
    s.setCurrentTime(0); s.unpauseAnimations();
    if (M.calm) still = setTimeout(() => { s.pauseAnimations(); s.setCurrentTime(s.dataset.secs * 0.985); }, s.dataset.secs * 985);
  }
  function finish() {
    show('done');
    renderDone();
    M.sounds.win();
    M.confetti();
    tisoSay(craft.light ? SAY.lantern : SAY.photo, false);
    M.speak(M.spoken(`${M.t(TEXT.finished)} ${M.t(craft.light ? SAY.lantern : SAY.photo)}`), M.lang);
  }
  function renderDone() {
    $('done-model').innerHTML = model(craft, true);
    playOnce($('done-model'));
    $('light-btn').hidden = !craft.light;
    $('light-btn').textContent = `💡 ${M.t(TEXT.light)}`;
    $('done-text').textContent = M.t(TEXT.finished);
    $('photo-btn').textContent = `📷 ${M.t(TEXT.photo)}`;
    $('nophoto-btn').textContent = `📌 ${M.t(TEXT.noPhoto)}`;
  }

  // ---------- 💡 The phone is the lantern's flame ----------
  // The whole screen glows warm and trembles a little, slowly (never a flash); it stays on while the browser allows it.
  let lock = null, asking = false, oldFocus = null;
  async function awake() {
    const wanted = () => !$('light').hidden && !document.hidden;
    if (!wanted()) { if (lock) lock.release().catch(() => {}); lock = null; return; }
    if (!navigator.wakeLock || asking || (lock && !lock.released)) return;
    asking = true;
    try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; /* low battery, or not allowed */ }
    asking = false;
    if (!wanted()) awake();
  }
  document.addEventListener('visibilitychange', awake);
  function lightOn() {
    M.sounds.pop();
    oldFocus = document.activeElement;
    $('light').classList.remove('out');
    $('light').hidden = false;
    renderLight();
    M.busy(true);                                     // no update reloads the page while it is a lantern
    M.music.duck(true);
    say(SAY.over);
    $('light-off').focus({ preventScroll: true });
    awake();
  }
  function renderLight() {
    $('light-hint').textContent = M.t(SAY.over);
    $('light-off').textContent = `🌬️ ${M.t(TEXT.blow)}`;
  }
  function lightOff() {
    if ($('light').hidden || $('light').classList.contains('out')) return;
    M.hush();
    M.sounds.pop();
    $('light').classList.add('out');                  // the flame bends, goes out and leaves a wisp of smoke
    setTimeout(() => {
      $('light').hidden = true;
      M.busy(false);
      M.music.duck(false);
      awake();
      if (oldFocus) oldFocus.focus({ preventScroll: true });
    }, M.calm ? 0 : 900);
  }

  // ---------- Cork board overlay ----------
  function openBoard() {
    $('board').hidden = false;
    $('board').scrollTop = 0;
    renderBoard();
  }
  function renderBoard() {
    const pins = loadBoard();
    $('board-gift').hidden = !M.world.parcels('crafts').length;    // she left before opening it: it waits here too
    $('board-gift').href = M.world.url('crafts');
    $('board-title').textContent = `📌 ${M.t(TEXT.board)}`;
    $('pins').innerHTML = pins.length ? pins.map((p, i) => {
      const c = CRAFTS.find((x) => x.id === p.craft) || CRAFTS[0];
      const pic = p.photo ? `<img src="${p.photo}" alt="" decoding="async">` : `<span class="pin-art" style="background:${c.color}22">${ART[c.id].preview()}</span>`;
      return `<button class="polaroid${p.id === lastPin ? ' new' : ''}" data-id="${p.id}" style="--r:${[-4, 3, -2, 5, -5, 2][i % 6]}deg">
        <span class="tack"></span>${pic}<small>${c.emoji} ${esc(M.t(c.name))}<br>${dateOf(p)}</small></button>`;
    }).join('') : `<p class="empty">${M.t(TEXT.empty)}</p>`;
    lastPin = null;
  }
  const dateOf = (p) => (p.date ? new Date(p.date).toLocaleDateString(M.lang) : '');
  function openZoom(id) {
    const p = loadBoard().find((x) => x.id === id);
    if (!p) return;
    const c = CRAFTS.find((x) => x.id === p.craft) || CRAFTS[0];
    $('zoom-pic').innerHTML = p.photo ? `<img src="${p.photo}" alt="">` : `<span class="pin-art big" style="background:${c.color}22">${ART[c.id].preview()}</span>`;
    $('zoom-name').textContent = `${c.emoji} ${M.t(c.name)} · ${dateOf(p)}`;
    $('zoom').dataset.id = id;
    $('zoom-alive').textContent = `✨ ${M.t(TEXT.alive)}`;
    $('zoom').hidden = false;
  }

  // ---------- Wiring ----------
  $('crafts').addEventListener('click', (e) => {
    if (e.target.closest('#drawer-btn')) {
      drawer = !drawer;
      M.sounds.pop();
      renderHome();
      if (drawer) document.querySelector('.in-drawer').scrollIntoView({ block: 'nearest', behavior: M.calm ? 'auto' : 'smooth' });
      $('drawer-btn').focus({ preventScroll: true });
      return;
    }
    const b = e.target.closest('.craft');
    if (!b) return;
    M.sounds.pop();
    openIntro(CRAFTS.find((c) => c.id === b.dataset.id));
  });
  $('intro-back').addEventListener('click', () => { M.sounds.pop(); show('home'); renderHome(); });
  $('go').addEventListener('click', () => { M.sounds.pop(); openStep(0); });
  $('step-back').addEventListener('click', () => {
    M.sounds.pop();
    if (step === 0) { show('intro'); renderIntro(); } else openStep(step - 1);
  });
  $('step-say').addEventListener('click', () => say(craft.steps[step]));
  $('art').addEventListener('click', () => playOnce($('art')));   // from the beginning again
  $('idea').addEventListener('click', () => {
    ideaAt = ideaAt < 0 ? Math.floor(Math.random() * ideas().length) : ideaAt + 1;
    M.sounds.pop();
    renderIdea();
    say(ideas()[ideaAt % ideas().length]);
  });
  ['light-btn', 'intro-light'].forEach((id) => $(id).addEventListener('click', lightOn));
  $('light-off').addEventListener('click', lightOff);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lightOff(); });
  $('fet').addEventListener('click', () => {
    if ($('fet').disabled) return;
    $('fet').disabled = true;
    M.sounds.match();
    tisoSay(SAY.cheers[cheer++ % SAY.cheers.length], false);
    $('progress').children[step].className = 'on';
    setTimeout(() => {
      $('fet').disabled = false;
      if (step + 1 < craft.steps.length) openStep(step + 1, true, true); else finish();
    }, 900);
  });

  // a photo of the real craft, shrunk so many fit on the device
  $('photo-btn').addEventListener('click', () => { M.sounds.pop(); $('photo-in').click(); });
  $('photo-in').addEventListener('change', () => {
    const file = $('photo-in').files[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');   // a light copy to work on
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      $('photo-in').value = '';
      openCut(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); $('photo-in').value = ''; };
    img.src = url;
  });
  $('nophoto-btn').addEventListener('click', () => { M.sounds.pop(); pinAndShow([]); });
  function pinAndShow(photos) {
    if (!pin(photos)) { askRoom(photos); return; }
    reward(lastPin, 1);
    const photo = photos[0] || (waiting || [])[0] || null;    // with no room for her photo, the drawing is pinned, but the one that comes alive is hers
    waiting = null;
    $('full').hidden = true;
    renderHome();
    openAlive(lastPin, photo);
  }

  // ---------- ✂️ The window: she slides the photo under it, and it is cut out with the shape of her craft ----------
  // src: the photo (a canvas or a picture); pin: the one on the board it belongs to, when it was already there
  function openCut(src, pin = null) {
    cutting = { src, pin: pin && pin.id, cut: pin && pin.cut ? [...pin.cut] : [0, 0, 1, 0], mask: null };
    if (pin) craft = CRAFTS.find((c) => c.id === pin.craft) || CRAFTS[0];
    show('cut');
    renderCut();
    tisoSay(SAY.window);
  }
  function renderCut() {
    $('cut-title').textContent = `${craft.emoji} ${M.t(craft.name)}`;
    $('cut-go').textContent = `✂️ ${M.t(TEXT.cutIt)}`;
    paintCut();
  }
  function paintCut() {
    const c = $('cut-win'), g = c.getContext('2d'), q = c.width / LIVE.FW;
    if (!cutting.mask) {
      const m = cutting.mask = document.createElement('canvas'), k = (m.width = c.width, m.height = c.height, m.getContext('2d'));
      k.scale(q, q);
      k.fillStyle = 'rgba(28, 62, 48, .78)'; k.fillRect(0, 0, LIVE.FW, LIVE.FH);
      const r = LIVE.room(craft.id);
      LIVE.shape(k, craft.id, { stroke: '#fff', width: r + 8 });
      k.globalCompositeOperation = 'destination-out';
      LIVE.shape(k, craft.id, { fill: '#000', stroke: '#000', width: r });
    }
    g.setTransform(q, 0, 0, q, 0, 0);
    g.fillStyle = '#efe6d8'; g.fillRect(0, 0, LIVE.FW, LIVE.FH);
    LIVE.photoAt(g, cutting.src, cutting.cut);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cutting.mask, 0, 0);
  }
  const limit = (v, a, b) => Math.max(a, Math.min(b, v));
  function moveCut(dx, dy, k = 1) {
    const c = cutting.cut;
    c[2] = limit(c[2] * k, 0.5, 5);
    c[0] = limit((c[0]) * (k === 1 ? 1 : c[2] > 0.5 && c[2] < 5 ? k : 1) + dx, -LIVE.FW * c[2] * 0.6, LIVE.FW * c[2] * 0.6);
    c[1] = limit((c[1]) * (k === 1 ? 1 : c[2] > 0.5 && c[2] < 5 ? k : 1) + dy, -LIVE.FH * c[2] * 0.6, LIVE.FH * c[2] * 0.6);
    paintCut();
  }
  const fingers = new Map();
  $('cut-win').addEventListener('pointerdown', (e) => { try { $('cut-win').setPointerCapture(e.pointerId); } catch (_) { /* a test's finger */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  $('cut-win').addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId);
    if (!was || !cutting) return;
    const q = LIVE.FW / $('cut-win').clientWidth, now = [e.clientX, e.clientY], other = [...fingers].find(([id]) => id !== e.pointerId);
    fingers.set(e.pointerId, now);
    const n = fingers.size > 1 ? 2 : 1;                       // two fingers: also bigger and smaller
    const far = (p) => Math.hypot(p[0] - other[1][0], p[1] - other[1][1]) || 1;
    moveCut((now[0] - was[0]) * q / n, (now[1] - was[1]) * q / n, other ? far(now) / far(was) : 1);
  });
  ['pointerup', 'pointercancel'].forEach((n) => $('cut-win').addEventListener(n, (e) => fingers.delete(e.pointerId)));
  $('cut-less').addEventListener('click', () => { M.sounds.pop(); moveCut(0, 0, 1 / 1.15); });
  $('cut-more').addEventListener('click', () => { M.sounds.pop(); moveCut(0, 0, 1.15); });
  $('cut-turn').addEventListener('click', () => { M.sounds.flip(); const c = cutting.cut; c[3] = (c[3] + 1) % 4; [c[0], c[1]] = [-c[1], c[0]]; moveCut(0, 0); });
  $('cut-back').addEventListener('click', () => { M.sounds.pop(); const p = cutting.pin; cutting = null; if (p) { show('home'); renderHome(); openBoard(); } else { show('done'); renderDone(); } });
  $('cut-go').addEventListener('click', () => {
    if (!cutting) return;
    const { src, pin, cut } = cutting;
    M.sounds.flip();
    cutting = null;
    if (pin) { board.update(pin, { cut: cut.map((n) => Math.round(n * 1000) / 1000) }); openAlive(pin); return; }
    const shot = (W, H, q) => {                                // what she framed is what the board keeps
      const c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = W; c.height = H; g.scale(W / LIVE.FW, H / LIVE.FH);
      g.fillStyle = '#efe6d8'; g.fillRect(0, 0, LIVE.FW, LIVE.FH);
      LIVE.photoAt(g, src, cut);
      return c.toDataURL('image/jpeg', q);
    };
    pinAndShow([shot(360, 480, 0.72), shot(270, 360, 0.66), shot(210, 280, 0.6)]);   // the smaller ones, for a board that is nearly full
  });

  // ---------- ✨ Cobra vida! ----------
  // lv, kept with her craft: 1 made · 2 tried · 3 changed and tried again
  // Its prize on the island (docs/WORLD.md): made brings one, tried gives it its trick, changed and tried again makes it golden.
  // One craft, one prize: the pin remembers which, so another day goes on with the same one.
  function reward(id, lv) {
    const W = M.world, p = pinOf(id);
    if (!p) return;
    if (!p.prize) { const got = W.win('crafts', lv); if (got) board.update(id, { prize: got.prize }); return; }
    if ((W.levels('crafts')[p.prize] || 0) >= lv) return;
    const mine = (W.state().c.crafts || {}).t;                    // the one she chose to play for waits for the next craft
    W.choose('crafts', p.prize);
    W.win('crafts', lv);
    if (mine && mine !== p.prize) W.choose('crafts', mine);
  }
  const pinOf = (id) => loadBoard().find((p) => p.id === id);
  let aliveId = null, line = null, stage = 0, token = 0;       // stage: 0 play · 1 tried, the button to change one thing · 2 changed
  function openAlive(id, photo) {
    const p = pinOf(id);
    if (!p) { show('home'); renderHome(); return; }
    craft = CRAFTS.find((c) => c.id === p.craft) || CRAFTS[0];
    aliveId = id; lastPin = id; stage = 0; line = null;
    const src = photo || p.photo || null, me = ++token;
    liveCut = !!p.photo;
    $('board').hidden = $('zoom').hidden = $('full').hidden = $('change').hidden = true;
    if (live) { live.stop(); live = null; }
    show('alive');
    renderAlive();
    live = LIVE.play($('stage'), {
      id: craft.id, photo: src, cut: p.cut, wishes: Object.values((CRAFTS[0].ideas || {})).flat(),
      say: (t, then) => { if (me !== token) return; line = t; $('alive-say').textContent = M.t(t); M.speak(M.spoken(M.t(t)), M.lang, then && { onend: then }); },
      awake: () => { if (me === token) { line = LIVE.WORDS[craft.id].play; renderAlive(); say(line); } },
      tried: () => { if (me === token) { reach(2); if (stage < 1) { stage = 1; line = SAY.tried; renderAlive(); setTimeout(() => { if (me === token && stage === 1 && $('change').hidden) say(SAY.tried); }, 2600); } } },
    });
    live.ready.catch((e) => { console.warn(e); if (me === token) toBoard(); });   // a photo that no longer opens
  }
  function reach(lv) {
    const p = pinOf(aliveId), best = Math.max(lv, (p && p.lv) || 1);
    if (!p) return;
    if (best !== p.lv) board.update(aliveId, { lv: best });
    reward(aliveId, best);                                        // also a craft from before the island: it brings its prize now
  }
  function renderAlive() {
    const lv = Math.max((pinOf(aliveId) || {}).lv || 1, stage + 1);
    $('alive-title').textContent = `${craft.emoji} ${M.t(craft.name)}`;
    $('alive-cut').hidden = !liveCut;
    $('alive-say').textContent = line ? M.t(line) : '';
    $('alive-steps').hidden = stage > 0;
    $('alive-steps').innerHTML = [['✂️', W('Feta', 'Hecha', 'Made')], ['▶️', W('Provada', 'Probada', 'Tried')], ['🔁', W('Canviada', 'Cambiada', 'Changed')]].map(([e, t], i) => `<span class="${lv > i ? 'on' : ''}">${e} ${M.t(t)}</span>`).join('');
    const gift = stage === 2 && M.world.parcels('crafts').length > 0;    // done: the parcel is the big button, the board a small one
    $('alive-next').hidden = stage === 0;
    $('alive-next').classList.toggle('mini', gift);
    $('alive-next').setAttribute('aria-label', M.t(stage === 2 ? TEXT.toBoard : TEXT.change));
    $('alive-next').textContent = stage !== 2 ? `🔁 ${M.t(TEXT.change)}` : gift ? '📌' : `📌 ${M.t(TEXT.toBoard)}`;
    $('alive-gift').hidden = !gift;
    if (gift) M.world.gift($('alive-gift'), 'crafts');
  }
  const W = (ca, es, en) => ({ ca, es, en });                  // short words to read, never said
  $('alive-back').addEventListener('click', () => { M.sounds.pop(); toBoard(); });
  $('alive-say-btn').addEventListener('click', () => { if (line) say(line); });
  $('alive-cut').addEventListener('click', () => {
    M.sounds.pop();
    const p = pinOf(aliveId), img = new Image();
    img.onload = () => openCut(img, p);
    img.src = p.photo;
  });
  $('alive-next').addEventListener('click', () => { M.sounds.pop(); if (stage === 2) toBoard(); else openChange(); });
  function toBoard() { token++; M.hush(); show('home'); renderHome(); openBoard(); }

  // One thing to change in the real craft, try it again and tap what she saw. Nothing is marked: the one on the screen does what she says.
  let asking2 = false;
  function openChange() { asking2 = false; $('change').hidden = false; $('change').scrollTop = 0; renderChange(); say(LIVE.WORDS[craft.id].change); }
  function renderChange() {
    const w = LIVE.WORDS[craft.id];
    $('change-pic').innerHTML = ART[craft.id].preview();
    $('change-text').textContent = M.t(asking2 ? w.ask : w.change);
    $('change-did').hidden = $('change-later').hidden = asking2;
    $('change-light').hidden = asking2 || !craft.light;
    $('change-light').textContent = `💡 ${M.t(TEXT.light)}`;
    $('change-did').textContent = `✅ ${M.t(TEXT.didIt)}`;
    $('change-later').textContent = M.t(TEXT.later);
    $('change-saw').hidden = !asking2;
    $('change-saw').innerHTML = asking2 ? w.saw.map(([e, t], i) => `<button data-i="${i}"><span>${e}</span>${M.t(LIVE.words(t))}</button>`).join('') : '';
  }
  $('change-light').addEventListener('click', lightOn);
  $('change-later').addEventListener('click', () => { M.sounds.pop(); M.hush(); $('change').hidden = true; });
  $('change-did').addEventListener('click', () => { M.sounds.pop(); asking2 = true; renderChange(); say(LIVE.WORDS[craft.id].ask); });
  $('change-saw').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    $('change').hidden = true;
    reach(3);
    stage = 2; line = LIVE.WORDS[craft.id].tiso;
    renderAlive();
    M.sounds.match();
    M.confetti();
    say(line);
    if (live) live.act(+b.dataset.i);
  });
  // No room for the photo: it waits, in sight, until she says what to do. Nothing is ever taken off by itself.
  function askRoom(photos) {
    waiting = photos;
    $('board').hidden = true;
    $('full').hidden = false;
    renderFull();
    M.speak(M.spoken(M.t(SAY.full)), M.lang);
  }
  function renderFull() {
    $('full-pic').hidden = $('full-draw').hidden = !waiting.length;
    if (waiting.length) $('full-pic').src = waiting[0];
    $('full-title').textContent = M.t(TEXT.full);
    $('full-why').textContent = M.t(TEXT.fullWhy);
    $('full-room').textContent = `🧹 ${M.t(TEXT.makeRoom)}`;
    $('full-draw').textContent = `🎨 ${M.t(TEXT.asDrawing)}`;
    $('full-room').hidden = !loadBoard().length;
  }
  $('full-room').addEventListener('click', () => { M.sounds.pop(); $('full').hidden = true; openBoard(); say(SAY.choose); });
  $('full-draw').addEventListener('click', () => { M.sounds.pop(); pinAndShow([]); });

  $('board-btn').addEventListener('click', () => { M.sounds.pop(); openBoard(); });
  $('board-close').addEventListener('click', () => { M.sounds.pop(); $('board').hidden = true; if (waiting) askRoom(waiting); else renderHome(); });
  $('pins').addEventListener('click', (e) => {
    const b = e.target.closest('.polaroid');
    if (b) { M.sounds.pop(); openZoom(b.dataset.id); }
  });
  $('zoom-close').addEventListener('click', () => { M.sounds.pop(); $('zoom').hidden = true; });
  // any craft of the board, also those pinned before this existed: a photo goes through the window the first time
  $('zoom-alive').addEventListener('click', () => {
    const p = pinOf($('zoom').dataset.id);
    if (!p) return;
    M.sounds.pop();
    if (!p.photo || p.cut) { openAlive(p.id); return; }
    const img = new Image();
    img.onload = () => { $('zoom').hidden = $('board').hidden = true; openCut(img, p); };
    img.src = p.photo;
  });
  $('zoom-del').addEventListener('click', () => {
    if (!confirm(M.t(TEXT.remove))) return;
    board.remove($('zoom').dataset.id);
    $('zoom').hidden = true;
    if (waiting) { pinAndShow(waiting); return; }     // the photo that was waiting goes up
    renderBoard();
    renderHome();
  });

  // ---------- The first round ----------
  let first = null;
  function startFirst() {
    craft = CRAFTS.find((c) => c.id === 'snow');
    document.body.classList.add('first-round');
    show('first');
    let flake = null;
    first = window.CRAFT_FIRST.play($('first'), {
      unfold: craft.steps[craft.steps.length - 1],
      made: (mine) => {                                           // her flake as the camera would see it, on a dark table: on the board, and its parcel is hers already
        flake = mine;
        const c = document.createElement('canvas'), g = c.getContext('2d'), r = 1.04 * 0.96 * 96 * ART.snow.fit[0];
        c.width = LIVE.FW; c.height = LIVE.FH;
        g.fillStyle = '#2b3f7a'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(mine, c.width / 2 - r, c.height / 2 - r, 2 * r, 2 * r);
        if (pin([c.toDataURL('image/jpeg', 0.8)], true)) { aliveId = lastPin; reward(aliveId, 1); } else M.world.win('crafts', 1);
      },
      tried: () => { if (aliveId) reach(2); },
      end: () => {
        $('first-flake').append(flake);
        renderFirst();
        M.world.gift($('win-gift'), 'crafts');
        $('win').hidden = false;
        M.sounds.win();
        M.confetti(['❄️', '⭐', '✨']);
        M.speak(M.spoken(`${M.t(FIRST.mine)} ${M.t(FIRST.real)}`), M.lang);
      },
    });
  }
  function renderFirst() {
    $('win-text').textContent = M.t(FIRST.mine);
    $('first-real').textContent = M.t(FIRST.real);
  }

  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    document.querySelectorAll('.tiso-name').forEach((el) => { el.textContent = NAME[M.lang]; });
    if (first) { first.relabel(); renderFirst(); }
    if (!$('home').hidden) renderHome();
    if (!$('intro').hidden) renderIntro();
    if (!$('build').hidden) renderStep();
    if (!$('done').hidden) renderDone();
    if (!$('board').hidden) renderBoard();
    if (!$('full').hidden) renderFull();
    if (!$('light').hidden) renderLight();
    if (!$('cut').hidden && cutting) renderCut();
    if (!$('alive').hidden) { renderAlive(); if (live) live.relabel(); }
    if (!$('change').hidden) renderChange();
  }
  document.querySelectorAll('.tiso-host').forEach((h) => { h.innerHTML = window.TISORETA_SVG; });
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.music.button($('music'));
  M.music.play('workshop');
  if (firstVisit) startFirst(); else show('home');
  renderText();
  if (!firstVisit) tisoSay(toMake(loadBoard()) ? FIRST.today : SAY.hello, false);
  window.__crafts = () => ({ craft, step, CRAFTS, board: loadBoard(), openIntro: (id) => openIntro(CRAFTS.find((c) => c.id === id)), openStep, finish, pinAndShow, openBoard, openAlive, openCut, openChange, stage, line, first: first && first.now() }); // for automated testing
})();
