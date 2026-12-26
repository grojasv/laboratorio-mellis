// The sixteen orders: who comes to the counter, what they ask for, and what they say when it is over. Each one is a spell (its id keys
// what the girls have saved: never rename it) and the first ten can be used on the inventions' bench from the start.
(function () {
  'use strict';
  const M = window.Mellis, C = window.PotionCast, S = window.PotionSets;
  const L = (ca, es, en) => ({ ca, es, en });
  const orders = [
    { trick: 'dash', who: 'snail', art: 'wing', color: '#fb7858', name: L('Ales', 'Alas', 'Wings'),
      line: L('Faig tard a la cursa! Em dones ales?', '¡Llego tarde a la carrera! ¿Me das alas?', "I'm late for the race! Can I have wings?"),
      after: L('He guanyat! I ara, qui em frena?', '¡He ganado! Y ahora, ¿quién me frena?', 'I\'ve won! Now, how do I stop?') },
    { trick: 'light', who: 'ghost', art: 'lamp', color: '#ffd83d', name: L('Llum', 'Luz', 'Light'),
      line: L('Soc un fantasma i la fosca em fa por!', '¡Soy un fantasma y me da miedo la oscuridad!', "I'm a ghost, and I'm scared of the dark!"),
      after: L('Ara la fosca em té por a mi!', '¡Ahora la oscuridad me tiene miedo a mí!', 'Now the dark is scared of me!') },
    { trick: 'sing', who: 'wolf', art: 'note', color: '#5f9dff', name: L('Cançó', 'Canción', 'Song'),
      line: L('Vull cantar, però només em surt auuu!', '¡Quiero cantar, pero solo me sale auuu!', 'I want to sing, but it always comes out awooo!'),
      after: L("Ni un gall! Demà cant a l'òpera!", '¡Ni un gallo! ¡Mañana canto en la ópera!', 'Perfect! Tomorrow, the opera!') },
    { trick: 'grow', who: 'mouse', art: 'mushroom', color: '#4fce74', name: L('Gegant', 'Gigante', 'Giant'),
      line: L('El formatge és massa amunt! Vull créixer!', '¡El queso está demasiado alto! ¡Quiero crecer!', 'The cheese is too high! I want to grow!'),
      after: L("Ara m'ho he de menjar tot!", '¡Ahora me lo tengo que comer todo!', 'Now I have to eat it all!') },
    { trick: 'float', who: 'elephant', art: 'balloons', color: '#ff88c4', name: L('Globus', 'Globos', 'Balloons'),
      line: L('Vull tocar un núvol amb la trompa!', '¡Quiero tocar una nube con la trompa!', 'I want to touch a cloud with my trunk!'),
      after: L('Els núvols fan pessigolles al nas!', '¡Las nubes hacen cosquillas en la nariz!', 'Clouds tickle your nose!') },
    { trick: 'rainbow', who: 'chameleon', art: 'rainbow', color: '#9e6bff', name: L('Colors', 'Colores', 'Colours'),
      line: L('Verd, verd i verd! Vull tots els colors!', '¡Verde, verde y verde! ¡Quiero todos los colores!', 'Green, green, green! I want every colour!'),
      after: L('Que no em trobaves? Era damunt el vermell!', '¿No me encontrabas? ¡Estaba encima del rojo!', "Couldn't you find me? I was on the red!") },
    { trick: 'bubbles', who: 'fish', art: 'bubble', color: '#2fc6f0', name: L('Bombolles', 'Burbujas', 'Bubbles'),
      line: L('Dic hola i ningú no em sent!', '¡Digo hola y nadie me oye!', 'I say hello and nobody hears me!'),
      after: L('Ara tota la mar em diu hola!', '¡Ahora todo el mar me dice hola!', 'Now the whole sea says hello!') },
    { trick: 'tiny', who: 'dragon', art: 'door', color: '#ff9d3c', name: L('Petit', 'Pequeño', 'Tiny'),
      line: L('Hi ha festa i la porta em ve petita! Atxim!', '¡Hay fiesta y no quepo por la puerta! ¡Achís!', "There's a party and I can't fit through the door! Atishoo!"),
      after: L("He encès l'espelma amb un atxim!", '¡He encendido la vela con un achís!', 'I lit the candle with a sneeze!') },
    { trick: 'bloom', who: 'cactus', art: 'flower', color: '#ff5fa8', name: L('Flors', 'Flores', 'Flowers'),
      line: L('Vull abraçades, però punx!', '¡Quiero abrazos, pero pincho!', "I want hugs, but I'm prickly!"),
      after: L('Una altra abraçada! I una altra!', '¡Otro abrazo! ¡Y otro más!', 'One more hug! And one more!') },
    { trick: 'twins', who: 'penguin', art: 'twin', color: '#a27bff', name: L('Bessons', 'Gemelos', 'Twins'),
      line: L('Patinar tot sol és avorrit!', '¡Patinar solo es aburrido!', 'Skating alone is boring!'),
      after: L('Ara som dos i reim el doble!', '¡Ahora somos dos y nos reímos el doble!', 'Now we are two, and twice as silly!') },
    { trick: 'bounce', who: 'frog', art: 'spring', color: '#7bd13f', name: L('Bots', 'Saltos', 'Bounce'),
      line: L('Soc una granota i no sé botar!', '¡Soy una rana y no sé saltar!', "I'm a frog and I can't jump!"),
      after: L('He botat fins a les estrelles!', '¡He saltado hasta las estrellas!', 'I jumped all the way to the stars!') },
    { trick: 'snow', who: 'yeti', art: 'flake', color: '#58c7ff', name: L('Neu', 'Nieve', 'Snow'),
      line: L('Quina calor, amb tant de pèl! Que nevi!', '¡Qué calor, con tanto pelo! ¡Que nieve!', "I'm so hairy and so hot! Let it snow!"),
      after: L("Fins i tot el sol s'ha posat bufanda!", '¡Hasta el sol se ha puesto bufanda!', 'Even the sun is wearing a scarf!') },
    { trick: 'spin', who: 'octopus', art: 'top', color: '#23c2b0', name: L('Baldufa', 'Peonza', 'Spin'),
      line: L('Vull ballar, però tenc massa cames!', '¡Quiero bailar, pero tengo demasiadas patas!', 'I want to dance, but I have too many legs!'),
      after: L('Ja sé ballar! I ara, qui em desfà les trenes?', '¡Ya sé bailar! Y ahora, ¿quién me deshace las trenzas?', 'I can dance! Now, who will undo my plaits?') },
    { trick: 'moon', who: 'mole', art: 'rocket', color: '#6a6bf0', name: L('Lluna', 'Luna', 'Moon'),
      line: L('Vull veure les estrelles de ben a prop!', '¡Quiero ver las estrellas de cerca!', 'I want to see the stars up close!'),
      after: L('La Lluna és plena de formatge!', '¡La Luna está llena de queso!', 'The Moon is full of cheese!') },
    { trick: 'hide', who: 'bunny', art: 'hat', color: '#b18cff', name: L('Invisible', 'Invisible', 'Invisible'),
      line: L('Faig màgia, però sempre em veuen la cua!', '¡Hago magia, pero siempre se me ve la cola!', 'I do magic, but my tail always shows!'),
      after: L("N'ha desaparegut un i n'han sortit quatre!", '¡Ha desaparecido uno y han salido cuatro!', 'One rabbit vanished and four came out!') },
    { trick: 'rain', who: 'duck', art: 'umbrella', color: '#3f8df5', name: L('Pluja', 'Lluvia', 'Rain'),
      line: L('Vull que plogui cap amunt!', '¡Quiero que llueva hacia arriba!', 'I want the rain to fall up!'),
      after: L('Avui es banyen els núvols!', '¡Hoy se mojan las nubes!', 'Today the clouds get wet!') },
  ].map((o, i) => ({ ...o, sound: i % 4 }));

  // a customer standing still, with one of the three faces: peep, gasp or grin
  const actor = (who, mood = 'peep') => `<span class="looks is-${mood}">${C.actor(who)}</span>`;
  const icon = o => S.draw(o.art);
  const by = trick => orders.find(o => o.trick === trick);
  // The story of a potion on the stage. finish() is called once, when it is over; the last picture stays until close().
  function show(stage, order, { gold = false, finish }) {
    return window.PotionStage.show(stage, { ...order, gold, word: M.t(L('HOLA!', '¡HOLA!', 'HELLO!')) }, { end: finish });
  }
  // A story for the pleasure of it (from the shelf or from the bench of inventions): over its last picture, once more or back.
  function watch(stage, order, { gold = false, leave }) {
    const run = () => {
      const on = show(stage, order, { gold, finish() {
        stage.insertAdjacentHTML('beforeend', '<div class="encore"><button class="round-btn" id="encore">🎬</button><button class="round-btn" id="leave-story">↩️</button></div>');
        stage.querySelector('#encore').onclick = () => { on.close(); run(); };
        stage.querySelector('#leave-story').onclick = () => { on.close(); M.hush(); leave(); };
      } });
      return on;
    };
    return run();
  }
  window.PotionOrders = { orders, by, actor, icon, show, watch };
})();
