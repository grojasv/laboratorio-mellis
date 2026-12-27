// The market's stock and order book. Money is always an integer number of cents.
(function () {
  const { shuffle } = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  // Each product costs something believable: the cheapest and the dearest it can be, in cents.
  const stock = [
    ['🍎', 'eat', 30, 100, L('una poma', 'una manzana', 'an apple'), L('Una poma ben cruixent per despertar el veïnat!', '¡Una manzana que despierte a los vecinos al morderla!', 'A crunchy apple to wake the neighbours!')],
    ['🍌', 'eat', 30, 100, L('un plàtan', 'un plátano', 'a banana'), L('Un plàtan! Em telefonen de la selva!', '¡Un plátano! ¡Me llaman de la selva!', 'A banana! The jungle is calling!')],
    ['🥐', 'eat', 100, 200, L('un croissant', 'un cruasán', 'a croissant'), L('Vull berenar de lluna!', '¡Quiero desayunar una luna!', 'I want a moon for breakfast!')],
    ['🍪', 'eat', 50, 200, L('una galeta', 'una galleta', 'a biscuit'), L('Una galeta per a cada dent!', '¡Una galleta para cada diente!', 'A biscuit for each tooth!')],
    ['🧃', 'drink', 60, 200, L('un suc', 'un zumo', 'some juice'), L('Un suc per fer bombolles!', '¡Un zumo para hacer burbujas!', 'Juice for blowing bubbles!')],
    ['🍭', 'eat', 20, 100, L('una piruleta', 'una piruleta', 'a lollipop'), L('Una piruleta per pintar la llengua!', '¡Una piruleta para pintarme la lengua!', 'A lollipop to paint my tongue!')],
    ['🥕', 'eat', 10, 60, L('una pastanaga', 'una zanahoria', 'a carrot'), L('El ninot de neu ha perdut el nas!', '¡El muñeco de nieve ha perdido la nariz!', 'The snowman has lost his nose!')],
    ['🍓', 'eat', 200, 500, L('unes maduixes', 'unas fresas', 'some strawberries'), L('Vull pigues de maduixa!', '¡Quiero pecas de fresa!', 'I want strawberry freckles!')],
    ['🧀', 'eat', 300, 900, L('un formatge', 'un queso', 'some cheese'), L('Un formatge per jugar a fet i amagar!', '¡Un queso con agujeros para jugar al escondite!', 'Cheese with holes for hide-and-seek!')],
    ['🥖', 'eat', 80, 200, L('una barra de pa', 'una barra de pan', 'a loaf of bread'), L('Una espasa de pa per al pirata!', '¡Una espada de pan para el pirata!', 'A bread sword for the pirate!')],
    ['✏️', 'draw', 50, 150, L('un llapis', 'un lápiz', 'a pencil'), L('Em dibuixaré un bigoti!', '¡Me voy a dibujar un bigote!', "I'll draw myself a moustache!")],
    ['🎈', 'fly', 100, 300, L('un globus', 'un globo', 'a balloon'), L('Amb un globus arribaré a la Lluna?', '¿Llegaré a la Luna en globo?', 'Can I reach the moon by balloon?')],
    ['🍦', 'eat', 200, 300, L('un gelat', 'un helado', 'an ice cream'), L('Un gelat abans que es fongui el sol!', '¡Un helado antes de que se derrita el sol!', 'An ice cream before the sun melts!')],
    ['🧸', 'hug', 800, 2000, L('un osset', 'un osito', 'a teddy bear'), L('Cerc un expert en abraçades!', '¡Busco un experto en abrazos!', 'I need an expert in hugs!')],
    ['⚽', 'bounce', 500, 1200, L('una pilota', 'una pelota', 'a ball'), L('Avui jug contra la meva ombra!', '¡Hoy juego contra mi sombra!', "I'm playing against my shadow!")],
    ['🎒', 'hug', 1500, 3500, L('una motxilla', 'una mochila', 'a backpack'), L('Hi cabrà tota la platja?', '¿Cabrá toda la playa dentro?', 'Will the whole beach fit inside?')],
    ['📖', 'hug', 600, 1600, L('un conte', 'un cuento', 'a storybook'), L('Un conte per fer dormir el llop!', '¡Un cuento para dormir al lobo!', 'A bedtime story for the wolf!')],
    ['🛴', 'ride', 2000, 4000, L('un patinet', 'un patinete', 'a scooter'), L('Faig tard a la cursa de caragols!', '¡Llego tarde a la carrera de caracoles!', "I'm late for the snail race!")],
    ['🎨', 'draw', 400, 1200, L('unes pintures', 'unas pinturas', 'some paints'), L("Pintaré la mar de color de rosa!", '¡Voy a pintar el mar de rosa!', "I'll paint the sea pink!")],
    ['🧩', 'hug', 600, 1800, L('un trencaclosques', 'un puzle', 'a puzzle'), L('Aquesta peça és del meu berenar?', '¿Esta pieza es de mi merienda?', 'Is this piece part of my lunch?')],
    ['🪁', 'fly', 600, 1800, L('un estel', 'una cometa', 'a kite'), L('Avui trec el vent a passejar!', '¡Hoy saco a pasear al viento!', "I'm taking the wind for a walk!")],
    ['👟', 'ride', 2000, 5000, L('unes sabatilles', 'unas zapatillas', 'some trainers'), L('Vull córrer més que el vent!', '¡Quiero correr más que el viento!', 'I want to outrun the wind!')],
    ['🎧', 'wear', 1000, 4500, L('uns auriculars', 'unos auriculares', 'some headphones'), L('Vull sentir com canta una formiga!', '¡Quiero oír cantar a una hormiga!', 'I want to hear an ant sing!')],
    ['🪀', 'yoyo', 200, 600, L('un io-io', 'un yoyó', 'a yo-yo'), L('Un ascensor per a la meva puça!', '¡Un ascensor para mi pulga!', 'A lift for my flea!')],
    ['🧢', 'wear', 500, 1500, L('una gorra', 'una gorra', 'a cap'), L("Una gorra perquè no em fugin les idees!", '¡Una gorra para que no se escapen mis ideas!', 'A cap to keep my ideas in!')],
    ['🍬', 'eat', 10, 30, L('un caramel', 'un caramelo', 'a sweet'), L('Un caramel per endolcir un drac!', '¡Un caramelo para endulzar a un dragón!', 'A sweet to cheer up a grumpy dragon!')],
    ['🌻', 'hug', 100, 300, L('un gira-sol', 'un girasol', 'a sunflower'), L('Posaré el sol dins un gerro!', '¡Voy a poner el sol en un jarrón!', "I'll keep the sun in a vase!")],
    ['🍕', 'eat', 200, 400, L('un tros de pizza', 'un trozo de pizza', 'a slice of pizza'), L('Estiraré el formatge fins a ca meva!', '¡Estiraré el queso hasta mi casa!', "I'll stretch the cheese all the way home!")],
    ['🧦', 'wear', 300, 700, L('uns mitjons', 'unos calcetines', 'some socks'), L('Tenc fred a les orelles!', '¡Tengo frío en las orejas!', 'My ears are cold!')],
    ['👑', 'wear', 300, 900, L('una corona', 'una corona', 'a crown'), L('Avui mana la meva panxa!', '¡Hoy manda mi barriga!', 'Today my tummy is in charge!')],
    ['🕶️', 'wear', 500, 1500, L('unes ulleres de sol', 'unas gafas de sol', 'some sunglasses'), L('Així el sol no em reconeixerà!', '¡Así el sol no me reconocerá!', "Now the sun won't recognise me!")],
    ['☂️', 'fly', 800, 1800, L('un paraigua', 'un paraguas', 'an umbrella'), L('Quan bufi el vent, volaré!', '¡Cuando sople el viento, volaré!', "When the wind blows, I'll fly!")],
    ['🎩', 'wear', 1000, 2500, L('un capell', 'un sombrero', 'a hat'), L('Hi amagaré un conill i el seu berenar!', '¡Esconderé un conejo y su merienda!', "I'll hide a rabbit and its lunch!")],
    ['🛹', 'ride', 2000, 4500, L('un monopatí', 'un monopatín', 'a skateboard'), L('Avui les meves cames fan festa!', '¡Hoy mis piernas tienen fiesta!', 'My legs have the day off!')],
    ['🛼', 'ride', 2500, 5000, L('uns patins', 'unos patines', 'some roller skates'), L('Avui ballaré sense aixecar els peus!', '¡Hoy bailaré sin levantar los pies!', "I'll dance without lifting my feet!")],
    ['🎸', 'play', 2500, 5000, L('una guitarra', 'una guitarra', 'a guitar'), L('Faré ballar les papallones!', '¡Haré bailar a las mariposas!', "I'll make the butterflies dance!")],
  ].map(([e, action, min, max, name, line]) => ({ e, action, min, max, name, line }));
  const customers = ['monster', 'chita', 'nou', 'cuckoo', 'tinta', 'moix', 'frog', 'pica'];
  const euros = [100, 200, 500];
  const wallet = {
    1: euros, 2: [10, 20, 50, 100, 200], 3: [...euros, 1000, 2000], 4: euros,
    5: euros, 6: [], 7: euros, 8: [10, 20, 50],
  };
  const sum = (values) => values.reduce((a, b) => a + b, 0);
  function fewest(amount, level) {
    const coins = [];
    for (const v of wallet[level].slice().reverse()) {
      while (amount >= v) { coins.push(v); amount -= v; }
    }
    return coins;
  }

  // Each pair on the shopping list has its own two products. Even the expensive
  // baskets have individual prices within reach. The cheapest single item can fool you.
  const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
  function orders(level) {
    const all = [];
    function add(prices, paid = 0, offer = 0, choices = []) {
      const price = sum(prices);
      const target = level === 8 ? price - paid : level === 6 ? price : paid ? paid - price : price;
      const key = [level, paid, ...prices, offer, ...choices.flat()].join(':');
      all.push({ level, prices, price, paid, target, offer, choices, key });
    }
    if (level === 1) range(10).forEach(n => add([100 * n]));
    if (level === 2) range(29).filter(n => n % 10).forEach(n => add([10 * n]));
    if (level === 3) range(40).forEach(n => add([1000 + 100 * n]));
    if (level === 4 || level === 7) {
      for (const paid of [500, 1000, 2000]) {
        for (const n of range(paid === 500 ? 4 : 9)) {
          const price = paid - 100 * n;
          if (level === 4) add([price], paid);
          else for (const d of [-1, 0, 1]) {
            if (n + d > 0 && (n + d) * 100 < paid) add([price], paid, (n + d) * 100);
          }
        }
      }
    }
    if (level === 5) for (const a of range(8)) for (const b of range(7)) add([a * 100, b * 100]);
    if (level === 6) {
      for (const n of range(8).map(i => i + 3)) {
        for (const a of range(Math.floor(n / 2))) {
          for (const extra of [0, 1]) {
            const prices = [a * 100, (n - extra - a) * 100];
            const b = 1 + (n + a) % Math.floor(n / 2);
            const c = 2 + (n - a) % Math.floor(n / 2);
            add(prices, n * 100, 0, [prices, [b * 100, (n + 1 - b) * 100], [c * 100, (n + 2 - c) * 100]]);
          }
        }
      }
    }
    if (level === 8) range(9).forEach(n => add([100], n * 10));
    return all;
  }

  // A missed sum waits until a later round of this kind. Rotate the queue so
  // even a full book of misses gets revisited. A retry in-place never clears it.
  function review(weak, key, missed) {
    const next = weak.filter(k => k !== key);
    if (missed) next.push(key);
    return next.slice(-24);
  }

  // Which product stands beside which price: every price gets its own product, and only one that can cost that much.
  // `owner` says who has each product already; null when the prices cannot all be served.
  const fits = (item, price) => price >= item.min && price <= item.max;
  function assign(prices, owner, goods) {
    const next = new Map(owner);
    function find(slot, seen) {
      for (const item of goods) {
        if (seen.has(item) || !fits(item, slot.price)) continue;
        seen.add(item);
        if (!next.has(item) || find(next.get(item), seen)) { next.set(item, slot); return true; }
      }
      return false;
    }
    return prices.every(price => find({ price, at: next.size }, new Set())) ? next : null;
  }
  const goodsOf = (owner) => [...owner].sort((a, b) => a[1].at - b[1].at).map(([item]) => item);

  function dealFirst(lastFirst) {
    const firstTwo = lastFirst === '1:0:100:0' ? [200, 100] : lastFirst === '1:0:200:0' ? [100, 200] : shuffle([100, 200]);
    const prices = [...firstTwo, 300, 400];
    const fitting = shuffle(stock.filter(item => item.min <= 400 && item.max >= 100));
    const seen = new Set(), varied = [], rest = [];
    for (const item of fitting) {
      if (seen.has(item.action)) rest.push(item);
      else { seen.add(item.action); varied.push(item); }
    }
    const sold = goodsOf(assign(prices, new Map(), [...varied, ...rest]));
    const queue = shuffle(customers.slice());
    const pool = orders(1);
    return prices.map((p, i) => ({ ...pool.find(q => q.price === p), items: [sold[i]], who: queue[i] }));
  }

  function deal(level, weak, lastFirst, first) {
    if (first) return dealFirst(lastFirst);
    const pool = shuffle(orders(level)), deck = [], goods = shuffle(stock.slice());
    let owner = new Map();
    function take(q) {
      if (!q || deck.length === 8) return;
      if (deck.some(other => other.paid === q.paid && (level === 6 || other.price === q.price))) return;
      if (level !== 6) {
        const served = assign(q.prices, owner, goods);
        if (!served) return;
        owner = served;
      }
      deck.push(q);
    }
    for (const key of weak) {
      if (deck.length === 2) break;
      take(pool.find(q => q.key === key));
    }
    if (level === 7) {
      for (const correct of [true, false]) {
        let needed = 4 - deck.filter(q => (q.target === q.offer) === correct).length;
        for (const q of pool) {
          if (!needed) break;
          if ((q.target === q.offer) !== correct) continue;
          const before = deck.length;
          take(q);
          if (deck.length > before) needed--;
        }
      }
    }
    pool.forEach(take);
    const queue = shuffle(customers.slice()), sold = goodsOf(owner), taken = new Set();
    const served = deck.map(q => {
      if (level !== 6) return { ...q, items: sold.splice(0, q.prices.length) };
      // three baskets with six different products; the ones nobody has bought yet go first
      const fresh = shuffle(stock.slice()).sort((a, b) => taken.has(a) - taken.has(b));
      const six = goodsOf(assign(q.choices.flat(), new Map(), fresh));
      const options = shuffle(q.choices.map((prices, i) => ({ prices, items: six.slice(i * 2, i * 2 + 2) })));
      const { items } = options.find(o => sum(o.prices) <= q.paid);
      items.forEach(item => taken.add(item));
      return { ...q, items, options };
    });
    const batch = shuffle(served);
    if (batch[0].key === lastFirst) batch.reverse();
    return batch.map((q, i) => ({ ...q, who: queue[i] }));
  }
  window.Market = { stock, fits, customers, wallet, sum, fewest, orders, deal, review };
})();
