// The island's workshop: every corner, prize, trick and wonder side by side, and the land at every hour and season (docs/WORLD.md).
(async () => {
  if (!/[?&]fixture=1/.test(location.search)) { location.replace('workshop.html?fixture=1'); return; }   // nothing here touches real prizes
  const M = window.Mellis, W = M.world, box = document.getElementById('all'), games = [...window.MELLIS_GAMES, ...window.MELLIS_LEARN];
  M.mountControls(document.getElementById('controls'));
  const defs = (await Promise.all(games.filter((g) => g.corner).map((g) => W.load(g.id).catch((e) => { console.error(e); return null; })))).filter(Boolean);
  const HOURS = ['08:00', '13:00', '19:00', '23:00'], DAYS = [['12-24', '🎄'], ['02-10', '🌸'], ['04-20', '🌷'], ['07-20', '🏖️'], ['10-20', '🍂']];
  const draw = () => {
    const names = (d) => `${M.t(d.name)} <small>${d.id} · ${d.prizes.length}</small>`;
    box.innerHTML = `${defs.map((d) => {
      const total = d.prizes.length;
      return `<h2>${names(d)} <small>· <a href="index.html?fixture=1&corner=${d.id}&levels=32121#${d.id}">▶️</a></small></h2>
        <div class="row grown">${[0, 1, 6, 12, total].filter((n, i, l) => n <= total && l.indexOf(n) === i).map((have) => `<div>${d.landmark ? d.landmark({ have, total, gold: have === total ? total : 0 }) : '–'}${have}/${total}</div>`).join('')}</div><br>
        <div class="row">${d.prizes.map((p) => `<div class="prize"><div>${[0, 1, 2, 3].map((l) => `<button data-corner="${d.id}" data-prize="${p.id}" data-level="${l}" aria-label="${p.id} ${l}">${W.pic(d.id, p.id, l)}</button>`).join('')}</div><b>${M.t(p.name)}</b><br>${p.id} · ${typeof p.trick === 'function' ? 'ƒ' : p.trick} · ${W.traits(d.id, p.id).join(', ')}</div>`).join('')}</div>`;
    }).join('')}
      <h2>🏗️</h2><div class="row">${window.WorldWonders.map((w, i) => `<div><b>${M.t(w.name)}</b><br>${w.id} · ${(i + 1) * (i + 4)} 🎁<br>${M.t(w.says)}</div>`).join('')}</div>
      <h2>🕐</h2>${DAYS.map(([d, icon]) => `<div class="row">${HOURS.map((h) => { const url = `index.html?fixture=1&all=2&at=2026-${d}T${h}`; return `<a class="land" href="${url}"><iframe loading="lazy" src="${url}" tabindex="-1" title="${d} ${h}"></iframe>${icon} ${h}</a>`; }).join('')}</div><br>`).join('')}`;
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-prize]');
    if (b) W.perform(b.dataset.corner, b.dataset.prize, b.firstElementChild, +b.dataset.level);
  });
  M.onLang(draw);
  draw();
})();
