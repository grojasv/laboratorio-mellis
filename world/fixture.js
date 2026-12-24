// A test corner, for the tests and for looking at the island before a game joins: world/index.html?fixture=1
// Never in the catalogue nor in PRECACHE. With ?fixture=1 everything is kept in this tab (sessionStorage), never in the girls' prizes.
//   #fixture (12 prizes, its own scene) and #fixture36 (36 prizes, the scene every corner gets for free) are its corners
//   &corner=clock   the options below act on a real corner instead (it must have joined, or have its file: &corner=clock&n=12)
//   &levels=3210    the levels of the first prizes, in order (the rest are shadows) · &all=2 every prize at that level
//   &gift=3         a parcel is waiting, won with that many stars (&gift=1,2,3: three parcels) · &from=1 it was already at that level
//   &levels=11111&gift=1  the corner grows at 6 prizes; eleven ones and &gift=1, the party at 12
//   &open=all        the wonders that are open (or &open=wheel,balloon)
//   &guests=2       golden visitors from the other test corner · &keep=1 leaves what this tab already had
//   &play=fixture   the pretend game: the shadow she plays for, and 1, 2 or 3 stars to win
// From the console: Fixture.set({ corner, levels, all, gift, from, guests }) does the same and draws again; Fixture.win(3) plays a round.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const O = 'stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', O3 = O.replace('4"', '3"');
  // A pompom creature: colour, ears, and what it carries. Drawn at level 1; at 2 it shows what it can do; the engine gilds level 3.
  const EARS = {
    cat: (c) => `<path d="M24 40 L20 12 L42 26 z M76 40 L80 12 L58 26 z" fill="${c}" ${O}/>`,
    bun: (c) => `<path d="M34 32 Q20 -8 36 -6 Q48 -2 44 28 z M66 32 Q80 -8 64 -6 Q52 -2 56 28 z" fill="${c}" ${O}/>`,
    bear: (c) => `<circle cx="24" cy="26" r="12" fill="${c}" ${O}/><circle cx="76" cy="26" r="12" fill="${c}" ${O}/>`,
    horn: (c, d) => `<path d="M50 24 L42 -8 L62 18 z" fill="${d}" ${O}/><path d="M26 34 q-14 -8 -14 -20 q14 2 20 12 z M74 34 q14 -8 14 -20 q-14 2 -20 12 z" fill="${c}" ${O}/>`,
    leaf: (c, d) => `<path d="M50 24 Q44 6 28 4 Q32 20 50 24 Q56 4 74 6 Q68 22 50 24 z" fill="${d}" ${O}/>`,
    ant: (c, d) => `<path d="M40 24 Q36 8 26 4 M60 24 Q64 8 74 4" fill="none" ${O}/><circle cx="25" cy="3" r="6" fill="${d}" ${O}/><circle cx="75" cy="3" r="6" fill="${d}" ${O}/>`,
  };
  const ART = {
    none: '', drum: `<path d="M34 78 h32 v14 h-32 z" fill="#e5383b" ${O}/><ellipse cx="50" cy="78" rx="16" ry="5" fill="#fff" ${O}/>`,
    bow: `<path d="M50 80 l-16 -8 v16 z M50 80 l16 -8 v16 z" fill="#ff6fb5" ${O}/>`, scarf: `<path d="M20 74 q30 16 60 0 l2 9 q-32 16 -64 0 z M64 84 l4 14 h10 l-4 -18 z" fill="#3a86ff" ${O}/>`,
    star: '<path d="M50 74 l4 8 9 1 -7 6 2 9 -8 -4 -8 4 2 -9 -7 -6 9 -1 z" fill="#ffd23f" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/>',
  };
  const pompom = (c, d, ears, art) => (level) => `<svg viewBox="-4 -14 108 118" xmlns="http://www.w3.org/2000/svg">
    ${EARS[ears](c, d)}<path d="M50 20 C80 20 92 42 92 64 C92 90 74 98 50 98 C26 98 8 90 8 64 C8 42 20 20 50 20 z" fill="${c}" ${O}/>
    <ellipse cx="50" cy="76" rx="24" ry="17" fill="#fff" opacity=".55"/>
    <g class="eyes"><circle cx="34" cy="52" r="8" fill="#fff" ${O3}/><circle cx="66" cy="52" r="8" fill="#fff" ${O3}/><circle cx="35" cy="53" r="4" fill="#3a3a5c"/><circle cx="67" cy="53" r="4" fill="#3a3a5c"/></g>
    <circle cx="22" cy="64" r="5" fill="#ff6fb5" opacity=".6"/><circle cx="78" cy="64" r="5" fill="#ff6fb5" opacity=".6"/>
    <path d="${level > 1 ? 'M40 62 q10 16 20 0 z' : 'M42 63 q8 7 16 0'}" fill="${level > 1 ? '#e5383b' : 'none'}" ${O3}/>${level > 1 ? ART[art] : ''}</svg>`;
  const KIND = [['#7bdff2', '#ff9f1c', 'cat', 'bow'], ['#ff9f1c', '#2ec4b6', 'bear', 'drum'], ['#ff8cc6', '#ffd23f', 'bun', 'scarf'], ['#8bd450', '#ff6fb5', 'leaf', 'star'], ['#bd91f3', '#ffd23f', 'horn', 'bow'], ['#ffe066', '#e5383b', 'ant', 'scarf'],
    ['#ff7b7b', '#8bd450', 'bear', 'star'], ['#5b9df5', '#ff8cc6', 'horn', 'drum'], ['#f7b2d9', '#9b5de5', 'cat', 'scarf'], ['#56d1b3', '#ff9f1c', 'ant', 'bow'], ['#d6a06a', '#5cc46a', 'leaf', 'drum'], ['#c4c9e8', '#ff6fb5', 'bun', 'star']];
  const NAMES = [L('En Blauet', 'Azulito', 'Bluey'), L('En Tam-tam', 'Tam-tam', 'Tom-tom'), L("N'Orelletes", 'Orejitas', 'Floppy'), L('En Brot', 'Brote', 'Sprout'), L('Na Banyeta', 'Cuernita', 'Horny-corn'), L('Na Llimona', 'Limón', 'Lemon'),
    L('Na Cirera', 'Cereza', 'Cherry'), L('En Tro', 'Trueno', 'Thunder'), L('Na Núvol', 'Nube', 'Cloudy'), L('Na Menta', 'Menta', 'Minty'), L('En Castany', 'Castaño', 'Chestnut'), L('Na Lluna', 'Luna', 'Moony')];
  const kinds = (n) => Array.from({ length: n }, (_, i) => {
    const [c, d, e, a] = KIND[(i + Math.floor(i / 12) * 5) % 12], c2 = KIND[(i * 5 + Math.floor(i / 12)) % 12][0];
    return { id: `pom${i + 1}`, name: i < 12 ? NAMES[i] : L(`${NAMES[i % 12].ca} ${Math.floor(i / 12) + 1}`, `${NAMES[i % 12].es} ${Math.floor(i / 12) + 1}`, `${NAMES[i % 12].en} ${Math.floor(i / 12) + 1}`), draw: pompom(i < 12 ? c : c2, d, e, a) };
  });

  // Its landmark: a fountain that fills with pompoms as she wins them
  const fountain = ({ have, total }) => `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg"><path d="M78 60 h14 v56 h-14 z" fill="#e8eefc" ${O}/><path d="M85 40 q-30 -26 -40 22 M85 40 q30 -26 40 22 M85 40 V22" fill="none" stroke="#7bdff2" stroke-width="8" stroke-linecap="round"/><path d="M44 62 h82 q-6 20 -41 20 q-35 0 -41 -20 z" fill="#c9d6ff" ${O}/>
    ${Array.from({ length: Math.round(have / total * 7) }, (_, i) => `<circle cx="${26 + i * 20}" cy="${104 - (i % 2) * 8}" r="13" fill="${KIND[i][0]}" ${O}/><circle cx="${22 + i * 20}" cy="${102 - (i % 2) * 8}" r="2.4" fill="#3a3a5c"/><circle cx="${31 + i * 20}" cy="${102 - (i % 2) * 8}" r="2.4" fill="#3a3a5c"/>`).join('')}
    <path d="M10 108 h150 q-4 34 -75 34 q-71 0 -75 -34 z" fill="#8da2e8" ${O}/></svg>`;
  const add = (id, shelf, color, name, n, more) => {
    window.MELLIS_GAMES.push({ id, shelf, plot: id === 'fixture' ? 1 : 8, color, icon: '🧶', path: `world/index.html?fixture=1&keep=1&play=${id}`, corner: n, name, tagline: name });
    W.add({ id, name, prizes: kinds(n), landmark: fountain, ...more });
  };
  // 12 prizes with a scene of their own: the fountain in the middle makes everybody dance
  add('fixture', 'maths', '#2ec4b6', L('La font dels pompons', 'La fuente de los pompones', 'The pompom fountain'), 12, {
    ground: ['#8fdc7c', '#2f7450'], spots: { up: [[31, 83], [69, 83], [50, 43]], side: [[31, 83], [69, 83], [50, 43]] },
    mount(stage, api) {
      const spot = [[13, 29], [38, 25], [62, 25], [87, 29], [13, 53], [87, 53], [13, 76], [87, 76], [13, 99], [38, 98], [62, 98], [87, 99]];
      stage.innerHTML = `<style>.fx-hill{position:absolute;inset:11% -12% -10%;border-radius:50% 50% 0 0/12% 12% 0 0;background:linear-gradient(var(--grass),var(--grass2));border-top:4px solid var(--ink)}.fx-f{position:absolute;left:50%;top:69%;width:min(44%,32dvh);transform:translate(-50%,-100%);padding:0;background:none;line-height:0;z-index:1}.fx-f svg{width:100%;overflow:visible}.fx-p{position:absolute;width:min(24%,18dvh);transform:translate(-50%,-100%)}</style><div class="fx-hill"></div><button class="fx-f" data-toy="splash" aria-label="splash">${fountain({ have: 0, total: 12 })}</button>`;
      const els = {};
      Object.keys(api.levels).forEach((id, i) => { const el = (els[id] = api.prize(id)); el.classList.add('fx-p'); el.style.left = `${spot[i][0]}%`; el.style.top = `${spot[i][1]}%`; el.style.zIndex = spot[i][1]; stage.appendChild(el); });
      const mine = () => Object.keys(els).filter((id) => api.levels[id] && !api.away.includes(id)).map((id) => els[id]);
      stage.querySelector('.fx-f').addEventListener('click', (e) => { api.make('splash', e.currentTarget.firstElementChild); mine().concat([...stage.querySelectorAll('.w-guest')]).forEach((el, i) => api.after(200 + i * 90, () => api.make('dance', el.firstElementChild))); });
      return { arrive: (id) => api.paint(els[id]), destroy() {} };
    },
  });
  add('fixture36', 'world', '#9b5de5', L('El prat dels pompons', 'El prado de los pompones', 'The pompom meadow'), 36, { sky: ['#ffe3f1', '#35245f'],
    words: { next: [L('Feis un pompon i vendrà!', '¡Haced un pompón y vendrá!', 'Make a pompom and it will come!')], play: L('A fer-ne un!', '¡A hacer uno!', "Let's make one!"), steps: ['▶️', '🧶', '🎁'] } });

  // ---------- Put it in any state ----------
  function set(o) {
    const id = o.corner || 'fixture', d = W.def(id), s = W.state(), ids = d.prizes.map((p) => p.id);
    const c = (s.c[id] = { p: {}, t: null, w: [], s: (s.c[id] || {}).s || {} });
    ids.forEach((p, i) => { const l = o.all ? +o.all : +String(o.levels || '')[i]; if (l >= 1 && l <= 3) c.p[p] = l; });
    s.v = s.v.filter((v) => v.c !== id && v.to !== id);
    const other = id === 'fixture36' ? 'fixture' : 'fixture36';
    if (+o.guests) {
      const from = (s.c[other] = s.c[other] || { p: {}, t: null, w: [], s: {} });
      W.def(other).prizes.slice(4, 4 + Math.min(3, +o.guests)).forEach((p) => { from.p[p.id] = 3; s.v.push({ c: other, p: p.id, to: id }); });
    }
    if (o.gift) String(o.gift).split(',').forEach((n, i) => {
      const from = +o.from || 0, p = ids.filter((x) => (c.p[x] || 0) === from)[i] || ids[i];
      c.p[p] = Math.max(+n, from); c.w.push({ p, l: c.p[p], f: from });
    });
    if (o.open) s.o = o.open === 'all' ? window.WorldWonders.map((w) => w.id) : String(o.open).split(',');
    // things: in her bag · due: that many still to choose · placed: that many standing all over the land (it finds each one free ground)
    // · before: they were put on the land of before (world/land/moved.js brings them over)
    if (o.things || o.placed || o.due) {
      const h = (s.h = { ...W.rules.hand(null), ...(o.before ? {} : { m: W.rules.LAND }) }), k = o.before ? 1 : 1.4, list = window.WorldThings.list;
      h.d = +o.due || 0;
      String(o.things || '').split(',').filter((t) => window.WorldThings.get(t)).forEach((t) => W.rules.give(h, t));
      for (let i = 0; i < Math.min(2000, +o.placed || 0); i++) { const r = 44 * Math.sqrt((i + 0.5) / +o.placed), a = i * 2.39996; W.rules.put(h, W.rules.give(h, list[i % list.length].id), [k * r * Math.cos(a), 1.3 * k * r * Math.sin(a)], i % 2); }
    }
    W.save(s);
  }
  const q = new URLSearchParams(location.search), opts = Object.fromEntries(q);
  let ready = null;
  if (opts.corner && !W.def(opts.corner)) { // a real corner whose game has not joined yet: only for looking at it
    const g = [...window.MELLIS_GAMES, ...window.MELLIS_LEARN].find((x) => x.id === opts.corner);
    if (g) { g.corner = g.corner || +opts.n || 12; ready = W.load(g.id).then(() => { if (!opts.keep) set(opts); }); }
  } else if (!opts.keep) set({ levels: '3213', ...opts });
  window.Fixture = { ready, set(o) { set(o); M.island.show(); }, win(n, id) { const r = W.win(id || 'fixture', n); M.island.show(); return r; } };

  // &meet=choir: two prizes in that meeting (land/meetings.js), again and again
  if (opts.meet) {
    const again = () => {
      const T = M.island && M.island.land && M.island.land.test, k = T && T.full && window.Meetings.KINDS.find((x) => x.id === opts.meet); setTimeout(again, k ? k.s * 1000 + 1500 : 400); if (!k) return;
      const two = T.live.filter((t) => t.prize && t.a && !t.sea && !t.meet && !t.car && !t.hidden).slice(0, k.more ? 3 : 2); if (two.length < 2) return;
      two.forEach((t, i) => { const w = k.who[i] || k.more; if (/^\w/.test(w)) t.traits = [w.split('|')[0]]; if (k.sea) [t.x, t.z, t.sea] = [i * 3, 66, true]; });
      T.at = [(two[0].x + two[1].x) / 2, (two[0].z + two[1].z) / 2 - 1, 20]; T.stay(); T.crowd().meet.start(k.id, two[0], two[1]);
    };
    again();
  }

  // ---------- The pretend game: what a real one does with M.world ----------
  if (opts.play) {
    const box = document.createElement('div'), id = opts.play;
    box.id = 'fake';
    box.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:16px;background:var(--cream);text-align:center';
    document.body.appendChild(box);
    box.innerHTML = '<div id="fake-shadow"></div><div>' + [1, 2, 3].map((n) => `<button class="big-btn" data-n="${n}" style="display:inline-grid;width:auto;padding:0 12px;margin:4px;font-size:1.5rem;background:var(--yellow)">${'⭐'.repeat(n)}</button>`).join('') + '</div><div id="fake-gift"></div>';
    W.shadow(box.querySelector('#fake-shadow'), id);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]');
      if (b) { const r = W.win(id, +b.dataset.n); W.gift(box.querySelector('#fake-gift'), id); box.dataset.got = JSON.stringify(r); W.shadow(box.querySelector('#fake-shadow'), id); }
      const a = e.target.closest('a'); // in this same tab, on the test corner
      if (a) { e.preventDefault(); location.href = `${W.BASE}world/index.html?fixture=1&keep=1#${id}`; }
    });
  }
})();
