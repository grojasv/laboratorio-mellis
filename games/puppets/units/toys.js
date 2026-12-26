// Extra topic pack · Toys and colours: paint a toy, tidy up (drag), shelf counting & have got (British English)
(function () {
  const M = window.Mellis, A = window.PuppetArt, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const TOYS = ['ball', 'teddy', 'train', 'kite', 'robot', 'bike', 'doll', 'scooter', 'bricks'];
  const COLS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

  window.PuppetUnits.add({
    id: 'toys', order: -4, extra: true, icon: '🧸', name: 'Toys and colours',
    poster: { from: '#4aa3ff', to: '#ff6fb5', props: '🧸🚂🪁⚽' },
    backdrop: { sky: '#e6f6ff', ground: '#ffd23f', props: '🧸 🚂 🪁' },
    costume: {
      id: 'jester', emoji: '🎪', name: { ca: 'Capell de bufona', es: 'Gorro de bufona', en: 'Jester hat' },
      svg: `<path d="M46 34 Q24 -12 58 10 Q80 -28 100 6 Q120 -28 142 10 Q176 -12 154 34 Z" fill="#a86bea" ${ink}/>
        <path d="M46 34 Q80 18 100 32 Q120 18 154 34 Z" fill="#ffd23f" ${ink}/>
        <circle cx="38" cy="4" r="8" fill="#ff5a5a" ${ink} stroke-width="3"/>
        <circle cx="100" cy="-14" r="9" fill="#5ccf7a" ${ink} stroke-width="3"/>
        <circle cx="162" cy="4" r="8" fill="#4aa3ff" ${ink} stroke-width="3"/>`,
    },
    scenes: {
      // DO 1: Paint the line-art toy by tapping the right paint pot!
      paintToy() {
        const toy = M.pick(TOYS.filter((t) => t !== 'bricks'));
        const cols = M.shuffle(COLS.slice()).slice(0, 4);
        const ans = M.pick(cols);
        const pots = cols.map((c) =>
          `<button type="button" class="paint-pot" data-hit="${c}" style="background:${A.COLOURS[c]}" aria-label="${c}"></button>`
        ).join('');
        return {
          ans,
          opts: cols,
          interactive: 'tap',
          stage: `<div class="do-paint"><div class="toy-stage">${A.toySVG(toy, 'white')}</div><div class="paint-pots">${pots}</div></div>`,
          onRightStage: () => `<div class="do-paint"><div class="toy-stage">${A.toySVG(toy, ans)}<span class="toy-mark yes">✨</span></div></div>`,
          q: `Paint the <b>${toy}</b> <b>${ans}</b>!`,
          a: `Lovely! A${ans === 'orange' ? 'n' : ''} ${ans} ${toy}!`,
          line: `I've got a${ans === 'orange' ? 'n' : ''} ${ans} ${toy}.`,
        };
      },
      // DO 2: Tidy up! Drag/tap the toy on/under the bed or in the toy box!
      tidyToy() {
        const toy = M.pick(['teddy', 'ball']);
        const tasks = [
          ['in', 'in the box'],
          ['on', 'on the bed'],
          ['under', 'under the bed'],
        ];
        const [ans, phrase] = M.pick(tasks);
        return {
          ans,
          opts: M.shuffle(['in', 'on', 'under']),
          cols: 3,
          interactive: 'drag',
          label: (v) => v === 'in' ? 'in the box' : `${v} the bed`,
          stage: A.dragPrepositionHTML(toy, null),
          onRightStage: () => A.dragPrepositionHTML(toy, ans),
          q: `Tidy up! Put the <b>${toy}</b> <b>${phrase}</b>!`,
          a: `Thank you! The ${toy} is ${phrase}!`,
          line: `My ${toy} is ${phrase}.`,
        };
      },
      toy() {
        const ans = M.pick(TOYS);
        const col = M.pick(COLS);
        return T.pickWord({
          list: TOYS, ans, n: 4,
          q: 'What toy is this?',
          a: (v) => v === 'bricks' ? 'They are bricks!' : `It is a ${v}!`,
          stage: () => `<div class="toy-stage">${A.toySVG(ans, col)}</div>`,
          line: (v) => v === 'bricks' ? 'I like playing with bricks.' : `I've got a ${v}.`,
          claim: (v) => v === 'bricks' ? 'They are bricks!' : `It is a ${v}!`,
        });
      },
      colourToy() {
        const toy = M.pick(TOYS.filter((t) => t !== 'bricks'));
        const col = M.pick(COLS);
        const otherCol = M.pick(COLS.filter((c) => c !== col));
        const otherToy = M.pick(TOYS.filter((t) => t !== toy && t !== 'bricks'));
        const otherToy2 = M.pick(TOYS.filter((t) => t !== toy && t !== otherToy && t !== 'bricks'));
        const ans = `${col}:${toy}`;
        const opts = M.shuffle([ans, `${otherCol}:${toy}`, `${col}:${otherToy}`, `${otherCol}:${otherToy2}`]);
        return {
          ans, opts,
          q: `Give me the <b>${col} ${toy}</b>, please!`,
          a: `Thank you! I love my ${col} ${toy}!`,
          stage: '<div class="bag-scene" id="bag">🎁</div>',
          fly: 'bag',
          pic: (v) => { const [c, t] = v.split(':'); return A.toySVG(t, c); },
          line: `I've got a${col === 'orange' ? 'n' : ''} ${col} ${toy}.`,
        };
      },
      // Always 3 options — never a 2-option coin toss!
      haveGot() {
        const toy = M.pick(TOYS.filter((t) => t !== 'bricks'));
        const otherToy = M.pick(TOYS.filter((t) => t !== toy && t !== 'bricks'));
        const col = M.pick(COLS);
        const has = Math.random() < 0.5;
        const yes = `Yes, I've got a ${toy}.`;
        const no = `No, I haven't got a ${toy}.`;
        const third = `Yes, I've got a ${otherToy}.`;
        return {
          ans: has ? yes : no,
          opts: M.shuffle([yes, no, third]),
          cols: 1,
          q: `Have you got a <b>${toy}</b>?`,
          a: has ? yes : no,
          stage: `<div class="toy-stage">${A.toySVG(toy, col)}${has ? '<span class="toy-mark yes">✅</span>' : '<span class="toy-mark no">✖</span>'}</div>`,
          line: has ? `I've got a ${toy}.` : `I want a ${toy}.`,
        };
      },
      toyCount() {
        const toy = M.pick(['ball', 'teddy', 'kite', 'robot', 'doll']);
        const col = M.pick(COLS);
        const n = 2 + Math.floor(Math.random() * 4); // 2..5
        const lo = Math.max(1, n - 1);
        const plural = toy === 'teddy' ? 'teddies' : toy + 's';
        return {
          ans: n,
          opts: M.shuffle([lo, lo + 1, lo + 2]),
          cols: 3,
          label: (v) => NUMS[v],
          stage: A.toyShelfSVG(toy, col, n),
          q: `How many <b>${plural}</b> are on the shelf?`,
          a: `There are ${NUMS[n]} ${plural}!`,
          line: `I've got ${NUMS[n]} ${plural}.`,
          claim: (v) => (v === 1 ? `There is one ${toy}!` : `There are ${NUMS[v]} ${plural}!`),
        };
      },
    },
  });
})();
