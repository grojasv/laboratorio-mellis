// 🗺️: every game of the lab, region by region. It is the quick way in, and the only one on a phone that cannot paint the land: it is
// here from the first moment, needs nothing of the land, and #list in the address opens it by itself (world.js waits with the land then).
//   WorldList.open(tray, { byShelf, landmark, only })   only: there is no land under it to go back to
//   WorldList.place(tray, at?)                          where she is in it, and back there · isle(): the outline of the island
//   WorldList.JOCS                                      what 🗺️ says
// In every row the house goes to its corner (data-go) and ▶️ starts the game. Words that are only read are written { ca, es, en } here
// and never spoken. The real places of each region (data-marks) are filled in by places.js when it has come.
(() => {
  const M = window.Mellis, W = M.world, t = (x) => M.t(x), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const JOCS = { ca: 'Jocs', es: 'Juegos', en: 'Games' }, ALL = { ca: 'Tots els jocs', es: 'Todos los juegos', en: 'All the games' }, AGAIN = { ca: 'Un altre pic!', es: '¡Otra vez!', en: 'Again!' },
    NEW = { ca: 'NOU!', es: '¡NUEVO!', en: 'NEW!' }, CASA = { ca: 'La casa de les Mellis', es: 'La casa de las Mellis', en: "The Mellis' house" }, CLOSE = { ca: 'Tanca', es: 'Cerrar', en: 'Close' }, PLAY = { ca: 'Juga', es: 'Juega', en: 'Play' },
    MORE = { ca: 'Hi ha més jocs davall els núvols', es: 'Hay más juegos debajo de las nubes', en: 'There are more games under the clouds' }, SHOW = { ca: 'Mostra’ls tots', es: 'Verlos todos', en: 'Show them all' };
  const TRIANGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.6 19.4 12 7 19.4Z"/></svg>';

  // The small map: the coast of the land with the proportions of the real one (the land lies down: regions.js). The first one draws it, the others use it
  const X = (x) => (x / 1.5).toFixed(1), Y = (z) => (z / 2.05).toFixed(1), at = (c) => `<ellipse cx="${X(c[0])}" cy="${Y(c[1])}" rx="${(c[2] / 1.5 + 1).toFixed(1)}" ry="${(c[2] / 2.05 + 1).toFixed(1)}"/>`;
  const isle = () => `<path d="M${Land.COAST.map(([x, z]) => `${X(x)} ${Y(z)}`).join('L')}Z"/>${Land.REGIONS.flatMap((r) => r.islets || []).map(at).join('')}`;
  function map(g, color, first) {
    return `<svg class="p-map" viewBox="-53 -48 104 94" aria-hidden="true">${first ? `<defs><g id="p-isle">${isle()}</g><clipPath id="p-in">${isle()}</clipPath></defs>` : ''}<use href="#p-isle" class="p-sea"/><use href="#p-isle" class="p-land"/><g clip-path="url(#p-in)" fill="${color}">${Land.groundOf(g).map(at).join('')}</g></svg>`;
  }

  // The games announced since this device started and not played yet: the hub's own rule and its own saved data (index.html)
  let news = null;
  const fresh = (id) => !!news && news.some((n) => n.type === 'game' && n.game === id && n.id > (+M.store.get('mellis.news.base', 0) || 1e9)) && !M.store.get('mellis.played', []).includes(id);
  const getNews = () => (news ? Promise.resolve() : fetch(`${W.BASE}data/news.json`).then((r) => r.json()).then((x) => { news = x; }).catch(() => {}));

  function open(tray, page) {
    const begun = M.store.get('mellis.recent', []).length || page.byShelf().some((g) => W.read(g.id).have);   // no numbers before she has played once
    const games = page.byShelf().filter((g) => W.isOpen(g.id)), gifts = W.waiting(), regions = Land.REGIONS, shelves = window.MELLIS_SHELVES;
    const row = (g, last) => {
      const x = W.read(g.id), name = esc(t(g.name)), full = x.total && x.have >= x.total;
      return `<div class="g${last ? ' last' : ''}" style="--c:${g.color}"${last ? '' : ` data-g="${g.id}"`}><button class="g-in" data-go="${g.id}"><span class="g-art">${page.landmark(g.id)}</span><span class="g-t">${last ? `<small>${esc(t(AGAIN))}</small>` : ''}<b><i aria-hidden="true">${g.icon}</i> ${name}</b>${x.total && !last && begun ? `<span class="g-bar"><u style="--p:${Math.round((x.have / x.total) * 100)}%"></u><s>${full ? '🏆' : `${x.have}/${x.total}`}</s></span>` : ''}</span>${gifts.includes(g.id) ? '<b class="w-got" aria-hidden="true">🎁</b>' : ''}</button><a class="g-play" data-id="${g.id}" href="${W.play(g.id)}" aria-label="${esc(t(PLAY))}: ${name}">${TRIANGLE}</a></div>`;
    };
    const casa = `<div class="g casa"><button class="g-in" data-go="casa"><span class="g-art">${window.Pieces ? window.Pieces.svg('casa') : '<em>🏡</em>'}</span><span class="g-t"><b>${esc(t(CASA))}</b></span></button></div>`;
    const one = (r, i) => {
      const s = shelves.find((x) => x.id === r.shelf), mine = s ? games.filter((g) => g.shelf === s.id).map((g) => row(g)).join('') : '', to = page.only ? 'div' : 'button';
      return `<section class="p-one"><header><${to} class="p-go" data-region="${r.id}">${map(r, s ? s.color : '#ffd23f', !i)}<span><b>${esc(t(r.name))}</b>${s ? `<small><i aria-hidden="true">${s.icon}</i> ${esc(t(s.name))}</small>` : ''}</span></${to}>${page.only ? '' : `<span class="p-marks" data-marks="${r.id}"></span>`}</header>${mine ? `<div class="g-list">${mine}${r.shelf === 'make' ? casa : ''}</div>` : ''}</section>`;
    };
    // the last one she played, on its own and before the rest; nothing on her first day, when she has not played yet
    const last = M.store.get('mellis.recent', []).map((id) => games.find((g) => g.id === id)).find(Boolean);
    const order = [...shelves.map((s) => regions.find((r) => r.shelf === s.id)).filter(Boolean), ...regions.filter((r) => !r.shelf)].filter((r) => W.isOpen(r.shelf || r.with)), out = page.only ? order.filter((r) => r.shelf) : order;
    // what she has not opened yet: something to find, and a button for who wants it all now
    const more = W.whole() ? '' : `<div class="g-sky"><p><svg viewBox="0 0 60 30" aria-hidden="true"><path d="M10 27Q1 26 3 18Q6 12 13 14Q17 3 28 5Q37 6 39 13Q50 9 54 18Q56 26 47 27Z"/></svg>${esc(t(MORE))}</p><button class="g-more">${esc(t(SHOW))}</button></div>`;
    tray.innerHTML = `<div class="tray-box list"><div class="tray-head"><h2>${esc(t(ALL))}</h2>${page.only ? `<a class="x" href="${W.BASE}index.html" aria-label="home">🏠</a>` : `<button class="x" aria-label="${esc(t(CLOSE))}">✕</button>`}</div><div class="places">${last ? row(last, true) : ''}${out.map(one).join('')}${more}</div></div>`;
    tray.hidden = false;
    const stick = () => tray.querySelectorAll('[data-g]').forEach((el) => { if (fresh(el.dataset.g) && !el.querySelector('.g-new')) el.firstElementChild.insertAdjacentHTML('beforeend', `<em class="g-new">${esc(t(NEW))}</em>`); });
    stick(); getNews().then(stick);
  }
  // The first row seen and how far down; with `at` it goes there (twice: rows out of sight have no height yet)
  function place(tray, at) {
    const box = tray.querySelector('.places'), y = (el) => el.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (at) { const el = box.querySelector(`[data-g="${at[0]}"]`), to = () => { if (el) box.scrollTop += y(el) - at[1]; }; to(); requestAnimationFrame(to); return at; }
    const el = box && box.scrollTop > 4 && [...box.querySelectorAll('[data-g]')].find((x) => y(x) > -20);
    return el ? [el.dataset.g, Math.round(y(el))] : null;
  }
  window.WorldList = { open, place, isle, JOCS };
})();
