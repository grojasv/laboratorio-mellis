// La casa de les Mellis: the twins' own house, in the middle of the village: a doll's house. What she made in every game lives here
// (brings.js), in the furniture of five rooms (rooms.js) that she walks through with her finger; the twins, the cat and her monsters live in
// it and she moves them (folk.js); things come big in the room itself (big.js), and there is something to cook (kitchen.js).
// It only reads what the games keep. Brought the first time she goes in; world.js opens and closes it: docs/WORLD.md, "The house".
//   House.open(el, { now, go(game), tone(), room? }) → Promise      House.back() closes the last thing open, House.over: how many there are
//   House.close()      House.room, the room she is in
window.House = (() => {
  const M = window.Mellis, W = M.world, R = window.HouseRooms, B = window.HouseBrings;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = {
    hello: L('Això és ca nostra! Tocau-ho tot!', '¡Esta es nuestra casa! ¡Tocadlo todo!', 'This is our house! Touch everything!'),
    more: L("A fer-ne més!", '¡A hacer más!', "Let's make more!"),
    first: L("A fer-ne un!", '¡A hacer uno!', "Let's make one!"),
    all: L('Tot!', '¡Todo!', 'Everything!'), close: L('Tanca', 'Cierra', 'Close'), stop: L('Atura', 'Para', 'Stop'), next: L('Un altre', 'Otro', 'Next one'), prev: L('Enrere', 'Atrás', 'Back'),
    songs: L('Què posam?', '¿Qué ponemos?', 'What shall we play?'), hats: L('Quin capell ens posam?', '¿Qué sombrero nos ponemos?', 'Which hat shall we wear?'),
    boo: L('Uuuh! Qui ha apagat el llum?', '¡Uuuh! ¿Quién ha apagado la luz?', 'Oooh! Who turned off the light?'),
    cards: L('Les nostres postals', 'Nuestras postales', 'Our postcards'),
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const t = (x) => (typeof x === 'string' ? x : M.t(x)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const game = (id) => [...window.MELLIS_GAMES, ...window.MELLIS_LEARN].find((g) => g.id === id);
  const wide = matchMedia('(min-aspect-ratio: 1/1)');
  let h = null;                                                     // the open house: { root, stage, line, opts, at, have, … }

  // ---------- The games' own files, each brought once ----------
  const got = {};
  const corner = (src) => (/^world\/corners\/([a-z-]+)\.js$/.exec(src) || [])[1];   // the island brings these itself: read twice, a corner would lose its scene
  const one = (src) => (got[src] = got[src] || (corner(src) ? W.load(corner(src)).catch((e) => { delete got[src]; throw e; }) : new Promise((ok, no) => {
    const css = /\.css$/.test(src), el = document.createElement(css ? 'link' : 'script');
    if (css) { el.rel = 'stylesheet'; el.href = W.BASE + src; } else el.src = W.BASE + src;
    el.onload = ok; el.onerror = () => { delete got[src]; no(new Error(src)); };
    document.head.append(el);
  })));
  const bring = (files) => (files || []).reduce((q, src) => q.then(() => one(src)), Promise.resolve());

  // ---------- What an entry gets ----------
  const k = {
    M, W, t, esc, bring, get: (key, def) => get(key, def),
    say: (line) => M.speak(M.spoken(t(line)), M.lang),
    voice: (text, lang) => M.speak(M.spoken(text), lang),
    date: () => h.opts.now(), all: (spot) => inSpot(spot), art: (a) => art(a), label: (a) => label(a),
    url(blob) { const u = URL.createObjectURL(blob); h.urls.push(u); return u; },
    beat() {}, speaker(e) { const b = h && h.stage.querySelector('.h-bar .who'); if (b) { b.textContent = e; W.make('hop', b, true); } },
  };
  const get = (key, def) => { const v = M.store.get(key, def); return v == null ? def : v; };
  async function read(b) {
    try { return (await b.read(get, k)) || []; } catch (e) { console.error(b.spot, e); return []; }
  }
  const ofSpot = (spot) => B.map((b, i) => ({ b, i })).filter((x) => x.b.spot === spot);
  // everything in a spot, one after another: [{ b, x }]
  const inSpot = (spot) => ofSpot(spot).flatMap(({ b, i }) => (h.have[i] || []).map((x) => ({ b, x })));
  // each thing is drawn once in a visit
  const drawn = new WeakMap();
  const art = ({ b, x }) => { if (!drawn.has(x)) { let html = ''; try { html = b.art(x, k) || ''; } catch (e) { console.warn(b.spot, e); } drawn.set(x, html); } return drawn.get(x); };
  const label = ({ b, x }) => { const n = b.name && b.name(x); return n ? t(n) : t((game(x.game || b.game) || { name: '' }).name); };

  // ---------- The house ----------
  const box = (id, up, side) => `data-t="${id}" style="--x:${up[0]};--y:${up[1]};--w:${up[2]};--h:${up[3]};--sx:${side[0]};--sy:${side[1]};--sw:${side[2]};--sh:${side[3]}"`;
  function piece([id, up, side, svg, o = {}]) {
    const live = o.tap || ['jukebox', 'fridge', 'trunk', 'hats'].includes(o.spot), name = o.say ? t(o.say) : o.spot ? t(ofSpot(o.spot)[0] ? (game(ofSpot(o.spot)[0].b.game) || { name: '' }).name : T.cards) : '';
    return `<${live ? `button type="button" aria-label="${esc(name)}"` : 'div'} class="h-t${o.spot ? ` h-spot s-${o.spot}` : ''}${o.window ? ' h-win' : ''}" ${box(id, up, side)}${o.tap ? ` data-tap="${o.tap}"` : ''}${o.spot ? ` data-spot="${o.spot}"` : ''}>${svg}</${live ? 'button' : 'div'}>`;
  }
  const roomHTML = (r, i) => `<section class="h-room r-${r.id}${r.out ? ' out' : ''}${r.tiles ? ' tiles' : ''}${r.stars ? ' stars' : ''}" data-room="${i}" aria-label="${esc(t(r.name))}" style="${r.wall ? `--wall:${r.wall[0]};--wall2:${r.wall[1]};--floor:${r.floor[0]};--floor2:${r.floor[1]}` : ''}">${r.things.map(piece).join('')}</section>`;

  async function open(root, opts) {
    close();
    const mine = (h = { root, opts, at: -1, have: [], folk: [], homes: {}, urls: [], timers: [], filled: new Set(), off: false, dead: false });
    root.innerHTML = `<div class="c-back"></div>
      <div class="c-stage h-stage"><div class="h-line">${R.rooms.map(roomHTML).join('')}<div class="h-folk">${R.rooms.slice(1).map((_, i) => `<i class="h-door" style="left:${(i + 1) * 20}%"></i>`).join('')}</div></div><div class="h-fore" aria-hidden="true">${R.rooms.slice(1).map(() => '<i></i>').join('')}</div><div class="h-dusk"></div><div class="h-eyes" aria-hidden="true"></div><div class="h-pups"></div><div class="h-bar" hidden></div><div class="h-rack" hidden></div><div class="h-big" hidden></div></div>
      <nav class="c-bar h-nav">${R.rooms.map((r, i) => `<button type="button" data-go="${i}" aria-label="${esc(t(r.name))}">${R.ICONS[r.id]}</button>`).join('')}</nav>`;
    h.stage = root.querySelector('.h-stage'); h.line = root.querySelector('.h-line'); h.layer = root.querySelector('.h-folk'); h.bar = root.querySelector('.h-bar'); h.rack = root.querySelector('.h-rack'); h.look = root.querySelector('.h-big');
    light();
    h.par = [...root.querySelectorAll('.h-room')].map((x) => DEPTH.flatMap(([q, d]) => [...x.querySelectorAll(q)].map((e) => [e, d])));
    h.line.addEventListener('scroll', follow, { passive: true });
    root.querySelector('.h-nav').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { M.sounds.pop(); if (h.big) big.shut(); big.unrack(); walk(+b.dataset.go); } });
    h.stage.addEventListener('click', tapped);
    h.look.addEventListener('click', (e) => { e.stopPropagation(); if (Date.now() - (h.swiped || 0) > 350) big.tapped(e); });
    h.look.addEventListener('pointerdown', big.swipe);
    h.rack.addEventListener('click', (e) => { e.stopPropagation(); big.inRack(e); });
    h.rack.addEventListener('pointerdown', big.grab);
    const at = opts.room != null ? opts.room : last();
    h.line.scrollLeft = at * h.line.clientWidth;
    h.at = at; folk.start(); h.at = -1;
    arrive(at);
    h.ro = window.ResizeObserver && new ResizeObserver(() => { if (h !== mine || !h.line.clientWidth) return; h.line.scrollLeft = h.at * h.line.clientWidth; folk.resize(); big.reherd(); kitchen.place(); drift(); });
    if (h.ro) h.ro.observe(h.line);
    document.addEventListener('click', muted);
    // what the phone keeps comes first; what has to be brought (the radio's voices) goes in when it is ready
    const take = async (b, i) => { const list = await read(b); if (h === mine) h.have[i] = list; };
    const late = B.filter((b) => b.later);
    late.forEach((b) => take(b, B.indexOf(b)).then(() => { if (h === mine) again(b.spot); }));
    await Promise.all(B.map((b, i) => (late.includes(b) ? null : take(b, i))));
    if (h !== mine) return;
    h.ready = true;
    await fill(h.at);
    if (h !== mine) return;
    hats.draw();
    [h.at - 1, h.at + 1].forEach((n) => { if (R.rooms[n]) after(900, () => fill(n)); });
    every(4200, peep); every(5200, stir); every(7000, folk.life); every(24000, () => folk.visit());
    if (!opts.quiet && !open.told) { open.told = true; k.say(T.hello); }
  }
  function close() {
    if (!h) return;
    const was = h;
    big.stop();
    if (was.shown && was.shown.stop) was.shown.stop();
    h = null;
    was.dead = true;
    was.timers.forEach((x) => { clearTimeout(x); clearInterval(x); });
    was.urls.forEach((u) => URL.revokeObjectURL(u));
    if (was.ro) was.ro.disconnect();
    cancelAnimationFrame(was.raf);
    document.removeEventListener('click', muted);
    M.hush();
  }
  const after = (ms, fn) => { const mine = h; mine.timers.push(setTimeout(() => { if (h === mine) fn(); }, ms)); };
  const calmNow = () => h.big || !h.rack.hidden || document.hidden;
  const every = (ms, fn) => { const mine = h; mine.timers.push(setInterval(() => { if (h === mine && !calmNow()) fn(); }, ms)); };

  // ---------- Walking through it: the rooms follow her finger, and the twins run along ----------
  // What is far moves less than the wall, and what is near moves more: the house has a depth
  const DEPTH = [['.w-hill', 26], ['.w-tree', 18], ['.w-sky b', 34], ['.g-sky b', 40], ['[data-t="hills"]', 22], ['[data-t="tree"]', 8], ['[data-t="rug"]', -7], ['[data-t="trunk"]', -10], ['[data-t="flowers"]', -12], ['[data-t="cushion1"], [data-t="cushion2"]', -9]];
  function drift() {
    if (M.calm) return;
    const w = h.line.clientWidth || 1, p = h.line.scrollLeft / w;
    h.par.forEach((list, i) => { const d = p - i; if (Math.abs(d) < 1.05) list.forEach(([e, k2]) => { e.style.translate = `${(d * k2 * w / 100).toFixed(1)}px 0`; }); });
    h.stage.querySelectorAll('.h-fore i').forEach((e, i) => { const d = i + 0.5 - p; e.style.transform = `translateX(${((0.5 + d * 1.5) * w).toFixed(1)}px)`; e.style.visibility = Math.abs(d) < 0.46 ? 'visible' : 'hidden'; });
  }
  function follow() {
    drift(); folk.carry();
    const n = Math.max(0, Math.min(R.rooms.length - 1, Math.round(h.line.scrollLeft / (h.line.clientWidth || 1))));
    if (n !== h.at) arrive(n);
  }
  function walk(n) { h.line.scrollTo({ left: n * h.line.clientWidth, behavior: M.calm ? 'auto' : 'smooth' }); if (M.calm) arrive(n); }
  // She comes back from a game to the room she left
  const ROOM = 'laboratorio-mellis.house';
  function last() { let n = 1; try { const v = sessionStorage.getItem(ROOM); if (v != null && R.rooms[+v]) n = +v; } catch (e) { /* no memory: the living room */ } return n; }
  function arrive(n) {
    try { sessionStorage.setItem(ROOM, n); } catch (e) { /* only a comfort */ }
    const r = R.rooms[n], back = h.root.querySelector('.c-back'), was = h.at;
    h.at = n;
    h.stage.dataset.room = r.id;
    const l = h.light, wall = r.wall ? r.wall[0] : l.top;
    back.style.cssText = `--a:${wall};--b:${r.wall ? `color-mix(in srgb, ${wall} 58%, #1d1b52)` : wall}`;
    h.root.querySelectorAll('.h-nav button').forEach((b, i) => { b.classList.toggle('on', i === n); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    h.root.querySelectorAll('.h-room').forEach((x, i) => { x.inert = i !== n; });
    big.pupsAway(); big.untag(); big.unrack(); kitchen.away();
    if (was === 0) big.herdBack();
    if (was >= 0) folk.moved(n, was);
    drift();
    h.off = false;
    eyes(); h.opts.tone();
    if (h.ready) { fill(n); [n - 1, n + 1].forEach((m) => { if (R.rooms[m]) after(700, () => fill(m)); }); }
  }

  // ---------- The hats: each twin has her own on ----------
  const KEEP = 'mellis.house';                                      // what the house itself keeps: { hats: [n, n], mag: [[x, y]…] }
  const mine = () => { const v = get(KEEP, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  const keep = (v) => M.store.set(KEEP, { ...mine(), ...v });
  const hats = {
    on() { const v = mine(), own = inSpot('hats').map(({ x }) => x.hat); return (Array.isArray(v.hats) ? [v.hats[0], v.hats[1]] : [v.hat, v.hat]).map((n) => (own.includes(n) ? n : null)); },
    of(a) { return a.kind === 'twin' ? hats.on()[+a.id[1]] : a.hat; },
    draw() { const on = hats.on(); h.root.querySelectorAll('.h-twin').forEach((el) => { const n = on[+(el.dataset.twin || el.dataset.who[1])]; el.querySelector('.hat').innerHTML = n == null ? '' : R.HATS[n]; el.classList.toggle('hatted', n != null); }); },
    // the same one again takes it off
    wear(a, n) {
      if (a.kind === 'twin') { const on = hats.on(), i = +a.id[1]; on[i] = on[i] === n ? null : n; keep({ hats: on, hat: undefined }); hats.draw(); } else { a.hat = a.hat === n ? null : n; a.el.querySelector('.h-top').innerHTML = a.hat == null ? '' : R.hat(a.hat); }
      M.sounds.match(); folk.face(a, 'starry'); W.make('spin', a.bod, true); W.bits(a.el, ['✨', '⭐'], 6, { up: true });
    },
    // from the wardrobe with a tap: to the twin who does not have it, one and then the other
    next(n, from) {
      const on = hats.on(), i = on[0] === n ? (on[1] === n ? 0 : 1) : on[1] === n ? 0 : (hats.turn = hats.turn ? 0 : 1), a = folk.twin(i);
      M.fly(from, a.el, { html: R.hat(n), ms: 520, lift: 90 }).then(() => { if (h) hats.wear(a, n); });
    },
  };

  // ---------- The hour, the season and the feast come in through the windows ----------
  function light() {
    const l = (h.light = window.WorldLight.on(k.date())), F = window.WorldLight, S = window.Pieces, art2 = (id) => { try { return S.svg(id); } catch (e) { return ''; } };
    document.body.dataset.night = l.dark ? 'yes' : 'no';
    const tree = { winter: 'pine', blossom: 'almond', spring: 'orange', summer: 'palm', autumn: 'olive' }[l.season], day = (l.hour - 7) / 12, moon = day < 0 || day > 1;
    const sky = `background:linear-gradient(${l.top}, ${l.low})`;
    h.root.querySelectorAll('.h-win').forEach((w, i) => { w.innerHTML = `<span class="w-sky" style="${sky}"><b class="${moon ? 'moon' : 'sun'}"></b><i class="w-hill"></i><i class="w-tree">${art2(i % 2 ? 'cypress' : tree)}</i><button type="button" class="peep" tabindex="-1" aria-label="👾"></button></span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 2 V98 M2 48 H98" stroke="#3a3a5c" stroke-width="7"/><path d="M50 2 V98 M2 48 H98" stroke="#fff6e0" stroke-width="3"/></svg><span class="w-sill"></span>`; });
    const out = h.root.querySelector('.h-room.out'), put = (id, html) => { const e = h.root.querySelector(`.r-${id} [data-t="deco"]`); if (e) e.innerHTML = html; };
    out.insertAdjacentHTML('afterbegin', `<span class="g-sky" style="${sky}"><b class="${moon ? 'moon' : 'sun'}"></b></span>`);
    out.querySelector('[data-t="tree"]').innerHTML = art2(tree);
    out.insertAdjacentHTML('beforeend', `<div class="wl wl-fall">${F.falling(l)}</div>`);
    const fest = l.feast ? [...new Set(l.feast.add.map((a) => a[0]))].filter((id) => id !== 'garland') : [];
    put('garden', art2(fest.find((id) => id !== 'xmas') || { winter: 'snowman', summer: 'umbrella', spring: 'poppies', blossom: 'daisies' }[l.season] || 'cat'));
    put('living', art2(fest.find((id) => !/fire/.test(id)) || 'poppies'));
    h.root.querySelector('[data-t="clock"]').innerHTML = R.clock(k.date());
    if (l.feast) h.stage.insertAdjacentHTML('beforeend', `<div class="wl wl-feast">${F.string(l.feast.lights)}</div>`);
  }
  // The lamp: with the light off, somebody's eyes shine in the dark
  function eyes() {
    h.stage.classList.toggle('off', h.off);
    h.root.querySelector('.c-back').classList.toggle('off', h.off);
    h.stage.querySelector('.h-eyes').innerHTML = h.off ? [[14, 30], [62, 20], [84, 58], [36, 62], [70, 84]].map(([x, y], i) => `<b style="left:${x}%;top:${y}%;--d:${-i * 0.7}s;--c:${['#ffe27a', '#8bf0a8', '#ff9db5', '#9fe8ff', '#ffd23f'][i]}"></b>`).join('') : '';
  }

  // ---------- Filling the furniture. Only the room she sees and its neighbours; and in each, only what fits ----------
  const FIT = { wall: 6, flowers: 7, books: 6, tales: 6, stamps: 6, cabinet: 8 };
  const button = (spot, n, cls, html, name, style) => `<button type="button" class="${cls}" data-in="${spot}" data-n="${n}" aria-label="${esc(name)}"${style ? ` style="${style}"` : ''}>${html}</button>`;
  const plus = (spot, n) => (n > 0 ? `<button type="button" class="h-more m-${spot}" data-all="${spot}" aria-label="${esc(t(T.all))}">+${n}</button>` : '');
  const nothing = (spot, cls, some) => `<button type="button" class="${cls} none" data-none="${spot}" aria-label="${esc(t(ofSpot(spot)[0].b.line))}">${some ? R.EMPTY.end : R.EMPTY[spot] || R.EMPTY.shelf}</button>`;
  const SPOTS = {                                                    // (el, what fits, the spot, how many more)
    wall(el, all, s, more) { el.innerHTML = `<div class="h-frames">${all.map((a, n) => button('wall', n, `h-frame${a.x.gold ? ' gold' : ''}`, art(a), label(a), `--r:${[-2, 1.5, -1, 2, -1.5, 1][n]}deg`)).join('')}${more ? plus('wall', more) : all.length < FIT.wall ? nothing('wall', 'h-frame') : ''}</div>`; },
    garden(el, all) { el.innerHTML = all.length ? plus('garden', all.length > 5 ? all.length - 5 : 0) : nothing('garden', 'h-den'); if (all.length) big.herd(all); },
    flowers(el, all, s, more) { h.beds = h.beds || el.innerHTML; el.innerHTML = `${h.beds}<div class="h-flowers">${all.map((a, n) => button('flowers', n, `h-flower${a.x.gold ? ' gold' : ''}`, `<i>${art(a)}</i>`, label(a), `--c:${['#ff6fb5', '#ffd23f', '#9b5de5', '#ff9f1c', '#3a86ff'][n % 5]}`)).join('')}${more ? plus('flowers', more) : all.length < FIT.flowers ? nothing('flowers', 'h-potted') : ''}</div>`; },
    shelf(el, all, spot, more) { el.innerHTML = `${all.map((a, n) => button(spot, n, `h-book${a.x.gold ? ' gold' : ''}`, art(a), label(a), `--r:${[0, 0, -3, 0, 2, 0][n]}deg`)).join('')}${more ? plus(spot, more) : all.length < 4 ? nothing(spot, 'h-end', all.length) : ''}`; },
    board(el, list) { const all = list.slice(0, 6); over(el, `<div class="h-pins">${all.length ? button('board', 0, 'h-pin', `${all.map((a, n) => `<b style="--r:${(n * 37) % 14 - 7}deg">${art(a)}</b>`).join('')}`, label(all[0])) : nothing('board', 'h-pin')}</div>`); },
    cabinet(el, all) { over(el, `<div class="h-jars">${all.map((a, n) => button('cabinet', n, `h-j${a.x.gold ? ' gold' : ''}`, art(a), label(a))).join('')}${all.length ? '' : nothing('cabinet', 'h-j')}</div>`); },
    trunk(el, all) { el.classList.toggle('full', all.length > 0); el.querySelector('.tk-in').innerHTML = all.slice(0, 2).map((a) => `<i>${art(a)}</i>`).join(''); },
    fridge(el) { const all = window.Postcard.list(); over(el, `<div class="h-mag" style="--n:${all.length > 4 ? 3 : all.length > 1 ? 2 : 1}">${all.slice(0, 9).map((c, i) => `<img src="${c.img}" alt="" style="--r:${(i * 29) % 13 - 6}deg">`).join('')}</div>`); },
    hats(el, all) { el.querySelector('.wd-in').innerHTML = all.slice(0, 4).map((a, n) => `<g transform="translate(${n % 2 ? 80 : 40} ${n > 1 ? 128 : 92}) scale(.3)">${R.HATS[a.x.hat]}</g>`).join(''); hats.draw(); },
    jukebox(el, all) { el.classList.toggle('full', all.length > 0); },
  };
  // What lies over a drawing keeps its shape: on a tall phone the drawing is smaller than its place
  function over(el, html) {
    el.querySelectorAll('.h-on').forEach((x) => x.remove());
    const [, , w, v] = el.querySelector('svg').getAttribute('viewBox').split(' ');
    el.insertAdjacentHTML('beforeend', `<div class="h-on" style="--ar:${w / v}">${html}</div>`);
  }
  async function fill(n) {
    const own = h, room = h.root.querySelector(`[data-room="${n}"]`);
    if (!room || h.filled.has(n)) return;
    h.filled.add(n);
    const shelf = room.querySelector('[data-t="case"]');
    if (shelf && !shelf.innerHTML) shelf.innerHTML = `<div class="h-case">${['books', 'tales', 'stamps'].map((s) => `<div class="h-shelf h-spot s-${s}" data-spot="${s}"></div>`).join('')}</div>`;
    for (const el of room.querySelectorAll('[data-spot]')) { await furnish(el, own); await new Promise((r) => { setTimeout(r, 30); }); if (h !== own) return; }   // one piece at a time: her finger may be moving
  }
  async function furnish(el, own) {
    const spot = el.dataset.spot, fit = FIT[spot] || 999;
    let all, some;
    for (;;) {
      all = inSpot(spot); some = all.slice(0, all.length > fit ? fit - 1 : fit);        // the last place is for "+12", all of them
      try { for (const b of new Set(some.map((a) => a.b))) await bring(b.files); } catch (e) { console.error(e); return; }   // no net and never brought: its place stays as it is
      if (h !== own) return;
      const odd = some.filter((a) => !art(a));                      // saved in a way nobody can draw: as if it were not there
      if (!odd.length) break;
      h.have = h.have.map((list) => list && list.filter((x) => !odd.some((a) => a.x === x)));
    }
    const draw = SPOTS[spot] || SPOTS.shelf;
    draw(el, some, spot, all.length - some.length);
    el.classList.add('in');
  }
  function again(spot) { const el = h.root.querySelector(`[data-spot="${spot}"]`), room = el && el.closest('[data-room]'); if (room && h.filled.has(+room.dataset.room)) furnish(el, h); }

  // ---------- Taps ----------
  // A piece where somebody can be, touched: the twin who has been still for longer goes there
  function call(id) {
    const p = R.rooms[h.at].places.find((x) => x.id === id), there = folk.all().filter((a) => a.place === p && a.room === h.at), free = [0, 1].map(folk.twin).filter((a) => a.place !== p && !a.held).sort((a, b) => a.t - b.t)[0];
    if (there.length >= p.up.length || !free) { there.forEach(folk.tap); return; }
    free.t = Date.now();
    folk.go(free, h.at, id);
  }
  const TAPS = {
    lamp(el) { h.off = !h.off; eyes(); h.opts.tone(); W.note(h.off ? 300 : 700, 0, 0.08, 'square', 0.1); if (h.off) { M.sounds.giggle(); k.say(T.boo); } else W.make('hop', el.firstElementChild, true); },
    sofa(el) { M.sounds.raspberry(); W.make('hop', el.firstElementChild, true); call('sofa'); },
    bed: (el) => call(el.dataset.t), swing: () => call('swing'), seesaw: () => call('seesaw'),
    tree(el) { M.sounds.whoosh(); W.make('dance', el.firstElementChild, true); W.bits(el, { winter: ['❄️'], blossom: ['🌸'], spring: ['🍊', '🦋'], summer: ['🥥'], autumn: ['🍂', '🫒'] }[h.light.season], 9, { fall: 90 }); },
    clock(el) { M.sounds.cuckoo(); W.make('hop', el.firstElementChild, true); W.bits(el, ['🐦'], 1, { up: true }); },
    table(el) { W.make('hop', el.firstElementChild, true); M.sounds.pop(); call('table'); },
    stove: () => kitchen.cook(),
  };
  function tapped(e) {
    if (e.target.closest('.h-one, .h-dish, .h-pup')) return;
    const el = e.target.closest('button');
    if (!h.rack.hidden) { big.unrack(); if (!el) return; }
    if (!el) { big.herdBack(); return; }
    const d = el.dataset, spot = d.spot;
    if (d.play) h.opts.go(d.play);
    else if (el.classList.contains('peep')) hide(el);
    else if (d.none) big.invite(d.none, el);
    else if (d.all) big.rack(d.all);
    else if (d.in) { if (d.in === 'flowers') big.creature(el, +d.n); else big.look(d.in, +d.n, el); } else if (d.tap) TAPS[d.tap](el);
    else if (d.bar) big.inBar(d.bar);
    else if (spot === 'fridge') { el.classList.add('open'); kitchen.fridge(); } else if (spot && !inSpot(spot).length) { big.invite(spot, el); if (spot === 'trunk' || spot === 'hats') { el.classList.add('open'); after(1400, () => el.classList.remove('open')); W.bits(el, ['🦋', '💨'], 3, { up: true }); } } else if (spot === 'jukebox') { if (h.playing) big.stop(); else big.rack(spot, T.songs); } else if (spot === 'trunk') big.pups(); else if (spot === 'hats') { el.classList.add('open'); big.rack(spot, T.hats); big.tag(el.querySelector('.wd-r'), 'hat'); }
  }

  // ---------- Her monsters look in at the windows, and move about in the garden ----------
  function peep() {
    const win = h.root.querySelector(`[data-room="${h.at}"] .peep`), all = inSpot('garden');
    if (!win || !all.length || win.classList.contains('up') || folk.guest()) return;
    const own = h, a = pick(all);
    bring(a.b.files).then(() => { if (h !== own) return; win.innerHTML = art(a); win.guest = a; win.classList.add('up'); after(3000, () => win.classList.remove('up')); }).catch(() => {});
  }
  // Touched, it hides, runs round to the door, and comes in
  function hide(el) { M.sounds.giggle(); W.bits(el, ['😜', '👋', '✨'], 6, { up: true }); W.make('hop', el.firstElementChild, true).then(() => el.classList.remove('up')); after(900, () => folk.visit(el.guest)); }
  function stir() { if (R.rooms[h.at].id === 'garden' && !M.calm) { const a = pick(folk.all().filter((q) => q.home && !q.held).concat(null)); if (a) folk.trick(a); } }

  // ---------- What the parts share ----------
  // What the twins say, also in letters: for a phone with no sound
  function say(line) {
    h.stage.querySelectorAll('.h-say').forEach((x) => x.remove());
    const b = document.createElement('p');
    b.className = 'h-say kit-bubble'; b.textContent = t(line);
    h.stage.append(b);
    after(4200, () => b.remove());
    k.say(line);
  }
  // Something is big: the room behind goes soft and still
  function still(on) {
    const cls = h.look.className.match(/b-\w+/g) || [];
    h.look.hidden = !on;
    h.stage.className = h.stage.className.replace(/ ?\b(big|b-\w+)\b/g, '') + (on ? ` big ${cls[0]}` : '');
    if (document.getAnimations) document.getAnimations().forEach((a) => { const el = a.effect && a.effect.target; if (!el || !h.line.contains(el)) return; if (on && a.playState === 'running') { a.pause(); h.paused = (h.paused || []).concat(a); } });
    if (!on) { (h.paused || []).forEach((a) => { if (a.playState === 'paused') a.play(); }); h.paused = []; }
  }
  // Who is under the finger, the nearest
  function under(x, y) {
    let best = null, far = 1e9;
    folk.all().forEach((a) => { if (a.room !== h.at) return; const r = a.el.getBoundingClientRect(); if (x < r.left - 14 || x > r.right + 14 || y < r.top - 20 || y > r.bottom + 14) return; const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2); if (d < far) { far = d; best = a; } });
    return best;
  }
  const C = { M, W, R, T, k, t, esc, pick, game, bring, art, label, inSpot, ofSpot, after, again, say, over: still, under, hats, mine, keep, TAPS, walk, invite: (spot) => big.invite(spot), get h() { return h; }, get folk() { return folk; }, get big() { return big; }, get kitchen() { return kitchen; } };
  const folk = window.HouseFolk(C), big = window.HouseBig(C), kitchen = window.HouseKitchen(C);
  const muted = () => { if (h && h.playing && h.playing.run && h.playing.run.mute) h.playing.run.mute(); };

  function back() {
    if (!h) return false;
    if (h.big && !h.big.closing) { big.shut(); return true; }
    if (!h.rack.hidden) { big.unrack(); return true; }
    if (h.pups) { big.pupsAway(); return true; }
    return false;
  }
  return { get over() { return h ? +!!(h.big && !h.big.closing) + +!h.rack.hidden + +!!h.pups : 0; }, open, close, back, walk, look: (spot, n) => big.look(spot, n), get room() { return h ? R.rooms[h.at].id : ''; }, get at() { return h ? h.at : null; }, get state() { return h; }, folk, bring, read, get };
})();
