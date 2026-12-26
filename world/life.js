// The life of a corner, the same for every one: what the prizes do by themselves, how they greet who comes, what a visitor
// and its hosts do together, and the moment a corner grows (6 prizes, 12, all of them).
//   WorldLife.start(room)          little things, now and then: at most two moving at once, nothing with "reduce motion"
//   WorldLife.greet(room, el)      everybody turns to `el` and hops
//   WorldLife.gather(room, guest)  the nearest hosts come and dance, sing or make a tower with the guest: another one each time
//   WorldLife.grew(room, from, to) → Promise: the landmark grows before her eyes, and from 12 a party
//   WorldLife.first(room, seat)    → Promise: the first corner of all, what a shadow is; then it jumps into `seat` (▶️)
//   WorldLife.already(list, home)  → Promise: who came over from a game's last album, all at once; home(corner) = [x, y], where they run to
//   WorldLife.wake(el)             stops what `el` was doing by itself (she has touched it)
// Travelling uses the CSS property `translate` and gestures use `transform`, on the drawing inside the button: the place a
// corner gave to its prize is never touched. A corner can offer a toy: an element with data-toy="<trick>".
window.WorldLife = (() => {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = {
    6: L('Ja en teniu sis! Mirau com creix!', '¡Ya tenéis seis! ¡Mirad cómo crece!', 'You\'ve got six! Look how it\'s growing!'),
    12: L('Ja en teniu dotze! Festa grossa!', '¡Ya tenéis doce! ¡Fiesta!', 'You\'ve got twelve! Party time!'),
    here: L('Mirau qui ja ha arribat!', '¡Mirad quién ha llegado ya!', 'Look who\'s already here!'),
    first: L('Jugau una partida i vendrà!', '¡Jugad una partida y vendrá!', 'Play a round and it\'ll come!'),
    all: L('Ja els teniu tots! Festa grossa!', '¡Ya los tenéis todos! ¡Fiesta!', 'You\'ve got them all! Party time!'),
  };
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const body = (el) => el.firstElementChild;
  const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, b: r.bottom }; };
  // The prizes she has, on the screen now (a yard can have more meadows), not travelling nor under her finger
  const here = (r, guests) => [...r.stage.querySelectorAll('.w-prize:not(.w-lv0):not(.w-away)')].filter((el) => {
    if ((!guests && el.dataset.from) || el.dataset.moved || !body(el)) return false;
    const m = mid(el);
    return m.w && m.x > 0 && m.x < innerWidth;
  });
  const near = (list, el) => { const a = mid(el); return list.filter((x) => x !== el).sort((p, q) => Math.hypot(mid(p).x - a.x, mid(p).y - a.y) - Math.hypot(mid(q).x - a.x, mid(q).y - a.y)); };

  function move(el, frames, ms, opts) {
    const b = el && el.isConnected && body(el);
    if (!b || M.calm || !b.animate) return Promise.resolve();
    b.style.transformOrigin = '50% 90%';
    const a = b.animate(frames, { duration: ms, easing: 'ease-in-out', ...opts });
    (el._life = (el._life || []).filter((x) => x.playState !== 'finished' || x.effect.getTiming().fill === 'forwards')).push(a);
    return new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, ms + ((opts && opts.delay) || 0) + 200); });
  }
  // A trip of its own (to the toy) ends here too: whoever wakes it takes it from where it stands
  function wake(el) { (el._life || []).forEach((a) => a.cancel()); el._life = []; const trip = el._trip; el._trip = null; if (trip) trip(); }

  // ---------- By themselves ----------
  const turnTo = (d, x) => ({ transform: `rotate(${d * 8}deg) translateX(${d * (x || 5)}%)` });
  const STILL = { transform: 'none' };
  const ACTS = {
    look(r, a, all) {              // two neighbours turn to each other and nod
      const b = near(all, a)[0];
      if (!b) return ACTS.stroll(r, a);
      const d = Math.sign(mid(b).x - mid(a).x) || 1, nod = (k) => [STILL, { ...turnTo(k), offset: 0.16 }, { ...turnTo(k, 9), offset: 0.3 }, { ...turnTo(k), offset: 0.44 }, { transform: `rotate(${k * 8}deg) translate(${k * 5}%, -9%)`, offset: 0.6 }, { ...turnTo(k), offset: 0.82 }, STILL];
      return Promise.all([move(a, nod(d), 2600), move(b, nod(-d), 2600, { delay: 260 })]);
    },
    nap(r, a) {                    // sinks a little and breathes
      W.bits(a, ['z', 'z', 'Z'], 3, { up: true, each: 800, y: 0.1, color: '#6b5bd6' });
      const low = 'rotate(5deg) scale(1.05, .9)', up = 'rotate(5deg) scale(1.02, .95)';
      return move(a, [STILL, { transform: low, offset: 0.14 }, { transform: up, offset: 0.32 }, { transform: low, offset: 0.5 }, { transform: up, offset: 0.68 }, { transform: low, offset: 0.84 }, { transform: 'scale(.96, 1.08)', offset: 0.94 }, STILL], 3600);
    },
    stroll(r, a) {                 // a few steps there and back
      const m = mid(a), d = m.x < innerWidth / 2 ? 1 : -1;
      return move(a, [0, 14, 26, 26, 14, 0].map((x, i) => ({ transform: `translate(${d * x}%, ${i % 2 ? -8 : 0}%) rotate(${i % 2 ? d * 5 : 0}deg)` })), 2200);
    },
    wave: (r, a) => W.make('wave', body(a), true),
    async toy(r, a) {              // goes to the corner's toy (a fountain, a swing), plays with it and comes back
      const toy = r.stage.querySelector('[data-toy]');
      if (!toy) return ACTS.stroll(r, a);
      const m = mid(a), t = mid(toy), side = m.x < t.x ? -1 : 1, x = t.x + side * (t.w * 0.42) - m.x, y = t.b - m.b;
      const to = { translate: `${x}px ${y}px` }, z = a.style.zIndex;
      a.style.zIndex = '105'; a.classList.add('w-out');
      const trip = (a._trip = () => { a.style.zIndex = z; a.classList.remove('w-out'); }), mine = () => !r.dead && a._trip === trip; // nobody has called it meanwhile
      const step = Array.from({ length: 7 }, (_, i) => ({ transform: `translateY(${i % 2 ? -16 : 0}%)` }));
      move(a, step, 900);
      await move(a, [{ translate: '0px 0px' }, to], 900, { fill: 'forwards' });
      if (mine() && !r.together) { W.make(W.TRICKS.includes(toy.dataset.toy) ? toy.dataset.toy : 'hop', toy.firstElementChild || toy, true); await move(a, [STILL, { transform: 'translateY(-34%) rotate(-10deg)' }, STILL, { transform: 'translateY(-34%) rotate(10deg)' }, STILL], 1300); }
      if (mine() && a.isConnected) { move(a, step, 900); await move(a, [to, { translate: '0px 0px' }], 900, { fill: 'forwards' }); }
      if (a._trip === trip) wake(a);
    },
  };
  function start(r) {
    if (M.calm || r.def.life === false) return;
    let last = '', acting = false;
    r.api.every(1500, async () => {
      const all = here(r, true);
      if (acting || !all.length) return;
      const kinds = ['look', 'look', 'nap', 'stroll', 'wave', ...(r.stage.querySelector('[data-toy]') ? ['toy', 'toy'] : [])].filter((k) => k !== last);
      last = M.pick(kinds);
      acting = true;
      try { await ACTS[last](r, M.pick(last === 'toy' ? here(r) : all) || all[0], all); } finally { acting = false; }
    });
  }

  // ---------- Together ----------
  function greet(r, el) {
    if (M.calm || !el || !el.isConnected) return;
    const at = mid(el);
    near(here(r, true), el).slice(0, 14).forEach((x, i) => {
      wake(x);
      const d = Math.sign(at.x - mid(x).x), t = `rotate(${d * 9}deg)`;
      move(x, [STILL, { transform: t, offset: 0.15 }, { transform: `${t} translateY(-26%)`, offset: 0.3 }, { transform: `${t} scale(1.08, .9)`, offset: 0.44 }, { transform: `${t} translateY(-20%)`, offset: 0.6 }, { transform: t, offset: 0.76 }, STILL], 1500, { delay: 120 + i * 60 });
    });
  }

  let turn = 0;
  const chord = () => [523, 659, 784, 1047].forEach((f, i) => W.note(f, i * 0.03, 0.9, 'triangle', 0.13));
  async function gather(r, guest) {
    if (r.together || r.busy || !guest.isConnected) return;
    const hosts = near(here(r), guest).slice(0, 3), team = [...hosts, guest];
    if (M.calm || !hosts.length) { W.make(['dance', 'sing', 'wave'][turn++ % 3], body(guest)); return; }
    r.together = true;
    team.forEach(wake);
    const kind = ['dance', 'song', 'tower'][turn++ % 3], stage = r.stage.getBoundingClientRect(), g = mid(guest), zs = team.map((x) => x.style.zIndex);
    const at = team.map(mid), wide = Math.min(Math.max(...at.map((m) => m.w)) * 1.02, stage.width / team.length), span = wide * (team.length - 1);
    const left = stage.left + Math.min(Math.max(g.x - stage.left - span / 2, wide / 2), stage.width - wide / 2 - span);
    // A row on the guest's floor with the guest in the middle; or a tower, with the guest on top
    const centre = left + span / 2, floor = Math.min(g.b, stage.bottom - 4);
    let high = 0;
    const spot = team.map((x, i) => {
      if (kind !== 'tower') { const place = { 2: [1, 0], 3: [0, 2, 1], 4: [0, 2, 3, 1] }[team.length]; return { x: left + wide * place[i] - at[i].x, y: floor - at[i].b }; }
      const y = floor - high - at[i].b;
      high += at[i].h * 0.72;
      return { x: centre - at[i].x, y };
    });
    const go = (i, back, ms) => {
      const a = { translate: '0px 0px' }, b = { translate: `${spot[i].x}px ${spot[i].y}px` };
      move(team[i], Array.from({ length: 5 }, (_, k) => ({ transform: `translateY(${k % 2 ? -14 : 0}%)` })), ms);
      return move(team[i], back ? [b, a] : [a, b], ms, { fill: 'forwards' });
    };
    const all = (frames, ms, opts) => Promise.all(team.map((x, i) => move(x, typeof frames === 'function' ? frames(i) : frames, ms, opts)));
    const on = () => !r.dead && r.together;
    try {
      team.forEach((x, i) => { x.style.zIndex = String(122 + i); x.classList.add('w-out'); });
      if (kind === 'tower') {
        for (let i = 0; i < team.length && on(); i++) { await go(i, false, 520); W.note(262 * [1, 1.26, 1.5, 2][i], 0, 0.28, 'triangle', 0.2); move(team[i], [STILL, { transform: 'scale(1.12, .86)' }, STILL], 220); }
        if (on()) { [330, 392, 330, 392].forEach((f, k) => W.note(f, k * 0.32, 0.2, 'sine', 0.12)); await all((i) => [0, 1, -1, 1, -1, 0].map((k) => ({ transform: `translateX(${k * i * 5}%) rotate(${k * i * 3}deg)` })), 1500); }
        if (on()) { chord(); W.bits(guest, ['⭐', '✨', '💛'], 9); await all((i) => [STILL, { transform: `translateY(${-10 - i * 5}%)` }, { transform: 'scale(1.05, .93)' }, STILL], 700); }
      } else {
        await Promise.all(team.map((x, i) => go(i, false, 780)));
        if (kind === 'dance') {
          for (let k = 0; k < 2 && on(); k++) { W.make('dance', body(guest)); hosts.forEach((x) => W.make('dance', body(x), true)); await nap(1950); }
        } else {
          const order = [...team].sort((p, q) => mid(p).x - mid(q).x), notes = [0, 2, 4, 5].map((k) => W.SCALE[k]);
          for (let k = 0; k < order.length * 2 && on(); k++) { // one note each, twice (there and back)
            const i = k < order.length ? k : order.length * 2 - 1 - k;
            W.note(notes[i], 0, 0.42, 'triangle', 0.2);
            W.bits(order[i], ['♪'], 1, { up: true, y: 0, color: '#9b5de5' });
            move(order[i], [STILL, { transform: 'translateY(-24%) scale(.96, 1.08)' }, { transform: 'scale(1.08, .92)' }, STILL], 420);
            await nap(330);
          }
        }
        if (on()) { chord(); W.bits(guest, ['💛', '⭐', '💜'], 9); await all([STILL, { transform: 'translateY(-34%)' }, { transform: 'scale(1.08, .9)' }, STILL], 620); }
      }
      if (on()) await Promise.all(team.map((x, i) => go(i, true, 620)));
    } finally {
      team.forEach((x, i) => { wake(x); x.style.zIndex = zs[i]; x.classList.remove('w-out'); });
      r.together = false;
    }
  }

  // ---------- The very first corner: what a shadow is, told with no words to read ----------
  // Play ▶️, win ⭐, a parcel comes 🎁, and the shadow shows for a moment who it is. Then it jumps into ▶️. A tap goes on.
  async function first(r, seat) {
    const t = r.api.target(), own = r.def.words || {}, line = (own.next || [])[0] || T.first;
    if (!t || r.dead) return;
    r.busy = true;
    const box = document.createElement('div');
    box.className = 'c-moment c-first';
    box.innerHTML = `<div class="f-who">${W.pic(r.id, t.id, 0)}<div class="f-lit">${W.pic(r.id, t.id, 1)}</div></div><div class="f-steps">${(own.steps || ['▶️', '⭐', '🎁']).map((x) => (x === '▶️' ? `<button aria-label="${document.querySelector('.c-play span').textContent}">▶️</button>` : `<i aria-hidden="true">${x}</i>`)).join('')}</div><p class="m-word">${M.t(line)}</p>`;
    box.prepend(window.WorldArrival.rays('', 'rgba(255, 210, 63, .5)')); const free = window.WorldCool.hold();
    r.stage.parentElement.appendChild(box);
    const who = box.querySelector('.f-who'), lit = box.querySelector('.f-lit'), steps = [...box.querySelector('.f-steps').children], play = box.querySelector('.f-steps button');
    if (play) play.onclick = (e) => { e.stopPropagation(); r.api.go(); };   // ▶️ is ▶️ everywhere: it starts the game
    let skip = false;
    const tap = new Promise((ok) => { box.onclick = () => { skip = true; ok(); }; }), rest = (ms) => (skip || r.dead ? null : Promise.race([tap, nap(ms)]));
    const act = (el, frames, ms) => { if (!M.calm && el.animate) el.animate(frames, { duration: ms, easing: 'ease-in-out' }); };
    const wobble = [STILL, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, STILL];
    M.speak(M.spoken(M.t(line)), M.lang);
    act(who, wobble, 800);
    await rest(900);
    for (let i = 0; i < steps.length && !skip && !r.dead; i++) {
      steps[i].classList.add('on');
      W.note([392, 523, 659][i], 0, 0.3, 'triangle', 0.18);
      act(steps[i], [{ transform: 'scale(.4)' }, { transform: 'scale(1.35)' }, STILL], 420);
      act(who, wobble, 600);
      await rest(650);
    }
    if (!skip && !r.dead) {
      await Promise.race([tap, M.fly(steps[2], who, { html: steps[2].textContent, size: 46, ms: 480 })]);
      lit.classList.add('on');
      chord(); W.bits(who, ['✨', '⭐', '💛'], 10);
      act(who, [STILL, { transform: 'scale(1.1, .86)' }, { transform: 'translateY(-20%) scale(.96, 1.08)' }, { transform: 'scale(1.08, .92)' }, STILL], 700);
      await rest(1700);
      lit.classList.remove('on'); // back to a shadow: this is who she plays for
      await rest(500);
    }
    if (!r.dead && !skip) M.fly(who, seat, { html: `<span style="display:block;width:70px">${W.pic(r.id, t.id, 0)}</span>`, ms: 560, scale: 0.5 });
    free(); box.remove();
    r.busy = false;
  }

  // ---------- Already here: what she had won before the island ----------
  // They pop up one after another, all on one screen, and hop together. The first tap shows them all, the next one goes on.
  async function already(list, home) {
    const box = document.createElement('div'), n = list.length;
    box.className = 'c-moment c-here';
    box.innerHTML = `<p class="m-word">${M.t(T.here)}</p><div class="h-all"></div>`;
    document.body.appendChild(box); box.prepend(window.WorldArrival.rays('', 'rgba(255, 210, 63, .5)'));
    const all = box.lastElementChild, side = innerWidth > innerHeight, w = Math.min(560, side ? innerWidth * 0.6 : innerWidth - 32), h = innerHeight - (side ? 60 : box.querySelector('.m-word').offsetHeight + 90);
    let cell = 0, cols = 1;
    for (let c = 1; c <= n; c++) { const s = Math.min(118, w / c, h / Math.ceil(n / c) / 1.12); if (s > cell) { cell = s; cols = c; } }
    all.style.cssText = `width:${Math.ceil(cell * cols) + 1}px;--h:${cell}px`;
    all.innerHTML = list.map((x) => `<span>${W.pic(x.corner, x.id, x.level)}</span>`).join('');
    const them = [...all.children];
    let taps = 0, tapped, wait = [];
    const go = new Promise((r) => { tapped = r; }), rest = (ms) => (taps ? null : new Promise((r) => { wait.push(r); setTimeout(r, ms); }));
    let shown = false;
    box.onclick = () => { taps++; wait.splice(0).forEach((f) => f()); if (shown) tapped(); };
    M.speak(M.spoken(M.t(T.here)), M.lang);
    if (!M.calm) them.forEach((x) => { x.style.opacity = 0; });
    await rest(700);
    for (let i = 0; i < n; i++) {
      them[i].style.opacity = '';
      if (!taps) W.note(W.SCALE[i % 6] * (i % 12 > 5 ? 1.5 : 1), 0, 0.22, 'triangle', 0.16);
      if (!M.calm && !taps) them[i].animate([{ transform: 'translateY(40%) scale(.1)' }, { transform: 'translateY(-14%) scale(1.15)', offset: 0.6 }, STILL], { duration: 380, easing: 'ease-out' });
      await rest(Math.min(260, 2600 / n));
    }
    await nap(M.calm || taps ? 0 : 250);
    shown = true;
    chord(); M.buzz([30, 40, 80]); M.confetti();
    if (!M.calm) them.forEach((x, i) => x.animate([STILL, { transform: 'translateY(-24%)' }, { transform: 'scale(1.08, .9)' }, STILL], { duration: 620, delay: (i % cols) * 60, easing: 'ease-in-out' }));
    await Promise.race([go, nap(5000)]);
    them.slice(0, 8).forEach((x, i) => { const [px, py] = home(list[i].corner), to = document.createElement('i'); to.style.cssText = `position:fixed;left:${px - 20}px;top:${py - 20}px;width:40px;height:40px;pointer-events:none`; document.body.appendChild(to); M.fly(x, to, { ms: 620 + i * 50, scale: 0.4 }); setTimeout(() => to.remove(), 1500); });
    box.remove();
  }

  // ---------- The corner grows ----------
  async function grew(r, from, to) {
    const total = r.def.prizes.length, goal = [6, 12, total].filter((n) => n <= total && from < n && to >= n).pop();
    if (!goal || r.dead) return;
    const party = goal >= 12 || goal === total, line = goal === total ? T.all : T[goal];
    r.busy = true;
    await nap(M.calm ? 300 : 1500);  // first the newcomer has its moment
    if (r.dead) return;
    const box = document.createElement('div'), gold = Object.values(r.levels).filter((l) => l === 3).length, look = (have) => r.landmark({ have, total, gold });
    box.className = 'c-moment';
    box.innerHTML = `<div class="m-land"><div>${look(from)}</div></div><p class="m-word" hidden><b>${goal === total ? '🏆' : '🌟'} ${to}</b>${M.t(line)}</p>`;
    const land = box.firstElementChild, free = window.WorldCool.hold();
    box.prepend(window.WorldArrival.rays('', 'rgba(255, 210, 63, .5)')); r.stage.parentElement.appendChild(box);
    const tap = new Promise((ok) => { box.onclick = ok; });
    await nap(M.calm ? 0 : 450);
    for (let i = 0; i < 3 && !r.dead; i++) { W.note(262 + i * 90, 0, 0.3, 'triangle', 0.18, 392 + i * 120); await move(land.parentElement, [STILL, { transform: `scale(${1.03 + i * 0.03}, ${0.94 - i * 0.02})` }, { transform: `scale(${0.98 - i * 0.02}, ${1.07 + i * 0.04})` }, STILL], 380); }
    if (r.dead) return;
    body(land).innerHTML = look(to);
    chord(); M.buzz([30, 40, 80]);
    W.bits(land, ['⭐', '✨', '💛'], 14);
    move(box, [{ transform: 'scale(.7)' }, { transform: 'scale(1.16, 1.24)', offset: 0.5 }, { transform: 'scale(1.04, .95)', offset: 0.75 }, STILL], 800);
    box.querySelector('.m-word').hidden = false;
    M.speak(M.spoken(M.t(line)), M.lang);
    await Promise.race([tap, nap(3400)]);
    free(); box.remove();
    if (party && !r.dead) {
      M.confetti();
      const all = here(r, true).slice(0, 14);
      for (let k = 0; k < 2 && !r.dead; k++) { all.forEach((x, i) => { wake(x); W.make('dance', body(x), i > 0); }); await nap(M.calm ? 300 : 1950); }
    }
    r.busy = false;
  }
  return { start, greet, gather, grew, first, already, wake };
})();
