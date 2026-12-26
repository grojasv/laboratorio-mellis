// Who is at home: the twins, the cat, and her monsters when they drop in. A doll's house: a finger lifts anybody and puts them wherever it
// likes, and there they do what the place asks (rooms.js, places); two in one place make something of two. Nobody is left alone for long:
// what she does not move moves a little by itself.
//   HouseFolk(C) → { start, moved, go, visit, all, twin, … }      C: what the parts of the house share (house.js)
window.HouseFolk = (C) => {
  const { M, W, R, pick, esc } = C, L = (ca, es, en) => ({ ca, es, en });
  const T = {
    awake: L('Encara és de nit!', '¡Aún es de noche!', 'It\'s still night-time!'),
    pull: L('Una mica més amunt!', '¡Un poco más arriba!', 'A bit higher!'), hello: L('Hola! Què feis?', '¡Hola! ¿Qué hacéis?', 'Hello! What are you doing?'),
  };
  const side = () => matchMedia('(min-aspect-ratio: 1/1)').matches;
  const wide = () => C.h.stage.clientWidth || 1, high = () => C.h.stage.clientHeight || 1;
  const list = () => (C.h && C.h.folk) || [];
  const twin = (i) => list().find((a) => a.id === `t${i}`), cat = () => list().find((a) => a.kind === 'cat');
  const placeOf = (room, id) => R.rooms[room].places.find((p) => p.id === id);
  const el = (a) => C.h.root.querySelector(`[data-room="${a.room}"] [data-t="${a.place.el}"]`);
  const near = (a) => a.room === C.h.at && !document.hidden;
  const snd = (a, fn) => { if (near(a) && !a.quiet && !C.h.big) fn(); };

  // ---------- The drawings ----------
  // A twin with arms and legs that move: the lab's own drawing, her arms changed for two that turn at the shoulder
  function rig(i) {
    const box = document.createElement('template');
    box.innerHTML = M.mascotsSVG('cheer');
    const kid = box.content.querySelectorAll('.kid')[i], x = +kid.dataset.x, shoe = i ? '#9b5de5' : '#ff6fb5';
    kid.querySelectorAll('.arm, .arm-o, .wave, .flask').forEach((e) => e.remove());
    const arm = (d) => `<g class="ar ar-${d < 0 ? 'l' : 'r'}"><path d="M${x + d * 24} 139 q${d * 3} 16 0 27" class="arm-o"/><path d="M${x + d * 24} 139 q${d * 3} 16 0 27" class="arm"/><circle cx="${x + d * 24}" cy="173" r="7.500" fill="#ffd9b8" stroke="#3a3a5c" stroke-width="3.4"/></g>`;
    const leg = (d) => `<g class="lg lg-${d < 0 ? 'l' : 'r'}"><path d="M${x + d * 11} 184 v28" stroke="#3a3a5c" stroke-width="13" stroke-linecap="round"/><path d="M${x + d * 11} 184 v28" stroke="#ffd9b8" stroke-width="6.500" stroke-linecap="round"/><path d="M${x + d * 22} 219 q0 -10 ${d * -12} -10 q${d * -8} 0 ${d * -8} 10 z" fill="${shoe}" stroke="#3a3a5c" stroke-width="3.6" stroke-linejoin="round"/></g>`;
    kid.insertAdjacentHTML('beforeend', `${arm(-1)}${arm(1)}<g class="hat" transform="translate(${x} 50) rotate(${i ? 5 : -5})"></g>`);
    return `<svg class="mascots" viewBox="${x - 58} 6 116 216" aria-hidden="true"><g class="legs">${leg(-1)}${leg(1)}</g>${kid.outerHTML}</svg>`;
  }
  const CAT = '<svg viewBox="-4 0 50 46" aria-hidden="true"><g class="ct-tail"><path d="M34 40 Q46 34 41 16" fill="none" stroke="#3a3a5c" stroke-width="6.4" stroke-linecap="round"/><path d="M34 40 Q46 34 41 16" fill="none" stroke="#ff9f4a" stroke-width="3" stroke-linecap="round"/></g><path d="M11 43 Q8 25 22 23 Q37 23 37 43 Z" fill="#ffb066" stroke="#3a3a5c" stroke-width="3.2" stroke-linejoin="round"/><path d="M17 42 v-7 M25 42 v-7" stroke="#3a3a5c" stroke-width="2.2" stroke-linecap="round"/><path d="M3 5 L10 9 Q16 7 22 9 L29 5 Q31 25 16 26 Q1 25 3 5 Z" fill="#ffb066" stroke="#3a3a5c" stroke-width="3.2" stroke-linejoin="round"/><path d="M13 9 v5 M16 8.500 v6 M19 9 v5" stroke="#e07a2c" stroke-width="1.8" stroke-linecap="round"/><g class="ct-eyes"><circle cx="11" cy="16" r="2.2" fill="#3a3a5c"/><circle cx="21" cy="16" r="2.2" fill="#3a3a5c"/></g><g class="ct-shut"><path d="M8 16 q3 3 6 0 M18 16 q3 3 6 0" fill="none" stroke="#3a3a5c" stroke-width="2" stroke-linecap="round"/></g><path d="M14.500 20 h3 l-1.500 2 z" fill="#ff5f7e"/><path d="M2 18 h-5 M2 21 l-5 1.500 M30 18 h5 M30 21 l5 1.500" stroke="#3a3a5c" stroke-width="1.2" stroke-linecap="round"/></svg>';
  const face = (a, f) => {
    if (a.kind !== 'twin') return;
    const kid = a.el.querySelector('.kid'), x = +kid.dataset.x;
    if (f !== 'sleep') { M.face(kid, f); return; }
    kid.querySelector('.face').innerHTML = `<path d="M${x - 18} 92 q6 6 12 0 M${x + 6} 92 q6 6 12 0" fill="none" stroke="#3a3a5c" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="108" rx="4" ry="5" fill="#5a1a3a"/>`;
  };

  // ---------- One of them ----------
  const SIZE = { twin: [22, 12], cat: [15, 8.5], mon: [23, 12] };
  function born(id, kind, art, room, x, y) {
    const a = { id, kind, room, x, y, s: 1, cut: 0, place: null, token: 0, t: 0, el: document.createElement('div') };
    a.el.className = `h-one k-${kind}${kind === 'twin' ? ' h-twin' : ''}`;
    a.el.dataset.who = id;
    a.el.setAttribute('role', 'button');
    a.el.setAttribute('aria-label', { twin: '👧', cat: '🐈', mon: '👾' }[kind]);
    a.el.innerHTML = `<div class="bod"><div class="in">${art}</div>${kind === 'twin' ? '' : '<i class="h-top"></i>'}<i class="prop" aria-hidden="true"></i>${kind === 'twin' ? '<i class="quilt"></i>' : ''}<i class="zzz" aria-hidden="true">💤</i></div>`;
    a.bod = a.el.firstElementChild;
    C.h.layer.append(a.el);
    C.h.folk.push(a);
    a.el.addEventListener('pointerdown', (e) => lift(a, e));
    set(a);
    return a;
  }
  const size = (a) => (SIZE[a.kind][side() ? 1 : 0] * wide()) / 100;
  // Where they are on the page. s: how big; cut: how much of them is behind something
  function set(a, ms) {
    const w = size(a), tall = a.el.offsetHeight || w * 1.8, x = (a.room + a.x / 100) * wide(), y = (a.y / 100) * high() + tall * a.s * a.cut;
    a.el.style.width = `${w}px`; a.el.style.fontSize = `${(w * (a.kind === 'cat' ? 0.5 : 0.36)).toFixed(1)}px`;
    a.el.style.transitionDuration = `${ms && !M.calm ? ms : 0}ms`;
    a.el.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - tall).toFixed(1)}px) scale(${a.s})`;
    a.el.style.zIndex = Math.round(a.y * 10) + (a.held ? 2000 : 0);
    a.bod.style.clipPath = a.cut && !a.held ? `inset(-60% -60% ${a.cut * 100}% -60%)` : '';
  }
  // They walk there, at their own pace
  function walk(a, x, y, o = {}) {
    const d = Math.hypot((x - a.x) * wide() + (o.room == null ? 0 : (o.room - a.room) * 100 * wide()), (y - a.y) * high()) / 100, token = ++a.token;
    const ms = o.now || M.calm ? 0 : Math.max(180, Math.min(1500, d / (a.kind === 'cat' ? 0.34 : 0.28)));
    if (o.room != null) a.room = o.room;
    const left = x < a.x;
    Object.assign(a, { x, y, s: o.s || 1, cut: o.cut || 0 });
    a.el.classList.toggle('left', left && a.kind !== 'twin');
    set(a, ms);
    if (ms) a.el.classList.add('walk');
    return new Promise((ok) => { C.after(ms, () => { if (a.token !== token) return; a.el.classList.remove('walk'); ok(); }); });
  }
  const soon = (a, ms, fn) => { const token = a.token; C.after(ms, () => { if (a.token === token && !a.held) fn(); }); };
  const pose = (a, ...names) => { a.el.className = a.el.className.replace(/ ?\bp-[\w-]+/g, ''); names.filter(Boolean).forEach((n) => a.el.classList.add(`p-${n}`)); };
  const prop = (a, html) => { a.el.querySelector('.prop').innerHTML = html || ''; };
  const run = (a, node, frames, ms, more) => { if (M.calm || !node) return null; const x = node.animate(frames, { duration: ms, easing: 'ease-in-out', ...more }); a.anims = (a.anims || []).concat(x); return x; };
  // They leave what they were doing
  function leave(a) {
    a.token += 1;
    (a.anims || []).forEach((x) => x.cancel());
    a.anims = [];
    if (a.stop) a.stop();
    a.stop = null; a.place = null; a.quiet = false; a.cut = 0;
    a.el.classList.remove('walk');
    pose(a); prop(a); face(a, 'happy');
  }

  // ---------- Places ----------
  const seated = (room, id) => list().filter((a) => a.room === room && a.place && a.place.id === id && !a.held);
  const spot = (p, n) => (side() ? p.side : p.up)[n];
  const taken = (room, id, n) => seated(room, id).find((a) => a.seat === n);
  async function go(a, room, id, n, o = {}) {
    const p = placeOf(room, id), seats = p.up.length;
    if (n == null) n = [...Array(seats).keys()].find((i) => !taken(room, id, i));
    if (n == null) { n = 0; const was = taken(room, id, 0); if (was === a) n = a.seat; else await out(was); }  // no room: somebody gets up
    leave(a);
    a.place = p; a.seat = n; a.quiet = !!o.quiet;
    const [x, y] = spot(p, n);
    a.room = o.room == null ? a.room : o.room;
    await walk(a, x, y, { room, cut: p.cut, now: o.now });
    if (a.place === p) act(a);
  }
  function out(a) { const x = a.x + (a.x > 50 ? -22 : 22); leave(a); return walk(a, x, floor(a.room)[1]); }
  const floor = (room) => { const f = R.rooms[room].floor2[side() ? 'side' : 'up']; return [f[0], f[1]]; };
  const act = (a) => { const fn = ACTS[a.place.id]; if (fn) a.stop = fn(a) || a.stop || null; follow(a); };
  const other = (a) => list().find((b) => b !== a && b.kind === 'twin' && b.room === a.room && !b.held);
  const pair = (a, id) => seated(a.room, id || a.place.id).find((b) => b !== a);

  // ---------- What each place asks ----------
  const jolt = (node) => { if (node) W.make('hop', node, true); };
  const crunch = (a) => { [0, 160, 320].forEach((d) => C.after(d, () => snd(a, () => W.note(190 + Math.random() * 90, 0, 0.07, 'square', 0.06)))); };
  const boingAt = (a, d) => soon(a, d, () => snd(a, () => W.note(260, 0, 0.22, 'sine', 0.14, 520)));
  // Two hands, one clap
  function five(a, b) {
    const [l, r] = a.x < b.x ? [a, b] : [b, a];
    [l, r].forEach((q, i) => { const had = q.el.className.match(/p-sit/); pose(q, had && 'sit', i ? 'five-r' : 'five-l'); face(q, 'laugh'); });
    soon(a, 330, () => { snd(a, () => { W.note(1500, 0, 0.05, 'square', 0.12); W.note(900, 0.01, 0.09, 'triangle', 0.2); C.after(160, () => M.sounds.giggle()); }); if (near(a)) W.bits(l.el, ['✨', '💛', '⭐'], 6, { up: true }); });
    [l, r].forEach((q) => soon(q, 1300, () => { pose(q, q.place && /sofa|read/.test(q.place.id) && 'sit'); face(q, pick(['starry', 'love', 'happy'])); soon(q, 1500, () => face(q, 'happy')); }));
  }
  const SNACKS = ['🥐', '🍓', '🍉', '🧀', '🍪', '🍌', '🎂', '🥕'];
  function eat(a, what, again) {
    prop(a, what); pose(a, 'eat'); face(a, 'tongue'); crunch(a);
    soon(a, 1500, () => { prop(a); pose(a); face(a, 'laugh'); if (near(a) && !a.quiet) W.bits(a.el, [what, '😋'], 4, { up: true }); });
    soon(a, 2900, () => face(a, 'happy'));
    if (again) soon(a, 7000, () => { a.quiet = true; eat(a, again(), again); });
  }
  const snack = (a) => (a.kind === 'cat' ? '🐟' : pick(SNACKS));
  const ACTS = {
    sofa(a) {
      pose(a, 'sit');
      snd(a, () => M.sounds.raspberry()); if (!a.quiet) jolt(el(a).firstElementChild);
      if (a.kind === 'cat') { nap(a); return; }
      const b = pair(a);
      if (b && b.kind !== 'cat' && !a.quiet) soon(a, 500, () => five(a, b));
    },
    // the swing and who pushes it
    swing(a) {
      const ropes = el(a).querySelector('.g-swing');
      if (a.seat === 1) { pose(a, 'push'); const b = pair(a); if (b) swing(b, 36, ropes); snd(a, () => C.k.say(T.pull)); } else { pose(a, 'sit'); swing(a, pair(a) ? 36 : 20, ropes); }
    },
    // the seesaw: with nobody at the other end it stays down, and the other one runs to it
    seesaw(a) {
      pose(a, 'sit');
      const plank = el(a).querySelector('.g-see'), b = pair(a);
      if (!b) {
        run(a, plank, [{ transform: `rotate(${a.seat ? 11 : -11}deg)` }, { transform: `rotate(${a.seat ? 11 : -11}deg)` }], 1000, { iterations: Infinity });
        run(a, a.bod, [{ translate: '0 7%' }, { translate: '0 7%' }], 1000, { iterations: Infinity });
        soon(a, 1100, () => { const c = other(a); if (c && !pair(a) && Date.now() - c.t > 2500) go(c, a.room, 'seesaw', 1 - a.seat); });
        return;
      }
      [a, b].forEach((q) => { (q.anims || []).forEach((x) => x.cancel()); q.anims = []; face(q, 'laugh'); });
      const [l, r] = a.seat ? [b, a] : [a, b], end = { iterations: Infinity, direction: 'alternate' };
      run(a, plank, [{ transform: 'rotate(-11deg)' }, { transform: 'rotate(11deg)' }], 850, end);
      run(a, l.bod, [{ translate: '0 8%' }, { translate: '0 -9%' }], 850, end); run(a, r.bod, [{ translate: '0 -9%' }, { translate: '0 8%' }], 850, end);
      for (let i = 0; i < 6; i++) boingAt(a, i * 850);
      const c = b; return () => { if (c.place && c.place.id === 'seesaw' && !c.held) C.after(60, () => { if (c.place && c.place.id === 'seesaw' && !pair(c)) ACTS.seesaw(c); }); };
    },
    lamp(a) { C.TAPS.lamp(el(a)); pose(a, 'up'); soon(a, 900, () => pose(a)); },
    jukebox(a) { if (C.h.playing) return; const all = C.inSpot('jukebox'); if (all.length) { C.big.play(all, Math.floor(Math.random() * all.length)); return; } W.make('dance', a.bod); face(a, 'laugh'); },
    table(a) {
      const b = pair(a);
      if (b && !a.quiet && a.kind === 'twin' && b.kind === 'twin') {     // cheers!
        [a, b].forEach((q) => { b.token += q === b ? 1 : 0; prop(q, '🥛'); pose(q, a.x < b.x === (q === a) ? 'five-l' : 'five-r'); face(q, 'laugh'); });
        soon(a, 420, () => snd(a, () => M.sounds.clink())); soon(a, 1500, () => { [a, b].forEach((q) => { prop(q); pose(q); face(q, 'surprised'); }); snd(a, () => M.sounds.raspberry()); });
        soon(a, 2200, () => { [a, b].forEach((q) => { face(q, 'laugh'); }); snd(a, () => M.sounds.giggle()); eat(a, snack(a), () => snack(a)); }); soon(b, 3200, () => eat(b, snack(b), () => snack(b)));
        return;
      }
      eat(a, snack(a), () => snack(a));
    },
    fridge(a) {
      const f = el(a), what = snack(a);
      f.classList.add('open'); snd(a, () => W.note(240, 0, 0.3, 'triangle', 0.12, 420)); pose(a, 'up'); face(a, 'surprised');
      soon(a, 1100, () => { f.classList.remove('open'); eat(a, what); });
      soon(a, 4200, () => { if (seated(a.room, 'table').length < 2) go(a, a.room, 'table'); });
      return () => f.classList.remove('open');
    },
    stove(a) { pose(a, 'push'); soon(a, 350, () => C.kitchen.cook()); },
    read(a) {
      pose(a, 'sit', 'hold'); if (a.kind === 'cat') { nap(a); return; }
      prop(a, `<svg viewBox="0 0 80 54"><path d="M40 10 Q20 0 4 6 V46 Q20 40 40 50 Q60 40 76 46 V6 Q60 0 40 10 Z" fill="${pick(['#ff8fab', '#7fd8f0', '#ffd23f', '#8bd450'])}" stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round"/><path d="M40 10 V50" stroke="#3a3a5c" stroke-width="3"/></svg>`);
      const b = pair(a), turn = () => { face(a, pick(['surprised', 'laugh', 'love', 'happy', 'starry'])); snd(a, () => M.sounds.flip()); soon(a, 4200, () => { a.quiet = true; turn(); }); };
      soon(a, 700, turn);
      if (b && !a.quiet && b.kind === 'twin') soon(a, 1500, () => { [a, b].forEach((q) => face(q, 'laugh')); snd(a, () => M.sounds.giggle()); if (near(a)) W.bits(b.el, ['😂', '📖'], 4, { up: true }); });
    },
    board(a) { prop(a, '🔎'); pose(a, 'hold'); face(a, 'surprised'); snd(a, () => [330, 311, 294, 277].forEach((f, i) => W.note(f, i * 0.22, 0.2, 'triangle', 0.12))); soon(a, 2600, () => { face(a, 'wink'); }); },
    bed1: (a) => bed(a), bed2: (a) => bed(a),
    wardrobe(a) {
      const d = el(a), all = C.inSpot('hats');
      d.classList.add('open'); snd(a, () => W.note(180, 0, 0.35, 'sawtooth', 0.05, 300));
      soon(a, 650, () => { if (all.length) { const had = C.hats.of(a); C.hats.wear(a, pick(all.filter((q) => q.x.hat !== had).concat(all.length < 2 ? all : [])).x.hat); } else { M.sounds.sneeze(); face(a, 'sneeze'); W.bits(d, ['🦋', '💨'], 3, { up: true }); C.invite('hats'); } });
      soon(a, 1700, () => d.classList.remove('open'));
      return () => d.classList.remove('open');
    },
    // she fits inside the trunk
    trunk(a) {
      const d = el(a);
      C.big.pupsAway(); d.classList.add('open'); pose(a, 'up'); face(a, 'laugh');
      soon(a, 700, () => { snd(a, () => M.sounds.pop()); a.el.classList.add('hid'); d.classList.remove('open'); boo(a); });
      return () => { a.el.classList.remove('hid', 'out'); d.classList.remove('open'); };
    },
  };
  function boo(a) { soon(a, 1500 + Math.random() * 1500, () => { const d = el(a); d.classList.add('open'); a.el.classList.add('out'); face(a, pick(['tongue', 'surprised', 'wink'])); snd(a, () => M.sounds.giggle()); soon(a, 1200, () => { a.el.classList.remove('out'); d.classList.remove('open'); a.quiet = true; boo(a); }); }); }
  function swing(a, deg, ropes) {
    (a.anims || []).forEach((x) => x.cancel()); a.anims = [];
    const tall = a.el.offsetHeight, box = ropes.getBoundingClientRect(), up = box.height * 0.86, o = { iterations: Infinity, direction: 'alternate' };
    a.bod.style.transformOrigin = `50% ${tall - up}px`; ropes.style.transformOrigin = '60px 10px';
    const go = [{ transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg}deg)` }];
    run(a, a.bod, go, 1000, o); run(a, ropes, go, 1000, o);
    face(a, deg > 25 ? 'laugh' : 'happy');
    for (let i = 0; i < 6; i++) soon(a, i * 1000, () => snd(a, () => W.note(i % 2 ? 440 : 330, 0, 0.3, 'sine', 0.1)));
    a.stop = () => { a.bod.style.transformOrigin = ''; };
  }
  const nap = (a) => { a.el.classList.add('p-nap'); if (a.kind === 'twin') face(a, 'sleep'); };
  function bed(a) {
    const b = list().find((q) => q !== a && !q.held && q.room === a.room && q.place && /^bed/.test(q.place.id));
    if (a.kind === 'cat') { pose(a, 'sit'); nap(a); return; }
    if (C.h.light.dark && !C.h.playing && a.kind === 'twin' && (a.quiet || !b)) { pose(a, 'sleep'); face(a, 'sleep'); return; }
    if (b && b.kind !== 'cat' && !a.quiet) { fight(a, b); return; }
    if (a.quiet) { pose(a, 'sit'); a.quiet = false; return; }
    jump(a, 4);
  }
  function jump(a, n) {
    face(a, 'laugh'); pose(a, 'up');
    run(a, a.bod, [{ translate: '0 0' }, { translate: '0 -34%', offset: 0.5 }, { translate: '0 0' }], 560, { iterations: n });
    for (let i = 0; i < n; i++) boingAt(a, i * 560);
    if (near(a)) W.bits(a.el, ['🪶', '✨', '🪶'], 6, { up: true });
    soon(a, n * 560 + 60, () => { pose(a, 'sit'); face(a, 'happy'); });
  }
  const PILLOW = '<svg viewBox="0 0 80 56"><path d="M8 10 Q40 2 72 10 Q78 28 72 46 Q40 54 8 46 Q2 28 8 10 Z" fill="#fff" stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round"/><path d="M18 20 q10 6 6 16 M62 20 q-10 6 -6 16" fill="none" stroke="#c9b6ff" stroke-width="3" stroke-linecap="round"/></svg>';
  // One on each bed: a pillow fight, and nobody wins
  function fight(a, b) {
    b.token += 1; (b.anims || []).forEach((x) => x.cancel()); b.anims = [];
    const [l, r] = a.x < b.x ? [a, b] : [b, a];
    [l, r].forEach((q, i) => {
      prop(q, PILLOW); pose(q, 'fight'); q.el.classList.toggle('p-turn', i > 0); face(q, 'laugh');
      const d = i ? -1 : 1;
      run(q, q.el.querySelector('.prop'), [{ translate: '0 0', rotate: '0deg' }, { translate: `${d * -40}% -30%`, rotate: `${d * -60}deg`, offset: 0.35 }, { translate: `${d * 190}% -60%`, rotate: `${d * 80}deg`, offset: 0.6 }, { translate: '0 0', rotate: '0deg' }], 900, { iterations: 4, delay: i * 450 });
      run(q, q.bod, [{ rotate: '0deg' }, { rotate: `${-d * 13}deg`, offset: 0.15 }, { rotate: '0deg', offset: 0.45 }, { rotate: '0deg' }], 900, { iterations: 4, delay: i * 450 + 100, transformOrigin: '50% 100%' });
    });
    for (let i = 0; i < 8; i++) soon(a, i * 450 + 480, () => { snd(a, () => W.note(150 + (i % 3) * 30, 0, 0.12, 'sine', 0.24, 80)); if (near(a)) W.bits((i % 2 ? l : r).el, ['🪶', '🪶', '✨'], 4, { up: true }); });
    soon(a, 4300, () => { snd(a, () => M.sounds.giggle()); [a, b].forEach((q) => { prop(q); pose(q, 'sit'); face(q, 'dizzy'); }); });
    [a, b].forEach((q) => soon(q, 6000, () => face(q, 'happy')));
  }
  // Put on the floor: beside her sister, a clap or a hug; beside the cat, a purr
  function ground(a) {
    const close = list().filter((b) => b !== a && b.room === a.room && !b.held && !b.place && Math.abs(b.x - a.x) < (side() ? 20 : 34) && Math.abs(b.y - a.y) < 16);
    const b = close.find((q) => q.kind !== 'cat'), c = close.find((q) => q.kind === 'cat') || (a.kind === 'cat' && b);
    if (a.kind === 'cat') { snd(a, meow); if (b) { face(b, 'love'); W.bits(b.el, ['💛'], 3, { up: true }); } return; }
    if (b) five(a, b); else if (c) { face(a, 'love'); snd(a, meow); W.bits(c.el, ['💛', '🎵'], 4, { up: true }); soon(a, 1800, () => face(a, 'happy')); } else if (a.kind === 'mon') trick(a); else { W.make('hop', a.bod, true); }
  }
  const meow = () => { W.note(620, 0, 0.32, 'triangle', 0.13, 380); W.note(900, 0.02, 0.18, 'sine', 0.06, 620); };
  const trick = (a) => a.b && a.b.perform(a.el.querySelector('.in'), a.data).catch(() => {});

  // ---------- A finger lifts them ----------
  function lift(a, e) {
    if (C.h.big || e.button) return;
    const x0 = e.clientX, y0 = e.clientY;
    let px = x0, py = y0, far = false, edge = 0, last = null;
    e.preventDefault();
    try { a.el.setPointerCapture(e.pointerId); } catch (err) { /* a finger that has already gone */ }
    const carry = () => {
      const box = C.h.stage.getBoundingClientRect(), x = px - box.left, y = py - box.top, tall = a.el.offsetHeight;
      a.room = C.h.at;
      a.x = ((x + C.h.line.scrollLeft) / wide() - a.room) * 100;
      a.y = ((Math.min(high() + tall * 0.2, y + tall * 0.62)) / high()) * 100;
      set(a);
      a.el.style.setProperty('--lean', `${Math.max(-26, Math.min(26, last == null ? 0 : (px - last) * 2.4))}deg`);
      last = px;
      const p = over(px, py);
      if (p !== a.over) { if (a.over) mark(a.over, false); a.over = p; if (p) { mark(p, true); M.sounds.tick(); } }
      const d = x < 24 ? -1 : x > wide() - 24 ? 1 : 0;                 // at the door: to the next room with her
      if (d !== edge) { edge = d; clearTimeout(a.door); if (d && R.rooms[C.h.at + d]) a.door = setTimeout(() => { if (a.held && C.h) C.walk(C.h.at + d); }, 420); }
    };
    const mv = (ev) => {
      px = ev.clientX; py = ev.clientY;
      if (!far && Math.hypot(px - x0, py - y0) > 9) {
        far = true;
        if (a.front) C.big.herdBack();
        leave(a); a.held = true; a.s = 1; pose(a, 'held'); face(a, pick(['surprised', 'laugh'])); M.sounds.boing(); a.el.classList.add('held');
      }
      if (far) carry();
    };
    a.carry = () => { if (far) carry(); };
    const end = () => {
      ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => a.el.removeEventListener(n, n === 'pointermove' ? mv : end));
      clearTimeout(a.door); a.t = Date.now();
      if (!C.h) return;
      if (!far) { tap(a); return; }
      if (a.over) mark(a.over, false);
      const p = a.over; a.over = null; a.held = false; a.el.classList.remove('held'); pose(a); a.el.style.setProperty('--lean', '0deg');
      drop(a, p, px);
    };
    a.el.addEventListener('pointermove', mv); a.el.addEventListener('pointerup', end); a.el.addEventListener('pointercancel', end);
  }
  const mark = (p, on) => { const x = C.h.root.querySelector(`[data-room="${C.h.at}"] [data-t="${p.el}"]`); if (x) x.classList.toggle('want', on); };
  function over(x, y) {
    let best = null, far = 1e9;
    for (const p of R.rooms[C.h.at].places) {
      const r = C.h.root.querySelector(`[data-room="${C.h.at}"] [data-t="${p.el}"]`).getBoundingClientRect(), tall = p.el === 'rug' ? 70 : p.el === 'table' || p.el === 'seesaw' ? 46 : 8;
      if (x < r.left - 8 || x > r.right + 8 || y < r.top - tall || y > r.bottom + 10) continue;
      const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
      if (d < far) { far = d; best = p; }
    }
    return best;
  }
  function drop(a, p, px) {
    face(a, 'happy');
    if (p) {                                                            // the free seat nearest to the finger
      const box = C.h.stage.getBoundingClientRect(), order = p.up.map((_, i) => i).sort((m, n) => Math.abs(box.left + spot(p, m)[0] * wide() / 100 - px) - Math.abs(box.left + spot(p, n)[0] * wide() / 100 - px));
      const n = order.find((i) => !taken(a.room, p.id, i));
      return go(a, a.room, p.id, n == null ? undefined : n);
    }
    const [top, low] = floor(a.room), y = Math.max(top, Math.min(low, a.y)), fall = y - a.y;
    a.x = Math.max(9, Math.min(91, a.x));
    const token = ++a.token;
    a.y = y; set(a, Math.max(120, Math.min(420, fall * 9)));
    follow(a);
    C.after(M.calm ? 0 : 240, () => { if (a.token !== token) return; if (fall > 8) snd(a, () => W.note(160, 0, 0.12, 'sine', 0.2, 90)); ground(a); });
    return Promise.resolve();
  }
  function tap(a) {
    a.quiet = false;
    if (a.kind === 'cat') { snd(a, meow); a.el.classList.remove('p-nap'); W.make('hop', a.bod, true); W.bits(a.el, ['💛', '🎵'], 4, { up: true }); return; }
    if (a.kind === 'mon') { if (a.home) C.big.front(a); else { M.sounds.boing(); trick(a); } return; }
    if (a.el.classList.contains('p-sleep')) { leaveBed(a); C.k.say(T.awake); return; }
    if (a.place && a.place.id === 'trunk') { M.sounds.boing(); out(a); return; }
    const f = pick(['laugh', 'surprised', 'tongue', 'wink', 'love', 'starry', 'sneeze']);
    face(a, f); (f === 'sneeze' ? M.sounds.sneeze : f === 'tongue' ? M.sounds.raspberry : M.sounds.giggle)();
    if (a.place && a.place.id === 'swing' && !a.seat) { swing(a, 36, el(a).querySelector('.g-swing')); return; }
    if (a.place && /^bed/.test(a.place.id)) { jump(a, 3); return; }
    W.make(pick(['hop', 'wave']), a.bod, true); soon(a, 2200, () => face(a, 'happy'));
  }
  function leaveBed(a) { const p = a.place, n = a.seat; pose(a); a.place = p; a.seat = n; jump(a, 3); C.after(9000, () => { if (a.place === p && !a.held && !C.h.playing) { a.quiet = true; bed(a); } }); }

  // ---------- Coming in, and going from room to room: they run through the door behind her ----------
  function start() {
    C.h.folk = [];
    [0, 1].forEach((i) => born(`t${i}`, 'twin', rig(i), C.h.at, 40 + i * 20, 90));
    born('cat', 'cat', CAT, C.h.at, side() ? 24 : 72, floor(C.h.at)[1]);
    C.h.homes = {};
    settle(true);
  }
  // Each room remembers where she left them
  function settle(now) {
    const n = C.h.at, was = C.h.homes[n], to = [0, 1].map((i) => (was && was[i]) || { p: R.rooms[n].home[i][0], s: R.rooms[n].home[i][1] });
    if (to[0].p && to[0].p === to[1].p && to[0].s === to[1].s) { const free = R.rooms[n].home.find(([p, s]) => p !== to[0].p || s !== to[0].s); to[1] = { p: free[0], s: free[1] }; }
    [0, 1].forEach((i) => {
      const a = twin(i), at = to[i];
      if (a.held) return;
      C.after(now ? 0 : i * 170, () => { if (a.held || C.h.at !== n) return; if (at.p) go(a, n, at.p, at.s, { quiet: true, now }); else { leave(a); walk(a, at.x, at.y, { room: n, now }); } });
    });
    const c = cat();
    if (c.held) return;
    if (now) { set(c); return; }
    leave(c); C.after(420, () => { if (C.h.at === n && !c.held) walk(c, side() ? 30 : 70, floor(n)[1], { room: n }); });
  }
  function moved(n, was) {
    if (was >= 0) C.h.homes[was] = [0, 1].map((i) => { const a = twin(i); return a.held || a.room !== was ? null : a.place ? { p: a.place.id === 'trunk' ? `bed${i + 1}` : a.place.id, s: a.seat } : { x: a.x, y: a.y }; });
    if (guest() && !guest().held) gone(guest());
    // from the door she came through
    [twin(0), twin(1), cat()].forEach((a, i) => { if (a.held) return; leave(a); if (Math.abs(a.room - n) > 1) { a.room = n; a.x = was < n ? -14 - i * 8 : 114 + i * 8; a.y = floor(n)[1]; set(a); } });
    settle(false);
  }
  // The cat goes where something happens
  function follow(a) { const c = cat(); if (a === c || c.held || c.place || a.room !== C.h.at || Date.now() - c.t < 9000) return; C.after(800, () => { if (c.held || c.place || a.room !== c.room || a.held) return; const [top, low] = floor(a.room), x = a.x + (a.x > 55 ? -17 : 17) * (side() ? 0.7 : 1); walk(c, Math.max(8, Math.min(92, x)), Math.max(top, Math.min(low, (a.place ? low : a.y) + 1))); }); }

  // ---------- A visit: one of her monsters knocks, comes in, and tries everything ----------
  const guest = () => list().find((a) => a.kind === 'mon' && !a.home);
  function gone(a) { leave(a); a.el.remove(); C.h.folk = list().filter((x) => x !== a); }
  async function visit(which, to) {
    const all = C.inSpot('garden'), mine = C.h, n = C.h.at;
    if (guest() || !all.length || R.rooms[n].out || C.h.big) return null;
    const g = which || pick(all);
    try { await C.bring(g.b.files); } catch (e) { return null; }
    if (C.h !== mine || C.h.at !== n || guest() || !C.art(g)) return null;
    [0, 0.18, 0.36].forEach((d) => W.note(170, d, 0.08, 'triangle', 0.22));
    const left = Math.random() < 0.5, a = born(`m${Date.now()}`, 'mon', C.art(g), n, left ? -14 : 114, floor(n)[1]);
    a.b = g.b; a.data = g.x;
    await walk(a, left ? 16 : 84, floor(n)[1] - 2);
    if (which) C.say(T.hello);
    if (!to) { [0, 1].forEach((i) => { const q = twin(i); if (!q.held && !q.el.classList.contains('p-sleep')) { face(q, 'starry'); soon(q, 1600, () => face(q, 'happy')); } }); }
    const free = R.rooms[n].places.filter((p) => !/stove|wardrobe|lamp|jukebox|board/.test(p.id) && seated(n, p.id).length < p.up.length);
    soon(a, 900, () => { if (to) to(a); else if (free.length) go(a, n, pick(free).id); else trick(a); });
    const bye = () => C.after(15000, () => { if (!list().includes(a)) return; if (a.held || Date.now() - a.t < 12000 || C.h.big) { bye(); return; } leave(a); walk(a, a.x < 50 ? -16 : 116, floor(n)[1]).then(() => gone(a)); });
    bye();
    return a;
  }
  // What nobody moves moves by itself: now and then one of the twins thinks of something
  function life() {
    if (C.h.big || C.h.playing || list().some((a) => a.held)) return;
    const night = R.rooms[C.h.at].id === 'bedroom' && C.h.light.dark, a = twin(Math.random() < 0.5 ? 0 : 1);
    if (night || Date.now() - a.t < 14000 || a.room !== C.h.at) return;
    const free = R.rooms[C.h.at].places.filter((p) => !/stove|lamp|jukebox|trunk|wardrobe/.test(p.id) && p !== a.place && seated(C.h.at, p.id).length < p.up.length);
    if (free.length) go(a, C.h.at, pick(free).id, null);
  }
  function resize() { list().forEach((a) => { if (a.held) return; if (a.place) { [a.x, a.y] = spot(a.place, a.seat); } else if (!a.home) { const [top, low] = floor(a.room); a.y = Math.max(top, Math.min(low, a.y)); } set(a); }); }
  return { start, moved, resize, visit, life, guest, all: list, twin, cat, born, gone, set, walk, go, leave, pose, prop, face, soon, trick, rig, near, eat, tap, side, carry: () => list().forEach((a) => a.held && a.carry && a.carry()) };
};
