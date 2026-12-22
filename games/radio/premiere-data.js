// Three independent picture captions, never joined into a sentence. Positions are saved
// with each show and shared across languages, so append new pictures without reordering.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const card = (e, sound, ca, es, en) => ({ e, sound, name: L(ca, es, en) });
  const reels = [
    [
      card('🐌', 'boing', 'El caragol', 'El caracol', 'A snail'),
      card('🤖', 'ding', 'El robot', 'El robot', 'A robot'),
      card('🐙', 'bubble', 'El pop', 'El pulpo', 'An octopus'),
      card('🧙‍♀️', 'magic', 'La bruixa', 'La bruja', 'A witch'),
      card('🦖', 'roar', 'El dinosaure', 'El dinosaurio', 'A dinosaur'),
      card('🐱', 'boing', 'El moix', 'El gato', 'A cat'),
      card('🧜‍♀️', 'splash', 'La sirena', 'La sirena', 'A mermaid'),
      card('👻', 'whoosh', 'El fantasma', 'El fantasma', 'A ghost'),
      card('🐧', 'splash', 'El pingüí', 'El pingüino', 'A penguin'),
      card('🐺', 'roar', 'El llop', 'El lobo', 'A wolf'),
      card('🦄', 'magic', "L'unicorn", 'El unicornio', 'A unicorn'),
      card('🕷️', 'knock', "L'aranya", 'La araña', 'A spider'),
      card('🐕', 'boing', 'El ca', 'El perro', 'A dog'),
      card('👹', 'roar', 'El dimoni', 'El diablillo', 'An imp'),
      card('👵', 'magic', 'La padrina', 'La abuela', 'Granny'),
      card('🦎', 'knock', 'El dragó', 'La lagartija', 'A gecko'),
    ],
    [
      card('🏰', 'royal', 'El castell', 'El castillo', 'A castle'),
      card('🌙', 'space', 'La Lluna', 'La Luna', 'The Moon'),
      card('🏖️', 'sea', 'La platja', 'La playa', 'The beach'),
      card('🎪', 'circus', 'El circ', 'El circo', 'The circus'),
      card('🚀', 'space', 'El coet', 'El cohete', 'A rocket'),
      card('🏝️', 'sea', "L'illa", 'La isla', 'An island'),
      card('🚂', 'circus', 'El tren', 'El tren', 'A train'),
      card('⛵', 'sea', 'La barca', 'El barco', 'A boat'),
      card('🏔️', 'royal', 'La muntanya', 'La montaña', 'A mountain'),
      card('🎡', 'circus', 'La fira', 'La feria', 'The fair'),
      card('🪐', 'space', 'Saturn', 'Saturno', 'Saturn'),
      card('🏫', 'royal', "L'escola", 'El colegio', 'School'),
      card('⚓', 'sea', 'El port', 'El puerto', 'The harbour'),
      card('⛲', 'circus', 'La plaça', 'La plaza', 'Town square'),
      card('🥕', 'royal', "L'hort", 'El huerto', 'A garden'),
      card('🌳', 'royal', 'El bosc', 'El bosque', 'A forest'),
    ],
    [
      card('🐸', 'boing', 'Plouen granotes', 'Llueven ranas', 'Frog rain'),
      card('🧦', 'whoosh', 'Mitjons voladors', 'Calcetines voladores', 'Flying socks'),
      card('🫧', 'bubble', 'Bombolles gegants', 'Burbujas gigantes', 'Giant bubbles'),
      card('🌪️', 'whoosh', 'Tornado rosa', 'Tornado rosa', 'Pink tornado'),
      card('🧊', 'ding', 'Tot gelat', 'Todo congelado', 'Everything freezes'),
      card('🍕', 'splash', 'Plouen pizzes', 'Llueven pizzas', 'Pizza storm'),
      card('🗝️', 'knock', 'Clau perduda', 'Llave perdida', 'Missing key'),
      card('🐭', 'boing', 'Ratolins pirates', 'Ratones piratas', 'Pirate mice'),
      card('🌊', 'splash', 'Onada gegant', 'Ola gigante', 'Giant wave'),
      card('🎺', 'alarm', 'Trompeta màgica', 'Trompeta mágica', 'Haunted trumpet'),
      card('🧁', 'roar', 'Pastís monstruós', 'Pastel monstruoso', 'Monster cake'),
      card('👟', 'magic', 'Sabates ballarines', 'Zapatos bailarines', 'Dancing shoes'),
      card('🍉', 'splash', 'Plouen síndries', 'Llueven sandías', 'Melon rain'),
      card('🧹', 'whoosh', 'Graneres voladores', 'Escobas voladoras', 'Flying brooms'),
      card('🍦', 'magic', 'Gelat gegant', 'Helado gigante', 'Monster sundae'),
      card('🎩', 'boing', 'Capells ballarins', 'Sombreros bailarines', 'Dancing hats'),
    ],
  ];
  // The target letters, followed by two examples. Prefer a pattern in her prompts,
  // but leave room for other discoveries in words she came up with herself.
  const patterns = {
    ca: [
      ["l'", "l'illa", "l'aranya"], ['ny', 'muntanya', 'pinya'], ['ll', 'llop', 'castell'],
      ['ix', 'moix', 'peix'], ['rr', 'terra', 'carro'], ['ss', 'mussol', 'passa'],
      ['mb', 'bombolla', 'tambor'], ['qu', 'barquetes', 'bosquet'],
      ['ç', 'plaça', 'braç'], ['ig', 'puig', 'raig'], ['ge', 'gelat', 'gegant'],
      ['tx', 'cotxe', 'dutxa'], ['gu', 'guitarra', 'foguera'], ['tg', 'metge', 'viatge'],
    ],
    es: [
      ['mp', 'campo', 'trompeta'], ['mb', 'tambor', 'sombra'], ['h', 'hielo', 'hada'],
      ['rr', 'perro', 'torre'], ['ñ', 'araña', 'montaña'], ['ll', 'llave', 'castillo'],
      ['ch', 'noche', 'mochila'], ['br', 'bruja', 'libro'],
    ],
    en: [
      ['sh', 'ship', 'shoes'], ['ch', 'beach', 'witch'], ['ee', 'tree', 'green'],
      ['oo', 'moon', 'school'], ['ck', 'rocket', 'socks'], ['ai', 'snail', 'rain'],
    ],
  };
  function roll(previous = [], change) {
    return reels.map((deck, i) => change == null || i === change
      ? window.Mellis.pick(deck.map((_, n) => n).filter(n => n !== previous[i]))
      : previous[i]);
  }
  function detective(indices, lang) {
    const all = patterns[lang];
    const matching = all.filter(([letters]) => indices.some((n, i) => reels[i][n].name[lang].toLowerCase().includes(letters)));
    return window.Mellis.pick(matching.length && Math.random() < 0.8 ? matching : all);
  }
  // A noun for each mishap (the short reel caption can be a whole sentence).
  const mishaps = [
    L('la pluja de granotes', 'la lluvia de ranas', 'frog rain'),
    L('els mitjons voladors', 'los calcetines voladores', 'flying socks'),
    L('les bombolles gegants', 'las burbujas gigantes', 'giant bubbles'),
    L('el tornado rosa', 'el tornado rosa', 'a pink tornado'),
    L('la gran gelada', 'la gran helada', 'the big freeze'),
    L('la pluja de pizzes', 'la lluvia de pizzas', 'a pizza storm'),
    L('la clau perduda', 'la llave perdida', 'a missing key'),
    L('els ratolins pirates', 'los ratones piratas', 'pirate mice'),
    L("l'onada gegant", 'la ola gigante', 'a giant wave'),
    L('la trompeta màgica', 'la trompeta mágica', 'a haunted trumpet'),
    L('el pastís monstruós', 'el pastel monstruoso', 'a monster cake'),
    L('les sabates ballarines', 'los zapatos bailarines', 'dancing shoes'),
    L('la pluja de síndries', 'la lluvia de sandías', 'a melon shower'),
    L('les graneres voladores', 'las escobas voladoras', 'flying brooms'),
    L('el gelat gegant', 'el helado gigante', 'a monster sundae'),
    L('els capells ballarins', 'los sombreros bailarines', 'dancing hats'),
  ];
  // The twins react to the actual surprise, before she tells her version.
  const reactions = [
    'Una granota al cap!', 'I la parella?', 'No les rebentis!', 'Agafa’t fort!',
    'On és la bufanda?', 'Qui té fam?', 'Dins una sabata?', 'Salvau el formatge!',
    'Peus enlaire!', 'Quin renou!', 'Qui du la cullera?', 'I ara, qui balla?',
    'Alerta amb el cap!', 'Qui vol fer una volta?', 'Això es fon!', 'I el meu capell?',
  ];
  function posterTitle([a, b, c]) {
    const hero = reels[0][a].name, place = reels[1][b].name, event = mishaps[c];
    const lower = s => b === 10 ? s : s[0].toLowerCase() + s.slice(1);
    return L(`${hero.ca}, ${lower(place.ca)} i ${event.ca}`, `${hero.es}, ${lower(place.es)} y ${event.es}`,
      `${hero.en}, ${lower(place.en)} and ${event.en}`);
  }
  // Three words keep the walking finger and the reading cue on one line.
  const demos = [
    L('El pa vola.', 'El pan vuela.', 'My toast flies.'),
    L('La nau ronca.', 'La nave ronca.', 'A rocket snores.'),
    L('El sol balla.', 'El sol baila.', 'The sun dances.'),
    L('Un ou bota.', 'Un huevo salta.', 'An egg hops.'),
    L('El llop cus.', 'El lobo cose.', 'A wolf sews.'),
    L('El flam riu.', 'El flan ríe.', 'My jelly giggles.'),
    L('Un pop canta.', 'Un pulpo canta.', 'My socks sing.'),
    L('La sopa xiula.', 'La sopa silba.', 'My soup sings.'),
    L('El ca patina.', 'Un pez patina.', 'A dog skates.'),
    L('El moix planxa.', 'Un gato plancha.', 'My cat irons.'),
    L('Un cuc cuina.', 'Un gusano cocina.', 'A worm cooks.'),
    L('La mar riu.', 'El mar bosteza.', 'The sea yawns.'),
    L('El dimoni cus.', 'El duende teje.', 'An imp knits.'),
    L('El tassó xerra.', 'El vaso habla.', 'A cup chats.'),
    L('Un peix vola.', 'Un pez vuela.', 'A fish flies.'),
    L('La llet bota.', 'La luna salta.', 'The moon hops.'),
  ];
  window.RADIO_PROMPTS = { reels, patterns, roll, detective, posterTitle, demos, reactions };
})();
