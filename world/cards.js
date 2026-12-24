// The prizes of a corner (📒), one of them seen close, and where it can go visiting (🧳). It comes with the first corner (extras in
// world.js): nothing here is needed to see the island, its list of games or a corner. Its words are world.js's (T), recorded from there.
//   WorldCards(C) → { openTray, openCard, openTrip }   C: what world.js lends it; C.room and C.where are always the ones of now
window.WorldCards = (C) => {
  const M = window.Mellis, W = M.world, $ = (id) => document.getElementById(id), tray = $('tray'), pcard = $('pcard');
  const { T, esc, say, words, others, landmark, refresh, bringHome, guestsIn, go, shut, closeCard } = C;
  function openTray() {
    if (!C.room || C.room.busy) return;
    const ids = C.room.def.prizes.map((p) => p.id), t = W.target(C.room.id);
    const r = { have: Object.values(C.room.levels).filter(Boolean).length };
    tray.innerHTML = `<div class="tray-box"><div class="tray-head"><h2>${esc(M.t(C.room.def.name))}</h2><b>${r.have}/${ids.length}</b><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button></div>
      <div class="tray-grid">${ids.map((id) => { const lv = C.room.levels[id]; return `<button class="tile l${lv}${t && t.id === id ? ' next' : ''}" data-tile="${id}" aria-label="${lv ? esc(M.t(W.prize(C.room.id, id).name)) : '?'}">${W.pic(C.room.id, id, lv)}<span class="mini">${[1, 2, 3].map((i) => `<i class="${i <= lv ? 'on' : ''}">⭐</i>`).join('')}</span>${t && t.id === id ? '<b class="aim">🙋‍♀️</b>' : ''}${W.visiting(C.room.id, id) ? '<b class="aim">🧳</b>' : ''}</button>`; }).join('')}</div></div>`;
    tray.hidden = false;
    M.sounds.flip();
    const next = tray.querySelector('.tile.next');
    if (next && ids.length > 16) next.scrollIntoView({ block: 'center' });
  }
  function openCard(id) {
    if (!C.room) return;
    const p = W.prize(C.room.id, id), lv = C.room.levels[id], away = W.visiting(C.room.id, id), t = W.target(C.room.id);
    const can = lv === 3 && (away || others().length);
    pcard.dataset.prize = id;
    pcard.innerHTML = `<div class="pc-box l${lv}"><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button>
      <button class="pc-pic" id="pc-pic" aria-label="${lv ? esc(M.t(p.name)) : '?'}">${W.pic(C.room.id, id, lv)}</button>
      <h2>${lv ? esc(M.t(p.name)) : '? ? ?'}</h2>
      <p class="pc-stars">${[1, 2, 3].map((i) => `<span class="${i <= lv ? 'on' : ''}">⭐</span>`).join('')}</p>
      <p class="pc-line">${M.t((words(C.room.def).next || [])[lv] || T.next[lv === 3 && !others().length ? 4 : lv])}</p>
      ${lv < 3 ? `<button class="pc-go" id="pc-want">${t && t.id === id ? '▶️' : '🙋‍♀️'} <span>${M.t(t && t.id === id ? words(C.room.def).play || T.play : T.want)}</span></button>` : ''}
      ${can ? `<button class="pc-go trip" id="pc-trip">${away ? '🏠' : '🧳'} <span>${M.t(away ? T.home : T.go)}</span></button>` : ''}</div>`;
    pcard.hidden = false;
    if (lv) { M.sounds.pop(); W.perform(C.room.id, id, pcard.querySelector('.pc-pic .w-pic'), lv); } else { W.note(300, 0, 0.3, 'sine', 0.14, 220); W.note(420, 0.25, 0.3, 'sine', 0.12); }
  }
  pcard.addEventListener('click', (e) => {
    const id = pcard.dataset.prize, dest = e.target.closest('.dest');
    if (dest) { travel(id, dest.dataset.to); return; }
    if (e.target.closest('#pc-pic')) { if (C.room.levels[id]) W.perform(C.room.id, id, pcard.querySelector('.pc-pic .w-pic'), C.room.levels[id]); return; }
    if (e.target.closest('#pc-want')) {
      const t = W.target(C.room.id);
      if (t && t.id === id) { C.room.api.go(); return; }
      W.choose(C.room.id, id);
      shut(); refresh();
      M.sounds.match();
      W.make('hop', $('play'));       // ▶️ now carries the shadow she wants
      return;
    }
    if (e.target.closest('#pc-trip')) { if (W.visiting(C.room.id, id)) { shut(); bringHome(C.room.id, id); } else openTrip(id); return; }
    if (!e.target.closest('.pc-box') || e.target.closest('.x')) closeCard();
  });
  // Where to? The other corners, as they look on the map. One tap and she goes along.
  function openTrip(id) {
    const list = others();
    pcard.dataset.prize = id;
    pcard.innerHTML = `<div class="pc-box trip-box"><button class="x" aria-label="${esc(M.t({ ca: 'Tanca', es: 'Cierra', en: 'Close' }))}">✕</button>
      <div class="trip-head"><span>${W.pic(C.room.id, id, 3)}</span><h2>🧳 ${M.t(T.whom)}</h2></div>
      <div class="dests">${list.map((g) => `<button class="dest" data-to="${g.id}" style="--c:${g.color}"><span class="n-art"><em>${g.icon}</em></span><b>${esc(M.t(g.name))}</b></button>`).join('')}</div></div>`;
    pcard.hidden = false;
    say(T.whom);
    list.forEach((g) => W.load(g.id).then((d) => {
      const el = pcard.querySelector(`[data-to="${g.id}"]`);
      if (el) { el.querySelector('.n-art').innerHTML = landmark(g.id); el.querySelector('b').textContent = M.t(d.name); }
    }).catch(() => {}));
  }
  function travel(id, to) {
    const from = C.room.id;
    W.visit(from, id, to);
    go(to);
    let there = false;
    const wait = setInterval(() => { // the card closes first, and the corner may still be loading its file
      if (C.where.id !== to) { if (there) clearInterval(wait); return; }
      there = true;
      if (!C.room) return;
      clearInterval(wait);
      C.room.arriving = { corner: from, id };
      guestsIn(C.room);
    }, 60);
  }
  return { openTray, openCard, openTrip };
};
