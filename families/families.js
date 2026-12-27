// Guide for families: the idea behind the lab and, in a line or two, what each game does.
// Per-game texts come from the `guide` field in games.js, so new games show up here.
(function () {
  const M = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);

  const T = {
    title: L('Per a famílies', 'Para familias', 'For families'),
    h: L('Guia per a famílies', 'Guía para familias', 'A guide for families'),
    lead: L(
      'El Laboratorio Mellis és una col·lecció de jocs per aprendre per a infants de 6 a 8 anys, en català, castellà i anglès. Aquí teniu, en poques paraules, què fa cada joc.',
      'El Laboratorio Mellis es una colección de juegos para que los niños y niñas de 6 a 8 años aprendan, en catalán, castellano e inglés. Aquí tenéis, en pocas palabras, qué hace cada juego.',
      'Laboratorio Mellis is a collection of learning games for children aged 6 to 8, in Catalan, Spanish and English. Here is, in a few words, what each game does.'),
    open: L('Obre el laboratori', 'Abre el laboratorio', 'Open the lab'),
    first: L('La primera partida: un minut, i s’aprèn jugant', 'La primera partida: un minuto, y se aprende jugando', 'The first round: one minute, and you learn by playing'),
    share: L('Comparteix el laboratori', 'Comparte el laboratorio', 'Share the lab'),
    copied: L('Enllaç copiat! ✅', '¡Enlace copiado! ✅', 'Link copied! ✅'),
    shareText: L(
      'Laboratorio Mellis: jocs per aprendre en català, castellà i anglès. Guia per a famílies:',
      'Laboratorio Mellis: juegos para aprender en catalán, castellano e inglés. Guía para familias:',
      'Laboratorio Mellis: learning games in Catalan, Spanish and English. A guide for families:'),
    idea: L('La idea', 'La idea', 'The idea'),
    learnNote: L(
      "Unitats que segueixen el que s'estudia a l'escola. Cada lliçó: explorar (tocar i escoltar) → fer → comprovar → recompensa (cromos per a l'àlbum de la unitat).",
      'Unidades que siguen lo que se estudia en la escuela. Cada lección: explorar (tocar y escuchar) → hacer → comprobar → recompensa (cromos para el álbum de la unidad).',
      'Units that follow what they study at school. Each lesson: explore (tap and listen) → do → check → reward (cards for the unit album).'),
    tips: L('Consells per als adults', 'Consejos para los adultos', 'Tips for adults'),
    installTitle: L('Instal·lau-lo com una app', 'Instaladlo como una app', 'Install it as an app'),
    installLead: L(
      "A la pantalla d'inici, el laboratori s'obre a pantalla completa, com una app, i funciona sense connexió.",
      'En la pantalla de inicio, el laboratorio se abre a pantalla completa, como una app, y funciona sin conexión.',
      'On the home screen, the lab opens full screen, like an app, and works offline.'),
    install: L("Instal·la el laboratori", 'Instala el laboratorio', 'Install the lab'),
    // Share a prize: a card made on this device (kit/share.js), only with what is chosen here
    trophyTitle: L('Compartiu un premi', 'Compartid un premio', 'Share a prize'),
    trophyLead: L(
      "Feis una imatge d'un premi de l'illa, amb les Mellis de festa, per enviar-la a qui vulgueu. Només hi surt el que triau aquí: cap nom si no l'escriviu vosaltres, i mai cap foto. No s'envia res fins que la compartiu.",
      'Haced una imagen de un premio de la isla, con las Mellis de fiesta, para enviarla a quien queráis. Solo sale lo que elijáis aquí: ningún nombre si no lo escribís vosotros, y nunca una foto. No se envía nada hasta que la compartáis.',
      'Make a picture of a prize from the island, with the Mellis celebrating, to send to whoever you like. Only what you choose here goes on it: no name unless you type one, and never a photo. Nothing is sent until you share it.'),
    trophyPick: L('Quin premi?', '¿Qué premio?', 'Which prize?'),
    trophyName: L('Un nom a la targeta (opcional, no es desa)', 'Un nombre en la tarjeta (opcional, no se guarda)', 'A name on the card (optional, not saved)'),
    trophyMake: L('Fes la targeta', 'Haz la tarjeta', 'Make the card'),
    trophyNone: L(
      'Quan guanyin alguna cosa als jocs, aquí podreu compartir-ne el premi.',
      'Cuando ganen algo en los juegos, aquí podréis compartir su premio.',
      'When a prize has been won in the games, you can share it here.'),
    prizeTitle: L('Mira quin premi!', '¡Mira qué premio!', 'Look at this prize!'),
    prizeTitleName: L('Mira quin premi ha guanyat {name}!', '¡Mira qué premio ha ganado {name}!', 'Look at the prize {name} has won!'),
    prizeGold: L("🥇 Un premi d'or", '🥇 Un premio de oro', '🥇 A golden prize'),
  };

  // Backup (Kit.backup, set up in shared/app.js): the kit's section, in this page's words for the parents.
  Kit.strings({
    bkTitle: L('Feis-ne una còpia', 'Haced una copia', 'Keep a copy'),
    bkHint: L(
      "El progrés, els premis, les fotos, les emissions de la Ràdio Mellis i els ajustos del laboratori es desen només en aquest dispositiu. Desau-ne una còpia en un fitxer de tant en tant, o per passar-la a un altre dispositiu. Les emissions hi entren fins a 20 MB d'àudio i portades (les més noves primer).",
      'El progreso, los premios, las fotos, las emisiones de Radio Mellis y los ajustes del laboratorio se guardan solo en este dispositivo. Guardad una copia en un archivo de vez en cuando, o para pasarla a otro dispositivo. Las emisiones entran hasta 20 MB de audio y portadas (las más nuevas primero).',
      "The lab's progress, prizes, photos, Radio Mellis shows and settings are saved only on this device. Keep a copy in a file now and then, or to move it to another device. Shows go in up to 20 MB of audio and covers (newest first)."),
    bkExport: L('Exporta les dades', 'Exportar los datos', 'Export the data'),
    bkNever: L("Encara no n'heu desat cap còpia.", 'Aún no habéis guardado ninguna copia.', 'No copy saved yet.'),
    bkAsk: L("Voleu canviar les dades d'aquest dispositiu per les de la còpia?", '¿Cambiar los datos de este dispositivo por los de la copia?', 'Replace the data on this device with the copy?'),
    bkReplace: L('Sí, canvia les dades', 'Sí, cambiar los datos', 'Yes, replace the data'),
  });
  // The voice (Kit.speech): the phone's voice for everything that is not recorded, in this page's words for the parents.
  Kit.strings({
    spHint: L(
      "Moltes frases de les Mellis estan gravades i sonen sempre igual. La resta (com el que canvia: noms, nombres...) la llegeix la veu del dispositiu: triau la que més us agradi. El botó 🔊 de dalt ho silencia tot.",
      'Muchas frases de las Mellis están grabadas y suenan siempre igual. El resto (como lo que cambia: nombres, números...) lo lee la voz del dispositivo: elegid la que más os guste. El botón 🔊 de arriba lo silencia todo.',
      "Many of the Mellis' lines are recorded and always sound the same. The device's voice reads the rest (such as whatever changes: names, numbers...): pick the one you like best. The 🔊 button at the top mutes everything."),
  });
  // Who the recorded voices are: made by a computer (the Catalan model's licence asks to say so), and the credit that the public voice
  // behind the Catalan and the Spanish one asks for (CC BY-SA 4.0). docs/DEVELOPMENT.md, "Licences", has the why: do not drop a part of it.
  const A = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  const F5 = A('https://huggingface.co/BSC-LT/F5-CaTTS', 'F5-CaTTS'), CHATTER = A('https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es', 'Chatterbox Multilingual (es-es)'), MING = A('https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B', 'Ming-3.0-tts');
  const SLR = A('https://www.openslr.org/69/', 'OpenSLR 69'), BYSA = A('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0');
  const VOICE_CREDIT = L(
    `Les veus gravades estan fetes amb ordinador: no hi llegeix cap persona. La catalana surt del model ${F5}, del Barcelona Supercomputing Center, i la castellana, del model ${CHATTER}, de Resemble AI (MIT). Totes dues parteixen d'una veu pública d'${SLR} (© 2018, 2019 Google, ${BYSA}), modificada, i les seves gravacions es comparteixen amb la mateixa llicència. L'anglesa és una de les veus que ja duu el model ${MING}, d'inclusionAI (MIT).`,
    `Las voces grabadas están hechas con ordenador: no lee ninguna persona. La catalana sale del modelo ${F5}, del Barcelona Supercomputing Center, y la castellana, del modelo ${CHATTER}, de Resemble AI (MIT). Las dos parten de una voz pública de ${SLR} (© 2018, 2019 Google, ${BYSA}), modificada, y sus grabaciones se comparten con la misma licencia. La inglesa es una de las voces que ya trae el modelo ${MING}, de inclusionAI (MIT).`,
    `The recorded voices are made by a computer: nobody is reading. The Catalan one comes from the ${F5} model, by the Barcelona Supercomputing Center, and the Spanish one from the ${CHATTER} model, by Resemble AI (MIT). Both are based on a public voice from ${SLR} (© 2018, 2019 Google, ${BYSA}), modified, and their recordings are shared under the same licence. The English one is one of the voices built into the ${MING} model, by inclusionAI (MIT).`);
  // The kit's short messages (a copy saved) show in the backup panel, like this page's own "Link copied".
  Kit.config({
    toast: (text) => {
      $('backup-msg').textContent = text;
      $('backup-msg').hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { $('backup-msg').hidden = true; }, 3500);
    },
  });
  let toastTimer = 0;

  const IDEA = [
    ['🧒', L(
      'Va néixer per a dues germanes bessones de 7 anys (les Mellis) i el compartim amb tothom qui el vulgui emprar.',
      'Nació para dos hermanas gemelas de 7 años (las Mellis) y lo compartimos con quien quiera usarlo.',
      'It was made for 7-year-old twin sisters (the Mellis) and is shared with anyone who wants to use it.')],
    ['🏫', L(
      "Molts jocs segueixen el que es treballa a l'escola (en català), amb castellà i anglès sempre a un toc.",
      'Muchos juegos siguen lo que se trabaja en la escuela (en catalán), con castellano e inglés siempre a un toque.',
      'Many games follow what is done at school (in Catalan), with Spanish and English always one tap away.')],
    ['🧠', L(
      'Endevinar no surt a compte: no hi ha pistes, i les estrelles es guanyen pensant. Si s\'equivoca dues vegades, el joc ensenya la resposta i continua.',
      'Responder al azar no sale a cuenta: no hay pistas, y las estrellas se ganan pensando. Si se equivoca dos veces, el juego enseña la respuesta y sigue.',
      "Guessing doesn't pay: there are no hints, and stars are earned by thinking. After two misses, the game shows the answer and moves on.")],
    ['🏝️', L(
      "Cada partida acabada duu un premi a l'illa de les Mellis. Amb més estrelles, el premi aprèn un truc o es torna d'or. No hi ha sort ni ratxes, i mai no es perd res.",
      'Cada partida terminada lleva un premio a la isla de las Mellis. Con más estrellas, el premio aprende un truco o se vuelve de oro. No hay suerte ni rachas, y nunca se pierde nada.',
      'Every finished round brings a prize to Mellis Island. With more stars, the prize learns a trick or turns gold. There is no luck, there are no streaks, and nothing is ever lost.')],
    ['🔒', L(
      "Sense anuncis, sense comptes i sense compres. Fotos, gravacions i progrés es queden al dispositiu; no s'envia res enlloc.",
      'Sin anuncios, sin cuentas y sin compras. Fotos, grabaciones y progreso se quedan en el dispositivo; no se envía nada a ningún sitio.',
      'No ads, no accounts, no purchases. Photos, recordings and progress stay on the device; nothing is sent anywhere.')],
    ['📲', L(
      "Funciona sense connexió i es pot instal·lar com una app: just a dalt teniu com fer-ho.",
      'Funciona sin conexión y se puede instalar como una app: justo arriba tenéis cómo hacerlo.',
      'Works offline and can be installed as an app: see just above for how.')],
  ];

  const TIPS = [
    ['👀', L(
      "Les primeres vegades, posau-vos al seu costat i demanau-li que us expliqui què fa: explicar-ho també és aprendre.",
      'Las primeras veces, sentaos al lado y pedidle que os explique qué hace: explicarlo también es aprender.',
      'The first few times, sit alongside and ask them to explain what they are doing: explaining is learning too.')],
    ['📻', L(
      'Ràdio Mellis i el Passaport lector són per jugar-hi en família, amb llibres de paper de veritat.',
      'Radio Mellis y el Pasaporte lector son para jugar en familia, con libros de papel de verdad.',
      'Radio Mellis and the Reading Passport are made for the whole family, with real paper books.')],
    ['💛', L(
      'Després de Bons amics, demanau: "I tu, què hauries fet?". Les històries són un bon punt de partida per parlar d\'emocions.',
      'Después de Buenos amigos, preguntad: "¿Y tú qué habrías hecho?". Las historias son un buen punto de partida para hablar de emociones.',
      'After Good Friends, ask: "What would you have done?". The stories are a good way into talking about feelings.')],
    ['🌍', L(
      "Canviau la llengua amb les banderes de dalt: textos i veus canvien alhora. Jugar en una altra llengua és una bona pràctica.",
      'Cambiad el idioma con las banderas de arriba: textos y voces cambian a la vez. Jugar en otro idioma es una buena práctica.',
      'Switch language with the flags at the top: texts and voices change together. Playing in another language is good practice.')],
    ['🗣️', L(
      "Si en català la veu sona amb accent castellà, el dispositiu no té veu catalana. Android: Configuració → cercau \"Text a veu\" → motor \"Serveis de veu de Google\" → ⚙️ → Instal·la dades de veu → Català (als Samsung, canviau primer el motor a Google). iPhone/iPad: Configuració → Accessibilitat → Contingut parlat → Veus → Català → baixau-ne una. Després, recarregau el laboratori.",
      'Si en catalán la voz suena con acento castellano, el dispositivo no tiene voz catalana. Android: Ajustes → buscad "Texto a voz" → motor "Servicios de voz de Google" → ⚙️ → Instalar datos de voz → Catalán (en los Samsung, cambiad antes el motor a Google). iPhone/iPad: Ajustes → Accesibilidad → Contenido leído → Voces → Catalán → descargad una. Después, recargad el laboratorio.',
      'If the Catalan voice sounds Spanish, the device has no Catalan voice. Android: Settings → search "Text-to-speech" → engine "Speech Services by Google" → ⚙️ → Install voice data → Catalan (on Samsung, switch the engine to Google first). iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → Catalan → download one. Then reload the lab.')],
    ['⏱️', L(
      'Les partides són curtes (5–10 minuts). Millor una estona cada dia que una sessió llarga.',
      'Las partidas son cortas (5–10 minutos). Mejor un rato cada día que una sesión larga.',
      'Rounds are short (5–10 minutes). A little every day works better than one long session.')],
  ];

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const points = (list) => list.map(([icon, text]) =>
    `<li><span class="pi">${icon}</span><span>${esc(M.t(text))}</span></li>`).join('');
  // A game that knows how to begin by itself (go): its first round, the one that teaches it, again
  const card = (g) => `
    <div class="card" style="border-left-color:${g.color}">
      <a class="game" href="../${g.path}">
        <span class="icon">${g.icon}</span>
        <div>
          <h4>${esc(M.t(g.name))}</h4>
          <p>${esc(M.t(g.guide || g.tagline))}</p>
        </div>
      </a>
      ${g.go ? `<a class="first" href="../${g.path}?go=1">▶️ ${esc(M.t(T.first))}</a>` : ''}
    </div>`;

  function render() {
    document.title = `${M.t(T.title)} · Laboratorio Mellis`;
    $('title').textContent = M.t(T.title);
    $('h-title').textContent = M.t(T.h);
    $('lead').textContent = M.t(T.lead);
    ['open-label', 'open-label-2'].forEach((id) => { $(id).textContent = M.t(T.open); });
    ['share-label', 'share-label-2'].forEach((id) => { $(id).textContent = M.t(T.share); });
    $('idea-title').textContent = M.t(T.idea);
    $('idea').innerHTML = points(IDEA);
    // By school subject, like the regions of the island; the school-unit note goes with the 🌍 lessons
    const all = [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
    $('shelves').innerHTML = window.MELLIS_SHELVES.map((sh) => `<h3 class="sec">${sh.icon} ${esc(M.t(sh.name))}</h3>
      ${sh.id === 'world' ? `<p class="sec-note">${esc(M.t(T.learnNote))}</p>` : ''}
      <div class="cards">${all.filter((g) => g.shelf === sh.id).map(card).join('')}</div>`).join('');
    $('tips-title').textContent = M.t(T.tips);
    $('tips').innerHTML = points(TIPS);
    $('install-title').textContent = M.t(T.installTitle);
    $('install-lead').textContent = M.t(T.installLead);
    $('install-label').textContent = M.t(T.install);
    $('install-help').textContent = M.installHelp();
    $('voice-title').textContent = Kit.t('spVoice');
    Kit.speech.section($('voice')); // the voices of the language in use
    $('voice-credit').innerHTML = M.t(VOICE_CREDIT);
    renderTrophies();
    $('backup-title').textContent = Kit.t('bkTitle');
    if (!$('backup').querySelector('.kit-bk-confirm')) Kit.backup.section($('backup'));
  }

  // Install: the browser's own prompt where it has one (Chrome, Android); elsewhere (every iPhone
  // browser, Firefox…) the button shows the steps by hand. Nothing to show once it runs as an app.
  let canPrompt = false;
  $('install-panel').hidden = M.standalone();
  M.onInstallable((can) => { canPrompt = can; });
  $('install-btn').addEventListener('click', () => {
    if (canPrompt) { M.install(); return; }
    $('install-help').hidden = !$('install-help').hidden;
  });

  // Share this page's link (the native share sheet: WhatsApp, mail…), or copy it.
  async function share() {
    if (await M.share(M.t(T.shareText), new URL('./', location.href).href) !== 'copied') return;
    $('copied').textContent = M.t(T.copied);
    $('copied').hidden = false;
    setTimeout(() => { $('copied').hidden = true; }, 2500);
  }
  // ---------- Share a prize: a card (kit/share.js) with the twins celebrating, a prize of the island and its game ----------
  // The grown-ups' place in the lab. Only what is chosen on this page goes on the card: the
  // prize and the game, and a name only when one is typed for it (never saved). The kit shows the card before it is sent.
  const games = () => [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
  const W = M.world;
  // The prizes of L'illa de les Mellis, corner by corner, golden ones first (a corner's file comes when it has something to show)
  const corners = () => W.joined().filter((g) => W.def(g.id) && W.read(g.id).have).map((g) => {
    const lv = W.levels(g.id);
    return { g, d: W.def(g.id), prizes: W.def(g.id).prizes.filter((p) => lv[p.id]).map((p) => ({ p, level: lv[p.id] })).sort((a, b) => b.level - a.level) };
  });
  Promise.all(W.joined().filter((g) => W.read(g.id).have).map((g) => W.load(g.id).catch(() => {}))).then((got) => { if (got.length) renderTrophies(); });
  function renderTrophies() {
    $('trophy-title').textContent = M.t(T.trophyTitle);
    $('trophy-lead').textContent = M.t(T.trophyLead);
    $('trophy-pick-label').textContent = M.t(T.trophyPick);
    $('trophy-name-label').textContent = M.t(T.trophyName);
    $('trophy-btn-label').textContent = M.t(T.trophyMake);
    $('trophy-none').textContent = M.t(T.trophyNone);
    const pick = $('trophy-pick'), was = pick.value;
    pick.innerHTML = '';
    const option = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };
    const group = (label, options) => { const o = document.createElement('optgroup'); o.label = label; o.append(...options); pick.append(o); };
    for (const { g, d, prizes } of corners()) group(`🏝️ ${M.t(d.name)}`, prizes.map(({ p, level }) => option(`${g.id}/${p.id}`, `${M.t(p.name)} ${'⭐'.repeat(level)}`)));
    const any = !!pick.options.length;
    if ([...pick.options].some((o) => o.value === was)) pick.value = was;
    $('trophy-form').hidden = !any;
    $('trophy-none').hidden = any;
  }
  // The twins cheering, as a picture of their own (the arms are drawn by the lab's CSS on the page: here inline).
  let appUrl = '';
  Kit.app().then((j) => { appUrl = (j && j.url) || ''; }).catch(() => {});
  const ARMS = '<style>.arm-o{fill:none;stroke:#3a3a5c;stroke-width:20;stroke-linecap:round}.arm{fill:none;stroke:#fff;stroke-width:14;stroke-linecap:round}</style>';
  const twins = (pose) => M.mascotsSVG(pose).replace(/(<svg[^>]*>)/, `$1${ARMS}`);
  // The twins with a prize of the island beside them, as one drawing. The gold is a filter inside the picture (Safari does not
  // take the page's one there), with the same recipe as shared/world.js.
  const GILD = '<filter id="gild" color-interpolation-filters="sRGB"><feColorMatrix values=".393 .769 .189 0 0 .349 .686 .168 0 0 .272 .534 .131 0 0 0 0 0 1 0"/><feColorMatrix type="saturate" values="3.6"/><feColorMatrix type="hueRotate" values="-9"/><feComponentTransfer><feFuncR type="linear" slope="1.12"/><feFuncG type="linear" slope="1.12"/><feFuncB type="linear" slope="1.12"/></feComponentTransfer></filter>';
  // The same gold as W.pic: golden towards the edges, its own colours in the middle, and the crown.
  const EDGE = '<radialGradient id="gm" cx=".5" cy=".6" r=".6"><stop offset=".34" stop-color="#000"/><stop offset=".84" stop-color="#fff"/></radialGradient><mask id="gk" maskUnits="userSpaceOnUse" x="244" y="54" width="144" height="144"><rect x="244" y="54" width="144" height="144" fill="url(#gm)"/></mask>';
  function withPrize(id, prize, level) {
    const svg = W.svgOf(id, prize, level), box = (/viewBox="([^"]+)"/.exec(svg) || [0, '0 0 100 100'])[1], own = W.def(id).gild === false;
    const pic = `<svg x="252" y="62" width="128" height="128" viewBox="${box}" overflow="visible">${svg.replace(/^[^<]*<svg[^>]*>/, '')}`;
    return (pose) => twins(pose).replace('viewBox="40 20 220 175"', 'viewBox="40 20 350 175"').replace(/<\/svg>\s*$/, `${level === 3 && !own ? `${GILD}${EDGE}${pic}<g mask="url(#gk)"><g filter="url(#gild)">${pic}</g></g>${W.CROWN.replace('<svg class="w-crown"', '<svg x="293" y="34" width="46" height="36"')}` : pic}</svg>`);
  }
  // What goes on the card: the headline (with the typed name, if any), the stars, the prize, its game. key: '<game>/<prize>'
  function trophyCard(key, name) {
    const [id, prize] = key.split('/'), who = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    const g = games().find((x) => x.id === id), p = W.prize(id, prize), level = p && W.levels(id)[prize];
    if (!g || !level) return null;
    const title = who ? M.t(T.prizeTitleName).replace('{name}', who) : M.t(T.prizeTitle);
    const lines = [`${g.icon} ${M.t(g.name)}`, level === 3 ? M.t(T.prizeGold) : ''].filter(Boolean);
    return {
      title, value: '⭐'.repeat(level), label: M.t(p.name), lines, pose: 'cheer', mascot: withPrize(id, prize, level), colors: accent(),
      file: `laboratorio-mellis-${id}.png`,
      text: [title, `${M.t(p.name)} ${'⭐'.repeat(level)}`, ...lines, playIt()].filter(Boolean).join('\n'),
    };
  }
  // The big number in the lab's pink (app.json's theme colour is the pale page colour, too light to read on the card).
  const accent = () => ({ accent: window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? '#ff8cc6' : '#c2187a' });
  const playIt = () => (appUrl ? Kit.t('shPlay', { name: M.NAME, url: appUrl }) : '');
  $('trophy-btn').addEventListener('click', () => {
    const spec = trophyCard($('trophy-pick').value, $('trophy-name').value);
    if (spec) Kit.share.open(spec);
  });
  M.trophyCard = trophyCard; // for the tests

  $('share').addEventListener('click', share);
  $('share-2').addEventListener('click', share);

  M.mountControls($('controls'));
  $('mascots').innerHTML = M.mascotsSVG('wave');
  M.onLang(render);
  render();
  // An address that asks for the card (#trophy-share): the panel, once the page above it is drawn
  if (location.hash === '#trophy-share') requestAnimationFrame(() => $('trophy-share').scrollIntoView({ block: 'start' }));
})();
