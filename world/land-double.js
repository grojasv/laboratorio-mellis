// The land's double: the same interface (docs/WORLD.md, "The land") with plain buttons, no camera and no painter. The tests of the
// corners, the parcels and what is saved run on it (?land=double), and it is what she gets if the land cannot be painted at all.
window.IslandLand = (root, island) => {
  const M = window.Mellis, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const regions = window.MELLIS_SHELVES.map((s) => ({ id: s.id, shelf: s.id, name: s.name, icon: s.icon, color: s.color }));
  let here = '', awake = false;                                     // the region she is over; '' = the whole island
  const regionOf = (id) => { const c = island.corners().find((x) => x.id === id), r = c && regions.find((x) => x.shelf === c.shelf); return r ? r.id : ''; };
  const gift = '<b class="w-got" aria-hidden="true">🎁</b>', hand = '<span class="w-finger" aria-hidden="true">👆</span>';
  function draw() {
    if (!awake) return;
    const all = island.corners(), hint = island.hint(), at = regionOf(hint);
    root.innerHTML = here ? `<div class="d-land">${all.filter((c) => regionOf(c.id) === here).sort((a, b) => a.plot - b.plot).map((c) => (c.joined
      ? `<button class="w-plate" data-corner="${c.id}"><span class="d-art">${c.svg || ''}</span>${esc(M.t(c.name))}<small>${c.have}/${c.total}</small><span class="d-out">${c.out.map((p) => `<i data-walk="${p.id}">${p.svg}</i>`).join('')}</span>${c.gift ? gift : ''}${hint === c.id ? hand : ''}</button>`
      : `<button class="w-plate d-site" data-site="${c.id}"><span class="d-art">${c.icon}</span>💤</button>`)).join('')}</div>`
      : `<div class="d-land">${regions.map((r) => `<button class="w-sign" data-place="${r.id}" style="--c:${r.color}">${r.icon} ${esc(M.t(r.name))}${all.some((c) => c.gift && regionOf(c.id) === r.id) ? gift : ''}${at === r.id ? hand : ''}</button>`).join('')}${island.wonders().map(site).join('')}</div>`;
  }
  function go(place) {
    here = place.corner ? regionOf(place.corner) : place.region || '';
    draw();
    island.at(here);
    return Promise.resolve(true);
  }
  root.addEventListener('click', (e) => {
    const el = e.target.closest('button'), walk = e.target.closest('[data-walk]');
    if (!el || !awake) return;
    const { place, corner, site: asleep, wonder } = el.dataset;
    if (walk) { island.prize(corner, walk.dataset.walk); return; }
    if (place) { M.sounds.pop(); go({ region: place }); } else if (corner) { island.going(corner); island.enter(corner); } else if (asleep) M.sounds.giggle(); else if (wonder) island.wonder(wonder);
  });
  const site = (w) => `<button class="w-sign" data-wonder="${w.id}">${w.open ? '🌟' : '🏗️'} ${esc(M.t(w.name))} ${w.stage}/${w.of}</button>`;
  const find = (p) => root.querySelector(p.corner ? `[data-corner="${p.corner}"]` : p.region ? `[data-place="${p.region}"]` : 'none');
  return {
    ready: Promise.resolve(), regions, change: draw, flyTo: go, bring: (id) => go({ corner: id }), unveil: () => { draw(); return Promise.resolve(); },
    show(place) { awake = true; if (place) go(place); else draw(); },
    sleep() { awake = false; },
    step(d) { const i = regions.findIndex((r) => r.id === here), n = regions.length; go({ region: regions[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].id }); },
    door(place) { const r = (find(place) || root).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
    get where() { return { region: here, whole: !here }; },
  };
};
