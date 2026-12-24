// The land's double: the same interface (docs/WORLD.md, "The land") with plain buttons, no camera and no painter. The tests of the
// corners, the parcels and what is saved run on it (?land=double), and it is what she gets if the land cannot be painted at all.
window.IslandLand = (root, island) => {
  const M = window.Mellis, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const regions = window.MELLIS_SHELVES.map((s) => ({ id: s.id, shelf: s.id, name: s.name, icon: s.icon, color: s.color }));
  let here = '', awake = false;                                     // the region she is over; '' = the whole island
  const regionOf = (id) => { const c = island.corners().find((x) => x.id === id), r = id === 'casa' ? { id: 'make' } : c && regions.find((x) => x.shelf === c.shelf); return r ? r.id : ''; };
  const gift = '<b class="w-got" aria-hidden="true">🎁</b>', hand = '<span class="w-finger" aria-hidden="true">👆</span>';
  // Her own hand: a few places in each region instead of any free ground
  let held = null;
  const spots = () => { const g = (window.Land && Land.REGIONS.find((r) => r.shelf === here)) || { at: [0, 0] }; return [-6, -2, 2, 6].map((d) => [g.at[0] + d, g.at[1] + 6]); };
  const pic = (t) => (window.WorldThings ? WorldThings.svg(t.id) : ''), nearest = (t) => { const all = window.Land ? Land.REGIONS.filter((r) => r.shelf) : []; return all.length && all.reduce((a, b) => (Math.hypot(b.at[0] - t.at[0], b.at[1] - t.at[1]) < Math.hypot(a.at[0] - t.at[0], a.at[1] - t.at[1]) ? b : a)).shelf; };
  const hers = () => island.things().filter((t) => nearest(t) === here && !(held && t.key === held.key)).map((t) => `<button class="w-plate d-thing" data-thing="${t.key}" data-at="${t.at}"><span class="d-art">${pic(t)}</span></button>`).join('');
  const hand2 = () => (held ? `<button class="w-plate d-thing" data-held="${held.key}"><span class="d-art">${pic(held)}</span></button>${spots().map((p, i) => `<button class="w-plate" data-spot="${i}">${held.at && held.at.join() === p.join() ? '📍' : '⬜'}</button>`).join('')}` : '');
  function put(at) { held.at = at; island.put(held.key, at, held.flip); draw(); }
  function hold(t) {
    if (!awake) return Promise.resolve(false);
    if (!here) go({ region: regions[0].id });
    held = { ...t };
    if (held.at) draw(); else put(spots()[0]);
    return Promise.resolve(true);
  }
  function drop(to) { const t = held; held = null; if (t && to) island.home(t.key); draw(); return Promise.resolve(); }
  const called = new Set();                                         // the corners whose prizes it has asked for
  function draw() {
    if (!awake) return;
    const all = island.corners(), hint = island.hint(), at = regionOf(hint), near = all.filter((c) => c.joined && here && regionOf(c.id) === here && !called.has(c.id)).map((c) => c.id);
    if (near.length && island.near) { near.forEach((id) => called.add(id)); island.near(near); }
    root.innerHTML = here ? `<div class="d-land">${all.filter((c) => regionOf(c.id) === here).sort((a, b) => a.plot - b.plot).map((c) => (c.joined
      ? `<button class="w-plate" data-corner="${c.id}"><span class="d-art">${c.svg || ''}</span>${esc(M.t(c.name))}<small>${c.have}/${c.total}</small><span class="d-out">${c.out.map((p) => `<i data-walk="${p.id}">${p.svg}</i>`).join('')}</span>${c.gift ? gift : ''}${hint === c.id ? hand : ''}</button>`
      : `<button class="w-plate d-site" data-site="${c.id}"><span class="d-art">${c.icon}</span>💤</button>`)).join('')}${hers()}${hand2()}</div>`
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
    const { place, corner, site: asleep, wonder, thing, held: mine, spot } = el.dataset;
    if (thing) { island.thing(+thing); return; }
    if (mine) { held.flip = !held.flip; put(held.at); return; }
    if (spot) { put(spots()[spot]); return; }
    if (walk) { island.prize(corner, walk.dataset.walk); return; }
    if (place) { M.sounds.pop(); go({ region: place }); } else if (corner) { island.going(corner); island.enter(corner); } else if (asleep) M.sounds.giggle(); else if (wonder) island.wonder(wonder);
  });
  const site = (w) => `<button class="w-sign" data-wonder="${w.id}">${w.open ? '🌟' : '🏗️'} ${esc(M.t(w.name))} ${w.stage}/${w.of}</button>`;
  const find = (p) => root.querySelector(p.corner ? `[data-corner="${p.corner}"]` : p.region ? `[data-place="${p.region}"]` : 'none');
  return {
    ready: Promise.resolve(), regions, hold, drop, stop() {}, change: draw, flyTo: go, bring: (id) => go({ corner: id }), unveil: () => { draw(); return Promise.resolve(); },
    show(place) { awake = true; if (place) go(place); else draw(); },
    sleep() { awake = false; held = null; },
    step(d) { const i = regions.findIndex((r) => r.id === here), n = regions.length; go({ region: regions[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].id }); },
    mine() {},
    door(place) { const r = (find(place) || root).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
    get where() { return { region: here, whole: !here }; },
  };
};
window.IslandLand.double = true;
