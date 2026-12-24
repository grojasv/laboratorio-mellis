// What comes to her in the house, in the room and not over it: a frame off its nail, a book open on the rug between the twins, a jar, the
// cork board; a monster that walks up to the front; the creature that jumps out of its flower; the shelf that slides up when there are many;
// the jukebox, and the puppets on their strings.   HouseBig(C) → { look, shut, front, … }      C: what the parts of the house share (house.js)
window.HouseBig = (C) => {
  const { M, W, k, t, esc, pick, T } = C;
  const h = () => C.h, game = C.game;

  // ---------- The button to the game: small, on the thing ----------
  const badge = (id, first) => { const g = game(id); return g ? `<button type="button" class="h-tag" data-play="${id}" aria-label="${esc(t(first ? T.first : T.more))} ${esc(t(g.name))}"><span aria-hidden="true">${g.icon}</span><i aria-hidden="true">+</i></button>` : ''; };
  // The same, for a while, on something of the room
  function tag(el, id, first, low) {
    untag();
    const box = h().stage.getBoundingClientRect(), r = el.getBoundingClientRect(), html = badge(id, first);
    if (!html || !r.width) return;
    const at = document.createElement('div');
    at.className = 'h-tagged';
    at.innerHTML = html;
    at.style.left = `${Math.max(32, Math.min(box.width - 32, r.right - box.left - 12))}px`; at.style.top = `${Math.max(34, Math.min(box.height - 40, (low ? r.bottom - 16 : r.top + 10) - box.top))}px`;
    h().stage.append(at);
    C.after(9000, () => at.remove());
  }
  const untag = () => h().stage.querySelectorAll('.h-tagged').forEach((x) => x.remove());

  // ---------- A thing comes big: from its place to her, and back ----------
  const fly = (node, from, back) => {
    if (M.calm || !from || !node) return Promise.resolve();
    const a = from.getBoundingClientRect(), b = node.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const small = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${(a.width / b.width).toFixed(3)})`, to = [{ transform: small }, { transform: 'none' }];
    return new Promise((ok) => { const x = node.animate(back ? to.reverse() : to, { duration: back ? 260 : 520, easing: back ? 'ease-in' : 'cubic-bezier(.3, 1.25, .5, 1)', fill: back ? 'forwards' : 'none' }); x.onfinish = x.oncancel = ok; });
  };
  const KIND = { books: 'book', tales: 'book', board: 'board' };
  async function look(spot, n, from, turned) {
    const mine = h(), all = C.inSpot(spot), a = all[n], kind = KIND[spot] || 'row';
    if (!a) return;
    try { await C.bring(a.b.files); if (all[n + 1]) await C.bring(all[n + 1].b.files); } catch (e) { console.error(e); return; }
    if (h() !== mine) return;
    quiet(); untag();
    if (mine.big && mine.big.from) mine.big.from.style.visibility = '';
    const L = mine.look, peek = (d) => (kind === 'row' && all[n + d] ? `<button type="button" class="hb-peek ${d < 0 ? 'l' : 'r'}" data-turn="${d}" aria-label="${esc(C.label(all[n + d]))}">${C.art(all[n + d])}</button>` : '');
    mine.big = { spot, n, all, kind, page: 0, from: spot === 'board' ? null : from };
    L.className = `h-big b-${kind} b-${spot}`;
    L.innerHTML = `<button type="button" class="x" aria-label="${esc(t(T.close))}">✕</button>${kind === 'book' ? `<div class="hb-twins">${[0, 1].map((i) => `<span class="h-twin p-hold" data-twin="${i}">${C.folk.rig(i)}</span>`).join('')}</div>` : ''}${peek(-1)}
      <div class="hb-now${a.x.gold ? ' gold' : ''}" role="group" aria-label="${esc(C.label(a))}"><div class="hb-art" data-act></div>${badge(a.x.game || a.b.game)}${kind !== 'row' ? `<button type="button" class="hb-corner l" data-turn="-1" aria-label="${esc(t(T.prev))}"></button><button type="button" class="hb-corner r" data-turn="1" aria-label="${esc(t(T.next))}"></button>` : ''}</div>${peek(1)}`;
    C.over(true); C.hats.draw();
    const now = L.querySelector('.hb-now'), art = L.querySelector('.hb-art');
    try { mine.shown = (a.b.show && a.b.show(art, a.x, k)) || {}; } catch (e) { console.error(e); mine.shown = {}; }
    if (!a.b.show) art.innerHTML = C.art(a);
    if (mine.shown.pages) { mine.shown.turn(0); corners(); }
    if (turned) { if (!M.calm) now.animate([{ transform: `translateX(${turned * 90}%) rotate(${turned * 8}deg)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3, 1.2, .5, 1)' }); } else fly(now, from);
    if (mine.big.from) mine.big.from.style.visibility = 'hidden';
    M.sounds.flip();
    if (kind === 'book' && !mine.shown.said) { mine.shown.said = true; faces('starry'); }
  }
  // The twins who read with her: their faces follow the story
  const faces = (f) => h().look.querySelectorAll('.hb-twins .kid').forEach((kid) => M.face(kid, f));
  function corners() {
    const { page } = h().big, of = h().shown.pages;
    h().look.querySelector('.hb-corner.l').hidden = !page;
    const r = h().look.querySelector('.hb-corner.r'), last = page === of - 1;
    r.classList.toggle('last', last); r.hidden = last && h().big.kind !== 'book';
  }
  function turn(d) {
    const { big, shown } = h();
    if (!shown || !shown.pages) { look(big.spot, big.n + d, null, d); return; }
    if (big.kind !== 'book' && (big.page + d < 0 || big.page + d >= shown.pages)) return;
    M.hush(); M.sounds.flip();
    if (big.page + d >= shown.pages) { faces('laugh'); M.sounds.match(); C.after(M.calm ? 0 : 700, shut); W.bits(h().look.querySelector('.hb-now'), ['⭐', '💛', '📖'], 9, { up: true }); return; }
    big.page = Math.max(0, big.page + d);
    shown.turn(big.page); corners();
    faces(pick(['surprised', 'laugh', 'love', 'happy', 'starry']));
    if (!M.calm) h().look.querySelector('.hb-book, .hb-cork > div').animate([{ transform: `perspective(900px) rotateY(${d * -16}deg)` }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  function quiet() { M.hush(); if (h().shown && h().shown.stop) h().shown.stop(); h().shown = null; }
  async function shut() {
    const mine = h(), big = mine && mine.big;
    if (!big || big.closing) return;
    big.closing = true;
    quiet();
    if (big.stop) big.stop();
    if (big.from && big.from.isConnected && !big.quick) await fly(mine.look.querySelector('.hb-now'), big.from, true);
    if (h() !== mine) return;
    if (big.from) big.from.style.visibility = '';
    mine.look.innerHTML = '';
    mine.big = null;
    C.over(false);
  }
  function tapped(e) {
    const el = e.target.closest('[data-turn], [data-play], [data-act], .hb-now, [data-take]');
    if (!h().big || h().big.closing) return;
    if (e.target.closest('.x')) { shut(); return; }
    if (h().big.tap && !(el && el.dataset.play)) { if (e.target === h().look) shut(); else h().big.tap(e); return; }
    if (!el) { shut(); return; }
    if (el.dataset.play) { h().opts.go(el.dataset.play); return; }
    if (el.dataset.turn) { turn(+el.dataset.turn); return; }
        if (el.dataset.act != null && h().shown && h().shown.act) h().shown.act(e.target);
  }
  // A finger across it brings the next one
  function swipe(e) {
    const x = e.clientX, end = (ev) => { removeEventListener('pointerup', end); removeEventListener('pointercancel', end); const d = ev.clientX - x, b = h() && h().big; if (!b || b.closing || !b.all || Math.abs(d) < 50) return; h().swiped = Date.now(); const way = d < 0 ? 1 : -1; if (h().shown && h().shown.pages ? b.page + way >= 0 : b.all[b.n + way]) turn(way); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }

  // ---------- An empty place: the twins say what will live there ----------
  function invite(spot, el) {
    const all = C.ofSpot(spot), at = el || h().root.querySelector(`[data-room="${h().at}"] [data-spot="${spot}"]`);
    M.sounds.pop();
    if (at) { W.make('hop', at.querySelector('svg') || at, true); W.bits(at, ['✨', '💫'], 5, { up: true }); tag(at, all[0].b.game, true, true); }
    [0, 1].forEach((i) => { const a = C.folk.twin(i); if (!a.el.classList.contains('p-sleep')) { C.folk.face(a, i ? 'surprised' : 'starry'); C.folk.soon(a, 2600, () => C.folk.face(a, 'happy')); } });
    C.say(all[0].b.line);
  }

  // ---------- The shelf that slides up: all there are of a kind, each drawn when it comes into sight ----------
  function rack(spot, title) {
    const all = C.inSpot(spot), mine = h();
    untag(); M.sounds.whoosh();
    mine.rack.innerHTML = `<button type="button" class="x" aria-label="${esc(t(T.close))}">✕</button><div class="rk-line k-${spot}">${all.map((a, n) => `<button type="button" class="rk${a.x.gold ? ' gold' : ''}" data-n="${n}"></button>`).join('')}</div>`;
    mine.rack.dataset.of = spot;
    mine.rack.hidden = false;
    if (title) C.say(title);
    const draw = (el) => { const a = all[+el.dataset.n]; C.bring(a.b.files).then(() => { if (h() !== mine || !el.isConnected) return; el.innerHTML = C.art(a); el.setAttribute('aria-label', C.label(a)); }).catch(() => {}); };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); draw(e.target); } }), { root: mine.rack.firstElementChild.nextElementSibling, rootMargin: '0px 200px' });
    mine.rack.querySelectorAll('.rk').forEach((x) => io.observe(x));
  }
  function unrack() { if (!h().rack.hidden) { h().stage.querySelectorAll('.h-say').forEach((x) => x.remove()); h().rack.hidden = true; h().rack.innerHTML = ''; h().root.querySelectorAll('.s-hats.open').forEach((x) => x.classList.remove('open')); } }
  function inRack(e) {
    const el = e.target.closest('.rk'), spot = h().rack.dataset.of;
    if (!el) { if (e.target.closest('.x')) unrack(); return; }
    const n = +el.dataset.n, all = C.inSpot(spot);
    if (spot === 'hats') { C.hats.next(all[n].x.hat, el); return; }
    unrack();
    if (spot === 'jukebox') play(all, n); else if (spot === 'garden') summon(n); else if (spot === 'flowers') creature(null, n); else look(spot, n);
  }
  // A hat goes up with the finger, to whoever she wants
  function grab(e) {
    const el = e.target.closest('.rk');
    if (!el || h().rack.dataset.of !== 'hats') return;
    const y0 = e.clientY, all = C.inSpot('hats'), hat = all[+el.dataset.n].x.hat;
    let ghost = null;
    const mv = (ev) => {
      if (!ghost && y0 - ev.clientY > 14) { ghost = document.createElement('div'); ghost.className = 'h-ghost'; ghost.innerHTML = el.innerHTML; h().root.append(ghost); M.sounds.pop(); el.classList.add('gone'); }
      if (ghost) ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`;
    };
    const end = (ev) => {
      ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => removeEventListener(n, n === 'pointermove' ? mv : end));
      if (!ghost) return;
      ghost.remove(); el.classList.remove('gone');
      const a = C.under(ev.clientX, ev.clientY);
      if (a) C.hats.wear(a, hat); else M.sounds.boing();
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }

  // ---------- The garden: up to five of her monsters stand there, and the one she calls comes to the front ----------
  const F = () => C.folk, spotOf = (i) => C.R.rooms[0].herd[F().side() ? 'side' : 'up'][i];
  function herd(all) {
    const mine = h();
    F().all().filter((a) => a.home).forEach(F().gone);
    mine.herd = { all, next: Math.min(5, all.length) };
    all.slice(0, 5).forEach((a, i) => { const [x, y] = spotOf(i); join(a, i, x, y); });
  }
  function join(a, i, x, y) { const q = F().born(`h${a.x.id}`, 'mon', C.art(a), 0, x, y); q.home = true; q.pos = i; q.b = a.b; q.data = a.x; q.el.setAttribute('aria-label', C.label(a)); return q; }
  const mons = () => F().all().filter((a) => a.home);
  const FRONT = () => (F().side() ? [46, 97, 1.75] : [38, 95, 1.95]), NEXT = () => (F().side() ? [68, 84, 1.2] : [80, 76, 1.2]);
  async function front(a) {
    const was = mons().find((q) => q.front), wait = mons().find((q) => q.waits);
    clearTimeout(h().herd.back);
    h().herd.back = setTimeout(herdBack, 16000); h().timers.push(h().herd.back);
    if (was === a) { M.sounds.boing(); F().trick(a); return; }
    if (was) { was.front = false; away(was); }
    if (wait && wait !== a) { wait.waits = false; stand(wait); }
    a.front = true; a.waits = false;
    F().leave(a);
    const [x, y, s] = FRONT();
    M.sounds.boing();
    const next = mons().filter((q) => q !== a && q !== was).sort((p, q) => ((p.pos - a.pos + 5) % 5) - ((q.pos - a.pos + 5) % 5))[0] || (was !== a && was);
    if (next) { next.waits = true; C.after(420, () => { if (next.waits && !next.held) { F().leave(next); const p = NEXT(); F().walk(next, p[0], p[1], { s: p[2] }).then(() => W.make('hop', next.bod, true)); } }); }
    await F().walk(a, x, y, { s });
    if (!a.front) return;
    F().trick(a); tag(a.el, 'monsters');
  }
  const stand = (q) => { F().leave(q); const [x, y] = spotOf(q.pos); return F().walk(q, x, y); };
  // One who has been at the front goes to the end of the line; when there are more than five, somebody new takes the place
  function away(q) {
    const { all } = h().herd;
    if (all.length < 6) { stand(q); return; }
    F().leave(q);
    F().walk(q, -20, 80, { s: 1 }).then(() => { if (!h() || q.front) return; const a = all[h().herd.next % all.length], i = q.pos; h().herd.next += 1; F().gone(q); if (mons().some((m) => m.data === a.x)) return; const n = join(a, i, 118, 60); stand(n); });
  }
  function herdBack() { if (!h() || !h().herd) return; clearTimeout(h().herd.back); mons().forEach((q) => { const out = q.front || q.waits; q.front = q.waits = false; if (out && !q.held) stand(q); }); untag(); }
  // The screen turned, or changed its size: each one to its place
  function reherd() { if (!h().herd) return; clearTimeout(h().herd.back); mons().forEach((q) => { q.front = q.waits = false; if (q.held) return; F().leave(q); [q.x, q.y] = spotOf(q.pos); q.s = 1; F().set(q); }); }
  function summon(n) { const { all } = h().herd, a = all[n], here = mons().find((q) => q.data === a.x); if (here) { front(here); return; } const q = mons()[4], i = q.pos; F().gone(q); front(join(a, i, 118, 62)); }

  // ---------- A creature jumps out of its flower ----------
  function creature(el, n) {
    const a = C.inSpot('flowers')[n], from = el || h().root.querySelector('.h-flowers'), box = h().stage.getBoundingClientRect(), r = from.getBoundingClientRect();
    h().stage.querySelectorAll('.h-pop').forEach((x) => x.remove());
    const p = document.createElement('button');
    p.type = 'button'; p.className = 'h-pop'; p.innerHTML = C.art(a); p.setAttribute('aria-label', C.label(a));
    h().stage.append(p);
    const x0 = r.left + r.width / 2 - box.left, y0 = r.top - box.top + 20, x1 = Math.max(70, Math.min(box.width - 70, x0 + (x0 < box.width / 2 ? 60 : -60))), y1 = box.height * 0.66;
    p.style.left = `${x1}px`; p.style.top = `${y1}px`;
    if (el) el.classList.add('gone');
    M.sounds.boing(); C.after(420, () => { M.sounds.giggle(); W.bits(p, [a.x.e, '✨', '🫧'], 7, { up: true }); tag(p, 'potions'); });
    if (!M.calm) p.animate([{ transform: `translate(${x0 - x1}px, ${y0 - y1}px) scale(.25)` }, { transform: `translate(${(x0 - x1) / 2}px, ${y0 - y1 - 130}px) scale(.9) rotate(200deg)`, offset: 0.5 }, { transform: 'scale(1.1, .86) rotate(360deg)', offset: 0.86 }, { transform: 'rotate(360deg)' }], { duration: 760, easing: 'ease-in-out' });
    p.onclick = (e) => { e.stopPropagation(); M.sounds.giggle(); W.make(pick(['hop', 'spin', 'dance']), p.firstElementChild, true); W.bits(p, [a.x.e, '✨'], 6, { up: true }); };
    C.after(6500, () => { if (!p.isConnected) return; const end = () => { p.remove(); if (el) el.classList.remove('gone'); }; if (M.calm) { end(); return; } p.animate([{ transform: 'none' }, { transform: `translate(${(x0 - x1) / 2}px, ${y0 - y1 - 90}px) scale(.8)`, offset: 0.5 }, { transform: `translate(${x0 - x1}px, ${y0 - y1}px) scale(.2)` }], { duration: 560, easing: 'ease-in-out', fill: 'forwards' }).onfinish = end; });
  }

  // ---------- The jukebox: it plays there, and the whole house dances ----------
  async function play(all, n) {
    const mine = h(), a = all[n];
    stop();
    try { await C.bring(a.b.files); } catch (e) { console.error(e); return; }
    if (h() !== mine) return;
    M.hush(); untag();
    mine.playing = { all, n };
    F().all().forEach((q) => { if (q.el.classList.contains('p-sleep')) { F().pose(q); F().face(q, 'happy'); } });
    mine.bar.innerHTML = `<span class="pic">${C.art(a)}</span><span class="who" aria-hidden="true">🎵</span>${[['stop', '⏹️', T.stop], ...(all.length > 1 ? [['next', '⏭️', T.next]] : [])].map(([id, sign, line]) => `<button type="button" data-bar="${id}" aria-label="${esc(t(line))}">${sign}</button>`).join('')}${badge(a.b.game)}`;
    mine.bar.hidden = false;
    const token = mine.playing, run = a.b.play(a.x, k, () => { if (h() === mine && mine.playing === token) { M.sounds.clink(); stop(); } });
    mine.playing.run = run;
    mine.stage.style.setProperty('--beat', `${60 / run.bpm}s`);
    mine.stage.classList.add('dance');
  }
  function stop() {
    if (!h() || !h().playing) return;
    const { run } = h().playing;
    h().playing = null;
    if (run) run.stop();
    h().stage.classList.remove('dance');
    h().bar.hidden = true; h().bar.innerHTML = '';
  }
  function inBar(what) { if (what === 'stop') stop(); else { const { all, n } = h().playing; play(all, (n + 1) % all.length); } }

  // ---------- The trunk: her puppets come out on their strings, and hang from her finger ----------
  // Each tap on the trunk brings the next two out; after the last ones it closes
  async function pups() {
    const all = C.inSpot('trunk'), mine = h(), layer = mine.stage.querySelector('.h-pups'), at = mine.pups ? mine.pupAt + 2 : 0;
    if (at >= all.length) { pupsAway(); return; }
    try { await C.bring(all[0].b.files); } catch (e) { console.error(e); return; }
    if (h() !== mine) return;
    mine.pupAt = at;
    const two = all.slice(at, at + 2), trunk = mine.root.querySelector('.s-trunk');
    trunk.classList.add('open'); mine.stage.classList.add('trunk-open');
    layer.innerHTML = two.map((a, i) => `<button type="button" class="h-pup" style="--px:${two.length > 1 ? 27 + i * 46 : 50}" aria-label="🎭"><svg class="str" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M18 8 L30 100 M50 8 V100 M82 8 L70 100" stroke="#3a3a5c" stroke-width="1.6" fill="none"/></svg><svg class="cross" viewBox="0 0 100 30"><path d="M8 15 H92 M50 4 V26" stroke="#3a3a5c" stroke-width="11" stroke-linecap="round"/><path d="M8 15 H92 M50 4 V26" stroke="#e09a63" stroke-width="5" stroke-linecap="round"/></svg><span>${C.art(a)}</span></button>`).join('');
    M.sounds.whoosh();
    mine.pups = two.map((a, i) => ({ a, el: layer.children[i], x: 0, tx: 0, r: 0, vr: i ? 260 : -260, y: 0, vy: 0 }));
    mine.pups.forEach(hold);
    [0, 1].forEach((i) => { const q = F().twin(i); if (!q.el.classList.contains('p-sleep')) F().face(q, 'starry'); });
    C.after(600, () => { if (mine.pups) tag(trunk, 'puppets'); });
    if (!M.calm) { cancelAnimationFrame(mine.raf); let last = performance.now(); const step = (now) => { if (h() !== mine || !mine.pups) return; const dt = Math.min(0.033, (now - last) / 1000); last = now; mine.pups.forEach((q) => move(q, dt, now)); meet(now); mine.raf = requestAnimationFrame(step); }; mine.raf = requestAnimationFrame(step); }
  }
  function move(q, dt, now) {
    const dx = (q.tx - q.x) * Math.min(1, dt * 16);
    q.x += dx;
    q.vr += (-q.r * 42 - q.vr * 1.5 - dx * 55) * dt + (q.held ? 0 : Math.sin(now / 700 + q.a.x.id.length) * 14 * dt); q.r = Math.max(-46, Math.min(46, q.r + q.vr * dt));
    q.vy += (-q.y * 120 - q.vy * 5) * dt; q.y += q.vy * dt;
    q.el.style.transform = `translate(calc(-50% + ${q.x.toFixed(1)}px), ${q.y.toFixed(1)}px) rotate(${(q.r * 0.45).toFixed(2)}deg)`;
    q.el.style.setProperty('--leg', `${(-q.r * 1.1 + q.vr * 0.05).toFixed(1)}deg`);
  }
  // Two that bump into each other: a boing, or a kiss
  let bump = 0;
  function meet(now) {
    const [a, b] = h().pups;
    if (!b || now - bump < 1100) return;
    const w = h().stage.clientWidth * 0.46, gap = w + b.x - a.x;
    if (Math.abs(gap) > a.el.offsetWidth * 0.5) return;
    bump = now;
    const kiss = Math.random() < 0.4;
    [a, b].forEach((q, i) => { q.vr += (i ? 1 : -1) * 420; q.vy = -420; feel(q, kiss ? 'happy' : pick(['dizzy', 'angry', 'scared'])); if (!q.held) q.tx += (i ? 1 : -1) * 40; });
    if (kiss) M.sounds.match(); else M.sounds.boing();
    W.bits(a.el, kiss ? ['💋', '💛'] : ['💥', '⭐'], 6, { up: true });
  }
  const feel = (q, f) => { q.feel = f; q.el.lastElementChild.innerHTML = window.PuppetArt.puppetSVG(q.a.x.puppet, f, { marionette: true }); };
  function hold(q) {
    q.el.addEventListener('pointerdown', (e) => {
      const x0 = e.clientX, y0 = e.clientY, from = q.tx;
      let far = false;
      q.held = true;
      try { q.el.setPointerCapture(e.pointerId); } catch (err) { /* a finger that has already gone */ }
      const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) far = true; if (!far) return; const w = h().stage.clientWidth * 0.6; q.tx = Math.max(-w, Math.min(w, from + ev.clientX - x0)); q.y = Math.max(-150, Math.min(70, ev.clientY - y0)); q.vy = 0; };
      const end = () => { q.held = false; ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => q.el.removeEventListener(n, n === 'pointermove' ? mv : end)); if (far || !h()) return; feel(q, pick(['happy', 'dizzy', 'scared', 'angry', 'sad'].filter((f) => f !== q.feel))); q.vy = -620; q.vr += pick([-420, 420]); M.sounds.giggle(); W.bits(q.el, { happy: ['🎶', '✨'], dizzy: ['💫'], scared: ['❗'], angry: ['💢'], sad: ['💧'] }[q.feel], 5, { up: true }); };
      q.el.addEventListener('pointermove', mv); q.el.addEventListener('pointerup', end); q.el.addEventListener('pointercancel', end);
    });
  }
  function pupsAway() {
    if (!h() || !h().pups) return;
    h().pups = null;
    cancelAnimationFrame(h().raf);
    h().stage.querySelector('.h-pups').innerHTML = '';
    h().stage.classList.remove('trunk-open');
    h().root.querySelectorAll('.s-trunk').forEach((x) => x.classList.remove('open'));
    untag();
  }
  return { look, shut, tapped, swipe, invite, tag, untag, badge, rack, unrack, inRack, grab, herd, front, herdBack, reherd, creature, play, stop, inBar, pups, pupsAway, faces };
};
