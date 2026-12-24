// La casa de les Mellis: what each game brings to the house. One small entry per game, and a new game adds its own at the end.
// The house reads what the games already keep: it never copies it, changes it or deletes it. docs/WORLD.md, "The house".
//   game    its id in games.js: the button that goes there
//   spot    the piece of furniture where it lives (rooms.js): wall, garden, flowers, jukebox, books, tales, stamps, trunk, board, hats, cabinet
//   read    (get, k) → its things, the newest first, each with an id of its own ([], when there are none). get(key, def) is what the
//           phone keeps, and it may be anything: odd data gives fewer things, never an error. It may be a promise
//   later   true: it takes a while to read (the radio's voices); first: files that read() itself needs
//   files   the game's own files that draw or play them, brought the first time one is seen (.css too)
//   art     (x, k) → the thing as it stands in its place (HTML)
//   show    (box, x, k) → the thing big. It may give back { act(el) a tap on it, pages, turn(n) a book, stop() }
//   play    (x, k, done) → for the jukebox: it plays, and gives back { stop(), bpm }
//   name    (x) → its name { ca, es, en }, or ''            line    what the twins say of an empty place
// k: { M, W, get, t(line), esc(text), say(line), voice(text, lang), date, bring(files), all(spot) → [{ b, x }], art({ b, x }), label({ b, x }) }
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const list = (v) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object' && !Array.isArray(x));
  const dict = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const words = (v) => (Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && x);
  const count = (v) => Math.max(0, Math.min(999, Math.floor(Number(v)) || 0));
  const image = (v) => (typeof v === 'string' && /^data:image\//.test(v) ? v : '');
  const colour = (v, or) => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v) ? v : or);
  const rest = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pages = (html) => `<div class="hb-book">${html}</div>`;
  const ear = '<button class="hb-ear" data-ear aria-label="🔊">🔊</button>';

  // What a game keeps in its own IndexedDB, only read: ask(store) gives the request. With nothing there, or no way to read it, null
  const kept = (name, store, make, ask) => new Promise((ok) => {
    if (!window.indexedDB) { ok(null); return; }
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(store, make);   // as the game itself makes it
    r.onerror = r.onblocked = () => ok(null);
    r.onsuccess = () => {
      const end = (v) => { ok(v); r.result.close(); };
      try { const q = ask(r.result.transaction(store, 'readonly').objectStore(store)); q.onsuccess = () => end(q.result); q.onerror = () => end(null); } catch (e) { end(null); }
    };
  });
  const shows = () => kept('mellis-radio', 'shows', { keyPath: 'id' }, (s) => s.getAll());
  const isTake = (b) => typeof Blob !== 'undefined' && b instanceof Blob && b.size > 0;
  const VOICE = { squeak: 1.45, squeakHi: 1.7, squeakLo: 1.22, robot: 0.86, robotFast: 1.15, robotSqueak: 1.3 };
  const reels = (x) => { const R = window.RADIO_PROMPTS; return x.premiere && R ? R.reels.map((deck, i) => deck[x.premiere.reels[i]]).filter(Boolean) : []; };
  const tale = (x) => (window.RADIO_STORIES || []).find((s) => s.id === x.storyId);

  // ---------- The detectives' board: a photo with a pin for each case, nine at a time, and the friends they found out ----------
  const DCASE = ['games/detective/art.js', 'games/detective/clues.js', 'games/detective/cases.js'];   // in this order: each one needs the one before
  const SOLVED = (n) => L(`Casos resolts: ${n}`, `Casos resueltos: ${n}`, `Cases solved: ${n}`);
  const cork = (box, x, k) => {
    const PAGE = 9, still = k.all('board');
    let all = still, at = 0, ready = false;
    box.innerHTML = '<div class="hb-cork"><svg aria-hidden="true"><path fill="none" stroke="#e5383b" stroke-width="3"/></svg><div></div><p></p></div>';
    const pins = box.querySelector('.hb-cork > div'), p = box.querySelector('p'), sc = box.querySelector('svg path');
    // the red thread goes from pin to pin
    const thread = () => sc.setAttribute('d', [...pins.children].map((e, i) => `${i ? 'L' : 'M'}${e.offsetLeft + e.offsetWidth / 2} ${e.offsetTop + 2}`).join(' '));
    const draw = () => {
      if (!ready) return;                                             // what draws them is still on its way
      all = still.filter((a) => k.art(a));
      pins.innerHTML = all.slice(at * PAGE, at * PAGE + PAGE).map((a, i) => `<i class="${a.x.gold ? 'gold' : ''}" data-n="${at * PAGE + i}" style="--r:${(i * 37) % 13 - 6}deg">${k.art(a)}</i>`).join('');
      p.textContent = k.t(SOLVED(Math.max(count(k.get('mellis.detective.solved', 0)), all.filter((a) => !a.b.who).length))); thread();
    };
    const ro = new ResizeObserver(thread);
    ro.observe(pins);
    Promise.all([...new Set(still.map((a) => a.b))].map((b) => k.bring(b.files))).then(() => { ready = true; if (pins.isConnected) draw(); }).catch(() => {});
    return {
      pages: Math.ceil(still.length / PAGE), turn(n) { at = n; draw(); }, stop() { ro.disconnect(); },
      act(el) {
        const m = el && el.closest && el.closest('.hb-cork i'), a = m && all[+m.dataset.n];
        if (!a) { k.M.sounds.match(); k.W.bits(box, ['🔎', '👣', '🌟'], 9, { up: true }); return; }
        const line = a.b.says(a.x);
        k.M.sounds.giggle(); k.W.make(pick(['hop', 'spin', 'wave']), m.firstElementChild, true); k.W.bits(m, ['👣', '❗', '😝'], 5, { up: true });
        if (line) { p.textContent = k.t(line); k.say(line); }
      },
    };
  };
  // ---------- The plays: who was who in hers ----------
  const theatre = ['games/puppets/art.js', 'games/puppets/units/units.js', 'games/puppets/units/u1.js', 'games/puppets/units/u2.js', 'games/puppets/units/house.js', 'games/puppets/units/farm.js', 'games/puppets/units/body.js', 'games/puppets/units/toys.js'];
  const puppets = (get) => list(get('mellis.puppets', [])).map((p, i) => { const q = dict(p.puppet), s = (v, or) => (typeof v === 'string' ? v : or); return { id: `${p.id || i}`, puppet: { colour: s(q.colour, s(p.color, 'blue')), eyes: s(q.eyes, 'round'), hair: s(q.hair, 'none'), extra: s(q.extra, 'none'), costume: s(q.costume, 'none') } }; });

  window.HouseBrings = [
    // ---------- The living room ----------
    {
      game: 'crafts', spot: 'wall',
      line: L("Aquí hi penjarem el que faceu amb les mans!", '¡Aquí colgaremos lo que hagáis con las manos!', 'We will hang what you make here!'),
      read: (get) => list(get('mellis.crafts.board', [])).filter((p) => typeof p.craft === 'string').map((p, i) => ({ id: `${p.id || i}`, craft: p.craft, photo: image(p.photo), cut: Array.isArray(p.cut) ? p.cut : null, gold: !!p.prize && p.lv === 3 })),
      files: ['games/crafts/crafts-core.js', 'games/crafts/crafts-art.js', 'games/crafts/crafts-winter.js', 'games/crafts/crafts-dimoni.js'],
      art(x) {
        if (x.photo) return `<img src="${x.photo}" alt="" loading="lazy" decoding="async">`;
        const a = (window.CRAFT_ART || {})[x.craft];
        return `<span class="hb-draw">${a ? a.preview() : '✂️'}</span>`;
      },
      // a tap, and the craft jumps out of its photo
      show(box, x, k) {
        box.innerHTML = `<div class="hb-photo">${this.art(x)}</div>`;
        let out = null, busy = false, gone = false;
        return {
          async act() {
            if (busy) return;
            k.M.sounds.boing();
            if (!x.photo || !x.cut) { k.W.make('hop', box.firstElementChild); return; }
            busy = true;
            try {
              await k.bring(['games/crafts/crafts-live.js']);
              if (!out) { out = (await window.CRAFT_LIVE.cutOut(x.craft, x.photo, x.cut)).card; out.className = 'hb-out'; }
              if (gone) return;
              box.firstElementChild.append(out);
              const turn = [[0, 0, 0, 1], [0, -8, -12, 1.12], [-26, -22, -30, 1], [0, 6, 0, 1.2], [26, -22, 30, 1], [0, 6, 0, 1.2], [0, -30, 360, 0.8], [0, 0, 360, 1]];
              const a = out.animate(turn.map(([X, Y, r, s]) => ({ transform: `translate(${X}%, ${Y}%) rotate(${r}deg) scale(${s})` })), { duration: k.M.calm ? 1 : 2600, easing: 'ease-in-out' });
              [523, 659, 784, 659, 784, 1047].forEach((n, i) => k.W.note(n, i * 0.36, 0.25, 'triangle', 0.14));
              await Promise.race([a.finished.catch(() => {}), rest(2900)]);
            } catch (e) { k.W.make('hop', box.firstElementChild); }
            busy = false;
          },
          stop() { gone = true; },
        };
      },
    },
    {
      game: 'pop-pam-pum', spot: 'jukebox',
      line: L('Aquí hi sonaran els vostres discos!', '¡Aquí sonarán vuestros discos!', 'Your records will play here!'),
      read: (get) => list(get('mellis.pop-pam-pum.records', [])).map((r, i) => ({ id: `d${i}`, cover: r.cover, bpm: r.bpm, patterns: r.patterns }))
        .filter((r) => Number.isInteger(r.cover) && r.cover >= 0 && r.cover < 12 && r.bpm >= 40 && r.bpm <= 200 && Array.isArray(r.patterns) && r.patterns.length === 3 && r.patterns.every(Number.isInteger)),
      files: ['games/pop-pam-pum/band.js', 'games/pop-pam-pum/art.js'],
      art: (x) => `<span class="hb-disc">${window.PumArt.sleeve(x.cover)}</span>`,
      play(x, k, done) {
        const band = (this.band = this.band || window.PumBand(k.M));
        band.start({ bpm: x.bpm, length: 48, score: (n) => ({ parts: x.patterns.map((p) => !!(p & (1 << (n % 4)))), gain: 1, tick: n % 2 ? 0 : 0.6 }), show: k.beat, done });
        return { bpm: x.bpm, stop: () => band.stop(), mute: () => band.volume() };
      },
    },
    {
      game: 'radio', spot: 'jukebox', later: true,
      line: L('Aquí hi sonaran els vostres discos!', '¡Aquí sonarán vuestros discos!', 'Your records will play here!'),
      read: async () => list(await shows()).filter((s) => Array.isArray(s.takes) && s.takes.some(isTake)).sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .map((s, i) => ({ id: `r${s.id || i}`, storyId: s.storyId, takes: s.takes, cover: isTake(s.cover) ? s.cover : null, premiere: s.premiere && Array.isArray(s.premiere.reels) ? s.premiere : null })),
      files: ['games/radio/radio-stories.js', 'games/radio/premiere-data.js'],
      name: (x) => (x.premiere && reels(x).length === 3 ? window.RADIO_PROMPTS.posterTitle(x.premiere.reels) : (tale(x) || {}).title || ''),
      art(x, k) {
        if (x.cover) return `<span class="hb-disc"><img src="${k.url(x.cover)}" alt=""></span>`;
        const s = tale(x), pics = reels(x).map((c) => c.e);
        return `<span class="hb-disc hb-radio" style="background:${s ? colour(s.color, '#ff6fb5') : '#ff6fb5'}">${pics.length ? `<b>${pics[0]}</b><i>${pics.slice(1).join('')}</i>` : `<b>${s ? s.emoji : '🎙️'}</b><i>🎙️</i>`}</span>`;
      },
      // her voices one after another, each in the silly voice of its character
      play(x, k, done) {
        const s = tale(x), a = new Audio();
        let n = -1, url = '', dead = false;
        const next = () => {
          if (url) URL.revokeObjectURL(url);
          url = '';
          do n++; while (n < x.takes.length && !isTake(x.takes[n]));
          if (dead) return;
          if (n >= x.takes.length) { dead = true; done(); return; }
          const line = s && s.lines[n], who = line && s.cast.find((c) => c.id === line.who);
          url = URL.createObjectURL(x.takes[n]);
          a.src = url; a.muted = k.M.isMuted();
          a.preservesPitch = a.webkitPreservesPitch = false;
          a.playbackRate = a.defaultPlaybackRate = (who && VOICE[who.fx]) || 1;
          k.speaker(who ? who.e : '🎙️');
          a.play().catch(() => { if (!dead) setTimeout(next, 300); });
        };
        a.onended = () => setTimeout(next, 180);
        a.onerror = () => { if (!dead && url) setTimeout(next, 60); };
        next();
        return { bpm: 84, stop() { dead = true; a.pause(); if (url) URL.revokeObjectURL(url); url = ''; }, mute() { a.muted = k.M.isMuted(); } };
      },
    },
    // ---------- The garden, and every window of the house ----------
    {
      game: 'monsters', spot: 'garden',
      line: L('Quin jardí tan buit! Hi falten monstres!', '¡Qué jardín tan vacío! ¡Faltan monstruos!', 'Such an empty garden! It needs monsters!'),
      read: (get) => [...list(get('mellis.monsters.waiting', [])), ...list(get('mellis.monsters.album', []))].filter((m) => dict(m.s) === m.s).map((m, i) => ({ id: `m${i}`, s: m.s, gold: !!m.g })),
      files: ['games/monsters/monsters-data.js', 'games/monsters/monsters-art.js', 'games/monsters/monsters-acts.css'],
      art: (x) => window.MonsterArt.svg(x.s),
      // what this one can do: only what she gave it, and a little life
      acts(s) {
        const ids = (key) => (typeof s[key] === 'string' || typeof s[key] === 'number' ? [[key, s[key]]] : []);
        const all = [...ids('can'), ...ids('cant'), ...ids('likes'), ...ids('nolikes'), ...ids('feel')];
        return all.length ? all : [['alive', null], ['can', 'dance']];
      },
      async perform(el, x) {
        const A = window.MonsterArt, [kind, id] = pick(this.acts(x.s));
        if (await A.perform(el, x.s, kind, id, { ms: 2200 })) el.innerHTML = A.svg(x.s);
      },
      show(box, x, k) {
        box.innerHTML = '<div class="hb-monster"></div>';
        const el = box.firstElementChild;
        el.innerHTML = this.art(x);
        const act = () => { k.M.sounds.boing(); this.perform(el, x); };
        const t = setTimeout(act, 500);
        return { act, stop() { clearTimeout(t); window.MonsterArt.stop(el); } };
      },
    },
    {
      game: 'potions', spot: 'flowers',
      line: L('Feis una poció i hi naixerà una criatura!', '¡Haced una poción y nacerá una criatura!', 'Brew a potion and a creature will be born!'),
      read(get) { const gold = words(get('mellis.potions.gold', [])); return [...new Set(words(get('mellis.potions.creatures', [])))].filter((e) => e.length < 16).reverse().map((e) => ({ id: e, e, gold: gold.includes(e) })); },
      art: (x, k) => `<span class="hb-e">${k.esc(x.e)}</span>`,
      show(box, x, k) {
        box.innerHTML = `<div class="hb-e hb-huge">${k.esc(x.e)}</div>`;
        return { act() { k.M.sounds.giggle(); k.W.bits(box, [x.e, '✨', '🫧'], 9, { up: true }); k.W.make(pick(['hop', 'spin', 'dance']), box.firstElementChild); } };
      },
    },
    // ---------- The library ----------
    {
      game: 'press', spot: 'books',
      line: L('Aquí hi aniran els llibres que imprimiu!', '¡Aquí irán los libros que imprimáis!', 'The books you print will go here!'),
      files: ['games/press/press-data.js', 'games/press/press-core.js', 'games/press/press-art.js', 'games/press/press-scenes.css'],
      read(get) { const s = dict(get('mellis.press.books', {})); return Object.keys(s).filter((id) => /^[a-z]{2,12}$/.test(id) && ['ca', 'es', 'en'].some((l) => count(dict(s[id])[l]))).reverse().map((id) => ({ id, n: { ca: count(s[id].ca), es: count(s[id].es), en: count(s[id].en) }, guests: Math.min(3, count(s[id].v)), gold: !!s[id].g })); },
      book: (x) => (window.PRESS_BOOKS || []).find((b) => b.id === x.id),
      name(x) { const b = this.book(x); return b ? b.title : ''; },
      art(x) { const b = this.book(x); return b ? `<span class="hb-cover" style="background:${b.color}">${window.PressArt.scene(x.id, { act: 4, still: true, guests: x.guests })}</span>` : ''; },
      // she takes it out and it opens: the drawing moves with each line, in the language she printed it
      show(box, x, k) {
        const b = this.book(x), C = window.PRESS_CORE, lang = x.n[k.M.lang] ? k.M.lang : ['ca', 'es', 'en'].find((l) => x.n[l]);
        const all = C.pagesOf(b, lang), lines = all[(x.n[lang] - 1) % all.length].map((l) => C.plain(l.text));
        box.innerHTML = pages(`<div class="hb-scene">${window.PressArt.scene(x.id, { act: 1, guests: x.guests })}</div><p lang="${lang}"></p>${ear}`);
        const sc = box.querySelector('.sc'), p = box.querySelector('p');
        let at = 0;
        return {
          pages: lines.length,
          turn(n) { at = n; sc.dataset.act = n + 1; [1, 2, 3, 4].forEach((i) => sc.classList.toggle(`on${i}`, i <= n + 1)); p.textContent = lines[n]; },
          act() { k.voice(lines[at], lang); k.W.make('hop', sc); },
        };
      },
    },
    {
      game: 'reading', spot: 'tales',
      line: L('Aquí hi aniran els contes que llegiu!', '¡Aquí irán los cuentos que leáis!', 'The stories you read will go here!'),
      // the game's own paper: who lives in the story on its cover, and its scenes with whoever is in them
      files: ['world/corners/reading.js', 'games/reading/stories.js', 'games/reading/repair-data.js', 'games/reading/props.js', 'games/reading/repair-art.js', 'games/reading/diorama.js'],
      read(get) {
        const books = dict(get('mellis.reading.books', {})), gold = words(get('mellis.reading.gold', []));
        return [...new Set(words(get('mellis.reading.done', [])))].filter((id) => /^[a-z]{2,16}$/.test(id)).reverse()
          .map((id) => { const f = dict(dict(books[id]).fixed); return { id, path: words(f.path).length ? words(f.path) : words(dict(books[id]).path), gold: gold.includes(id) || f.stars === 3 }; });
      },
      book: (x) => (window.MELLIS_STORIES || []).find((s) => s.id === x.id),
      name(x) { const s = this.book(x); return s ? s.title : ''; },
      art(x) { const s = this.book(x); return s ? `<span class="hb-cover hb-tale" style="background:${s.color}"><b>${window.MELLIS_REPAIR_ART.badge(s.id)}</b></span>` : ''; },
      // the way she took, page by page; without one, the first way there is
      way(s, path) {
        const next = (id) => { const n = s.nodes[id], c = n && (typeof n.choices === 'string' ? s.choiceSets[n.choices] : n.choices); return n ? (c ? c.map((y) => y.to) : n.next ? [n.next] : []) : []; };
        const out = ['start'];
        while (out.length < 20) { const to = next(out[out.length - 1]); if (!to.length) break; out.push(to.includes(path[out.length]) ? path[out.length] : to[0]); }
        return out.filter((id) => s.nodes[id]);
      },
      show(box, x, k) {
        const s = this.book(x), way = this.way(s, x.path);
        box.innerHTML = pages(`<div class="hb-scene hb-paper"></div><p class="hb-text"></p>${ear}`);
        const pic = box.querySelector('.hb-scene'), p = box.querySelector('p');
        let at = 0;
        return {
          pages: way.length,
          turn(n) { at = n; pic.innerHTML = window.MellisDiorama.picture(s, way[n], way); p.textContent = k.t(s.nodes[way[n]].text); p.scrollTop = 0; },
          act() { k.voice(k.t(s.nodes[way[at]].text), k.M.lang); pic.querySelectorAll('.act').forEach((a) => k.W.make('hop', a)); },
        };
      },
    },
    {
      game: 'puppets', spot: 'tales',                                  // the stories she has acted: a book with her own puppets in it, and her voice
      line: L('Aquí hi aniran els contes que llegiu!', '¡Aquí irán los cuentos que leáis!', 'The stories you read will go here!'),
      files: [...theatre, 'games/puppets/plays-art.js', 'games/puppets/plays-data.js'],
      // mellis.puppets.plays { 'turnip::<puppet>': { stars, castMap: { role: puppet or 'folk' } } }, and before each puppet had its own, { turnip: { stars } }
      read(get) {
        const all = dict(get('mellis.puppets.plays', {})), ids = Object.keys(all).filter((id) => dict(all[id]) === all[id]), own = puppets(get);
        return ids.filter((id) => id.includes('::') || !ids.some((o) => o.startsWith(`${id}::`))).reverse().map((id) => { const [play, who] = id.split('::'); return { id: `t-${id}`, key: id, play, who: who || '', cast: dict(all[id].castMap), own, gold: all[id].stars === 3 }; });
      },
      book: (x) => ((window.PuppetPlaysData || {}).PLAYS || []).find((p) => p.id === x.play),
      name(x) { const p = this.book(x); return p ? p.title : ''; },
      // who does a part: the puppet she chose, somebody of the story, or, for the helper, one of hers who has no other part
      part(x, role) {
        const by = (id) => x.own.find((p) => p.id === String(id)), took = Object.values(x.cast).map(String);
        return window.PuppetPlayArt.castSVG(role, x.cast[role] === 'folk' ? null : by(x.cast[role]) || (role === 'player' && !x.cast.player ? [by(x.who), ...x.own].find((p) => p && !took.includes(p.id)) : null) || null);
      },
      art(x) { const p = this.book(x); return p ? `<span class="hb-cover hb-play" style="background:linear-gradient(155deg, ${p.poster.from}, ${p.poster.to})">${this.part(x, p.posterCast[0])}</span>` : ''; },
      show(box, x, k) {
        const p = this.book(x), A = window.PuppetPlayArt, D = window.PuppetPlaysData, part = (role) => this.part(x, role);
        box.innerHTML = pages(`<div class="hb-scene hb-stage"></div><p lang="en"></p>${ear}`);
        const pic = box.querySelector('.hb-scene'), text = box.querySelector('p');
        let at = 0, takes = [], a = null;
        const hush = () => { if (a) { a.pause(); URL.revokeObjectURL(a.src); a = null; } };
        kept('mellis-puppets-recordings', 'shows', undefined, (s) => s.get(x.key)).then((r) => { takes = list(dict(r).lines).length ? r.lines : []; });
        return {
          pages: p.lines.length,
          turn(n) {
            const s = p.lines[n], props = A.propLayers(s.prop || ''), size = s.cast.length > 4 ? 44 : 54;
            hush(); at = n; text.textContent = s.line;
            pic.innerHTML = `${A.backdropSVG(s.backdrop || p.backdrop)}${props.back}${s.cast.map((c) => `<span class="hb-role" data-role="${c.id}" style="left:${c.x * 100}%;height:${c.id === 'mouse' ? size * 0.74 : size}%">${part(c.id)}</span>`).join('')}${props.front}`;
          },
          // her own voice when she recorded it, in the voice of its part
          act() {
            const s = p.lines[at], who = pic.querySelector(`[data-role="${s.speaker}"]`), take = takes[at] && takes[at].blob;
            hush();
            if (who) k.W.make('hop', who.firstElementChild, true);
            if (!isTake(take)) { k.voice(s.line, 'en'); return; }
            a = new Audio(URL.createObjectURL(take));
            a.muted = k.M.isMuted(); a.preservesPitch = false; a.playbackRate = a.defaultPlaybackRate = (D.ROLE_VOICE[s.speaker] || {}).recRate || 1;
            a.play().catch(() => {});
          },
          stop: hush,
        };
      },
    },
    {
      game: 'passport', spot: 'stamps',
      line: L('Aquí hi aniran els llibres del Passaport!', '¡Aquí irán los libros del Pasaporte!', 'Your Passport books will go here!'),
      read: (get) => list(get('mellis.passport.books', [])).map((b, i) => ({ id: `${b.id || i}`, title: typeof b.title === 'string' ? b.title : '', cover: image(b.cover), e: typeof b.emoji === 'string' && b.emoji.length < 16 ? b.emoji : '📗', color: colour(b.color, '#2ec4b6'), faces: Object.values(dict(b.readers)).filter((v) => v >= 0 && v < 5).map((v) => ['🥱', '😐', '🙂', '😃', '🤩'][Math.floor(v)]) })),
      name: (x) => x.title,
      art: (x, k) => (x.cover ? `<span class="hb-cover"><img src="${x.cover}" alt="" loading="lazy" decoding="async"></span>` : `<span class="hb-cover hb-tale" style="background:${x.color}"><b>${k.esc(x.e)}</b></span>`),
      show(box, x, k) {
        box.innerHTML = `<div class="hb-photo hb-pass">${this.art(x, k)}<div class="hb-faces">${x.faces.map((f) => `<i>${f}</i>`).join('')}</div></div>`;
        return { act() { k.M.sounds.pop(); k.W.bits(box, x.faces.length ? x.faces : ['⭐'], 8, { up: true }); k.W.make('hop', box.firstElementChild); } };
      },
    },
    {
      game: 'detective', spot: 'board',                                // the secret friends whose portrait she has made: mellis.detective.friend { story, traces, stars }
      line: L('Aquí hi penjarem els vostres casos!', '¡Aquí colgaremos vuestros casos!', 'We will pin your cases here!'),
      files: [...DCASE, 'games/detective/traces.js', 'games/detective/props.js', 'games/detective/friends.js'],
      read(get) { const f = dict(get('mellis.detective.friend', {})), stars = Array.isArray(f.stars) ? f.stars : []; return Array.from({ length: Math.min(3, count(f.story)) }, (_, i) => ({ id: `f${i}`, n: i, gold: stars[i] === 3 })); },
      who: (x) => window.DFriends.STORIES[x.n],
      says(x) { return this.who(x).line; },
      art(x) { return this.who(x) ? `<span class="hb-mug hb-pal">${window.DFriends.draw(this.who(x).id)}</span>` : ''; },
      show: cork,
    },
    {
      game: 'detective', spot: 'board',
      line: L('Aquí hi penjarem els vostres casos!', '¡Aquí colgaremos vuestros casos!', 'We will pin your cases here!'),
      files: DCASE,
      // Her casebook, mellis.detective.cases { cake: { who, look, g } }, and the album it comes from, mellis.detective.caught [{ id, who, look, g }],
      // the newest first; in the oldest album there are { s: { animal }, item, g }. Before them only how many were solved, and who was in the last ones.
      read(get) {
        const book = dict(get('mellis.detective.cases', {})), album = list(get('mellis.detective.caught', [])), out = new Map();
        const put = (id, e) => { const was = out.get(id); if (was) { was.gold = was.gold || !!e.g; return; } if (/^\w{2,20}$/.test(id) && Number.isInteger(e.who) && e.who >= 0) out.set(id, { id: `c-${id}`, story: id, who: e.who, look: count(e.look) & 31, gold: !!e.g }); };
        album.filter((e) => typeof e.id === 'string').forEach((e) => put(e.id, e));
        Object.keys(book).reverse().forEach((id) => put(id, dict(book[id])));
        const old = album.map((e) => ({ e: dict(e.s).animal, gold: !!e.g })).filter((e) => typeof e.e === 'string' && e.e && e.e.length < 9).map((e, i) => ({ id: `o${i}`, ...e }));
        if (out.size || old.length) return [...out.values(), ...old];
        const n = count(get('mellis.detective.solved', 0)), golds = count(get('mellis.detective.gold', 0)), cast = dict(get('mellis.detective.recent', {})).cast, who = (Array.isArray(cast) ? cast : []).filter(Number.isInteger).reverse();
        return Array.from({ length: Math.min(n, 9) }, (_, i) => ({ id: `n${i}`, who: who[i], n, gold: i < golds }));
      },
      says(x) { return x.story ? window.DCases.find(x.story).ending : null; },
      name(x) { const s = x.story && window.DCases && window.DCases.find(x.story); return s ? s.title : x.n ? SOLVED(x.n) : ''; },
      art(x, k) {
        const all = window.DCases.characters;
        if (x.story) return window.DCases.find(x.story) && all[x.who] ? `<span class="hb-mug hb-who">${window.DArt.face(x.who, x.look)}</span>` : '';
        return x.e ? `<span class="hb-mug">${k.esc(x.e)}</span>` : all[x.who] ? `<span class="hb-mug hb-who">${window.DArt.face(x.who)}</span>` : '<span class="hb-mug">🦹</span>';
      },
      show: cork,
    },
    // ---------- The bedroom ----------
    {
      game: 'puppets', spot: 'trunk',
      line: L('El bagul és buit! Feim una titella?', '¡El baúl está vacío! ¿Hacemos un títere?', 'The trunk is empty! Shall we make a puppet?'),
      files: theatre,
      read: puppets,
      art: (x) => window.PuppetArt.puppetSVG(x.puppet, null, { marionette: true }),
      show(box, x, k) {
        box.innerHTML = `<div class="hb-puppet">${this.art(x)}</div>`;
        const feels = ['happy', 'dizzy', 'scared', 'angry', 'sad'];
        return { act() { k.M.sounds.giggle(); box.firstElementChild.innerHTML = window.PuppetArt.puppetSVG(x.puppet, pick(feels), { marionette: true }); k.W.make(pick(['hop', 'dance', 'spin']), box.firstElementChild); } };
      },
    },
    {
      game: 'hat', spot: 'hats',
      line: L("L'armari dels capells! Hi falten capells!", '¡El armario de los sombreros! ¡Faltan sombreros!', 'The hat wardrobe! It needs hats!'),
      read(get) { const h = dict(get('mellis.hat.hats', {})), HATS = 12; return Array.from({ length: HATS }, (_, i) => ({ id: `h${i}`, hat: i, gold: h[i] === 2 })).filter((x) => h[x.hat] === 1 || h[x.hat] === 2); },
      art: (x) => `<span class="hb-hat">${window.HouseRooms.hat(x.hat)}</span>`,
    },
    // ---------- The kitchen: whatever the other games collect, until they have a corner on the island ----------
    {
      game: 'potions', spot: 'cabinet',                                // the potions she has invented, each with its name
      line: L('Aquí hi guardarem els vostres tresors!', '¡Aquí guardaremos vuestros tesoros!', 'We will keep your treasures here!'),
      files: ['games/potions/brew.js', 'games/potions/cast.js', 'games/potions/scenery.js', 'games/potions/orders.js', 'games/potions/inventions.js'],
      // mellis.potions.bottles [{ color, trick, trick2?, sound, name: [n, n, n] }], the newest first
      read: (get) => list(get('mellis.potions.bottles', [])).map((b, i) => ({ id: `b${i}`, b })),
      name: (x) => window.PotionBench.label(x.b),
      art(x, k) {
        const B = window.PotionBench, O = window.PotionOrders, { b } = x;
        return B.valid(b) ? `<span class="hb-flask">${window.PotionArt.flask(b.color, b.sound % 3)}<i>${[b.trick, b.trick2].filter(Boolean).map((id) => O.icon(O.by(id))).join('')}</i></span>` : '';
      },
      show(box, x, k) {
        const name = window.PotionBench.label(x.b);
        box.innerHTML = `<div class="hb-brew">${this.art(x, k)}<b>${k.esc(name)}</b></div>`;
        return { act() { [523, 659, 784].forEach((n, i) => k.W.note(n, i * 0.15, 0.2, 'sine', 0.16)); k.W.bits(box, ['🫧', '✨', '⭐'], 9, { up: true }); k.W.make(pick(['hop', 'spin', 'dance']), box.querySelector('.hb-flask')); k.say(name); } };
      },
    },
    {
      game: '', spot: 'cabinet',
      line: L('Aquí hi guardarem els vostres tresors!', '¡Aquí guardaremos vuestros tesoros!', 'We will keep your treasures here!'),
      first: ['shared/rewards.js'],
      read(get, k) {
        const R = window.MELLIS_REWARDS, mine = window.HouseBrings.map((b) => b.game);
        return R ? R.ids.filter((id) => !mine.includes(id) && !k.W.on(id)).map((id) => { try { return R.read(id); } catch (e) { return null; } }).filter((r) => r && r.have > 0).map((r) => ({ id: r.id, game: r.id, title: r.name, have: r.have, total: r.total, items: r.items, gold: r.full })) : [];
      },
      name: (x) => x.title,
      art: (x, k) => `<span class="hb-jar"><b>${k.esc(x.items[0].e)}</b><i>${x.have}</i></span>`,
      show(box, x, k) {
        box.innerHTML = `<div class="hb-all" style="--n:${x.items.length < 7 ? 3.4 : x.items.length < 25 ? 2.5 : 1.8}rem">${x.items.slice(0, 120).map((i) => `<i class="${i.g ? 'g' : ''}">${k.esc(i.e)}</i>`).join('')}</div>`;
        return { act() { k.M.sounds.pop(); box.querySelectorAll('i').forEach((i, n) => { if (n < 24) setTimeout(() => k.W.make('hop', i, true), n * 35); }); } };
      },
    },
  ];
})();
