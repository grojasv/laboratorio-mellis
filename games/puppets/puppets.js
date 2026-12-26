// Puppet Show (Teatre de titelles) — Marionette puppets on strings, «El meu espectacle» custom shows,
// folk-tale plays in English, school units (u1, u2), interactive topic packs (house, farm, body, toys),
// and All about me finale.
(function () {
  const M = window.Mellis;
  const A = window.PuppetArt;
  const PM = window.PuppetMarionette;
  const PA = window.PuppetPlayArt;
  const PD = window.PuppetPlaysData;
  const PP = window.PuppetPlays;
  const STORE = 'mellis.puppets';
  const SHOWS_STORE = 'mellis.puppets.shows';
  const DEMO_STORE = 'mellis.puppets.demoSeen';
  const MAX_CUSTOM_SHOWS = 6;
  const MAX_SHOW_SEC = 60;
  const SCENES = 6;
  const STAMPS = 3;   // shows finished in a unit → its costume
  const MS_PER_WORD = 300;

  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  // ---------- Units: school units (order > 0) and extra topic packs (extra: true, order < 0) ----------
  const U = window.PuppetUnits;
  const ALL_UNITS = U.list().map((u) => ({ ...u, topics: Object.keys(u.scenes) }));
  const SCHOOL_UNITS = ALL_UNITS.filter((u) => !u.extra);
  const EXTRA_UNITS = ALL_UNITS.filter((u) => u.extra);
  const MIX = { id: 'mix', icon: '🎲', name: { ca: 'Sorpresa!', es: '¡Sorpresa!', en: 'Surprise!' }, mix: true,
    poster: { from: '#a86bea', to: '#ff6fb5', props: '🎲✨🎩🌟' }, costume: U.extraCostumes.magic,
    topics: ALL_UNITS.flatMap((u) => u.topics.map((t) => u.id + ':' + t)) };

  const ABOUT = [
    { id: 'name', q: "What's your name?", sub: { ca: 'Com et dius?', es: '¿Cómo te llamas?', en: 'Type your name' } },
    { id: 'age', q: 'How old are you?', sub: { ca: 'Quants anys tens?', es: '¿Cuántos años tienes?', en: 'Pick a number' },
      opts: [5, 6, 7, 8, 9, 10].map((n) => ({ id: n, en: NUMS[n] })) },
    { id: 'colour', q: "What's your favourite colour?", sub: { ca: 'Quin és el teu color preferit?', es: '¿Cuál es tu color favorito?', en: 'Pick one' },
      opts: Object.keys(A.COLOURS).map((c) => ({ id: c, en: c, swatch: A.COLOURS[c] })) },
    { id: 'like', q: 'What food do you like?', sub: { ca: "Quin menjar t'agrada?", es: '¿Qué comida te gusta?', en: 'Pick one' }, opts: 'food' },
    { id: 'dislike', q: "What food don't you like?", sub: { ca: "Quin menjar no t'agrada?", es: '¿Qué comida no te gusta?', en: 'Pick one' }, opts: 'food' },
    { id: 'pet', q: "What's your favourite pet?", sub: { ca: 'Quin és el teu animal preferit?', es: '¿Cuál es tu animal favorito?', en: 'Pick one' },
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
    newP: { ca: 'Titella nou', es: 'Títere nuevo', en: 'New puppet' },
    build: { ca: 'Fes el teu titella!', es: '¡Haz tu títere!', en: 'Make your puppet!' },
    mic: { ca: 'Llegeix en veu alta!', es: '¡Lee en voz alta!', en: 'Read it out loud!' },
    listening: { ca: "T'escolt... toca quan acabis", es: 'Te escucho... toca al terminar', en: "I'm listening... tap when done" },
    more: { ca: 'Llegeix-ho tot en veu alta!', es: '¡Léelo todo en voz alta!', en: 'Read it all out loud!' },
    noMic: { ca: 'Ja ho he llegit en veu alta!', es: '¡Ya lo he leído en voz alta!', en: 'I\'ve read it out loud!' },
    noMicNote: { ca: 'Sense micròfon: llegeix-ho en veu alta igualment!', es: 'Sin micrófono: ¡léelo en voz alta igualmente!', en: 'No microphone: read it out loud anyway!' },
    tapLine: { ca: 'Toca la frase per escoltar-la', es: 'Toca la frase para escucharla', en: 'Tap the sentence to hear it' },
    watch: { ca: "Mira l'espectacle!", es: '¡Mira el espectáculo!', en: 'Watch the show!' },
    play: { ca: "A l'escenari!", es: '¡Al escenario!', en: 'On stage!' },
    edit: { ca: 'Canvia', es: 'Cambiar', en: 'Change' },
    make: { ca: '🧵 Taller de titelles', es: '🧵 Taller de títeres', en: '🧵 Puppet workshop' },
    showTag: { ca: "🎭 L'espectacle", es: '🎭 El espectáculo', en: '🎭 The show' },
    saveP: { ca: '✅ Desa', es: '✅ Guardar', en: '✅ Save' },
    nou: { ca: 'NOU!', es: '¡NUEVO!', en: 'NEW!' },
    newCostume: { ca: 'Vestit nou!', es: '¡Disfraz nuevo!', en: 'New costume!' },
    stampsLeft: { ca: 'espectacles per al vestit', es: 'espectáculos para el disfraz', en: 'shows for a costume' },
    unit: { ca: 'Què feim avui?', es: '¿Qué hacemos hoy?', en: 'What shall we play?' },
    freeCta: { ca: 'Juga amb els titelles de fil!', es: '¡Juega con los títeres de hilo!', en: 'Play with string puppets!' },
    tabPlays: { ca: '🎬 Obres', es: '🎬 Obras', en: '🎬 Plays' },
    tabUnits: { ca: '🎒 Unitats', es: '🎒 Unidades', en: '🎒 Units' },
    tabFree: { ca: '🧵 Fil', es: '🧵 Hilo', en: '🧵 Strings' },
    extraHeading: { ca: '✨ Més temes en anglès', es: '✨ Más temas en inglés', en: '✨ More English topics' },
    freeTag: { ca: '🧵 Titelles de fil', es: '🧵 Títeres de hilo', en: '🧵 String puppets' },
    freeSwap: { ca: 'Canvia de parella', es: 'Cambiar de pareja', en: 'Swap partner' },
    freeBow: { ca: 'Reverència!', es: '¡Reverencia!', en: 'Take a bow!' },
    freeRec: { ca: 'Grava', es: 'Grabar', en: 'Record' },
    freeStop: { ca: 'Atura', es: 'Parar', en: 'Stop' },
    freeMyShow: { ca: 'El meu espectacle', es: 'Mi espectáculo', en: 'My show' },
    watchPlay: { ca: 'Mira', es: 'Ver', en: 'Watch' },
    playNow: { ca: 'Actua!', es: '¡Actúa!', en: 'Perform!' },
  };
  TEXT.more.es = '¡Léelo todo en voz alta!';

  const $ = (id) => document.getElementById(id);
  const { pick, shuffle } = M;
  const plain = (html) => html.replace(/<[^>]+>/g, '');

  // ---------- Saved puppets (backward-compatible normalizer for old/partial profiles) ----------
  function normalizeProfile(raw, idx) {
    const p = raw && typeof raw === 'object' ? raw : {};
    const me = p.me && typeof p.me === 'object' ? { ...p.me } : {};
    if (!me.name && typeof p.name === 'string') me.name = p.name;
    if (!me.age) me.age = 7;
    if (!me.colour) me.colour = (p.puppet && p.puppet.colour) || p.color || 'pink';
    if (!me.like) me.like = 'pizza';
    if (!me.dislike) me.dislike = 'broccoli';
    if (!me.pet) me.pet = 'dog';
    if (!me.can) me.can = 'dance';
    const puppet = p.puppet && typeof p.puppet === 'object' ? { ...p.puppet } : {};
    if (!puppet.colour) puppet.colour = p.color || me.colour || 'blue';
    if (!puppet.eyes) puppet.eyes = 'round';
    if (!puppet.hair) puppet.hair = 'none';
    if (!puppet.extra) puppet.extra = 'none';
    return {
      ...p,
      id: p.id || (1700000000 + idx),
      puppet,
      me,
      stickers: Number(p.stickers) || 0,
      units: p.units && typeof p.units === 'object' ? { ...p.units } : {},
    };
  }
  const load = () => {
    const arr = M.store.get(STORE, []);
    return Array.isArray(arr) ? arr.map(normalizeProfile) : [];
  };
  const save = (list) => { M.store.set(STORE, list); };
  let profiles = load();
  let current = profiles[0] || null;
  // What there was before the theatre was on the island: before() in games.js counts this, so that the plays from now on bring their own prizes only
  if (!M.store.get(STORE + '.old', null)) {
    const plays = M.store.get(STORE + '.plays', {}) || {};
    M.store.set(STORE + '.old', { plays: Object.fromEntries(Object.keys(plays).map((k) => [k, { stars: (plays[k] && plays[k].stars) || 0 }])), list: profiles.map((p) => ({ units: p.units })) });
  }

  // ---------- Screens ----------
  const ALL_SCREENS = ['wardrobe', 'units', 'freestage', 'play-cast', 'play-rehearse', 'play-perform', 'opening-night', 'build', 'about', 'stage', 'finale'];
  let screen = 'wardrobe';
  let freeStage = null;

  function show(name) {
    screen = name;
    ALL_SCREENS.forEach((s) => { const el = $(s); if (el) el.hidden = s !== name; });
    $('win').hidden = true;
    $('poster-win').hidden = true;
    const tip = document.getElementById('word-gloss');
    if (tip) tip.hidden = true;
    if (name !== 'finale') releaseMic();
    if (name !== 'freestage') {
      stopFreeShowRecording(false);
      freePlaybackAbort = true;
      if (freeStage) { freeStage.destroy(); freeStage = null; }
    }
    if (!name.startsWith('play-') && name !== 'opening-night' && playsCtrl) playsCtrl.cleanup();
    window.scrollTo(0, 0);
  }

  // ---------- Play controller ----------
  const playsCtrl = PP.createController({
    showScreen: show,
    getProfile: () => current || profiles[0] || normalizeProfile({}, 0),
    getProfiles: () => profiles,
    onExitToLobby: () => { lobbyTab = 'plays'; startUnits(); },
    onSaveProfile: (p) => {
      const i = profiles.findIndex((x) => x.id === p.id);
      if (i >= 0) { profiles[i] = p; save(profiles); }
    },
  });

  // ---------- Puppet mouth ----------
  function setJaw(el, v) {
    const jaw = el && el.querySelector('.jaw'), cav = el && el.querySelector('.cavity');
    if (!jaw) return;
    jaw.setAttribute('transform', `translate(0 ${(v * 18).toFixed(1)})`);
    cav.setAttribute('height', (4 + v * 18).toFixed(1));
  }
  let flap = 0;
  function talk(el, text, then) {
    clearInterval(flap);
    M.speak(plain(text), 'en', {
      rate: 0.85,   // the phone's voice, whatever they say: the clips are the twins', never a puppet's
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
    $('freestage-cta-label').textContent = M.t(TEXT.freeCta);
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
      current = normalizeProfile({ id: Date.now(), puppet: { colour: pick(Object.keys(A.COLOURS)), eyes: 'round', hair: 'none', extra: 'none' }, me: { age: 7 }, stickers: 0 }, profiles.length);
      startBuild();
      return;
    }
    current = profiles[+play.dataset.play];
    startUnits();
  });
  $('open-freestage').addEventListener('click', () => {
    M.sounds.pop();
    if (!current) current = profiles[0] || normalizeProfile({ puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola' } }, 0);
    startFreeStage();
  });

  // ---------- Free Marionette Stage + «El meu espectacle» (C12 + C13) ----------
  const FREE_BGS = [
    { id: 'theatre', icon: '🎭' },
    { id: 'farm', icon: '🚜' },
    { id: 'forest', icon: '🌲' },
    { id: 'cottage', icon: '🏠' },
    { id: 'castle', icon: '🏰' },
  ];
  const FREE_PARTNERS = ['pig3', 'wolf', 'grandad', 'goldilocks', 'babyBear', 'gingerbread', 'fox', 'cat'];
  let freeBg = 'theatre';
  let freeTwo = true;
  let freePartnerIdx = 0;

  // «El meu espectacle» recording & playback state
  let freeRecActive = false;
  let freeRecStart = 0;
  let freeRecTick = 0;
  let freeRecStream = null;
  let freeRecRecorder = null;
  let freeRecChunks = [];
  let freeDrawerOpen = false;
  let freePlaybackAbort = false;

  const getCustomShows = () => {
    const arr = M.store.get(SHOWS_STORE, []);
    return Array.isArray(arr) ? arr : [];
  };
  const saveCustomShows = (arr) => M.store.set(SHOWS_STORE, arr);

  function freePartnerDescriptor(p1) {
    if (!freeTwo) return null;
    const twin = profiles.find((pr) => pr.id !== p1.id);
    if (twin && freePartnerIdx === 0) return { kind: 'twin', profileId: twin.id, name: twin.me.name || '' };
    const partnerId = FREE_PARTNERS[(freePartnerIdx - (twin ? 1 : 0) + FREE_PARTNERS.length) % FREE_PARTNERS.length];
    return { kind: 'folk', roleId: partnerId, name: '' };
  }

  function startFreeStage() {
    show('freestage');
    $('free-pit').hidden = true;
    $('free-curtains').classList.remove('closed', 'lights-down');
    freeDrawerOpen = false;
    renderFreeStageChrome();
    mountFreeStage();
    // C13: First-visit animated finger demo (shows walk, jump, bow — then never bugs her again!)
    if (!M.store.get(DEMO_STORE, false)) {
      M.store.set(DEMO_STORE, true);
      setTimeout(() => { if (screen === 'freestage' && freeStage) freeStage.runFingerDemo('p1'); }, 450);
    }
  }

  function renderFreeStageChrome() {
    $('free-tag').textContent = M.t(TEXT.freeTag);
    $('free-swap-label').textContent = M.t(TEXT.freeSwap);
    $('free-bow-label').textContent = M.t(TEXT.freeBow);
    $('free-count').textContent = freeTwo ? '✌️ 2' : '☝️ 1';
    $('free-rec').classList.toggle('is-rec', freeRecActive);
    if (!freeRecActive) $('free-rec-label').textContent = M.t(TEXT.freeRec);
    $('free-bgs').innerHTML = FREE_BGS.map((b) =>
      `<button class="bg-chip${b.id === freeBg ? ' on' : ''}" data-bg="${b.id}" aria-label="${b.id}">${b.icon}</button>`
    ).join('');
    const shows = getCustomShows();
    $('free-shows-btn').hidden = !shows.length;
    $('free-shows-count').textContent = String(shows.length);
    renderFreeShowsDrawer(shows);
  }

  function renderFreeShowsDrawer(shows) {
    const el = $('free-shows-drawer');
    if (!freeDrawerOpen || !shows.length) { el.hidden = true; return; }
    el.hidden = false;
    const bgIcon = (id) => (FREE_BGS.find((b) => b.id === id) || FREE_BGS[0]).icon;
    el.innerHTML = shows.map((sh, idx) => `
      <div class="custom-show-chip">
        <button class="cs-play" data-show-play="${sh.id}">▶️ ${bgIcon(sh.bg)} #${shows.length - idx} · ${sh.sec}s${sh.star ? ' · ' + sh.star : ''}</button>
        <button class="cs-del" data-show-del="${sh.id}" aria-label="delete">🗑️</button>
      </div>`).join('');
  }

  function mountFreeStage(customActors) {
    if (freeStage) freeStage.destroy();
    const bgId = (customActors && customActors.bg) || freeBg;
    freeStage = PM.createStage($('free-stage-box'), {
      interactive: !customActors,
      backdropHTML: PA.backdropSVG(bgId),
      onAction(kind, actorId) {
        if (kind === 'bow') freeStage.spawnBurst('🌹', actorId === 'p1' ? 30 : 70, 38);
      },
    });
    const p1 = (customActors && customActors.p1) || current || profiles[0] || normalizeProfile({ puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola' } }, 0);
    const partner = customActors ? customActors.p2 : freePartnerDescriptor(p1);
    freeStage.addActor({
      id: 'p1',
      svg: A.puppetSVG(p1.puppet, null, { marionette: true }),
      x: partner ? 0.32 : 0.5,
      y: 0.87,
      label: p1.me.name || '',
    });
    if (partner) {
      let svg;
      if (partner.kind === 'twin') {
        const tw = profiles.find((pr) => String(pr.id) === String(partner.profileId)) || p1;
        svg = A.puppetSVG(tw.puppet, null, { marionette: true });
      } else {
        svg = PA.castSVG(partner.roleId, null);
      }
      freeStage.addActor({ id: 'p2', svg, x: 0.70, y: 0.87, label: partner.name || '' });
    }
    window.__freeStage = freeStage;
  }

  async function startFreeShowRecording() {
    if (freeRecActive || !freeStage) return;
    freeRecActive = true;
    freeRecStart = performance.now();
    freeRecChunks = [];
    freeDrawerOpen = false;
    freeStage.startRecording();

    // Optional mic recording — if unavailable/denied, still records full 60s movement!
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
      try {
        freeRecStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, autoGainControl: true } });
        freeRecRecorder = new MediaRecorder(freeRecStream);
        freeRecRecorder.ondataavailable = (e) => { if (e.data.size) freeRecChunks.push(e.data); };
        freeRecRecorder.start();
      } catch (e) {
        freeRecStream = null;
        freeRecRecorder = null;
      }
    }
    renderFreeStageChrome();
    const updateTimer = () => {
      if (!freeRecActive) return;
      const elapsed = Math.min(MAX_SHOW_SEC, Math.floor((performance.now() - freeRecStart) / 1000));
      $('free-rec-label').textContent = `${M.t(TEXT.freeStop)} ${elapsed}s`;
      if (elapsed >= MAX_SHOW_SEC) stopFreeShowRecording(true);
    };
    updateTimer();
    freeRecTick = setInterval(updateTimer, 250);
  }

  async function stopFreeShowRecording(saveAndPlay) {
    if (!freeRecActive) return;
    freeRecActive = false;
    clearInterval(freeRecTick);
    const sec = Math.max(1, Math.min(MAX_SHOW_SEC, Math.round((performance.now() - freeRecStart) / 1000)));
    const rec = freeStage ? freeStage.stopRecording() : { frames: [], touched: false };

    let audioBlob = null;
    if (freeRecRecorder && freeRecRecorder.state !== 'inactive') {
      audioBlob = await new Promise((resolve) => {
        const r = freeRecRecorder;
        r.onstop = () => {
          resolve(freeRecChunks.length ? new Blob(freeRecChunks, { type: r.mimeType || freeRecChunks[0].type || 'audio/webm' }) : null);
        };
        try { r.stop(); } catch (e) { resolve(null); }
      });
    }
    if (freeRecStream) { freeRecStream.getTracks().forEach((t) => t.stop()); freeRecStream = null; }
    freeRecRecorder = null;
    renderFreeStageChrome();

    if (!saveAndPlay) return;
    const p1 = current || profiles[0] || normalizeProfile({}, 0);
    const partner = freePartnerDescriptor(p1);
    const id = 'free-' + Date.now();
    const meta = {
      id,
      bg: freeBg,
      sec,
      star: p1.me.name || '',
      p1Id: p1.id,
      p1Puppet: p1.puppet,
      p2: partner,
      hasAudio: !!audioBlob,
      createdAt: Date.now(),
    };
    await PP.saveShowRecord(id, { frames: rec.frames || [], blob: audioBlob, meta });
    let list = [meta, ...getCustomShows()];
    while (list.length > MAX_CUSTOM_SHOWS) {
      const dropped = list.pop();
      if (dropped) PP.deleteShowRecord(dropped.id);
    }
    saveCustomShows(list);
    renderFreeStageChrome();
    playCustomShow(id);
  }

  async function playCustomShow(showId) {
    const list = getCustomShows();
    const meta = list.find((s) => s.id === showId);
    const rec = await PP.loadShowRecord(showId);
    if (!meta || !rec) return;

    freePlaybackAbort = false;
    freeDrawerOpen = false;
    renderFreeStageChrome();

    const p1Prof = profiles.find((pr) => String(pr.id) === String(meta.p1Id)) || { puppet: meta.p1Puppet, me: { name: meta.star || '' } };
    mountFreeStage({ bg: meta.bg, p1: p1Prof, p2: meta.p2 });

    const wrap = $('free-curtains');
    const knocksEl = $('free-knocks');
    const pitEl = $('free-pit');
    const audEl = $('free-audience');
    pitEl.hidden = false;
    audEl.innerHTML = PA.audienceSVG();
    audEl.classList.remove('cheer', 'giggle');
    wrap.classList.add('lights-down', 'closed');

    // Curtain + 3 theatrical knocks
    knocksEl.hidden = false;
    for (let k = 1; k <= 3; k++) {
      if (freePlaybackAbort) break;
      knocksEl.innerHTML = `<span class="knock-ring">${'✊ '.repeat(k).trim()}</span>`;
      PP.playKnock();
      await wait(M.calm ? 180 : 420);
    }
    knocksEl.hidden = true;
    wrap.classList.remove('closed');
    await wait(M.calm ? 160 : 500);
    wrap.classList.remove('lights-down');

    if (!freePlaybackAbort && freeStage) {
      const frames = rec.frames || [];
      if (frames.length >= 2) freeStage.startPlayback(frames);
      const durationMs = frames.length >= 2 ? Math.max(1200, frames[frames.length - 1].t) : (meta.sec || 2) * 1000;
      if (rec.blob) {
        await new Promise((resolve) => {
          const url = URL.createObjectURL(rec.blob);
          const audio = new Audio(url);
          const done = () => { URL.revokeObjectURL(url); resolve(); };
          audio.onended = done;
          audio.onerror = done;
          audio.play().catch(done);
          setTimeout(() => { if (!audio.paused) { audio.pause(); done(); } }, durationMs + 1500);
        });
      } else {
        await wait(Math.min(durationMs, 60000));
      }
      if (freeStage) freeStage.stopPlayback();
    }

    // Bows + Audience applause!
    if (!freePlaybackAbort && freeStage) {
      for (const id of freeStage.actors.keys()) freeStage.triggerBow(id, true);
      audEl.classList.add('cheer');
      PP.playApplause();
      M.sounds.win();
      M.confetti();
      await wait(M.calm ? 500 : 1800);
    }
    pitEl.hidden = true;
    if (screen === 'freestage') mountFreeStage();
  }

  $('free-back').addEventListener('click', () => {
    M.sounds.pop();
    stopFreeShowRecording(false);
    freePlaybackAbort = true;
    if (profiles.length) startUnits();
    else { show('wardrobe'); renderWardrobe(); }
  });
  $('free-count').addEventListener('click', () => {
    if (freeRecActive) return;
    M.sounds.pop(); freeTwo = !freeTwo; renderFreeStageChrome(); mountFreeStage();
  });
  $('free-bgs').addEventListener('click', (e) => {
    const b = e.target.closest('.bg-chip');
    if (!b || freeRecActive) return;
    M.sounds.pop();
    freeBg = b.dataset.bg;
    renderFreeStageChrome();
    if (freeStage) freeStage.setBackdrop(PA.backdropSVG(freeBg));
  });
  $('free-swap').addEventListener('click', () => {
    if (freeRecActive) return;
    M.sounds.pop();
    freeTwo = true;
    freePartnerIdx = (freePartnerIdx + 1) % (FREE_PARTNERS.length + (profiles.length > 1 ? 1 : 0));
    renderFreeStageChrome();
    mountFreeStage();
  });
  $('free-bow').addEventListener('click', () => {
    if (!freeStage) return;
    M.sounds.match();
    for (const id of freeStage.actors.keys()) {
      freeStage.triggerBow(id, true);
      setTimeout(() => freeStage && freeStage.triggerBow(id, false), 1200);
    }
    freeStage.spawnBurst('💐', 35, 32);
    freeStage.spawnBurst('🌹', 65, 28);
  });
  $('free-rec').addEventListener('click', () => {
    M.sounds.pop();
    if (!freeRecActive) startFreeShowRecording();
    else stopFreeShowRecording(true);
  });
  $('free-shows-btn').addEventListener('click', () => {
    M.sounds.pop();
    freeDrawerOpen = !freeDrawerOpen;
    renderFreeStageChrome();
  });
  $('free-shows-drawer').addEventListener('click', (e) => {
    const playBtn = e.target.closest('[data-show-play]');
    if (playBtn) { M.sounds.pop(); playCustomShow(playBtn.dataset.showPlay); return; }
    const delBtn = e.target.closest('[data-show-del]');
    if (delBtn) {
      M.sounds.pop();
      const id = delBtn.dataset.showDel;
      PP.deleteShowRecord(id);
      saveCustomShows(getCustomShows().filter((s) => s.id !== id));
      renderFreeStageChrome();
    }
  });

  // ---------- Theatre Lobby (Plays / Units + Topic Packs / Free Stage) ----------
  let unit = SCHOOL_UNITS[0] || ALL_UNITS[0];
  let lobbyTab = 'plays';

  function startUnits() { show('units'); renderUnits(); }
  function renderUnits() {
    if (!current) current = profiles[0] || normalizeProfile({}, 0);
    $('unit-label').textContent = M.t(TEXT.unit);
    $('units-tag').textContent = M.t(TEXT.showTag);
    $('units-puppet').innerHTML = A.puppetSVG(current.puppet);
    $('tab-plays').textContent = M.t(TEXT.tabPlays);
    $('tab-units').textContent = M.t(TEXT.tabUnits);
    $('tab-free').textContent = M.t(TEXT.tabFree);

    ['plays', 'units', 'free'].forEach((t) => {
      const btn = $('tab-' + t);
      if (btn) btn.classList.toggle('on', lobbyTab === t);
    });
    $('panel-plays').hidden = lobbyTab !== 'plays';
    $('panel-units').hidden = lobbyTab !== 'units';

    // Render Plays (Theatre door posters — A2: shows EVERY twin's saved show!)
    $('plays-list').innerHTML = PD.PLAYS.map((pl) => {
      const entries = playsCtrl.getPlayEntries(pl.id, profiles);
      const myEntry = entries.find((e) => String(e.profileId) === String(current.id)) || entries[0] || null;
      const bestStars = entries.reduce((m, e) => Math.max(m, (e.info && e.info.stars) || 0), 0);
      const gold = bestStars === 3;
      const lead = PA.castSVG(pl.posterCast[0], pl.posterCast[0] === 'player' ? current : null);
      const co = PA.castSVG(pl.posterCast[1], pl.posterCast[1] === 'player' ? current : null);
      const watchBtns = entries.map((e) => {
        const who = e.info && e.info.starName ? e.info.starName : (e.profile && e.profile.me && e.profile.me.name) || '';
        const label = entries.length > 1 && who ? who : (who ? `${M.t(TEXT.watchPlay)} · ${who}` : M.t(TEXT.watchPlay));
        return `<button class="pc-watch" data-watch-id="${pl.id}" data-profile-id="${e.profileId}">▶️ ${label}</button>`;
      }).join('');
      return `<div class="play-card${gold ? ' is-gold' : ''}" style="--pfrom:${pl.poster.from};--pto:${pl.poster.to}">
        <div class="pc-art" data-play-id="${pl.id}">
          <div class="pc-char">${lead}</div>
          <div class="pc-char">${co}</div>
        </div>
        <div class="pc-body">
          <div class="pc-title">${pl.icon} ${M.t(pl.title)}</div>
          <div class="pc-sub">${M.t(pl.tagline)}</div>
          <div class="pc-stars">${myEntry && myEntry.info && myEntry.info.stars ? '⭐'.repeat(myEntry.info.stars) : (bestStars ? '⭐'.repeat(bestStars) : '')}</div>
          <div class="pc-btns">
            <button class="pc-go" data-play-id="${pl.id}">🎭 ${M.t(TEXT.playNow)}</button>
            ${watchBtns}
          </div>
        </div>
      </div>`;
    }).join('');

    // Render School Units + Surprise + Extra Topic Packs
    const done = current.units || {};
    const unitCard = (u, isBig) => {
      const n = done[u.id] || 0, won = n >= STAMPS;
      const stamps = Array.from({ length: STAMPS }, (_, k) => `<span class="stamp${k < n ? ' on' : ''}">${k < n ? '🎟️' : ''}</span>`).join('');
      return `
      <button class="unit${isBig ? ' big' : ''}" data-u="${u.id}" style="--from:${u.poster.from};--to:${u.poster.to}">
        ${!n && !u.mix && !u.extra ? `<span class="u-new">${M.t(TEXT.nou)}</span>` : ''}
        <span class="u-icon">${u.icon}</span>
        <span class="u-main">
          <span class="u-name">${typeof u.name === 'string' ? u.name : M.t(u.name)}</span>
          <span class="u-props">${u.poster.props}</span>
          <span class="u-stamps">${stamps}${n > STAMPS ? `<span class="u-more">×${n}</span>` : ''}</span>
        </span>
        <span class="u-costume${won ? ' won' : ''}" title="${M.t(u.costume.name)}">${u.costume.emoji}${won ? '' : '<i>🔒</i>'}</span>
      </button>`;
    };
    const schoolHTML = [...SCHOOL_UNITS, MIX].map((u, i) => unitCard(u, i === 0)).join('');
    const extraHTML = EXTRA_UNITS.length
      ? `<p class="units-divider">${M.t(TEXT.extraHeading)}</p>` + EXTRA_UNITS.map((u) => unitCard(u, false)).join('')
      : '';
    $('units-list').innerHTML = schoolHTML + extraHTML;
  }

  $('units-back').addEventListener('click', () => { M.sounds.pop(); show('wardrobe'); renderWardrobe(); });
  document.querySelector('.lobby-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.ltab');
    if (!b) return;
    M.sounds.pop();
    if (b.dataset.tab === 'free') { startFreeStage(); return; }
    lobbyTab = b.dataset.tab;
    renderUnits();
  });
  $('plays-list').addEventListener('click', (e) => {
    const watchBtn = e.target.closest('[data-watch-id]');
    if (watchBtn) {
      M.sounds.pop();
      playsCtrl.rewatchPlay(watchBtn.dataset.watchId, watchBtn.dataset.profileId);
      return;
    }
    const goBtn = e.target.closest('[data-play-id]');
    if (!goBtn) return;
    M.sounds.pop();
    playsCtrl.startPlay(goBtn.dataset.playId);
  });
  $('units-list').addEventListener('click', (e) => {
    const b = e.target.closest('.unit');
    if (!b) return;
    M.sounds.pop();
    unit = [...ALL_UNITS, MIX].find((u) => u.id === b.dataset.u);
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
    const n = (p && p.units) || {};
    return [...ALL_UNITS, MIX].filter((u) => (n[u.id] || 0) >= STAMPS).map((u) => u.costume.id);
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
    const i = profiles.findIndex((p) => p.id === current.id);
    if (i >= 0) profiles[i] = current; else profiles.push(current);
    save(profiles);
    show('wardrobe');
    renderWardrobe();
  });

  // ---------- Stage: quiz & interactive DO scenes (School units & Extra topic packs) ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => startRound() });
  let scenes = [], sceneIdx = 0, scene = null, busy = false, heard = {}, askTimer = 0;

  function planScenes() {
    let list = [];
    while (list.length < SCENES) list = list.concat(shuffle(unit.topics.slice()).filter((t, i) => i || t !== list[list.length - 1]));
    const plan = list.slice(0, SCENES).map(makeScene);
    const can = plan.map((s, i) => i).filter((i) => i > 0 && plan[i].claim && plan[i].opts.length >= 3);
    if (can.length) {
      const s = plan[pick(can)];
      s.teach = pick(s.opts.filter((o) => o !== s.ans));
      s.teachStep = 1;
    }
    return plan;
  }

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

  function tappableQuestion(html) {
    return String(html || '').split(/(<[^>]+>)/g).map((part) =>
      part.startsWith('<') ? part : PP.tappableHTML(part)
    ).join('');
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
      $('stage').classList.remove('is-do');
      $('options').hidden = false;
      $('question').innerHTML = `😜 ${tappableQuestion(scene.claim(scene.teach))}`;
      $('options').style.gridTemplateColumns = '';
      $('options').innerHTML = '<button class="opt teach-no" data-v="__no">✋ No!</button><button class="opt teach-yes" data-v="__yes">👍 Yes!</button>';
      speaker().classList.remove('talking');
      clearTimeout(askTimer);
      askTimer = setTimeout(() => talk(speaker(), 'Look! ' + plain($('question').innerHTML.replace('😜 ', ''))), 250);
      return;
    }
    renderOptions();
    if (scene.interactive === 'drag') wireDragScene();
    speaker().classList.remove('talking');
    clearTimeout(askTimer);
    askTimer = setTimeout(() => talk(speaker(), scene.q), 250);
  }

  function renderOptions() {
    $('question').innerHTML = tappableQuestion(scene.q);
    const opts = $('options');
    const isDo = !!scene.interactive;
    $('stage').classList.toggle('is-do', isDo);
    opts.hidden = isDo;
    opts.style.gridTemplateColumns = scene.cols === 3 ? '1fr 1fr 1fr' : scene.cols === 1 ? '1fr' : '';
    opts.innerHTML = scene.opts.map((o) => scene.pic
      ? `<button class="opt pic" data-v="${o}">${scene.pic(o)}</button>`
      : `<button class="opt" data-v="${o}">${scene.label ? scene.label(o) : o}</button>`).join('');
  }

  // D17: Interactive DO scenes — tap on drawn dollhouse/farm/puppet OR drag teddy/toy to in/on/under!
  function submitStageValue(val, hitEl) {
    if (!scene || busy || round.busy || scene.teachStep === 1) return;
    if (String(val) !== String(scene.ans)) {
      if (hitEl) hitEl.classList.add('hit-wrong');
      const optBtn = [...$('options').children].find((x) => String(x.dataset.v) === String(val));
      if (optBtn) optBtn.classList.add('used');
      busy = true;
      round.wrong('scene' + sceneIdx).then(({ reveal }) => {
        if (!reveal) { busy = false; return; }
        right(true);
      });
      return;
    }
    busy = true;
    right(false);
  }

  $('scene').addEventListener('click', (e) => {
    if (!scene || !scene.interactive || busy || round.busy || scene.teachStep === 1) return;
    const hit = e.target.closest('[data-hit]');
    if (!hit) return;
    submitStageValue(hit.dataset.hit, hit);
  });

  function wireDragScene() {
    const dragEl = $('scene').querySelector('.drag-item, .drag-toy');
    if (!dragEl) return;
    dragEl.style.cursor = 'grab';
    dragEl.style.touchAction = 'none';
    let dragging = false, sx = 0, sy = 0;
    dragEl.addEventListener('pointerdown', (e) => {
      if (busy || round.busy || scene.teachStep === 1) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      dragEl.classList.add('dragging');
      if (dragEl.setPointerCapture) try { dragEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    dragEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const svg = dragEl.closest('svg');
      let dx = e.clientX - sx, dy = e.clientY - sy;
      if (svg) {
        const r = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        if (r.width && vb.width) { dx = dx * (vb.width / r.width); dy = dy * (vb.height / r.height); }
        dragEl.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      } else {
        dragEl.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(1.12)`;
      }
    });
    dragEl.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      dragEl.classList.remove('dragging');
      dragEl.removeAttribute('transform');
      dragEl.style.transform = '';
      const zones = [...$('scene').querySelectorAll('.drop-zone[data-hit]')];
      const hit = zones.find((z) => {
        const r = z.getBoundingClientRect();
        return e.clientX >= r.left - 14 && e.clientX <= r.right + 14 && e.clientY >= r.top - 14 && e.clientY <= r.bottom + 14;
      });
      if (hit) submitStageValue(hit.dataset.hit, hit);
    });
  }

  function teachFixed(revealed) {
    scene.teachStep = 2;
    clearTimeout(askTimer);
    if (!revealed) M.sounds.match();
    const el = speaker();
    el.classList.add('move-squash');
    setTimeout(() => el.classList.remove('move-squash'), 760);
    talk(el, revealed ? `No, I was wrong! ${plain(scene.q)}` : `Oops! Thank you! ${plain(scene.q)}`);
    renderOptions();
    if (scene.interactive === 'drag') wireDragScene();
    busy = false;
  }
  window.__puppetScene = () => scene;
  window.__puppetTopic = (topic) => { scenes[sceneIdx] = makeScene(topic); nextScene(); };
  window.__puppetTeach = () => { scene.teach = scene.opts.find((o) => o !== scene.ans); scene.teachStep = 1; nextScene(); };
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
    submitStageValue(b.dataset.v, null);
  });

  function right(revealed) {
    const btn = [...$('options').children].find((x) => String(x.dataset.v) === String(scene.ans));
    if (btn) btn.classList.add('reveal');
    const hitEl = $('scene').querySelector(`[data-hit="${scene.ans}"]`);
    if (hitEl) hitEl.classList.add('hit-ok');
    if (scene.onRightStage) {
      $('scene').innerHTML = scene.onRightStage();
    }
    if (scene.interactive === 'touch-laugh') {
      // Item 6: Each body part on HER puppet does its own funny reaction!
      const part = String(scene.ans);
      const gag = {
        ears:  { emoji: '🎵', cls: 'move-wiggle', snd: 'giggle' },
        head:  { emoji: '🎩', cls: 'move-hop',    snd: 'boing' },
        eyes:  { emoji: '👀', cls: 'move-twirl',  snd: 'giggle', feel: 'dizzy' },
        nose:  { emoji: '🔴', cls: 'move-squash', snd: 'boing',  redNose: true },
        mouth: { emoji: '😂', cls: 'move-wiggle', snd: 'giggle', feel: 'happy' },
        hands: { emoji: '👏', cls: 'move-hop',    snd: 'match' },
        feet:  { emoji: '🦶', cls: 'move-hop',    snd: 'boing' },
      }[part] || { emoji: '😂', cls: 'move-wiggle', snd: 'giggle' };
      if (gag.feel) $('scene').innerHTML = A.touchPuppetSVG(current.puppet, gag.feel);
      if (gag.redNose) {
        const noseDot = $('scene').querySelector('.tp-nose circle');
        if (noseDot) { noseDot.setAttribute('fill', '#ff3b4e'); noseDot.setAttribute('r', '18'); }
      }
      const pWrap = $('scene').querySelector('.touch-puppet-svg, .touch-puppet');
      if (pWrap) pWrap.classList.add(gag.cls);
      if (M.sounds[gag.snd]) M.sounds[gag.snd]();
      const burst = document.createElement('span');
      burst.className = 'm-burst';
      burst.textContent = gag.emoji;
      burst.style.left = '50%'; burst.style.top = '28%';
      $('scene').appendChild(burst);
      setTimeout(() => burst.remove(), 1100);
    } else if (!revealed) {
      M.sounds.match();
    }
    if (scene.fly && btn) flyIntoBag(btn);
    if (scene.line) heard[scene.topic] = scene.line;
    if (scene.act && !scene.speakerStage) setTimeout(() => actOut(scene.act), revealed ? 600 : 950);
    setTimeout(() => talk(speaker(), scene.a, () => setTimeout(advance, 500)), revealed ? 600 : 300);
  }
  function advance() {
    sceneIdx++;
    if (sceneIdx < scenes.length) nextScene();
    else startFinale();
  }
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
    const tgt = target();
    if (!tgt) return;
    const from = btn.getBoundingClientRect(), to = tgt.getBoundingClientRect();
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

  // ---------- Finale: All about me show (100% preserved!) ----------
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
    if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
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
      setJaw($('final-puppet'), talkNow);
      move($('final-puppet'), amp, now);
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

  let playing = false;
  async function watchShow() {
    if (playing) return;
    playing = true;
    $('watch').hidden = true;
    releaseMic();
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
      else await new Promise((r) => talk(el, lines[i], r));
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
        amp += (target - amp) * 0.35;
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

  function danceMove(el) {
    const m = pick(['move-hop', 'move-wiggle', 'move-twirl', 'move-squash']);
    el.classList.add(m);
    M.sounds.boing();
    return wait(750).then(() => el.classList.remove(m));
  }

  let lastEnding = '';
  function sayP(text) { return new Promise((r) => talk($('final-puppet'), text, r)); }
  async function bigFinish(el, force) {
    const p = current.puppet;
    const options = ['sneeze', 'spin', 'burp', 'jump'];
    if (p.hair !== 'none' || p.extra !== 'none') options.push('bow', 'bow');
    let ending;
    do { ending = force || pick(options); } while (!force && ending === lastEnding && options.length > 1);
    lastEnding = ending;
    window.__lastEnding = ending;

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
      await sayP('Atishoo!');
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
  window.__bigFinish = (name) => { lastEnding = ''; return bigFinish($('final-puppet'), name); };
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
  window.__finish = () => finish();

  // Back buttons on play screens
  $('play-cast-back').addEventListener('click', () => { M.sounds.pop(); lobbyTab = 'plays'; startUnits(); });
  $('play-reh-back').addEventListener('click', () => { M.sounds.pop(); lobbyTab = 'plays'; startUnits(); });
  $('play-perf-back').addEventListener('click', () => { M.sounds.pop(); lobbyTab = 'plays'; startUnits(); });

  // ---------- End of unit show ----------
  let lastStars = 0, scored = false, lastWon = null;
  function finish() {
    lastStars = round.stars();
    let won = null;
    if (!scored) {
      scored = true;
      M.world.win('puppets', lastStars);           // the prize of the island is saved before anything moves
      const before = (current.units || {})[unit.id] || 0;
      current.units = { ...(current.units || {}), [unit.id]: before + 1 };
      won = before + 1 === STAMPS ? unit.costume : null;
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
    renderWinStamps();
    M.world.gift($('gift'), 'puppets');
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
  $('again').addEventListener('click', () => { M.sounds.pop(); lobbyTab = 'units'; startUnits(); });
  $('to-wardrobe').addEventListener('click', () => { M.sounds.pop(); show('wardrobe'); renderWardrobe(); });

  // ---------- Language & start ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    if (screen === 'wardrobe') renderWardrobe();
    if (screen === 'units') renderUnits();
    if (screen === 'freestage') renderFreeStageChrome();
    if (screen === 'build') { $('build-label').textContent = M.t(TEXT.build); $('build-tag').textContent = M.t(TEXT.make) + ' · 1/2'; }
    if (screen === 'about') renderAbout();
    if (screen === 'finale') renderLine();
    if (playsCtrl) playsCtrl.refreshLang();
    if (!$('win').hidden) renderWinStamps();
  }
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.world.shadow($('for-prize'), 'puppets');

  // Quick URL deep-links: ?screen=freestage | ?play=turnip | ?tab=units (tests), ?watch=turnip&who=<puppet id> (the poster at the door
  // of the island's theatre: straight to the film of her show)
  const qs = new URLSearchParams(location.search);
  if (qs.get('screen') === 'freestage') {
    if (!current) current = normalizeProfile({ puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola' } }, 0);
    startFreeStage();
  } else if (qs.get('play')) {
    if (!current) current = normalizeProfile({ puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola' } }, 0);
    playsCtrl.startPlay(qs.get('play'), { skipCast: qs.get('cast') === '0' });
  } else if (qs.get('watch') && current) {
    current = profiles.find((x) => String(x.id) === qs.get('who')) || current;
    playsCtrl.rewatchPlay(qs.get('watch'), current.id);
  } else if (qs.get('tab') === 'units') {
    if (!current) current = normalizeProfile({ puppet: { colour: 'pink', eyes: 'lashes', hair: 'pigtails', extra: 'bow' }, me: { name: 'Lola' } }, 0);
    lobbyTab = 'units';
    startUnits();
  } else {
    show('wardrobe');
  }
  renderText();
})();
