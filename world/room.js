// A corner, open: its scene, ▶️ 📒 and the bar under it, its visitors, and what happens when she touches somebody. world.js asks for it with the
// first corner (extras), so the land starts without it.
//   WorldRoom(P) → { draw, leave, again, withdraw, openCard, room }   P: what world.js lends it; P.where and P.land are always the ones of now
//   draw(): the corner of the address · leave(): she goes · again(): the language changed: true if it is told right after the arrival, and not now
//   withdraw(): the offer of a trip ends · room: { id, def, api, inst, levels, timers, stage, busy }, or null
window.WorldRoom = (P) => {
  const M = window.Mellis, W = M.world, Life = window.WorldLife, L = (ca, es, en) => ({ ca, es, en }), $ = (id) => document.getElementById(id), corner = $('corner'), tray = $('tray'), pcard = $('pcard');
  const { esc, say, anim, script, now, tone, title, landmark, gameOf, play, show, go, shut, closeCard, fresh, brought, toLand, toClouds } = P;
  const T = {
    play: L('A jugar!', '¡A jugar!', 'Play!'),
    clouds: L('Cap als núvols!', '¡A las nubes!', 'To the clouds!'),
    prizes: L('Premis', 'Premios', 'Prizes'),
    want: L('Volem aquest!', '¡Queremos este!', 'We want this one!'),
    go: L('De visita!', '¡De visita!', 'Go visiting!'),
    home: L('Torna a casa!', '¡Vuelve a casa!', 'Come back home!'),
    whom: L('On anam de visita?', '¿Adónde vamos de visita?', 'Where shall we go visiting?'),
    hello: L('Hola! He vengut de visita!', '¡Hola! ¡He venido de visita!', 'Hello! I\'ve come to visit!'),
    next: [L('Jugau una partida i vendrà!', '¡Jugad una partida y vendrá!', 'Play a round and it\'ll come!'),
      L('Amb dues estrelles farà un truc!', '¡Con dos estrellas hará un truco!', 'With two stars it\'ll do a trick!'),
      L("Amb tres estrelles serà d'or!", '¡Con tres estrellas será de oro!', 'Three stars will turn it gold!'),
      L("És d'or! Pot anar de visita!", '¡Es de oro! ¡Puede ir de visita!', 'It\'s golden! It can go visiting!'), L("És d'or!", '¡Es de oro!', 'It\'s golden!')],
  };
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

  // ---------- A corner ----------
  let room = null; // { id, def, api, inst, levels, timers, stage }
  function leave() {
    clearBubbles();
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
  // The one big button: ▶️, and while the clouds wait to go (W.ahead) the way to them
  function big(id, line) {
    const b = $('play'), ahead = W.ahead(); b.classList.toggle('clouds', ahead);
    b.onclick = ahead ? toClouds : () => play(id);
    b.firstElementChild.textContent = ahead ? '☁️' : '▶️';
    b.querySelector('span').innerHTML = M.t(ahead ? T.clouds : line).split(' ').map((x) => `<em>${x}</em>`).join(' ');
  }
  const hand = () => $('play').insertAdjacentHTML('beforeend', '<span class="w-finger" aria-hidden="true">👆</span>');
  let relang = false;
  let draws = 0; // asked for twice while its file is on its way: only the last one stands
  async function draw() {
    const id = P.where.id, turn = ++draws;
    corner.innerHTML = `
      <div class="c-back"></div>
      <div class="c-stage" id="stage"></div>
      <div class="c-bar">
        <button class="c-tray" id="tray-btn"><i aria-hidden="true">📒</i><b id="tray-n"></b></button>
        <button class="c-trip" id="trip" hidden></button>
        <button class="c-play" id="play"><i aria-hidden="true"></i><span></span><u id="play-for"></u></button>
      </div>`;
    big(id, T.play);
    $('tray-btn').onclick = () => { if (room) Cards.openTray(); };
    let def;
    try { def = await W.enter(id); } catch (e) { console.error(e); if (P.where.id === id) $('stage').innerHTML = `<p class="c-lost">${M.t(P.T.lost)}</p>`; return; }
    if (turn !== draws || P.where.id !== id || P.where.view !== 'corner') return;
    title();
    big(id, words(def).play || T.play);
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
    if (!parcels.length && (fresh() || W.ahead()) && !relang) hand();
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
    if (W.ahead()) { if (parcels.length) { hand(); say(T.clouds); } } else if (mine && P.land.hold) placeIt(mine); else if (parcels.length && W.waiting().length) more();
    if (relang) { relang = false; show(); } // the language changed in the middle of it
  }
  // The thing she has just chosen: ✋ takes it to the land in her hand, or it waits in her bag
  function placeIt(key) {
    const b = $('trip'), t = W.things.all().find((x) => x.key === key);
    b.dataset.for = '✋';
    b.setAttribute('aria-label', M.t(P.T.place));
    b.innerHTML = `<span class="thing">${window.WorldThings.svg(t.id)}</span><i aria-hidden="true">✋</i>`;
    b.onclick = () => P.place(key);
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
      go(gameId) { if (gameOf(gameId || r.id)) play(gameId || r.id); },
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
    $('play-for').innerHTML = t && !W.ahead() ? W.pic(room.id, t.id, Math.min(t.level, room.levels[t.id] || 0)) : '';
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
  const others = () => (W.whole() ? W.joined().filter((g) => g.id !== room.id) : []);   // nobody goes visiting while there are clouds
  function bringHome(from, id) {
    W.visit(from, id, null);
    W.note(400, 0, 0.4, 'sine', 0.12, 1000);
    if (from !== room.id) { const r = room, el = r.stage.querySelector(`.w-guest[data-prize="${id}"][data-from="${from}"]`); if (el) anim(el, [{ transform: 'translate(-50%, -100%)' }, { transform: 'translate(-50%, -100%) translateY(-90vh) rotate(16deg)' }], 600, { easing: 'ease-in' }).then(() => { if (!r.dead) guestsIn(r); }); }
    refresh();
    const mine = from === room.id && room.stage.querySelector(`[data-prize="${id}"]:not([data-from])`);
    if (mine) room.api.poke(mine);
  }
  const again = () => !!room && !!room.busy && (relang = true);
  const Cards = window.WorldCards({ get room() { return room; }, get where() { return P.where; }, T, esc, say, words, others, landmark, refresh, bringHome, guestsIn, go, shut, closeCard });
  return { draw, leave, again, withdraw, openCard: (id) => Cards.openCard(id), get room() { return room; } };
};
