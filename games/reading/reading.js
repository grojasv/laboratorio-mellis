(function () {
  const M = window.Mellis;
  const STORIES = window.MELLIS_STORIES;
  const DONE_KEY = 'mellis.reading.done';
  const GOLD_KEY = 'mellis.reading.gold';      // stories finished with ⭐⭐⭐
  // { [story id]: { path: node ids of her last reading, q: the question asked last, sheet: 'A' | 'B' | 'A2' | 'B2' given last (repair.js),
  //   fixed: { path, sheet, stars } the restored book } }. Books from before this was saved have no path: repair.js asks her.
  const BOOKS_KEY = 'mellis.reading.books';
  const MS_PER_WORD = 300;   // voiced time needed per word (pauses don't count)
  const PATH_LEN = { short: 3, long: 5 };

  const TEXT = {
    title: { ca: 'Contes en veu alta', es: 'Cuentos en voz alta', en: 'Read-Aloud Stories' },
    short: { ca: '📗 Contes curts', es: '📗 Cuentos cortos', en: '📗 Short stories' },
    long: { ca: '📘 Contes llargs', es: '📘 Cuentos largos', en: '📘 Long stories' },
    mic: { ca: 'Llegeix en veu alta!', es: '¡Lee en voz alta!', en: 'Read it out loud!' },
    go: { ca: 'Continua llegint!', es: '¡Sigue leyendo!', en: 'Keep reading!' },
    listening: { ca: "T'escolt... toca quan acabis", es: 'Te escucho... toca al terminar', en: "I'm listening... tap when done" },
    more: { ca: 'Encara en queda un tros. Toca i continua!', es: 'Aún queda un trozo. ¡Toca y sigue!', en: 'There\'s a bit left. Tap and carry on!' },
    noMic: { ca: 'Ja ho he llegit en veu alta!', es: '¡Ya lo he leído en voz alta!', en: 'I\'ve read it out loud!' },
    noMicNote: { ca: 'Sense micròfon: llegeix-ho en veu alta igualment!', es: 'Sin micrófono: ¡léelo en voz alta igualmente!', en: 'No microphone: read it out loud anyway!' },
    great: { ca: 'Molt bé! 🎉', es: '¡Muy bien! 🎉', en: 'Great reading! 🎉' },
    listen: { ca: "Escolta't", es: 'Escúchate', en: 'Listen to yourself' },
    whatNow: { ca: 'Què passa ara?', es: '¿Qué pasa ahora?', en: 'What happens next?' },
    qHead: { ca: '🔎 Pregunta de detectiva', es: '🔎 Pregunta de detective', en: '🔎 Detective question' },
    win: { ca: 'Conte acabat!', es: '¡Cuento terminado!', en: 'Story finished!' },
    listenAll: { ca: 'Escolta tot el conte', es: 'Escucha todo el cuento', en: 'Listen to your whole story' },
    another: { ca: '🔎 Una altra pregunta!', es: '🔎 ¡Otra pregunta!', en: '🔎 Another question!' },
    messy: { ca: 'Oh! El conte desendreçat', es: '¡Oh! El cuento desordenado', en: 'Oh! The pages fell out' },
    fix: { ca: "Arregla'l", es: 'Arréglalo', en: 'Fix it' },
    openPop: { ca: "Obre'l", es: 'Ábrelo', en: 'Open it' },
  };

  const $ = (id) => document.getElementById(id);
  const { shuffle } = M;
  function doneList() {
    return M.store.get(DONE_KEY, []);
  }
  function goldList() {
    return M.store.get(GOLD_KEY, []);
  }
  function markGold(id) {
    const list = goldList();
    if (!list.includes(id)) list.push(id);
    M.store.set(GOLD_KEY, list);
  }
  function markDone(id) {
    const list = doneList();
    if (!list.includes(id)) list.push(id);
    M.store.set(DONE_KEY, list);
  }

  const allBooks = () => { const b = M.store.get(BOOKS_KEY, {}); return b && typeof b === 'object' && !Array.isArray(b) ? b : {}; };
  // What is saved of a book; a path that is not in the story (odd saved data) counts as none.
  function book(id) {
    const b = { ...allBooks()[id] }, R = window.MELLIS_REPAIR, s = STORIES.find((x) => x.id === id);
    if (!R.validPath(s, b.path)) delete b.path;
    if (b.fixed && !(R.validPath(s, b.fixed.path) && R.SHEETS.includes(b.fixed.sheet) && b.fixed.stars > 0)) delete b.fixed;
    return b;
  }
  function saveBook(id, more) { const all = allBooks(); all[id] = { ...book(id), ...more }; M.store.set(BOOKS_KEY, all); }

  // ---------- The village on the island ----------
  // Each book has two of its people: reading it brings the first and mending it the second. The one these stars make better comes
  // (the first of the two, the other one if not); when both are as good as that, whoever the island gives. If she has chosen one on the
  // island and it can still come, that one comes.
  const ISLAND = M.world, HOME = ISLAND.def('reading').own.HOME;
  function award(id, stars, order) {
    const levels = ISLAND.levels('reading'), want = (ISLAND.state().c.reading || {}).t, better = (p) => (levels[p] || 0) < stars, mine = want && better(want) ? want : order.map((i) => HOME[id][i]).find(better);
    if (mine) ISLAND.choose('reading', mine);
    const got = ISLAND.win('reading', stars);
    if (want && got && got.prize !== want) ISLAND.choose('reading', want);
    return got;
  }

  // Which ending she has read last: her book's cover shows it, as its place in the village does
  const endOf = (id) => { const b = book(id), at = (b.fixed && b.fixed.path) || b.path; return Array.isArray(at) ? (at.includes('e2') ? 2 : at.includes('e1') ? 1 : 0) : 0; };
  // Who lives in the village for her: whoever waits in a parcel she has not opened is still a surprise
  function lived() {
    const levels = { ...ISLAND.levels('reading') };
    ((ISLAND.state().c.reading || {}).w || []).slice().reverse().forEach((x) => { levels[x.p] = x.f; });
    return levels;
  }

  // ---------- The first round (?go=1): a tiny book of its own (first.js), read with the same microphone ----------
  const first = new URLSearchParams(location.search).get('go') === '1' && window.MellisReadFirst({
    get round() { return round; }, end: () => showWin(round.stars()),
    go(id) { tapFrom = performance.now() + 500; goTo(id); },
    save() { award(story.id, round.stars(), [0, 1]); releaseMic(); },
  });

  // ---------- State ----------
  let level = 'short';
  let story = null, nodeId = null, path = [], recordings = {}, recMs = {}, quizOrder = [];
  let screen = 'shelf', ending = null;

  function show(name) {
    screen = name;
    ['shelf', 'read', 'quiz', 'repair'].forEach((s) => { $(s).hidden = s !== name; });
    $('win').hidden = true;
    if (ending) { ending.stop(); ending = null; }
    if (name === 'shelf') releaseMic();
  }

  // ---------- Shelf ----------
  // A restored book wears its new binding: a stitched spine, corners and a clasp (golden with ⭐⭐⭐)
  function bookHTML(s, done, gold) {
    const { fixed } = book(s.id), levels = lived();
    return `<button class="book${gold ? ' golden' : ''}${fixed ? ' restored r' + fixed.stars : ''}" data-id="${s.id}" style="background:${s.color}">
      <span class="b-icon">${window.MELLIS_REPAIR_ART.cover(s.id, endOf(s.id))}</span><span class="b-title">${M.t(s.title)}</span>
      <span class="b-who">${HOME[s.id].map((p) => `<i>${ISLAND.pic('reading', p, levels[p] || 0)}</i>`).join('')}</span>
      ${done ? `<span class="b-done">${gold ? '🌟' : '⭐'}</span>` : ''}</button>`;
  }
  function renderShelf() {
    const done = doneList(), gold = goldList();
    $('tab-short').textContent = M.t(TEXT.short);
    $('tab-long').textContent = M.t(TEXT.long);
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.level === level));
    $('books').innerHTML = STORIES.filter((s) => s.level === level)
      .map((s) => `<div class="on-shelf">${bookHTML(s, done.includes(s.id), gold.includes(s.id))}${done.includes(s.id)
        ? `<button class="fix" data-fix="${s.id}">${book(s.id).fixed ? '<span>📖</span> ' + M.t(TEXT.openPop) : '<span>🧵</span> ' + M.t(TEXT.fix)}</button>` : ''}</div>`).join('');
    const r = ISLAND.read('reading'), d = ISLAND.def('reading');
    $('village').href = ISLAND.url('reading');
    $('village').innerHTML = `<span class="v-art" aria-hidden="true">${d.landmark(r)}</span><b>${M.t(d.name)}</b><small>${r.have}/${r.total}</small>`;
  }
  document.querySelector('.tabs').addEventListener('click', (e) => {
    const t = e.target.closest('.tab');
    if (!t) return;
    M.sounds.pop();
    level = t.dataset.level;
    renderShelf();
  });
  $('books').addEventListener('click', (e) => {
    const f = e.target.closest('.fix');
    if (f) {
      M.sounds.pop();
      if (book(f.dataset.fix).fixed) repair.openPop(f.dataset.fix); else repair.open(f.dataset.fix);
      return;
    }
    const b = e.target.closest('.book');
    if (!b) return;
    M.sounds.pop();
    startStory(STORIES.find((s) => s.id === b.dataset.id));
  });

  // ---------- Reading ----------
  function startStory(s) {
    story = s;
    Object.values(s.nodes).forEach((n) => { delete n.read; });
    path = [];
    held = null;
    hushPlayer();
    Object.values(recordings).forEach((u) => URL.revokeObjectURL(u));
    recordings = {};
    recMs = {};
    goTo('start');
  }

  function goTo(id) {
    nodeId = id;
    path.push(id);
    drop();
    show('read');
    renderNode();
    window.scrollTo(0, 0);
  }

  function choicesFor(node) {
    if (!node.choices) return null;
    return typeof node.choices === 'string' ? story.choiceSets[node.choices] : node.choices;
  }

  function renderNode() {
    const node = story.nodes[nodeId];
    if (!first) {
      $('chapter').innerHTML = Array.from({ length: PATH_LEN[story.level] }, (_, i) =>
        `<span class="${i < path.length - 1 ? 'done' : i === path.length - 1 ? 'now' : ''}"></span>`).join('');
      const picture = `${story.id}/${path.join()}`;
      if ($('scene').dataset.of !== picture) { $('scene').dataset.of = picture; $('scene-pic').innerHTML = window.MellisDiorama.picture(story, nodeId, path); }
    }
    $('text').textContent = M.t(node.text);
    $('mic-label').textContent = M.t(live ? TEXT.listening : micMode === 'none' ? TEXT.noMic : held ? TEXT.go : TEXT.mic);
    $('mic').firstElementChild.textContent = micMode === 'none' ? '✅' : '🎙️';
    $('mic-note').textContent = M.t(held ? TEXT.more : TEXT.noMicNote);
    $('great').textContent = M.t(TEXT.great);
    $('listen-label').textContent = M.t(TEXT.listen);
    $('listen').setAttribute('aria-label', M.t(TEXT.listen));
    $('what-now').textContent = M.t(TEXT.whatNow);
    const read = node.read;
    $('mic-panel').hidden = !!read;
    $('after').hidden = !read;
    $('read').classList.toggle('done', !!read);
    if (!read && !live) resetMeter();
    $('listen').hidden = !recordings[nodeId];
    if (first) return;                 // what comes next is in its own book
    const choices = choicesFor(node);
    $('what-now').hidden = !choices;
    $('choices').innerHTML = choices
      ? choices.map((c) => `<button class="choice" data-to="${c.to}"><span class="c-icon">${window.MELLIS_REPAIR_ART.icon(c.icon)}</span>${M.t(c.label)}</button>`).join('')
      : `<button class="choice single" data-to="${node.end ? '#quiz' : node.next}">➡️</button>`;
  }

  // Marks the current paragraph as read and shows what comes next.
  function paragraphRead() {
    story.nodes[nodeId].read = true;
    M.sounds.match();
    renderNode();
    if (first) { first.read(nodeId); return; }
    $('after').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (!M.calm) document.querySelectorAll('#scene .act').forEach((a, i) => a.animate([{ transform: 'none' }, { transform: 'scale(1.12, .84)', offset: 0.15 }, { transform: 'translateY(-34%) rotate(8deg)', offset: 0.5 }, { transform: 'scale(1.08, .9)', offset: 0.85 }, { transform: 'none' }], { duration: 640, delay: i * 130, iterations: 2 }));
  }

  $('choices').addEventListener('click', (e) => {
    const b = e.target.closest('.choice');
    if (!b) return;
    M.sounds.pop();
    if (b.dataset.to === '#quiz') startQuiz();
    else goTo(b.dataset.to);
  });

  // ---------- Microphone: voice meter + recording ----------
  let micMode = 'unknown';  // 'ok' | 'none'
  let stream = null, actx = null, analyser = null, recorder = null, chunks = [];
  let live = false, raf = 0;
  let asking = 0, tapFrom = 0;   // when the phone asked for the microphone (0: it is not asking); the first round: the second tap of a double one says nothing
  // She stopped before the end: what she had read counts, and the recording waits to go on from there. { id, voiced, rec, from, gone }
  let held = null;
  function drop() { if (held && held.rec && held.rec.state !== 'inactive') held.rec.stop(); held = null; }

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
    } catch (e) {
      return false;
    }
  }

  function releaseMic() {
    asking = 0;
    stopListening(false);
    drop();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (actx) actx.close();
    stream = actx = analyser = null;
  }

  function resetMeter() {
    $('meter').hidden = !held;
    if (!held) $('meter-fill').style.width = '0%';
    $('mic').classList.remove('live');
    $('mic-note').hidden = micMode !== 'none' && !held;
  }

  function wordCount(text) { return text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length; }

  function noMic() {
    micMode = 'none';
    asking = 0;
    tapFrom = performance.now() + 700;
    renderNode();
    if (first) { $('mic').classList.add('first-touch'); first.ask(); }
  }

  async function startListening() {
    const mine = asking = performance.now();
    if (first) setTimeout(() => { if (asking === mine) first.sayYes(); }, 350);   // the phone is really asking her
    const ok = await ensureMic();
    if (asking !== mine) { if (ok && !live) releaseMic(); return; }               // answered too late: she has gone on without it
    asking = 0;
    if (!ok) { noMic(); return; }
    M.hush();
    tapFrom = performance.now() + 500;
    micMode = 'ok';
    live = true;
    const id = nodeId;
    const words = wordCount(M.t(story.nodes[id].text)), needed = first ? Math.max(1500, words * 380) : Math.max(4000, words * MS_PER_WORD);

    const kept = held && held.id === id ? held : null;
    held = null;
    if (kept && kept.rec && kept.rec.state === 'paused') { recorder = kept.rec; recorder.gone += Date.now() - kept.at; recorder.resume(); } else if (window.MediaRecorder) {
      chunks = [];
      try {
        const rec = recorder = new MediaRecorder(stream);
        const parts = chunks, from = Date.now();
        rec.gone = 0;
        rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
        rec.onstop = () => {
          if (!parts.length) return;
          recMs[id] = Date.now() - from - rec.gone;
          if (recordings[id]) URL.revokeObjectURL(recordings[id]);
          recordings[id] = URL.createObjectURL(new Blob(parts, { type: rec.mimeType || parts[0].type || 'audio/webm' }));
          if (nodeId === id) $('listen').hidden = false;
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
    let last = t0, floor = Infinity, threshold = 0.02;
    let voiced = kept ? kept.voiced : 0, lastVoice = 0, fullAt = 0, loud = 0;

    (function tick(now) {
      if (!live) return;
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const dt = now - last;
      last = now;
      // Background noise = the quietest moment so far (works even if she
      // starts reading straight away: there are tiny gaps between words).
      if (rms < floor) {
        floor = rms;
        threshold = Math.min(0.06, Math.max(0.012, floor * 3 + 0.008));
      }
      if (rms > threshold) lastVoice = now;
      if (now - lastVoice < 200) voiced += dt; // short gaps between syllables still count
      loud += (Math.min(1, Math.max(0, (rms - threshold) / (threshold * 4))) - loud) * 0.3;
      if (!M.calm) $('scene').style.setProperty('--loud', loud.toFixed(2)); // whoever is in the picture moves with her voice
      const progress = Math.min(1, voiced / needed);
      $('meter-fill').style.width = (progress * 100).toFixed(1) + '%';
      if (first) {                     // her voice stands the page up, and most of the way is all of it; if the phone hears nothing, the button says so
        first.voice(id, progress);
        if (progress > 0.5 && now - lastVoice > 2000) { stopListening(true); return; }
        $('mic').classList.toggle('first-touch', now - Math.max(t0, lastVoice) > 5000);
      }
      if (progress >= 1 && !fullAt) fullAt = now;
      // finished: meter full and she has stopped talking (or kept going a while)
      if (fullAt && (now - lastVoice > 1200 || now - fullAt > 6000)) { stopListening(true); return; }
      if (now - t0 > 180000) { stopListening(false); return; }
      raf = requestAnimationFrame(tick);
    })(t0);

    meterProgress = () => voiced / needed;
    voicedSoFar = () => voiced;
  }
  let meterProgress = () => 0, voicedSoFar = () => 0;

  function stopListening(done, wait) {
    if (!live) return;
    live = false;
    cancelAnimationFrame(raf);
    $('scene').style.removeProperty('--loud');
    if (wait) { // it stays where it is, for her to go on
      let rec = recorder;
      try { if (rec) rec.pause(); } catch (e) { rec = null; }
      held = { id: nodeId, voiced: voicedSoFar(), rec, at: Date.now() };
    } else if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    $('mic').classList.remove('live');
    $('mic-label').textContent = M.t(held ? TEXT.go : TEXT.mic);
    if (done) paragraphRead();
  }

  // The phone on its side: the recording waits, and she goes on from the same word
  document.addEventListener('kit-turn', (e) => { if (e.detail.up) stopListening(false, true); });
  $('mic').addEventListener('click', () => {
    if (asking) { if (performance.now() - asking > 1500) noMic(); return; }       // she goes on without waiting for the phone's question
    if (first && performance.now() < tapFrom) return;
    $('mic').classList.remove('first-touch');
    if (micMode === 'none') { M.hush(); paragraphRead(); return; }
    if (!live) { M.sounds.pop(); startListening(); return; }
    if (first) { stopListening(true); return; }                                   // she says she has read it, and that is enough
    // tapped "done": accept if she read most of it, otherwise encourage
    if (meterProgress() >= 0.8) { stopListening(true); return; }
    stopListening(false, true);
    M.sounds.tick();
    $('mic-note').textContent = M.t(TEXT.more);
    $('mic-note').hidden = false;
  });

  // ---------- Playback ----------
  let player = null;
  function play(urls) {
    if (player) { player.pause(); player = null; }
    if (live) stopListening(false);
    const queue = urls.filter(Boolean);
    (function next() {
      const url = queue.shift();
      if (!url) return;
      player = new Audio(url);
      const p = player;
      p.onended = next;
      p.play().catch(() => {});
      if (M.calm) return;
      const el = $('win').hidden ? $('scene') : $('last');      // whoever is on the screen moves with her voice
      (function tick() {
        const on = player === p && !p.paused && !p.ended, t = p.currentTime;
        el.style.setProperty('--loud', on ? Math.max(0, 0.45 + 0.3 * Math.sin(t * 9) + 0.2 * Math.sin(t * 23)).toFixed(2) : 0);
        if (player === p && !p.ended) requestAnimationFrame(tick); else el.style.removeProperty('--loud');
      })();
    })();
  }
  $('listen').addEventListener('click', () => { M.sounds.pop(); play([recordings[nodeId]]); });
  $('listen-all').addEventListener('click', () => { M.sounds.pop(); play(path.map((id) => recordings[id])); });

  // ---------- Quiz & finish ----------
  // The Mellis rule: hearts on the questions, the sound + pause, the 2nd miss shows the answer. A shown answer does not earn the
  // book: another question about the same story comes, with the hearts she has left. With no hearts left the round starts
  // again with a question she has not just had. She never has to read the story aloud again for it.
  const round = M.round({ heartsEl: $('hearts'), onOut: () => { round.start(); ask(true); } });
  let question = null, wrongOnes = [], locked = false, asksMore = false;

  function startQuiz() {
    show('quiz');
    round.start();
    ask(false);
  }
  function ask(more) {
    const n = story.questions.length, ix = ((Number.isInteger(book(story.id).q) ? book(story.id).q : -1) + 1) % n; // in turn, also from one reading to the next
    saveBook(story.id, { q: ix });
    question = story.questions[ix];
    question.key = 'q' + ix;
    asksMore = more;
    wrongOnes = [];
    locked = false;
    quizOrder = shuffle(question.options.map((o, i) => i));
    renderQuiz();
  }
  function renderQuiz() {
    $('q-head').textContent = M.t(asksMore ? TEXT.another : TEXT.qHead);
    $('q').textContent = M.t(question.q);
    $('answers').innerHTML = quizOrder.map((i) =>
      `<button class="answer${wrongOnes.includes(i) ? ' wrong' : ''}${locked && i === 0 ? ' reveal' : ''}" data-i="${i}">${M.t(question.options[i])}</button>`).join('');
  }
  $('answers').addEventListener('click', (e) => {
    const b = e.target.closest('.answer');
    if (!b || locked || round.busy || b.classList.contains('wrong')) return;
    if (b.dataset.i !== '0') {
      b.classList.add('wrong');
      wrongOnes.push(+b.dataset.i);
      round.wrong(question.key).then(({ reveal }) => {
        if (!reveal) return;
        locked = true;
        renderQuiz();
        setTimeout(() => ask(true), 2600);
      });
      return;
    }
    locked = true;
    finish();
  });

  function finish() {
    markDone(story.id);
    saveBook(story.id, { path: path.slice() });
    const stars = round.stars();
    if (stars === 3) markGold(story.id);
    award(story.id, stars, [0, 1]);
    showWin(stars);
  }
  function showWin(stars) {
    $('win-stars').innerHTML = M.starsHTML(stars);
    $('win-text').textContent = M.t(TEXT.win);
    $('listen-all').setAttribute('aria-label', M.t(TEXT.listenAll));
    ISLAND.gift($('gift'), 'reading');
    $('listen-all').hidden = !path.some((id) => recordings[id]);
    $('messy-label').textContent = M.t(TEXT.messy);
    $('win').hidden = false;
    if (ending) ending.stop();
    ending = first ? first.last($('last')) : window.MellisDiorama.last($('last'), story, path);
    M.sounds.win();
    M.confetti();
    const rec = recordings[path[path.length - 1]], at = ending;     // and her own voice tells the last page
    if (rec && !M.isMuted()) setTimeout(() => { if (ending === at && !player) play([rec]); }, 1500);
  }

  // ---------- El conte desendreçat (repair.js) ----------
  // Her voice of this reading, while it is in memory: { [node]: { url, ms } }, or null when it is another story or branch
  function voiceOf(id, p) {
    if (!story || story.id !== id || path.join() !== p.join() || !path.some((n) => recordings[n])) return null;
    return Object.fromEntries(path.filter((n) => recordings[n]).map((n) => [n, { url: recordings[n], ms: recMs[n] || 4000 }]));
  }
  function hushPlayer() { if (player) { player.pause(); player = null; } }
  window.addEventListener('mellis-mute', () => { if (M.isMuted()) hushPlayer(); });
  const repair = window.MellisRepair({
    STORIES, show, book, saveBook, voice: voiceOf, hush: hushPlayer, award: (id, stars) => award(id, stars, [1, 0]),
    isDone: (id) => doneList().includes(id),
    bookHTML: (s) => bookHTML(s, true, goldList().includes(s.id)),
    read: startStory,
    shelf(id, lands) {                   // back to the shelf, where that book is
      level = STORIES.find((s) => s.id === id).level;
      show('shelf');
      renderShelf();
      window.scrollTo(0, 0);
      if (!lands) return;
      const el = document.querySelector(`#books .book[data-id="${id}"]`);
      el.parentNode.classList.add('lands');
      el.scrollIntoView({ block: 'nearest' });
      M.sounds.clink();
    },
  });
  $('messy').addEventListener('click', () => { M.sounds.pop(); repair.open(story.id); });

  $('again').addEventListener('click', () => { M.sounds.pop(); startStory(story); });
  $('to-shelf').addEventListener('click', () => { M.sounds.pop(); hushPlayer(); show('shelf'); renderShelf(); });

  // ---------- Language & setup ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    renderShelf();
    if (screen === 'read' && story) renderNode();
    if (screen === 'quiz' && story) renderQuiz();
    if (screen === 'repair') repair.render();
    if (!$('win').hidden) {
      $('win-text').textContent = M.t(TEXT.win);
      $('listen-all').setAttribute('aria-label', M.t(TEXT.listenAll));
      if (ending) ending.render();
      $('messy-label').textContent = M.t(TEXT.messy);
    }
  }
  M.mountControls($('controls'));
  $('twins').innerHTML = M.mascotsSVG('wave');
  $('q-fil').innerHTML = window.MELLIS_REPAIR_ART.FIL;
  M.onLang(renderText);
  if (first) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) micMode = 'none';
    else if (navigator.permissions) navigator.permissions.query({ name: 'microphone' }).then((p) => { if (p.state === 'denied' && micMode === 'unknown') { micMode = 'none'; renderNode(); } }, () => {});
    document.body.classList.add('first-round');
    $('scene').before($('hearts'));
    $('hearts').hidden = true;
    $('mic').classList.add('first-touch');
    round.start();
    startStory(first.story);
    first.open();
  } else show('shelf');
  renderText();
})();
