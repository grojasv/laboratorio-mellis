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
    title: { ca: 'Contes en veu alta', es: 'Cuentos en voz alta', en: 'Read-aloud Stories' },
    short: { ca: '📗 Contes curts', es: '📗 Cuentos cortos', en: '📗 Short stories' },
    long: { ca: '📘 Contes llargs', es: '📘 Cuentos largos', en: '📘 Long stories' },
    mic: { ca: 'Llegeix en veu alta!', es: '¡Lee en voz alta!', en: 'Read it out loud!' },
    listening: { ca: "T'escolto... toca quan acabis", es: 'Te escucho... toca al terminar', en: "I'm listening... tap when done" },
    more: { ca: 'Llegeix-ho tot en veu alta!', es: '¡Léelo todo en voz alta!', en: 'Read it all out loud!' },
    noMic: { ca: 'Ja ho he llegit en veu alta!', es: '¡Ya lo he leído en voz alta!', en: 'I read it out loud!' },
    noMicNote: { ca: 'Sense micròfon: llegeix-ho en veu alta igualment!', es: 'Sin micrófono: ¡léelo en voz alta igualmente!', en: 'No microphone: read it out loud anyway!' },
    great: { ca: 'Molt bé! 🎉', es: '¡Muy bien! 🎉', en: 'Great reading! 🎉' },
    listen: { ca: "Escolta't", es: 'Escúchate', en: 'Listen to yourself' },
    whatNow: { ca: 'Què passa ara?', es: '¿Qué pasa ahora?', en: 'What happens next?' },
    qHead: { ca: '🔎 Pregunta de detectiva', es: '🔎 Pregunta de detective', en: '🔎 Detective question' },
    win: { ca: 'Conte acabat! Un llibre nou!', es: '¡Cuento terminado! ¡Un libro nuevo!', en: 'Story finished! A new book!' },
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

  // ---------- State ----------
  let level = 'short';
  let story = null, nodeId = null, path = [], recordings = {}, recMs = {}, quizOrder = [];
  let screen = 'shelf';

  function show(name) {
    screen = name;
    ['shelf', 'read', 'quiz', 'repair'].forEach((s) => { $(s).hidden = s !== name; });
    $('win').hidden = true;
    if (name === 'shelf') releaseMic();
  }

  // ---------- Shelf ----------
  // A restored book wears its new binding: a stitched spine, corners and a clasp (golden with ⭐⭐⭐)
  function bookHTML(s, done, gold) {
    const { fixed } = book(s.id);
    return `<button class="book${gold ? ' golden' : ''}${fixed ? ' restored r' + fixed.stars : ''}" data-id="${s.id}" style="background:${s.color}">
      <span class="b-icon">${s.icon}</span><span class="b-title">${M.t(s.title)}</span>
      ${done ? `<span class="b-done">${gold ? '🌟' : '⭐'}</span>` : ''}</button>`;
  }
  function renderShelf() {
    const done = doneList(), gold = goldList();
    $('tab-short').textContent = M.t(TEXT.short);
    $('tab-long').textContent = M.t(TEXT.long);
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.level === level));
    $('books').innerHTML = STORIES.filter((s) => s.level === level)
      .map((s) => `<div class="on-shelf">${bookHTML(s, done.includes(s.id), gold.includes(s.id))}${done.includes(s.id)
        ? `<button class="fix" data-fix="${s.id}">${book(s.id).fixed ? '<span>✨</span> ' + M.t(TEXT.openPop) : '<span>🧵</span> ' + M.t(TEXT.fix)}</button>` : ''}</div>`).join('');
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
    Object.values(recordings).forEach((u) => URL.revokeObjectURL(u));
    recordings = {};
    recMs = {};
    goTo('start');
  }

  function goTo(id) {
    nodeId = id;
    path.push(id);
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
    const total = PATH_LEN[story.level];
    $('chapter').innerHTML = Array.from({ length: total }, (_, i) =>
      `<span class="${i < path.length - 1 ? 'done' : i === path.length - 1 ? 'now' : ''}"></span>`).join('');
    $('scene').textContent = node.scene;
    $('text').textContent = M.t(node.text);
    $('mic-label').textContent = M.t(live ? TEXT.listening : micMode === 'none' ? TEXT.noMic : TEXT.mic);
    $('mic-note').textContent = M.t(TEXT.noMicNote);
    $('great').textContent = M.t(TEXT.great);
    $('listen-label').textContent = M.t(TEXT.listen);
    $('what-now').textContent = M.t(TEXT.whatNow);
    const read = node.read;
    $('mic-panel').hidden = !!read;
    $('after').hidden = !read;
    if (!read && !live) resetMeter();
    $('listen').hidden = !recordings[nodeId];
    const choices = choicesFor(node);
    $('what-now').hidden = !choices;
    $('choices').innerHTML = choices
      ? choices.map((c) => `<button class="choice" data-to="${c.to}"><span class="c-icon">${c.icon}</span>${M.t(c.label)}</button>`).join('')
      : `<button class="choice single" data-to="${node.end ? '#quiz' : node.next}">➡️</button>`;
  }

  // Marks the current paragraph as read and shows what comes next.
  function paragraphRead() {
    story.nodes[nodeId].read = true;
    M.sounds.match();
    renderNode();
    $('after').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
    stopListening(false);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (actx) actx.close();
    stream = actx = analyser = null;
  }

  function resetMeter() {
    $('meter').hidden = true;
    $('meter-fill').style.width = '0%';
    $('mic').classList.remove('live');
    $('mic-note').hidden = micMode !== 'none';
  }

  function wordCount(text) { return text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length; }

  async function startListening() {
    const ok = await ensureMic();
    if (!ok) {
      micMode = 'none';
      $('mic-label').textContent = M.t(TEXT.noMic);
      $('mic-note').hidden = false;
      return;
    }
    micMode = 'ok';
    live = true;
    const id = nodeId;
    const needed = Math.max(4000, wordCount(M.t(story.nodes[id].text)) * MS_PER_WORD);

    chunks = [];
    if (window.MediaRecorder) {
      try {
        const rec = recorder = new MediaRecorder(stream);
        const parts = chunks, from = Date.now();
        rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
        rec.onstop = () => {
          if (!parts.length) return;
          recMs[id] = Date.now() - from;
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
    let voiced = 0, lastVoice = 0, fullAt = 0;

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
      const progress = Math.min(1, voiced / needed);
      $('meter-fill').style.width = (progress * 100).toFixed(1) + '%';
      if (progress >= 1 && !fullAt) fullAt = now;
      // finished: meter full and she has stopped talking (or kept going a while)
      if (fullAt && (now - lastVoice > 1200 || now - fullAt > 6000)) { stopListening(true); return; }
      if (now - t0 > 180000) { stopListening(false); return; }
      raf = requestAnimationFrame(tick);
    })(t0);

    meterProgress = () => voiced / needed;
  }
  let meterProgress = () => 0;

  function stopListening(done) {
    if (!live) return;
    live = false;
    cancelAnimationFrame(raf);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    $('mic').classList.remove('live');
    $('mic-label').textContent = M.t(TEXT.mic);
    if (done) paragraphRead();
  }

  $('mic').addEventListener('click', () => {
    if (micMode === 'none') { paragraphRead(); return; }
    if (!live) { M.sounds.pop(); startListening(); return; }
    // tapped "done": accept if she read most of it, otherwise encourage
    if (meterProgress() >= 0.8) { stopListening(true); return; }
    stopListening(false);
    M.sounds.miss();
    $('mic-note').textContent = M.t(TEXT.more);
    $('mic-note').hidden = false;
    $('meter-fill').style.width = '0%';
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
      player.onended = next;
      player.play().catch(() => {});
    })();
  }
  $('listen').addEventListener('click', () => { M.sounds.pop(); play([recordings[nodeId]]); });
  $('listen-all').addEventListener('click', () => { M.sounds.pop(); play(path.map((id) => recordings[id])); });

  // ---------- Quiz & finish ----------
  // The Mellis rule: hearts on the questions, "oh oh" + pause, the 2nd miss shows the answer. A shown answer does not earn the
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
    $('win-stars').innerHTML = M.starsHTML(stars);
    $('win-text').textContent = M.t(TEXT.win);
    $('new-book').innerHTML = bookHTML(story, true, stars === 3);
    $('listen-all-label').textContent = M.t(TEXT.listenAll);
    $('listen-all').hidden = !path.some((id) => recordings[id]);
    $('messy-label').textContent = M.t(TEXT.messy);
    $('win').hidden = false;
    M.sounds.win();
    M.confetti();
  }

  // ---------- El conte desendreçat (repair.js) ----------
  // Her voice of this reading, while it is in memory: { [node]: { url, ms } }, or null when it is another story or branch
  function voiceOf(id, p) {
    if (!story || story.id !== id || path.join() !== p.join() || !path.some((n) => recordings[n])) return null;
    return Object.fromEntries(path.filter((n) => recordings[n]).map((n) => [n, { url: recordings[n], ms: recMs[n] || 4000 }]));
  }
  function hushPlayer() { if (player) { player.pause(); player = null; } }
  const repair = window.MellisRepair({
    STORIES, show, book, saveBook, voice: voiceOf, hush: hushPlayer,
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
  $('to-shelf').addEventListener('click', () => { M.sounds.pop(); show('shelf'); renderShelf(); });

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
      $('new-book').innerHTML = bookHTML(story, true, goldList().includes(story.id));
      $('listen-all-label').textContent = M.t(TEXT.listenAll);
      $('messy-label').textContent = M.t(TEXT.messy);
    }
  }
  M.mountControls($('controls'));
  $('twins').innerHTML = M.mascotsSVG('wave');
  M.onLang(renderText);
  show('shelf');
  renderText();
})();
