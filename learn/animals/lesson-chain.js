// 5. Qui menja qui: a place where everybody eats somebody. She sees each one eat, then lifts one kind out with her finger, into the
// basket, and time runs before her eyes: days and nights go by and the whole place changes. She lets them out and it mends. In the
// mission she says first what will happen; then time runs and she sees it. And when a place is broken, she finds who has to come back.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    eat: L('Toca cada ésser viu. Què menja?', 'Toca cada ser vivo. ¿Qué come?', 'Tap each living thing. What does it eat?'),
    away: L('Treu-ne un amb el dit, i mira què passa.', 'Saca uno con el dedo, y mira qué pasa.', 'Lift one out with your finger, and see what happens.'),
    put: L('Obre la cistella, i tornaran.', 'Abre la cesta, y volverán.', 'Open the basket, and they will come back.'),
    party: L('La mar és plena de vida!', '¡El mar está lleno de vida!', 'The sea is full of life!'),
  };
  // where each one of a chain can stand: up to eight places, the first ones are the usual ones
  const row = (y, n, dx = 0) => Array.from({ length: n }, (_, i) => [8 + dx + i * (84 / (n - 1)), y + (i % 2) * 3]);
  const mix = (a) => [3, 0, 5, 1, 6, 2, 4, 7].map((i) => a[i]).filter(Boolean);
  const SPOTS = {
    sea: [[mix(row(91, 7)), 21, 'sway'], [mix(row(98, 8, 4)), 14, 'breathe'], [[[30, 56], [64, 48], [84, 62], [16, 42], [48, 38], [74, 34], [40, 70], [90, 44]], 21, 'swim'], [[[62, 78], [24, 72]], 34, 'swim']],
    wood: [[[[16, 90], [58, 92], [36, 88], [80, 91], [24, 98], [68, 99], [46, 98], [90, 98], [8, 97], [54, 86], [74, 86], [30, 93]], 6, 'still'], [mix(row(97, 8, 2)), 17, 'breathe'], [[[26, 50], [78, 46]], 21, 'breathe']],
    islet: [[mix(row(98, 7)), 21, 'sway'], [mix(row(88, 8, 3)), 17, 'breathe'], [[[30, 72], [66, 70], [84, 80], [12, 78], [50, 64], [76, 60], [44, 80], [92, 66]], 25, 'breathe'], [[[58, 34], [20, 30]], 27, 'fly']],
    salt: [[[[14, 72], [48, 90], [80, 74], [30, 84], [64, 80], [90, 92], [8, 94]], 17, 'swim'], [[[34, 94], [70, 96], [54, 74], [16, 86], [86, 84], [44, 82], [26, 76], [94, 76]], 13, 'swim'], [[[28, 66], [72, 64]], 30, 'breathe']],
  };
  const HOWMANY = [{ 0: 0, 1: 2, 2: 5, 4: 7 }, { 0: 0, 1: 1, 2: 3, 4: 8 }, { 0: 0, 1: 1, 2: 2, 4: 8 }, { 0: 0, 1: 1, 2: 1, 4: 2 }];
  // what is counted of the holm oak is its acorns: they pile up when nobody eats them
  const what = (c, i) => (c.id === 'wood' && !i ? 'gla' : c.who[i]);
  let chain = null, pop = [], trees = [], gone = -1, tapped = null, lifting = null;
  const many = (i, level) => (chain.id === 'wood' && !i ? { 0: 0, 1: 1, 2: 4, 4: 12 } : i === chain.who.length - 1 && i > 1 ? { 0: 0, 1: 1, 2: 1, 4: 2 } : HOWMANY[i])[level];

  function build(c, away = -1) {
    chain = c; gone = away; tapped = lifting = null;
    R.scene(c.place, { without: c.who });
    if (c.id === 'sea') R.put('dofi', { x: 80, y: 41, s: 24, how: 'swim', in: false, z: 1, cls: 'far' });
    if (c.id === 'salt') R.$('field').insertAdjacentHTML('beforeend', '<i class="bloom"></i>');
    trees = c.id === 'wood' && away !== 0 ? [[14, 82, 34], [50, 79, 28], [88, 82, 35]].map(([x, y, s]) => hold(R.put('alzina', { x, y, s, how: 'still', in: false, tap: (sp) => tap(0, sp) }), 0)) : [];
    if (c.id === 'wood') { R.put('branca', { x: 16, y: 55, s: 44, how: 'still', in: false, z: 38 }); R.put('branca', { x: 86, y: 51, s: 42, how: 'still', in: false, z: 32, flip: true }); }
    pop = c.who.map(() => []);
    fill(c.who.map((_, i) => many(i, D.levels(c, away)[i])), true);
    mood(D.levels(c, away));
  }
  const tap = (i, sp) => { if (Date.now() - (sp.dragged || 0) < 400) return; if (lifting) lifting.tap(i, sp); else if (tapped) tapped(i, sp); };
  // her finger on one of them: when she can lift, all of its kind come along
  function hold(sp, i) {
    sp.k = i;
    R.drag(sp.el, { start: () => { if (lifting) lifting.start(i, sp); }, move: (x, y) => { if (lifting) lifting.move(i, x, y); }, drop: (x, y, moved) => { if (moved) sp.dragged = Date.now(); if (lifting && moved) lifting.drop(i, x, y); } });
    return sp;
  }
  const kin = (i) => (i ? pop[i] : [...trees, ...pop[0]]);
  // the water of the salt pans goes green when nobody eats the algae; whoever is hungry loses its colour
  function mood(levels) {
    const b = document.querySelector('.bloom'); if (b) b.style.opacity = { 0: 0, 1: 0, 2: 0.1, 4: 0.62 }[levels[0]];
    chain.who.forEach((_, i) => pop[i].forEach((sp) => sp.el.classList.toggle('sad', levels[i] === 1)));
  }
  // as many of each as counts says
  function fill(counts, quick) {
    const jobs = [];
    chain.who.forEach((_, i) => {
      const [spots, s, how] = SPOTS[chain.id][i], want = counts[i];
      while (pop[i].length > want) {
        const sp = pop[i].pop();
        if (i && !quick) { sp.dead = true; jobs.push(sp.go(sp.x < 50 ? -30 : 130, sp.y, 900)); setTimeout(() => sp.gone(50), 900); } else sp.gone(500);
      }
      for (let k = pop[i].length; k < want; k++) {
        const [x, y] = spots[k % spots.length], id = what(chain, i);
        const sp = hold(R.put(id, { x, y, s: s * (i && want > 5 ? 0.92 : 1), how, flip: k % 2 === 1, tap: (q) => tap(i, q), in: !quick }), i);
        pop[i].push(sp);
        if (!quick) jobs.push(R.wait(90 * (k + 1)));
      }
    });
    return Promise.all(jobs);
  }
  // one eats: it goes to its food, bites, and the food grows again (the place stays as it was)
  async function bite(i, sp) {
    if (!i) { R.touch(sp); R.puff(sp.x, sp.y - 20, ['☀️', '✨'], 5); return; }
    const prey = pop[i - 1].slice().sort((a, b) => Math.hypot(a.x - sp.x, a.y - sp.y) - Math.hypot(b.x - sp.x, b.y - sp.y))[0];
    if (!prey) return;
    const [x, y] = [sp.x, sp.y], side = sp.x < prey.x ? -7 : 7;
    await sp.go(prey.x + side, prey.y + (i === 3 || chain.who[i] === 'oliba' ? -2 : 0), 750, { z: 99 });
    sp.act('munch', 600); M.sounds.pop(); R.puff(prey.x, prey.y - 6, i === 1 ? ['🌿'] : ['💨', '✨'], 5);
    prey.el.classList.add('bitten');
    await R.wait(650);
    prey.el.classList.remove('bitten');
    await sp.go(x, y, 800);
  }
  const strip = (seen) => `<div class="links">${chain.who.map((id, i) => `${i ? '<b class="arrow">➜</b>' : ''}<button class="link${seen.has(i) ? ' lit' : ''}" data-i="${i}" aria-label="${D.SPECIES[id] ? M.t(D.SPECIES[id].name) : id}">${A.draw(id)}</button>`).join('')}</div>`;
  const basket = (id, open) => `<button class="basket${id ? ' full' : ''}" id="${open ? 'go' : 'basket'}" aria-label="🧺">${id ? `<span class="in">${A.draw(id)}</span>` : ''}${A.draw('cistella')}${open ? '<b>↩️</b>' : ''}</button>`;

  // She lifts a kind out: drags one (the rest follow) to the basket, or just taps it. only: the one the question is about
  const lift = (only = -1, more = '') => new Promise((ok) => {
    const alive = R.alive(); let home = null;
    R.panel('basketry', () => basket() + more);
    const into = async (i) => {
      lifting = null;
      const all = kin(i), b = R.spot(R.$('basket')); M.sounds.whoosh();
      await Promise.all(all.map((sp, n) => R.wait(M.calm ? 0 : Math.min(n, 6) * 60).then(() => sp.go(b[0], b[1], 420, { turn: false, arc: 8, z: 205 })).then(() => sp.gone(120))));
      if (!alive()) return;
      M.sounds.pop(); pop[i] = []; if (!i) trees = []; gone = i;
      R.panel('basketry', () => basket(chain.who[i]));
      ok(i);
    };
    const no = (sp) => { M.sounds.boing(); R.touch(sp); };
    lifting = {
      tap: (i, sp) => { if (!alive()) return; if (only >= 0 && i !== only) no(sp); else into(i); },
      start: (i, sp) => { home = only >= 0 && i !== only ? null : kin(i).map((s) => [s, s.x, s.y]); if (home) { M.sounds.flip(); home.sort((a, b) => (b[0] === sp) - (a[0] === sp)); } },
      move: (i, x, y) => { if (!home) return; home.forEach(([s], n) => { const k = n ? 0.22 : 1, X = x + (n ? ((n * 37) % 19) - 9 : 0), Y = y + 5 + (n ? ((n * 23) % 13) - 6 : 0); s.x += (X - s.x) * k; s.y += (Y - s.y) * k; s.el.style.left = s.x + '%'; s.el.style.top = s.y + '%'; s.el.style.zIndex = 204; }); },
      drop: (i, x, y) => { if (!home) { const s = kin(i)[0]; if (s) no(s); return; } if (R.over(R.$('basket'), x, y, 46)) into(i); else home.forEach(([s, a, b]) => s.go(a, b, 320, { turn: false })); home = null; },
    };
  });

  // Time runs: the sun and the moon go round, and day after day there are more of these and fewer of those.
  // of: the question was about that one, so only its reason is said (the rest is still seen)
  async function timeRuns(i, of = -1) {
    const top = chain.who.length - 1, end = D.levels(chain, i), from = chain.who.map((_, k) => pop[k].length), to = end.map((l, k) => many(k, l)), days = 3;
    const lines = !i ? [D.BECAUSE.plant] : [(of < 0 || of > i) && i < top && D.BECAUSE.hungry, (of < 0 || of === i - 1) && (i === 1 ? D.BECAUSE.grows : D.BECAUSE.more), i > 1 && (of < 0 || of === i - 2) && D.BECAUSE.eaten].filter(Boolean);
    const sky = R.sky(days, 1500);
    const run = (async () => {
      for (let d = 1; d <= days; d++) {
        mood(end.map((l, k) => (k > i ? 1 : l)));
        if (i > 1) pop[i - 1].forEach((s) => s.act('munch', 900));
        await Promise.all([fill(from.map((n, k) => Math.round(n + (to[k] - n) * d / days))), R.wait(M.calm ? 200 : 1450)]);
      }
      mood(end);
    })();
    const talk = (async () => { for (const x of lines) await R.say(x); })();
    await Promise.all([run, talk]); sky.remove();
  }
  // they jump out of the basket, and everything mends
  async function bringBack(say = true) {
    M.sounds.match();
    const i = gone, b = R.$('go') && R.spot(R.$('go')); gone = -1;
    if (chain.id === 'wood' && i === 0) trees = [[14, 82, 34], [50, 79, 28], [88, 82, 35]].map(([x, y, s]) => hold(R.put('alzina', { x, y, s, how: 'still', tap: (sp) => tap(0, sp) }), 0));
    R.clear();
    const f = fill(chain.who.map((_, k) => many(k, 2)));
    if (b && i >= 0) kin(i).forEach((s) => { const [x, y] = [s.x, s.y]; s.x = b[0]; s.y = b[1]; s.go(x, y, 700, { arc: 14 }); });
    mood(chain.who.map(() => 2));
    if (say) await R.say(D.BECAUSE.back);
    await f;
  }

  async function meet(c, again) {
    build(c);
    const alive = R.alive(), seen = new Set();
    R.say(T.eat);
    let busy = false;
    await new Promise((ok) => {
      const eat = async (i, sp) => {
        if (busy || !alive()) return; busy = true;
        seen.add(i); draw(); const b = bite(i, sp || kin(i)[0]); await R.say(c.eats[i]); await b; busy = false;
        if (seen.size === c.who.length) { tapped = null; ok(); }
      };
      const draw = () => R.panel('chain', () => strip(seen), (d) => { d.onclick = (e) => { const b = e.target.closest('.link'); if (b) eat(+b.dataset.i); }; });
      tapped = eat; draw();
    });
    // lift one out, see what time does, let it out again; as many times as she likes
    for (let tries = 0; ; tries++) {
      R.say(T.away);
      const way = again || tries ? '<button class="go small" id="go">➡️</button>' : '';
      const i = await Promise.race([lift(-1, way), new Promise((ok) => { const g = R.$('go'); if (g) g.onclick = () => { M.sounds.pop(); lifting = null; ok(-1); }; })]);
      if (i < 0) break;
      await timeRuns(i);
      R.say(T.put);
      await opened();
      await bringBack();
    }
    R.clear();
  }
  const opened = () => new Promise((ok) => { R.panel('basketry', () => basket(chain.who[gone], true), (d) => { const t = Date.now(); d.querySelector('#go').onclick = () => { if (Date.now() - t > 300) ok(); }; }); });

  const PIC = (id, of) => `<i class="lot ${id}">${A.draw(what(chain, of)).repeat({ more: 5, less: 1, same: 3 }[id])}</i>`;
  let deal = null, wins = new Set();
  R.lessons.chain = {
    id: 'chain', icon: '🔗', name: L('Qui menja qui?', '¿Quién come a quién?', 'Who eats whom?'),
    deal(rnd, seen, no) { deal = D.DEAL.chain(rnd, seen, no); return deal.flatMap((d) => d.questions.map((q) => ({ ...q, chain: d.chain }))); },
    async explore({ again, questions }) { await meet(questions[0].chain, again); },
    async start(q) { build(q.chain); await R.wait(400); },
    async question(q, k, { met, again, first }) {
      if (!met.has(q.chain.id)) { await meet(q.chain, again); }
      met.add(q.chain.id);
      q.chain.who.forEach((id) => D.SPECIES[id] && wins.add(id));
      if (q.kind === 'if') {
        if (chain !== q.chain || gone >= 0 || !first) build(q.chain);
        R.say(q.lift);
        await lift(q.gone);
        return R.solve(q, {
          ask: () => R.choose(q.options.map((id) => ({ id, pic: PIC(id, q.of), label: D.FATE[id] })), { cls: 'fate' }),
          right: async () => { await timeRuns(q.gone, q.of); kin(q.of).slice(0, 4).forEach((s) => R.touch(s)); await opened(); await bringBack(false); },
        });
      }
      build(q.chain, q.gone);
      return R.solve(q, {
        ask: () => R.choose(q.options.map((id) => ({ id, pic: A.draw(id), label: D.SPECIES[id].name })), { cls: 'who' }),
        wrong: async (id) => { const sp = R.put(id, { x: -20, y: 70, s: 26, in: false, z: 99 }); await sp.go(48, 70, 800); sp.act('nope', 700); await R.wait(700); sp.go(130, 70, 700).then(() => sp.gone(10)); },
        right: async () => { await bringBack(); await R.next(); },
      });
    },
    async finale() {
      R.clear(); R.scene('sea', { open: true });
      R.say(T.party);
      row(98, 9).forEach(([x, y], i) => setTimeout(() => R.put('posidonia', { x, y, s: 24, how: 'sway' }), i * 90));
      await R.wait(900);
      row(95, 5, 5).forEach(([x, y]) => R.put('ericomar', { x, y, s: 11, z: 98 }));
      R.put('cavallet', { x: 24, y: 88, s: 12, how: 'sway' });
      Array.from({ length: 10 }, (_, i) => { const sp = R.put('sard', { x: -20 - (i % 5) * 12, y: 44 + (i % 3) * 9 + i, s: 15, how: 'swim', in: false }); sp.go(118 - (i % 5) * 9, sp.y, 4200, { ease: 'linear' }); return sp; });
      R.put('anfos', { x: 130, y: 82, s: 34, how: 'swim', in: false }).go(70, 82, 2200);
      R.put('careta', { x: -30, y: 70, s: 32, how: 'swim', in: false }).go(34, 66, 2600);
      await R.wait(1200);
      for (let j = 0; j < 3; j++) { const sp = R.put('dofi', { x: 20 + j * 10, y: 40, s: 32, in: false, z: 60, cls: 'jump' }); setTimeout(() => { M.sounds.whoosh(); R.puff(20 + j * 10, 26, ['💦'], 6); sp.go(66 + j * 12, 40, 1500, { arc: 46 }).then(() => R.puff(66 + j * 12, 28, ['💦', '💧'], 7)); }, j * 420); }
      M.confetti(['🐟', '💧', '🌿', '⭐']);
      await R.wait(3200);
    },
    wins: () => { const w = [...wins]; wins = new Set(); return w; },
    state: () => ({ chain: chain && chain.id, gone, pop: pop.map((x) => x.length), lifting: !!lifting }),
  };
})();
