// El bosc de la Nou, «Davall les fulles» and «Portes que sonen»: the board of pairs. Leaves, stones, molehills and doors, and
// somebody alive under each. No hearts (the Memory exception of the Mellis rule): stars come from memory slips only.
// As a team they open one card each, and the fox takes a step for every slip: when she arrives she hides a pair again.
(function () {
  window.NouModes = window.NouModes || {};
  window.NouModes.pairs = (G) => {
    const { M, D, A, S, L, $ } = G;
    const board = $('board'), show = $('show');

    // ---------- Words ----------
    const HOURS = {
      ca: ['dotze', 'una', 'dues', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze'],
      es: ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'],
      en: ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
    };
    const caArt = (h) => (h === 1 ? 'la una' : 'les ' + HOURS.ca[h]);
    const caDe = (h) => (h === 1 || h === 11 ? "d'" : 'de ') + HOURS.ca[h];
    const esArt = (h) => (h === 1 ? 'la una' : 'las ' + HOURS.es[h]);
    const TIME = {
      ca: [(h) => `${caArt(h)} en punt`, (h, n) => `un quart ${caDe(n)}`, (h, n) => `dos quarts ${caDe(n)}`, (h, n) => `tres quarts ${caDe(n)}`],
      es: [(h) => `${esArt(h)} en punto`, (h) => `${esArt(h)} y cuarto`, (h) => `${esArt(h)} y media`, (h, n) => `${esArt(n)} menos cuarto`],
      en: [(h) => `${HOURS.en[h]} o'clock`, (h) => `quarter past ${HOURS.en[h]}`, (h) => `half past ${HOURS.en[h]}`, (h, n) => `quarter to ${HOURS.en[n]}`],
    };
    const timeWords = (h, m) => TIME[M.lang][m / 15](h, h % 12 + 1);
    function priceText(cents) {
      const e = Math.floor(cents / 100), c = cents % 100;
      if (!e) return `${c} c`;
      if (!c) return `${e} €`;
      return M.lang === 'en' ? `€${e}.${String(c).padStart(2, '0')}` : `${e},${String(c).padStart(2, '0')} €`;
    }
    const MONEY = { 10: ['c10', '10c'], 20: ['c20', '20c'], 50: ['c50', '50c'], 100: ['e1', '1€'], 200: ['e2', '2€'], 500: ['note n5', '5€'], 1000: ['note n10', '10€'], 2000: ['note n20', '20€'] };
    const coins = (c) => `<span class="coins">${D.coinsOf(c).map((v, i) => `<i class="coin ${MONEY[v][0]}" style="--i:${i}">${MONEY[v][1]}</i>`).join('')}</span>`;
    const TEXT = {
      twice: L('el doble de', 'el doble de', 'double'), half: L('la meitat de', 'la mitad de', 'half of'),
      team: L('Una carta cada una. Alerta amb la guineu!', 'Una carta cada una. ¡Cuidado con el zorro!', 'One card each. Watch out for the fox!'),
      doors: L('Una porta cada una!', '¡Una puerta cada una!', 'One door each!'),
      sounds: L('Escolta i troba els sons iguals!', '¡Escucha y encuentra los sonidos iguales!', 'Listen and find the matching sounds!'),
      mute: L('Activa el so per sentir les portes!', '¡Pon el sonido para oír las puertas!', 'Turn the sound on to hear the doors!'),
      foxTook: L("La guineu ha pres una parella i l'ha tornada a amagar!", '¡El zorro ha cogido una pareja y la ha vuelto a esconder!', 'The fox took a pair and hid it again!'),
      foxNone: L('La guineu ha vengut i no ha trobat res!', '¡Ha venido el zorro y no ha encontrado nada!', 'The fox came and found nothing!'),
      match: [L('Ara me’n record!', '¡Ahora me acuerdo!', 'Now I remember!'), L('Quina memòria!', '¡Qué memoria!', 'What a memory!'), L('Cap al rebost!', '¡A la despensa!', 'Off to the pantry!'), L('Nyam, nyam!', '¡Ñam, ñam!', 'Yum, yum!')],
      miss: [L('Hmm… no era aquí.', 'Mmm… aquí no era.', 'Hmm… not here.'), L('Ui, m’he despistat!', '¡Uy, me he despistado!', 'Oops, I forgot!'), L('On era, on era…?', '¿Dónde era, dónde era…?', 'Where was it…?')],
    };

    // ---------- The size of a word: measured, so the longest one always fits ----------
    const ruler = document.createElement('canvas').getContext('2d');
    const wide = (t) => { ruler.font = '700 100px Fredoka, sans-serif'; return ruler.measureText(t).width / 100; };
    const fit = (text, w, most) => `font-size:${Math.min(most, w / Math.max(...text.split(' ').map(wide))).toFixed(1)}px`;
    const fitLine = (text, w, most) => `font-size:${Math.min(most, w / wide(text)).toFixed(1)}px`;
    const rhymed = (f) => `${f.w.slice(0, f.w.length - f.end.length)}<b>${f.end}</b>`;

    // What a card shows, on a sign cw px wide
    function faceHTML(f, cw) {
      const w = cw - 13, k = cw < 80 ? .88 : 1, badge = f.badge ? `<span class="badge">${f.badge}</span>` : '';
      const line = (t, most, cls = 'txt') => `<span class="${cls}" style="${fitLine(t, w, cw * most)}">${t}</span>`;
      const lines = (t, most) => `<span class="phrase" style="${fit(t, w, cw * most)}">${t}</span>`;
      if (f.t === 'pic') return badge + `<span class="pic">${f.v}</span>`;
      if (f.t === 'num') return badge + line(f.v, 0.42);
      if (f.t === 'word' || f.t === 'english') return badge + line(f.v, 0.3);
      if (f.t === 'rhyme') return badge + `<span class="pic small">${f.e}</span><span class="txt rhyme" style="${fitLine(f.w, w, cw * .24)}">${rhymed(f)}</span>`;
      if (f.t === 'twice' || f.t === 'half') return badge + `<span class="small-text" style="${fit(M.t(TEXT[f.t]), w, cw * .19 * k)}">${M.t(TEXT[f.t])}</span>` + line(String(f.v), 0.42 * k);
      if (f.t === 'clock') return badge + A.clock(f.h, f.m);
      if (f.t === 'time') return badge + lines(timeWords(f.h, f.m), 0.2 * k);
      if (f.t === 'price') return badge + line(priceText(f.c), 0.34);
      if (f.t === 'coins') return badge + coins(f.c);
      if (f.t === 'home') {                                       // on the smallest cards a long name is only said when it is found
        const name = M.t(D.homeOf(f.id).name);
        return badge + A.home(f.id) + (w / wide(name) < 11 ? '' : `<span class="under" style="${fitLine(name, w, cw * .19)}">${name}</span>`);
      }
      if (f.t === 'place') return badge + A.place(f.id);
      if (f.t === 'name') return badge + lines(M.t(D.placeOf(f.id).name), 0.23);
      return '<span class="waves"><i></i><i></i><i></i><i></i><i></i></span>';              // a noise: nothing to see
    }
    // What a found pair is at the feast, iced on a cookie
    function tokenHTML({ a, b, deck }) {
      if (deck === 'opposites') return `<span class="duo">${a.e}${b.e}</span>`;
      if (deck === 'rhymes') return `<span class="duo">${a.e}${b.e}</span>`;
      if (a.t === 'noise') return D.NOISES[a.id];
      if (a.t === 'place') return A.place(a.id);
      if (a.t === 'clock') return A.clock(a.h, a.m);
      if (b.t === 'price') return `<span class="t-num long">${priceText(b.c)}</span>`;
      if (deck === 'friends') return `<span class="t-num">${+a.v + +b.v}</span>`;
      if (b.t === 'num') return `<span class="t-num">${b.v}</span>`;
      return a.v;
    }

    // ---------- What the two of a pair do together ----------
    const GROUP = 210;                                             // ms from one group of a table to the next (memory.css, .group)
    const nuts = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="nut ${cls || ''}" style="--i:${i}">🌰</i>`).join('');
    const heap = (n, cls) => `<span class="heap ${cls || ''}">${n > 20 || (n === 20 && !cls) ? `${Array.from({ length: Math.floor(n / 10) }, (_, i) => `<i class="ten" style="--i:${i}">10</i>`).join('')}${nuts(n % 10)}` : nuts(n)}</span>`;
    const sum = (text) => `<span class="eq">${text}</span>`;
    function showHTML({ a, b, deck }) {
      if (deck === 'classic') return `<span class="hug"><i>${a.v}</i><b>❤️</b><i>${b.v}</i></span>`;
      if (deck === 'opposites') return `<span class="acts"><span class="act l"><i>${a.e}</i>${a.v}</span><span class="act r"><i>${b.e}</i>${b.v}</span></span>`;
      if (deck === 'rhymes') return `<span class="acts sing"><span class="act l"><i>${a.e}</i><span>${rhymed(a)}</span></span><span class="act r"><i>${b.e}</i><span>${rhymed(b)}</span></span></span>`;
      if (deck === 'homes') return `<span class="come-home"><span class="house">${A.home(b.id)}</span><i>${a.v}</i></span>${sum(M.t(D.homeOf(b.id).name))}`;
      if (deck === 'mallorca') return `<span class="wow">${A.place(a.id)}</span>${sum(M.t(D.placeOf(a.id).name))}`;
      if (deck === 'english') return `<span class="wow emoji">${a.v}</span>${sum(b.v)}`;
      if (deck === 'clock') return `<span class="strike">${A.clock(a.h, a.m)}</span>${sum(timeWords(a.h, a.m))}`;
      if (deck === 'money') return `${coins(a.c)}${sum(priceText(b.c))}`;
      if (deck === 'sounds') return `<span class="wow emoji">${D.NOISES[a.id]}</span>`;
      if (deck === 'friends') { const x = +a.v, y = +b.v, big = x + y === 100; return `<span class="row">${big ? heap(x, 'x tens') : heap(x, 'x')}${big ? heap(y, 'y tens') : heap(y, 'y')}</span>${sum(`${x} + ${y} = ${x + y}`)}`; }
      if (deck === 'doubles') { const v = a.t === 'twice' ? a.v : a.v / 2; return `<span class="row mirror">${heap(v, 'x')}${heap(v, 'y')}</span>${sum(a.t === 'twice' ? `${v} + ${v} = ${v * 2}` : `${v * 2} = ${v} + ${v}`)}`; }
      if (deck === 'tables') {                                    // the table comes in groups of 2, 5 or 10, each with what there is so far
        const [x, y] = a.v.split(' × ').map(Number), group = (k) => `<span class="group" style="--k:${k}">${nuts(x)}<b>${x * (k + 1)}</b></span>`;
        return `<span class="groups by${x}" style="--of:${y}">${Array.from({ length: y }, (_, k) => group(k)).join('')}</span>${sum(`${a.v} = ${b.v}`)}`;
      }
      const [x, y] = a.v.split(/ [+−] /).map(Number), minus = a.v.includes('−');                 // sums and take-aways
      return `<span class="ten-frame">${minus ? nuts(x - y, 'x') + nuts(y, 'gone') : nuts(x, 'x') + nuts(y, 'y')}</span>${sum(`${a.v} = ${b.v}`)}`;
    }
    function showSound({ a, b, deck }) {
      if (deck === 'english') M.speak(b.v, 'en');
      else if (deck === 'rhymes') M.speak(D.rhymeLine(a.w, b.w), lang);
      else if (deck === 'clock') M.sounds.cuckoo();
      else if (deck === 'money') M.sounds.clink();
      else if (deck === 'tables') { const [, y] = a.v.split(' × ').map(Number); for (let k = 0; k < y; k++) G.later(k * GROUP + 80, () => S.count(k)); } else if (deck === 'sounds') S.play(a.id);
    }

    // ---------- The board ----------
    let deck = 'classic', lang = 'ca', pairs = [], cards = [], open = [], seen = new Set(), found = [], locked = false, slips = 0, turn = 0, visits = 0, cw = 90, since = 0, tuneIn = 0;
    const steps = () => D.foxSteps(pairs.length);
    const cellOf = (i) => board.children[i];

    function start(id) {
      deck = id;
      lang = M.lang;
      pairs = id === 'sounds' ? D.dealNoises(4 + G.grow('sounds')) : D.deal(id, G.opts.size, lang);
      cards = D.mixed(pairs.flatMap((p, i) => [{ pair: i, face: p.a }, { pair: i, face: p.b }]));
      // lids and dwellers go by the place, never by the pair: they say nothing about what is under
      const lids = D.mixed(cards.map((_, i) => (id === 'sounds' ? 'door' : A.LIDS[i % A.LIDS.length]))), who = D.mixed(cards.map((_, i) => A.FRIENDS.filter((f) => f !== 'fox')[i % 7]));
      cards.forEach((c, i) => Object.assign(c, { lid: lids[i], kind: Math.floor(Math.random() * 12), who: who[i], grow: Math.floor(Math.random() * 5) }));
      open = []; seen = new Set(); found = []; locked = false; slips = 0; turn = 0; visits = 0;
      M.music.play(id === 'sounds' ? null : 'autumn');
      G.stage('board', { count: pairs.length, basket: '🌰' });
      board.innerHTML = cards.map((c, i) => `
        <button class="card" data-i="${i}" data-lid="${c.lid}" aria-label="card" style="--n:${i}">
          <span class="hole"></span>
          <span class="lid">${A.lid(c.lid, c.kind)}</span>
          <span class="pop"><span class="who">${A.peek(c.who)}</span><span class="sign"></span></span>
          <span class="grow">${A.grow(c.grow)}<i class="lamp">${A.lamp()}</i></span>
        </button>`).join('');
      drawFox();
      layout();
      if (G.first) {
        board.firstElementChild.classList.add('first-touch');
        const task = D.deckOf(id).task;
        G.say(task);
        // Let the cards land and the voice catalogue arrive before asking for the clip.
        G.later(450, () => { if (board.querySelector('.first-touch')) M.speak(M.t(task), M.lang); });
      } else G.say(id === 'sounds' ? (M.isMuted() ? TEXT.mute : TEXT.sounds) : D.deckOf(id).task, true);
      if (G.team) G.later(3600, () => { if (!found.length && open.length < 2) G.say(id === 'sounds' ? TEXT.doors : TEXT.team, true); });
      turns();
    }
    const turns = () => G.turns(turn);

    // The number of columns that gives the biggest cards on this screen
    function layout() {
      const n = cards.length;
      if (!n || board.hidden) return;
      const gap = n > 12 ? 7 : 10, top = board.getBoundingClientRect().top + scrollY;
      const fox = $('fox-row');
      if (!fox.hidden) fox.style.setProperty('--way', fox.clientWidth - 46 + 'px');
      const W = Math.min(innerWidth - 20, 900), H = innerHeight - top - 12, ratio = 1.1;
      let best = { w: 0, cols: 4, full: true };
      for (let cols = 2; cols <= n; cols++) {
        const full = n % cols === 0, rows = Math.ceil(n / cols), w = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) / ratio);
        if (!full && n - cols * (rows - 1) < cols - 2) continue;    // a last row nearly as long as the others, or full
        if (w > best.w * (full || !best.full ? 1 : 1.08)) best = { w, cols, full };
      }
      cw = Math.floor(Math.min(best.w, 170));
      // what is left over goes between them, so the wood fills the screen
      const rows = Math.ceil(n / best.cols), over = (room, k, size) => Math.floor(Math.min(size * .4, Math.max(gap, (room - k * size) / (k - 1))));
      const gx = over(W, best.cols, cw), gy = over(H, rows, Math.floor(cw * ratio));
      board.classList.toggle('tight', cw < 80);
      board.style.width = best.cols * cw + (best.cols - 1) * gx + 1 + 'px';
      board.style.setProperty('--gx', gx + 'px');
      board.style.setProperty('--gy', gy + 'px');
      board.style.setProperty('--cw', cw + 'px');
      board.style.setProperty('--ch', Math.floor(cw * ratio) + 'px');
      faces();
    }
    function faces() { cards.forEach((c, i) => { const s = cellOf(i) && cellOf(i).querySelector('.sign'); if (s) s.innerHTML = faceHTML(c.face, cw); }); }

    // Where the beetle may walk: the free strips over each row of cards, and under the last one
    G.Scene.beetleRows(() => {
      if (board.hidden || !cards.length) return [];
      const at = [...board.children].map((c) => c.getBoundingClientRect()), tops = [...new Set(at.map((c) => Math.round(c.top)))];
      return tops.slice(1).map((t, i) => (t + Math.max(...at.filter((c) => Math.round(c.top) === tops[i]).map((c) => c.bottom))) / 2);
    });

    board.addEventListener('click', (e) => {
      const el = e.target.closest('.card');
      if (!el || locked || el.classList.contains('open') || el.classList.contains('found')) return;
      if (deck === 'sounds' && M.isMuted()) { G.say(TEXT.mute); G.nudge(document.querySelector('#controls .mute')); return; }
      const i = +el.dataset.i, f = cards[i].face;
      board.firstElementChild.classList.remove('first-touch');
      el.classList.add('open');
      S.rustle(cards[i].lid);
      if (f.t === 'english') M.speak(f.v, 'en');                  // English words are always read in English
      if (f.t === 'noise') { M.hush(); since = Date.now(); tuneIn = S.play(f.id); }
      open.push(i);
      // one card each; who turns the 2nd one begins the next pair, so each of them looks first and finds as often as the other
      if (open.length < 2) { if (G.team) { turn = 1 - turn; turns(); } return; }
      locked = true;
      const wait = f.t === 'noise' ? Math.max(500, tuneIn) : 550;   // the second noise is heard to the end
      if (cards[open[0]].pair === cards[open[1]].pair) G.later(wait, match); else miss(wait);
    });

    function match() {
      const [a, b] = open, p = pairs[cards[a].pair], els = [cellOf(a), cellOf(b)];
      found.push({ pair: p, at: [a, b] });
      M.sounds.match();
      G.say(D.pick(deck === 'sounds' ? TEXT.match.slice(0, 2) : TEXT.match)); // a noise is not to eat
      open = [];
      els.forEach((x) => { x.classList.add('found'); x.classList.remove('open'); });
      show.innerHTML = `<span class="show-box d-${p.deck}">${showHTML(p)}</span>`;
      show.setAttribute('aria-label', M.t(TEXT.match[1]));
      show.hidden = false;
      showSound(p);
      const born = Date.now();
      let done = false;
      const close = () => {
        if (done) return;
        done = true;
        show.onclick = null;
        M.fly(show, $('count'), { html: `<span class="token">${A.cookie()}<span>${tokenHTML(p)}</span></span>`, scale: 0.4, ms: 460, lift: 20 });
        show.hidden = true;
        G.count(found.length);
        locked = false;
        turns();
        if (found.length === pairs.length) { locked = true; G.later(650, finish); }
      };
      show.onclick = () => { if (Date.now() - born > 450) close(); };
      G.later(p.deck === 'sounds' ? 1500 : p.deck === 'tables' ? Math.max(2100, p.a.v.split(' × ')[1] * GROUP + 1100) : 2100, close);
    }
    function miss(wait) {
      const [a, b] = open, els = [cellOf(a), cellOf(b)];
      // A slip only when she could have known: she had seen the 2nd card, or the partner of the 1st
      const partner = cards.findIndex((c, k) => k !== a && c.pair === cards[a].pair);
      const slip = seen.has(b) || seen.has(partner);
      if (slip) slips++;
      seen.add(a); seen.add(b);
      G.later(wait, () => { els.forEach((x) => x.classList.add('shake')); M.sounds.miss(); G.say(D.pick(TEXT.miss)); G.oops(); });
      G.later(wait + 950, () => {
        els.forEach((x) => x.classList.remove('open', 'shake'));
        open = [];
        if (slip && G.team && visits < 2) { drawFox(); if (slips % steps() === 0) { foxComes(); return; } }
        locked = false;
        turns();
      });
    }

    // ---------- The fox (only as a team: always the two of them against her) ----------
    function drawFox() {
      const row = $('fox-row');
      row.hidden = !G.team || deck === 'sounds';
      if (row.hidden) return;
      const at = visits >= 2 ? 0 : slips % steps();
      if (!row.children.length || row.dataset.steps !== String(steps())) {
        row.dataset.steps = steps();
        row.innerHTML = `<span class="fox-way">${'<i></i>'.repeat(steps() + 1)}</span><span class="fox">${A.friend('fox')}</span><span class="fox-goal">${A.basket()}</span>`;
      }
      row.classList.toggle('asleep', visits >= 2);
      row.style.setProperty('--at', at / steps());
    }
    function foxComes() {
      const row = $('fox-row'), took = found.length ? found[found.length - 1] : null;
      visits++;
      row.style.setProperty('--at', 1);
      row.classList.add('here');
      M.sounds.oops();
      G.say(took ? TEXT.foxTook : TEXT.foxNone, true);
      G.later(1100, () => {
        if (!took) return;
        found.pop();
        G.count(found.length);
        took.at.forEach((i) => { seen.delete(i); cellOf(i).classList.remove('found'); G.replay(cellOf(i), 'buried'); S.rustle(cards[i].lid); });
      });
      G.later(2300, () => { row.classList.remove('here'); drawFox(); locked = false; turns(); });
    }

    function finish() {
      const stars = D.boardStars(slips, pairs.length);
      if (deck === 'sounds') G.grew('sounds', stars, 2);
      G.finish({ stars, mode: deck, tokens: found.map((f) => tokenHTML(f.pair)), guests: G.team && deck !== 'sounds' ? ['fox'] : [], again: () => start(deck) });
    }

    addEventListener('mellis-mute', () => { if (!board.hidden && deck === 'sounds') { if (M.isMuted()) S.stop(); G.say(M.isMuted() ? TEXT.mute : TEXT.sounds); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cards.length) faces(); });
    return {
      start, layout, faceHTML, showHTML, tokenHTML, text: () => { faces(); turns(); },
      stop: () => { show.hidden = true; show.onclick = null; $('fox-row').hidden = true; S.stop(); },
      state: () => ({ cards: cards.map((c) => ({ pairId: c.pair, face: c.face, lid: c.lid, who: c.who })), found: found.length, slips, deck, turn, open: open.slice(), locked, stars: D.boardStars(slips, Math.max(1, pairs.length)), visits, heard: since }),
    };
  };
})();
