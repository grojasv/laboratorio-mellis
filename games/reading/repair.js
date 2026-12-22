// "El conte desendreçat" (The pages fell out): the wind blows the pages out of a book she has read and she repairs it.
//   gust → order (4 strips, tap two to swap, or drag) → words (2 gaps, 3 words each) → look again → close the book
//   → marking (the Mellis rule) → the golden clasp → the pop-up book of her story → the restored book on the shelf.
// Content and logic: repair-data.js. Paper art: repair-art.js. reading.js starts it (the end of a story, or the shelf).
//
// Marking: the order is one question ('order') and each gap another ('w' + strip number). They are marked one by one and it
// stops at the first wrong one, without saying which: only the 2nd miss on the same one shows it. Then she looks at her page
// again, changes what she wants and closes the book herself.
window.MellisRepair = function (api) {
  const M = window.Mellis, R = window.MELLIS_REPAIR, ART = window.MELLIS_REPAIR_ART;
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, M.calm ? Math.min(ms, 60) : ms));

  const TEXT = {
    pick: L('Què va passar al teu conte?', '¿Qué pasó en tu cuento?', 'What happened in your story?'),
    order: L("Posa les pàgines en ordre. Toca'n dues i canvien de lloc!", 'Pon el cuento en orden. ¡Toca dos páginas y se cambian!', 'Put the story in order. Tap two pages to swap them!'),
    word: L('Falten dues paraules! Quina hi va bé?', '¡Faltan dos palabras! ¿Cuál queda bien?', 'Two words are missing! Which one fits?'),
    change: L('Tria la paraula que hi va bé.', 'Elige la palabra que queda bien.', 'Choose the word that fits.'),
    look: L('Torna a llegir tot el conte. Vols canviar res?', 'Vuelve a leer todo el cuento. ¿Quieres cambiar algo?', 'Read the whole story again. Do you want to change anything?'),
    miss: L("El llibre no es tanca bé! Torna'l a llegir a poc a poc.", '¡El libro no cierra bien! Léelo otra vez, despacito.', "The book won't close! Read it again, nice and slowly."),
    showOrder: L('Mira: el conte anava així.', 'Mira: el cuento iba así.', 'Look: the story went like this.'),
    showWord: L('Mira: aquí hi va aquesta paraula.', 'Mira: aquí va esta palabra.', 'Look: this is the word that fits here.'),
    close: L('Tanca el llibre', 'Cierra el libro', 'Close the book'),
    reorder: L("Canvia l'ordre", 'Cambiar el orden', 'Change the order'),
    voice: L('La teva veu', 'Tu voz', 'Your voice'),
    done: L('Llibre restaurat!', '¡Libro restaurado!', 'Book restored!'),
    gold: L("Llibre d'or!", '¡Libro de oro!', 'Golden book!'),
    next: L('Continua', 'Continuar', 'Go on'), again: L('Una altra ventada', 'Otra ráfaga de viento', 'Another gust of wind'),
    pop: L('Obre el llibre', 'Abre el libro', 'Open the book'), shelf: L('Prestatge', 'Estantería', 'Bookshelf'),
    page: L('Pàgina', 'Página', 'Page'), gap: L('Paraula que falta', 'Palabra que falta', 'Missing word'),
  };
  const FIL_SAYS = [L('Fil i agulla!', '¡Hilo y aguja!', 'Needle and thread!'), L("M'encanta l'olor dels llibres!", '¡Me encanta oler libros!', 'I love the smell of books!'),
    L('Nyam! No, no: els llibres no es mengen.', '¡Ñam! No, no: los libros no se comen.', 'Yum! No, no: books are not for eating.')];

  // ---------- State ----------
  let job = null;          // { story, path, which, sheet, order: [strip numbers as placed], picks: { strip: word number }, shuf }
  let stage = '';          // 'pick' | 'order' | 'words' | 'look' | 'show' | 'pop'
  let active = null;       // the gap being filled (strip number)
  let lifted = null;       // the strip tapped first
  let missed = false, shown = null;
  let busy = false;        // an animation or the marking is running: taps wait
  let token = 0;           // a new job (or leaving) cancels what was still running
  let failed = [];         // sheets that ran out of hearts since the page opened, oldest first
  let picked = [];         // the choices of an old book
  let stars = 0;

  $('fil').innerHTML = ART.FIL;
  let tale = 0;
  $('fil').addEventListener('click', () => { if (stage !== 'pop' && !busy) say(FIL_SAYS[tale++ % FIL_SAYS.length]); });

  const round = M.round({ heartsEl: $('r-hearts'), onOut: () => {
    failed = failed.filter((k) => k !== keyOf(job)).concat(keyOf(job));
    start(nextJob());
  } });
  const keyOf = (j) => [j.story.id, j.path.join('-'), j.which].join('|');
  const storyOf = (id) => api.STORIES.find((s) => s.id === id);
  const lineOf = (i) => R.parse(M.t(job.sheet.strips[i].text));
  let said = null;
  function say(text) { said = text; $('r-say').textContent = M.t(text); }

  // No hearts left: other questions. The other sheet of this book; when that one failed too, another book she has read, or the
  // same strips with other words; when everything has failed, the sheet that failed longest ago.
  function nextJob() {
    const all = [];
    const books = [job.story, ...M.shuffle(api.STORIES.filter((s) => s.id !== job.story.id && api.isDone(s.id) && api.book(s.id).path))];
    // first the sheets with other strips; the ones that only change the words (A2, B2, in Catalan) after them
    [['A', 'B'], ['A2', 'B2']].forEach((group) => books.forEach((story) => group.filter((w) => R.sheetsFor(M.lang).includes(w))
      .forEach((which) => all.push({ story, path: story === job.story ? job.path : api.book(story.id).path, which }))));
    const other = all.filter((j) => j.story !== job.story || j.which[0] !== job.which[0]); // never the strips she has just had
    const strips = (key) => key.replace(/2$/, '');
    return other.find((j) => !failed.some((k) => strips(k) === strips(keyOf(j)))) || other.find((j) => !failed.includes(keyOf(j))) ||
      other.sort((a, b) => failed.indexOf(keyOf(a)) - failed.indexOf(keyOf(b)))[0];
  }

  // ---------- Start ----------
  // The sheet after the one she had last time: A, B, and in Catalan A2 and B2 too
  function nextSheet(id) { const list = R.sheetsFor(M.lang); return list[(list.indexOf(api.book(id).sheet) + 1) % list.length]; }
  function open(id) {
    const story = storyOf(id), book = api.book(id);
    failed = [];
    if (!book.path) { askPath(story); return; }
    start({ story, path: book.path, which: nextSheet(id) });
  }

  async function start(j) {
    const me = ++token;
    api.hush();
    job = { ...j, sheet: R.sheet(j.story.id, j.path, j.which), picks: {}, shuf: {} };
    api.saveBook(j.story.id, { sheet: j.which });
    do { job.order = M.shuffle([0, 1, 2, 3]); } while (R.accepted(job.sheet, job.order));
    job.sheet.strips.forEach((s, i) => { if (s.gap) job.shuf[i] = M.shuffle([0, 1, 2]); });
    missed = false; shown = null; lifted = null; active = null;
    round.start();
    $('rwin').hidden = true;
    api.show('repair');
    stage = 'order';
    say(TEXT.order);
    render();
    busy = true;
    await gust(me);
    if (me !== token) return;
    busy = false;
    land();
  }

  // A book from before the paths were saved: she says what happened in it (the story's own choices), or reads it again.
  function askPath(story) {
    token++;
    job = { story };
    picked = [];
    stage = 'pick';
    busy = false;
    api.show('repair');
    say(TEXT.pick);
    render();
  }
  function crossroads(story) {           // the choices she met, one row each, following what she has picked so far
    const rows = [];
    let id = 'start';
    for (;;) {
      const n = story.nodes[id];
      if (n.end) break;
      const list = typeof n.choices === 'string' ? story.choiceSets[n.choices] : n.choices;
      if (!list) { id = n.next; continue; }
      rows.push(list);
      id = picked[rows.length - 1] || list[0].to;
    }
    return rows;
  }
  function pathOf(story) {
    const path = [];
    let id = 'start', i = 0;
    for (;;) {
      path.push(id);
      const n = story.nodes[id];
      if (n.end) return path;
      id = n.choices ? picked[i++] : n.next;
    }
  }

  // ---------- Drawing ----------
  function render() {
    const root = $('repair');
    root.dataset.stage = stage;
    tailSide();
    if (stage === 'pop') { renderPage(); return; }
    if (said) say(said);
    $('r-hearts').hidden = stage === 'pick';
    ({ pick: drawPick, order: drawOrder, words: drawStory, look: drawStory, show: shown === 'order' ? drawOrder : drawStory }[stage])();
    fit();
  }
  // The letters as big as the screen allows, with nothing to scroll: --k is their size in rem (repair.css), the biggest one with
  // which the page fits the phone, no word is broken and no text leaves its strip. It also measures a phone's bigger text.
  const LARGEST = { pick: 1.15, order: 1.45, words: 1.6, look: 1.6, show: 1.6 };
  function fit() {
    if (stage === 'pop' || !stage || $('repair').hidden) return;
    const root = $('repair'), rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const fits = (k) => {
      root.style.setProperty('--k', k.toFixed(3));
      return document.documentElement.scrollHeight <= innerHeight + 1 && [...root.querySelectorAll('.strip, .s-text, .word, .choice')].every((e) => e.scrollWidth <= e.clientWidth + 1 && (!e.matches('.strip') || e.scrollHeight <= e.clientHeight + 1));
    };
    let lo = 15 / rem, hi = LARGEST[stage] * Math.max(1, 16 / rem);          // never under 15 px: then the page scrolls
    if (fits(hi)) return grabbable();
    for (let i = 0; i < 6; i++) { const k = (lo + hi) / 2; if (fits(k)) lo = k; else hi = k; }
    fits(lo);
    grabbable();
  }
  // Sideways, Fil sits above the bubble instead of beside it
  const sideways = matchMedia('(max-height: 500px) and (orientation: landscape)');
  function tailSide() { $('r-say').dataset.tail = sideways.matches ? 'top' : 'left'; }
  if (sideways.addEventListener) sideways.addEventListener('change', tailSide);
  const go = (id, label, icon) => `<button class="r-go" id="${id}"><span>${M.t(label)}</span> ${icon}</button>`;

  function drawPick() {
    const rows = crossroads(job.story);
    $('r-body').innerHTML = `<p class="r-title">${job.story.icon} ${M.t(job.story.title)}</p>` + rows.map((list, r) =>
      `<div class="r-cross">${list.map((c) => `<button class="choice${picked[r] === c.to ? ' on' : ''}" data-row="${r}" data-to="${c.to}" aria-pressed="${picked[r] === c.to}"><span class="c-icon">${c.icon}</span>${M.t(c.label)}</button>`).join('')}</div>`).join('');
    $('r-foot').innerHTML = `<button class="r-round" id="r-read" aria-label="${M.t(L('Torna a llegir el conte', 'Vuelve a leer el cuento', 'Read the story again'))}">📖</button>` +
      `<button class="r-go" id="r-picked" aria-label="${M.t(TEXT.next)}" ${rows.every((_, i) => picked[i]) ? '' : 'disabled'}>➡️</button>`;
  }

  function drawOrder() {
    const fixed = stage === 'show';
    $('r-body').innerHTML = `<div class="strips${fixed ? ' fixed' : ''}">${job.order.map((i) => {
      const s = job.sheet.strips[i];
      return `<button class="strip${fixed ? ' reveal' : ''}${lifted === i ? ' up' : ''}" data-strip="${i}">${ART.thumb(s)}<span class="s-text">${lineOf(i).short}</span></button>`;
    }).join('')}</div>`;
    $('r-foot').innerHTML = `<button class="r-go" id="${fixed ? 'r-shown' : 'r-ordered'}" aria-label="${M.t(TEXT.next)}">➡️</button>`;
  }

  function sentence(i, plain) {
    const l = lineOf(i);
    if (!l.words) return l.short;
    if (plain) return `${l.before}<b>${l.words[0]}</b>${l.after}`;
    const w = job.picks[i];
    return `${l.before}<button class="gap${active === i ? ' on' : ''}${w == null ? '' : ' full'}${shown === 'w' + i ? ' reveal' : ''}" data-gap="${i}" aria-label="${M.t(TEXT.gap)}${w == null ? '' : ': ' + l.words[w]}">${w == null ? '&nbsp;' : l.words[w]}</button>${l.after}`;
  }
  function drawStory() {
    $('r-body').innerHTML = `<article class="r-page"><h2 class="r-title">${M.t(job.story.title)}</h2>${job.order.map((i) =>
      `<p class="r-line" data-line="${i}">${ART.thumb(job.sheet.strips[i])}<span class="s-text">${sentence(i)}</span></p>`).join('')}</article>`;
    if (stage === 'words') {
      $('r-foot').innerHTML = `<div class="words">${job.shuf[active].map((w) =>
        `<button class="word${job.picks[active] === w ? ' on' : ''}" data-word="${w}">${lineOf(active).words[w]}</button>`).join('')}</div>`;
    } else if (stage === 'show') $('r-foot').innerHTML = `<button class="r-go" id="r-shown" aria-label="${M.t(TEXT.next)}">➡️</button>`;
    else $('r-foot').innerHTML = `<button class="r-round" id="r-reorder" aria-label="${M.t(TEXT.reorder)}">🔀</button>${go('r-close', TEXT.close, '📕')}`;
  }

  // ---------- The order: tap two strips, or drag one ----------
  const stripEls = () => [...document.querySelectorAll('#r-body .strip')];
  // Puts the strips in job.order, sliding each one from where it was. `keep` stays in the page untouched (a finger holds it).
  function arrange(keep) {
    const box = document.querySelector('.strips'), els = {};
    stripEls().forEach((e) => { els[e.dataset.strip] = { e, from: e.getBoundingClientRect() }; });
    let past = false;
    job.order.forEach((i) => {
      const e = els[i].e;
      if (e === keep) { past = true; return; }
      if (keep && !past) box.insertBefore(e, keep); else box.appendChild(e);
    });
    if (M.calm) return;
    Object.values(els).forEach(({ e, from }) => {
      if (e === keep) return;
      const to = e.getBoundingClientRect(), dx = from.left - to.left, dy = from.top - to.top;
      if (dx || dy) e.animate([{ transform: `translate(${dx}px, ${dy}px) rotate(${dy > 0 ? 3 : -3}deg)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 320, easing: 'cubic-bezier(.3, 1.3, .6, 1)' });
    });
  }
  function tapStrip(i) {
    const el = (n) => document.querySelector(`.strip[data-strip="${n}"]`);
    if (lifted === null) { lifted = i; el(i).classList.add('up'); M.sounds.flip(); return; }
    el(lifted).classList.remove('up');
    if (lifted !== i) {
      const a = job.order.indexOf(lifted), b = job.order.indexOf(i);
      [job.order[a], job.order[b]] = [job.order[b], job.order[a]];
      arrange();
      M.sounds.whoosh();
    } else M.sounds.pop();
    lifted = null;
  }
  // A finger can drag a strip only while the page fits the screen: where it scrolls (big text), the finger scrolls.
  function grabbable() {
    const box = document.querySelector('.strips');
    if (box) box.classList.toggle('grab', document.documentElement.scrollHeight <= innerHeight + 2);
  }
  window.addEventListener('resize', () => { if (!drag) fit(); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (!drag) fit(); }); // its own letters may arrive after the page
  let drag = null, dragged = false;
  $('r-body').addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.strip');
    dragged = false;
    if (!el || stage !== 'order' || busy || !e.isPrimary || (e.pointerType !== 'mouse' && !el.closest('.grab'))) return;
    const r = el.getBoundingClientRect();
    drag = { el, i: +el.dataset.strip, x: e.clientX, y: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    if (!dragged) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;
      dragged = true;
      if (lifted !== null) { stripEls().forEach((s) => s.classList.remove('up')); lifted = null; }
      drag.el.classList.add('drag');
      M.sounds.flip();
    }
    const spots = stripEls().filter((s) => s !== drag.el).map((s) => ({ i: +s.dataset.strip, r: s.getBoundingClientRect() }));
    const over = spots.find(({ r }) => e.clientX > r.left && e.clientX < r.right && e.clientY > r.top + r.height * .25 && e.clientY < r.bottom - r.height * .25);
    if (over && !(drag.last === over.i && Date.now() - drag.at < 340)) {
      const b = job.order.indexOf(over.i);
      job.order = job.order.filter((n) => n !== drag.i);
      job.order.splice(b, 0, drag.i);
      drag.last = over.i; drag.at = Date.now();
      arrange(drag.el);
      M.sounds.pop();
    }
    follow(e);
  });
  function follow(e) {
    drag.el.style.transform = 'none';
    const r = drag.el.getBoundingClientRect();
    drag.el.style.transform = `translate(${e.clientX - drag.gx - r.left}px, ${e.clientY - drag.gy - r.top}px) rotate(-2deg)`;
  }
  function drop() {
    if (!drag) return;
    const { el } = drag;
    drag = null;
    el.classList.remove('drag');
    el.style.transform = '';
  }
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);

  // ---------- Taps ----------
  $('r-body').addEventListener('click', (e) => {
    if (busy || round.busy) return;
    const strip = e.target.closest('.strip'), gap = e.target.closest('.gap'), choice = e.target.closest('.choice'), line = e.target.closest('.r-line');
    if (strip && stage === 'order') { if (dragged) { dragged = false; return; } tapStrip(+strip.dataset.strip); return; }
    if (choice && stage === 'pick') {
      const r = +choice.dataset.row;
      picked[r] = choice.dataset.to;
      M.sounds.pop();
      render();
      return;
    }
    if (gap && (stage === 'words' || stage === 'look')) {
      active = +gap.dataset.gap;
      stage = 'words';
      M.sounds.pop();
      say(TEXT.change);
      render();
      seeGap();
      return;
    }
    if (line) { M.sounds.pop(); const p = line.querySelector('.pic'); p.classList.remove('hey'); void p.offsetWidth; p.classList.add('hey'); }
  });
  $('r-foot').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || busy || round.busy) return;
    if (b.dataset.word) { useWord(b); return; }
    M.sounds.pop();
    if (b.id === 'r-ordered') toWords();
    if (b.id === 'r-reorder') { stage = 'order'; say(TEXT.order); render(); }
    if (b.id === 'r-close') mark();
    if (b.id === 'r-shown') { shown = null; stage = 'look'; say(TEXT.look); render(); }   // she can still change the rest before she closes it again
    if (b.id === 'r-read') api.read(job.story);
    if (b.id === 'r-picked') {
      const path = pathOf(job.story);
      api.saveBook(job.story.id, { path });
      start({ story: job.story, path, which: nextSheet(job.story.id) });
    }
    if (b.id === 'pop-next') nextPage();
  });
  $('r-back').addEventListener('click', () => { M.sounds.pop(); leave(); api.shelf(job.story.id); });

  const emptyGap = () => job.order.find((i) => job.sheet.strips[i].gap && job.picks[i] == null);
  function toWords() {
    if (lifted !== null) lifted = null;
    active = emptyGap();
    if (active === undefined) { active = null; stage = 'look'; say(missed ? TEXT.miss : TEXT.look); } else { stage = 'words'; say(TEXT.word); }
    render();
    seeGap();
  }
  // With big text the page is taller than the phone: the gap she is filling is always in sight
  function seeGap() {
    const gap = document.querySelector('.gap.on');
    if (gap && document.documentElement.scrollHeight > innerHeight + 2) gap.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
  }
  async function useWord(b) {
    const me = token, gap = document.querySelector(`.gap[data-gap="${active}"]`);
    busy = true;
    M.sounds.whoosh();
    b.classList.add('on');
    await M.fly(b, gap, { ms: 300, lift: 20, scale: .8 });
    if (me !== token) return;
    busy = false;
    job.picks[active] = +b.dataset.word;
    M.sounds.clink();
    const was = active;
    toWords();
    const now = document.querySelector(`.gap[data-gap="${was}"]`);
    if (now) now.classList.add('stitch');
  }

  // ---------- Marking ----------
  function firstWrong() {
    if (!R.accepted(job.sheet, job.order)) return 'order';
    const i = job.order.find((n) => job.sheet.strips[n].gap && job.picks[n] !== 0);
    return i === undefined ? null : 'w' + i;
  }
  async function mark() {
    const me = token, wrong = firstWrong();
    busy = true;
    await closeBook(!wrong);
    if (me !== token) return;
    busy = false;
    if (!wrong) { restored(); return; }
    const { reveal } = await round.wrong(wrong);       // never comes back when the hearts run out (onOut starts another sheet)
    if (me !== token) return;
    missed = true;
    active = null;
    if (!reveal) { stage = 'look'; say(TEXT.miss); render(); window.scrollTo(0, 0); return; }
    shown = wrong;
    stage = 'show';
    if (wrong === 'order') { job.order = job.sheet.orders[0].slice(); say(TEXT.showOrder); } else { job.picks[+wrong.slice(1)] = 0; say(TEXT.showWord); }
    render();
    window.scrollTo(0, 0);
    M.sounds.match();
  }
  async function restored() {
    stars = round.stars();
    const { story, path, which } = job, old = api.book(story.id).fixed;
    api.saveBook(story.id, { fixed: { path, sheet: which, stars: Math.max(stars, (old && old.stars) || 0) } });
    popUp(true);
  }

  // ---------- The closed book: the gust, the closing, the clasp ----------
  function bindHTML(story) {
    return `<div class="bk" style="--c:${story.color}"><div class="bk-back"></div><div class="bk-pages"><i></i><i></i><i></i></div>
      <div class="bk-cover"><div class="bk-out"><span class="b-icon">${story.icon}</span><span class="b-title">${M.t(story.title)}</span></div><div class="bk-in"></div></div>
      <div class="bk-clasp"></div></div>`;
  }
  async function gust(me) {
    const box = $('bind');
    if (M.calm) return;
    box.className = 'bind gust';
    box.innerHTML = bindHTML(job.story) + [18, 34, 52, 70, 84].map((y, i) => `<svg class="wind" style="top:${y}%;--i:${i}" viewBox="0 0 200 40"><path d="M0 24 H130 q26 0 26 -12 t-14 -9 t-6 14"/></svg>`).join('') +
      job.sheet.strips.map((s, i) => `<span class="leafy" style="--i:${i};--x:${[-38, 36, -30, 40][i]}vw;--y:${[-30, -22, 26, 32][i]}vh">${ART.thumb(s)}</span>`).join('');
    box.hidden = false;
    M.sounds.pop();
    box.onclick = () => skip && skip();
    let skip = null;
    const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); skip = () => { clearTimeout(t); skip = null; box.classList.add('fast'); r(); }; });
    await nap(650);
    if (me === token && !box.classList.contains('fast')) { M.sounds.whoosh(); await nap(260); }
    if (me === token && !box.classList.contains('fast')) { M.sounds.whoosh(); M.sounds.giggle(); await nap(1250); }
    box.onclick = null;
    if (me === token) box.hidden = true;
  }
  function land() {                       // the pages come down on the table, one by one
    if (M.calm) return;
    stripEls().forEach((e, i) => e.animate([
      { transform: `translate(${i % 2 ? 60 : -60}vw, -40vh) rotate(${i % 2 ? 60 : -60}deg)`, opacity: 0 },
      { transform: 'translate(0, 6px) rotate(3deg)', opacity: 1, offset: .75 }, { transform: 'none' }], { duration: 520, delay: i * 110, fill: 'backwards', easing: 'ease-out' }));
    M.sounds.flip();
  }
  // Closing always starts the same way; only a finished book stays shut.
  async function closeBook(good) {
    const box = $('bind'), me = token;
    box.className = 'bind closing';
    box.innerHTML = bindHTML(job.story);
    box.hidden = false;
    M.sounds.whoosh();
    await wait(750);
    if (me !== token) return;
    box.classList.add('shake');
    M.sounds.tick();
    await wait(650);
    if (me !== token) return;
    if (!good) {
      box.classList.add('burst');
      M.sounds.boing();
      await wait(550);
      if (me === token) box.hidden = true;
      return;
    }
    box.classList.add('snap', 'r' + round.stars());
    M.sounds.clink();
    M.buzz([20, 40, 60]);
    setTimeout(() => M.sounds.match(), M.calm ? 0 : 260);
    M.confetti(['✨', '⭐', '📖']);
    await wait(1500);
    if (me === token) box.hidden = true;
  }

  // ---------- The pop-up book ----------
  // One scene per strip, in her order. With her recordings of this reading still in memory (and the sound on), the scenes
  // follow her voice: each part of the story plays while its strips move, and a part with no strip gets a scene of its own.
  let pages = [], at = 0, fresh = false, voiced = false, turnTimer = 0, player = null;
  function popUp(isNew) {
    const strips = job.sheet.strips, order = job.order || [0, 1, 2, 3];
    const voice = M.isMuted() ? null : api.voice(job.story.id, job.path);
    fresh = isNew;
    voiced = !!voice;
    if (voiced) {
      pages = job.path.flatMap((node) => {
        const mine = strips.map((s, i) => ({ s, i })).filter(({ s }) => s.node === node), rec = voice[node];
        const list = mine.map(({ s, i }) => ({ place: s.place, pic: s.pic, strip: i }));
        if (!list.length && rec) list.push({ place: R.BOOKS[job.story.id][node].place, pic: scenePic(job.story.nodes[node].scene), strip: null });
        list.forEach((pg, k) => { pg.rec = k === 0 ? rec : null; pg.ms = rec ? rec.ms / list.length : 0; });
        return list;
      });
    } else pages = order.map((i) => ({ place: strips[i].place, pic: strips[i].pic, strip: i }));
    stage = 'pop';
    $('repair').dataset.stage = 'pop';
    $('rwin').hidden = true;
    api.show('repair');
    $('r-body').innerHTML = `<div class="theatre" id="theatre"><div class="tilt"><div class="board"></div></div></div><p class="cap" id="cap"></p>`;
    $('r-foot').innerHTML = `<span class="r-dots" id="r-dots"></span><button class="r-go" id="pop-next">➡️</button>`;
    window.scrollTo(0, 0);
    at = -1;
    nextPage();
  }
  // The pictures over a page of the story ('🥛🦜🧀'), as actors
  const scenePic = (text) => (text.match(/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu) || ['📖']).slice(0, 3).map((e, k) => e + ['hop', 'sway', 'shake'][k]).join(' ');
  function sceneHTML(pg) {
    const l = ART.layers(pg.place);
    return `<div class="floor" style="--ground:${ART.GROUND[pg.place]}"></div><div class="leaf"><div class="leaf-in">${l.back}</div><div class="leaf-rev"></div></div>
      <div class="lay mid">${l.mid}</div><div class="lay cast">${ART.actors(pg.pic).map((a, i) => `<span class="act mv-${a.move || 'none'}" style="--i:${i}">${ART.actorHTML(a)}</span>`).join('')}</div>
      <div class="lay front">${l.front}</div>`;
  }
  function nextPage() {
    clearTimeout(turnTimer);
    const me = token;
    at++;
    if (at >= pages.length) { stopVoice(); finish(); return; }
    const pg = pages[at], tilt = document.querySelector('.tilt'), old = tilt.querySelector('.sc:not(.out)');
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), M.calm ? 0 : 620); }
    const sc = document.createElement('div');
    sc.className = 'sc' + (old ? ' next' : ' first');
    sc.innerHTML = sceneHTML(pg);
    tilt.appendChild(sc);
    M.sounds.flip();
    if (!voiced) setTimeout(() => { if (me === token && stage === 'pop') M.sounds.boing(); }, M.calm ? 0 : 380);
    renderPage();
    if (!voiced) return;
    if (pg.rec) {
      stopVoice();
      const p = player = new Audio(pg.rec.url);
      const last = pages.findIndex((x, i) => i > at && x.rec);
      // the end of this part: on to the next part (its strips may still be waiting for their turn)
      p.onended = () => { if (player !== p || me !== token) return; const to = last < 0 ? pages.length : last; if (to > at + 1) at = to - 1; player = null; nextPage(); };
      p.play().catch(() => { voiced = false; renderPage(); });   // the phone would not play it: her finger turns the pages
    }
    const more = pages[at + 1];
    if (more && !more.rec && more.ms) turnTimer = setTimeout(() => { if (me === token && voiced) nextPage(); }, pg.ms);
  }
  function renderPage() {
    const pg = pages[at];
    if (!pg || !$('cap')) return;
    $('cap').innerHTML = (voiced ? `<span class="my-voice">🎙️ ${M.t(TEXT.voice)} <i></i><i></i><i></i><i></i></span>` : '') + (pg.strip == null ? '' : `<span>${sentence(pg.strip, true)}</span>`);
    $('r-dots').innerHTML = pages.map((_, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('');
    $('pop-next').setAttribute('aria-label', M.t(TEXT.next));
  }
  function stopVoice() { clearTimeout(turnTimer); if (player) { const p = player; player = null; p.pause(); } }
  window.addEventListener('mellis-mute', () => { if (M.isMuted() && player) { stopVoice(); voiced = false; renderPage(); } });
  // A finger looks around the book
  let look = null;
  $('r-body').addEventListener('pointerdown', (e) => { if (stage === 'pop' && e.target.closest('.theatre')) look = { x: e.clientX }; });
  window.addEventListener('pointermove', (e) => {
    const t = look && document.querySelector('.tilt');
    if (!t) return;
    t.classList.add('held');
    t.style.setProperty('--ry', `${Math.max(-28, Math.min(28, (e.clientX - look.x) * .25))}deg`);
  });
  window.addEventListener('pointerup', () => { const t = look && document.querySelector('.tilt'); look = null; if (t) { t.classList.remove('held'); t.style.removeProperty('--ry'); } });
  // …and a tap on a character makes it jump
  $('r-body').addEventListener('click', (e) => { const a = stage === 'pop' && e.target.closest('.act'); if (!a) return; M.sounds.giggle(); a.classList.remove('hey'); void a.offsetWidth; a.classList.add('hey'); });

  // ---------- The end ----------
  function finish() {
    drawWin();
    $('rwin').hidden = false;
    if (fresh) { M.sounds.win(); M.confetti(); fresh = false; }
  }
  function drawWin() {
    const best = api.book(job.story.id).fixed.stars;
    $('rwin-text').textContent = M.t(best === 3 ? TEXT.gold : TEXT.done);
    $('rwin-stars').innerHTML = M.starsHTML(stars || best);
    $('rwin-book').innerHTML = api.bookHTML(job.story);
    $('rwin-again').setAttribute('aria-label', M.t(TEXT.again));
    $('rwin-pop').setAttribute('aria-label', M.t(TEXT.pop));
    $('rwin-shelf').setAttribute('aria-label', M.t(TEXT.shelf));
  }
  $('rwin-again').addEventListener('click', () => { M.sounds.pop(); open(job.story.id); });
  $('rwin-pop').addEventListener('click', () => { M.sounds.pop(); popUp(false); });
  $('rwin-shelf').addEventListener('click', () => { M.sounds.pop(); leave(); api.shelf(job.story.id, true); });

  // A restored book opened from the shelf: straight to its pop-up
  function openPop(id) {
    const { fixed } = api.book(id);
    token++;
    busy = false;
    stars = 0;
    job = { story: storyOf(id), path: fixed.path, which: fixed.sheet, sheet: R.sheet(id, fixed.path, fixed.sheet) };
    popUp(false);
  }
  function leave() { token++; busy = false; drag = null; stopVoice(); $('bind').hidden = true; $('rwin').hidden = true; }

  return { open, openPop, leave, render() { if (!job) return; render(); if (!$('rwin').hidden) drawWin(); } };
};
