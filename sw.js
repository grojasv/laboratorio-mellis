// Offline support. Pages and code (HTML/JS/CSS) come from the network first, so a
// new version shows on the next page open; the cache is the fallback when offline
// or when the network takes more than NET_TIMEOUT. Images and fonts are served from
// the cache straight away and refreshed in the background.
// When you add a game, add its files to PRECACHE (or they get cached on first visit).
// CACHE is named after the version: laboratorio-mellis-<VERSION in shared/app.js>, so every release changes this
// file and the browser installs the new worker; activate deletes every older cache (the old mellis-vN ones too).
// scripts/validate.mjs checks the name and that every PRECACHE file exists.
// The recorded voice clips (speech/<lang>/…) are not in it: kit/speech.js keeps them in their own cache,
// `laboratorio-mellis-speech`, across releases, so activate leaves that cache alone and fetch lets those requests through.
const CACHE = 'laboratorio-mellis-1.68.0';
const NET_TIMEOUT = 3000;
const PRECACHE = [
  './',
  './games.js',
  './families/families.css',
  './families/families.js',
  './families/index.html',
  './games/calendar/calendar-art.js',
  './games/calendar/calendar-core.js',
  './games/calendar/calendar-data.js',
  './games/calendar/calendar-finale.js',
  './games/calendar/calendar.css',
  './games/calendar/calendar.js',
  './games/calendar/index.html',
  './games/cards/cards-engine.js',
  './games/cards/cards.css',
  './games/cards/cards.js',
  './games/cards/dinos-data.js',
  './games/cards/index.html',
  './games/cards/inventions-data.js',
  './games/cards/space-data.js',
  './games/cards/wonders-data.js',
  './games/cheetah/cheetah-art.js',
  './games/cheetah/cheetah-data.js',
  './games/cheetah/cheetah-quiz.js',
  './games/cheetah/cheetah-scene.js',
  './games/cheetah/cheetah.css',
  './games/cheetah/cheetah.js',
  './games/cheetah/index.html',
  './games/crafts/crafts-art.js',
  './world/corners/memory.js',
  './world/corners/memory-scene.js',
  './world/corners/puppets.js',
  './world/corners/puppets-scene.js',
  './world/corners/calendar.js',
  './world/corners/calendar-scene.js',
  './world/corners/shop.js',
  './world/corners/shop-scene.js',
  './world/corners/crafts.js',
  './world/corners/crafts-scene.js',
  './games/crafts/crafts-core.js',
  './games/crafts/crafts-dimoni.js',
  './games/crafts/crafts-live.js',
  './games/crafts/crafts-winter.js',
  './games/crafts/crafts.css',
  './games/crafts/crafts.js',
  './games/crafts/index.html',
  './games/clock/clock.css',
  './games/clock/clock-core.js',
  './games/clock/clock.js',
  './games/clock/index.html',
  './games/detective/art.js',
  './games/detective/book.css',
  './games/detective/book.js',
  './games/detective/cases.js',
  './games/detective/clues.js',
  './games/detective/extras.css',
  './games/detective/friends.js',
  './games/detective/labels-data.js',
  './games/detective/maker.js',
  './games/detective/place.css',
  './games/detective/plays.js',
  './games/detective/props.js',
  './games/detective/scene.css',
  './games/detective/search.js',
  './games/detective/stage.css',
  './games/detective/stage.js',
  './games/detective/traces.js',
  './games/detective/wall.js',
  './games/detective/puzzles.css',
  './games/detective/puzzles.js',
  './games/detective/scenes/bakery.webp',
  './games/detective/scenes/castle.webp',
  './games/detective/scenes/circus.webp',
  './games/detective/scenes/forest.webp',
  './games/detective/scenes/museum.webp',
  './games/detective/scenes/train.webp',
  './games/detective/detective.css',
  './games/detective/detective.js',
  './games/detective/index.html',
  './games/hat/hat-data.js',
  './games/hat/hat.css',
  './games/hat/hat.js',
  './games/hat/index.html',
  './games/memory/index.html',
  './games/memory/memory.css',
  './games/memory/memory-data.js',
  './games/memory/memory-art.js',
  './games/memory/memory-sounds.js',
  './games/memory/memory-pairs.js',
  './games/memory/memory-blanket.js',
  './games/memory/memory-path.js',
  './games/memory/memory-scene.js',
  './games/memory/memory-feast.js',
  './games/memory/memory.js',
  './learn/town/index.html',
  './learn/town/town.css',
  './learn/town/town-data.js',
  './learn/town/town.js',
  './learn/friends/index.html',
  './learn/friends/friends.css',
  './learn/friends/friends-data.js',
  './learn/friends/friends.js',
  './learn/body/index.html',
  './learn/body/body.css',
  './learn/body/body-data.js',
  './learn/body/body.js',
  './learn/animals/index.html',
  './learn/animals/animals.css',
  './learn/animals/animals-data.js',
  './learn/animals/animals.js',
  './games/radio/index.html',
  './games/radio/radio.css',
  './games/radio/radio-stories.js',
  './games/radio/premiere-data.js',
  './games/radio/premiere.js',
  './games/radio/premiere.css',
  './games/radio/theatre.js',
  './games/radio/theatre.css',
  './games/radio/radio.js',
  './games/passport/index.html',
  './games/passport/passport.css',
  './games/passport/passport.js',
  './games/monsters/index.html',
  './games/monsters/monsters-acts.css',
  './games/monsters/monsters.css',
  './games/monsters/monsters-data.js',
  './games/monsters/monsters-art.js',
  './games/monsters/monsters.js',
  './games/pop-pam-pum/index.html',
  './games/pop-pam-pum/pum.css',
  './games/pop-pam-pum/band.js',
  './games/pop-pam-pum/art.js',
  './games/pop-pam-pum/pum.js',
  './games/potions/index.html',
  './games/potions/potions.css',
  './games/potions/home.css',
  './games/potions/lab.css',
  './games/potions/stage.css',
  './games/potions/potions-shelf.js',
  './games/potions/brew.js',
  './games/potions/cast.js',
  './games/potions/scenery.js',
  './games/potions/stage.js',
  './games/potions/plays.js',
  './games/potions/recipes.js',
  './games/potions/glass.js',
  './games/potions/orders.js',
  './games/potions/home.js',
  './games/potions/inventions.js',
  './games/potions/potions.js',
  './games/reading/index.html',
  './shared/rewards.js',
  './shared/world.js',
  './world/corners/cheetah.js',
  './world/corners/cheetah-scene.js',
  './world/index.html',
  './world/world.css',
  './world/world-art.js',
  './world/land-double.js',
  './world/land/land.css',
  './world/land/regions.js',
  './world/land/pieces.js',
  './world/land/folk.js',
  './world/land/shape.js',
  './world/land/life.js',
  './world/land/year.js',
  './world/land/painter.js',
  './world/land/crowd.js',
  './world/land/map.js',
  './world/wonders.js',
  './world/arrival.js',
  './world/life.js',
  './world/light.js',
  './world/world.js',
  './world/corners/clock.js',
  './world/corners/clock-scene.js',
  './world/corners/detective.js',
  './world/corners/detective-scene.js',
  './world/corners/monsters.js',
  './world/corners/monsters-scene.js',
  './trophies/index.html',
  './games/shop/index.html',
  './games/shop/shop.css',
  './games/shop/market.js',
  './games/shop/market-art.js',
  './games/shop/shop.js',
  './games/press/index.html',
  './games/press/press-art.js',
  './games/press/press-core.js',
  './games/press/press-life.js',
  './games/press/press-data.js',
  './games/press/press-scenes.css',
  './games/press/press.css',
  './games/press/press.js',
  './games/puppets/art.js',
  './games/puppets/index.html',
  './games/puppets/marionette.js',
  './games/puppets/plays-art.js',
  './games/puppets/plays-data.js',
  './games/puppets/plays.js',
  './games/puppets/puppets.css',
  './games/puppets/puppets.js',
  './games/puppets/units/units.js',
  './games/puppets/units/u1.js',
  './games/puppets/units/u2.js',
  './games/puppets/units/house.js',
  './games/puppets/units/farm.js',
  './games/puppets/units/body.js',
  './games/puppets/units/toys.js',
  './games/reading/reading.css',
  './games/reading/reading.js',
  './games/reading/stories.js',
  './games/reading/repair.css',
  './games/reading/repair-pop.css',
  './games/reading/repair-pop.js',
  './games/reading/repair.js',
  './games/reading/repair-art.js',
  './games/reading/repair-data.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './index.html',
  './app.json',
  './kit/core.js',
  './kit/update.js',
  './kit/install.js',
  './kit/i18n.js',
  './kit/footer.js',
  './kit/backup.js',
  './kit/season.js',
  './kit/secrets.js',
  './kit/speech.js',
  './kit/sound.js',
  './kit/share.js',
  './speech/manifest.json',
  './speech/cards.json',
  './kit/intro.js',
  './kit/kit.css',
  './manifest.webmanifest',
  './data/news.json',
  './shared/app.js',
  './shared/fonts/andika-400-latin.woff2',
  './shared/fonts/andika-700-latin.woff2',
  './shared/fonts/fredoka-latin.woff2',
  './shared/game.css',
  './shared/styles.css',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache, so the new version gets fresh files
  const reqs = PRECACHE.map((u) => new Request(u, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(reqs)).then(() => self.skipWaiting()));
  // Chrome sometimes forgets that the new version asked to go first, when the old one was just answering a page: both caches stay
  // and the old version goes on. Asking again once it is installed wakes it up.
  [1, 3, 8, 20].forEach((s) => setTimeout(() => { if (self.registration.waiting) self.skipWaiting(); }, s * 1000));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && !k.endsWith('-speech')).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Revalidate with the server (ETag) instead of trusting the HTTP cache. A navigation
