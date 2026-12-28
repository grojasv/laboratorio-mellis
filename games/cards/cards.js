// La baralla de la Pica — family cooperative card game hosted by Pica the magpie dealer.
// Storage: mellis.cards.album ({ [cardId]: 1 | 2 }), mellis.passport.family (shared with Passaport lector & Ràdio Mellis).
(function () {
  const M = window.Mellis;
  const E = window.PICA_ENGINE;
  const L = (ca, es, en) => ({ ca, es, en });
  const UI = (ca, es, en) => ({ ca, es, en }); // visual-only labels (not spoken aloud, so not recorded)
  const ALBUM_KEY = 'mellis.cards.album';
  const FAMILY_KEY = 'mellis.passport.family';
  const query = location.search ? new URLSearchParams(location.search) : null;
  const firstVisit = query?.get('go') === '1';
  const TOTAL_TARGETS = firstVisit ? 3 : 5;
  const preview = !firstVisit && query?.get('fixture') === '1' && ['pack', 'exchange'].includes(query.get('show')) && query.get('show');
  let sampleAlbum = {};

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let speech = Promise.resolve();
  const say = (text, lang) => (speech = new Promise((onend) => M.speak(M.spoken(text), lang || M.lang, { onend })));

  const TEXT = {
    title: UI('La baralla de la Pica', 'La baraja de Pica', "Pip's Card Deck"),
    greeting: UI('Qui juga?', '¿Quién juega?', "Who's playing?"),
    who: UI('2 o 3', '2 o 3', '2 or 3'),
    adultOn: UI('🎓 Adult al final', '🎓 Adulto al final', '🎓 Grown-up last'),
    adultOff: UI('🔄 Torns lliures', '🔄 Turnos libres', '🔄 Free turns'),
    deck: UI('Baralla', 'Baraja', 'Deck'),
    starter: UI('🌱 Inicial', '🌱 Inicial', '🌱 Starter'),
    expert: UI('⭐ Expert', '⭐ Experto', '⭐ Expert'),
    start: UI('Som-hi!', '¡Vamos!', "Let's play!"),
    targetLabel: UI('Objectiu', 'Objetivo', 'Target'),
    market: UI('Canvia cartes', 'Cambia cartas', 'Swap cards'),
    play: UI('Ho comprovam?', '¿Lo comprobamos?', 'Check our cards!'),
    swapHint: UI('Tria una carta!', '¡Elige una carta!', 'Pick a card!'),
    swapPick: UI('Quina canvies?', '¿Cuál cambias?', 'Which one will you swap?'),
    next: UI('Seguim!', '¡Seguimos!', 'Next!'),
    adultWait: L('Primer juguen les nines!', '¡Primero juegan las niñas!', 'Children play first!'),
    praise: [
      L('Genial! Quin equip!', '¡Genial! ¡Qué equipazo!', 'Brilliant! What a team!'),
      L('Ben jugat! Seguim!', '¡Bien jugado! ¡Seguimos!', 'Well played! Next one!'),
      L('Molt bé! Ho heu clavat!', '¡Muy bien! ¡Lo habéis clavado!', 'Well done! Just perfect!'),
      L('Fantàstic! Quina jugada!', '¡Fantástico! ¡Menuda jugada!', 'Fantastic! Great move!'),
    ],
    revealPrefix: UI('Una jugada bona era:', 'Una jugada buena era:', 'One way to do it:'),
    revealMarket: UI('(canviant al mercat)', '(cambiando en el mercado)', '(with a market swap)'),
    packIntro: L('Brutal! Obriu el sobre totes juntes!', '¡Genial! ¡Abrid el sobre todas juntas!', 'Yay! Open the pack together!'),
    firstOpen: L('Jugam juntes! Tria una carta del mateix color que la meva!', '¡Jugamos juntas! ¡Elige una carta del mismo color que la mía!', "Let's play together! Pick a card the same colour as mine!"),
    firstSwap: L('Dues cartes iguals! No la tens? Canvia una carta amb la taula!', '¡Dos cartas iguales! ¿No la tienes? ¡Cambia una carta con la mesa!', 'Two matching numbers! Not in your hand? Swap a card with the table!'),
    firstPack: L('Brutal! Obre el teu primer sobre!', '¡Genial! ¡Abre tu primer sobre!', 'Yay! Open your first pack!'),
    picaSeat: UI('♠️ Pica', '♠️ Pica', '♠️ Pip'),
    youSeat: UI('👧 Tu', '👧 Tú', '👧 You'),
    packBrand: UI('Cromos de Meravelles', 'Cromos de Maravillas', 'Wonder Cards'),
    ripSteps: [
      UI('1, 2, 3… Obre!', '¡1, 2, 3… Abre!', '1, 2, 3… Open!'),
      UI('2… Més fort!', '¡2… Más fuerte!', '2… Harder!'),
      UI('3… OBRE!', '¡3… ABRE!', '3… RIP IT!'),
    ],
    quips: [
      L('Crau, crau! A les garses ens encanten les cartes brillants!', '¡Crau, crau! ¡A las urracas nos encantan las cartas brillantes!', 'Chack, chack! Magpies love shiny cards!'),
      L('Si jugau en equip, no hi ha objectiu que se us resisteixi!', '¡Si jugáis en equipo, ningún objetivo se os resiste!', 'Play as a team and you can beat any target!'),
      L('Remenam bé… quins cromos sortiran avui?', 'Barajamos bien… ¿qué cromos saldrán hoy?', "Let's shuffle… which Wonder Cards will pop out today?"),
    ],
    tapCard: UI('Toca!', '¡Toca!', 'Tap!'),
    packTapAll: L('Toca cada cromo per girar-lo!', '¡Toca cada cromo para darle la vuelta!', 'Tap each card to flip it!'),
    packDone: L('Cap al niu!', '¡Al nido!', 'To the nest!'),
    badgeNew: UI('NOU!', '¡NUEVO!', 'NEW!'),
    badgeFused: UI("✨ FUSIÓ D'OR!", '✨ ¡FUSIÓN DE ORO!', '✨ GOLD FUSION!'),
    badgeGold: UI("✨ CROMO D'OR!", '✨ ¡CROMO DE ORO!', '✨ GOLDEN FOIL!'),
    badgeExtra: UI("✨ JA ÉS D'OR!", '✨ ¡YA ES DE ORO!', '✨ ALREADY GOLD!'),
    albumTitle: UI("L'àlbum de la Pica", 'El álbum de Pica', "Pip's Wonder Album"),
    rarity: {
      common: UI('Comú · Plata', 'Común · Plata', 'Common · Silver'),
      rare: UI('Rar · Holo', 'Raro · Holo', 'Rare · Holo'),
      legendary: UI('Llegendari', 'Legendario', 'Legendary'),
    },
  };

  // ---------- Host: Pica the cheeky magpie dealer (garsa / Pica pica) ----------
  function picaSVG() {
    const INK = 'var(--ink, #3a3a5c)';
    return `<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Tail feathers -->
      <path d="M26 78 L8 96 L20 100 L38 84 Z" fill="#1e2a4a" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M22 84 L12 96" stroke="#2ec4b6" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Tiny fan of cards in left wing -->
      <g transform="translate(8 46) rotate(-18)">
        <rect x="0" y="6" width="16" height="22" rx="4" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
        <rect x="7" y="2" width="16" height="22" rx="4" fill="#ff6fb5" stroke="${INK}" stroke-width="2.5" transform="rotate(14 15 14)"/>
      </g>
      <!-- Body -->
      <ellipse cx="58" cy="70" rx="28" ry="26" fill="#232842" stroke="${INK}" stroke-width="3.5"/>
      <!-- White magpie belly -->
      <ellipse cx="62" cy="74" rx="18" ry="18" fill="#ffffff"/>
      <!-- Iridescent blue-teal wing -->
      <path d="M32 62 Q24 80 42 86 Q50 76 46 62 Z" fill="#2ec4b6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 66 Q33 75 41 78" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <!-- Head -->
      <circle cx="58" cy="40" r="22" fill="#232842" stroke="${INK}" stroke-width="3.5"/>
      <!-- Cute rosy cheeks -->
      <circle cx="44" cy="47" r="4" fill="#ff6fb5" opacity=".75"/>
      <circle cx="72" cy="47" r="4" fill="#ff6fb5" opacity=".75"/>
      <!-- Eyes (animated by shared/app.js data-host) -->
      <g class="eyes">
        <circle cx="49" cy="40" r="5.5" fill="#ffffff"/>
        <circle cx="50.5" cy="40" r="2.8" fill="#1b1b32"/>
        <circle cx="51.6" cy="38.8" r="1.1" fill="#ffffff"/>
        <circle cx="67" cy="40" r="5.5" fill="#ffffff"/>
        <circle cx="68.5" cy="40" r="2.8" fill="#1b1b32"/>
        <circle cx="69.6" cy="38.8" r="1.1" fill="#ffffff"/>
      </g>
      <!-- Yellow beak -->
      <path d="M54 45 L62 45 L58 54 Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Emerald dealer visor + golden spade -->
      <path d="M35 28 Q58 14 81 28 L86 35 Q58 25 30 35 Z" fill="#3fb36b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M38 25 Q58 15 78 25" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="58" cy="23" r="6" fill="#ffd23f" stroke="${INK}" stroke-width="2.2"/>
      <path d="M58 19 C55 22 54 24 56 25.5 C57 26 58 25 58 24.5 C58 25 59 26 60 25.5 C62 24 61 22 58 19 Z" fill="#232842"/>
      <!-- Little feet -->
      <path d="M48 94 L45 103 M48 94 L52 103 M68 94 L65 103 M68 94 L72 103" stroke="#ff9f1c" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;
  }

  // ---------- Family helpers (reuses mellis.passport.family like games/radio) ----------
  const ADULT_EMOJIS = new Set(['👩', '👨', '🧑', '👩‍🦰', '👨‍🦰', '👩‍🦱', '👨‍🦱', '👵', '👴', '🧔']);
  function getFamily() {
    const f = M.store.get(FAMILY_KEY, null);
    return f && f.length >= 2 ? f : [
      { id: 'm1', e: '👧', name: '' },
      { id: 'm2', e: '👧🏻', name: '' },
      { id: 'm3', e: '👩', name: '' },
      { id: 'm4', e: '👨', name: '' },
    ];
  }
  const memberLabel = (m) => (m.name ? `${m.e} ${m.name}` : m.e);
  const memberShort = (m) => (m.name ? `${m.e} ${m.name}` : m.e);

  function getWonders() {
    return (window.PICA_WONDERS || []).slice().sort((a, b) => a.num - b.num);
  }
  const cardSaid = (c) => `${M.t(c.name)}. ${M.t(c.fact)}`;
  // Every line this page builds from its cards, in M.lang, so each can be recorded (speech/phrases.mjs). A new way to build one goes here too.
  // The words' deck speaks English on every screen, so its words are English lines.
  window.MELLIS_LINES = () => [...getWonders().map(cardSaid), ...(M.lang === 'en' ? E.WORD_TUPLES.map(([, en]) => en) : [])];

  function getAlbum() {
    return preview ? sampleAlbum : M.store.get(ALBUM_KEY, {});
  }
  function saveAlbum(a) {
    if (preview) sampleAlbum = a;
    else M.store.set(ALBUM_KEY, a);
  }

  // ---------- State ----------
  const state = {
    screen: 'setup',
    family: getFamily(),
    selectedIds: [],
    adultLast: true,
    adultId: null,
    deck: 'numbers',
    difficulty: 'starter',
    // Play session
    players: [],
    rounds: [],
    results: [],     // 'won' | 'missed' | null per target
    roundIdx: 0,
    hands: [],
    market: [],
    slots: [],       // array of card | null, one per player
    activePlayer: 0,
    selectedMarket: -1,
    busy: false,
    reveal: null,
    // Pack
    packStars: 3,
    packRipStep: 0,
    packDrawn: [],
    packFlipped: [],
    lastFlippedIdx: -1,
    justDealt: false,
    lastLandedSlot: -1,
    lastSwappedHand: -1,
    lastSwappedMarket: -1,
    // Album
    albumSet: 'wonders',
    albumReturnTo: 'setup',
    modalCard: null,
    // First visit (?go=1)
    firstAvoid: null,
    guide: '',
    guidedPlay: false,
    guidedSwap: false,
    goalMissed: false,
  };

  // Pick initial 3 players (or 2 if family only has 2)
  state.selectedIds = state.family.slice(0, Math.min(3, state.family.length)).map((m) => m.id);
  function ensureAdultId() {
    const picked = state.family.filter((m) => state.selectedIds.includes(m.id));
    const adult = picked.find((m) => ADULT_EMOJIS.has(m.e));
    state.adultId = adult ? adult.id : null;
  }
  ensureAdultId();

  // ---------- Mellis Rule ----------
  const round = M.round({
    heartsEl: $('hearts'),
    onOut() {
      startSession();
    },
  });

  // ---------- Screen switching ----------
  const SCREENS = ['setup', 'play', 'pack', 'album'];
  function showScreen(name) {
    state.screen = name;
    SCREENS.forEach((s) => { $(s).hidden = s !== name; });
    document.body.dataset.screen = name;
    window.scrollTo(0, 0);
  }

  // ---------- Play-card rendering ----------
  function cardLabel(card) {
    if (card.kind === 'number') return String(card.value);
    if (card.kind === 'word') return card.en;
    return M.t(card.label);
  }

  function cardShortPill(card) {
    if (card.kind === 'number') return `${card.icon}${card.value}`;
    if (card.kind === 'word') return `${card.emoji} ${card.en}`;
    return card.emoji ? `${card.emoji}` : '🦎';
  }

  function playCardHTML(card, opts) {
    const o = opts || {};
    const cls = ['play-card'];
    if (o.compact) cls.push('compact');
    if (o.selected) cls.push('selected');
    if (o.placed) cls.push('placed');
    if (o.dealt) cls.push('dealt');
    if (o.swapped) cls.push('swapped');
    if (o.firstTouch) cls.push('first-touch');
    const style = `--c:${card.color || '#2ec4b6'}${o.di != null ? `;--di:${o.di}` : ''}`;
    if (card.kind === 'number') {
      return `<button class="${cls.join(' ')}" type="button" style="${style}" ${o.attrs || ''}>
        <span class="c-corner">${card.icon}</span>
        <span class="c-wm" aria-hidden="true">${card.icon}</span>
        <span class="c-num">${card.value}</span>
        <span class="c-corner-br" aria-hidden="true">${card.icon}</span>
        <span class="c-bar"></span>
      </button>`;
    }
    if (card.kind === 'word') {
      const sub = M.lang === 'en' ? '' : (M.lang === 'ca' ? card.ca : card.es);
      return `<button class="${cls.join(' ')}" type="button" style="${style}" ${o.attrs || ''}>
        <span class="c-emo">${card.emoji}</span>
        <span class="c-lbl">${esc(card.en)}${sub && !o.compact ? '' : ''}</span>
        <span class="c-bar"></span>
      </button>`;
    }
    // nature (reuses Aprenem data: emoji or salamander svg)
    const pic = card.svg
      ? `<span class="c-svg">${card.svg}</span>`
      : `<span class="c-emo">${card.emoji}</span>`;
    return `<button class="${cls.join(' ')}" type="button" style="${style}" ${o.attrs || ''}>
      ${pic}
      <span class="c-lbl">${esc(M.t(card.label))}</span>
      <span class="c-bar"></span>
    </button>`;
  }

  // ---------- Wonder Card rendering ----------
  function wonderCardHTML(card, level) {
    const numStr = `#${String(card.num).padStart(2, '0')}`;
    if (!level) {
      return `<div class="w-card locked">
        <span class="w-num">${numStr}</span>
        <span class="w-q">?</span>
      </div>`;
    }
    const cls = ['w-card', card.rarity];
    if (level === 2) cls.push('gold');
    const starBadge = card.rarity === 'legendary' ? '🌈' : (card.rarity === 'rare' ? '💎' : '⭐');
    return `<div class="${cls.join(' ')}">
      <div class="w-top">
        <span class="w-num">${numStr}</span>
        <span class="w-badges">${level === 2 ? '✨' : ''}${starBadge}</span>
      </div>
      <div class="w-art">${card.svg}</div>
      <div class="w-name">${esc(M.t(card.name))}</div>
    </div>`;
  }

  // ---------- 1. Setup screen ----------
  function renderSetup() {
    $('title').textContent = M.t(TEXT.title);
    $('setup-say').textContent = M.t(TEXT.greeting);
    $('who-label').textContent = M.t(TEXT.who);
    $('deck-label').textContent = M.t(TEXT.deck);
    $('diff-starter').textContent = M.t(TEXT.starter);
    $('diff-expert').textContent = M.t(TEXT.expert);
    $('start-label').textContent = M.t(TEXT.start);

    M.world.shadow($('shadow'), 'cards');
    const album = getAlbum();
    const total = getWonders().length || 48;
    const have = Object.keys(album).length;
    $('album-badge').textContent = `${have}/${total}`;

    // Adult-plays-last toggle
    ensureAdultId();
    const aBtn = $('adult-rule-btn');
    aBtn.hidden = !state.adultId;
    aBtn.setAttribute('aria-pressed', String(state.adultLast));
    aBtn.textContent = M.t(state.adultLast ? TEXT.adultOn : TEXT.adultOff);

    // Family chips
    $('family-chips').innerHTML = state.family.map((m) => {
      const on = state.selectedIds.includes(m.id);
      const isAdult = on && state.adultLast && m.id === state.adultId;
      return `<button class="fam-chip${on ? ' on' : ''}${isAdult ? ' adult' : ''}" type="button" data-fid="${esc(m.id)}">
        <span>${esc(memberLabel(m))}</span>
        ${isAdult ? '<span class="fam-role">🎓</span>' : ''}
      </button>`;
    }).join('');

    // Difficulty
    $('diff-starter').classList.toggle('on', state.difficulty === 'starter');
    $('diff-expert').classList.toggle('on', state.difficulty === 'expert');

    // Decks
    $('decks').innerHTML = E.DECKS.map((d) => `
      <button class="deck-btn${state.deck === d.id ? ' on' : ''}" type="button" data-deck="${d.id}" style="--c:${d.color}">
        <span class="deck-ico">${d.icon}</span>
        <span class="deck-txt"><b>${esc(M.t(d.name))}</b><small>${esc(M.t(d.sub))}</small></span>
      </button>`).join('');

    $('start-btn').disabled = state.selectedIds.length < 2;
  }

  $('family-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('.fam-chip');
    if (!btn) return;
    const id = btn.dataset.fid;
    M.sounds.pop();
    const on = state.selectedIds.includes(id);
    if (on) {
      if (state.selectedIds.length > 2) state.selectedIds = state.selectedIds.filter((x) => x !== id);
    } else if (state.selectedIds.length < 3) {
      state.selectedIds.push(id);
    } else {
      // Swap out the oldest non-adult player so picking a new one feels effortless
      const drop = state.selectedIds.find((x) => x !== state.adultId) || state.selectedIds[0];
      state.selectedIds = [...state.selectedIds.filter((x) => x !== drop), id];
    }
    ensureAdultId();
    renderSetup();
  });

  $('adult-rule-btn').addEventListener('click', () => {
    M.sounds.pop();
    state.adultLast = !state.adultLast;
    renderSetup();
  });

  $('diff-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-diff]');
    if (!b) return;
    M.sounds.pop();
    state.difficulty = b.dataset.diff;
    renderSetup();
  });

  $('decks').addEventListener('click', (e) => {
    const b = e.target.closest('.deck-btn');
    if (!b) return;
    M.sounds.pop();
    state.deck = b.dataset.deck;
    renderSetup();
  });

  $('start-btn').addEventListener('click', () => {
    if (state.selectedIds.length < 2) return;
    M.sounds.pop();
    startSession();
  });

  // ---------- 2. Play session ----------
  function isAdultIdx(idx) {
    return state.adultLast && state.players[idx] && state.players[idx].id === state.adultId;
  }

  function kidsPlacedAll() {
    if (!state.adultLast) return true;
    return state.players.every((_, i) => isAdultIdx(i) || state.slots[i] !== null);
  }

  function isPlayerLocked(idx) {
    return isAdultIdx(idx) && !kidsPlacedAll();
  }

  function firstUnlockedPlayer(offset) {
    const n = state.players.length;
    for (let k = 0; k < n; k++) {
      const i = (offset + k) % n;
      if (!isPlayerLocked(i) && state.slots[i] === null) return i;
    }
    for (let k = 0; k < n; k++) {
      const i = (offset + k) % n;
      if (!isPlayerLocked(i)) return i;
    }
    return 0;
  }

  const seatLabel = (p) => (firstVisit ? M.t(p.seat) : memberShort(p));

  function targetPrompt(deal, idx) {
    if (!firstVisit) return M.t(deal.target.title);
    if (idx === 0) return M.t(TEXT.firstOpen);
    if (idx === 2 && state.market.some((c) => c.uid === deal.rightUid)) return M.t(TEXT.firstSwap);
    return M.t(deal.target.say || deal.target.title);
  }

  function startSession() {
    if (firstVisit) {
      const first = E.dealFirstRound(state.firstAvoid);
      state.firstAvoid = first.keys;
      state.players = [
        { id: 'pica', seat: TEXT.picaSeat },
        { id: 'me', seat: TEXT.youSeat },
      ];
      state.rounds = first.rounds;
      state.guidedPlay = false;
      state.guidedSwap = false;
    } else {
      state.players = state.family.filter((m) => state.selectedIds.includes(m.id));
      if (state.players.length < 2) state.players = state.family.slice(0, 2);
      state.rounds = E.dealSession({
        deck: state.deck,
        difficulty: state.difficulty,
        players: state.players.length,
        count: TOTAL_TARGETS,
      });
    }
    state.results = Array(TOTAL_TARGETS).fill(null);
    state.roundIdx = 0;
    round.start();
    showScreen('play');
    loadTarget(0);
  }

  function hopPicaPlay() {
    const el = $('pica-play');
    if (!el || M.calm) return;
    el.classList.remove('m-hop');
    void el.offsetWidth;
    el.classList.add('m-hop');
    setTimeout(() => el.classList.remove('m-hop'), 600);
  }

  function flyDealFromPica() {
    if (M.calm) return;
    const dealer = $('pica-play');
    const handEls = [...$('hand-cards').querySelectorAll('.play-card')];
    if (!dealer || !handEls.length) return;
    handEls.forEach((el, i) => {
      setTimeout(() => {
        M.fly(dealer, el, {
          html: '<span style="font-size:1.5rem">🃏</span>',
          ms: 260,
          lift: 22,
          scale: 0.9,
        });
      }, i * 65);
    });
  }

  function loadTarget(idx) {
    state.roundIdx = idx;
    const deal = state.rounds[idx];
    state.hands = deal.hands.map((h) => h.slice());
    state.market = deal.market.slice();
    state.slots = firstVisit ? [deal.hands[0][0], null] : state.players.map(() => null);
    state.selectedMarket = -1;
    state.busy = false;
    state.justDealt = !firstVisit || idx > 0;
    state.lastLandedSlot = firstVisit && idx > 0 ? 0 : -1;
    state.lastSwappedHand = -1;
    state.lastSwappedMarket = -1;
    state.reveal = null;
    state.goalMissed = false;
    state.guide = firstVisit
      ? (idx === 0 ? 'pick' : (idx === 2 && !state.guidedSwap ? 'swap-market' : ''))
      : '';
    $('felt-banner').hidden = true;
    state.activePlayer = firstVisit ? 1 : firstUnlockedPlayer(idx % state.players.length);
    renderPlay();
    state.justDealt = false;
    // Tactile deal flip-in on the target card + Pica deals flying cards + 3-flip fan sound
    const tb = $('target-bar');
    tb.classList.remove('flip-in'); void tb.offsetWidth; tb.classList.add('flip-in');
    if (firstVisit && idx === 0) {
      // First touch waits patiently: no animation or chained timers before her first tap.
      M.sounds.flip();
    } else {
      hopPicaPlay();
      flyDealFromPica();
      if (firstVisit && !M.calm) {
        const slot0 = $('slots').querySelector('[data-slot="0"]');
        if (slot0) M.fly($('pica-play'), slot0, { html: '<span style="font-size:1.5rem">🃏</span>', ms: 260, lift: 22, scale: 0.9 });
      }
      M.sounds.flip();
      setTimeout(() => M.sounds.flip(), 90);
      setTimeout(() => M.sounds.flip(), 180);
    }
    say(targetPrompt(deal, idx));
  }

  function spawnFeltSparks() {
    if (M.calm) return;
    const felt = $('felt-table');
    if (!felt) return;
    const glyphs = ['✨', '⭐', '♠️', '🎉', '✨'];
    glyphs.forEach((g, i) => {
      const el = document.createElement('span');
      el.className = 'felt-spark';
      el.textContent = g;
      el.style.left = `${20 + i * 15}%`;
      el.style.top = '45%';
      el.style.setProperty('--dx', `${(i - 2) * 18}px`);
      el.style.setProperty('--dy', `${-42 - (i % 2) * 22}px`);
      felt.appendChild(el);
      setTimeout(() => el.remove(), 800);
    });
  }

  function renderPlay() {
    const deal = state.rounds[state.roundIdx];
    if (!deal) return;
    const wonCount = state.results.filter((r) => r === 'won').length;
    $('progress').innerHTML = Array.from({ length: TOTAL_TARGETS }, (_, i) => {
      const r = state.results[i];
      const now = i === state.roundIdx && r === null;
      const cls = r === 'won' ? ' done' : r === 'missed' ? ' missed' : now ? ' now' : '';
      const mark = r === 'won' ? '★' : r === 'missed' ? '✕' : '';
      return `<span class="pip${cls}">${mark}</span>`;
    }).join('');
    $('pouch-count').textContent = `${wonCount}/${TOTAL_TARGETS}`;
    $('pack-pouch').classList.toggle('glow', wonCount >= (firstVisit ? 2 : 3));
    $('target-ico').textContent = deal.target.icon;
    $('target-sub').textContent = `${M.t(TEXT.targetLabel)} ${state.roundIdx + 1}/${TOTAL_TARGETS}`;
    $('target-title').textContent = M.t(deal.target.title);
    $('market-label').textContent = `⇄ ${M.t(TEXT.market)}`;
    $('back-btn').hidden = firstVisit;
    $('teammates').hidden = firstVisit;
    $('play').querySelector('.turn-head').hidden = firstVisit;
    const marketWrap = $('play').querySelector('.market-wrap');
    marketWrap.hidden = firstVisit && !state.market.length;
    $('play').querySelector('.felt-dealer').classList.toggle('no-market', marketWrap.hidden);

    // Teammates' open hands (everyone except the active player)
    $('teammates').innerHTML = firstVisit ? '' : state.players.map((p, i) => {
      if (i === state.activePlayer) return '';
      const placedCard = state.slots[i];
      const pills = state.hands[i].map((c) => {
        const used = placedCard && placedCard.uid === c.uid;
        return `<span class="mini-pill${c.kind === 'word' ? ' mini-word' : ''}${used ? ' used' : ''}">${esc(c.kind === 'word' ? c.en : cardShortPill(c))}</span>`;
      }).join('');
      return `<div class="mate-chip${placedCard ? ' done' : ''}">
        <span class="mate-who">${esc(memberShort(p))}${isAdultIdx(i) ? '🎓' : ''}</span>
        <span class="mate-mini-hand">${pills}</span>
      </div>`;
    }).join('');

    // Felt slots (2 or 3)
    const slotsEl = $('slots');
    slotsEl.style.setProperty('--slots', String(state.players.length));
    slotsEl.innerHTML = state.players.map((p, i) => {
      const c = state.slots[i];
      const active = i === state.activePlayer;
      const landed = i === state.lastLandedSlot;
      const pica = firstVisit && i === 0;
      if (c) {
        return `<div class="slot filled${active ? ' active-slot' : ''}${landed ? ' landed' : ''}${pica ? ' pica-slot' : ''}" data-slot="${i}">
          ${firstVisit ? `<span class="slot-tag">${esc(seatLabel(p))}</span>` : ''}
          ${playCardHTML(c, { attrs: `data-slot-card="${i}"` })}
        </div>`;
      }
      return `<div class="slot${active ? ' active-slot' : ''}" data-slot="${i}">
        <span class="slot-empty-ico">${isPlayerLocked(i) ? '⏳' : '🃏'}</span>
        <span class="slot-owner">${esc(seatLabel(p))}</span>
      </div>`;
    }).join('');

    // Market (2 face-up cards)
    $('market-cards').innerHTML = state.market.map((c, mi) =>
      playCardHTML(c, {
        compact: true,
        selected: state.selectedMarket === mi,
        dealt: state.justDealt,
        swapped: state.lastSwappedMarket === mi,
        firstTouch: firstVisit && state.guide === 'swap-market' && !state.goalMissed && c.uid === deal.rightUid,
        di: mi,
        attrs: `data-market="${mi}"`,
      })
    ).join('');

    // Turn tabs
    $('turn-tabs').innerHTML = firstVisit ? '' : state.players.map((p, i) => {
      const locked = isPlayerLocked(i);
      const placed = state.slots[i] !== null;
      return `<button class="turn-tab${i === state.activePlayer ? ' active' : ''}${placed ? ' placed-tab' : ''}${locked ? ' locked' : ''}"
        type="button" data-player="${i}">
        ${esc(memberShort(p))}
      </button>`;
    }).join('');

    // Swap / ready hint
    const allFilled = state.slots.every(Boolean);
    const ready = allFilled && state.selectedMarket < 0;
    $('play-label').textContent = M.t(ready ? TEXT.play : state.selectedMarket >= 0 ? TEXT.swapPick : TEXT.swapHint);

    // Active player's 3-card hand
    const myHand = state.hands[state.activePlayer] || [];
    const myPlaced = state.slots[state.activePlayer];
    $('hand-cards').innerHTML = myHand.map((c, hi) =>
      playCardHTML(c, {
        placed: !!(myPlaced && myPlaced.uid === c.uid),
        dealt: state.justDealt,
        swapped: state.lastSwappedHand === hi,
        firstTouch: firstVisit && !state.goalMissed && (
          (state.guide === 'pick' && c.uid === deal.rightUid) ||
          (state.guide === 'swap-hand' && hi === 0)
        ),
        di: hi + 1,
        attrs: `data-hand="${hi}"`,
      })
    ).join('');

    state.lastLandedSlot = -1;
    state.lastSwappedHand = -1;
    state.lastSwappedMarket = -1;

    // Lock-in button enabled only when ALL slots have a card
    $('play-btn').disabled = !ready || state.busy;
    $('play-btn').classList.toggle('first-touch', firstVisit && state.guide === 'play' && !state.goalMissed && ready && !state.busy);
    $('reveal-bar').hidden = !state.reveal;
    if (state.reveal) {
      const { bad, sol } = state.reveal;
      bad.forEach((i) => slotsEl.children[i].classList.add('bad'));
      $('solution').innerHTML = M.t(TEXT.revealPrefix) +
        '<div class="answer">' + sol.combo.map((c) => '<span>' + esc(cardShortPill(c)) + '</span>').join('') + '</div>' +
        (sol.swap ? M.t(TEXT.revealMarket) : '');
      $('next-target').textContent = M.t(TEXT.next) + ' ➡️';
    }
  }

  $('say-target-btn').addEventListener('click', () => {
    const deal = state.rounds[state.roundIdx];
    if (deal) say(targetPrompt(deal, state.roundIdx));
  });

  $('back-btn').addEventListener('click', () => {
    if (state.busy && !state.reveal) return;
    M.sounds.pop();
    M.hush();
    showScreen('setup');
    renderSetup();
  });

  $('turn-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.turn-tab');
    if (!b || state.busy) return;
    const p = +b.dataset.player;
    if (isPlayerLocked(p)) {
      M.sounds.miss();
      say(M.t(TEXT.adultWait));
      return;
    }
    M.sounds.pop();
    state.activePlayer = p;
    state.selectedMarket = -1;
    renderPlay();
  });

  // Tap Market card to toggle swap mode
  $('market-cards').addEventListener('click', (e) => {
    const b = e.target.closest('[data-market]');
    if (!b || state.busy) return;
    const mi = +b.dataset.market;
    M.sounds.pop();
    state.selectedMarket = state.selectedMarket === mi ? -1 : mi;
    if (firstVisit && !state.guidedSwap && !state.goalMissed) {
      state.guide = state.selectedMarket >= 0 ? 'swap-hand' : 'swap-market';
    }
    const c = state.market[mi];
    if (state.selectedMarket >= 0 && c && c.kind === 'word') say(c.en, 'en');
    renderPlay();
  });

  // Removing a child's card also frees the last seat, including on a market swap.
  function takeBack(i) {
    state.slots[i] = null;
    if (state.adultLast && !kidsPlacedAll()) {
      state.players.forEach((_, idx) => { if (isAdultIdx(idx)) state.slots[idx] = null; });
    }
  }

  $('slots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slot]');
    if (!b || state.busy) return;
    const i = +b.dataset.slot;
    if (firstVisit) {
      if (i === 0) { M.sounds.pop(); hopPicaPlay(); return; }
      if (!state.slots[1]) return;
      M.sounds.flip();
      state.slots[1] = null;
      state.selectedMarket = -1;
      renderPlay();
      return;
    }
    if (isPlayerLocked(i)) { say(M.t(TEXT.adultWait)); return; }
    M.sounds.flip();
    takeBack(i);
    state.activePlayer = i;
    state.selectedMarket = -1;
    renderPlay();
  });

  // Tap hand card: either swap with selected Market card, or fly into active player's slot
  $('hand-cards').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-hand]');
    if (!b || state.busy) return;
    const hi = +b.dataset.hand;
    const p = state.activePlayer;
    if (isPlayerLocked(p)) {
      M.sounds.miss();
      say(M.t(TEXT.adultWait));
      return;
    }
    const card = state.hands[p][hi];
    if (!card) return;

    // Case 1: Swap with selected Market card
    if (state.selectedMarket >= 0) {
      const mi = state.selectedMarket;
      const mCard = state.market[mi];
      const mBtn = $('market-cards').querySelector(`[data-market="${mi}"]`);
      // If this hand card was placed on the mat, unplace it first
      if (state.slots[p] && state.slots[p].uid === card.uid) takeBack(p);
      if (firstVisit) { state.guidedSwap = true; state.guide = ''; }
      state.busy = true;
      M.sounds.whoosh();
      if (mBtn) await Promise.all([M.fly(b, mBtn, { ms: 260, lift: 24 }), M.fly(mBtn, b, { ms: 260, lift: 24 })]);
      state.hands[p][hi] = mCard;
      state.market[mi] = card;
      state.selectedMarket = -1;
      state.lastSwappedHand = hi;
      state.lastSwappedMarket = mi;
      state.busy = false;
      M.sounds.pop();
      if (mCard.kind === 'word') say(mCard.en, 'en');
      renderPlay();
      return;
    }

    // Case 2: Place card into active player's slot (or toggle off if already placed)
    if (state.slots[p] && state.slots[p].uid === card.uid) {
      M.sounds.flip();
      takeBack(p);
      renderPlay();
      return;
    }

    if (firstVisit) {
      if (state.guide === 'pick') state.guide = !state.guidedPlay && !state.goalMissed ? 'play' : '';
      else if (state.guide === 'swap-market' || state.guide === 'swap-hand') { state.guidedSwap = true; state.guide = ''; }
    }
    if (card.kind === 'word') say(card.en, 'en');
    const slotEl = $('slots').querySelector(`[data-slot="${p}"]`);
    state.busy = true;
    M.sounds.flip();
    if (slotEl) await M.fly(b, slotEl, { ms: 260, lift: 32 });
    state.slots[p] = card;
    state.lastLandedSlot = p;
    state.busy = false;
    hopPicaPlay();
    M.sounds.pop();

    // Advance clockwise to the next player who hasn't placed yet
    if (!firstVisit) {
      const next = firstUnlockedPlayer((p + 1) % state.players.length);
      if (state.slots[next] === null) state.activePlayer = next;
    }
    renderPlay();
  });

  // Lock-in "Juguem!"
  $('play-btn').addEventListener('click', async () => {
    if (state.busy || state.selectedMarket >= 0 || !state.slots.every(Boolean)) return;
    const deal = state.rounds[state.roundIdx];
    const combo = state.slots.slice();
    if (firstVisit) { state.guidedPlay = true; state.guide = ''; $('play-btn').classList.remove('first-touch'); }
    state.busy = true;
    $('play-btn').disabled = true;

    if (deal.target.check(combo)) {
      // Correct! Slots cheer, cards fly into the Pack Pouch, progress pip lights up gold!
      const isLast = state.roundIdx === TOTAL_TARGETS - 1;
      state.results[state.roundIdx] = 'won';
      if (isLast) saveWin();
      const wonCount = state.results.filter((r) => r === 'won').length;
      const praisePool = firstVisit ? [TEXT.praise[0], TEXT.praise[1], TEXT.praise[3]] : TEXT.praise;
      const praise = M.t(M.pick(praisePool));
      $('slots').querySelectorAll('.slot').forEach((el) => el.classList.add('good'));
      const pip = $('progress').children[state.roundIdx];
      if (pip) { pip.classList.remove('now'); pip.classList.add('done', 'pop'); pip.textContent = '★'; }
      const banner = $('felt-banner');
      banner.innerHTML = `<span>✨ ${esc(praise)}</span>`;
      banner.hidden = false;
      spawnFeltSparks();
      M.sounds.match();
      const said = firstVisit
        ? (isLast ? speech : speech.then(() => say(praise)))
        : (say(praise), Promise.resolve());
      await wait(490);
      // Fly the winning cards straight into the growing Pack Pouch!
      const pouch = $('pack-pouch');
      const placedEls = [...$('slots').querySelectorAll('.play-card')];
      if (pouch && placedEls.length) {
        await Promise.all(placedEls.map((el) => M.fly(el, pouch, { ms: 340, scale: 0.25, lift: 28 })));
        $('pouch-count').textContent = `${wonCount}/${TOTAL_TARGETS}`;
        pouch.classList.remove('charge'); void pouch.offsetWidth; pouch.classList.add('charge');
        pouch.classList.toggle('glow', wonCount >= (firstVisit ? 2 : 3));
        M.sounds.clink();
      }
      await wait(130);
      if (firstVisit) await said;
      banner.hidden = true;
      advanceTarget();
      return;
    }

    // Wrong combo — standard Mellis rule (3 hearts, 2s pause, no hint on 1st miss, reveal on 2nd miss)
    if (firstVisit) { state.goalMissed = true; state.guide = ''; }
    const res = await round.wrong(`t${state.roundIdx}`);
    if (!res) return; // 0 hearts -> onOut handles restart

    if (!res.reveal) {
      // 1st miss: bounce cards back to hands, no hints
      state.slots = firstVisit ? [state.slots[0], null] : state.players.map(() => null);
      state.activePlayer = firstVisit ? 1 : firstUnlockedPlayer(state.roundIdx % state.players.length);
      state.selectedMarket = -1;
      state.busy = false;
      renderPlay();
      return;
    }

    // 2nd miss: highlight mismatched slot(s) + reveal a valid combo, move on WITHOUT awarding this target
    state.results[state.roundIdx] = 'missed';
    const pip = $('progress').children[state.roundIdx];
    if (pip) { pip.classList.remove('now'); pip.classList.add('missed'); pip.textContent = '✕'; }
    const sol = E.findValidCombo(state.hands, state.market, deal.target) || deal.solution;
    const bad = deal.target.badSlots ? deal.target.badSlots(combo, sol && sol.combo) : combo.map((_, i) => i);
    if (state.roundIdx === TOTAL_TARGETS - 1) saveWin();
    state.reveal = { bad, sol };
    renderPlay();
  });

  $('next-target').addEventListener('click', () => {
    if (!state.reveal) return;
    state.reveal = null;
    advanceTarget();
  });

  function advanceTarget() {
    if (state.roundIdx + 1 < TOTAL_TARGETS) {
      loadTarget(state.roundIdx + 1);
    } else {
      openPackScreen();
    }
  }

  // ---------- 3. Foil Booster Pack screen (The Wow Moment!) ----------
  function saveWin() {
    const stars = round.stars();
    state.got = preview ? { prize: 'tri', level: stars } : M.world.win('cards', stars);
    state.packStars = stars;
    state.packRipStep = 0;
    const album = getAlbum();
    const packs = window.MELLIS_GAMES.find((g) => g.id === 'cards').packs;
    const { drawn, nextAlbum } = E.openBooster(stars, album, getWonders(), packs[state.got.prize]);
    saveAlbum(nextAlbum);
    state.packDrawn = drawn;
    state.packFlipped = drawn.map(() => false);
    state.lastFlippedIdx = -1;
  }

  const packTop = () => $('pack').style.setProperty('--top', $('pack').offsetTop + 'px'); // it fills what the bar leaves
  addEventListener('resize', packTop);
  function openPackScreen() {
    showScreen('pack');
    packTop();
    M.world.gift($('gift'), 'cards');
    sampleGift();
    $('pack-stars').innerHTML = M.starsHTML(state.packStars);
    $('pack-cards').replaceChildren();
    $('nest').hidden = true;
    $('foil-stage').hidden = false;
    $('foil-burst').hidden = true;
    $('rip-btn').classList.remove('ripping', 'shake-1', 'shake-2');
    $('pack-cards').hidden = true;
    $('pack-fact').hidden = true;
    $('pack-actions').hidden = true;
    $('pack-again').hidden = firstVisit;
    $('pack-album-btn').hidden = firstVisit;
    if (firstVisit) state.guide = 'rip';
    renderMates();
    renderPack();

    M.sounds.win();
    M.confetti(['🃏', '♠️', '✨', '⭐']);
    say(M.t(firstVisit ? TEXT.firstPack : TEXT.packIntro));
  }

  // The friends of the nest look on; the one who comes in the parcel is not among them, it is a surprise
  function renderMates() {
    const levels = preview ? { stego: 1, moon: 3, reef: 2, rex: 1, balloon: 2, saturn: 1 } : M.world.levels('cards');
    const all = Object.keys(levels).filter((id) => id !== state.got.prize), home = all.filter((id) => levels[id]);
    const mates = [...home.sort(() => Math.random() - .5), ...all.filter((id) => !levels[id])].slice(0, Math.max(5, Math.min(6, home.length)));
    $('pack-mates').innerHTML = mates.map((id, i) => `<span style="--i:${i};--lean:${(mates.length - 1) / 2 - i}">${M.world.pic('cards', id, levels[id])}</span>`).join('');
  }

  function renderPack() {
    $('pack').dataset.step = state.packRipStep;
    $('pack').classList.toggle('sealed', !$('foil-stage').hidden);
    $('foil-brand').textContent = M.t(TEXT.packBrand);
    const step = Math.min(state.packRipStep, TEXT.ripSteps.length - 1);
    $('rip-label').textContent = M.t(TEXT.ripSteps[step]);
    $('foil-step').textContent = state.packRipStep === 0 ? '○ ○ ○'
      : state.packRipStep === 1 ? '★ ○ ○'
        : state.packRipStep === 2 ? '★ ★ ○' : '★ ★ ★';

    const allFlipped = state.packFlipped.length > 0 && state.packFlipped.every(Boolean);
    if (!$('foil-stage').hidden) {
      $('pack-say').textContent = M.t(firstVisit ? TEXT.firstPack : TEXT.packIntro);
    } else if (allFlipped) {
      $('pack-say').textContent = M.t(TEXT.packDone);
    } else {
      $('pack-say').textContent = M.t(TEXT.packTapAll);
    }
    $('foil-stage').classList.toggle('first-touch', firstVisit && state.guide === 'rip' && state.packRipStep === 0);

    const cardsEl = $('pack-cards');
    cardsEl.style.setProperty('--pack-n', String(state.packDrawn.length || 1));
    if (!cardsEl.childElementCount || cardsEl.lang !== M.lang) {
      cardsEl.lang = M.lang;
      cardsEl.innerHTML = state.packDrawn.map((item, i) => {
        const flipped = state.packFlipped[i];
        const glow = flipped && item.gold;
        const ft = firstVisit && state.guide === 'flip' && !flipped && i === 0;
        return `<button class="flip-wrap${flipped ? ' flipped' : ''}${glow ? ' just-gold' : ''}${ft ? ' first-touch' : ''}" type="button" data-pack-i="${i}" style="--pi:${i}">
          <div class="flip-inner">
            <div class="flip-face flip-back">
              <span class="back-spade">♠️</span>
              <span class="back-tap">${esc(M.t(TEXT.tapCard))}</span>
            </div>
            <div class="flip-face flip-front">
              ${wonderCardHTML(item.card, item.gold ? 2 : 1)}
            </div>
          </div>
        </button>`;
      }).join('');
    } else {
      [...cardsEl.children].forEach((el, i) => {
        el.classList.toggle('flipped', state.packFlipped[i]);
        el.classList.toggle('just-gold', state.packFlipped[i] && state.packDrawn[i].gold);
        el.classList.toggle('first-touch', firstVisit && state.guide === 'flip' && !state.packFlipped[i] && i === 0);
      });
    }
    if (allFlipped) {
      const { prize, level } = state.got;
      $('nest').hidden = false;
      $('nest').innerHTML = M.world.pic('cards', prize, level);
      $('nest').setAttribute('aria-label', M.t(M.world.prize('cards', prize).name));
    }
    if (state.lastFlippedIdx >= 0 && state.packDrawn[state.lastFlippedIdx]) {
      const item = state.packDrawn[state.lastFlippedIdx];
      const badgeKey = item.status === 'fused' ? 'badgeFused'
        : item.status === 'gold' ? 'badgeGold'
          : item.status === 'extra' ? 'badgeExtra' : 'badgeNew';
      $('pack-fact').innerHTML = `
        <b>${esc(M.t(item.card.name))} · ${esc(M.t(TEXT[badgeKey]))}</b>
        <p>${esc(M.t(item.card.fact))}</p>`;
      $('pack-fact').hidden = false;
    }
    $('pack-actions').hidden = !allFlipped;
  }

  // With every tap the friends jump, higher and higher
  function cheer() {
    if (M.calm) return;
    const up = 14 + state.packRipStep * 9;
    [...$('pack-mates').children].forEach((el, i) => el.animate([{ translate: '0 0' }, { translate: `0 -${up}px`, easing: 'ease-in' }, { translate: '0 0' }, { translate: `0 -${up * .4}px` }, { translate: '0 0' }], { duration: 560, delay: i * 45, easing: 'ease-out' }));
  }

  // Cooperative 3-tap countdown ("1…" -> "2…" -> "3… OBRE!") so everyone gets a tap!
  $('rip-btn').addEventListener('click', async () => {
    const btn = $('rip-btn');
    if (btn.classList.contains('ripping')) return;
    if (firstVisit && state.guide === 'rip') state.guide = '';
    state.packRipStep++;
    if (state.packRipStep < 3) {
      btn.classList.remove('shake-1', 'shake-2');
      void btn.offsetWidth;
      btn.classList.add(state.packRipStep === 1 ? 'shake-1' : 'shake-2');
      M.sounds.pop();
      if (state.packRipStep === 2) M.sounds.clink();
      renderPack();
      cheer();
      return;
    }
    // 3rd tap: RIP THE FOIL OPEN!
    renderPack();
    btn.classList.remove('shake-1', 'shake-2');
    btn.classList.add('ripping');
    cheer();
    const burst = $('foil-burst');
    burst.hidden = false;
    burst.style.animation = 'none'; void burst.offsetWidth; burst.style.animation = '';
    M.sounds.whoosh();
    setTimeout(() => M.sounds.clink(), 120);
    M.confetti(['✨', '♠️', '🃏', '⭐', '🌈']);
    await wait(520);
    $('foil-stage').hidden = true;
    burst.hidden = true;
    $('pack-cards').hidden = false;
    if (firstVisit) state.guide = 'flip';
    renderPack();
    if (firstVisit) {
      const heard = speech;
      await heard;
      if (state.screen === 'pack' && !state.packFlipped.some(Boolean)) say(M.t(TEXT.packTapAll));
    } else {
      say(M.t(TEXT.packTapAll));
    }
  });

  $('pack-cards').addEventListener('click', (e) => {
    const b = e.target.closest('.flip-wrap');
    if (!b) return;
    const i = +b.dataset.packI;
    const item = state.packDrawn[i];
    if (!item) return;
    if (firstVisit && state.guide === 'flip') state.guide = '';
    const wasFlipped = state.packFlipped[i];
    state.packFlipped[i] = true;
    state.lastFlippedIdx = i;
    if (!wasFlipped) {
      if (item.gold || item.card.rarity === 'legendary') {
        M.sounds.clink();
        setTimeout(() => M.sounds.match(), 120);
        M.confetti(['✨', '⭐', item.card.emoji || '🃏', '🌈']);
      } else if (item.card.rarity === 'rare') {
        M.sounds.match();
        M.confetti(['💎', '✨', item.card.emoji || '🃏']);
      } else {
        M.sounds.flip();
      }
    } else {
      M.sounds.pop();
    }
    renderPack();
    if (!wasFlipped && state.packFlipped.every(Boolean)) {
      const { prize, level } = state.got;
      M.fly(b, $('nest'), { html: '<div style="width:82px">' + M.world.pic('cards', prize, level) + '</div>', ms: 690, lift: 64, spin: -12, scale: .8 });
      M.world.bits($('nest'), ['✨','🪶'], 6);
      cheer();
    }
    say(cardSaid(item.card));
  });

  $('nest').addEventListener('click', () => {
    const { prize, level } = state.got;
    M.world.perform('cards', prize, $('nest').firstChild, level);
    say(M.t(M.world.prize('cards', prize).name));
  });

  $('pack-again').addEventListener('click', () => {
    M.sounds.pop();
    M.hush();
    startSession();
  });

  $('pack-album-btn').addEventListener('click', async () => {
    M.sounds.pop();
    M.hush();
    const target = $('pack-album-btn');
    if (target.disabled) return;
    target.disabled = $('pack-again').disabled = true;
    const cardEls = [...$('pack-cards').querySelectorAll('.flip-wrap')];
    await Promise.all(cardEls.map((el) => M.fly(el, target, { ms: 340, scale: 0.25, lift: 30 })));
    target.disabled = $('pack-again').disabled = false;
    // Open the tab of the last revealed card
    const last = state.packDrawn[state.lastFlippedIdx];
    if (last && last.card) state.albumSet = last.card.set;
    state.albumReturnTo = 'pack';
    openAlbum();
  });

  // ---------- 4. Wonder Album screen ----------
  function openAlbum() {
    showScreen('album');
    renderAlbum();
  }

  function renderAlbum() {
    const wonders = getWonders();
    const album = getAlbum();
    const have = wonders.filter((c) => album[c.id]).length;
    const gold = wonders.filter((c) => album[c.id] === 2).length;
    $('album-title').textContent = M.t(TEXT.albumTitle);
    $('album-count').textContent = `${have}/${wonders.length}${gold ? ` · ✨${gold}` : ''}`;

    $('album-tabs').innerHTML = E.SETS.map((s) => {
      const setCards = wonders.filter((c) => c.set === s.id);
      const setHave = setCards.filter((c) => album[c.id]).length;
      return `<button class="album-tab${state.albumSet === s.id ? ' on' : ''}" type="button"
        role="tab" aria-selected="${state.albumSet === s.id}" data-set="${s.id}" style="--c:${s.color}">
        <span>${s.icon}</span>
        <small>${setHave}/${setCards.length}</small>
      </button>`;
    }).join('');

    const visible = wonders.filter((c) => c.set === state.albumSet);
    $('album-grid').innerHTML = visible.map((c) => {
      const lv = album[c.id] || 0;
      return `<button class="album-cell" type="button" data-cid="${c.id}" ${lv ? '' : 'disabled'}>
        ${wonderCardHTML(c, lv)}
      </button>`;
    }).join('');
  }

  $('album-btn').addEventListener('click', () => {
    M.sounds.pop();
    state.albumReturnTo = 'setup';
    openAlbum();
  });

  $('album-back').addEventListener('click', () => {
    M.sounds.pop();
    M.hush();
    showScreen(state.albumReturnTo || 'setup');
    if (state.screen === 'setup') renderSetup();
  });

  $('album-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.album-tab');
    if (!b) return;
    M.sounds.pop();
    state.albumSet = b.dataset.set;
    renderAlbum();
  });

  $('album-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.album-cell');
    if (!b || b.disabled) return;
    const card = getWonders().find((c) => c.id === b.dataset.cid);
    if (!card) return;
    M.sounds.pop();
    openCardModal(card);
  });

  // ---------- Card Detail Modal ----------
  function openCardModal(card) {
    state.modalCard = card;
    renderCardModal();
    $('card-modal').hidden = false;
    say(cardSaid(card));
  }

  function renderCardModal() {
    const card = state.modalCard;
    if (!card) return;
    const lv = getAlbum()[card.id] || 1;
    $('modal-card-wrap').innerHTML = wonderCardHTML(card, lv);
    const rText = M.t(TEXT.rarity[card.rarity] || TEXT.rarity.common);
    $('modal-name').textContent = `${M.t(card.name)} · ${rText}${lv === 2 ? ' ✨' : ''}`;
    $('modal-fact').textContent = M.t(card.fact);
  }

  $('modal-listen').addEventListener('click', () => {
    if (!state.modalCard) return;
    say(cardSaid(state.modalCard));
  });

  $('modal-close').addEventListener('click', () => {
    M.sounds.pop();
    M.hush();
    $('card-modal').hidden = true;
    state.modalCard = null;
  });

  $('card-modal').addEventListener('click', (e) => {
    if (e.target === $('card-modal')) {
      M.hush();
      $('card-modal').hidden = true;
      state.modalCard = null;
    }
  });

  // ---------- Boot ----------
  function sampleGift() {
    if (preview && $('gift').firstChild) {
      $('gift').firstChild.href = M.world.BASE + 'world/index.html?fixture=1&corner=cards&levels=0&gift=' + state.packStars + '#cards';
    }
  }
  function renderAll() {
    sampleGift();
    $('title').textContent = M.t(TEXT.title);
    if (state.screen === 'setup') renderSetup();
    else if (state.screen === 'play') renderPlay();
    else if (state.screen === 'pack') renderPack();
    else if (state.screen === 'album') renderAlbum();
    if (state.modalCard) renderCardModal();
  }

  ['pica-setup', 'pica-play', 'pica-pack', 'pica-tug'].forEach((id) => {
    const el = $(id);
    if (el) el.innerHTML = picaSVG();
  });

  // Tapping Pica on setup drops a cheeky magpie dealer quip in her bubble!
  let quipIdx = 0;
  $('pica-setup').addEventListener('click', () => {
    const line = M.t(TEXT.quips[quipIdx++ % TEXT.quips.length]);
    $('setup-say').textContent = line;
    say(line);
  });

  M.mountControls($('controls'));
  M.music.button($('music-setup'));
  M.music.button($('music-play'));
  M.music.play('jazz');
  M.onLang(renderAll);
  document.body.classList.toggle('first-round', firstVisit);
  $('title').textContent = M.t(TEXT.title);

  window.__cards = () => ({
    firstVisit,
    screen: state.screen,
    roundIdx: state.roundIdx,
    total: TOTAL_TARGETS,
    busy: state.busy,
    guide: state.guide,
    reveal: !!state.reveal,
    deal: state.rounds[state.roundIdx],
    hands: state.hands,
    market: state.market,
    slots: state.slots,
    packStars: state.packStars,
    packRipStep: state.packRipStep,
    packDrawn: state.packDrawn,
    packFlipped: state.packFlipped,
    got: state.got,
  });

  if (firstVisit) {
    startSession();
  } else {
    renderSetup();
    // Both playtest links keep the entire session, including replays, out of the family album.
    if (preview === 'pack') {
      saveWin();
      openPackScreen();
    } else if (preview === 'exchange') {
      startSession();
      $('market-cards').querySelector('[data-market]').click();
    }
  }
})();
