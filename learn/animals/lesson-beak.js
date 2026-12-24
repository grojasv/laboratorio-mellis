// 3. Quin bec?: a workshop of beaks. Each beak is a tool in her hand: she carries it to the food and sees whether it can. Then hungry
// birds arrive with no beak; she lets them try one on. In the end she feeds the grey flamingos and they turn pink.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    try: L('Duu cada bec al seu menjar.', 'Lleva cada pico a su comida.', 'Take each beak to its food.'),
    no: L("Aquest bec no pot! Prova'n un altre.", '¡Este pico no puede! Prueba otro.', 'This beak cannot do it! Try another one.'),
    all: L('Cada bec és una eina.', 'Cada pico es una herramienta.', 'Every beak is a tool.'),
    mission: L("Aquests ocells tenen gana. Ajuda'ls!", 'Estas aves tienen hambre. ¡Ayúdalas!', 'These birds are hungry. Help them!'),
    grey: L("Els flamencs joves són grisos. Dona'ls artèmies!", 'Los flamencos jóvenes son grises. ¡Dales artemias!', 'Young flamingos are grey. Give them shrimps!'),
    pink: L('El color rosa ve del menjar!', '¡El color rosa viene de la comida!', 'The pink colour comes from their food!'),
  };
  const ORDER = ['filter', 'cross', 'long', 'hook', 'wide'];
  const swarm = `<span class="swarm">${Array.from({ length: 5 }, () => A.draw('moscard')).join('')}</span>`;
  const shrimps = `<span class="shoal">${Array.from({ length: 4 }, () => A.draw('artemia')).join('')}</span>`;
  // where each food is in the workshop, and the drawing: [x, y, size, html]
  const FOOD = { filter: [22, 97, 28, shrimps], cross: [80, 56, 21, A.draw('pinya')], long: [54, 98, 25, A.draw('forat')], hook: [84, 97, 27, A.draw('carn')], wide: [24, 42, 28, swarm] };
  let tool = null, foods = {}, won = new Set();

  // the food says yes (it opens, it comes out) or no
  async function works(id, sp) {
    M.sounds.match();
    if (id === 'cross') { sp.el.classList.add('open'); R.puff(sp.x, sp.y - 14, [A_SEED, A_SEED, '✨'], 8); }
    else if (id === 'filter') R.puff(sp.x, sp.y - 8, ['💧', '💧', '✨'], 9);
    else if (id === 'long') R.puff(sp.x, sp.y - 14, ['🟤', '✨'], 7);
    else if (id === 'wide') R.puff(sp.x, sp.y - 10, ['✨', '💨'], 8);
    else R.puff(sp.x, sp.y - 10, ['✨', '⭐'], 7);
    sp.el.classList.add('eaten');
    await R.wait(500);
  }
  const A_SEED = '🌰';

  async function explore({ again }) {
    R.scene('shore'); foods = {}; const done = new Set(); let held = 'filter', busy = false;
    const alive = R.alive();
    R.put('pi', { x: 82, y: 52, s: 40, how: 'still', in: false, z: 2 });
    for (const id of ORDER) { const [x, y, s, html] = FOOD[id]; foods[id] = R.put('food-' + id, { x, y, s, how: 'still', html, in: false, z: 20, cls: 'food f-' + id, tap: () => use(id) }); }
    const hand = R.put('tool', { x: 52, y: 56, s: 30, how: 'still', html: '', in: false, z: 200, cls: 'tool' });
    const take = (id) => { held = id; hand.html(A.beakIcon(id)); hand.el.dataset.beak = id; hand.act('hop', 400); draw(); };
    let finish = null;
    async function use(food) {
      if (busy || !alive()) return; busy = true;
      const f = foods[food];
      await hand.go(f.x - 8, f.y - 6, 380, { turn: false, z: 200 });
      hand.act('snap', 600);
      if (food === held) {
        const isNew = !done.has(food); done.add(food); won.add(D.BEAKS[food].bird);
        await works(food, f);
        const b = R.put(D.BEAKS[food].bird, { x: f.x < 50 ? -20 : 120, y: Math.max(44, f.y - 8), s: 27, in: false, z: 90, flip: f.x > 50 });
        b.go(f.x + (f.x < 50 ? 14 : -14), Math.max(44, f.y - 8), 900);
        await R.say(D.BEAKS[food].how);
        b.go(f.x < 50 ? 130 : -30, 10, 1100).then(() => b.gone(10));
        f.el.classList.remove('open'); f.el.classList.add('ok');
        draw();
        if (done.size === 5 && isNew) { await R.say(T.all); if (finish) finish(); return; }
      } else { M.sounds.boing(); f.act('nope', 700); hand.act('nope', 700); R.puff(f.x, f.y - 10, ['💫'], 3); await R.say(T.no); }
      await hand.go(52, 56, 380, { turn: false, z: 200 });
      busy = false;
    }
    const draw = () => R.panel('tools', () => `<div class="links">${ORDER.map((id) => `<button class="link${held === id ? ' on' : ''}${done.has(id) ? ' lit' : ''}" data-beak="${id}">${A.beakIcon(id)}</button>`).join('')}</div>${again || done.size === 5 ? '<button class="go small" id="go">➡️</button>' : ''}`,
      (d) => { d.onclick = (e) => { if (e.target.closest('#go')) { if (finish && !busy) { d.onclick = null; R.clear(); finish(); } return; } const b = e.target.closest('.link'); if (b && !busy) { M.sounds.flip(); take(b.dataset.beak); } }; });
    R.drag(hand.el, {
      move: (x, y) => { if (busy) return; hand.x = x; hand.y = y + 6; hand.el.style.left = x + '%'; hand.el.style.top = (y + 6) + '%'; },
      drop: (x, y, moved) => {
        if (busy) return;
        if (!moved) { hand.act('snap', 500); M.sounds.tick(); return; }
        const near = ORDER.map((id) => [Math.hypot((foods[id].x - x) * 0.8, foods[id].y - 9 - y), id]).sort((a, b) => a[0] - b[0])[0];
        if (near[0] < 19) use(near[1]);
      },
    });
    take('filter');
    R.say(T.try);
    await new Promise((ok) => { finish = () => { if (alive()) { M.sounds.pop(); finish = null; ok(); } }; });
  }

  const PLACE = { flamenc: 'salt', trencapinyons: 'wood', puput: 'wood', voltor: 'nest', oreneta: 'islet', oliba: 'wood', virot: 'sea' };
  const FEED = { flamenc: 'filter', trencapinyons: 'cross', puput: 'long', voltor: 'hook', oreneta: 'wide' };
  // how much of the drawing is feet (they are hidden until she gives them), and where the new ones hang from
  const FEET = { flamenc: [36, 46, 34, 60], oliba: [9, 50, 26, 88], virot: [0, 48, 24, 68], trencapinyons: [19, 52, 24, 78] };
  const MEAL = { filter: 'artemia', cross: 'pinya', long: 'cuc', hook: 'carn', wide: 'moscard' };
  let head = null, food = null, ready = null;
  // the bird comes in and lands at once: the place is never empty. Then she sees its head close by.
  async function land(q) {
    if (ready !== q) { R.scene(PLACE[q.bird], q.bird === 'flamenc' ? {} : { without: [q.bird] }); ready = q; land.bird = R.put(q.bird, { x: 12, y: 40, s: q.bird === 'flamenc' ? 34 : 42, how: 'breathe', in: false, z: 40 }); land.trip = land.bird.go(44, 84, 650, { ease: 'ease-out' }); }
    const b = land.bird; await land.trip; ready = null; return b;
  }
  async function askBeak(q) {
    (await land(q)).gone(150);
    const f = FEED[q.bird];
    head = R.put('head', { x: 34, y: 100, s: 66, how: 'still', html: A.head(q.bird), z: 30, cls: 'bighead' });
    food = R.put('food-' + f, { x: 82, y: f === 'wide' ? 66 : f === 'cross' ? 78 : 97, s: 30, how: 'still', html: FOOD[f][3], in: false, z: 20, cls: 'food f-' + f });
    const wear = (id) => { head.html(A.head(q.bird, id)); head.el.dataset.beak = id || ''; };
    const lunge = async () => { await head.go(47, 102, 300, { turn: false, ease: 'ease-in' }); head.act('snap', 600); await R.wait(250); };
    const ok = await R.solve(q, {
      ask: () => { wear(null); return R.choose(q.options.map((id) => ({ id, pic: A.beakIcon(id) })), { cls: 'beaks', pick: (id) => { wear(id); head.act('hop', 400); } }); },
      wrong: async () => { await lunge(); M.sounds.boing(); food.act('nope', 600); head.act('nope', 600); await head.go(34, 100, 350, { turn: false }); await R.wait(200); wear(null); },
      right: async (id) => {
        wear(id); await lunge(); await works(id, food); head.go(34, 100, 350, { turn: false });
        await R.say(D.BEAKS[id].how);
        head.gone(500); food.gone(300);
        const b = R.put(q.bird, { x: 34, y: 80, s: 34, z: 60 });
        won.add(q.bird); M.sounds.giggle(); R.touch(b);
        await R.next();
        await b.go(130, 4, 900);
      },
    });
    return ok;
  }
  // the beak is there; she gives it a meal, and it works or it does not
  async function askMeal(q) {
    (await land(q)).gone(150);
    head = R.put('head', { x: 34, y: 100, s: 66, how: 'still', html: A.head(q.bird, q.ok), z: 30, cls: 'bighead' });
    head.el.dataset.beak = q.ok; food = null;
    const serve = (id) => { if (food) food.gone(1); food = R.put('food-' + id, { x: 82, y: id === 'wide' ? 66 : id === 'cross' ? 78 : 97, s: 30, how: 'still', html: FOOD[id][3], z: 20, cls: 'food f-' + id }); };
    const lunge = async () => { await head.go(47, 102, 300, { turn: false, ease: 'ease-in' }); head.act('snap', 600); await R.wait(250); };
    return R.solve(q, {
      ask: () => R.choose(q.options.map((id) => ({ id, pic: A.draw(MEAL[id]), label: D.MEALS[id] })), { cls: 'who meals', pick: serve }),
      wrong: async () => { await lunge(); M.sounds.boing(); food.act('nope', 600); head.act('nope', 600); await head.go(34, 100, 350, { turn: false }); food.gone(200); food = null; },
      right: async (id, told) => {
        if (told || !food) serve(id);
        await lunge(); await works(id, food); head.go(34, 100, 350, { turn: false });
        won.add(q.bird); await R.say(D.BEAKS[id].how); await R.next();
      },
    });
  }
  async function askFeet(q) {
    (await land(q)).gone(1);
    const [cut, fx, fw, fy] = FEET[q.bird];
    const body = (id) => `<span class="legless"><span style="clip-path:inset(0 0 ${cut}% 0)">${A.draw(q.bird)}</span><span class="feet${id ? '' : ' none'}" style="left:${fx}%;top:${fy}%;width:${fw * (q.bird === 'flamenc' ? 1.3 : 1.6)}%">${id ? A.footIcon(id) : '<b>?</b>'}</span></span>`;
    if (q.bird === 'oliba') R.put('ratoli', { x: 84, y: 97, s: 20, in: false });
    if (q.bird === 'trencapinyons') R.put('pi', { x: 88, y: 84, s: 40, how: 'still', in: false, z: 2 });
    if (q.bird === 'virot') R.put('sard', { x: 84, y: 82, s: 20, how: 'swim', in: false });
    const b = R.put('body', { x: 44, y: q.bird === 'flamenc' ? 82 : q.bird === 'virot' ? 58 : 80, s: q.bird === 'flamenc' ? 36 : q.bird === 'oliba' ? 34 : 50, how: 'breathe', html: body(null), in: false, z: 40 });
    const ok = await R.solve(q, {
      ask: () => { b.html(body(null)); return R.choose(q.options.map((id) => ({ id, pic: A.footIcon(id), label: D.FEET[id].name })), { cls: 'who', pick: (id) => { b.html(body(id)); b.act('hop', 400); } }); },
      wrong: async () => { M.sounds.boing(); await b.act('nope', 700); b.html(body(null)); },
      right: async (id) => { b.html(body(id)); b.act('hop', 700); R.puff(44, 60, ['✨', '⭐'], 7); if (D.SPECIES[q.bird]) won.add(q.bird); await R.say(D.FEET[id].how); await R.next(); },
    });
    return ok;
  }

  R.lessons.beak = {
    id: 'beak', icon: '🐦', name: L('Quin bec?', '¿Qué pico?', 'Which beak?'),
    explore, async start(q) { R.clear(); ready = null; land(q).then((b) => { ready = q; R.touch(b); }); await R.say(T.mission); },
    question: (q) => (({ beak: askBeak, meal: askMeal, feet: askFeet }[q.kind])(q)),
    // the pink comes from what they eat: she feeds them, and off they go
    async finale() {
      R.clear(); R.scene('salt', { open: true });
      const spots = [[18, 66], [40, 60], [62, 66], [84, 61], [30, 80], [72, 82]];
      const birds = spots.map(([x, y], i) => R.put('flamencgris', { x, y, s: 24, flip: i % 2 === 1, z: Math.round(y) }));
      const alive = R.alive();
      let left = birds.length;
      R.say(T.grey);
      await new Promise((ok) => {
        [[14, 95], [50, 96], [86, 95]].forEach(([x, y]) => {
          let n = 2;
          const sh = R.put('shoal', { x, y, s: 25, how: 'swim', html: shrimps, z: 120, tap: () => {
            if (!alive() || n <= 0) return;
            n--; M.sounds.pop(); sh.act('hop', 400); if (!n) sh.gone(400);
            const b = birds.filter((k) => !k.pink).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (!b) return;
            b.pink = true; b.act('munch', 700);
            setTimeout(() => { if (!alive()) return; b.html(`<span class="turn">${A.draw('flamencgris')}<span class="pinker">${A.draw('flamenc')}</span></span>`); M.sounds.clink(); R.puff(b.x, b.y - 24, ['💗', '✨'], 6); if (!--left) setTimeout(() => alive() && ok(), 1500); }, 600);
          } });
        });
      });
      R.say(T.pink);
      birds.forEach((b, i) => { b.html(A.draw('flamencvol')); b.go(135, 8 + i * 5, 1900, { ease: 'ease-in' }); setTimeout(() => b.gone(10), 1900); });
      const sky = document.createElement('div'); sky.className = 'flock'; R.$('play').appendChild(sky);
      sky.innerHTML = Array.from({ length: 14 }, (_, i) => `<span style="--i:${i};--y:${[50, 44, 56, 38, 62, 32, 68, 26, 74, 20, 80, 14, 86, 8][i]};--x:${Math.ceil(i / 2)}">${A.draw('flamencvol')}</span>`).join('');
      M.sounds.whoosh();
      await R.wait(M.calm ? 1500 : 5200); sky.remove();
    },
    wins: () => { const w = [...won]; won = new Set(); return w; },
    state: () => ({ place: R.$('play').dataset.place }),
  };
})();
