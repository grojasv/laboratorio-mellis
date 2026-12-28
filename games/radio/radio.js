(function () {
  const M = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const STORIES = window.RADIO_STORIES;
  const FAMILY_KEY = 'mellis.passport.family';     // shared with the passport, so member ids match
  const PENDING_KEY = 'mellis.passport.pending';   // a book for the passport to pre-fill
  const MAX_SHOWS = 5;
  const NEW_PLAYS = ['whisper', 'button', 'sock'];   // «NOU!» until she opens each one
  const OPENED_KEY = 'mellis.radio.opened';        // story ids
  const RATE = 22050;                              // final show: mono, 22 kHz WAV (plays everywhere)
  // No hearts here: reading aloud is creative, there are no wrong answers.

  const TEXT = {
    title: L('Ràdio Mellis', 'Radio Mellis', 'Radio Mellis'),
    mine: L('Les nostres emissions', 'Nuestras emisiones', 'Our shows'),
    who: L('Qui llegeix?', '¿Quién lee?', "Who's reading?"),
    roles: L('Repartim els papers!', '¡Repartimos los papeles!', "Let's hand out the parts!"),
    spin: L('Gira!', '¡Gira!', 'Spin!'),
    start: L('Som-hi!', '¡Vamos!', "Let's go!"),
    yourTurn: { ca: (n) => `${n}, et toca!`, es: (n) => `¡${n}, te toca!`, en: (n) => `${n}, your turn!` },
    hold: L('Mantén pitjat i llegeix', 'Mantén pulsado y lee', 'Hold and read'),
    holdMore: L('Mantén pitjat mentre llegeixes!', '¡Mantén pulsado mientras lees!', 'Keep holding while you read!'),
    recording: L('Gravant...', 'Grabando...', 'Recording...'),
    noMic: L('Sense micròfon: llegiu en veu alta i el telèfon farà les veus al final.', 'Sin micrófono: leed en voz alta y el teléfono hará las voces al final.', 'No microphone: read aloud and the phone will do the voices at the end.'),
    next: L('Següent', 'Siguiente', 'Next'),
    making: L("Preparam l'emissió...", 'Preparando la emisión...', 'Getting the show ready...'),
    onAir: L('EN DIRECTE', 'EN DIRECTO', 'ON AIR'),
    done: L('Fi de l\'emissió!', '¡Fin de la emisión!', "That's the show!"),
    share: L('Comparteix', 'Compartir', 'Share'),
    passport: L('Al passaport', 'Al pasaporte', 'To the passport'),
    again: L('Una altra', 'Otra', 'Another'),
    listen: L('Escolta', 'Escuchar', 'Listen'),
    resume: L('Continua el teatre', 'Continuar el teatro', 'Carry on with the play'),
    hear: L('Escolta la frase', 'Escuchar la frase', 'Hear the line'),
    quiet: L("Avui l'antena no ha sentit cap veu. El paquet vos espera!", 'Hoy la antena no ha oído ninguna voz. ¡El paquete os espera!', 'The aerial heard no voices today. Your parcel is waiting!'),
    retry: L('Tornam-hi!', '¡Otra vez!', 'Try again!'),
    isNew: L('NOU!', '¡NUEVO!', 'NEW!'),
    reader: L('Lector', 'Lector', 'Reader'),
    cast: L('Repartiment', 'Reparto', 'Starring'),
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const say = (t, o) => M.speak(M.spoken(t), M.lang, o);
  function family() {
    const f = M.store.get(FAMILY_KEY, null);
    return f && f.length ? f : [{ id: 'm1', e: '👧', name: '' }, { id: 'm2', e: '👧🏻', name: '' }, { id: 'm3', e: '👩', name: '' }, { id: 'm4', e: '👨', name: '' }];
  }
  const memberName = (m) => m.name || m.e;
  const memberLabel = (m) => (m.name ? `${m.e} ${m.name}` : m.e);
  const words = (t) => t.split(/\s+/).filter(Boolean).length;

  // ---------- Saved shows (IndexedDB: audio is too big for localStorage) ----------
  function db(name = 'mellis-radio') {
    return new Promise((res, rej) => {
      if (!window.indexedDB) { rej(new Error('no idb')); return; }
      const r = indexedDB.open(name, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('shows', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function idb(mode, fn, name) {
    const d = await db(name);
    return new Promise((res, rej) => {
      const tx = d.transaction('shows', mode);
      const out = fn(tx.objectStore('shows'));
      d.close();
      tx.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      tx.onabort = () => rej(tx.error);
      tx.onerror = () => rej(tx.error);
    });
  }
  const allShows = () => idb('readonly', (s) => s.getAll()).catch(() => []);
  async function saveShow(show) {
    try {
      await idb('readwrite', (s) => s.put(show));
      const list = (await allShows()).sort((a, b) => b.date.localeCompare(a.date));
      // The five family plays and the open-ended collection have separate shelves.
      if (show.premiere) M.store.set('mellis.radio.premieres', list.filter(s => s.premiere).length);
      for (const old of list.filter(s => !s.premiere).slice(MAX_SHOWS)) await idb('readwrite', (s) => s.delete(old.id));
      return true;
    } catch (e) { return false; } // storage full or blocked: the show still plays now
  }

  // ---------- Screens ----------
  const SCREENS = ['home', 'who', 'roles', 'read', 'show', 'premiere'];
  function show(name) {
    SCREENS.forEach((s) => { $(s).hidden = s !== name; });
    window.scrollTo(0, 0);
  }

  // ---------- Home: stories + our shows ----------
  let story = null, readers = [], parts = {}, takes = [], idx = 0, saved = [];
  async function renderHome() {
    P.home();
    const half = offerPlay();
    const opened = M.store.get(OPENED_KEY, []);
    $('stories').innerHTML = STORIES.map((s) => {
      const w = s.lines.reduce((n, x) => n + words(x.t[M.lang]), 0);
      return `<button class="story" data-id="${s.id}" style="--c:${s.color}">
        <span class="s-emoji">${s.emoji}</span>
        <span class="s-text"><b>${M.t(s.title)}</b><small>${M.t(s.blurb)}</small>
        <span class="s-cast">${s.cast.map((c) => c.e).join('')} · ⏱️ ${Math.round(w / 75)}′</span></span>
        ${NEW_PLAYS.includes(s.id) && !opened.includes(s.id) ? `<span class="s-new">${M.t(TEXT.isNew)}</span>` : ''}</button>`;
    }).join('');
    saved = (await allShows()).sort((a, b) => b.date.localeCompare(a.date));
    await half;
    const plays = saved.filter(s => !s.premiere);
    if (!$('home').hidden) P.shelf(saved.filter(s => s.premiere));
    // Her own things come first. When they push the plays below the screen, this takes her there.
    $('to-plays').ariaLabel = $('plays').textContent;
    $('to-plays').innerHTML = '🎭' + (NEW_PLAYS.some((id) => !opened.includes(id)) ? `<span class="s-new">${M.t(TEXT.isNew)}</span>` : '');
    $('mine-title').hidden = $('mine').hidden = !plays.length;
    $('mine-title').textContent = `${M.t(TEXT.mine)} · ${plays.length}`;
    $('mine').innerHTML = plays.map((sh) => {
      const s = STORIES.find((x) => x.id === sh.storyId);
      const fam = family();
      const who = sh.readers.map((id) => (fam.find((m) => m.id === id) || {}).e || '🙂').join('');
      return s ? `<button class="saved" data-id="${esc(sh.id)}"><span class="s-emoji small">${s.emoji}</span><span><b>${M.t(s.title)}</b><small>${new Date(sh.date).toLocaleDateString()} · ${who}</small></span><span class="play">▶️</span></button>` : '';
    }).join('');
    $('to-plays').hidden = $('home').hidden || $('plays').getBoundingClientRect().bottom + scrollY < innerHeight - 90;
  }
  const P = window.RadioPremiere({ $, esc, show, wait, replay: replaySaved, clunk: () => sfxLive('clunk'),
    media(value) {
      // Unpublished audio stays off the show shelf and out of family exports.
      return idb(value === undefined ? 'readonly' : 'readwrite', s => value === undefined
        ? s.get('page') : value ? s.put(value) : s.delete('page'), 'mellis-radio-draft').catch(() => null);
    },
    prepare(script, clips, lang) {
      writing = true;
      story = script;
      readers = script.premiere.authors.map(m => m.id);
      parts = Object.fromEntries(story.cast.map((c, i) => [c.id, readers[i % readers.length]]));
      takes = clips;
      lastShowLang = lang || M.lang;
    },
    pickAuthors() { show('who'); renderWho(); },
    async record(at) {
      idx = at;
      if (await openMic()) { show('read'); renderLine(); }
      else if (at === 2 && takes.length === 3) P.back(); // Permission changed while editing the cover.
      else P.chooseCover(takes.length === 3, takes);
    },
    broadcast(blob) {
      cover = blob;
      if (takes.length < 3) takes = [];
      playShow(true);
    },
  });
  let writing = false, cover = null;
  // A family play is long: with the phone locked or a call in the middle, what they had read is still here. It is kept beside the page of
  // La meva estrena, away from the finished shows, and goes when the play is over.
  let kept = null;
  const keepPlay = () => { if (!story.premiere) idb('readwrite', (s) => s.put({ id: 'play', storyId: story.id, readers, parts, takes: takes.slice(), idx }), 'mellis-radio-draft').catch(() => {}); };
  const dropPlay = () => { $('resume-play').hidden = true; return idb('readwrite', (s) => s.delete('play'), 'mellis-radio-draft').catch(() => {}); };
  async function offerPlay() {
    kept = await idb('readonly', (s) => s.get('play'), 'mellis-radio-draft').catch(() => null);
    const s = kept && STORIES.find((x) => x.id === kept.storyId), ok = s && Array.isArray(kept.takes) && kept.readers?.length && kept.takes.some(Boolean);
    if (ok) kept.idx = Math.min(kept.idx, s.lines.length - 1);   // read to the end but not saved (closed too soon, storage full): from its last line it can be tried again
    $('resume-play').hidden = !ok;
    if (ok) $('resume-play').innerHTML = `<span>${s.emoji}</span><b>${M.t(TEXT.resume)} ➜</b><small>${kept.idx + 1}/${s.lines.length}</small>`;
  }
  $('resume-play').onclick = async () => {
    M.sounds.pop();
    writing = false;
    story = STORIES.find((s) => s.id === kept.storyId);
    ({ readers, parts, idx } = kept);
    takes = kept.takes.slice();
    await openMic();
    show('read');
    renderLine();
  };
  $('premiere-door').onclick = () => {
    M.sounds.pop();
    P.reset();
    writing = true;
    readers = [];
    story = null;
    show('who');
    renderWho();
    say(M.t(P.who));
  };
  $('to-plays').onclick = () => {
    M.sounds.pop();
    $('plays').scrollIntoView({ behavior: M.calm ? 'auto' : 'smooth' });
  };
  $('stories').addEventListener('click', (e) => {
    const b = e.target.closest('.story');
    if (!b) return;
    M.sounds.pop();
    writing = false;
    story = STORIES.find((s) => s.id === b.dataset.id);
    M.store.set(OPENED_KEY, [...new Set([...M.store.get(OPENED_KEY, []), story.id])]);
    readers = [];
    show('who');
    renderWho();
    say(M.t(TEXT.who));
  });
  $('mine').addEventListener('click', (e) => {
    const b = e.target.closest('.saved');
    if (!b) return;
    replaySaved(saved.find((x) => x.id === b.dataset.id));
  });
  function replaySaved(sh) {
    parcel = null;
    M.sounds.pop();
    P.clean();
    cover = sh.cover;
    story = sh.premiere ? P.story(sh.premiere) : STORIES.find((s) => s.id === sh.storyId);
    readers = sh.readers;
    parts = sh.parts;
    takes = sh.takes;
    lastShowLang = sh.lang;
    playShow(false);
  }

  // ---------- Who's reading? (1 … cast size) ----------
  const maxReaders = () => writing ? 2 : story.cast.length;
  function renderWho() {
    $('authors-host').hidden = !writing;
    $('who').classList.toggle('writing', writing);
    $('who-ask').textContent = M.t(writing ? P.who : TEXT.who);
    $('who-story').textContent = writing ? '✏️ ' + M.t(P.title) : `${story.emoji} ${M.t(story.title)}`;
    $('members').innerHTML = family().map((m) =>
      `<button class="member${readers.includes(m.id) ? ' on' : ''}" aria-pressed="${readers.includes(m.id)}" data-m="${esc(m.id)}"><span class="m-e">${esc(m.e)}</span><span>${esc(m.name)}</span></button>`).join('');
    $('who-max').textContent = writing ? M.t(L('Una o dues persones', 'Una o dos personas', 'One or two people')) : `👥 ${readers.length} / ${story.cast.length}`;
    $('who-next').textContent = writing ? '🎲 ' + P.whole(M.t(TEXT.start)) : '➡️';
    $('who-next').disabled = !readers.length;
  }
  const authors = () => readers.map(id => family().find(m => m.id === id) || story?.premiere?.authors.find(m => m.id === id));
  $('members').addEventListener('click', (e) => {
    const b = e.target.closest('.member');
    if (!b) return;
    const id = b.dataset.m;
    if (readers.includes(id)) readers = readers.filter((x) => x !== id);
    else if (readers.length < maxReaders()) readers.push(id);
    else { M.sounds.boing(); return; }
    if (writing) P.selectAuthors(authors());
    M.sounds.pop();
    renderWho();
  });
  $('who-next').addEventListener('click', () => {
    if (!readers.length) return;
    M.sounds.pop();
    if (writing) {
      P.begin(authors());
      return;
    }
    assignParts();
    show('roles');
    if (readers.length === 1) { renderRoles(story.cast.length); return; }   // alone she has all the parts: nothing to draw lots for
    renderRoles(0);
    say(M.t(TEXT.roles));
  });
  $('who-back').addEventListener('click', () => { M.sounds.pop(); show('home'); renderHome(); });

  // ---------- Roles: fair by words (the narrator has the most), shown with a roulette ----------
  function assignParts() {
    const wordsOf = (c) => story.lines.filter((x) => x.who === c.id).reduce((n, x) => n + words(x.t[M.lang]), 0);
    const load = {};
    readers.forEach((r) => { load[r] = 0; });
    parts = {};
    const order = readers.slice().sort(() => Math.random() - 0.5);
    const cast = story.cast.slice().sort((a, b) => wordsOf(b) - wordsOf(a));
    cast.forEach((c, i) => {
      // with as many readers as characters, one each; otherwise the reader with the fewest words so far
      const r = i < order.length ? order[i] : Object.keys(load).sort((a, b) => load[a] - load[b])[0];
      parts[c.id] = r;
      load[r] += wordsOf(c);
    });
  }
  let rolling = false, revealed = 0;
  function renderRoles(n) {
    revealed = n;
    const fam = family();
    $('roles-ask').textContent = M.t(TEXT.roles);
    $('cast').innerHTML = story.cast.map((c, i) => {
      const m = fam.find((x) => x.id === parts[c.id]);
      return `<div class="role${i < n ? ' set' : ''}" style="--c:${c.color}"><span class="r-char">${c.e}</span><span class="r-name">${M.t(c.name)}</span>
        <span class="r-who" id="rw-${i}">${i < n ? `${m.e} ${esc(m.name)}` : '❔'}</span></div>`;
    }).join('');
    $('spin').hidden = n >= story.cast.length;
    $('spin').textContent = '🎡 ' + M.t(TEXT.spin);
    $('roles-go').hidden = n < story.cast.length;
    $('roles-go').textContent = '🎙️ ' + M.t(TEXT.start);
  }
  // the reader faces flicker like a roulette, slowing down, then land on the chosen one
  async function spinAll() {
    if (rolling) return;
    rolling = true;
    while (revealed < story.cast.length && !$('roles').hidden) await spinOne(revealed);
    rolling = false;
  }
  async function spinOne(i) {
    const fam = family().filter((m) => readers.includes(m.id));
    const el = $('rw-' + i);
    el.parentElement.classList.add('spinning');
    let delay = 45;
    for (let k = 0; k < 11; k++) {
      const m = fam[k % fam.length];
      el.textContent = m.e;
      M.sounds.flip();
      await wait(delay);
      delay *= 1.18;
    }
    M.sounds.match();
    renderRoles(i + 1);
    const c = story.cast[i];
    const m = family().find((x) => x.id === parts[c.id]);
    say(`${M.t(c.name)}: ${memberName(m)}`);
    await wait(1100);
  }
  $('spin').addEventListener('click', () => { $('spin').disabled = true; spinAll().finally(() => { $('spin').disabled = false; }); });
  $('roles-go').addEventListener('click', startPlay);
  async function startPlay() {
    M.sounds.pop();
    takes = [];
    idx = 0;
    await openMic();
    show('read');
    renderLine();
  }

  // ---------- Reading: hold the 🎙️ while reading each line ----------
  let stream = null, actx = null, analyser = null, recorder = null, chunks = [], holdStart = 0, holding = false, raf = 0;
  async function openMic() {
    if (stream || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return !!stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
      const AC = window.AudioContext || window.webkitAudioContext;
      actx = new AC();
      analyser = actx.createAnalyser();
      analyser.fftSize = 512;
      actx.createMediaStreamSource(stream).connect(analyser);
      return true;
    } catch (e) { closeMic(); return false; }
  }
  function closeMic() {
    if (stream) stream.getTracks().forEach((t) => t.stop());   // so iOS plays the show through the speaker
    if (actx) actx.close();
    stream = actx = analyser = null;
  }

  let lastReader = null, first = null;           // first: the first round (?go=1), first.js
  function renderLine() {
    if (first) { first.line(); return; }
    $('read').classList.toggle('writing', !!story.premiere);
    const line = story.lines[idx];
    const c = story.cast.find((x) => x.id === line.who);
    const m = (story.premiere?.authors || family()).find(x => x.id === parts[c.id]);
    $('l-prompt').hidden = $('studio-host').hidden = !story.premiere;
    if (story.premiere) {
      $('l-prompt').textContent = M.t(P.questions[idx]);
      P.saveLine(idx, takes);
    }
    $('bar').style.width = `${(idx / story.lines.length) * 100}%`;
    $('l-count').textContent = `${idx + 1}/${story.lines.length}`;
    $('l-card').style.setProperty('--c', c.color);
    $('l-char').textContent = c.e;
    $('l-name').textContent = M.t(c.name);
    $('l-who').textContent = TEXT.yourTurn[M.lang](memberLabel(m));
    $('l-text').textContent = line.t[M.lang];
    $('l-ear').hidden = !!story.premiere;
    $('l-ear').ariaLabel = M.t(TEXT.hear);
    $('l-back').disabled = !story.premiere && idx === 0;
    $('l-tip').textContent = holding ? '🔴 ' + M.t(TEXT.recording) : stream ? M.t(TEXT.hold) : M.t(TEXT.noMic);
    $('mic').hidden = !stream;
    $('l-next').hidden = !!stream && !(story.premiere && takes[idx]);
    $('l-next').textContent = '➡️ ' + M.t(TEXT.next);
    $('l-done').hidden = !takes[idx];
    $('l-card').classList.remove('new'); void $('l-card').offsetWidth; $('l-card').classList.add('new');
    if (m.id !== lastReader) { $('l-who').classList.remove('flash'); void $('l-who').offsetWidth; $('l-who').classList.add('flash'); M.sounds.ding && M.sounds.ding(); }
    lastReader = m.id;
    if (line.sfx && !story.premiere) sfxLive(line.sfx);
  }

  const mic = $('mic');
  mic.addEventListener('contextmenu', (e) => e.preventDefault());
  mic.addEventListener('pointerdown', (e) => {
    if (!stream || holding || recorder || (first && !first.ready())) return;
    e.preventDefault();
    try { mic.setPointerCapture(e.pointerId); } catch (err) { /* not a real pointer */ }
    M.hush();
    holding = true;
    holdStart = performance.now();
    chunks = [];
    try {
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      recorder.onerror = micFailed;
      recorder.start();
    } catch (err) { micFailed(); return; }
    mic.classList.add('rec');
    $('l-tip').textContent = '🔴 ' + M.t(TEXT.recording);
    const buf = new Float32Array(analyser.fftSize);
    const loop = () => {
      analyser.getFloatTimeDomainData(buf);
      let s = 0;
      for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
      const level = Math.min(1, Math.sqrt(s / buf.length) * 8);
      mic.style.setProperty('--lvl', level.toFixed(2));
      if (first) first.voice(level);
      raf = requestAnimationFrame(loop);
    };
    loop();
  });
  function micFailed() {
    holding = false;
    recorder = null;
    cancelAnimationFrame(raf);
    mic.classList.remove('rec');
    closeMic();
    if (story.premiere) { takes = []; P.chooseCover(false, takes); }
    else renderLine();
  }
  const release = async () => {
    if (!holding) return;
    holding = false;
    cancelAnimationFrame(raf);
    mic.classList.remove('rec');
    mic.style.setProperty('--lvl', 0);
    const held = performance.now() - holdStart;
    const rec = recorder;
    await wait(200);                         // don't cut the last word
    if (rec !== recorder) return;
    if (rec.state === 'inactive') { micFailed(); return; }
    const blob = await new Promise((res) => {
      rec.onstop = () => res(new Blob(chunks, { type: rec.mimeType || (chunks[0] && chunks[0].type) || 'audio/webm' }));
      rec.stop();
    });
    if (rec !== recorder) return;
    recorder = null;
    if (held < 400) {                        // a tap, not a hold
      $('l-tip').textContent = '✋ ' + M.t(TEXT.holdMore);
      M.sounds.boing();
      if (first) first.short();
      return;
    }
    if (!blob.size) { micFailed(); return; }
    M.sounds.pop();
    if (first) { first.took(blob); return; }
    takes[idx] = blob;
    nextLine();
  };
  mic.addEventListener('pointerup', release);
  mic.addEventListener('pointercancel', release);
  // The phone on its side: half a sentence is dropped and read again; the ones before it are kept
  document.addEventListener('kit-turn', (e) => {
    if (!e.detail.up || !recorder) return;
    const rec = recorder;
    holding = false;
    recorder = rec.onstop = null;
    if (rec.state !== 'inactive') rec.stop();
    cancelAnimationFrame(raf);
    mic.classList.remove('rec');
    renderLine();
  });
  $('l-next').addEventListener('click', () => { if (recorder) return; M.sounds.pop(); nextLine(); });
  $('l-back').addEventListener('click', () => {
    if (recorder) return;
    M.sounds.pop();
    if (idx > 0) { idx--; renderLine(); }
    else if (story.premiere) { closeMic(); P.back(); }
  });
  // Whoever cannot read it yet hears it first, in the phone's voice, and then says it
  $('l-ear').addEventListener('click', () => { if (!holding && !recorder) say(story.lines[idx].t[M.lang]); });
  function nextLine() {
    M.hush();
    idx++;
    if (takes.some(Boolean)) keepPlay();
    if (idx < story.lines.length) { renderLine(); return; }
    closeMic();
    if (story.premiere) { P.chooseCover(true, takes); return; }
    lastShowLang = M.lang;
    playShow(true);
  }

  // ---------- Sound effects (live while reading, and inside the final show) ----------
  // Each effect is drawn onto any AudioContext (live or offline) at time t.
  function sfx(ctx, name, t, out) {
    const tone = (f, s, d, type, vol, to) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t + s);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + s + d);
      g.gain.setValueAtTime(0.0001, t + s);
      g.gain.exponentialRampToValueAtTime(vol || 0.3, t + s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + s + d);
      o.connect(g).connect(out);
      o.start(t + s); o.stop(t + s + d + 0.05);
    };
    const noise = (s, d, f, vol) => {
      const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate);
      const ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
      const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = vol;
      src.connect(fl).connect(g).connect(out);
      src.start(t + s);
    };
    ({
      count: () => tone(620, 0, 0.18, 'triangle', 0.3),
      applause: () => {
        for (let i = 0; i < 95; i++) {
          const at = Math.random() * 1.8;
          noise(at, 0.06 + Math.random() * 0.09, 900 + Math.random() * 1800, 0.45 * (1 - at / 2));
        }
      },
      knock: () => [0, 0.22, 0.44].forEach((s) => tone(130, s, 0.12, 'triangle', 0.6, 70)),
      door: () => tone(220, 0, 0.9, 'sawtooth', 0.12, 120),
      bubble: () => [0, 0.15, 0.3, 0.42].forEach((s, i) => tone(300 + i * 90, s, 0.12, 'sine', 0.3, 700 + i * 90)),
      tada: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, i === 3 ? 0.6 : 0.2, 'triangle', 0.3)),
      whoosh: () => noise(0, 0.6, 900, 0.8),
      ding: () => tone(1320, 0, 0.8, 'sine', 0.3),
      clunk: () => { tone(175, 0, .18, 'triangle', .6, 58); noise(0, .085, 850, .5); },
      boing: () => tone(180, 0, 0.45, 'sine', 0.4, 520),
      magic: () => [880, 1175, 1568, 2093, 1568].forEach((f, i) => tone(f, i * 0.08, 0.25, 'sine', 0.18)),
      splash: () => noise(0, 0.7, 2500, 0.9),
      roar: () => tone(110, 0, 0.9, 'sawtooth', 0.25, 60),
      alarm: () => [0, 0.3, 0.6].forEach((s) => tone(880, s, 0.22, 'square', 0.12, 660)),
      jingle: () => [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, i * 0.14, 0.22, 'triangle', 0.22)),
      // the sign-off: the opening jingle walking back down, ending on a long low note
      outro: () => [784, 659, 784, 659, 523, 392].forEach((f, i) => tone(f, i * 0.16, i === 5 ? 0.9 : 0.22, 'triangle', 0.22)),
    }[name] || (() => {}))();
  }
  const SFX_LEN = { knock: 0.7, door: 1, bubble: 0.6, tada: 1, whoosh: 0.6, ding: 0.8, boing: 0.5, magic: 0.7, splash: 0.7, roar: 1, alarm: 0.9, jingle: 1.1, outro: 1.8 };
  // Use the context unlocked on her first tap, even if a save or a countdown
  // has taken us out of that gesture. Disconnect just the studio on mute.
  let liveOut = null;
  function studio() {
    const ctx = M.isMuted() ? null : M.audio();
    if (!ctx) return null;
    if (!liveOut) {
      liveOut = ctx.createGain();
      liveOut.connect(ctx.destination);
    }
    return liveOut;
  }
  function sfxLive(name) {
    const out = studio();
    if (out) sfx(out.context, name, out.context.currentTime + 0.05, out);
  }

  // A quiet instrumental bed. Each place has a motif, pace and instrument.
  const themes = {
    royal: [0.34, 'triangle', [262, 330, 392, 523, 494, 392]],
    sea: [0.44, 'sine', [196, 294, 392, 330, 294, 247]],
    space: [0.52, 'sine', [220, 659, 494, 330, 440, 523]],
    circus: [0.23, 'triangle', [262, 392, 523, 392, 330, 392, 494, 392]],
  };
  function score(ctx, at, duration, out) {
    const [beat, type, notes] = themes[story.music];
    for (let i = 0; i * beat < duration; i++) {
      const t = at + i * beat, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.value = notes[i % notes.length];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(i % 3 ? 0.018 : 0.03, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + beat * 1.7);
      o.connect(g).connect(out);
      o.start(t); o.stop(t + beat * 1.8);
    }
  }
  const COUNT = 0.6;
  let beat = null, live = false, fresh = false, bows = 0, savedOK = true;
  function setBeat(n) {
    if (beat === n) return;
    beat = n;
    P.scene(story.premiere, n, live, bows);
  }
  // The sign lights only while it tells the truth: someone reading now, or a first broadcast.
  function sign() {
    $('show').classList.toggle('live', live);
    $('show').classList.toggle('ended', !$('show-end').hidden);
    $('on-air').hidden = !$('show-end').hidden || beat === 4 || !(live || fresh);
    $('on-air').textContent = story.premiere && !live ? '⭐ ' + P.start() : M.t(TEXT.onAir);
  }
  // With no mic there is no script the phone can read. The performer advances
  // each cue herself, even on a replay. Only the opening count-in is timed.
  async function announce(isLive) {
    live = isLive;
    beat = null;
    bows = 0;
    sign();
    if (story.premiere) {
      $('making').hidden = $('credits').hidden = true;
      $('scene').hidden = false;
      setBeat(-5);
      if (!M.isMuted() && M.canSpeak(M.lang)) {
        await new Promise(resolve => say(M.t(story.title), { onend: resolve }));
      }
    }
    if (isLive) liveShow();
    else playWav();
  }
  async function liveShow() {
    $('making').hidden = $('stage').hidden = $('credits').hidden = $('show-end').hidden = true;
    $('scene').hidden = false;
    for (let n = -4; n < -1; n++) {
      setBeat(n);
      sfxLive('count');
      await wait(COUNT * 1000);
    }
    setBeat(-1);
    sfxLive('jingle');
    await wait(1100);
    nextCue();
  }
  function nextCue() {
    setBeat(beat + 1);
    if (beat === 3) {
      sfxLive('applause');
      sfxLive('outro');
      setTimeout(endShow, 3200);
    } else {
      sfxLive(story.lines[beat].sfx);
      if (liveOut) score(liveOut.context, liveOut.context.currentTime, 2, liveOut);
    }
  }
  // Another bow: the curtain opens again for a few seconds, then the end screen is back.
  $('encore').onclick = async () => {
    M.hush();
    $('show-end').hidden = $('credits').hidden = true;
    $('scene').hidden = false;
    $('scene').classList.remove('paused');
    $('scene').style.setProperty('--level', 0);
    beat = null;
    setBeat(4);
    sign();
    sfxLive(bows < 2 ? 'applause' : 'outro');
    if (bows < 2) sfxLive(story.lines[0].sfx);
    await wait(4400);
    bows++;
    $('show-end').hidden = false;
    sign();
    endLabels();
    P.clean();
    rollCredits();
  };
  $('cue').onclick = nextCue;
  $('cue-back').onclick = () => {
    if (beat > 0 && beat < 3) {
      setBeat(beat - 1);
      sfxLive(story.lines[beat].sfx);
    }
  };
  window.addEventListener('mellis-mute', () => {
    if (audioEl && story && story.premiere) audioEl.muted = M.isMuted();
    if (liveOut && M.isMuted()) { liveOut.disconnect(); liveOut = null; }
  });

  // ---------- The show: decode the takes, add the silly voices, render one WAV ----------
  // the silly voices: squeaky ones (faster + higher) and robots (ring modulation), in a few flavours
  const FX = {
    normal: { rate: 1 },
    squeak: { rate: 1.38 },
    squeakHi: { rate: 1.6 },
    squeakLo: { rate: 1.22 },
    robot: { rate: 1, ring: 45 },
    robotFast: { rate: 1.15, ring: 70 },
    robotSqueak: { rate: 1.3, ring: 55 },
  };
  const fxOf = (c) => FX[c.fx] || FX.normal;
  let lastShowLang = 'ca', wavBlob = null, timeline = [], audioEl = null, timer = 0;
  async function decodeAll() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const out = [];
    loudness = [];
    for (let i = 0; i < story.lines.length; i++) {
      out[i] = null;
      if (!takes[i]) continue;
      loudness[i] = true;                          // recorded, but this phone cannot open it again: it counts as a voice
      try { const b = await ctx.decodeAudioData(await takes[i].arrayBuffer()); loudness[i] = loud(b); out[i] = trim(ctx, b); } catch (e) { /* skip a broken take */ }
      $('make-bar').style.width = `${(i / story.lines.length) * 60}%`;
    }
    ctx.close();
    return out;
  }
  // cut the silence before and after the voice (the hold starts before reading and ends after it)
  function trim(ctx, b) {
    const d = b.getChannelData(0), pad = Math.round(b.sampleRate * 0.08);
    const peak = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    const th = Math.max(0.015, peak * 0.12);
    let a = 0, z = d.length - 1;
    while (a < d.length && Math.abs(d[a]) < th) a++;
    while (z > a && Math.abs(d[z]) < th) z--;
    a = Math.max(0, a - pad);
    z = Math.min(d.length, z + pad);
    if (z - a < b.sampleRate * 0.2) return b;     // nothing loud enough: keep it as it is
    const out = ctx.createBuffer(1, z - a, b.sampleRate);
    out.copyToChannel(d.subarray(a, z), 0);
    return out;
  }
  async function render(buffers) {
    const GAP = 0.25;
    timeline = [];
    const intro = story.premiere ? 3 * COUNT : 0;
    let t = intro + 1.3;                                       // after the jingle
    story.lines.forEach((line, i) => {
      if (line.sfx) t += SFX_LEN[line.sfx] || 0.6;
      const b = buffers[i];
      const c = story.cast.find((x) => x.id === line.who);
      const dur = b ? b.duration / fxOf(c).rate : 0;
      // Measure just her trimmed voice before adding music or effects. One
      // value per 40 ms of the final show, adjusted for character pitch.
      const levels = story.premiere ? window.RadioTheatre.envelope(b, dur) : null;
      timeline.push({ i, levels, at: t, sfxAt: line.sfx ? t - (SFX_LEN[line.sfx] || 0.6) : null, dur });
      t += dur + (b ? GAP : 0);
    });
    const outroAt = t + 0.3;
    const total = outroAt + SFX_LEN.outro + (story.premiere ? 1.5 : 0.3);
    const ctx = new OfflineAudioContext(1, Math.ceil(total * RATE), RATE);
    const master = ctx.createDynamicsCompressor();
    master.connect(ctx.destination);
    if (story.premiere) {
      for (let n = 0; n < 3; n++) sfx(ctx, 'count', n * COUNT, master);
      score(ctx, intro + 1.2, outroAt - intro - 1.2, master);
      sfx(ctx, 'applause', outroAt, master);
    }
    sfx(ctx, 'jingle', intro + 0.1, master);
    timeline.forEach((ev) => {
      const line = story.lines[ev.i];
      if (ev.sfxAt != null) sfx(ctx, line.sfx, ev.sfxAt, master);
      const b = buffers[ev.i];
      if (!b) return;
      const c = story.cast.find((x) => x.id === line.who);
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.playbackRate.value = fxOf(c).rate;
      const g = ctx.createGain();
      g.gain.value = 1.2;
      src.connect(g);
      if (fxOf(c).ring) {                              // ring modulation: a buzzy robot voice
        const ring = ctx.createGain();
        ring.gain.value = 0;
        const osc = ctx.createOscillator();
        osc.frequency.value = fxOf(c).ring;
        osc.connect(ring.gain);
        osc.start(ev.at); osc.stop(ev.at + ev.dur + 0.1);
        g.connect(ring).connect(master);
      } else g.connect(master);
      src.start(ev.at);
    });
    sfx(ctx, 'outro', outroAt, master);
    $('make-bar').style.width = '80%';
    return ctx.startRendering();
  }
  function wav(buffer) {
    const data = buffer.getChannelData(0);
    const len = data.length;
    const out = new DataView(new ArrayBuffer(44 + len * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); out.setUint32(4, 36 + len * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
    out.setUint32(24, buffer.sampleRate, true); out.setUint32(28, buffer.sampleRate * 2, true);
    out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, len * 2, true);
    for (let i = 0; i < len; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
    return new Blob([out], { type: 'audio/wav' });
  }

  // ---------- The parcel: one for each play finished and saved with their voices in it, never for a replay ----------
  // How loud a take is, every 20 ms, before its silences are cut
  let loudness = [];
  function loud(b) {
    const d = b.getChannelData(0), n = Math.round(b.sampleRate / 50), out = [];
    for (let i = 0; i + n <= d.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += d[j] * d[j]; out.push(Math.sqrt(s / n)); }
    return out;
  }
  // How many lines have somebody in them. A quiet girl far from the phone counts: what matters is that something stands out of the noise this
  // phone makes by itself (the softest tenth of all it has recorded today), for a tenth of a second. In doubt, yes; only an empty take is a no.
  function ear(list, today = list) {
    const all = today.filter(Array.isArray).flat().sort((a, b) => a - b), room = all[Math.floor(all.length / 10)] || 0;
    return list.filter((x) => x === true || (Array.isArray(x) && x.filter((v) => v > 0.02 || (v > 0.0008 && v > room * 1.6)).length >= 5)).length;
  }
  let parcel = null;                               // what this play has won; 'quiet': no voices, no parcel; null: a replay, or it could not be saved
  // A short play is one star and a long one two; read between two or more, one more. A premiere, written and performed, is always three.
  const starsOf = () => (story.premiere ? 3 : (story.short ? 1 : 2) + (readers.length > 1 ? 1 : 0));
  function award() {
    const all = story.lines.length, voices = takes.some(Boolean) ? ear(loudness) : 0, onPaper = story.premiere && cover && !takes.some(Boolean);
    if (!savedOK) return;
    if (voices < all / 3 && !onPaper) { parcel = 'quiet'; return; }
    parcel = M.world.win('radio', starsOf());
    if (story.premiere) return;
    const plays = M.world.get('radio', 'plays', {}) || {};
    M.world.set('radio', 'plays', { ...plays, [story.id]: (plays[story.id] || 0) + 1 });   // a house of the coast lights up
  }

  async function playShow(isNew) {
    show('show');
    M.hush();
    beat = null;
    live = false;
    fresh = isNew;
    savedOK = true;
    if (audioEl) { audioEl.pause(); URL.revokeObjectURL(audioEl.src); audioEl = null; }
    wavBlob = null;
    timeline = [];
    if (isNew) parcel = null;
    $('show').classList.toggle('writing', !!story.premiere);
    $('stage').hidden = !!story.premiere;
    $('credits').hidden = $('scene').hidden = $('live-nav').hidden = true;
    $('show-title').hidden = false;
    $('show-title').textContent = `${story.emoji} ${M.t(story.title)}`;
    $('show-end').hidden = true;
    sign();
    $('show-ctrl').hidden = true;
    const recorded = takes.some(Boolean);
    if (isNew && story.premiere) {
      savedOK = await saveShow({ id: 's' + Date.now(), date: new Date().toISOString(), storyId: story.id,
        lang: lastShowLang, readers, parts, takes, premiere: story.premiere, cover });
      if (savedOK) P.finish();
    }
    if (!recorded) {
      if (isNew) award();
      if (story.premiere) announce(true);
      else speakShow();
      return;
    }
    $('making').hidden = false;
    $('making-text').textContent = M.t(TEXT.making);
    $('make-bar').style.width = '0%';
    try {
      const buffers = await decodeAll();
      if (isNew) {                                 // everything saved before the first note
        if (!story.premiere) savedOK = await saveShow({ id: 's' + Date.now(), date: new Date().toISOString(), storyId: story.id, lang: lastShowLang, readers, parts, takes });
        if (!story.premiere && savedOK) dropPlay();        // safe among the shows: only now does the half one go
        award();
      }
      if (story.premiere && buffers.some(b => !b)) { announce(true); return; }
      wavBlob = wav(await render(buffers));
    } catch (e) {
      if (story.premiere) announce(true);
      else speakShow();
      return;
    }
    $('make-bar').style.width = '100%';
    $('making').hidden = true;
    $('share').disabled = false;
    announce(false);
  }
  function playWav() {
    if (audioEl) { audioEl.pause(); URL.revokeObjectURL(audioEl.src); }
    audioEl = new Audio(URL.createObjectURL(wavBlob));
    $('show-ctrl').hidden = false;
    beat = null;
    if (story.premiere) audioEl.muted = M.isMuted();
    $('stage').hidden = !!story.premiere;
    $('scene').hidden = !story.premiere;
    $('scene').classList.remove('paused');
    $('credits').hidden = true;
    $('pause').textContent = '⏸️';
    audioEl.onended = endShow;
    audioEl.play().catch(() => { $('pause').textContent = '▶️'; });
    clearInterval(timer);
    timer = setInterval(syncStage, story.premiere ? 40 : 120);
    syncStage();
  }
  // show the character who is talking right now
  function syncStage() {
    if (!audioEl) return;
    const t = audioEl.currentTime;
    if (story.premiere) {
      const n = timeline.filter(ev => ev.sfxAt <= t).length - 1;
      const last = timeline[2];
      const ev = timeline[n];
      const level = ev && ev.levels[Math.floor((t - ev.at) * 25)];
      $('scene').style.setProperty('--level', level || 0);
      setBeat(t < 3 * COUNT ? Math.floor(t / COUNT) - 4 : t > last.at + last.dur + 0.45 ? 3 : n);
      return;
    }
    let cur = null;
    timeline.forEach((ev) => { if (ev.dur && t >= ev.at) cur = ev; });
    const line = cur && story.lines[cur.i];
    const c = line && story.cast.find((x) => x.id === line.who);
    $('stage-char').textContent = c ? c.e : '📻';
    const m = c && family().find((x) => x.id === parts[c.id]);
    $('stage-name').textContent = c ? `${M.t(c.name)}${m ? ' · ' + memberLabel(m) : ''}` : '';
    $('stage-text').textContent = line ? line.t[lastShowLang] : '';
    $('stage').style.setProperty('--c', c ? c.color : '#3a3a5c');
    $('stage-char').classList.toggle('talking', !!(cur && t < cur.at + cur.dur));
  }
  function endShow() {
    $('show-title').hidden = false;
    clearInterval(timer);
    $('stage-char').classList.remove('talking');
    $('show-ctrl').hidden = true;
    $('show-end').hidden = false;
    fresh = false;
    sign();
    endLabels();
    rollCredits();
    M.confetti();
    if (parcel && parcel !== 'quiet') { sfxLive('applause'); wait(500).then(() => sfxLive('tada')); }
    else if (parcel) { say(M.t(TEXT.quiet)); return; }
    if (story.premiere) say(M.t(P.chants[0]));
  }
  function endLabels() {
    $('scene').hidden = $('live-line').hidden = $('live-nav').hidden = true;
    $('share').hidden = live;
    if (story.premiere) P.chant(bows);
    else $('encore').hidden = true;
    $('end-text').textContent = savedOK ? M.t(TEXT.done) : M.t(L("No s’ha pogut desar.", 'No se ha podido guardar.', 'Couldn’t save this show.'));
    const won = !!parcel && parcel !== 'quiet', label = (id, e, t) => { $(id).innerHTML = `<i>${e}</i> <span>${M.t(t)}</span>`; };
    $('show-end').classList.toggle('prized', !!parcel);
    $('gift').hidden = !won;
    if (won) M.world.gift($('gift'), 'radio');
    $('retry').hidden = parcel !== 'quiet' || !!story.premiere;
    $('retry').textContent = '🎙️ ' + M.t(TEXT.retry);
    if (parcel === 'quiet') $('end-text').textContent = M.t(TEXT.quiet);
    label('share', '📤', TEXT.share);
    label('to-passport', '🛂', TEXT.passport);
    label('replay', '▶️', TEXT.listen);
    label('again', '🎭', TEXT.again);
  }
  // movie-style credits: the title, who played each character, and the radio's name, sliding up
  function rollCredits() {
    $('stage').hidden = true;
    $('credits').hidden = false;
    $('credits-roll').getAnimations().forEach(a => a.cancel());
    if (story.premiere) { $('show-title').hidden = true; P.credits(story.premiere, cover); return; }
    const cast = story.cast.map((c) => {
      const m = family().find((x) => x.id === parts[c.id]);
      return `<p class="cr-line"><span class="cr-e">${c.e}</span><b style="color:${c.color}">${esc(M.t(c.name))}</b>${m ? `<span>${esc(memberLabel(m))}</span>` : ''}</p>`;
    }).join('');
    $('credits-roll').innerHTML = `<p class="cr-title">${story.emoji} ${esc(M.t(story.title))}</p>`
      + `<p class="cr-head">🎭 ${M.t(TEXT.cast)}</p>${cast}<p class="cr-radio">📻 ${M.t(TEXT.title)}</p>`;
    const view = $('credits').clientHeight, h = $('credits-roll').offsetHeight;
    const end = Math.min(0, view - h - 12);           // stop when the last line is in view
    $('credits-roll').animate([{ transform: `translateY(${view}px)` }, { transform: `translateY(${end}px)` }],
      { duration: Math.max(3000, (view - end) * 18), easing: 'ease-out', fill: 'forwards' });
  }
  $('pause').addEventListener('click', () => {
    if (!audioEl) return;
    $('scene').classList.toggle('paused', !audioEl.paused);
    if (audioEl.paused) { audioEl.play(); $('pause').textContent = '⏸️'; } else { audioEl.pause(); $('pause').textContent = '▶️'; }
  });
  $('stop').addEventListener('click', () => { if (audioEl) { audioEl.pause(); endShow(); } });
  $('replay').addEventListener('click', () => { M.sounds.pop(); $('show-end').hidden = true; P.clean(); announce(live); });

  // no microphone: the phone reads every line with a different pitch per character
  const FX_PITCH = { normal: 1, squeak: 1.7, squeakHi: 2, squeakLo: 1.4, robot: 0.8, robotFast: 1.1, robotSqueak: 1.5 };
  async function speakShow() {
    $('making').hidden = true;
    $('share').disabled = true;
    for (let i = 0; i < story.lines.length; i++) {
      const line = story.lines[i];
      const c = story.cast.find((x) => x.id === line.who);
      $('stage-char').textContent = c.e;
      $('stage-name').textContent = M.t(c.name);
      $('stage-text').textContent = line.t[M.lang];
      $('stage').style.setProperty('--c', c.color);
      if (line.sfx) { sfxLive(line.sfx); await wait(600); }
      await new Promise((r) => say(line.t[M.lang], { pitch: FX_PITCH[c.fx] || 1, rate: 1.1, onend: r }));
      if ($('show').hidden) return;
    }
    sfxLive('outro');
    endShow();
  }

  // ---------- Share the show / send the book to the passport ----------
  $('share').addEventListener('click', async () => {
    if (!wavBlob) return;
    M.sounds.pop();
    const name = `radio-mellis-${story.id}.wav`;
    const file = new File([wavBlob], name, { type: 'audio/wav' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `📻 ${M.t(story.title)}` });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(wavBlob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  });
  $('to-passport').addEventListener('click', () => {
    M.sounds.pop();
    const r = {};
    readers.forEach((id) => { r[id] = 2; });
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify({ title: M.t(story.title), emoji: story.emoji, color: story.color, lang: lastShowLang, readers: r }));
    } catch (e) { /* ignore */ }
    if (audioEl) audioEl.pause();
    location.href = '../passport/index.html';
  });
  $('retry').addEventListener('click', startPlay);
  $('again').addEventListener('click', () => { M.sounds.pop(); if (audioEl) audioEl.pause(); show('home'); renderHome(); });

  // ---------- Wiring ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    if (first) { first.text(); return; }
    if (!$('home').hidden) renderHome();
    if (!$('who').hidden) renderWho();
    if (!$('roles').hidden) renderRoles(revealed);
    if (!$('read').hidden) renderLine();
    P.refresh();
    if (!$('show').hidden && story.premiere) {
      sign();
      $('show-title').textContent = story.emoji + ' ' + M.t(story.title);
      $('making-text').textContent = M.t(TEXT.making);
      if (!$('show-end').hidden) { endLabels(); P.clean(); rollCredits(); }
      else if (beat != null) P.scene(story.premiere, beat, live, bows);
    }
  }
  M.mountControls($('controls'));
  // What there was before the island, kept once: `before` in games.js brings it over, and the premieres from now on bring their own parcels
  if (M.store.get('mellis.radio.old', null) === null) M.store.set('mellis.radio.old', M.store.get('mellis.radio.premieres', 0));
  M.world.shadow($('for-prize'), 'radio');
  M.onLang(renderText);
  $('mascots').innerHTML = M.mascotsSVG('wave');
  if (new URLSearchParams(location.search).get('go') === '1') {
    first = window.RadioFirst({ $, wait, say, sfx: sfxLive, studio, openMic, closeMic, hasMic: () => !!stream,
      keep(i, blob) { takes[i] = blob; },          // in memory only
      async hear() { return (await decodeAll()).map((b, i) => (b && ear([loudness[i]], loudness) ? b : null)); } });
    story = first.story;
    show('show');
    first.open();
  } else show('home');
  renderText();
  window.__radio = () => ({ story, readers, parts, takes, idx, timeline, wavBlob, beat, live, ear, premiere: P.state() }); // for automated testing
})();
