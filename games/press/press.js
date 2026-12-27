// La impremta boja: a silly page of four lines. She works them one by one (cut a stuck-together line, put words in order, fill
// letter gaps), reads the whole page in the proof, changes what she likes, and pulls the lever: the lines print one by one and
// the press jams at the first wrong one (the Mellis rule, M.round, keyed by that line). A printed page comes alive.
// Nothing is marked before the lever, and the proof never says whether a line is wrong (CLAUDE.md, the Mellis rule, 10).
// The lines and their checks: press-core.js. The texts of the pages: press-data.js. The drawings: press-art.js, press-scenes.css. How
// Tinta and the press move (never a sign of right or wrong): press-life.js.
(function () {
  const M = window.Mellis, C = window.PRESS_CORE, A = window.PressArt, T = window.PressLife, Cast = window.PressCast, BOOKS = window.PRESS_BOOKS, FIRST = window.PRESS_FIRST;
  const firstVisit = /[?&]go=1\b/.test(location.search);
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // a printed line: a word with a hyphen or an apostrophe never breaks at the end of the row
  const inked = (s) => esc(s).split(' ').map((w) => (/[-’']/.test(w) ? `<span class="nb">${w}</span>` : w)).join(' ');
  let speed = 1;                                     // the tests make everything quicker
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * speed));

  const BOOKS_KEY = 'mellis.press.books';            // { [book]: { ca, es, en: times printed, v: gatecrashers, g: 1 golden, c: 1 caught it herself } }
  const SETUP_KEY = 'mellis.press.setup';            // { level, last: the last page's book }
  const PAGE_KEY = 'mellis.press.page';              // the page in progress (press-core.js, pack): gone when it is printed or the hearts run out
  const OLD_KEY = 'mellis.press.old';                // the books as they were before the island: `before` in games.js counts only those
  const SPLATS = ['#ff6fb5', '#2ec4b6', '#ffd23f', '#4b4fb8', '#ff9f1c'];

  const TEXT = {
    title: L('La impremta boja', 'La imprenta loca', 'The Silly Press'),
    intro: L('Hola! Soc na Tinta. Quin llibre feim avui?', '¡Hola! Soy Tinta. ¿Qué libro hacemos hoy?', "Hi! I'm Inky. Which book shall we make today?"),
    c: L('Toca la lletra on comença cada paraula.', 'Toca la letra donde empieza cada palabra.', 'Tap the letter where each word starts.'),
    b: L('Toca les paraules en ordre.', 'Toca las palabras en orden.', 'Tap the words in order.'),
    g: L('Quines lletres hi falten?', '¿Qué letras faltan?', 'Which letters are missing?'),
    proof: L('Llegeix la pàgina en veu alta. Vols canviar res?', 'Lee la página en voz alta. ¿Quieres cambiar algo?', 'Read the page out loud. Do you want to change anything?'),
    firstProof: L('Llegeix la teva pàgina i estira la palanca!', '¡Lee tu página y tira de la palanca!', 'Read your page and pull the lever!'),
    firstPage: L('La teva primera pàgina!', '¡Tu primera página!', 'Your very first page!'),
    edit: L('Canvia el que vulguis.', 'Cambia lo que quieras.', 'Change whatever you like.'),
    printing: L('Imprimim!', '¡A imprimir!', "Let's print!"),
    jam: L("La premsa s'ha encallat! Repassa tot el que falta.", '¡La prensa se ha atascado! Repasa todo lo que falta.', 'The press is jammed! Check everything that\'s left.'),
    stuck: L('Primer, canvia la línia encallada.', 'Primero, cambia la línea atascada.', 'First, change the jammed line.'),
    reveal: L('Era així. Continuem!', 'Era así. ¡Seguimos!', "It goes like this. Let's go on!"),
    fresh: L('Un llibre nou!', '¡Un libro nuevo!', 'A new book!'),
    gold: L("Un llibre d'or!", '¡Un libro de oro!', 'A golden book!'),
    visitor: L("Mira qui s'hi ha colat!", '¡Mira quién se ha colado!', 'Look who sneaked in!'),
    again: L('Quina pàgina més boja!', '¡Qué página más loca!', 'What a silly page!'),
    caught: L('Ho has vist tu!', '¡Lo has visto tú!', 'You spotted it!'),
    shelf: L('Els llibres de na Tinta', 'Los libros de Tinta', "Inky's books"),
    read: L('Llegeix la pàgina a algú de casa!', '¡Léele la página a alguien de casa!', 'Read the page to someone at home!'),
    apostrophe: L("L'apòstrof no es talla mai.", 'El apóstrofo no se corta nunca.', 'Never cut at an apostrophe.'),
    hyphen: L('El guionet no es talla mai.', 'El guion no se corta nunca.', 'Never cut at a hyphen.'),
    locked: L('Aquest encara no està imprès.', 'Este todavía no está impreso.', 'This one isn\'t printed yet.'),
  };
  // On the buttons (never read aloud)
  const LABEL = {
    next: { ca: 'Fet!', es: '¡Hecho!', en: 'Done!' }, back: { ca: 'A la pàgina', es: 'A la página', en: 'Back to the page' }, print: { ca: 'Imprimeix!', es: '¡Imprime!', en: 'Print!' }, resume: { ca: 'Continua', es: 'Continuar', en: 'Carry on' },
    levels: [{ ca: 'Fàcil', es: 'Fácil', en: 'Easy' }, { ca: 'Mitjà', es: 'Medio', en: 'Medium' }, { ca: 'Difícil', es: 'Difícil', en: 'Hard' }],
  };
  const t = (o) => M.t(o);

  // ---------- State ----------
  let phase = 'setup', level = 1, book = null, jobs = {}, lang = M.lang, busy = false, run = 0;
  let sayKey = 'intro', sayTip = '', pageLang = M.lang, spokenKinds = {}, guidedCut = false, guidedLever = false;
  const saved = () => C.cleanBooks(BOOKS, M.store.get(BOOKS_KEY, {}));
  const setup = () => { const s = M.store.get(SETUP_KEY, {}); return s && typeof s === 'object' ? s : {}; };
  const job = () => jobs[lang] || (jobs[lang] = { ...(firstVisit ? C.firstJob(book, lang) : C.job(book, lang, ((saved()[book.id] || {})[lang]) || 0)), at: 0, step: 'work', editing: false });
  const line = () => job().lines[job().at];
  const round = M.round({ heartsEl: $('hearts'), onOut: () => newPage(book.id) });

  // Kept after every tap; nothing to keep once the page is printed or the hearts have run out (the first round touches no saved page)
  let alive = false;
  const keep = () => { if (alive && !firstVisit) M.store.set(PAGE_KEY, C.pack({ book, lang, jobs })); };
  const drop = () => { alive = false; if (!firstVisit) M.store.set(PAGE_KEY, null); };
  function comeBack() {
    const was = C.unpack(BOOKS, M.store.get(PAGE_KEY, null));
    if (!was) return false;
    ({ book, jobs } = was);
    lang = M.lang;
    level = book.level;
    alive = true;
    round.start(was.misses);
    openStep();
    return true;
  }

  // tip: one more sentence, spoken with it (it is written under the letters)
  function say(key, quiet, tip) {
    sayKey = key;
    sayTip = tip || '';
    drawSay();
    if (!quiet) speakSay();
  }
  const drawSay = () => { $('say').textContent = t(TEXT[sayKey]); };
  const speakSay = () => M.speak(t(TEXT[sayKey]) + (sayTip ? ` ${t(TEXT[sayTip])}` : ''), M.lang);
  $('say').onclick = () => { M.sounds.pop(); speakSay(); };

  function show(name) {
    phase = name;
    $('setup').hidden = name !== 'setup';
    $('play').hidden = !['work', 'proof'].includes(name);
    $('work').hidden = name !== 'work';
    $('proof').hidden = name !== 'proof';
    $('music').hidden = name !== 'setup';
    $('leave').hidden = name === 'setup';
    $('resume').hidden = !alive;
    document.body.dataset.phase = name;
    $('say').style.minHeight = '';
  }

  // ---------- The start: three shelves of five books ----------
  const cover = (b, s) => `<span class="cover${s ? '' : ' closed'}${s && s.g ? ' gold' : ''}" style="--c:${b.color}">${s ? A.scene(b.id, { act: 4, still: true, guests: s.v || 0 }) : `${A.shadow(b.id)}<i>?</i>`}</span>`;
  function drawSetup() {
    const s = saved(), have = BOOKS.filter((b) => s[b.id]).length;
    $('levels').innerHTML = [1, 2, 3].map((n) => `<button class="lvl lvl${n}" data-level="${n}"><span class="lvl-name">${'✏️'.repeat(n)} ${esc(t(LABEL.levels[n - 1]))}</span>`
      + `<span class="lvl-books">${BOOKS.filter((b) => b.level === n).map((b) => cover(b, s[b.id])).join('')}</span></button>`).join('');
    $('shelf-count').textContent = $('shelf-count2').textContent = `${have}/${BOOKS.length}`;
    if (!have && $('resume').hidden) $('levels').firstElementChild.insertAdjacentHTML('beforeend', '<span class="tap-me here">👆</span>');   // the first time: here
    $('levels').querySelectorAll('.lvl').forEach((b) => { b.onclick = () => { M.sounds.pop(); level = +b.dataset.level; newPage(); }; });
  }

  function newPage(not, id) {
    run++;
    T.stop();
    busy = false;
    lang = M.lang;
    if (firstVisit) {
      book = id ? FIRST.find((b) => b.id === id) || FIRST[0] : C.nextFirst(FIRST, not);
    } else {
      book = id ? BOOKS.find((b) => b.id === id) : C.next(BOOKS, level, lang, saved(), not || setup().last);
      level = book.level;
      M.store.set(SETUP_KEY, { ...setup(), level, last: book.id });
    }
    jobs = {};
    alive = !firstVisit;
    round.start();
    $('living').hidden = $('shelf').hidden = true;
    openStep();
  }
  function openStep() {
    const j = job();
    if (j.step !== 'proof' || j.editing) { openLine(); return; }
    openProof(j.pulling ? 'printing' : proofKey(j));
    if (j.pulling) { const me = run; setTimeout(() => { if (me === run && phase === 'proof' && job() === j) pull(); }, 500 * speed); }
  }
  const proofKey = (j) => (j.lines.some((x) => x.jams && !x.printed) ? 'jam' : (firstVisit ? 'firstProof' : 'proof'));

  // ---------- One line at a time ----------
  function openLine() {
    const j = job(), l = line();
    show('work');
    drawMini();
    T.dress(j.editing ? 4 : j.at + 1);
    $('peek').innerHTML = A.scene(book.id, { act: l.peek || l.act || j.at + 1, still: true });
    drawBench(true);
    const tip = l.kind === 'c' && !j.editing ? signOf(l) : '';
    say(j.editing ? 'edit' : l.kind, !j.editing && spokenKinds[l.kind + lang] && (!tip || spokenKinds[tip + lang]), tip);
    spokenKinds[l.kind + lang] = spokenKinds[tip + lang] = true;
    $('done').innerHTML = j.editing ? `📄 <span>${esc(t(LABEL.back))}</span>` : `✅ <span>${esc(t(LABEL.next))}</span>`;
    scrollTo(0, 0);
  }
  function drawMini() {
    const j = job();
    $('mini').innerHTML = j.lines.map((l, i) => `<i class="${i === j.at ? 'now' : C.complete(l) && (j.editing || i < j.at) ? 'full' : ''}"></i>`).join('');
  }
  const ready = () => { $('done').disabled = !C.complete(line()); keep(); };

  // The sign in a line to cut that is never cut at: it has a name, so it can be read aloud
  const signOf = (l) => (/[’']/.test(l.text) ? 'apostrophe' : /-/.test(l.text) ? 'hyphen' : '');

  function drawBench(fresh) {
    const l = line(), el = $('bench');
    el.className = `bench bench-${l.kind}${fresh ? ' enter' : ''}`;
    if (l.kind === 'c') drawCut(l, el, fresh); else if (l.kind === 'b') drawBuild(l, el); else drawGaps(l, el);
    // on a short phone the drawing goes up between the hearts and the little page: never over them
    const box = $('peek').parentElement, p = box.getBoundingClientRect();
    box.style.setProperty('--l', `${Math.ceil($('hearts').getBoundingClientRect().right - p.left) + 8}px`);
    box.style.setProperty('--r', `${Math.ceil(p.right - $('mini').getBoundingClientRect().left) + 8}px`);
    $('peek').parentElement.classList.toggle('tiny', $('peek').offsetHeight < 46);   // no room for a drawing (very big text)
    ready();
  }

  // Cut: the whole letter is the button ("a new word starts here"); the letters never move, only the words' edges and colours
  function drawCut(l, el, fresh) {
    if (fresh || !el.querySelector('.letters')) {
      el.innerHTML = `<p class="strip-read"><span id="strip-read"></span></p><div class="letters" style="--cols:${l.cells.length > 18 ? 7 : 6}">${l.cells.map((c, i) => `<button class="cell" data-i="${i}"><span>${esc(c)}</span></button>`).join('')}</div>`
        + (signOf(l) ? `<p class="tip"><b>${esc(l.text.match(/[’'-]/)[0])}</b>${esc(t(TEXT[signOf(l)]))}</p>` : '');
      el.querySelectorAll('.cell').forEach((b) => { b.onclick = () => cutAt(+b.dataset.i, b); });
    }
    let w = -1;
    const j = job(), guideAt = firstVisit && !guidedCut && j.at === 0 && !j.editing && l.ans.size === 1 ? [...l.right][1] : -1;
    el.querySelectorAll('.cell').forEach((b, i) => {
      if (l.ans.has(i)) w++;
      b.classList.toggle('starts', l.ans.has(i));
      b.classList.toggle('ends', i + 1 === l.cells.length || l.ans.has(i + 1));
      b.classList.toggle('first-touch', i === guideAt);
      b.dataset.w = l.ans.size < 2 ? 'x' : w % 3;
    });
    fitStrip(l);
  }
  // The stuck-together line always fits in one row (a lone "!" never drops to the next one), as big as it can be, with room
  // for the spaces she adds: the size changes only if she cuts far more than any line needs
  function fitStrip(l) {
    const s = $('strip-read'), room = s.parentElement.clientWidth - 16;
    s.style.fontSize = '';
    const top = parseFloat(getComputedStyle(s).fontSize);
    const fit = (text) => { s.textContent = text; const w = s.offsetWidth; if (w > room) s.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(s).fontSize) * room / w * 10) / 10}px`; };
    s.style.fontSize = `${top}px`;
    fit(l.cells.join('') + '\u00a0'.repeat(5));
    fit(C.printed(l).replace(/ /g, '\u00a0'));
  }
  function cutAt(i, b) {
    const l = line();
    bump(b);
    if (!i) { M.sounds.boing(); return; }                 // the first letter always starts a word
    guidedCut = true;
    if (l.ans.has(i)) { l.ans.delete(i); M.sounds.flip(); T.did('back'); } else { l.ans.add(i); M.sounds.clink(); M.buzz(12); snip(b); T.did('cut'); }
    drawCut(l, $('bench'));
    ready();
  }
  function snip(b) {
    if (M.calm) return;
    const s = document.createElement('i');
    s.className = 'snip';
    s.textContent = '✂️';
    b.appendChild(s);
    setTimeout(() => s.remove(), 520);
  }
  const bump = (el) => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

  // Build: the tiles go up in the order she taps them; a placed one comes back with a tap
  function drawBuild(l, el, landed) {
    const [open, close] = C.marks(l.text);
    // the marks never leave their word: they are glued to the first and the last piece
    const pieces = l.ans.map((ti, n) => `<button class="tile up${n < l.fixed ? ' fixed' : ''}" data-n="${n}">${esc(n ? l.tiles[ti] : C.cap(l.tiles[ti]))}</button>`)
      .concat(l.order.filter((ti) => !l.ans.includes(ti)).map(() => '<i class="hole"></i>'));
    if (open) pieces[0] = `<span class="glue"><b>${open}</b>${pieces[0]}</span>`;
    pieces.push(`<span class="glue">${pieces.pop()}<b>${close}</b></span>`);
    const from = landed == null ? null : el.querySelector(`.tray [data-t="${l.ans[landed]}"]`).getBoundingClientRect();
    el.innerHTML = `<div class="compose">${pieces.join('')}</div>`
      + `<div class="tray">${l.order.map((ti) => `<span class="slot-t"><button class="tile${l.ans.includes(ti) ? ' gone' : ''}" data-t="${ti}">${esc(l.tiles[ti])}</button></span>`).join('')}</div>`;
    keepRows(l, el);
    if (from) slide(el.querySelector(`.compose [data-n="${landed}"]`), from);
    el.querySelectorAll('.tray .tile').forEach((b) => { b.onclick = () => {
      const ti = +b.dataset.t;
      if (l.ans.includes(ti)) return;
      l.ans.push(ti);
      M.sounds.pop(); M.buzz(8); T.did('tile');
      drawBuild(l, el, l.ans.length - 1); ready();
    }; });
    el.querySelectorAll('.compose .tile').forEach((b) => { b.onclick = () => {
      const n = +b.dataset.n, ti = l.ans[n], was = b.getBoundingClientRect();
      if (n < l.fixed) { bump(b); M.sounds.boing(); return; }
      l.ans.splice(n, 1);
      M.sounds.flip(); T.did('back');
      drawBuild(l, el); ready();
      slide(el.querySelector(`.tray [data-t="${ti}"]`), was);
    }; });
  }
  // The composing stick is as tall as its fullest order needs, from the first tile: nothing on the bench moves under her finger
  function keepRows(l, el) {
    // smaller tiles where the phone is short and they would need three rows (the few longest lines)
    el.classList.remove('snug', 'tight');
    for (const c of ['snug', 'tight']) if (rowsFor(l, el) > 2) el.classList.add(c);
    const box = el.querySelector('.compose'), css = getComputedStyle(box), px = (k) => parseFloat(css[k]), rows = rowsFor(l, el);
    box.style.minHeight = `${rows * el.querySelector('.tray .tile').offsetHeight + (rows - 1) * px('rowGap') + px('paddingTop') + px('paddingBottom') + px('borderTopWidth') * 2}px`;
  }
  function rowsFor(l, el) {
    const box = el.querySelector('.compose'), css = getComputedStyle(box), gap = parseFloat(css.columnGap), px = (k) => parseFloat(css[k]);
    const room = box.clientWidth - px('paddingLeft') - px('paddingRight'), w = {};
    el.querySelectorAll('.tray .tile').forEach((b) => { w[b.dataset.t] = b.offsetWidth; });
    const marks = [...box.querySelectorAll('.glue > b')].map((b) => b.offsetWidth + 4), last = marks.pop(), first = marks[0] || 0;
    const fixed = [...box.querySelectorAll('.tile.fixed')].map((b) => b.offsetWidth);
    let most = 1;
    for (const p of C.permutations(l.order)) {
      const row = fixed.concat(p.map((ti) => w[ti]));
      row[0] += first + (fixed.length ? 0 : 6); row[row.length - 1] += last;
      let rows = 1, x = 0;
      row.forEach((n) => { if (x && x + gap + n > room - 1) { rows++; x = n; } else x += (x ? gap : 0) + n; });
      most = Math.max(most, rows);
    }
    return most;
  }
  // A tile travels from where it was to where it is
  function slide(b, from) {
    if (M.calm || !b || !b.animate) return;
    const to = b.getBoundingClientRect();
    b.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, zIndex: 3 }, { transform: 'translate(0, -6px) scale(1.06)', offset: 0.75 }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, .9, .5, 1)' });
  }

  // Repair: one gap at a time, two or three letter groups to fill it
  const seen = (s) => esc(s).replace(/ /g, '<i class="sp"></i>');
  let gapAt = 0;
  function drawGaps(l, el, landed) {
    if (landed == null) gapAt = Math.max(0, l.ans.indexOf(null));
    // words never break: the text is cut into words first, and a gap stays glued to its letters
    let words = [''], n = 0;
    l.parts.forEach((p) => {
      if (p.right == null) { p.split(/( )/).forEach((s) => { if (s === ' ') words.push(''); else words[words.length - 1] += esc(s); }); return; }
      const i = n++, a = l.ans[i];
      words[words.length - 1] += `<button class="gap${i === gapAt ? ' on' : ''}${a == null ? '' : ' filled'}${i === landed ? ' land' : ''}" data-g="${i}">${a == null ? '?' : seen(a)}</button>`;
    });
    el.innerHTML = `<p class="broken">${words.filter(Boolean).map((w) => `<span>${w}</span>`).join(' ')}</p>`
      + `<div class="chips">${l.gaps[gapAt].show.map((o) => `<button class="chip${l.ans[gapAt] === o ? ' on' : ''}" data-o="${esc(o)}">${seen(o)}</button>`).join('')}</div>`;
    // each gap is as wide as its widest letters from the start: the words stay where they are
    const probe = document.createElement('button');
    probe.className = 'gap filled probe';
    el.querySelector('.broken').appendChild(probe);
    el.querySelectorAll('.gap:not(.probe)').forEach((b, i) => { b.style.minWidth = `${Math.max(...l.gaps[i].opts.map((o) => { probe.innerHTML = seen(o); return probe.offsetWidth; }))}px`; });
    probe.remove();
    el.querySelectorAll('.gap').forEach((b) => { b.onclick = () => { gapAt = +b.dataset.g; M.sounds.flip(); drawGaps(l, el, -1); }; });
    el.querySelectorAll('.chip').forEach((b) => { b.onclick = () => {
      const at = gapAt;
      l.ans[at] = b.dataset.o;
      M.sounds.pop(); M.buzz(8); T.did('letter');
      const open = l.ans.indexOf(null);
      if (open >= 0) gapAt = open;
      drawGaps(l, el, at); ready();
    }; });
  }

  // the phone turns, or the lab's font arrives late: measure again
  const again = () => { if (phase === 'work') drawBench(); else if (phase === 'proof') fitPaper(); else if (phase === 'living') fitTale(); };
  addEventListener('resize', again);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);

  $('done').onclick = () => {
    const j = job(), l = line();
    if (busy || !C.complete(l)) return;
    const r = $('bench').getBoundingClientRect(), from = { getBoundingClientRect: () => r };   // where it was: the bench is redrawn for the next line
    M.sounds.whoosh();
    if (j.editing) { j.editing = false; j.step = 'proof'; openProof(proofKey(j), true); T.carry(j.at, C.printed(l), from, $('paper').children[j.at]); return; }
    const at = j.at;
    if (at < j.lines.length - 1) { j.at++; openLine(); T.carry(at, C.printed(l), from, $('mini')); return; }
    j.step = 'proof';
    openProof(proofKey(j));
    T.carry(at, C.printed(l), from, $('paper').children[at]);
  };

  // ---------- The proof: the whole page as clean print, and the press ----------
  const answer = (l) => C.printed(l);
  const stuckLine = () => job().lines.find((l) => !l.printed && l.jamAns != null && l.jamAns === answer(l));
  function openProof(key, quiet) {
    const j = job();
    // a line she brought here wrong and puts right before the press reaches it earns the magnifying glass (told only at the end)
    j.lines.forEach((l) => { if (!C.isRight(l)) l.wasWrong = true; });
    keep();
    show('proof');
    T.dress(4);
    drawPaper();
    say(key, quiet);
    lever.style.removeProperty('--pull');
    scrollTo(0, 0);
  }
  // The biggest letters (px) with which everything is still on screen: these lines are what she reads aloud
  const vw = () => innerWidth / 100, rem = (n) => n * parseFloat(getComputedStyle(document.documentElement).fontSize);
  function biggest(el, big, small, fits) {
    let px = Math.floor(big);
    for (; px > small; px--) { el.style.setProperty('--line', `${px}px`); if (fits()) return; }
    el.style.setProperty('--line', `${small}px`);
  }
  // Every line in regular and in bold: one of them can need a row more than the other
  const WEIGHTS = ['measure', 'measure thin'];
  const both = (el, base, look) => { const out = WEIGHTS.map((w) => { el.className = `${base} ${w}`; return look(); }); el.className = base; return out; };
  // Measured in both weights (she prints it: bold) and with each one stuck in turn, so the letters keep their size and their rows
  // whatever happens in the press
  function fitPaper() {
    const paper = $('paper'), rows = [...paper.children], lever = $('lever'), blocked = lever.classList.contains('blocked'), stuck = paper.querySelector('.stuck');
    const fits = () => $('machine').offsetTop + $('machine').offsetHeight + 20 <= innerHeight;
    // the bubble keeps the height of the longest thing she says here: the press never moves under a new instruction
    const say = $('say'), said = say.innerHTML;
    say.style.minHeight = '';
    const tallest = Math.max(...(firstVisit ? ['firstProof', 'jam', 'stuck', 'printing', 'reveal'] : ['proof', 'jam', 'stuck', 'printing', 'reveal']).map((k) => { say.textContent = t(TEXT[k]); return say.offsetHeight; }));
    say.innerHTML = said;
    say.style.minHeight = `${tallest}px`;
    lever.classList.remove('blocked');
    if (stuck) stuck.classList.remove('stuck');
    rows.forEach((r) => r.style.removeProperty('--row'));
    const tall = innerHeight >= 760;
    biggest(paper, Math.min(rem(tall ? 1.9 : 1.65), (tall ? 7.7 : 7.4) * vw()), Math.min(rem(1.2), 5.2 * vw()), () => both(paper, 'paper', () => {
      if (!fits()) return false;
      lever.classList.add('blocked');
      const ok = rows.every((r) => { r.classList.add('stuck'); const f = fits(); r.classList.remove('stuck'); return f; });
      lever.classList.remove('blocked');
      return ok;
    }).every(Boolean));
    const [bold, thin] = both(paper, 'paper', () => rows.map((r) => r.offsetHeight));
    rows.forEach((r, i) => r.style.setProperty('--row', `${Math.max(bold[i], thin[i])}px`));
    lever.classList.toggle('blocked', blocked);
    if (stuck) stuck.classList.add('stuck');
  }
  function drawPaper() {
    const j = job(), stuck = stuckLine();
    $('paper').innerHTML = j.lines.map((l, i) => `<button class="pl${l.printed ? ' printed' : ''}${l === stuck ? ' stuck' : ''}" data-i="${i}"><span class="pl-text">${inked(C.printed(l))}</span>`
      + `<span class="pl-pen">${l.printed ? '' : '✏️'}</span>${l === stuck ? `<span class="ink-blot">${A.splat('#4b4fb8')}</span>` : ''}</button>`).join('');
    $('paper').querySelectorAll('.pl').forEach((b) => { b.onclick = () => {
      if (busy) return;
      const l = j.lines[+b.dataset.i];
      bump(b);
      if (l.printed) { M.sounds.boing(); return; }        // the ink is dry
      M.sounds.pop();
      j.at = +b.dataset.i; j.editing = true;
      openLine();
    }; });
    $('lever-label').textContent = t(LABEL.print);
    $('lever').classList.toggle('blocked', !!stuck);
    $('lever').classList.toggle('first-touch', firstVisit && !guidedLever && !stuck);
    $('machine').classList.remove('running', 'jammed', 'done');
    $('machine').classList.toggle('asleep', !!stuck);
    fitPaper();
    lamps();
  }
  const lamps = () => {
    const j = job(), dots = firstVisit ? [$('beam').querySelector('i:first-of-type'), $('beam').querySelector('i:last-of-type')] : [...$('beam').querySelectorAll('i')];
    dots.forEach((x, i) => x.classList.toggle('lit', !!(j.lines[i] && j.lines[i].printed)));
  };

  // The lever: pull the ball down, or just tap
  let drag = null;
  const lever = $('lever'), knob = $('knob');
  lever.addEventListener('pointerdown', (e) => { if (!busy) drag = { y: e.clientY, d: 0 }; });
  lever.addEventListener('pointermove', (e) => {
    if (!drag || busy) return;
    drag.d = Math.max(0, Math.min(1, (e.clientY - drag.y) / 44));
    knob.classList.add('held');
    lever.style.setProperty('--pull', drag.d);
  });
  const letGo = () => {
    if (!drag) return;
    const pulled = drag.d > 0.6;
    drag = null;
    knob.classList.remove('held');
    if (pulled) pull(); else lever.style.removeProperty('--pull');
  };
  lever.addEventListener('pointerup', letGo);
  lever.addEventListener('pointercancel', letGo);
  lever.onclick = () => pull();

  async function pull() {
    if (busy || phase !== 'proof') return;
    const j = job(), me = run, go = () => me === run;
    if (stuckLine()) {                                     // the jammed line has to change first
      M.sounds.boing();
      bump(lever); bump($('paper').querySelector('.stuck'));
      lever.style.removeProperty('--pull');
      say('stuck');
      return;
    }
    busy = true;
    guidedLever = true;
    $('lever').classList.remove('first-touch');
    j.pulling = true; keep();                              // from here a reload goes on printing
    pageLang = lang;
    M.hush();
    say('printing', true);
    lever.style.setProperty('--pull', 1);
    M.sounds.whoosh(); M.buzz(25);
    $('machine').classList.remove('jammed');
    $('machine').classList.add('running');
    T.pump(true);
    T.puff($('machine'));
    await wait(420);
    for (let i = 0; i < j.lines.length; i++) {
      if (!go()) return;
      const l = j.lines[i], row = $('paper').children[i];
      if (l.printed) continue;
      // each line in its own ink, and the press shakes more with every one
      $('machine').style.setProperty('--ink-now', T.INKS[i]);
      $('machine').style.setProperty('--power', i + 1);
      T.feed(i, $('roller'));
      roll(row);
      M.sounds.tick();
      await wait(600);
      if (!go()) return;
      if (!C.isRight(l)) {
        l.jams++;
        l.jamAns = answer(l);
        $('machine').classList.remove('running');
        $('machine').classList.add('jammed');
        T.pump(false);
        row.classList.add('stuck');
        splash(row);
        M.sounds.raspberry();
        const miss = round.wrong(`${book.id}-${lang}-${i}`);
        j.pulling = l.jams > 1;
        if (round.hearts) keep(); else drop();              // the heart is gone at once, whatever happens to the phone now
        const { reveal } = await miss;                      // never comes back with no hearts left: onOut starts a new page
        if (!go()) return;
        if (!reveal) {
          busy = false;
          lever.style.removeProperty('--pull');
          drawPaper();
          say('jam');
          if (lang !== M.lang) switchLang();
          return;
        }
        C.solve(l);
        l.shown = true;
        $('machine').classList.remove('jammed');
        row.classList.remove('stuck');
        row.querySelector('.pl-text').innerHTML = inked(C.printed(l));
        row.classList.add('shown');
        await new Promise((r) => { say('reveal', true); M.speak(t(TEXT.reveal), M.lang, { onend: r }); });
        await wait(1500);
        if (!go()) return;
        $('machine').classList.add('running');
        T.pump(true);
      }
      l.printed = true;
      keep();
      row.classList.add('printed', 'wet');
      lamps();
      T.puff($('machine'));
      row.querySelector('.pl-pen').textContent = '';
      M.sounds.clink();
      await wait(290);
    }
    if (!go()) return;
    T.pump(false);
    $('machine').classList.remove('running');
    $('machine').classList.add('done');                    // the last clank, and out comes the page
    M.sounds.match(); M.buzz([20, 40, 60]);
    await wait(420);
    if (go()) finish();
  }
  function roll(row) {
    const bar = $('inkbar');
    bar.style.setProperty('--y', `${row.offsetTop + row.offsetHeight / 2}px`);
  }
  function splash(row) {
    if (M.calm) return;
    const box = $('machine').getBoundingClientRect(), r = row.getBoundingClientRect();   // over everything, so nothing scrolls
    [[8, -14, 46], [40, 16, 62], [70, -10, 40], [88, 20, 54]].forEach(([x, dy, size], i) => {
      const s = document.createElement('span');
      s.className = 'splat';
      s.innerHTML = A.splat(SPLATS[(i + 1) % SPLATS.length]);
      s.style.cssText = `left:${box.left + box.width * x / 100}px;top:${r.top + r.height / 2 + dy}px;width:${size}px;animation-delay:${i * 60}ms`;
      T.stage().appendChild(s);
      setTimeout(() => s.remove(), 1900);
    });
  }

  // ---------- The page comes alive ----------
  let sheet = null;                                       // { book, lang, lines, guests, fresh, from: 'press' | 'shelf' }
  function finish() {
    const j = job(), stars = round.stars();
    if (firstVisit) {
      M.world.win('press', stars);                          // the parcel is hers from now on, before anything moves; no book or save touched
      openSheet({ book, lang, lines: j.lines.map(C.printed), acts: j.lines.map((l) => l.act), guests: 0, visitor: null, stars, caught: false, first: false, prize: 'firstPage', gold: stars === 3, from: 'press' });
      return;
    }
    const caught = j.lines.some((l) => l.wasWrong && !l.jams);
    const was = saved(), r = C.reward(was, book.id, lang, stars, caught);
    if (!M.store.get(OLD_KEY, null)) M.store.set(OLD_KEY, was);
    M.store.set(BOOKS_KEY, r.next);
    M.world.win('press', stars);                            // the parcel is hers from now on, before anything moves
    drop();
    const guests = (r.next[book.id].v || 0) - (r.visitor != null ? 1 : 0);
    openSheet({ book, lang, lines: j.lines.map(C.printed), guests, visitor: r.visitor, stars, caught, first: r.fresh, prize: r.gold ? 'gold' : r.fresh ? 'fresh' : r.visitor != null ? 'visitor' : 'again', gold: r.gold, from: 'press' });
  }
  async function openSheet(s) {
    sheet = s;
    run++;
    uninvite();
    const me = run, go = () => me === run;
    busy = true;
    phase = 'living';
    M.hush();
    const press = s.from === 'press';
    $('living').className = `win living ${press ? 'from-press' : 'from-shelf'}`;
    $('sheet').classList.toggle('gold', !press && !!(saved()[s.book.id] || {}).g);
    $('sheet-title').textContent = s.book.title[s.lang];
    $('tale').innerHTML = s.lines.map((x, i) => `<button class="tl" data-i="${i}">${inked(x)}</button>`).join('');
    $('tale').querySelectorAll('.tl').forEach((b) => { b.onclick = () => tellOne(+b.dataset.i); });
    $('sketch').innerHTML = press ? A.scene(s.book.id, { act: 1, still: true }) : '';
    $('colour').innerHTML = A.scene(s.book.id, { act: 1, guests: s.guests });
    $('colour').className = `pic-in colour${press ? '' : ' in'}`;
    // the stars and the buttons keep their place from the start, so the page never jumps when they come
    $('prize').hidden = !press;
    $('prize').classList.remove('asks');
    $('prize').querySelectorAll('.prize-who').forEach((x) => x.remove());
    $('win-stars').innerHTML = $('prize-text').textContent = '';
    $('living-buttons').classList.add('later');
    $('stamp').hidden = true;
    $('replay').classList.add('later');
    stay();
    $('gift').innerHTML = '';
    if (press) M.world.gift($('gift'), 'press');
    $('again').textContent = press ? '🔁' : '↩️';
    $('again').setAttribute('aria-label', press ? 'again' : 'back');
    $('again').hidden = $('replay').hidden = firstVisit;
    $('living').hidden = false;
    $('living').scrollTop = 0;
    fitTale();
    if (press) {
      M.sounds.whoosh();
      await wait(M.calm ? 300 : 1500);                      // the paper rolls out of the press
      if (!go()) return;
      M.sounds.boing();
      $('colour').classList.add('in');                      // one drop of ink, and the sketch fills with colour
      await wait(M.calm ? 300 : 1100);
      if (!go()) return;
    } else await wait(350);
    await tell(go);
    if (!go()) return;
    if (press) await prizes(s, go);
    if (!go()) return;
    $('sketch').innerHTML = '';
    ['living-buttons', 'replay'].forEach((id) => $(id).classList.remove('later'));
    busy = false;
    if (press) leap(); else invite();
    $('living-buttons').scrollIntoView({ block: 'nearest', behavior: M.calm ? 'auto' : 'smooth' });
  }
  // The prize's row is as tall from the start as what will come into it (the stars, and the longest thing Tinta says there)
  const WHO = () => `<div class="tinta prize-who">${A.tinta()}</div>`;
  function keepPrize() {
    const row = $('prize'), s = sheet;
    row.style.minHeight = '';
    if (s.from !== 'press') return;
    const probe = row.cloneNode(false), tall = (asks) => {
      probe.classList.toggle('asks', asks);
      probe.innerHTML = `<div><span class="stars">${'<span>⭐</span>'.repeat(3)}</span></div>${s.first ? WHO() : ''}<p class="prize-text">${esc(t(TEXT[asks ? 'read' : s.prize]))}</p>`;
      return probe.offsetHeight;
    };
    probe.removeAttribute('id');
    row.after(probe);
    const most = Math.max(tall(false), s.first ? tall(true) : 0);
    probe.remove();
    row.style.minHeight = `${most}px`;
  }
  // The biggest letters for the lines of the finished page (in bold, as when they are read)
  function fitTale() {
    const tale = $('tale'), lines = [...tale.children], box = $('living'), css = getComputedStyle(box);
    const room = box.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - 2;
    keepPrize();
    lines.forEach((b) => { b.style.flexBasis = ''; });
    biggest(tale, Math.min(rem(2), 8 * vw()), Math.min(rem(1.2), 5.7 * vw()), () => both(tale, 'tale', () => $('sheet').offsetHeight <= room).every(Boolean));
    const [bold, thin] = both(tale, 'tale', () => lines.map((b) => b.offsetHeight));
    lines.forEach((b, i) => { b.style.flexBasis = `${Math.max(bold[i], thin[i])}px`; });   // and they share the room that is left
  }
  const scene = () => $('colour').querySelector('.sc');
  function act(n, at) {
    const s = scene(), idx = at == null ? n - 1 : at;
    s.dataset.act = n;
    [1, 2, 3, 4].forEach((k) => s.classList.toggle(`on${k}`, k <= n));
    [...$('tale').children].forEach((b, i) => { b.classList.toggle('now', i === idx); b.classList.toggle('told', i < idx); });
  }
  // A tap on the page goes on to the next line (not in its first second: she sees something of each)
  let hurry = null;
  const read = (text, ms) => Promise.race([Promise.all([wait(ms), new Promise((r) => M.speak(text, sheet.lang, { onend: r }))]), new Promise((r) => { const from = Date.now(); hurry = () => { if (Date.now() - from > 1000 * speed) r(); }; })]).then(() => { hurry = null; });
  $('sheet').addEventListener('click', () => { if (busy && hurry) hurry(); });
  const NOISE = ['pop', 'boing', 'giggle', 'match'];
  async function tell(go) {
    for (let i = 0; i < sheet.lines.length; i++) {
      const step = sheet.acts ? sheet.acts[i] : i + 1;
      act(step, i);
      M.sounds[NOISE[step - 1]]();
      await read(sheet.lines[i], 2100 + sheet.lines[i].length * 38);
      if (!go()) return;
      await wait(260);
      if (!go()) return;
    }
    [...$('tale').children].forEach((b) => { b.classList.remove('now'); b.classList.add('told'); });
  }
  function tellOne(i) {
    if (busy) return;
    act(sheet.acts ? sheet.acts[i] : i + 1, i);
    M.sounds.pop();
    M.speak(sheet.lines[i], sheet.lang);
  }
  async function prizes(s, go) {
    if (s.visitor != null) {
      scene().querySelector('.guests').insertAdjacentHTML('beforeend', A.guest(s.book.id, s.visitor, true));
      M.sounds.giggle();
      await wait(1300);
      if (!go()) return;
    }
    if (s.caught) {
      $('stamp').innerHTML = `<b>🔎</b><span>${esc(M.t(TEXT.caught))}</span>`;
      $('stamp').hidden = false;
      M.sounds.clink(); M.buzz(20);
      await wait(750);
      if (!go()) return;
    }
    $('win-stars').innerHTML = M.starsHTML(s.stars);
    if (s.first) $('win-stars').insertAdjacentHTML('afterend', WHO());
    $('prize-text').textContent = t(TEXT[s.prize]);
    $('sheet').classList.toggle('gold', s.stars === 3);
    M.confetti(['🖍️', '📖', '⭐']);
    M.sounds.win();
    // a new book: Tinta asks her to read it to someone. No button, nothing to wait for
    M.speak(t(TEXT[s.prize]) + (s.first ? ` ${t(TEXT.read)}` : ''), M.lang);
    if (s.first) setTimeout(() => { if (go()) { s.asked = true; $('prize-text').textContent = t(TEXT.read); $('prize').classList.add('asks'); } }, 1900 * speed);
  }
  const poke = (g) => {
    g.classList.remove('poked'); void g.getBoundingClientRect(); g.classList.add('poked');
    setTimeout(() => g.classList.remove('poked'), 520);
  };
  // ---------- The hero comes out of the paper ----------
  // It peels off the picture, jumps down the lines she has written (each one gives way under it), lands on the parcel and comes back to
  // stand in front of its page. Two stars: with a somersault on every line. Three: in gold, and a lap of honour round the page.
  // Nothing waits for it: the parcel can be opened from the first moment.
  let out = [];
  function stay() { out.forEach((x) => x.remove()); out = []; const s = scene(); if (s) s.querySelectorAll('.peeled').forEach((x) => x.classList.remove('peeled')); }
  function leap() {
    stay();
    const id = sheet.book.id, stars = sheet.stars, page = $('sheet'), at = Cast.over(id, scene()), me = run;
    if (!at) return;
    const o = page.getBoundingClientRect(), box = $('pic').getBoundingClientRect(), left = o.left + page.clientLeft, top = o.top + page.clientTop, img = (look, cls) => Object.assign(document.createElement('img'), { src: Cast.src(id, look), alt: '', className: cls });
    const hole = img({ hole: 1 }, 'left'), hero = img(stars === 3 ? { gold: 1 } : {}, 'hero');
    hole.style.cssText = `left:${at.x - box.left - $('pic').clientLeft}px;top:${at.y - box.top - $('pic').clientTop}px;width:${at.size}px`;
    $('colour').appendChild(hole);
    at.parts.forEach((x) => x.classList.add('peeled'));
    page.appendChild(hero);
    out = [hole, hero];
    // where its feet go (px in the page) and how big it is there
    const base = at.size, feet = (x, y, size, more) => ({ x, y, size, ...more }), last = Math.min(box.height * 0.86, base * 1.25), small = Math.min(box.height * 0.5, 92);
    const end = feet(box.left - left + last * 0.46, box.bottom - top + 5, last);
    hero.style.width = `${base}px`;
    const put = (p, squash = 0, turn = 0) => `translate(${p.x - base / 2}px, ${p.y - base * 0.965}px) scale(${p.size / base * (1 + squash * 0.5)}, ${p.size / base * (1 - squash)}) rotate(${turn}deg)`;
    if (M.calm || !hero.animate) { hero.style.transform = put(end); return; }
    const start = feet(at.x - left + base / 2, at.y - top + base * 0.965, base), stops = [];
    [...$('tale').children].forEach((b, i) => { const r = b.getBoundingClientRect(); stops.push(feet(r.left - left + r.width * (i % 2 ? 0.3 : 0.72), r.top - top + r.height * 0.62, small, { on: b })); });
    const g = $('gift').getBoundingClientRect();
    stops.push(feet(g.left - left + g.width / 2, g.top - top + 8, small * 1.1, { on: $('gift').firstElementChild, gift: true }));
    if (stars === 3) { const w = page.clientWidth, h = page.clientHeight; [[w - 44, h * 0.62], [w - 50, h * 0.3], [w * 0.5, small * 1.05], [50, h * 0.32]].forEach(([x, y]) => stops.push(feet(x, y, small, { spark: true }))); }
    stops.push({ ...end, home: true });
    const frames = [{ transform: put(start), t: 0 }, { transform: put(start, 0, -7), t: 160 }, { transform: put(start, 0, 7), t: 320 }, { transform: put({ ...start, size: base * 1.22 }), t: 620 }], hits = [];
    let from = { ...start, size: base * 1.22 }, now = 620;
    stops.forEach((s, i) => {
      const ms = s.spark ? 230 : s.home ? 460 : 380, turn = s.spark ? (i % 4) * 90 : stars > 1 && !s.home ? 360 : 0, high = s.spark ? 0 : 46;
      if (!s.spark) frames.push({ transform: put({ x: (from.x + s.x) / 2, y: Math.min(from.y, s.y) - high, size: Math.max(from.size, s.size) * 1.1 }, 0, turn / 2), t: now + ms * 0.45, easing: 'ease-in' });
      now += ms;
      frames.push({ transform: put(s, s.spark ? 0 : 0.26, turn), t: now, easing: 'ease-out' });
      if (!s.spark) frames.push({ transform: put(s, 0, turn), t: now + 90 }, { transform: put(s), t: now + 91, easing: 'ease-out' });
      hits.push([now, s]);
      if (!s.spark) now += 100;
      from = s;
    });
    frames.forEach((f) => { f.offset = f.t / now; delete f.t; });
    frames[frames.length - 1].offset = 1;
    hero.style.transform = put(end);
    hero.animate(frames, { duration: now * speed });
    M.sounds.whoosh();
    const N = M.world.note, SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
    hits.forEach(([ms, s], i) => setTimeout(() => {
      if (me !== run || !hero.isConnected) return;
      N(SCALE[i % 10], 0, 0.22, 'triangle', 0.16);
      if (s.on && s.on.animate) s.on.animate([{ transform: 'none' }, { transform: `translateY(${s.gift ? 7 : 9}px) rotate(${i % 2 ? -2 : 2}deg)` }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 420 });
      if (s.gift) M.sounds.boing();
      if (s.spark || s.home) M.world.bits(hero, s.home ? ['⭐'] : ['✦', '✨'], s.home ? stars * 2 : 4, { color: '#ffb300' });
    }, ms * speed));
  }
  // The one in the drawing that jumps, with a finger on it, until she taps the drawing
  let inviting = 0;
  function invite() {
    uninvite();
    const star = scene().querySelector(A.STAR[sheet.book.id]), box = $('pic').getBoundingClientRect(), r = star.getBoundingClientRect(), hand = document.createElement('span');
    hand.className = 'tap-me';
    hand.textContent = '👆';
    hand.style.left = `${Math.max(8, Math.min(86, (r.left + r.width / 2 - box.left) / box.width * 100))}%`;
    hand.style.top = `${Math.max(10, Math.min(74, (r.top + r.height * 0.6 - box.top) / box.height * 100))}%`;
    $('pic').appendChild(hand);
    poke(star);
    inviting = setInterval(() => poke(star), 2600);
  }
  function uninvite() { clearInterval(inviting); document.querySelectorAll('.tap-me').forEach((x) => x.remove()); }
  // A tap on anything in the drawing makes it jump
  $('pic').addEventListener('click', (e) => {
    const g = e.target.closest('.colour .guest .gbob, .colour .m');
    if (!g || e.target.closest('button')) return;
    if (!busy) uninvite();
    poke(g);
    M.sounds[M.pick(['boing', 'giggle', 'pop', 'sneeze'])]();
  });
  $('replay').onclick = async () => {
    if (busy) return;
    run++;
    const me = run;
    busy = true;
    uninvite();
    stay();
    $('replay').classList.add('later');                     // the parcel stays where it is: only the page is read again
    await tell(() => me === run);
    if (me !== run) return;
    busy = false;
    $('replay').classList.remove('later');
    if (sheet.from === 'press') leap();
  };
  function closeSheet() { uninvite(); run++; busy = false; M.hush(); $('living').hidden = true; }
  $('again').onclick = () => {
    M.sounds.pop();
    const from = sheet.from;
    closeSheet();
    if (from === 'press') newPage(); else openShelf();
  };

  // ---------- The shelf ----------
  function openShelf() {
    phase = 'shelf';
    drawShelf();
    $('shelf').hidden = false;
  }
  function drawShelf() {
    const s = saved();
    $('shelf-title').textContent = t(TEXT.shelf);
    $('books').innerHTML = BOOKS.map((b) => {
      const o = s[b.id];
      return `<button class="book${o ? '' : ' shut'}" data-id="${b.id}" aria-label="${o ? esc(t(b.title)) : '?'}">${cover(b, o)}`
        + `<span class="crowd">${[0, 1, 2].map((i) => `<i class="${o && i < (o.v || 0) ? 'on' : ''}"></i>`).join('')}</span>${o && o.c ? '<span class="glass">🔎</span>' : ''}</button>`;
    }).join('');
    $('books').querySelectorAll('.book').forEach((el) => { el.onclick = () => {
      const o = saved()[el.dataset.id];
      if (!o) { bump(el); M.sounds.boing(); M.speak(t(TEXT.locked), M.lang); return; }
      M.sounds.flip();
      reread(BOOKS.find((b) => b.id === el.dataset.id), o);
    }; });
  }
  // The page in today's language when she has printed it, or else in one she has; a book with several pages shows them in turn
  const opened = {};
  function reread(b, o) {
    const l = o[M.lang] ? M.lang : M.LANGS.find((x) => o[x]);
    const pages = C.pagesOf(b, l), have = Math.min(o[l], pages.length);
    const n = (o[l] - 1 + (opened[b.id + l] || 0)) % have;      // the last one printed first
    opened[b.id + l] = (opened[b.id + l] || 0) + 1;
    $('shelf').hidden = true;
    openSheet({ book: b, lang: l, lines: pages[n].map((x) => C.plain(x.text)), guests: o.v || 0, from: 'shelf' });
  }
  $('open-shelf').onclick = () => { M.sounds.pop(); openShelf(); };
  $('close-shelf').onclick = () => { M.sounds.pop(); M.hush(); goSetup(true); };

  function goSetup(quiet) {
    run++;
    T.stop();
    T.dress(1);
    busy = false;
    $('living').hidden = $('shelf').hidden = true;
    show('setup');
    drawSetup();
    say('intro', quiet);
  }

  // Out of a page to choose another book: the page waits (▶️), until she starts another one
  $('leave').onclick = () => { if (busy) { M.sounds.boing(); return; } M.sounds.pop(); M.hush(); goSetup(true); };
  $('resume').onclick = () => { M.sounds.pop(); lang = M.lang; openStep(); };

  // ---------- Languages: each language has its own page of the same book, so a switch never mixes them. Hearts are shared. ----------
  function switchLang() {
    lang = M.lang;
    openStep();
  }
  function words() {
    $('resume').textContent = `▶️ ${t(LABEL.resume)}`;
    $('title').textContent = t(TEXT.title);
    drawSay();
    document.title = `${t(TEXT.title)} · Laboratorio Mellis`;
    $('shelf-title').textContent = t(TEXT.shelf);
    if (phase === 'setup') drawSetup();
    if (phase === 'shelf') { drawSetup(); drawShelf(); }
    if (phase === 'living' && sheet && $('prize-text').textContent) $('prize-text').textContent = t(TEXT[sheet.asked ? 'read' : sheet.prize]);
    if ((phase === 'work' || phase === 'proof') && !busy) switchLang();
  }

  M.mountControls($('controls'));
  M.music.button($('music'));
  M.music.play('workshop');
  $('tinta').innerHTML = A.tinta();
  M.world.shadow($('for-prize'), 'press');
  M.onLang(words);
  if (firstVisit) {
    document.body.classList.add('first-visit');
    words();
    newPage();
  } else {
    goSetup(true);
    words();
    comeBack();
  }

  // Every line this page builds from its cards, in M.lang, so each can be recorded (speech/phrases.mjs). A new way to build one goes here too.
  window.MELLIS_LINES = () => [...BOOKS.flatMap((b) => C.pagesOf(b, M.lang).flatMap((p) => p.map((l) => C.plain(l.text)))), ...FIRST.flatMap((b) => b.lines[M.lang])];

  // For the tests and a quick look, in the console: __press.play('cow') a page (add a number: printed that often before), .answer(true)
  // fills the line on screen (false: wrongly), .solve() the whole page, .pull() the lever, .show('cow', 3) the living page with
  // 3 gatecrashers, .unlock() every book, .speed(.2) quicker
  window.__press = {
    get state() { return { phase, busy, level, lang, book: book && book.id, hearts: round.hearts, at: book && jobs[lang] ? job().at : 0, sheet, lines: book && jobs[lang] ? job().lines : [] }; },
    speed(f) { speed = f; T.speed = f; },
    play(id, times) { if (times != null) M.store.set(BOOKS_KEY, { ...saved(), [id]: { ...(saved()[id] || {}), [M.lang]: times } }); newPage(null, id); },
    solve() { job().lines.forEach((l) => C.solve(l)); job().step = 'proof'; job().editing = false; openProof('proof', true); },
    answer(right) { const l = line(); if (right) C.solve(l); else if (l.kind === 'c') l.ans = new Set([0, 1]); else if (l.kind === 'b') l.ans = [...l.ans.slice(0, l.fixed), ...l.order]; else l.ans = l.gaps.map((g) => g.opts.find((o) => o !== g.right)); drawBench(true); },
    pull,
    show(id, guests, page) { reread(BOOKS.find((b) => b.id === id), { [M.lang]: page || 1, v: guests || 0 }); },
    unlock(n) { const s = {}; BOOKS.slice(0, n || BOOKS.length).forEach((b, i) => { s[b.id] = { [M.lang]: 1 + (i % 4), v: i % 4, g: i % 2, c: i % 3 ? 0 : 1 }; }); M.store.set(BOOKS_KEY, s); goSetup(true); },
  };
})();
