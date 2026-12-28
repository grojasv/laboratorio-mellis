// mellis.pop-pam-pum.records: newest first, {cover, bpm, patterns}.
// One row per instrument, one bit per beat. Every take survives repeat covers.
(function () {
  const M = window.Mellis, band = PumBand(M);
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';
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
  let loopOn = false, firstGuide = 'beat', guideTimer = 0, awake = 0, firstWon = false, firstStars = 3, bandCast = [];
  const player = part => firstVisit ? part : (part + songs.length - (screen === 'replay' ? record + 1 : screen === 'encore' ? 1 : 0)) % 3;
  const music = () => screen === 'replay' ? songs[record] : { patterns, bpm };
  const timed = () => ['edit', 'play', 'conduct', 'finale', 'replay', 'encore', 'bow'].includes(screen);
  const length = () => firstVisit
    ? ({ play: 12, conduct: Infinity, finale: 4, bow: 3 }[screen] || Infinity)
    : ({ play: 100, conduct: bpm / 2, finale: 40, bow: 3, encore: 4 }[screen] || Infinity);

  function initBand() {
    const def = M.world && M.world.def('pop-pam-pum');
    const all = def ? def.prizes.map(p => p.id) : ['drum', 'trumpet', 'maracas'];
    const first = (M.world && M.world.target('pop-pam-pum')?.id) || all[0];
    const others = M.shuffle(all.filter(id => id !== first)).slice(0, 2);
    // Center seat is her next parcel prize and wakes first; left & right wake together when she adds her stomps.
    bandCast = [
      { id: others[0], part: 0, order: 2 },
      { id: first, part: 1, order: 1 },
      { id: others[1], part: 2, order: 2 },
    ];
  }
  function renderBand(fresh = 0) {
    const el = $('bandmates');
    el.hidden = !firstVisit;
    if (!firstVisit) return;
    el.innerHTML = bandCast.map((m, i) => {
      const asleep = m.order > awake;
      const pop = fresh && m.order === fresh ? ' pop-in' : '';
      return `<span class="bandmate${asleep ? ' asleep' : ''}${pop}" data-seat="${i}" data-part="${m.part}">${M.world ? M.world.svgOf('pop-pam-pum', m.id, asleep ? 1 : 2) : ''}</span>`;
    }).join('');
  }
  function complement(mask) {
    const inv = (~mask) & 15;
    if (!inv) return 10;
    const bits = beats.filter(b => inv & (1 << b));
    return bits.length <= 2 ? inv : ((inv & 10) || (inv & 5));
  }
  function setFirstGuide(what) {
    clearTimeout(guideTimer);
    firstGuide = what;
    document.querySelectorAll('.first-touch').forEach(el => el.classList.remove('first-touch'));
    if (what === 'beat') document.querySelector('.beat[data-step="0"]')?.classList.add('first-touch');
    else if (what === 'next') $('next')?.classList.add('first-touch');
  }
  function showFirstWin() {
    band.stop();
    M.hush();
    band.duck(false);
    screen = 'win';
    document.body.dataset.screen = 'win';
    M.sounds.win();
    $('win-stage').innerHTML = `<div class="win-band">${bandCast.map(m =>
      `<span class="win-friend${m.order === 1 ? ' star' : ''}">${M.world ? M.world.svgOf('pop-pam-pum', m.id, firstStars) : ''}</span>`).join('')}</div>`;
    $('win-text').textContent = L('Bravo, orquestra!', '¡Bravo, orquesta!', 'Bravo, orchestra!');
    $('win-stars').innerHTML = M.starsHTML(firstStars);
    if (M.world) M.world.gift($('win-gift'), 'pop-pam-pum');
    $('win').hidden = false;
  }

  function instruction() {
    if (firstVisit) {
      if (screen === 'edit') return turn === 0
        ? L('Soc en Pum! Toca els cercles per fer el teu ritme.', '¡Soy Pum! Toca los círculos para crear tu ritmo.', 'I’m Pum! Tap the circles to make your rhythm.')
        : L('Mira qui ha vingut! Ara posa el teu bum!', '¡Mira quién ha venido! ¡Ahora pon tu bum!', 'Look who’s here! Now add your boom!');
      if (screen === 'play') return L('Pica de mans i trepitja amb l’orquestra!', '¡Da palmas y pisa con la orquesta!', 'Clap and stomp with the orchestra!');
      if (screen === 'conduct') return L('Tu dirigeixes!', '¡Tú diriges!', 'You conduct!');
      if (screen === 'finale') return L('Redoblament!', '¡Redoble!', 'Drumroll!');
      if (screen === 'bow') return L('Bravo, orquestra!', '¡Bravo, orquesta!', 'Bravo, orchestra!');
    }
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
    if (firstVisit) {
      if (screen === 'conduct') line = L('Ratolí, fluix. Dinosaure, fort. Gel, tothom quiet!', 'Ratón, suave. Dinosaurio, fuerte. Hielo, ¡todos quietos!', 'Mouse means soft. Dinosaur means loud. Ice means freeze!');
      M.speak(M.spoken(line), M.lang, { onstart: () => band.duck(true), onend: () => band.duck(false) });
      return;
    }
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
    if (timed() && !saving && (!firstVisit || loopOn)) run();
    const silent = firstVisit ? ['home', 'replay', 'encore', 'win'] : ['home', 'conduct', 'replay', 'encore'];
    if (!silent.includes(next) && !(firstVisit && next === 'edit' && turn === 0 && !loopOn)) say();
    window.scrollTo(0, 0);
  }

  // Four count-in beats, then 8 bars together, 8 fading and 8 for the family.
  // Pum's wooden pulse stays until the finale's two-bar handoff.
  function score(n) {
    if (screen === 'bow') return { parts: [], applause: true };
    if (firstVisit) {
      const bit = 1 << (n % 4);
      const parts = patterns.map((mask, i) => (screen !== 'edit' || turn !== 0 || i === 0) && !!(mask & bit));
      return { parts, gain: 1, tick: .7, roll: screen === 'finale', count: false, handoff: false };
    }
    const count = screen === 'play' && n < 4;
    const handoff = screen === 'finale' && n >= 32;
    const roll = screen === 'finale' && n >= 28 && n < 32;
    const parts = music().patterns.map((mask, i) => !count &&
      (screen !== 'edit' || i <= turn) && !!(mask & (1 << (n % 4))));
    const gain = screen === 'play' && !keep ? Math.max(0, Math.min(1, (68 - n) / 32)) : 1;
    return { parts, gain: handoff ? 0 : gain, tick: handoff ? 0 : count ? 1.4 : .7, count, roll, handoff };
  }

  function run(delay, from = Math.max(0, beat)) {
    band.start({
      bpm: music().bpm, length: length(), from, delay, score,
      show(n, note) { beat = n; light(note); },
      done() {
        if (firstVisit) {
          if (screen === 'play') enter('conduct');
          else if (screen === 'finale') enter('bow');
          else if (screen === 'bow') showFirstWin();
          return;
        }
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
    if (firstVisit) {
      $('bandmates').querySelectorAll('.bandmate:not(.asleep)').forEach(el => {
        const p = Number(el.dataset.part);
        el.classList.remove('hit');
        if ((note.parts[p] || note.roll) && cue !== 2 && !paused) {
          void el.offsetWidth;
          el.classList.add('hit');
        }
      });
    }
    if ($('progress')) $('progress').value = beat + 1;
    if (screen === 'conduct' && $('time')) $('time').textContent = Math.ceil((length() - beat) * 60 / bpm) + ' s';
    if (!firstVisit && (screen === 'play' || screen === 'finale')) {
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
    if (firstVisit) {
      switch (screen) {
        case 'edit':
          return `<div class="job solo"><span>${icons[turn]} ${actions()[turn]}</span></div>` +
            prompt() + bubbles(true) + partnerDots() +
            `<button id="next" class="go"${patterns[turn] ? '' : ' disabled'}>▶ ${turn === 0 ? L('Som-hi!', '¡Vamos!', 'Let’s play!') : L('Toquem!', '¡A tocar!', 'Play!')}</button>`;
        case 'play':
          return prompt() + bubbles(false) + chart() + row(pause() + progress());
        case 'conduct':
          return `<h3 id="signal" aria-live="polite">${instruction()}</h3>` + bubbles(false) +
            row(symbols.map((s, i) => `<button class="cue" data-cue="${i}"><span>${s}</span>${cues()[i]}</button>`).join('')) +
            `<button id="finish" class="go${usedCues.size >= 2 ? ' ready' : ''}"${usedCues.size ? '' : ' disabled'}>🎉 ${L('Gran final!', '¡Gran final!', 'Grand finale!')}</button>`;
        case 'finale':
          return prompt() + bubbles(false) + progress();
        case 'bow':
          return prompt() + '<div class="ovation">👏 🎉 👏</div>';
        case 'win':
          return '';
      }
    }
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
    if (firstVisit && screen === 'edit' && turn === 0) setFirstGuide(firstGuide);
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
      if (firstVisit) {
        $('next').disabled = !patterns[turn];
        if (turn === 0 && !loopOn) {
          // Her very first tap sets beat 1 of the audio clock: no double clap, exact steady pulse.
          loopOn = true;
          setFirstGuide('');
          beat = Number(data.step);
          light(score(beat));
          run(60 / bpm, beat + 1);
          guideTimer = setTimeout(() => { if (firstVisit && screen === 'edit' && turn === 0 && patterns[0]) setFirstGuide('next'); }, 1600);
          return;
        }
        if (turn === 0) {
          if (!patterns[0]) setFirstGuide('');
          else if (beats.filter(b => patterns[0] & (1 << b)).length >= 2) setFirstGuide('next');
        }
      }
      showHits(roles.map(i => i === turn));
    } else if ('cue' in data) {
      cue = cue === +data.cue ? -1 : +data.cue;
      if (cue >= 0) usedCues.add(cue);
      if (firstVisit && $('finish')) {
        $('finish').disabled = !usedCues.size;
        $('finish').classList.toggle('ready', usedCues.size >= 2);
      }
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
      case 'next':
        if (firstVisit) {
          if (!patterns[turn]) break;
          setFirstGuide('');
          if (turn === 0) {
            patterns[1] = complement(patterns[0]);
            awake = 1;
            renderBand(1);
            M.sounds.boing();
            turn = 2;
            enter('edit');
          } else {
            awake = 3;
            renderBand(2);
            M.sounds.match();
            enter('play');
          }
          break;
        }
        enter(++turn === 3 ? 'play' : 'edit');
        break;
      case 'finish':
        if (!firstVisit || !usedCues.size || firstWon) break;
        firstWon = true;
        cue = -1;
        firstStars = songStars();
        // Save her first island prize BEFORE the finale animation; saved family records stay untouched.
        if (M.world) M.world.win('pop-pam-pum', firstStars);
        enter('finale');
        break;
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
  $('bandmates').addEventListener('click', e => {
    const m = e.target.closest('.bandmate:not(.asleep)');
    if (!m || !firstVisit) return;
    band.tap(Number(m.dataset.part));
    m.classList.remove('hit');
    void m.offsetWidth;
    m.classList.add('hit');
  });
  $('say').onclick = say;
  M.mountControls($('controls'));
  M.onLang(() => {
    M.hush();
    band.duck(false);
    if (screen === 'win') {
      $('win-text').textContent = L('Bravo, orquestra!', '¡Bravo, orquesta!', 'Bravo, orchestra!');
      return;
    }
    render();
  });
  window.addEventListener('mellis-mute', band.volume);
  function suspend() {
    if (screen === 'bow') band.stop();
    else if (timed() && !paused && (!firstVisit || loopOn)) togglePause();
    M.hush();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else if (screen === 'bow') { if (firstVisit) showFirstWin(); else enter('choose'); }
  });
  window.addEventListener('pagehide', suspend);
  if (firstVisit) {
    document.body.classList.add('first-round');
    initBand();
    patterns = [0, 0, 0];
    turn = 0;
    edited = false;
    usedCues = new Set();
    renderBand();
    enter('edit');
    setTimeout(() => { if (firstVisit && !loopOn && screen === 'edit' && turn === 0) say(); }, 450);
  } else {
    render();
  }
})();
