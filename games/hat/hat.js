// Què tenc al cap?: one person holds the phone on their forehead, screen out; the others make them guess the card by
// describing it without saying the word. The family judges (✅ guessed, ⏭️ pass), so this is the Mellis rule's exception 9:
// 3 hearts per timed turn through M.round({ quick: true }), a pass breaks a heart, no hearts ends the turn, and the stars
// come from the family's total. Capell the hat talks between turns only: never while a card is up.
(function () {
  const M = window.Mellis;
  const { pick, shuffle } = M;
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const FAMILY_KEY = 'mellis.passport.family';   // shared with the passport and Ràdio Mellis: [{ id, e, name }]
  const HATS_KEY = 'mellis.hat.hats';            // { <index in HATS>: 1 won | 2 golden }
  const SETUP_KEY = 'mellis.hat.setup';          // { players: [member ids], deck } as picked last time
  const MIN_PLAYERS = 2, MAX_PLAYERS = 4;
  const COLORS = ['#ff6fb5', '#9b5de5', '#2ec4b6', '#ff9f1c']; // one per player: the frame of the cards she describes
  let turnMs = 60000, countMs = 900, stopMs = 1000;             // a turn and one beat of "3, 2, 1" (the tests shorten them)
  // stars from the family's total: 3 guessed cards per turn = ⭐⭐, 5 per turn = ⭐⭐⭐
  const goal = (stars, turns) => (stars === 3 ? 5 : 3) * turns;

  // The collection (same order in shared/rewards.js): one new hat per round, golden on ⭐⭐⭐. The crown comes last.
  const HATS = [
    ['🎩', L('El copalta', 'La chistera', 'The top hat')],
    ['👒', L('La pamela', 'La pamela', 'The sun hat')],
    ['🧢', L('La gorra', 'La gorra', 'The cap')],
    ['⛑️', L('El casc', 'El casco', 'The helmet')],
    ['🎓', L('El birret', 'El birrete', 'The graduation cap')],
    ['🤠', L('El capell de vaquer', 'El sombrero vaquero', 'The cowboy hat')],
    ['🥳', L('El capell de festa', 'El gorro de fiesta', 'The party hat')],
    ['🧙‍♀️', L('El capell de bruixa', 'El sombrero de bruja', "The witch's hat")],
    ['👩‍🍳', L('El capell de cuinera', 'El gorro de cocinera', "The chef's hat")],
    ['💂', L('El capell de guàrdia', 'El gorro de guardia', "The guard's hat")],
    ['🎅', L('El capell del Pare Noel', 'El gorro de Papá Noel', "Santa's hat")],
    ['👑', L('La corona', 'La corona', 'The crown')],
  ];

  const TEXT = {
    title: L('Què tenc al cap?', '¿Qué tengo en la cabeza?', "What's on my head?"),
    intro: L('Soc en Capell, el capell més elegant del món! Triau qui juga i amb quines cartes.', '¡Soy Sombrerín, el sombrero más elegante del mundo! Elegid quién juega y unas cartas.', "I'm Hatty, the most elegant hat in the world! Pick who plays and some cards."),
    who: L('Qui juga?', '¿Quién juega?', "Who's playing?"),
    deck: L('Quines cartes?', '¿Qué cartas?', 'Which cards?'),
    go: L('Som-hi!', '¡Vamos!', "Let's go!"),
    turn: L('Torn {n} de {t}', 'Turno {n} de {t}', 'Turn {n} of {t}'),
    change: L('Canvi de capell!', '¡Cambio de sombrero!', 'Hat swap!'),
    step1: L("Posa't el mòbil al front, de costat, amb la pantalla cap enfora.", 'Ponte el móvil en la frente, de lado, con la pantalla hacia fuera.', 'Hold the phone on your forehead, sideways, with the screen facing out.'),
    step2: L("Qui surt a la carta l'explica sense dir la paraula. L'altra persona només pot fer mímica.", 'Quien sale en la carta la explica sin decir la palabra. La otra solo puede hacer mímica.', 'Whoever is on the card describes it without saying the word. The other one can only mime.'),
    step2two: L("T'expliquen la carta sense dir la paraula.", 'Te explican la carta sin decir la palabra.', 'They describe the card without saying the word.'),
    step3: L('Si ho endevines, tocau el verd. Passar costa un cor.', 'Si lo adivinas, tocad el verde. Pasar cuesta un corazón.', 'If you guess it, they tap the green one. A pass costs a heart.'),
    tells: L('Expliquen:', 'Explican:', 'Describing:'),
    ready: L('A punt!', '¡Ya!', 'Ready!'),
    time: [
      L('Temps! Que bé que em duis!', '¡Tiempo! ¡Qué bien me lleváis!', 'Time! You wear me so well!'),
      L("Temps! Mirau què m'ha caigut a dins!", '¡Tiempo! ¡Mirad qué me ha caído dentro!', 'Time! Look what dropped into me!'),
      L('Temps! Soc un capell ple de cartes!', '¡Tiempo! ¡Soy un sombrero lleno de cartas!', "Time! I'm a hat full of cards!"),
    ],
    empty: L('Temps! Estic buit, però elegant com sempre.', '¡Tiempo! Estoy vacío, pero sigo siendo elegante.', "Time! I'm empty, but still elegant."),
    out: L('Oh, oh! No queden cors!', '¡Oh, oh! ¡No quedan corazones!', 'Uh oh! No hearts left!'),
    win: L('Bona feina, família!', '¡Buen trabajo, familia!', 'Good job, family!'),
    newHat: L('Un capell nou per a la col·lecció!', '¡Un sombrero nuevo para la colección!', 'A new hat for the collection!'),
    goldHat: L("Un capell d'or! Quasi tan elegant com jo!", '¡Un sombrero de oro! ¡Casi tan elegante como yo!', 'A golden hat! Almost as elegant as me!'),
    album: L("Els capells d'en Capell", 'Los sombreros de Sombrerín', "Hatty's hats"),
    // a tap on Capell: he is very pleased with himself
    vain: [
      L('Eh que soc guapíssim?', '¿A que soy guapísimo?', "Aren't I gorgeous?"),
      L('No em despentineu la ploma!', '¡No me despeinéis la pluma!', "Don't mess up my feather!"),
      L('Un capell com jo no es veu cada dia.', 'Un sombrero como yo no se ve todos los días.', "You don't see a hat like me every day."),
      L('Atxim! Tenc al·lèrgia als caps despentinats!', '¡Achís! ¡Tengo alergia a las cabezas despeinadas!', "Achoo! I'm allergic to messy hair!"),
      L('Alerta, que faig pessigolles al front!', '¡Cuidado, que hago cosquillas en la frente!', 'Careful, I tickle foreheads!'),
    ],
  };

  // Capell: a vain top hat with long lashes, a gold band and a feather
  const INK = '#3a3a5c';
  const CAPELL_SVG = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M86 40 q22 -34 8 -4 q16 -18 2 8 z" fill="#2ec4b6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="60" cy="96" rx="54" ry="14" fill="#b23a78" stroke="${INK}" stroke-width="3.5"/>
    <path d="M26 94 L30 22 Q60 10 90 22 L94 94 Q60 106 26 94 Z" fill="#c9498a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="22" rx="30" ry="8" fill="#de6ca4" stroke="${INK}" stroke-width="3"/>
    <path d="M27 78 Q60 90 93 78 L94 94 Q60 106 26 94 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <g class="eyes">
      <ellipse cx="47" cy="50" rx="6" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><ellipse cx="73" cy="50" rx="6" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="48" cy="51" r="3.2" fill="${INK}"/><circle cx="74" cy="51" r="3.2" fill="${INK}"/>
      <path d="M40 43 l-4 -4 M44 41 l-2 -5 M80 43 l4 -4 M76 41 l2 -5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path d="M50 65 q10 8 20 -1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="38" cy="62" r="5" fill="#ff8fbd" opacity=".75"/><circle cx="82" cy="62" r="5" fill="#ff8fbd" opacity=".75"/>
  </svg>`;

  // Capell's face on the brim during a turn: he watches, blinks and cheers, and never says a word
  const BRIM_FACE = `<svg viewBox="0 0 90 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g class="eyes">
      <ellipse cx="30" cy="18" rx="8" ry="10" fill="#fff" stroke="#1a1026" stroke-width="3"/><ellipse cx="60" cy="18" rx="8" ry="10" fill="#fff" stroke="#1a1026" stroke-width="3"/>
      <circle cx="31" cy="20" r="4.4" fill="#1a1026"/><circle cx="61" cy="20" r="4.4" fill="#1a1026"/>
      <path d="M20 9 l-5 -5 M26 6 l-2 -6 M70 9 l5 -5 M64 6 l2 -6" stroke="#1a1026" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path d="M36 34 q9 8 18 0" fill="none" stroke="#1a1026" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="14" cy="32" r="6" fill="#ff8fbd" opacity=".8"/><circle cx="76" cy="32" r="6" fill="#ff8fbd" opacity=".8"/>
  </svg>`;

  // ---------- The decks ----------
  // A card: { k (unique key), pic (an emoji or an <svg>), name: { ca, es, en } }
  const card = (k, pic, name) => ({ k, pic, name });
  const BODY = window.BODY_UNIT.ITEMS;
  const DECKS = [
    { id: 'animals', e: '🐾', color: '#3fb36b', name: L('Animals', 'Animales', 'Animals'),
      cards: () => window.ANIMALS.map((a) => card('a:' + a.id, a.e || a.svg, a.name)) },
    { id: 'town', e: '🏘️', color: '#ff9f1c', name: L('El poble', 'El pueblo', 'The town'),
      cards: () => window.TOWN.PLACES.flatMap((p) => [card('p:' + p.id, p.e, p.name), card('j:' + p.id, p.job.e, p.job.the)]) },
    { id: 'body', e: '🫀', color: '#ff6fb5', name: L('El cos', 'El cuerpo', 'The body'),
      cards: () => BODY.part.map((p) => card('b:' + p.id, p.e, p.the))
        .concat(Object.entries(window.BODY_UNIT.EXTRA_PARTS).map(([id, p]) => card('b:' + id, p.e, p.name)), own('body')) },
    { id: 'food', e: '🍎', color: '#e5383b', name: L('Menjar', 'Comida', 'Food'),
      cards: () => BODY.food.map((f) => card('f:' + f.id, f.e, f.name)).concat(own('food')) },
    { id: 'mix', e: '🧸', color: '#3a86ff', name: L('De tot', 'De todo', 'All sorts'), cards: () => own('mix') },
    { id: 'all', e: '🎁', color: '#9b5de5', name: L('Sorpresa', 'Sorpresa', 'Surprise'),
      cards: () => DECKS.filter((d) => d.id !== 'all').flatMap((d) => d.cards()) },
  ];
  function own(id) { return window.HAT_CARDS[id].map((c) => card(id + ':' + c.e, c.e, c.name)); }
  const picHTML = (c) => (c.pic[0] === '<' ? c.pic : esc(c.pic));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- The family ----------
  function family() {
    const f = M.store.get(FAMILY_KEY, null);
    return f && f.length ? f : [{ id: 'm1', e: '👧', name: '' }, { id: 'm2', e: '👧🏻', name: '' }, { id: 'm3', e: '👩', name: '' }, { id: 'm4', e: '👨', name: '' }];
  }
  const label = (m) => (m.name ? `${m.e} ${esc(m.name)}` : m.e);

  // ---------- State ----------
  const saved = M.store.get(SETUP_KEY, {});
  let chosen = family().filter((m) => (saved.players || []).includes(m.id)).map((m) => m.id);
  if (chosen.length < MIN_PLAYERS) chosen = family().slice(0, 3).map((m) => m.id);
  let deckId = DECKS.some((d) => d.id === saved.deck) ? saved.deck : null;
  let screen = 'setup';
  let players = [], turn = 0, total = 0, queue = [], seen = new Set();
  let current = null, shown = 0, got = [], missed = [], endAt = 0, timer = 0, playing = false, locked = false, out = false, lock = null;
  let streak = 0;  // guessed cards in a row in this turn
  let won = null; // { stars, hat (index or null), gold }
  const round = M.round({ heartsEl: $('hearts'), quick: true, onOut() {} });

  const wearer = () => players[turn];
  const tellers = () => players.filter((p) => p !== wearer());
  const teller = () => { const t = tellers(); return t[(shown - 1) % t.length]; };

  function show(name) {
    screen = name;
    ['setup', 'pass', 'summary'].forEach((s) => { $(s).hidden = s !== name; });
    $('play').hidden = name !== 'play';
    $('win').hidden = name !== 'win';
    window.scrollTo(0, 0);
  }
  function say(el, line, speak) {
    el.textContent = line;
    if (speak !== false) M.speak(M.spoken(speak || line), M.lang);
  }

  // ---------- Setup ----------
  function renderSetup() {
    const fam = family();
    $('members').innerHTML = fam.map((m) =>
      `<button class="member${chosen.includes(m.id) ? ' on' : ''}" data-id="${esc(m.id)}" aria-pressed="${chosen.includes(m.id)}">
        <span class="m-e">${m.e}</span><span class="m-name">${esc(m.name || '')}</span></button>`).join('');
    $('decks').innerHTML = DECKS.map((d) =>
      `<button class="deck${d.id === deckId ? ' on' : ''}" data-id="${d.id}" aria-pressed="${d.id === deckId}" style="--c:${d.color}">
        <span class="d-e">${d.e}</span><span class="d-name">${M.t(d.name)}</span></button>`).join('');
    $('go').disabled = !(deckId && chosen.length >= MIN_PLAYERS);
  }
  $('members').addEventListener('click', (e) => {
    const b = e.target.closest('.member');
    if (!b) return;
    const id = b.dataset.id;
    const on = !chosen.includes(id);
    if (!on) chosen = chosen.filter((x) => x !== id);
    else if (chosen.length >= MAX_PLAYERS) { M.sounds.miss(); return; }
    else chosen.push(id);
    (on ? M.sounds.boing : M.sounds.pop)();
    renderSetup();
    if (on) $('members').querySelector(`[data-id="${id}"]`).classList.add('fresh'); // her hat drops on
  });
  $('decks').addEventListener('click', (e) => {
    const b = e.target.closest('.deck');
    if (!b) return;
    deckId = b.dataset.id;
    M.sounds.flip();
    renderSetup();
    $('decks').querySelector('.deck.on').classList.add('fresh');
  });
  $('say').addEventListener('click', () => say($('say'), M.t(TEXT.intro)));
  let vainAt = -1;
  $('capell').addEventListener('click', () => {
    vainAt = (vainAt + 1 + Math.floor(Math.random() * (TEXT.vain.length - 1))) % TEXT.vain.length; // never the same twice
    say($('say'), M.t(TEXT.vain[vainAt]));
  });
  $('go').addEventListener('click', () => {
    if ($('go').disabled) return;
    M.sounds.pop();
    startRound();
  });

  // ---------- A round: every player wears the hat once ----------
  function startRound() {
    const fam = family();
    players = fam.filter((m) => chosen.includes(m.id));           // in the family's order: the girls first
    M.store.set(SETUP_KEY, { players: players.map((m) => m.id), deck: deckId });
    turn = 0; total = 0; won = null;
    // new cards every round: the ones of the round before go to the bottom of the pile
    const before = seen;
    seen = new Set();
    const cards = shuffle(DECKS.find((d) => d.id === deckId).cards());
    queue = cards.filter((c) => !before.has(c.k)).concat(cards.filter((c) => before.has(c.k)));
    showPass(true);
  }

  function showPass(speak) {
    show('pass');
    const w = wearer(), first = turn === 0;
    $('turn-count').textContent = `${M.t(TEXT.turn).replace('{n}', turn + 1).replace('{t}', players.length)} · ⭐⭐⭐ = ${goal(3, players.length)} 🃏`;
    $('wearer-face').textContent = w.e;
    $('wearer-name').textContent = w.name || '';
    const two = tellers().length === 1;
    $('step1').textContent = M.t(TEXT.step1);
    $('step2').textContent = M.t(two ? TEXT.step2two : TEXT.step2);
    $('step3').textContent = M.t(TEXT.step3);
    $('tellers').innerHTML = `${M.t(TEXT.tells)} ` + tellers().map((p) =>
      `<span class="teller" style="--c:${COLORS[players.indexOf(p)]}">${label(p)}</span>`).join(' ');
    $('ready-label').textContent = M.t(TEXT.ready);
    if (!speak) return;
    M.sounds.boing();                           // the hat lands on her head
    // the whole how-to before the first turn; afterwards only the swap and where the phone goes
    const lines = first ? [TEXT.step1, two ? TEXT.step2two : TEXT.step2, TEXT.step3] : [TEXT.change, TEXT.step1];
    M.speak(M.spoken(lines.map((l) => M.t(l)).join(' ')), M.lang);
  }
  $('ready').addEventListener('click', () => { M.sounds.pop(); startTurn(); });

  // ---------- A turn ----------
  async function startTurn() {
    M.hush();                                   // Capell is silent while the phone is up
    got = []; missed = []; shown = 0; out = false; current = null; playing = false; locked = true; streak = 0;
    round.start();
    M.music.duck(true);                         // the tune steps back: they have to hear each other
    $('streak').hidden = true;
    $('tally').textContent = '0';
    $('fuse').style.width = '100%';
    $('spark').style.left = '100%';
    $('secs').textContent = Math.round(turnMs / 1000);
    $('card').classList.add('wait');
    show('play');
    M.busy(true);
    try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; } // the screen stays on
    const count = $('count');
    count.hidden = false;
    for (const n of ['3', '2', '1']) {
      count.textContent = n;
      count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat');
      M.sounds.pop();
      await wait(countMs);
    }
    count.hidden = true;
    if (screen !== 'play') return;
    M.sounds.cuckoo();
    playing = true; locked = false;
    endAt = performance.now() + turnMs;
    nextCard();
    let lastSec = -1;
    timer = setInterval(() => {
      const left = endAt - performance.now();
      const part = Math.max(0, left / turnMs) * 100;
      $('fuse').style.width = part + '%';
      $('spark').style.left = part + '%';
      const sec = Math.max(0, Math.ceil(left / 1000));
      if (sec !== lastSec) {
        lastSec = sec;
        $('secs').textContent = sec;
        if (sec <= 10 && sec > 0) { M.sounds.tick(); $('play').classList.toggle('hurry', true); }
      }
      if (left <= 0) endTurn();
    }, 100);
  }

  function nextCard() {
    if (!queue.length) {                         // the pile ran out: the passed and the oldest cards come back, shuffled
      const done = new Set(got.map((c) => c.k).concat(current ? current.k : []));
      queue = shuffle(DECKS.find((d) => d.id === deckId).cards().filter((c) => !done.has(c.k)));
    }
    current = queue.shift();
    seen.add(current.k);
    shown++;
    renderCard(true);
  }
  function renderCard(fresh) {
    if (!current) return;
    const t = teller(), word = cap(M.t(current.name));
    const c = $('card');
    c.style.setProperty('--c', COLORS[players.indexOf(t)]);
    $('card-teller').innerHTML = `${label(t)} 🗣️`;
    $('card-pic').innerHTML = picHTML(current);
    $('card-word').textContent = word;
    c.classList.remove('wait');
    fitWord();
    if (fresh) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
  }

  // The card that leaves: up into the hat when it is guessed, tumbling away when it is passed
  function leave(how) {
    if (M.calm) return;
    const ghost = $('card').cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    ghost.classList.remove('in', 'wait');
    ghost.classList.add('ghost', how);
    $('card').after(ghost);
    setTimeout(() => ghost.remove(), 600);
  }
  // Stars burst out of the green button, the brim gulps and the count jumps
  function burst() {
    const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    again(document.querySelector('.tally'), 'bump');
    again(document.querySelector('.brim'), 'gulp');
    if (M.calm) return;
    const bits = streak >= 3 ? ['⭐', '✨', '🎩', '⭐', '✨', '🌟', '⭐', '✨'] : ['⭐', '✨', '⭐', '✨', '⭐'];
    $('pops').innerHTML = bits.map((e, i) => {
      const a = (i / bits.length) * Math.PI * 2 + Math.random() * 0.6, d = 12 + Math.random() * 10;
      return `<span style="--dx:${(Math.cos(a) * d).toFixed(1)}cqw;--dy:${(Math.sin(a) * d * 1.6).toFixed(1)}cqh;--r:${Math.round(Math.random() * 360)}deg">${e}</span>`;
    }).join('');
  }
  // The word as big as the card allows, whole words only: it is read from across the table
  function fitWord() {
    const w = $('card-word'), c = $('card'), unit = document.querySelector('.stage').offsetHeight / 100;
    if (!unit) return;
    for (let s = 17; s >= 6; s -= 0.5) {
      w.style.fontSize = (s * unit).toFixed(1) + 'px';
      if (w.scrollWidth <= w.clientWidth + 1 && c.scrollHeight <= c.clientHeight + 1) break;
    }
  }
  window.addEventListener('resize', () => { if (screen === 'play' && current) fitWord(); });
  // ⏹️ for the grown-up: a turn started by mistake ends when a finger stays on it for a second (a brush does nothing)
  let holdAt = 0, holdTimer = 0;
  function holdEnd() {
    clearInterval(holdTimer); holdTimer = 0;
    $('stop').classList.remove('holding');
    $('stop').style.setProperty('--hold', '0%');
  }
  $('stop').addEventListener('pointerdown', (e) => {
    if (!playing || holdTimer) return;
    e.preventDefault();
    holdAt = performance.now();
    $('stop').classList.add('holding');
    holdTimer = setInterval(() => {
      const part = (performance.now() - holdAt) / stopMs;
      $('stop').style.setProperty('--hold', Math.min(100, part * 100) + '%');
      if (part >= 1) { holdEnd(); endTurn(); }
    }, 40);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => $('stop').addEventListener(ev, holdEnd));
  function judge(ok) {
    if (!playing || locked) return;
    locked = true;
    setTimeout(() => { locked = false; }, 350);   // one tap, one card: a second finger never eats the next one
    if (ok) {
      got.push(current);
      streak++;
      $('tally').textContent = got.length;
      M.sounds.match();
      if (streak >= 3) M.sounds.giggle();          // on a roll
      $('streak').hidden = streak < 3;
      $('streak').textContent = `🔥 ×${streak}`;
      M.buzz(30);
      leave('up');
      burst();
      nextCard();
      return;
    }
    missed.push(current);
    streak = 0;
    $('streak').hidden = true;
    leave('toss');
    round.wrong(current.k).then((r) => {
      if (r.out) { out = true; endTurn(); } else nextCard();
    });
  }
  $('got').addEventListener('click', () => judge(true));
  $('skip').addEventListener('click', () => judge(false));

  function endTurn() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    holdEnd();
    $('play').classList.remove('hurry');
    if (lock) { try { lock.release(); } catch (e) { /* gone already */ } lock = null; }
    M.busy(false);
    if (!out && current) missed.push(current);     // the card that was up when the time ran out: she sees what it was
    current = null;
    total += got.length;
    M.sounds.raspberry();                           // the buzzer
    M.buzz([200, 80, 200]);
    M.music.duck(false);
    const count = $('count');                       // the alarm fills the screen: whoever wears the hat feels it shake
    count.textContent = out ? '💔' : '⏰';
    count.hidden = false;
    count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat', 'ring');
    setTimeout(() => { count.hidden = true; count.classList.remove('ring'); showSummary(); }, 900);
  }

  // ---------- After a turn: the cards fly into the hat ----------
  const mini = (c) => `<span class="mini"><span class="mini-pic">${picHTML(c)}</span><span class="mini-word">${esc(cap(M.t(c.name)))}</span></span>`;
  function showSummary() {
    show('summary');
    const line = out ? TEXT.out : got.length ? pick(TEXT.time) : TEXT.empty;
    $('sum-say').dataset.line = Object.keys(TEXT).find((k) => TEXT[k] === line) || 'time:' + TEXT.time.indexOf(line);
    say($('sum-say'), M.t(line));
    $('sum-face').textContent = wearer().e;
    $('sum-n').textContent = '0';
    $('pile').innerHTML = got.map(mini).join('');
    $('missed').innerHTML = missed.map(mini).join('');
    const hat = $('capell-sum');
    const mine = turn;
    [...$('pile').children].forEach((el, i) => {
      setTimeout(() => {
        if (screen !== 'summary' || turn !== mine) return;
        M.fly(el, hat, { html: el.querySelector('.mini-pic').innerHTML, size: 36, scale: 0.4, ms: 420, spin: 200 }).then(() => {
          if (screen !== 'summary' || turn !== mine) return;
          $('sum-n').textContent = i + 1;
          M.sounds.clink();
          hat.classList.remove('gulp'); void hat.offsetWidth; hat.classList.add('gulp');
        });
      }, 500 + i * 220);
    });
    if (M.calm) $('sum-n').textContent = got.length;
    // the last card is in: Capell cheers and the count jumps
    if (got.length) setTimeout(() => {
      if (screen !== 'summary' || turn !== mine) return;
      M.sounds.match();
      const n = $('sum-n').parentNode;
      n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
    }, 500 + got.length * 220 + 500);
  }
  $('sum-next').addEventListener('click', () => {
    M.sounds.pop();
    turn++;
    if (turn < players.length) showPass(true); else finish();
  });

  // ---------- The family's total ----------
  const hats = () => M.store.get(HATS_KEY, {});
  const owned = () => HATS.filter((h, i) => hats()[i]).length;
  function finish() {
    const n = players.length;
    const stars = total >= goal(3, n) ? 3 : total >= goal(2, n) ? 2 : 1;
    const a = hats();
    // a new hat every round; when she has them all, ⭐⭐⭐ turns one more golden
    let hat = HATS.findIndex((h, i) => !a[i]);
    if (hat < 0 && stars === 3) hat = HATS.findIndex((h, i) => a[i] !== 2);
    if (hat >= 0) { a[hat] = Math.max(a[hat] || 0, stars === 3 ? 2 : 1); M.store.set(HATS_KEY, a); }
    won = { stars, hat: hat >= 0 ? hat : null, gold: stars === 3 };
    turn = 0;
    show('win');
    renderWin();
    $('win-stars').innerHTML = M.starsHTML(stars);
    M.sounds.win();
    M.confetti(won.gold ? ['🎩', '👑', '⭐', '✨'] : null);
    const line = won.hat == null ? TEXT.win : won.gold ? TEXT.goldHat : TEXT.newHat;
    M.speak(M.spoken(`${M.t(TEXT.win)} ${line === TEXT.win ? '' : M.t(line)}`.trim()), M.lang);
  }
  function renderWin() {
    if (!won) return;
    $('win-text').textContent = M.t(TEXT.win);
    $('win-total').textContent = total;
    const h = won.hat == null ? null : HATS[won.hat];
    $('new-hat').innerHTML = h ? `<span class="hat-prize${won.gold ? ' gold' : ''}">${h[0]}</span>` : '';
    $('new-hat-name').textContent = h ? M.t(h[1]) : '';
    // the whole family in a row, each under a hat of the collection
    const mine = HATS.filter((x, i) => hats()[i]).map((x) => x[0]);
    $('fam').innerHTML = players.map((p, i) =>
      `<span class="fam-one" style="--i:${i}"><span class="fam-hat">${mine.length ? mine[(mine.length - 1 - i + mine.length * 4) % mine.length] : '🎩'}</span><span class="fam-face">${p.e}</span></span>`).join('');
  }
  function toSetup() { show('setup'); renderText(); }
  $('again').addEventListener('click', () => { M.sounds.pop(); toSetup(); });
  $('to-album').addEventListener('click', () => { M.sounds.pop(); toSetup(); openAlbum(); });

  // ---------- The hat collection ----------
  function openAlbum() {
    const a = hats();
    $('album-grid').innerHTML = HATS.map((h, i) =>
      `<button class="${a[i] ? (a[i] === 2 ? 'gold' : '') : 'empty'}" data-i="${i}">${h[0]}</button>`).join('');
    $('album-name').textContent = owned() ? '👆' : '🎩 ?';
    $('album').hidden = false;
  }
  $('album-grid').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.classList.contains('empty')) return;
    const h = HATS[b.dataset.i];
    M.sounds.pop();
    $('album-name').textContent = `${h[0]} ${M.t(h[1])}`;
    M.speak(M.spoken(M.t(h[1])), M.lang);
  });
  $('open-album').addEventListener('click', () => { M.sounds.pop(); openAlbum(); });
  $('close-album').addEventListener('click', () => { M.sounds.pop(); $('album').hidden = true; });

  // ---------- Text ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    $('say').textContent = M.t(TEXT.intro);
    $('who-ask').textContent = M.t(TEXT.who);
    $('deck-ask').textContent = M.t(TEXT.deck);
    $('go-label').textContent = M.t(TEXT.go);
    $('album-title').textContent = M.t(TEXT.album);
    const count = `${owned()}/${HATS.length}`;
    $('album-count').textContent = count;
    $('album-count2').textContent = count;
    renderSetup();
    if (screen === 'pass') showPass(false);
    if (screen === 'play') renderCard(false);
    if (screen === 'summary') {
      const k = $('sum-say').dataset.line || '';
      const line = k.startsWith('time:') ? TEXT.time[+k.slice(5)] : TEXT[k];
      if (line) $('sum-say').textContent = M.t(line);
      $('pile').innerHTML = got.map(mini).join('');
      $('missed').innerHTML = missed.map(mini).join('');
    }
    if (screen === 'win') renderWin();
    if (!$('album').hidden) openAlbum();
  }
  M.mountControls($('controls'));
  M.onLang(renderText);
  $('capell').innerHTML = CAPELL_SVG;
  $('capell-sum').innerHTML = CAPELL_SVG;
  $('capell-win').innerHTML = CAPELL_SVG;
  $('brim-face').innerHTML = BRIM_FACE;
  M.music.button($('music'));
  M.music.play('jazz');
  renderText();

  // test hook
  window.__hat = () => ({ screen, players, turn, total, current, got, missed, playing, out, won, hearts: round.hearts, decks: DECKS.map((d) => ({ id: d.id, cards: d.cards() })) });
  window.__hat.speed = (turn, count, stop) => { turnMs = turn; countMs = count; if (stop) stopMs = stop; };
})();
