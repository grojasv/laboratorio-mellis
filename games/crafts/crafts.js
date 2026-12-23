// Taller Mellis: real paper crafts, IKEA-style. Tisoreta shows each step, she builds it on the table
// and taps ✅ Fet!; at the end a photo of her craft is pinned on the cork board.
// A creative activity: no hearts, no wrong answers (CLAUDE.md, Mellis rule exception 8).
(() => {
  const M = window.Mellis;
  const ART = window.CRAFT_ART;
  const L = (ca, es, en) => ({ ca, es, en });
  const CORE = window.CRAFT_CORE;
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
    finished: L('Ho has fet tu sola!', '¡Lo has hecho tú sola!', 'You made it yourself!'),
    photo: L('Fes-li una foto', 'Hazle una foto', 'Take a photo'),
    noPhoto: L('Penja-ho sense foto', 'Cuélgalo sin foto', 'Pin it without a photo'),
    board: L('El nostre suro', 'Nuestro corcho', 'Our cork board'),
    empty: L('Encara no hi ha res penjat. Fes una manualitat!', 'Todavía no hay nada colgado. ¡Haz una manualidad!', 'Nothing pinned yet. Make a craft!'),
    remove: L('La treim del suro?', '¿Quitarla del corcho?', 'Take it off the board?'),
    full: L('El suro és ple!', '¡El corcho está lleno!', 'The board is full!'),
    fullWhy: L('Cap foto no es perd: tu tries.', 'No se pierde ninguna foto: tú eliges.', 'No photo gets lost: you choose.'),
    makeRoom: L('Trec una foto vella', 'Quito una foto vieja', 'Take an old one off'),
    asDrawing: L('Hi penj un dibuix', 'Cuelgo un dibujo', 'Pin a drawing'),
  };
  const SAY = {
    hello: L('Hola! Soc na Tisoreta. Què feim avui?', '¡Hola! Soy Tijereta. ¿Qué hacemos hoy?', "Hi! I'm Snippy. What shall we make today?"),
    ready: L('Primer, prepara-ho tot a la taula!', '¡Primero, prepáralo todo en la mesa!', 'First, get everything ready on the table!'),
    cheers: [
      L('Snip-snap, perfecte!', '¡Snip-snap, perfecto!', 'Snip-snap, perfect!'),
      L('Molt bé!', '¡Muy bien!', 'Great job!'),
      L('Quina traça!', '¡Qué maña!', 'So crafty!'),
      L('Ets una artista!', '¡Eres una artista!', "You're an artist!"),
      L('Genial, la següent!', '¡Genial, la siguiente!', 'Awesome, next one!'),
    ],
    photo: L('Fes-li una foto i la penjarem al suro!', '¡Hazle una foto y la colgaremos en el corcho!', "Take a photo and we'll pin it on the board!"),
    lantern: L('El telèfon farà de flama. Mai una espelma, que el paper crema!', 'El teléfono hará de llama. ¡Nunca una vela, que el papel arde!', 'The phone will be the flame. Never a candle: paper burns!'),
    over: L("Posa el telèfon dret, amb un mitjó a cada costat, i tapa'l amb el fanalet.", 'Pon el teléfono de pie, con un calcetín a cada lado, y tápalo con el farolillo.', 'Stand the phone up, with a sock on each side, and put the lantern over it.'),
    full: L('El suro és ple! Vols treure una foto vella, o penjam un dibuix?', '¡El corcho está lleno! ¿Quieres quitar una foto vieja, o colgamos un dibujo?', 'The board is full! Take an old photo off, or shall we pin a drawing?'),
    choose: L('Toca la foto que vulguis treure.', 'Toca la foto que quieras quitar.', 'Tap the photo you want to take off.'),
    pinned: L('Penjada! Que bonica!', '¡Colgada! ¡Qué bonita!', 'Pinned! So pretty!'),
  };
  const NAME = { ca: 'Tisoreta', es: 'Tijereta', en: 'Snippy' };

  // materials: emoji + name (paper ones get a colour swatch)
  const MAT = {
    white: { paper: '#ffffff', t: L('Paper blanc', 'Papel blanco', 'White paper') },
    yellow: { paper: '#ffd23f', t: L('Paper groc (millor si és gruixut, o una capsa de cereals)', 'Papel amarillo (mejor si es grueso, o una caja de cereales)', 'Yellow paper (thick is best, or a cereal box)') },
    scissors: { e: '✂️', t: L('Tisores', 'Tijeras', 'Scissors') },
    pencil: { e: '✏️', t: L('Llapis', 'Lápiz', 'Pencil') },
    marker: { e: '🖊️', t: L('Retolador negre', 'Rotulador negro', 'Black marker') },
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
        L("Escriu un número a cada triangle, de l'u al vuit.", 'Escribe los números del 1 al 8, uno en cada triángulo.', 'Write the numbers 1 to 8, one in each triangle.'),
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
      name: L('Fanalet dels Reis', 'Farolillo de los Reyes', 'Three Kings lantern'), tag: L('Nit de Reis', 'Noche de Reyes', 'Kings’ Night'),
      need: ['white2', 'colours', 'scissors', 'pencil', 'glue', 'phone'],
      steps: [
        L("Pinta una cara d'un full, ben plena de color.", 'Pinta una cara de un folio, bien llena de color.', 'Colour one side of a sheet, all over.'),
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
      name: L('Camell balancí', 'Camello balancín', 'Rocking camel'), tag: L('Dia de Reis', 'Día de Reyes', 'Kings’ Day'),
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
        L("Toca'l i es gronxa! Amb tres camells, ja tens la cavalcada.", '¡Tócalo y se balancea! Con tres camellos, ya tienes la cabalgata.', 'Give it a tap and it rocks! Make three and you have the Kings’ parade.'),
      ],
    },
    {
      id: 'ghosts', when: ['10-01', '11-02'], day: '10-31', emoji: '👻', color: '#9b5de5', mins: 15, view: 'sway',
      name: L('Garlanda de fantasmes', 'Guirnalda de fantasmas', 'Ghost garland'),
      need: ['white', 'scissors', 'pencil', 'marker'],
      steps: [
        L('Talla un full per la meitat, pel costat llarg.', 'Corta un folio por la mitad, por el lado largo.', 'Cut a sheet in half the long way.'),
        L('Doblega la tira per la meitat.', 'Dobla la tira por la mitad.', 'Fold the strip in half.'),
        L('Doblega la punta de dalt cap enrere fins al plec, i la de baix cap a l\'altre costat: fa una ziga-zaga.', 'Dobla la punta de arriba hacia atrás hasta el pliegue, y la de abajo hacia el otro lado: hace un zigzag.', 'Fold the top end back to the fold, and the bottom end the other way: it makes a zigzag.'),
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
        L('Retalla dos cercles blancs i pinta un punt negre a cada un.', 'Recorta dos círculos blancos y pinta un punto negro.', 'Cut two white circles and draw a black dot on each.'),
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
        L('Una altra vegada per la meitat!', '¡Otra vez por la mitad!', 'In half one more time!'),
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
        L('Dibuixa 5 punts com en un rellotge: a les 12, les 2, les 5, les 7 i les 10.', 'Dibuja 5 puntos como en un reloj: en las 12, las 2, las 5, las 7 y las 10.', 'Draw 5 dots like on a clock: at 12, 2, 5, 7 and 10.'),
        L('Uneix els punts saltant-ne un cada vegada: surt una estrella!', 'Une los puntos saltándote uno cada vez: ¡sale una estrella!', 'Join the dots, skipping one each time: a star appears!'),
        L('Retalla l\'estrella per la vora, amb el paper doblegat: en surten dues d\'iguals!', 'Recorta la estrella por el borde, con el papel doblado: ¡salen dos iguales!', 'Cut around the star with the paper still folded: you get two the same!'),
        L('Estrella 1: talla des de la punta de dalt fins al mig.', 'Estrella 1: corta desde la punta de arriba hasta el centro.', 'Star 1: cut from the top point to the middle.'),
        L('Estrella 2: talla des de baix, entre les dues potes, fins al mig.', 'Estrella 2: corta desde abajo, entre las dos patas, hasta el centro.', 'Star 2: cut from the bottom, between the two legs, to the middle.'),
        L('Encaixa-les creuades… i ja s\'aguanta dreta!', 'Encájalas cruzadas… ¡y ya se sostiene de pie!', 'Slide them together crosswise… and it stands up!'),
      ],
    },
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = (t) => M.speak(M.spoken(M.t(t)), M.lang);
  let craft = null, step = 0, cheer = 0, lastPin = null, waiting = null, drawer = false, ideaAt = -1;
  // ?today=2027-01-05 shows the crafts of another day (to look at them, and for the tests)
  const forced = new URLSearchParams(location.search).get('today'), today = () => (/^\d{4}-\d\d-\d\d$/.test(forced || '') ? new Date(`${forced}T12:00`) : new Date());

  // ---------- Pinning ----------
  const loadBoard = board.load;
  // photos: the same photo, big and then smaller, or [] for the drawing. False: there is no room for it.
  function pin(photos) {
    for (const photo of photos.length ? photos : [null]) {
      const item = { id: `p${Date.now()}`, craft: craft.id, date: new Date().toISOString(), photo };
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
  const SCREENS = ['home', 'intro', 'build', 'done'];
  function show(name) {
    SCREENS.forEach((s) => { $(s).hidden = s !== name; });
    window.scrollTo(0, 0);
  }

  function renderHome() {
    const pins = loadBoard(), { now, rest, special } = CORE.season(CRAFTS, today());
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
      const shot = (W, H, q) => {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
        c.getContext('2d').drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
        return c.toDataURL('image/jpeg', q);
      };
      const photos = [shot(300, 400, 0.7), shot(210, 280, 0.6)];   // the second, smaller, for a board that is nearly full
      URL.revokeObjectURL(url);
      $('photo-in').value = '';
      pinAndShow(photos);
    };
    img.onerror = () => { URL.revokeObjectURL(url); $('photo-in').value = ''; };
    img.src = url;
  });
  $('nophoto-btn').addEventListener('click', () => { M.sounds.pop(); pinAndShow([]); });
  function pinAndShow(photos) {
    if (!pin(photos)) { askRoom(photos); return; }
    waiting = null;
    $('full').hidden = true;
    M.sounds.match();
    show('home');
    renderHome();
    openBoard();
    tisoSay(SAY.pinned);
  }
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
  $('zoom-del').addEventListener('click', () => {
    if (!confirm(M.t(TEXT.remove))) return;
    board.remove($('zoom').dataset.id);
    $('zoom').hidden = true;
    if (waiting) { pinAndShow(waiting); return; }     // the photo that was waiting goes up
    renderBoard();
    renderHome();
  });

  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    document.querySelectorAll('.tiso-name').forEach((el) => { el.textContent = NAME[M.lang]; });
    if (!$('home').hidden) renderHome();
    if (!$('intro').hidden) renderIntro();
    if (!$('build').hidden) renderStep();
    if (!$('done').hidden) renderDone();
    if (!$('board').hidden) renderBoard();
    if (!$('full').hidden) renderFull();
    if (!$('light').hidden) renderLight();
  }
  document.querySelectorAll('.tiso-host').forEach((h) => { h.innerHTML = window.TISORETA_SVG; });
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.music.button($('music'));
  M.music.play('workshop');
  show('home');
  renderText();
  tisoSay(SAY.hello, false);
  window.__crafts = () => ({ craft, step, CRAFTS, board: loadBoard(), openIntro: (id) => openIntro(CRAFTS.find((c) => c.id === id)), openStep, finish, pinAndShow }); // for automated testing
})();
