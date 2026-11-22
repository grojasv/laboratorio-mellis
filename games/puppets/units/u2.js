// Unit 2 · At the school: actions (can / can't) and places (is / is not in the …)
(function () {
  const M = window.Mellis, { T } = window.PuppetUnits;
  const ink = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

  const ACTIONS = { catch: '🤾', hop: '🦘', 'ride a bike': '🚴', draw: '🎨', climb: '🧗', read: '📖', 'play football': '⚽', write: '✍️', dance: '💃' };
  // how the puppet acts each one out
  const ACT = {
    catch: { anim: 'hop', prop: '🏐' }, hop: { anim: 'hop' }, 'ride a bike': { anim: 'slide', prop: '🚲' }, draw: { anim: 'wiggle', prop: '🖍️' },
    climb: { anim: 'climb' }, read: { anim: 'squash', prop: '📖' }, 'play football': { anim: 'slide', prop: '⚽' }, write: { anim: 'wiggle', prop: '✏️' },
    dance: { anim: 'twirl', prop: '🎵' },
  };
  const CANT = { anim: 'wiggle', prop: '🙅' };
  // [place, picture, what you can do there]
  const PLACES = [['bike shed', '🚲', ['ride a bike']], ['classroom', '🏫', ['draw', 'read', 'write']], ['gym', '🤸', ['climb', 'hop', 'dance']],
    ['toilets', '🚻', []], ['playground', '🛝', ['play football', 'catch']]];
  const KIDS = [['she', '👧'], ['he', '👦']];
  const kidIn = (icon, kid) => `<div class="photo-scene kid-scene">${icon}<span class="kid">${kid}</span></div>`;

  window.PuppetUnits.add({
    id: 'u2', order: 2, icon: '🏫', name: 'Unit 2 · At the school',
    poster: { from: '#5ccf7a', to: '#2e86de', props: '🏫⚽🛝🚲' },
    backdrop: { sky: '#bfe8ff', ground: '#7bd389', props: '🏫 🌳 🛝' },
    costume: { id: 'football', emoji: '⚽', name: { ca: 'Equipació de futbol', es: 'Equipación de fútbol', en: 'Football kit' },
      svg: `<rect x="42" y="132" width="116" height="78" rx="10" fill="#fff" ${ink}/>
        <path d="M70 134 v74 M100 134 v74 M130 134 v74" stroke="#e0245e" stroke-width="10"/>
        <rect x="80" y="150" width="40" height="34" rx="8" fill="#fff" ${ink} stroke-width="3"/>
        <text x="100" y="178" font-size="28" font-weight="700" text-anchor="middle" fill="#e0245e" font-family="Fredoka, sans-serif">7</text>
        <rect x="42" y="210" width="116" height="44" rx="8" fill="#3a3a5c"/>
        <text x="176" y="256" font-size="40" text-anchor="middle">⚽</text>` },

    scenes: {
      action: () => T.pickPicture({ items: ACTIONS, q: (v) => `Show me: <b>${v}</b>!`, a: (v) => `I can ${v}!`,
        stage: '<div class="bag-scene">🏫</div>', line: (v) => `I can ${v}.`, act: (v) => ACT[v] }),
      can() {
        const [who, kid] = M.pick(KIDS), act = M.pick(Object.keys(ACTIONS)), can = Math.random() < 0.5, He = T.cap(who);
        return T.twoSentences({ yes: `${He} can ${act}.`, no: `${He} can't ${act}.`, isYes: can, q: `What can ${who} do?`,
          stage: `<div class="photo-scene kid-scene">${kid}<span class="act">${ACTIONS[act]}</span>${can ? '' : '<span class="nope">✖</span>'}</div>`,
          line: can ? `I can ${act}.` : `I can't ${act}.`, act: can ? ACT[act] : CANT });
      },
      where() {
        const [who, kid] = M.pick(KIDS), [place, icon, acts] = M.pick(PLACES), He = T.cap(who);
        const todo = acts.length ? M.pick(acts) : null;
        return T.pickWord({ list: PLACES.map(([p]) => p), ans: place, n: 4, q: `Where is ${who}?`,
          a: () => `${He} is in the ${place}.${todo ? ` ${He} can ${todo}!` : ''}`, stage: () => kidIn(icon, kid),
          line: () => `I am in the ${place}.`, act: () => (todo ? ACT[todo] : null), claim: (v) => `${He} is in the ${v}!` });
      },
      // is / is not: the sentence names this place or another one
      isnot() {
        const [who, kid] = M.pick(KIDS), [place, icon] = M.pick(PLACES), He = T.cap(who);
        const named = Math.random() < 0.5 ? place : M.pick(PLACES.filter(([p]) => p !== place))[0];
        const yes = `${He} is in the ${named}.`, no = `${He} is not in the ${named}.`;
        return T.twoSentences({ yes, no, isYes: named === place, q: `Where is ${who}?`, stage: kidIn(icon, kid),
          a: named === place ? yes : `${no} ${He} is in the ${place}!`, line: `I am not in the ${named === place ? M.pick(PLACES.filter(([p]) => p !== place))[0] : named}.` });
      },
    },
  });

})();
