// 5. La llavor: the ground is cut open, so she sees what never is seen. She buries a seed, makes it rain, leads the root between the
// stones to the water, draws the plant up with the sun, brings the bee. Her own tree is then the one the mission asks about.
(function () {
  const R = window.Reserve, M = window.Mellis, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L;
  const T = {
    seed: L('Posa la llavor dins la terra.', 'Mete la semilla en la tierra.', 'Put the seed in the ground.'),
    rain: L('Té set. Duu-li el núvol!', 'Tiene sed. ¡Llévale la nube!', 'It is thirsty. Bring it the cloud!'),
    root: L("Mena l'arrel fins a l'aigua.", 'Lleva la raíz hasta el agua.', 'Lead the root to the water.'),
    sun: L('Mou el sol, i la planta el seguirà.', 'Mueve el sol, y la planta lo seguirá.', 'Move the sun, and the plant will follow it.'),
    bee: L("Una flor! Duu-hi l'abella.", '¡Una flor! Llévale la abeja.', 'A flower! Take the bee to it.'),
    fruit: D.PARTS.fruit.how,
    mission: L("Aquesta arbocera l'has fet créixer tu!", '¡Este madroño lo has hecho crecer tú!', 'You made this strawberry tree grow!'),
    birds: L('Els ocells escampen les llavors.', 'Los pájaros esparcen las semillas.', 'Birds spread the seeds.'),
    wood: L("D'una llavor, un bosc sencer!", '¡De una semilla, un bosque entero!', 'From one seed, a whole wood!'),
  };
  const G = 47;                                             // where the ground begins, in %
  const STONES = [[37, 62, 9], [60, 60, 8], [50, 77, 8], [74, 76, 9], [24, 80, 9], [62, 92, 8]];
  const WATER = [[24, 66], [70, 66], [42, 91]];
  let g = null, svg = null;
  const fresh = () => ({ root: [[50, 57]], drunk: [], grown: 0, lean: 0, flower: 0, fruit: 0, seed: 0 });

  // the crown of the arbutus, in a box of 100 x 70: three masses of leaves, the light on the left and every leaf with its point
  const CROWN = (() => {
    const mass = (d, c) => `<path d="${d}" fill="${c}" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>`;
    const leaves = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 34), x = 50 + Math.cos(a) * r * 40, y = 36 + Math.sin(a) * r * 25; return `<path d="M-5.4 0 Q0 -4.4 5.8 0 Q0 4 -5.4 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 47) % 130 - 65})" fill="${['#5fb86c', '#2f7f45', '#79c97a'][i % 3]}"/>`; }).join('');
    return `${mass('M50 4 Q64 -3 74 7 Q90 6 91 21 Q103 30 95 43 Q97 58 80 60 Q70 70 56 64 Q44 71 32 63 Q14 67 9 53 Q-3 45 6 33 Q2 18 18 14 Q28 -2 50 4Z', '#3f9a55')}<path d="M12 50 Q30 60 52 55 Q76 60 93 42 Q96 57 80 59 Q70 69 56 63 Q44 70 32 62 Q16 66 12 50Z" fill="#2f7f45" opacity=".6"/><path d="M12 30 Q10 19 22 17 Q31 3 48 8" fill="none" stroke="#8ad58a" stroke-width="3" stroke-linecap="round"/>${leaves}`;
  })();
  // The living plant, drawn with the size of the stage: x and y in % become points
  function paint() {
    if (!svg || !g || svg.dataset.bare) return;
    const f = R.$('field'), w = f.clientWidth, h = f.clientHeight, u = R.unit(), X = (x) => x / 100 * w, Y = (y) => y / 100 * h;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const line = (pts) => pts.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join(' ');
    const o = [];
    const sw = (n) => (n * u).toFixed(1);
    if (g.seed && g.grown < 0.98) o.push(`<ellipse cx="${X(50)}" cy="${Y(57)}" rx="${3 * u}" ry="${3.8 * u}" fill="#b5713f" stroke="var(--ink)" stroke-width="${sw(0.7)}"/>`);
    if (g.root.length > 1) {
      const d = line(g.grown > 0.5 ? [[50, 57 - 7 * Math.min(1, (g.grown - 0.5) * 2)], ...g.root] : g.root), ends = g.root.filter((_, i) => i % 5 === 3).map(([x, y], i) => `M${X(x)} ${Y(y)} l${(i % 2 ? 1 : -1) * 4.5 * u} ${2.4 * u}`).join(' ');
      o.push(`<g data-part="root" class="part"><path d="${d}" stroke="transparent" stroke-width="${sw(12)}" fill="none"/><path d="${d} ${ends}" stroke="var(--ink)" stroke-width="${sw(3.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d} ${ends}" stroke="#f0d3a4" stroke-width="${sw(2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    }
    if (g.grown > 0) {
      // a stem with a few leaves at first; then the trunk gets thick and the crown opens, with the flowers and the fruit inside
      const G1 = Math.max(0, Math.min(1, (g.grown - 0.45) / 0.55)), crown = G1 * G1 * (3 - 2 * G1);
      const bx = X(50), by = Y(57 - 8 * crown), tx = X(50 + g.lean * 14 * g.grown), ty = Y(57 - (57 - 29) * g.grown), mx = X(50 + g.lean * 3 * g.grown), my = (by + ty) / 2;
      const at = (t) => [(1 - t) ** 2 * bx + 2 * t * (1 - t) * mx + t * t * tx, (1 - t) ** 2 * by + 2 * t * (1 - t) * my + t * t * ty];
      const wide = (1 + g.grown * 1.2 + crown * 2.2) * u, foot = wide * (1 + crown * 0.7), neck = wide * (0.62 + crown * 0.1);
      const d = `M${bx - foot} ${by + u} Q${mx - wide} ${by - 4 * u} ${mx - wide * 0.8} ${my} T${tx - neck} ${ty} H${tx + neck} Q${mx + wide * 0.9} ${my} ${mx + wide * 0.8} ${my + (by - my) * 0.3} T${bx + foot} ${by + u}Z`;
      const boughs = crown > 0.2 ? `<path d="M${tx - neck * 0.4} ${ty + 3 * u} q${-5 * u * crown} ${-5 * u} ${-9 * u * crown} ${-7 * u} M${tx + neck * 0.4} ${ty + 2 * u} q${5 * u * crown} ${-4 * u} ${9 * u * crown} ${-8 * u}" fill="none" stroke-linecap="round"` : '';
      o.push(`<g data-part="stem" class="part"><path d="M${bx} ${by} Q${mx} ${my} ${tx} ${ty}" stroke="transparent" stroke-width="${sw(15)}" fill="none"/>${boughs && `${boughs} stroke="var(--ink)" stroke-width="${sw(3.4)}"/>`}<path d="${d}" fill="${g.grown > 0.7 ? '#b5563f' : '#7fae4a'}" stroke="var(--ink)" stroke-width="${sw(0.8)}" stroke-linejoin="round"/>${boughs && `${boughs} stroke="#b5563f" stroke-width="${sw(2)}"/><path d="M${bx - foot * 0.3} ${by - 1.5 * u} Q${mx - wide * 0.4} ${my + 2 * u} ${mx - wide * 0.1} ${my - 2 * u} M${bx + foot * 0.35} ${by - 3 * u} q${-0.6 * u} ${-3 * u} 0 ${-5 * u}" fill="none" stroke="#d98565" stroke-width="${sw(0.8)}" stroke-linecap="round"/>`}</g>`);
      const leaf = (t, side, k) => { const [x, y] = at(t); return `<path transform="translate(${x} ${y}) rotate(${side * 58 + g.lean * 16}) scale(${(k * u / 10).toFixed(3)})" d="M0 0 Q-34 -30 0 -92 Q34 -30 0 0Z M0 0 V-66" fill="#4fae58" stroke="var(--ink)" stroke-width="7" stroke-linejoin="round"/>`; };
      const young = 1 - crown, n = Math.floor(g.grown * 9 + 0.01), leaves = [];
      if (young > 0.05) { for (let i = 0; i < Math.min(n, 6); i++) leaves.push(leaf(0.34 + i * 0.1, i % 2 ? 1 : -1, (1.6 + (i > 2 ? 0.5 : 0)) * young)); if (n > 2) leaves.push(leaf(1, -0.35, 1.9), leaf(1, 0.45, 1.9)); }
      const box = (x) => `<g transform="translate(${tx} ${ty}) rotate(${(g.lean * 9).toFixed(1)}) scale(${(u * 0.56 * crown).toFixed(3)}) translate(-50 -56)">${x}</g>`;
      if (crown > 0.02) leaves.push(box(CROWN));
      if (leaves.length) o.push(`<g data-part="leaf" class="part">${leaves.join('')}</g>`);
      const hung = (id, places, draw) => o.push(`<g data-part="${id}" class="part">${box(places.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11.5" fill="transparent"/><g${id === 'fruit' ? ' stroke="var(--ink)"' : ''}>${draw(x, y - 2, 1.45)}</g>`).join(''))}</g>`);
      if (g.flower) hung('flower', [[20, 34], [46, 16], [40, 48]], A.BELLS);
      if (g.fruit) hung('fruit', [[80, 34], [62, 29], [68, 52]], A.FRUITS);
    } else if (g.root.length === 1 && g.seed > 1) o.push(`<path d="M${X(50)} ${Y(60)} v${3 * u}" stroke="#f0d3a4" stroke-width="${sw(2)}" stroke-linecap="round"/>`);
    svg.innerHTML = o.join('');
  }
  if (window.ResizeObserver) new ResizeObserver(() => { if (svg && svg.isConnected) paint(); }).observe(R.$('field'));
  function ground(o = {}) {
    R.scene('soil', o);
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'plant'); R.$('field').appendChild(svg);
    if (o.stones === false) svg.dataset.bare = 1;
    else STONES.forEach(([x, y, r]) => R.put('stone', { x, y: y + 5, s: r * 1.7, how: 'still', in: false, z: 12 }));
    requestAnimationFrame(paint);
  }
  const wets = () => WATER.map(([x, y], i) => R.put('wet', { x, y: y + 4, s: 13, how: 'still', in: false, z: 13, cls: 'wet' + (g.drunk.includes(i) ? ' dry' : ''), html: '<svg viewBox="0 0 60 40"><path d="M4 22 Q10 4 30 6 Q54 4 56 22 Q54 38 30 36 Q6 38 4 22Z" fill="#58b8ea" stroke="var(--ink)" stroke-width="3"/><path d="M16 18 q8 -6 16 -2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>' }));

  const carry = R.carry;
  async function rootGame() {
    const pools = wets();
    const tip = R.put('tip', { x: 50, y: 63, s: 13, how: 'still', in: false, z: 160, html: '<b class="tip">👇</b>', cls: 'call tipbox' });
    R.say(T.root);
    await new Promise((ok) => {
      const alive = R.alive(); let over = false, bump = 0;
      const blocked = (x, y) => STONES.some(([sx, sy, r]) => Math.hypot(x - sx, (y - sy) * 0.9) < r * 0.86) || y < G + 5 || y > 97 || x < 4 || x > 96;
      const step = (x, y) => {
        let [px, py] = g.root[g.root.length - 1];
        // the root grows little by little after her finger, and never through a stone
        for (let n = 0; n < 5; n++) {
          const d = Math.hypot(x - px, y - py); if (d < 2.4) break;
          const a = Math.atan2(y - py, x - px);
          const go = [0, 0.5, -0.5, 1, -1].map((t) => [px + Math.cos(a + t) * 2.2, py + Math.sin(a + t) * 2.2]).find((q) => !blocked(...q));
          if (!go) { if (Date.now() - bump > 900) { bump = Date.now(); M.sounds.tick(); } break; }
          [px, py] = go; g.root.push(go);
        }
        tip.x = px; tip.y = py + 6; tip.el.style.left = px + '%'; tip.el.style.top = (py + 6) + '%';
        WATER.forEach(([wx, wy], i) => { if (!g.drunk.includes(i) && Math.hypot(px - wx, py - wy) < 8.5) drink(i); });
        paint();
      };
      const drink = (i) => { g.drunk.push(i); pools[i].el.classList.add('dry'); M.sounds.pop(); setTimeout(() => M.sounds.clink(), 120); R.puff(WATER[i][0], WATER[i][1], ['💧'], 6); R.count(`💧 ${g.drunk.length}/3`); if (g.drunk.length === 3 && !over) { over = true; tip.gone(200); setTimeout(() => alive() && ok(), 700); } };
      R.count('💧 0/3');
      R.drag(tip.el, { move: (x, y) => { if (!over && alive()) step(x, y); }, drop: () => {} });
      // a tap on the water also calls the root, a stretch at a time
      R.$('field').onclick = (e) => { if (over || !alive() || e.target.closest('.tipbox')) return; const r = R.$('field').getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; if (y > G) for (let n = 0; n < 4; n++) step(x, y); };
    });
    R.$('field').onclick = null; R.count('');
    await R.say(D.PARTS.root.how);
  }
  async function sunGame() {
    const sun = R.put('sol', { x: 16, y: 32, s: 20, how: 'still', z: 140, cls: 'call' });
    R.say(T.sun);
    await new Promise((ok) => {
      const alive = R.alive(); let over = false, last = 16;
      const shine = (x) => {
        g.grown = Math.min(1, g.grown + Math.min(0.045, Math.abs(x - last) / 260)); last = x;
        g.lean += (((x - 50) / 50) - g.lean) * 0.18;
        paint();
        if (g.grown >= 1 && !over) { over = true; sun.el.classList.remove('call'); M.sounds.match(); setTimeout(() => alive() && ok(), 700); }
      };
      const set = (x) => { x = Math.max(8, Math.min(92, x)); const y = 34 - Math.sin((x - 8) / 84 * Math.PI) * 9; sun.x = x; sun.y = y; sun.el.style.left = x + '%'; sun.el.style.top = y + '%'; shine(x); };
      let auto = 0;
      R.drag(sun.el, { move: (x) => { if (!over && alive()) set(x); }, drop: (x, y, moved) => { if (moved || over || auto) return; const to = sun.x < 50 ? 88 : 12, from = sun.x; let k = 0; const t = () => { if (!alive() || over || ++k > 24) { auto = 0; return; } set(from + (to - from) * k / 24); auto = setTimeout(t, 32); }; t(); } });
    });
    // it stays up, straightens and rests
    sun.go(88, 36, 600, { turn: false, z: 10 });
    for (let i = 0; i < 12; i++) { g.lean *= 0.75; paint(); await R.wait(30); }
    await R.say(D.PARTS.leaf.how);
  }
  async function explore() {
    g = fresh(); ground();
    R.put('forat2', { x: 50, y: 62, s: 15, how: 'still', in: false, z: 11, cls: 'hole', html: '<svg viewBox="0 0 60 60"><path d="M6 6 Q30 -2 54 6 Q52 54 30 54 Q8 54 6 6Z" fill="#3a271d" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 5"/></svg>' });
    const seed = R.put('llavor', { x: 22, y: 36, s: 15, how: 'still', z: 150 });
    R.say(T.seed);
    await carry(seed, 50, 62, 12);
    M.sounds.pop(); seed.gone(10); document.querySelector('.hole').classList.add('shut'); g.seed = 1; paint();
    const cloud = R.put('nuvol', { x: 82, y: 26, s: 32, how: 'still', z: 150 });
    R.say(T.rain);
    await carry(cloud, 50, 26, 16);
    const rain = document.createElement('div'); rain.className = 'rain'; rain.innerHTML = '<i></i>'.repeat(14); R.$('field').appendChild(rain); M.sounds.whoosh();
    await R.wait(1700); rain.remove(); R.$('play').classList.add('damp'); cloud.go(130, 20, 900).then(() => cloud.gone(10));
    document.querySelectorAll('.hole').forEach((e) => e.remove());
    g.seed = 2; g.root = [[50, 57], [50, 60], [50, 63]]; paint(); M.sounds.boing();
    await rootGame();
    await sunGame();
    g.flower = 1; paint(); M.sounds.clink();
    const bee = R.put('abella', { x: 10, y: 40, s: 19, how: 'fly', z: 150 });
    R.say(T.bee);
    await carry(bee, 34, 26, 14);
    bee.act('munch', 700); R.puff(34, 20, ['🟡', '✨'], 8); await R.say(D.PARTS.flower.how);
    bee.go(-30, 10, 1000).then(() => bee.gone(10));
    g.fruit = 1; paint(); M.sounds.match(); R.puff(66, 24, ['✨', '❤️'], 7);
    await R.say(T.fruit);
    await R.next();
  }
  function tree() { g = fresh(); g.seed = 2; g.grown = 1; g.flower = g.fruit = 1; g.root = [[50, 57], [49, 61], [48.5, 65], [48, 69], [44, 71], [39, 72], [34, 71], [30, 68], [26, 67], [30, 68], [34, 71], [39, 74], [41, 79], [42, 84], [42, 90]]; }

  async function part(q) {
    if (!g || g.pale || !g.fruit) tree();
    ground(); R.put('sol', { x: 88, y: 38, s: 15, how: 'still', in: false, z: 2 }); await R.wait(60);
    const mark = (id) => svg.querySelectorAll('.part').forEach((e) => e.classList.toggle('sel', e.dataset.part === id));
    return R.solve(q, {
      ask: () => new Promise((ok) => {
        const alive = R.alive(); let sel = null; const t0 = Date.now();
        mark(null);
        const bar = () => R.panel('parts', () => `<span class="picked">${sel ? M.t(D.PARTS[sel].name) : '👆 🌳'}</span><button class="done" id="done" aria-label="ok"${sel ? '' : ' disabled'}>✅</button>`, (d) => { d.querySelector('#done').onclick = () => { if (!sel || !alive()) return; svg.onclick = null; R.clear(); ok(sel); }; });
        bar();
        svg.onclick = (e) => { const p = e.target.closest('.part'); if (!p || !alive() || Date.now() - t0 < 350) return; sel = p.dataset.part; M.sounds.flip(); mark(sel); bar(); R.name(M.t(D.PARTS[sel].name)); };
      }),
      right: async (id) => { mark(id); await R.say(q.how); await R.next(); mark(null); },
    });
  }
  async function sick(q) {
    ground({ stones: false, night: q.state === 'light' });
    const pot = (st) => {
      const pale = st === 'light', dry = st === 'water', c = pale ? '#e6dc74' : dry ? '#a8ae5c' : '#4fae58', h = pale ? 18 : 58;
      const leaf = (y, s, a) => `<path transform="translate(70 ${y}) rotate(${a})" d="M0 0 Q-14 -16 0 -42 Q14 -16 0 0Z" fill="${c}" stroke="var(--ink)" stroke-width="3"/>`;
      return `<svg viewBox="0 0 140 220"><g class="potplant"><path d="M70 150 Q${pale ? 60 : 70} 100 ${pale ? 84 : 70} ${h}" fill="none" stroke="var(--ink)" stroke-width="${pale ? 7 : 10}" stroke-linecap="round"/><path d="M70 150 Q${pale ? 60 : 70} 100 ${pale ? 84 : 70} ${h}" fill="none" stroke="${pale ? '#d9d48a' : '#8fae4a'}" stroke-width="${pale ? 3 : 5}" stroke-linecap="round"/>${leaf(130, 1, dry ? -140 : -62)}${leaf(118, 1, dry ? 145 : 62)}${leaf(100, 1, dry ? -150 : -52)}${leaf(88, 1, dry ? 150 : 52)}${pale ? '' : leaf(62, 1, dry ? 165 : 4)}</g><path d="M34 158 H106 L98 216 H42Z" fill="#d9784a" stroke="var(--ink)" stroke-width="3.4"/><path d="M28 148 H112 V162 H28Z" fill="#e98d5e" stroke="var(--ink)" stroke-width="3.4"/>${dry ? '<path d="M44 148 l6 -5 6 5 8 -6 6 6 10 -5 8 5" fill="none" stroke="var(--ink)" stroke-width="2.6"/>' : ''}</svg>`;
    };
    const s = R.put('pot', { x: 50, y: 78, s: 50, how: 'still', html: pot(q.state), in: false, z: 60, cls: 'pot' });
    const PIC = { water: '💧', light: '☀️', snack: '🥪', blanket: '🧣' };
    return R.solve(q, {
      ask: () => R.choose(q.options.map((id) => ({ id, pic: `<b class="em">${PIC[id]}</b>`, label: D.NEEDS[id] })), { cls: 'who' }),
      wrong: async (id) => { R.puff(50, 40, [PIC[id]], 5); s.act('nope', 700); await R.wait(500); },
      right: async () => {
        R.puff(50, 30, [PIC[q.state]], 9); R.$('play').classList.remove('night'); if (q.state === 'light') R.put('sol', { x: 82, y: 26, s: 22, how: 'still' });
        await R.wait(500); s.html(pot('')); s.act('hop', 800); M.sounds.match();
        await R.say(q.how); await R.next();
      },
    });
  }
  async function life(q) {
    R.scene('wood');
    const pl = R.put('arbocera', { x: 26, y: 88, s: 44, how: 'still', in: false }), an = R.put('erico', { x: 74, y: 90, s: 38, in: false, flip: true });
    return R.solve(q, {
      ask: () => R.choose([{ id: 'plant', pic: A.draw('arbocera'), label: D.WHO.plant }, { id: 'animal', pic: A.draw('erico'), label: D.WHO.animal }, { id: 'both', pic: `<span class="way">${A.draw('arbocera')}${A.draw('erico')}</span>`, label: D.WHO.both }], { cls: 'ways' }),
      right: async (id) => {
        if (id !== 'animal') { R.touch(pl); R.puff(26, 40, ['✨', '🌿'], 6); }
        if (id !== 'plant') { R.touch(an); R.puff(74, 60, ['✨'], 5); }
        await R.say(q.how); await R.next();
      },
    });
  }

  R.lessons.seed = {
    id: 'seed', icon: '🌱', name: L('La llavor', 'La semilla', 'The seed'),
    explore, async start() { R.clear(); if (!g || g.pale || !g.fruit) tree(); ground(); R.put('sol', { x: 88, y: 38, s: 15, how: 'still', in: false, z: 2 }); await R.say(T.mission); },
    question: (q) => ({ part, sick, life }[q.kind](q)),
    async finale() {
      R.clear(); R.scene('wood', { open: true });
      R.put('arbocera', { x: 50, y: 80, s: 50, how: 'still', z: 80 });
      const birds = [[-20, 20, 34, 40], [120, 14, 66, 44], [-20, 34, 48, 30]].map(([x, y, tx, ty], i) => { const b = R.put('tord', { x, y, s: 19, how: 'fly', in: false, z: 90 }); setTimeout(() => b.go(tx, ty, 1100), i * 260); return b; });
      await R.say(T.birds, { min: 2400 });
      birds.forEach((b, i) => { b.act('munch', 600); setTimeout(() => b.go([-25, 125, 125][i], 10 + i * 8, 1500), 500); });
      await R.wait(1100);
      R.say(T.wood);
      const kinds = ['arbocera', 'pi', 'alzina', 'ullastre'];
      const wood = [[12, 62, 24], [30, 58, 22], [70, 58, 22], [88, 62, 25], [50, 60, 20], [20, 76, 32], [80, 76, 32], [4, 86, 36], [97, 88, 38], [30, 92, 38], [70, 94, 40]];
      wood.forEach(([x, y, s], i) => setTimeout(() => { R.puff(x, y - 4, ['🌱'], 3); M.sounds.pop(); R.put(kinds[i % 4], { x, y, s, how: 'still', z: Math.round(y), cls: 'rise' }); }, i * 260));
      await R.wait(wood.length * 260 + 500);
      [['erico', 50, 98, 20], ['tortuga', 16, 99, 20], ['trencapinyons', 30, 44, 15], ['puput', 84, 99, 20], ['oliba', 72, 48, 15], ['xoriguer', 52, 22, 22]].forEach(([id, x, y, s], i) => setTimeout(() => R.put(id, { x, y, s, how: id === 'xoriguer' ? 'fly' : 'hop', z: 120 }), i * 180));
      M.confetti(['🍃', '🌿', '🍓', '⭐']);
      await R.wait(3400);
    },
    wins: () => D.WINS.seed,
    state: () => ({ plant: g && { grown: g.grown, drunk: g.drunk.length, flower: g.flower, fruit: g.fruit } }),
  };
})();
