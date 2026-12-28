(function () {
  const M = window.Mellis, W = M.world, B = window.BOOK_LANDS;
  const L = (ca, es, en) => ({ ca, es, en });
  const BOOKS_KEY = 'mellis.passport.books';   // newest first: { id, date, title, cover?, emoji, color, lang, readers: {memberId: face}, tags: [] }
  const FAMILY_KEY = 'mellis.passport.family'; // [{ id, e, name }]
  // Photos and everything else stay on this device (localStorage). What a book brought is the corner's own (mellis.world), under 'by':
  // { bookId: { p: prize, t: its title in short, d: day, g: 1 when they have talked about it, w: 1 while its parcel waits for another day } }

  const { FACES, TAGS, MEDALS, books, family } = B;
  const COVER_EMOJI = ['📕', '📗', '📘', '📙', '🐉', '🦄', '🐶', '🐱', '🚀', '🏰', '🧚', '🦖', '🌈', '⚽', '👑', '🌊', '🐻', '🔍'];
  const COLORS = ['#ff6fb5', '#9b5de5', '#3a86ff', '#2ec4b6', '#3fb36b', '#ffd23f', '#ff9f1c', '#e5383b'];
  const LANGS = { ca: 'CA', es: 'ES', en: 'EN' };
  const MEMBER_EMOJI = ['👧', '👧🏻', '👧🏽', '👦', '👩', '👨', '👵', '👴', '🧑'];
  const A_DAY = 3;                              // parcels in one day: more books are stamped all the same, and their parcels come another day

  const TEXT = {
    title: L('Passaport lector', 'Pasaporte lector', 'Reading Passport'),
    head: L('Passaport lector de la família', 'Pasaporte lector de la familia', "The family's Reading Passport"),
    add: L('Llibre nou', 'Libro nuevo', 'New book'),
    empty: L('Encara no hi ha cap segell. Llegiu un llibre i afegiu-lo!', 'Todavía no hay ningún sello. ¡Leed un libro y añadidlo!', 'No stamps yet. Read a book and add it!'),
    family: L('La família lectora', 'La familia lectora', 'Our reading family'),
    familyHelp: L('Escriu el nom de cada lector (o deixa només la cara).', 'Escribe el nombre de cada lector (o deja solo la cara).', 'Type each reader\'s name (or just keep the face).'),
    addMember: L('Afegeix un lector', 'Añadir lector', 'Add a reader'),
    steps: {
      cover: L('Com és la coberta?', '¿Cómo es la portada?', 'What does the cover look like?'),
      title: L('Com es diu el llibre?', '¿Cómo se llama el libro?', "What's the book called?"),
      readers: L("Qui l'ha llegit i quant li ha agradat?", '¿Quién lo ha leído y cuánto le ha gustado?', 'Who read it, and how much did they like it?'),
      tags: L('Com és el llibre? Tria fins a 3.', '¿Cómo es el libro? Elige hasta tres.', 'What is the book like? Pick up to 3.'),
    },
    photo: L('Fes una foto', 'Haz una foto', 'Take a photo'),
    orEmoji: L('O tria un dibuix:', 'O elige un dibujo:', 'Or pick a picture:'),
    titlePh: L('Títol del llibre', 'Título del libro', 'Book title'),
    readIn: L('El vàrem llegir en:', 'Lo hemos leído en:', 'We read it in:'),
    press: L('Segellau-lo!', '¡Selladlo!', 'Stamp it!'),
    stamped: L('SEGELLAT!', '¡SELLADO!', 'STAMPED!'),
    newMedal: L('Bandera nova al vaixell!', '¡Bandera nueva en el barco!', 'A new flag on the ship!'),
    tomorrow: L('Avui el vaixell ja va ple. Demà durà el paquet!', 'Hoy el barco ya va lleno. ¡Mañana traerá el paquete!', 'The ship is full today. It\'ll bring the parcel tomorrow!'),
    already: L("Ja el teniu al passaport! Qui més l'ha llegit?", '¡Ya lo tenéis en el pasaporte! ¿Quién más lo ha leído?', 'It\'s already in your passport! Who else has read it?'),
    another: L('És un altre', 'Es otro', "It's another one"),
    share: L('Comparteix', 'Compartir', 'Share'),
    talk: L('En parlam?', '¿Hablamos?', "Let's talk!"),
    gold: L("Parlau del llibre i serà d'or!", '¡Hablad del libro y será de oro!', 'Talk about a book and it turns gold!'),
    golden: L("Ja és d'or! Quina conversa!", '¡Ya es de oro! ¡Qué conversación!', 'It\'s gold now! What a chat!'),
    chat: L('Quina conversa més bona!', '¡Qué buena conversación!', 'What a lovely chat!'),
    ship: L('Al vaixell', 'Al barco', 'To the ship'),
    recommend: L('Et recoman aquest llibre!', '¡Te recomiendo este libro!', 'I recommend this book!'),
    sure: L('Segur? Toca una altra vegada', '¿Seguro? Toca otra vez', 'Sure? Tap again'),
    noRoom: L("No hi cap la foto: hem guardat el llibre amb un dibuix.", 'No cabe la foto: hemos guardado el libro con un dibujo.', "The photo didn't fit: we saved it with a picture instead."),
    full: L('El telèfon és ple. Demanau ajuda a una persona gran.', 'El teléfono está lleno. Pedid ayuda a una persona mayor.', 'The phone is full. Ask a grown-up for help.'),
    untitled: L('Llibre sense títol', 'Libro sin título', 'Untitled book'),
    // its first round
    moveIn: L('Vol viure dins un llibre de ca teva. De quin color és el llibre?', 'Quiere vivir en un libro de tu casa. ¿De qué color es el libro?', 'Somebody wants to live in one of your books at home. What colour is the book?'),
    feel: L('I què et fa sentir?', '¿Y qué te hace sentir?', 'And how does it make you feel?'),
    hard: L('Segella\'l ben fort!', '¡Séllalo bien fuerte!', 'Stamp it, nice and hard!'),
    openIt: L('Toc, toc! Obre el llibre!', '¡Toc, toc! ¡Abre el libro!', 'Knock, knock! Open the book!'),
    home: L('Per fi té casa!', '¡Por fin tiene casa!', 'A home at last!'),
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = (t) => M.speak(M.spoken(t), M.lang);
  function save(key, v) { localStorage.setItem(key, JSON.stringify(v)); } // throws when full: callers handle it
  const memberLabel = (m) => `${esc(m.e)}${m.name ? ' ' + esc(m.name) : ''}`;
  const coverHTML = B.cover;
  const dateLabel = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString({ ca: 'ca-ES', es: 'es-ES', en: 'en-GB' }[M.lang], { day: 'numeric', month: 'short' }).replace(/ de | d['’]/, ' ').replace('.', ''); };
  const bestFace = (b) => { const v = B.readersOf(b).map((m) => m.face); return v.length ? FACES[Math.max(...v)].e : '📖'; };
  const today = () => { const t = new URLSearchParams(location.search).get('today'); if (t) return t; const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // ---------- What a book brings: one parcel for each book, once ----------
  const plain = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const short = (t) => { let h = 5381; for (const c of plain(t)) h = (h * 33 + c.codePointAt(0)) % 4294967291; return plain(t) ? h.toString(36) : ''; };
  const by = () => { const o = W.get('passport', 'by', {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
  const note = (id, v) => W.set('passport', 'by', { ...by(), [id]: { ...by()[id], ...v } });
  const ids = W.def('passport').prizes.map((p) => p.id);
  // The books from before the island brought their crew all at once (before, in games.js), the oldest first: which one was whose
  function settle() {
    const mine = by(), old = books().filter((b) => b.id !== undefined && !mine[b.id]).reverse();
    if (old.length) W.set('passport', 'by', { ...mine, ...Object.fromEntries(old.map((b, i) => [b.id, { p: ids[i % ids.length], t: short(b.title), d: '' }])) });
  }
  function deliver(id) {
    const mine = by(), me = mine[id] || {}, day = today();
    if (Object.values(mine).filter((x) => x && x.d === day).length >= A_DAY) { note(id, { w: 1 }); return null; }
    const got = W.win('passport', me.g ? 3 : 2);
    if (got) note(id, { p: got.prize, d: day, w: 0 });
    return got;
  }
  // A new book: a parcel today, or another day; and none for a book that already brought one (deleted and added again)
  function reward(b) {
    const t = short(b.title), was = t && Object.keys(by()).find((k) => k !== String(b.id) && by()[k] && by()[k].t === t);
    if (was) { note(b.id, { ...by()[was], t, w: 0, d: '' }); return { again: true }; }
    note(b.id, { t });
    const got = deliver(b.id);
    return got ? { got } : { later: true };
  }
  function late() { const mine = by(); books().map((b) => b.id).reverse().filter((id) => mine[id] && mine[id].w).forEach(deliver); }
  // They have talked about it: the friend this book brought turns golden. The prize she was playing for stays the same
  function gild(id) {
    const me = by()[id];
    if (!me || me.g) return false;
    note(id, { g: 1 });
    if (!me.p || (W.levels('passport')[me.p] || 0) >= 3) return false;
    const chosen = (W.state().c.passport || {}).t;
    W.choose('passport', me.p);
    W.win('passport', 3);
    if (chosen && chosen !== me.p) W.choose('passport', chosen);
    return true;
  }
  const waiting = () => W.parcels('passport').length > 0;

  // ---------- Screens ----------
  const SCREENS = ['home', 'wizard', 'family'];
  function show(name) {
    SCREENS.forEach((s) => { $(s).hidden = s !== name; });
    window.scrollTo(0, 0);
  }

  // ---------- Home: the passport ----------
  function renderHome() {
    const list = books();
    $('head').textContent = M.t(TEXT.head);
    $('add-label').textContent = M.t(TEXT.add);
    $('family-btn').innerHTML = `${family().slice(0, 5).map((m) => esc(m.e)).join('')} ✏️`;
    if (waiting()) W.gift($('play-for'), 'passport'); else W.shadow($('play-for'), 'passport');
    $('stamps').innerHTML = list.length
      ? list.map((b) => `<button class="stamp-card" data-id="${esc(b.id)}">
          <span class="cover">${coverHTML(b)}</span>
          <span class="stamp-mark">${bestFace(b)}<small>${dateLabel(b.date)}</small></span>
          ${b.title || !b.cover ? `<span class="s-title">${esc(b.title || M.t(TEXT.untitled))}</span>` : ''}</button>`).join('')
      : `<p class="empty">${M.t(TEXT.empty)}</p>`;
    // while the page is nearly empty: the land of the next book, in pencil, and the ship that goes by behind it
    if (list.length > 3) return;
    const n = document.createElement('button');
    n.type = 'button'; n.className = `next-land${list.length ? ' more' : ''}`; n.setAttribute('aria-label', M.t(TEXT.add));
    n.innerHTML = `<span class="next-ship">${W.def('passport').landmark({ have: Object.values(W.levels('passport')).filter(Boolean).length, total: 12 })}</span>`;
    n.append(B.sketch());
    $('stamps').append(n);
  }
  $('family-btn').addEventListener('click', () => { M.sounds.pop(); openFamily(); });
  $('stamps').addEventListener('click', (e) => { if (e.target.closest('.next-land')) { M.sounds.pop(); startWizard(null); return; } const b = e.target.closest('.stamp-card'); if (b) { M.sounds.pop(); openBook(b.dataset.id); } });
  $('add').addEventListener('click', () => { M.sounds.pop(); startWizard(null); });
  const byId = (id) => books().find((x) => String(x.id) === String(id));

  // ---------- Wizard: add / edit a book ----------
  const STEPS = ['cover', 'title', 'readers', 'tags'];
  let draft = null, step = 0, editing = null, other = false, saving = false;

  function startWizard(id, preset, atStep) {
    editing = id; other = false; saving = false;
    const b = id !== null && byId(id);
    draft = b ? { emoji: COVER_EMOJI[0], color: COLORS[0], lang: M.lang, title: '', cover: null, ...JSON.parse(JSON.stringify(b)) }
      : { id: 'b' + Date.now(), date: new Date().toISOString(), title: '', cover: null, emoji: COVER_EMOJI[0], color: COLORS[0], lang: M.lang, readers: {}, tags: [], ...(preset || {}) };
    if (!draft.readers || typeof draft.readers !== 'object') draft.readers = {};
    if (!Array.isArray(draft.tags)) draft.tags = [];
    if (preset && editing !== null) draft.readers = { ...preset.readers, ...draft.readers };
    step = atStep ? STEPS.indexOf(atStep) : 0;
    show('wizard');
    renderStep(true);
  }
  // What each step needs: a photo or a title, somebody who has read it, and a sticker to build its land with
  const ready = (name) => (name === 'title' ? !!(draft.cover || draft.title.trim() || editing !== null) : name === 'readers' ? Object.keys(draft.readers).length > 0 : name === 'tags' ? draft.tags.length > 0 || editing !== null : true);
  function next() { $('w-next').disabled = !ready(STEPS[step]); }
  function renderStep(speak) {
    const name = STEPS[step];
    $('w-dots').innerHTML = STEPS.map((s, i) => `<span class="${i < step ? 'done' : i === step ? 'now' : ''}">●</span>`).join('');
    $('w-ask').textContent = M.t(TEXT.steps[name]);
    const fam = family();
    let html = '';
    if (name === 'cover') {
      html = `<div class="w-top"><span class="cover">${coverHTML(draft)}</span>
        <button class="go-btn photo-btn" id="photo-btn"><i>📷</i>${M.t(TEXT.photo)}</button></div>
        <p class="w-help">${M.t(TEXT.orEmoji)}</p>
        <div class="pick-grid">${COVER_EMOJI.map((e) => `<button class="pick${!draft.cover && draft.emoji === e ? ' on' : ''}" data-emoji="${e}">${e}</button>`).join('')}</div>
        <div class="pick-row">${COLORS.map((c) => `<button class="swatch${!draft.cover && draft.color === c ? ' on' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}</div>`;
    } else if (name === 'title') {
      html = `<div class="w-cover"><span class="cover">${coverHTML(draft)}</span></div>
        <input class="title-in" id="title-in" maxlength="60" placeholder="${M.t(TEXT.titlePh)}" value="${esc(draft.title)}" autocomplete="off" enterkeyhint="done">
        <p class="w-help">${M.t(TEXT.readIn)}</p>
        <div class="pick-row">${Object.keys(LANGS).map((l) => `<button class="flag flag-${l}${draft.lang === l ? ' active' : ''}" data-book-lang="${l}"><span>${LANGS[l]}</span></button>`).join('')}</div>`;
    } else if (name === 'readers') {
      html = `<div class="rates">${fam.map((m) => `
        <div class="rate-row${draft.readers[m.id] !== undefined ? ' on' : ''}" data-m="${esc(m.id)}"><span class="r-who"><span class="r-e">${esc(m.e)}</span>${m.name ? `<small>${esc(m.name)}</small>` : ''}</span>
          <div class="faces">${FACES.map((f, i) => `<button class="face${draft.readers[m.id] === i ? ' on' : ''}" data-m="${esc(m.id)}" data-f="${i}" aria-label="${M.t(f.name)}">${f.e}</button>`).join('')}</div></div>`).join('')}</div>
        <p class="face-name" id="face-name"></p>`;
    } else {
      html = `<div class="w-land" id="w-land"></div>
        <div class="tags">${TAGS.map((t) => `<button class="tag${draft.tags.includes(t.id) ? ' on' : ''}" data-t="${t.id}"><span class="t-e">${t.e}</span><span>${M.t(t.name)}</span></button>`).join('')}</div>`;
    }
    $('w-body').innerHTML = html;
    $('w-body').dataset.step = name;
    $('w-next').textContent = step === STEPS.length - 1 ? (editing !== null ? '👍' : '🛂') : '➡️';
    if (name === 'tags') land();
    next();
    if (speak) say(M.t(TEXT.steps[name]));
  }
  // its land, built before her eyes with every sticker
  function land(fresh) {
    const el = B.make(draft, family());
    $('w-land').replaceChildren(el);
    if (fresh) { const x = el.querySelector(`.bl-t[data-tag="${fresh}"]`); if (x) { B.rise(x); setTimeout(() => { if (x.isConnected) B.act(el, fresh, x); }, M.calm ? 0 : 520); } }
  }

  $('w-body').addEventListener('click', (e) => {
    const t = e.target;
    const pickE = t.closest('[data-emoji]'), sw = t.closest('[data-color]'), lang = t.closest('[data-book-lang]');
    const face = t.closest('.face'), row = t.closest('.r-who'), tag = t.closest('.tag');
    if (t.closest('#photo-btn')) { $('photo-in').click(); return; }
    if (pickE) { draft.emoji = pickE.dataset.emoji; draft.cover = null; }
    else if (sw) { draft.color = sw.dataset.color; draft.cover = null; }
    else if (lang) { draft.title = $('title-in').value; draft.lang = lang.dataset.bookLang; }
    else if (face || row) {                                           // one tap: she has read it, and this is how much she liked it. The same tap again: not her
      const m = (face || row.closest('.rate-row')).dataset.m, f = face ? +face.dataset.f : 2, off = draft.readers[m] === f || (!face && draft.readers[m] !== undefined);
      if (off) delete draft.readers[m]; else draft.readers[m] = f;
      M.sounds.pop();
      renderStep(false);
      if (!off) { $('face-name').textContent = `${FACES[f].e} ${M.t(FACES[f].name)}`; say(M.t(FACES[f].name)); }
      return;
    } else if (tag) {
      const id = tag.dataset.t, on = draft.tags.includes(id);
      if (on) draft.tags = draft.tags.filter((x) => x !== id);
      else if (draft.tags.length < 3) { draft.tags.push(id); say(M.t(TAGS.find((x) => x.id === id).name)); }
      else { M.sounds.boing(); return; }
      M.sounds.pop();
      tag.classList.toggle('on', !on);
      land(on ? '' : id); next();
      return;
    } else return;
    M.sounds.pop();
    renderStep(false);
  });
  $('w-body').addEventListener('input', (e) => { if (e.target.id === 'title-in') { draft.title = e.target.value; next(); } });
  $('w-body').addEventListener('keydown', (e) => { if (e.target.id === 'title-in' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });

  // a photo of the cover, shrunk so many fit on the device
  function shrink(img, w0, h0, q) {
    const c = document.createElement('canvas');
    c.width = w0; c.height = h0;
    const k = Math.max(w0 / img.width, h0 / img.height), w = img.width * k, h = img.height * k;
    c.getContext('2d').drawImage(img, (w0 - w) / 2, (h0 - h) / 2, w, h);
    return c.toDataURL('image/jpeg', q);
  }
  $('photo-in').addEventListener('change', () => {
    const file = $('photo-in').files[0];
    if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file), mine = draft;
    img.onerror = () => { URL.revokeObjectURL(url); $('photo-in').value = ''; M.sounds.boing(); };
    img.onload = () => {
      mine.cover = shrink(img, 300, 400, 0.7);
      URL.revokeObjectURL(url);
      $('photo-in').value = '';
      M.sounds.match();
      if (draft !== mine || STEPS[step] !== 'cover' || $('wizard').hidden) return;
      renderStep(false);                                              // she sees it for a moment, and on it goes
      setTimeout(() => { if (draft === mine && STEPS[step] === 'cover' && mine.cover && !$('wizard').hidden) { step++; renderStep(true); } }, 1100);
    };
    img.src = url;
  });

  $('w-back').addEventListener('click', () => {
    M.sounds.pop();
    if (step === 0) { show('home'); renderHome(); return; }
    step--;
    renderStep(true);
  });
  let tapped = 0;
  $('w-next').addEventListener('click', () => {
    if ($('w-next').disabled || saving) return;
    if (performance.now() - tapped < 350) return;                     // a quick finger never skips a step she has not seen
    tapped = performance.now();
    M.sounds.pop();
    if (STEPS[step] === 'title') {
      draft.title = $('title-in').value.trim();
      const twin = editing === null && !other && plain(draft.title) && books().find((b) => plain(b.title) === plain(draft.title));
      if (twin) { same(twin); return; }
    }
    if (step < STEPS.length - 1) { step++; renderStep(true); return; }
    stampIt();
  });
  // The book is already there: somebody else has read it, or it is another one with the same name
  function same(b) {
    $('same-cover').innerHTML = coverHTML(b);
    $('same-text').textContent = M.t(TEXT.already);
    $('same-yes').textContent = `📖 ${b.title}`;
    $('same-no').textContent = M.t(TEXT.another);
    $('same').hidden = false;
    $('same-yes').onclick = () => { M.sounds.pop(); $('same').hidden = true; startWizard(b.id, null, 'readers'); };
    $('same-no').onclick = () => { M.sounds.pop(); $('same').hidden = true; other = true; step++; renderStep(true); };
    say(M.t(TEXT.already));
  }

  // Saved before anything moves. If the phone is full: a smaller photo, then a drawing, and never in silence → a note, or false
  async function keep() {
    const before = books(), put = () => save(BOOKS_KEY, editing !== null ? before.map((b) => (String(b.id) === String(editing) ? draft : b)) : [draft].concat(before));
    try { put(); return ''; } catch (e) { /* full */ }
    if (draft.cover) {
      const small = await new Promise((ok) => { const img = new Image(); img.onload = () => ok(shrink(img, 180, 240, 0.5)); img.onerror = () => ok(null); img.src = draft.cover; }), big = draft.cover;
      if (small && small.length < big.length) try { draft.cover = small; put(); return ''; } catch (e) { /* still full */ }
      try { draft.cover = null; put(); return M.t(TEXT.noRoom); } catch (e) { draft.cover = big; }
    }
    return false;
  }
  async function stampIt() {
    saving = true;
    const had = MEDALS.filter((m) => m.ok(books())).map((m) => m.id), what = await keep();
    saving = false;
    if (what === false) { $('w-ask').textContent = M.t(TEXT.full); say(M.t(TEXT.full)); M.sounds.boing(); return; }
    if (editing !== null) { const id = editing; note(id, { t: short(draft.title) }); show('home'); renderHome(); openBook(id, true); return; }
    const won = reward(draft);
    show('home');
    renderHome();
    ceremony(draft, won, MEDALS.filter((m) => m.ok(books()) && !had.includes(m.id)), what);
  }

  // ---------- The stamp: she brings it down herself, and the land of the book rises ----------
  let act = 0;
  function ceremony(b, won, flags, what) {
    $('stamp-cover').innerHTML = coverHTML(b);
    $('stamp-land').innerHTML = '';
    $('stamp-end').hidden = true;
    $('stamp').hidden = false;
    press(TEXT.press, () => {}, () => up(b, won, flags, what));
  }
  // fallen: as she lets it go, before it moves · inked: the ink is dry
  function press(line, fallen, inked) {
    const mine = ++act, box = $('stamp');
    box.dataset.phase = 'press';
    $('stamp-word').textContent = M.t(TEXT.stamped);
    $('stamp-say').textContent = M.t(line);
    say(M.t(line));
    const hit = $('stamp-hit');
    let y0 = null, far = 0, done = false;
    hit.style.translate = '';
    const fall = () => {
      if (done) return;
      done = true; hit.style.translate = '';
      fallen();
      box.dataset.phase = 'down';
      setTimeout(() => {
        if (mine !== act) return;
        W.note(90, 0, 0.35, 'sine', 0.5, 45); W.note(180, 0, 0.1, 'square', 0.12); M.buzz(60);
        box.dataset.phase = 'ink';
        W.bits($('stamp-page'), ['💥', '⭐', '✨'], 9);
        say(M.t(TEXT.stamped));
      }, 190);
      setTimeout(() => { if (mine === act) inked(); }, 1500);
    };
    hit.onpointerdown = (e) => { y0 = e.clientY; far = 0; try { hit.setPointerCapture(e.pointerId); } catch (x) { /* already up */ } };
    hit.onpointermove = (e) => { if (y0 === null || done) return; far = Math.max(0, e.clientY - y0); hit.style.translate = `0 ${far}px`; if (far > 60) fall(); };
    hit.onpointerup = () => { if (y0 !== null && far < 10) fall(); };
    hit.onpointercancel = hit.onlostpointercapture = () => { y0 = null; if (!done) hit.style.translate = ''; };
    hit.onclick = (e) => { if (e.detail === 0) fall(); };              // from a keyboard
    $('stamp-page').onclick = fall;
  }
  function up(b, won, flags, what) {
    const el = B.make(b, family());
    $('stamp-land').replaceChildren(el);
    $('stamp').dataset.phase = 'land';
    [el.querySelector('.bl-book'), ...el.querySelectorAll('.bl-t')].forEach((x, i) => B.rise(x, i + 1));
    M.sounds.win(); M.confetti();
    setTimeout(() => { if (el.isConnected) { B.open(el, true); const t = B.tagsOf(b)[0]; if (t) setTimeout(() => el.isConnected && B.all(el, t), 900); } }, M.calm ? 0 : 1000);
    $('stamp-note').textContent = [what, won.later ? M.t(TEXT.tomorrow) : ''].filter(Boolean).join(' ');
    $('stamp-medals').innerHTML = flags.length ? `<b>${M.t(TEXT.newMedal)}</b>${flags.map((m) => `<span>${m.e} ${M.t(m.name)}</span>`).join('')}` : '';
    if (waiting()) W.gift($('stamp-gift'), 'passport');
    else $('stamp-gift').innerHTML = `<a class="go-btn" href="${W.url('passport')}">⛵ ${M.t(TEXT.ship)}</a>`;
    $('stamp-talk').textContent = `🎲 ${M.t((by()[b.id] || {}).g ? TEXT.talk : TEXT.gold)}`;
    $('stamp-end').hidden = false;
    if (won.later) say(M.t(TEXT.tomorrow));
    $('stamp-talk').onclick = () => { M.sounds.pop(); $('stamp').hidden = true; talk(b.id); };
  }
  $('stamp-ok').addEventListener('click', () => { act++; M.sounds.pop(); $('stamp').hidden = true; renderHome(); });

  // ---------- The first round (?go=1): somebody with no home moves into a book of hers ----------
  // A book from her house, in her hands or only in her head: its colour, how it makes her feel (that is its face), the stamp, and she opens
  // it to see who lives there: the friend of her first parcel. The stamp stays in her passport as any other, but only if it is
  // still empty: whatever is there is never touched. Nobody is put in the family: who has read it is asked when they edit it.
  const go = new URLSearchParams(location.search).get('go') === '1';
  let line = null;                                                   // what the first round is asking now
  function first() {
    const PAINTS = [...COLORS, '#f4f4fb', '#43435e'], FEEL = ['funny', 'scary', 'sad', 'sweet', 'wow'];
    const box = $('stamp'), page = $('stamp-page'), pick = $('first-pick'), friend = $('first-friend');
    const who = W.target('passport') || W.def('passport').prizes[0];
    const b = { id: 'b' + Date.now(), date: new Date().toISOString(), title: '', cover: null, emoji: ' ', color: '#ffffff', lang: M.lang, readers: {}, tags: [] };
    const ask = (l) => { line = l; $('stamp-say').textContent = M.t(l); say(M.t(l)); };
    // She may change her mind: it goes on a moment after her last tap, and never later than 5 s after the first (fingers that do not stop)
    let timer = 0, limit = 0;
    const goOn = (ms, f) => { const now = performance.now(); limit = limit || now + 5000; clearTimeout(timer); timer = setTimeout(() => { limit = 0; f(); }, Math.max(0, Math.min(ms, limit - now))); };
    const move = (el, frames, ms) => (M.calm ? null : el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    const cover = () => { $('stamp-cover').innerHTML = coverHTML(b); };

    document.body.classList.add('first');
    friend.innerHTML = W.svgOf('passport', who.id, 1);
    M.host(friend);
    cover();
    box.dataset.phase = 'paint';
    pick.innerHTML = PAINTS.map((c) => `<button class="swatch" data-c="${c}" style="background:${c}" aria-label="🎨"></button>`).join('');
    pick.classList.add('first-touch');
    box.hidden = pick.hidden = friend.hidden = false;
    line = TEXT.moveIn; $('stamp-say').textContent = M.t(line);
    setTimeout(() => { if (pick.classList.contains('first-touch')) say(M.t(line)); }, 450);

    pick.onclick = (e) => {
      const p = e.target.closest('button');
      if (!p) return;
      pick.classList.remove('first-touch');
      pick.querySelectorAll('.on').forEach((x) => x.classList.remove('on'));
      p.classList.add('on');
      M.hush(); M.sounds.pop();
      if (p.dataset.c) {
        M.fly(p, page, { html: `<i class="drop" style="background:${p.dataset.c}"></i>`, ms: 380, scale: 1.6 });
        setTimeout(() => {
          b.color = p.dataset.c; cover();
          W.note(240, 0, 0.3, 'sine', 0.2, 620);
          move($('stamp-cover').firstElementChild, [{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(110% at 50% 60%)' }], 420);
        }, 380);
        goOn(1900, () => {
          ask(TEXT.feel);
          box.dataset.phase = 'feel';
          pick.innerHTML = FEEL.map((id) => { const t = TAGS.find((x) => x.id === id); return `<button class="face" data-t="${id}" aria-label="${M.t(t.name)}">${t.e}</button>`; }).join('');
        });
      } else {
        const t = TAGS.find((x) => x.id === p.dataset.t);
        M.fly(p, page, { ms: 380, scale: 1.5 });
        setTimeout(() => {
          b.tags = [t.id]; b.emoji = t.e; cover();
          page.dataset.feel = t.id;                                    // the book is alive, and that is how it goes about (passport.css)
          B.act(page, t.id, $('stamp-cover'));
          say(M.t(t.name));
        }, 380);
        goOn(2300, moveIn);
      }
    };
    // It jumps into the book, and the stamp comes down
    function moveIn() {
      pick.innerHTML = ''; pick.onclick = null;
      M.sounds.whoosh();
      const svg = friend.innerHTML, w = friend.offsetWidth;
      friend.style.visibility = 'hidden';
      M.fly(friend, page, { html: `<div style="width:${w}px">${svg}</div>`, ms: 620, lift: 110, spin: 360, scale: 0.2 });
      setTimeout(() => {
        M.sounds.boing();
        move($('stamp-cover'), [{ transform: 'none' }, { transform: 'scale(1.14, .86)' }, { transform: 'scale(.94, 1.08)' }, { transform: 'none' }], 460);
      }, 620);
      setTimeout(() => { line = TEXT.hard; press(line, keepFirst, land); }, 1250);
    }
    // Saved before the stamp moves: her prize, and the stamp itself in a passport that is still empty
    function keepFirst() {
      const got = W.win('passport', 2), stored = localStorage.getItem(BOOKS_KEY);
      if (stored !== null && stored !== '[]') return;
      b.lang = M.lang;
      try { save(BOOKS_KEY, [b]); note(b.id, { p: got.prize, t: '', d: '' }); } catch (e) { /* a full phone: she has seen it, and has her prize */ }
    }
    function land() {
      const el = B.make({ ...b, readers: { [who.id]: 4 } }, [{ id: who.id, e: '', name: M.t(who.name) }]), book = el.querySelector('.bl-book'), h = el.querySelector('.bl-who button');
      h.innerHTML = W.svgOf('passport', who.id, 2);
      $('stamp-land').replaceChildren(el);
      box.dataset.phase = 'land';
      [book, ...el.querySelectorAll('.bl-t')].forEach((x, i) => B.rise(x, i + 1));
      M.sounds.match();
      setTimeout(() => { if (line !== TEXT.home) { ask(TEXT.openIt); book.classList.add('first-touch'); } }, 1300);
      el.addEventListener('click', () => {
        if (!el.classList.contains('open')) { if (line === TEXT.home) B.open(el, true); } else if (line !== TEXT.home) out(el, book, h);   // once open, whoever lives there stays in sight
      });
    }
    function out(el, book, h) {
      book.classList.remove('first-touch');
      line = TEXT.home; $('stamp-say').textContent = M.t(line);
      setTimeout(() => { M.sounds.win(); M.confetti(); W.perform('passport', who.id, h.firstElementChild, 2); }, 500);
      setTimeout(() => say(M.t(line)), 1100);
      setTimeout(() => B.all(el, b.tags[0]), 1700);
      setTimeout(() => { W.gift($('stamp-gift'), 'passport'); $('stamp-end').hidden = false; }, 2600);
    }
  }

  // ---------- Talking about it: the friend this book brought listens, and turns golden ----------
  function talk(id) {
    const b = byId(id), me = by()[id] || {}, p = me.p && W.prize('passport', me.p);
    if (!b) return;
    const lv = p ? Math.max(1, W.levels('passport')[me.p] || 0) : 0, shut = p && W.parcels('passport').some((x) => x.prize === me.p && !x.from);
    window.BOOK_TALK.open(b, { need: 2, friend: p ? W.pic('passport', me.p, shut ? 0 : lv) : M.mascotsSVG('wave'), done() {
      const gold = gild(id);
      M.sounds.win(); M.confetti();
      $('gold-text').textContent = M.t(gold ? TEXT.golden : TEXT.chat);
      $('gold-pic').innerHTML = p ? W.pic('passport', me.p, shut ? 0 : W.levels('passport')[me.p] || 1) : M.mascotsSVG('dance');  // still in its parcel: only its shadow, shining
      $('gold-pic').classList.toggle('shut', !!shut);
      $('gold-gift').innerHTML = '';
      if (waiting()) W.gift($('gold-gift'), 'passport');
      $('gold').hidden = false;
      $('book').hidden = true;
      renderHome();
      say(M.t(gold ? TEXT.golden : TEXT.chat));
    } });
  }
  $('gold-ok').addEventListener('click', () => { M.sounds.pop(); $('gold').hidden = true; });

  // ---------- A book's page: its land ----------
  let openId = null, delArmed = false;
  function openBook(id, quiet) {
    openId = id;
    delArmed = false;
    renderBook();
    $('book').hidden = false;
    const b = byId(id);
    if (b && b.title && !quiet) say(b.title);
    setTimeout(() => { const el = $('b-land').firstElementChild; if (el && openId === id && !$('book').hidden && !el.classList.contains('open')) B.open(el, true); }, M.calm ? 0 : 600);
  }
  function renderBook() {
    const b = byId(openId);
    if (!b) { $('book').hidden = true; return; }
    $('b-land').replaceChildren(B.make(b, family()));
    $('b-title').textContent = b.title || (b.cover ? '' : M.t(TEXT.untitled));
    $('b-meta').textContent = [dateLabel(b.date), LANGS[b.lang]].filter(Boolean).join(' · ');
    $('b-readers').innerHTML = B.readersOf(b).map((m) => `<span class="chip">${memberLabel(m)} ${FACES[m.face].e}</span>`).join('');
    $('b-share').textContent = '📤 ' + M.t(TEXT.share);
    $('b-dice').textContent = '🎲 ' + M.t(TEXT.talk);
    delText();
  }
  function delText() { $('b-del').textContent = delArmed ? '🗑️ ' + M.t(TEXT.sure) : '🗑️'; }
  $('b-close').addEventListener('click', () => { M.sounds.pop(); $('book').hidden = true; });
  $('b-edit').addEventListener('click', () => { M.sounds.pop(); $('book').hidden = true; startWizard(openId); });
  $('b-dice').addEventListener('click', () => { M.sounds.pop(); talk(openId); });
  $('b-del').addEventListener('click', () => {
    M.sounds.pop();
    if (!delArmed) { delArmed = true; delText(); return; }
    save(BOOKS_KEY, books().filter((b) => String(b.id) !== String(openId)));
    $('book').hidden = true;
    renderHome();
  });
  $('b-share').addEventListener('click', () => { M.sounds.pop(); shareBook(byId(openId)); });

  // ---------- Share: a recommendation card as an image ----------
  function wrap(ctx, text, max) {
    const words = text.split(' '), lines = [];
    let line = '';
    words.forEach((w) => {
      const tryL = line ? line + ' ' + w : w;
      if (ctx.measureText(tryL).width > max && line) { lines.push(line); line = w; } else line = tryL;
    });
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }
  function cardCanvas(b, coverImg) {
    const c = document.createElement('canvas');
    c.width = 720; c.height = 960;
    const x = c.getContext('2d');
    x.fillStyle = '#fff8ef'; x.fillRect(0, 0, 720, 960);
    x.strokeStyle = '#3a3a5c'; x.lineWidth = 12; x.strokeRect(18, 18, 684, 924);
    x.textAlign = 'center';
    x.fillStyle = '#c2185b'; x.font = 'bold 46px Fredoka, sans-serif';
    x.fillText(M.t(TEXT.recommend), 360, 96);
    // cover
    const cx = 230, cy = 130, cw = 260, ch = 346;
    if (coverImg) x.drawImage(coverImg, cx, cy, cw, ch);
    else {
      x.fillStyle = b.color; x.fillRect(cx, cy, cw, ch);
      x.font = '150px sans-serif'; x.fillText(b.emoji, 360, cy + ch / 2 + 52);
    }
    x.lineWidth = 6; x.strokeRect(cx, cy, cw, ch);
    // title
    x.fillStyle = '#3a3a5c'; x.font = 'bold 44px Fredoka, sans-serif';
    wrap(x, b.title || M.t(TEXT.untitled), 620).forEach((l, i) => x.fillText(l, 360, 540 + i * 52));
    // ratings + tags
    const rates = B.readersOf(b, family()).map((m) => m.e + FACES[m.face].e).join('   ');
    x.font = '56px sans-serif';
    x.fillText(rates, 360, 680);
    x.font = 'bold 34px Fredoka, sans-serif';
    x.fillText(B.tagsOf(b).map((id) => { const t = TAGS.find((y) => y.id === id); return `${t.e} ${M.t(t.name)}`; }).join("  "), 360, 770);
    x.fillStyle = '#2a9d8f'; x.font = 'bold 28px Fredoka, sans-serif';
    x.fillText('🛂 ' + M.t(TEXT.title) + ' · Laboratorio Mellis', 360, 900);
    return c;
  }
  function shareBook(b) {
    const go = (img) => {
      cardCanvas(b, img).toBlob(async (blob) => {
        const file = new File([blob], 'llibre.png', { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: b.title || M.t(TEXT.recommend), text: M.t(TEXT.recommend) });
            return;
          }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'llibre.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }, 'image/png');
    };
    if (!b.cover) { go(null); return; }
    const img = new Image();
    img.onload = () => go(img);
    img.src = b.cover;
  }

  // ---------- Family ----------
  let famDraft = [];
  function openFamily() {
    famDraft = family().map((m) => ({ ...m }));
    show('family');
    renderFamily();
  }
  function renderFamily() {
    $('f-title').textContent = M.t(TEXT.family);
    $('f-help').textContent = M.t(TEXT.familyHelp);
    $('f-add').textContent = '➕ ' + M.t(TEXT.addMember);
    $('f-list').innerHTML = famDraft.map((m, i) => `
      <div class="f-row" data-i="${i}">
        <button class="f-emoji" data-i="${i}">${m.e}</button>
        <input class="f-name" data-i="${i}" maxlength="16" value="${esc(m.name)}" autocomplete="off">
        ${famDraft.length > 1 ? `<button class="f-del" data-i="${i}" aria-label="✖">✕</button>` : ''}
      </div>`).join('');
  }
  $('f-list').addEventListener('click', (e) => {
    const em = e.target.closest('.f-emoji'), del = e.target.closest('.f-del');
    if (em) { const m = famDraft[+em.dataset.i]; m.e = MEMBER_EMOJI[(MEMBER_EMOJI.indexOf(m.e) + 1) % MEMBER_EMOJI.length]; M.sounds.pop(); renderFamily(); }
    if (del) { famDraft.splice(+del.dataset.i, 1); M.sounds.pop(); renderFamily(); }
  });
  $('f-list').addEventListener('input', (e) => { if (e.target.classList.contains('f-name')) famDraft[+e.target.dataset.i].name = e.target.value; });
  $('f-add').addEventListener('click', () => {
    M.sounds.pop();
    famDraft.push({ id: 'm' + Date.now(), e: MEMBER_EMOJI[famDraft.length % MEMBER_EMOJI.length], name: '' });
    renderFamily();
  });
  $('f-ok').addEventListener('click', () => {
    M.sounds.pop();
    famDraft.forEach((m) => { m.name = m.name.trim(); });
    try { save(FAMILY_KEY, famDraft); } catch (e) { /* ignore */ }
    show('home');
    renderHome();
  });

  // ---------- Wiring ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    if (!$('home').hidden) renderHome();
    if (!$('wizard').hidden) { if ($('title-in')) draft.title = $('title-in').value; renderStep(false); }
    if (!$('family').hidden) renderFamily();
    if (!$('book').hidden) renderBook();
    if (!$('dice').hidden) window.BOOK_TALK.render();
    if (line && $('stamp').dataset.phase !== 'ink') $('stamp-say').textContent = M.t(line);
  }
  M.mountControls($('controls'));
  $('twins').innerHTML = M.mascotsSVG('wave');
  B.style();
  M.onLang(renderText);
  if (go) { show(''); renderText(); first(); return; }                // nothing of hers is read, moved or opened: that is for the passport
  settle();
  late();
  show('home');
  renderText();
  // a book sent from Ràdio Mellis: pre-filled, straight to who read it. The same play again: the book that is already there
  try {
    const pending = JSON.parse(localStorage.getItem('mellis.passport.pending'));
    localStorage.removeItem('mellis.passport.pending');
    if (pending) { const twin = plain(pending.title) && books().find((b) => plain(b.title) === plain(pending.title)); startWizard(twin ? twin.id : null, pending, 'readers'); }
  } catch (e) { /* ignore */ }
  window.__passport = () => ({ draft, step: STEPS[step], books: books(), family: family(), by: by() }); // for automated testing
})();
