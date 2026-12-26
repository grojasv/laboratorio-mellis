// La meva estrena. The paper stays off the phone until the optional cover photo.
// The studio supplies its usual family picker, recorder, sound desk and WAV player.
window.RadioPremiere = function ({ $, esc, show, wait, prepare, record, broadcast, replay, pickAuthors, media, clunk }) {
  const M = window.Mellis, { reels, roll, detective, patterns, posterTitle, demos, reactions } = window.RADIO_PROMPTS;
  const L = (ca, es, en) => ({ ca, es, en });
  // «revisa-la» stays on one line: she is learning to write it. An invisible joiner after
  // the hyphen forbids the break, and never reaches the voice.
  const whole = (text) => text.replaceAll('-', '-\u2060');
  const t = (ca, es, en) => whole(M.t(L(ca, es, en)));
  const title = L('La meva estrena', 'Mi estreno', 'My premiere');
  const who = L('Qui escriu?', '¿Quién escribe?', "Who's writing?");
  const headings = [L('Qui?', '¿Quién?', 'Who?'), L('On?', '¿Dónde?', 'Where?'), L('Ai, no!', '¡Ay, no!', 'Oh no!')];
  const beats = [L('Inici', 'Inicio', 'Beginning'), L('Problema', 'Problema', 'Problem'), L('Final', 'Final', 'Ending')];
  const questions = [
    L('Qui és? On és?', '¿Quién es? ¿Dónde está?', 'Who is it? Where are they?'),
    L('Què surt malament?', '¿Qué sale mal?', 'What goes wrong?'),
    L('Com ho arregla?', '¿Cómo lo arregla?', 'How do they fix it?'),
  ];
  const cues = [
    L('Llegeix la primera frase del full.', 'Lee la primera frase de tu hoja.', 'Read the first sentence on your page.'),
    L('Llegeix la segona frase del full.', 'Lee la segunda frase de tu hoja.', 'Read the second sentence on your page.'),
    L('Llegeix la darrera frase del full.', 'Lee la última frase de tu hoja.', 'Read the last sentence on your page.'),
  ];
  const cuePics = ['🌅', '💥', '💡'];
  const pictures = (p) => reels.map((deck, i) => deck[p.reels[i]]);
  const authors = (p) => p.authors.map(m => esc(m.e + (m.name ? ' ' + m.name : ''))).join(' &amp; ');
  const by = () => t('Un conte de', 'Un cuento de', 'A story by');
  const skip = () => t('Salta', 'Saltar', 'Skip');
  const start = () => t('Estrena!', '¡Estreno!', 'Premiere!');
  const live = () => t('En directe', 'En directo', 'Live');
  const viewPage = () => t('Mira el full', 'Ver la hoja', 'View the page');
  const action = (id, label, cls = '') => `<button id="${id}" class="go-btn ${cls}">${label}</button>`;
  const panel = $('premiere');
  let draft, step, changed, spinning, rollingIndex, check, pattern, photo, photoError, busy;
  const say = (text) => M.speak(M.spoken(text.replaceAll('\u2060', '')), M.lang);
  const listener = (id, fn) => $(id).onclick = fn;

  // A miniature stage on each cover. Keep only URLs in the DOM, never image bytes in localStorage.
  const urls = [];
  function source(blob) {
    const url = URL.createObjectURL(blob);
    urls.push(url);
    return url;
  }
  function clean() {
    urls.splice(0).forEach(url => URL.revokeObjectURL(url));
  }
  function cover(p, blob) {
    const [hero, place, trouble] = pictures(p);
    return blob instanceof Blob ? `<img class="page-photo" alt="" loading="lazy" src="${source(blob)}">`
      : `<span class="poster ${place.sound}">${window.RadioTheatre.backdrop(place.sound)}<i>${place.e}</i><b>${hero.e}</b><i>${trouble.e}</i></span>`;
  }
  function home() {
    offer();
    $('pick').textContent = t('Què feim avui?', '¿Qué hacemos hoy?', 'What shall we do?');
    $('plays').textContent = '🎭 ' + t('Teatre en família', 'Teatro en familia', 'Family plays');
    const invite = $('resume').hidden
      ? t('Escriu un conte i posa-hi veu!', '¡Escribe un cuento y ponle voz!', 'Write a story and give it a voice!')
      : t('Comença un altre conte', 'Empezar otro cuento', 'Start another story');
    $('premiere-door').innerHTML = `<span class="door-art">🎙️<i>✏️</i></span><span>${M.t(title)}
      <small>${invite}</small></span><b>➜</b>`;
  }
  function shelf(shows) {
    clean();
    $('newsstand').hidden = !shows.length;
    $('newsstand').innerHTML = `<h2 class="mine-title">${t('Les nostres estrenes', 'Nuestros estrenos', 'Our premieres')} · ${shows.length}</h2>
      <div class="shelf">${shows.map(({ premiere: p, cover: blob, takes, date }, i) =>
        `<div><button data-show="${i}"><strong>${M.t(posterTitle(p.reels))}</strong>${cover(p, blob)}<small>${authors(p)}</small><span>${takes.some(Boolean) ? '▶️' : `<i role="img" aria-label="${live()}">🎙️</i>`} ${new Date(date).toLocaleDateString(M.lang, { day: 'numeric', month: 'short' })}</span></button>
          ${blob ? `<button data-page="${i}" aria-label="${viewPage()}">🔍</button>` : ''}</div>`).join('')}</div>`;
    $('newsstand').onclick = e => {
      const page = e.target.closest('[data-page]');
      if (page) enlarge(shows[page.dataset.page].cover);
      const button = e.target.closest('[data-show]');
      if (button) replay(shows[button.dataset.show]);
    };
  }
  // Turn a paper script into three roles the existing sound desk can mix. Her voice
  // stays natural for the narration, with a little character on the surprise.
  function story(p) {
    const [hero, place, trouble] = pictures(p);
    const fx = hero.e === '🤖' ? 'robot' : 'squeakLo';
    return {
      id: 'premiere', premiere: p, title: posterTitle(p.reels), emoji: hero.e, color: '#ff6fb5', music: place.sound,
      cast: beats.map((name, i) => ({ id: i, name, e: [hero.e + place.e, trouble.e, '💡'][i], color: ['#9b5de5', '#e5383b', '#2a9d8f'][i], fx: i === 1 ? fx : 'normal' })),
      lines: cues.map((text, i) => ({ who: i, t: text, sfx: [hero.sound, trouble.sound, 'tada'][i] })),
    };
  }

  let lock = null, requesting = false;
  async function wake() {
    const needed = () => step === 'write' && !document.hidden;
    if (!needed()) {
      if (lock) lock.release().catch(() => {});
      lock = null;
    } else if (navigator.wakeLock && !requesting && (!lock || lock.released)) {
      requesting = true;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (!needed()) wake();
      } catch (e) { /* low battery or unsupported */ }
      requesting = false;
    }
  }
  document.addEventListener('visibilitychange', wake);
  function go(next) {
    M.hush();
    step = next;
    show('premiere');
    wake();
    draw();
    checkpoint();
  }
  // A small synchronous checkpoint survives closing the page during a tap. Only
  // completed recordings and a processed JPEG go into the one local media slot.
  const KEY = 'mellis.radio.draft';
  let ticks, samples, peeking, line, clips, recorded, token, spun, recordingLang;
  const coaches = document.createElement('div');
  coaches.id = 'coaches';
  coaches.dataset.host = '';
  M.host(coaches);
  $('authors-host').innerHTML = M.mascotsSVG('wave');
  $('studio-host').innerHTML = M.mascotsSVG('wave');
  for (const kid of $('studio-host').querySelectorAll('.kid')) {
    kid.insertAdjacentHTML('beforeend', `<g transform="translate(${kid.dataset.x} 0)" stroke="#251839" stroke-width="5">
      <path d="M-39 94 V73 a39 39 0 0 1 78 0 V94" fill="none" stroke-width="9"/>
      <path d="M-39 94 V73 a39 39 0 0 1 78 0 V94" fill="none" stroke="#52f2dd" stroke-width="4"/>
      <rect x="-47" y="77" width="15" height="28" rx="7" fill="#ffb63d"/><rect x="32" y="77" width="15" height="28" rx="7" fill="#ffb63d"/>
      <path d="M43 97 Q42 116 17 111" fill="none"/><circle cx="17" cy="111" r="3" fill="#463261"/></g>`);
  }
  function checkpoint() {
    M.store.set(KEY, { token, draft, step, spun, changed, check, ticks, samples, peeking, line, recorded, recordingLang,
      pattern: pattern && { lang: pattern.lang, letters: pattern.item[0] } });
  }
  function saveMedia() {
    media({ id: 'page', token, clips: clips.slice(), photo });
  }
  function finish() {
    if (M.store.get(KEY, {})?.token !== token) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* unavailable */ }
    media(null);
    clips = [];
    photo = null;
  }
  function offer() {
    const saved = M.store.get(KEY, null);
    const p = saved?.draft;
    const valid = p?.authors?.length && p.reels?.length === 3 && reels.every((d,i) => d[p.reels[i]]);
    $('resume').hidden = !valid;
    if (!valid) return;
    $('resume').disabled = false;
    $('resume').innerHTML = `<span>${saved.spun ? pictures(p).map(c => c.e).join('') : '✏️ 🎲'}</span>
      <b>${t('Continua el meu conte', 'Continuar mi cuento', 'Continue my story')} ➜</b>`;
    listener('resume', async () => {
      $('resume').disabled = true;
      const slot = await media();
      if ($('home').hidden) return;
      ({ token, draft, step, changed, check, ticks, samples, peeking, line, recorded, recordingLang, spun } = saved);
      clips = slot?.token === token ? slot.clips : [];
      photo = slot?.token === token ? slot.photo : null;
      const item = patterns[saved.pattern?.lang]?.find(([letters]) => letters === saved.pattern.letters);
      pattern = item ? { lang: saved.pattern.lang, item } : null;
      spinning = busy = photoError = false;
      prepare(story(draft), clips, recordingLang);
      if (step === 'who') pickAuthors();
      else if (step === 'read' || (step === 'cover' && recorded && clips.length < 3)) {
        toStudio(Math.min(line, clips.length));
      } else go(step);
    });
  }
  function saveLine(i, takes) {
    step = 'read';
    line = i;
    clips = takes;
    checkpoint();
    saveMedia();
  }
  function selectAuthors(members) {
    // Don't replace a story in progress until the new authors press Start.
    if (step === 'who' && !spun) {
      draft.authors = members;
      checkpoint();
    } else if (!step && !M.store.get(KEY, null)) {
      init(members);
      step = 'who';
      checkpoint();
    }
  }
  function begin(members) {
    if (step === 'who' && draft && members.map(m => m.id).join() === draft.authors.map(m => m.id).join()) {
      go('spin');
      return;
    }
    init(members);
    go('spin');
  }
  function init(members) {
    token = Date.now();
    draft = { authors: members, reels: roll() };
    check = line = 0;
    changed = busy = photoError = recorded = peeking = spun = spinning = false;
    ticks = [0, 0, 0, 0];
    samples = M.shuffle(demos.map((_, i) => i)).slice(0, 3);
    photo = pattern = recordingLang = null;
    clips = [];
    media(null);
  }
  function back() {
    if (busy || spinning) return;
    M.sounds.pop();
    if (step === 'spin') {
      step = 'who';
      checkpoint();
      pickAuthors();
    } else if (step === 'tell') go('spin');
    else if (step === 'write') {
      if (peeking) { peeking = false; go('check'); }
      else go('tell');
    } else if (step === 'check') {
      if (check) { check--; go('check'); }
      else go('write');
    } else if (step === 'robot') { check = 3; go('check'); }
    else if (step === 'cover' && recorded) toStudio(2);
    else go('robot');
  }
  function heading(label) {
    return `<header class="p-head">${action('p-back', '⬅️', 'back')}<h2>${label}</h2>
      ${step === 'check' ? action('peek', '📄', 'back') : ''}</header>`;
  }
  function host() {
    coaches.innerHTML = M.mascotsSVG(spinning ? 'oops' : step === 'spin' && spun ? 'cheer' : 'wave');
    if (step === 'check' && !check) coaches.insertAdjacentHTML('beforeend', '<i>👆</i>');
    panel.querySelector('.p-head').append(coaches);
    $('p-back').ariaLabel = t('Enrere', 'Atrás', 'Back');
    $('p-back').disabled = busy || spinning;
    listener('p-back', back);
    if ($('peek')) {
      $('peek').ariaLabel = t('Mira la missió', 'Ver la misión', 'See the mission');
      listener('peek', () => { peeking = true; go('write'); });
    }
  }

  async function spin(i) {
    if (spinning || (i != null && changed) || (i == null && spun)) return;
    if (i != null) {
      draft.reels = roll(draft.reels, i);
      changed = true;
      // Changing the premise after going back starts a fresh performance.
      pattern = photo = null;
      ticks.fill(0);
      clips = [];
      recorded = false;
      saveMedia();
    }
    spun = spinning = true;
    rollingIndex = i;
    go('spin');
    const order = i == null ? [0, 1, 2] : [i];
    for (const j of order) {
      if (!M.calm) await wait(j === order[0] ? 650 : 320);
      const reel = panel.querySelector(`[data-reel="${j}"]`);
      reel.querySelector('.drum').innerHTML = `<i>${pictures(draft)[j].e}</i>`;
      const name = reel.querySelector('b');
      name.textContent = M.t(pictures(draft)[j].name);
      name.style.setProperty('--n', Math.max(...name.textContent.split(' ').map(word => word.length)));
      reel.classList.add('land');
      clunk();
      M.buzz(25);
    }
    spinning = false;
    draw();
    M.sounds.match();
    M.confetti(['🎶', ...pictures(draft).map(c => c.e)]);
    const names = pictures(draft).map(c => M.t(c.name)).join('. ');
    say(M.lang === 'ca' ? names + '. ' + reactions[draft.reels[2]] : names);
  }
  function strip(slots = false) {
    return `<div class="strip">${pictures(draft).map((c, i) => {
      const canSpin = slots && spun && !changed && !spinning;
      const rolling = slots && spinning && (!changed || i === rollingIndex);
      const tag = canSpin ? 'button' : 'div';
      const drum = rolling ? `<div class="rolling">${M.shuffle(reels[i].slice()).map(x => '<i>' + x.e + '</i>').join('')}</div>` :
        `<i>${spun ? c.e : '❔'}</i>`;
      const caption = rolling || !spun ? '…' : M.t(c.name);
      const longest = Math.max(...caption.split(' ').map(word => word.length));
      return `<${tag} class="reel" data-reel="${i}">${slots ? '<small>' + M.t(headings[i]) + '</small>' : ''}
        <div class="drum">${drum}</div><b style="--n:${longest}">${caption}</b>${canSpin ? '<span>↻</span>' : ''}</${tag}>`;
    }).join('')}</div>`;
  }
  function machine() {
    const quip = M.lang === 'ca' && spun && !spinning && reactions[draft.reels[2]];
    panel.innerHTML = heading(quip ? `<span class="quip">${quip}</span>` :
      t('La màquina de contes', 'La máquina de cuentos', 'Story machine')) +
      `<div class="machine">${strip(true)}</div>` +
      (!spun || (spinning && !changed) ? `<button id="lever" ${spinning ? 'disabled' : ''}>
        <span><i></i></span>${t('Estira la palanca!', '¡Tira de la palanca!', 'Pull the lever!')} ↓</button>` :
        `<p>${changed ? t('Què passarà?', '¿Qué pasará?', 'What will happen?') :
          t('Pots tocar un dibuix per canviar-lo.', 'Puedes tocar un dibujo para cambiarlo.', 'Tap one picture to swap it.')}</p>
          ${action('keep', t('M’agrada!', '¡Me gusta!', 'I like it!') + ' ➜')}`);
    const lever = $('lever');
    if (lever) {
      let startY;
      lever.onpointerdown = e => { startY = e.clientY; lever.setPointerCapture(e.pointerId); };
      lever.onpointermove = e => {
        if (!lever.hasPointerCapture(e.pointerId)) return;
        const dy = Math.max(0, e.clientY - startY);
        lever.style.setProperty('--pull', Math.min(42, dy) + 'px');
        if (dy > 34) spin();
      };
      lever.onpointercancel = () => lever.style.removeProperty('--pull');
      lever.onclick = () => spin();
    } else {
      $('keep').disabled = spinning;
      panel.querySelectorAll('button.reel').forEach((b, i) => b.onclick = () => spin(i));
      listener('keep', () => go('tell'));
    }
  }
  function draw() {
    panel.dataset.step = step;
    if (step === 'spin') {
      machine();
    } else if (step === 'tell') {
      const prompt = t('Conta el conte a la teva germana, a un adult o al teu osset.', 'Cuéntaselo a tu hermana, a un adulto o a tu osito.', 'Tell your story to your sister, a grown-up or your teddy.');
      panel.innerHTML = heading(t('Primer, en veu alta!', '¡Primero, en voz alta!', 'Tell it first!')) + `
        ${strip()}<div class="audience">🗣️ <i>🧸</i></div><p>${prompt}</p>
        <div class="nav">${action('skip', skip(), 'back')}${action('told', t('Ja ho he fet!', '¡Ya está!', 'I’ve told it!'))}</div>`;
      listener('skip', () => go('write'));
      listener('told', () => { M.sounds.giggle(); go('write'); });
      say(prompt);
    } else if (step === 'write') {
      const prompt = t('Escriu 3 frases en un full', 'Escribe tres frases en una hoja', 'Write 3 sentences on paper');
      panel.innerHTML = heading(prompt) + `<article class="paper">${strip()}
        ${beats.map((beat, i) => `<div class="line"><i>${cuePics[i]}</i><div><small>${i + 1} · ${M.t(beat)}</small>${M.t(questions[i])}</div></div>`).join('')}</article>
        ${action('written', peeking ? t('Torna a la revisió', 'Volver a revisar', 'Back to checking') : t('Ja ho he escrit!', '¡Ya lo he escrito!', 'I’ve written it!'))}`;
      listener('written', () => { peeking = false; go('check'); });
      say(prompt + '. ' + questions.map(q => M.t(q)).join(' '));
    } else if (step === 'check') drawCheck();
    else if (step === 'robot') {
      const prompt = t('Que la teva germana o un adult faci de robot i llegeixi tal com ho has escrit. Si et sona estrany, arregla-ho!',
        'Tu hermana o un adulto lee como un robot, tal como lo has escrito. Arregla lo que suene raro.',
        'Ask your sister or a grown-up to read like a robot, exactly as written. Fix anything that sounds odd.');
      panel.innerHTML = heading(t('El robot lector', 'El robot lector', 'Robot reader')) + `
        <div class="audience"><i>🤖</i> 📄</div><p>${prompt}</p>
        <div class="nav">${action('skip', skip(), 'back')}${action('ready', '🎙️ ' + t('A punt!', '¡Lista!', 'Ready!'))}</div>`;
      listener('skip', () => toStudio());
      listener('ready', () => toStudio());
      say(prompt);
    } else if (step === 'cover') { drawCover(); return; }
    host();
  }
  async function toStudio(at = 0) {
    if (busy) return;
    M.hush();
    busy = true;
    panel.querySelectorAll('button').forEach(b => b.disabled = true);
    if (!clips.length) recordingLang = M.lang;
    prepare(story(draft), clips, recordingLang);
    await record(at);
    busy = false;
  }
  // --n counts letters; the letters of some phones are wider, so what still sticks out is measured and made smaller.
  function fitDemo() {
    const demo = panel.querySelector('.demo');
    if (!demo) return;
    demo.style.setProperty('--fit', 1);
    for (let fit = .96; fit > .6 && demo.scrollWidth > demo.clientWidth; fit -= .04) demo.style.setProperty('--fit', fit);
  }
  addEventListener('resize', fitDemo);
  document.fonts?.ready.then(fitDemo);
  function drawCheck() {
    const sample = M.t(demos[samples[Math.min(check, 2)]]);
    const words = sample.split(' ');
    const one = (text) => `style="--n:${text.length}"`; // sized to fill one line
    let fit = one(sample);
    const cards = [
      [t('El dit', 'El dedo', 'Finger spaces'), t('Posa el dit entre les paraules. Hi cap?', 'Pon el dedo entre las palabras. ¿Hay espacio?', 'Put a finger between the words. Does it fit?'),
        `<span class="spacing">${words[0]} <span class="walk">${words[1]}</span> ${words[2]}</span>`],
      [t('De cap a cap', 'De punta a punta', 'Start to finish'), t('Assenyala la majúscula i el punt de cada frase.', 'Señala la mayúscula y el punto de cada frase.', 'Point to the capital and the full stop in each sentence.'),
        `<mark>${sample[0]}</mark>${sample.slice(1, -1)}<mark>.</mark>`],
      [t('Té sentit?', '¿Tiene sentido?', 'Does it make sense?'), t('Llegeix a poc a poc, en veu alta, tal com ho has escrit. Una idea du a l’altra?', 'Lee despacio en voz alta, tal como lo has escrito. ¿Una idea lleva a la otra?', 'Slowly read aloud exactly what you wrote. Does one idea lead to the next?'),
        words.map(w => `<span class="read-word">${w}</span>`).join(' ') + '<div>🌅 → 💥 → 💡</div>'],
    ];
    if (check === 3) {
      if (!pattern || pattern.lang !== M.lang) pattern = { lang: M.lang, item: detective(draft.reels, M.lang) };
      const [letters, ...examples] = pattern.item;
      fit = one(examples.join(' · '));
      cards.push([t('Detectiva de lletres', 'Detective de letras', 'Spelling detective'),
        t(`Cerca una paraula amb «${letters}» i revisa-la. Si no en trobes cap, continua!`,
          `Busca una palabra con «${letters}» y revísala. Si no hay ninguna, ¡sigue!`,
          `Find a word with “${letters}” and check it. None? Carry on!`),
        `<div class="lens"><b>${letters}</b></div>` + examples.map(w => w.replace(letters, `<mark>${letters}</mark>`)).join(' · ')]);
    }
    const [label, prompt, demo] = cards[check];
    panel.innerHTML = heading(`<small>${check + 1}/4</small> ${label}`) +
      `<article class="paper"><div class="demo" data-demo="${check}" ${fit}>${demo}</div><p>${prompt}</p></article>
      <div class="check-list"><p>${t('Toca cada frase que ja has revisat.', 'Toca cada frase que ya has revisado.', 'Tap each sentence you have checked.')}</p>
      <div class="ticks">${cuePics.map((icon, i) => `<button data-tick="${i}">${i + 1} ${icon}<i>✓</i></button>`).join('')}</div></div>
      <div class="nav" id="answers">${action('fine', t('Està bé', 'Está bien', 'It’s fine'))}
      ${action('fixed', t('He fet un canvi!', '¡He hecho un cambio!', 'I’ve fixed something!'))}</div>`;
    fitDemo();
    const buttons = panel.querySelectorAll('[data-tick]');
    function update() {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', !!(ticks[check] & 1 << i)));
      $('answers').hidden = ticks[check] !== 7;
    }
    update();
    buttons.forEach((b, i) => b.onclick = () => {
      ticks[check] ^= 1 << i;
      M.sounds.clink();
      update();
      checkpoint();
    });
    listener('fine', () => praise(t('Quina traça!', '¡Buena revisión!', 'Well checked!')));
    listener('fixed', () => praise(t('Ull de linx!', '¡Ojo de lince!', 'Eagle eyes!')));
    say(prompt);
  }
  // The cheer takes the place of the two answers she has just used, then the next card comes.
  async function praise(cheer) {
    M.hush();
    M.sounds.match();
    $('answers').innerHTML = `<p class="praise" role="status">🙌 ${cheer}</p>`;
    coaches.innerHTML = M.mascotsSVG('cheer');
    panel.inert = true;
    await wait(900);
    panel.inert = false;
    if (check < 3) { check++; go('check'); }
    else go('robot');
  }

  // Keep the entire sheet, including sideways pages. Canvas also strips camera metadata.
  async function compress(file) {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    try {
      await img.decode();
      const scale = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.7, 0.5, 0.35]) {
        const jpg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (jpg && jpg.size <= 768 * 1024) return jpg;
      }
      throw new Error('page too large');
    } finally { URL.revokeObjectURL(img.src); }
  }
  $('page-file').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    busy = true;
    drawCover();
    try { photo = await compress(file); photoError = false; saveMedia(); }
    catch (err) { photoError = true; }
    busy = false;
    drawCover();
  };
  const viewer = $('page-view');
  function enlarge(blob) {
    const img = viewer.querySelector('img');
    $('page-zoom').ariaLabel = t('Zoom', 'Zoom', 'Zoom');
    $('page-close').ariaLabel = t('Tanca', 'Cerrar', 'Close');
    img.alt = t('El meu conte', 'Mi cuento', 'My story');
    img.src = source(blob);
    img.classList.remove('zoom');
    viewer.showModal();
    viewer.querySelector('section').scrollTo(0, 0);
  }
  listener('page-close', () => viewer.close());
  listener('page-zoom', () => viewer.querySelector('img').classList.toggle('zoom'));
  viewer.querySelector('img').onclick = () => $('page-zoom').click();
  function chooseCover(hasAudio, takes) {
    clips = takes;
    saveMedia();
    recorded = hasAudio;
    busy = false;
    go('cover');
  }
  function drawCover() {
    clean();
    const hint = t('Vols fer una foto del full?', '¿Quieres hacer una foto de tu hoja?', 'Want a photo of your page?');
    panel.innerHTML = heading(recorded ? t('La portada', 'La portada', 'Your cover') :
      t('Sense micròfon? Llegeix en directe!', '¿Sin micrófono? ¡Lee en directo!', 'No mic? Read it live!')) + `
      <div class="book"><b>${M.t(posterTitle(draft.reels))}</b>${cover(draft, photo)}<strong>${authors(draft)}</strong></div>
      <div class="camera"><p>${photoError ? t('Prova una altra foto.', 'Prueba otra foto.', 'Try another photo.') : photo ? '' : hint}</p>
      ${action('snap', busy ? '…' : '📷 ' + t('Foto', 'Foto', 'Photo'), 'back')}
      ${photo ? action('remove-photo', t('Lleva-la', 'Quitar', 'Remove'), 'back') : ''}</div>
      <div class="nav">${action('air', '📻 ' + start())}</div>`;
    panel.querySelectorAll('button').forEach(b => b.disabled = busy);
    host();
    listener('snap', () => $('page-file').click());
    if (photo) {
      listener('remove-photo', () => { photo = null; photoError = false; saveMedia(); drawCover(); });
      panel.querySelector('img').onclick = () => enlarge(photo);
    }
    listener('air', () => { clean(); broadcast(photo); });
  }

  // The audience can call the hero back three times, each time in a sillier way.
  const chants = [
    L('Un altre! Un altre!', '¡Otra! ¡Otra!', 'Encore! Encore!'),
    L('Un altre més!', '¡Otra más!', 'One more!'),
    L('El darrer!', '¡La última!', 'Last one!'),
  ];
  const bows = [L('Gràcies!', '¡Gracias!', 'Thank you!'), L('Uep!', '¡Eh, hola!', 'Hello there!'), L('Bona nit!', '¡Buenas noches!', 'Good night!')];
  function chant(n) {
    $('encore').hidden = !chants[n];
    if (chants[n]) $('encore').innerHTML = `<i>👏</i>${M.t(chants[n])}<i>👏</i>`;
  }
  function scene(p, beat, isLive, bow) {
    const reader = isLive && beat >= 0 && beat < 3 && p.authors[beat % p.authors.length];
    const label = beat === 4 ? bows[bow] : beats[beat];
    window.RadioTheatre.play(pictures(p), beat, M.t(posterTitle(p.reels)), label && M.t(label), bow);
    $('show-title').hidden = beat < -1 || beat === 4;
    $('live-line').hidden = $('live-nav').hidden = !reader;
    $('cue-back').hidden = beat === 0;
    $('cue-back').ariaLabel = t('Frase anterior', 'Frase anterior', 'Previous sentence');
    if (reader) $('live-line').textContent = reader.e + ' ' + reader.name + ' · ' + M.t(cues[beat]);
    $('cue').textContent = beat === 2 ? '👏 ' + t('Fi!', '¡Fin!', 'The end!') : t('Següent', 'Siguiente', 'Next') + ' ➜';
  }
  // The whole poster, big enough to show around, with her page pinned to it.
  function credits(p, blob) {
    $('credits-roll').innerHTML = `<div class="book"><b>${M.t(posterTitle(p.reels))}</b>
      <div class="credit-art">${cover(p)}</div><p><small>${by()}</small> <strong>${authors(p)}</strong></p></div>`;
    if (blob instanceof Blob) {
      const open = document.createElement('button');
      open.innerHTML = `<img alt="" src="${source(blob)}"><span>🔍</span>`;
      open.ariaLabel = viewPage();
      open.onclick = () => enlarge(blob);
      $('credits-roll').querySelector('.credit-art').append(open);
    }
  }
  function refresh() {
    if (!panel.hidden) {
      if (step === 'cover') drawCover();
      else draw();
      checkpoint();
      if (busy) panel.querySelectorAll('button').forEach(b => b.disabled = true);
    }
  }
  return { home, shelf, title, who, begin, story, chooseCover, scene, credits, chants, chant, whole, start, refresh, clean,
    questions, finish, selectAuthors, saveLine, back: () => go('robot'), reset: () => { step = null; },
    state: () => ({ step, draft, check, changed, spinning, pattern, photo, ticks, spun, peeking }) };
};
