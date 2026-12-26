// Extra topic pack · My body: touch the big marionette (it laughs!), dress it, senses & I've got (British English)
(function () {
  const M = window.Mellis, A = window.PuppetArt, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const TOUCHABLE = ['ears', 'eyes', 'nose', 'mouth', 'hands', 'feet', 'head'];
  const PARTS = {
    eyes: '👀', ears: '👂', nose: '👃', mouth: '👄', hands: '🙌', feet: '🦶', head: '🙂', knees: '🦵',
  };
  const DRESS_TASKS = [
    ['hat', '👒', 'head'],
    ['glasses', '🕶️', 'eyes'],
    ['shoes', '👟', 'feet'],
    ['gloves', '🧤', 'hands'],
    ['earmuffs', '🎧', 'ears'],
  ];
  const SENSES = [
    ['eyes', 'I read a book with my…', 'I read with my eyes!'],
    ['ears', 'I hear a drum with my…', 'I hear with my ears!'],
    ['nose', 'I smell a flower with my…', 'I smell with my nose!'],
    ['hands', 'I clap with my…', 'I clap with my hands!'],
    ['feet', 'I jump with my…', 'I jump with my feet!'],
    ['mouth', 'I sing a song with my…', 'I sing with my mouth!'],
  ];
  // Always >= 3 choices!
  const SILLY = [
    ['eyes', [1, 2, 3, 4]],
    ['arms', [2, 4, 6]],
    ['ears', [2, 4, 6]],
    ['feet', [2, 3, 4]],
  ];
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

  window.PuppetUnits.add({
    id: 'body', order: -3, extra: true, icon: '🤸', name: 'My body',
    poster: { from: '#ff6f61', to: '#ffd23f', props: '👀👂👃🙌' },
    backdrop: { sky: '#fff0f7', ground: '#f7b267', props: '🤸 ⭐ 🎵' },
    costume: {
      id: 'superhero', emoji: '🦸', name: { ca: 'Capa de superheroïna', es: 'Capa de superheroína', en: 'Superhero cape' },
      svg: `<path d="M40 134 L16 250 L184 250 L160 134 Z" fill="#e0245e" ${ink} opacity=".9"/>
        <path d="M42 54 Q74 44 100 56 Q126 44 158 54 L154 78 Q126 84 100 72 Q74 84 46 78 Z" fill="#e0245e" ${ink} stroke-width="3" opacity=".88"/>
        <circle cx="74" cy="66" r="11" fill="#fff"/><circle cx="76" cy="66" r="5" fill="#3a3a5c"/>
        <circle cx="126" cy="66" r="11" fill="#fff"/><circle cx="128" cy="66" r="5" fill="#3a3a5c"/>
        <polygon points="100,154 106,170 123,170 109,180 114,196 100,186 86,196 91,180 77,170 94,170" fill="#ffd23f" ${ink} stroke-width="3"/>`,
    },
    scenes: {
      // DO 1: Touch the ears/nose/eyes/hands/feet on the big marionette — it laughs & wiggles!
      touchPuppet({ puppet }) {
        const ans = M.pick(TOUCHABLE);
        const opts = M.shuffle([ans, ...M.shuffle(TOUCHABLE.filter((p) => p !== ans)).slice(0, 3)]);
        return {
          ans, opts,
          interactive: 'touch-laugh',
          stage: A.touchPuppetSVG(puppet),
          q: `Tickle the puppet's <b>${ans}</b>!`,
          a: `Hee hee! You're tickling my ${ans}!`,
          line: `I can touch my ${ans}.`,
        };
      },
      // DO 2: Tap where the hat/glasses/shoes/gloves/earmuffs go on the big marionette!
      dressPart({ puppet }) {
        const [item, emoji, ans] = M.pick(DRESS_TASKS);
        const opts = M.shuffle([ans, ...M.shuffle(TOUCHABLE.filter((p) => p !== ans)).slice(0, 3)]);
        return {
          ans, opts,
          interactive: 'touch-laugh',
          stage: A.touchPuppetSVG(puppet),
          q: `Tap where I wear my <b>${item}</b> ${emoji}!`,
          a: `Yes! On my ${ans}!`,
          line: `I put my ${item} on my ${ans}.`,
        };
      },
      sillyCount({ puppet }) {
        const [part, choices] = M.pick(SILLY);
        const ans = M.pick(choices);
        const word = ans === 1 ? part.replace(/s$/, '') : part;
        return {
          ans,
          opts: M.shuffle(choices.slice()),
          cols: choices.length === 3 ? 3 : 2,
          label: (v) => `${NUMS[v]} ${v === 1 ? part.replace(/s$/, '') : part}`,
          q: `How many <b>${part}</b> have I got?`,
          a: `I've got ${NUMS[ans]} ${word}!`,
          stage: A.sillyBodySVG(puppet, part, ans),
          line: `I've got ${NUMS[ans]} ${word}.`,
          claim: (v) => `I've got ${NUMS[v]} ${v === 1 ? part.replace(/s$/, '') : part}!`,
        };
      },
      // Draws what is actually said (book, drum, flower, singing mic, clapping, jumping) — never a mirror!
      senses() {
        const [ans, q, a] = M.pick(SENSES);
        return T.pickPicture({
          items: PARTS, ans,
          q: () => q,
          a: () => a,
          stage: A.senseActionSVG(ans),
          fly: 'host',
          line: () => a.replace('!', '.'),
        });
      },
      // Always 3 options — never a 2-option coin toss!
      iveGot() {
        const facts = [
          ['ten fingers', ['three fingers', 'twenty fingers'], '🙌'],
          ['two ears', ['five ears', 'eight ears'], '👂'],
          ['one nose', ['four noses', 'seven noses'], '👃'],
          ['two feet', ['six feet', 'nine feet'], '🦶'],
        ];
        const [right, wrongs, icon] = M.pick(facts);
        const ans = `I've got ${right}.`;
        return {
          ans,
          opts: M.shuffle([ans, `I've got ${wrongs[0]}.`, `I've got ${wrongs[1]}.`]),
          cols: 1,
          q: 'What have you got?',
          a: `I've got ${right}!`,
          stage: `<div class="photo-scene">${icon}</div>`,
          line: ans,
        };
      },
      bodyWord: () => T.pickPicture({
        items: PARTS,
        q: (v) => `Show me: <b>${v}</b>!`,
        a: (v) => `Here ${v === 'nose' || v === 'mouth' || v === 'head' ? 'is my' : 'are my'} ${v}!`,
        stage: '<div class="bag-scene">🤸</div>',
        fly: 'host',
        line: (v) => `I've got ${v === 'nose' || v === 'mouth' || v === 'head' ? 'a ' : ''}${v}.`,
      }),
    },
  });
})();
