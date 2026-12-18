// Què tinc al cap?: the cards that are the game's own. The animals, the town and most of the body and food cards come from
// the Aprenem unit files (learn/<unit>/<unit>-data.js), so those decks grow with the lessons; hat.js puts them together.
// W(ca, es, en), not L: a card is never read aloud (it would give the answer away), so speech/phrases.mjs, which records
// every L(...) of a game, must not make a clip for each word.
(function () {
  const W = (ca, es, en) => ({ ca, es, en });
  const C = (e, ca, es, en) => ({ e, name: W(ca, es, en) });

  window.HAT_CARDS = {
    // added to the body parts of learn/body/body-data.js
    body: [
      C('🫀', 'el cor', 'el corazón', 'the heart'),
      C('🧠', 'el cervell', 'el cerebro', 'the brain'),
      C('🦷', 'les dents', 'los dientes', 'the teeth'),
      C('👅', 'la llengua', 'la lengua', 'the tongue'),
      C('🦴', "l'os", 'el hueso', 'the bone'),
      C('💇', 'els cabells', 'el pelo', 'the hair'),
      C('☝️', 'el dit', 'el dedo', 'the finger'),
      C('🫁', 'els pulmons', 'los pulmones', 'the lungs'),
      C('💀', "l'esquelet", 'el esqueleto', 'the skeleton'),
    ],
    // added to the foods of learn/body/body-data.js
    food: [
      C('🧀', 'el formatge', 'el queso', 'the cheese'),
      C('🥛', 'la llet', 'la leche', 'the milk'),
      C('🍕', 'la pizza', 'la pizza', 'the pizza'),
      C('🍦', 'el gelat', 'el helado', 'the ice cream'),
      C('🍫', 'la xocolata', 'el chocolate', 'the chocolate'),
      C('🍲', 'la sopa', 'la sopa', 'the soup'),
      C('🍓', 'la maduixa', 'la fresa', 'the strawberry'),
      C('🍊', 'la taronja', 'la naranja', 'the orange'),
      C('🍉', 'la síndria', 'la sandía', 'the watermelon'),
      C('🍇', 'el raïm', 'las uvas', 'the grapes'),
      C('🥪', "l'entrepà", 'el bocadillo', 'the sandwich'),
      C('🍯', 'la mel', 'la miel', 'the honey'),
      C('🍪', 'la galeta', 'la galleta', 'the cookie'),
      C('🥗', "l'amanida", 'la ensalada', 'the salad'),
      C('🎂', 'el pastís', 'la tarta', 'the cake'),
    ],
    // the everyday mix: home, toys, getting around, the sky, stories
    mix: [
      C('🛏️', 'el llit', 'la cama', 'the bed'),
      C('🪑', 'la cadira', 'la silla', 'the chair'),
      C('🚪', 'la porta', 'la puerta', 'the door'),
      C('🔑', 'la clau', 'la llave', 'the key'),
      C('🪥', 'el raspall de dents', 'el cepillo de dientes', 'the toothbrush'),
      C('🛁', 'la banyera', 'la bañera', 'the bath'),
      C('📺', 'la tele', 'la tele', 'the TV'),
      C('☎️', 'el telèfon', 'el teléfono', 'the telephone'),
      C('⏰', 'el despertador', 'el despertador', 'the alarm clock'),
      C('☂️', 'el paraigua', 'el paraguas', 'the umbrella'),
      C('👓', 'les ulleres', 'las gafas', 'the glasses'),
      C('🧦', 'els mitjons', 'los calcetines', 'the socks'),
      C('🎒', 'la motxilla', 'la mochila', 'the backpack'),
      C('✂️', 'les tisores', 'las tijeras', 'the scissors'),
      C('📖', 'el llibre', 'el libro', 'the book'),
      C('⚽', 'la pilota', 'la pelota', 'the ball'),
      C('🧸', "l'osset de peluix", 'el osito de peluche', 'the teddy bear'),
      C('🪁', "l'estel", 'la cometa', 'the kite'),
      C('🎈', 'el globus', 'el globo', 'the balloon'),
      C('🧩', 'el trencaclosques', 'el puzle', 'the puzzle'),
      C('🎸', 'la guitarra', 'la guitarra', 'the guitar'),
      C('🥁', 'el tambor', 'el tambor', 'the drum'),
      C('🚲', 'la bicicleta', 'la bicicleta', 'the bike'),
      C('🚗', 'el cotxe', 'el coche', 'the car'),
      C('🚌', "l'autobús", 'el autobús', 'the bus'),
      C('✈️', "l'avió", 'el avión', 'the plane'),
      C('⛵', 'el vaixell', 'el barco', 'the boat'),
      C('🚀', 'el coet', 'el cohete', 'the rocket'),
      C('🌙', 'la lluna', 'la luna', 'the moon'),
      C('☀️', 'el sol', 'el sol', 'the sun'),
      C('🌈', "l'arc de Sant Martí", 'el arcoíris', 'the rainbow'),
      C('⛄', 'el ninot de neu', 'el muñeco de nieve', 'the snowman'),
      C('🏰', 'el castell', 'el castillo', 'the castle'),
      C('🐉', 'el drac', 'el dragón', 'the dragon'),
      C('🧙', 'la bruixa', 'la bruja', 'the witch'),
      C('👸', 'la princesa', 'la princesa', 'the princess'),
      C('🏴‍☠️', 'el pirata', 'el pirata', 'the pirate'),
      C('🤖', 'el robot', 'el robot', 'the robot'),
      C('👻', 'el fantasma', 'el fantasma', 'the ghost'),
      C('🤡', 'el pallasso', 'el payaso', 'the clown'),
    ],
  };
})();
