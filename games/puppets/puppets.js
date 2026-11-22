// Puppet Show — English practice from the school's "Back to School" unit.
// Build a puppet → answer "All about me" → the puppet hosts quiz scenes
// (feelings, weather, seasons, school things, numbers to 20, food, clothes,
// family: 6 of the 8 per round) → finale where she
// reads her own "All about me" out loud and the puppet lip-syncs to her voice.
(function () {
  const M = window.Mellis;
  const A = window.PuppetArt;
  const STORE = 'mellis.puppets';
  const SCENES = 6;
  const STAMPS = 3;   // shows finished in a unit → its costume
  const MS_PER_WORD = 300;

  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  // ---------- Units: one file each in units/ (see units/units.js), newest first ----------
  const U = window.PuppetUnits;
  const UNITS = U.list().map((u) => ({ ...u, topics: Object.keys(u.scenes) }));
  const MIX = { id: 'mix', icon: '🎲', name: { ca: 'Sorpresa!', es: '¡Sorpresa!', en: 'Surprise!' }, mix: true,
    poster: { from: '#a86bea', to: '#ff6fb5', props: '🎲✨🎩🌟' }, costume: U.extraCostumes.magic,
    topics: UNITS.flatMap((u) => u.topics.map((t) => u.id + ':' + t)) };

  const ABOUT = [
    { id: 'name', q: "What's your name?", sub: { ca: 'Com et dius?', es: '¿Cómo te llamas?', en: 'Type your name' } },
    { id: 'age', q: 'How old are you?', sub: { ca: 'Quants anys tens?', es: '¿Cuántos años tienes?', en: 'Pick a number' },
      opts: [5, 6, 7, 8, 9, 10].map((n) => ({ id: n, en: NUMS[n] })) },
    { id: 'colour', q: "What's your favourite colour?", sub: { ca: 'Quin és el teu color preferit?', es: '¿Cuál es tu color favorito?', en: 'Pick one' },
      opts: Object.keys(A.COLOURS).map((c) => ({ id: c, en: c, swatch: A.COLOURS[c] })) },
    { id: 'like', q: 'What food do you like?', sub: { ca: 'Quin menjar t\'agrada?', es: '¿Qué comida te gusta?', en: 'Pick one' }, opts: 'food' },
    { id: 'dislike', q: "What food don't you like?", sub: { ca: 'Quin menjar no t\'agrada?', es: '¿Qué comida no te gusta?', en: 'Pick one' }, opts: 'food' },
    { id: 'pet', q: "What's your favourite pet?", sub: { ca: 'Quin és el teu animal preferit?', es: '¿Cuál es tu mascota favorita?', en: 'Pick one' },
      opts: [['dog', '🐶'], ['cat', '🐱'], ['fish', '🐠'], ['rabbit', '🐰'], ['bird', '🐦'], ['hamster', '🐹'], ['horse', '🐴'], ['turtle', '🐢'], ['snake', '🐍']].map(([en, icon]) => ({ id: en, en, icon })) },
    { id: 'can', q: 'What can you do?', sub: { ca: 'Què saps fer?', es: '¿Qué sabes hacer?', en: 'Pick one' },
      opts: [['swim', '🏊'], ['dance', '💃'], ['sing', '🎤'], ['draw', '🎨'], ['ride a bike', '🚲'], ['jump', '🤸'], ['read', '📖'], ['run', '🏃'], ['cook', '🍳'],
      ['catch', '🤾'], ['hop', '🦘'], ['climb', '🧗'], ['play football', '⚽'], ['write', '✍️']].map(([en, icon]) => ({ id: en, en, icon })) },
  ];
  const FOOD = [['pizza', '🍕'], ['ice cream', '🍦'], ['apples', '🍎'], ['chocolate', '🍫'], ['carrots', '🥕'], ['bananas', '🍌'],
    ['broccoli', '🥦'], ['fish', '🐟'], ['tomatoes', '🍅'], ['cheese', '🧀'], ['pasta', '🍝'], ['onions', '🧅']].map(([en, icon]) => ({ id: en, en, icon }));

  const BUILD = [
    { id: 'colour', opts: Object.keys(A.COLOURS) },
    { id: 'eyes', opts: ['round', 'googly', 'sleepy', 'lashes'] },
    { id: 'hair', opts: ['none', 'spiky', 'curly', 'tuft', 'pigtails'] },
    { id: 'extra', opts: ['none', 'bow', 'hat', 'glasses', 'crown'] },
  ];

  const TEXT = {
    title: { ca: 'Teatre de titelles', es: 'Teatro de títeres', en: 'Puppet Show' },
    pick: { ca: 'Tria el teu titella', es: 'Elige tu títere', en: 'Choose your puppet' },
    newP: { ca: 'Nou titella', es: 'Nuevo títere', en: 'New puppet' },
    build: { ca: 'Fes el teu titella!', es: '¡Haz tu títere!', en: 'Make your puppet!' },
    mic: { ca: 'Llegeix en veu alta!', es: '¡Lee en voz alta!', en: 'Read it out loud!' },
    listening: { ca: "T'escolto... toca quan acabis", es: 'Te escucho... toca al terminar', en: "I'm listening... tap when done" },
    more: { ca: 'Llegeix-ho tot en veu alta!', es: '¡Léelo todo en voz alta!', en: 'Read it all out loud!' },
    noMic: { ca: 'Ja ho he llegit en veu alta!', es: '¡Ya lo he leído en voz alta!', en: 'I read it out loud!' },
    noMicNote: { ca: 'Sense micròfon: llegeix-ho en veu alta igualment!', es: 'Sin micrófono: ¡léelo en voz alta igualmente!', en: 'No microphone: read it out loud anyway!' },
    tapLine: { ca: 'Toca la frase per escoltar-la', es: 'Toca la frase para escucharla', en: 'Tap the sentence to hear it' },
    watch: { ca: "Mira l'espectacle!", es: '¡Mira el espectáculo!', en: 'Watch the show!' },
    play: { ca: "A l'escenari!", es: '¡Al escenario!', en: 'On stage!' },
    edit: { ca: 'Canviar', es: 'Cambiar', en: 'Change' },
    make: { ca: '🧵 Taller de titelles', es: '🧵 Taller de títeres', en: '🧵 Puppet workshop' },
    showTag: { ca: "🎭 L'espectacle", es: '🎭 El espectáculo', en: '🎭 The show' },
    saveP: { ca: '✅ Desar', es: '✅ Guardar', en: '✅ Save' },
    nou: { ca: 'NOU!', es: '¡NUEVO!', en: 'NEW!' },
    newCostume: { ca: 'Vestit nou!', es: '¡Disfraz nuevo!', en: 'New costume!' },
    stampsLeft: { ca: 'espectacles per al vestit', es: 'espectáculos para el disfraz', en: 'shows to the costume' },
    unit: { ca: 'Què practiquem avui?', es: '¿Qué practicamos hoy?', en: 'What shall we practise?' },
    sticker: { ca: 'Un adhesiu daurat per al teu titella!', es: '¡Una pegatina dorada para tu títere!', en: 'A golden sticker for your puppet!' },
  };

  const $ = (id) => document.getElementById(id);
  const { pick, shuffle } = M;
  const plain = (html) => html.replace(/<[^>]+>/g, '');

  // ---------- Saved puppets (one per twin) ----------
  const load = () => M.store.get(STORE, []);
  const save = (list) => { M.store.set(STORE, list); };
  let profiles = load();
  let current = null;   // the profile being built / played

  // ---------- Screens ----------
  let screen = 'wardrobe';
  function show(name) {
    screen = name;
    ['wardrobe', 'units', 'build', 'about', 'stage', 'finale'].forEach((s) => { $(s).hidden = s !== name; });
    $('win').hidden = true;
    if (name !== 'finale') releaseMic();
    window.scrollTo(0, 0);
  }

  // ---------- Puppet mouth ----------
  function setJaw(el, v) {
    const jaw = el && el.querySelector('.jaw'), cav = el && el.querySelector('.cavity');
    if (!jaw) return;
    jaw.setAttribute('transform', `translate(0 ${(v * 18).toFixed(1)})`);
    cav.setAttribute('height', (4 + v * 18).toFixed(1));
  }
  // The puppet in `el` says `text` (English voice) with a flapping mouth.
  let flap = 0;
  function talk(el, text, then) {
    clearInterval(flap);
    M.speak(plain(text), 'en', {
      onstart: () => {
        el.classList.add('talking');
        flap = setInterval(() => setJaw(el, Math.random() < 0.25 ? 0 : 0.35 + Math.random() * 0.65), 120);
      },
      onend: () => {
        clearInterval(flap);
        setJaw(el, 0);
        el.classList.remove('talking');
        if (then) then();
      },
    });
  }

  // ---------- Wardrobe ----------
  function renderWardrobe() {
    $('pick-label').textContent = M.t(TEXT.pick);
    $('cards').innerHTML = profiles.map((p, i) => `
      <div class="card">
        <button class="c-puppet" data-play="${i}" aria-label="${M.t(TEXT.play)}">${A.puppetSVG(p.puppet)}</button>
        <span class="c-name">${p.me.name || '?'}</span>
        <span class="c-stickers">${'⭐'.repeat(Math.min(p.stickers || 0, 10))}</span>
        <button class="c-play" data-play="${i}">🎭 ${M.t(TEXT.play)}</button>
        <button class="c-edit" data-edit="${i}">✏️ ${M.t(TEXT.edit)}</button>
      </div>`).join('') +
      (profiles.length < 4 ? `<button class="card new" id="new-card"><span class="plus">➕</span>${M.t(TEXT.newP)}</button>` : '');
  }
  $('cards').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    const play = e.target.closest('[data-play]');
    const isNew = e.target.closest('#new-card');
    if (!edit && !play && !isNew) return;
    M.sounds.pop();
    if (edit) { current = profiles[+edit.dataset.edit]; startBuild(); return; }
    if (isNew) {
      current = { id: Date.now(), puppet: { colour: pick(Object.keys(A.COLOURS)), eyes: 'round', hair: 'none', extra: 'none' }, me: { age: 7 }, stickers: 0 };
      startBuild();
      return;
    }
    current = profiles[+play.dataset.play];
    startUnits();
  });

  // ---------- Unit picker: newest unit big on top, then older units and the surprise mix ----------
  let unit = UNITS[0];
  function startUnits() { show('units'); renderUnits(); }
  function renderUnits() {
    $('unit-label').textContent = M.t(TEXT.unit);
    $('units-tag').textContent = M.t(TEXT.showTag);
    $('units-puppet').innerHTML = A.puppetSVG(current.puppet);
    const done = current.units || {};
    // each unit is a theatre poster: its pictures, 3 ticket stamps and the costume they unlock
    $('units-list').innerHTML = [...UNITS, MIX].map((u, i) => {
      const n = done[u.id] || 0, won = n >= STAMPS;
      const stamps = Array.from({ length: STAMPS }, (_, k) => `<span class="stamp${k < n ? ' on' : ''}">${k < n ? '🎟️' : ''}</span>`).join('');
      return `
      <button class="unit${i === 0 ? ' big' : ''}" data-u="${u.id}" style="--from:${u.poster.from};--to:${u.poster.to}">
        ${!n && !u.mix ? `<span class="u-new">${M.t(TEXT.nou)}</span>` : ''}
        <span class="u-icon">${u.icon}</span>
        <span class="u-main">
          <span class="u-name">${typeof u.name === 'string' ? u.name : M.t(u.name)}</span>
          <span class="u-props">${u.poster.props}</span>
          <span class="u-stamps">${stamps}${n > STAMPS ? `<span class="u-more">×${n}</span>` : ''}</span>
        </span>
        <span class="u-costume${won ? ' won' : ''}" title="${M.t(u.costume.name)}">${u.costume.emoji}${won ? '' : '<i>🔒</i>'}</span>
      </button>`;
    }).join('');
  }
  $('units-list').addEventListener('click', (e) => {
    const b = e.target.closest('.unit');
    if (!b) return;
    M.sounds.pop();
    unit = [...UNITS, MIX].find((u) => u.id === b.dataset.u);
    startRound();
  });

  // ---------- Builder ----------
  function startBuild() {
    show('build');
    $('build-label').textContent = M.t(TEXT.build);
    $('build-tag').textContent = M.t(TEXT.make) + ' · 1/2';
    renderBuild();
  }
  function unlockedCostumes(p) {
    const n = p.units || {};
    return [...UNITS, MIX].filter((u) => (n[u.id] || 0) >= STAMPS).map((u) => u.costume.id);
  }
  function renderBuild() {
    $('build-puppet').innerHTML = A.puppetSVG(current.puppet);
    const won = unlockedCostumes(current);
    const rows = won.length ? [...BUILD, { id: 'costume', opts: ['none', ...won] }] : BUILD;
    $('build-pickers').innerHTML = rows.map((row) => `<div class="prow">${row.opts.map((o) => {
      if (row.id === 'costume') {
        const on = (current.puppet.costume || 'none') === o ? ' on' : '';
        return `<button class="popt${on}" data-part="costume" data-v="${o}">${o === 'none' ? '✖️' : `<span class="thing-emoji">${U.costume(o).emoji}</span>`}</button>`;
      }
      const on = current.puppet[row.id] === o ? ' on' : '';
      if (row.id === 'colour') return `<button class="popt swatch${on}" data-part="colour" data-v="${o}" style="background:${A.COLOURS[o]}"></button>`;
      const preview = { ...current.puppet, [row.id]: o };
      const crop = row.id === 'eyes' ? '28 34 144 64' : '6 -26 188 120';
      const svg = o === 'none' ? '✖️' : A.puppetSVG(preview).replace(/viewBox="[^"]+"/, `viewBox="${crop}"`);
      return `<button class="popt${on}" data-part="${row.id}" data-v="${o}">${svg}</button>`;
    }).join('')}</div>`).join('');
  }
  $('build-pickers').addEventListener('click', (e) => {
    const b = e.target.closest('.popt');
    if (!b) return;
    current.puppet[b.dataset.part] = b.dataset.v;
    M.sounds.pop();
    renderBuild();
    const el = $('build-puppet');
    el.classList.remove('talking'); void el.offsetWidth;
    setJaw(el, 0.8); setTimeout(() => setJaw(el, 0), 180);
  });
  $('build-next').addEventListener('click', () => { M.sounds.pop(); startAbout(); });

  // ---------- All about me ----------
  let aboutIdx = 0;
  function startAbout() {
    aboutIdx = 0;
    show('about');
    renderAbout();
  }
  function renderAbout() {
    const step = ABOUT[aboutIdx];
    $('about-dots').innerHTML = ABOUT.map((_, i) => `<span class="${i < aboutIdx ? 'done' : i === aboutIdx ? 'now' : ''}"></span>`).join('');
    $('about-puppet').innerHTML = A.puppetSVG(current.puppet);
    $('about-tag').textContent = M.t(TEXT.make) + ' · 2/2';
    const last = aboutIdx === ABOUT.length - 1;
    $('about-next').textContent = last ? M.t(TEXT.saveP) : '➡️';
    $('about-next').classList.toggle('save', last);
    $('about-q').textContent = step.q;
    $('about-sub').textContent = M.t(step.sub);
    const body = $('about-body');
    if (step.id === 'name') {
      body.className = 'about-body wide';
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÍÏÒÓÚÜÇÑ'.split('');
      // ➡️ sits beside the name (not at the bottom) so it never covers the keyboard
      body.innerHTML = `<div class="name-row"><div class="name-box" id="name-box">${current.me.name || ''}&nbsp;</div>
        <button class="go name-go" id="name-go"${current.me.name ? '' : ' hidden'}>➡️</button></div>
        <div class="keys">${letters.map((l) => `<button class="key" data-k="${l}">${l}</button>`).join('')}<button class="key wide" data-k="del">⌫</button></div>`;
    } else {
      body.className = 'about-body';
      const opts = step.opts === 'food' ? FOOD : step.opts;
      body.innerHTML = opts.map((o) => {
        const on = current.me[step.id] === o.id ? ' on' : '';
        if (step.id === 'age') return `<button class="pick num${on}" data-v="${o.id}">${o.id}</button>`;
        const icon = o.swatch ? `<span class="p-swatch" style="background:${o.swatch}"></span>` : `<span class="p-icon">${o.icon}</span>`;
        return `<button class="pick${on}" data-v="${o.id}">${icon}${o.en}</button>`;
      }).join('');
    }
    $('about-next').hidden = step.id === 'name' || !current.me[step.id];
  }
  function sayAbout() { talk($('about-puppet'), ABOUT[aboutIdx].q); }
  $('about-say').addEventListener('click', () => { M.sounds.pop(); sayAbout(); });
  $('about-body').addEventListener('click', (e) => {
    const step = ABOUT[aboutIdx];
    const key = e.target.closest('.key');
    if (key) {
      M.sounds.flip();
      let n = current.me.name || '';
      if (key.dataset.k === 'del') n = n.slice(0, -1);
      else if (n.length < 12) n += key.dataset.k;
      current.me.name = n ? n[0] + n.slice(1).toLowerCase() : '';
      $('name-box').innerHTML = (current.me.name || '') + '&nbsp;';
      $('name-go').hidden = !current.me.name;
      return;
    }
    if (e.target.closest('#name-go')) { $('about-next').click(); return; }
    const b = e.target.closest('.pick');
    if (!b) return;
    const v = step.id === 'age' ? +b.dataset.v : b.dataset.v;
    current.me[step.id] = v;
    M.sounds.pop();
    renderAbout();
    talk($('about-puppet'), step.id === 'age' ? NUMS[v] : v);
  });
  $('about-next').addEventListener('click', () => {
    M.sounds.pop();
    if (aboutIdx < ABOUT.length - 1) { aboutIdx++; renderAbout(); sayAbout(); return; }
    // save and go to the wardrobe
    const i = profiles.findIndex((p) => p.id === current.id);
    if (i >= 0) profiles[i] = current; else profiles.push(current);
    save(profiles);
    show('wardrobe');
    renderWardrobe();
  });

  // ---------- Stage: quiz scenes ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => startRound() });
  let scenes = [], sceneIdx = 0, scene = null, busy = false, heard = {}, askTimer = 0;

  // topic ids are 'unit:topic' (the surprise mix) or plain 'topic' (one unit)
  function planScenes() {
    // a small unit repeats its topics (new questions each time), never the same topic twice in a row
    let list = [];
    while (list.length < SCENES) list = list.concat(shuffle(unit.topics.slice()).filter((t, i) => i || t !== list[list.length - 1]));
    const plan = list.slice(0, SCENES).map(makeScene);
    // "Teach the puppet": once per show (not the first scene) the puppet says something wrong on purpose
    const can = plan.map((s, i) => i).filter((i) => i > 0 && plan[i].claim && plan[i].opts.length >= 3);
    if (can.length) {
      const s = plan[pick(can)];
      s.teach = pick(s.opts.filter((o) => o !== s.ans));
      s.teachStep = 1;
    }
    return plan;
  }

  // the stage is painted with the backdrop of the unit the scene comes from
  function paintBackdrop(b) {
    const c = $('stage-curtains');
    c.style.setProperty('--sky', b.sky);
    c.style.setProperty('--ground', b.ground);
    $('backdrop').textContent = b.props;
  }

  function makeScene(topicId) {
    const [uid, topic] = topicId.includes(':') ? topicId.split(':') : [unit.id, topicId];
    const u = U.get(uid);
    return { ...u.scenes[topic]({ puppet: current.puppet }), topic, unit: uid };
  }

  function startRound() {
    round.start();
    scenes = planScenes();
    sceneIdx = 0;
    heard = {};
    scored = false;
    lastWon = null;
    show('stage');
    $('host-puppet').innerHTML = A.puppetSVG(current.puppet);
    nextScene();
  }

  function nextScene() {
    document.querySelectorAll('.flying').forEach((f) => f.remove());
    scene = scenes[sceneIdx];
    busy = false;
    $('scene-dots').innerHTML = scenes.map((_, i) => `<span class="${i < sceneIdx ? 'done' : i === sceneIdx ? 'now' : ''}"></span>`).join('');
    $('scene').innerHTML = scene.stage;
    paintBackdrop(U.get(scene.unit).backdrop);
    $('host-puppet').style.visibility = scene.speakerStage ? 'hidden' : '';
    if (scene.teachStep === 1) {
      // the puppet is wrong: she says No! and then puts it right
      $('question').innerHTML = `😜 ${scene.claim(scene.teach)}`;
      $('options').style.gridTemplateColumns = '';
      $('options').innerHTML = '<button class="opt teach-no" data-v="__no">✋ No!</button><button class="opt teach-yes" data-v="__yes">👍 Yes!</button>';
      speaker().classList.remove('talking');
      clearTimeout(askTimer);
      askTimer = setTimeout(() => talk(speaker(), 'Look! ' + plain($('question').innerHTML.replace('😜 ', ''))), 250);
      return;
    }
    renderOptions();
    speaker().classList.remove('talking');
    clearTimeout(askTimer);
    askTimer = setTimeout(() => talk(speaker(), scene.q), 250);
  }
  function renderOptions() {
    $('question').innerHTML = scene.q;
    const opts = $('options');
    opts.style.gridTemplateColumns = scene.cols === 3 ? '1fr 1fr 1fr' : scene.cols === 1 ? '1fr' : '';
    opts.innerHTML = scene.opts.map((o) => scene.pic
      ? `<button class="opt pic" data-v="${o}">${scene.pic(o)}</button>`
      : `<button class="opt" data-v="${o}">${scene.label ? scene.label(o) : o}</button>`).join('');
  }
  // she caught the puppet's mistake (or it was revealed): "Oops!", then the real question
  function teachFixed(revealed) {
    scene.teachStep = 2;
    clearTimeout(askTimer);
    if (!revealed) M.sounds.match();
    const el = speaker();
    el.classList.add('move-squash');
    setTimeout(() => el.classList.remove('move-squash'), 760);
    talk(el, revealed ? `No, I was wrong! ${plain(scene.q)}` : `Oops! Thank you! ${plain(scene.q)}`);
    renderOptions();
    busy = false;
  }
  // in the feelings scene the big puppet on the stage is the one talking
  window.__puppetScene = () => scene; // for automated testing
  window.__puppetTopic = (topic) => { scenes[sceneIdx] = makeScene(topic); nextScene(); }; // test hook: swap the current scene ('u1:food' or 'food')
  window.__puppetTeach = () => { scene.teach = scene.opts.find((o) => o !== scene.ans); scene.teachStep = 1; nextScene(); }; // test hook
  function speaker() { return scene && scene.speakerStage ? $('scene').firstElementChild : $('host-puppet'); }

  $('say').addEventListener('click', () => { M.sounds.pop(); talk(speaker(), scene.teachStep === 1 ? plain($('question').innerHTML.replace('😜 ', '')) : scene.q); });

  $('options').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || busy || round.busy || b.classList.contains('used')) return;
    if (scene.teachStep === 1) {
      busy = true;
      if (b.dataset.v === '__no') { teachFixed(false); return; }
      b.classList.add('used');
      round.wrong('teach' + sceneIdx).then(({ reveal }) => { if (reveal) teachFixed(true); else busy = false; });
      return;
    }
    if (b.dataset.v !== String(scene.ans)) {
      b.classList.add('used');
      busy = true;
      round.wrong('scene' + sceneIdx).then(({ reveal }) => {
        if (!reveal) { busy = false; return; }
        right(true);
      });
      return;
    }
    busy = true;
    right(false);
  });

  // Correct (or revealed) answer: glow, the puppet says the full sentence, next scene.
  function right(revealed) {
    const btn = [...$('options').children].find((x) => String(x.dataset.v) === String(scene.ans));
    btn.classList.add('reveal');
    if (!revealed) M.sounds.match();
    if (scene.fly) flyIntoBag(btn);
    if (scene.line) heard[scene.topic] = scene.line;   // one per topic, so the finale never contradicts itself
    if (scene.act && !scene.speakerStage) setTimeout(() => actOut(scene.act), revealed ? 600 : 950);
    setTimeout(() => talk(speaker(), scene.a, () => setTimeout(advance, 500)), revealed ? 600 : 300);
  }
  function advance() {
    sceneIdx++;
    if (sceneIdx < scenes.length) nextScene();
    else startFinale();
  }
  // The host puppet acts the answer out (after the shared cheer): hop, twirl, climb... with a prop
  function actOut(act) {
    const el = $('host-puppet');
    el.classList.add('act-' + act.anim);
    let prop = null;
    if (act.prop) {
      prop = document.createElement('span');
      prop.className = 'act-prop';
      prop.textContent = act.prop;
      el.appendChild(prop);
    }
    M.sounds.boing();
    setTimeout(() => { el.classList.remove('act-' + act.anim); if (prop) prop.remove(); }, 1400);
  }
  function flyIntoBag(btn) {
    const target = () => (scene.fly === 'host' ? $('host-puppet') : $('bag'));
    const from = btn.getBoundingClientRect(), to = target().getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'flying';
    f.innerHTML = btn.innerHTML;
    f.style.left = from.left + from.width / 2 - 35 + 'px';
    f.style.top = from.top + 10 + 'px';
    document.body.appendChild(f);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 3 - from.top;
    f.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx / 2}px, ${dy - 60}px) scale(1.1)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0.6 }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => {
      f.remove();
      const bag = target();
      if (bag) bag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2, .85)' }, { transform: 'scale(1)' }], { duration: 300 });
    }, 720);
  }

  // ---------- Finale: All about me show ----------
  let lines = [], lineIdx = 0, recordings = [], micMode = 'unknown';

  function makeLines() {
    const me = current.me;
    return [
      `Hello! My name is <b>${me.name}</b>.`,
      `I am <b>${NUMS[me.age]}</b> years old.`,
      `My favourite colour is <b>${me.colour}</b>.`,
      `I like <b>${me.like}</b>.`,
      `I don't like <b>${me.dislike}</b>.`,
      `My favourite pet is a <b>${me.pet}</b>.`,
      `I can <b>${me.can}</b>.`,
      // + 2 sentences from the unit she just played (when the scenes gave some)
      ...shuffle(Object.values(heard)).slice(0, 2).map((l) => `<b>${l}</b>`),
    ];
  }

  function startFinale() {
    lines = makeLines();
    lineIdx = 0;
    recordings.forEach((u) => u && URL.revokeObjectURL(u));
    recordings = [];
    show('finale');
    $('showtime').textContent = 'Show time! 🎭';
    $('final-puppet').innerHTML = A.puppetSVG(current.puppet);
    $('watch').hidden = true;
    renderLine();
  }
  function renderLine() {
    const done = lineIdx >= lines.length;
    $('line').innerHTML = done ? '👏👏👏' : lines[lineIdx];
    $('line-sub').textContent = done ? '' : `${lineIdx + 1} / ${lines.length} · ${M.t(TEXT.tapLine)}`;
    $('mic').parentElement.hidden = done;
    $('watch').hidden = !done;
    $('watch-label').textContent = M.t(TEXT.watch);
    if (!live) {
      $('mic-label').textContent = M.t(micMode === 'none' ? TEXT.noMic : TEXT.mic);
      $('meter').hidden = true;
      $('meter-fill').style.width = '0%';
    }
    $('mic-note').textContent = M.t(TEXT.noMicNote);
    $('mic-note').hidden = micMode !== 'none';
  }
  $('line').addEventListener('click', () => { if (lineIdx < lines.length && !live) talk($('final-puppet'), lines[lineIdx]); });

  function lineRead() {
    M.sounds.match();
    lineIdx++;
    setTimeout(renderLine, 300);
  }

  // Microphone: voice meter + recording (same tested logic as Contes en veu alta)
  let stream = null, actx = null, analyser = null, recorder = null, live = false, raf = 0, meterProgress = () => 0;
  async function ensureMic() {
    if (stream) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
      const AC = window.AudioContext || window.webkitAudioContext;
      actx = new AC();
      if (actx.state === 'suspended') await actx.resume();
      analyser = actx.createAnalyser();
      analyser.fftSize = 1024;
      actx.createMediaStreamSource(stream).connect(analyser);
      return true;
    } catch (e) { return false; }
  }
  function releaseMic() {
    stopListening(false);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (actx) actx.close();
    stream = actx = analyser = null;
  }
  const words = (html) => plain(html).split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

  async function startListening() {
    if (!(await ensureMic())) { micMode = 'none'; renderLine(); return; }
    micMode = 'ok';
    live = true;
    const at = lineIdx;
    const needed = Math.max(1800, words(lines[at]) * MS_PER_WORD);
    if (window.MediaRecorder) {
      try {
        const rec = recorder = new MediaRecorder(stream);
        const parts = [];
        rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
        rec.onstop = () => {
          if (!parts.length) return;
          recordings[at] = URL.createObjectURL(new Blob(parts, { type: rec.mimeType || parts[0].type || 'audio/webm' }));
        };
        rec.start();
      } catch (e) { recorder = null; }
    }
    $('mic').classList.add('live');
    $('mic-label').textContent = M.t(TEXT.listening);
    $('meter').hidden = false;
    $('mic-note').hidden = true;
    const buf = new Float32Array(analyser.fftSize);
    const t0 = performance.now();
    let last = t0, floor = Infinity, threshold = 0.02, voiced = 0, lastVoice = 0, fullAt = 0, amp = 0;
    (function tick(now) {
      if (!live) return;
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const dt = now - last;
      last = now;
      if (rms < floor) { floor = rms; threshold = Math.min(0.06, Math.max(0.012, floor * 3 + 0.008)); }
      if (rms > threshold) lastVoice = now;
      if (now - lastVoice < 200) voiced += dt;
      const talkNow = now - lastVoice < 120 ? Math.min(1, rms * 8) : 0;
      amp += (talkNow * 0.5 - amp) * 0.25;
      setJaw($('final-puppet'), talkNow);           // the puppet mouths along
      move($('final-puppet'), amp, now);             // ...and wiggles a little
      const progress = Math.min(1, voiced / needed);
      $('meter-fill').style.width = (progress * 100).toFixed(1) + '%';
      if (progress >= 1 && !fullAt) fullAt = now;
      if (fullAt && (now - lastVoice > 900 || now - fullAt > 5000)) { stopListening(true); return; }
      if (now - t0 > 120000) { stopListening(false); return; }
      raf = requestAnimationFrame(tick);
    })(t0);
    meterProgress = () => voiced / needed;
  }
  function stopListening(done) {
    if (!live) return;
    live = false;
    cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    $('mic').classList.remove('live');
    setJaw($('final-puppet'), 0);
    move($('final-puppet'), 0, 0);
    if (done) lineRead(); else renderLine();
  }
  $('mic').addEventListener('click', () => {
    if (micMode === 'none') { lineRead(); return; }
    if (!live) { M.sounds.pop(); startListening(); return; }
    if (meterProgress() >= 0.8) { stopListening(true); return; }
    stopListening(false);
    M.sounds.miss();
    $('mic-note').textContent = M.t(TEXT.more);
    $('mic-note').hidden = false;
  });

  // Playback: curtains open, her recordings play in a squeaky "puppet voice",
  // the puppet bounces / sways / waves to her voice, and the show ends with a surprise.
  let playing = false;
  async function watchShow() {
    if (playing) return;
    playing = true;
    $('watch').hidden = true;
    releaseMic();          // free the mic first so iOS plays through the speaker
    const stage = $('final-curtains'), el = $('final-puppet');
    el.innerHTML = A.puppetSVG(current.puppet);
    $('audience').classList.remove('cheer');
    stage.classList.add('closed');
    await wait(900);
    stage.classList.remove('closed');
    await wait(700);
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    if (ctx.state === 'suspended') await ctx.resume();
    for (let i = 0; i < lines.length; i++) {
      $('line').innerHTML = lines[i];
      $('line-sub').textContent = '';
      if (recordings[i]) await playWithLips(ctx, recordings[i], el);
      else await new Promise((r) => talk(el, lines[i], r));   // no recording → the puppet says it
      if (i < lines.length - 1) await danceMove(el);
    }
    ctx.close();
    $('line').innerHTML = '🎉';
    await bigFinish(el);
    $('audience').classList.add('cheer');
    throwFlowers();
    M.sounds.win();
    M.confetti();
    $('line').innerHTML = '👏👏👏';
    playing = false;
    setTimeout(finish, 2600);
  }

  // Voice-driven body motion: bounce, sway, squash and arms up.
  function move(el, amp, t) {
    const svg = el.querySelector('svg.puppet');
    if (!svg) return;
    svg.style.transform = amp > 0.02
      ? `translateY(${(-amp * 22).toFixed(1)}px) rotate(${(Math.sin(t / 160) * amp * 12).toFixed(1)}deg) scale(${(1 + amp * 0.1).toFixed(3)}, ${(1 - amp * 0.06).toFixed(3)})`
      : '';
    const l = svg.querySelector('.arm-l'), r = svg.querySelector('.arm-r');
    if (l) l.setAttribute('transform', `rotate(${(amp * 70 + Math.sin(t / 120) * amp * 20).toFixed(1)} 37 154)`);
    if (r) r.setAttribute('transform', `rotate(${(-amp * 70 - Math.cos(t / 120) * amp * 20).toFixed(1)} 163 154)`);
  }

  function playWithLips(ctx, url, el) {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      // squeaky puppet voice: faster + higher (pitch is not preserved)
      audio.preservesPitch = false;
      audio.webkitPreservesPitch = false;
      audio.mozPreservesPitch = false;
      audio.playbackRate = 1.3;
      const src = ctx.createMediaElementSource(audio);
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      src.connect(an);
      an.connect(ctx.destination);
      const buf = new Float32Array(an.fftSize);
      let raf2 = 0, amp = 0;
      const loop = (t) => {
        an.getFloatTimeDomainData(buf);
        let s = 0;
        for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const target = Math.min(1, Math.sqrt(s / buf.length) * 9);
        amp += (target - amp) * 0.35;                // smooth so it wobbles instead of jitters
        setJaw(el, target);
        move(el, amp, t || performance.now());
        raf2 = requestAnimationFrame(loop);
      };
      const end = () => { cancelAnimationFrame(raf2); setJaw(el, 0); move(el, 0, 0); resolve(); };
      audio.onended = end;
      audio.onerror = end;
      audio.play().then(() => loop()).catch(end);
    });
  }

  // A quick silly move between lines
  function danceMove(el) {
    const m = pick(['move-hop', 'move-wiggle', 'move-twirl', 'move-squash']);
    el.classList.add(m);
    M.sounds.boing();
    return wait(750).then(() => el.classList.remove(m));
  }

  // ---------- The big finish: a different funny ending each time ----------
  let lastEnding = '';
  function sayP(text) { return new Promise((r) => talk($('final-puppet'), text, r)); }
  async function bigFinish(el, force) {
    const p = current.puppet;
    const options = ['sneeze', 'spin', 'burp', 'jump'];
    if (p.hair !== 'none' || p.extra !== 'none') options.push('bow', 'bow');
    let ending;
    do { ending = force || pick(options); } while (!force && ending === lastEnding && options.length > 1);
    lastEnding = ending;
    window.__lastEnding = ending; // for automated testing

    if (ending === 'bow') {
      await sayP('Thank you, thank you!');
      el.classList.add('end-bow');
      M.sounds.boing();
      await wait(1300);
      await sayP('Oops!');
      await wait(400);
    } else if (ending === 'sneeze') {
      el.classList.add('end-sneeze-build');
      await sayP('Aaah... aaah...');
      el.classList.remove('end-sneeze-build');
      el.classList.add('end-sneeze');
      M.sounds.sneeze();
      M.confetti();
      await sayP('ACHOO!');
      await wait(700);
      await sayP('Excuse me!');
    } else if (ending === 'spin') {
      el.classList.add('end-spin');
      M.sounds.giggle();
      await wait(1500);
      el.classList.remove('end-spin');
      el.innerHTML = A.puppetSVG(p, 'dizzy');
      el.classList.add('end-dizzy');
      await sayP("Wheee! I'm so dizzy!");
      await wait(600);
    } else if (ending === 'burp') {
      el.classList.add('end-burp');
      setJaw(el, 1);
      M.sounds.raspberry();
      puff(el);
      await wait(900);
      setJaw(el, 0);
      await sayP('Oh! Excuse me!');
      await wait(300);
    } else {
      el.classList.add('end-jump');
      M.sounds.boing();
      await wait(1700);
      await sayP('Ta-da!');
    }
    await wait(300);
    ['end-bow', 'end-sneeze', 'end-dizzy', 'end-burp', 'end-jump'].forEach((c) => el.classList.remove(c));
  }
  window.__bigFinish = (name) => { lastEnding = ''; return bigFinish($('final-puppet'), name); }; // for testing
  function puff(el) {
    const f = document.createElement('span');
    f.className = 'puff';
    f.textContent = '💨';
    el.appendChild(f);
    setTimeout(() => f.remove(), 1400);
  }
  function throwFlowers() {
    const stage = $('final-curtains');
    for (let i = 0; i < 9; i++) {
      const f = document.createElement('span');
      f.className = 'flower';
      f.textContent = pick(['🌹', '💐', '🌸', '⭐', '🌷']);
      f.style.left = 10 + Math.random() * 80 + '%';
      f.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
      stage.appendChild(f);
      setTimeout(() => f.remove(), 3200);
    }
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  $('watch').addEventListener('click', () => { M.sounds.pop(); watchShow(); });
  window.__finish = () => finish(); // test hook: jump to the end of the show

  // ---------- End ----------
  let lastStars = 0, scored = false, lastWon = null;
  function finish() {
    lastStars = round.stars();
    // count the show once (watching it again from the win box must not add stamps or stickers)
    let won = null;
    if (!scored) {
      scored = true;
      const before = (current.units || {})[unit.id] || 0;
      current.units = { ...(current.units || {}), [unit.id]: before + 1 };
      won = before + 1 === STAMPS ? unit.costume : null;    // the 3rd stamp unlocks the unit's costume
      if (won) current.puppet = { ...current.puppet, costume: won.id };
      if (lastStars === 3) current.stickers = (current.stickers || 0) + 1;
      lastWon = won;
    }
    won = lastWon;
    const i = profiles.findIndex((p) => p.id === current.id);
    if (i >= 0) { profiles[i] = current; save(profiles); }
    $('win-text').textContent = 'Bravo! 👏';
    $('win-stars').innerHTML = M.starsHTML(lastStars);
    $('win-puppet').innerHTML = A.puppetSVG({ ...current.puppet, extra: lastStars === 3 && (current.puppet.costume || 'none') === 'none' ? 'crown' : current.puppet.extra }, 'happy');
    $('sticker').hidden = lastStars !== 3;
    $('sticker').textContent = '⭐ ' + M.t(TEXT.sticker);
    renderWinStamps();
    if (won) M.confetti();
    $('win').hidden = false;
  }
  function renderWinStamps() {
    const n = current.units[unit.id], won = lastWon;
    $('win-stamps').innerHTML = Array.from({ length: STAMPS }, (_, k) => `<span class="stamp${k < n ? ' on' : ''}${k === n - 1 ? ' fresh' : ''}">${k < n ? '🎟️' : ''}</span>`).join('') +
      (n < STAMPS ? ` <span class="u-left">${STAMPS - n} ${M.t(TEXT.stampsLeft)} ${unit.costume.emoji}</span>` : '');
    $('costume-won').hidden = !won;
    if (won) $('costume-won').textContent = `${won.emoji} ${M.t(TEXT.newCostume)} ${M.t(won.name)}`;
  }
  $('replay-show').addEventListener('click', () => { M.sounds.pop(); $('win').hidden = true; watchShow(); });
  $('again').addEventListener('click', () => { M.sounds.pop(); startUnits(); });
  $('to-wardrobe').addEventListener('click', () => { M.sounds.pop(); show('wardrobe'); renderWardrobe(); });

  // ---------- Language & start ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    if (screen === 'wardrobe') renderWardrobe();
    if (screen === 'units') renderUnits();
    if (screen === 'build') { $('build-label').textContent = M.t(TEXT.build); $('build-tag').textContent = M.t(TEXT.make) + ' · 1/2'; }
    if (screen === 'about') renderAbout();
    if (screen === 'finale') renderLine();
    if (!$('win').hidden) { $('sticker').textContent = '⭐ ' + M.t(TEXT.sticker); renderWinStamps(); }
  }
  M.mountControls($('controls'));
  M.onLang(renderText);
  show('wardrobe');
  renderText();
})();
