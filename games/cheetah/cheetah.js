// El circuit de na Chita. Ten gates, with a performance between gates on each track piece.
(function () {
  const M = window.Mellis;
  const $ = (id) => document.getElementById(id);
  const L = (ca, es, en) => ({ ca, es, en });
  const { shuffle, pick } = M;
  const { seconds, makeRace, canHear, mark } = window.CHITA_QUIZ;
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';
  const { pieces, land, readLap } = window.CHITA_TRACK;
  const { places, backdrop, paint, perform } = window.CHITA_SCENE;
  const dark = matchMedia('(prefers-color-scheme: dark)');

  const TEXT = {
    title: L('El circuit de na Chita', 'El circuito de Chita', "Chita's Circuit"),
    hello: L('Toca el carril bo abans que hi arribi!', '¡Toca el carril correcto a tiempo!', 'Tap the lane with the answer before I get there!'),
    roll: L('Tombarella!', '¡Voltereta!', 'Roll!'),
    jump: L('Salta!', '¡Salta!', 'Jump!'),
    num: L('Números', 'Números', 'Numbers'),
    abc: L('Lletres', 'Letras', 'Letters'),
    mix: L('Mescla', 'Mezcla', 'Mixed'),
    dash: L('Corre!', '¡Corre!', 'Run!'),
    ready: L('Preparades, llestes... ja!', 'Preparadas, listas... ¡ya!', 'Ready, steady… go!'),
    go: L('Ja!', '¡Ya!', 'Go!'),
    spell: L("Com s'escriu?", '¿Cómo se escribe?', 'How do you spell it?'),
    listen: L('Escolta i tria!', '¡Escucha y elige!', 'Listen and pick!'),
    finish: L('Meta!', '¡Meta!', 'Finish!'),
    record: L('Rècord nou!', '¡Nuevo récord!', 'New record!'),
    gold: L('Chita daurada!', '¡Chita dorada!', 'Golden Chita!'),
    wardrobe: L('Vestidor', 'Vestidor', 'Wardrobe'),
    acc: L('Complements', 'Complementos', 'Accessories'),
    trail: L('Rastre', 'Rastro', 'Trail'),
    coat: L('Pelatge', 'Pelaje', 'Coat'),
  };

  // Each new friend on the island counts once towards Chita's clothes.
  const ITEMS = {
    acc: [
      { id: 'none', e: '🐆', need: 0, name: L('Res', 'Nada', 'Nothing') },
      { id: 'scarf', e: '🧣', need: 1, name: L('Bufanda', 'Bufanda', 'Scarf') },
      { id: 'bow', e: '🎀', need: 3, name: L('Llaç', 'Lazo', 'Bow') },
      { id: 'cap', e: '🧢', need: 5, name: L('Gorra', 'Gorra', 'Cap') },
      { id: 'cape', e: '🦸‍♀️', need: 8, name: L('Capa de superheroïna', 'Capa de superheroína', 'Superhero cape') },
      { id: 'crown', e: '👑', need: 12, name: L('Corona', 'Corona', 'Crown') },
    ],
    trail: [
      { id: 'dust', e: '💨', need: 0, name: L('Pols', 'Polvo', 'Dust') },
      { id: 'hearts', e: '💖', need: 2, name: L('Cors', 'Corazones', 'Hearts') },
      { id: 'stars', e: '⭐', need: 4, name: L('Estrelles', 'Estrellas', 'Stars') },
      { id: 'rainbow', e: '🌈', need: 9, name: L('Arc de Sant Martí', 'Arcoíris', 'Rainbow') },
    ],
    coat: [
      { id: 'normal', e: '🐆', need: 0, name: L('Clapat', 'Con manchas', 'Spotty') },
      { id: 'gold', e: '🥇', need: 6, name: L('Daurat', 'Dorado', 'Golden') },
    ],
  };

  // ---------- Saved progress (one device, shared by the twins) ----------
  const STORE = 'mellis.cheetah';
  const world = M.world;
  const saved = M.store.get(STORE, {}) || {};
  // Keep clothes unlocked before the island. Only the garment ids survive the
  // migration, so no second star balance is saved or earned.
  const previousNeeds = { scarf:3, hearts:4, bow:6, cap:10, stars:12, cape:15, rainbow:18, crown:21 };
  const kept = Array.isArray(saved.kept) ? saved.kept : Object.keys(previousNeeds).filter(id => saved.stars >= previousNeeds[id]);
  if (saved.gold && !kept.includes('gold')) kept.push('gold');
  const S = { best: saved.best || {}, wear: saved.wear || { acc: 'none', trail: 'dust', coat: 'normal' }, kept };
  const persist = () => { M.store.set(STORE, S); };
  const count = () => world.read('cheetah').have;
  const owned = (kind, it) => kept.includes(it.id) || S.wear[kind] === it.id || count() >= it.need;
  const fmt = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const say = (t, opts) => M.speak(M.spoken(typeof t === 'string' ? t : M.t(t)), M.lang, opts);

  // A saved lap starts at the flag. Empty sockets leave the road clear.
  function tour() {
    const slots = world.get('cheetah', 'track', []), levels = world.levels('cheetah');
    const chosen = readLap(slots, levels).filter(Boolean).map(id => pieces.find(p => p.id === id));
    const trip = !firstVisit && chosen.length ? chosen : shuffle(Object.keys(land)).map(id => pick(pieces.filter(p => p.landscape === id)));
    return trip.map(p => ({ ...p, golden: levels[p.id] === 3 }));
  }
  let route = tour();
  // ---------- Screens ----------
  function show(id) {
    ['home', 'race'].forEach((s) => { $(s).hidden = s !== id; });
    $('win').hidden = true;
    $('wardrobe').hidden = true;
  }
  const MODES = [
    { id: 'num', e: '🔢', sub: '7 + 5 · 12 − 4', color: '#ff9f1c' },
    { id: 'abc', e: '🔤', sub: '🌙 · 🐆 · 🐸', color: '#9b5de5' },
    { id: 'mix', e: '🎲', sub: '🔢 + 🔤', color: '#2ec4b6' },
  ];
  // A miniature of this very route, starting at Chita's paws.
  function itinerary() {
    if (route.length !== 4) {
      const short = route.length < 4;
      const n = short ? route.length : Math.ceil(route.length/2);
      const step = (short ? 244 : 270)/n, scale = Math.min(short ? 1.13 : .8, step/103);
      const points = route.map((p,i) => [
        (short ? 58 : 76) + step*(.5+(i<n ? i : 2*n-1-i)),
        short ? (i%2 ? 119 : 67) : (i<n ? 48 : 128),
      ]);
      const road = (short ? 'M34 126L' : 'M34 126Q32 48 72 48L') +
        points.map(x=>x.join(' ')).join(' ') + (short ? 'L326 96' : '');
      return `<svg viewBox="0 0 360 176" aria-hidden="true">
        <path d="${road}" stroke="#373254" stroke-width="24" fill="none" stroke-linejoin="round"/>
        <path d="${road}" stroke="#ffe8ac" stroke-width="3" stroke-dasharray="6 8" fill="none"/>
        ${route.map((p,i)=>`<g transform="translate(${points[i][0]-scale*50} ${points[i][1]-scale*50}) scale(${scale})">${p.draw(p.golden ? 3 : 1)}</g>`).join('')}
        <g transform="translate(0 82)"><svg width="62" height="66">${CHITA.front(S.wear,'wow')}</svg></g>
        <text x="${short ? 306 : 21}" y="${short ? 95 : 46}" font-size="35">🏁</text>
      </svg>`;
    }
    const way = 'M32 147C76 147 37 61 88 61S115 148 161 148S188 61 233 61S264 148 305 148Q337 148 339 80';
    const art = route.map((p, i) => {
      const x = [88, 161, 233, 305][i], y = i%2 ? 148 : 61;
      return `<g transform="translate(${x-39} ${y-60}) scale(.78)">${p.draw(p.golden ? 3 : 1)}</g>`;
    }).join('');
    return `<svg viewBox="0 0 360 176" aria-hidden="true">
      <g fill="none" stroke-linecap="round">
        <path d="${way}" stroke="#373254" stroke-width="26"/>
        <path d="${way}" stroke="#876597" stroke-width="20"/>
        <path d="${way}" stroke="#ffe8ac" stroke-width="3" stroke-dasharray="6 8"/>
      </g>
      ${art}
      <g transform="translate(0 82)"><svg width="62" height="66">${CHITA.front(S.wear, 'wow')}</svg></g>
      <text x="311" y="75" font-size="40">🏁</text>
    </svg>`;
  }
  function title() {
    $('title').textContent = M.t(TEXT.title);
    document.title = `${M.t(TEXT.title)} · Laboratorio Mellis`;
  }
  function renderHome() {
    title();
    $('home-chita').innerHTML = CHITA.front(S.wear, 'happy');
    $('home-say').textContent = M.t(TEXT.hello);
    $('route').innerHTML = itinerary();
    $('piece-count').textContent = count() ? '🎁' + count() : '';
    world.shadow($('play-for'), 'cheetah');
    $('modes').innerHTML = MODES.map((m) => `<button class="mode" data-mode="${m.id}" style="--c:${m.color}">
      <span class="m-e">${m.e}</span><span class="m-text"><b>${M.t(TEXT[m.id])}</b><small>${m.sub}</small></span>
      <span class="m-rec">${S.best[m.id] ? `🏆 ${fmt(S.best[m.id])}` : ''}</span></button>`).join('');
  }
  $('modes').addEventListener('click', (e) => {
    const b = e.target.closest('.mode');
    if (!b) return;
    M.sounds.pop();
    startRace(b.dataset.mode);
  });

  // ---------- The world (canvas) ----------
  const cv = $('world'), cx = cv.getContext('2d');
  // The gate always crosses her lane. Sprint only shortens the approach.
  const K = 12, CH = 2, FAR = 70, SPRINT = 46, PACE_MIN = 8, PACE_MAX = 20;
  const RUN = () => R.pace, TURBO = () => R.pace * 1.6;
  let background, W = 300, H = 300, HY = 60, RW = 80;
  const sc = (d) => K / (K + Math.max(d, -K * 0.8));
  // Road, verges, signs and scenery share one projection. At Chita's feet the
  // offset is always zero. The bend grows quadratically towards the horizon.
  const depth = s => (sc(CH) - s) / (sc(CH) - sc(FAR));
  const roadX = (lane, s) => W / 2 + lane * LW() * s + W * R.bend * depth(s) ** 2;
  const roadY = s => {
    // Keep the foreground pinned to the bottom edge even on a steep descent.
    const u = Math.max(0, depth(s));
    return HY + (H - HY) * s - H * R.hill * u * (1.55 - .55 * u);
  };
  const gy = d => roadY(sc(d));
  const lx = (lane, d) => roadX(lane, sc(d));
  const LW = () => W * .4;

  function steer() {
    if (M.calm) return;
    const [turn, grade] = R.section.shape;
    R.bend = R.hill = 0;
    if (R.showT || R.rocks.length) {
      // Round the shoulder, crest the hill, then see the valley below.
      const t = R.showT || 1 - Math.max(0, R.rocks[0].d) / 46;
      const arc = Math.sin(Math.PI * t);
      R.bend = Math.sign(turn) * (.25 + Math.abs(turn) * .68) * arc * (R.showT ? 1 : -1);
      R.hill = Math.sign(grade) * (.075 + Math.abs(grade) * .52) * Math.sin(2 * Math.PI * t);
    } else if (R.gate && !R.gate.result) {
      // The final approach is straight, even at sprint speed.
      const u = Math.max(0, (R.gate.d - 24) / (FAR - 24));
      const swing = .34 * Math.sin(Math.PI * u);
      R.bend = turn * swing;
      R.hill = grade * swing;
    }
    $('runner-body').style.rotate = (R.bend * 34).toFixed(2) + 'deg';
  }

  let R = null; // the current race
  function resize() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; HY = H * .235;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    RW = Math.min(W * 0.27, H * 0.34);
    $('runner').style.width = `${RW}px`;
    placeRunner();
    if (R && !R.done) { loadScene(); draw(); }
  }
  new ResizeObserver(resize).observe($('track'));
  dark.addEventListener('change', resize);
  function placeRunner() {
    if (!R) return;
    const el = $('runner');
    el.style.transform = `translateX(${lx(R.lane, CH) - RW / 2}px)`;
    el.style.top = `${gy(CH) - RW * 1.12}px`;
  }

  function loadScene() {
    $('current-piece').innerHTML = R.section.draw(R.section.golden ? 3 : 1);
    background = backdrop(cv.width, cv.height, R.section.landscape, dark.matches);
  }
  function drawSky() {
    // The oversized panorama pans against the bend. Its skyline follows the crest.
    const top = gy(FAR) - H * .48;
    cx.drawImage(background, W * (-.14 - R.bend * .33), top, W * 1.28, H * 1.44);
    const bridge = R.showT && R.section.feature === 'fish';
    const sea = R.section.landscape === 'sea';
    const tunnel = R.showT && R.section.feature === 'lights';
    const place = places[R.section.landscape];
    const whale = R.showT && R.section.feature === 'lift';
    if (bridge || whale) {
      cx.fillStyle = places.sea.ground[+dark.matches]; cx.fillRect(0, gy(FAR), W, H);
      cx.fillStyle = '#90f9fa99';
      for (let n = 0; n < 28; n++) cx.fillRect(W * (n * 67 % 360) / 360, gy(FAR) + (n * 31 + R.dist * 5) % H, 25, 2);
    }
    if (whale) return; // the whale itself carries the road here
    if (tunnel) { cx.fillStyle = '#24204ed9'; cx.fillRect(0, 0, W, H); }

    function strip(edge, color) {
      cx.beginPath();
      for (const sign of [-1, 1]) {
        for (let j = 0; j <= 16; j++) {
          const s = 1 - (1 - sc(FAR)) * (sign < 0 ? j : 16 - j) / 16;
          cx.lineTo(roadX(sign * edge, s), roadY(s));
        }
      }
      cx.fillStyle = color; cx.fill();
    }
    strip(1.62, bridge ? '#713d36' : sea ? '#fff2d6' : tunnel ? '#9a91fb' : '#f7cd8b');
    strip(1.5, bridge ? '#b9673d' : tunnel ? '#594f87' : place.road[+dark.matches]);
    if (dark.matches && !bridge) strip(1.5, '#140f3636');

    // Moving sleepers, paving stones or lane dashes.
    const step = bridge ? 2 : 4;
    const start = Math.floor(R.dist / step) * step - R.dist;
    for (let d = start; d < FAR; d += step) {
      const s = sc(d), far = sc(d + 1.6);
      if (bridge || sea) {
        cx.fillStyle = bridge ? '#fbb869' : '#83555450';
        cx.fillRect(roadX(-1.5, s), roadY(s), 3 * LW() * s, s * (bridge ? 11 : 3));
      }
      if (!bridge) {
        cx.fillStyle = 'rgba(255,248,220,.8)';
        for (const b of [-.5, .5]) {
          const x = roadX(b, s), y = roadY(s), x2 = roadX(b, far), y2 = roadY(far);
          cx.beginPath();
          cx.moveTo(x - 3*s, y); cx.lineTo(x + 3*s, y);
          cx.lineTo(x2 + 3*far, y2); cx.lineTo(x2 - 3*far, y2);
          cx.fill();
        }
      }
    }
    if (bridge || sea) {
      for (const side of [-1.56, 1.56]) {
        cx.strokeStyle = bridge ? '#77412e' : '#678695';
        cx.lineWidth = 3;
        cx.beginPath();
        for (let j = 0; j <= 16; j++) {
          const s = sc(FAR) + (1 - sc(FAR)) * j / 16;
          cx.lineTo(roadX(side, s), roadY(s) - s * 55);
        }
        cx.stroke();
        for (let d = start; d < FAR; d += step) {
          const s = sc(d);
          cx.fillStyle = bridge ? '#884631' : '#fff3d4';
          cx.fillRect(roadX(side, s) - 5*s, roadY(s) - 60*s, 10*s, 60*s);
        }
      }
    }
  }
  function emoji(ch, x, y, size, alpha) {
    cx.globalAlpha = alpha;
    paint(cx, ch, x, y - size * .42, size);
    cx.globalAlpha = 1;
  }
  function roundRect(x, y, w, h, r) {
    cx.beginPath();
    cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
    cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
  }
  const fade = (d) => Math.max(0, Math.min(1, (FAR - d) / 8));
  function drawGate(g) {
    const s = sc(g.d), base = gy(g.d), a = fade(g.d);
    const w = LW() * s * 0.9, h = 62 * s, bottom = base - 112 * s, top = bottom - h;
    cx.globalAlpha = a;
    g.opts.forEach((txt, i) => {
      const lane = i - 1, x = lx(lane, g.d);
      cx.fillStyle = '#6b4423'; cx.fillRect(x - 3 * s, bottom, 6 * s, base - bottom);
      let fill = '#fffdf5';
      if (g.result) {
        if (txt === g.q.answer && (g.result === 'right' || g.reveal)) fill = '#8be08b';
        else if (lane === g.picked && g.result === 'wrong') fill = '#ff8f8f';
      }
      const mine = !g.result && lane === R.lane;
      roundRect(x - w / 2, top, w, h, 10 * s);
      cx.fillStyle = fill; cx.fill();
      cx.lineWidth = Math.max(1.5, (mine ? 6 : 3.5) * s);
      cx.strokeStyle = mine ? '#ffb400' : '#3a3a5c'; cx.stroke();
      // Scale a single fixed type size. Never measure or reshape three labels per frame.
      cx.save();
      cx.translate(x, top + h / 2);
      cx.scale(s,s);
      cx.font = '700 32px Fredoka, sans-serif';
      cx.fillStyle = '#3a3a5c'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(txt, 0, 1, LW() * .8);
      cx.restore();
    });
    cx.globalAlpha = 1;
  }
  // Chevrons rush under her paws at take-off. The shadow stays on the road
  // during the arc, even when she rolls or changes lanes.
  function drawRamp(t) {
    if (t <= .4) {
      for (let i = 0; i < 3; i++) {
        const d = 24 - 72*t + i*2.3;
        if (d < -1) continue;
        const s = sc(d), x = roadX(0, s), y = roadY(s);
        cx.beginPath();
        cx.moveTo(x - W*.49*s, y); cx.lineTo(x, y - 25*s); cx.lineTo(x + W*.49*s, y);
        cx.lineWidth = 19*s; cx.strokeStyle = '#bf4939'; cx.stroke();
        cx.lineWidth = 11*s; cx.strokeStyle = '#fff378'; cx.stroke();
      }
    }
    if (t > .32 && t < .87) {
      const r = RW * (.3 - .16 * Math.sin(Math.PI * (t - .32) / .55));
      cx.fillStyle = '#46213f66'; cx.beginPath();
      cx.ellipse(lx(R.lane, CH), gy(CH), r, r*.31, 0, 0, 7); cx.fill();
    }
  }
  const CROSS = 1.3, TURN = 1.95, END = 3.2;
  const unit = u => Math.max(0, Math.min(1, u));
  function drawArch(t) {
    // At CROSS the tape is at Chita's chest. The lintel sweeps overhead
    // while the two halves of the ribbon spring back to their posts.
    const past = Math.max(0, t - CROSS);
    const s = sc(FAR) + (sc(CH) - sc(FAR)) * (t / CROSS) ** 2;
    const base = roadY(s), width = W * 1.02 * s;
    const left = (W - width) / 2, right = W - left;
    const top = base - H * (.9 * s + past * 1.1), bh = H * .14 * s;
    cx.fillStyle = '#704339';
    for (const x of [left, right - 7*s]) cx.fillRect(x, top, 7*s, base - top);
    const cw = width / 18;
    for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) {
      cx.fillStyle = (i + j) % 2 ? '#373254' : '#fff';
      cx.fillRect(left + i*cw, top + j*bh/2, cw + .5, bh/2 + .5);
      cx.fillRect(left + i*cw, base + j*6*s, cw + .5, 6*s + .5);
    }
    roundRect(W*.5 - width*.24, top - bh*.12, width*.48, bh*1.24, 12*s);
    cx.fillStyle = '#ffd753'; cx.fill();
    cx.strokeStyle = '#373254'; cx.lineWidth = 4*s; cx.stroke();
    cx.fillStyle = '#373254'; cx.font = '700 ' + Math.min(bh*.8, width*.135) + 'px Fredoka';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(M.t(TEXT.finish), W*.5, top + bh*.5, width*.42);
    const snap = unit(past / .38), y = base - RW * .68 * s;
    for (const side of [-1, 1]) {
      const dx = side * width / 2;
      cx.beginPath();
      cx.moveTo(W/2 + dx, y);
      cx.quadraticCurveTo(W/2 + dx*(.52 + snap*.3), y + RW*s*.13, W/2 + dx*snap, y - snap*H*.52);
      cx.strokeStyle = '#aa2548'; cx.lineWidth = 17*s; cx.stroke();
      cx.strokeStyle = '#ff4659'; cx.lineWidth = 12*s; cx.stroke();
    }
  }
  function drawFinish(f) {
    const t = M.calm ? END : f.t;
    const approach = unit(t / (CROSS + .35));
    const animals = places[R.section.landscape].animals;
    for (let i = 0; i < animals.length; i++) {
      if (i === 2 && t < TURN) drawArch(t);
      const side = i%2 ? 1 : -1;
      const s = i < 2 ? .17 + .16 * approach : .26 + .26 * approach;
      const x = roadX(side * 1.78, s), y = roadY(s);
      const size = Math.min(W*.5, H*.57) * s;
      const hop = M.calm || t < .85 ? 0 : Math.abs(Math.sin((t - .85)*7 + i*2)) * .4;
      cx.fillStyle = '#301e4166'; cx.beginPath();
      cx.ellipse(x,y,size*.34,size*.08,0,0,7); cx.fill();
      paint(cx, animals[i], x, y - size*(.4 + hop), size, side * hop * .58, dark.matches);
    }
    if (t < CROSS) return;
    cx.fillStyle = '#301e4166'; cx.beginPath();
    cx.ellipse(W/2,gy(CH),RW*.42,RW*.08,0,0,7); cx.fill();
    const burst = t - CROSS;
    for (let i = 0; i < 14; i++) {
      const u = burst * (.75 + i%3 * .12);
      const x = W * (.5 + (i%2 ? 1 : -1) * (.08 + (.25 + i%5*.1)*u));
      const y = H * (.8 - (1.25 + .16*(i%4))*u + u*u);
      paint(cx, i%3 ? 'star' : '✨', x, y, RW*(.17 + .06*(i%4)), i+u*5);
    }
    if (t > TURN) {
      // A fan of stars above her ears as she faces the player.
      for (let i = 0; i < f.stars; i++) {
        const a = i - (f.stars - 1)/2;
        const u = unit((t - TURN - i*.1)/.32);
        paint(cx, 'star', W*(.5 + .21*a), H*(.16 + .08*a*a), RW*.72*u, a*.3 + (1-u)*3);
      }
    }
  }
  function draw() {
    if (!R || !background || $('race').hidden) return;
    steer();
    drawSky();
    const things = [];
    if (!R.finishLine && !(R.showT && ['fish', 'lights', 'lift'].includes(R.section.feature))) {
      for (const o of R.scenery) {
        const d = o.z - R.dist;
        if (d > -K * .6 && d < FAR) things.push({ d, o });
      }
    }
    R.rocks.forEach((o) => things.push({ d: o.d, rock: o }));
    if (R.gate && R.gate.d >= 0) things.push({ d: R.gate.d, gate: R.gate });
    if (R.finishLine) drawFinish(R.finishLine);
    things.sort((a, b) => b.d - a.d).forEach((t) => {
      const s = sc(t.d);
      if (t.gate) drawGate(t.gate);
      else if (t.rock) emoji(t.rock.e, lx(t.rock.lane, t.d), gy(t.d) + 6 * s, 58 * s, fade(t.d));
      else {
        const size = t.o.size * s;
        const x = lx(t.o.x, t.d);
        if (x + size/2 < 0 || x - size/2 > W) return;
        const bounce = t.o.animal && !M.calm ? Math.abs(Math.sin(t.d * .32)) * size * .17 : 0;
        emoji(t.o.e, x, gy(t.d) - bounce, size, fade(t.d));
      }
    });
    if (R.showT) {
      if (!M.calm && ['fish', 'flight'].includes(R.section.feature)) drawRamp(R.showT);
      cx.save(); cx.scale(W/360,H/420);
      const kick = M.calm ? 0 : Math.sin(Math.PI * Math.max(0, R.jumpT) / .7);
      perform(cx, R.section, R.showT, R.section.golden, H * 360 / (420 * W), R.bend, R.hill, kick);
      cx.restore();
    }
    // trail behind Chita
    R.parts.forEach((p) => {
      const a = Math.max(0, p.life);
      if (p.kind === 'dust') { cx.globalAlpha = a * 0.6; cx.fillStyle = '#f3dfb5'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); cx.globalAlpha = 1; }
      else if (p.kind === 'rainbow') { cx.globalAlpha = a * 0.8; cx.fillStyle = `hsl(${p.h},90%,62%)`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); cx.globalAlpha = 1; }
      else emoji(p.ch, p.x, p.y, p.r * 2.2, a);
    });
  }

  // ---------- The race ----------
  const round = M.round({ heartsEl: $('hearts'), onOut: () => startRace(R.mode) });
  let raf = 0, last = 0, hidden = false;

  function startRace(mode) {
    show('race');
    title();
    $('count-down').textContent = '';
    $('runner').style.translate = '';
    $('runner-body').style.rotate = '';
    $('runner-body').style.transform = '';
    const previous = R?.qs || [];
    R = {
      mode, qs: makeRace(mode, previous, firstVisit), route, played: 0, section: route[0], bend: 0, hill: 0, showT: 0, qi: 0, pace: firstVisit ? PACE_MIN : 11.5, lane: 0, dist: 0, speed: 0, target: 0, turboT: 0,
      gate: null, rocks: [], finishLine: null, sceneCount: 0, scenery: [], nextScene: 0, parts: [], partT: 0,
      time: 0, phase: 'count', frozen: false, jumpT: 0, tripT: 0, queuedLane: null, results: [], done: false,
    };
    round.start();
    $('gates').innerHTML = R.qs.map(() => '<span></span>').join('');
    $('question').textContent = M.t(R.section.name);
    $('lanes').innerHTML = '';
    $('question').className = 'question';
    $('runner-body').innerHTML = CHITA.back(S.wear);
    $('runner').className = 'runner idle';
    renderDash();
    resize();
    if (firstVisit) {
      R.phase = 'run';
      spawnGate();
    } else countdown();
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function countdown() {
    const el = $('count-down'), me = R;
    el.hidden = false;
    say(TEXT.ready);
    const seq = ['3', '2', '1', M.t(TEXT.go)];
    seq.forEach((n, i) => setTimeout(() => {
      if (R !== me || R.phase !== 'count') return;
      el.textContent = n;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      if (i < 3) M.sounds.tick(); else M.sounds.match();
      if (i === 3) setTimeout(() => { if (R !== me) return; el.hidden = true; R.phase = 'run'; R.target = RUN(); $('runner').className = 'runner'; }, 450);
    }, 300 + i * 650));
  }

  function renderProgress() {
    [...$('gates').children].forEach((s, i) => {
      s.className = R.results[i] || (i === R.qi && !R.done ? 'now' : '');
    });
  }
  function renderQuestion(q) {
    const el = $('question');
    el.className = 'question pop';
    if (q.kind === 'num') el.innerHTML = `<b class="q-big">${q.show}</b>`;
    else if (q.kind === 'pic') el.innerHTML = `<span class="q-emoji">${q.e}</span><span class="q-small">${M.t(TEXT.spell)}</span>`;
    else el.innerHTML = `<button class="q-listen" id="q-listen" aria-label="${M.t(TEXT.listen)}">🔊</button><span class="q-small">${M.t(TEXT.listen)}</span>`;
    const lb = $('q-listen');
    if (lb) lb.onclick = () => say(q.say());
  }
  // The 3 answers in big type over the sky, left / middle / right like the lanes
  function renderLanes() {
    const g = R && R.gate, el = $('lanes');
    if (!g) { el.innerHTML = ''; return; }
    el.style.setProperty('--n', Math.max(...g.opts.map((o) => String(o).length)));
    el.innerHTML = g.opts.map((o, i) => {
      const lane = i - 1;
      let c = lane === R.lane ? 'me' : '';
      if (firstVisit && g.waiting) c = o === g.q.answer ? 'first-touch' : '';
      else if (g.result && o === g.q.answer && (g.result === 'right' || g.reveal)) c = 'ok';
      else if (g.result === 'wrong' && lane === g.picked) c = 'bad';
      return `<span class="${c}">${o}</span>`;
    }).join('');
  }
  function renderDash() {
    const g = R && R.gate;
    const ok = R.showT || R.rocks.length || (g && !g.result && !g.committed && !R.frozen && !(firstVisit && g.waiting));
    const resting = !!(ok && g && (g.restUntil || g.waiting));
    $('dash').disabled = !ok;
    // Keep receiving taps while dimmed so each one postpones the sprint.
    $('dash').setAttribute('aria-disabled', String(!ok || resting));
    $('dash').classList.toggle('ready', !!ok && !resting);
    $('dash').textContent = R.showT ? '🌀 ' + M.t(TEXT.roll) : R.rocks.length ? '⬆️ ' + M.t(TEXT.jump) : '⚡ ' + M.t(TEXT.dash);
  }
  function spawnGate() {
    const q = R.qs[R.qi];
    q.opts = shuffle(q.opts.slice());
    // A word is never audio-only unless the clip is available and sound is on.
    if (q.kind === 'heard' && !canHear(q.say())) q.kind = 'pic';
    const waitForTap = firstVisit && R.qi === 0 && !q.tried;
    R.gate = { q, opts: q.opts, d: FAR, speed: (FAR - CH) / seconds(q, R.pace), restUntil: R.time + 1500, committed: false, waiting: waitForTap, result: null, picked: null };
    renderQuestion(q);
    renderLanes();
    renderProgress();
    if (waitForTap) {
      // No countdown or moving deadline while she finds the signs.
      const g = R.gate;
      setTimeout(() => { if (R.gate === g && g.waiting) say(TEXT.hello); }, 450);
    } else if (q.kind === 'heard') {
      R.gate.waiting = true;
      const g = R.gate;
      say(q.say(), { onend: () => { if (R?.gate === g) { g.waiting = false; renderDash(); } } });
    } else if (q.kind === 'num') say(q.say());
    renderDash();
  }
  function spawnRocks() {
    const two = R.qi >= 5 && Math.random() < 0.4;
    const lanes = shuffle([-1, 0, 1]).slice(0, two ? 2 : 1);
    lanes.forEach(lane => R.rocks.push({ lane, d: 46, e: pick(places[R.section.landscape].rocks), hit: false }));
    $('question').textContent = M.t(R.section.name);
    renderDash();
  }
  window.addEventListener('mellis-mute', () => {
    const g = R?.gate;
    if (g && !g.result && g.q.kind === 'heard' && M.isMuted()) {
      g.q.kind = 'pic'; g.waiting = false;
      renderQuestion(g.q); renderDash();
    }
  });
  function commit() {
    if (R?.showT || R?.rocks.length) { jump(); return; }
    const g = R && R.gate;
    if (!g || g.committed || g.result || R.frozen) return;
    if (g.restUntil) { g.restUntil = R.time + 1500; return; }
    if (g.waiting) return;
    g.committed = true;
    renderLanes();
    R.target = SPRINT;
    M.sounds.flip();
    renderDash();
  }
  function setLane(l) {
    if (!R || R.phase !== 'run') return;
    const n = Math.max(-1, Math.min(1, l));
    if (R.tripT > 0 || R.showT || R.frozen) { R.queuedLane = n; return; }
    R.queuedLane = null;
    if (firstVisit && R.gate?.waiting) {
      R.gate.waiting = false;
      R.target = RUN();
      $('runner').className = 'runner';
      renderLanes();
    }
    if (R.gate?.restUntil) { R.gate.restUntil = 0; renderDash(); }
    if (n === R.lane) { jump(); return; }
    R.lane = n;
    M.sounds.pop();
    placeRunner();
    renderLanes();
  }
  function resumeLane() {
    const n = R.queuedLane;
    R.queuedLane = null;
    if (n !== null && n !== R.lane) setLane(n);
  }
  function jump() {
    if (!R || R.phase !== 'run' || R.frozen || R.jumpT > 0 || R.tripT > 0) return;
    R.jumpT = 0.7;
    M.sounds.boing();
    const el = $('runner');
    el.classList.remove('jump', 'roll'); void el.offsetWidth;
    el.classList.add(R.showT && !M.calm ? 'roll' : 'jump');
  }

  function resolve(g) {
    const lane = R.lane;
    g.picked = lane;
    const right = g.opts[lane + 1] === g.q.answer;
    mark(g.q, right);
    if (right) {
      g.result = 'right';
      R.results[R.qi] = R.results[R.qi] || 'on';
      M.sounds.match();
      if (!firstVisit) R.pace = Math.min(PACE_MAX, R.pace + 0.8);
      R.turboT = 1.2;
      R.target = TURBO();
      $('question').className = 'question good';
      renderLanes();
      renderDash();
      next();
      return;
    }
    g.result = 'wrong';
    R.pace = Math.max(PACE_MIN, R.pace - 2.5);
    R.frozen = true;
    R.speed = 0; R.target = 0;
    $('runner').className = 'runner trip';
    renderDash();
    renderLanes();
    round.wrong(g.q.key).then(({ reveal }) => {
      if (R?.gate !== g) return;
      $('runner').className = 'runner';
      if (!reveal) { R.frozen = false; R.target = RUN(); R.gate = null; resumeLane(); spawnGate(); return; }
      // 2nd miss: show the whole answer, then move on
      const q = g.q;
      g.reveal = true;
      renderLanes();
      $('question').className = 'question reveal';
      $('question').innerHTML = `<b class="q-big">${q.full}</b>`;
      say(q.fullSay());
      R.results[R.qi] = 'shown';
      setTimeout(() => { if (R?.gate !== g) return; R.frozen = false; R.target = RUN(); R.gate = null; resumeLane(); renderLanes(); next(); }, 2600);
    });
  }
  function next() {
    R.qi++;
    renderProgress();
    // The following transition starts after the signs have gone, including after a reveal.
    R.transition = true;
  }
  function betweenGates() {
    $('question').className = 'question';
    $('question').textContent = '';
    if (R.transition) {
      R.transition = false;
      // The short race has one surprise per gap. On a long custom route, two consecutive
      // surprises can share a gap. Each piece still plays once, in track order.
      const n = R.route.length;
      const gap = i => firstVisit ? i + 1 : Math.max(1, Math.min(R.qs.length - 1, Math.floor((i + .5) * R.qs.length/n)));
      const show = R.played < n && gap(R.played) === R.qi;
      const index = show ? R.played : Math.floor(R.qi * n / R.qs.length);
      if (R.section !== R.route[index]) {
        R.section = R.route[index]; loadScene();
        R.scenery = []; R.nextScene = R.dist;
      }
      if (show) {
        R.played++;
        R.transition = R.played < n && gap(R.played) === R.qi;
        R.parts = [];
        R.lane = 0;
        R.jumpT = 0;
        $('runner').classList.remove('jump', 'roll');
        placeRunner();
        R.showT = .001;
        $('question').textContent = M.t(R.section.name);
        M.sounds[calls[R.section.feature][0]]();
        renderDash();
        return;
      }
      if ([2, 4, 7, 9].includes(R.qi)) { spawnRocks(); return; }
    }
    spawnGate();
  }

  // Each performance has a call, a peak, and an answer. Advance on race time so
  // a backgrounded tab cannot play a sound over the next question.
  const calls = {
    fish: ['pop', 'boing', 'pop'], lights: ['clink', 'pop', 'clink'], wheel: ['whoosh', 'flip', 'whoosh'],
    lift: ['boing', 'whoosh', 'giggle'], gull: ['cuckoo', 'whoosh', 'cuckoo'], regatta: ['flip', 'pop', 'whoosh'],
    comet: ['whoosh', 'clink', 'clink'], bat: ['flip', 'giggle', 'flip'], orbit: ['clink', 'whoosh', 'pop'],
    flight: ['pop', 'whoosh', 'clink'], rainbow: ['boing', 'giggle', 'pop'], flutter: ['flip', 'flip', 'giggle'],
  };
  function performanceStep(dt) {
    const before = R.showT;
    R.showT += dt / (M.calm ? 1.5 : 3);
    const t = Math.min(1, R.showT), feature = R.section.feature;
    if (!M.calm) {
      if (before < .42 && t >= .42) M.sounds[calls[feature][1]]();
      if (before < .74 && t >= .74) M.sounds[calls[feature][2]]();
    }
    let lift = 0;
    if (feature === 'lift') lift = .41 * Math.sin((M.calm ? .5 : t) * Math.PI);
    if (!M.calm && (feature === 'fish' || feature === 'flight')) {
      // Up the ramp, then a short ballistic arc back to the track.
      const u = Math.max(0, Math.min(1, (t - .32) / .55));
      lift = .24 * 4 * u * (1-u);
    }
    $('runner').style.translate = '0 ' + (-lift * H) + 'px';
    if (t >= 1) {
      R.showT = 0; R.jumpT = 0;
      $('runner').style.translate = '';
      $('runner').classList.remove('jump', 'roll');
      resumeLane();
      renderDash();
    }
  }

  function frame(now) {
    if (!R || R.done) return;
    raf = requestAnimationFrame(frame);
    const elapsed = Math.max(0, now - last), dt = Math.min(.05, elapsed / 1000);
    last = now;
    if (hidden) return;
    if (R.phase === 'arrival') { arrivalStep(dt); return; }
    if (R.phase === 'run' && !(firstVisit && R.gate?.waiting)) R.time += elapsed;
    // speed
    if (R.turboT > 0) { R.turboT -= dt; if (R.turboT <= 0 && !(R.gate && R.gate.committed)) R.target = RUN(); }
    if (R.tripT > 0) {
      R.tripT -= dt; R.speed = 0;
      if (R.tripT <= 0) { $('runner').className = 'runner'; R.target = RUN(); resumeLane(); }
    }
    else R.speed += (R.target - R.speed) * Math.min(1, dt * 4);
    if (R.jumpT > 0) { R.jumpT -= dt; if (R.jumpT <= 0) $('runner').classList.remove('jump', 'roll'); }
    const move = R.frozen ? 0 : R.speed * dt;
    if (!M.calm) R.dist += move;

    const place = places[R.section.landscape];
    while (R.nextScene < R.dist + FAR) {
      const side = Math.random() < .5 ? 1 : -1;
      const animal = R.sceneCount++ % 4 === 1;
      const e = pick(animal ? place.animals : place.side);
      const size = /^[a-z]+$/.test(e) ? 148 : animal ? 97 : 63;
      R.scenery.push({ z: R.nextScene, x: side * (1.94 + Math.random() * .68), e, size, animal });
      R.nextScene += 5 + Math.random() * 4;
    }
    R.scenery = R.scenery.filter(o => o.z - R.dist > 1);

    if (R.phase === 'run' && !R.frozen) {
      if (R.showT) performanceStep(dt);
      else if (!R.gate && !R.rocks.length && R.qi < R.qs.length) betweenGates();
      R.rocks.forEach((k) => {
        k.d -= move;
        if (!k.hit && k.d <= CH + 0.4 && k.d > CH - 1.2 && k.lane === R.lane && R.jumpT <= 0) {
          // A second rock in this row is already behind her when she recovers.
          R.rocks.forEach(rock => { rock.hit = true; });
          R.tripT = 0.9;
          $('runner').className = 'runner trip';
          M.sounds.raspberry();
        }
      });
      R.rocks = R.rocks.filter((k) => k.d > -3);
      const g = R.gate;
      if (g) {
        if (g.restUntil && R.time >= g.restUntil && !g.waiting) { g.restUntil = 0; renderDash(); }
        if (!g.waiting && !g.result) {
          g.d -= g.committed ? move : g.speed * dt;
          if (g.d <= CH) resolve(g);
        } else if (g.result === 'right') {
          g.d -= move;
          if (g.d < -9) { R.gate = null; renderLanes(); $('question').textContent = ''; }
        }
      }
      if (!R.gate && R.qi === R.qs.length) { arrive(); return; }
    }
    // trail
    R.partT -= dt;
    if (!M.calm && R.parts.length < 12 && R.speed > 4 && R.partT <= 0 && !R.frozen && !R.showT) {
      R.partT = 0.05;
      const x = lx(R.lane, CH) + (Math.random() - 0.5) * RW * 0.4, y = gy(CH) - RW * 0.08;
      const kind = S.wear.trail;
      const p = { x, y, vx: (Math.random() - 0.5) * 50, vy: 70 + Math.random() * 60, life: 1, r: 4 + Math.random() * 5, kind: kind === 'dust' || kind === 'rainbow' ? kind : 'emoji', h: (now / 4) % 360 };
      if (kind === 'hearts') p.ch = '💖';
      if (kind === 'stars') p.ch = '⭐';
      if (S.wear.coat === 'gold' && Math.random() < 0.3) { p.kind = 'emoji'; p.ch = '✨'; }
      R.parts.push(p);
    }
    R.parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.6; p.r += dt * 6; });
    R.parts = R.parts.filter((p) => p.life > 0);
    $('runner').classList.toggle('fast', R.speed > RUN() + 6);
    draw();
  }
  const wake = () => { hidden = document.hidden; last = performance.now(); };
  // The phone upright again: a second to look at the track before it moves, so that no lane is lost by the turn
  document.addEventListener('visibilitychange', (e) => { if (e.kitTurn && !document.hidden) setTimeout(wake, 1000); else wake(); });

  function arrive() {
    R.phase = 'arrival';
    R.lane = 0;
    R.parts = [];
    R.time += CROSS * 1000; // Skipping the animation never shortens a record.
    const stars = round.stars();
    R.finishLine = { t: 0, stars, wear: stars === 3 ? { ...S.wear, coat: 'gold' } : S.wear };
    $('question').className = 'question';
    $('question').textContent = '🏁 ' + M.t(TEXT.finish);
    $('runner').className = 'runner fast';
    placeRunner();
    renderDash();
    renderProgress();
    prepareWin(stars);
    arrivalStep(0);
  }
  function arrivalStep(dt) {
    const f = R.finishLine;
    f.t += dt;
    if (f.t >= (M.calm ? 1.5 : END)) { finish(); return; }
    if (M.calm && dt) return;
    const t = M.calm ? END : f.t;
    const runner = $('runner'), body = $('runner-body');
    if (!M.calm) R.dist += dt * SPRINT * unit((TURN - t) / .48);
    if (t >= CROSS && !f.crossed) {
      f.crossed = true;
      if (f.stars === 3) body.innerHTML = CHITA.back(f.wear);
      M.sounds.clink();
    }
    if (t >= TURN && !f.turned) {
      f.turned = true;
      runner.className = 'runner idle';
      body.innerHTML = CHITA.front(f.wear, 'happy');
      if (!M.calm) M.sounds.giggle();
    }
    if (t > TURN - .16) {
      const scale = 1 + .68 * unit((t - TURN)/.35);
      const face = .13 + .87 * unit(Math.abs(t - TURN) / .16);
      const hop = Math.sin(Math.PI * unit((t - TURN + .16) / .67));
      const tilt = M.calm ? 0 : 7 * Math.sin((t - TURN)*10);
      body.style.transform = `translateY(${-hop*H*.21}px) rotate(${tilt}deg) scale(${scale*face},${scale})`;
    }
    draw();
  }
  function prepareWin(stars) {
    world.win('cheetah', stars);
    world.gift($('gift'), 'cheetah');
    const prev = S.best[R.mode];
    const rec = !firstVisit && (!prev || R.time < prev);
    if (rec) S.best[R.mode] = Math.round(R.time);
    persist();
    $('win-stars').innerHTML = M.starsHTML(stars);
    $('win-chita').innerHTML = CHITA.front(Object.assign({}, S.wear, stars === 3 ? { coat: 'gold' } : {}), 'wow');
    $('win-chita').classList.toggle('gold', stars === 3);
    $('win-time').textContent = `⏱️ ${fmt(R.time)}`;
    $('win-time').hidden = firstVisit;   // a first race is not about time
    $('win-record').hidden = !rec;
    winWords();
  }
  function winWords() {
    const stars = R.finishLine.stars;
    $('win-text').textContent = stars === 3 ? `🥇 ${M.t(TEXT.gold)}` : `🏁 ${M.t(TEXT.finish)}`;
    $('win-record').textContent = `🏆 ${M.t(TEXT.record)}`;
    R.finishLine.message = M.t(stars === 3 ? TEXT.gold : TEXT.finish) + ($('win-record').hidden ? '' : ' ' + M.t(TEXT.record));
  }
  function finish() {
    if (R?.phase !== 'arrival') return;
    R.done = true;
    R.phase = 'end';
    cancelAnimationFrame(raf);
    $('win').hidden = false;
    $('race').hidden = true;
    M.sounds.win();
    M.confetti();
    say(R.finishLine.message);
  }
  $('race').addEventListener('click', finish);
  $('again').onclick = () => { M.sounds.pop(); route = tour(); startRace(R.mode); };

  // ---------- Controls: tap a lane, swipe, ⚡ ----------
  let down = null;
  $('track').addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  $('track').addEventListener('pointerup', (e) => {
    if (!down || !R) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { setLane((R.queuedLane ?? R.lane) + Math.sign(dx)); return; }
    if (dy < -30) { jump(); return; }
    if (R.showT && !R.gate) {
      const box = $('runner').getBoundingClientRect();
      if (e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom) {
        jump(); return;
      }
    }
    const r = cv.getBoundingClientRect();
    const lane = Math.floor((e.clientX - r.left) * 3 / W) - 1;
    setLane(lane);
  });
  $('track').addEventListener('pointercancel', () => { down = null; });
  $('dash').addEventListener('click', commit);
  document.addEventListener('keydown', (e) => {
    if (!R || $('race').hidden) return;
    if (R.phase === 'arrival' && (e.key === 'Enter' || e.key === ' ')) finish();
    else if (e.key === 'ArrowLeft') setLane((R.queuedLane ?? R.lane) - 1);
    else if (e.key === 'ArrowRight') setLane((R.queuedLane ?? R.lane) + 1);
    else if (e.key === 'ArrowUp' || e.key === ' ') jump();
    else if (e.key === 'Enter') commit();
    else return;
    e.preventDefault();
  });

  // ---------- Wardrobe ----------
  function openWardrobe() {
    $('wardrobe').hidden = false;
    renderWardrobe();
  }
  function renderWardrobe() {
    $('ward-title').textContent = `👗 ${M.t(TEXT.wardrobe)}`;
    $('ward-pieces').textContent = '🎁 ' + count() + '/12';
    $('ward-chita').innerHTML = CHITA.front(S.wear, 'happy');
    $('ward-items').innerHTML = ['acc', 'trail', 'coat'].map((kind) => `<p class="ward-h">${M.t(TEXT[kind])}</p>
      <div class="ward-row">${ITEMS[kind].map((it) => {
        const has = owned(kind, it), on = S.wear[kind] === it.id;
        const lock = '🎁 ' + it.need;
        return `<button class="item${on ? ' on' : ''}${has ? '' : ' locked'}" data-kind="${kind}" data-id="${it.id}" aria-label="${M.t(it.name)}">
          <span class="i-e">${it.e}</span><small>${has ? M.t(it.name) : `🔒 ${lock}`}</small></button>`;
      }).join('')}</div>`).join('');
  }
  $('ward-items').addEventListener('click', (e) => {
    const b = e.target.closest('.item');
    if (!b) return;
    const it = ITEMS[b.dataset.kind].find((x) => x.id === b.dataset.id);
    if (!owned(b.dataset.kind, it)) { M.sounds.miss(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    S.wear[b.dataset.kind] = it.id;
    persist();
    M.sounds.pop();
    renderWardrobe();
  });
  $('wardrobe-btn').onclick = () => { M.sounds.pop(); openWardrobe(); };
  $('ward-close').onclick = () => { M.sounds.pop(); $('wardrobe').hidden = true; renderHome(); };

  // ---------- Start ----------
  M.mountControls($('controls'));
  M.onLang(() => {
    if (firstVisit) {
      // Digits stay the same. Keep her lane, hearts and position in the race.
      title();
      if (R.showT) $('question').textContent = M.t(R.section.name);
      if (R.phase === 'arrival') $('question').textContent = '🏁 ' + M.t(TEXT.finish);
      if (R.finishLine) winWords();
      renderDash();
      return;
    }
    if (!$('race').hidden && R && !R.done) { startRace(R.mode); return; } // fresh questions in the new language
    if (!$('home').hidden) renderHome();
    if (!$('wardrobe').hidden) renderWardrobe();
  });
  M.music.button($('music'));
  M.music.play('savanna');
  if (firstVisit) {
    $('again').hidden = true;
    startRace('num');
  } else {
    show('home');
    renderHome();
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (R) draw(); });

  // Test hook: answer the current gate (true = right lane) and sprint.
  window.__chita = {
    get race() { return R; },
    tour(ids) {
      const chosen = ids.map(id => pieces.find(p => p.id === id));
      if (!R && chosen.length === 4 && chosen.every(Boolean)) { route = chosen; renderHome(); }
    },
    answer(ok) {
      const g = R && R.gate;
      if (!g) return 'no gate';
      const i = g.opts.indexOf(g.q.answer);
      R.lane = ok ? i - 1 : (i === 0 ? 0 : i - 2);
      placeRunner();
      g.waiting = false;
      g.restUntil = 0;
      commit();
      return g.q.answer;
    },
  };
})();
