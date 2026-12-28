// "El meu poble": the town itself. It lives all the time: people walk about, any door can be opened, and the missions start here.
// What each finished mission leaves in the town stays for ever (the balloon, en Bip, the swings she chose…).
(function () {
  const M = window.Mellis, TK = window.TK, T = window.TOWN, C = window.TOWN_CORE;
  const L = (ca, es, en) => ({ ca, es, en });
  const { $ } = TK;
  const TEXT = {
    title: L('Aprenem: el meu poble', 'Aprendemos: mi pueblo', "Let's learn: my town"),
    hello: L('El teu poble! Passeja amb el dit i toca una cosa que brilli.', '¡Tu pueblo! Pasea con el dedo y toca una cosa que brille.', 'Your town! Walk about with your finger and tap something that glows.'),
  };
  const map = TK.map = window.TownMap($('map'));
  TK.wire();
  const ORDER = [1, 2, 3, 4, 5, 6, 7].filter((i) => TK.LESSONS[i]);

  // ---------- at home ----------
  let things = [], at = null; // at: the mission the camera is at
  const today = () => { const best = TK.best(); return ORDER.find((i) => !best[i]) || ORDER.slice().sort((a, b) => (best[a] - best[b]))[0]; };
  function home() {
    TK.stop();
    TK.mode = 'home';
    $('app').dataset.at = 'home';
    $('bar').hidden = true; $('win').hidden = true;
    map.clear(); map.tiltTo(0, 0); map.host.style.setProperty('--hour', 0); map.host.dataset.hour = 0;
    M.busy(false);
    leftBehind();
    things.forEach((t) => t.el.remove());
    const next = today();
    things = window.TOWN_HOME.set(map, TK.best(), next, ORDER);
    TK.crowd(6, ['old']);
    workers();
    hello();
    const t = things.find((x) => x.id === next);
    map.look(t.x, t.y, { ms: 0, rest: null });
    window.scrollTo(0, 0);
  }
  function hello() {
    at = null;
    TK.ask(TEXT.hello, { face: 'townhall', quiet: true });
    TK.go(null);
    TK.tray(quick, (t) => t.querySelectorAll('.mission').forEach((b) => b.addEventListener('click', () => { M.sounds.pop(); goTo(+b.dataset.id); })));
    touch();
  }
  // a row of little signs for who knows where she is going: the camera takes her there
  function quick() {
    const best = TK.best(), next = today();
    return `<div class="quick">${ORDER.map((i) => { const l = TK.LESSONS[i], b = best[i]; return `<button class="mission${i === next ? ' next' : ''}${i === at ? ' on' : ''}" data-id="${i}" aria-label="${M.t(l.name)}">${l.icon}${b ? `<em>${l.free ? '✨' : b === 3 ? '🥇' : '⭐'.repeat(b)}</em>` : ''}</button>`; }).join('')}</div>`;
  }
  function goTo(id) {
    const t = things.find((x) => x.id === id);
    at = id; map.name(null); map.flag(null, 'hot');
    map.look(t.x, t.y, { rest: null, up: Math.max(34, t.h * .64) });
    t.el.classList.remove('hey'); void t.el.offsetWidth; t.el.classList.add('hey');
    TK.ask(TK.LESSONS[id].name, { face: `<span class="ask-icon">${TK.LESSONS[id].icon}</span>` });
    TK.go(() => TK.begin(id));
    TK.drawTray();
  }
  // what her missions have left
  function leftBehind() { const best = TK.best(); ORDER.forEach((i) => { if (best[i] && TK.LESSONS[i].leaves) TK.LESSONS[i].leaves(map); }); }
  // each worker she knows stands at their door
  function workers() {
    const jobs = TK.learned().jobs;
    T.PLACES.forEach((p) => { if (jobs[p.id] && p.id !== 'townhall') { const q = map.at(C.door(p.id)); map.walker({ x: q.x + 30, y: q.y - 8, who: p.id }); } });
  }
  function touch() {
    TK.touch = {
      tap(id, n, q) {
        const b = map.host.getBoundingClientRect(), on = (e) => { const z = e.getBoundingClientRect(); return q.x + b.left >= z.left - 6 && q.x + b.left <= z.right + 6 && q.y + b.top >= z.top - 6 && q.y + b.top <= z.bottom + 6; };
        const t = things.find((x) => on(x.el.querySelector('.mb'))) || things.find((x) => on(x.el.querySelector('.pr-front')));
        if (t) { M.sounds.pop(); TK.begin(t.id); return; }
        map.flag(null, 'hot');
        if (!id) { map.name(null); return; }
        if (!TK.place(id)) { M.sounds.pop(); TK.say(TK.placeName(id)); map.name(id, TK.placeName(id)); TK.after(1500, () => map.name(null)); return; }
        map.name(null); TK.touch = null;
        enter(id);
      },
    };
  }
  async function enter(id) {
    const p = TK.place(id);
    TK.tray(''); TK.go(null);
    await TK.visit(id);
    TK.ask(p.fact, { face: id });
    const out = () => { TK.onClose = TK.onRoom = null; TK.go(null); M.hush(); M.sounds.pop(); TK.closeInside(); map.zoomTo(null); hello(); };
    TK.onClose = out;
    TK.go(out, { label: '🏘️', call: false });
    // tap the worker: what they do, then what the place is for
    let k = 0;
    TK.onRoom = (e) => { if (!e.target.closest('svg.room') || TK.doIt(id, e)) return; M.sounds.pop(); k++; TK.ask(() => (k % 2 ? TK.line.does(p) : M.t(p.fact)), { face: id }); };
  }

  // ---------- wiring ----------
  M.mountControls($('controls'));
  M.world.shadow($('for-prize'), 'town');
  M.onLang(() => { $('title').textContent = M.t(TEXT.title); document.title = M.t(TEXT.title) + ' · Laboratorio Mellis'; TK.renderText(); });
  $('title').textContent = M.t(TEXT.title); document.title = M.t(TEXT.title) + ' · Laboratorio Mellis';
  $('back').addEventListener('click', () => { M.sounds.pop(); home(); });
  $('to-town').addEventListener('click', () => { M.sounds.pop(); home(); });
  $('again').addEventListener('click', () => { M.sounds.pop(); TK.begin(TK.lastId, true); });
  // the game's keys for the tests and for looking at one thing: ?mission=3 opens it at once; ?go=1 starts the first round
  const ask = /[?&]mission=(\d)/.exec(location.search || '');
  if (TK.firstVisit) TK.begin('first');
  else { home(); if (ask && TK.LESSONS[ask[1]]) TK.begin(+ask[1]); }

  // Every line this page builds from its cards, in M.lang, so each can be recorded (speech/phrases.mjs). A new way to build one goes here too.
  window.MELLIS_LINES = () => {
    const t = (x) => M.t(x);
    return [
      ...T.PLACES.flatMap((p) => [t(p.fact), t(p.name), TK.line.whereWork(p), TK.line.does(p)]),
      ...T.NEEDS.map((n) => t(n.t)),
      ...Object.values(T.SPOTS).flatMap((x) => Object.values(x).map(t)),
      ...T.ORDERS.flatMap((o) => o.items.map((x) => t(x[1]))),
      ...T.ASK.map(t),
      ...Object.values(T.BINS).map(t), ...T.WASTE.map((x) => t(x.t)),
      ...Object.values(T.RS).map((x) => t(x.t)), ...T.CASES.map((x) => t(x.t)),
    ];
  };
  window.__town = { TK, map, home };
})();
