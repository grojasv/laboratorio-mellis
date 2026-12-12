(function () {
  'use strict';
  const M = window.Mellis, C = window.DCases, art = window.DArt, puzzles = window.DPuzzles;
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
  const labels = {
    back: () => L('Torna', 'Volver', 'Back'),
    agency: () => L('Agència de detectives', 'Agencia de detectives', 'Detective Agency'),
    newCase: () => L('Cas sorpresa', 'Caso sorpresa', 'Surprise case'),
    suspects: () => L('Sospitosos', 'Sospechosos', 'Suspects'),
    office: () => L('Despatx', 'Despacho', 'Office'),
    gallery: () => L('Àlbum', 'Álbum', 'Album'),
    clue: () => L('Pista', 'Pista', 'Clue'),
    next: () => L('Continua', 'Continuar', 'Continue'),
    solved: () => L('Cas resolt!', '¡Caso resuelto!', 'Case closed!'),
    pass: () => L('Passa el mòbil', 'Pasa el móvil', 'Pass the phone'),
    compare: () => L('Compartiu les pistes!', '¡Compartid las pistas!', 'Share your clues!'),
    detective: () => L('Detectiva', 'Detective', 'Detective'),
    tunnel: () => L('Un passadís secret!', '¡Un pasadizo secreto!', 'A secret passage!'),
    golden: () => L('Cas daurat', 'Caso dorado', 'Golden case'),
  };
  const milestones = [1, 2, 4, 6, 8, 10], decor = ['🪴', '🌍', '🏆', '🕰️', '🔭', '🐈'];
  const suits = ['🕵️', '⚓', '🧙', '👑'], suitAt = [0, 3, 5, 10];
  const spots = {
    bakery: [[13,44],[89,40],[21,78],[53,48],[59,25],[33,22],[69,55]],
    circus: [[14,29],[27,39],[50,32],[85,54],[28,80],[59,83],[86,23]],
    castle: [[13,28],[35,43],[52,20],[81,26],[86,69],[48,72],[19,80]],
    forest: [[12,45],[28,24],[53,48],[83,31],[79,73],[41,80],[20,68]],
    train: [[15,40],[36,24],[55,52],[76,19],[86,61],[60,81],[22,76]],
    museum: [[15,56],[29,23],[47,60],[62,47],[83,52],[49,85],[79,79]],
  };
  let solved = +load('solved', 0) || 0, gold = +load('gold', 0) || 0;
  let outfit = +load('outfit', 0), hidden = load('hidden', []), album = load('caught', []);
  if (!Array.isArray(hidden)) hidden = [];
  if (!Array.isArray(album)) album = [];
  if (!(suitAt[outfit] <= solved)) outfit = 0;
  let level = 1, team = false, game, screen, dispose, round;
  let starter = load('nextStarter', 1) === 2 ? 2 : 1;
  const paintOwl = () => { $('owl').innerHTML = art.owl(outfit); };
  function render(fn, ...args) {
    if (dispose) dispose();
    dispose = null;
    M.hush();
    screen = () => render(fn, ...args);
    $('brief').hidden = fn !== lobby;
    $('status').hidden = !game || fn === finish;
    $('view').className = fn.name;
    $('view').replaceChildren();
    $('title').textContent = labels.agency();
    if (game) {
      const active = fn === reveal ? turn(game.found.indexOf(args[0])) : turn();
      $('active').hidden = !team || fn === handoff || complete() && fn !== reveal;
      $('active').innerHTML = $('active').hidden ? '' : twin(active);
      $('book').textContent = '📓 ' + game.found.length + '/' + game.clues.length;
      $('book').hidden = team && !complete();
      $('back').textContent = '← ' + labels.back();
      on('book', () => render(board));
      on('back', () => render(scene));
    }
    fn(...args);
    window.scrollTo(0, 0);
  }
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
      <div class="places">${C.locations.map(p => `<button class="place" data-id="${p.id}"><img src="${image(p.id)}" alt=""><span>${t(p.name)}</span></button>`).join('')}</div>
      <div class="row launch">${btn('random', '🎲 ' + labels.newCase())}</div>
      <div class="row">${btn('office', '🏠 ' + labels.office(), 'soft')}${btn('gallery', '📔 ' + labels.gallery(), 'soft')}<strong>🏅 ${solved}</strong></div>`;
    each('difficulty', id => { level = +id; render(lobby); });
    on('team', () => {
      team = !team; render(lobby);
      say(team ? L('Jugueu per torns!', '¡Jugad por turnos!', 'Take turns!') : L('Una jugadora', 'Una jugadora', 'One player'));
    });
    each('place', id => start(id));
    on('random', () => start());
    on('office', () => render(office));
    on('gallery', () => render(gallery));
    say(greeting);
  }
  function home() { game = null; render(lobby); }
  function start(destination) {
    const mystery = C.make(level, destination);
    // A golden trail crosses two scenes. Its extra puzzle opens the passage.
    const golden = solved > 0 && ((solved + 1) % 5 === 0 || Math.random() < .09);
    const second = golden ? pick(C.locations.filter(p => p.id !== mystery.location)).id : null;
    const [bonus, spare] = shuffle(puzzles.icons.map((_, i) => i).filter(i => !mystery.clues.some(c => c.puzzle === i)));
    game = { ...mystery, golden, second, bonus, spare, starter, shown: 0, remaining: 5000, locationNow: mystery.location, crossed: false,
      found: [], crossedOut: new Set(), pins: shuffle([...spots[mystery.location]]) };
    if (team) {
      starter = 3 - starter;
      save('nextStarter', starter);
    }
    round = M.round({ heartsEl: $('hearts'), onOut: () => start() });
    round.start();
    render(team ? handoff : scene);
  }
  const complete = () => game.found.length === game.clues.length;
  const turn = (index = game.found.length) => 1 + (game.starter - 1 + index) % 2;
  const player = n => labels.detective() + ' ' + n;
  const twin = n => `<span class="twin" role="img" aria-label="${player(n)}" data-twin="${n}">${art.twin(n)}</span>`;
  function handoff() {
    const action = L('Troba una pista i recorda-la!', '¡Encuentra una pista y recuérdala!', 'Find a clue and remember it!');
    $('view').innerHTML = `<div class="paper">${twin(turn())}
      <h2>${player(turn())}</h2><p>${action}</p>
      ${btn('pass', labels.next() + ' →')}</div>`;
    on('pass', () => render(passageDue() ? tunnel : scene));
    on('back', () => render(leave, screen));
    say(player(turn()) + '. ' + action);
  }
  function leave(resume) {
    $('book').hidden = true;
    $('view').innerHTML = `<div class="paper"><h2>${L('Deixem el cas?', '¿Dejamos el caso?', 'Leave this case?')}</h2>
      <div class="row">${btn('resume', labels.next())}${btn('quit','🏠 '+labels.back(),'soft')}</div></div>`;
    on('back', resume); on('resume', resume); on('quit', home);
    say($('view').querySelector('h2').textContent);
  }
  function scene() {
    on('back', () => render(leave, screen));
    const { locationNow, found, pins, clues, golden } = game;
    const place = placeName(locationNow);
    const action = complete() ? L('Toca els sospitosos.', 'Toca a los sospechosos.', 'Tap Suspects.') :
      L('Toca una pista!', '¡Toca una pista!', 'Tap a clue!');
    $('view').innerHTML = `
      <div class="scene-head"><small>${team ? player(turn()) : golden ? '🌟 '+labels.golden() : place}</small>
        <button id="question">${game.item} ${t(game.title)} 🔊</button></div>
      <div class="painting"><img src="${image(locationNow)}" alt="${place}">
        ${clues.map((c, i) => {
          const done = found.includes(i);
          if (done && (team || game.crossed)) return '';
          const [x,y] = pins[i];
          return `<button class="pin${done?' found':''}" data-id="${i}" style="left:${x}%;top:${y}%" aria-label="${labels.clue()} ${i+1}">${done?'✓':puzzles.icons[c.puzzle]}</button>`;
        }).join('')}
      </div>
      <div class="row foot"><span>${action}</span>
      ${!team || complete()?btn('suspects', labels.suspects()+' →'):place}</div>`;
    const read = () => say(t(game.title) + ' ' + action);
    on('question', read);
    if (found.length) say(action); else read();
    if ($('suspects')) on('suspects', () => render(board));
    each('pin', id => render(found.includes(+id) ? reveal : puzzle, +id));
  }
  function puzzle(i) {
    const passage = i === -1;
    $('book').hidden = true;
    // The compass changes one challenge per case. It never restores hearts or changes evidence.
    if (!passage && solved >= 3 && game.spare != null) {
      $('book').hidden = false;
      $('book').textContent = '🧭 ' + L('Canvia', 'Cambiar', 'Swap');
      on('book', () => {
        game.clues[i].puzzle = game.spare;
        game.spare = null;
        render(puzzle, i);
      });
    }
    if (passage) on('back', () => render(tunnel));
    dispose = puzzles.mount($('view'), {
      id: passage ? game.bonus : game.clues[i].puzzle, level,
      wrong: () => round.wrong('puzzle-' + i),
      win() {
        M.sounds.match();
        if (passage) {
          game.crossed = true;
          game.locationNow = game.second;
          game.pins = shuffle([...spots[game.second]]);
          render(scene);
        } else {
          game.found.push(i);
          if (complete()) { game.shown = 0; game.remaining = 5000; }
          render(reveal, i);
        }
      },
    });
  }
  const passageDue = () => game.golden && !game.crossed && game.found.length >= 2;
  function reveal(i) {
    const c = game.clues[i];
    $('book').hidden = true;
    const next = () => {
      if (complete()) render(board);
      else render(team ? handoff : passageDue() ? tunnel : scene);
    };
    on('back', next);
    $('view').innerHTML = `<div class="paper"><small>${team?player(turn(game.found.indexOf(i))):labels.clue()+' '+(game.found.indexOf(i)+1)}</small>
      <div class="hero-icon">${c.icon}</div><h2>${t(c.text)}</h2>
      <div class="row">${btn('listen','🔊','soft')}${btn('next', (complete() ? team ? labels.compare() : labels.suspects() : team ? labels.pass() : labels.next())+' →')}</div></div>`;
    const remember = () => say(L('Recorda aquesta pista.', 'Recuerda esta pista.', 'Remember this clue.') + ' ' + t(c.text));
    on('listen', remember); on('next', next); remember();
  }
  function tunnel() {
    $('book').hidden = true;
    on('back', () => render(leave, screen));
    $('view').innerHTML = `<div class="paper"><h2>🌟 ${labels.tunnel()}</h2>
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
      notes.innerHTML = state.found.map((i, n) => {
        const c = state.clues[i];
        if (n < state.shown) return `<button class="note" data-id="${i}">${c.icon} ${t(c.text)}</button>`;
        return `<span class="covered">${n === state.shown ? '⏳ <b id="seconds"></b>' : '🔒'}</span>`;
      }).join('');
      each('note', i => say(t(state.clues[i].text)));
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
  function board() {
    const { people, crossedOut } = game;
    const prompt = complete() ? L('Toca qui encaixa amb totes les pistes.', 'Toca a quien encaja con todas las pistas.', 'Tap the suspect who fits every clue.') :
      L('Toca algú per investigar.', 'Toca a alguien para investigar.', 'Tap a suspect to investigate.');
    $('book').hidden = false;
    $('book').textContent = '💡 ' + L('Mostra-m’ho', 'Muéstrame', 'Show me');
    on('book', () => render(boardExample));
    $('view').innerHTML = `
      <div class="paper"><h2>${prompt}</h2>
      <div class="lineup ${people.length > 4 ? 'many':''}">${people.map((p,i) =>
        `<button class="person${crossedOut.has(i)?' out':''}" data-id="${i}" aria-label="${p.name}, ${[0,1,2,3,4].map(b=>t(C.feature(p.look,b).text)).join(', ')}">${art.face(p.id,p.look)}${p.name}</button>`).join('')}</div>
      <div class="notes"></div>
      ${complete()?'':btn('search','🔍 '+labels.next())}</div>`;
    if ($('search')) on('search', () => render(scene));
    reminders(game);
    each('person', i => render(talk, +i));
    say(prompt);
  }
  function boardExample() {
    $('book').hidden = true;
    const example = L('Busco botes i paraigua. Només el pollet té totes dues coses!',
      'Busco botas y paraguas. ¡Solo el pollito tiene las dos cosas!',
      'I need boots and an umbrella. Only the chick has both!');
    $('view').innerHTML = `<div class="paper">
      <strong>${L('Exemple', 'Ejemplo', 'Example')} · 👢 + ☂️</strong>
      <div class="practice"><span>🐧<br>👢 🎒</span><span>🐥<br>👢 ☂️</span><span>🐬<br>👟 ☂️</span></div>
      <p>${example}</p>
      <div class="row">${btn('replay', '↻ '+L('Repeteix','Repetir','Replay'),'soft')}${btn('try', L('Em toca!', '¡Mi turno!', 'My turn!'))}</div></div>`;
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
  function talk(i) {
    const p = game.people[i], crossed = game.crossedOut.has(i);
    on('back', () => render(board));
    $('view').innerHTML = `<div class="paper">
      <button id="portrait">${art.face(p.id,p.look)}${p.name} 🔊</button>
      <p>“${t(p.line)}”</p>
      <div class="row">${btn('cross', crossed?'↩️': '✕', 'soft')}
      ${complete() ? btn('accuse', '🔍 '+L('Ets tu!', '¡Eres tú!', 'It’s you!')):''}</div></div>`;
    $('cross').setAttribute('aria-label', crossed ? L('Recupera','Recuperar','Restore') : L('Descarta','Descartar','Rule out'));
    on('portrait', () => say(t(p.line)));
    on('cross', () => { if (crossed) game.crossedOut.delete(i); else game.crossedOut.add(i); render(board); });
    say(complete() ? L('Si encaixa, toca la lupa.', 'Si encaja, toca la lupa.', 'If they match, tap the magnifying glass.') :
      L('Toca la creu per descartar.', 'Toca la cruz para descartar.', 'Tap the cross to rule them out.'));
    if (!complete()) return;
    on('accuse', async () => {
      if (round.busy || game.closed) return;
      if (i !== game.answer) {
        const { reveal } = await round.wrong('answer');
        if (!reveal) return render(board);
      }
      closeCase();
    });
  }
  function closeCase() {
    if (game.closed) return;
    game.closed = true;
    game.stars = round.stars();
    const p = game.people[game.answer];
    save('solved', ++solved);
    if (game.stars === 3) save('gold', ++gold);
    album.unshift({ id: game.id, who: p.id, look: p.look, g: game.stars === 3, trail: game.golden });
    album = album.slice(0, 60);
    save('caught', album);
    render(finish);
    M.sounds.win();
    M.confetti();
  }
  function finish() {
    const p = game.people[game.answer];
    const prize = [decor[milestones.indexOf(solved)], suits[suitAt.indexOf(solved)], solved === 3 ? '🧭' : ''].filter(Boolean).join(' ');
    $('view').innerHTML = `<div class="paper">
      <h2>${game.golden?'🌟 ':''}${labels.solved()}</h2>
      <div>${M.starsHTML(game.stars)}</div>
      <button id="portrait">${art.face(p.id,p.look)}${p.name} 🔊</button>
      <p>“${t(game.ending)}”</p>
      <strong>🏅 ${solved} ${prize?' · 🎁 '+prize:''}</strong>
      <div class="row">${btn('homebase','🏠','soft')}${btn('again','🎲 '+labels.newCase())}</div></div>`;
    $('homebase').setAttribute('aria-label', labels.agency());
    on('portrait', () => say(t(game.ending)));
    on('homebase', home); on('again', () => start());
    say(t(game.ending));
  }
  function office() {
    const items = milestones.map((_,i)=>i).filter(i=>solved>=milestones[i] && !hidden.includes(i));
    const choices = (names, levels, cls, isOn) => names.map((icon,i) => {
      const locked = solved < levels[i];
      return `<button class="${cls}" data-id="${i}" aria-pressed="${!locked && isOn(i)}" ${locked?'disabled':''}>${icon}${locked?'<small>🔒'+levels[i]+'</small>':''}</button>`;
    }).join('');
    $('view').innerHTML = `<div class="office-art">${art.office(items)}<div>${art.owl(outfit)}</div></div>
      <div class="toolbar"><div class="row">${choices(decor,milestones,'decor',i=>items.includes(i))}</div>
      <div class="row">${choices(suits,suitAt,'suit',i=>i===outfit)}</div>
      <div class="row">${btn('return','← '+labels.back())} 🏅 ${solved} 🥇 ${gold}</div></div>`;
    each('decor', id => {
      hidden = hidden.includes(+id) ? hidden.filter(x=>x!==+id) : [...hidden,+id];
      save('hidden',hidden); render(office);
    });
    each('suit', id => { outfit = +id; save('outfit',outfit); render(office); });
    on('return', home);
    say(L('Tria la decoració i el vestit.', 'Elige la decoración y el traje.', 'Pick decorations and an outfit.'));
  }
  function gallery() {
    const page = album.map((entry,i) => {
      const p = C.characters[entry?.who], mystery = C.stories.find(s=>s.id===entry?.id);
      if (p && mystery) return `<button class="memory" data-id="${i}">${art.face(p.id,entry.look)}${entry.g?'⭐':''}${mystery.item} ${p.name}</button>`;
      // Keep old stickers visible without injecting saved markup into the page.
      const legacy = [entry?.s?.animal,entry?.item].filter(s=>typeof s==='string' && /^\p{Extended_Pictographic}\uFE0F?$/u.test(s));
      return '<span class="legacy">'+(entry?.g?'⭐':'')+legacy.join(' ')+'</span>';
    }).join('');
    $('view').innerHTML = `<div class="row">${btn('return','← '+labels.back())}<strong>🏅 ${solved} 🥇 ${gold}</strong></div>
      <div class="archive">${page}</div>${page?'':'<p>'+L('Resol un cas per començar!', '¡Resuelve un caso para empezar!', 'Solve a case to start!')+'</p>'}`;
    each('memory', i => render(memory, +i));
    on('return', home);
    say(album.some(entry => entry?.id) ? L('Toca una foto per recordar el cas.', 'Toca una foto para recordar el caso.', 'Tap a photo to revisit a case.') : L('Resol un cas per començar!', '¡Resuelve un caso para empezar!', 'Solve a case to start!'));
  }
  function memory(i) {
    const entry = album[i], mystery = C.stories.find(s=>s.id===entry.id);
    $('view').innerHTML = `<div class="paper"><h2>${mystery.item} ${t(mystery.title)}</h2>
      <button id="portrait">${art.face(entry.who,entry.look)}${C.characters[entry.who].name} 🔊</button>
      <p>“${t(mystery.ending)}”</p>${btn('return','← '+labels.gallery())}</div>`;
    on('return', () => render(gallery)); on('portrait', () => say(t(mystery.ending)));
    say(t(mystery.ending));
  }
  M.mountControls($('controls'));
  M.music.button($('music'));
  M.music.play('jazz');
  M.onLang(() => screen());
  render(lobby);
})();
