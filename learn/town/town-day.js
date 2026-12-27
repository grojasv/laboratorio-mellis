// "El meu poble", missions 1 and 2: she runs the town for a day. Somebody waits in the street with something they need (or with a job
// to go to); she takes them along the streets with her finger, to the door she thinks is right, and the door opens.
(function () {
  const TK = window.TK, M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART, T = window.TOWN;
  const L = (ca, es, en) => ({ ca, es, en });
  const { sfx, on, wait, $ } = TK;
  const X = {
    look: L('Bon dia! Avui el poble el dus tu. Entra a tres llocs.', '¡Buenos días! Hoy el pueblo lo llevas tú. Entra en tres sitios.', 'Good morning! Today you run the town. Go into three places.'),
    ready: L('Ara ve gent que necessita ajuda!', '¡Ahora viene gente que necesita ayuda!', 'Here come some people who need help!'),
    how: L('Escolta què necessita i duu-la fins a la porta on l\'ajudaran.', 'Escucha qué necesita y llévala a la puerta donde la ayudarán.', 'Listen to what they need and lead them to the door where they\'ll get help.'),
    firstLead: L('Duu-me a la porta amb el dit!', '¡Llévame a la puerta con el dedo!', 'Take me to the door with your finger!'),
    asleep: L('Encara és prest i tot està tancat. Duu cada persona a la seva feina!', 'Todavía es temprano y todo está cerrado. ¡Lleva a cada persona a su trabajo!', "It's still early and everything is closed. Take each person to their job!"),
    lost: L('Hi ha coses perdudes pel carrer!', '¡Hay cosas perdidas por la calle!', 'There are lost things in the street!'),
    whose: L('Algú ha perdut això! A quina porta ho duim?', '¡Alguien ha perdido esto! ¿A qué puerta lo llevamos?', 'Somebody has lost this! Which door shall we take it to?'),
    thanks: L('Moltes gràcies! Sense això no puc fer feina.', '¡Muchas gracias! Sin esto no puedo trabajar.', "Thank you so much! I can't work without this."),
    awake: L('Tothom fa la seva feina i el poble funciona!', '¡Todo el mundo hace su trabajo y el pueblo funciona!', 'Everybody does their job and the town works!'),
  };
  // sentences made with a card's words: MELLIS_LINES (town.js) lists every one of them
  const BUILT = {
    whereWork: { ca: (j) => `${TK.cap(j)}! On treballa?`, es: (j) => `¡${TK.cap(j)}! ¿Dónde trabaja?`, en: (j) => `${TK.cap(j)}! Where do they work?` },
    does: { ca: (j, d) => `${TK.cap(j)} ${d}.`, es: (j, d) => `${TK.cap(j)} ${d}.`, en: (j, d) => `${TK.cap(j)} ${d}.` },
  };
  const line = {
    whereWork: (p) => BUILT.whereWork[M.lang](M.t(p.job.the)),
    does: (p) => BUILT.does[M.lang](M.t(p.job.the), M.t(p.job.does)),
  };
  TK.line = line;

  // ---------- people about ----------
  // neighbours stroll by; whoever is led past them is greeted
  function crowd(n, not) {
    const mine = TK.run, on2 = () => mine === TK.run, map = TK.map;
    return M.shuffle(['kid', 'kid2', 'kid3', 'man', 'man2', 'woman', 'woman2', 'old', 'oldman'].filter((x) => !(not || []).includes(x))).slice(0, n).map((who, i) => {
      const w = map.walker({ node: M.pick(C.NODES), who, speed: 34 + i * 4 });
      const stroll = () => {
        if (!on2() || !w.el.isConnected) return;
        if (document.hidden || M.calm) { setTimeout(stroll, 2500); return; }
        const near = C.NODES.filter((x) => x !== w.node && C.way(w.node, x).length <= 5);
        w.goTo(M.pick(near)).then((there) => { if (there && on2()) setTimeout(stroll, 700 + Math.random() * 2600); });
      };
      setTimeout(stroll, 300 + i * 500);
      return w;
    });
  }
  TK.crowd = crowd;
  function greets(w, all) {
    const done = new Set();
    w.onStep = () => { for (const o of all) if (!done.has(o) && o.el.isConnected && Math.hypot(o.x - w.x, o.y - w.y) < 34) { done.add(o); o.act('hi', 1100); w.act('hi', 900); o.face(w.x > o.x ? 1 : -1); o.pop('👋', 1100).classList.add('small'); TK.note(700 + done.size * 90, 0, .12); TK.note(930 + done.size * 90, .1, .16); } };
  }

  // ---------- leading somebody by the hand ----------
  // resolves the building she chose, once they are at its door. The finger on them, and they follow it along the streets, the camera with
  // them; let go at a door and they knock. A tap on a house (or on a street) sends them there just the same.
  // any: every block is an answer (the square and the homes too) · low: only down in the street, never from the balloon
  function lead(w, o = {}) {
    const map = TK.map;
    TK.waiting = w; map.stay(w);
    return on(new Promise((ok) => {
      let gone = false, steps = 0, finger = null, timer = 0, tries = 0;
      const fast = M.calm && TK.firstVisit;
      const since = o.immediate || fast ? 0 : performance.now(), high = () => o.low && (map.tilt > .02 || TK.flying), able = () => !gone && TK.free();
      const hot = (id) => { map.flag(id, 'hot'); map.name(id, id ? placeName(id) : ''); };
      const place = (id) => id && (o.any || !(id === 'square' || /^home/.test(id))); // somebody works there: it can be an answer
      const over = (n, q) => { const id = C.placeAt(n); if (!id) return null; const a = map.screen(map.at(n).x, map.at(n).y); return Math.abs(q.x - a.x) < 34 * map.u && q.y - a.y < 26 * map.u && q.y - a.y > -72 * map.u ? id : null; }; // the finger is on its door
      const walk = () => {
        if (!finger || !able()) return;
        const n = map.nearest(finger.x, finger.y);
        if (n && n !== w.aim) { w.aim = n; w.goTo(n, 225); if (steps++ % 2 === 0) sfx.step(); }
        hot(over(w.aim, finger));
      };
      // at a door: they knock, and it opens. A finger on the town before that, and nothing has been said
      async function knock(id) {
        const my = ++tries;
        hot(id);
        const there = await w.goTo(C.door(id), fast ? 900 : Math.max(240, Math.min(430, w.pathLen ? w.pathLen / 2.600 : 300)));
        if (!there || my !== tries || gone) return;
        map.flag(id, 'knock'); [0, .16, .32].forEach((t) => TK.noise(.06, { t, f: 420, v: .2, kind: 'lowpass' }));
        await new Promise((r2) => setTimeout(r2, fast ? 100 : 620));
        map.flag(null, 'knock');
        if (my !== tries || !able()) return;
        gone = true; clearInterval(timer); TK.touch = null; TK.waiting = null; ok(id);
      }
      TK.touch = {
        down() { tries++; map.flag(null, 'knock'); if (o.onFirst) o.onFirst(); },
        grab(q) {
          if (!able() || high()) return false;
          const a = map.screen(w.x, w.y - 22);
          if (Math.abs(q.x - a.x) > Math.max(46, 24 * map.u) || Math.abs(q.y - a.y) > Math.max(62, 36 * map.u)) return false;
          w.act('hi', 500); return true;
        },
        move(q) { if (!able()) return; if (!finger) { map.follow(w); timer = setInterval(walk, 90); w.aim = null; } finger = q; walk(); },
        up(q) {
          clearInterval(timer); finger = null;
          if (!able()) return;
          const id = q && over(w.aim, q);
          if (id && place(id)) knock(id); else setTimeout(() => { if (able() && !finger) hot(null); }, 500);
        },
        tap(id, n) {
          if (!TK.free() || gone) return;
          if (high()) { const b = TK.$('fly'); if (b) { b.classList.remove('look'); void b.offsetWidth; b.classList.add('look'); } return; }
          if (performance.now() - since < 450) return; // the tap that closed the last scene is not an answer to this one
          map.follow(w); w.aim = null;
          if (place(id)) { w.pathLen = C.way(w.node, C.door(id)).length * 72; knock(id); return; }
          hot(null); w.goTo(id ? C.door(id) : n, 260); // nobody works there: it is only a place to pass by
        },
      };
      TK.leading = { stop() { clearInterval(timer); } };
    }));
  }
  const HOME = L('Una casa', 'Una casa', 'A home'), SQUARE = L('La plaça', 'La plaza', 'The square');
  const placeName = (id) => M.t(id === 'square' ? SQUARE : /^home/.test(id) ? HOME : TK.place(id).name);
  TK.placeName = placeName;

  async function goIn(w, id) { // through the door
    const q = TK.map.at(C.door(id));
    await on(w.moveTo(q.x, q.y - 14, 260));
    w.el.classList.add('in');
    sfx.door();
  }
  async function comeOut(w, id) { const q = TK.map.at(C.door(id)); w.el.classList.remove('in'); await on(w.moveTo(q.x, q.y, 260)); w.jump(C.door(id)); }

  // not here: the one who works there comes out and says so, each in their own way, with what they have in their hands
  const NO_WAY = { school: 'nono', health: 'shrug', townhall: 'think', bakery: 'shrug', market: 'look2', pharmacy: 'nono', library: 'think', park: 'shrug', fire: 'look2', police: 'nono', post: 'think', station: 'shrug' };
  function sorry(w, id, sad) {
    const map = TK.map, q = map.at(C.door(id)), p = TK.place(id);
    const boss = map.walker({ x: q.x, y: q.y - 15, who: id });
    w.moveTo(q.x - 27, q.y + 6, 220).then(() => w.face(1));
    boss.moveTo(q.x + 17, q.y, 260).then(() => { boss.face(-1); boss.act(NO_WAY[id], 1900); boss.pop(p.job.tool.e, 1700).classList.add('small'); });
    [392, 330].forEach((f, i) => TK.note(f, .25 + i * .2, .2, { type: 'sine' }));
    w.mood('sad'); w.pop(sad || '❓', 2100);
    return () => { boss.moveTo(q.x, q.y - 14, 240).then(() => boss.remove()); w.mood(''); w.jump(C.door(id)); };
  }

  function hour(i, n) { TK.map.host.style.setProperty('--hour', (i / n).toFixed(2)); TK.map.host.dataset.hour = Math.floor(i / n * 4); }

  // take someone to the right door: → true if she did, false if it had to be shown
  async function errand(w, right, key, sad, o = {}) {
    const map = TK.map;
    let first = true;
    for (;;) {
      const id = await lead(w, first ? o : {});
      first = false;
      map.name(null); map.flag(null, 'hot');
      if (id === right) return true;
      const back = sorry(w, id, sad);
      const { reveal } = await TK.wrong(key, map.blds[id]);
      back();
      if (reveal) {
        map.flag(right, 'good'); map.name(right, placeName(right)); map.follow(w);
        await on(w.goTo(C.door(right), 300));
        return false;
      }
    }
  }
  const TRUCK = `<svg class="who truck" viewBox="-2 -6 62 34" aria-hidden="true"><g stroke="${A.INK}" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path d="M1 3h38v19H1z" fill="#d62839"/><path d="M39 6h10l8 9v7H39z" fill="#d62839"/><path d="M42 9h6l5 6H42z" fill="#bfe6f7"/><path d="M3-1h34v4H3zM10-1v4M18-1v4M26-1v4" fill="#fff"/><rect class="blue" x="42" y="1" width="6" height="4" rx="1.500" fill="#5ad1ff"/><rect x="7" y="9" width="9" height="9" fill="#cfd8e6"/><circle cx="12" cy="23" r="4.500" fill="${A.INK}"/><circle cx="46" cy="23" r="4.500" fill="${A.INK}"/></g></svg>`;
  // the firefighters really go: along the streets to a house (or to the tree in the park), and she goes with them
  async function rush(need) {
    const map = TK.map, cat = need.e === '🐈', to = cat ? 'park' : 'home';
    const w = map.walker({ node: C.door('fire'), html: TRUCK, top: '', cls: 'big', speed: 330 });
    map.flag(to, 'rush');
    const a = map.at(C.door(to)), cry = map.pin(cat ? map.spot('park', 10, -38) : { x: a.x + 20, y: a.y - 62 }, need.e, 'cry');
    map.host.classList.add('alarm');
    const fast = M.calm && TK.firstVisit;
    map.follow(w); sfx.siren(); TK.after(1300, () => sfx.siren());
    await on(w.goTo(C.door(to), fast ? 900 : 260));
    map.host.classList.remove('alarm');
    w.pop('💦', 1500); sfx.splash();
    await wait(fast ? 150 : 1000);
    cry.textContent = cat ? '😺' : '👏'; map.flag(null, 'rush'); sfx.good();
    await wait(fast ? 150 : 1100);
    cry.remove();
    w.goTo(C.door('fire'), 330).then(() => w.remove()); map.follow(null);
  }
  function fireworks(n = 9) {
    const box = document.createElement('div'); box.className = 'works'; TK.$('stage').appendChild(box);
    for (let i = 0; i < n; i++) TK.after(i * 420, () => {
      const f = document.createElement('i'); f.style.left = 12 + Math.random() * 76 + '%'; f.style.top = 9 + Math.random() * 30 + '%'; f.style.color = M.pick(['#ffd23f', '#ff6fb5', '#5dffb0', '#8ecaff', '#ff9f1c']);
      f.innerHTML = '<b></b>'.repeat(12); f.querySelectorAll('b').forEach((b, k) => b.style.setProperty('--a', k * 30 + 'deg')); box.appendChild(f); sfx.boom();
    });
    setTimeout(() => box.remove(), n * 420 + 1800);
  }
  TK.fireworks = fireworks;

  async function lookAround(n) {
    const map = TK.map, seen = new Set();
    TK.ask(X.look, { face: 'townhall' });
    TK.dots(0, n);
    const known = TK.learned().places, left = () => map.flag(T.PLACES.map((p) => p.id).filter((x) => !known[x] && !seen.has(x)), 'want');
    left();
    const b = map.host.getBoundingClientRect(), g = map.pad, y = b.top + (g.top + map.host.clientHeight - g.bottom) / 2, x = b.left + (map.host.clientWidth - g.right) / 2;
    TK.after(1500, () => { if (!seen.size && $('inside').hidden) TK.finger(x + 90, y, x - 90, y, { times: 2 }); });
    while (seen.size < n) {
      const id = await on(new Promise((ok) => { TK.touch = { tap(z) { if (!z) return; if (!TK.place(z)) { M.sounds.pop(); TK.say(placeName(z)); map.name(z, placeName(z)); return; } TK.touch = null; map.name(z, placeName(z)); ok(z); } }; }));
      map.flag(null, 'want'); await wait(350); map.name(null);
      await TK.within(id, () => M.t(TK.place(id).fact));
      await TK.leave();
      seen.add(id); TK.dots(seen.size, n);
      if (seen.size < n) { left(); TK.ask(X.look, { face: 'townhall', quiet: true }); }
    }
    map.flag(null, 'want');
  }

  // ---------- 1. Un dia al poble ----------
  TK.lesson(1, {
    icon: '🌞', name: L('Un dia al poble', 'Un día en el pueblo', 'A day in town'),
    async start(again) {
      const map = TK.map, N = 8;
      this.now = null;
      hour(0, N);
      { const q = map.spot('townhall', 52, 62); map.look(q.x, q.y, { ms: 0, rest: null }); }
      const folk = crowd(4);
      if (!again && !TK.best()[1]) { await lookAround(3); await TK.tell(X.ready, { face: 'townhall' }); }
      const day = this.day = C.dayDeal(N, TK.weak()), got = [];
      let last = null;
      for (let i = 0; i < N; i++) {
        const need = day[i], right = need.place;
        this.now = { need, right, i };
        TK.dots(i, N); hour(i, N);
        const node = C.waitAt(right, last); last = C.door(right);
        folk.filter((x) => x.who === need.who).forEach((x) => x.remove());
        const w = map.walker({ node, who: need.who, cls: 'me' });
        greets(w, folk);
        w.el.classList.add('drop');
        w.pop(need.e, 0).classList.add('need');
        map.look(w.x, w.y, { rest: w });
        if (right === 'fire') { map.host.classList.add('alarm'); sfx.siren(); TK.after(1400, () => map.host.classList.remove('alarm')); }
        TK.ask(need.t, { face: need.who });
        TK.hint(() => { TK.ask(X.how, { face: 'townhall' }); showHow(w, right); TK.after(5200, () => TK.ask(need.t, { face: need.who, quiet: true })); });
        if (!i && !again && !TK.best()[1]) TK.after(2600, () => { if (TK.waiting === w && !w.path.length) showHow(w, right); });
        const ok = await errand(w, right, 'n' + i);
        TK.hint(null);
        w.el.querySelectorAll('.need').forEach((x) => x.remove());
        w.el.classList.remove('me');
        if (ok) { sfx.good(); got.push(right); }
        TK.missed(right, !ok);
        await goIn(w, right);
        map.flag(null, 'good'); map.name(null);
        await TK.within(right, () => M.t(TK.place(right).fact));
        await TK.leave();
        if (right === 'fire') await rush(need);
        else { await comeOut(w, right); w.act('joy', 900); sfx.step(); await wait(500); w.goTo(C.door('square'), 90).then(() => w.remove()); }
        if (right === 'fire') w.remove();
      }
      this.now = null;
      TK.dots(N, N); TK.keep({ places: got });
      await TK.party(day.map((x) => x.who).filter((x, i, a) => a.indexOf(x) === i));
      TK.finish({ small: true });
    },
    stop() { if (TK.endParty) TK.endParty(); TK.endParty = null; TK.map.host.classList.remove('alarm'); hour(0, 1); },
  });
  // the finger takes somebody down the street, not to the answer
  function showHow(w, right) {
    const map = TK.map, b = map.host.getBoundingClientRect(), q = map.screen(w.x, w.y);
    const other = C.near(w.node).filter((n) => C.placeAt(n) !== right && map.seen(map.at(n).x, map.at(n).y))[0] || C.near(w.node)[0], to = map.at(other), z = map.screen(to.x, to.y);
    TK.finger(b.left + q.x - 12, b.top + q.y - 34, b.left + z.x - 12, b.top + z.y - 14);
  }

  // ---------- 2. Els oficis ----------
  const parcel = (e) => `<span class="lostbox">${e}</span>`;
  TK.lesson(2, {
    icon: '👩‍🚒', name: L('Els oficis', 'Los oficios', 'Jobs'),
    async start() {
      const map = TK.map, N = 6, K = 4;
      const deal = this.deal = C.jobsDeal(N, K, TK.weak()), got = [];
      this.now = null;
      map.flag(T.PLACES.map((p) => p.id), 'shut');
      map.host.classList.add('dusk');
      { const q = map.spot('townhall', 52, 62); map.look(q.x, q.y, { ms: 0, rest: null }); }
      const folk = crowd(3, ['kid', 'kid2', 'kid3']);
      await TK.tell(X.asleep, { face: 'townhall' });
      let last = null;
      for (let i = 0; i < N; i++) {
        const p = TK.place(deal.who[i]);
        this.now = { right: p.id, i };
        TK.dots(i, N + K);
        const w = map.walker({ node: C.waitAt(p.id, last), who: p.id, cls: 'me' }); last = C.door(p.id);
        w.el.classList.add('drop'); greets(w, folk); map.look(w.x, w.y, { rest: w });
        TK.ask(() => line.whereWork(p), { face: p.id });
        TK.hint(() => showHow(w, p.id));
        const ok = await errand(w, p.id, 'j' + i, '🔒');
        TK.hint(null); w.el.classList.remove('me');
        if (ok) { sfx.good(); got.push(p.id); }
        TK.missed(p.id, !ok);
        await goIn(w, p.id);
        map.blds[p.id].classList.remove('shut'); map.flag(null, 'good'); map.name(null); sfx.magic();
        await wait(500);
        await TK.within(p.id, () => line.does(p));
        await TK.leave();
        w.remove();
        if (i === N - 2) map.host.classList.remove('dusk');
      }
      map.flag(null, 'shut'); map.host.classList.remove('dusk'); sfx.magic();
      await TK.tell(X.lost, { face: 'townhall' });
      for (let i = 0; i < K; i++) {
        const p = TK.place(deal.tools[i]);
        this.now = { right: p.id, i: N + i };
        TK.dots(N + i, N + K);
        const w = map.walker({ node: C.waitAt(p.id, last), html: parcel(p.job.tool.e), top: parcel(p.job.tool.e), cls: 'me item' }); last = C.door(p.id);
        w.icon = `<b>${p.job.tool.e}</b>`; w.el.classList.add('drop'); map.look(w.x, w.y, { rest: w });
        TK.ask(X.whose, { face: '<span class="lostbox">' + p.job.tool.e + '</span>' });
        TK.hint(() => { showHow(w, p.id); });
        const ok = await errand(w, p.id, 't' + i, '🙅');
        TK.hint(null);
        if (ok) { sfx.good(); got.push(p.id); }
        TK.missed(p.id, !ok);
        w.remove(); map.flag(null, 'good'); map.name(null);
        const boss = map.walker({ node: C.door(p.id), who: p.id, cls: 'me' }); boss.mood('joy'); boss.pop(p.job.tool.e, 0); sfx.door();
        await TK.tell(X.thanks, { face: p.id });
        boss.remove();
      }
      this.now = null;
      TK.dots(N + K, N + K); TK.keep({ jobs: got });
      // the town at work: everybody at their door, and she flies past them all down the streets
      T.PLACES.forEach((p) => { const w = map.walker({ node: C.door(p.id), who: p.id }); w.mood('joy'); });
      map.host.classList.add('train-go'); sfx.train();
      TK.ask(X.awake, { face: 'townhall' });
      const bird = map.walker({ node: C.door('station'), html: '<i></i>', top: '<i></i>', cls: 'ghosty' });
      map.follow(bird); TK.after(2300, () => sfx.siren()); TK.after(3600, () => sfx.party());
      await on(bird.along(['5,0', '6,0', '6,2', '1,2', '0,2', '0,4', '5,4', '6,4', '6,6', '1,6', '0,6', '0,8', '3,8'], 330));
      fireworks(5); await wait(2200);
      TK.finish();
    },
    stop() { TK.map.host.classList.remove('train-go', 'dusk'); },
  });
  // ---------- First visit (?go=1): three neighbours who need her, a fire call, and the lights of her own square ----------
  let lastFirst = null;
  TK.lesson('first', {
    icon: '🌞', name: L('Un dia al poble', 'Un día en el pueblo', 'A day in town'),
    async start(again) {
      const map = TK.map, N = 3;
      this.now = null;
      hour(0, N);
      const day = this.day = C.firstDeal(lastFirst);
      lastFirst = day;
      const folk = crowd(4, day.map((x) => x.who));
      let guided = !again;
      for (let i = 0; i < N; i++) {
        const need = day[i], right = need.place;
        this.now = { need, right, i };
        TK.dots(i, N); hour(i, N);
        const w = map.walker({ node: need.at, who: need.who, cls: 'me' });
        greets(w, folk);
        w.el.classList.add('drop');
        w.pop(need.e, 0).classList.add('need');
        TK.ask(() => M.t(need.t) + (!i && !again ? ' ' + M.t(X.firstLead) : ''), { face: need.who });
        TK.hint(null);
        TK.pads();
        const frameFirst = () => { const d = map.at(C.door(right)); return map.look((w.x + d.x) / 2, (w.y + d.y) / 2, { ms: 0, rest: w }); };
        if (!i) await on(frameFirst());
        else map.look(w.x, w.y, { rest: w });
        if (right === 'fire') { map.host.classList.add('alarm'); sfx.siren(); TK.after(1400, () => map.host.classList.remove('alarm')); }
        const showGuide = () => {
          const b = map.host.getBoundingClientRect(), a = map.screen(w.x, w.y - 18), z = map.screen(map.at(C.door(right)).x, map.at(C.door(right)).y - 26);
          return TK.finger(b.left + a.x - 14, b.top + a.y - 10, b.left + z.x - 14, b.top + z.y - 10, { times: Infinity, ms: 1600 });
        };
        let fg = guided ? showGuide() : null, lastPad = TK.measure().bottom;
        TK.onPads = (v) => { if (fg && Math.abs(v.bottom - lastPad) > 2) { lastPad = v.bottom; frameFirst(); fg = showGuide(); } };
        const stopGuide = () => { TK.onPads = null; if (fg) { fg.stop(); fg = null; } guided = false; };
        const ok = await errand(w, right, 'f' + i, null, { onFirst: stopGuide, immediate: !i });
        stopGuide();
        w.el.querySelectorAll('.need').forEach((x) => x.remove());
        w.el.classList.remove('me');
        if (ok) sfx.good();
        await goIn(w, right);
        map.flag(null, 'good'); map.name(null);
        await TK.within(right, () => M.t(TK.place(right).fact));
        await TK.leave();
        if (right === 'fire') { await rush(need); w.remove(); }
        else { await comeOut(w, right); w.act('joy', 900); sfx.step(); await wait(M.calm ? 80 : 450); w.goTo(C.door('square'), 90).then(() => w.remove()); }
      }
      this.now = null;
      TK.dots(N, N); TK.keep();
      const guests = [...day.map((x) => x.who), ...day.map((x) => x.place)].filter((x, i, a) => a.indexOf(x) === i);
      await TK.party(guests, { short: true });
      TK.finish({ small: true });
    },
    stop() { if (TK.endParty) TK.endParty(); TK.endParty = null; TK.map.host.classList.remove('alarm'); hour(0, 1); },
  });

  TK.townRush = rush; TK.lead = lead; TK.X1 = X;
})();
