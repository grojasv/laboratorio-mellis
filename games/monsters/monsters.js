// L'escola dels monstres: the page. Words, levels and orders are in monsters-data.js (MonsterSchool), drawings and acts in
// monsters-art.js (MonsterArt). Saved: mellis.monsters.album (her monsters, newest first), .waiting (the ones that did not fit),
// .words and .weak (what she knows, see monsters-data.js) and .best ({ level: stars }, also "she has played this level").
(function () {
  const M = window.Mellis, S = window.MonsterSchool, A = window.MonsterArt;
  // The first round (?go=1): one pupil, all alone, and then a friend for it. Everything to choose is on one panel, with no tabs. Both
  // stay in her school; the words she knows and her stars are left as they were.
  const go = new URLSearchParams(location.search).get('go') === '1';
  const ROUND = go ? 2 : 5;   // monsters per round
  const LISTEN = 6;           // the level with no written order
  const KEY = { album: 'mellis.monsters.album', waiting: 'mellis.monsters.waiting', words: 'mellis.monsters.words', weak: 'mellis.monsters.weak', best: 'mellis.monsters.best' };

  const TEXT = {
    title: { ca: "L'escola dels monstres", es: 'La escuela de los monstruos', en: 'Monster School' },
    ask: { ca: 'Què aprenen avui?', es: '¿Qué aprenden hoy?', en: 'What are they learning today?' },
    listen: { ca: 'Escolta bé!', es: '¡Escucha bien!', en: 'Listen carefully!' },
    lamp: { ca: 'Toca la paraula que no entens!', es: '¡Toca la palabra que no entiendas!', en: "Tap the word you don't know!" },
    win: { ca: 'La foto de la classe!', es: '¡La foto de la clase!', en: 'The class photo!' },
    album: { ca: 'Els meus monstres', es: 'Mis monstruos', en: 'My monsters' },
    empty: { ca: 'Encara no hi ha cap monstre. Fes el primer!', es: 'Todavía no hay monstruos. ¡Haz el primero!', en: 'No monsters yet. Make the first one!' },
    full: { ca: "L'escola és plena! Tria un monstre i digues-li adeu per fer lloc.", es: '¡La escuela está llena! Elige un monstruo y dile adiós para hacer sitio.', en: 'The school is full! Pick a monster and say goodbye to make room.' },
    door: { ca: "L'escola és plena: els nous esperen a la porta. Toca aquí per fer-los lloc!", es: 'La escuela está llena: los nuevos esperan en la puerta. ¡Toca aquí para hacerles sitio!', en: 'The school is full: the new ones are waiting at the door. Tap here to make room!' },
    bye: { ca: "Segur? Se'n va i no torna. Toca 👋 una altra vegada.", es: '¿Seguro? Se va y no vuelve. Toca 👋 otra vez.', en: 'Sure? It\'ll leave for good. Tap 👋 again.' },
    byeName: { ca: 'Digues adeu', es: 'Di adiós', en: 'Say goodbye' },
    next: { ca: 'Endavant', es: 'Adelante', en: 'Next' },
    slow: { ca: 'Més a poc a poc', es: 'Más despacio', en: 'Slower' },
    snap: { ca: 'Fes la foto', es: 'Haz la foto', en: 'Take the photo' },
    noVoice: { ca: 'Per escoltar fa falta so en anglès! 🔊', es: '¡Para escuchar hace falta sonido en inglés! 🔊', en: 'You need English sound to listen! 🔊' },
  };
  // The levels as she sees them: what each one adds, on a monster that shows it, and its words in English
  const B = { eyes: 2, arms: 2, size: 'normal' };
  const CARDS = [
    { name: { ca: 'El cos', es: 'El cuerpo', en: 'The body' }, sub: 'eyes · horns', color: '#e8590c', who: { ...B, color: 'green', eyes: 3, top: 'horns', mouth: 'smile' } },
    { name: { ca: 'La roba', es: 'La ropa', en: 'Clothes' }, sub: 'boots · scarf', color: '#8a4fd3', who: { ...B, color: 'yellow', pattern: 'spots', pcolor: 'orange', wear: ['scarf', 'boots'] } },
    { name: { ca: 'Com se sent?', es: '¿Cómo se siente?', en: 'How does it feel?' }, sub: 'sad · NO hat', color: '#2b7fd4', who: { ...B, color: 'pink', feel: 'sad' } },
    { name: { ca: 'Què pot fer?', es: '¿Qué puede hacer?', en: 'What can it do?' }, sub: "can · can't", color: '#24845a', who: { ...B, color: 'orange', top: 'ears' }, act: 'climb' },
    { name: { ca: 'Què li agrada?', es: '¿Qué le gusta?', en: 'What does it like?' }, sub: 'likes · yuck!', color: '#d43f73', who: { ...B, color: 'blue', mouth: 'tongue' }, eat: 'cake' },
    { name: { ca: 'Només escoltar', es: 'Solo escuchar', en: 'Only listening' }, sub: '👂 everything', color: '#c92a2a', who: { ...B, color: 'purple', eyes: 1, top: 'ears', back: 'wings' }, ear: true },
  ];

  // Doctora Bombolles: short lines, never about what is wrong (no hints)
  const DR = {
    // the first time she plays a level: what is new in it
    how: {
      1: { ca: 'Llegeix, escolta i fes el monstre!', es: '¡Lee, escucha y construye el monstruo!', en: 'Read, listen and make the monster!' },
      2: { ca: "Avui també l'has de vestir!", es: '¡Hoy también lo tienes que vestir!', en: 'Today you have to dress it too!' },
      3: { ca: 'Si diu NO, ho has de llevar!', es: '¡Si dice NO, lo tienes que quitar!', en: 'If it says NO, take it off!' },
      4: { ca: 'Tria què pot fer i què no pot fer!', es: '¡Elige qué puede hacer y qué no puede hacer!', en: "Choose what it can do and what it can't do!" },
      5: { ca: 'Tria què li agrada i què no li agrada!', es: '¡Elige qué le gusta y qué no le gusta!', en: "Choose what it likes and what it doesn't like!" },
      6: { ca: 'Ara, només amb les orelles!', es: '¡Ahora, solo con las orejas!', en: 'Now, with your ears only!' },
    },
    hello: [
      { ca: 'Mwahaha! Un alumne nou!', es: '¡Muajajaja! ¡Un alumno nuevo!', en: 'Mwahaha! A new pupil!' },
      { ca: 'Ring, ring! Comença la classe!', es: '¡Ring, ring! ¡Empieza la clase!', en: 'Ring, ring! Time for class!' },
      { ca: 'Som-hi, ajudanta!', es: '¡Vamos, ayudante!', en: "Let's go, helper!" },
      { ca: 'Bombolles i llamps!', es: '¡Burbujas y rayos!', en: 'Bubbles and lightning!' },
    ],
    alive: {
      wings: { ca: 'Quines ales més elegants!', es: '¡Qué alas más elegantes!', en: 'What elegant wings!' },
      tail: { ca: 'Quina cua més bonica!', es: '¡Qué cola más bonita!', en: 'What a lovely tail!' },
      teeth: { ca: 'Alerta, que mossega!', es: '¡Cuidado, que muerde!', en: 'Careful, it bites!' },
      tongue: { ca: 'Puaj, quina llepada!', es: '¡Puaj, qué lametón!', en: 'Yuck, what a lick!' },
      arms6: { ca: 'Sis braços per fer pessigolles!', es: '¡Seis brazos para hacer cosquillas!', en: 'Six arms for tickling!' },
      wear: { ca: 'Que mudat que va!', es: '¡Qué elegante va!', en: 'What smart clothes!' },
      happy: { ca: 'Quina alegria que du!', es: '¡Qué alegría lleva!', en: 'It\'s so happy!' },
      sad: { ca: 'Vine, que et faré una abraçada!', es: '¡Ven, que te doy un abrazo!', en: 'Come here, have a hug!' },
      angry: { ca: 'Uf! Treu fum per les orelles!', es: '¡Uf! ¡Echa humo por las orejas!', en: 'Phew! Steam is coming out of its ears!' },
      scared: { ca: 'No tenguis por, petitó!', es: '¡No tengas miedo, chiquitín!', en: "Don't be scared, little one!" },
      can: { ca: 'És el millor de la classe!', es: '¡Es el mejor de la clase!', en: 'Top of the class!' },
      cant: { ca: "No passa res! Ja n'aprendrà!", es: '¡No pasa nada! ¡Ya aprenderá!', en: 'Never mind! It\'ll learn!' },
      likes: { ca: 'Ara vol repetir!', es: '¡Ahora quiere repetir!', en: 'It wants some more!' },
      nolikes: { ca: 'Puaj! Quina cara que ha fet!', es: '¡Puaj! ¡Qué cara ha puesto!', en: 'Yuck! What a face!' },
      any: { ca: 'Està viu! Mwahaha!', es: '¡Está vivo! ¡Muajajaja!', en: "It's alive! Mwahaha!" },
    },
    alone: { ca: 'Està tot sol! Feim-li un amic!', es: '¡Está solito! ¡Vamos a hacerle un amigo!', en: "It's all alone! Let's make it a friend!" },
    friends: { ca: 'Ja són amics!', es: '¡Ya son amigos!', en: 'Now they are friends!' },
    cheese: { ca: 'Patata!', es: '¡Patata!', en: 'Say cheese!' },
    photo: { ca: 'Quina classe més ben feta!', es: '¡Qué clase tan bien hecha!', en: 'What a great class!' },
  };

  // a monster's first word, in its own silly voice: how it feels, or a greeting
  const FIRST = { happy: ['Hooray!'], sad: ['Oh no…'], angry: ['Grrr!'], scared: ['Eek!'], any: ['Hello!', 'Hi!', 'Wow!'] };
  const WAKE = 2700;
  // What a monster with nothing of its own to show does in the photo
  const POSES = [['can', 'hop'], ['can', 'dance'], ['can', 'read'], ['likes', 'apples'], ['can', 'catch'], ['likes', 'cake'], ['feel', 'happy']];

  const $ = (id) => document.getElementById(id);
  const { pick } = M;
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // ---------- What she has made and what she knows ----------
  const list = (key) => { const v = M.store.get(key, []); return Array.isArray(v) ? v.filter((m) => m && m.s) : []; };
  const book = (key) => { const v = M.store.get(key, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  const album = () => list(KEY.album);
  let know = { words: book(KEY.words), weak: book(KEY.weak) };
  // Monsters that did not fit (300 already, or no space left on the phone) wait at the door; nothing she made is ever pushed out.
  let door = list(KEY.waiting);
  function keep(entry) {
    const next = S.add(album(), entry);
    if (next && !door.length && M.store.set(KEY.album, next)) return;
    door.unshift(entry);
    M.store.set(KEY.waiting, door);
  }
  function letIn() {                                        // somebody left: the ones at the door go in, the oldest first
    while (door.length) {
      const next = S.add(album(), door[door.length - 1]);
      if (!next || !M.store.set(KEY.album, next)) break;
      door.pop();
    }
    M.store.set(KEY.waiting, door);
  }
  const full = () => door.length > 0;
  function learnt(next) { if (go) return; know = next; M.store.set(KEY.words, know.words); M.store.set(KEY.weak, know.weak); }

  // ---------- Text ----------
  const helpLang = () => (M.lang === 'en' ? 'ca' : M.lang);
  let level = 1, order = null, built = {}, made = [], busy = false, tab = 'color', drTimer = 0;
  let flagged = new Set(), badWords = new Set();   // shown as wrong after the 2nd miss
  let helped = new Set();                          // words she missed or asked about in this order
  let written = false;                             // the listening level shows its order when it is over (or after the 2nd miss)
  let lamp = false, showing = 0;
  let pal = null, finger = '', tried = '';         // the first round: the pupil waiting for a friend; what the finger shows ('pick', 'alive'); the last monster ⚡ said no to
  const silent = () => M.isMuted() || !M.canSpeak('en');

  function renderOrder() {
    if (!order) return;
    $('order').classList.toggle('ears', level === LISTEN && !written);
    if (level === LISTEN && !written) {
      $('order-en').innerHTML = silent() ? `<span class="listen">👂 ${M.t(TEXT.noVoice)}</span>` : `<span class="calling" role="img" aria-label="${M.t(TEXT.listen)}">${A.megaphone()}</span>`;
      return;
    }
    let i = 0;
    $('order-en').innerHTML = S.sentences(order).map((x) => `<span class="line" data-kind="${x.kind}">` + x.tokens.map((t, j) => {
      if (typeof t === 'string') return j && typeof x.tokens[j - 1] !== 'string' ? t.replace(/^[.,!]/, '') : t;
      const stop = (/^[.,!]/.exec(x.tokens[j + 1] || '') || [''])[0];     // never alone at the start of a line
      // a colour she does not know yet wears its colour; one she has built right three times is a word like the rest
      const dye = t.hex && (go || !S.knows(know, t.key)) ? ` style="background:${t.hex}"` : '';
      const cls = [t.small && `s-${t.small}`, dye && 'dye', badWords.has(t.key) && 'wrong'].filter(Boolean).join(' ');
      const w = `<button class="w ${cls}" data-i="${i++}" data-key="${t.key}"${dye}>${t.en}</button>`;
      return stop ? `<span class="nb">${w}${stop}</span>` : w;
    }).join('') + '</span>').join(' ');
  }
  function renderLevels() {
    const best = book(KEY.best);
    $('level-buttons').innerHTML = CARDS.map((c, i) => {
      const n = i + 1, extra = c.act ? A.icon('can', c.act) : c.eat ? A.icon('food', c.eat) : c.ear ? '👂' : '';
      return `<button class="level" data-level="${n}" style="background:${c.color}"><span class="lv-pic">${A.svg(c.who)}${extra ? `<i>${extra}</i>` : ''}</span>` +
        `<span class="lv-txt"><span class="level-name">${M.t(c.name)}</span><span class="level-sub" lang="en">${c.sub}</span></span>` +
        `<b class="lv-n">${n}</b>${best[n] ? `<span class="lv-stars" aria-label="${best[n]} / 3">${'⭐'.repeat(best[n])}</span>` : ''}</button>`;
    }).join('');
    M.world.shadow($('for-prize'), 'monsters');
    const all = album();
    $('school-art').innerHTML = A.school(all.slice(0, 4).map((m) => m.s), { night: halloween() });
    $('count').hidden = !all.length;
    $('count').textContent = `👾 ${all.length + door.length}`;
  }
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
    $('ask').textContent = M.t(TEXT.ask);
    $('win-text').textContent = M.t($('win').dataset.stage === 'pose' ? DR.cheese : TEXT.win);
    $('win-note').textContent = M.t(TEXT.door);
    $('album-title').textContent = M.t(TEXT.album);
    $('album-full').textContent = M.t(TEXT.full);
    $('pupil-ask').textContent = M.t(TEXT.bye);
    $('pupil-bye').setAttribute('aria-label', M.t(TEXT.byeName));
    $('skip').setAttribute('aria-label', M.t(TEXT.next));
    $('slow').setAttribute('aria-label', M.t(TEXT.slow));
    $('snap').setAttribute('aria-label', M.t(TEXT.snap));
    hush();
    renderLevels();
    renderOrder();
    if (order) renderTabs();
    if (finger === 'pick') welcome();
  }

  // The school looks the same all year; the last week of October (the kit's Halloween) it dresses up.
  const halloween = () => document.documentElement.dataset.season === 'halloween';
  function dress() {
    document.body.classList.toggle('halloween', halloween());
    M.music.play(halloween() ? 'spooky' : 'potion');
    renderLevels();
  }

  M.mountControls($('controls'));
  M.onLang(renderText);
  $('controls').addEventListener('click', (e) => { if (e.target.closest('.mute')) renderOrder(); });
  $('mascots-levels').innerHTML = M.mascotsSVG('wave');
  $('dr-face').innerHTML = A.dr();
  $('win-dr').innerHTML = A.dr();
  M.music.button($('music'));
  M.music.button($('music-levels'));
  letIn();
  renderText();
  dress();
  new MutationObserver(dress).observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });

  // ---------- Game ----------
  // The Mellis rule: 3 hearts, the sound + pause on mistakes, 0 hearts = new round
  const round = M.round({ heartsEl: $('hearts'), onOut: () => start(level) });
  let calling = 0;                                          // the order being read: any other line stops it (and its slow repeat)
  // Always with a rate, so always the phone's voice: the orders are put together at run time, and one voice says the whole game
  const utter = (text, opts) => new Promise((done) => M.speak(text, 'en', { rate: 0.85, ...opts, onend: done }));
  function endCall() { calling++; $('order').classList.remove('talking'); }
  const say = (text, rate) => { endCall(); return utter(text, rate && { rate }); };
  async function sayOrder(slow) {
    endCall();
    const mine = calling, on = () => mine === calling;
    $('order').classList.add('talking');
    // 🐢: sentence by sentence, with time to look for each part
    for (const line of slow ? S.sentences(order).map((x) => S.plain(x.tokens)) : [S.textOf(order)]) {
      await utter(line, { rate: slow ? 0.5 : level === LISTEN ? 0.75 : 0.85 });
      if (slow && on()) await wait(500);
      if (!on()) return;
    }
    endCall();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Everything she reads from the doctor (and what a word means) goes in one bubble above the order: over no word and no monster.
  function bubble(html, ms) {
    const el = $('dr-say');
    el.innerHTML = html;
    el.hidden = false;
    replay(el, 'in');
    clearTimeout(drTimer);
    if (ms) drTimer = setTimeout(hush, ms);
  }
  function hush() {
    clearTimeout(drTimer);
    $('dr-say').hidden = true;
    document.querySelectorAll('#order-en .asked').forEach((w) => w.classList.remove('asked'));
  }
  function drSay(text, aloud) {
    hush();
    bubble(text, aloud ? 0 : 2000);
    replay($('dr'), 'talk');
    if (!aloud) return Promise.resolve();
    endCall();
    return new Promise((done) => M.speak(M.spoken(text), M.lang, { onend: () => { clearTimeout(drTimer); drTimer = setTimeout(hush, 1200); done(); } }));
  }

  function start(lvl) {
    level = lvl;
    round.start();
    made = []; pal = null;                                   // `order` stays: after 0 hearts the first one must not be the one she missed
    document.body.classList.add('lab');
    $('levels').hidden = true;
    $('win').hidden = true;
    $('play').hidden = false;
    $('play').dataset.level = level;
    $('hint').hidden = go || level === LISTEN;
    $('slow').hidden = level !== LISTEN;
    $('progress').innerHTML = `<span>${halloween() ? '🎃' : '🎒'}</span>`.repeat(ROUND);
    scrollTo(0, 0);
    next(true);
  }

  const told = new Set();
  function next(first) {
    showing++;
    order = go ? S.firstOrder(made.length, order) : S.newOrder(level, made.length, { prev: order, weak: know.weak });
    built = S.clone(order.start);
    busy = false; written = false; tried = '';
    finger = go && first ? 'pick' : '';
    tab = 'color';
    flagged = new Set(); badWords = new Set(); helped = new Set();
    setLamp(false);
    $('skip').hidden = true;
    $('play').classList.remove('live');
    renderOrder();
    $('pal').innerHTML = pal ? A.svg({ ...pal, feel: 'sad' }) : '';
    drawMonster('arrive');
    renderTabs();
    M.sounds.giggle();
    const mine = showing, still = () => mine === showing;
    if (go) {
      if (first) welcome(); else setTimeout(() => { if (still() && !busy) sayOrder(); }, 300);
    } else if (first && !book(KEY.best)[level] && !told.has(level)) {        // a level she has never finished: what is new in it, once
      told.add(level);
      drSay(M.t(DR.how[level]), true).then(() => { if (still() && !busy) sayOrder(); });
    } else {
      drSay(M.t(pick(DR.hello)));
      setTimeout(() => { if (still() && !busy) sayOrder(); }, 300);
    }
  }

  // The first line of all stays up until she touches something; the order is read after it, unless she has begun
  function welcome() {
    drSay(M.t(DR.how[1]), true).then(() => { if (finger === 'pick') { clearTimeout(drTimer); sayOrder(); } });
  }

  // Its place on the stage: as big as what it is about to do allows, inside the free part of the stage (--free-r, --free-b: the ⚡)
  let doing = [];
  function frame(acts) {
    doing = acts;
    const st = $('stage'), css = getComputedStyle(st), wide = st.clientWidth, live = $('play').classList.contains('live');
    const L = !pal ? 0 : live ? wide * 0.42 : wide * 0.25;    // the friend's side
    const W = wide - L - parseFloat(css.getPropertyValue('--free-r')), H = st.clientHeight - parseFloat(css.getPropertyValue('--free-b'));
    let { x0, x1, head } = acts.length ? A.view(acts) : order && order.tray && Object.keys(order.tray).length ? { x0: -28, x1: 228, head: 0 } : { x0: -6, x1: 206, head: 0 };
    if (pal && live) { x0 = -26; x1 = 224; }                  // side by side: what they throw about may cross
    const u = Math.max(0.2, Math.min(W / (x1 - x0), H / (250 + head)));
    Object.assign($('monster').style, { width: `${200 * u}px`, height: `${250 * u}px`, left: `${L + (W - (x1 - x0) * u) / 2 - x0 * u}px` });
    if (!pal) return;
    const v = live ? u : L / 200;                             // the same size as the other when they play together
    Object.assign($('pal').style, { width: `${200 * v}px`, height: `${250 * v}px`, left: `${live ? (W - 200 * v) / 2 : 0}px` });
  }
  new ResizeObserver(() => { if (order) frame(doing); }).observe($('stage'));

  function drawMonster(anim) {
    const el = $('monster');
    A.stop(el);
    frame([]);
    el.innerHTML = A.svg(built, { think: true, asleep: true });
    el.classList.remove('arrive', 'pop', 'nope');
    if (anim) replay(el, anim);
  }
  // One act on the stage, then the monster as it stands
  function demo(kind, id) {
    frame([[kind, id]]);
    A.perform($('monster'), built, kind, id, { ms: 2200, asleep: true }).then((whole) => { if (whole && !busy) drawMonster(); });
    actSound(kind, id);
  }
  const SOUND = { hop: 'boing', climb: 'whoosh', dance: 'giggle', catch: 'pop', football: 'pop', bike: 'clink', draw: 'flip', read: 'flip', write: 'flip', fly: 'whoosh' };
  function actSound(kind, id) {
    const s = M.sounds;
    if (kind === 'can') s[SOUND[id]]();
    else if (kind === 'cant') setTimeout(s.raspberry, 700);
    else if (kind === 'likes') s.pop();
    else if (kind === 'nolikes') setTimeout(s.raspberry, 500);
    else if (kind === 'feel') ({ happy: s.giggle, sad: s.miss, angry: s.raspberry, scared: s.boing })[id]();
    else s.flip();
  }

  // ---------- Part tabs + options ----------
  const NONE = '✖️';
  const CROP = { eyes: '48 52 104 72', top: '4 -34 192 150', mouth: '62 118 76 50', pattern: '30 30 140 180', size: '-10 -40 220 260', feel: '28 44 144 118' };
  const WEAR = { tshirt: '16 122 168 84', trousers: '16 134 168 84', dress: '0 118 200 100', scarf: '16 112 168 84', gloves: '-4 108 208 104', boots: '16 150 168 84' };   // each piece close up
  function optionFace(part, o) {
    if (part === 'eyes' && !go) return String(o.id);
    if (part === 'can') return A.icon('can', o.id);
    const grey = { ...S.DEFAULTS };
    const s = part === 'pattern' ? { pattern: o.id, color: 'green', pcolor: 'purple' } : part === 'feel' ? { ...grey, eyes: 2, color: 'yellow', feel: o.id }
      : part === 'wear' ? { ...grey, wear: [o.id] } : { [part]: o.id };
    return A.svg(s, { box: (part === 'wear' && WEAR[o.id]) || CROP[part] || '-10 -30 220 250' });
  }
  const isSet = (p) => (p === 'wear' ? !!(built.wear || []).length : p === 'can' ? !!(built.can || built.cant) : p === 'food' ? !!(built.likes || built.nolikes)
    : built[p] !== undefined && built[p] !== S.DEFAULTS[p]);

  function renderTabs() {
    $('tabs').innerHTML = order.tabs.map((p) =>
      `<button class="tab${p === tab ? ' on' : ''}${isSet(p) ? ' set' : ''}${flagged.has(p) ? ' wrong' : ''}" data-tab="${p}" aria-label="${M.t(S.TAB_INFO[p].name)}">${S.TAB_INFO[p].icon}</button>`).join('');
    renderPanel();
  }
  function optButton(part, o, on, cls = '') {
    const swatch = part === 'color' || part === 'pcolor';
    const face = o.id === 'none' ? NONE : swatch ? '' : optionFace(part, o);
    return `<button class="opt${swatch ? ' swatch' : ''}${on ? ' on' : ''}${cls}" data-part="${part}" data-id="${o.id}" aria-label="${o.en || o.id}" aria-pressed="${!!on}" ${swatch ? `style="background:${o.hex}"` : ''}>${face}</button>`;
  }
  // Two rows of the same chips: what it can (or likes), and what it can't (or doesn't like). One of each at most.
  function chipRows(kind, yes, no) {
    return [yes, no].map((field) => `<div class="row ${field === yes ? 'yes' : 'no'}"><b class="row-t" lang="en">${S.SMALL[field].en}</b>` +
      order.tray[kind].map((id) => `<button class="opt chip${built[field] === id ? ' on' : ''}" data-part="${field}" data-id="${id}" aria-label="${S.SMALL[field].en} ${S.find(kind, id).en}" aria-pressed="${built[field] === id}">${A.icon(kind, id)}</button>`).join('') + '</div>').join('');
  }
  // The first round: a row for each word, and in the first one of all the next row comes when she has used the one before
  const chosen = (p) => built[p] !== undefined, ready = () => Object.keys(order.rows).every(chosen);
  function pickRows() {
    const parts = Object.keys(order.rows);
    return parts.map((p, i) => `<div class="row pick${flagged.has(p) ? ' wrong' : ''}${!made.length && i && !chosen(parts[i - 1]) ? ' later' : ''}"><b class="row-i" aria-hidden="true">${S.TAB_INFO[p].icon}</b>` +
      order.rows[p].map((id) => optButton(p, S.find(p, id), built[p] === id, finger === 'pick' && id === order.need[p] && !i ? ' first-touch' : '')).join('') + '</div>').join('');
  }
  function renderPanel() {
    let html;
    if (go) {
      html = pickRows();
      $('alive').disabled = busy || tried === JSON.stringify(built) || !ready();   // a whole monster, and never the same wrong one twice
      $('alive').classList.toggle('first-touch', finger === 'alive' && ready());
    } else if (tab === 'can') html = chipRows('can', 'can', 'cant');
    else if (tab === 'food') html = chipRows('food', 'likes', 'nolikes');
    else {
      const items = (S.NONE.includes(tab) ? [{ id: 'none' }] : []).concat(S.LISTS[tab]);
      const on = (o) => (tab === 'wear' ? (built.wear || []).includes(o.id) : o.id === 'none' ? built[tab] === undefined : built[tab] === o.id);
      html = `<div class="opts${tab === 'wear' ? ' grid' : tab === 'color' ? ' pots' : tab === 'pattern' && built.pattern ? '' : ' one'}">${items.map((o) => optButton(tab, o, on(o))).join('')}</div>`;
      if (tab === 'pattern' && built.pattern) html += `<div class="opts">${S.COLORS.map((c) => optButton('pcolor', c, built.pcolor === c.id)).join('')}</div>`;
    }
    $('panel').innerHTML = html;
  }

  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    M.sounds.flip();
    tab = b.dataset.tab;
    renderTabs();
  });

  $('panel').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || busy || (go && badWords.size)) return;         // a mended monster only has to wake up
    const part = b.dataset.part, raw = b.dataset.id, id = /^\d+$/.test(raw) ? +raw : raw;
    flagged.delete(go ? part : tab);
    if (go) { hush(); if (finger === 'pick') finger = 'alive'; }
    let act = null;
    if (part === 'wear') {
      const on = built.wear || [], worn = on.includes(id);
      const now = worn ? on.filter((x) => x !== id) : on.filter((x) => !(S.CLASH[id] || []).includes(x)).concat(id);
      if (now.length) built.wear = now; else delete built.wear;
      say(S.find('wear', id).en);
    } else if (['can', 'cant', 'likes', 'nolikes'].includes(part)) {
      const other = { can: 'cant', cant: 'can', likes: 'nolikes', nolikes: 'likes' }[part];
      if (built[part] === id && !go) delete built[part];
      else {
        built[part] = id;
        if (built[other] === id) delete built[other];
        act = [part, id];
        say(S.say(part, id));
      }
    } else if (id === 'none') {
      delete built[part];
      if (part === 'pattern') delete built.pcolor;
    } else {
      built[part] = id;
      const word = S.find(part === 'pcolor' ? 'color' : part, id).en;
      if (part === 'feel') act = ['feel', id];
      if (word) say(word);
    }
    M.sounds.pop();
    if (act) demo(...act); else drawMonster('pop');
    renderTabs();
  });

  // ---------- The order: tap a word to hear it; 💡 and a word: what it means ----------
  function setLamp(on) {
    lamp = on;
    $('hint').classList.toggle('on', on);
    $('hint').setAttribute('aria-pressed', String(on));
    $('order').classList.toggle('ask', on);
  }
  $('hint').addEventListener('click', () => {
    if (busy) return;
    M.sounds.pop();
    setLamp(!lamp);
    if (lamp) drSay(M.t(TEXT.lamp));
  });
  // A finger is wider than a word: the nearest one counts
  function wordAt(e) {
    const hit = e.target.closest('.w');
    if (hit) return hit;
    let best = null, near = 22;
    document.querySelectorAll('#order-en .w').forEach((w) => [...w.getClientRects()].forEach((r) => {
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (d < near) { near = d; best = w; }
    }));
    return best;
  }
  $('order-en').addEventListener('click', (e) => {
    const w = wordAt(e);
    if (!w || busy) return;
    const key = w.dataset.key, i = w.dataset.i, [kind, id] = key.split(':');
    say(kind === 'small' && id === 'no' ? 'no' : w.textContent, 0.75);
    if (!lamp) { M.sounds.pop(); hush(); replay(w, 'hit'); return; }
    M.sounds.flip();
    setLamp(false);
    helped.add(key);
    learnt({ words: know.words, weak: S.missed(know.weak, key) });      // it comes back in later orders
    renderOrder();
    showMeaning($('order-en').querySelector(`.w[data-i="${i}"]`), kind === 'small' ? S.SMALL[id] : S.wordOf(key));
  });
  function showMeaning(w, word) {
    hush();
    replay(w, 'hit');
    w.classList.add('asked');                                // it stays marked while its meaning is up
    bubble(`<span class="meaning"><span lang="en">${w.textContent}</span> = <b>${word[helpLang()]}</b></span>`, 5000);
  }
  $('dr-say').addEventListener('click', hush);
  $('say').addEventListener('click', () => { if (!busy) { M.sounds.pop(); sayOrder(); } });
  $('slow').addEventListener('click', () => { if (!busy) { M.sounds.pop(); sayOrder(true); } });

  // ---------- It's alive! ----------
  $('alive').addEventListener('click', () => {
    if (busy) return;
    setLamp(false);
    hush();
    const wrong = S.wrongWords(order, built);
    if (!wrong.length) { live(); return; }
    drawMonster('nope');
    busy = true;
    if (go) { tried = JSON.stringify(built); finger = ''; renderTabs(); }
    let weak = know.weak;
    wrong.forEach((w) => { helped.add(w.key); weak = S.missed(weak, w.key); });
    learnt({ words: know.words, weak });
    round.wrong('monster' + made.length).then(({ reveal }) => {
      busy = false;
      if (go) { if (reveal) mend(wrong); else sayOrder(); return; }
      if (!reveal) return;
      // 2nd miss on this monster: now show which parts are wrong, and their words
      flagged = new Set(wrong.map((w) => w.tab));
      badWords = new Set(wrong.map((w) => w.key));
      if (!flagged.has(tab)) tab = wrong[0].tab;
      written = true;
      renderOrder();
      renderTabs();
    });
  });

  // The first round, 2nd miss: the wrong parts change before her eyes, each with its word, and waking it up is still hers
  async function mend(wrong) {
    busy = true;
    for (const { field, key } of wrong) {
      built[field] = order.need[field];
      badWords.add(key);
      renderOrder();
      renderTabs();
      M.sounds.pop();
      drawMonster('pop');
      await Promise.all([say(S.wordOf(key).en), wait(900)]);
    }
    busy = false; finger = 'alive';
    renderTabs();
  }

  // What this order asked for, acted out: [act, id, the English that goes with it, whose sentence it is]
  function acts({ need }) {
    const out = [];
    if (need.wear) out.push(['wear', need.wear, S.say('wear', need.wear), 'wear']);
    if (need.feel) out.push(['feel', need.feel, S.say('feel', need.feel), 'feel']);
    [['can', 'can'], ['cant', 'can'], ['likes', 'likes'], ['nolikes', 'likes']].forEach(([f, kind]) => { if (need[f]) out.push([f, need[f], S.say(f, need[f]), kind]); });
    return out;
  }
  function comment(s, need) {
    const n = need || s, last = ['nolikes', 'likes', 'cant', 'can', 'wear'].find((k) => n[k]);
    if (n.feel) return DR.alive[n.feel];
    if (last) return DR.alive[last];
    const keys = [s.back, s.mouth, s.arms === 6 && 'arms6'].filter((k) => DR.alive[k]);
    return DR.alive[keys.length ? pick(keys) : 'any'];
  }

  // The machines spark: a rising buzz, then a bright ping when the eyes open
  function zap() {
    const ac = !M.isMuted() && M.audio();
    if (!ac) return;
    const t0 = ac.currentTime, osc = ac.createOscillator(), vol = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, t0 + 0.3);
    osc.frequency.exponentialRampToValueAtTime(620, t0 + 1.1);
    vol.gain.setValueAtTime(0.0001, t0);
    vol.gain.exponentialRampToValueAtTime(0.06, t0 + 0.4);
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15);
    osc.connect(vol).connect(ac.destination);
    osc.start(t0 + 0.3);
    osc.stop(t0 + 1.2);
  }
  // From where it was to where it is now
  function glide(el, was) {
    const now = el.getBoundingClientRect();
    if (M.calm || !el.animate) return;
    el.animate([{ transformOrigin: '50% 100%', transform: `translate(${was.left + was.width / 2 - now.left - now.width / 2}px, ${was.bottom - now.bottom}px) scale(${was.width / now.width})` }, { transformOrigin: '50% 100%', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .8, .3, 1)' });
  }
  // It wakes: the room goes dark once, the two machines charge it, its eyes pop open and it says its first word
  async function wake(el, list, on) {
    const small = el.getBoundingClientRect(), side = $('pal').getBoundingClientRect(), first = pick(FIRST[built.feel] || FIRST.any);
    $('play').classList.add('live');                         // the parts make room: the whole stage is its own
    frame([['wake'], ...list]);
    $('play').style.setProperty('--wake', `${WAKE}ms`);
    replay($('stage'), 'storm-on');
    const done = A.perform(el, built, 'wake', null, { ms: WAKE, says: first });
    glide(el, small);
    if (pal) glide($('pal'), side);
    zap();
    const voice = (async () => {
      await Promise.all([say("It's alive!"), wait(M.calm ? 0 : WAKE * 0.5)]);
      if (!on()) return;
      M.sounds.match();
      const pitch = { small: 2, big: 0.3 }[built.size] || pick([0.45, 1.8]);
      await utter(first, { pitch, rate: 0.9 });
    })();
    await Promise.all([done, voice]);
    $('stage').classList.remove('storm-on');
  }

  // The first round's little story: the first pupil finds nobody to play with; the second one is its friend, and they do together
  // what the order says it can do
  async function alone(el, on) {
    await A.perform(el, built, 'alive', null, { ms: 1600 });
    if (!on()) return;
    pal = S.clone(built);
    M.sounds.miss();
    await Promise.all([A.perform(el, { ...pal, feel: 'sad' }, 'feel', 'sad', { ms: 2600 }), drSay(M.t(DR.alone), true)]);
  }
  async function together(el, [[kind, id, line]], light, on) {
    M.sounds.giggle();
    await Promise.all([A.perform($('pal'), { ...pal, feel: 'happy' }, 'feel', 'happy', { ms: 1700 }), A.perform(el, built, 'alive', null, { ms: 1700 }), utter('A friend! Hooray!', { pitch: 1.8, rate: 0.9 })]);
    if (!on()) return;
    light(kind);
    actSound(kind, id);
    await Promise.all([A.perform(el, built, kind, id), A.perform($('pal'), pal, kind, id), say(line)]);
    light('');
    for (const [who, s] of [[el, built], [$('pal'), pal]]) who.innerHTML = A.svg({ ...s, feel: 'happy' });
    await Promise.all([drSay(M.t(DR.friends), true), wait(M.calm ? 0 : 1500)]);
  }

  async function live() {
    busy = true; written = true; badWords = new Set();
    learnt(S.learned(know, order, helped));
    const entry = { id: Date.now().toString(36) + made.length, s: S.clone(built) };
    made.push(entry);
    keep(entry);
    const mine = ++showing, on = () => mine === showing, el = $('monster');
    $('progress').children[made.length - 1].classList.add('done');
    $('skip').hidden = go;
    finger = '';
    renderOrder();
    el.classList.remove('arrive', 'pop', 'nope');
    const light = (kind) => document.querySelectorAll('#order-en .line').forEach((l) => l.classList.toggle('now', l.dataset.kind === kind));
    const list = acts(order);
    light('body');
    await wake(el, list, on);
    if (go) {
      if (on()) await (pal ? together(el, list, light, on) : alone(el, on));
      if (on()) goOn();
      return;
    }
    if (!list.length && on()) await A.perform(el, built, 'alive', null, { ms: 1600 });
    for (const [kind, id, line, whose] of list) {
      if (!on()) return;
      light(whose);
      actSound(kind, id);
      await Promise.all([A.perform(el, built, kind, id), say(line)]);
    }
    if (!on()) return;
    light('');
    el.innerHTML = A.svg(built);
    await drSay(M.t(comment(built, order.need)), true);
    await wait(500);
    if (on()) goOn();
  }
  function goOn() {
    showing++;
    A.stop($('monster'));
    A.stop($('pal'));
    $('stage').classList.remove('storm-on');
    endCall();
    M.hush();
    hush();
    if (made.length === ROUND) photo(); else next();
  }
  $('skip').addEventListener('click', () => { M.sounds.pop(); goOn(); });

  // ---------- The class photo ----------
  let poses = [];
  function photo() {
    const stars = round.stars(), best = book(KEY.best), spare = M.shuffle(POSES.slice());
    poses = made.map((m) => {                                // each one its own act, and no two alike while that is possible
      const own = M.shuffle(acts({ need: m.s }).filter(([k]) => k !== 'wear'));
      return own[0] ? [own[0][0], own[0][1]] : spare.pop();
    });
    if (go) poses[0] = poses[1];                             // the two friends, doing the same
    if (stars === 3) {                                       // the crowns, by id: a monster at the door has its own too
      const ids = made.map((m) => m.id), crown = (m) => (ids.includes(m.id) ? { ...m, g: 1 } : m);
      M.store.set(KEY.album, album().map(crown));
      door = door.map(crown);
      M.store.set(KEY.waiting, door);
    }
    if (!go) M.store.set(KEY.best, { ...best, [level]: Math.max(best[level] || 0, stars) });
    M.world.win('monsters', stars);                          // the parcel is hers from now on, whatever she does next
    $('win').dataset.stage = 'pose';
    $('win').dataset.stars = stars;
    $('win-text').textContent = M.t(DR.cheese);
    $('win-stars').innerHTML = '';
    $('parade').className = `photo lively fidget${stars === 3 ? ' three' : ''}`;
    const tag = go ? 'span' : 'button';                      // on her first card 🎁 is the only button
    $('parade').innerHTML = made.map((m, i) => `<${tag} class="mate" data-i="${i}" style="--d:${-i * 0.37}s">${A.svg(m.s)}</${tag}>`).join('') +
      (stars === 3 ? `<${tag} class="mate star-pupil" data-i="gold">${GOLDEN()}</${tag}>` : '');
    $('win-note').hidden = true;
    $('win').hidden = false;
    M.sounds.giggle();
    M.speak(M.spoken(M.t(DR.cheese)), M.lang);
  }
  // ⭐⭐⭐: a golden pupil slips into the picture
  const GOLDEN = () => A.svg({ eyes: 2, arms: 2, size: 'normal', mouth: 'smile', feel: 'happy' }, { gold: true });
  const caught = (i) => A.still(made[i].s, ...poses[i]);
  $('snap').addEventListener('click', () => {
    if ($('win').dataset.stage !== 'pose') return;
    const stars = +$('win').dataset.stars;
    $('win').dataset.stage = 'done';
    M.sounds.clink();
    $('parade').className = `photo taken${stars === 3 ? ' three gold' : ''}`;
    $('parade').querySelectorAll('.mate:not(.star-pupil)').forEach((b) => { b.innerHTML = caught(+b.dataset.i); });
    $('win-text').textContent = M.t(TEXT.win);
    $('win-stars').innerHTML = M.starsHTML(stars);
    M.world.gift($('gift'), 'monsters');
    $('win-note').hidden = go || !full();
    setTimeout(() => {
      if ($('win').hidden) return;
      M.sounds.win();
      M.confetti(halloween() ? ['🎃', '👻', '🦇'] : stars === 3 ? ['👑', '⭐', '🌟'] : ['👾', '⭐', '🎒']);
      M.speak(M.spoken(M.t(DR.photo)), M.lang);
    }, 350);
  });
  // A tap: it says who it is and does something of its own
  function trick(el, s) {
    const mine = acts({ need: s }), [kind, id] = mine.length ? pick(mine) : ['alive', null];
    A.perform(el, s, kind, id).then((whole) => { if (whole) el.innerHTML = A.svg(s, { think: el.id === 'pupil-stage' }); });
    actSound(kind, id);
  }
  $('parade').addEventListener('click', (e) => {
    const b = e.target.closest('.mate');
    if (!b) return;
    if ($('win').dataset.stage === 'pose') { M.sounds.giggle(); return; }
    if (b.dataset.i === 'gold') { M.sounds.match(); replay(b, 'hey'); say('A golden monster! Hooray!'); return; }
    const i = +b.dataset.i, [kind, id] = poses[i], picture = caught(i);  // drawn now: she may be in the next round when the act ends
    A.perform(b, made[i].s, kind, id).then((whole) => { if (whole) b.innerHTML = picture; });
    actSound(kind, id);
    say(S.describe(made[i].s));
  });

  // ---------- Her class ----------
  const PAGE = 30;                                           // drawn as she scrolls: 300 monsters at once are too many for a small phone
  let shown = 0, all = [], open = null, sure = false;
  const more = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) drawMore(); }, { root: $('album'), rootMargin: '400px' });
  function drawMore() {
    const old = $('album-grid').querySelector('.album-more');
    if (old) { more.unobserve(old); old.remove(); }
    $('album-grid').insertAdjacentHTML('beforeend', all.slice(shown, shown + PAGE).map((m, i) =>
      `<button class="album-item${m.g ? ' gold' : ''}" data-i="${shown + i}">${A.svg(m.s)}</button>`).join(''));
    shown = Math.min(all.length, shown + PAGE);
    if (shown < all.length) {
      $('album-grid').insertAdjacentHTML('beforeend', '<i class="album-more"></i>');
      more.observe($('album-grid').querySelector('.album-more'));
    }
  }
  function openAlbum() {
    all = album();
    shown = 0;
    $('album-grid').innerHTML = all.length ? '' : `<p class="album-empty">${M.t(TEXT.empty)}</p>`;
    $('album-full').hidden = !full();
    drawMore();
    $('album').hidden = false;
  }
  $('album-btn').addEventListener('click', () => { M.sounds.pop(); openAlbum(); });
  $('win-note').addEventListener('click', () => { M.sounds.pop(); openAlbum(); });
  $('album-close').addEventListener('click', () => { M.sounds.pop(); $('album').hidden = true; if (!$('levels').hidden) renderLevels(); $('win-note').hidden = !full(); });
  $('album-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.album-item');
    if (!b) return;
    open = all[+b.dataset.i];
    sure = false;
    $('pupil-en').textContent = S.describe(open.s);
    $('pupil-stage').classList.toggle('gold', !!open.g);
    $('pupil-bye').hidden = !full();                         // only when the school is full: nothing here can be lost by a stray tap
    $('pupil-ask').hidden = true;
    $('pupil').hidden = false;
    playPupil();
  });
  function playPupil() { trick($('pupil-stage'), open.s); say(S.describe(open.s)); }
  $('pupil-play').addEventListener('click', playPupil);
  $('pupil-close').addEventListener('click', () => { M.sounds.pop(); closePupil(); });
  function closePupil() { A.stop($('pupil-stage')); M.hush(); $('pupil').hidden = true; }
  $('pupil-bye').addEventListener('click', () => {
    M.sounds.pop();
    if (!sure) { sure = true; $('pupil-ask').hidden = false; return; }
    const i = all.indexOf(open), left = all.filter((_, j) => j !== i);
    if (i >= 0 && M.store.set(KEY.album, left)) letIn();
    closePupil();
    M.sounds.whoosh();
    openAlbum();
  });

  // ---------- Buttons ----------
  $('level-buttons').addEventListener('click', (e) => {
    const b = e.target.closest('.level');
    if (!b) return;
    const lvl = +b.dataset.level;
    if (lvl === LISTEN && silent()) {
      M.sounds.miss();
      $('ask').textContent = M.t(TEXT.noVoice);
      replay($('ask'), 'hit');
      setTimeout(() => { $('ask').textContent = M.t(TEXT.ask); }, 3500);
      return;
    }
    M.sounds.pop();
    start(lvl);
  });
  $('again').addEventListener('click', () => { M.sounds.pop(); start(level); });

  if (go) {
    document.body.classList.add('first-visit');
    $('again').hidden = true;
    start(0);
  } else if (location.hash === '#album') openAlbum();               // the school's door on the island

  // Test hooks: __order() reads the game; __solve() builds the order as asked, for a quick look at what comes next.
  window.__order = () => ({ order, built, level, made: made.length, busy, know, door: door.length, tab });
  window.__solve = () => {
    const keepOn = Object.fromEntries(Object.entries(built).filter(([f, v]) => order.never[f] !== v));
    built = { ...S.DEFAULTS, ...keepOn, ...S.clone(order.need) };
    drawMonster('pop');
    renderTabs();
  };
})();
