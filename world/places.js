// Where things are in Mallorca: the places to find in the 🗺️ list (list.js), and what the twins say of a region the first time she comes to
// it (the sources of what they say: docs/LANDMARKS.md). And her bag. Brought after the first picture.
//   WorldPlaces.start(page)    what it needs of world.js · marks(tray) the places in the list · bag(tray) her bag, 🎒 · arrive(region) she comes down to one, from high up
//   mark(id)                   she is at a real place (land/marks.js): its name and its sentence, and it is known from then on
//   hush()                     something else speaks now: the line that was on its way is not said
(() => {
  const M = window.Mellis, W = M.world, L = (ca, es, en) => ({ ca, es, en }), t = (x) => M.t(x);
  let page = null, turn = 0;                                        // turn: each thing that speaks; the one before it is quiet from then on
  // marks: the places of landmarks.js that are in each one
  const PLACES = {
    poble: { marks: ['seu', 'talaiot'], line: L('Palma és devora una badia, al sud-oest de Mallorca.', 'Palma está junto a una bahía, al suroeste de Mallorca.', 'Palma is by a bay, in the southwest of Mallorca.') },
    pla: { marks: ['moli'], line: L('Es Pla és la terra plana del mig de Mallorca.', 'Es Pla es la tierra llana del centro de Mallorca.', 'Es Pla is the flat middle of Mallorca.') },
    serra: { marks: ['lluc', 'tren'], line: L('La serra de Tramuntana és a la costa nord-oest.', 'La sierra de Tramuntana está en la costa noroeste.', 'The Tramuntana mountains are on the northwest coast.') },
    far: { marks: ['formentor'], line: L('Això és un cap: terra que entra dins la mar.', 'Esto es un cabo: tierra que entra en el mar.', 'This is a cape: land that reaches into the sea.') },
    pinar: { marks: ['albufera'], line: L('Llevant vol dir est: per on surt el sol.', 'Llevant quiere decir este: por donde sale el sol.', 'Llevant means east: the side where the sun rises.') },
    cala: { marks: ['drach'], line: L('Al sud-est de Mallorca hi ha moltes cales.', 'En el sureste de Mallorca hay muchas calas.', 'There are many coves in the southeast of Mallorca.') },
    salines: { marks: ['salines'], line: L('La platja des Trenc és a la costa del sud.', 'La playa de Es Trenc está en la costa sur.', 'Es Trenc beach is on the south coast.') },
    drac: { marks: ['dragonera'], line: L("Sa Dragonera és una illa, a l'oest de Mallorca.", 'Sa Dragonera es una isla, al oeste de Mallorca.', 'Sa Dragonera is an island, to the west of Mallorca.') },
    cabrera: { marks: [], line: L('Cabrera és una illa petita, al sud de Mallorca.', 'Cabrera es una isla pequeña, al sur de Mallorca.', 'Cabrera is a small island, south of Mallorca.') },
  };

  // The places to find, in the list (list.js) beside the name of their region: in colour once touched, a shadow before
  async function marks(tray) {
    if (!window.Pieces) return;
    if (!window.WorldLandmarks) for (const f of ['land/landmarks-art.js', 'land/landmarks.js']) await new Promise((ok) => { const s = document.createElement('script'); s.src = W.BASE + 'world/' + f; s.onload = s.onerror = ok; document.head.append(s); });
    tray.querySelectorAll('[data-marks]').forEach((el) => {
      el.innerHTML = ((PLACES[el.dataset.marks] || {}).marks || []).map((id) => (window.WorldLandmarks || []).find((m) => m.id === id)).filter(Boolean).map((m) => { const on = W.knows(`m-${m.id}`); return `<button class="p-mark${on ? '' : ' dark'}" data-mark="${m.id}" aria-label="${on ? page.esc(t(m.name)) : '?'}">${window.Pieces.svg(m.piece)}</button>`; }).join('');
    });
  }

  // 🎒: what she has for the land. First the two to choose from, when a parcel closed without her choosing. The same thing several times is
  // one, with its number, so there is room for hundreds; the new ones come first. One tap and it is in her hand
  function bag(tray) {
    const { esc, T } = page;
    const news = W.things.news(), get = window.WorldThings.get, kinds = [];
    for (const t2 of W.things.bag().reverse()) { if (!get(t2.id)) continue; const k = kinds.find((x) => x.id === t2.id), n = news.includes(t2.key); if (k) { k.n++; k.fresh = k.fresh || n; k.key = t2.key; } else kinds.push({ id: t2.id, n: 1, fresh: n, key: t2.key }); }
    kinds.sort((a, b) => b.fresh - a.fresh);
    const tile = (id, attr, more) => `<button class="tile" ${attr} aria-label="${esc(t(get(id).name))}">${window.WorldThings.svg(id)}${more || ''}</button>`;
    tray.innerHTML = `<div class="tray-box"><div class="tray-head"><h2>🎒 ${esc(t(T.mine))}</h2><button class="x" aria-label="${esc(t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button></div>
      <div class="bag-in">${W.things.due() ? `<div class="bag-two"><b>🎁 ${esc(t(T.pick))}</b><div>${W.things.offer(window.WorldThings.list).map((id) => tile(id, `data-pick="${id}"`)).join('')}</div></div>` : ''}
      <div class="bag">${kinds.map((k) => tile(k.id, `data-take="${k.key}"`, `${k.n > 1 ? `<b class="n">${k.n}</b>` : ''}${k.fresh ? '<i aria-hidden="true">✨</i>' : ''}`)).join('')}</div></div></div>`;
    tray.hidden = false;
    W.things.looked();
    page.hands();
  }
  const onLand = () => page.at().view === 'island';
  // Only the first time, on her way down, and never over something else that is going on
  async function arrive(id) {
    const mine = ++turn, p = PLACES[id], key = `r-${id}`; if (!page || !p || W.knows(key) || !W.joined().some((g) => W.read(g.id).have)) return;
    // the words of the region she has just left may still be there: these wait for them to go
    const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), others = () => document.body.classList.contains('saying') || !!document.querySelector('.i-note'); await nap(1700);
    for (let i = 0; i < 16 && mine === turn && others(); i++) await nap(300);
    if (mine !== turn || !onLand() || page.at().id !== id || page.busy() || others() || !W.once(key)) return;
    page.say(p.line); if (page.land.note) page.land.note(p.line);
  }
  function mark(id) {
    const mine = ++turn, m = window.WorldLandmarks.find((x) => x.id === id); W.once(`m-${id}`);
    M.speak(M.spoken(t(m.name)), M.lang, { onend: () => { if (mine === turn && onLand()) page.say(m.says); } });
  }
  window.WorldPlaces = { PLACES, start(p) { page = p; }, marks, bag, arrive, mark, hush() { turn++; } };
})();
