// The casebook (six places × six mysteries, 36 folders) and what it fills: the office, in two rooms. The studio's things come with
// the first ten cases; the great hall's come with new mysteries, one more for each finished place, and its ceiling opens with all 36.
(function () {
  'use strict';
  const M = window.Mellis, C = window.DCases, F = window.DFriends, X = window.DLabels, P = window.DProps, art = window.DArt;
  const { t } = M, { pen } = art;
  const EVERY = C.stories.length;

  // several drawings in one box: [drawing, middle x, foot y, width]
  function together(view, list) {
    return pen.svg(view, list.map(([shape, x, y, w]) => {
      const [, , vw, vh] = shape.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), h = w * vh / vw;
      return shape.replace('<svg ', `<svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" `);
    }).join(''));
  }
  const HALL = {   // art, and where it stands: middle and foot in percent of the room, width; `up` hangs from the ceiling
    bunting: [() => P.bunting, 50, 27, 62], snowman: [() => together('0 0 120 150', [[P.snowman, 60, 150, 120], [P.nose, 60, 72, 20]]), 9, 99, 13], disco: [() => P.disco, 36, 36, 9],
    gem: [() => together('0 0 120 120', [[P.cushion, 60, 120, 120], [P.gem, 60, 98, 100]]), 71, 99, 11], rocket: [() => P.rocket, 92, 78, 15],
    car: [() => together('0 0 180 118', [[P.car, 90, 100, 180], [P.ring, 41, 118, 46], [P.ring, 137, 118, 46]]), 31, 98, 23], tent: [() => together('0 0 130 200', [[P.balloons, 65, 116, 118], [P.tent, 65, 200, 120]]), 74, 77, 16],
    throne: [() => P.throne, 11, 80, 14], train: [() => together('0 0 190 116', [[P.train, 95, 116, 190], [P.miaow, 95, 116, 190]]), 50, 46, 21],
    mushroom: [() => together('0 0 150 168', [[P.mushroom(true), 75, 168, 140], [P.woolly, 75, 124, 150]]), 90, 99, 15], dino: [() => together('0 0 220 168', [[P.plinth, 110, 168, 216], [P.dinopink, 110, 136, 196]]), 42, 79, 33],
  };
  const PRIZES = [
    ...[['plant', '🪴', 1], ['globe', '🌍', 2], ['trophy', '🏆', 4], ['clock', '🕰️', 6], ['telescope', '🔭', 8], ['cat', '🐈', 10]].map(([id, icon, solved], key) => ({ id, icon, solved, key, room: 'study', draw: () => art.decor(key) })),
    ...[['car', '🍫', 'bakery'], ['tent', '🎈', 'circus'], ['throne', '👑', 'castle'], ['train', '🚂', 'train'], ['mushroom', '🍄', 'forest'], ['dino', '🦕', 'museum']].map(([id, icon, place]) => ({ id, icon, place })),
    ...[['bunting', '🎏', 14], ['snowman', '⛄', 18], ['disco', '🪩', 22], ['gem', '💎', 27], ['rocket', '🚀', 32]].map(([id, icon, cases]) => ({ id, icon, cases })),
    { id: 'sky', icon: '🌌', cases: EVERY, draw: () => pen.svg('0 0 120 90', pen.box(3, 3, 114, 84, 14, '#1f2a5c', 5, '#ffcb57') + [[24, 26, 1], [50, 56, .8], [84, 24, 1.1], [98, 60, .8], [66, 34, .6], [30, 66, .7]].map(([x, y, s]) => pen.glint(x, y, s, '#ffe9a8')).join('')) },
  ].map(p => ({ key: p.id, room: 'hall', draw: HALL[p.id] && HALL[p.id][0], ...p }));
  const SUITS = [['🕵️', 0], ['⚓', 3], ['🧙', 5], ['👑', 10]];

  // What she has solved, by mystery: { cake: { who, look, g: 1 with ⭐⭐⭐ } }. The first time it is read from the album she already had.
  function read(saved, album) {
    const book = {}, put = (id, e) => { if (C.find(id) && C.characters[e?.who] && e.look >= 0 && e.look < 32 && (!book[id] || e.g && !book[id].g)) book[id] = { who: e.who, look: e.look, g: e.g ? 1 : 0 }; };
    if (saved && typeof saved === 'object') Object.entries(saved).forEach(([id, e]) => put(id, e));
    (Array.isArray(album) ? album : []).forEach(e => put(e?.id, e));
    return book;
  }

  window.DBook = kit => {
    const { $, L, btn, on, each, say, render, labels } = kit;
    let tab = C.locations[0].id, room = 'study';
    const count = place => C.byPlace[place].filter(s => kit.book[s.id]).length, done = place => count(place) === C.byPlace[place].length;
    const has = p => (p.solved ? kit.solved >= p.solved : p.place ? done(p.place) : Object.keys(kit.book).length >= p.cases);
    // all she has won so far, to know what a case has just added
    const won = () => [...PRIZES.filter(has), ...SUITS.map(([, at], i) => ({ id: 'suit' + i, solved: at, draw: () => art.owl(i) })).filter(s => s.solved && has(s)), ...(kit.solved >= 3 ? [{ id: 'compass', draw: () => '<b>🧭</b>' }] : [])];
    const tally = place => `<b class="tally${done(place) ? ' full' : ''}">${done(place) ? '⭐ ' : ''}${count(place)}/${C.byPlace[place].length}</b>`;
    const total = () => `${Object.keys(kit.book).length}/${EVERY}`;

    function casebook() {
      const old = kit.album.filter(e => e && !C.find(e.id)), all = C.locations.find(p => p.id === tab);
      const line = L('Toca una carpeta tancada per investigar-la.', 'Toca una carpeta cerrada para investigarla.', 'Tap a closed folder to investigate it.');
      $('view').innerHTML = `<div class="tabs">${C.locations.map(p => `<button class="tab" data-id="${p.id}" aria-pressed="${p.id === tab}" aria-label="${t(p.name)}"><img src="${kit.image(p.id)}" alt="">${tally(p.id)}</button>`).join('')}</div>
        <h2>${t(all.name)} <small>📁 ${total()}</small></h2>
        <div class="files">${C.byPlace[tab].map(s => { const e = kit.book[s.id]; return `<button class="file${e ? e.g ? ' solved gold' : ' solved' : ''}" data-id="${s.id}">${e ? '<div class="still"></div>' : `<i>${s.item}</i><b>?</b>`}<span>${e ? t(s.title) : ''}</span></button>`; }).join('')}</div>
        <div class="row">${btn('return', '← ' + labels.back(), 'soft')}${old.length ? `<div class="stickers" tabindex="0">${old.map(e => { const icons = [e.s?.animal, e.item].filter(s => typeof s === 'string' && /^\p{Extended_Pictographic}️?$/u.test(s)); return `<span class="legacy">${e.g ? '⭐' : ''}${icons.join(' ')}</span>`; }).join('')}</div>` : ''}</div>`;
      document.querySelectorAll('.file:not(.solved)').forEach(b => b.setAttribute('aria-label', t(X.closed)));
      each('tab', id => { tab = id; render(casebook); });
      each('file', id => { const e = kit.book[id]; if (e) kit.reconstruct(id, e.who, e.look, [], labels.back, () => render(casebook)); else kit.start(tab, id); });
      on('return', kit.home);
      // the little scenes, one per frame: the page shows at once
      const stills = [...document.querySelectorAll('.file .still')];
      let next = requestAnimationFrame(function one() {
        const el = stills.shift();
        if (!el) return;
        const id = el.parentElement.dataset.id;
        window.DStage.still(el, { id, ...kit.book[id], place: tab });
        next = requestAnimationFrame(one);
      });
      kit.onLeave(() => cancelAnimationFrame(next));
      say(line);
    }
    casebook.place = () => tab;

    const sky = () => has(PRIZES.find(p => p.id === 'sky')) && !kit.hidden.includes('sky');
    function hall(items) {
      const { box, line, dot, path, glint, oval } = pen, open = sky(), stars = Array.from({ length: EVERY }, (_, i) => [12 + (i * 157) % 700, 10 + (i * 67) % 150, .4 + i % 4 * .22]);
      const window_ = x => path(`M${x} 250V130A46 46 0 0 1 ${x + 92} 130V250Z`, '#263563', 6, '#d9a154') + dot(x + 60, 128, 13, '#fff3ba') + line(`M${x + 46} 84V250M${x} 178H${x + 92}`, '#d9a154', 5);
      return `<svg viewBox="0 0 720 480" aria-hidden="true">${box(0, 0, 720, 360, 0, '#5b3a63') + Array.from({ length: 13 }, (_, i) => box(i * 60 + 8, 0, 22, 340, 0, '#66436e')).join('')}
        ${window_(34) + window_(594)}${box(-5, 330, 730, 24, 2, '#8a4a3a', 4)}${path('M0 355H720V480H0Z', '#b9764c')}${Array.from({ length: 24 }, (_, i) => (i % 2 ? '' : path(`M${(i % 8) * 90 + (i >> 3) * 45 - 20} ${355 + (i >> 3) * 42}h45l-6 42h-45Z`, '#a4633f', 0, 'none'))).join('')}
        ${oval(360, 432, 250, 36, '#3d7f8a', 5) + oval(360, 432, 222, 27, 'none', 4, '#ffe08c')}${line('M190 226H530', '#8a4a3a', 14) + line('M190 226H530', '#d9a154', 7)}
        ${open ? path('M0 0H720V120Q360 205 0 120Z', '#141b45', 8, '#ffcb57') + `<g class="stars">${stars.filter(([x, y]) => y < 112 + 60 * Math.sin(x / 720 * Math.PI)).map(([x, y, s]) => glint(x, y, s, '#ffe9a8')).join('')}</g>` + dot(590, 60, 26, '#fff3ba') + dot(602, 52, 22, '#141b45', 0, 'none') : ''}</svg>`
        + items.filter(p => HALL[p.id]).map(p => { const [draw, x, y, w] = HALL[p.id]; return `<button class="thing ${p.id}" data-id="${p.id}" aria-label="${t(X.prizes[p.id])}" style="left:${x}%;bottom:${100 - y}%;width:${w}%;z-index:${y}">${draw()}</button>`; }).join('');
    }
    // The friends she met live in the office, and each one has something to do.
    const HOBBY = { giant: () => `<i class="sock">${P.sock('#5cc0ff')}</i><i class="needle">${pen.svg('0 0 40 40', pen.line('M6 34L34 6', '#dfe6ee', 5) + pen.line('M8 32Q-4 20 12 12', '#ff7bac', 2.6))}</i>`, star: () => '<i class="halo"></i>', water: () => `<i class="blown">${P.bubble}</i>` };

    function office() {
      const items = PRIZES.filter(p => p.room === room && has(p) && !kit.hidden.includes(p.key)), here = C.locations;
      const lock = p => (p.place ? `${here.find(l => l.id === p.place).icon} ${count(p.place)}/6` : p.solved ? `🔒 ${p.solved}` : `📁 ${p.cases}`);
      const toggles = PRIZES.filter(p => p.room === room).map(p => { const ok = has(p); return `<button class="decor" data-id="${p.id}" aria-label="${t(X.prizes[p.id])}" aria-pressed="${ok && items.includes(p)}" ${ok ? '' : 'disabled'}>${p.icon}${ok ? '' : `<small>${lock(p)}</small>`}</button>`; }).join('');
      const suits = SUITS.map(([icon, at], i) => `<button class="suit" data-id="${i}" aria-pressed="${kit.outfit === i}" ${kit.solved < at ? 'disabled' : ''}>${icon}${kit.solved < at ? `<small>🔒 ${at}</small>` : ''}</button>`).join('');
      const pals = room === 'study' ? F.STORIES.slice(0, kit.friend.story).map(({ id }) => `<button class="pal ${id}">${F.draw(id)}${HOBBY[id]()}</button>`).join('') : '';
      $('view').innerHTML = `<div class="office-art ${room}">${room === 'study' ? art.office(items.map(p => p.key)) : hall(items)}<div class="owl">${art.owl(kit.outfit)}</div>${pals}</div>
        <div class="toolbar"><div class="row">${['study', 'hall'].map(r => `<button class="room" data-id="${r}" aria-pressed="${r === room}">${r === 'study' ? '🔍' : '🏛️'} ${t(X[r])}</button>`).join('')}</div>
        <div class="row">${toggles}</div>${room === 'study' ? `<div class="row">${suits}</div>` : ''}
        <div class="row">${btn('return', '← ' + labels.back())}<strong>📁 ${total()} 🥇 ${kit.gold}</strong>${room === 'hall' && has(PRIZES.find(p => p.id === 'sky')) ? btn('party', '🎉 ' + t(X.party)) : ''}</div></div>`;
      each('room', id => { room = id; render(office); });
      each('decor', id => {
        const { key } = PRIZES.find(p => p.id === id), { hidden } = kit;
        kit.dress({ hidden: hidden.includes(key) ? hidden.filter(x => x !== key) : [...hidden, key] });
        render(office);
      });
      each('suit', id => { kit.dress({ outfit: +id }); render(office); });
      const jump = b => { if (!M.calm) b.animate([{ translate: '-50% 0' }, { translate: '-50% -14%' }, { translate: '-50% 0' }], { duration: 380, iterations: 2, easing: 'ease-in-out' }); M.sounds.boing(); };
      each('thing', (id, b) => jump(b));
      document.querySelectorAll('.pal').forEach((b, i) => { b.setAttribute('aria-label', t(X.friends[F.STORIES[i].id])); b.onclick = () => { jump(b); say(t(F.STORIES[i].line)); }; });
      on('return', kit.home);
      if ($('party')) on('party', () => party(() => render(office)));
      say(L('Tria la decoració i el vestit.', 'Elige la decoración y el traje.', 'Pick decorations and an outfit.'));
    }
    office.place = () => (room === 'study' ? 'train' : 'castle');
    // all 36: everybody comes to the office
    function party(onNext) {
      kit.theatre({ id: 'party', who: 0, look: 0, friend: F.STORIES.map(s => F.draw(s.id)), face: art.owl(kit.outfit), place: 'circus', crowd: [5, 11, 2, 15, 7, 18], next: labels.next, onNext,
        line: () => L('Trenta-sis casos resolts. Visca les detectives!', 'Treinta y seis casos resueltos. ¡Vivan las detectives!', 'Thirty-six cases solved. Hooray for the detectives!') });
    }
    const show = r => { room = r; render(office); };
    return { casebook, office, party, won, tally, total, count, show, look: place => { tab = place; } };
  };
  window.DBook.read = read;
  window.DBook.PRIZES = PRIZES;
})();
