// Who comes to visit the island, one each day (world/land/visits.js): what they ask for, by what the one who can help is like, and the rest
window.WorldGuests = (() => {
  const L = (ca, es, en) => ({ ca, es, en });
  return {
    name: L('Tenim visita!', '¡Tenemos visita!', 'We have a visitor!'),
    wish: {
      sings: L('Vull sentir una cançó! Qui canta?', '¡Quiero oír una canción! ¿Quién canta?', 'I want to hear a song! Who can sing?'),
      dances: L('Tenc ganes de ballar! Qui balla amb mi?', '¡Tengo ganas de bailar! ¿Quién baila conmigo?', 'I feel like dancing! Who wants to dance with me?'),
      strong: L('Necessit algú amb molta força! Qui en té?', '¡Necesito a alguien con mucha fuerza! ¿Quién tiene?', 'I need somebody really strong! Who can help?'),
      runs: L('Vull fer una carrera! Qui corre amb mi?', '¡Quiero hacer una carrera! ¿Quién corre conmigo?', 'I want to have a race! Who wants to race me?'),
      rolls: L('Vull fer voltes i voltes! Qui en sap?', '¡Quiero dar vueltas y vueltas! ¿Quién sabe?', 'I want to roll round and round! Who can do it?'),
      glows: L('És massa fosc! Qui fa llum?', '¡Está demasiado oscuro! ¿Quién da luz?', 'It\'s too dark! Who can make some light?'),
      sleeps: L('Tenc molta son! Qui fa una becadeta amb mi?', '¡Tengo mucho sueño! ¿Quién se echa una siesta conmigo?', 'I\'m so sleepy! Who wants to have a nap with me?'),
      plays: L('Vull jugar a pilota! Qui juga amb mi?', '¡Quiero jugar a la pelota! ¿Quién juega conmigo?', 'I want to play ball! Who wants to play with me?'),
      flies: L("M'agradaria volar! Qui en sap?", '¡Me gustaría volar! ¿Quién sabe?', 'I\'d love to fly! Who can fly?'),
      swims: L("L'aigua és ben bona! Qui neda amb mi?", '¡El agua está muy buena! ¿Quién nada conmigo?', 'The water is lovely! Who wants to swim with me?'),
    },
    thanks: L('Moltes gràcies! Us regal una rajola per al mur!', '¡Muchas gracias! ¡Os regalo una baldosa para el muro!', 'Thank you so much! Here\'s a tile for your wall!'),
    bye: L('I demà, una altra visita!', '¡Y mañana, otra visita!', 'And tomorrow, another visitor!'),
    full: L('El quadre ja està acabat! Quin quadre més guapo!', '¡El cuadro ya está terminado! ¡Qué bonito es!', 'The picture is finished! It\'s beautiful!'),
    hello: L('Hola! Ens ho passam molt bé, aquí!', '¡Hola! ¡Aquí lo pasamos muy bien!', 'Hello! We\'re having a great time here!'),
  };
})();
