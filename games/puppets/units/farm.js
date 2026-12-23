// Extra topic pack · Animals and the farm: interactive farmyard, sounds, clues & counting (British English)
(function () {
  const M = window.Mellis, A = window.PuppetArt, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const ANIMALS = ['cow', 'pig', 'sheep', 'hen', 'duck', 'horse', 'goat', 'dog', 'cat'];
  const ANIMAL_EMOJI = { cow: '🐄', pig: '🐷', sheep: '🐑', hen: '🐔', duck: '🦆', horse: '🐴', goat: '🐐', dog: '🐶', cat: '🐱' };
  const SOUNDS = [
    ['cow', 'Moo, moo!'],
    ['pig', 'Oink, oink!'],
    ['sheep', 'Baa, baa!'],
    ['hen', 'Cluck, cluck!'],
    ['duck', 'Quack, quack!'],
    ['horse', 'Neigh, neigh!'],
    ['dog', 'Woof, woof!'],
    ['cat', 'Meow, meow!'],
  ];
  const CLUES = [
    ['cow', 'It is black and white and gives us milk.'],
    ['sheep', 'It has got soft white wool.'],
    ['duck', 'It has got wings and loves swimming in the pond.'],
    ['pig', 'It is pink and has got a curly tail.'],
    ['horse', 'It wears horseshoes and can run very fast.'],
    ['hen', 'It has got feathers and lays eggs in a nest.'],
    ['cat', 'It has got whiskers and likes milk.'],
  ];
  const FOODS = [
    ['cow', 'grass', '🌿'],
    ['pig', 'an apple', '🍎'],
    ['horse', 'a carrot', '🥕'],
    ['hen', 'corn', '🌽'],
    ['duck', 'bread', '🍞'],
    ['dog', 'a bone', '🦴'],
  ];
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const FLOCKS = [['sheep', '🐑', 'sheep'], ['duck', '🦆', 'ducks'], ['pig', '🐷', 'pigs'], ['cow', '🐄', 'cows'], ['hen', '🐔', 'hens']];

  window.PuppetUnits.add({
    id: 'farm', order: -2, extra: true, icon: '🐄', name: 'Animals and the farm',
    poster: { from: '#5ccf7a', to: '#f4a261', props: '🐄🐷🐑🦆' },
    backdrop: { sky: '#a8e2ff', ground: '#63be62', props: '🚜 🌾 🌻' },
    costume: {
      id: 'farmer', emoji: '👒', name: { ca: 'Capell de pagesa', es: 'Sombrero de granjera', en: 'Farmer hat' },
      svg: `<ellipse cx="100" cy="24" rx="72" ry="12" fill="#f3c669" ${ink}/>
        <path d="M58 24 q4 -34 42 -34 q38 0 42 34 z" fill="#f8d88a" ${ink}/>
        <path d="M58 18 h84" stroke="#5ccf7a" stroke-width="7"/>
        <rect x="44" y="148" width="112" height="106" rx="10" fill="#4a8fe7" ${ink}/>
        <path d="M68 134 v24 M132 134 v24" stroke="#4a8fe7" stroke-width="12" stroke-linecap="round"/>
        <circle cx="68" cy="160" r="5" fill="#ffd23f" ${ink} stroke-width="2"/>
        <circle cx="132" cy="160" r="5" fill="#ffd23f" ${ink} stroke-width="2"/>`,
    },
    scenes: {
      // DO 1: Tap the right drawn animal in the farmyard meadow!
      findAnimal() {
        const list = M.shuffle(ANIMALS.slice()).slice(0, 4);
        const ans = M.pick(list);
        return {
          ans, opts: list,
          interactive: 'tap',
          stage: A.farmyardTapSVG(list),
          q: `Tap the <b>${ans}</b> in the farmyard!`,
          a: `Yes! That is the ${ans}!`,
          line: `I can see a ${ans} on the farm.`,
        };
      },
      // DO 2: Feed a hungry animal by tapping it in the farmyard!
      feedAnimal() {
        const [ans, food, emoji] = M.pick(FOODS);
        const list = M.shuffle([ans, ...M.shuffle(ANIMALS.filter((a) => a !== ans)).slice(0, 3)]);
        return {
          ans, opts: list,
          interactive: 'tap',
          stage: A.farmyardTapSVG(list),
          onRightStage: () => `<div class="toy-stage">${A.farmAnimalSVG(ans)}<span class="toy-mark yes">${emoji}</span></div>`,
          q: `Give ${food} ${emoji} to the <b>${ans}</b>!`,
          a: `Yum! The ${ans} loves ${food}!`,
          line: `The ${ans} likes ${food}.`,
        };
      },
      animal: () => T.pickWord({
        list: ANIMALS, n: 4,
        q: 'What animal is on the farm?',
        a: (v) => `It is a ${v}!`,
        stage: (v) => A.farmAnimalSVG(v),
        line: (v) => `I can see a ${v}.`,
        claim: (v) => `It is a ${v}!`,
      }),
      sound() {
        const [ans, sound] = M.pick(SOUNDS);
        return T.pickPicture({
          items: ANIMAL_EMOJI, ans,
          q: () => `Who says <b>"${sound}"</b>?`,
          a: () => `The ${ans} says ${sound}`,
          stage: `<div class="photo-scene">🔊</div>`,
          fly: 'host',
          line: () => `The ${ans} says ${sound}`,
        });
      },
      farmCount() {
        const [, emoji, plural] = M.pick(FLOCKS);
        const n = 4 + Math.floor(Math.random() * 8); // 4..11
        const lo = Math.min(n - 1, 10);
        return {
          ans: n,
          opts: M.shuffle([lo, lo + 1, lo + 2]),
          label: (v) => NUMS[v],
          cols: 3,
          stage: A.farmMeadowSVG(emoji, n),
          q: `How many <b>${plural}</b> are in the field?`,
          a: `There are ${NUMS[n]} ${plural}!`,
          line: `There are ${NUMS[n]} ${plural} on the farm.`,
          claim: (v) => `There are ${NUMS[v]} ${plural}!`,
        };
      },
      // Draws what is actually said (eggs, milk, wool, pond...) — never a random tractor!
      clue() {
        const [ans, desc] = M.pick(CLUES);
        return T.pickPicture({
          items: ANIMAL_EMOJI, ans,
          q: () => `${desc} What is it?`,
          a: () => `It is a ${ans}!`,
          stage: A.farmClueSVG(ans),
          fly: 'host',
          line: () => `My favourite farm animal is a ${ans}.`,
        });
      },
    },
  });
})();
