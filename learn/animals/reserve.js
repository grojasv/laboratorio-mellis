// La Reserva de les Mellis (Aprenem: els animals): the island where the missions are, the flow of a mission (explore, then the
// questions under the Mellis rule, then something big), the notebook, and what is kept.
(function () {
  const M = window.Mellis, R = window.Reserve, A = window.ReserveArt, D = window.RESERVE_DATA, L = R.L, $ = R.$;
  // mellis.animals.reserve = { stars: { safari: 3 }, seen: { <question>: times }, won: { <species>: 1 | 2 (golden) } }
  // mellis.animals.old = { won } as it was before the refuge was on the island (`before` in games.js)
  // (mellis.animals.cards and mellis.animals.lessons, from the first version of the unit, are only read)
  const KEY = 'mellis.animals.reserve';
  const state = () => { const s = M.store.get(KEY, null) || {}; return { stars: s.stars || {}, seen: s.seen || {}, won: s.won || {} }; };
  const TEXT = {
    title: L('Els animals', 'Los animales', 'Animals'),
    hello: L('Soc en Ferreret! On anam avui?', '¡Soy Ferreret! ¿Adónde vamos hoy?', 'I\'m Ferreret! Where shall we go today?'),
    full: L('Tothom ha tornat. Quina festa!', '¡Todos han vuelto! ¡Qué fiesta!', 'Everybody is back. Hooray!'),
    win: L('Missió complida!', '¡Misión cumplida!', 'Mission complete!'),
    unknown: L('Aquest encara no ha vengut.', 'Este todavía no ha venido.', 'This one hasn\'t come yet.'),
  };
  const GROUPS = D.WRITTEN.groups, EX = D.EX;
  const ORDER = ['safari', 'beak', 'seed', 'birth', 'care', 'chain'];

  // ---------- the map ----------
  const SPOT = { safari: ['erico', 27, 20], beak: ['puput', 74, 15], seed: ['arbocera', 74, 39], birth: ['careta', 26, 47], care: ['corriol', 73, 65], chain: ['anfos', 27, 80] };
  // where each one lives once it has come, on the island drawn from the mountain to the sea: [x, y, size in %]
  const LIVE = { voltor: [50, 8, 15], xoriguer: [8, 12, 10], ferreret: [48, 22, 9], oreneta: [92, 5, 9], trencapinyons: [46, 33, 8], pi: [8, 41, 12], oliba: [18, 37, 7], ratpenat: [92, 26, 9], alzina: [50, 45, 13], ullastre: [33, 42, 11], ratoli: [46, 47, 6], puput: [12, 45, 9], tortuga: [38, 48, 8], erico: [54, 48, 8], arbocera: [93, 45, 11], sargantana: [48, 53, 9], llagost: [92, 51, 7], calapet: [6, 52, 7],
    flamenc: [52, 62, 9], artemia: [66, 61, 5], virot: [90, 59, 11], dofi: [28, 74, 16], careta: [10, 82, 13], sard: [46, 82, 9], cavallet: [92, 88, 5], anfos: [30, 92, 14], ericomar: [48, 96, 6], posidonia: [12, 98, 11] };
  const DECOR = [['nuvol', 12, 6, 15], ['nuvol', 78, 5, 12], ['bush', 6, 36, 13], ['bush', 58, 36, 12], ['bush', 96, 33, 11], ['stone', 58, 30, 8], ['stone', 6, 63, 11], ['reeds', 84, 57, 7], ['crest', 14, 71, 12], ['crest', 88, 70, 11], ['stone', 84, 99, 15], ['stone', 60, 98, 10]];
  function map() {
    const s = state(), total = Object.keys(D.SPECIES).length, n = Object.keys(s.won).filter((id) => D.SPECIES[id]).length;
    $('map').innerHTML = `<svg class="land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="var(--rock)" d="M0 24 L12 12 L22 20 L38 3 L52 20 L66 9 L80 22 L100 10 V60 H0Z"/><path fill="var(--snow)" d="M34 7 L38 3 L42 8 L39 11Z"/>
      <path fill="var(--far)" d="M0 30 Q20 24 42 31 Q70 38 100 27 V60 H0Z"/><path fill="var(--near)" d="M0 40 Q30 34 60 41 Q82 45 100 39 V62 H0Z"/>
      <path class="torrent" d="M39 12 Q45 22 41 30 Q36 40 45 49 L49 58" fill="none" stroke="var(--pool)" stroke-width="7" vector-effect="non-scaling-stroke"/>
      <path fill="var(--sand)" d="M0 50 Q30 46 58 50 Q80 53 100 49 V72 H0Z"/><path fill="var(--pink)" d="M38 57 Q60 52 82 57 Q80 63 58 63 Q40 63 38 57Z"/>
      <path fill="var(--water)" d="M0 66 Q12 63 25 66 T50 66 T75 66 T100 66 V100 H0Z"/><path fill="var(--deep)" d="M0 80 Q25 76 50 80 T100 80 V100 H0Z"/><path fill="var(--sand)" opacity=".8" d="M0 97 Q40 92 100 96 V100 H0Z"/></svg>
      ${DECOR.map(([id, x, y, w], i) => `<span class="decor${id === 'nuvol' ? ' drift' : ''}" style="left:${x}%;top:${y}%;--w:${w};--d:${-i * 7}s">${A.draw(id)}</span>`).join('')}
      ${Object.entries(LIVE).filter(([id]) => s.won[id]).map(([id, [x, y, w]], i) => `<span class="lives${s.won[id] === 2 ? ' gold' : ''} how-${['voltor', 'xoriguer', 'virot', 'oreneta', 'ratpenat'].includes(id) ? 'fly' : y > 68 && id !== 'posidonia' ? 'swim' : 'breathe'}" data-id="${id}" style="left:${x}%;top:${y}%;--w:${w};--d:${-(i * 0.6) % 4}s"><span class="bob">${A.draw(id)}</span></span>`).join('')}
      ${ORDER.map((id) => { const [pic, x, y] = SPOT[id], st = s.stars[id] || 0; return `<button class="lesson" data-lesson="${id}" style="left:${x}%;top:${y}%"><span class="disc">${A.draw(pic)}<i>${R.lessons[id].icon}</i></span><span class="name">${M.t(R.lessons[id].name)}</span><span class="st" aria-label="${st}/3">${[1, 2, 3].map((k) => `<i class="${k <= st ? '' : 'off'}">⭐</i>`).join('')}</span></button>`; }).join('')}`;
    $('book-count').textContent = `${n}/${total}`;
    $('home-say').textContent = M.t(n === total ? TEXT.full : TEXT.hello);
  }
  $('map').addEventListener('click', (e) => {
    const b = e.target.closest('.lesson'); if (b) { M.sounds.pop(); play(b.dataset.lesson); return; }
    const l = e.target.closest('.lives'); if (l) { R.touch(l.sp = l.sp || { el: l, id: l.dataset.id }); $('home-say').textContent = M.t(D.SPECIES[l.dataset.id].more); M.speak(M.spoken(M.t(D.SPECIES[l.dataset.id].more)), M.lang); }
  });

  // ---------- a mission ----------
  let cur = null, round = null, info = null;
  const seenBy = () => { const s = state(); return (id) => s.seen[id] || 0; };
  // what this round has asked: if the hearts run out, the next one asks none of it
  let asked = new Set();
  const deal = (id) => { const les = R.lessons[id], no = (x) => asked.has(x); return (les.deal || D.DEAL[id])(Math.random, seenBy(), no); };
  R.count = (t) => { $('count').textContent = t; };
  const screen = (name) => { $('unit').hidden = name !== 'unit'; $('play').hidden = name !== 'play'; $('win').hidden = $('example').hidden = $('book').hidden = true; if (M.busy) M.busy(name === 'play'); scrollTo(0, 0); };
  function home() { R.stop(); cur = null; R.clear(); $('field').innerHTML = ''; $('play').classList.remove('lampy', 'moonlit', 'damp'); screen('unit'); map(); }

  async function play(id, from) {
    R.stop(); cur = id;
    const les = R.lessons[id], again = !!state().stars[id];
    screen('play'); R.clear(); R.count(''); $('play').classList.remove('lampy', 'moonlit', 'damp');
    $('play').dataset.lesson = id; $('play').dataset.step = 'explore';
    $('hearts').hidden = true; $('steps').innerHTML = ''; $('example-btn').hidden = true;
    info = { met: new Set(), again };
    asked = new Set();
    let qs = deal(id);
    round = M.round({ heartsEl: $('hearts'), onOut: () => { R.stop(); const qs = deal(id); asked = new Set(); mission(qs); } });
    R.round(round);
    if (from === 'mission') { if (qs[0].chain) info.met.add(qs[0].chain.id); return mission(qs); }
    if (from === 'finale') return finale(id, 3, true);
    await les.explore({ again, questions: qs });
    if (qs[0].chain) info.met.add(qs[0].chain.id);
    return mission(qs);
  }
  async function mission(qs) {
    const id = cur, les = R.lessons[id];
    R.clear(); R.count(''); $('play').dataset.step = 'mission';
    round.start(); $('hearts').hidden = false;
    const dots = (k, res) => { $('steps').innerHTML = qs.map((_, i) => `<i class="${i < k ? res[i] ? 'ok' : 'told' : i === k ? 'now' : ''}"></i>`).join(''); };
    const res = [];
    dots(0, res);
    await les.start(qs[0]);
    for (let k = 0; k < qs.length; k++) {
      const q = qs[k];
      mission.q = q; dots(k, res); asked.add(q.id); if (q.chain) asked.add(q.chain.id);
      $('example-btn').hidden = false;
      const ok = await les.question(q, k, { ...info, first: k === 0 });
      $('example-btn').hidden = true;
      res.push(ok);
      if (id === 'first') continue;
      const s = state(); s.seen[q.id] = (s.seen[q.id] || 0) + 1;
      if (q.chain) s.seen[q.chain.id] = (s.seen[q.chain.id] || 0) + 1;
      M.store.set(KEY, s);
    }
    dots(qs.length, res); mission.q = null;
    await finale(id, round.stars());
  }
  async function finale(id, stars, demo) {
    const les = R.lessons[id];
    const got = [...new Set(les.wins())].filter((x) => D.SPECIES[x]);
    // kept before anything is acted out: closing the phone in the middle of the party loses nothing
    if (!demo) {
      if (id !== 'first') {
        const s = state(); if (!M.store.get('mellis.animals.old', null)) M.store.set('mellis.animals.old', { won: { ...s.won } });
        s.stars[id] = Math.max(s.stars[id] || 0, stars);
        got.forEach((x) => { s.won[x] = Math.max(s.won[x] || 0, stars === 3 ? 2 : 1); });
        M.store.set(KEY, s);
      }
      M.world.win('animals', stars);
    }
    $('play').dataset.step = 'finale'; $('hearts').hidden = true; $('steps').innerHTML = '';
    await les.finale();
    result = { stars, got };
    M.hush(); M.sounds.win();
    $('win').hidden = false; winText(); M.world.gift($('gift'), 'animals');
    $('win-stars').innerHTML = M.starsHTML(stars);
    M.confetti();
    M.speak(M.spoken(M.t(TEXT.win)), M.lang);
  }
  let result = null;
  const winText = () => {
    if (!result) return;
    $('win-text').textContent = M.t(TEXT.win);
    if (cur === 'first') { $('prize').innerHTML = R.lessons.first.family(); return; }   // the photo is hers
    $('prize-text').textContent = M.t(result.stars === 3 ? D.WRITTEN.gold : D.WRITTEN.came);
    $('prize').innerHTML = result.got.map((id, i) => `<span class="new${result.stars === 3 ? ' gold' : ''}" style="--i:${i}">${A.draw(id)}</span>`).join('');
  };
  $('again').onclick = () => { M.sounds.pop(); play(cur); };
  $('other').onclick = () => { M.sounds.pop(); home(); };
  $('back').onclick = () => { M.sounds.pop(); home(); };
  $('again-say').onclick = () => R.again();

  // ---------- a solved example, when she asks ----------
  $('example-btn').onclick = () => {
    const q = mission.q; if (!q) return;
    M.sounds.pop();
    const kind = q.kind === 'sick' && cur === 'seed' ? 'plantsick' : q.kind, x = EX[kind];
    exShow(x);
    M.speak(M.spoken(M.t(x.ask)), M.lang, { onend: () => { if (!$('example').hidden && ex === x) { $('example').classList.add('done'); M.speak(M.spoken(M.t(x.why)), M.lang); } } });
    setTimeout(() => $('example').classList.add('done'), 2600);
  };
  let ex = null;
  const exShow = (x) => {
    ex = x; $('example').classList.remove('done');
    $('ex-ask').textContent = M.t(x.ask); $('ex-why').textContent = M.t(x.why);
    $('ex-opts').innerHTML = x.o.map(([pic, label], i) => `<span class="ex-o${i === x.ok || x.ok < 0 ? ' yes' : ''}">${A.has(pic) ? A.draw(pic) : `<b>${pic}</b>`}${label ? `<small>${M.t(label)}</small>` : ''}${x.ok < 0 ? `<em>${i + 1}</em>` : i === x.ok ? '<em>✅</em>' : ''}</span>`).join('');
    $('example').hidden = false;
  };
  $('ex-ok').onclick = () => { M.sounds.pop(); M.hush(); ex = null; $('example').hidden = true; };

  // ---------- the notebook ----------
  let page = null;
  function book() {
    const s = state();
    $('book-title').textContent = M.t(D.WRITTEN.book);
    const old = Object.keys(M.store.get('mellis.animals.cards', {}) || {}).map((id) => (window.ANIMALS || []).find((a) => a.id === id)).filter(Boolean);
    $('species').innerHTML = Object.entries(GROUPS).map(([g, name]) => `<h3>${M.t(name)}</h3><div class="grid">${Object.values(D.SPECIES).filter((x) => x.group === g).map((x) => `<button class="card${s.won[x.id] ? s.won[x.id] === 2 ? ' gold' : '' : ' no'}${page === x.id ? ' on' : ''}" data-id="${x.id}" aria-label="${s.won[x.id] ? M.t(x.name) : '?'}">${A.draw(x.id)}</button>`).join('')}</div>`).join('') +
      (old.length ? `<h3>${M.t(D.WRITTEN.old)}</h3><div class="oldies">${old.map((a) => `<span>${a.svg || a.e}</span>`).join('')}</div>` : '');
    const x = page && D.SPECIES[page];
    $('page').hidden = !x;
    if (x) $('page').innerHTML = s.won[page] ? `<span class="live" id="live"><span class="bob">${A.draw(page)}</span></span><div><b>${M.t(x.name)}</b><p>${M.t(D.KNOW[x.know])} ${M.t(x.more)}</p></div>` : `<span class="shade">${A.draw(page)}</span><p>${M.t(TEXT.unknown)}</p>`;
  }
  $('species').onclick = (e) => {
    const c = e.target.closest('.card'); if (!c) return;
    page = c.dataset.id; M.sounds.flip(); book(); $('book').scrollTo({ top: 0, behavior: M.calm ? 'auto' : 'smooth' });
    const x = D.SPECIES[page];
    if ($('live')) R.touch({ el: $('live'), id: page });
    M.speak(M.spoken(M.t(state().won[page] ? x.is : TEXT.unknown)), M.lang, { onend: () => { if (page === x.id && !$('book').hidden && state().won[page]) M.speak(M.spoken(M.t(x.more)), M.lang); } });
  };
  $('book-btn').onclick = () => { M.sounds.pop(); page = null; book(); $('book').hidden = false; $('book').scrollTop = 0; };
  $('book-ok').onclick = () => { M.sounds.pop(); page = null; M.hush(); $('book').hidden = true; };

  function text() {
    $('title').textContent = M.t(TEXT.title);
    document.title = `${M.t(TEXT.title)} · Laboratorio Mellis`;
    if (!cur) map();
    R.redraw(); winText();
    if (!$('book').hidden) book();
    if (ex) exShow(ex);
  }
  // the host is the keeper of the reserve, with his hat
  const HOST = A.draw('ferreret').replace('</g></svg>', '<path d="M56 16 Q74 4 94 16 Q76 20 56 16Z M64 13 Q64 0 76 0 Q88 0 87 13 Q76 16 64 13Z" fill="#c98f4b"/><path d="M64 10 Q76 14 87 10" fill="none" stroke="#3f9a55" stroke-width="4"/></g></svg>').replace('viewBox="0 0 100 76"', 'viewBox="0 -4 100 80"');
  ['host', 'host-home', 'host-win'].forEach((id) => { $(id).innerHTML = HOST; });
  M.mountControls($('controls'));
  M.onLang(text);
  M.world.shadow($('for-prize'), 'animals');
  home(); text();

  // Every finished line the unit says from its cards (reserve-data.js), for the recordings
  window.MELLIS_LINES = () => {
    const out = new Set(), walk = (v) => { if (!v || typeof v !== 'object') return; if (typeof v.ca === 'string') { if (!quiet.has(v)) out.add(M.t(v) + (names.has(v) ? '.' : '')); return; } Object.values(v).forEach(walk); };
    // shown on a button, never said (the name of a species is: it is the first sentence of what it is)
    const quiet = new Set([D.FATE, D.WAYS, D.WHO, D.DO, D.WRITTEN, D.WRITTEN.groups].flatMap((x) => Object.values(x)).concat(Object.values(D.SPECIES).map((x) => x.name)));
    const names = new Set([D.MEALS, D.NEEDS].flatMap((x) => Object.values(x)).concat([D.FEET, D.PARTS].flatMap((x) => Object.values(x).map((y) => y.name))));   // said as R.name says them
    walk({ ...D, DEAL: null, IF: Object.values(D.IF).map((x) => Object.values(x)), KNOW: null, WRITTEN: null });
    return [...out];
  };
  // test hook: __reserve.play('chain', 'mission' | 'finale'), .q() the question on screen, .state()
  window.__reserve = { play, home, q: () => mission.q, get cur() { return cur; }, state: () => ({ kept: state(), ...(cur ? R.lessons[cur].state() : {}) }), lessons: R.lessons, round: () => round, say: () => M.t(R.line() || { ca: '', es: '', en: '' }) };
  const want = new Map((location.search || '').slice(1).split('&').map((x) => x.split('=')));
  // the first round teaches: straight into the wood, and it touches nothing she has saved but her first prize
  if (want.get('go') === '1') { document.body.classList.add('first-visit'); play('first'); }
  else if (R.lessons[want.get('m')]) play(want.get('m'), want.get('at') || undefined);
})();
