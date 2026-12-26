// mellis.pop-pam-pum.records: newest first, {cover, bpm, patterns}.
// One row per instrument, one bit per beat. Every take survives repeat covers.
(function () {
  const M = window.Mellis, band = PumBand(M);
  const L = (ca, es, en) => M.t({ ca, es, en });
  const $ = id => document.getElementById(id);
  const key = 'mellis.pop-pam-pum.records';
  const saved = M.store.get(key, []);
  const songs = Array.isArray(saved) ? saved.filter(s => s && Number.isInteger(s.cover) && s.cover >= 0 && s.cover < 12 &&
    [72, 90].includes(s.bpm) && Array.isArray(s.patterns) && s.patterns.length === 3 &&
    s.patterns.every(p => Number.isInteger(p) && p >= 0 && p < 16)) : [];
  const covers = () => new Set(songs.map(s => s.cover));
  const beats = [0, 1, 2, 3], roles = [0, 1, 2];
  const icons = ['👏', '🥁', '🦶'];
  // Passport order is the two girls followed by the grown-ups. Respect edits
  // to that order when the two children's faces are identifiable.
  const family = M.store.get('mellis.passport.family', []);
  const people = Array.isArray(family) ? family.filter(m => m && typeof m === 'object') : [];
  const kids = people.filter(m => /^[👧👦]/u.test(m.e)).slice(0, 2);
  const trio = kids.length === 2 ? [...kids, ...people.filter(m => !kids.includes(m))] : people;
  const name = i => typeof trio[i]?.name === 'string' ? trio[i].name.trim().slice(0, 16) : '';
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const defaults = () => [L('Rosa', 'Rosa', 'Pink'), L('Lila', 'Lila', 'Purple'), L('Adult', 'Adulto', 'Grown-up')];
  const playerName = i => name(i) || defaults()[i];
  const actions = () => [L('Pica de mans', 'Da palmas', 'Clap'), L('Pica els genolls', 'Toca las rodillas', 'Tap knees'),
    L('Trepitja o fes BUM!', 'Pisa o di ¡BUM!', 'Stomp or say BOOM!')];
  const cues = () => [L('Fluix', 'Suave', 'Soft'), L('Fort', 'Fuerte', 'Loud'), L('Quietes!', '¡Quietos!', 'Freeze!')];
  const symbols = ['🐭', '🦖', '🧊'];
  const starter = [5, 10, 1];
  const grooves = [[5, 10, 1], [9, 6, 5], [11, 4, 9], [13, 10, 3], [7, 12, 5], [15, 5, 9]];
  let screen = 'home', patterns, bpm = 72, keep = false, turn, cue, paused, beat, page = 0, record;
  let choices, saving = false, stored = true, edited = false, usedCues = new Set(), justWon = false, grooveIdx = 0;
  const player = part => (part + songs.length - (screen === 'replay' ? record + 1 : screen === 'encore' ? 1 : 0)) % 3;
  const music = () => screen === 'replay' ? songs[record] : { patterns, bpm };
  const timed = () => ['edit', 'play', 'conduct', 'finale', 'replay', 'encore', 'bow'].includes(screen);
  const length = () => ({ play: 100, conduct: bpm / 2, finale: 40, bow: 3, encore: 4 }[screen] || Infinity);

  function instruction() {
    switch (screen) {
      case 'home': return L('Soc en Pum! Posau el mòbil al mig.', '¡Soy Pum! Poned el móvil en el centro.', "I’m Pum! Put the phone in the middle.");
      case 'edit': return L('Toca els cercles per fer el teu ritme.', 'Toca los círculos para crear tu ritmo.', 'Tap the circles to make your rhythm.');
      case 'play': return L('Seguiu les bombolles.', 'Seguid las burbujas.', 'Follow the bubbles.');
      case 'pass': return L('Agafa el mòbil. Tria com han de tocar els altres!', 'Coge el móvil. ¡Elige cómo tocan los demás!', 'Take the phone. Choose how the others play!');
      case 'conduct': return L('Tu dirigeixes!', '¡Tú diriges!', 'You conduct!');
      case 'finale': return L('Gran final!', '¡Gran final!', 'Grand finale!');
      case 'bow': return L('Bravo, orquestra!', '¡Bravo, orquesta!', 'Bravo, orchestra!');
      case 'encore': return L('El vostre disc!', '¡Vuestro disco!', 'Your record!');
      case 'choose': return L('Triau una portada!', '¡Elegid una portada!', 'Pick a cover!');
      case 'album': return !stored ? L('No hi ha espai per desar el disc.', 'No hay espacio para guardar el disco.', 'There\'s no room to save the record.') :
        songs.length ? L('Els nostres discos', 'Nuestros discos', 'Our records') :
          L('Vinga, a fer el primer disc!', '¡Venga, a hacer el primer disco!', 'Let’s make our first record!');
      case 'replay': return L('Tornau a tocar!', '¡Tocad otra vez!', 'Play along again!');
    }
  }

  function say() {
    let line = instruction();
    // Each sentence keeps exactly the punctuation used for its recording: joined to another, one that ends in ! would be looked up with a full stop.
    const who = [
      L('Torn de la bessona rosa.', 'Turno de la gemela rosa.', 'Pink twin’s turn.'),
      L('Torn de la bessona lila.', 'Turno de la gemela lila.', 'Purple twin’s turn.'),
      L('Torn de la persona adulta.', 'Turno de la persona adulta.', 'Grown-up’s turn.'),
    ];
    for (const i of roles) if (name(i)) who[i] = name(i) + '.';
    if (screen === 'edit') {
      const how = [
        L('Pica de mans.', 'Da palmas.', 'Clap your hands.'),
        L('Pica els genolls.', 'Toca las rodillas.', 'Tap your knees.'),
        L('Trepitja o fes bum.', 'Pisa o di «¡bum!».', 'Stomp or say boom.'),
      ];
      line = [who[player(turn)], how[turn], line].join(' ');
    }
    if (screen === 'pass') line = who[turn] + ' ' +
      L('Agafa el mòbil. Ratolí, fluix. Dinosaure, fort. Gel, tothom quiet!', 'Coge el móvil. Ratón, suave. Dinosaurio, fuerte. Hielo, ¡todos quietos!', 'Take the phone. Mouse means soft. Dinosaur means loud. Ice means freeze!');
    if (screen === 'home' && !name(0) && !name(1)) line += ' ' +
      L('Triau els colors i feis una orquestra!', '¡Elegid los colores y montad una orquesta!', 'Pick your colours and start a band!');
    if (screen === 'play') line += ' ' +
      L('Tocau quan s’encengui el vostre color.', 'Tocad cuando se ilumine vuestro color.', 'Play when your colour lights up.');
    M.speak(M.spoken(line), M.lang, { onstart: () => band.duck(true), onend: () => band.duck(false) });
  }

  function enter(next) {
    band.stop();
    $('pum').classList.remove('roll', 'point', 'swing');
    document.body.dataset.phase = '';
    clearHits();
    M.hush();
    band.duck(false);
    screen = next;
    if (next === 'home') justWon = false;
    document.body.style.setProperty('--beat', 60 / music().bpm + 's');
    paused = false;
    beat = -1;
    cue = -1;
    if (next === 'choose') {
      const owned = covers();
      choices = M.shuffle(Array.from({ length: 12 }, (_, i) => i))
        .sort((a, b) => Number(owned.has(a)) - Number(owned.has(b))).slice(0, 3);
      M.sounds.win();
    } else if (next === 'bow') {
      M.confetti(['🎵', '👏', '🫧']);
    }
    render();
    if (timed() && !saving) run();
    if (!['home', 'conduct', 'replay', 'encore'].includes(next)) say();
    window.scrollTo(0, 0);
  }

  // Four count-in beats, then 8 bars together, 8 fading and 8 for the family.
  // Pum's wooden pulse stays until the finale's two-bar handoff.
  function score(n) {
    if (screen === 'bow') return { parts: [], applause: true };
    const count = screen === 'play' && n < 4;
    const handoff = screen === 'finale' && n >= 32;
    const roll = screen === 'finale' && n >= 28 && n < 32;
    const parts = music().patterns.map((mask, i) => !count &&
      (screen !== 'edit' || i <= turn) && !!(mask & (1 << (n % 4))));
    const gain = screen === 'play' && !keep ? Math.max(0, Math.min(1, (68 - n) / 32)) : 1;
    return { parts, gain: handoff ? 0 : gain, tick: handoff ? 0 : count ? 1.4 : .7, count, roll, handoff };
  }

  function run() {
    band.start({
      bpm: music().bpm, length: length(), from: Math.max(0, beat), score,
      show(n, note) { beat = n; light(note); },
      done() {
        if (screen === 'play') { turn = 0; enter('pass'); }
        else if (screen === 'conduct') enter(++turn < 3 ? 'pass' : 'finale');
        else if (screen === 'finale') enter('bow');
        else if (screen === 'bow') enter('choose');
        else enter('album');
      },
    });
    dynamics();
  }

  function dynamics() {
    band.dynamics([.27, 1.18, 0][cue] ?? .85);
    document.querySelectorAll('[data-cue]').forEach(el => el.setAttribute('aria-pressed', Number(el.dataset.cue) === cue));
    if (cue === 2) clearHits();
    $('stage').dataset.cue = cue;
    $('gesture').textContent = symbols[cue] || '';
    if ($('signal')) $('signal').textContent = cue < 0 ? instruction() : symbols[cue] + ' ' + cues()[cue];
  }

  function clearHits() {
    $('hits').replaceChildren();
    $('edge').hidden = true;
    void $('edge').offsetWidth;
    document.querySelectorAll('.strike').forEach(el => el.classList.remove('strike'));
  }

  // Every player gets a large, separate cue, including on simultaneous hits
  // and through the silent bars. Keep the beat visible during a freeze.
  function showHits(parts, roll = false) {
    clearHits();
    if (cue === 2 || paused) return;
    const active = roles.filter(i => parts[i]);
    if (active.length && screen !== 'encore') {
      $('hits').innerHTML = active.map(i =>
        `<span class="p${player(i)}">${icons[i]}</span>`).join('');
      const colors = active.map(i => 'var(--player' + player(i) + ')');
      $('edge').style.setProperty('--flash', colors.length === 1 ? colors[0] :
        'linear-gradient(115deg, ' + colors.join(', ') + ')');
      $('edge').hidden = false;
    }
    void $('pum').offsetWidth;
    ['clap','drum','bass'].forEach((part, i) => {
      if (parts[i] || (i === 1 && roll)) {
        document.querySelectorAll('#pum .' + part).forEach(el => el.classList.add('strike'));
      }
    });
  }

  function light(note) {
    if (screen === 'bow') return;
    const step = beat % 4;
    document.querySelectorAll('[data-step]').forEach(el => el.classList.toggle('lit', Number(el.dataset.step) === step));
    $('pum').classList.toggle('point', note.handoff);
    $('pum').classList.toggle('roll', note.roll && !paused);
    $('pum').classList.toggle('swing', step % 2 === 0 && cue !== 2 && !paused);
    if (screen === 'finale') document.body.dataset.phase = note.handoff ? 'live' : note.roll ? 'roll' : 'band';
    showHits(note.parts, note.roll);
    if ($('progress')) $('progress').value = beat + 1;
    if (screen === 'conduct') $('time').textContent = Math.ceil((length() - beat) * 60 / bpm) + ' s';
    if (screen === 'play' || screen === 'finale') {
      const label = note.handoff || !note.gain ? L('Ara vosaltres!', '¡Ahora vosotros!', 'Your turn!') :
        note.roll ? L('Redoblament!', '¡Redoble!', 'Drumroll!') :
        note.count ? L('A punt?', '¿Listos?', 'Ready?') : instruction();
      if ($('prompt').textContent !== label) {
        $('prompt').textContent = label;
        if (!paused && !note.gain) M.speak(M.spoken(label), M.lang);
      }
    }
  }

  const btn = (id, text, cls = '') => `<button id="${id}" class="${cls}">${text}</button>`;
  const back = () => '<button id="back" aria-label="back">↩</button>';
  const badge = i => `<b class="person p${i}">${escape(playerName(i))}</b>`;
  const job = i => `<div class="job" data-demo="${i}">${badge(player(i))}<span>${icons[i]} ${actions()[i]}</span></div>`;
  const keepButton = () => `<button id="keep" aria-pressed="${keep}">${keep ? '☑' : '☐'} ${L('En Pum sempre toca', 'Pum siempre toca', 'Keep Pum playing')}</button>`;
  const row = cells => `<div class="row">${cells}</div>`;
  const prompt = () => `<h3 id="prompt">${instruction()}</h3>`;
  function partnerDots() {
    if (screen !== 'edit' || turn === 0) return '';
    return `<div class="edit-others" aria-hidden="true">${roles.slice(0, turn).map(i => `<div class="track mini p${player(i)}"><strong>${icons[i]}</strong>${beats.map(k =>
      `<span data-step="${k}" class="${patterns[i] & (1 << k) ? 'hit' : ''}"></span>`).join('')}</div>`).join('')}</div>`;
  }
  function bubbles(edit) {
    return `<div class="beats">${beats.map(i => edit ?
      `<button aria-label="${icons[turn]} ${i+1}" class="beat p${player(turn)}" data-step="${i}" aria-pressed="${!!(patterns[turn] & (1 << i))}">${patterns[turn] & (1 << i) ? icons[turn] : i + 1}</button>` :
      `<span class="beat" data-step="${i}">${i + 1}</span>`).join('')}</div>`;
  }
  function chart() {
    return `<div class="chart">${roles.map(i => `<div class="track p${player(i)}"><strong>${icons[i]}</strong>${beats.map(k =>
      `<span data-step="${k}" class="${music().patterns[i] & (1 << k) ? 'hit' : ''}"></span>`).join('')}</div>`).join('')}</div>`;
  }
  const pause = () => btn('pause', paused ? '▶' : 'Ⅱ');
  const progress = () => `<progress id="progress" max="${length()}" value="${beat + 1}"></progress>`;
  const album = () => `<button id="album" aria-label="album">💿 ${covers().size}/12</button>`;
  const sleeve = i => `<span class="vinyl">${PumArt.sleeve(i)}</span>`;

  function panel() {
    switch (screen) {
      case 'home':
        return prompt() + `<div class="parts">${roles.map(job).join('')}</div>` +
          '<div id="shadow-slot"></div>' +
          row(`<button id="speed" aria-pressed="${bpm === 90}">${bpm === 72 ? '🐢' : '🐇'} ${bpm} ⇄</button>` + keepButton()) +
          row(album() + btn('start', '▶ ' + L('Som-hi!', '¡Vamos!', 'Let’s play!'), 'go'));
      case 'edit':
        return job(turn) + prompt() + bubbles(true) + partnerDots() +
          row(back() + pause() + btn('dice', '🎲', 'dice') + btn('next', turn === 2 ? L('Toquem!', '¡A tocar!', 'Play!') : L('Passa el mòbil', 'Pasa el móvil', 'Pass it on') + ' ➜', 'go'));
      case 'play':
      case 'finale':
        return prompt() + bubbles(false) + chart() + row(pause() + progress()) + (screen === 'play' ? keepButton() : '');
      case 'pass':
        return row(badge(turn) + '<strong>🎶 30 s</strong>') + prompt() +
          row(symbols.map((s, i) => `<span class="example">${s} ${cues()[i]}</span>`).join('')) +
          btn('conduct', '▶ ' + L('Dirigesc!', '¡Dirijo yo!', 'My turn!'), 'go');
      case 'conduct':
        return row(badge(turn) + '<strong id="signal" aria-live="polite"></strong><strong id="time">30 s</strong>') + bubbles(false) +
          row(symbols.map((s, i) => `<button class="cue" data-cue="${i}"><span>${s}</span>${cues()[i]}</button>`).join('')) +
          row(pause() + progress());
      case 'bow':
        return prompt() + '<div class="ovation">👏 🎉 👏</div>';
      case 'encore':
        return row(prompt() + pause()) + bubbles(false);
      case 'choose':
        return prompt() + `<div class="records">${choices.map((i, k) =>
          `<button data-cover="${i}" aria-label="${L('Portada', 'Portada', 'Cover')} ${k + 1}">${sleeve(i)}</button>`).join('')}</div>` +
          '<div id="target">💿 ' + covers().size + '/12</div>';
      case 'album':
        return row(prompt() + '<strong id="total">💿 ' + covers().size + '/12</strong>') +
          (justWon ? '<div id="gift-slot"></div>' : '') +
          `<div class="records${justWon ? ' compact' : ''}">${songs.slice(page * 6, page * 6 + (justWon ? 3 : 6)).map((s, k) =>
            `<button data-song="${page * 6 + k}">${sleeve(s.cover)}<small>▶ ${songs.length - page * 6 - k}</small></button>`).join('')}</div>` +
          row((!justWon && page ? btn('prevPage', '◀') : '') + btn('home', '🎵 ' + L('Cançó nova', 'Otra canción', 'New song'), justWon ? 'again' : 'go') +
          (!justWon && songs.length > (page + 1) * 6 ? btn('nextPage', '▶') : ''));
      case 'replay':
        return row(sleeve(songs[record].cover) + prompt()) + bubbles(false) + chart() + row(back() + pause());
    }
  }

  function render() {
    document.body.dataset.screen = screen;
    ['clap', 'drum', 'bass'].forEach((part, i) => {
      $('pum').style.setProperty('--' + part, 'var(--player' + player(i) + ')');
    });
    $('panel').innerHTML = panel();
    if (screen === 'home' && M.world && $('shadow-slot')) M.world.shadow($('shadow-slot'), 'pop-pam-pum');
    if (screen === 'album' && justWon && M.world && $('gift-slot')) M.world.gift($('gift-slot'), 'pop-pam-pum');
    $('deck').hidden = screen !== 'encore';
    if (screen === 'encore') {
      $('label').innerHTML = PumArt.sleeve(songs[0].cover) + roles.map(badge).join('');
      $('deck').classList.toggle('dropping', saving);
    }
    document.body.classList.toggle('paused', !!paused);
    $('pum').classList.remove('swing', 'point');
    if (timed()) {
      $('pause')?.setAttribute('aria-label', paused ? L('Continua', 'Continuar', 'Resume') : L('Pausa', 'Pausa', 'Pause'));
      if (beat >= 0) light(score(beat));
    }
    dynamics();
  }

  function togglePause() {
    paused = !paused;
    if (paused) { band.stop(); M.hush(); band.duck(false); }
    else run();
    render();
  }

  function songStars() {
    const allHaveHits = Array.isArray(patterns) && patterns.every(p => p > 0);
    if (allHaveHits && ((edited && usedCues.size >= 2) || usedCues.size >= 3)) return 3;
    if (edited || usedCues.size >= 1) return 2;
    return 1;
  }

  async function collect(button) {
    saving = true;
    const cover = Number(button.dataset.cover);
    // Keep pre-island record covers once so games.js before() never double-counts new songs
    if (M.store.get('mellis.pop-pam-pum.old', null) === null) M.store.set('mellis.pop-pam-pum.old', songs.map(s => s.cover));
    songs.unshift({ cover, patterns: patterns.slice(), bpm });
    stored = M.store.set(key, songs);
    // Award one island parcel once per finished song, saved before any animation
    if (M.world) M.world.win('pop-pam-pum', songStars());
    justWon = true;
    const rect = button.getBoundingClientRect();
    const from = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    page = 0;
    enter('encore');
    await M.fly(from, $('label'), { html: '<div style="width:92px">' + sleeve(cover) + '</div>', spin: 360, lift: 40 });
    saving = false;
    $('deck').classList.remove('dropping');
    if (!paused) run();
  }

  $('panel').addEventListener('click', e => {
    const demo = e.target.closest('[data-demo]');
    if (demo && screen === 'home' && !saving) {
      const i = +demo.dataset.demo;
      band.tap(i);
      showHits(roles.map(r => r === i));
      return;
    }
    const button = e.target.closest('button');
    if (!button || saving) return;
    const data = button.dataset;
    if ('step' in data) {
      patterns[turn] ^= 1 << data.step;
      edited = true;
      const on = !!(patterns[turn] & (1 << data.step));
      button.setAttribute('aria-pressed', on);
      button.textContent = on ? icons[turn] : Number(data.step) + 1;
      band.tap(turn);
      showHits(roles.map(i => i === turn));
    } else if ('cue' in data) {
      cue = cue === +data.cue ? -1 : +data.cue;
      if (cue >= 0) usedCues.add(cue);
      dynamics();
    } else if ('cover' in data) collect(button);
    else if ('song' in data) { record = +data.song; enter('replay'); }
    else switch (button.id) {
      case 'start': patterns = starter.slice(); edited = false; usedCues = new Set(); turn = 0; enter('edit'); break;
      case 'dice':
        grooveIdx = (grooveIdx + 1) % grooves.length;
        patterns[turn] = grooves[grooveIdx][turn];
        edited = true;
        band.tap(turn);
        render();
        showHits(roles.map(i => i === turn));
        break;
      case 'home': enter('home'); break;
      case 'album': page = 0; enter('album'); break;
      case 'speed': bpm = bpm === 72 ? 90 : 72; render(); break;
      case 'keep': keep = !keep; render(); break;
      case 'next': enter(++turn === 3 ? 'play' : 'edit'); break;
      case 'back':
        if (screen === 'replay') enter('album');
        else if (turn > 0) { turn--; enter('edit'); }
        else enter('home');
        break;
      case 'pause': togglePause(); break;
      case 'conduct': enter('conduct'); break;
      case 'nextPage': page++; render(); break;
      case 'prevPage': page--; render(); break;
    }
  });

  $('title').textContent = 'Pop, pam, pum!';
  $('pum').innerHTML = PumArt.pum();
  $('crowd').innerHTML = PumArt.crowd();
  $('pum').addEventListener('click', () => {
    if (screen !== 'home') return;
    band.tap(0);
    setTimeout(() => band.tap(1), 120);
    setTimeout(() => band.tap(2), 240);
  });
  $('say').onclick = say;
  M.mountControls($('controls'));
  M.onLang(() => { M.hush(); band.duck(false); render(); });
  window.addEventListener('mellis-mute', band.volume);
  function suspend() {
    if (screen === 'bow') band.stop();
    else if (timed() && !paused) togglePause();
    M.hush();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else if (screen === 'bow') enter('choose');
  });
  window.addEventListener('pagehide', suspend);
  render();
})();
