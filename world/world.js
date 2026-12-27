// L'illa de les Mellis, the half that knows what she has won: the corners that open over the land, their prizes and visitors, the wonders.
// The land under them is the other half (world/land/), and docs/WORLD.md, "The land", is what they say to each other.
// By the address: #maths is a region of the land (or the shelf it holds), #clock is a corner (a game), #list is every game (list.js),
// nothing is the whole island.
// The rules and what is saved are in shared/world.js, the parcel in arrival.js.
(function () {
  const M = window.Mellis, W = M.world, Houses = window.WorldHouses || { art: () => '', name: () => null };
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const island = $('island'), corner = $('corner'), tray = $('tray'), pcard = $('pcard');
  const T = {
    title: L("L'illa de les Mellis", 'La isla de las Mellis', 'Mellis Island'),
    mine: L('La motxilla', 'La mochila', 'The bag'),
    pick: L('Triau-ne una!', '¡Elegid una!', 'Choose one!'),
    place: L('Posau-ho allà on vulgueu!', '¡Ponedlo donde queráis!', 'Put it wherever you like!'),
    leave: L('Ja està!', '¡Listo!', 'Done!'),
    bag: L('A la motxilla!', '¡A la mochila!', 'Back in the bag!'),
    casa: L('La casa de les Mellis', 'La casa de las Mellis', "The Mellis' house"),
    who: L("Cada casa és un joc. Qui s'amaga darrere aquesta? Tocau-la!", 'Cada casa es un juego. ¿Quién se esconde detrás de esta? ¡Tocadla!', 'Each house is a game. Who\'s hiding behind this one? Tap it!'),
    three: L('Tres cases, tres jocs. Tocau la que més vos agradi!', 'Tres casas, tres juegos. ¡Tocad la que más os guste!', 'Three houses, three games. Tap the one you like best!'),
    // what comes out of the clouds, a shelf after each of her first rounds
    maths: L('Mirau! A Es Pla hi ha més cases!', '¡Mirad! ¡En Es Pla hay más casas!', 'Look! There are more houses in Es Pla!'),
    language: L("Els núvols se'n van: ja es veu la Serra de Tramuntana!", '¡Las nubes se van: ya se ve la Sierra de Tramuntana!', 'The clouds are going: here come the Tramuntana Mountains!'),
    world: L('Mirau què hi havia davall els núvols: Llevant!', '¡Mirad qué había debajo de las nubes: Llevant!', 'Look what was under the clouds: Llevant!'),
    english: L('Adéu, núvols! Ja es veuen les Cales de Santanyí!', '¡Adiós, nubes! ¡Ya se ven las Calas de Santanyí!', 'Bye-bye, clouds! Now we can see the Santanyí coves!'),
    make: L("Ja no queden núvols! Aquí hi ha Palma, i tota l'illa és vostra!", '¡Ya no quedan nubes! ¡Aquí está Palma, y toda la isla es vuestra!', "No more clouds! Here's Palma, and the whole island is yours!"),
    circle: L('Cada casa és un joc. Jugau, i els premis vendran a viure aquí!', 'Cada casa es un juego. ¡Jugad, y los premios vendrán a vivir aquí!', 'Each house is a game. Play, and your prizes will come and live here!'),
    snap: L('Fes una postal', 'Haz una postal', 'Make a postcard'),
    lost: L('Aquest racó encara dorm. Tornau-hi després!', 'Este rincón aún duerme. ¡Volved luego!', 'This corner is still asleep. Come back later!'),
  };
  const say = (line) => M.speak(M.spoken(M.t(line)), M.lang);
  const shelves = window.MELLIS_SHELVES;
  const all = () => [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
  const gameOf = (id) => all().find((g) => g.id === id);
  const anim = (el, frames, ms, opts) => (M.calm || !el.animate ? Promise.resolve() : new Promise((r) => { const a = el.animate(frames, { duration: ms, easing: 'ease-out', ...opts }); a.onfinish = a.oncancel = r; setTimeout(r, ms + 250); }));
  const byShelf = () => shelves.flatMap((s) => W.joined().filter((g) => g.shelf === s.id));
  // Nothing won yet anywhere on the island: a finger shows the way. A new child has it under the clouds too, all but a few houses
  const fresh = () => !W.joined().some((g) => W.read(g.id).have), novice = () => !W.whole();   // novice: only games, prizes and clouds
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---------- One screen at a time, with the phone's back button working too ----------
  // list: 🗺️ is open over the island. shown: the land has been asked to paint (never before she needs it). flat: it cannot, and the list is all there is
  let where = { view: '', id: '' }, land = null, shown = false, asleep = false, flat = false;
  const at = W.FIXTURE && /[?&]at=([^&]+)/.exec(location.search), now = () => (at ? new Date(decodeURIComponent(at[1])) : new Date());
  const today = () => { const d = now(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const region = (id) => (land && land.regions.find((x) => x.id === id || x.shelf === id)) || null;
  const home = (id) => { const r = region(id === 'casa' ? 'make' : (gameOf(id) || {}).shelf); return r && W.isOpen(r.shelf) ? r.id : ''; };   // the region where a corner lives, if it can be seen
  function read() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id === 'casa') return { view: 'house', id };                  // the twins' own house: world/house/
    if (W.on(id) && gameOf(id)) return { view: 'corner', id };
    const list = id === 'list' || flat;
    const r = region(list ? (history.state || {}).from : id);
    return { view: 'island', id: r && (!r.shelf || W.isOpen(r.shelf)) ? r.id : '', list };
  }
  // The one rule: ⬅️ is the phone's own back (docs/WORLD.md, "The way home")
  const address = (id) => (id ? `#${id}` : location.pathname + location.search);
  const over = () => (history.state || {}).over || 0;   // things open on top, in this step
  const follow = (id) => history.pushState({ from: location.hash.slice(1), inside: true }, '', address(id));
  const instead = (id) => history.replaceState(history.state, '', address(id));
  // before: the address behind, if it is the island too ('' = the whole island), or null
  const behind = (n = 1) => { const v = window.navigation, e = v && v.currentEntry && v.entries()[v.currentEntry.index - n]; return e ? new URL(e.url) : null; };
  const before = (n) => { if (!window.navigation) return (history.state || {}).inside ? history.state.from : null; const u = behind(n); return u && u.pathname === location.pathname ? u.hash.slice(1) : null; };
  function go(id) { settle(() => { if (where.view === 'corner' && W.on(id)) instead(id); else follow(id); show(); }); }
  // A game starts. Her first time in one that begins by itself (W.first) there is no corner to see yet: its address is left behind for the way back,
  // and if she comes back with no prize she is before its house (doorstep)
  const play = (id) => { if (W.first(id) && location.hash !== `#${id}`) follow(id); location.href = W.play(id); };
  let front = '', straight = false;                                 // that house · from her corner straight to the clouds (toClouds)
  function doorstep() {
    const id = decodeURIComponent(location.hash.slice(1));
    const shut = gameOf(id) && !W.isOpen(id);                        // …or under the clouds, by the link of a game: then the three houses
    if (W.FIXTURE || (!shut && !W.first(id))) return Promise.resolve();
    front = shut ? '' : id;
    if (before() === null) { instead(home(id)); return Promise.resolve(); }
    return new Promise((ok) => { window.addEventListener('popstate', ok, { once: true }); history.back(); });
  }
  const enter = (id) => { if (W.first(id)) play(id); else go(id); };
  // She came straight here: the steps before it are put behind her
  function pave() {
    const r = read(), id = location.hash.slice(1), st = history.state;
    if (flat && r.view === 'island') { if (id) { if (before() === '') history.back(); else instead(''); } return; }
    if ((r.view === 'island' && !r.id && !r.list) || before() !== null) return;
    history.replaceState({}, '', address(''));
    if (r.view !== 'island' && !flat && home(r.id)) follow(home(r.id));
    follow(id);
    if (st) history.replaceState({ ...st, ...history.state }, '');
  }
  // What can be open on top, from the lowest: how many, and how the last one closes
  const layers = [[() => +!!toy, () => land.stop()], [() => +!!held, () => letGo()], [() => (where.view === 'house' && window.House ? window.House.over : 0), () => window.House.back()],
    [() => +(!tray.hidden && !tray.querySelector('.list')), () => closeTray()], [() => +!pcard.hidden, () => closeCard()]];
  const open = () => layers.reduce((n, [is]) => n + is(), 0);
  const closeTop = () => { const l = layers.filter(([is]) => is()).pop(); if (l) l[1](); };
  let own = false, then = null;   // own: this step back is the page's, not hers
  function sync() {
    if (own) return;
    const n = open(), m = over();
    for (let i = m; i < n; i++) history.pushState({ ...history.state, over: i + 1 }, '');
    if (n < m) { own = true; history.go(n - m); }
  }
  function settle(f) {
    for (let i = open(); i > 0; i--) closeTop();
    if (own || over()) { const q = then; then = q ? () => { q(); f(); } : f; sync(); } else f();
  }
  function moved() {
    if (!where.view || W.first(location.hash.slice(1))) return;      // on her way from or to a game
    const mine1 = own, n = over(), was = open();
    own = false;
    if (!mine1) for (let i = was; i > n; i--) closeTop();
    const r = read(), same = r.view === where.view && !!r.list === !!where.list;
    if (same && r.view === 'island' && !r.list && r.id !== where.id && (mine1 || was > n)) stepTo(where.id);
    else if (!same || r.id !== where.id) show();
    if (then && !own) { const f = then; then = null; f(); }
    sync();
  }
  window.addEventListener('popstate', moved);
  window.addEventListener('hashchange', moved);
  new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('click', () => setTimeout(sync));
  function stepTo(id) {
    const r = read();
    if (own || over() || r.view !== 'island' || r.list || r.id === id) return;
    if (!r.id) follow(id); else if (id || before() !== '') instead(id); else history.back();
  }
  const toLand = () => settle(() => { history.go(before() === 'list' && before(2) !== null ? -2 : -1); });
  const toClouds = () => { straight = true; toLand(); };
  function out(e) {
    const u = behind(), hub = new URL(`${W.BASE}index.html`, location.href);
    if (e) e.preventDefault();
    if (u && u.href.replace(/index\.html$/, '') === hub.href.replace(/index\.html$/, '')) history.back(); else location.replace(hub.href);
  }

  function show() {
    const was = where, now = read(), on = was.list && now.list && tray.querySelector('.places');
    if (on) keepPlace();
    where = now;
    // out of a house: the region is the one it stands in
    if (now.view === 'island' && !now.list && now.id && was.view && was.view !== 'island' && home(was.id) !== now.id) { now.id = home(was.id); instead(now.id); }
    shut();
    M.hush();
    if (Room) Room.leave();
    if (was.view === 'house' && window.House) window.House.close();
    document.body.dataset.view = where.view;
    M.busy(where.view !== 'island');     // a new version never reloads the page while a parcel is being opened
    if (where.view !== 'island') {       // the corner grows out of its door, and the land rests under it
      corner.hidden = false;
      if (where.view === 'house') drawHouse(); else drawCorner();
      held = null; toy = ''; hands();                                 // what was in her hand stays where it was
      const id = where.id, done = () => { if (where.view !== 'island') { island.hidden = true; asleep = true; land.sleep(); } };
      if (was.view === 'island') door(id, true).then(done); else done();
    } else {
      const to = front ? { corner: front, front: true } : where.id ? { region: where.id } : {};
      if (flat) while (W.reveal());                                 // no land, no clouds to see: the list has it all at once
      island.hidden = false;
      if (where.list) { window.WorldList.open(tray, { byShelf, landmark, only: flat }); window.WorldList.place(tray, (history.state || {}).at); } else if (shown && !asleep) land.change();
      if (where.list && extras.come) window.WorldPlaces.marks(tray); else if (where.list && !shown) setTimeout(() => extras().catch(() => {}), 700);
      if (shown && !asleep && was.view === 'island') { if (front || was.id !== where.id) land.flyTo(where.id ? { region: where.id } : {}); } else if (!where.list) firstLand(was.view && was.view !== 'island' ? { corner: was.id } : to);
      hands(); front = '';
      if (was.view && was.view !== 'island') door(was.id, false).then(() => { if (where.view === 'island') { corner.hidden = true; corner.innerHTML = ''; } });
    }
    back();
    title();
    if (where.view === 'island' && !where.list && (was.view !== 'island' || was.list)) arrive();
  }
  // To build the land takes a second on a slow phone: first the page is painted, so that 🗺️ is there and answers
  function firstLand(to) {
    if (shown) { asleep = false; land.show(to); return; }
    requestAnimationFrame(() => setTimeout(() => { if (where.view === 'island' && !where.list) { shown = true; land.show(to); } }, 0));
  }
  // 🗺️: over the island, with an address of its own, so the phone's own back closes it. What she touches in it is done when it has gone
  function openList() {
    if (where.list || held || toy) return;
    M.sounds.flip(); mine();
    settle(() => { history.pushState({ from: where.id, inside: true }, '', '#list'); show(); });
  }
  function closeList(after) {
    if (flat) return;
    then = after || null;
    history.back();
  }
  const keepPlace = () => { if (where.list && read().list) history.replaceState({ ...history.state, at: window.WorldList.place(tray) }, ''); };
  function fromList(id) { keepPlace(); if (W.first(id)) play(id); else { follow(id); show(); } }
  // She has asked for something: what the island was telling or doing by itself ends here
  function mine() { arrivals++; if (window.WorldPlaces) window.WorldPlaces.hush(); if (land.mine) land.mine(); }
  function door(id, into) {
    const [x, y] = land.door({ corner: id }), top = corner.offsetTop, near = { transform: 'scale(.1)', opacity: 0 }, open = { transform: 'none', opacity: 1 };
    corner.style.transformOrigin = `${x}px ${y - top}px`;
    return anim(corner, into ? [near, { transform: 'scale(.4)', opacity: 1, offset: 0.35 }, open] : [open, { transform: 'scale(.4)', opacity: 1, offset: 0.65 }, near], into ? 300 : 260, { easing: 'ease-in-out' });
  }
  // 🏠 from the whole island, ⬅️ from anywhere nearer
  const high = () => where.view === 'island' && (!where.id || flat) && !held && !toy;
  let topAt = 0;                          // since when it is 🏠: a tap meant for the ⬅️ it was a moment ago never takes her out of the island
  function back() {
    const b = $('back'), top = high();
    if (top && b.dataset.a11y !== 'home') topAt = performance.now();
    b.textContent = top ? '🏠' : '⬅️';
    b.dataset.a11y = top ? 'home' : 'back';
    b.setAttribute('aria-label', top ? 'home' : 'back');
    island.dataset.high = top ? 'yes' : '';                          // from high up, only what takes her to the games
  }
  function title() {
    const s = where.view === 'island' && region(where.id), g = where.view === 'corner' && gameOf(where.id), d = g && W.def(g.id);
    const name = where.view === 'house' ? M.t(T.casa) : s ? M.t(s.name) : g ? M.t(d ? d.name : g.name) : M.t(T.title);
    $('title').textContent = name;
    document.title = `${name} · Laboratorio Mellis`;
  }
  $('back').addEventListener('click', (e) => {
    e.preventDefault();
    sync();
    if (!high() || open()) { if (!own) history.back(); return; }
    if (performance.now() - topAt > 700) out();
  });

  // ---------- The land ----------
  // What the land asks for: every game with its place, its building and who may be seen outside. The pictures are the light half of each corner
  const css = getComputedStyle(document.documentElement);
  const plain = (svg) => svg.replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim()).replace(/class="lit"/g, `fill="${css.getPropertyValue('--lit').trim()}"`);
  const OUT = 5;                                                    // the most prizes of one corner that may be out of doors
  function outside(id) {
    const d = W.def(id), lv = W.levels(id), last = Object.keys(((W.state().c || {})[id] || {}).p || {}).pop(), closed = W.parcels(id).map((x) => x.prize), l = W.last(), newest = (p) => !!l && l.corner === id && l.id === p;
    return d.prizes.filter((p) => lv[p.id] && !closed.includes(p.id) && !W.visiting(id, p.id))
      .sort((a, b) => newest(b.id) - newest(a.id) || (b.id === last) - (a.id === last) || lv[b.id] - lv[a.id]).slice(0, OUT)
      .map((p) => ({ id: p.id, name: p.name, level: lv[p.id], gold: lv[p.id] === 3 && d.gild !== false, traits: W.traits(id, p.id), newest: newest(p.id), last: p.id === last, svg: plain(W.svgOf(id, p.id, lv[p.id])) }));
  }
  function corners(ids) {
    const gifts = W.waiting();
    return all().filter((g) => !ids || ids.includes(g.id)).map((g) => {
      const joined = W.on(g.id), d = joined && W.def(g.id), r = joined ? W.read(g.id) : { have: 0, total: 0, gold: 0 };
      return { id: g.id, shelf: g.shelf, plot: g.plot, shut: !W.isOpen(g.id), go: !W.whole() && W.first(g.id), name: (d || { name: Houses.name(g.id) || g.name }).name, game: g.name, icon: g.icon, color: g.color, joined, ...r, svg: (d ? plain(landmark(g.id, r)) : joined && plain(Houses.art(g.id, r))) || null, gift: gifts.includes(g.id) && Math.max(...W.parcels(g.id).map((p) => p.level)), out: d ? outside(g.id) : [] };
    });
  }
  // The prizes of a corner are out of doors once its file is here: the land asks for the ones she comes near to
  const near = (ids) => Promise.all(ids.map((id) => W.load(id).catch(() => {}))).then(() => { if (!island.hidden) land.change(ids); });
  let more1 = null;
  // what she puts with her own hand (things.js) comes right behind the first picture
  let bag1 = null;
  const things = () => (bag1 = bag1 || (window.WorldThings ? Promise.resolve() : Promise.all([script('things.js'), window.Pieces.later()])).then(() => (W.things.elsewhere() ? script('land/moved.js').then(() => window.Moved.all(W.things)) : 0)).then(() => { if (!window.Fixture) W.things.start(window.WorldThings.list); hands(); land.change(); }).catch((e) => { bag1 = null; throw e; }));
  const extras = () => (more1 = more1 || Promise.all([...['room.js', 'life.js', 'arrival.js', 'cool.js', 'cards.js', 'moments.css', 'places.css', 'places.js'].map(script), things()]).then(() => { Room = window.WorldRoom({ get where() { return where; }, get land() { return land; }, T, esc, say, anim, script, now, tone, title, landmark, gameOf, play, show, go, shut, closeCard, fresh, brought, toLand, toClouds, place(key) { toHold = key; toLand(); } }); extras.come = true; window.WorldPlaces.start({ land, say, esc, hands, T, busy, at: () => where }); if (where.list) window.WorldPlaces.marks(tray); window.WorldCool.start(() => where.view !== 'island' && !(Room.room && Room.room.busy)); }).catch((e) => { more1 = null; throw e; }));
  let pointed = '';                                                 // the corner a finger points at
  function openLand() {
    island.insertAdjacentHTML('beforeend', `<nav class="w-nav"><button id="all"><i aria-hidden="true">🗺️</i><b></b></button><button id="bag" aria-label="${esc(M.t(T.mine))}" hidden>🎒</button><button id="snap" aria-label="${esc(M.t(T.snap))}">📷</button></nav>`);
    const fly = $('land').querySelector('.w-fly');                    // the twins, in the clouds while the land is on its way
    if (window.IslandLand.double) $('land').innerHTML = ''; else if (fly) fly.innerHTML = `<u>${window.WorldArt.balloon('cheer')}</u>`;
    land = window.IslandLand($('land'), {
      corners, date: now,
      open: W.isOpen,
      wonders: () => (W.whole() ? W.wonders(window.WorldWonders) : []),   // one thing at a time: first the clouds, then these and who comes to visit
      hint: () => pointed || (fresh() ? byShelf().find((g) => W.isOpen(g.id)).id : ''),
      next(id) { const t = W.def(id) && W.target(id); return t ? plain(W.svgOf(id, t.id, 1)) : ''; }, // who she plays for there: the land shows only the shadow
      faces: (n) => corners().flatMap((c) => c.out).sort((a, b) => b.newest - a.newest).slice(0, n).map((q) => q.svg),   // who sits at the wonder that is being built
      newest: () => (W.last() || {}).corner || '',
      calling() { if (where.view === 'island') { const line = novice() && byShelf().filter((g) => W.isOpen(g.id)).length === 3 ? T.three : T.who; say(line); if (land.note) land.note(line); } },   // with nothing won yet: before the first houses, or before the first one of all
      going(id) { if (window.WorldPlaces) window.WorldPlaces.hush(); W.enter(id).catch(() => {}); },
      house: true, enter, near, play, lately: () => M.store.get('mellis.recent', []),
      // behind the clouds: what a corner and a parcel need, and the corners waited for by name (the newest, the parcels)
      before: () => Promise.all([extras().catch(() => {}), near([...new Set([...W.waiting(), (W.last() || {}).corner])].filter(Boolean))]),
      gift: go,                                                     // she tapped the parcel at the door
      at(id) {                                                      // the address follows her, and ⬅️ and the phone's own back with it
        if (where.view === 'island' && !where.list && id !== where.id) {
          const was = where.id;
          where.id = id;
          if (id && !was && window.WorldPlaces) window.WorldPlaces.arrive(id);
          stepTo(id);
        }
        back();
        title();
      },
      prize() {}, wonder() {},
      marking() { window.WorldPlaces.hush(); }, mark(id) { window.WorldPlaces.mark(id); }, marked: (id) => W.knows(`m-${id}`), // the real places of Mallorca (land/marks.js)
      guest: () => (W.whole() ? W.guest(today()) : null), helped: () => W.helped(today()), // who comes to visit today, and she has helped them (saved before anything moves)
      says(what, id) { const g = window.WorldGuests, line = id ? window.WorldWonders.find((w) => w.id === id)[what] : g[what] || g.wish[what]; if (what !== 'name') say(line); return line; },
      things: () => (W.things.elsewhere() ? [] : W.things.placed()),
      put: (key, at, flip) => { W.things.put(key, at, flip); },       // saved each time her finger lets go
      home: (key) => { W.things.home(key); },
      thing: (key) => offerLift(key), lift: (key) => { const t = W.things.all().find((x) => x.key === key); if (t) hold(t); },
      playing(id) { toy = id || ''; hands(); back(); if (toy && !window.Postcard) getPostcard().catch(() => 0); }, // 📷 is ready before she needs it: her fireworks do not wait
    });
    land.ready.then(() => { if (!window.IslandLand.double && !$('land').querySelector('canvas')) { flat = true; $('land').innerHTML = ''; pave(); show(); return; } });
    $('all').onclick = openList;
    $('bag').onclick = openBag;
    $('snap').onclick = snap;
  }
  // ---------- 📷: a postcard of what is on the screen (postcard.js) ----------
  let cardFiles = null;
  const getPostcard = () => (cardFiles = cardFiles || Promise.all(['../kit/share.js', 'postcard.css', 'postcard.js'].map(script)).catch((e) => { cardFiles = null; throw e; }));
  async function snap() {
    M.sounds.pop();
    try { await getPostcard(); if (!island.hidden && !held) await window.Postcard.snap(land, now()); } catch (e) { console.error(e); }
  }
  // ---------- Her own hand: a thing she is putting somewhere, and a wonder she is driving ----------
  // While a thing is in her hand 🗺️ 🎒 are 🎒 (back in the bag) and ✅ (it stays). The land does the rest: the shadow, the free ground, the finger
  let held = null, toy = '', lifted = 0;                              // lifted: the one she has just touched, and ✋ offers to move
  function hands() {
    const nav = island.querySelector('.w-nav'), news = land.hold && W.whole() ? W.things.due() + W.things.news().length : 0;
    $('bag').hidden = !land.hold || novice() || !(news || W.things.bag().length); // it is there when there is something in it
    $('bag').innerHTML = `🎒${news ? `<b class="n">${news}</b>` : ''}`;
    island.dataset.novice = novice() ? 'yes' : '';
    island.dataset.hand = toy ? 'toy' : held ? 'yes' : '';
    nav.querySelectorAll('[data-hand]').forEach((b) => b.remove());
    $('all').lastChild.textContent = M.t(window.WorldList.JOCS);
    if (held) nav.insertAdjacentHTML('beforeend', `<button data-hand="bag" aria-label="${esc(M.t(T.bag))}">🎒</button><button data-hand="stay" aria-label="${esc(M.t(T.leave))}">✅</button>`);
    else if (lifted && !toy) nav.insertAdjacentHTML('beforeend', '<button data-hand="lift" aria-label="✋">✋</button>');
    queueMicrotask(sync);
  }
  function offerLift(key) { lifted = key; hands(); clearTimeout(offerLift.t); offerLift.t = setTimeout(() => { lifted = 0; hands(); }, 6000); }
  async function hold(t) {
    await things();
    if (held) await letGo();
    held = t; lifted = 0;
    if (!t.at) say(W.things.placed().length ? (window.WorldThings.get(t.id) || {}).name || T.place : T.place); // the first one says what to do
    hands(); back();
    const ok = await land.hold(t.at ? t : { key: t.key, id: t.id });
    if (!ok && held === t) { held = null; hands(); back(); }
  }
  async function letGo(bag) {
    const r = bag && island.querySelector('[data-hand="bag"]').getBoundingClientRect();
    held = null;
    hands(); back();
    await land.drop(r ? [r.left + r.width / 2, r.top + r.height / 2] : null);
    hands();
    if (!held) arrive();                                            // what was waiting while her hands were busy
  }
  island.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hand]'), what = b && b.tagName === 'BUTTON' && b.dataset.hand;
    if (what === 'lift') { const t = W.things.all().find((x) => x.key === lifted); if (t) hold(t); } else if (what) { M.sounds.pop(); letGo(what === 'bag'); }
  });
  // ---------- What asks for her when she arrives on the land ----------
  // One thing each time she arrives, the first there is of these: a parcel that waits, a wonder that is ready, who was already here.
  // Each comes once in a visit.
  const brought = new Set();                                        // the corners whose parcel is already at the door
  let opened = false, parting = false, arrivals = 0, toHold = 0;     // toHold: the thing she has just chosen and wants to place now
  async function arrive() {
    const turn = ++arrivals;
    await land.ready;
    const thing = toHold && W.things.all().find((x) => x.key === toHold);
    toHold = 0;
    if (thing) { hold(thing); return; }
    await nap(M.calm ? 100 : 900);                                  // first the land
    if (turn !== arrivals || where.view !== 'island' || flat || !tray.hidden || held || toy) return;
    const gift = W.waiting().find((id) => !brought.has(id)), now1 = straight; straight = false;
    if (gift && !now1) { bring(gift); return; }
    // What her last round has opened: saved before anything moves, and one shelf after the other
    let more = land.part && W.reveal();
    if (more) {                                                     // …and nothing else calls until she comes back
      W.once('circle');
      for (; more; more = turn === arrivals && W.reveal()) { parting = true; say(T[more]); await land.part(more, T[more]); parting = false; await nap(M.calm ? 3000 : 900); }
      return;
    }
    // Each house is a game, and what she wins there comes to live in it: who has prizes and never saw it is told once, and never again
    if (land.tell && !fresh() && W.once('circle')) { say(T.circle); await land.tell((W.last() || {}).corner || W.joined().find((g) => W.read(g.id).have).id, T.circle); return; }
    const next = !opened && W.whole() && W.wonders(window.WorldWonders).find((x) => !x.open && x.stage === x.of);
    if (!next) { alreadyHere().catch((e) => console.error(e)); return; }
    opened = true;
    W.wonder(next.id);                                              // saved before anything moves
    say(window.WorldWonders.find((x) => x.id === next.id).says);
    await land.unveil(next.id);
    if (!island.hidden) land.change();
  }
  // The twins' balloon leaves the parcel at the door of its corner. She opens it, never the page: with a tap (gift, below)
  async function bring(id) {
    brought.add(id);
    W.enter(id).catch(() => {});                                    // its scene comes meanwhile
    await extras();
    say(window.WorldArrival.PARCEL);
    await (land.bring ? land.bring(id) : land.flyTo({ corner: id }));
  }
  // 🎒 (and what the twins say of each region): places.js
  const openBag = () => { mine(); return extras().then(() => window.WorldPlaces.bag(tray)).catch((e) => console.error(e)); };
  const busy = () => parting || held || toy || !tray.hidden || W.waiting().some((id) => brought.has(id));
  function landmark(id, read) {
    const d = W.def(id), g = gameOf(id);
    try { const own = d && d.landmark ? d.landmark(read || W.read(id)) : Houses.art(id, read || W.read(id)); if (own) return own; } catch (e) { console.error(e); }
    return `<em>${g.icon}</em>`;
  }

  // ---------- The twins' own house ----------
  // Its files come the first time (they are not part of the land's first load). house.js draws it, and says what ⬅️ closes first
  let houseFiles = null;
  const getHouse = () => (houseFiles = houseFiles || ['house.css', 'rooms.js', 'brings.js', 'folk.js', 'big.js', 'kitchen.js', 'house.js'].reduce((q, f) => q.then(() => script(`house/${f}`)), Promise.all([getPostcard(), window.Pieces.later()])).catch((e) => { houseFiles = null; throw e; }));
  let draws = 0;                                                    // asked for twice while its file is on its way: only the last one stands
  async function drawHouse() {
    const draw = ++draws;
    if (!corner.querySelector('.h-stage')) corner.innerHTML = '<div class="c-back"></div><div class="c-stage"></div>';
    try { await getHouse(); } catch (e) { console.error(e); corner.querySelector('.c-stage').innerHTML = `<p class="c-lost">${M.t(T.lost)}</p>`; return; }
    if (draw !== draws || where.view !== 'house') return;
    await window.House.open(corner, { now, tone, go(id) { if (gameOf(id)) play(id); } });
  }

  // ---------- A corner (room.js) ----------
  let Room = null;                                                  // it comes with the first corner (extras)
  function drawCorner() {
    if (!Room) corner.innerHTML = '<div class="c-back"></div><div class="c-stage"></div>';
    W.enter(where.id).catch(() => {});                              // both at once
    extras().then(() => { if (where.view === 'corner') Room.draw(); }, (e) => { console.error(e); corner.innerHTML = `<p class="c-lost">${M.t(T.lost)}</p>`; });
  }
  // The name in the top bar reads over any sky
  function tone() {
    const back = corner.querySelector('.c-back');
    if (!back) return;
    const [r, g, b] = getComputedStyle(back).backgroundColor.match(/[\d.]+/g).map(Number);
    document.body.dataset.tone = r * 0.3 + g * 0.59 + b * 0.11 < 140 ? 'dark' : 'light';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tone);

  // ---------- The prizes of the corner, one of them seen close and its trips (cards.js), and every tap in a list ----------
  function closeTray() { tray.hidden = true; tray.innerHTML = ''; }
  tray.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile'), to = e.target.closest('[data-go]'), take = e.target.closest('[data-take]'), one = e.target.closest('[data-pick]'), mark = e.target.closest('[data-mark]');
    if (mark) { closeList(() => { mine(); land.mark(mark.dataset.mark, true); }); return; }
    const over = e.target.closest('[data-region]');
    if (over && over.tagName === 'BUTTON') { closeList(() => { mine(); land.flyTo({ region: over.dataset.region }); }); return; }
    if (one) { W.things.pick(one.dataset.pick); say(window.WorldThings.get(one.dataset.pick).name); M.sounds.match(); openBag(); return; }
    if (take) { closeTray(); const t = W.things.all().find((x) => x.key === +take.dataset.take); if (t) hold(t); return; }
    if (e.target.closest('a.x')) { out(e); return; }
    const start = e.target.closest('.g-play'), id = start && start.dataset.id;
    if (start) { keepPlace(); if (W.first(id)) { e.preventDefault(); play(id); } return; }
    if (e.target.closest('.g-more')) { W.openAll(); M.sounds.match(); show(); return; }
    if (to) { W.note(440, 0, 0.3, 'triangle', 0.14, 880); fromList(to.dataset.go); } else if (tile) Room.openCard(tile.dataset.tile);
    else if (!e.target.closest('.tray-box') || e.target.closest('button.x')) { if (tray.querySelector('.list')) closeList(); else closeTray(); }
  });
  pcard.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.hash.slice(1)); } }, true);   // 🏡 of a postcard
  function closeCard() { pcard.hidden = true; pcard.innerHTML = ''; }
  function shut() { closeCard(); closeTray(); if (Room) Room.withdraw(); }
  // ---------- Who is already here ----------
  // The first time she sees the land, what she had won in a game's last album has come over: everybody at once, in one
  // moment. Then they run to where they live, and a finger shows it.
  async function alreadyHere() {
    const all = W.already();
    if (!all.length) return false;
    const list = (await Promise.all(all.map((x) => W.load(x.corner).then((d) => x.ids.filter((p) => W.prize(d.id, p)).map((p) => ({ corner: d.id, id: p, level: W.levels(d.id)[p] })), () => [])))).flat();
    if (!list.length) return false;
    await extras();
    W.greeted();                                                   // they are hers already: this is only the moment
    await window.WorldLife.already(list, (id) => land.door(land.where.whole ? { region: home(id) } : { corner: id }));
    pointed = list[0].corner;
    land.change();
    return true;
  }

  // ---------- Start ----------
  M.mountControls($('controls'));
  // The room left under the top bar (it grows with bigger text)
  const bar = document.querySelector('.topbar');
  const measure = () => document.documentElement.style.setProperty('--bar', `${bar.offsetHeight}px`);
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);
  M.onLang(() => { if (where.view === 'corner' && Room && Room.again()) return; show(); }); // never in the middle of an arrival: right after it
  window.addEventListener('pageshow', (e) => { if (e.persisted) { brought.clear(); doorstep().then(show); } });   // back from a game with the phone's back button
  function script(src) { return new Promise((ok, no) => { const css = /\.css$/.test(src), s = document.createElement(css ? 'link' : 'script'); if (css) { s.rel = 'stylesheet'; s.href = src; } else s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  (async () => {
    if (W.FIXTURE) { await Promise.all([script('things.js'), window.Pieces.later()]); await script('fixture.js'); }
    const asked = /[?&]land=double/.test(location.search);           // no WebGL: the list is the island (flat), and the double only holds the place of the land
    flat = !window.IslandLand && !asked;
    if (flat || asked) await script('land-double.js');
    openLand();
    if (window.Fixture) await window.Fixture.ready;
    await doorstep();
    pave();
    show();
    things().catch(() => {});
  })();
  M.island = { show, go, get room() { return Room && Room.room; }, get land() { return land; }, brought };                      // for the tests
})();
