// What she has collected in every game, read from what the games already save.
// Used by the hub (progress rings on the cards) and the trophy room (trophies/).
//   MELLIS_REWARDS.read(id) → { name, have, total, gold, items: [{ e, g }] } or null (nothing to collect)
//   total = 0 means an open collection with no end (monsters, books, photos).
// The totals and lists below repeat what each game defines; when a game's collection
// changes (new creature, new sticker...), update its reader here too.
(function () {
  const S = window.Mellis.store;
  const L = (ca, es, en) => ({ ca, es, en });
  const keys = (o) => Object.keys(o || {});
  const repeat = (e, n, golden) => Array.from({ length: n }, (_, i) => ({ e, g: i < golden }));

  // Memory: Nou's pantry, 8 shelves × 5 jars (same order as SHELVES in games/memory/memory.js)
  const PANTRY = {
    classic: ['🌰', '🥜', '🍄', '🫐', '🍯'], sums: ['🍎', '🍐', '🍊', '🍋', '🍇'], friends: ['🍓', '🍒', '🍑', '🥝', '🍌'],
    doubles: ['🥕', '🌽', '🥦', '🎃', '🫛'], clock: ['🧀', '🥖', '🥐', '🥨', '🧇'], money: ['🍪', '🍩', '🧁', '🍫', '🍬'],
    english: ['🥞', '🍰', '🥧', '🍮', '🍭'], mix: ['🍉', '🍍', '🥥', '🥭', '🍈'],
  };
  // El calendari d'en Full: the calendar stickers, 12 months × 3 (same list as games/calendar/calendar.js)
  const MONTH_STICKERS = [
    ['👑', '⛄', '🎿'], ['🎭', '🥞', '💌'], ['🌱', '🪁', '🐣'], ['🌹', '📚', '☔'],
    ['🌼', '🐝', '🍓'], ['🔥', '🎆', '🍒'], ['🏖️', '🍦', '🏊'], ['🍉', '⛱️', '🌻'],
    ['🎒', '🍇', '✏️'], ['🎃', '🍄', '🦇'], ['🌰', '🍠', '🍂'], ['🎄', '🎁', '⭐'],
  ];
  // Chita's wardrobe: [emoji, stars needed]
  const WARDROBE = [['🧣', 3], ['💖', 4], ['🎀', 6], ['🧢', 10], ['⭐', 12], ['🦸‍♀️', 15], ['🌈', 18], ['👑', 21]];
  // La baralla de la Pica: 48 Wonder Cards (same ids/emojis as games/cards/*-data.js)
  const WONDERS = {
    w01: '🫒', w02: '⛪', w03: '🐠', w04: '🐪', w05: '🦙', w06: '🧱', w07: '🌈', w08: '🏛️', w09: '🗻', w10: '🕌', w11: '🦜', w12: '🌌',
    s01: '☀️', s02: '🌕', s03: '🔴', s04: '🟠', s05: '🪐', s06: '☄️', s07: '🧑‍🚀', s08: '🛰️', s09: '🔵', s10: '🌀', s11: '🌑', s12: '✨',
    d01: '🦏', d02: '🦔', d03: '🦕', d04: '🛡️', d05: '🪶', d06: '🎺', d07: '📏', d08: '⛵', d09: '🪽', d10: '🌊', d11: '🐦', d12: '🦖',
    i01: '🛞', i02: '🧭', i03: '📜', i04: '🚲', i05: '💡', i06: '🔭', i07: '📖', i08: '🎈', i09: '🔬', i10: '✈️', i11: '👆', i12: '🚀',
  };
  // La impremta boja: the twelve books (same ids as games/press/press-data.js)
  const PRESS = { dog: '🐶', cow: '🐮', ghost: '👻', penguin: '🐧', snail: '🐌', dragon: '🐲', robot: '🤖', mouse: '🐭', giraffe: '🦒', pirate: '🏴‍☠️', croc: '🐊', gorilla: '🦍' };

  const READERS = {
    memory() {
      const a = S.get('mellis.memory.pantry', {});
      const items = keys(a).map((k) => { const [d, i] = k.split('-'); return { e: (PANTRY[d] || [])[i], g: a[k] === 2 }; }).filter((i) => i.e);
      return { name: L('El rebost de la Nou', 'La despensa de Nou', "Nou's pantry"), total: 40, items };
    },
    calendar() {
      const a = S.get('mellis.memory.calendar', {});   // the album started in the old Memory keeps its key
      const items = keys(a).map((k) => { const [m, s] = k.split('-'); return { e: (MONTH_STICKERS[m] || [])[s], g: a[k] === 2 }; }).filter((i) => i.e);
      return { name: L('El meu calendari', 'Mi calendario', 'My calendar'), total: 36, items };
    },
    potions() {
      const gold = S.get('mellis.potions.gold', []);
      const items = S.get('mellis.potions.creatures', []).map((e) => ({ e, g: gold.includes(e) }));
      return { name: L('El jardí màgic', 'El jardín mágico', 'The magic garden'), total: 38, items };
    },
    shop() {
      const a = S.get('mellis.shop.items', {});
      return { name: L('El meu cistell', 'Mi cesta', 'My basket'), total: 36, items: keys(a).map((e) => ({ e, g: a[e] === 2 })) };
    },
    monsters() {
      const list = S.get('mellis.monsters.album', []);
      return { name: L("L'escola dels monstres", 'La escuela de los monstruos', 'Monster School'), total: 0, items: list.map((m) => ({ e: '👾', g: !!m.g })) };
    },
    detective() {
      const solved = +S.get('mellis.detective.solved', 0) || 0, gold = +S.get('mellis.detective.gold', 0) || 0;
      // 10 solved cases = the top rank (legendary detective)
      return { name: L('Lladres atrapats', 'Ladrones atrapados', 'Caught thieves'), total: 10, have: Math.min(solved, 10), items: repeat('🦹', solved, gold) };
    },
    clock() {
      const a = S.get('mellis.clock.album', {});
      return { name: L('Els cucuts', 'Los cucos', 'The cuckoos'), total: 24, items: keys(a).map((k) => ({ e: '🐦', g: a[k] === 2 })) };
    },
    cheetah() {
      const s = S.get('mellis.cheetah', {});
      const items = WARDROBE.filter(([, need]) => (s.stars || 0) >= need).map(([e]) => ({ e }));
      if (s.gold) items.push({ e: '🥇', g: true });
      return { name: L("L'armari de la Chita", 'El armario de Chita', "Chita's wardrobe"), total: WARDROBE.length + 1, items };
    },
    reading() {
      // a book she has restored (El conte desendreçat) stands open; golden from the story's question or from the repair
      const gold = S.get('mellis.reading.gold', []), books = S.get('mellis.reading.books', {}) || {};
      const fixed = (id) => (books[id] && books[id].fixed && books[id].fixed.stars) || 0;
      return { name: L('Contes llegits', 'Cuentos leídos', 'Stories read'), total: 6, items: S.get('mellis.reading.done', []).map((id) => ({ e: fixed(id) ? '📖' : '📕', g: gold.includes(id) || fixed(id) === 3 })) };
    },
    puppets() {
      const list = S.get('mellis.puppets', []);
      const stars = list.reduce((n, p) => n + (p.stickers || 0), 0);
      // costumes won with 3 show stamps in a unit (profile.units[id]); same order as the unit files
      const COSTUMES = [['u1', '🎒'], ['u2', '⚽'], ['mix', '🎩'], ['house', '🌙'], ['farm', '👒'], ['body', '🦸'], ['toys', '🎪']];
      const costumes = list.flatMap((p) => COSTUMES.filter(([u]) => ((p.units || {})[u] || 0) >= 3).map(([, e]) => ({ e, g: true })));
      const plays = S.get('mellis.puppets.plays', {});
      const PLAY_ICONS = { turnip: '🟣', pigs: '🐷', goldilocks: '🐻', gingerbread: '🍪' };
      const bestByPlay = {};
      for (const k of keys(plays)) {
        const pid = k.includes('::') ? k.split('::')[0] : k;
        if (!PLAY_ICONS[pid]) continue;
        const st = (plays[k] && plays[k].stars) || 0;
        bestByPlay[pid] = Math.max(bestByPlay[pid] || 0, st);
      }
      const posters = keys(bestByPlay).map((id) => ({ e: PLAY_ICONS[id], g: bestByPlay[id] === 3 }));
      return { name: L('Adhesius dels titelles', 'Pegatinas de los títeres', 'Puppet stickers'), total: 0, items: repeat('🎭', list.length, 0).concat(posters, costumes, repeat('⭐', stars, stars)) };
    },
    hat() {
      // Capell's hats, one per round (same order as HATS in games/hat/hat.js)
      const HATS = ['🎩', '👒', '🧢', '⛑️', '🎓', '🤠', '🥳', '🧙‍♀️', '👩‍🍳', '💂', '🎅', '👑'];
      const a = S.get('mellis.hat.hats', {});
      const items = keys(a).map((i) => ({ e: HATS[i], g: a[i] === 2 })).filter((i) => i.e);
      return { name: L("Els capells d'en Capell", 'Los sombreros de Sombrerín', "Hatty's hats"), total: HATS.length, items };
    },
    passport() {
      const books = S.get('mellis.passport.books', []);
      return { name: L('Llibres segellats', 'Libros sellados', 'Stamped books'), total: 0, items: books.map((b) => ({ e: b.emoji || '📗' })) };
    },
    'pop-pam-pum'() {
      const songs = S.get('mellis.pop-pam-pum.records', []);
      const covers = [...new Set(songs.map(s => s.cover))].filter(i => Number.isInteger(i) && i >= 0 && i < 12);
      return { name: L('Els nostres discos', 'Nuestros discos', 'Our records'), total: 12, items: repeat('💿', covers.length, 0) };
    },
    radio() {
      return { name: L('Les nostres estrenes', 'Nuestros estrenos', 'Our premieres'), total: 0, items: repeat('🎙️', S.get('mellis.radio.premieres', 0), 0) };
    },
    crafts() {
      return { name: L('El suro de manualitats', 'El corcho de manualidades', 'The craft board'), total: 0, items: repeat('📌', S.get('mellis.crafts.board', []).length, 0) };
    },
    cards() {
      const a = S.get('mellis.cards.album', {});
      const items = keys(a).filter((id) => WONDERS[id]).map((id) => ({ e: WONDERS[id], g: a[id] === 2 }));
      return { name: L("L'àlbum de la Pica", 'El álbum de Pica', "Pip's Wonder Album"), total: 48, items };
    },
    press() {
      const a = S.get('mellis.press.books', {});
      const items = keys(PRESS).filter((id) => a[id]).map((id) => ({ e: PRESS[id], g: !!a[id].g }));
      return { name: L('Els llibres de na Tinta', 'Los libros de Tinta', "Inky's books"), total: 12, items };
    },
    animals() {
      return { name: L("Cartes d'animals", 'Cartas de animales', 'Animal cards'), total: 35, items: repeat('🐾', keys(S.get('mellis.animals.cards', {})).length, 0) };
    },
    body() {
      return { name: L('Adhesius del cos', 'Pegatinas del cuerpo', 'Body stickers'), total: 53, items: repeat('🫀', keys(S.get('mellis.body.stickers', {})).length, 0) };
    },
    town() {
      const st = S.get('mellis.town.learned', {});
      return { name: L('El poble pintat', 'El pueblo pintado', 'The coloured town'), total: 24, items: repeat('🏠', keys(st.places).length, 0).concat(repeat('👷', keys(st.jobs).length, 0)) };
    },
    friends() {
      return { name: L("El racó de l'amistat", 'El rincón de la amistad', 'The friendship corner'), total: 9, items: repeat('💛', keys(S.get('mellis.friends.stickers', {})).length, 0) };
    },
  };

  function read(id) {
    if (!READERS[id]) return null;
    let r;
    try { r = READERS[id](); } catch (e) { return null; }   // odd saved data never breaks the hub
    r.id = id;
    if (r.have == null) r.have = r.total ? Math.min(r.items.length, r.total) : r.items.length;
    r.gold = r.items.filter((i) => i.g).length;
    r.full = !!r.total && r.have >= r.total;
    return r;
  }

  window.MELLIS_REWARDS = { read, ids: Object.keys(READERS) };
})();
