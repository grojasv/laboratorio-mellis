// The book-club die: it rolls, a kind of question comes up, and everybody answers out loud. Nothing is right or wrong.
// The friend the book brought listens: its hearts fill while they talk, and only then can they say they have told it.
//   BOOK_TALK.open(book, { friend: svg text, need: 2, done() })
(function () {
  const M = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const say = (t) => M.speak(M.spoken(t), M.lang);
  const QUESTIONS = {
    chars: { e: '🦸', name: L('Personatges', 'Personajes', 'Characters'), list: [
      L('Quin és el teu personatge preferit? Per què?', '¿Cuál es tu personaje favorito? ¿Por qué?', 'Who is your favourite character? Why?'),
      L('Amb quin personatge et faries amiga?', '¿Con qué personaje te harías amiga?', 'Which character would you be friends with?'),
      L('Quin personatge no convidaries mai a casa teva?', '¿A qué personaje no invitarías nunca a tu casa?', 'Which character would you never invite home?'),
      L('Si fossis un personatge del llibre, quin series?', 'Si fueras un personaje del libro, ¿cuál serías?', 'If you were a character in the book, who would you be?'),
      L('Quin personatge és el més valent?', '¿Qué personaje es el más valiente?', 'Which character is the bravest?'),
      L('Quina pregunta li faries al protagonista?', '¿Qué pregunta le harías al protagonista?', 'What would you ask the main character?'),
    ] },
    change: { e: '✏️', name: L('Canvia la història', 'Cambia la historia', 'Change the story'), list: [
      L('Canvia el final! Com acabaria si l\'escrivissis tu?', '¡Cambia el final! ¿Cómo acabaría si lo escribieras tú?', 'Change the ending! How would it end if you wrote it?'),
      L('I si el dolent fos bo? Què passaria?', '¿Y si el malo fuera bueno? ¿Qué pasaría?', 'What if the baddie was good? What would happen?'),
      L('Afegeix un personatge nou a la història. Qui és?', 'Añade un personaje nuevo a la historia. ¿Quién es?', 'Add a new character to the story. Who is it?'),
      L('I si la història passés al nostre poble?', '¿Y si la historia pasara en nuestro pueblo?', 'What if the story happened in our town?'),
      L("Què creus que passa després de la darrera pàgina?", '¿Qué crees que pasa después de la última página?', 'What do you think happens after the last page?'),
      L('Inventa un títol nou per al llibre!', '¡Inventa un título nuevo para el libro!', 'Make up a new title for the book!'),
    ] },
    feel: { e: '💗', name: L('Com et sents', 'Cómo te sientes', 'How you feel'), list: [
      L("Quina part t'ha fet riure més?", '¿Qué parte te ha hecho reír más?', 'Which part made you laugh the most?'),
      L("Hi ha alguna part que t'hagi fet por o pena?", '¿Hay alguna parte que te haya dado miedo o pena?', 'Was there a part that scared you or made you sad?'),
      L('Què hauries fet tu en el lloc del protagonista?', '¿Qué habrías hecho tú en el lugar del protagonista?', 'What would you have done in the main character\'s place?'),
      L("T'ha recordat alguna cosa que t'ha passat a tu?", '¿Te ha recordado a algo que te haya pasado a ti?', 'Did it remind you of something that happened to you?'),
      L('Com se sentia el protagonista al final? I tu?', '¿Cómo se sentía el protagonista al final? ¿Y tú?', 'How did the main character feel at the end? And how did you feel?'),
      L('A qui regalaries aquest llibre? Per què?', '¿A quién le regalarías este libro? ¿Por qué?', 'Who would you give this book to? Why?'),
    ] },
    place: { e: '🗺️', name: L('El lloc', 'El lugar', 'The place'), list: [
      L('On passa la història? Hi voldries viure?', '¿Dónde pasa la historia? ¿Te gustaría vivir allí?', 'Where does the story happen? Would you like to live there?'),
      L('Si poguessis entrar dins el llibre, on aniries primer?', 'Si pudieras entrar en el libro, ¿adónde irías primero?', 'If you could step into the book, where would you go first?'),
      L('Quines tres coses posaries dins la motxilla per anar-hi?', '¿Qué tres cosas meterías en la mochila para ir allí?', 'Which three things would you pack to go there?'),
      L('Quina olor fa dins aquest llibre?', '¿A qué huele dentro de este libro?', 'What does it smell like inside this book?'),
      L('Quin temps fa a la història? Sol, pluja, neu?', '¿Qué tiempo hace en la historia? ¿Sol, lluvia, nieve?', 'What\'s the weather like in the story? Sun, rain, snow?'),
      L('Tanca els ulls. Quin dibuix del llibre veus encara?', 'Cierra los ojos. ¿Qué dibujo del libro ves todavía?', 'Close your eyes. Which picture from the book can you still see?'),
    ] },
    act: { e: '🎬', name: L('Fes teatre', 'Haz teatro', 'Act it out'), list: [
      L('Fes la cara del protagonista quan té el problema més gros!', '¡Pon la cara del protagonista cuando tiene el problema más grande!', "Make the main character's face when the biggest problem comes!"),
      L('Camina com un personatge del llibre. Que endevinin qui és!', 'Camina como un personaje del libro. ¡Que adivinen quién es!', 'Walk like a character from the book. Can they guess who it is?'),
      L('Conta la història amb només tres frases!', '¡Cuenta la historia con solo tres frases!', 'Tell the story in just three sentences!'),
      L('Quin renou se sent a la història? Fes-lo!', '¿Qué ruido se oye en la historia? ¡Hazlo!', 'What noise do you hear in the story? Make it!'),
      L("Digues una frase amb la veu d'un personatge.", 'Di una frase con la voz de un personaje.', "Say a sentence in a character's voice."),
      L("Fes una estàtua d'un moment del llibre. Quin moment és?", 'Haz una estatua de un momento del libro. ¿Qué momento es?', 'Make a statue of a moment in the book. Which moment is it?'),
    ] },
    think: { e: '💬', name: L('Què en penses', 'Qué piensas', 'What you think'), list: [
      L('Quina és la millor pàgina del llibre? Cerca-la i mostra-la!', '¿Cuál es la mejor página del libro? ¡Búscala y enséñala!', 'What\'s the best page in the book? Find it and show everyone!'),
      L('Has après cap paraula nova? Què vol dir?', '¿Has aprendido alguna palabra nueva? ¿Qué quiere decir?', 'Did you learn a new word? What does it mean?'),
      L("Quin altre llibre s'assembla a aquest?", '¿Qué otro libro se parece a este?', 'Which other book is like this one?'),
      L('Quina cosa del llibre no et creus?', '¿Qué cosa del libro no te crees?', 'Is there anything in the book you don\'t believe?'),
      L('El tornaries a llegir? Per què?', '¿Lo volverías a leer? ¿Por qué?', 'Would you read it again? Why?'),
      L('Què canviaries de la coberta?', '¿Qué cambiarías de la portada?', 'What would you change on the cover?'),
    ] },
  };
  const T = { told: L('Contat!', '¡Contado!', 'Answered!') };
  // the die's six faces: the turn that brings each one to the front
  const FACES3D = [['chars', 0, 0], ['think', 0, 180], ['change', 0, -90], ['place', 0, 90], ['feel', -90, 0], ['act', 90, 0]];
  const HEARTS = 5, EACH = 1700;                                     // it listens for as long as an answer takes
  let asked = {}, kinds = [], rolling = false, current = null, turns = 0, told = 0, opts = {}, tick = 0, wait = 0;

  function open(book, o) {
    opts = o; asked = {}; kinds = []; told = 0; rolling = false;
    $('dice-book').textContent = book.title ? `📖 ${book.title}` : '';
    $('dice-friend').innerHTML = o.friend || '';
    $('dice').hidden = false;
    roll();
  }
  function stop() { clearInterval(tick); clearTimeout(wait); rolling = false; $('dice').hidden = true; M.hush(); }
  function dots() { $('dice-dots').innerHTML = Array.from({ length: opts.need }, (_, i) => `<span class="${i < told ? 'done' : i === told ? 'now' : ''}">●</span>`).join(''); }
  function roll() {
    if (rolling) return;
    rolling = true; current = null;
    clearInterval(tick);
    $('q-card').classList.add('off'); $('dice-told').disabled = true; $('dice-hearts').innerHTML = '';
    $('dice-told').textContent = `✅ ${M.t(T.told)}`;
    dots();
    if (kinds.length >= FACES3D.length) kinds = kinds.slice(-1);       // every kind once before any comes back
    const face = M.pick(FACES3D.filter(([c]) => !kinds.includes(c)));
    kinds.push(face[0]);
    turns += 2;
    $('cube').style.transform = `rotateX(-16deg) rotateY(-22deg) rotateX(${face[1] + 360 * turns}deg) rotateY(${face[2] + 360 * (turns + 1)}deg) rotateZ(${360 * turns}deg)`;
    const bounce = $('dice-bounce');
    bounce.classList.remove('roll'); void bounce.offsetWidth; bounce.classList.add('roll');
    [0, 160, 340, 540, 760, 1000].forEach((t) => setTimeout(() => { if (!$('dice').hidden) M.sounds.flip(); }, t));
    clearTimeout(wait);
    wait = setTimeout(() => {
      const [cat] = face, was = asked[cat] || [], all = QUESTIONS[cat].list.map((_, i) => i), left = all.filter((i) => !was.includes(i));
      const i = M.pick(left.length ? left : all);
      asked[cat] = left.length ? was.concat(i) : [i];
      current = { cat, i }; rolling = false;
      M.sounds.boing();
      render();
      $('q-card').classList.remove('off', 'pop'); void $('q-card').offsetWidth; $('q-card').classList.add('pop');
      ask(); listen();
    }, M.calm ? 500 : 1500);
  }
  function listen() {
    let n = 0;
    const draw = () => { $('dice-hearts').innerHTML = Array.from({ length: HEARTS }, (_, i) => `<span class="${i < n ? 'on' : ''}">💗</span>`).join(''); };
    draw();
    tick = setInterval(() => {
      if (document.hidden) return;
      n++; draw();
      if (n >= HEARTS) { clearInterval(tick); $('dice-told').disabled = false; M.sounds.match(); }
    }, EACH);
  }
  function render() {
    $('dice-told').textContent = `✅ ${M.t(T.told)}`;
    if (!current) return;
    const q = QUESTIONS[current.cat];
    $('q-cat').textContent = `${q.e} ${M.t(q.name)}`;
    $('q-text').textContent = M.t(q.list[current.i]);
  }
  const ask = () => { if (current) say(M.t(QUESTIONS[current.cat].list[current.i])); };
  $('dice-again').addEventListener('click', () => { M.sounds.pop(); roll(); });
  $('dice-say').addEventListener('click', () => { M.sounds.pop(); ask(); });
  $('dice-close').addEventListener('click', () => { M.sounds.pop(); stop(); });
  $('dice-told').addEventListener('click', () => {
    if ($('dice-told').disabled || rolling) return;
    told++; dots();
    if (told < opts.need) { M.sounds.pop(); roll(); return; }
    $('dice-told').disabled = true;
    stop();
    opts.done();
  });
  window.BOOK_TALK = { QUESTIONS, FACES3D, open, render };
})();
