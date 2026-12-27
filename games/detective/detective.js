(function () {
  'use strict';
  const M = window.Mellis, C = window.DCases, D = window.DClues, art = window.DArt, T = window.DTraces, puzzles = window.DPuzzles, F = window.DFriends;
  const { t, store, shuffle, pick } = M;
  const $ = id => document.getElementById(id);
  const L = (ca, es, en) => t({ ca, es, en });
  const save = (k, v) => store.set('mellis.detective.' + k, v);
  const load = (k, def) => store.get('mellis.detective.' + k, def);
  const say = text => M.speak(M.spoken(text), M.lang);
  const image = place => 'scenes/' + place + '.webp';
  const placeName = id => t(C.locations.find(p => p.id === id).name);
  const btn = (id, text, cls = 'action') => '<button class="' + cls + '" id="' + id + '">' + text + '</button>';
  const on = (id, fn) => { $(id).onclick = fn; };
  const each = (cls, fn) => document.querySelectorAll('#view .' + cls).forEach(b => {
    b.onclick = () => fn(b.dataset.id, b);
  });
  const X = window.DLabels;
  const labels = {
    back: () => L('Torna', 'Volver', 'Back'),
    agency: () => L('Agència de detectives', 'Agencia de detectives', 'Detective Agency'),
    newCase: () => L('Cas sorpresa', 'Caso sorpresa', 'Surprise case'),
    suspects: () => L('Sospitosos', 'Sospechosos', 'Suspects'),
    office: () => L('Despatx', 'Despacho', 'Office'),
    gallery: () => L('Els meus casos', 'Mis casos', 'My cases'),
    clue: () => L('Pista', 'Pista', 'Clue'),
    next: () => L('Continua', 'Continuar', 'Continue'),
    solved: () => L('Cas resolt!', '¡Caso resuelto!', 'Case closed!'),
    pass: () => L('Passa el mòbil', 'Pasa el móvil', 'Pass the phone'),
    compare: () => L('Compartiu les pistes!', '¡Compartid las pistas!', 'Share your clues!'),
    detective: () => L('Detectiva', 'Detective', 'Detective'),
    tunnel: () => L('Un passadís secret!', '¡Un pasadizo secreto!', 'A secret passage!'),
    golden: () => L('Cas daurat', 'Caso dorado', 'Golden case'),
  };
  let solved = +load('solved', 0) || 0, gold = +load('gold', 0) || 0;
  let outfit = +load('outfit', 0), hidden = load('hidden', []), album = load('caught', []);
  if (!Array.isArray(hidden)) hidden = [];
  if (!Array.isArray(album)) album = [];
  if (!([0, 3, 5, 10][outfit] <= solved)) outfit = 0;
  const book = window.DBook.read(load('cases', null), album);
  let level = 1, team = false, game, screen, dispose, round;
  let starter = load('nextStarter', 1) === 2 ? 2 : 1;
  let friend = F.read(load('friend', null)), made = (Array.isArray(load('made', [])) ? load('made', []) : []).map(C.mended).filter(Boolean), stage;
  const card = p => art.face(p.id, p.look, p);
  // A run of fast taps never carries over to the next screen, nor to the moment the hearts give the buttons back.
  let lastTap = -Infinity, crossing = false;
  const boundary = () => { crossing = performance.now() - lastTap < 320; };
  document.addEventListener('pointerdown', () => {
    const now = performance.now();
    if (now - lastTap > 320) crossing = false;
    if (round && round.busy) crossing = true;
    lastTap = now;
  }, true);
  document.addEventListener('click', e => { if (crossing && e.detail && e.target.closest('main, .theatre')) e.stopImmediatePropagation(); }, true);
  const paintOwl = () => { $('owl').innerHTML = art.owl(outfit); };
  // She never leaves the place: behind every screen of a case there is its painting, dark and out of focus. It is drawn on a tiny
  // canvas and stretched, which blurs it for nothing (a CSS blur of the whole screen is slow on an old phone).
  let shownPlace;
  function backdrop(place) {
    document.body.classList.toggle('at-place', !!place);
    if (!place || place === shownPlace) return;
    shownPlace = place;
    const picture = new Image(), canvas = $('backdrop').firstElementChild;
    picture.onload = () => { if (shownPlace === place) canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height); };
    picture.src = image(place);
  }
  // The first round (?go=1): straight into the dark, two traces, three suspects and her first prize. It touches nothing she has saved.
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';
  document.body.classList.toggle('first-round', firstVisit);
  function begin() { open({ ...C.first(), title: X.gift, first: true }); }
  function render(fn, ...args) {
    if (dispose) dispose();
    dispose = null;
    boundary();
    M.hush();
    screen = () => render(fn, ...args);
    backdrop(fn === lobby ? null : game ? game.locationNow : fn.place ? fn.place() : 'forest');
    document.body.classList.toggle('in-case', !!game);
    $('brief').hidden = fn !== lobby;
    $('status').hidden = !(game && fn !== finish) && !fn.bar;
    $('view').className = fn.name;
    $('view').replaceChildren();
    $('title').textContent = labels.agency();
    if (game) {
      const active = fn === evidence ? turn(game.found.indexOf(args[0])) : turn();
      $('active').hidden = !team || fn === handoff || complete() && fn !== evidence;
      $('active').innerHTML = $('active').hidden ? '' : twin(active);
      $('book').textContent = '🔍 ' + game.found.length + '/' + game.clues.length;
      $('book').hidden = team && !complete();
      $('back').textContent = '← ' + labels.back();
      on('book', () => render(board));
      on('back', () => render(scene));
    }
    fn(...args);
    window.scrollTo(0, 0);
  }
  // two pale shoe prints (the emoji is lost on a dark button)
  const step = art.pen.oval(24, 28, 15, 22, '#ffe9a8', 5, '#8a5a1e') + art.pen.oval(26, 66, 11, 12, '#ffe9a8', 5, '#8a5a1e');
  const steps = `<span class="steps">${art.pen.svg('0 0 104 104', art.pen.group('translate(0 22) rotate(-6 24 40)', step) + art.pen.group('translate(104 2) scale(-1 1) rotate(-6 24 40)', step))}</span>`;
  function lobby() {
    const greeting = L('Tria un lloc per investigar.', 'Elige un lugar para investigar.', 'Pick a place to investigate.');
    $('owl-lobby-say').textContent = greeting;
    on('owl-lobby-say', () => say(greeting));
    on('owl', () => say(greeting));
    paintOwl();
    const levels = [L('Fàcil', 'Fácil', 'Easy'), L('Mitjà', 'Medio', 'Medium'), L('Difícil', 'Difícil', 'Hard')];
    $('view').innerHTML = `
      <div class="settings">
        ${levels.map((text, i) => `<button class="difficulty" data-id="${i+1}" aria-pressed="${level===i+1}">${text}</button>`).join('')}
        <button id="team" aria-pressed="${team}" aria-label="${L('Dues jugadores','Dos jugadoras','Two players')}">${twin(1)}${twin(2)}</button>
      </div>
      <div class="places">${C.locations.map(p => `<button class="place" data-id="${p.id}"><img src="${image(p.id)}" alt=""><span>${t(p.name)}</span>${office.tally(p.id)}</button>`).join('')}</div>
      <div class="launch">${btn('random', '🎲 ' + labels.newCase())}<div id="for-prize"></div></div>
      <div class="rooms">${[['office', '🏠', labels.office()], ['gallery', '📁', labels.gallery() + `<b>${office.total()}</b>`], ['mystery', steps, t(X.who) + (friend.story < 3 ? `<b>${friend.traces}/6</b>` : '')], ['sister', '✏️', t(X.make)]]
        .map(([id, icon, text]) => `<button class="soft" id="${id}"><i>${icon}</i><span>${text}</span></button>`).join('')}</div>`;
    M.world.shadow($('for-prize'), 'detective');
    each('difficulty', id => { level = +id; render(lobby); });
    on('team', () => {
      team = !team; render(lobby);
      say(team ? L('Jugau per torns!', '¡Jugad por turnos!', 'Take turns!') : L('Una jugadora', 'Una jugadora', 'One player'));
    });
    each('place', id => start(id));
    on('random', () => start());
    on('office', () => render(office.office));
    on('gallery', () => render(office.casebook));
    on('mystery', () => render(wall.mystery));
    on('sister', () => render(maker.sister));
    if (friend.traces === 6) $('mystery').classList.add('ready');
    say(greeting);
  }
  function home() { game = null; render(lobby); }
  // The case one twin made: the other one solves it.
  function openMade(c) {
    team = false;
    open({ ...C.from(c), made: c });
  }
  function start(destination, story) {
    const mystery = C.make(level, destination, { solved: Object.keys(book), story });
    // A golden trail crosses two places. One more lock, with no clue behind it, opens the passage.
    const golden = solved > 0 && ((solved + 1) % 5 === 0 || Math.random() < .09);
    open({ ...mystery, golden, second: golden ? pick(C.locations.filter(p => p.id !== mystery.location)).id : null });
  }
  function open(mystery) {
    game = { ...mystery, starter, shown: mystery.first ? mystery.clues.length : 0, remaining: 5000, locationNow: mystery.location, crossed: false, found: [], missed: new Set(), crossedOut: new Set() };
    game.items = game.clues.map((clue, i) => ({ i, clue, x: mystery.spots[i][0], y: mystery.spots[i][1] }));
    if (team) {
      starter = 3 - starter;
      save('nextStarter', starter);
    }
    round = M.round({ heartsEl: $('hearts'), onOut: () => (mystery.first ? begin() : mystery.made ? openMade(mystery.made) : start()) });
    round.start();
    render(team ? handoff : scene);
  }
  const complete = () => game.found.length === game.clues.length;
  const turn = (index = game.found.length) => 1 + (game.starter - 1 + index) % 2;
  const player = n => labels.detective() + ' ' + n;
  const twin = n => `<span class="twin" role="img" aria-label="${player(n)}" data-twin="${n}">${art.twin(n)}</span>`;
  function handoff() {
    const action = L('Troba una pista i recorda-la!', '¡Encuentra una pista y recuérdala!', 'Find a clue and remember it!');
    $('view').innerHTML = `<div class="spot">${twin(turn())}</div>
      <div class="paper"><h2>${player(turn())}</h2><p>${action}</p>
      ${btn('pass', labels.next() + ' →')}</div>`;
    on('pass', () => render(scene));
    on('back', () => render(leave, screen));
    say(player(turn()) + '. ' + action);
  }
  function leave(resume) {
    $('book').hidden = true;
    $('view').innerHTML = `<div class="paper"><h2>${L('Deixam el cas?', '¿Dejamos el caso?', 'Leave this case?')}</h2>
      <div class="row">${btn('resume', labels.next())}${btn('quit','🏠 '+labels.back(),'soft')}</div></div>`;
    on('back', resume); on('resume', resume); on('quit', home);
    say($('view').querySelector('h2').textContent);
  }
  function scene() {
    const { locationNow, found, clues, golden, first } = game, all = complete();
    if (first && all) return render(board);
    on('back', () => render(leave, screen));
    const place = placeName(locationNow);
    const action = first ? L('Mou la llanterna i descobreix qui ha amagat el regal!', '¡Mueve la linterna y descubre quién ha escondido el regalo!', 'Move the torch and find out who hid the present!') : all ? L('Toca els sospitosos.', 'Toca a los sospechosos.', 'Tap Suspects.') :
      L('Mou la llanterna i cerca els rastres!', '¡Mueve la linterna y busca los rastros!', 'Move the torch and look for traces!');
    $('view').innerHTML = `
      <div class="scene-head"><small>${team ? player(turn()) : golden ? '🌟 '+labels.golden() : place}</small>
        <button id="question">${game.item} ${t(game.title)} 🔊</button></div>
      <div id="dark"></div>
      <div class="row foot">${first ? `<div class="corners">${clues.map((_, n) => (n < found.length ? `<i class="had">${T.icon(clues[found[n]])}</i>` : '<i>?</i>')).join('')}</div>` : `<span>${all ? action : '🔦 ' + action}</span>
      ${!team || all?btn('suspects', labels.suspects()+' →', all ? 'action' : 'soft'):''}`}</div>`;
    const read = () => say(first ? action : t(game.title) + ' ' + action);
    on('question', read);
    if (found.length) say(action); else read();
    if ($('suspects')) on('suspects', () => render(board));
    // The traces still to be found here. In a team the ones already read are gone: that clue is the other detective's.
    const items = game.items.filter(it => !it.done || !team).map(it => ({ ...it, label: labels.clue() + ' ' + (it.i + 1), origin: it, art: first && it.clue.kind === 'photo' && T.icon(it.clue) }));
    if (passageDue()) items.push({ door: true, x: game.door[0], y: game.door[1], label: labels.tunnel() });
    const search = window.DSearch.mount($('dark'), {
      image: image(locationNow), items, compass: solved >= 3 && !first, intro: !game.entered, hand: first,
      onSeen: it => { if (it.origin) it.origin.seen = true; },
      onOpen(it, button) { if (first) pocket(it, button, search); else if (it.door) render(tunnel); else if (it.done) render(evidence, it.i); else render(puzzle, it.i); },
    });
    game.entered = true;
    dispose = search.destroy;
  }
  // The first round's traces are the clue themselves: a tap and it flies to its pocket, while the twins say what it tells.
  function pocket(it, button, search) {
    if (it.done) return;
    const n = game.found.push(it.i) - 1, slot = $('view').querySelectorAll('.corners i')[n], icon = T.icon(it.clue);
    it.done = it.origin.done = true;
    M.sounds.pop();
    M.fly(button, slot, { html: `<div style="width:72px">${icon}</div>`, scale: .7 }).then(() => { slot.className = 'had'; slot.innerHTML = icon; M.sounds.match(); });
    button.remove();
    if (complete()) search.lights(true);
    // to the suspects when it is said, and not before she has seen it land
    let left = 2, wait;
    const go = () => { if (!--left) render(board); };
    if (complete()) { wait = setTimeout(go, M.calm ? 600 : 1500); dispose = () => { left = 9; clearTimeout(wait); search.destroy(); }; }
    M.speak(M.spoken(t(D.text(it.clue))), M.lang, complete() ? { onend: go } : undefined);
  }
  function puzzle(i) {
    const passage = i === -1;
    if (passage) on('back', () => render(tunnel));
    const task = puzzles.mount($('view'), {
      clue: passage ? game.bonus : game.clues[i], level, people: game.people, item: game.item,
      wrong() { game.missed.add(i); return round.wrong('puzzle-' + i); },
      win() {
        if (passage) {
          game.crossed = true;
          game.entered = false;
          game.locationNow = game.second;
          const rest = game.items.filter(it => !it.done), at = C.lay(game.second, rest.map(it => it.clue));
          rest.forEach((it, n) => { [it.x, it.y] = at[n]; it.seen = false; });
          game.items = rest;
          render(scene);
          return;
        }
        C.review(game.clues[i].kind, game.missed.has(i));
        game.found.push(i);
        game.items.find(it => it.i === i).done = true;
        if (complete()) { game.shown = 0; game.remaining = 5000; }
        if (passageDue()) {
          // the glowing keyhole shows up on a wall with nothing on it
          const free = C.locations.find(p => p.id === game.location).spots.wall;
          game.door = free.map(s => [s, Math.min(...game.items.map(it => Math.hypot((it.x - s[0]) * 1.5, it.y - s[1])))]).sort((a, b) => b[1] - a[1])[0][0];
          const is = pick([2, 3, 4]);
          game.bonus = { kind: 'lock', is, task: D.TASKS.lock(level, { is }) };
        }
        render(evidence, i);
      },
    });
    dispose = task.destroy;
    $('book').hidden = false;
    $('book').textContent = '💡 ' + L('Mostra-m’ho', 'Enséñamelo', 'Show me');
    on('book', task.help);
  }
  const passageDue = () => game.golden && !game.crossed && game.found.length >= 2 && !complete();
  function evidence(i) {
    const c = game.clues[i];
    $('book').hidden = true;
    const next = () => {
      if (complete()) render(board);
      else render(team ? handoff : scene);
    };
    on('back', next);
    // her notebook, with this clue on its page and a corner for each of the others
    const at = game.found.indexOf(i), corners = game.clues.map((_, n) => (n >= game.found.length ? '<i>?</i>' : `<i class="${n === at ? 'now' : 'had'}">${team && n !== at ? '🔒' : T.icon(game.clues[game.found[n]])}</i>`)).join('');
    $('view').innerHTML = `<div class="notebook"><small>${team ? player(turn(at)) : labels.clue() + ' ' + (at + 1)}</small>
      <div class="hero-icon">${T.icon(c)}</div><h2>${t(D.text(c))}</h2><div class="corners">${corners}</div></div>
      <div class="row">${btn('listen','🔊','soft')}${btn('next', (complete() ? team ? labels.compare() : labels.suspects() : team ? labels.pass() : labels.next())+' →')}</div>`;
    if (!M.calm && !game.noted?.has(i)) {   // it flies out of the torch's light onto the page
      $('view').querySelector('.hero-icon').animate([{ transform: 'translateY(-14vh) scale(2.1) rotate(-28deg)', opacity: 0 }, { transform: 'translateY(-10vh) scale(2.1) rotate(-20deg)', opacity: 1, offset: .35 }, { transform: 'scale(.86) rotate(4deg)', offset: .8 }, { transform: 'none' }], { duration: 720, easing: 'ease-in-out' });
      const landed = setTimeout(M.sounds.match, 560);
      dispose = () => clearTimeout(landed);
    }
    (game.noted ||= new Set()).add(i);
    const remember = () => say(L('Recorda aquesta pista.', 'Recuerda esta pista.', 'Remember this clue.') + ' ' + t(D.text(c)));
    on('listen', remember); on('next', next); remember();
  }
  function tunnel() {
    $('book').hidden = true;
    on('back', () => render(scene));
    $('view').innerHTML = `<div class="paper glowing"><h2>🌟 ${labels.tunnel()}</h2>
      <img class="destination" src="${image(game.second)}" alt="">
      ${btn('unlock', '🔑 '+placeName(game.second)+' →')}</div>`;
    on('unlock', () => render(puzzle, -1));
    say(L('Toca la clau per obrir el passadís.', 'Toca la llave para abrir el pasadizo.', 'Tap the key to open the passage.'));
  }
  // Only time spent looking at the lineup counts. Asking a suspect a question,
  // changing languages or putting the phone away preserves the current countdown.
  function reminders(state) {
    const notes = $('view').querySelector('.notes');
    let timer, since;
    function paint() {
      notes.innerHTML = state.found.map((i, n) => (n < state.shown
        ? `<button class="note" data-id="${i}" aria-label="${t(D.text(state.clues[i]))}">${T.icon(state.clues[i])}</button>`
        : `<span class="covered">${n === state.shown ? '<b id="seconds"></b>' : '🔒'}</span>`)).join('');
      each('note', i => { tell(+i); say(t(D.text(state.clues[i]))); });
      if (state.shown) tell(state.found[state.shown - 1]);
      thread();
    }
    // the sentence of one note at a time, under the pictures
    function tell(i) {
      $('caption').textContent = t(D.text(state.clues[i]));
      notes.querySelectorAll('.note').forEach(b => b.setAttribute('aria-pressed', +b.dataset.id === i));
    }
    function pause() {
      clearTimeout(timer);
      if (since != null) state.remaining = Math.max(0, state.remaining - (performance.now() - since));
      since = null;
    }
    function tick() {
      pause();
      if (document.hidden || state.shown >= state.found.length) return;
      if (state.remaining <= 0) {
        state.shown++;
        state.remaining = 5000;
        paint();
        if (state.shown === state.found.length) return;
      }
      $('seconds').textContent = Math.ceil(state.remaining / 1000);
      since = performance.now();
      timer = setTimeout(tick, state.remaining % 1000 || 1000);
    }
    paint();
    tick();
    document.addEventListener('visibilitychange', tick);
    dispose = () => { pause(); document.removeEventListener('visibilitychange', tick); };
  }
  // A red thread from every note she can read to the photo she is looking at. It goes to anybody she looks at, guilty or not.
  function thread() {
    const cork = $('view').querySelector('.cork'), photo = cork.querySelector('.looking'), at = cork.getBoundingClientRect();
    const pin = (el, dy) => { const b = el.getBoundingClientRect(); return [b.left - at.left + b.width / 2, b.top - at.top + dy]; };
    const to = photo && pin(photo, 6);
    cork.querySelector('.thread').innerHTML = !photo ? '' : [...cork.querySelectorAll('.note')].map(n => { const [x, y] = pin(n, 4); return `<path d="M${x} ${y}Q${(x + to[0]) / 2} ${(y + to[1]) / 2 + 26} ${to}"/><circle cx="${x}" cy="${y}" r="5"/>`; }).join('');
  }
  const crossed = '<svg class="crossed" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M10 14Q46 46 90 88"/><path pathLength="1" d="M89 10Q50 50 12 90"/></svg>';
  const photo = (p, i, tag, more = '') => `<${tag} class="person${game.crossedOut.has(i) ? ' out' : ''}${more}"${tag === 'button' ? ` data-id="${i}"` : ''}>${card(p)}${T.chips(game.clues, p)}<span>${p.name}</span>${game.crossedOut.has(i) ? crossed : ''}</${tag}>`;
  function board() {
    const { people } = game;
    const prompt = complete() ? L('Toca qui encaixa amb totes les pistes.', 'Toca a quien encaja con todas las pistas.', 'Tap the suspect who fits every clue.') :
      L('Toca algú per investigar.', 'Toca a alguien para investigar.', 'Tap a suspect to investigate.');
    $('book').hidden = false;
    $('book').textContent = '💡 ' + L('Mostra-m’ho', 'Enséñamelo', 'Show me');
    on('book', () => render(boardExample));
    $('view').innerHTML = `
      <div class="cork"><h2>${prompt}</h2>
      <div class="notes"></div><p id="caption"></p>
      <div class="lineup ${people.length > 4 ? 'many' : game.first ? 'three' : ''}">${people.map((p, i) => photo(p, i, 'button', game.looking === i ? ' looking' : '')).join('')}</div>
      ${game.first ? btn('accuse', '🔍 ' + itsYou(), 'action first-pick') : complete()?'':btn('search','🔍 '+labels.next())}<svg class="thread"></svg></div>`;
    if ($('search')) on('search', () => render(scene));
    reminders(game);
    if (game.first) {   // she points at one, the thread runs to it, and the button says it
      const point = () => { $('view').querySelectorAll('.person').forEach((b, i) => b.classList.toggle('looking', i === game.looking)); $('accuse').disabled = game.looking == null; thread(); };
      each('person', i => { if (round.busy) return; game.looking = +i; M.sounds.pop(); point(); });
      on('accuse', () => accuse(game.looking));
      point();
    } else each('person', i => render(talk, +i));
    say(prompt);
  }
  function boardExample() {
    $('book').hidden = true;
    const example = L('Cerc botes i paraigua. Només el pollet té totes dues coses!',
      'Busco botas y paraguas. ¡Solo el pollito tiene las dos cosas!',
      'I need boots and an umbrella. Only the chick has both!');
    $('view').innerHTML = `<div class="paper">
      <strong>${L('Exemple', 'Ejemplo', 'Example')} · 👢 + ☂️</strong>
      <div class="practice"><span>🐧<br>👢 🎒</span><span>🐥<br>👢 ☂️</span><span>🐬<br>👟 ☂️</span></div>
      <p>${example}</p>
      <div class="row">${btn('replay', '↻ '+L('Repeteix','Repetir','Replay'),'soft')}${btn('try', L('Em toca!', '¡Me toca!', 'My turn!'))}</div></div>`;
    const replay = () => {
      if (!M.calm) $('view').querySelector('.practice span:nth-child(2)').animate(
        [{ background: 'white' }, { background: '#a4e4cc' }], { delay: 1200, duration: 300, fill: 'backwards' });
      say(example);
    };
    on('back', () => render(board));
    on('try', () => render(board));
    on('replay', replay);
    replay();
  }
  const itsYou = () => L('Ets tu!', '¡Eres tú!', 'It’s you!');
  async function accuse(i) {
    if (round.busy || game.closed) return;
    if (i !== game.answer) {
      const { reveal } = await round.wrong('answer');
      if (game.first) game.looking = null;
      if (!reveal) return render(board);
    }
    closeCase();
  }
  function talk(i) {
    const p = { ...C.characters[game.people[i].id], ...game.people[i] }, out = game.crossedOut.has(i);
    game.looking = i;
    on('back', () => render(board));
    $('view').innerHTML = `<div class="cork close">
      <div class="notes">${game.found.map((n, k) => (k < game.shown ? `<button class="note" data-id="${n}" aria-label="${t(D.text(game.clues[n]))}">${T.icon(game.clues[n])}</button>` : '<span class="covered">🔒</span>')).join('')}</div>
      <button id="portrait" class="looking">${card(p)}${T.chips(game.clues, p)}<span>${p.name} 🔊</span>${out ? crossed : ''}</button>
      <p class="says">“${t(p.line)}”</p>
      <div class="row">${btn('cross', out ? '↩️' : '✕', 'soft')}
      ${complete() ? btn('accuse', '🔍 '+itsYou()):''}</div><svg class="thread"></svg></div>`;
    thread();
    each('note', n => say(t(D.text(game.clues[n]))));
    $('cross').setAttribute('aria-label', out ? L('Recupera','Recuperar','Put back') : L('Descarta','Descartar','Rule out'));
    on('portrait', () => say(t(p.line)));
    on('cross', () => { if (out) game.crossedOut.delete(i); else game.crossedOut.add(i); render(board); });
    say(complete() ? L('Si encaixa, toca la lupa.', 'Si encaja, toca la lupa.', 'If they match, tap the magnifying glass.') :
      L('Toca la creu per descartar.', 'Toca la cruz para descartar.', 'Tap the cross to rule them out.'));
    if (complete()) on('accuse', () => accuse(i));
  }
  function closeCase() {
    if (game.closed) return;
    game.closed = true;
    game.stars = round.stars();
    M.world.win('detective', game.stars);
    const p = game.people[game.answer], had = new Set(office.won().map(w => w.id));
    const act = () => reconstruct(game.id, p.id, p.look, game.people.map(q => q.id), labels.next, () => {
      render(finish);
      M.sounds.win();
      M.confetti();
    });
    game.won = [];
    if (game.first) return act();
    save('solved', ++solved);
    if (game.stars === 3) save('gold', ++gold);
    album.unshift({ id: game.id, who: p.id, look: p.look, g: game.stars === 3, trail: game.golden });
    album = album.slice(0, 60);
    save('caught', album);
    if (friend.story < F.STORIES.length && friend.traces < 6) {   // somebody else was there too
      game.odd = friend.traces++;
      save('friend', friend);
    }
    if (game.made) { game.made.done = true; save('made', made); }
    if (!book[game.id] || game.stars === 3) book[game.id] = { who: p.id, look: p.look, g: game.stars === 3 ? 1 : 0 };
    save('cases', book);
    game.won = office.won().filter(w => !had.has(w.id));
    office.look(game.location);
    act();
  }
  // La reconstrucció. Whatever was won is already saved: the theatre only tells how it happened.
  function theatre(opts) {
    if (dispose) dispose();
    dispose = null;
    boundary();
    M.hush();
    stage = window.DStage.show({ ...opts, onNext: () => { stage = null; opts.onNext(); } });
  }
  function reconstruct(id, who, look, crowd, next, onNext) {
    const seats = [...new Set([...crowd, ...[9, 0, 4, 13, 10, 15].map(n => (n + who) % C.characters.length)])].filter(n => n !== who).slice(0, 6);
    theatre({ id, who, look, place: C.placeOf(id) || game.location, line: () => t((C.find(id) || game).ending), crowd: seats, next, onNext });
  }
  function finish() {
    const p = game.people[game.answer], golden = game.stars === 3;
    const still = () => window.DStage.still($('view').querySelector('.still'), { id: game.id, who: p.id, look: p.look, place: game.location });
    if (game.first) {   // one way forward only: the present
      $('view').innerHTML = `<div id="win" class="verdict${golden ? ' gold' : ''}"><div id="portrait"><div class="still"></div><em class="seal">${t(X.stamp)}</em><span>${p.name}</span></div>
        <div class="rank">${golden ? '<b class="badge">🥇</b>' : ''}${M.starsHTML(game.stars)}</div>
        <div class="handing"><div class="bearer" aria-hidden="true">${art.actor(p.id, p.look)}<i>🎁</i></div><div id="gift"></div></div></div>`;
      M.world.gift($('gift'), 'detective');
      still();
      say(labels.solved());
      return;
    }
    const odd = game.odd != null && F.STORIES[friend.story].traces[game.odd], ready = friend.traces === 6;
    const line = game.made ? L('Entre totes dues, cas resolt!', '¡Entre las dos, caso resuelto!', 'You two solved it together!') : labels.solved();
    $('view').innerHTML = `<div class="verdict${golden ? ' gold' : ''}">
      <button id="portrait" aria-label="${p.name} 🎬"><div class="still"></div><em class="seal">${t(X.stamp)}</em><span>${p.name} 🎬</span></button>
      <div class="rank">${golden ? '<b class="badge">🥇</b>' : ''}${M.starsHTML(game.stars)}</div>
      ${game.made || game.golden ? `<h2>${game.golden ? '🌟 ' + labels.golden() : ''}${game.made ? twin(1) + twin(2) + ' ' + line : ''}</h2>` : ''}
      <div class="extras">${game.won.map(w => `<button class="won" data-id="${w.room || 'study'}"><i>${w.draw()}</i><span><small>${t(X.prize)}</small>${t(X.prizes[w.id])}</span></button>`).join('')}
      ${ready ? `<button id="odd" class="ready"><i>${steps}</i><span>${t(X.who)}</span><b>6/6</b></button>` : odd ? `<button id="odd"><i>${odd[0]}</i><span>${t(odd[1])}</span><b>${friend.traces}/6</b></button>` : ''}</div>
      <div class="handing"><div class="bearer" aria-hidden="true">${art.actor(p.id, p.look)}<i>🎁</i></div><div id="gift"></div>${btn('again', '🎲', 'soft')}${btn('homebase','🏠','soft')}</div></div>`;
    M.world.gift($('gift'), 'detective');                       // whoever did it brings the parcel, to make up for it
    $('again').setAttribute('aria-label', labels.newCase());
    still();
    $('homebase').setAttribute('aria-label', labels.agency());
    on('portrait', () => reconstruct(game.id, p.id, p.look, game.people.map(q => q.id), labels.back, () => render(finish)));
    on('homebase', home);
    on('again', () => start());
    each('won', id => { game = null; office.show(id); });
    if (ready) on('odd', () => { game = null; render(wall.mystery); }); else if (odd) on('odd', () => say(t(odd[1])));
    say(line + (odd ? ' ' + t(odd[1]) : ''));
  }
  const kit = { $, L, btn, on, each, say, render, home, twin, player, image, placeName, labels, theatre, openMade, start, reconstruct, book,
    onLeave: fn => { dispose = fn; }, get solved() { return solved; }, get gold() { return gold; }, get album() { return album; }, get hidden() { return hidden; }, get outfit() { return outfit; },
    dress(o) { if (o.hidden) save('hidden', hidden = o.hidden); if (o.outfit != null) save('outfit', outfit = o.outfit); },
    get friend() { return friend; }, get level() { return level; }, get made() { return made; }, saveFriend: () => save('friend', friend), saveMade: () => save('made', made), setRound: r => { round = r; } };
  const wall = window.DWall(kit), maker = window.DMaker(kit), office = window.DBook(kit);
  M.mountControls($('controls'));
  M.music.button($('music'));
  M.music.play('jazz');
  M.onLang(() => { if (stage) stage.relabel(); else screen(); });
  if (firstVisit) begin(); else render(lobby);
  window.__detective = () => game;   // for the tests
})();
