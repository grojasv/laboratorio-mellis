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
    const greeting = L('On investiguem avui?', '¿Dónde investigamos hoy?', 'Where shall we investigate?');
    $('owl-lobby-say').textContent = greeting;
    on('owl-lobby-say', () => say(greeting));
    on('owl', () => say(greeting));
    paintOwl();
    const levels = [L('Fàcil', 'Fácil', 'Easy'), L('Mitjà', 'Medio', 'Medium'), L('Difícil', 'Difícil', 'Hard')];
    $('view').innerHTML = `
      <div class="settings">
        ${levels.map((text, i) => `<button class="difficulty" data-id="${i+1}" aria-pressed="${level===i+1}">${text}</button>`).join('')}
        <button id="team" aria-pressed="${team}" aria-label="${L('Dues jugadores','Dos jugadoras','Two players')}">${team?'👭 2':'👤 ⇄ 👭'}</button>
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
  }
  function home() { game = null; render(lobby); }
  function start(destination) {
    const mystery = C.make(level, destination);
    // A golden trail crosses two scenes. Its extra puzzle opens the passage.
    const golden = solved > 0 && ((solved + 1) % 5 === 0 || Math.random() < .09);
    const second = golden ? pick(C.locations.filter(p => p.id !== mystery.location)).id : null;
    const [bonus, spare] = shuffle(puzzles.icons.map((_, i) => i).filter(i => !mystery.clues.some(c => c.puzzle === i)));
    game = { ...mystery, golden, second, bonus, spare, notebook: 0, locationNow: mystery.location, crossed: false,
      found: [], crossedOut: new Set(), pins: shuffle([...spots[mystery.location]]) };
    round = M.round({ heartsEl: $('hearts'), onOut: () => start() });
    round.start();
    render(team ? handoff : scene);
    if (!team) say(t(game.title));
  }
  const complete = () => game.found.length === game.clues.length;
  const turn = () => 1 + game.found.length % 2;
  const player = n => (n === 1 ? '🦊 ' : '🐼 ') + labels.detective() + ' ' + n;
  function handoff() {
    $('view').innerHTML = `<div class="paper"><div class="hero-icon">${turn()===1?'🦊':'🐼'}</div>
      <h2>${player(turn())}</h2><p>${L('Mira la teva pista i recorda-la!', '¡Mira tu pista y recuérdala!', 'Look at your clue and remember it!')}</p>
      ${btn('pass', labels.next() + ' →')}</div>`;
    on('pass', () => render(scene));
    on('back', () => render(leave, screen));
    say($('view').innerText);
  }
  function leave(resume) {
    $('book').hidden = true;
    $('view').innerHTML = `<div class="paper"><h2>${L('Deixem el cas?', '¿Dejamos el caso?', 'Leave this case?')}</h2>
      <div class="row">${btn('resume', labels.next())}${btn('quit','🏠 '+labels.back(),'soft')}</div></div>`;
    on('back', resume); on('resume', resume); on('quit', home);
  }
  function scene() {
    on('back', () => render(leave, screen));
    const { locationNow, found, pins, clues, golden } = game;
    const place = placeName(locationNow);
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
      <div class="row foot"><span>${complete()?labels.compare():L('Toca una pista!', '¡Toca una pista!', 'Tap a clue!')}</span>
      ${!team || complete()?btn('suspects', labels.suspects()+' →'):place}</div>`;
    on('question', () => say(t(game.title)));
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
          render(team ? handoff : scene);
        } else {
          game.found.push(i);
          render(reveal, i);
        }
      },
    });
  }
  function reveal(i) {
    const c = game.clues[i];
    $('book').hidden = true;
    const next = () => {
      if (complete()) render(board);
      else if (game.golden && !game.crossed && game.found.length >= 2) render(tunnel);
      else render(team ? handoff : scene);
    };
    on('back', next);
    $('view').innerHTML = `<div class="paper"><small>${team?player(1+game.found.indexOf(i)%2):labels.clue()+' '+(game.found.indexOf(i)+1)}</small>
      <div class="hero-icon">${c.icon}</div><h2>${t(c.text)}</h2>
      <div class="row">${btn('listen','🔊','soft')}${btn('next', (complete() ? team ? labels.compare() : labels.suspects() : team ? labels.pass() : labels.next())+' →')}</div></div>`;
    on('listen', () => say(t(c.text))); on('next', next); say(t(c.text));
  }
  function tunnel() {
    $('book').hidden = true;
    on('back', () => render(leave, screen));
    $('view').innerHTML = `<div class="paper"><h2>🌟 ${labels.tunnel()}</h2>
      <img class="destination" src="${image(game.second)}" alt="">
      ${btn('unlock', '🔑 '+placeName(game.second)+' →')}</div>`;
    on('unlock', () => render(puzzle, -1));
    say(labels.tunnel()+' '+placeName(game.second));
  }
  function board() {
    const { people, clues, found, crossedOut } = game;
    const prompt = complete() ? team ? labels.compare() : L('Qui encaixa?', '¿Quién encaja?', 'Who fits?') : labels.suspects();
    $('book').hidden = true;
    $('view').innerHTML = `
      <div class="paper"><h2>${prompt}</h2>
      <div class="notes">${team?btn('swap',game.notebook?'🐼 → 🦊':'🦊 → 🐼','soft'):''}
      ${found.map((i,n) => `<button class="note" data-id="${i}" ${team && n%2!==game.notebook?'hidden':''}>${team?(n%2?'🐼':'🦊'):''}${clues[i].icon} ${t(clues[i].text)}</button>`).join('')}</div>
      <div class="lineup ${people.length > 4 ? 'many':''}">${people.map((p,i) =>
        `<button class="person${crossedOut.has(i)?' out':''}" data-id="${i}" aria-label="${p.name}, ${[0,1,2,3,4].map(b=>t(C.feature(p.look,b).text)).join(', ')}">${art.face(p.id,p.look)}${p.name}</button>`).join('')}</div>
      ${complete()?'':btn('search','🔍 '+labels.next())}</div>`;
    if ($('search')) on('search', () => render(scene));
    if ($('swap')) on('swap', () => { game.notebook = 1 - game.notebook; render(board); });
    each('note', i => say(t(clues[i].text)));
    each('person', i => render(talk, +i));
    if (complete()) say(prompt);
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
    say(t(p.line));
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
