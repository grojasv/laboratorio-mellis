// Extra topic pack · My house: interactive dollhouse, drag prepositions, rooms & furniture (British English)
(function () {
  const M = window.Mellis, A = window.PuppetArt, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const ROOMS = ['bedroom', 'bathroom', 'kitchen', 'living room', 'garden', 'hall'];
  const ROOM_ITEMS = [
    ['bed', 'bedroom'],
    ['bath', 'bathroom'],
    ['fridge', 'kitchen'],
    ['sofa', 'living room'],
    ['front door', 'hall'],
    ['tree', 'garden'],
  ];
  const ROOM_DO = [
    ['bedroom', 'Where do you sleep?', 'I sleep in the bedroom!'],
    ['bathroom', 'Where do you have a bath?', 'I have a bath in the bathroom!'],
    ['kitchen', 'Where do you cook dinner?', 'I cook in the kitchen!'],
    ['living room', 'Where do you sit on the sofa?', 'I sit in the living room!'],
    ['garden', 'Where do you play outside?', 'I play in the garden!'],
  ];
  const PREP_COMBOS = [
    ['in', 'cat', 'box'], ['on', 'cat', 'box'], ['under', 'cat', 'box'],
    ['in', 'cat', 'table'], ['on', 'cat', 'table'], ['under', 'cat', 'table'],
    ['in', 'cat', 'bed'], ['on', 'cat', 'bed'], ['under', 'cat', 'bed'],
    ['in', 'ball', 'chair'], ['on', 'ball', 'chair'], ['under', 'ball', 'chair'],
    ['in', 'ball', 'box'], ['on', 'ball', 'table'], ['under', 'ball', 'table'],
    ['in', 'teddy', 'box'], ['on', 'teddy', 'bed'], ['under', 'teddy', 'bed'],
  ];
  const DRAG_TASKS = [
    ['on', 'teddy', 'on the bed'],
    ['under', 'teddy', 'under the bed'],
    ['in', 'teddy', 'in the box'],
    ['on', 'cat', 'on the bed'],
    ['under', 'cat', 'under the bed'],
    ['in', 'ball', 'in the box'],
    ['under', 'ball', 'under the bed'],
  ];
  const PREPS = ['in', 'on', 'under'];

  window.PuppetUnits.add({
    id: 'house', order: -1, extra: true, icon: '🏠', name: 'My house',
    poster: { from: '#ff8cc6', to: '#9b5de5', props: '🏠🛏️🛁🛋️' },
    backdrop: { sky: '#ffe8d6', ground: '#c98b4f', props: '🏠 🛋️ 🪴' },
    costume: {
      id: 'nightcap', emoji: '🌙', name: { ca: 'Pijama d’estrelles', es: 'Pijama de estrellas', en: 'Star pyjamas' },
      svg: `<path d="M44 36 q30 -44 96 -28 q-18 14 10 28 z" fill="#4aa3ff" ${ink}/>
        <circle cx="152" cy="24" r="9" fill="#ffd23f" ${ink} stroke-width="3"/>
        <rect x="42" y="132" width="116" height="122" rx="10" fill="#4aa3ff" ${ink}/>
        <text x="74" y="176" font-size="22" text-anchor="middle">⭐</text>
        <text x="122" y="216" font-size="22" text-anchor="middle">🌙</text>
        <text x="80" y="236" font-size="18" text-anchor="middle">⭐</text>`,
    },
    scenes: {
      // DO 1: Tap the right room directly inside the drawn dollhouse!
      tapHouse() {
        const ans = M.pick(ROOMS);
        const opts = M.shuffle([ans, ...M.shuffle(ROOMS.filter((r) => r !== ans)).slice(0, 3)]);
        return {
          ans, opts,
          interactive: 'tap',
          stage: A.dollhouseSVG(),
          q: `Tap the <b>${ans}</b> in the house!`,
          a: `Yes! That is the ${ans}!`,
          line: `This is my ${ans}.`,
        };
      },
      // DO 2: Drag or tap to put the teddy/cat/ball on/under the bed or in the box!
      putToy() {
        const [prep, subject, phrase] = M.pick(DRAG_TASKS);
        return {
          ans: prep,
          opts: M.shuffle(PREPS.slice()),
          cols: 3,
          interactive: 'drag',
          label: (v) => v === 'in' ? 'in the box' : `${v} the bed`,
          stage: A.dragPrepositionHTML(subject, null),
          onRightStage: () => A.dragPrepositionHTML(subject, prep),
          q: `Put the <b>${subject}</b> <b>${phrase}</b>!`,
          a: `Well done! The ${subject} is ${phrase}!`,
          line: `The ${subject} is ${phrase}.`,
        };
      },
      // DO 3: Find where a piece of furniture lives by tapping the dollhouse!
      furniture() {
        const [thing, room] = M.pick(ROOM_ITEMS);
        const opts = M.shuffle([room, ...M.shuffle(ROOMS.filter((r) => r !== room)).slice(0, 3)]);
        return {
          ans: room, opts,
          interactive: 'tap',
          stage: A.dollhouseSVG(),
          q: `Tap the room with the <b>${thing}</b>!`,
          a: `The ${thing} is in the ${room}!`,
          line: `There is a ${thing} in the ${room}.`,
        };
      },
      rooms: () => T.pickWord({
        list: ROOMS, n: 4,
        q: 'Which room is this?',
        a: (v) => `This is the ${v}!`,
        stage: (v) => A.roomSVG(v),
        line: (v) => `I am in the ${v}.`,
        claim: (v) => `This is the ${v}!`,
      }),
      // Always 3 options (in / on / under) — never a 2-option coin toss!
      whereIn() {
        const [prep, subject, furniture] = M.pick(PREP_COMBOS);
        return {
          ans: prep,
          opts: M.shuffle(PREPS.slice()),
          cols: 3,
          q: `Where is the <b>${subject}</b>?`,
          a: `The ${subject} is ${prep} the ${furniture}!`,
          stage: A.prepositionSVG(prep, subject, furniture),
          label: (v) => `${v} the ${furniture}`,
          line: `The ${subject} is ${prep} the ${furniture}.`,
          claim: (v) => `The ${subject} is ${v} the ${furniture}!`,
        };
      },
      roomAction() {
        const [room, q, a] = M.pick(ROOM_DO);
        return T.pickWord({
          list: ROOMS, ans: room, n: 4,
          q, a: () => a,
          stage: () => A.roomSVG(room),
          line: () => a.replace('!', '.'),
        });
      },
    },
  });
})();
