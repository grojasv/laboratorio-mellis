// "El meu poble": what every mission uses. The town stays; a mission only borrows it: what is said (the panel), her tools (the tray),
// the ▶️, the hearts, the noises, and the way behind each door. Each mission is TK.lesson(id, {...}) in its own file.
(function () {
  const M = window.Mellis, T = window.TOWN, A = window.TOWN_ART;
  const $ = (id) => document.getElementById(id);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const firstVisit = /[?&]go=1(?:&|$)/.test(window.location?.search || '');
  const LESSONS = {};
  const never = () => new Promise(() => {});
  let run = 0, cur = null, mode = 'home', askNow = null, trayNow = null, railNow = null, hintNow = null, locked = 0;

  // A mission can be left at any moment: whatever it was waiting for then never comes back.
  const on = (pr) => { const mine = run; return Promise.resolve(pr).then((v) => (mine === run ? v : never())); };
  const wait = (ms) => on(new Promise((ok) => setTimeout(ok, ms)));
  const after = (ms, fn) => { const mine = run; setTimeout(() => { if (mine === run) fn(); }, ms); };
  const say = (text) => M.speak(M.spoken(text), M.lang);
  const said = (text) => on(new Promise((ok) => M.speak(M.spoken(text), M.lang, { onend: () => setTimeout(ok, 350) })));

  // ---------- the panel: one thing said at a time ----------
  // text: a function, so a change of language says it again in the new one
  function ask(text, o = {}) {
    askNow = { text: typeof text === 'function' ? text : () => M.t(text), face: o.face }; askNow.say = o.say || askNow.text;
    drawAsk();
    if (!o.quiet) say(askNow.say());
  }
  function drawAsk() {
    if (!askNow) return;
    $('ask').hidden = false;
    $('tray').classList.remove('ghost');
    // «Ordena-ho» stays in one piece at the end of a line
    $('ask-text').innerHTML = askNow.text().replace(/[&<>]/g, '').replace(/[\p{L}']+-[\p{L}'-]+/gu, '<span class="nb">$&</span>');
    const f = askNow.face || 'twin1';
    if ($('ask-face').dataset.f !== f) { $('ask-face').dataset.f = f; $('ask-face').innerHTML = f === 'bip' ? A.bip : f === 'dog' ? A.dog : f[0] === '<' ? f : A.person(f); }
  }
  function tray(html, wire) { trayNow = { html: typeof html === 'function' ? html : () => html || '', wire }; drawTray(); }
  function drawTray() { const t = $('tray'); t.className = 'tray'; t.innerHTML = trayNow ? trayNow.html() : ''; if (trayNow && trayNow.wire) trayNow.wire(t); pads(); }
  // tools that go beside the town, in its own margin: the town keeps its size
  function rail(html, wire) { railNow = html ? { html, wire } : null; drawRail(); }
  function drawRail() { const r = $('rail'); r.hidden = !railNow; r.innerHTML = railNow ? railNow.html() : ''; if (railNow && railNow.wire) railNow.wire(r); pads(); }
  // what floats over the place, measured: the camera keeps people out from under it, and so do the insides and the scenes
  function measure() {
    const H = window.innerHeight, bar = $('bar').hidden ? null : $('bar').getBoundingClientRect();
    const top = document.querySelector('.topbar').getBoundingClientRect().bottom, ask = $('ask').hidden && !$('tray').innerHTML;
    if ($('app').classList.contains('whole')) return { top, bottom: 0, left: 0, right: 0 };
    // the ▶️ over the sentence is not counted: it comes and goes, and the town must not jump with it
    const y = $('ask').hidden ? ($('tray').innerHTML ? $('tray').getBoundingClientRect().top : H) : $('ask').getBoundingClientRect().top;
    return { top: bar ? bar.bottom : top, bottom: ask ? 0 : Math.max(0, H - y + 4), left: railNow ? 66 : 0, right: 0 };
  }
  function pads() {
    if (!TK.map) return;
    const v = measure(), e = $('stage').style;
    e.setProperty('--pt', v.top + 'px'); e.setProperty('--pb', v.bottom + 'px');
    if (mode === 'home' || !cur || !cur.stillPad) TK.map.setPad(v);
    reroom();
    if (TK.onPads) TK.onPads(v);
  }
  // a scene that needs the whole screen: no hearts, no sentence under it
  function whole(y) { $('app').classList.toggle('whole', y); pads(); }
  // ▶️: always the same place. go(null) takes it away. It never takes the tap that was meant for the last one.
  function go(fn, o = {}) {
    const b = $('go');
    b.hidden = !fn;
    if (!fn) { b.onclick = null; return; }
    b.textContent = o.label || '▶️';
    b.classList.toggle('calling', o.call !== false);
    const since = performance.now(), mine = run;
    b.onclick = () => { if (mine !== run || performance.now() - since < 350 || locked) return; M.sounds.pop(); b.onclick = null; b.hidden = true; fn(); };
  }
  // says something and goes on: when it has been said, or when she taps ▶️
  function tell(text, o = {}) {
    ask(text, { ...o, quiet: true });
    return on(new Promise((ok) => { let fin = false; const end = () => { if (fin) return; fin = true; go(null); ok(); }; go(end, { call: false }); const words = askNow.text(); Promise.all([said(words), wait(700 + words.length * 48)]).then(() => setTimeout(end, o.rest || 500)); })); // muted, or a phone with no voice: the time to read it
  }
  function button(o = {}) { return on(new Promise((ok) => go(ok, o))); }
  function dots(i, n) { $('dots').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join(''); }

  // ---------- the Mellis rule ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => { const l = cur; begin(l.id, true); } });
  // resolves { reveal } after the pause; never when the hearts ran out (a new round has begun)
  function wrong(key, el) {
    locked++;
    if (el) { el.classList.remove('oops'); void el.offsetWidth; el.classList.add('oops'); }
    go(null);
    return on(round.wrong(key)).then((v) => { locked = 0; if (el) el.classList.remove('oops'); return v; });
  }
  const free = () => !locked && !round.busy;

  // ---------- noises made here: a note, a whoosh, a bell, steps ----------
  function note(f, t = 0, d = .18, o = {}) {
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    const osc = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
    osc.type = o.type || 'triangle'; osc.frequency.setValueAtTime(f, at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + d);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(o.v || .14, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + d);
    osc.connect(g).connect(ac.destination); osc.start(at); osc.stop(at + d + .03);
  }
  let hiss = null;
  function noise(d = .3, o = {}) {
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = hiss.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + (o.t || 0);
    s.buffer = hiss; f.type = o.kind || 'bandpass'; f.frequency.setValueAtTime(o.f || 900, at); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + d); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(o.v || .12, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + d);
    s.connect(f).connect(g).connect(ac.destination); s.start(at); s.stop(at + d + .02);
  }
  const sfx = {
    good: () => [659, 880, 1175].forEach((f, i) => note(f, i * .08, .22)),
    step: () => note(260, 0, .05, { v: .05 }),
    door: () => { note(988, 0, .3, { type: 'sine' }); note(1319, .12, .4, { type: 'sine' }); },
    bark: () => { note(420, 0, .09, { type: 'square', to: 220, v: .08 }); note(440, .16, .1, { type: 'square', to: 210, v: .08 }); },
    bump: () => { note(150, 0, .18, { type: 'square', to: 60, v: .12 }); noise(.1, { f: 300 }); },
    splash: () => { noise(.5, { f: 1800, to: 500, v: .2 }); note(300, .05, .3, { type: 'sine', to: 900 }); },
    beep: (k = 0) => note([740, 620, 830][k], 0, .09, { type: 'square', v: .05 }),
    siren: () => [0, .32, .64, .96].forEach((t, i) => note(i % 2 ? 740 : 990, t, .3, { type: 'sine', v: .1 })),
    train: () => { note(622, 0, .5, { type: 'sawtooth', v: .05 }); note(784, 0, .5, { type: 'sawtooth', v: .05 }); [0, .15, .4, .55, .8, .95].forEach((t) => noise(.07, { t: .5 + t, f: 500, v: .08 })); },
    whoosh: (up = true) => noise(.7, { f: up ? 300 : 1400, to: up ? 1600 : 260, v: .1 }),
    crank: () => { noise(.03, { f: 2600, v: .07, q: 5 }); },
    magic: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .07, .5, { type: 'sine', v: .09 })),
    party: () => [523, 523, 659, 784, 784, 659, 523, 587, 659, 659, 587, 587].forEach((f, i) => { note(f, i * .2, .19, { v: .1 }); if (i % 2 === 0) note(f / 4, i * .2, .2, { type: 'sine', v: .14 }); }),
    boom: () => { noise(.4, { kind: 'lowpass', f: 500, to: 80, v: .22 }); [0, 1, 2].forEach((i) => noise(.05, { t: .2 + i * .06, f: 4000, v: .05 })); },
    brake: () => note(1400, 0, .45, { type: 'sawtooth', to: 900, v: .04 }),
    tap: () => noise(.05, { f: 1500, v: .1 }),
  };

  // ---------- behind a door ----------
  let shut = null;
  const view = () => { const st = $('stage'); return window.TOWN_VIEW(st.clientWidth, st.clientHeight, measure()); };
  function openInside(id) {
    const el = $('inside');
    el.innerHTML = window.TOWN_INSIDE(id, view()) + '<button class="sq close" aria-label="close">✖️</button>';
    el.dataset.id = id; el.hidden = false; $('edge').hidden = true;
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    return new Promise((ok) => { shut = ok; });
  }
  const reroom = () => { const el = $('inside'), v = !el.hidden && el.querySelector('svg.room'); if (v) v.setAttribute('viewBox', view()); };
  function closeInside() { const el = $('inside'); if (el.hidden) return; el.hidden = true; el.innerHTML = ''; const ok = shut; shut = null; if (ok) ok(); }
  // the camera goes to the door and in, and comes out again
  async function visit(id) {
    await on(TK.map.zoomTo(id));
    sfx.door();
    openInside(id);
  }
  async function leave() { closeInside(); await on(TK.map.zoomTo(null)); }
  $('inside').addEventListener('click', (e) => { if (e.target.closest('.close') && TK.onClose) TK.onClose(); else if (TK.onRoom) TK.onRoom(e); });

  // the one thing to do in each place, and how it sounds
  const DID = {
    school: () => [0, .16, .3].forEach((t) => noise(.1, { t, f: 3200, v: .1, q: 4 })), health: () => { note(880, 0, .1); note(1320, .12, .2); note(660, .5, .12, { type: 'sine' }); note(660, .9, .12, { type: 'sine' }); },
    townhall: () => { noise(.12, { t: .16, kind: 'lowpass', f: 420, v: .34 }); note(120, .16, .14, { type: 'sine', v: .3 }); }, bakery: () => { [0, .2, .4].forEach((t) => noise(.12, { t, kind: 'lowpass', f: 700, v: .2 })); note(660, .7, .2); note(990, .82, .3); },
    market: () => { note(520, .1, .08); note(1320, .45, .35, { type: 'sine' }); }, pharmacy: () => { note(500, 0, .1, { to: 900 }); noise(.2, { t: .35, f: 2600, v: .1 }); }, library: () => { sfx.magic(); note(190, .5, .5, { type: 'sawtooth', to: 90, v: .06 }); },
    park: () => { noise(1.200, { f: 2600, to: 1500, v: .09 }); [0, .2, .4, .6].forEach((t, i) => note(700 + i * 120, .7 + t * .6, .16, { type: 'sine' })); }, fire: () => { noise(1.300, { f: 1500, to: 700, v: .2 }); note(880, 1.300, .25); }, police: () => { [0, .12, .24].forEach((t) => note(1200, t, .06, { type: 'square', v: .04 })); noise(.3, { t: .3, f: 1900, v: .07 }); note(1760, .9, .25, { type: 'sine' }); },
    post: () => { noise(.1, { kind: 'lowpass', f: 420, v: .3 }); noise(.5, { t: .35, f: 500, to: 2200, v: .1 }); }, station: () => sfx.train(),
  };
  const near = (e, el, m = 12) => { const b = el.getBoundingClientRect(); return e.clientX >= b.left - m && e.clientX <= b.right + m && e.clientY >= b.top - m && e.clientY <= b.bottom + m; };
  // in she goes: what the place is for is said while something waits for her hand. It ends when she has done it and it has been said
  async function within(id, text) {
    await visit(id);
    ask(text, { face: id, quiet: true });
    const words = askNow.text(); let told = false;
    const talk = Promise.all([said(words), wait(M.calm && firstVisit ? 120 : 700 + words.length * 48)]).then(() => { told = true; });
    const room = $('inside').querySelector('svg.room'), hot = room.querySelector('.hitme');
    let f = null;
    const show = () => { if (room.classList.contains('done') || !room.isConnected) return; const b = hot.getBoundingClientRect(); f = TK.finger(b.left + b.width / 2 - 10, b.bottom + 26, b.left + b.width / 2 - 10, b.top + b.height / 2, { times: 2, ms: 1300 }); after(6000, show); };
    after(2600, show);
    await on(new Promise((ok) => { TK.onRoom = (e) => { if (near(e, hot)) { TK.onRoom = null; ok(); } else { const a = room.querySelector('.act'); a.classList.remove('look'); void a.getBoundingClientRect(); a.classList.add('look'); } }; }));
    if (f) f.stop();
    room.classList.add('done'); (DID[id] || sfx.good)();
    await wait(M.calm && firstVisit ? 200 : 1700);
    if (!told) await Promise.race([talk, button()]);
    go(null); M.hush();
    await wait(M.calm && firstVisit ? 50 : 250);
  }

  // at home she may do it as often as she likes
  function doIt(id, e) {
    const room = $('inside').querySelector('svg.room');
    if (!room || room.classList.contains('done') || !near(e, room.querySelector('.hitme'))) return false;
    room.classList.add('done'); (DID[id] || sfx.good)();
    after(3200, () => room.classList.remove('done'));
    return true;
  }

  // ---------- what she has ----------
  const LEARNED = 'mellis.town.learned', OLD = 'mellis.town.old', BEST = 'mellis.town.lessons', WEAK = 'mellis.town.weak';
  const learned = () => { const s = M.store.get(LEARNED, {}); s.places = s.places || {}; s.jobs = s.jobs || {}; return s; };
  const best = () => M.store.get(BEST, {});
  const weak = () => M.store.get(WEAK, []);
  function missed(id, yes) { const w = weak().filter((x) => x !== id); if (yes) w.unshift(id); M.store.set(WEAK, w.slice(0, 6)); }

  // ---------- a mission from its first word to its stars ----------
  function begin(id, again) {
    stop();
    cur = LESSONS[id]; mode = 'lesson'; TK.lastId = id;
    $('app').dataset.at = 'l' + id;
    $('bar').hidden = false;
    $('back').hidden = firstVisit;
    $('win').hidden = true;
    round.start(); kept = null;
    dots(-1, 0);
    TK.map.clear(); TK.map.tiltTo(0, 0); TK.map.onMove = edge;
    window.scrollTo(0, 0);
    M.busy(true);
    cur.start(!!again);
    renderText();
  }
  const wipe = (what = '.finger, .rider, .dragging, .works') => document.querySelectorAll(what).forEach((x) => x.remove());
  function stop() {
    run++; locked = 0;
    if (cur && cur.stop) cur.stop();
    closeInside(); M.hush(); wipe();
    $('scene').hidden = true; $('scene').innerHTML = ''; $('map').hidden = false;
    $('app').classList.remove('wide', 'drive', 'whole');
    TK.onClose = TK.onRoom = TK.touch = TK.waiting = TK.onPads = null; TK.still = false; $('edge').hidden = true;
    askNow = trayNow = railNow = hintNow = null; if (TK.map) drawRail();
    go(null); drawTray();
  }
  const WIN = { ca: 'Missió complida!', es: '¡Misión cumplida!', en: 'Mission complete!' };
  const NEW = { ca: 'Nou al teu poble:', es: 'Nuevo en tu pueblo:', en: 'New in your town:' };
  // The last thing she had to do is done: all of it is saved now, before the party of each mission, and one neighbour comes to her
  // corner of the island. With nothing to get wrong (free: the drawing board), always at their second level.
  let kept = null;
  function keep(o = {}) {
    if (kept) return kept;
    const stars = o.free ? 3 : round.stars();
    if (firstVisit) { M.world.win('town', stars); return (kept = { stars, first: false }); }
    const id = cur.id, b = best(), first = !b[id], st = learned();
    b[id] = Math.max(b[id] || 0, stars); M.store.set(BEST, b);
    if (!M.store.get(OLD, null)) M.store.set(OLD, st);                 // from before the island: `before` in games.js
    (o.places || []).forEach((x) => { st.places[x] = 1; });
    (o.jobs || []).forEach((x) => { st.jobs[x] = 1; });
    M.store.set(LEARNED, st);
    M.world.win('town', o.free ? 2 : stars);
    return (kept = { stars, first });
  }
  // The win box: what the mission leaves in the town the first time, and her parcel
  function finish(o = {}) {
    const { stars, first } = keep(o), id = cur.id, fresh = first && cur.gift ? [typeof cur.gift === 'function' ? cur.gift() : cur.gift] : [];
    M.world.gift($('gift'), 'town');
    $('again').hidden = $('to-town').hidden = firstVisit;
    go(null); run++;
    $('win-stars').innerHTML = o.free ? '' : M.starsHTML(stars);
    $('win-cards').innerHTML = fresh.map((e) => `<div class="mini-card">${e}</div>`).join('');
    $('win-new').dataset.on = fresh.length ? '1' : '';
    $('win-twins').innerHTML = M.mascotsSVG('cheer');
    $('win').hidden = false; $('win').classList.toggle('small', !!o.small);
    TK.fresh = first ? id : null;
    renderText();
    M.sounds.win(); M.confetti(); M.busy(false);
    say(M.t(WIN));
  }
  function renderText() {
    $('win-text').textContent = M.t(WIN);
    $('win-new').textContent = $('win-new').dataset.on ? M.t(NEW) : '';
    drawAsk(); drawTray(); if (railNow) drawRail();
    if (cur && mode === 'lesson' && cur.lang) cur.lang();
  }

  // ---------- 💡 how to do it, with another example: the mission draws it ----------
  function hint(fn) { hintNow = fn; $('hint').hidden = !fn; }
  $('hint').addEventListener('click', () => { if (hintNow && free()) { M.sounds.pop(); hintNow(); } });
  $('ask-say').addEventListener('click', () => { if (askNow) say(askNow.say()); });

  // ---------- the finger on the town ----------
  // A drag walks her through the town, unless the mission takes it (grab: she has somebody by the hand); a short touch is a tap.
  // TK.touch = { grab(q) → true, move(q), up(q), tap(id, n, q) }: id = the building under the finger, n = the nearest crossing or door
  let pid = null, from = null, moved = false, mine = false, trail = [];
  function wire() {
    const el = TK.map.host, map = TK.map;
    el.addEventListener('pointerdown', (e) => {
      if (pid !== null) return;
      pid = e.pointerId; const q = map.local(e); from = q; moved = false; trail = [{ ...q, t: performance.now() }];
      mine = !!(TK.touch && TK.touch.grab && TK.touch.grab(q)); map.hold(true);
      if (TK.touch && TK.touch.down) TK.touch.down(map.hit(q.x, q.y), q);
      try { el.setPointerCapture(pid); } catch { /* the finger is already gone */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid) return;
      const q = map.local(e), l = trail[trail.length - 1];
      if (!moved && Math.hypot(q.x - from.x, q.y - from.y) < 10) return;
      moved = true; trail.push({ ...q, t: performance.now() }); if (trail.length > 6) trail.shift();
      if (mine) { if (TK.touch && TK.touch.move) TK.touch.move(q); } else if (!TK.still) map.pan(q.x - l.x, q.y - l.y);
    });
    const end = (e, ok) => {
      if (e.pointerId !== pid) return;
      pid = null; map.hold(false);
      const q = map.local(e), a = trail[0], b = trail[trail.length - 1], dt = (b.t - a.t) / 1000, now = performance.now();
      if (mine && moved) { mine = false; if (TK.touch && TK.touch.up) TK.touch.up(ok ? q : null); return; }
      mine = false;
      if (moved) { if (!TK.still && dt > .02 && now - b.t < 70) map.glide((b.x - a.x) / dt, (b.y - a.y) / dt); return; }
      if (ok && TK.touch && TK.touch.tap) TK.touch.tap(map.hit(q.x, q.y), map.nearest(q.x, q.y), q);
    };
    el.addEventListener('pointerup', (e) => end(e, true)); el.addEventListener('pointercancel', (e) => end(e, false));
    $('edge').addEventListener('click', () => { const w = TK.waiting; if (w) { M.sounds.pop(); map.look(w.x, w.y, { rest: w }); } });
    if (window.ResizeObserver) { const ro = new window.ResizeObserver(() => pads()); [$('ask'), $('tray'), $('bar'), document.querySelector('.topbar')].forEach((x) => ro.observe(x)); }
    window.addEventListener('resize', pads);
  }
  // the one who is waiting is out of sight: their face at the edge of the screen, on their side. A touch goes back to them.
  function edge() {
    const w = TK.waiting, el = $('edge'), map = TK.map;
    const off = w && w.el.isConnected && map.tilt < .02 && !w.el.classList.contains('in') && $('inside').hidden && !map.seen(w.x, w.y - 18, -14);
    el.hidden = !off;
    if (!off) return;
    if (el.of !== w) { el.of = w; el.innerHTML = `<span>${w.pic || A.person(w.who)}</span>`; }
    const q = map.screen(w.x, w.y - 18), g = map.pad, W = map.host.clientWidth, H = map.host.clientHeight, a = g.left + 38, b = W - g.right - 38, c = g.top + 36, d = H - g.bottom - 38;
    const x = Math.max(a, Math.min(b, q.x)), y = Math.max(c, Math.min(d, q.y));
    el.style.transform = `translate(${x}px, ${y}px)`; el.style.setProperty('--turn', Math.atan2(q.y - y, q.x - x) + 'rad');
  }

  const TK = window.TK = { $, cap, firstVisit, LESSONS, on, wait, after, say, said, ask, tray, drawTray, rail, drawRail, go, tell, button, dots, round, wrong, free, note, noise, sfx, visit, within, doIt, leave, openInside, closeInside, learned, best, weak, missed, begin, stop, keep, finish, renderText, hint, wire, pads, measure, edge, whole,
    lesson(id, def) { LESSONS[id] = { id, ...def }; }, get cur() { return mode === 'lesson' ? cur : null; }, get run() { return run; }, get mode() { return mode; }, set mode(m) { mode = m; if (m === 'home') cur = null; },
    place: (id) => T.PLACES.find((x) => x.id === id), lock: (y) => { locked = y ? 1 : 0; },
    // the finger shows the way: from one point of the screen to another
    finger(x0, y0, x1, y1, o = {}) {
      wipe('.finger'); // one at a time
      const el = document.createElement('div'); el.className = 'finger'; el.textContent = '👆'; document.body.appendChild(el);
      if (M.calm) { el.style.transform = `translate(${x1}px, ${y1}px)`; return { stop: () => el.remove(), done: Promise.resolve() }; }
      const an = el.animate ? el.animate([{ transform: `translate(${x0}px, ${y0}px)`, opacity: 0 }, { transform: `translate(${x0}px, ${y0}px)`, opacity: 1, offset: .15 }, { transform: `translate(${x1}px, ${y1}px)`, opacity: 1, offset: .8 }, { transform: `translate(${x1}px, ${y1}px)`, opacity: 0 }], { duration: o.ms || 1500, iterations: o.times || 2, easing: 'ease-in-out' }) : null;
      return { stop: () => el.remove(), done: an ? an.finished.then(() => el.remove(), () => el.remove()) : Promise.resolve() };
    } };
})();
