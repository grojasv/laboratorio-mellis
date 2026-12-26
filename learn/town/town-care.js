// "El meu poble", mission 7: the town belongs to everybody. She cleans the square (each thing in its bin), gives things another life (the
// four Rs), helps somebody across the road, turns twelve cars into one bus, and chooses what the square gets: that stays in her town.
(function () {
  const TK = window.TK, M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART, T = window.TOWN, { r, c, p, NO, thin, INK } = A;
  const L = (ca, es, en) => ({ ca, es, en });
  const { sfx, on, wait, $ } = TK;
  const X = {
    clean: L('La plaça és de tots, i mira com està! Duu cada cosa al seu contenidor.', 'La plaza es de todos, ¡y mira cómo está! Lleva cada cosa a su contenedor.', 'The square belongs to everybody, and look at it! Take each thing to its bin.'),
    cleanHow: L('Pensa de què està fet.', 'Piensa de qué está hecho.', 'Think about what it\'s made of.'),
    shiny: L('Que neta! Ara hi fa ganes de jugar.', '¡Qué limpia! Ahora dan ganas de jugar.', 'So clean! Now it makes you want to play.'),
    rs: L('Pensa bé: què és millor fer?', 'Piensa bien: ¿qué es lo mejor?', "Think carefully: what's the best thing to do?"),
    rsHow: L('Es pot gastar menys? Es pot tornar a usar? Es pot adobar? Si no, reciclam.', '¿Se puede gastar menos? ¿Se puede volver a usar? ¿Se puede arreglar? Si no, reciclamos.', 'Can we use less? Can we use it again? Can we mend it? If not, we recycle.'),
    where: L('Aquesta padrina vol creuar. Per on és segur?', 'Esta abuela quiere cruzar. ¿Por dónde es seguro?', 'This grandma wants to cross. Where is it safe?'),
    whereHow: L('Els cotxes ens han de veure bé, i nosaltres a ells.', 'Los coches nos tienen que ver bien, y nosotras a ellos.', 'Cars need to see us well, and we need to see them.'),
    zebra: L('Aquí no hi ha semàfor. Mira a banda i banda abans de creuar.', 'Aquí no hay semáforo. Mira a los dos lados antes de cruzar.', 'There are no traffic lights here. Look both ways before you cross.'),
    light: L('Aquí hi ha semàfor. Quan heu de creuar?', 'Aquí hay semáforo. ¿Cuándo tenéis que cruzar?', 'There are traffic lights here. When should you cross?'),
    lightHow: L('En vermell, esperam a la voravia. En verd, miram i creuam.', 'En rojo, esperamos en la acera. En verde, miramos y cruzamos.', 'On red, we wait on the pavement. On green, we look and cross.'),
    comes: L('Ve un cotxe!', '¡Viene un coche!', 'A car is coming!'), free: L('No ve ningú.', 'No viene nadie.', 'Nobody is coming.'),
    left: L('Esquerra', 'Izquierda', 'Left'), right: L('Dreta', 'Derecha', 'Right'), cross: L('Creuar', 'Cruzar', 'Cross'),
    jam: L('Dotze persones en dotze cotxes: quin embús! Toca\'ls i puja-les al bus.', 'Doce personas en doce coches: ¡menudo atasco! Tócalos y súbelas al bus.', 'Twelve people in twelve cars: what a traffic jam! Tap them and put them on the bus.'),
    bus: L('Totes dins un sol bus! Menys fum, menys renou i més lloc per jugar.', '¡Todas en un solo bus! Menos humo, menos ruido y más sitio para jugar.', 'All of them in just one bus! Less smoke, less noise and more room to play.'),
    wish: L("L'ajuntament escolta la gent. Tria tu: què posam a la plaça?", 'El ayuntamiento escucha a la gente. Elige tú: ¿qué ponemos en la plaza?', 'The town hall listens to people. You choose: what shall we put in the square?'),
    done: L('Fet! Un poble és millor quan tothom el cuida.', '¡Hecho! Un pueblo es mejor cuando todo el mundo lo cuida.', 'Done! A town is better when everybody looks after it.'),
  };
  const who = (o, x, y, k, cls = '') => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">${A.body(typeof o === 'string' ? A.LOOK[o] : o)}</g></g>`;
  // a scene for the whole screen: its box is what must be seen between the bars; the rest runs to the edges
  let box = null;
  function fit() {
    const v = document.querySelector('#scene .care'); if (!v || !box) return;
    const g = TK.measure(), W = window.innerWidth, H = window.innerHeight, [x, y, bw, bh] = box, fw = W - g.left - g.right, fh = H - g.top - g.bottom, u = Math.min(fw / bw, fh / bh);
    v.setAttribute('viewBox', [x + bw / 2 - (g.left + fw / 2) / u, y + bh / 2 - (g.top + fh / 2) / u, W / u, H / u].map((n) => n.toFixed(1)).join(' '));
  }
  const scene = (body, cls, b) => { $('map').hidden = true; const s = $('scene'); s.hidden = false; s.onclick = s.onpointerdown = s.onpointermove = null; box = b; s.innerHTML = `<svg class="care ${cls}" aria-hidden="true"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`; TK.onPads = fit; fit(); return s; };

  // ---------- what is left lying about (48 × 48) ----------
  const IT = {
    newspaper: p('M6 14l30-6 6 28-30 6z', '#f4f1e8') + p('M11 19l22-4M13 26l10-2M14 32l10-2M27 23l9-2 2 9-9 2z', 'none', thin),
    box: p('M5 18l19-7 19 7v18l-19 7-19-7z', '#d9a06a') + p('M5 18l19 7 19-7M24 25v18', 'none') + p('M14 14l19 8v6', 'none', 'stroke="#f3dcb7" stroke-width="3"'),
    bottle: p('M19 4h10v7c6 4 6 8 6 12v18c0 3-22 3-22 0V23c0-4 0-8 6-12z', '#bfe6f7') + r(18, 3, 12, 5, '#3a86ff', 1) + r(13, 24, 22, 9, '#ff9f1c', 0, thin),
    can: p('M12 9h24v30c0 5-24 5-24 0z', '#e5383b') + `<ellipse cx="24" cy="9" rx="12" ry="4" fill="#cfd8e6"/>` + p('M12 20c8 6 16-6 24 0v9c-8-6-16 6-24 0z', '#fff', thin),
    carton: p('M11 18l5-10h16l5 10v25H11z', '#fff') + p('M11 18h26M16 8v-3h16v3', 'none') + r(11, 26, 26, 11, '#3a86ff', 0, thin) + c(24, 31, 4, '#fff', thin),
    gbottle: p('M20 3h8v13c6 3 7 7 7 11v16H13V27c0-4 1-8 7-11z', '#4fae6d') + r(17, 28, 14, 9, '#fff6dd', 1, thin) + p('M17 22v4', 'none', 'stroke="#c8f0d4" stroke-width="2"'),
    jar: p('M11 14h26v26c0 4-26 4-26 0z', '#dff3f7') + r(9, 7, 30, 8, '#e5383b', 2) + p('M13 30h22v9c0 3-22 3-22 0z', '#d6457a', thin) + p('M16 19v8', 'none', 'stroke="#fff" stroke-width="2.200"'),
    apple: p('M15 9c6 4 12 4 18 0-2 5-9 9-6 15 2 5 5 8 6 14-6 4-12 4-18 0 1-6 4-9 6-14 3-6-4-10-6-15z', '#fff3cf') + p('M15 9c6 4 12 4 18 0l-1 4c-5 3-11 3-16 0zM16 34c6 3 10 3 16 0l1 4c-6 4-12 4-18 0z', '#e5383b', thin) + p('M24 11V4', 'none', 'stroke="#6b4226" stroke-width="2.200"') + c(23, 23, 1.300, INK, NO),
    banana: p('M22 5h5l1 12c10 2 15 12 14 20-5-6-9-8-13-9 1 6 0 11-4 16-3-5-5-10-4-16-5 1-9 4-14 9-1-9 5-18 14-20z', '#ffd23f') + p('M24 17v10', 'none', thin),
    nappy: p('M6 13h36c0 14-6 20-12 25H18C12 33 6 27 6 13z', '#fff') + p('M6 13h9v7l-8-1M42 13h-9v7l8-1', '#8ecae6', thin) + p('M18 32c3-6 9-6 12 0z', '#b5894f', thin),
    brush: p('M8 40L34 12', 'none', 'stroke-width="7"') + p('M8 40L34 12', 'none', 'stroke="#2ec4b6" stroke-width="4"') + p('M28 11l8 8 5-6-7-7z', '#fff') + p('M31 9l8 7', 'none', thin),
  };
  const pic = (id) => A.svg(48, 48, IT[id]);
  const BIN = { paper: '#2f6fde', pack: '#ffc400', glass: '#2a9d4a', food: '#8a5a38', rest: '#7b8190' };
  // a bin with a face and an open mouth: it eats what she brings
  const bin = (id) => A.svg(60, 68, p('M12 63v4M48 63v4', 'none', 'stroke-width="4"') + r(6, 30, 48, 35, BIN[id], 6) + p('M10 30h40v7c0 14-40 14-40 0z', '#4a1230') + p('M18 43c4-7 20-7 24 0-5 5-19 5-24 0z', '#ff7a9a', thin) + p('M12 31l3 6 4-6M41 31l4 6 3-6', '#fff', thin) + `<g class="lid">${p('M3 30C3 6 57 6 57 30z', BIN[id])}<g class="eyes">${c(21, 19, 6, '#fff') + c(39, 19, 6, '#fff') + c(21, 20, 2.600, INK, NO) + c(39, 20, 2.600, INK, NO)}</g>${p('M24 30l3 5 3-5 3 5 3-5', '#fff', thin)}</g>`);

  // ---------- the four Rs: what she finds, and what becomes of it (60 × 60) ----------
  const bike = (flat) => c(15, 42, 11, 'none', 'stroke-width="3"') + (flat ? p('M34 42a11 11 0 1 1 20 5c-4 6-14 7-18 4z', 'none', 'stroke-width="3"') + p('M46 58l3-7M53 57l-2-6', 'none', 'stroke="#e5383b" stroke-width="2"') : c(45, 42, 11, 'none', 'stroke-width="3"')) + p('M15 42l9-20h15l6 20M24 22l7 20h-16M39 22l-8 20M38 22v-7h7M20 20h9', 'none', 'stroke="#ff6fb5" stroke-width="3.400"');
  const bear = (ok) => c(20, 14, 5, '#c98b5a') + c(40, 14, 5, '#c98b5a') + r(17, 30, 26, 24, '#c98b5a', 11) + c(30, 21, 13, '#c98b5a') + c(25, 19, 1.800, INK, NO) + c(35, 19, 1.800, INK, NO) + p('M26 26q4 3 8 0', 'none') + p('M18 34C8 34 8 46 12 48', 'none', 'stroke-width="9"') + p('M18 34C8 34 8 46 12 48', 'none', 'stroke="#c98b5a" stroke-width="6"') + (ok ? p('M42 34c10 0 10 12 6 14', 'none', 'stroke-width="9"') + p('M42 34c10 0 10 12 6 14', 'none', 'stroke="#c98b5a" stroke-width="6"') + r(40, 32, 8, 8, '#ff6fb5', 1, thin) : p('M46 50l9 4', 'none', 'stroke-width="9"') + p('M46 50l9 4', 'none', 'stroke="#c98b5a" stroke-width="6"') + p('M42 35l5 3M42 39l4 4', 'none', 'stroke="#fff" stroke-width="1.800"'));
  const jumper = (f) => p('M20 12l-14 9 6 11 6-3v23h24V29l6 3 6-11-14-9c-4 6-16 6-20 0z', f) + p('M18 38h24M18 43h24', 'none', 'stroke="#fff" stroke-width="2.400"');
  const kid = (o, extra) => `<g transform="translate(8 2) scale(1)">${A.body({ ...A.LOOK.kid2, ...o })}</g>` + (extra || '');
  const apple = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M10 6C4 2 0 7 1 12s6 9 9 7c3 2 8-2 9-7s-3-10-9-6z', '#e5383b') + p('M10 6V1', 'none')}</g>`;
  const CASE = {
    bag: [p('M12 20h36l4 34H8z', '#dff3ff') + p('M20 20c-2-18 22-18 20 0', 'none', 'stroke-width="2.600"') + apple(20, 32), p('M8 30h44l-6 24H14z', '#d9a06a') + p('M12 30c0-28 36-28 36 0', 'none', 'stroke-width="3"') + p('M11 38h38M13 46h34', 'none', thin) + apple(20, 14)],
    tap: [p('M6 14h26c10 0 14 6 14 14h-9c0-4-2-5-6-5H6zM16 14V7h12v7M12 6h20', '#cfd8e6') + p('M41 30v24M37 32v18M45 32v20', 'none', 'stroke="#4aa3e0" stroke-width="3"') + `<ellipse cx="40" cy="55" rx="16" ry="3" fill="#8fd6ff"/>`, p('M6 14h26c10 0 14 6 14 14h-9c0-4-2-5-6-5H6zM16 14V7h12v7M12 6h20', '#cfd8e6') + p('M31 38h20l-3 18H34z', '#dff3ff') + p('M33 45h16', 'none', 'stroke="#4aa3e0" stroke-width="2"')],
    jumper: [jumper('#ff9f1c'), kid({ sk: 'a', hair: 'tails', hc: '#d99a3f', top: '#ff9f1c' })],
    sheet: [r(12, 5, 36, 50, '#fff', 1) + p('M18 14h24M18 21h24M18 28h20M18 35h24M18 42h16', 'none', thin), r(12, 5, 36, 50, '#fff', 1) + c(38, 16, 5, '#ffd23f') + p('M16 48l10-18 7 11 5-7 7 14z', '#5fbf6a') + p('M22 48v-7h7v7', '#e5383b', thin)],
    bike: [bike(true), bike(false) + p('M50 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', '#ffd23f', thin)], bear: [bear(false), bear(true)],
    shards: [p('M8 52l6-18 9 14zM24 54l4-24 12 8-4 16zM42 52l4-14 10 12zM20 26l4-10 8 6z', '#4fae6d') + p('M4 56h52', 'none'), p('M25 4h10v15c8 4 9 9 9 14v23H16V33c0-5 1-10 9-14z', '#6cc98b') + p('M50 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', '#ffd23f', thin)],
    cans: [p('M6 40l18-6 4 14-18 6z', '#e5383b') + p('M30 46l20-4 2 12-20 2z', '#3a86ff') + p('M20 24l20-4 3 11-20 4z', '#ffd23f') + p('M12 42l3 10M36 46l2 9M27 24l3 9', 'none', thin), `<g transform="translate(7 8) scale(.95)">${IT.can}</g>` + p('M50 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', '#ffd23f', thin)],
  };
  const RSIGN = {
    reduce: c(16, 16, 13, '#fff') + p('M9 16h14', 'none', 'stroke-width="4.500"'),
    reuse: c(16, 16, 13, '#fff') + p('M9 13h11M17 8l5 5-5 5M23 20H12M15 15l-5 5 5 5', 'none', 'stroke-width="2.600"'),
    repair: c(16, 16, 13, '#fff') + p('M10 22L18 14M17 8a5 5 0 1 0 7 7l-4 0-3-3z', 'none', 'stroke-width="3"'),
    recycle: c(16, 16, 13, '#fff') + p('M16 7l4 7M16 7l-4 7M10 18l-2 5h7M22 18l2 5h-6M18 12.500l2 1.500 1-2.500', 'none', 'stroke-width="2.600"'),
  };
  const RCOL = { reduce: '#ff9f1c', reuse: '#3a86ff', repair: '#9b5de5', recycle: '#2a9d4a' };

  // ---------- the road (seen from the pavement she stands on) ----------
  const car = (x, y, f, dir = 1, k = 1, cls = '', in1 = '') => `<g class="car ${cls}" transform="translate(${x} ${y}) scale(${dir * k} ${k})"><g>${p('M-32 6c0-10 6-12 14-13 5-10 24-10 31 0 8 1 15 3 15 13v7h-60z', f) + p('M-14-7c4-6 9-6 11-6v6zM1-13c5 0 8 3 10 6H1z', '#dff3ff', thin) + c(-17, 13, 6.500, INK) + c(14, 13, 6.500, INK) + c(-17, 13, 2.500, '#cfd8e6', NO) + c(14, 13, 2.500, '#cfd8e6', NO) + c(25, 1, 2.200, '#fff3a0', thin)}${in1}</g></g>`;
  const AT3 = [50, 150, 250];
  const zebra = (x) => Array.from({ length: 6 }, (_, i) => r(x - 41 + i * 14, 123, 9, 80, '#fff', 1, NO)).join('');
  function road(kind) {
    let o = `<rect x="-900" y="-500" width="2100" height="600" fill="#a9e0fb" ${NO}/>` + p('M-900 60h600C-200 10-120 40-40 22s120-20 190 4 130-30 200-4 120 10 250 0h600v80h-2100z', '#9fd08a', NO) + `<rect x="-900" y="84" width="2100" height="36" fill="#eddcb8"/><rect x="-900" y="120" width="2100" height="86" fill="#8a90a3"/><rect x="-900" y="206" width="2100" height="700" fill="#eddcb8"/>` + p('M-900 118h2100M-900 208h2100', 'none', 'stroke="#fff6e0" stroke-width="4"') + p('M-900 240h2100M-900 290h2100M-900 350h2100' + Array.from({ length: 31 }, (_, i) => `M${-780 + i * 60} 210l${(i - 15) * 5} 180`).join(''), 'none', 'stroke="#d9c08e" stroke-width="1.400"');
    // the same fronts as in her town, on the other side
    [['bakery', -108], ['home', 0], ['school', 108], ['market', 216], ['post', 324], ['library', -216], ['townhall', 432], ['fire', -324]].forEach(([id, x]) => { o += `<g transform="translate(${x} 22)">${A.front(id).replace(/^<svg[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</g><g transform="translate(${x} 5) scale(1 .5)">${A.roof(id).replace(/^<svg[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</g>`; });
    o += p('M-900 163h2100', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="18 14"');
    if (kind !== 'where') o += `<rect x="106" y="122" width="88" height="82" fill="#8a90a3" ${NO}/>` + zebra(150);
    if (kind === 'light') o += p('M238 236V150', 'none', 'stroke-width="7"') + r(217, 74, 42, 84, '#2a2f45', 9) + `<g class="man red">${c(238, 88, 6, '#ff4d4d', NO) + p('M238 95v9M238 104v7', 'none', 'stroke="#ff4d4d" stroke-width="8"')}</g><g class="man green">${c(238, 124, 5, '#3dff8b', NO) + p('M238 129v9l-6 11M238 138l7 10M230 133l8 0 8 4', 'none', 'stroke="#3dff8b" stroke-width="4.500"')}</g>`;
    return o;
  }
  const FCOL = ['#e5383b', '#3a86ff', '#2a9d4a'], SHAPE = ['M0-13l4 8.500 9 1-6.500 6.500 1.500 9.500-8-4.500-8 4.500 1.500-9.500L-13-3.500l9-1z', 'M-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0z', 'M0-12L13 11h-26z'];
  const shape = (i, f) => p(SHAPE[i], f, NO), flag = (i) => A.svg(32, 32, `<g transform="translate(16 16)">${shape(i, FCOL[i])}</g>`);
  const mark = (i, x, y) => `<g class="mark" data-k="${i}"><circle cx="${x}" cy="${y}" r="24" fill="${FCOL[i]}" stroke="#fff" stroke-width="4"/><g transform="translate(${x} ${y})">${shape(i, '#fff')}</g></g>`;

  TK.lesson(7, {
    icon: '💚', name: L('El poble és de tots', 'El pueblo es de todos', 'Our town'), gift: '💚',
    leaves(map) { const w = M.store.get('mellis.town.wish', null); if (w) map.wish(w); },
    async start() {
      const deal = this.deal = C.careDeal(), N = 1 + 4 + 3;
      // ---------- the square, dirty ----------
      TK.dots(0, N);
      // she is in her own square, and there are things all over the ground
      const map = TK.map, mid = map.spot('square', 52, 14);
      let left = deal.waste.slice(), sel = null, done;
      map.host.classList.add('messy'); map.host.style.setProperty('--clean', 0); TK.still = true;
      const name = (id) => M.t(T.WASTE.find((w) => w.id === id).t);
      const binAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest('.binb'); };
      const mouths = () => $('tray').querySelectorAll('.binb').forEach((q) => { q.classList.toggle('open', !!sel); q.classList.remove('wide'); });
      const bits = {};
      const put = async (id, b, dropped) => {
        if (!TK.free() || !left.includes(id)) return;
        const w = T.WASTE.find((q) => q.id === id), at = (x) => $('tray').querySelector(`[data-b="${x}"]`), ok = w.bin === b;
        sel = null; mark();
        if (!ok) { const { reveal } = await TK.wrong('w' + id, at(b)); if (!reveal) return; at(w.bin).classList.add('good'); await wait(900); }
        left = left.filter((q) => q !== id);
        const el = bits[id], e2 = at(w.bin); el.style.visibility = 'hidden'; e2.classList.remove('good', 'yum'); e2.classList.add('open');
        if (!left.length) TK.lock(true);
        if (!dropped || !ok) await on(M.fly(el, e2.querySelector('svg'), { html: `<span class="flybit">${pic(id)}</span>`, ms: 420, lift: 50, scale: .5 }));
        el.remove(); e2.classList.remove('open'); void e2.offsetWidth; e2.classList.add('yum');
        if (ok) sfx.good(); [.1, .32, .54].forEach((t) => TK.noise(.1, { t, f: 620, v: .14 }));
        map.host.style.setProperty('--clean', 1 - left.length / deal.waste.length);
        if (!left.length) done();
      };
      const mark = () => { left.forEach((id) => bits[id].classList.toggle('sel', sel === id)); mouths(); };
      deal.waste.forEach((id) => {
        const b = document.createElement('button'); b.className = 'bit ob'; b.dataset.id = id; b.innerHTML = pic(id); bits[id] = b; map.over.appendChild(b);
        TK.dragTile(b, { take() { sel = id; mouths(); TK.say(name(id)); }, tap() { if (!TK.free()) return; sel = id; M.sounds.pop(); TK.say(name(id)); mark(); }, over: (x, y) => { const e = binAt(x, y + 26); $('tray').querySelectorAll('.binb').forEach((q) => q.classList.toggle('wide', q === e)); }, drop: (x, y) => { const e = binAt(x, y + 26); if (e) put(id, e.dataset.b, true); else { sel = null; mark(); } } });
      });
      // all of it before her, whatever the screen, and nothing on top of another thing
      const lay = () => {
        const g = map.pad, W = map.host.clientWidth, H = map.host.clientHeight, w = W - g.left - g.right, h = H - g.top - g.bottom, up = h > w * .8;
        const P = up ? [[.15, .4], [.5, .3], [.85, .42], [.32, .6], [.7, .66], [.15, .84], [.5, .88]] : [[.1, .42], [.36, .34], [.63, .42], [.9, .36], [.2, .8], [.5, .8], [.8, .8]];
        deal.waste.forEach((id, i) => { const q = map.world(g.left + w * P[i][0], g.top + h * P[i][1]); bits[id].style.setProperty('--x', q.x); bits[id].style.setProperty('--y', q.y); });
      };
      this.now = { step: 'waste', right: Object.fromEntries(deal.waste.map((id) => [id, T.WASTE.find((w) => w.id === id).bin])) };
      TK.ask(X.clean, { face: 'townhall' });
      TK.hint(() => TK.ask(X.cleanHow, { face: 'townhall' }));
      TK.tray(() => `<div class="bins">${Object.keys(T.BINS).map((b) => `<button class="binb" data-b="${b}">${bin(b)}<span>${M.t(T.BINS[b])}</span></button>`).join('')}</div>`, (t) => { t.querySelectorAll('.binb').forEach((b) => b.addEventListener('click', () => { if (!TK.free()) return; if (sel) put(sel, b.dataset.b); else { M.sounds.pop(); TK.say(M.t(T.BINS[b.dataset.b])); } })); mouths(); });
      const square = () => { map.look(mid.x, mid.y, { ms: 0, rest: null }); lay(); };
      square(); TK.onPads = square;
      await on(new Promise((ok) => { done = ok; }));
      TK.hint(null); TK.onPads = null;
      map.host.classList.remove('messy'); map.host.classList.add('party'); sfx.magic(); M.confetti();
      [['kid', -34, 20], ['kid3', 30, 26], ['woman2', 74, 8], ['kid2', -4, 40]].forEach(([k, dx, dy], i) => { const w = map.walker({ x: mid.x + (dx < 20 ? -150 : 170), y: mid.y + dy, who: k }); w.moveTo(mid.x + dx, mid.y + dy, 800 + i * 160).then(() => w.mood('joy')); });
      await TK.tell(X.shiny, { face: 'townhall', rest: 900 }); TK.lock(false);
      TK.still = false; map.clear();

      // ---------- the four Rs ----------
      const FACES = M.shuffle(['kid', 'kid2', 'kid3', 'woman', 'man2', 'woman2']);
      for (const [i, id] of deal.cases.entries()) {
        const cs = T.CASES.find((q) => q.id === id);
        this.now = { step: 'rs', right: cs.r, i };
        TK.dots(1 + i, N);
        // the mending shop: whoever brings it is behind the bench, and the thing is on it
        const face = FACES[i];
        const w = scene(`<rect x="-900" y="-500" width="2000" height="632" fill="#d9efe4" ${NO}/>` + Array.from({ length: 16 }, (_, k) => p(`M${-290 + k * 50} -500V132`, 'none', 'stroke="#c3e2d3" stroke-width="9"')).join('') + [[-50, 24], [128, 24]].map(([x, y]) => r(x, y, 122, 7, '#a8703f', 1)).join('') + c(-30, 14, 9, '#ff6fb5') + r(-12, 4, 13, 20, '#3a86ff', 2) + r(8, 8, 26, 16, '#ffd23f', 2) + r(146, 2, 14, 22, '#ffd23f', 2) + c(176, 13, 11, '#2ec4b6') + r(196, 8, 22, 16, '#e5383b', 2) + r(60, 2, 5, 30, '#c98b5a', 1) + r(52, -3, 21, 10, '#9fb0c8', 2) + p('M96 -4c-9 2-9 12 0 13v20h6V9c9-1 9-11 0-13v8h-6z', '#9fb0c8') + who(face, -6, 20, 2.050) + `<rect x="-900" y="128" width="2000" height="700" fill="#c98b5a"/>` + p('M-300 140h800', 'none', 'stroke="#a8703f" stroke-width="3"') + p('M-300 175h800M-300 215h800M-300 260h800', 'none', 'stroke="#b57a4b" stroke-width="2"') + `<ellipse cx="135" cy="141" rx="56" ry="8" fill="rgba(60,30,10,.28)" ${NO}/><g transform="translate(78 24) scale(1.900)"><g class="thing"><g class="was">${CASE[id][0]}</g><g class="be">${CASE[id][1]}</g></g></g>`, 'shop', [-2, 0, 204, 158]);
        const th = w.querySelector('.thing');
        const talk = () => `${M.t(cs.t)} ${M.t(X.rs)}`;
        TK.ask(talk, { face });
        TK.hint(() => TK.ask(X.rsHow, { face: 'townhall' }));
        let won = null;
        for (;;) {
          const k = await on(new Promise((ok) => TK.tray(() => `<div class="rs">${Object.keys(T.RS).map((q) => `<button class="rb${won === q ? ' won' : ''}" data-r="${q}" style="--rc:${RCOL[q]}">${A.svg(32, 32, RSIGN[q])}<span>${M.t(T.RS[q].name)}</span></button>`).join('')}</div>`, (t) => t.querySelectorAll('.rb').forEach((b) => b.addEventListener('click', () => { if (TK.free() && !won) ok(b.dataset.r); })))));
          if (k === cs.r) break;
          const { reveal } = await TK.wrong('r' + id, $('tray').querySelector(`[data-r="${k}"]`));
          if (reveal) break;
        }
        won = cs.r; TK.hint(null); TK.drawTray();
        th.setAttribute('class', 'thing go-' + cs.r); sfx.whoosh(); TK.after(500, () => { th.classList.add('new'); sfx.magic(); });
        await TK.tell(() => M.t(T.RS[cs.r].t), { face: 'townhall' });
      }

      // ---------- across the road ----------
      const spots = M.shuffle(['zebra', 'parked', 'bend']);
      this.now = { step: 'where', right: spots.indexOf('zebra') };
      TK.dots(5, N); TK.tray('');
      const at = (k) => AT3[spots.indexOf(k)];
      const w = scene(road('where') + zebra(at('zebra')) + car(at('parked') - 30, 182, '#9b5de5', 1, 1) + car(at('parked') + 34, 182, '#ff9f1c', 1, 1) + `<g transform="translate(${at('bend') - 48} -14)">${r(0, 146, 98, 60, '#2a9d8f', 7) + r(7, 154, 84, 21, '#dff3ff', 2) + p('M28 154v21M49 154v21M70 154v21', 'none') + c(22, 207, 9, INK) + c(78, 207, 9, INK) + c(22, 207, 3.500, '#cfd8e6') + c(78, 207, 3.500, '#cfd8e6')}</g>` + car(20, 138, '#3a86ff', -1, .95, 'pass') + who('old', 118, 212, 1.650) + [0, 1, 2].map((k) => mark(k, AT3[k], 150)).join(''), 'road', [0, 34, 300, 282]);
      TK.ask(X.where, { face: 'old' });
      TK.hint(() => TK.ask(X.whereHow, { face: 'police' }));
      for (;;) {
        const k = await on(new Promise((ok) => { w.onclick = (e) => { const m = e.target.closest('.mark'); if (m && TK.free()) ok(+m.dataset.k); }; TK.tray(() => `<div class="flags">${[0, 1, 2].map((j) => `<button class="flagb big" data-k="${j}" aria-label="${j + 1}">${flag(j)}</button>`).join('')}</div>`, (t) => t.querySelectorAll('.flagb').forEach((b) => b.addEventListener('click', () => { if (TK.free()) ok(+b.dataset.k); }))); }));
        if (spots[k] === 'zebra') break;
        const { reveal } = await TK.wrong('where', w.querySelector(`.mark[data-k="${k}"]`));
        if (reveal) { w.querySelector(`.mark[data-k="${spots.indexOf('zebra')}"]`).classList.add('good'); await wait(1000); break; }
      }
      sfx.good(); TK.hint(null); await wait(500);
      for (const [i, kind] of ['zebra', 'light'].entries()) {
        TK.dots(6 + i, N);
        await cross(this, kind, i);
      }

      // ---------- twelve cars, one bus ----------
      this.now = { step: 'bus' }; TK.dots(N, N); TK.tray('');
      const cols = ['#e5383b', '#3a86ff', '#ffd23f', '#9b5de5', '#2ec4b6', '#ff9f1c'], LOOKS = ['kid', 'man', 'woman2', 'kid2', 'oldman', 'woman', 'kid3', 'man2', 'old', 'library', 'bakery', 'post'];
      const head = (k, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${c(0, 0, 8.500, A.SKIN[A.LOOK[k].sk], thin) + p('M-8.500 -1c0-12 17-12 17 0-5-4-12-4-17 0z', A.LOOK[k].hc, thin) + c(-3, 2, 1.200, INK, NO) + c(3, 2, 1.200, INK, NO) + p('M-3 5q3 2 6 0', 'none', thin)}</g>`;
      const bus = scene(`<rect x="-900" y="-500" width="2100" height="1500" fill="#9aa0b3" ${NO}/>` + p('M-900 60h2100M-900 118h2100M-900 176h2100M-900 234h2100M-900 2h2100', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="18 14"') + `<g class="lawn"><rect x="-900" y="-500" width="2100" height="734" fill="#a5d98a" ${NO}/>${[[-90, 60], [14, 40], [150, 24], [286, 44], [390, 70], [80, 120], [222, 126]].map(([x, y]) => r(x - 5, y, 10, 44, '#9a6a43', 2) + c(x, y - 16, 32, '#5fbf6a') + c(x - 11, y - 26, 8, '#8ddd92', NO)).join('') + who('kid', 14, 130, 1.700, 'joyk') + who('kid2', 116, 122, 1.700, 'joyk') + who('kid3', 220, 132, 1.700, 'joyk')}</g>` +
        Array.from({ length: 12 }, (_, i) => { const x = 50 + (i % 3) * 100, y = 34 + Math.floor(i / 3) * 58; return `<g class="jam" data-k="${i}"><rect x="${x - 49}" y="${y - 30}" width="98" height="57" fill="transparent" ${NO}/>${car(x, y, cols[(i * 5 + Math.floor(i / 3)) % 6], 1, 1.420, '', '')}${head(LOOKS[i], x - 5, y - 10, .82)}</g>`; }).join('') +
        `<g class="busg">${r(6, 240, 288, 96, '#2a9d4a', 14) + r(14, 248, 272, 36, '#dff3ff', 6) + r(14, 291, 232, 34, '#dff3ff', 6) + r(252, 291, 30, 45, '#bfe6f7', 4) + p('M267 291v45', 'none') + Array.from({ length: 12 }, (_, i) => `<g class="seat" data-k="${i}">${i < 6 ? head(LOOKS[i], 38 + i * 45, 268, 1.500) : head(LOOKS[i], 34 + (i - 6) * 38, 309, 1.500)}</g>`).join('') + c(62, 338, 15, INK) + c(224, 338, 15, INK) + c(62, 338, 6, '#cfd8e6') + c(224, 338, 6, '#cfd8e6')}</g>`, 'jamroad', [0, 0, 300, 354]);
      TK.ask(X.jam, { face: 'station' });
      let in12 = 0;
      await on(new Promise((ok) => {
        const pick = (g) => { if (!g || g.classList.contains('off')) return; g.classList.add('off'); bus.querySelector(`.seat[data-k="${g.dataset.k}"]`).classList.add('on'); TK.note(330 * Math.pow(1.0595, in12), 0, .16); M.sounds.pop(); if (++in12 === 12) ok(); };
        // one tap, one car; or a finger that goes over all of them
        bus.onclick = (e) => pick(e.target.closest('.jam'));
        bus.onpointermove = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); if (e.buttons && el && el.closest) pick(el.closest('.jam')); };
      }));
      bus.onclick = bus.onpointermove = null;
      bus.querySelector('.care').classList.add('green'); sfx.magic(); TK.note(196, .1, .3, { type: 'square', v: .06 }); TK.note(247, .4, .4, { type: 'square', v: .06 });
      await TK.tell(X.bus, { face: 'station', rest: 1200 });

      // ---------- her own idea for the square ----------
      this.now = { step: 'wish' };
      $('scene').hidden = true; $('scene').innerHTML = ''; $('map').hidden = false;
      map.clear(); TK.onPads = null; map.look(mid.x, mid.y + 6, { ms: 0, rest: null });
      TK.ask(X.wish, { face: 'townhall' });
      const PIC = { trees: 'almond', swings: 'swing', bikes: 'racks', books: 'books' };
      const id = await on(new Promise((ok) => TK.tray(() => `<div class="rs wishes">${Object.keys(T.WISHES).map((k) => `<button class="rb wishb" data-w="${k}">${A.svg(A.PROP[PIC[k]].w, A.PROP[PIC[k]].h, A.PROP[PIC[k]].front)}<span>${M.t(T.WISHES[k])}</span></button>`).join('')}</div>`, (t) => t.querySelectorAll('.wishb').forEach((b) => b.addEventListener('click', () => { M.sounds.pop(); ok(b.dataset.w); })))));
      M.store.set('mellis.town.wish', id); this.now = null; TK.keep();
      TK.tray('');
      TK.still = true; map.wish(id); map.objs.querySelectorAll('.wish').forEach((x) => x.classList.add('drop')); sfx.magic();
      await wait(900); [['kid', -74, 24], ['woman', -66, 50], ['twin1', 40, 50], ['twin2', 62, 46], ['oldman', 82, 24]].forEach(([k, dx, dy]) => { const wk = map.walker({ x: mid.x + dx, y: mid.y + dy, who: k }); wk.el.classList.add('drop'); wk.mood('joy'); });
      map.host.classList.add('party'); sfx.party(); TK.fireworks(5);
      await TK.tell(X.done, { face: 'townhall', rest: 1800 });
      TK.finish();
    },
    stop() { const s = $('scene'); s.onclick = s.onpointermove = null; box = null; TK.map.host.classList.remove('messy'); TK.map.over.querySelectorAll('.bit').forEach((x) => x.remove()); document.querySelectorAll('.dragging').forEach((x) => x.remove()); clearTimeout(this.timer); },
  });

  // looking left and right really shows what comes; a car that has just gone by does not come back at once
  async function cross(me, kind, i) {
    const s = scene(road(kind) + '<g class="traffic"></g>' + `<g class="pair">${who('old', 98, 208, 1.700, 'gr') + who('twin1', 146, 210, 1.700, 'gr')}</g>`, 'road ' + kind, [0, 34, 300, 284]);
    const traffic = s.querySelector('.traffic'), pair = s.querySelector('.pair'), care = s.querySelector('.care');
    // what comes from each side, one after another
    const come = kind === 'zebra' ? { l: [M.pick([1, 0])], r: [1] } : { l: [], r: [] };
    if (kind === 'zebra' && !come.l[0]) come.l = [];
    const seen = { l: false, r: false };
    let green = kind !== 'light';
    me.now = { step: 'cross', kind, i, get green() { return green; } };
    const drive = (side, f) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'drive d-' + side); g.innerHTML = car(0, 0, f, side === 'l' ? 1 : -1, 1.350); traffic.appendChild(g); TK.noise(1.100, { f: 260, to: 180, v: .07 }); setTimeout(() => g.remove(), 1500); };
    if (kind === 'light') { care.classList.add('stop'); const flow = () => { if (green || !care.isConnected) return; drive(M.pick(['l', 'r']), M.pick(['#e5383b', '#3a86ff', '#ffd23f'])); TK.after(1500, flow); }; flow(); TK.after(6500, () => { green = true; care.classList.replace('stop', 'walk'); [0, .3, .6].forEach((t) => TK.note(880, t, .08, { type: 'sine' })); }); }
    TK.ask(X[kind], { face: 'old' });
    TK.hint(() => TK.ask(kind === 'light' ? X.lightHow : X.whereHow, { face: 'police' }));
    const eye = A.svg(40, 24, p('M3 12C10 2 30 2 37 12 30 22 10 22 3 12z', '#fff') + c(20, 12, 6, INK));
    let busy = false;
    const tray = () => `<div class="looks">${kind === 'zebra' ? `<button class="lookb" data-c="l">${eye}<span>⬅ ${M.t(X.left)}</span></button><button class="lookb go-walk" data-c="go">🚶‍♀️<span>${M.t(X.cross)}</span></button><button class="lookb" data-c="r">${eye}<span>${M.t(X.right)} ➡</span></button>` : `<button class="lookb go-walk" data-c="go">🚶‍♀️<span>${M.t(X.cross)}</span></button>`}</div>`;
    for (;;) {
      const what = await on(new Promise((ok) => TK.tray(tray, (t) => t.querySelectorAll('.lookb').forEach((b) => b.addEventListener('click', () => { if (TK.free() && !busy) ok(b.dataset.c); })))));
      if (what !== 'go') {
        busy = true; M.sounds.flip();
        care.classList.add('peek-' + what);
        const car1 = come[what].shift();
        pair.setAttribute('data-look', what);
        await wait(500);
        if (car1) { TK.ask(X.comes, { face: 'old' }); drive(what, M.pick(['#e5383b', '#3a86ff', '#9b5de5'])); seen[what] = false; await wait(1500); } else { TK.ask(X.free, { face: 'old' }); seen[what] = true; await wait(900); }
        care.classList.remove('peek-' + what); busy = false;
        continue;
      }
      if (kind === 'light' ? green : seen.l && seen.r) break;
      busy = true; drive(come.r.length || seen.l ? 'r' : 'l', '#ff6b4a'); sfx.brake(); pair.classList.add('back');
      const { reveal } = await TK.wrong('x' + i, null);
      pair.classList.remove('back'); busy = false;
      if (reveal) { TK.ask(kind === 'light' ? X.lightHow : X.whereHow, { face: 'police' }); if (kind === 'light') { while (!green) await wait(200); } await wait(1800); break; }
    }
    busy = true; TK.hint(null); $('tray').classList.add('ghost'); // the road keeps its size
    pair.classList.add('go'); for (let k = 0; k < 5; k++) TK.after(k * 330, sfx.step);
    await wait(M.calm ? 300 : 2000);
    sfx.good(); pair.classList.add('hurra');
    await wait(900);
  }
  window.TOWN_CARE_ART = { IT, CASE };
})();
