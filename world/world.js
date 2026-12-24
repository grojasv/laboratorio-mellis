// L'illa de les Mellis, the half that knows what she has won: the corners that open over the land, their prizes and visitors, the wonders.
// The land under them is the other half (world/land/), and docs/WORLD.md, "The land", is what they say to each other.
// By the address: #maths is a region of the land (or the shelf it holds), #clock is a corner (a game), nothing is the whole island.
// The rules and what is saved are in shared/world.js, the parcel in arrival.js.
(function () {
  const M = window.Mellis, W = M.world, Houses = window.WorldHouses || { art: () => '', name: () => null };
  let Life = null;                                                  // world/life.js, with the first corner (extras)
  const L = (ca, es, en) => ({ ca, es, en });
  const $ = (id) => document.getElementById(id);
  const island = $('island'), corner = $('corner'), tray = $('tray'), pcard = $('pcard');
  const T = {
    title: L("L'illa de les Mellis", 'La isla de las Mellis', 'The Mellis island'),
    all: L('Tots els racons', 'Todos los rincones', 'Every corner'),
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
  const finger = '<span class="w-finger" aria-hidden="true">👆</span>';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---------- One screen at a time, with the phone's back button working too ----------
  let where = { view: '', id: '' }, land = null, landing = false; // landing: she is being taken to a door, and the address already says it
  const at = W.FIXTURE && /[?&]at=([^&]+)/.exec(location.search), now = () => (at ? new Date(decodeURIComponent(at[1])) : new Date());
  const today = () => { const d = now(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const region = (id) => (land && land.regions.find((x) => x.id === id || x.shelf === id)) || null;
  const home = (id) => { const r = region((gameOf(id) || {}).shelf); return r ? r.id : ''; };   // the region where a corner lives
  function read() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id === 'casa') return { view: 'house', id };                  // the twins' own house: world/house/
    if (W.on(id) && gameOf(id)) return { view: 'corner', id };
    return { view: 'island', id: (region(id) || {}).id || '' };
  }
  const address = (id) => (id ? `#${id}` : location.pathname + location.search);
  const inside = () => { const st = history.state; return !!(st && st.inside); };
  const follow = (id) => history.pushState({ from: location.hash.slice(1), inside: true }, '', address(id));
  function go(id) { follow(id); show(); }
  // Up one level: the browser's own step back when that is where she came from
  function up() {
    if (toy) { land.stop(); return; }
    if (held) { letGo(); return; }
    if (where.view !== 'island') {
      if (inside() && !W.on(history.state.from)) { history.back(); return; }
      history.replaceState({}, '', address(home(where.id)));
    } else {
      if (where.id && inside() && !history.state.from) { history.back(); return; }
      if (where.id) history.replaceState({}, '', address(''));
    }
    show();
  }
  const moved = () => { const r = read(); if (r.view !== where.view || r.id !== where.id) show(); };
  window.addEventListener('popstate', moved);
  window.addEventListener('hashchange', moved);

  function show() {
    const was = where, now = read();
    if (was.view === '' && now.view === 'corner' && W.parcels(now.id).length) { overLand(now.id); return; }
    where = now;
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
      const id = where.id, done = () => { if (where.view !== 'island') { island.hidden = true; land.sleep(); } };
      if (was.view === 'island') door(id, true).then(done); else done();
    } else {
      island.hidden = false;
      land.change();
      if (was.view === 'island') { if (was.id !== where.id) land.flyTo(where.id ? { region: where.id } : {}); } else land.show(was.view ? { corner: was.id } : where.id ? { region: where.id } : {});
      hands();
      if (was.view && was.view !== 'island') door(was.id, false).then(() => { if (where.view === 'island') { corner.hidden = true; corner.innerHTML = ''; } });
    }
    back();
    title();
    if (where.view === 'island' && was.view !== 'island') arrive();
  }
  // She comes from a game with a parcel: the balloon brings it down to the door, and there she opens it. Only a phone that cannot
  // paint the land in a few seconds goes straight in.
  async function overLand(id) {
    landing = true;
    where = { view: 'island', id: home(id) };
    history.replaceState(history.state, '', address(where.id));
    document.body.dataset.view = 'island';
    island.hidden = false;
    back();
    title();
    land.show({ region: where.id });               // it starts to paint when it is shown, never before
    const painted = await Promise.race([land.ready.then(() => true), nap(6000)]);
    landing = false;
    if (where.view === 'island') { if (painted) bring(id); else go(id); }
  }
  function door(id, into) {
    const [x, y] = land.door({ corner: id }), top = corner.offsetTop, near = { transform: 'scale(.1)', opacity: 0 }, open = { transform: 'none', opacity: 1 };
    corner.style.transformOrigin = `${x}px ${y - top}px`;
    return anim(corner, into ? [near, { transform: 'scale(.4)', opacity: 1, offset: 0.35 }, open] : [open, { transform: 'scale(.4)', opacity: 1, offset: 0.65 }, near], into ? 300 : 260, { easing: 'ease-in-out' });
  }
  // 🏠 from the whole island, ⬅️ from anywhere nearer
  const high = () => where.view === 'island' && !where.id && !held && !toy;
  let topAt = 0;                          // since when it is 🏠: a tap meant for the ⬅️ it was a moment ago never takes her out of the island
  function back() {
    const b = $('back'), top = high();
    if (top && b.dataset.a11y !== 'home') topAt = performance.now();
    b.textContent = top ? '🏠' : '⬅️';
    b.dataset.a11y = top ? 'home' : 'back';
    b.setAttribute('aria-label', top ? 'home' : 'back');
  }
  function title() {
    const s = where.view === 'island' && region(where.id), g = where.view === 'corner' && gameOf(where.id), d = g && W.def(g.id);
    const name = where.view === 'house' ? M.t(T.casa) : s ? M.t(s.name) : g ? M.t(d ? d.name : g.name) : M.t(T.title);
    $('title').textContent = name;
    document.title = `${name} · Laboratorio Mellis`;
  }
  $('back').addEventListener('click', (e) => {
    if (!pcard.hidden) { e.preventDefault(); closeCard(); return; }
    if (!tray.hidden) { e.preventDefault(); closeTray(); return; }
    if (high()) { if (performance.now() - topAt < 700) e.preventDefault(); return; } // 🏠: the link to the hub
    e.preventDefault();
    if (where.view === 'house' && window.House && window.House.back()) return;
    up();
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
  function corners() {
    const gifts = W.waiting();
    return all().map((g) => {
      const joined = W.on(g.id), d = joined && W.def(g.id), r = joined ? W.read(g.id) : { have: 0, total: 0, gold: 0 };
      return { id: g.id, shelf: g.shelf, plot: g.plot, name: (d || { name: Houses.name(g.id) || g.name }).name, game: g.name, icon: g.icon, color: g.color, joined, ...r, svg: (d ? plain(landmark(g.id, r)) : joined && plain(Houses.art(g.id, r))) || null, gift: gifts.includes(g.id) && Math.max(...W.parcels(g.id).map((p) => p.level)), out: d ? outside(g.id) : [] };
    });
  }
  // The prizes of a corner are out of doors once its file is here: the land asks for the ones she comes near to
  const near = (ids) => Promise.all(ids.map((id) => W.load(id).catch(() => {}))).then(() => { if (!island.hidden) land.change(); });
  let more1 = null;
  // what she puts with her own hand (things.js) comes right behind the first picture: a new island has none yet
  let bag1 = null;
  const things = () => (bag1 = bag1 || (window.WorldThings ? Promise.resolve() : script('things.js')).then(() => { if (!window.Fixture) W.things.start(window.WorldThings.list); hands(); land.change(); }).catch((e) => { bag1 = null; throw e; }));
  const extras = () => (more1 = more1 || Promise.all([...['life.js', 'arrival.js', 'cool.js'].map(script), things()]).then(() => { Life = window.WorldLife; window.WorldCool.start(() => where.view !== 'island' && !(room && room.busy)); }).catch((e) => { more1 = null; throw e; }));
  let pointed = '';                                                 // the corner a finger points at
  function openLand() {
    island.insertAdjacentHTML('beforeend', `<nav class="w-nav"><button data-step="-1" id="prev" aria-label="⬅️">◀</button><button id="all" aria-label="${esc(M.t(T.all))}">🗺️</button><button id="bag" aria-label="${esc(M.t(T.mine))}" hidden>🎒</button><button data-step="1" id="next" aria-label="➡️">▶</button><button id="snap" aria-label="${esc(M.t(T.snap))}">📷</button></nav>`);
    land = window.IslandLand($('land'), {
      corners, date: now,
      wonders: () => W.wonders(window.WorldWonders),
      hint: () => pointed || (fresh() ? byShelf()[0].id : ''),
      next(id) { const t = W.def(id) && W.target(id); return t ? plain(W.svgOf(id, t.id, 1)) : ''; }, // who she plays for there: the land shows only the shadow
      faces: (n) => corners().flatMap((c) => c.out).sort((a, b) => b.newest - a.newest).slice(0, n).map((q) => q.svg),   // who sits at the wonder that is being built
      newest: () => (W.last() || {}).corner || '',
      calling() { if (where.view === 'island') { say(T.who); if (land.note) land.note(M.t(T.who)); } },          // with nothing won yet: she is before the first house
      going(id) { W.enter(id).catch(() => {}); },
      house: true, enter: go, near,
      gift: go,                                                     // she tapped the parcel at the door
      at(id) {                                                      // the address follows her, and ⬅️ and the phone's own back with it
        if (where.view === 'island' && !landing && id !== where.id) {
          const was = where.id;
          where.id = id;
          if (!was) follow(id); else if (id || !inside() || history.state.from) history.replaceState(history.state, '', address(id)); else history.back();
        }
        back();
        title();
      },
      prize() {}, wonder() {},
      guest: () => W.guest(today()), helped: () => W.helped(today()), // who comes to visit today, and she has helped them (saved before anything moves)
      says(what, id) { const g = window.WorldGuests, line = id ? window.WorldWonders.find((w) => w.id === id)[what] : g[what] || g.wish[what]; if (what !== 'name') say(line); return line; },
      things: () => W.things.placed(),
      put: (key, at, flip) => { W.things.put(key, at, flip); },       // saved each time her finger lets go
      home: (key) => { W.things.home(key); },
      thing: (key) => offerLift(key), lift: (key) => { const t = W.things.all().find((x) => x.key === key); if (t) hold(t); },
      playing(id) { toy = id || ''; hands(); back(); if (toy && !window.Postcard) getPostcard().catch(() => 0); }, // 📷 is ready before she needs it: her fireworks do not wait
    });
    // after the first picture: what a corner and a parcel need, and the corners whose prizes are waited for by name (the newest, the parcels)
    land.ready.then(() => { extras().catch(() => {}); near([...new Set([...W.waiting(), (W.last() || {}).corner])].filter(Boolean)); });
    $('all').onclick = openAll;
    $('bag').onclick = openBag;
    $('snap').onclick = snap;
    island.querySelectorAll('[data-step]').forEach((b) => { b.onclick = () => { M.sounds.flip(); land.step(Number(b.dataset.step)); }; });
  }
  // ---------- 📷: a postcard of what is on the screen (postcard.js) ----------
  let cardFiles = null;
  const getPostcard = () => (cardFiles = cardFiles || Promise.all(['../kit/share.js', 'postcard.css', 'postcard.js'].map(script)).catch((e) => { cardFiles = null; throw e; }));
  async function snap() {
    M.sounds.pop();
    try { await getPostcard(); if (!island.hidden && !held) await window.Postcard.snap(land, now()); } catch (e) { console.error(e); }
  }
  // ---------- Her own hand: a thing she is putting somewhere, and a wonder she is driving ----------
  // While a thing is in her hand ◀ 🗺️ 🎒 ▶ are 🎒 (back in the bag) and ✅ (it stays). The land does the rest: the shadow, the free ground, the finger
  let held = null, toy = '', lifted = 0;                              // lifted: the one she has just touched, and ✋ offers to move
  function hands() {
    const nav = island.querySelector('.w-nav'), news = land.hold ? W.things.due() + W.things.news().length : 0;
    $('bag').hidden = !land.hold || !(news || W.things.bag().length); // it is there when there is something in it
    $('bag').innerHTML = `🎒${news ? `<b class="n">${news}</b>` : ''}`;
    island.dataset.hand = toy ? 'toy' : held ? 'yes' : '';
    nav.querySelectorAll('[data-hand]').forEach((b) => b.remove());
    if (held) nav.insertAdjacentHTML('beforeend', `<button data-hand="bag" aria-label="${esc(M.t(T.bag))}">🎒</button><button data-hand="stay" aria-label="${esc(M.t(T.leave))}">✅</button>`);
    else if (lifted && !toy) nav.insertAdjacentHTML('beforeend', '<button data-hand="lift" aria-label="✋">✋</button>');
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
    const mine = ++arrivals;
    await land.ready;
    const thing = toHold && W.things.all().find((x) => x.key === toHold);
    toHold = 0;
    if (thing) { hold(thing); return; }
    await nap(M.calm ? 100 : 900);                                  // first the land
    if (mine !== arrivals || where.view !== 'island' || landing || !tray.hidden || held || toy) return;
    const gift = W.waiting().find((id) => !brought.has(id));
    if (gift) { bring(gift); return; }
    // Each house is a game, and what she wins there comes to live in it: who has prizes and never saw it is told once, and never again
    if (land.tell && !fresh() && W.once('circle')) { say(T.circle); await land.tell((W.last() || {}).corner || W.joined().find((g) => W.read(g.id).have).id, M.t(T.circle)); return; }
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
  async function visit(id) { if (await land.flyTo({ corner: id })) go(id); }
  // 🎒: what she has for the land. First the two to choose from, when a parcel closed without her choosing. The same thing several times is
  // one, with its number, so there is room for hundreds; the new ones come first. One tap and it is in her hand
  function openBag() {
    if (!window.WorldThings) return things().then(openBag);
    const news = W.things.news(), get = window.WorldThings.get, kinds = [];
    for (const t of W.things.bag().reverse()) { if (!get(t.id)) continue; const k = kinds.find((x) => x.id === t.id), n = news.includes(t.key); if (k) { k.n++; k.fresh = k.fresh || n; k.key = t.key; } else kinds.push({ id: t.id, n: 1, fresh: n, key: t.key }); }
    kinds.sort((a, b) => b.fresh - a.fresh);
    const tile = (id, attr, more) => `<button class="tile" ${attr} aria-label="${esc(M.t(get(id).name))}">${window.WorldThings.svg(id)}${more || ''}</button>`;
    tray.innerHTML = `<div class="tray-box"><div class="tray-head"><h2>🎒 ${esc(M.t(T.mine))}</h2><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button></div>
      <div class="bag-in">${W.things.due() ? `<div class="bag-two"><b>🎁 ${esc(M.t(T.pick))}</b><div>${W.things.offer(window.WorldThings.list).map((id) => tile(id, `data-pick="${id}"`)).join('')}</div></div>` : ''}
      <div class="bag">${kinds.map((k) => tile(k.id, `data-take="${k.key}"`, `${k.n > 1 ? `<b class="n">${k.n}</b>` : ''}${k.fresh ? '<i aria-hidden="true">✨</i>' : ''}`)).join('')}</div></div></div>`;
    tray.hidden = false;
    W.things.looked();
    hands();
  }
  // 🗺️: every corner of the island in one list. One tap more and she is there.
  function openAll() {
    const list = byShelf(), gifts = W.waiting();
    tray.innerHTML = `<div class="tray-box"><div class="tray-head"><h2>${esc(M.t(T.all))}</h2><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button></div>
      <div class="dests all"><button class="dest casa" data-go="casa"><span class="n-art">${window.Pieces ? window.Pieces.svg('casa') : '<em>🏡</em>'}</span><b>${esc(M.t(T.casa))}</b></button>${list.map((g) => { const x = W.read(g.id), name = esc(M.t(g.name)); return `<div class="d-one"><button class="dest" data-go="${g.id}" style="--c:${g.color}"><span class="n-art">${landmark(g.id)}</span><b><i aria-hidden="true">${g.icon}</i> ${name}</b><small>${x.have}/${x.total}</small>${gifts.includes(g.id) ? '<b class="w-got" aria-hidden="true">🎁</b>' : ''}</button><a class="d-play" href="${W.BASE}${g.path}" aria-label="${esc(M.t(T.play))} ${name}">▶️</a></div>`; }).join('')}</div></div>`;
    tray.hidden = false;
    M.sounds.flip();
  }
  function landmark(id, read) {
    const d = W.def(id), g = gameOf(id);
    try { const own = d && d.landmark ? d.landmark(read || W.read(id)) : Houses.art(id, read || W.read(id)); if (own) return own; } catch (e) { console.error(e); }
    return `<em>${g.icon}</em>`;
  }

  // ---------- The twins' own house ----------
  // Its files come the first time (they are not part of the land's first load). house.js draws it, and says what ⬅️ closes first
  let houseFiles = null;
  const getHouse = () => (houseFiles = houseFiles || ['house.css', 'rooms.js', 'brings.js', 'folk.js', 'big.js', 'kitchen.js', 'house.js'].reduce((q, f) => q.then(() => script(`house/${f}`)), getPostcard()).catch((e) => { houseFiles = null; throw e; }));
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
    $('play').onclick = () => { location.href = `${W.BASE}${g.path}`; };
    $('tray-btn').onclick = openTray;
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
    try { r.inst = (def.mount || yard)(r.stage, r.api) || {}; } catch (e) { console.error(e); r.stage.innerHTML = ''; r.inst = yard(r.stage, r.api); }
    guestsIn(r);
    light(def);
    if (!r.tinted) sky(def);
    refresh();
    Life.start(r);
    welcome(M.t(def.name));
    await new Promise((ok) => setTimeout(ok, M.calm ? 0 : 350));
    if (r.dead) return;
    if (!parcels.length && fresh()) { // the very first corner
      if (!told) { told = true; await Life.first(r, $('play-for')); W.once('circle'); }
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
    b.onclick = () => { toHold = key; up(); };
    b.hidden = false;
    b.parentElement.classList.add('with-trip');
  }
  // More parcels in other corners: the next one is a tap away, on the land
  function more() {
    const b = $('trip');
    b.dataset.for = '🎁';
    b.setAttribute('aria-label', M.t(window.WorldArrival.PARCEL));
    b.innerHTML = '<em aria-hidden="true">🎁</em><i aria-hidden="true">🎈</i>';
    b.onclick = up;
    b.hidden = false;
    b.parentElement.classList.add('with-trip');
  }
  // Its name, for a moment, over the top bar: never over the scene. Sideways the bar already says it.
  function welcome(name) {
    const w = document.createElement('p');
    w.className = 'c-name'; w.textContent = name;
    document.querySelector('.topbar').appendChild(w);
    setTimeout(() => w.remove(), 1900);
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
      go(gameId) { const g = gameOf(gameId || r.id); if (g) location.href = `${W.BASE}${g.path}`; },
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
      open: (id) => openCard(id),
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
    if (!room.levels[id]) { if (!e.wUsed) openCard(id); return; }
    if (el.classList.contains('w-away')) { offer(el, room.id, '🏠', () => bringHome(room.id, id)); return; }
    Life.wake(el);
    room.api.poke(el);
    if (room.levels[id] === 3 && others().length && !e.wUsed) offer(el, room.id, '🧳', () => openTrip(id));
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

  // ---------- The prizes of the corner, and one of them seen close ----------
  function openTray() {
    if (!room || room.busy) return;
    const ids = room.def.prizes.map((p) => p.id), t = W.target(room.id);
    const r = { have: Object.values(room.levels).filter(Boolean).length };
    tray.innerHTML = `<div class="tray-box"><div class="tray-head"><h2>${esc(M.t(room.def.name))}</h2><b>${r.have}/${ids.length}</b><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button></div>
      <div class="tray-grid">${ids.map((id) => { const lv = room.levels[id]; return `<button class="tile l${lv}${t && t.id === id ? ' next' : ''}" data-tile="${id}" aria-label="${lv ? esc(M.t(W.prize(room.id, id).name)) : '?'}">${W.pic(room.id, id, lv)}<span class="mini">${[1, 2, 3].map((i) => `<i class="${i <= lv ? 'on' : ''}">⭐</i>`).join('')}</span>${t && t.id === id ? '<b class="aim">▶️</b>' : ''}${W.visiting(room.id, id) ? '<b class="aim">🧳</b>' : ''}</button>`; }).join('')}</div></div>`;
    tray.hidden = false;
    M.sounds.flip();
    const next = tray.querySelector('.tile.next');
    if (next && ids.length > 16) next.scrollIntoView({ block: 'center' });
  }
  function closeTray() { tray.hidden = true; tray.innerHTML = ''; }
  tray.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile'), to = e.target.closest('[data-go]'), take = e.target.closest('[data-take]'), one = e.target.closest('[data-pick]');
    if (one) { W.things.pick(one.dataset.pick); say(window.WorldThings.get(one.dataset.pick).name); M.sounds.match(); openBag(); return; }
    if (take) { closeTray(); const t = W.things.all().find((x) => x.key === +take.dataset.take); if (t) hold(t); return; }
    if (to) { closeTray(); W.note(440, 0, 0.3, 'triangle', 0.14, 880); if (to.dataset.go === 'casa') getHouse().catch(() => {}); else W.enter(to.dataset.go).catch(() => {}); visit(to.dataset.go); } else if (tile) openCard(tile.dataset.tile);
    else if (!e.target.closest('.tray-box') || e.target.closest('.x')) closeTray();
  });
  function openCard(id) {
    if (!room) return;
    const p = W.prize(room.id, id), lv = room.levels[id], away = W.visiting(room.id, id), t = W.target(room.id);
    const can = lv === 3 && (away || others().length);
    pcard.dataset.prize = id;
    pcard.innerHTML = `<div class="pc-box l${lv}"><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button>
      <button class="pc-pic" id="pc-pic" aria-label="${lv ? esc(M.t(p.name)) : '?'}">${W.pic(room.id, id, lv)}</button>
      <h2>${lv ? esc(M.t(p.name)) : '? ? ?'}</h2>
      <p class="pc-stars">${[1, 2, 3].map((i) => `<span class="${i <= lv ? 'on' : ''}">⭐</span>`).join('')}</p>
      <p class="pc-line">${M.t((words(room.def).next || [])[lv] || T.next[lv === 3 && !others().length ? 4 : lv])}</p>
      ${lv < 3 ? `<button class="pc-go" id="pc-want">${t && t.id === id ? '▶️' : '🙋‍♀️'} <span>${M.t(t && t.id === id ? words(room.def).play || T.play : T.want)}</span></button>` : ''}
      ${can ? `<button class="pc-go trip" id="pc-trip">${away ? '🏠' : '🧳'} <span>${M.t(away ? T.home : T.go)}</span></button>` : ''}</div>`;
    pcard.hidden = false;
    if (lv) { M.sounds.pop(); W.perform(room.id, id, pcard.querySelector('.pc-pic .w-pic'), lv); } else { W.note(300, 0, 0.3, 'sine', 0.14, 220); W.note(420, 0.25, 0.3, 'sine', 0.12); }
  }
  function closeCard() { pcard.hidden = true; pcard.innerHTML = ''; }
  function shut() { closeCard(); closeTray(); withdraw(); }
  pcard.addEventListener('click', (e) => {
    const id = pcard.dataset.prize, dest = e.target.closest('.dest');
    if (dest) { travel(id, dest.dataset.to); return; }
    if (e.target.closest('#pc-pic')) { if (room.levels[id]) W.perform(room.id, id, pcard.querySelector('.pc-pic .w-pic'), room.levels[id]); return; }
    if (e.target.closest('#pc-want')) {
      const t = W.target(room.id);
      if (t && t.id === id) { room.api.go(); return; }
      W.choose(room.id, id);
      shut(); refresh();
      M.sounds.match();
      W.make('hop', $('play'));       // ▶️ now carries the shadow she wants
      return;
    }
    if (e.target.closest('#pc-trip')) { if (W.visiting(room.id, id)) { shut(); bringHome(room.id, id); } else openTrip(id); return; }
    if (!e.target.closest('.pc-box') || e.target.closest('.x')) closeCard();
  });
  // Where to? The other corners, as they look on the map. One tap and she goes along.
  function openTrip(id) {
    const list = others();
    pcard.dataset.prize = id;
    pcard.innerHTML = `<div class="pc-box trip-box"><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button>
      <div class="trip-head"><span>${W.pic(room.id, id, 3)}</span><h2>🧳 ${M.t(T.whom)}</h2></div>
      <div class="dests">${list.map((g) => `<button class="dest" data-to="${g.id}" style="--c:${g.color}"><span class="n-art"><em>${g.icon}</em></span><b>${esc(M.t(g.name))}</b></button>`).join('')}</div></div>`;
    pcard.hidden = false;
    say(T.whom);
    list.forEach((g) => W.load(g.id).then((d) => {
      const el = pcard.querySelector(`[data-to="${g.id}"]`);
      if (el) { el.querySelector('.n-art').innerHTML = landmark(g.id); el.querySelector('b').textContent = M.t(d.name); }
    }).catch(() => {}));
  }
  function travel(id, to) {
    const from = room.id;
    W.visit(from, id, to);
    go(to);
    const wait = setInterval(() => { // the corner may still be loading its file
      if (where.id !== to) { clearInterval(wait); return; }
      if (!room) return;
      clearInterval(wait);
      room.arriving = { corner: from, id };
      guestsIn(room);
    }, 60);
  }

  // ---------- The corner every game can use as it is (no mount): the prizes stand in rows, and she puts them where she likes ----------
  // Never small: when they do not fit at a good size (NICE), there are more meadows side by side, with arrows, dots and a swipe.
  const NICE = 78;
  function yard(stage, api) {
    const r = room, def = r.def, ids = def.prizes.map((p) => p.id), n = ids.length, spots = api.get('spots', {});
    stage.innerHTML = `<div class="yard">${def.scene ? def.scene() : '<div class="yard-hills"></div>'}<div class="yard-in"></div><div class="yard-nav" hidden><button data-turn="-1" aria-label="⬅️">◀</button><span></span><button data-turn="1" aria-label="➡️">▶</button></div></div>`;
    const box = stage.firstElementChild, line = box.querySelector('.yard-in'), nav = box.querySelector('.yard-nav'), els = {};
    let pages = 1, per = n, page = 0, grid = null;
    const pageOf = (id) => Math.floor(ids.indexOf(id) / per);
    function turn(to, now) {
      page = Math.max(0, Math.min(pages - 1, to));
      line.style.transition = now || M.calm ? 'none' : '';
      line.style.transform = `translateX(${-100 * page}%)`;
      nav.querySelector('span').innerHTML = Array.from({ length: pages }, (_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
      nav.querySelectorAll('button').forEach((b) => { b.disabled = b.dataset.turn < 0 ? !page : page === pages - 1; });
    }
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight, focus = Math.min(n - 1, page * per);
      if (!w || !h) return;
      const best = (count, room2) => {
        let b = { cell: 0 };
        for (let cols = 1; cols <= count; cols++) { const rows = Math.ceil(count / cols), cell = Math.min(118, w / cols, room2 / (rows * 0.94 + 0.12)); if (cell > b.cell) b = { cell, cols, rows }; }
        return b;
      };
      const guests = api.guests.length ? Math.min(96, w * 0.2, innerHeight * 0.17) : 0; // visitors stand in a row of their own, behind everybody
      let top;
      for (pages = 1; ; pages++) {
        per = Math.ceil(n / pages); top = (pages > 1 ? 58 : Math.max(44, h * 0.1)) + guests;
        grid = best(per, h - top);
        if (grid.cell >= NICE || per <= 4) break;
      }
      const { cell, cols } = grid, line2 = (top - 4) / h * 100;
      r.spots = [[18, line2], [82, line2], [50, line2]];
      ids.forEach((id, i) => {
        const p = Math.floor(i / per), k = i % per, here = Math.min(per, n - p * per), rows = Math.ceil(here / cols), row = Math.floor(k / cols);
        const inRow = Math.min(cols, here - row * cols), step = w / inRow;
        const own = Array.isArray(spots[id]) && spots[id].every((x) => x >= 0 && x <= 100) ? spots[id] : null;
        const x = own ? own[0] : ((k % cols + 0.5) * step + (row % 2 ? 0.12 : -0.12) * Math.max(0, step - cell)) / w * 100;
        const y = own ? own[1] : (top + (h - top) * (row + 1) / rows) / h * 100 - 1;
        els[id].style.cssText = `left:${p * 100 + x}%;top:${y}%;width:${cell * 0.92}px;z-index:${Math.round(y)}`;
      });
      nav.hidden = pages < 2;
      turn(pages > 1 ? Math.floor(focus / per) : 0, true);
    }
    ids.forEach((id) => { els[id] = api.prize(id); els[id].classList.add('yard-p'); line.appendChild(els[id]); });
    layout();
    const next = api.target();
    if (next) turn(pageOf(next.id), true);
    const ro = window.ResizeObserver && new ResizeObserver(layout);
    if (ro) ro.observe(stage);
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { M.sounds.flip(); turn(page + Number(b.dataset.turn)); } });
    // One finger: a prize she has is dragged, anywhere else it is a swipe to the next meadow; a short press is a tap
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.yard-nav')) return;
      const el = e.target.closest('.yard-p'), id = el && el.dataset.prize, mine = el && api.levels[id] && !api.away.includes(id);
      const sx = e.clientX, sy = e.clientY, base = mine ? pageOf(id) * 100 : 0, x0 = mine ? parseFloat(el.style.left) - base : 0, y0 = mine ? parseFloat(el.style.top) : 0;
      let far = false, x = x0, y = y0, dx = 0;
      const mv = (ev) => {
        dx = ev.clientX - sx;
        if (!far && Math.hypot(dx, ev.clientY - sy) < 9) return;
        if (!far) { far = true; if (el) el.dataset.moved = '1'; if (mine) { el.classList.add('held'); if (Life) Life.wake(el); } }
        if (!mine) return;
        x = Math.max(8, Math.min(92, x0 + dx / stage.clientWidth * 100)); y = Math.max(20, Math.min(100, y0 + (ev.clientY - sy) / stage.clientHeight * 100));
        el.style.left = `${base + x}%`; el.style.top = `${y}%`; el.style.zIndex = Math.round(y);
      };
      const end = () => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
        if (!far) return;
        if (el) setTimeout(() => { delete el.dataset.moved; }, 60);
        if (!mine) { if (pages > 1 && Math.abs(dx) > 40) { M.sounds.flip(); turn(page + (dx < 0 ? 1 : -1)); } return; }
        el.classList.remove('held');
        spots[id] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
        api.set('spots', spots);
        W.note(180, 0, 0.14, 'sine', 0.2, 90);
        W.make('hop', el.firstElementChild);
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    });
    return { arrive(id) { turn(pageOf(id), true); return api.paint(els[id]); }, layout, destroy() { if (ro) ro.disconnect(); } };
  }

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
  M.onLang(() => { if (where.view === 'corner' && room && room.busy) { relang = true; return; } show(); }); // never in the middle of an arrival: right after it
  window.addEventListener('pageshow', (e) => { if (e.persisted) show(); });   // back from a game with the phone's back button
  function script(src) { return new Promise((ok, no) => { const css = /\.css$/.test(src), s = document.createElement(css ? 'link' : 'script'); if (css) { s.rel = 'stylesheet'; s.href = src; } else s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  (async () => {
    if (W.FIXTURE) { await script('things.js'); await script('fixture.js'); }
    if (!window.IslandLand || /[?&]land=double/.test(location.search)) await script('land-double.js');
    openLand();
    if (window.Fixture) await window.Fixture.ready;
    show();
    things().catch(() => {});
  })();
  M.island = { show, go, get room() { return room; }, get land() { return land; }, brought };                      // for the tests
})();
