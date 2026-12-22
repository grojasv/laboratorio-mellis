// La meva estrena. The paper stays off the phone until the optional cover photo.
// The studio supplies its usual family picker, recorder, sound desk and WAV player.
window.RadioPremiere = function ({ $, esc, show, wait, record, broadcast, replay, redo }) {
  const M = window.Mellis, { reels, roll, detective } = window.RADIO_PROMPTS;
  const L = (ca, es, en) => ({ ca, es, en });
  const t = (ca, es, en) => M.t(L(ca, es, en));
  const title = L('La meva estrena', 'Mi estreno', 'My premiere');
  const who = L('Qui escriu?', '¿Quién escribe?', "Who's writing?");
  const headings = [L('Qui?', '¿Quién?', 'Who?'), L('On?', '¿Dónde?', 'Where?'), L('Ai, no!', '¡Oh, no!', 'Oh no!')];
  const beats = [L('Inici', 'Inicio', 'Beginning'), L('Problema', 'Problema', 'Problem'), L('Final', 'Final', 'Ending')];
  const questions = [
    L('Qui és? On és?', '¿Quién es? ¿Dónde está?', 'Who is it? Where are they?'),
    L('Què va malament?', '¿Qué sale mal?', 'What goes wrong?'),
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
  let draft, step, changed, spinning, rollingIndex, check, pattern, cheering, photo, photoError, busy;
  const say = (text) => M.speak(M.spoken(text), M.lang);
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
      : `<span class="poster ${place.sound}"><i>${place.e}</i><b>${hero.e}</b><i>${trouble.e}</i></span>`;
  }
  function home() {
    $('pick').textContent = t('Què feim avui?', '¿Qué hacemos hoy?', 'What shall we do?');
    $('plays').textContent = '🎭 ' + t('Teatre en família', 'Teatro en familia', 'Family plays');
    $('premiere-door').innerHTML = `<span class="door-art">🎙️<i>✏️</i></span><span>${M.t(title)}
      <small>${t('Escriu un conte i posa-hi veu!', '¡Escribe un cuento y ponle voz!', 'Write a story and give it a voice!')}</small></span><b>➜</b>`;
  }
  function shelf(shows) {
    clean();
    $('newsstand').hidden = !shows.length;
    $('newsstand').innerHTML = `<h2 class="mine-title">${t('Les nostres estrenes', 'Nuestros estrenos', 'Our premieres')} · ${shows.length}</h2>
      <div class="shelf">${shows.map(({ premiere: p, cover: blob, takes, date }, i) =>
        `<div><button data-show="${i}">${cover(p, blob)}<small>${authors(p)}</small><span>${takes.some(Boolean) ? '▶️' : '🎙️ ' + live()} ${new Date(date).toLocaleDateString(M.lang, { day: 'numeric', month: 'short' })}</span></button>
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
      id: 'premiere', premiere: p, title: hero.name, emoji: hero.e, color: '#ff6fb5', music: place.sound,
      cast: beats.map((name, i) => ({ id: i, name, e: [hero.e, trouble.e, '💡'][i], color: ['#9b5de5', '#e5383b', '#2a9d8f'][i], fx: i === 1 ? fx : 'normal' })),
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
  }
  function begin(members) {
    draft = { authors: members, reels: roll() };
    check = 0;
    changed = cheering = busy = photoError = false;
    photo = pattern = null;
    spin();
  }
  async function spin(i) {
    if (i != null) {
      if (changed || spinning) return;
      draft.reels = roll(draft.reels, i);
      changed = true;
    }
    rollingIndex = i;
    spinning = true;
    go('spin');
    if (!M.calm) {
      for (let k = 0; k < 10; k++) {
        panel.querySelectorAll('.reel i').forEach((el, j) => {
          if (i == null ? k < 6 + 2 * j : j === i) el.textContent = M.pick(reels[j]).e;
          else { el.textContent = pictures(draft)[j].e; el.classList.remove('rolling'); }
        });
        M.sounds.flip();
        await wait(45 + k * 10);
      }
    }
    spinning = false;
    M.sounds.match();
    draw();
    say(pictures(draft).map(c => M.t(c.name)).join('. '));
  }
  function strip(slots = false) {
    return `<div class="strip">${pictures(draft).map((c, i) => {
      const canSpin = slots && !changed && !spinning;
      const rolling = slots && spinning && (!changed || i === rollingIndex);
      const tag = canSpin ? 'button' : 'div';
      return `<${tag} class="reel" data-reel="${i}">${slots ? '<small>' + M.t(headings[i]) + '</small>' : ''}
        <i class="${rolling ? 'rolling' : ''}">${c.e}</i><b>${rolling ? '…' : M.t(c.name)}</b>${canSpin ? '<span>↻</span>' : ''}</${tag}>`;
    }).join('')}</div>`;
  }
  function draw() {
    panel.dataset.step = step;
    if (step === 'spin') {
      panel.innerHTML = `<h2>${t('La màquina de contes', 'La máquina de cuentos', 'Story machine')}</h2>
        <div class="machine">${strip(true)}</div>
        <p>${spinning ? '🎲' : changed ? t('Què passarà?', '¿Qué pasará?', 'What will happen?') :
          t('Pots tocar un dibuix per canviar-lo.', 'Puedes tocar un dibujo para cambiarlo.', 'Tap one picture to swap it.')}</p>
        ${action('keep', t("M’agrada!", '¡Me gusta!', 'I like it!') + ' ➜')}`;
      $('keep').disabled = spinning;
      panel.querySelectorAll('button.reel').forEach((b, i) => b.onclick = () => spin(i));
      listener('keep', () => go('tell'));
    } else if (step === 'tell') {
      const prompt = t('Conta el conte a la teva germana, a un adult o al teu osset.', 'Cuéntaselo a tu hermana, a un adulto o a tu osito.', 'Tell your story to your sister, a grown-up or your teddy.');
      panel.innerHTML = `<h2>${t('Primer, en veu alta!', '¡Primero, en voz alta!', 'Tell it first!')}</h2>
        ${strip()}<div class="audience">🗣️ <i>🧸</i></div><p>${prompt}</p>
        <div class="nav">${action('skip', skip(), 'back')}${action('told', t('Ja ho he fet!', '¡Ya está!', 'I told it!'))}</div>`;
      listener('skip', () => go('write'));
      listener('told', () => { M.sounds.giggle(); go('write'); });
      say(prompt);
    } else if (step === 'write') {
      const prompt = t('Escriu 3 frases en un full', 'Escribe 3 frases en una hoja', 'Write 3 sentences on paper');
      panel.innerHTML = `<article class="paper"><h2>✏️ ${prompt}</h2>${strip()}
        ${beats.map((beat, i) => `<div class="line"><i>${cuePics[i]}</i><div><small>${i + 1} · ${M.t(beat)}</small>${M.t(questions[i])}</div></div>`).join('')}</article>
        ${action('written', t('Ja ho he escrit!', '¡Ya lo he escrito!', 'I’ve written it!'))}`;
      listener('written', () => go('check'));
      say(prompt + '. ' + questions.map(q => M.t(q)).join(' '));
    } else if (step === 'check') drawCheck();
    else if (step === 'robot') {
      const prompt = t('La teva germana o un adult llegeix com un robot, tal com ho has escrit. Arregla el que soni estrany.',
        'Tu hermana o un adulto lee como un robot, tal como lo has escrito. Arregla lo que suene raro.',
        'Ask your sister or a grown-up to read like a robot, exactly as written. Fix anything that sounds odd.');
      panel.innerHTML = `<h2>${t('El robot lector', 'El robot lector', 'Robot reader')}</h2>
        <div class="audience"><i>🤖</i> 📄</div><p>${prompt}</p>
        <div class="nav">${action('skip', skip(), 'back')}${action('ready', '🎙️ ' + t('A punt!', '¡A punto!', 'Ready!'))}</div>`;
      listener('skip', toStudio);
      listener('ready', toStudio);
      say(prompt);
    } else if (step === 'cover') drawCover();
  }
  async function toStudio() {
    if (busy) return;
    M.hush();
    busy = true;
    panel.querySelectorAll('button').forEach(b => b.disabled = true);
    await record(story(draft));
    busy = false;
  }
  function drawCheck() {
    const sample = t('El moix salta.', 'El gato salta.', 'The cat jumps.');
    const words = sample.split(' ');
    const cards = [
      [t('El dit', 'El dedo', 'Finger spaces'), t('Posa el dit entre les paraules. Hi ha espai?', 'Pon el dedo entre las palabras. ¿Hay espacio?', 'Put a finger between words. Is there a space?'),
        words.join('<span class="gap"> </span>')],
      [t('De cap a cap', 'De punta a punta', 'Start to finish'), t('Assenyala la majúscula i el punt de cada frase.', 'Señala la mayúscula y el punto de cada frase.', 'Point to the capital and the full stop in each sentence.'),
        `<mark>${sample[0]}</mark>${sample.slice(1, -1)}<mark>.</mark>`],
      [t('Té sentit?', '¿Tiene sentido?', 'Does it make sense?'), t('Llegeix a poc a poc, en veu alta, tal com ho has escrit. Una idea du a l’altra?', 'Lee despacio en voz alta, tal como lo has escrito. ¿Una idea lleva a la otra?', 'Slowly read aloud exactly what you wrote. Does one idea lead to the next?'),
        words.map(w => `<span class="read-word">${w}</span>`).join(' ') + '<div>🌅 → 💥 → 💡</div>'],
    ];
    if (check === 3) {
      if (!pattern || pattern.lang !== M.lang) pattern = { lang: M.lang, item: detective(draft.reels, M.lang) };
      const [letters, ...examples] = pattern.item;
      cards.push([t('Detectiva de lletres', 'Detective de letras', 'Spelling detective'),
        t(`Cerca una paraula amb «${letters}» i revisa-la. Si no en trobes cap, continua!`,
          `Busca una palabra con «${letters}» y revísala. Si no hay ninguna, ¡sigue!`,
          `Find a word with “${letters}” and check it. None? Carry on!`),
        `<div class="lens">🔎 ${letters}</div>` + examples.map(w => w.replace(letters, `<mark>${letters}</mark>`)).join(' · ')]);
    }
    const [label, prompt, demo] = cards[check];
    panel.innerHTML = `<h2><small>${check + 1}/4</small> ${label}</h2>
      <article class="paper"><div class="demo" data-demo="${check}">${demo}</div><p>${prompt}</p></article>
      <div class="nav">${action('fine', t('Està bé', 'Está bien', 'It’s fine'))}
      ${action('fixed', t('He fet un canvi!', '¡He hecho un cambio!', 'I fixed something!'))}</div>`;
    if (cheering) {
      panel.querySelector('.nav').innerHTML = `<p class="praise" role="status">🙌 ${t('Quina bona revisió!', '¡Qué buena revisión!', 'Great checking!')}</p>`;
    } else {
      listener('fine', praise);
      listener('fixed', praise);
      say(prompt);
    }
  }
  async function praise() {
    M.hush();
    M.sounds.match();
    cheering = true;
    drawCheck();
    await wait(850);
    cheering = false;
    go(++check === 4 ? 'robot' : 'check');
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
    try { photo = await compress(file); photoError = false; }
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
  let recorded;
  function chooseCover(hasAudio) {
    recorded = hasAudio;
    busy = false;
    go('cover');
  }
  function drawCover() {
    clean();
    const hint = t('Vols fer una foto del full?', '¿Quieres hacer una foto de tu hoja?', 'Want a photo of your page?');
    panel.innerHTML = `<h2>${recorded ? t('La portada', 'La portada', 'Your cover') :
      t('Sense micròfon? Llegeix en directe!', '¿Sin micrófono? ¡Lee en directo!', 'No mic? Read it live!')}</h2>
      <div class="book">${cover(draft, photo)}<strong>${authors(draft)}</strong></div>
      <div class="camera"><p>${photoError ? t('Prova una altra foto.', 'Prueba otra foto.', 'Try another photo.') : photo ? '' : hint}</p>
      ${action('snap', busy ? '…' : '📷 ' + t('Foto', 'Foto', 'Photo'), 'back')}
      ${photo ? action('remove-photo', t('Lleva-la', 'Quitar', 'Remove'), 'back') : ''}</div>
      <div class="nav">${recorded ? action('redo', '⬅️', 'back') : ''}${action('air', '📻 ' + start())}</div>`;
    panel.querySelectorAll('button').forEach(b => b.disabled = busy);
    listener('snap', () => $('page-file').click());
    if (photo) {
      listener('remove-photo', () => { photo = null; photoError = false; drawCover(); });
      panel.querySelector('img').onclick = () => enlarge(photo);
    }
    if (recorded) listener('redo', async () => {
      busy = true;
      drawCover();
      await redo();
      busy = false;
    });
    listener('air', () => { clean(); broadcast(photo); });
  }

  // On stage, the pictures act out the three beats. Negative beats are the count-in and jingle.
  function scene(p, beat, isLive) {
    const [hero, place, trouble] = pictures(p);
    const box = $('scene');
    box.className = place.sound;
    const reader = isLive && beat >= 0 && beat < 3 && p.authors[beat % p.authors.length];
    const label = beat < -1 ? String(-beat - 1) : beat < 0 ? '📻' : beat === 3 ? '👏' : hero.e;
    const top = beat < 0 ? M.t(title) : beat === 3 ? '🎶' : M.t(beats[beat]);
    box.innerHTML = `<b>${top}</b><div class="players beat-${beat}">
      ${beat >= 0 && beat < 3 ? '<i>' + place.e + '</i>' : ''}<strong>${label}</strong>
      ${beat === 1 ? '<i>' + trouble.e + '</i>' : beat === 2 ? '<i>💡</i>' : ''}</div>
      ${reader ? `<small>${esc(reader.e)} ${esc(reader.name)} · ${M.t(cues[beat])}</small>` : '<div class="meters">' + '<i></i>'.repeat(13) + '</div>'}`;
    $('cue').hidden = !isLive || beat < 0 || beat > 2;
    $('cue').textContent = beat === 2 ? '👏 ' + t('Fi!', '¡Fin!', 'The end!') : t('Següent', 'Siguiente', 'Next') + ' ➜';
  }
  function credits(p, blob) {
    $('credits-roll').innerHTML = `<div class="credit-art">${cover(p, blob)}</div>
      <div><small>${by()}</small><b>${authors(p)}</b></div>`;
    if (blob) {
      const open = document.createElement('button');
      open.textContent = '🔍';
      open.ariaLabel = viewPage();
      open.onclick = () => enlarge(blob);
      $('credits-roll').querySelector('.credit-art').append(open);
    }
  }
  function refresh() {
    if (!panel.hidden) {
      if (step === 'cover') drawCover();
      else draw();
      if (busy) panel.querySelectorAll('button').forEach(b => b.disabled = true);
    }
  }
  return { home, shelf, title, who, begin, story, chooseCover, scene, credits, refresh, clean,
    state: () => ({ step, draft, check, changed, spinning, pattern, photo }) };
};
