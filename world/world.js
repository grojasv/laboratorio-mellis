// L'illa de les Mellis, the half that knows what she has won: the corners that open over the land, their prizes and visitors, the wonders.
// The land under them is the other half (world/land/), and docs/WORLD.md, "The land", is what they say to each other.
// By the address: #maths is a region of the land (or the shelf it holds), #clock is a corner (a game), #list is every game (list.js),
// nothing is the whole island.
// The rules and what is saved are in shared/world.js, the parcel in arrival.js.
(function () {
  const M = window.Mellis, W = M.world, Houses = window.WorldHouses || { art: () => '', name: () => null };
  let Life = null, Cards = null;                                    // world/life.js and world/cards.js, with the first corner (extras)
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const island = $('island'), corner = $('corner'), tray = $('tray'), pcard = $('pcard');
  const T = {
    title: L("L'illa de les Mellis", 'La isla de las Mellis', 'The Mellis island'),
    mine: L('La motxilla', 'La mochila', 'The bag'),
    news: L('Teniu coses noves a la motxilla!', '¡Tenéis cosas nuevas en la mochila!', 'You have new things in the bag!'),
    pick: L('Triau-ne una!', '¡Elegid una!', 'Choose one!'),
    place: L('Posau-ho allà on vulgueu!', '¡Ponedlo donde queráis!', 'Put it wherever you like!'),
    play: L('A jugar!', '¡A jugar!', 'Play!'),
    prizes: L('Premis', 'Premios', 'Prizes'),
    want: L('Volem aquest!', '¡Queremos este!', 'We want this one!'),
    go: L('De visita!', '¡De visita!', 'Go visiting!'),
    home: L('Torna a casa!', '¡Vuelve a casa!', 'Come back home!'),
    whom: L('On anam de visita?', '¿Adónde vamos de visita?', 'Where shall we go visiting?'),
    hello: L('Hola! He vengut de visita!', '¡Hola! ¡He venido de visita!', 'Hello! I came to visit!'),
    next: [L('Jugau una partida i vendrà!', '¡Jugad una partida y vendrá!', 'Play a round and it will come!'),
      L('Amb dues estrelles farà un truc!', '¡Con dos estrellas hará un truco!', 'With two stars it will do a trick!'),
      L("Amb tres estrelles serà d'or!", '¡Con tres estrellas será de oro!', 'Three stars will turn it gold!'),
      L("És d'or! Pot anar de visita!", '¡Es de oro! ¡Puede ir de visita!', 'It is golden! It can go visiting!'), L("És d'or!", '¡Es de oro!', 'It is golden!')],
    leave: L('Ja està!', '¡Listo!', 'Done!'),
    bag: L('A la motxilla!', '¡A la mochila!', 'Back in the bag!'),
    casa: L('La casa de les Mellis', 'La casa de las Mellis', "The Mellis' house"),
    who: L("Cada casa és un joc. Qui s'amaga darrere aquesta? Tocau-la!", 'Cada casa es un juego. ¿Quién se esconde detrás de esta? ¡Tocadla!', 'Each house is a game. Who is hiding behind this one? Touch it!'),
    circle: L('Cada casa és un joc. Jugau, i els premis vendran a viure aquí!', 'Cada casa es un juego. ¡Jugad, y los premios vendrán a vivir aquí!', 'Each house is a game. Play, and the prizes will come to live here!'),
    snap: L('Fes una postal', 'Haz una postal', 'Take a postcard'),
    lost: L('Aquest racó encara dorm. Tornau-hi després!', 'Este rincón aún duerme. ¡Volved luego!', 'This corner is still asleep. Come back later!'),
  };
  const say = (line) => M.speak(M.spoken(M.t(line)), M.lang);
  const shelves = window.MELLIS_SHELVES;
  const all = () => [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
  const gameOf = (id) => all().find((g) => g.id === id);
  const anim = (el, frames, ms, opts) => (M.calm || !el.animate ? Promise.resolve() : new Promise((r) => { const a = el.animate(frames, { duration: ms, easing: 'ease-out', ...opts }); a.onfinish = a.oncancel = r; setTimeout(r, ms + 250); }));
  const byShelf = () => shelves.flatMap((s) => W.joined().filter((g) => g.shelf === s.id));
  // Nothing won yet anywhere on the island: a finger shows the way, and the first corner tells what a shadow is
  const fresh = () => !W.joined().some((g) => W.read(g.id).have);
  const novice = () => fresh() && !M.store.get('mellis.recent', []).length;
  const finger = '<span class="w-finger" aria-hidden="true">👆</span>';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---------- One screen at a time, with the phone's back button working too ----------
  // list: 🗺️ is open over the island. shown: the land has been asked to paint (never before she needs it). flat: it cannot, and the list is all there is
  let where = { view: '', id: '' }, land = null, shown = false, asleep = false, flat = false;
  const at = W.FIXTURE && /[?&]at=([^&]+)/.exec(location.search), now = () => (at ? new Date(decodeURIComponent(at[1])) : new Date());
  const today = () => { const d = now(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const region = (id) => (land && land.regions.find((x) => x.id === id || x.shelf === id)) || null;
  const home = (id) => { const r = region(id === 'casa' ? 'make' : (gameOf(id) || {}).shelf); return r ? r.id : ''; };   // the region where a corner lives
  function read() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id === 'casa') return { view: 'house', id };                  // the twins' own house: world/house/
    if (W.on(id) && gameOf(id)) return { view: 'corner', id };
    const list = id === 'list' || flat;
    return { view: 'island', id: (region(list ? (history.state || {}).from : id) || {}).id || '', list };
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
  function play(g) { location.href = `${W.BASE}${g.path}`; }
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
    clearBubbles();
    if (was.view === 'corner') leaveCorner(); else if (was.view === 'house' && window.House) window.House.close();
    document.body.dataset.view = where.view;
    M.busy(where.view !== 'island');     // a new version never reloads the page while a parcel is being opened
    if (where.view !== 'island') {       // the corner grows out of its door, and the land rests under it
      corner.hidden = false;
      if (where.view === 'house') drawHouse(); else drawCorner();
      held = null; toy = ''; hands();                                 // what was in her hand stays where it was
      const id = where.id, done = () => { if (where.view !== 'island') { island.hidden = true; asleep = true; land.sleep(); } };
      if (was.view === 'island') door(id, true).then(done); else done();
    } else {
      const to = where.id ? { region: where.id } : {};
      island.hidden = false;
      if (where.list) { window.WorldList.open(tray, { byShelf, landmark, only: flat }); window.WorldList.place(tray, (history.state || {}).at); } else if (shown && !asleep) land.change();
      if (where.list && extras.come) window.WorldPlaces.marks(tray); else if (where.list && !shown) setTimeout(() => extras().catch(() => {}), 700);
      if (shown && !asleep && was.view === 'island') { if (was.id !== where.id) land.flyTo(to); } else if (!where.list) firstLand(was.view && was.view !== 'island' ? { corner: was.id } : to);
      hands();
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
  function fromList(id) { keepPlace(); follow(id); show(); }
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

  // ---------- A line somebody on the page says: a bubble over them, and the voice ----------
  let bubbles = [];
  const clearBubbles = () => { bubbles.forEach((b) => b.remove()); bubbles = []; document.body.classList.remove('saying'); };
  function bubble(el, line, quiet) {
    clearBubbles();
    const b = document.createElement('p'), r = el.getBoundingClientRect();
    b.className = 'w-say kit-bubble pop';
    b.textContent = M.t(line);
    document.body.appendChild(b);
    const w = b.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    const under = r.top < b.offsetHeight + 74;
    b.dataset.tail = under ? 'top' : 'bottom';
    b.style.left = `${x}px`;
    b.style.top = under ? `${Math.min(r.bottom + 12, innerHeight - b.offsetHeight - 8)}px` : `${r.top - b.offsetHeight - 10}px`;
    b.style.setProperty('--kit-tail-at', `${Math.max(26, Math.min(w - 26, r.left + r.width / 2 - x))}px`);
    bubbles.push(b);
    document.body.classList.add('saying'); // the twins are quiet while somebody else talks
    if (!quiet) say(line);
    setTimeout(() => { if (bubbles.includes(b)) clearBubbles(); }, 3000);
  }

  // ---------- The land ----------
  // What the land asks for: every game with its place, its building and who may be seen outside. The pictures are the light half of each corner
  const css = getComputedStyle(document.documentElement);
  const plain = (svg) => svg.replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim()).replace(/class="lit"/g, `fill="${css.getPropertyValue('--lit').trim()}"`);
  const OUT = 5;                                                    // the most prizes of one corner that may be out of doors
  function outside(id) {
    const d = W.def(id), lv = W.levels(id), closed = W.parcels(id).map((x) => x.prize), l = W.last(), newest = (p) => !!l && l.corner === id && l.id === p;
    return d.prizes.filter((p) => lv[p.id] && !closed.includes(p.id) && !W.visiting(id, p.id))
      .sort((a, b) => newest(b.id) - newest(a.id) || lv[b.id] - lv[a.id]).slice(0, OUT)
      .map((p) => ({ id: p.id, name: p.name, level: lv[p.id], gold: lv[p.id] === 3 && d.gild !== false, traits: W.traits(id, p.id), newest: newest(p.id), svg: plain(W.svgOf(id, p.id, lv[p.id])) }));
  }
  function corners(ids) {
    const gifts = W.waiting();
    return all().filter((g) => !ids || ids.includes(g.id)).map((g) => {
      const joined = W.on(g.id), d = joined && W.def(g.id), r = joined ? W.read(g.id) : { have: 0, total: 0, gold: 0 };
      return { id: g.id, shelf: g.shelf, plot: g.plot, name: (d || { name: Houses.name(g.id) || g.name }).name, game: g.name, icon: g.icon, color: g.color, joined, ...r, svg: (d ? plain(landmark(g.id, r)) : joined && plain(Houses.art(g.id, r))) || null, gift: gifts.includes(g.id) && Math.max(...W.parcels(g.id).map((p) => p.level)), out: d ? outside(g.id) : [] };
    });
  }
  // The prizes of a corner are out of doors once its file is here: the land asks for the ones she comes near to
  const near = (ids) => Promise.all(ids.map((id) => W.load(id).catch(() => {}))).then(() => { if (!island.hidden) land.change(ids); });
  let more1 = null;
  // what she puts with her own hand (things.js) comes right behind the first picture: a new island has none yet
  let bag1 = null;
  const things = () => (bag1 = bag1 || (window.WorldThings ? Promise.resolve() : Promise.all([script('things.js'), window.Pieces.later()])).then(() => (W.things.elsewhere() ? script('land/moved.js').then(() => window.Moved.all(W.things)) : 0)).then(() => { if (!window.Fixture) W.things.start(window.WorldThings.list); hands(); land.change(); }).catch((e) => { bag1 = null; throw e; }));
  const extras = () => (more1 = more1 || Promise.all([...['life.js', 'arrival.js', 'cool.js', 'cards.js', 'moments.css', 'places.css', 'places.js'].map(script), things()]).then(() => { Life = window.WorldLife; Cards = window.WorldCards({ get room() { return room; }, get where() { return where; }, T, esc, say, words, others, landmark, refresh, bringHome, guestsIn, go, shut, closeCard }); extras.come = true; window.WorldPlaces.start({ land, say, esc, hands, T, busy, at: () => where }); if (where.list) window.WorldPlaces.marks(tray); window.WorldCool.start(() => where.view !== 'island' && !(room && room.busy)); }).catch((e) => { more1 = null; throw e; }));
  let pointed = '';                                                 // the corner a finger points at
  function openLand() {
    island.insertAdjacentHTML('beforeend', `<nav class="w-nav"><button id="all"><i aria-hidden="true">🗺️</i><b></b></button><button id="bag" aria-label="${esc(M.t(T.mine))}" hidden>🎒</button><button id="snap" aria-label="${esc(M.t(T.snap))}">📷</button></nav>`);
    const fly = $('land').querySelector('.w-fly');                    // the twins, in the clouds while the land is on its way
    if (window.IslandLand.double) $('land').innerHTML = ''; else if (fly) fly.innerHTML = `<u>${window.WorldArt.balloon('cheer')}</u>`;
    land = window.IslandLand($('land'), {
      corners, date: now,
      wonders: () => W.wonders(window.WorldWonders),
      hint: () => pointed || (fresh() ? byShelf()[0].id : ''),
      next(id) { const t = W.def(id) && W.target(id); return t ? plain(W.svgOf(id, t.id, 1)) : ''; }, // who she plays for there: the land shows only the shadow
      faces: (n) => corners().flatMap((c) => c.out).sort((a, b) => b.newest - a.newest).slice(0, n).map((q) => q.svg),   // who sits at the wonder that is being built
      newest: () => (W.last() || {}).corner || '',
      calling() { if (where.view === 'island') { say(T.who); if (land.note) land.note(T.who); } },          // with nothing won yet: she is before the first house
      going(id) { if (window.WorldPlaces) window.WorldPlaces.hush(); W.enter(id).catch(() => {}); },
      house: true, enter: go, near,
      // behind the clouds, before she sees the land: what a corner and a parcel need, and the corners whose prizes are waited for by name (the newest, the parcels)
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
      guest: () => (novice() ? null : W.guest(today())), helped: () => W.helped(today()), // who comes to visit today, and she has helped them (saved before anything moves)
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
    const nav = island.querySelector('.w-nav'), news = land.hold ? W.things.due() + W.things.news().length : 0;
    $('bag').hidden = !land.hold || !(news || W.things.bag().length); // it is there when there is something in it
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
  // One thing each time she arrives, the first there is of these: a parcel that waits, a wonder that is ready, who was already here
  // (and after them the land's own surprise of the day). Each parcel, one wonder and that moment come once in a visit.
  const brought = new Set();                                        // the corners whose parcel is already at the door
  let opened = false, arrivals = 0, invited = false, toHold = 0;     // toHold: the thing she has just chosen and wants to place now
  async function arrive() {
    const turn = ++arrivals;
    await land.ready;
    const thing = toHold && W.things.all().find((x) => x.key === toHold);
    toHold = 0;
    if (thing) { hold(thing); return; }
    await nap(M.calm ? 100 : 900);                                  // first the land
    if (turn !== arrivals || where.view !== 'island' || flat || !tray.hidden || held || toy) return;
    const gift = W.waiting().find((id) => !brought.has(id));
    if (gift) { bring(gift); return; }
    // Each house is a game, and what she wins there comes to live in it: who has prizes and never saw it is told once, and never again
    if (land.tell && !fresh() && W.once('circle')) { say(T.circle); await land.tell((W.last() || {}).corner || W.joined().find((g) => W.read(g.id).have).id, T.circle); return; }
    const next = !opened && W.wonders(window.WorldWonders).find((x) => !x.open && x.stage === x.of);
    if (!next) { alreadyHere().catch((e) => console.error(e)).then((moment) => { if (!moment) invite(); }); return; }
    opened = true;
    W.wonder(next.id);                                              // saved before anything moves
    say(window.WorldWonders.find((x) => x.id === next.id).says);
    await land.unveil(next.id);
    if (!island.hidden) land.change();
  }
  // New things in her bag: it hops and the twins say so, once a visit. After that only its number stays, until she looks
  function invite() {
    if (invited || $('bag').hidden || !$('bag').querySelector('.n') || where.view !== 'island' || held || toy || !tray.hidden) return;
    invited = true;
    say(T.news);
    anim($('bag'), [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-10deg)' }, { transform: 'scale(1.15, .85)' }, { transform: 'translateY(-12px) rotate(8deg)' }, { transform: 'none' }], 900);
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
  const busy = () => held || toy || !tray.hidden || W.waiting().some((id) => brought.has(id));
  function landmark(id, read) {
    const d = W.def(id), g = gameOf(id);
    try { const own = d && d.landmark ? d.landmark(read || W.read(id)) : Houses.art(id, read || W.read(id)); if (own) return own; } catch (e) { console.error(e); }
    return `<em>${g.icon}</em>`;
  }

  // ---------- The twins' own house ----------
  // Its files come the first time (they are not part of the land's first load). house.js draws it, and says what ⬅️ closes first
  let houseFiles = null;
  const getHouse = () => (houseFiles = houseFiles || ['house.css', 'rooms.js', 'brings.js', 'folk.js', 'big.js', 'kitchen.js', 'house.js'].reduce((q, f) => q.then(() => script(`house/${f}`)), Promise.all([getPostcard(), window.Pieces.later()])).catch((e) => { houseFiles = null; throw e; }));
  async function drawHouse() {
    const draw = ++draws;
    if (!corner.querySelector('.h-stage')) corner.innerHTML = '<div class="c-back"></div><div class="c-stage"></div>';
    try { await getHouse(); } catch (e) { console.error(e); corner.querySelector('.c-stage').innerHTML = `<p class="c-lost">${M.t(T.lost)}</p>`; return; }
    if (draw !== draws || where.view !== 'house') return;
    await window.House.open(corner, { now, tone, go(id) { const g = gameOf(id); if (g) location.href = `${W.BASE}${g.path}`; } });
  }

  // ---------- A corner ----------
  let room = null; // { id, def, api, inst, levels, timers, stage }
  function leaveCorner() {
    if (!room) return;
    const r = room;
    room = null;
    r.dead = true;
    r.timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
    try { if (r.inst && r.inst.destroy) r.inst.destroy(); } catch (e) { console.error(e); }
    corner.innerHTML = '';
    const plate = document.querySelector('.c-name');
    if (plate) plate.remove();
    $('arrival').hidden = true;
  }
  // A corner's own words, when it has no rounds or no stars (docs/WORLD.md, "Its own words")
  const words = (def) => def.words || {};
  const paint = ([light, dark]) => `--a:${light};--b:${dark || light}`;
  // The sky goes behind the top bar and the ground is the bottom bar: the corner's own colours, or others while it runs
  function tint(el, own, light, dark) { const c = light ? [light, dark] : own; el.style.cssText = c ? paint(c) : ''; tone(); }
  // The hour, the season and the feast of the land, inside the corner too (light.js). Colours of its own cover that sky while they last
  function light(def) { if (def) { window.WorldLight.dress(corner, def, now()); tone(); } }
  function sky(def, day, night) {
    const back = corner.querySelector('.c-back'), own = !!(day || def.sky);
    back.classList.toggle('own', own);
    if (own) tint(back, def.sky, day, night); else light(def);
  }
  // The name in the top bar reads over any sky
  function tone() {
    const back = corner.querySelector('.c-back');
    if (!back) return;
    const [r, g, b] = getComputedStyle(back).backgroundColor.match(/[\d.]+/g).map(Number);
    document.body.dataset.tone = r * 0.3 + g * 0.59 + b * 0.11 < 140 ? 'dark' : 'light';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tone);
  let told = false, relang = false;
  const played = (id) => M.store.get('mellis.recent', [])[0] === id;  // she comes home from this very game: she knows how it goes, and ▶️ is there at once
  let draws = 0; // asked for twice while its file is on its way: only the last one stands
  async function drawCorner() {
    const id = where.id, g = gameOf(id), draw = ++draws;
    corner.innerHTML = `
      <div class="c-back"></div>
      <div class="c-stage" id="stage"></div>
      <div class="c-bar">
        <button class="c-tray" id="tray-btn"><i aria-hidden="true">📒</i><b id="tray-n"></b></button>
        <button class="c-trip" id="trip" hidden></button>
        <button class="c-play" id="play"><i aria-hidden="true">▶️</i><span>${M.t(T.play)}</span><u id="play-for"></u></button>
      </div>`;
    $('play').onclick = () => play(g);
    $('tray-btn').onclick = () => { if (room) Cards.openTray(); };
    let def;
    try { [def] = await Promise.all([W.enter(id), extras()]); } catch (e) { console.error(e); if (where.id === id) $('stage').innerHTML = `<p class="c-lost">${M.t(T.lost)}</p>`; return; }
    if (draw !== draws || where.id !== id || where.view !== 'corner') return;
    title();
    $('play').querySelector('span').innerHTML = M.t(words(def).play || T.play).split(' ').map((x) => `<em>${x}</em>`).join(' ');
    tint(corner.querySelector('.c-bar'), def.ground);

    const parcels = W.parcels(id), levels = W.levels(id);
    parcels.forEach((x) => { levels[x.prize] = x.from; });         // what is still in a parcel has not arrived yet
    window.WorldCool.touch();
    const r = (room = { id, def, levels, timers: [], stage: $('stage'), dead: false, landmark: (read) => landmark(id, read) });
    r.api = makeApi(r);
    const yard = async () => { if (!window.WorldYard) await script('yard.js'); return r.dead ? {} : window.WorldYard(r, r.stage, r.api, { wake: (el) => Life.wake(el) }); };   // no scene of its own, or it could not be put up
    try { r.inst = def.mount ? def.mount(r.stage, r.api) || {} : await yard(); } catch (e) { console.error(e); r.stage.innerHTML = ''; r.inst = await yard(); }
    if (r.dead) return;
    guestsIn(r);
    light(def);
    if (!r.tinted) sky(def);
    refresh();
    Life.start(r);
    welcome(M.t(def.name));
    await new Promise((ok) => setTimeout(ok, M.calm ? 0 : 350));
    if (r.dead) return;
    if (!parcels.length && fresh()) { // the very first corner
      if (!told && !played(id)) { told = true; await Life.first(r, $('play-for')); W.once('circle'); }
      if (r.dead) return;
      if (!relang) $('play').insertAdjacentHTML('beforeend', finger);
    }
    let mine = 0;                                                   // the last thing she chose
    for (const x of parcels) {
      if (r.dead) return;
      r.busy = true;
      const had = count(r);
      const el = await window.WorldArrival.play({
        corner: id, ...x, down: x === parcels[0] && brought.has(id), // she has just tapped it at the door
        took(key) { mine = key; },
        land() {
          r.levels[x.prize] = x.level;
          let out = null;
          try { out = r.inst.arrive && r.inst.arrive(x.prize, x.level, x.from); } catch (e) { console.error(e); }
          refresh();
          return out && out.getBoundingClientRect ? out : r.stage.querySelector(`[data-prize="${x.prize}"]:not([data-from])`);
        },
      });
      r.busy = false;
      if (r.dead) return;
      if (el && el.isConnected) W.perform(id, x.prize, inner(el), x.level);
      Life.greet(r, el);
      await Life.grew(r, had, count(r)); // 6, 12, all of them: the corner grows, a party
    }
    if (parcels.length || fresh()) $('play').classList.add('ready');
    if (mine && land.hold) placeIt(mine); else if (parcels.length && W.waiting().length) more();
    if (relang) { relang = false; show(); } // the language changed in the middle of it
  }
  // The thing she has just chosen: ✋ takes it to the land in her hand, or it waits in her bag
  function placeIt(key) {
    const b = $('trip'), t = W.things.all().find((x) => x.key === key);
    b.dataset.for = '✋';
    b.setAttribute('aria-label', M.t(T.place));
    b.innerHTML = `<span class="thing">${window.WorldThings.svg(t.id)}</span><i aria-hidden="true">✋</i>`;
    b.onclick = () => { toHold = key; toLand(); };
    b.hidden = false;
    b.parentElement.classList.add('with-trip');
  }
  // More parcels in other corners: the next one is a tap away, on the land
  function more() {
    const b = $('trip');
    b.dataset.for = '🎁';
    b.setAttribute('aria-label', M.t(window.WorldArrival.PARCEL));
    b.innerHTML = '<em aria-hidden="true">🎁</em><i aria-hidden="true">🎈</i>';
    b.onclick = toLand;
    b.hidden = false;
    b.parentElement.classList.add('with-trip');
  }
  // Its name, for a moment, over the top bar: never over the scene. Sideways the bar already says it.
  function welcome(name) {
    const w = document.createElement('p');
    w.className = 'c-name'; w.textContent = name;
    document.querySelector('.topbar').appendChild(w);
    setTimeout(() => w.remove(), 1650);
  }
  const count = (r) => Object.values(r.levels).filter(Boolean).length;
  const inner = (el) => (el.classList.contains('w-prize') && el.firstElementChild) || el;

  // What a corner gets: docs/WORLD.md
  function makeApi(r) {
    const api = {
      id: r.id, calm: M.calm,
      get levels() { return r.levels; },
      get guests() { return W.guests(r.id); },
      get away() { return W.away(r.id).filter((p) => p in r.levels); },
      say(line, el) { if (el) bubble(el, line); else say(line); },
      go(gameId) { const g = gameOf(gameId || r.id); if (g) play(g); },
      // A prize ready to stand in the scene: drawn at its level (or as a shadow), it answers to taps by itself
      prize(id) {
        const el = document.createElement('button');
        el.type = 'button';
        el.dataset.prize = id;
        paintPrize(r, el);
        return el;
      },
      paint(el) { paintPrize(r, el); return el; },
      // The prize in `el` does what it can do at its level; any other element does a hop
      poke(el) {
        const id = el.dataset.prize, from = el.dataset.from || r.id;
        const lv = from === r.id ? r.levels[id] : 3;
        return id && lv ? W.perform(from, id, inner(el), lv) : W.make('hop', el);
      },
      make: W.make,
      get: (k, d) => W.get(r.id, k, d), set: (k, v) => W.set(r.id, k, v),
      target: () => W.target(r.id),
      open: (id) => Cards.openCard(id),
      // Other colours behind the top bar and in the bottom bar while the corner runs (night falls); with nothing, its own again
      sky: (day, night) => { if (r.dead) return; r.tinted = !!day; sky(r.def, day, night); },
      ground: (day, night) => { if (!r.dead) tint(corner.querySelector('.c-bar'), r.def.ground, day, night); },
      // The land's moment (hour, season, today): never new Date(), the test address can change it
      date: () => now(),
      // { night: 0…1, dark, season, feast }: how it is outside now
      get light() { return window.WorldLight.on(now()); },
      // This tap on a prize was for something of the corner's own (it put the prize on the road): no trip is offered for it
      used(e) { e.wUsed = true; },
      after(ms, fn) { const t = setTimeout(() => { if (!r.dead) fn(); }, ms); r.timers.push(t); return t; },
      // every: rests while the app is in the background, a parcel is open or the prizes cover the corner
      every(ms, fn) { const t = setInterval(() => { if (!r.dead && !r.busy && !r.together && !document.hidden && tray.hidden && pcard.hidden) fn(); }, ms); r.timers.push(t); return t; },
    };
    return api;
  }
  function paintPrize(r, el) {
    const id = el.dataset.prize, p = W.prize(r.id, id), lv = r.levels[id] || 0;
    el.className = `${el.className.replace(/\bw-(prize|lv\d)\b/g, '').trim()} w-prize w-lv${lv}`.trim();
    el.setAttribute('aria-label', lv ? M.t(p.name) : '?');
    el.innerHTML = W.pic(r.id, id, lv);
  }
  // The corner after something changed: its count, what ▶️ plays for, who is away
  function refresh() {
    if (!room) return;
    const have = Object.values(room.levels).filter(Boolean).length, total = room.def.prizes.length;
    $('tray-n').textContent = `${have}/${total}`;
    $('tray-btn').setAttribute('aria-label', `${M.t(T.prizes)}: ${have}/${total}`);
    const t = W.target(room.id);
    $('play-for').innerHTML = t ? W.pic(room.id, t.id, Math.min(t.level, room.levels[t.id] || 0)) : '';
    const away = room.api.away;
    room.stage.querySelectorAll('[data-prize]').forEach((el) => { if (!el.dataset.from) el.classList.toggle('w-away', away.includes(el.dataset.prize)); });
  }
  // Taps on prizes, for every corner: a shadow opens its card, a prize does its trick, a golden one offers a trip
  corner.addEventListener('click', (e) => {
    const el = e.target.closest('.w-prize');
    if (!el || !room || el.dataset.moved) return;
    const id = el.dataset.prize, from = el.dataset.from;
    if ($('trip').dataset.for !== `${from || room.id}/${id}`) withdraw();
    if (from) { Life.gather(room, el); offer(el, from, '🏠', () => bringHome(from, id)); return; } // they do something together again
    if (!room.levels[id]) { if (!e.wUsed) Cards.openCard(id); return; }
    if (el.classList.contains('w-away')) { offer(el, room.id, '🏠', () => bringHome(room.id, id)); return; }
    Life.wake(el);
    room.api.poke(el);
    if (room.levels[id] === 3 && others().length && !e.wUsed) offer(el, room.id, '🧳', () => Cards.openTrip(id));
    guestsDance();
  });
  // Go visiting 🧳 or come home 🏠: a button of the bottom bar, between 📒 and ▶️, so it never covers the scene. The sign flies
  // there from the prize she tapped, and the button shows that prize.
  let offerT = 0;
  function offer(el, from, sign, fn) {
    const b = $('trip'), key = `${from}/${el.dataset.prize}`, same = !b.hidden && b.dataset.for === key;
    clearTimeout(offerT);
    offerT = setTimeout(withdraw, 9000);
    b.onclick = () => { withdraw(); fn(); };
    if (same) return;
    b.dataset.for = key;
    b.setAttribute('aria-label', M.t(sign === '🧳' ? T.go : T.home));
    b.innerHTML = `<span>${W.pic(from, el.dataset.prize, 3)}</span><i aria-hidden="true">${sign}</i>`;
    b.hidden = false;
    b.parentElement.classList.add('with-trip');
    M.fly(el, b, { html: sign, size: 30, ms: 520, lift: 30 }).then(() => { if (!b.hidden) anim(b.lastElementChild, [{ transform: 'scale(1.7) rotate(-14deg)' }, { transform: 'scale(.9)' }, { transform: 'none' }], 320); });
  }
  function withdraw() {
    const b = $('trip');
    clearTimeout(offerT);
    if (!b) return;
    b.hidden = true; b.dataset.for = '';
    b.parentElement.classList.remove('with-trip');
  }

  // ---------- Visitors: golden prizes from other corners, up to three, on the front edge (or where def.spots says) ----------
  const FRONT = [[14, 99], [86, 99], [50, 100]], wide = matchMedia('(min-aspect-ratio: 1/1)');
  const spotsOf = (r) => r.spots || (Array.isArray(r.def.spots) ? r.def.spots : (r.def.spots && r.def.spots[wide.matches ? 'side' : 'up']) || FRONT);
  wide.addEventListener('change', () => { if (room) guestsIn(room); });
  function guestsIn(r) {
    if (r.inst && r.inst.layout) r.inst.layout(); // the yard makes room for them
    r.stage.querySelectorAll('.w-guest').forEach((x) => x.remove());
    W.guests(r.id).forEach((v, i) => W.load(v.corner).then(() => {
      const p = W.prize(v.corner, v.id);
      if (r.dead || !p) return;
      const [x, y] = spotsOf(r)[i] || FRONT[i], el = document.createElement('button');
      el.type = 'button';
      el.className = 'w-prize w-lv3 w-guest';
      el.dataset.prize = v.id; el.dataset.from = v.corner;
      el.style.cssText = `left:${x}%;top:${y}%`;
      el.setAttribute('aria-label', M.t(p.name));
      el.innerHTML = `${W.pic(v.corner, v.id, 3)}<i class="bag" aria-hidden="true">🧳</i>`;
      r.stage.appendChild(el);
      const it = r.arriving;
      if (it && it.id === v.id && it.corner === v.corner) {
        r.arriving = null;
        W.note(1000, 0, 0.5, 'sine', 0.1, 300);
        anim(el, [{ transform: 'translate(-50%, -100%) translateY(-90vh) rotate(-14deg)' }, { transform: 'translate(-50%, -100%) scale(1.15, .8)', offset: 0.7 }, { transform: 'translate(-50%, -112%) scale(.96, 1.06)', offset: 0.85 }, { transform: 'translate(-50%, -100%)' }], 900)
          .then(() => { if (r.dead) return; bubble(el, T.hello); Life.greet(r, el); r.api.after(1500, () => Life.gather(r, el)); });
      }
    }).catch(() => {}));
  }
  function guestsDance() { if (room) room.stage.querySelectorAll('.w-guest').forEach((g, i) => setTimeout(() => { if (g.isConnected) W.make('hop', g.firstElementChild); }, 260 + i * 160)); }
  const others = () => W.joined().filter((g) => g.id !== room.id);
  function bringHome(from, id) {
    W.visit(from, id, null);
    W.note(400, 0, 0.4, 'sine', 0.12, 1000);
    if (from !== room.id) { const r = room, el = r.stage.querySelector(`.w-guest[data-prize="${id}"][data-from="${from}"]`); if (el) anim(el, [{ transform: 'translate(-50%, -100%)' }, { transform: 'translate(-50%, -100%) translateY(-90vh) rotate(16deg)' }], 600, { easing: 'ease-in' }).then(() => { if (!r.dead) guestsIn(r); }); }
    refresh();
    const mine = from === room.id && room.stage.querySelector(`[data-prize="${id}"]:not([data-from])`);
    if (mine) room.api.poke(mine);
  }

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
    if (e.target.closest('.g-play')) { keepPlace(); return; }
    if (to) { W.note(440, 0, 0.3, 'triangle', 0.14, 880); fromList(to.dataset.go); } else if (tile) Cards.openCard(tile.dataset.tile);
    else if (!e.target.closest('.tray-box') || e.target.closest('button.x')) { if (tray.querySelector('.list')) closeList(); else closeTray(); }
  });
  pcard.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.hash.slice(1)); } }, true);   // 🏡 of a postcard
  function closeCard() { pcard.hidden = true; pcard.innerHTML = ''; }
  function shut() { closeCard(); closeTray(); withdraw(); }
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
    await Life.already(list, (id) => land.door(land.where.whole ? { region: home(id) } : { corner: id }));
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
  M.onLang(() => { if (where.view === 'corner' && room && room.busy) { relang = true; const f = corner.querySelector('.c-first'); if (f) f.click(); return; } show(); }); // never in the middle of an arrival: right after it
  window.addEventListener('pageshow', (e) => { if (e.persisted) { brought.clear(); show(); } });   // back from a game with the phone's back button
  function script(src) { return new Promise((ok, no) => { const css = /\.css$/.test(src), s = document.createElement(css ? 'link' : 'script'); if (css) { s.rel = 'stylesheet'; s.href = src; } else s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  (async () => {
    if (W.FIXTURE) { await Promise.all([script('things.js'), window.Pieces.later()]); await script('fixture.js'); }
    const asked = /[?&]land=double/.test(location.search);           // no WebGL: the list is the island (flat), and the double only holds the place of the land
    flat = !window.IslandLand && !asked;
    if (flat || asked) await script('land-double.js');
    openLand();
    if (window.Fixture) await window.Fixture.ready;
    pave();
    show();
    things().catch(() => {});
  })();
  M.island = { show, go, get room() { return room; }, get land() { return land; }, brought };                      // for the tests
})();
