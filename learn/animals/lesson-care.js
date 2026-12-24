// 6. Salvem la platja: Es Trenc after a storm. First she is the sea: a wave stops at the bank of dry Posidonia, and without it the wave
// takes the sand away. Then five things to do with her hands (what goes into the sack and what stays, a turtle in trouble, the way
// through the dunes, where the anchor or the music goes, the tap), and in the end she pulls the sun up on the beach of the next morning.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    wave: L("Ha passat una tempesta. Duu l'ona fins a l'arena!", 'Ha pasado una tormenta. ¡Trae la ola hasta la arena!', 'There has been a storm. Bring the wave up to the sand!'),
    held: L("La posidònia seca ha aturat l'ona.", 'La posidonia seca ha parado la ola.', 'The dry Posidonia has stopped the wave.'),
    move: L('Ara lleva la posidònia.', 'Ahora quita la posidonia.', 'Now take the Posidonia away.'),
    again: L("Duu l'ona fins a l'arena!", '¡Trae la ola hasta la arena!', 'Bring the wave up to the sand!'),
    lost: L("Sense ella, la mar s'enduu l'arena.", 'Sin ella, el mar se lleva la arena.', 'Without it, the sea takes the sand away.'),
    mission: L('Ajuda la platja!', '¡Ayuda a la playa!', 'Help the beach!'),
    dial: L('Marca: u, u, dos.', 'Marca: uno, uno, dos.', 'Dial one, one, two.'),
    sun: L('Fes pujar el sol, i ja serà demà!', '¡Haz subir el sol, y ya será mañana!', 'Make the sun come up, and it will be tomorrow!'),
    morning: L('Bon dia, platja! Mira quanta vida.', '¡Buenos días, playa! Mira cuánta vida.', 'Good morning, beach! Look how much life there is.'),
  };
  A.add({
    // the tap and its handle; the water is a box of its own (.stream), so only its height changes
    aixeta: () => A.svg(120, 120, `${A.p('M8 118 V50 Q8 30 28 30 H70 Q92 30 92 52 V60 H74 V56 Q74 48 66 48 H34 Q28 48 28 54 V118Z', '#c9d2de')}${A.p('M70 58 H96 V68 H70Z', '#aab6c6')}${A.p('M14 60 V110', 'none', 'stroke="#fff" stroke-width="4"')}<g class="handle">${A.p('M44 30 V18', 'none', 'stroke-width="8"')}${A.p('M20 10 Q44 2 68 10 Q70 18 66 20 Q44 14 22 20 Q18 18 20 10Z', '#e8483f')}</g>`),
    raspall: () => A.svg(100, 50, `${A.p('M4 34 L70 24 L96 20 L97 30 L70 35 L6 44Z', '#ff7fa8')}${A.p('M66 24 L68 8 M74 23 L76 7 M82 22 L84 6 M90 21 L92 5', 'none', 'stroke="#fff" stroke-width="6"')}${A.p('M62 10 Q74 -2 84 6 Q92 -4 98 6 L94 12 L66 16Z', '#bff0ff', 'stroke-width="2"')}`),
    netes: () => A.svg(90, 70, `${A.p('M10 60 Q0 40 20 30 Q36 24 50 32 L80 38 Q88 42 82 50 Q80 60 66 62 H22Z', '#ffd3b0')}${A.p('M36 40 L70 46 M34 50 L66 54', 'none', 'stroke-width="2"')}${[[24, 14], [46, 8], [66, 18]].map(([x, y]) => A.p(`M${x} ${y} q6 9 0 12 q-6 -3 0 -12Z`, '#58b8ea', 'stroke-width="1.8"')).join('')}`),
    marca: () => A.svg(80, 30, '<ellipse cx="40" cy="15" rx="36" ry="12" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>'),
  });
  const beach = (o = {}) => { R.scene('trenc', o); };
  let done = false;

  // ---------- she is the sea ----------
  // One wide sheet of water with its foam in front, from one side of the screen to the other. `at` is where its edge is, in % of the place:
  // 68 is the shore. It draws back and comes in after her finger, and where it has been the sand stays wet.
  const SHORE = 68;
  function sea() {
    const box = document.createElement('div'); box.className = 'tide'; box.setAttribute('aria-hidden', 'true');
    // the same swell for the water, the foam and the lines behind it: 100 wide, and it meets itself at both ends
    const swell = (x) => 20 + Math.sin(x / 100 * Math.PI * 4) * 3.4 + Math.sin(x / 100 * Math.PI * 2) * 2, xs = Array.from({ length: 26 }, (_, i) => i * 4);
    const edge = (dy) => xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${(swell(x) + dy).toFixed(1)}`).join(' ');
    const foam = xs.map((x, i) => `<ellipse cx="${x}" cy="${(swell(x) + (i % 3) * 0.8).toFixed(1)}" rx="${3 + (i * 7) % 3}" ry="${3 + (i * 5) % 3}"/>`).join('') + [8, 27, 46, 61, 83].map((x, i) => `<circle cx="${x}" cy="${(swell(x) - 7 - (i % 3) * 2).toFixed(1)}" r="${1 + (i % 2) * 0.5}"/>`).join('');
    const tile = `<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="${edge(1)} V0 H0Z" fill="var(--shallow)"/><path class="wall" d="${edge(0)} ${[...xs].reverse().map((x) => `L${x} ${(swell(x) - 10 - Math.sin(x / 100 * Math.PI * 2) * 2).toFixed(1)}`).join(' ')}Z" fill="var(--water)"/><path d="${edge(-11)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="17 5 9 6" stroke-linecap="round" opacity=".85"/><g class="foam">${foam}</g></svg>`;
    box.innerHTML = `<i class="wet"></i><div class="sheet"><i class="body"></i><div class="crest">${tile.repeat(4)}</div></div>`;
    R.$('field').appendChild(box);
    const sheet = box.querySelector('.sheet'), crest = box.querySelector('.crest'), alive = R.alive();
    let at = SHORE, to = SHORE, raf = 0, pace = 0.16;
    const draw = () => { const h = box.clientHeight; sheet.style.transform = `translate3d(0,${((at - 114) / 80 * h).toFixed(1)}px,0)`; crest.style.transform = `scaleY(${(0.7 + Math.min(0.9, Math.abs(to - at) * 0.05 + Math.max(0, at - SHORE) * 0.035)).toFixed(3)})`; };
    const run = () => { raf = 0; if (!alive()) return; at += (to - at) * (M.calm ? 1 : pace); draw(); if (Math.abs(to - at) > 0.05) raf = requestAnimationFrame(run); };
    const go = (v, k = 0.16) => { to = v; pace = k; if (!raf) raf = requestAnimationFrame(run); };
    draw();
    const spray = (y, n) => { if (M.calm) return; const f = R.$('field'), u = R.unit(); for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'drop'; const x = 18 + 58 * (i + 0.5) / n, k = 0.7 + (i * 7 % 5) / 4; d.style.cssText = `left:${x}%;top:${y}%;--k:${k}`; f.appendChild(d); const dx = (x - 46) * 0.25 * u, up = (14 + (i * 11) % 17) * u; d.animate([{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(calc(-50% + ${dx}px), ${-up}px) scale(1)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx * 1.7}px), ${4 * u}px) scale(.6)`, opacity: 0.4 }], { duration: 850 + (i % 4) * 90, easing: 'ease-out' }).onfinish = () => d.remove(); } };
    // she pulls the sea from anywhere; a tap makes the wave come by itself. `end` is as far as it gets
    const pull = (end) => new Promise((ok) => {
      const hold = document.createElement('div'); hold.className = 'hold'; hold.innerHTML = `<span class="hint">${A.draw('ma')}</span>`; R.$('field').appendChild(hold);
      let from = 0, over = false, idle = 0, held = false;
      const breathe = () => { if (over || !alive()) return; if (!held) go(to === SHORE ? SHORE - 4 : SHORE, 0.035); idle = setTimeout(breathe, 1500); };
      if (!M.calm) breathe();
      const hit = () => { if (over) return; over = true; clearTimeout(idle); hold.remove(); ok(); };
      const come = async () => { held = true; go(52, 0.12); await R.wait(650); if (over || !alive()) return; go(end + 1, 0.2); watch(); };
      const watch = () => { if (over || !alive()) return; if (at >= end - 0.8) hit(); else requestAnimationFrame(watch); };
      R.drag(hold, {
        start: (x, y) => { held = true; from = y; hold.classList.add('on'); M.sounds.whoosh(); go(53, 0.14); },
        move: (x, y) => { if (over) return; go(Math.max(48, Math.min(end + 1, 53 + (y - from) * 1.15)), 0.24); watch1(); },
        drop: (x, y, moved) => { if (over) return; hold.classList.remove('on'); if (!moved) come(); else { held = false; go(SHORE, 0.1); } },
      });
      const watch1 = () => { if (!over && to >= end) watch(); };
    });
    return { box, go, pull, spray, at: () => at };
  }
  async function explore() {
    beach();
    const water = sea();
    const bank = R.put('banc', { x: 46, y: 86, s: 58, how: 'still', in: false, z: 60 });
    const nest = R.put('niucorriol', { x: 56, y: 101, s: 30, how: 'still', in: false, z: 90 });
    R.say(T.wave);
    await water.pull(80);
    // it breaks against the bank: the spray jumps, the bank shakes and holds, the sea goes home
    M.sounds.whoosh(); M.sounds.pop(); water.spray(73, 30); bank.act('thud', 600); nest.act('hop', 600); water.go(SHORE, 0.05);
    await R.say(T.held);
    R.say(T.move);
    await R.carry(bank, 84, 78, 24);
    R.say(T.again);
    await water.pull(95);
    // nothing stops it now: it runs over the sand and takes the nest and the beach with it
    M.sounds.whoosh(); water.go(110, 0.12); water.spray(92, 12);
    nest.go(62, 90, 700, { turn: false, z: 160 }).then(() => nest.go(-34, 74, 1700, { turn: false, z: 160 }));
    await R.wait(900); M.sounds.ohoh();
    water.go(94, 0.03);
    await R.say(T.lost);
    // and back it goes, by itself: the bank, and with it the sand
    water.go(SHORE, 0.04);
    bank.go(46, 86, 800, { turn: false, z: 60 });
    nest.go(56, 101, 900, { turn: false }); M.sounds.match();
    await R.next();
  }

  // ---------- the sun ----------
  // The night is a dark sheet over the whole place; the sun comes from behind the horizon after her finger, and the more it is up the less night there is.
  const sunrise = (birds) => new Promise((ok) => {
    const f = R.$('field'), alive = R.alive();
    f.insertAdjacentHTML('beforeend', `<div class="dusk" aria-hidden="true"></div><div class="rose" aria-hidden="true"></div><div class="road" aria-hidden="true">${'<i></i>'.repeat(7)}</div><div class="east" aria-hidden="true"><i></i><b class="halo"></b><span class="sunup">${A.draw('sol')}</span></div><div class="hold sunhold"><span class="hint up">${A.draw('ma')}</span></div>`);
    const q = (c) => f.querySelector(c), dusk = q('.dusk'), rose = q('.rose'), road = q('.road'), sun = q('.sunup'), stars = q('.east i'), halo = q('.halo'), hold = q('.hold');
    let p = 0, to = 0, raf = 0, over = false, base = 0, from = 0, auto = 0;
    const draw = () => {
      const h = f.clientHeight, u = R.unit();
      sun.style.transform = `translate(-50%, ${(-p * (0.2 * h + 14 * u)).toFixed(1)}px)`;
      halo.style.transform = `translate(-50%, ${(-p * 0.2 * h).toFixed(1)}px) scale(${(0.55 + p * 0.75).toFixed(3)})`; halo.style.opacity = Math.min(1, 0.35 + p * 0.8);
      dusk.style.opacity = (1 - Math.min(1, p * 1.08)).toFixed(3); stars.style.opacity = Math.max(0, 1 - p * 2.2).toFixed(3); rose.style.opacity = (Math.sin(Math.min(1, p) * Math.PI) * 0.85).toFixed(3);
      road.style.opacity = Math.min(0.9, p * 1.6).toFixed(3); road.style.transform = `translateX(-50%) scale(${(0.6 + p * 0.6).toFixed(3)}, ${Math.min(1, 0.15 + p * 1.1).toFixed(3)})`;
      birds.forEach((b) => { if (!b.up && p >= b.wakes) { b.up = 1; b.el.classList.remove('nap'); M.sounds.pop(); b.act('hop', 700); R.puff(b.x, b.y - 9, ['♪'], 3, 0.6); } });
    };
    const run = () => { raf = 0; if (!alive()) return; p += (to - p) * (M.calm ? 0.5 : 0.13); if (to === 1 && p > 0.985) p = 1; draw(); if (p === 1) { end(); return; } if (Math.abs(to - p) > 0.002) raf = requestAnimationFrame(run); };
    const go = (v) => { to = Math.max(0, Math.min(1, v)); if (to > 0.93) to = 1; if (!raf && !over) raf = requestAnimationFrame(run); };
    const end = () => { if (over) return; over = true; clearInterval(auto); hold.remove(); M.sounds.match(); setTimeout(() => { [dusk, rose, stars].forEach((e) => e.remove()); road.style.zIndex = 1; ok(); }, 60); };
    const rise = () => { clearInterval(auto); auto = setInterval(() => { if (!alive() || over) { clearInterval(auto); return; } go(to + 0.03); }, 60); };
    draw(); R.say(T.sun);
    R.drag(hold, { start: (x, y) => { clearInterval(auto); hold.classList.add('on'); from = y; base = to; }, move: (x, y) => { if (!over) go(base + (from - y) / 46); }, drop: (x, y, moved) => { if (!moved && !over) rise(); } });
    // if nobody pulls it, it comes up all the same: morning always does
    setTimeout(() => { if (alive() && !over && to < 0.05) rise(); }, 11000);
  });

  // ---------- what goes and what stays ----------
  const LAY = [[17, 74], [48, 71], [82, 75], [22, 95], [52, 94], [80, 97]];
  const SIZE = { banc: 32, tronc: 26, xarxeta: 22, botella: 22, bossa: 17, llauna: 17, xancla: 21, got: 12, petxina: 14, sepia: 20, ploma: 19 };
  async function sort(q) {
    beach();
    const all = q.options.map((id, i) => { const sp = R.put(id, { x: LAY[i][0], y: LAY[i][1], s: SIZE[id], how: 'still', z: 60 + i, tap: (s) => { if (Date.now() - (s.dragged || 0) > 400 && hand) hand.tap(s); } }); sp.home = LAY[i]; R.drag(sp.el, { move: (x, y) => { if (hand) hand.move(sp, x, y); }, drop: (x, y, moved) => { if (moved) sp.dragged = Date.now(); if (hand && moved) hand.drop(sp, x, y); } }); return sp; });
    let hand = null, inside = [];
    const bag = () => `<button class="basket sack" id="sack" aria-label="🗑️">${A.draw('sac')}${inside.length ? `<b>${inside.length}</b>` : ''}</button><button class="done" id="done" aria-label="ok"${inside.length ? '' : ' disabled'}>✅</button>`;
    const put = async (sp) => { inside.push(sp); const b = R.spot(R.$('sack')); M.sounds.pop(); draw(); await sp.go(b[0], b[1], 380, { turn: false, arc: 10, z: 205 }); sp.el.classList.add('hid'); };
    const back = (sp) => { inside = inside.filter((s) => s !== sp); sp.el.classList.remove('hid'); return sp.go(...sp.home, 450, { turn: false, arc: 10 }); };
    let draw = () => {};
    return R.solve(q, {
      ask: () => new Promise((ok) => {
        const alive = R.alive(), t0 = Date.now();
        draw = () => R.panel('basketry', bag, (d) => {
          // the sack gives the last one back: she can change her mind
          d.querySelector('#sack').onclick = () => { if (hand && inside.length) { M.sounds.miss(); back(inside[inside.length - 1]); draw(); } };
          d.querySelector('#done').onclick = () => { if (!hand || !inside.length || Date.now() - t0 < 350) return; hand = null; const ids = inside.map((s) => s.id).sort().join(); R.clear(); ok(ids); };
        });
        hand = {
          tap: (sp) => { if (alive() && !inside.includes(sp)) put(sp); },
          move: (sp, x, y) => { if (inside.includes(sp)) return; sp.x = x; sp.y = y + 5; sp.el.style.left = sp.x + '%'; sp.el.style.top = sp.y + '%'; sp.el.style.zIndex = 204; },
          drop: (sp, x, y) => { if (inside.includes(sp) || !alive()) return; if (R.over(R.$('sack'), x, y, 46)) put(sp); else sp.go(...sp.home, 300, { turn: false }); },
        };
        draw();
      }),
      wrong: async () => { inside.slice().forEach(back); await R.wait(500); },
      right: async (a, told) => {
        if (told) {
          R.panel('basketry', bag); draw = () => R.panel('basketry', bag);
          for (const id of q.ok.split(',')) { await put(all.find((s) => s.id === id)); await R.wait(350); }
        }
        const stay = all.filter((s) => !q.ok.split(',').includes(s.id));
        stay.forEach((s) => { s.act('hop', 700); R.puff(s.x, s.y - 8, ['💚'], 3, 0.7); });
        await R.say(q.how); await R.next();
      },
    });
  }

  // ---------- a turtle in trouble: one, one, two ----------
  const PIC = { phone: 'telefon', pull: 'ma', sea: 'onada', touch: 'ma', flash: 'flaix' };
  async function help(q) {
    const net = q.scene === 'net';
    beach({ night: !net });
    const t = R.put('careta', { x: 48, y: 88, s: 50, how: 'breathe', in: false, z: 60 });
    const over = net ? R.put('xarxa', { x: 48, y: 91, s: 60, how: 'still', in: false, z: 61 }) : null;
    return R.solve(q, {
      ask: () => R.choose(q.options.map((id) => ({ id, pic: A.draw(PIC[id]), label: D.DO[id] })), { cls: 'who' }),
      wrong: async (id) => { if (id === 'flash') { const f = document.createElement('div'); f.className = 'flash'; R.$('play').appendChild(f); setTimeout(() => f.remove(), 500); } M.sounds.boing(); t.act('nope', 700); if (over) over.act('nope', 700); await R.wait(600); },
      right: async () => {
        R.say(T.dial);
        await dial();
        const boat = R.put('llanxa', { x: 130, y: 58, s: 48, how: 'swim', in: false, z: 40, flip: true });
        const say = R.say(q.how);
        await boat.go(net ? 66 : 82, 58, 1500, { turn: false });
        if (over) { over.gone(700); await R.wait(400); R.puff(48, 70, ['💚', '✨'], 7); await R.touch(t); } else { t.act('munch', 900); await R.wait(700); t.go(30, 88, 700, { turn: false }); R.put('ous', { x: 72, y: 93, s: 24, how: 'still', z: 59 }); R.puff(72, 86, ['✨', '💚'], 6); }
        M.sounds.giggle(); await say; await R.next();
      },
    });
  }
  const dial = () => new Promise((ok) => {
    const alive = R.alive(); let n = '';
    const draw = () => R.panel('dial', () => `<span class="screen">${[0, 1, 2].map((i) => `<i>${n[i] || '·'}</i>`).join('')}</span>${['1', '2'].map((k) => `<button class="key" data-key="${k}">${k}</button>`).join('')}`, (d) => {
      d.querySelectorAll('.key').forEach((b) => { b.onclick = () => { if (!alive() || n.length > 2) return; if (b.dataset.key !== '112'[n.length]) { M.sounds.boing(); return; } n += b.dataset.key; M.sounds.clink(); draw(); if (n.length === 3) setTimeout(() => { if (alive()) { R.clear(); ok(); } }, 500); }; });
    });
    draw();
  });

  // ---------- one thing, three places ----------
  const X = [19, 50, 81];
  const PLACES = {
    wood: [['passarela', 0, 86, 24]], dune: [['savina', 2, 78, 28], ['borro', -9, 84, 13], ['lliri', 9, 87, 12]], nest: [['niucorriol', 0, 84, 30]], sand: [['marca', 0, 84, 22]], far: [['marca', 0, 84, 22]],
    bare: [['marca', 0, 90, 22]], meadow: [['posidonia', -7, 90, 15], ['posidonia', 1, 93, 18], ['posidonia', 8, 90, 15]], cave: [['cave', 0, 90, 30], ['anfos', 0, 90, 18]], bats: [['cova', 0, 82, 32]],
  };
  const OBJ = { nina: [50, 99, 15], tovallola: [50, 101, 22], ancora: [50, 46, 14], altaveu: [50, 102, 13] };
  async function place(q) {
    const sea = q.what === 'anchor';
    if (sea) { R.scene('sea', { without: ['posidonia', 'nacra', 'estrella'] }); R.put('llaut', { x: 50, y: 27, s: 26, how: 'swim', in: false, z: 5 }); } else beach();
    const spots = {};
    q.options.forEach((id, i) => { spots[id] = { x: X[i], all: [['marca', 0, sea ? 91 : 86, 25], ...PLACES[id].filter(([d]) => d !== 'marca')].map(([d, dx, y, s]) => R.put(d, { x: X[i] + dx, y, s, how: d === 'marca' ? 'still' : d === 'posidonia' ? 'sway' : 'breathe', in: false, z: d === 'marca' ? 5 : d === 'anfos' ? 95 : Math.round(y) })) }; });
    const [ox, oy, os] = OBJ[q.obj], ob = R.put(q.obj, { x: ox, y: oy, s: os, how: 'still', z: 160, cls: 'call' });
    const rest = { nina: 96, tovallola: 90, ancora: 88, altaveu: 90 }[q.obj];
    return R.solve(q, {
      ask: () => new Promise((ok) => {
        const alive = R.alive(), t0 = Date.now(); let sel = null, on = true;
        const bar = () => R.panel('parts', () => `<button class="done" id="done" aria-label="ok"${sel ? '' : ' disabled'}>✅</button>`, (d) => { d.querySelector('#done').onclick = () => { if (!sel || !alive() || Date.now() - t0 < 350) return; on = false; R.$('field').onclick = null; R.clear(); ok(sel); }; });
        const to = (id) => { sel = id; ob.el.classList.remove('call'); M.sounds.flip(); ob.go(spots[id].x, rest, 350, { turn: false, z: 160 }); bar(); };
        const near = (x) => q.options.slice().sort((a, b) => Math.abs(spots[a].x - x) - Math.abs(spots[b].x - x))[0];
        ob.el.classList.add('call'); ob.go(ox, oy, 300, { turn: false, z: 160 }); bar();
        
        if (!ob.wired) { ob.wired = true; R.drag(ob.el, { move: (x, y) => ob.hand && ob.hand.move(x, y), drop: (x, y, moved) => ob.hand && ob.hand.drop(x, y, moved) }); }
        ob.hand = { move: (x, y) => { if (!on) return; ob.x = x; ob.y = y + 5; ob.el.style.left = x + '%'; ob.el.style.top = (y + 5) + '%'; }, drop: (x, y, moved) => { if (on && alive() && moved) { if (y > (sea ? 62 : 50) && y < 112) to(near(x)); else ob.go(ox, oy, 300, { turn: false, z: 160 }); } } };
        // or she taps the place
        R.$('field').onclick = (e) => { if (!on || !alive() || e.target.closest('.sp') === ob.el) return; const [x, y] = R.pos(e); if (y > 50) to(near(x)); };
      }),
      wrong: async (id) => { M.sounds.boing(); await harm(id, spots[id]); },
      right: async (id, told) => {
        if (told) await ob.go(spots[id].x, rest, 600, { turn: false, z: 160 });
        const say = R.say(q.how);
        if (q.obj === 'nina') { ob.act('hop', 600); await ob.go(spots[id].x, 60, 1600, { turn: false, z: 60 }); M.sounds.giggle(); R.puff(ob.x, 56, ['💦'], 6); } else if (sea) R.puff(ob.x, 88, ['✨', '🫧'], 7); else { ob.act('hop', 700); R.puff(ob.x, 78, q.obj === 'altaveu' ? ['🎵', '🎶'] : ['✨', '💚'], 7); }
        await say; await R.next();
      },
    });
  }
  // what a wrong place does, without a word: the plants bend, the parents fly away, the bats wake up
  async function harm(id, spot) {
    spot.all.forEach((s) => s.act('nope', 700));
    R.puff(spot.x, 76, { dune: ['🍂'], nest: ['❗'], bats: ['🦇'], meadow: ['🌿'], cave: ['💢'] }[id] || ['💫'], 5);
    await R.wait(900);
  }

  // ---------- the tap ----------
  async function tap(q) {
    beach();
    const t = R.put('aixeta', { x: 40, y: 98, s: 62, how: 'still', z: 60, html: A.draw('aixeta') + '<i class="stream"></i>', tap: () => { const o = ['off', 'low', 'full'], b = document.querySelector(`.opt[data-opt=${o[(o.indexOf(now) + 1) % 3]}]`); if (b) b.click(); } });
    const h = R.put(q.act === 'teeth' ? 'raspall' : 'netes', { x: q.act === 'rinse' ? 58 : 82, y: q.act === 'rinse' ? 100 : 72, s: 32, how: 'breathe', z: 62 });
    let now = 'full';
    const set = (id) => { now = id; t.el.dataset.water = id; if (id !== 'off') M.sounds.whoosh(); else M.sounds.tick(); };
    set('full');
    return R.solve(q, {
      ask: () => { set('full'); return R.choose(q.options.map((id) => ({ id, pic: `<b class="em">${{ off: '🚫', low: '💧', full: '🌊' }[id]}</b>`, label: D.DO[id] })), { cls: 'who', pick: set }); },
      wrong: async (id) => { M.sounds.boing(); if (id === 'off') h.act('nope', 700); else R.puff(56, 92, ['💧', '💦'], 12); await R.wait(700); },
      right: async (id, told) => { if (told) set(id); h.act('hop', 700); R.puff(h.x, h.y - 14, ['✨', '💚'], 7); await R.say(q.how); await R.next(); },
    });
  }

  R.lessons.care = {
    id: 'care', icon: '💚', name: L('Salvem la platja', 'Salvemos la playa', 'Save the beach'),
    explore,
    async start(q) { beach(); R.put('banc', { x: 40, y: 78, s: 50, how: 'still', in: false }); R.put('botella', { x: 76, y: 90, s: 22, how: 'still' }); await R.say(T.mission); return q; },
    question: (q) => { done = true; return ({ sort, help, place, tap }[q.kind])(q); },
    // the next morning: she pulls the sun up, and the beach wakes
    async finale() {
      R.clear(); beach({ open: true });
      const alive = R.alive(), play = R.$('play');
      play.classList.add('day');
      R.put('banc', { x: 24, y: 80, s: 46, how: 'still', in: false });
      // who sleeps on the sand, and at what light each one wakes up
      const birds = [['corriol', 62, 82, 15, 0.34], ['corriol', 78, 88, 17, 0.5], ['virot', 88, 66, 20, 0.66], ['corriol', 11, 95, 18, 0.8]].map(([id, x, y, s, t]) => { const sp = R.put(id, { x, y, s, how: 'still', in: false, z: Math.round(y), cls: 'nap', flip: x > 60 }); sp.wakes = t; return sp; });
      await sunrise(birds);
      if (!alive()) return;
      R.say(T.morning);
      R.put('careta', { x: -24, y: 60, s: 34, how: 'swim', in: false, z: 30 }).go(34, 55, 3200, { ease: 'linear' });
      [[82, 84, 17], [66, 78, 13], [92, 96, 15]].forEach(([x, y, s], i) => setTimeout(() => { M.sounds.pop(); R.put('lliri', { x, y, s, how: 'still', cls: 'rise' }); }, 300 + i * 260));
      const mum = R.put('corriol', { x: -10, y: 95, s: 19, in: false, z: 97 }); mum.go(58, 95, 2600, { ease: 'linear' });
      for (let i = 0; i < 3; i++) R.put('corriol', { x: -24 - i * 9, y: 97, s: 9, how: 'hop', in: false, z: 98 }).go(44 - i * 9, 97, 2600, { ease: 'linear' });
      setTimeout(() => { if (!alive()) return; const d = R.put('dofi', { x: 56, y: 47, s: 22, in: false, z: 20 }); M.sounds.whoosh(); R.puff(56, 44, ['💦'], 5); d.go(88, 47, 1300, { arc: 26 }).then(() => { R.puff(88, 44, ['💦'], 5); d.gone(200); }); }, 1500);
      { const v = birds[2]; v.gone(10); R.put('virot', { x: v.x, y: v.y, s: 22, how: 'fly', in: false, flip: true }).go(-20, 16, 4200, { ease: 'ease-in', z: 160 }); }
      M.confetti(['💚', '🐚', '💧', '⭐']);
      await R.wait(4400);
    },
    wins: () => D.WINS.care,
    state: () => ({ done }),
  };
})();
