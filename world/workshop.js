// The island's workshop: every corner, prize, trick and wonder side by side, and the land at every hour and season (docs/WORLD.md).
(async () => {
  if (!/[?&]fixture=1/.test(location.search)) { location.replace('workshop.html?fixture=1'); return; }   // nothing here touches real prizes
  const M = window.Mellis, W = M.world, box = document.getElementById('all'), games = [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
  M.mountControls(document.getElementById('controls'));
  const defs = (await Promise.all(games.filter((g) => g.corner).map((g) => W.load(g.id).catch((e) => { console.error(e); return null; })))).filter(Boolean);
  const HOURS = ['08:00', '13:00', '19:00', '23:00'], DAYS = [['12-24', '🎄'], ['02-10', '🌸'], ['04-20', '🌷'], ['07-20', '🏖️'], ['10-20', '🍂']];
  // The land layers the sleeping eyes over the dragon's face (map.js).
  const picture = (d) => d.piece === 'drac' ? Pieces.svg('drac').replace('</svg>', Pieces.box.dracEyes0.art() + '</svg>') : Pieces.svg(d.piece);
  const draw = () => {
    const names = (d) => `${M.t(d.name)} <small>${d.id} · ${d.prizes.length}</small>`;
    box.innerHTML = `<h2 id="mallorca">Mallorca</h2>
      <div class="row landmarks">${window.WorldLandmarks.map((d) => `<button data-landmark="${d.id}">${picture(d)}<b>${M.t(d.name)}</b>${M.t(d.says)}</button>`).join('')}</div>
      ${defs.map((d) => {
      const total = d.prizes.length;
      return `<h2>${names(d)} <small>· <a href="index.html?fixture=1&corner=${d.id}&levels=32121#${d.id}">▶️</a></small></h2>
        <div class="row grown">${[0, 1, 6, 12, total].filter((n, i, l) => n <= total && l.indexOf(n) === i).map((have) => `<div>${d.landmark ? d.landmark({ have, total, gold: have === total ? total : 0 }) : '–'}${have}/${total}</div>`).join('')}</div><br>
        <div class="row">${d.prizes.map((p) => `<div class="prize"><div>${[0, 1, 2, 3].map((l) => `<button data-corner="${d.id}" data-prize="${p.id}" data-level="${l}" aria-label="${p.id} ${l}">${W.pic(d.id, p.id, l)}</button>`).join('')}</div><b>${M.t(p.name)}</b><br>${p.id} · ${typeof p.trick === 'function' ? 'ƒ' : p.trick} · ${W.traits(d.id, p.id).join(', ')}</div>`).join('')}</div>`;
    }).join('')}
      <h2>🏗️ <small><a href="index.html?fixture=1&open=all">▶️</a></small></h2><div class="row">${window.WorldWonders.map((w, i) => `<div><b>${M.t(w.name)}</b><br>${w.id} · ${W.rules.wonderAt(i + 1, window.WorldWonders.length)} 🎁<br>${M.t(w.says)}</div>`).join('')}</div>
      <h2>🤝 <small>${window.Meetings.KINDS.length}</small></h2><div class="row">${window.Meetings.KINDS.map((k) => `<div><a href="index.html?fixture=1&all=2&meet=${k.id}${k.night ? '&at=2026-07-20T23:00' : ''}">▶️ <b>${k.id}</b></a><br>${k.who.join(' + ')}${k.more ? ` (+ ${k.more})` : ''}${k.night ? ' 🌙' : ''}${k.sea ? ' 🌊' : ''}</div>`).join('')}</div>
      <h2>🎒 <small>${window.WorldThings.list.length} · <a href="index.html?fixture=1&things=${window.WorldThings.list.map((t) => t.id).join()}#pla">▶️</a></small></h2>
      <div class="row">${window.WorldThings.list.map((t) => `<a class="thing" href="index.html?fixture=1&things=${t.id}#pla">${window.WorldThings.svg(t.id)}<b>${M.t(t.name)}</b><br>${t.id} · ${t.on || 'land'}${t.many > 1 ? ` · ×${t.many}` : ''}</a>`).join('')}</div>
      <h2>🕐</h2>${DAYS.map(([d, icon]) => `<div class="row">${HOURS.map((h) => { const url = `index.html?fixture=1&all=2&at=2026-${d}T${h}`; return `<a class="land" href="${url}"><iframe loading="lazy" src="${url}" tabindex="-1" title="${d} ${h}"></iframe>${icon} ${h}</a>`; }).join('')}</div><br>`).join('')}`;
  };
  box.addEventListener('click', (e) => {
    const place = e.target.closest('[data-landmark]');
    if (place) {
      const d = window.WorldLandmarks.find((x) => x.id === place.dataset.landmark);
      if (d.act) d.act(place.querySelector('svg'), M.calm);
      M.speak(M.spoken(`${M.t(d.name)}. ${M.t(d.says)}`), M.lang);
    }
    const b = e.target.closest('[data-prize]');
    if (b) W.perform(b.dataset.corner, b.dataset.prize, b.firstElementChild, +b.dataset.level);
  });
  M.onLang(draw);
  draw();
})();
