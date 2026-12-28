// El cos humà: the map of na Bruna (eight places inside her), and what a finished mission leaves on her for good.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY;
  const STICKERS_KEY = 'mellis.body.stickers'; // { itemId: 1 }: the things that fly out when the giant of the island sneezes
  const LESSONS_KEY = 'mellis.body.lessons';   // { placeId: best stars }; 1 to 4 were the four lessons of before, and count
  const OLD_KEY = 'mellis.body.old';
  const TEXT = U.UI;
  const $ = (id) => document.getElementById(id);
  const load = (k) => M.store.get(k, {});
  // What she had before the island, kept the first time this page opens: `before` in games.js brings it over once
  if (!M.store.get(OLD_KEY, null)) M.store.set(OLD_KEY, { stickers: load(STICKERS_KEY), lessons: load(LESSONS_KEY) });
  const say = (t) => M.speak(M.spoken(M.t(t)), M.lang);
  const param = (k) => (new RegExp(`[?&]${k}=(\\w+)`).exec(location.search) || [])[1], firstVisit = param('go') === '1'; // the round that teaches (place-senses.js)

  // ---------- The map ----------
  // Where each place is on her (in the puppet's units), what shines there, and where the Bubble waits
  const SPOT = { 1: [0, -146], 2: [44, -20], 3: [0, -72], 4: [0, -20], 5: [0, -8], 6: [-46, -30], 7: [30, -196], 8: [0, -50] };
  let map = null;
  // The picture of each porthole, drawn, never an emoji
  const ICON = {
    1: () => A.emo('👀', 0, 0, 66), 2: () => `<g transform="rotate(40)">${A.long(-34, 34, 8)}</g>`, 3: () => A.heart(0, 3, 1.35), 4: () => A.stomach(0, 2, 1.15),
    5: () => A.emo('🍽️', 0, 0, 68), 6: () => A.emo('🩹', 0, 0, 72), 7: () => A.emo('🌙', 0, 0, 62), 8: () => `<circle r="36" fill="#ffd23f" stroke="${A.INK}" stroke-width="5"/>${A.face('laugh', 0, 0, 1)}`,
  };
  const icon = (id) => `<svg viewBox="-46 -46 92 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ICON[id]()}</svg>`;
  // Touching her opens the place that is there: the head, the chest, the belly, the hands, the legs
  const TOUCH = [[1, 'M-46 -112 V-206 H46 V-112 Z'], [6, 'M-74 -70 H-30 V22 H-74 Z M74 -70 H30 V22 H74 Z'], [3, 'M-34 -104 H34 V-50 H-34 Z'], [4, 'M-30 -50 H30 V8 H-30 Z'], [2, 'M-40 8 H40 V128 H-40 Z']]
    .map(([id, d]) => `<path d="${d}" fill="transparent" data-in="${id}"/>`).join('');
  function figure(done, fresh) {
    const on = (id) => `organ${done[id] ? ' lit' : ''}${fresh === id ? ' new' : ''}`;
    const organs = `
      <g class="${on(3)}">${A.lungs(0, -62, 0.92)}${A.heart(4, -64, 0.62)}</g>
      <g class="${on(4)}">${A.stomach(3, -32, 0.52)}${A.gut(0, -4, 0.6)}</g>`;
    const bones = `<g class="bones-on ${on(2)}"><g transform="translate(-14 6)"><g data-j="hip-1">${A.long(4, 50, 5)}<g transform="translate(0 52)"><g data-j="knee-1">${A.long(1, 46, 4.4)}</g></g></g></g><g transform="translate(-27 -84)"><g data-j="shoulder-1">${A.long(2, 38, 4)}<g transform="translate(0 40)"><g data-j="elbow-1">${A.long(1, 33, 3.6)}</g></g></g></g></g>`;
    const rays = (c) => [-50, -25, 25, 50].map((a) => `<path d="M0 -58 V-72" transform="rotate(${a})" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join('');
    return `<svg viewBox="-84 -250 168 388" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="${on(6)}"><path d="M-70 -20 C-80 -170 -64 -240 0 -244 C64 -240 80 -170 70 -20 C70 70 50 128 0 134 C-50 128 -70 70 -70 -20 Z" fill="#8ff0e4" fill-opacity=".3" stroke="#2ec4b6" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round" class="aura"/></g>
      ${done[1] ? `<g class="${on(1)}" transform="translate(0 -147)">${rays('#3a86ff')}</g>` : ''}
      ${A.girl({ look: 'glass', mood: 'happy', id: 'map', organs: organs + bones })}
      ${done[5] ? `<g class="${on(5)}">${A.emo('⚙️', -20, 16, 15, 'cog')}${A.emo('⚙️', 20, 16, 15, 'cog')}${A.emo('⚡', 0, 20, 14)}</g>` : ''}
      ${done[7] ? `<g class="${on(7)}">${A.emo('🌙', 50, -222, 26)}${A.emo('⭐', -54, -226, 14)}${A.emo('⭐', -66, -190, 10)}</g>` : ''}
      ${done[8] ? `<g class="${on(8)}">${A.butterfly(-58, -96, '#ffd23f', 0, 0.55)}${A.butterfly(62, -120, '#ff8fbf', 1, 0.5)}${A.butterfly(58, -44, '#7bd389', 2, 0.55)}</g>` : ''}
      ${TOUCH}
      <g id="map-bub">${A.bubble({ s: 0.52 })}</g></svg>`;
  }
  function renderMap(fresh) {
    const done = load(LESSONS_KEY), next = U.PLACES.find((p) => !done[p.id]);
    $('map-ask').textContent = M.t(next ? U.V.where : U.V.all);
    $('doors').innerHTML = U.PLACES.map((p) => `<button class="door${done[p.id] ? ' lit' : ''}${next === p ? ' next' : ''}" data-id="${p.id}" style="--c:${p.color}">
      <span class="door-e">${icon(p.id)}</span><span class="door-n">${M.t(p.name)}</span><span class="door-s${done[p.id] === 3 ? ' gold' : ''}">${done[p.id] ? (done[p.id] === 3 ? '🥇' : '⭐'.repeat(done[p.id])) : ''}</span></button>`).join('') + `<div class="map-fig" data-host>${figure(done, fresh)}</div>`;
    map = $('doors').querySelector('[data-girl]');
    $('doors').querySelectorAll('[data-girl]').forEach((g) => (next ? A.loop(g, 'breathe', 0.35) : A.loop(g, 'dance', 0.7)));
    const [x, y] = SPOT[next ? next.id : 7];
    $('map-bub').style.transform = `translate(${next && next.id > 4 ? 60 : -60}px, ${[0, -218, -60, -120, -20, -200, -90, -60, 30][next ? next.id : 5]}px)`;
    $('map-bub').dataset.x = x;
  }
  let going = false;
  $('doors').addEventListener('click', (e) => {
    const b = e.target.closest('.door, [data-in]');
    if (!b || going) return;
    going = true;
    const id = +(b.dataset.id || b.dataset.in), [x, y] = SPOT[id];
    if (map) A.mood(map, 'laugh');
    M.sounds.whoosh();
    say(U.PLACES[id - 1].name);
    $('map-bub').style.transform = `translate(${x}px, ${y}px) scale(.12)`; // she goes in
    setTimeout(() => { going = false; B.enter(id); }, M.calm ? 100 : 800);
  });

  // ---------- What a finished mission leaves ----------
  // Saved as soon as the mission is over, before its finale moves (body-stage.js)
  B.onEnd = (id, stars) => {
    B.won = M.world.win('body', stars);
    if (firstVisit) return; // her prize and nothing else: no place is done, no sticker is spent
    const best = load(LESSONS_KEY), had = !!best[id];
    best[id] = Math.max(best[id] || 0, stars);
    M.store.set(LESSONS_KEY, best);
    const got = load(STICKERS_KEY), list = U.ITEMS[U.PLACES[id - 1].stickers].filter((it) => !got[it.id]).slice(0, stars + 1);
    list.forEach((it) => { got[it.id] = 1; });
    M.store.set(STICKERS_KEY, got);
    fresh = had ? 0 : id;
  };
  // The finale stays, with the stars that have come down into it; her parcel comes up where the desk was, between two small buttons
  B.onWin = (stars) => {
    M.world.gift($('gift'), 'body');
    $('again').hidden = $('to-map').hidden = firstVisit;
    $('win').dataset.stars = stars;
    $('win').setAttribute('aria-label', `${stars} ⭐`);
    $('win').classList.remove('ready'); $('win').hidden = false; setTimeout(() => $('win').classList.add('ready'), 700);
    M.sounds.win();
    M.confetti();
  };
  let fresh = 0;
  function toMap() {
    B.leave();
    home();
    $('map').hidden = false;
    renderMap(fresh);
    if (fresh) M.sounds.match();
    const all = U.PLACES.every((p) => load(LESSONS_KEY)[p.id]);
    if (fresh && all) { A.mood(map, 'laugh'); M.confetti(); say(U.V.all); }
    fresh = 0;
    scrollTo(0, 0);
  }
  // a finger that was still tapping the finale chooses nothing
  const ready = () => $('win').classList.contains('ready');
  $('to-map').addEventListener('click', () => { if (!ready()) return; M.sounds.pop(); toMap(); });
  $('again').addEventListener('click', () => { if (!ready()) return; M.sounds.pop(); B.replay(); });

  // 🏠 leaves the unit from the map, and goes back to the map from inside
  function home() {
    const inside = !!B.current && !firstVisit;
    $('home').textContent = inside ? '⬅️' : '🏠';
    $('home').dataset.a11y = inside ? 'back' : 'home';
    $('home').setAttribute('aria-label', inside ? 'back' : 'home');
  }
  $('home').addEventListener('click', (e) => { if (B.current && !firstVisit) { e.preventDefault(); M.sounds.pop(); toMap(); } });
  const enter = B.enter;
  B.enter = (id, at) => { const p = enter(id, at); home(); return p; };

  // ---------- Words and wiring ----------
  function renderText() {
    $('title').textContent = M.t(TEXT.title);
    document.title = `${M.t(TEXT.title)} · Laboratorio Mellis`;
    [['go', 'next'], ['to-map', 'map'], ['again', 'again'], ['ex-ok', 'ok'], ['help', 'example'], ['crew', 'listen']].forEach(([id, k]) => { delete $(id).dataset.a11y; $(id).setAttribute('aria-label', M.t(TEXT[k])); });
    if (!$('map').hidden) renderMap();
  }
  $('to-map').innerHTML = `<svg viewBox="-50 -48 112 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${A.bubble()}</svg>`;
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.world.shadow($('for-prize'), 'body');
  renderText();
  // Straight to a place, to look at it: ?place=3 (from the start), &at=mission, &at=wow
  const to = +param('place');
  if (firstVisit) B.enter('first', 'mission');
  else if (to >= 1 && to <= U.PLACES.length) B.enter(to, param('at'));
  else addEventListener('pointerdown', () => { if (!Object.keys(load(LESSONS_KEY)).length && !going) say(U.V.hello); }, { once: true });

  // Every line the twins say here, in M.lang, so each can be recorded (speech/phrases.mjs)
  window.MELLIS_LINES = () => U.SPOKEN.map((t) => M.t(t));
})();
