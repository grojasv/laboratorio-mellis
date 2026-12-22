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
    ],
    [
      card('🐸', 'boing', 'Plouen granotes', 'Llueven ranas', 'Frog rain'),
      card('🧦', 'whoosh', 'Mitjons voladors', 'Calcetines voladores', 'Flying socks'),
      card('🫧', 'bubble', 'Bombolles gegants', 'Burbujas gigantes', 'Giant bubbles'),
      card('🌪️', 'whoosh', 'Tornado rosa', 'Tornado rosa', 'Pink tornado'),
      card('🧊', 'ding', 'Tot glaçat', 'Todo congelado', 'Everything freezes'),
      card('🍕', 'splash', 'Plouen pizzes', 'Llueven pizzas', 'Pizza storm'),
      card('🗝️', 'knock', 'Clau perduda', 'Llave perdida', 'Missing key'),
      card('🐭', 'boing', 'Ratolins pirates', 'Ratones piratas', 'Pirate mice'),
      card('🌊', 'splash', 'Onada gegant', 'Ola gigante', 'Giant wave'),
      card('🎺', 'alarm', 'Trompeta màgica', 'Trompeta mágica', 'Haunted trumpet'),
      card('🧁', 'roar', 'Pastís monstruós', 'Pastel monstruoso', 'Monster cake'),
      card('👟', 'magic', 'Sabates ballarines', 'Zapatos bailarines', 'Dancing shoes'),
    ],
  ];
  // The target letters, followed by two examples. Prefer a pattern in her prompts,
  // but leave room for other discoveries in words she came up with herself.
  const patterns = {
    ca: [
      ["l'", "l'illa", "l'aranya"], ['ny', 'muntanya', 'pinya'], ['ll', 'llop', 'castell'],
      ['ix', 'moix', 'peix'], ['rr', 'terra', 'carro'], ['ss', 'mussol', 'passa'],
      ['mb', 'bombolla', 'tambor'], ['qu', 'barquetes', 'bosquet'],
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
  window.RADIO_PROMPTS = { reels, patterns, roll, detective };
})();
