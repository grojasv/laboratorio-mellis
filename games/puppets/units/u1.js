// Unit 1 · Back to school (British English, as on the school sheets)
(function () {
  const M = window.Mellis, A = window.PuppetArt, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const FEELINGS = ['happy', 'sad', 'angry', 'scared'];
  const WEATHER = ['sunny', 'windy', 'rainy', 'snowy', 'hot', 'cold'];
  const CLASH = { sunny: 'hot', hot: 'sunny', snowy: 'cold', cold: 'snowy' }; // never offered together
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const THINGS = { desk: 'desk', jumper: 'jumper', chair: 'chair', pencilcase: 'pencil case', rubber: 'rubber', ruler: 'ruler', pencil: 'pencil', pen: 'pen', book: 'book' };
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  // [word, picture, how she asks for it, "I like …"]
  const MEALS = [['apple', '🍎', 'an apple', 'apples'], ['banana', '🍌', 'a banana', 'bananas'], ['orange', '🍊', 'an orange', 'oranges'],
    ['egg', '🥚', 'an egg', 'eggs'], ['sandwich', '🥪', 'a sandwich', 'sandwiches'], ['bread', '🍞', 'some bread', 'bread'],
    ['cheese', '🧀', 'some cheese', 'cheese'], ['milk', '🥛', 'some milk', 'milk'], ['chicken', '🍗', 'some chicken', 'chicken'],
    ['rice', '🍚', 'some rice', 'rice'], ['soup', '🍲', 'some soup', 'soup'], ['salad', '🥗', 'some salad', 'salad'],
    ['cake', '🍰', 'some cake', 'cake'], ['juice', '🧃', 'some juice', 'juice']];
  // [word, picture, plural?]
  const CLOTHES = [['T-shirt', '👕'], ['dress', '👗'], ['hat', '👒'], ['coat', '🧥'], ['scarf', '🧣'],
    ['trousers', '👖', 1], ['shoes', '👟', 1], ['socks', '🧦', 1], ['gloves', '🧤', 1], ['shorts', '🩳', 1], ['boots', '🥾', 1]];
  const FAMILY = { mum: '👩', dad: '👨', sister: '👧', brother: '👦', baby: '👶', grandma: '👵', grandad: '👴' };

  window.PuppetUnits.add({
    id: 'u1', order: 1, icon: '🎒', name: 'Unit 1 · Back to school',
    poster: { from: '#ffb347', to: '#ff6f61', props: '🎒✏️🌦️🍎' },
    backdrop: { sky: '#ffe0b3', ground: '#c98b4f', props: '📚 ✏️ 🖍️' },
    costume: { id: 'backpack', emoji: '🎒', name: { ca: 'Motxilla i gorra', es: 'Mochila y gorra', en: 'Backpack and cap' },
      svg: `<path d="M64 134 v86 M136 134 v86" stroke="#ff9f1c" stroke-width="12" stroke-linecap="round"/>
        <path d="M64 134 v86 M136 134 v86" stroke="#3a3a5c" stroke-width="2" stroke-dasharray="6 8"/>
        <path d="M40 40 q60 -46 120 0 z" fill="#3a86ff" ${ink}/><rect x="112" y="30" width="66" height="12" rx="6" fill="#2f6fd6" ${ink}/>
        <circle cx="100" cy="10" r="5" fill="#ffd23f" ${ink} stroke-width="2"/>` },

    scenes: {
      // the puppet drawn on the stage shows the feeling and does the talking
      feelings: ({ puppet }) => ({ ...T.pickWord({ list: FEELINGS, n: 4, q: 'How am I feeling?', a: (v) => `I am ${v}!`,
        stage: (v) => `<div class="feel-scene">${A.puppetSVG(puppet, v)}</div>`, line: (v) => `I am ${v}.`,
        claim: (v) => `I am ${v}!` }), speakerStage: true }),
      weather() {
        const ans = M.pick(WEATHER), opts = [ans];
        for (const w of M.shuffle(WEATHER.slice())) {
          if (opts.length === 4) break;
          if (opts.includes(w) || opts.some((o) => CLASH[o] === w)) continue;
          opts.push(w);
        }
        return { ans, opts: M.shuffle(opts), q: "What's the weather like today?", a: `Today, it is ${ans}!`, stage: A.windowSVG(ans),
          line: `Today, it is ${ans}.`, claim: (v) => `Today, it is ${v}!` };
      },
      season: () => T.pickWord({ list: SEASONS, n: 4, q: "What season is it?", a: (v) => `It is ${v}!`, stage: (v) => A.windowSVG(v),
        line: (v) => `It is ${v}.`, claim: (v) => `It is ${v}!` }),
      bag() {
        const ids = Object.keys(THINGS), ans = M.pick(ids);
        return { ans, opts: T.others(ids, ans), pic: (v) => A.thingHTML(v), fly: 'bag', stage: '<div class="bag-scene" id="bag">🎒</div>',
          q: `Put the <b>${THINGS[ans]}</b> in my bag!`, a: `I've got a ${THINGS[ans]}!`, line: `I've got a ${THINGS[ans]}.` };
      },
      numbers() {
        const n = 6 + Math.floor(Math.random() * 15);           // 6..20
        const lo = Math.min(n - 1, 18);
        return { ans: n, opts: M.shuffle([lo, lo + 1, lo + 2]), label: (v) => NUMS[v], cols: 3, stage: A.pencilsSVG(n),
          q: 'How many coloured pencils have we got?', a: `We've got ${NUMS[n]} coloured pencils!`,
          claim: (v) => `We've got ${NUMS[v]} coloured pencils!` };
      },
      food() {
        const [ans, , form, like] = M.pick(MEALS);
        return { ...T.pickPicture({ items: Object.fromEntries(MEALS.map(([w, e]) => [w, e])), ans, q: () => `Can I have <b>${form}</b>, please?`,
          a: () => `Yummy! I like ${like}!`, stage: '<div class="bag-scene" id="bag">🧺</div>', fly: 'bag', line: () => `I like ${like}.` }) };
      },
      clothes() {
        const [ans, , plural] = M.pick(CLOTHES);
        return T.pickPicture({ items: Object.fromEntries(CLOTHES.map(([w, e]) => [w, e])), ans, q: () => `Where ${plural ? 'are' : 'is'} my <b>${ans}</b>?`,
          a: () => `I'm wearing my ${ans}!`, stage: '<div class="bag-scene">🧳</div>', fly: 'host', line: () => `I'm wearing my ${ans}.` });
      },
      family: () => T.pickWord({ list: Object.keys(FAMILY), n: 4, q: 'This is my family. Who is this?', a: (v) => `This is my ${v}!`,
        stage: (v) => `<div class="photo-scene">${FAMILY[v]}</div>`, line: (v) => `This is my ${v}.`, claim: (v) => `This is my ${v}!` }),
    },
  });
})();
