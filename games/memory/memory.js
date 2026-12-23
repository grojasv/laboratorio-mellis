// El bosc de la Nou: the wood itself. Its four places (memory-pairs.js, memory-blanket.js, memory-path.js), what they share, the
// win box and the pantry; the feast at the end of every round is in memory-feast.js, the glade
// and the time that passes in memory-scene.js. What is hidden is in memory-data.js, the drawings in memory-art.js.
// Saved: mellis.memory.pantry { 'deck-i': 1 | 2 (golden) }, 8 shelves × 5 jars, mellis.memory.opts { size, players },
//   mellis.memory.best { place or deck: stars } and mellis.memory.grow { blanket, path, sounds }: how hard the next round is.
(function () {
  const M = window.Mellis, D = window.NouData, A = window.NouArt, S = window.NouSounds, Scene = window.NouScene;
  const { pick } = M;
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });
  const PANTRY_KEY = 'mellis.memory.pantry', OPTS_KEY = 'mellis.memory.opts', BEST_KEY = 'mellis.memory.best', GROW_KEY = 'mellis.memory.grow';
  const JARS = 5;
  const book = (key) => { const v = M.store.get(key, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };

  const TEXT = {
    title: L('El bosc de la Nou', 'El bosque de Nou', "Nou's Wood"),
    hello: L("No record on ho vaig enterrar tot. M'ajudes?", 'No me acuerdo de dónde lo enterré todo. ¿Me ayudas?', "I can't remember where I buried it all. Will you help me?"),
    find: L('Què vols trobar?', '¿Qué quieres encontrar?', 'What do you want to find?'),
    alone: L('Sola', 'Sola', 'Alone'), team: L('En equip', 'En equipo', 'As a team'),
    bows: L('Un llaç per a cada una. Tocau el vostre!', 'Un lazo para cada una. ¡Tocad el vuestro!', 'One bow each. Tap yours!'),
    mute: L('Activa el so per sentir les portes!', '¡Pon el sonido para oír las puertas!', 'Turn the sound on to hear the doors!'),
    win: L('Quina memòria!', '¡Qué memoria!', 'What a memory!'),
    thanks: L('Gràcies! Ara tenc el rebost ple per a tot l’hivern!', '¡Gracias! ¡Ahora tengo la despensa llena para todo el invierno!', 'Thank you! Now my pantry is full for the whole winter!'),
    pantry: L('El rebost de la Nou', 'La despensa de Nou', "Nou's pantry"),
    prize: L('Menjar nou per al rebost!', '¡Comida nueva para la despensa!', 'New food for the pantry!'),
    prizeGold: L('Un pot daurat per al rebost!', '¡Un bote dorado para la despensa!', 'A golden jar for the pantry!'),
    prizeFull: L('El rebost ja és ple! Amb tres estrelles, els pots es tornen daurats.', '¡La despensa ya está llena! Con tres estrellas, los botes se vuelven dorados.', 'The pantry is full! Three stars turn the jars golden.'),
    prizeAllGold: L('Tot el rebost és daurat!', '¡Toda la despensa es dorada!', 'The whole pantry is golden!'),
  };
  const PLACES = [
    { id: 'pairs', color: '#b5541c', name: L('Davall les fulles', 'Bajo las hojas', 'Under the leaves') },
    { id: 'blanket', color: '#c92a4b', name: L('Què falta?', '¿Qué falta?', "What's missing?") },
    { id: 'path', color: '#1f6fb8', name: L('El camí que canta', 'El camino que canta', 'The singing path') },
    { id: 'sounds', color: '#6b4aa8', name: L('Portes que sonen', 'Puertas que suenan', 'Noisy doors') },
  ];

  // ---------- What the places share ----------
  const opts = Object.assign({ size: 6, players: 1 }, book(OPTS_KEY));
  if (![6, 8, 10].includes(opts.size)) opts.size = 6;
  if (opts.players !== 2) opts.players = 1;
  let run = 0, mode = null, line = TEXT.hello, sayIn = 'home-say', counting = null, result = null;
  const replay = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const G = {
    M, D, A, S, L, $, opts, replay, Scene,
    get team() { return opts.players === 2; },
    // later() and mine() belong to the round she is in: leaving it stops them
    later(ms, fn) { const r = run; return setTimeout(() => { if (r === run) fn(); }, ms); },
    mine(promise) { const r = run; return new Promise((ok) => promise.then((v) => { if (r === run) ok(v); })); },
    grow: (id) => +book(GROW_KEY)[id] || 0,
    grew(id, stars, top) { const g = book(GROW_KEY); g[id] = D.grown(g[id], stars, top); M.store.set(GROW_KEY, g); },
    say(text, aloud) {
      line = text;
      const el = $(sayIn);
      el.textContent = M.t(text);
      fitSay();
      replay(el, 'said');
      if (aloud) M.speak(M.t(text), M.lang);
    },
    // Opens a place: its stage alone, the row on top as it needs it
    stage(id, { count, basket, hearts }) {
      run++;
      show('play');
      sayIn = 'nou-say';
      ['board', 'blanket', 'path'].forEach((x) => { $(x).hidden = x !== id; });
      $('show').hidden = true;
      $('fox-row').hidden = true;
      $('play').className = `play on-${id}${hearts ? ' with-hearts' : ''}${G.team ? ' as-team' : ''}`;
      $('hearts').hidden = !hearts;
      $('turns').hidden = !G.team;
      if (G.team && !$('turns').children.length) $('turns').innerHTML = `<span>${G.bow(0)}</span><span>${G.bow(1)}</span>`;
      counting = { of: count, basket };
      Scene.time(0);
      G.count(0);
    },
    count(n) { $('count').firstElementChild.textContent = counting.basket; $('count').lastElementChild.textContent = `${n}/${counting.of}`; if (n) { replay($('count'), 'got'); Scene.time(n / counting.of); } }, // each thing found brings the evening closer
    // Whose turn it is: her bow is the big one and the whole screen has its colour; -1 = the two of them together
    turns(who) {
      if (!G.team) return;
      $('play').dataset.who = who < 0 ? 'both' : who;
      [...$('turns').children].forEach((b, i) => { b.classList.toggle('on', who < 0 || i === who); if (i === who) replay(b, 'yours'); });
    },
    bow: (i) => A.bow(['#ff6fb5', '#9b5de5'][i]),
    nudge(el) { replay(el, 'nudge'); },
    oops() { const el = $('nou'); replay(el, 'm-oops'); setTimeout(() => el.classList.remove('m-oops'), 700); },
    // The round is over: it is all saved first, then the feast, then the win box
    finish(r) {
      run++;
      const best = book(BEST_KEY);
      best[r.mode] = Math.max(best[r.mode] || 0, r.stars);
      M.store.set(BEST_KEY, best);
      result = { ...r, got: award(r.mode, r.stars === 3) };
      show('feast');
      feast.start(result);
    },
  };
  // On a board the bubble has one height: with the phone's text bigger, a long line gets as small as it needs
  function fitSay() {
    const el = $('nou-say');
    el.style.fontSize = '';
    if (!(el.scrollHeight > el.clientHeight)) return;
    for (let px = parseFloat(getComputedStyle(el).fontSize); el.scrollHeight > el.clientHeight && px > 12; px--) el.style.fontSize = px - 1 + 'px';
  }
  const modes = { pairs: window.NouModes.pairs(G), blanket: window.NouModes.blanket(G), path: window.NouModes.path(G) };
  const feast = window.NouModes.feast(G);
  // The first time they play as a team, each of them taps her own twin: from then on each has her bow
  let paired = false;
  function enter(id) {
    if (G.team && !paired) { bows(() => enter(id)); return; }
    if (mode) mode.stop();
    if (D.deckOf(id) || id === 'sounds') { mode = modes.pairs; mode.start(id); } else { mode = modes[id]; mode.start(); }
  }

  function bows(then) {
    const all = [...document.querySelectorAll('#bows .twin')];
    all.forEach((b, i) => { b.className = `twin t${i}`; b.innerHTML = M.mascotsSVG('wave').replace(/viewBox="[^"]*"/, `viewBox="${i ? 128 : 48} 24 104 112"`) + `<span class="her-bow">${G.bow(i)}</span>`; });
    $('bows-text').textContent = M.t(TEXT.bows);
    $('bows').hidden = false;
    M.speak(M.t(TEXT.bows), M.lang);
    $('bows').onclick = (e) => {
      const b = e.target.closest('.twin:not(.here)');
      if (!b) return;
      b.classList.add('here');
      S.note(b.dataset.who === '0' ? 'E' : 'G');
      if (!all.every((x) => x.classList.contains('here')) || paired) return;
      paired = true;
      setTimeout(() => { $('bows').hidden = true; then(); }, 700);
    };
  }

  // ---------- Screens ----------
  const SCREENS = ['home', 'glade', 'play', 'feast'];
  function show(id) {
    SCREENS.forEach((s) => { $(s).hidden = s !== id; });
    $('win').hidden = true;
    document.body.dataset.at = id;
    if (id === 'home' || id === 'glade') Scene.time(0);
    scrollTo(0, 0);
  }
  function leave() { run++; if (mode) mode.stop(); mode = null; M.hush(); }
  function home() {
    leave();
    show('home');
    sayIn = 'home-say';
    M.music.play('autumn');
    G.say(TEXT.hello);
    places();
  }
  function glade() { leave(); show('glade'); M.music.play('autumn'); decks(); }

  const starsOf = (n) => (n ? `<span class="best" aria-label="${n} / 3">${'⭐'.repeat(n)}</span>` : '');
  function places() {
    const best = book(BEST_KEY), pairsBest = Math.max(0, ...D.DECKS.map((d) => best[d.id] || 0));
    $('places').innerHTML = PLACES.map((p) => `<button class="place" data-place="${p.id}" style="--c:${p.color}">
      <span class="view">${A.spot(p.id)}${p.id === 'sounds' && M.isMuted() ? '<b class="muted-tag">🔇</b>' : ''}</span>
      <span class="sign-post">${M.t(p.name)}${starsOf(p.id === 'pairs' ? pairsBest : best[p.id])}</span></button>`).join('');
    document.querySelectorAll('#players-seg button').forEach((b) => {
      b.classList.toggle('on', +b.dataset.players === opts.players);
      b.setAttribute('aria-pressed', +b.dataset.players === opts.players);
      b.lastElementChild.textContent = M.t(b.dataset.players === '2' ? TEXT.team : TEXT.alone);
    });
  }
  $('places').addEventListener('click', (e) => {
    const b = e.target.closest('.place');
    if (!b) return;
    M.sounds.pop();
    if (b.dataset.place === 'pairs') glade();
    else if (b.dataset.place === 'sounds' && M.isMuted()) { G.say(TEXT.mute); G.nudge(document.querySelector('#controls .mute')); } else enter(b.dataset.place);
  });
  function setOpt(name, value) { opts[name] = value; M.store.set(OPTS_KEY, opts); M.sounds.pop(); }
  $('players-seg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setOpt('players', +b.dataset.players); places(); } });
  $('size-seg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setOpt('size', +b.dataset.size); decks(); } });
  function decks() {
    const best = book(BEST_KEY);
    $('glade-ask').textContent = M.t(TEXT.find);
    document.querySelectorAll('#size-seg button').forEach((b) => { const on = +b.dataset.size === opts.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('decks').innerHTML = D.DECKS.map((d) => `<button class="deck${M.t(d.name).length > 20 ? ' long' : ''}" data-deck="${d.id}" style="--c:${d.color}">
      <span class="deck-icon">${d.icon}</span><span class="deck-name">${M.t(d.name)}</span>${starsOf(best[d.id])}</button>`).join('');
  }
  $('decks').addEventListener('click', (e) => { const b = e.target.closest('.deck'); if (b) { M.sounds.pop(); enter(b.dataset.deck); } });
  $('glade-back').addEventListener('click', () => { M.sounds.pop(); home(); });
  $('back').addEventListener('click', () => { M.sounds.pop(); if (mode === modes.pairs && modes.pairs.state().deck !== 'sounds') glade(); else home(); });

  $('feast-go').addEventListener('click', () => { if ($('win').hidden && !$('feast-go').disabled) win(); });

  // ---------- Win ----------
  let wonAt = 0;
  function win() {
    const { stars, got } = result;
    run++;
    wonAt = Date.now();
    $('win-stars').innerHTML = M.starsHTML(stars);
    prize();
    $('win').hidden = false;
    M.sounds.win();
    M.confetti(['🌰', '🍂', ...(got.key ? [foodOf(got.key)] : [])]);
    M.speak(M.t(TEXT.thanks), M.lang);
  }
  function prize() {
    const { got } = result;
    $('prize').innerHTML = `<p>${M.t(got.text)}</p>` + (got.key ? `<div class="prize-jar">${jarHTML(foodOf(got.key), pantry()[got.key], 'big')}</div>` : '');
  }
  const settled = () => Date.now() - wonAt > 500;                 // a finger still tapping the feast chooses nothing here
  $('again').addEventListener('click', () => { if (settled()) { M.sounds.pop(); result.again(); } });
  $('other').addEventListener('click', () => { if (settled()) { M.sounds.pop(); if (D.deckOf(result.mode)) glade(); else home(); } });

  // ---------- Pantry: the eight shelves she already had; the new places and decks fill the first jars still missing ----------
  const SHELVES = [
    ['classic', ['🌰', '🥜', '🍄', '🫐', '🍯']], ['sums', ['🍎', '🍐', '🍊', '🍋', '🍇']], ['friends', ['🍓', '🍒', '🍑', '🥝', '🍌']], ['doubles', ['🥕', '🌽', '🥦', '🎃', '🫛']],
    ['clock', ['🧀', '🥖', '🥐', '🥨', '🧇']], ['money', ['🍪', '🍩', '🧁', '🍫', '🍬']], ['english', ['🥞', '🍰', '🥧', '🍮', '🍭']], ['mix', ['🍉', '🍍', '🥥', '🥭', '🍈']],
  ].map(([id, foods]) => ({ id, foods, slots: foods.map((_, i) => `${id}-${i}`) }));
  const pantry = () => book(PANTRY_KEY);
  const foodOf = (key) => { const [id, i] = key.split('-'); return SHELVES.find((s) => s.id === id).foods[i]; };
  // One jar a round, golden on ⭐⭐⭐; with nothing missing, ⭐⭐⭐ turns one golden → { key, text }
  function award(id, gold) {
    const p = pantry(), own = SHELVES.find((s) => s.id === id);
    const missing = (list) => list.flatMap((s) => s.slots).filter((k) => !p[k]), plain = (list) => list.flatMap((s) => s.slots).filter((k) => p[k] !== 2);
    const list = own ? [own, ...SHELVES] : SHELVES;
    let from = own ? missing([own]) : [];
    if (!from.length) { const s = list.find((x) => missing([x]).length); from = s ? missing([s]) : []; }
    if (!from.length && gold) { const s = list.find((x) => plain([x]).length); from = s ? plain([s]) : []; }
    if (!from.length) return { key: null, text: plain(SHELVES).length ? TEXT.prizeFull : TEXT.prizeAllGold };
    const key = pick(from);
    p[key] = gold ? 2 : 1;
    M.store.set(PANTRY_KEY, p);
    return { key, text: gold ? TEXT.prizeGold : TEXT.prize };
  }
  const jarHTML = (food, v, cls) => (v ? `<button class="jar${v === 2 ? ' gold' : ''} ${cls || ''}">${food}</button>` : '<span class="jar empty"></span>');
  function openPantry() {
    const p = pantry();
    $('pantry-count').textContent = `${SHELVES.flatMap((s) => s.slots).filter((k) => p[k]).length} / ${SHELVES.length * JARS}`;
    $('shelves').innerHTML = SHELVES.map((s) => `<div class="shelf">${s.slots.map((k, i) => jarHTML(s.foods[i], p[k])).join('')}</div>`).join('');
    $('pantry').hidden = false;
  }
  const wiggle = (e) => { const b = e.target.closest('button.jar'); if (b) { replay(b, 'wiggle'); M.sounds.pop(); } };
  $('shelves').addEventListener('click', wiggle);
  $('prize').addEventListener('click', wiggle);
  $('pantry-btn').addEventListener('click', () => { M.sounds.pop(); openPantry(); });
  $('pantry-close').addEventListener('click', () => { M.sounds.pop(); $('pantry').hidden = true; });

  // ---------- Text & language ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    $('win-text').textContent = M.t(TEXT.win);
    $('pantry-title').textContent = M.t(TEXT.pantry);
    $('bows-text').textContent = M.t(TEXT.bows);
    feast.text();
    $(sayIn).textContent = M.t(line);
    fitSay();
    places();
    decks();
    if (mode) { mode.text(); mode.layout(); }
    if (result && !$('win').hidden) prize();
  }
  ['nou-home', 'nou', 'nou-win'].forEach((id) => { $(id).innerHTML = A.nou(); });
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.music.button($('music-home'));
  addEventListener('mellis-mute', places);
  addEventListener('resize', () => { if (mode) { mode.layout(); fitSay(); } });
  home();
  renderText();

  // test hook: where she is, and a way straight to any place (__memory.enter('path'), .feast(3))
  window.__memory = () => (mode ? { ...mode.state(), opts } : { deck: null, opts, cards: [] });
  Object.assign(window.__memory, {
    enter, modes,
    feast(stars = 3, tokens = ['12', '🍎', '🐸', '🌙', '⭐', '🎈'].map((x) => (/\d/.test(x) ? `<span class="t-num">${x}</span>` : x)), guests = []) { G.finish({ stars, mode: 'classic', tokens, guests, again: () => enter('classic') }); },
  });
})();