// request can't be copied with options, so fetch its URL (falling back to the original
// request if the server redirects, which a navigation response must not be).
async function fetchFresh(req) {
  if (req.mode !== 'navigate') return fetch(req, { cache: 'no-cache' });
  const res = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
  return res.redirected ? fetch(req) : res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const ours = url.origin === location.origin;
  if (ours && /\/speech\/\w+\/[^/]+$/.test(url.pathname)) return; // a voice clip: kit/speech.js caches it itself
  if (!ours) return;
  const networkFirst = !/\.(png|jpe?g|svg|ico|webp|woff2?)$/i.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    // Folder URLs (games/memory/) are precached as their index.html
    const cached = await cache.match(req, { ignoreSearch: true })
      || (url.pathname.endsWith('/') ? await cache.match(url.pathname + 'index.html') : undefined);
    const fresh = (networkFirst ? fetchFresh(req) : fetch(req)).then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res.ok || !cached ? res : cached;
    });
    e.waitUntil(fresh.catch(() => {}));
    const fallback = fresh.catch(() => cached || Response.error());
    if (!cached) return fallback;
    if (!networkFirst) return cached;
    const slow = new Promise((r) => setTimeout(() => r(cached), NET_TIMEOUT));
    return Promise.race([fallback, slow]);
  }));
});
