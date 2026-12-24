// The corner every game can use as it is (no mount): the prizes stand in rows, and she puts them where she likes. Brought by world.js
// when a corner has no scene of its own. Never small: when they do not fit at a good size (NICE), there are more meadows side by side,
// with arrows, dots and a swipe.
(() => {
  const M = window.Mellis, W = M.world, NICE = 78;
  window.WorldYard = function yard(r, stage, api, { wake }) {
    const def = r.def, ids = def.prizes.map((p) => p.id), n = ids.length, spots = api.get('spots', {});
    stage.innerHTML = `<div class="yard">${def.scene ? def.scene() : '<div class="yard-hills"></div>'}<div class="yard-in"></div><div class="yard-nav" hidden><button data-turn="-1" aria-label="⬅️">◀</button><span></span><button data-turn="1" aria-label="➡️">▶</button></div></div>`;
    const box = stage.firstElementChild, line = box.querySelector('.yard-in'), nav = box.querySelector('.yard-nav'), els = {};
    let pages = 1, per = n, page = 0, grid = null;
    const pageOf = (id) => Math.floor(ids.indexOf(id) / per);
    function turn(to, now) {
      page = Math.max(0, Math.min(pages - 1, to));
      line.style.transition = now || M.calm ? 'none' : '';
      line.style.transform = `translateX(${-100 * page}%)`;
      nav.querySelector('span').innerHTML = Array.from({ length: pages }, (_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
      nav.querySelectorAll('button').forEach((b) => { b.disabled = b.dataset.turn < 0 ? !page : page === pages - 1; });
    }
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight, focus = Math.min(n - 1, page * per);
      if (!w || !h) return;
      const best = (count, room2) => {
        let b = { cell: 0 };
        for (let cols = 1; cols <= count; cols++) { const rows = Math.ceil(count / cols), cell = Math.min(118, w / cols, room2 / (rows * 0.94 + 0.12)); if (cell > b.cell) b = { cell, cols, rows }; }
        return b;
      };
      const guests = api.guests.length ? Math.min(96, w * 0.2, innerHeight * 0.17) : 0; // visitors stand in a row of their own, behind everybody
      let top;
      for (pages = 1; ; pages++) {
        per = Math.ceil(n / pages); top = (pages > 1 ? 58 : Math.max(44, h * 0.1)) + guests;
        grid = best(per, h - top);
        if (grid.cell >= NICE || per <= 4) break;
      }
      const { cell, cols } = grid, line2 = (top - 4) / h * 100;
      r.spots = [[18, line2], [82, line2], [50, line2]];
      ids.forEach((id, i) => {
        const p = Math.floor(i / per), k = i % per, here = Math.min(per, n - p * per), rows = Math.ceil(here / cols), row = Math.floor(k / cols);
        const inRow = Math.min(cols, here - row * cols), step = w / inRow;
        const own = Array.isArray(spots[id]) && spots[id].every((x) => x >= 0 && x <= 100) ? spots[id] : null;
        const x = own ? own[0] : ((k % cols + 0.5) * step + (row % 2 ? 0.12 : -0.12) * Math.max(0, step - cell)) / w * 100;
        const y = own ? own[1] : (top + (h - top) * (row + 1) / rows) / h * 100 - 1;
        els[id].style.cssText = `left:${p * 100 + x}%;top:${y}%;width:${cell * 0.92}px;z-index:${Math.round(y)}`;
      });
      nav.hidden = pages < 2;
      turn(pages > 1 ? Math.floor(focus / per) : 0, true);
    }
    ids.forEach((id) => { els[id] = api.prize(id); els[id].classList.add('yard-p'); line.appendChild(els[id]); });
    layout();
    const next = api.target();
    if (next) turn(pageOf(next.id), true);
    const ro = window.ResizeObserver && new ResizeObserver(layout);
    if (ro) ro.observe(stage);
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { M.sounds.flip(); turn(page + Number(b.dataset.turn)); } });
    // One finger: a prize she has is dragged, anywhere else it is a swipe to the next meadow; a short press is a tap
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.yard-nav')) return;
      const el = e.target.closest('.yard-p'), id = el && el.dataset.prize, mine = el && api.levels[id] && !api.away.includes(id);
      const sx = e.clientX, sy = e.clientY, base = mine ? pageOf(id) * 100 : 0, x0 = mine ? parseFloat(el.style.left) - base : 0, y0 = mine ? parseFloat(el.style.top) : 0;
      let far = false, x = x0, y = y0, dx = 0;
      const mv = (ev) => {
        dx = ev.clientX - sx;
        if (!far && Math.hypot(dx, ev.clientY - sy) < 9) return;
        if (!far) { far = true; if (el) el.dataset.moved = '1'; if (mine) { el.classList.add('held'); wake(el); } }
        if (!mine) return;
        x = Math.max(8, Math.min(92, x0 + dx / stage.clientWidth * 100)); y = Math.max(20, Math.min(100, y0 + (ev.clientY - sy) / stage.clientHeight * 100));
        el.style.left = `${base + x}%`; el.style.top = `${y}%`; el.style.zIndex = Math.round(y);
      };
      const end = () => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
        if (!far) return;
        if (el) setTimeout(() => { delete el.dataset.moved; }, 60);
        if (!mine) { if (pages > 1 && Math.abs(dx) > 40) { M.sounds.flip(); turn(page + (dx < 0 ? 1 : -1)); } return; }
        el.classList.remove('held');
        spots[id] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
        api.set('spots', spots);
        W.note(180, 0, 0.14, 'sine', 0.2, 90);
        W.make('hop', el.firstElementChild);
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    });
    return { arrive(id) { turn(pageOf(id), true); return api.paint(els[id]); }, layout, destroy() { if (ro) ro.disconnect(); } };
  };
})();
