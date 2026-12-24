// "El meu poble", mission 5: her own plan. She puts the pieces of her room or of a square where she wants, seen from above; then the
// balloon comes down and the plan stands up around the twins. Nothing to get right: no hearts. It is kept as she leaves it.
(function () {
  const TK = window.TK, M = window.Mellis, A = window.TOWN_ART, { r, c, p, NO, thin, INK } = A;
  const L = (ca, es, en) => ({ ca, es, en });
  const { sfx, on, wait, $ } = TK;
  const X = {
    which: L('Un plànol es dibuixa com si ho miràssim des de dalt. Quin vols fer?', 'Un plano se dibuja como si lo mirásemos desde arriba. ¿Cuál quieres hacer?', 'A plan is drawn as if we were looking from above. Which one do you want to make?'),
    room: L('La meva habitació', 'Mi habitación', 'My room'), square: L('La meva plaça', 'Mi plaza', 'My square'),
    how: L('Tria peces i arrossega-les. Si en toques una, gira!', 'Elige piezas y arrástralas. ¡Si tocas una, gira!', 'Choose pieces and drag them. Tap one and it turns!'),
    see: L('Mira! El teu plànol s\'ha aixecat.', '¡Mira! Tu plano se ha levantado.', 'Look! Your plan is standing up.'),
    full: L('Ja no hi cap res més!', '¡Ya no cabe nada más!', 'No more room!'),
    keep: L('El teu plànol queda desat. Compara\'l amb la teva habitació de veritat!', 'Tu plano queda guardado. ¡Compáralo con tu habitación de verdad!', 'Your plan is saved. Compare it with your real room!'),
    keep2: L('El teu plànol queda desat.', 'Tu plano queda guardado.', 'Your plan is saved.'),
  };
  // w × d is what it takes on the floor, h how tall it is; top: from above (w × d) · front(w, long): the side she sees from the street
  const K = (w, d, h, name, top, front) => ({ w, d, h, name, top, front });
  const PIECES = {
    room: {
      bed: K(44, 66, 18, L('El llit', 'La cama', 'The bed'), r(0, 0, 44, 66, '#c98b5a', 3) + r(3, 4, 38, 59, '#fff', 3) + r(8, 7, 28, 13, '#dff3ff', 4) + r(3, 25, 38, 38, '#9b5de5', 3) + p('M3 33h38', 'none', 'stroke="#d9c2ff" stroke-width="3"'), (w) => r(0, 0, w, 18, '#c98b5a', 2) + r(2, 1, w - 4, 8, '#9b5de5', 2)),
      wardrobe: K(56, 24, 58, L("L'armari", 'El armario', 'The wardrobe'), r(0, 0, 56, 24, '#c98b5a', 2) + r(4, 4, 48, 16, '#dba673', 1, thin), (w) => r(0, 0, w, 58, '#c98b5a', 2) + p(`M${w / 2} 0v58`) + c(w / 2 - 4, 30, 1.800, '#ffe7a0', thin) + c(w / 2 + 4, 30, 1.800, '#ffe7a0', thin)),
      desk: K(50, 26, 26, L('La taula', 'La mesa', 'The desk'), r(0, 0, 50, 26, '#ffd23f', 2) + r(6, 5, 14, 10, '#fff', 1, thin) + c(40, 9, 5, '#ff6fb5', thin), (w) => r(0, 0, w, 6, '#ffd23f', 1) + r(3, 6, 4, 20, '#c99700', 0) + r(w - 7, 6, 4, 20, '#c99700', 0)),
      chair: K(20, 20, 28, L('La cadira', 'La silla', 'The chair'), r(0, 0, 20, 20, '#2ec4b6', 4) + r(0, 0, 20, 5, '#1d8f85', 2), (w) => r(2, 0, w - 4, 14, '#2ec4b6', 3) + r(2, 14, w - 4, 4, '#1d8f85', 1) + p(`M4 18v10M${w - 4} 18v10`, 'none', 'stroke-width="2.200"')),
      rug: K(64, 44, 0, L('La catifa', 'La alfombra', 'The rug'), `<ellipse cx="32" cy="22" rx="31" ry="21" fill="#ff8fab"/><ellipse cx="32" cy="22" rx="22" ry="14" fill="#ffd6e4"/>`, null),
      shelf: K(50, 16, 48, L('El prestatge', 'La estantería', 'The bookshelf'), r(0, 0, 50, 16, '#a8703f', 1) + [0, 1, 2, 3, 4, 5].map((i) => r(4 + i * 7, 4, 6, 9, ['#e5383b', '#3a86ff', '#ffd23f', '#2ec4b6', '#9b5de5', '#ff9f1c'][i], .5, thin)).join(''), (w) => r(0, 0, w, 48, '#a8703f', 1) + [3, 26].map((y) => r(3, y, w - 6, 18, '#6b4226', 1, thin) + Array.from({ length: Math.floor((w - 8) / 6) }, (_, i) => r(4 + i * 6, y + 4, 5, 14, ['#e5383b', '#3a86ff', '#ffd23f', '#2ec4b6', '#9b5de5', '#ff9f1c'][(i + y) % 6], .5, thin)).join('')).join('')),
      toys: K(30, 20, 16, L('La capsa de joguines', 'La caja de juguetes', 'The toy box'), r(0, 0, 30, 20, '#ff9f1c', 2) + c(9, 9, 5, '#e5383b', thin) + c(20, 10, 6, '#3a86ff', thin) + r(12, 3, 6, 6, '#2a9d4a', 1, thin), (w) => c(w * .3, 2, 5, '#e5383b', thin) + c(w * .7, 1, 5, '#3a86ff', thin) + r(0, 2, w, 14, '#ff9f1c', 2)),
      plant: K(20, 20, 32, L('La planta', 'La planta', 'The plant'), c(10, 10, 9, '#5fbf6a') + c(7, 7, 3, '#8ddd92', NO) + c(13, 12, 2.500, '#8ddd92', NO), (w) => p(`M${w / 2} 22C2 18 2 4 ${w / 2} 0c8 4 8 18 0 22z`, '#5fbf6a') + p(`M${w / 2 - 6} 20h12l-2 12h-8z`, '#e4572e')),
      lamp: K(18, 18, 46, L('El llum de peu', 'La lámpara de pie', 'The floor lamp'), c(9, 9, 8.500, '#fff0a8') + c(9, 9, 3, '#ffd23f', thin), (w) => p(`M${w / 2} 16v28M${w / 2 - 6} 45h12`, 'none', 'stroke-width="2.600"') + p(`M${w / 2 - 5} 0h10l4 16H${w / 2 - 9}z`, '#fff0a8')),
      window: K(44, 8, 40, L('La finestra', 'La ventana', 'The window'), r(0, 0, 44, 8, '#bfe6f7', 1) + p('M0 4h44'), (w) => r(0, 0, w, 30, '#bfe6f7', 1) + p(`M${w / 2} 0v30M0 15h${w}`)),
    },
    square: {
      tree: K(34, 34, 48, L("L'arbre", 'El árbol', 'The tree'), c(17, 17, 16, '#5fbf6a') + c(12, 12, 4, '#8ddd92', NO) + c(22, 20, 3, '#8ddd92', NO), (w) => r(w / 2 - 3, 28, 6, 20, '#9a6a43', 1) + c(w / 2, 16, 16, '#5fbf6a') + c(w / 2 - 6, 11, 4, '#8ddd92', NO)),
      fountain: K(52, 52, 30, L('La font', 'La fuente', 'The fountain'), c(26, 26, 25, '#e8e2d6') + c(26, 26, 19, '#7fd3f0') + c(26, 26, 7, '#f6f1e6') + c(26, 26, 3, '#7fd3f0'), (w) => p(`M${w / 2} 14C${w / 2 - 2} 2 ${w / 2 - 12} 4 ${w / 2 - 13} 14M${w / 2} 14C${w / 2 + 2} 2 ${w / 2 + 12} 4 ${w / 2 + 13} 14`, 'none', 'stroke="#7fd3f0" stroke-width="3"') + r(w / 2 - 3, 10, 6, 14, '#f6f1e6', 1) + r(0, 18, w, 12, '#e8e2d6', 5)),
      bench: K(36, 14, 14, L('El banc', 'El banco', 'The bench'), r(0, 0, 36, 14, '#c98b5a', 2) + p('M0 5h36M0 9h36', 'none', thin), (w) => r(0, 0, w, 5, '#c98b5a', 1) + r(0, 6, w, 3, '#b5723c', 1) + p(`M4 9v5M${w - 4} 9v5`, 'none', 'stroke-width="2.200"')),
      slide: K(62, 20, 38, L('El tobogan', 'El tobogán', 'The slide'), r(0, 0, 14, 20, '#ffd23f', 2) + r(14, 3, 48, 14, '#ff6fb5', 4) + p('M14 7h46M14 13h46', 'none', thin), (w) => (w > 40 ? p('M3 38V6M12 38V6M3 14h9M3 22h9M3 30h9', 'none', 'stroke-width="2.200"') + p(`M2 6h13c14 3 22 26 ${w - 16} 27v5C28 38 24 14 12 11H2z`, '#ff6fb5') : r(3, 4, w - 6, 34, '#ff6fb5', 3) + r(0, 0, w, 6, '#ffd23f', 1))),
      swing: K(50, 22, 38, L('Els gronxadors', 'Los columpios', 'The swings'), r(0, 9, 50, 4, '#3a86ff', 1) + r(8, 5, 12, 12, '#ffd23f', 2) + r(30, 5, 12, 12, '#ffd23f', 2), (w) => p(`M2 38L6 1h${w - 12}l4 37`, 'none', 'stroke="#3a86ff" stroke-width="3"') + `<g class="sway">${p(`M${w * .3} 2v24M${w * .3 + 8} 2v24`, 'none', thin) + r(w * .3 - 2, 25, 12, 4, '#ffd23f', 1)}</g>`),
      flowers: K(44, 18, 8, L('Les flors', 'Las flores', 'The flower bed'), r(0, 0, 44, 18, '#7cc36a', 6) + [[7, 6], [16, 12], [25, 6], [34, 12], [39, 5]].map(([x, y], i) => c(x, y, 3.600, ['#ff6fb5', '#ffd23f', '#9b5de5', '#ff6b4a', '#fff'][i], thin)).join(''), (w) => r(0, 3, w, 6, '#7cc36a', 3) + Array.from({ length: Math.floor(w / 9) }, (_, i) => c(5 + i * 9, 2, 3.400, ['#ff6fb5', '#ffd23f', '#9b5de5', '#ff6b4a'][i % 4], thin)).join('')),
      kiosk: K(42, 34, 42, L('El quiosc', 'El quiosco', 'The kiosk'), r(0, 0, 42, 34, '#e5383b', 3) + [0, 1, 2].map((i) => r(4 + i * 13, 1, 7, 32, '#fff', 0, NO)).join('') + r(0, 0, 42, 34, 'none', 3), (w) => r(3, 12, w - 6, 30, '#fff3dc', 1) + r(7, 18, w - 14, 12, '#5d3a20', 1) + A.awning(0, 4, w, '#e5383b', '#fff', 5)),
      light: K(14, 14, 48, L('El fanal', 'La farola', 'The street lamp'), c(7, 7, 6.500, '#fff6cf') + c(7, 7, 2, INK, NO), (w) => p(`M${w / 2} 48V11M${w / 2 - 4} 47h8`, 'none', 'stroke-width="2.800"') + c(w / 2, 6, 6, '#fff6cf')),
      pond: K(60, 38, 0, L("L'estany", 'El estanque', 'The pond'), `<path d="M4 18C6 4 24 1 38 4s22 8 18 20-24 14-38 11S2 28 4 18z" fill="#7fd3f0" stroke="#4aa3bf"/>` + p('M16 14q5-3 9 0M32 24q5-3 9 0', 'none', 'stroke="#fff"'), null),
      bin: K(14, 14, 18, L('La paperera', 'La papelera', 'The litter bin'), c(7, 7, 6.500, '#5d6b82') + c(7, 7, 4, '#2a2f45', thin), (w) => p(`M1 2h${w - 2}l-2 16H3z`, '#5d6b82') + p(`M0 2h${w}`, 'none', 'stroke-width="2.600"')),
    },
  };
  const LOOSE = new Set(['chair', 'plant', 'lamp', 'tree', 'fountain', 'slide', 'swing', 'light', 'bin', 'window']); // no flat top: from the street only their front is seen
  const KEY = 'mellis.town.plans', BW = 260, BD = 236; // { room: [[kind, x, y, quarter turns]], square: […] }
  const LOW = Math.asin(.62);
  // what lies about on her table, above and below the paper
  const PENCIL = (x, y, f, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${r(0, 0, 46, 7, f, 1) + p('M46 0l10 3.500L46 7z', '#ffe0b8') + p('M53 2.500l3 1-3 1z', INK, NO) + r(-7, 0, 7, 7, '#ff8fab', 2)}</g>`;
  const RULER = r(0, 0, 108, 15, '#ffe98a', 1) + Array.from({ length: 21 }, (_, i) => p(`M${4 + i * 5} 0v${i % 2 ? 4 : 7}`, 'none', thin)).join('');
  const TOOLS = ['a', 'b'].map((k) => `<svg class="bd-tools ${k}" viewBox="0 0 260 40" aria-hidden="true"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none">${k === 'a' ? PENCIL(20, 14, '#3a86ff', 4) + PENCIL(96, 24, '#2a9d4a', -8) + PENCIL(176, 12, '#e5383b', 6) : `<g transform="translate(14 12) rotate(-2)">${RULER}</g>` + r(150, 10, 26, 16, '#fff', 4) + r(150, 10, 12, 16, '#8ecae6', 4) + PENCIL(196, 18, '#ffb703', 7)}</g></svg>`).join('');
  let st = null;

  function build(kind) {
    const scene = $('scene');
    $('map').hidden = true; scene.hidden = false;
    scene.innerHTML = `<div class="bd bd-${kind}">${TOOLS}<div class="bd-floor"></div><div class="bd-wall"></div><div class="bd-things"></div></div>`;
    st = { kind, items: (M.store.get(KEY, {})[kind] || []).filter((x) => PIECES[kind][x[0]]), tilt: 1, scene, bd: scene.querySelector('.bd'), things: scene.querySelector('.bd-things') };
    TK.onPads = fit; fit(); draw();
  }
  function fit() {
    if (!st || !st.scene.clientWidth) return;
    const a = LOW + (Math.PI / 2 - LOW) * st.tilt, s = Math.sin(a), co = Math.cos(a) / Math.cos(LOW), W = st.scene.clientWidth, H = st.scene.clientHeight;
    st.s = s; st.c = co; const g = TK.measure(), w = W - g.left - g.right, h = H - g.top - g.bottom; st.u = Math.min((w - 14) / BW, (h - 14) / (BD * s + 64 * co), 3.200);
    st.ox = g.left + (w - BW * st.u) / 2; st.oy = g.top + (h - (BD * s + 60 * co) * st.u) / 2 + 60 * co * st.u;
    const e = st.bd.style; e.setProperty('--u', st.u + 'px'); e.setProperty('--s', s); e.setProperty('--c', co); e.setProperty('--t', st.tilt); e.transform = `translate(${st.ox}px, ${st.oy}px)`;
  }
  const size = ([k, , , q]) => { const d = PIECES[st.kind][k]; return q % 2 ? [d.d, d.w] : [d.w, d.d]; };
  function thing(it, i) {
    const [k, x, y, q] = it, d = PIECES[st.kind][k], [w, dd] = size(it), el = document.createElement('div');
    el.className = 'it' + (d.h ? '' : ' low') + (LOOSE.has(k) ? ' loose' : ''); el.dataset.i = i;
    el.style.cssText = `--x:${x};--y:${y + dd / 2};--w:${w};--d:${dd};--h:${d.h};z-index:${d.h ? Math.round(y + dd / 2) + 2 : 1}`;
    el.innerHTML = `<svg class="it-top" viewBox="${-w / 2} ${-dd / 2} ${w} ${dd}"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none" transform="rotate(${q * 90}) translate(${-d.w / 2} ${-d.d / 2})">${d.top}</g></svg>` +
      (d.front ? `<svg class="it-front" viewBox="0 0 ${w} ${d.h}"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none">${d.front(w)}</g></svg>` : '');
    return el;
  }
  function draw() { st.things.innerHTML = ''; st.items.forEach((it, i) => st.things.appendChild(thing(it, i))); }
  const save = () => { const all = M.store.get(KEY, {}); all[st.kind] = st.items; M.store.set(KEY, all); };
  const inside = (it) => { const [w, d] = size(it); it[1] = Math.round(Math.max(w / 2, Math.min(BW - w / 2, it[1]))); it[2] = Math.round(Math.max(d / 2, Math.min(BD - d / 2, it[2]))); };
  // where there is most room for a new piece
  function spot(k) {
    let best = [BW / 2, BD / 2], far = -1;
    for (let x = 34; x <= BW - 34; x += 24) for (let y = 34; y <= BD - 34; y += 24) { const d = Math.min(...st.items.map((o) => Math.hypot(o[1] - x, o[2] - y)), Math.hypot(x - BW / 2, y - BD / 2) * -.2 + 200); if (d > far) { far = d; best = [x, y]; } }
    return [k, best[0], best[1], 0];
  }
  function tilt(t, ms = 1300) {
    const a = st.tilt, t0 = performance.now(), mine = st;
    if (M.calm) { st.tilt = t; fit(); return Promise.resolve(); }
    return new Promise((ok) => { (function f(now) { if (st !== mine) return; const q = Math.min(1, Math.max(0, now - t0) / ms); st.tilt = a + (t - a) * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q)); fit(); if (q < 1) requestAnimationFrame(f); else ok(); })(t0); });
  }

  TK.lesson(5, {
    free: true, icon: '📐', name: L('El meu plànol', 'Mi plano', 'My plan'), gift: '📐',
    async start() {
      const map = TK.map; this.now = { step: 'which' };
      TK.hint(null);
      { const q = map.spot('park', 52, 62); map.look(q.x, q.y, { ms: 0, rest: null }); }
      TK.ask(X.which);
      const kind = await on(new Promise((ok) => TK.tray(() => `<div class="which">${['room', 'square'].map((k) => `<button class="whichb" data-k="${k}">${thumb(k)}<span>${M.t(X[k])}</span></button>`).join('')}</div>`, (t) => t.querySelectorAll('.whichb').forEach((b) => b.addEventListener('click', () => { M.sounds.pop(); ok(b.dataset.k); })))));
      build(kind);
      this.now = { step: 'make', kind };
      TK.ask(X.how);
      let up = false, went = false;
      const list = Object.keys(PIECES[kind]);
      const tray = () => (up ? '' : `<div class="pieces">${list.map((k) => `<button class="piece" data-k="${k}" aria-label="${M.t(PIECES[kind][k].name)}">${mini(kind, k)}</button>`).join('')}</div>`) + `<div class="planbtns"><button class="flybtn wide" id="fly">${TK.LESSONS[3].gift}<span>${M.t(up ? L2.up : L2.down)}</span></button><button class="go small" id="done"${went ? '' : ' hidden'}>👍</button></div>`;
      const wire = (t) => {
        t.querySelectorAll('.piece').forEach((b) => b.addEventListener('click', () => { if (st.items.length >= 18) { sfx.bump(); TK.ask(X.full); return; } const it = spot(b.dataset.k); inside(it); st.items.push(it); save(); draw(); M.sounds.pop(); TK.say(M.t(PIECES[kind][b.dataset.k].name)); const el = st.things.lastChild; if (el) el.classList.add('fresh'); }));
        t.querySelector('#fly').addEventListener('click', async () => {
          if (this.moving) return; this.moving = true;
          up = !up; sfx.whoosh(!up); if (up) TK.drawTray(); await on(tilt(up ? 0 : 1)); this.moving = false;
          if (up) { twins(); sfx.magic(); if (!went) { went = true; TK.ask(X.see); } } else st.things.querySelectorAll('.pp').forEach((x) => x.remove());
          TK.drawTray();
        });
        t.querySelector('#done').addEventListener('click', () => { M.sounds.pop(); done(); });
      };
      let done;
      const over = new Promise((ok) => { done = ok; });
      TK.tray(tray, wire);
      drag();
      await on(over);
      this.now = null; TK.tray(''); TK.keep({ free: true });
      if (st.tilt > .5) { await on(tilt(0)); twins(); }
      TK.fireworks(4);
      await TK.tell(kind === 'room' ? X.keep : X.keep2, { rest: 900 });
      TK.finish({ free: true });
    },
    stop() { st = null; this.moving = false; },
  });
  const L2 = { up: L('Pujar', 'Subir', 'Go up'), down: L('Baixar', 'Bajar', 'Go down') };
  const mini = (kind, k) => { const d = PIECES[kind][k]; return A.svg(d.w, d.d, d.top); };
  const thumb = (k) => (k === 'room' ? A.svg(70, 50, r(1, 1, 68, 48, '#ffeccf', 3) + `<g transform="translate(6 5) scale(.5)">${PIECES.room.bed.top}</g><g transform="translate(38 5) scale(.5)">${PIECES.room.desk.top}</g><g transform="translate(34 24) scale(.45)">${PIECES.room.rug.top}</g>`) : A.svg(70, 50, r(1, 1, 68, 48, '#e9dcc0', 3) + `<g transform="translate(23 12) scale(.48)">${PIECES.square.fountain.top}</g><g transform="translate(4 4) scale(.45)">${PIECES.square.tree.top}</g><g transform="translate(50 28) scale(.45)">${PIECES.square.tree.top}</g><g transform="translate(47 6) scale(.45)">${PIECES.square.bench.top}</g>`));

  // the twins come in and look around
  function twins() {
    ['twin1', 'twin2'].forEach((who, k) => {
      const el = document.createElement('div'); el.className = 'pp joy'; el.style.cssText = `--x:${BW / 2 - 16 + k * 32};--y:${BD - 14};z-index:${BD - 13}`;
      el.innerHTML = `<span class="pp-shade"></span><span class="pp-front">${A.person(who)}</span>`; st.things.appendChild(el);
    });
  }
  // moving, turning and taking away
  function drag() {
    const sc = st.scene; let id = null, cur = null, x0 = 0, y0 = 0, dx = 0, dy = 0, moved = false;
    const at = (e) => { const b = sc.getBoundingClientRect(); return [(e.clientX - b.left - st.ox) / st.u, (e.clientY - b.top - st.oy) / (st.u * st.s)]; };
    sc.onpointerdown = (e) => {
      if (id !== null || !st || st.tilt < .97) return;
      const [x, y] = at(e);
      // the smallest piece under the finger, with a little room around it
      const hit = st.items.map((it, i) => ({ i, it, s: size(it) })).filter(({ it, s }) => Math.abs(it[1] - x) <= Math.max(s[0] / 2, 16) + 3 && Math.abs(it[2] - y) <= Math.max(s[1] / 2, 16) + 3).sort((a, b) => a.s[0] * a.s[1] - b.s[0] * b.s[1])[0];
      if (!hit) return;
      id = e.pointerId; cur = hit.i; x0 = e.clientX; y0 = e.clientY; dx = hit.it[1] - x; dy = hit.it[2] - y; moved = false;
      try { sc.setPointerCapture(id); } catch { /* the finger is gone */ }
    };
    const el = () => st.things.querySelector(`.it[data-i="${cur}"]`);
    sc.onpointermove = (e) => {
      if (e.pointerId !== id || !st) return;
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return;
      moved = true;
      const [x, y] = at(e), it = st.items[cur], n = el(), [, d] = size(it);
      it[1] = x + dx; it[2] = y + dy;
      n.style.setProperty('--x', it[1]); n.style.setProperty('--y', it[2] + d / 2); n.classList.add('held');
      n.classList.toggle('bye', it[1] < -6 || it[2] < -6 || it[1] > BW + 6 || it[2] > BD + 6);
    };
    sc.onpointerup = sc.onpointercancel = (e) => {
      if (e.pointerId !== id || !st) { id = null; return; }
      id = null;
      const it = st.items[cur];
      if (!moved) { it[3] = (it[3] + 1) % 4; M.sounds.flip(); } else if (it[1] < -6 || it[2] < -6 || it[1] > BW + 6 || it[2] > BD + 6) { st.items.splice(cur, 1); M.sounds.boing(); } else { sfx.tap(); st.items.push(st.items.splice(cur, 1)[0]); }
      if (st.items.includes(it)) inside(it);
      save(); draw();
    };
  }
  window.addEventListener('resize', () => { if (st) fit(); });
  if (window.ResizeObserver) new window.ResizeObserver(() => { if (st) fit(); }).observe($('scene'));
  window.TOWN_PIECES = PIECES;
})();
