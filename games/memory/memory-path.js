// El bosc de la Nou, «El camí que canta»: a firefly crosses the river stone by stone, and the stones sing a song she knows, a note
// each. She walks Nou back over the same ones; each time the river grows and the song is one note longer.
// A kind Mellis rule: 3 hearts, and a wrong stone breaks one (splash!). But a path is not a question to work out: after a miss she
// sees it again before she tries again, because looking again is what it practises, and walking by guesswork never pays (the walk
// starts over and hearts are the stars). The 2nd miss on the same river lights each stone in turn. 0 hearts = another path and song.
(function () {
  window.NouModes = window.NouModes || {};
  window.NouModes.path = (G) => {
    const { M, D, A, S, L, $ } = G;
    const el = $('path');
    const TEXT = {
      watch: L('Mira i escolta el camí!', '¡Mira y escucha el camino!', 'Watch and listen to the path!'),
      go: L('Ara tu!', '¡Ahora tú!', 'Your turn!'),
      each: L('Una pedra cada una!', '¡Una piedra cada una!', 'One stone each!'),
      splash: L('Xof! Mira el camí una altra vegada.', '¡Chof! Mira el camino otra vez.', 'Splash! Watch the path again.'),
      light: L('Segueix la llum!', '¡Sigue la luz!', 'Follow the light!'),
      more: L('El riu ha crescut! Una pedra més.', '¡El río ha crecido! Una piedra más.', 'The river has grown! One more stone.'),
      there: [L('Mira què hi havia enterrat!', '¡Mira qué había enterrado!', 'Look what was buried here!'), L('Ara me’n record!', '¡Ahora me acuerdo!', 'Now I remember!')],
      song: L('Quina cançó més bonica!', '¡Qué canción más bonita!', 'What a lovely song!'),
      again: L('Mira-ho una altra vegada', 'Míralo otra vez', 'Watch it again'),
    };
    const TREASURE = ['🌰', '🍓', '🫐', '🍄', '🍯', '🍎', '🥜', '🍇', '🍒', '🍐', '🥕', '🧀'];
    const COLORS = ['#aab3cc', '#b9b2a8', '#d9c29c', '#d8a9a4', '#a3bfc4', '#b4a7cf'], kind = (r, c) => (r * 4 + c * 2 + (r >> 1)) % 6;
    let walk = null, at = 0, step = 0, phase = 'show', lit = false, tokens = [], shows = 0, buried = [];
    const size = () => walk.sizes[at];
    const round = M.round({ heartsEl: $('hearts'), onOut: () => start() });

    function start() {
      walk = D.newWalk(G.grow('path')); at = 0; tokens = []; buried = D.mixed(TREASURE);
      M.music.play(null);                                          // the river is where the song is
      G.stage('path', { count: walk.sizes.length, basket: '🧺', hearts: true });
      round.start();
      river(true);
    }
    // A river of size() rows: Nou on this bank, what she buried on the other
    function river(first) {
      step = 0; lit = false; shows = 0;
      el.innerHTML = `<div class="water"><i></i><i></i><i></i>${last() ? NIGHT : ''}</div><div class="river-life" id="river-life">${lilies(size())}<span class="fish">${A.fish()}</span><b class="ring"></b></div><div class="bank near-bank"></div><div class="bank far-bank"></div>
        <div class="buried" id="buried"><span class="dig">${A.lid('mound', at)}</span><span class="found-it">${buried[at]}</span></div>
        ${Array.from({ length: size() }, (_, r) => D.range(0, D.LANES - 1).map((c) => `<button class="stone" data-r="${r}" data-c="${c}" aria-label="${r + 1}, ${c + 1}" style="--stone:${COLORS[kind(r, c)]};--k:${(r * 3 + c * 5) % 7};--turn:${((r * 5 + c * 3) % 5 - 2) * 3}deg;--big:${[1.06, 0.86, 0.97, 1.02, 0.82][(r * 3 + c * 2) % 5]}">${A.stone(kind(r, c))}</button>`).join('')).join('')}
        <div class="walker" id="walker"><span>${A.nou()}</span></div><div id="trail"></div><i class="firefly" id="firefly"></i>
        <button class="round-btn look-again" id="look-again" aria-label="${M.t(TEXT.again)}">👀</button>`;
      $('look-again').onclick = () => { if (phase === 'walk' && step === 0) sing(); };
      layout();
      phase = 'wait';
      G.say(first ? TEXT.watch : TEXT.more, true);
      G.turns(-1);
      if (!first) family();
      G.later(first ? 1500 : 1900, () => sing());
      G.later(6000, leap);
    }
    // The river is alive between the stones: water lilies, a fish that jumps, and a family of ducks between two rivers.
    // None of it touches a stone or can be tapped, and the fish keeps still while the firefly sings.
    const lilies = (n) => Array.from({ length: Math.min(5, n + 1) }, (_, i) => `<span class="lily" data-i="${i}">${A.lily(i)}</span>`).join('');
    // The last crossing is at night: the moon and the stars are in the water
    const NIGHT = `<b class="moon"><u></u><u></u><u></u></b>${Array.from({ length: 16 }, (_, i) => `<s style="left:${(i * 37 + 5) % 97}%;top:${(i * 23 + 6) % 94}%;--i:${i}"></s>`).join('')}`;
    let gaps = [], leaps = 0, leaping = 0;
    function leap() {
      const f = el.querySelector('.fish');
      clearTimeout(leaping);
      leaping = G.later(5000 + Math.random() * 4000, leap);
      if (M.calm || document.hidden || phase !== 'walk' || !gaps.length) return;
      const [x, y] = gaps[leaps++ % gaps.length], ring = el.querySelector('.ring'), to = leaps % 2 ? 1 : -1, face = to > 0 ? ' scaleX(-1)' : '';
      const at = (dx, dy, deg) => `translate(${x + dx * to}px, ${y + dy}px)${face} rotate(${deg}deg)`;
      f.animate([{ transform: at(-16, 8, 50), opacity: 0 }, { transform: at(-12, -12, 40), opacity: 1, offset: 0.2 }, { transform: at(0, -36, 0), opacity: 1, offset: 0.5 }, { transform: at(12, -12, -40), opacity: 1, offset: 0.8 }, { transform: at(16, 8, -50), opacity: 0 }], { duration: 900, easing: 'linear' });
      ring.style.left = x + 'px'; ring.style.top = y + 6 + 'px';
      G.replay(ring, 'on');
      S.plop();
    }
    function family() {
      if (M.calm) return;
      const d = document.createElement('span'), [, y] = place.ducks;
      d.className = 'ducks'; d.innerHTML = A.ducks();
      $('river-life').append(d);
      d.animate([{ transform: `translate(-140px, ${y}px)` }, { transform: `translate(${el.clientWidth + 20}px, ${y}px)` }], { duration: 2900, easing: 'linear' }).onfinish = () => d.remove();
    }
    const whose = () => (at + step) % 2;                           // as a team: a stone each, and each river begins with the other one
    const last = () => at + 1 === walk.sizes.length;
    const stoneAt = (r) => el.querySelector(`.stone[data-r="${r}"][data-c="${walk.path[r]}"]`);
    const place = {};
    function layout() {
      if (el.hidden || !walk) return;
      const W = el.clientWidth, H = el.clientHeight, side = W > H * 1.25, n = size();
      el.classList.toggle('sideways', side);
      el.classList.toggle('last', last());
      const long = side ? W : H, wide = side ? H : W, near = side ? 84 : 78, far = side ? 78 : 66;
      // every other row lies a third of a step to the side, as stones do in a river (each is still nearest its own lane)
      const pitch = (long - near - far) / n, room = (s) => Math.min(130, (wide - 18 - s) * 3 / 7);
      let s = Math.min(pitch * 1.02, 112);
      while (s > room(s) * 0.88) s--;
      const lane = room(s), cross = (c, r) => wide / 2 + (c - 1 + (r % 2 ? 1 : -1) / 6) * lane + (((r * 7 + c * 5) % 5) - 2) * Math.min(3, (lane - s) / 8);
      const xy = (along, over) => (side ? [along, over] : [over, H - along]);
      el.style.setProperty('--s', s.toFixed(1) + 'px');
      el.style.setProperty('--near', near + 'px'); el.style.setProperty('--far', far + 'px');
      el.querySelectorAll('.stone').forEach((b) => { const [x, y] = xy(near + pitch * (+b.dataset.r + .5), cross(+b.dataset.c, +b.dataset.r)); b.style.left = x + 'px'; b.style.top = y + 'px'; place[b.dataset.r + b.dataset.c] = [x, y]; });
      // upright she starts beside what she says
      place.home = side ? xy(near * .48, wide / 2) : [48, H - near * .44]; place.goal = xy(long - far * .5, wide / 2);
      // between two lanes, away from every stone; and at the edges of the water
      gaps = D.range(0, n - 2).flatMap((r) => [0, 1].map((c) => { const a = place[`${r}${c}`], b = place[`${r + 1}${c + 1}`]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }));
      place.ducks = side ? [0, wide / 2 + lane / 2 - 17] : [0, far - 14];
      el.querySelectorAll('.lily').forEach((b) => {
        const i = +b.dataset.i, over = i % 2 ? wide - 12 : 12, [x, y] = xy(near + pitch * (i + (i % 2 ? 1 : 0.06)) * Math.max(1, n / 5.5), over);
        b.style.left = x + 'px'; b.style.top = y + 'px';
      });
      $('buried').style.left = place.goal[0] + 'px'; $('buried').style.top = place.goal[1] + 'px';
      stand();
    }
    const spot = () => (step === 0 ? place.home : step > size() ? place.goal : place[`${step - 1}${walk.path[step - 1]}`]);
    function move(node, [x, y]) { node.style.transform = `translate(${x}px, ${y}px)`; }
    function stand() { const w = $('walker'); if (w) move(w, spot()); }

    // The light the firefly leaves behind stays a moment: only the last two or three steps, so the way still has to be remembered
    function glow([x1, y1], [x2, y2]) {
      const t = document.createElement('i'), len = Math.hypot(x2 - x1, y2 - y1);
      t.style.cssText = `left:${x1}px;top:${y1}px;width:${len.toFixed(1)}px;rotate:${Math.atan2(y2 - y1, x2 - x1).toFixed(3)}rad`;
      $('trail').append(t);
      G.later(1500, () => t.remove());
    }
    // The firefly goes over the path and each stone lights up and sings
    function sing() {
      phase = 'show';
      G.turns(-1);
      shows++;
      const n = size(), f = $('firefly'), beat = M.calm ? 700 : 560;
      el.classList.remove('walking');
      $('look-again').disabled = true;
      move(f, place.home);
      $('trail').innerHTML = '';
      f.classList.add('on');
      let from = place.home;
      const fly = (to) => { move(f, to); glow(from, to); from = to; };
      for (let r = 0; r < n; r++) {
        G.later(250 + r * beat, () => fly(place[`${r}${walk.path[r]}`]));
        G.later(250 + r * beat + 230, () => { G.replay(stoneAt(r), 'lit'); S.note(walk.song[r]); });
      }
      G.later(250 + n * beat + 150, () => fly(place.goal));
      G.later(250 + n * beat + 650, () => { f.classList.remove('on'); $('look-again').disabled = false; ready(); });
    }
    function ready() {
      phase = 'walk';
      el.classList.add('walking');
      G.say(lit ? TEXT.light : G.team && at === 0 && shows === 1 ? TEXT.each : TEXT.go, at === 0 && shows === 1);
      G.turns(whose());
      hint();
    }
    // Only after the 2nd miss on this river: the next stone is lit
    function hint() { el.querySelectorAll('.stone.guide').forEach((s) => s.classList.remove('guide')); if (lit && step < size()) stoneAt(step).classList.add('guide'); }

    el.addEventListener('click', (e) => {
      const b = e.target.closest('.stone');
      if (!b || phase !== 'walk') return;
      const r = +b.dataset.r, c = +b.dataset.c;
      if (r !== step) { if (r > step) G.replay(b, 'far'); return; }     // too far to jump: it costs nothing
      if (c === walk.path[r]) hop(b); else splash(b, r);
    });
    function jump(to, done) {
      const w = $('walker');
      move(w, to);
      G.replay(w.firstElementChild, 'jump');
      G.later(M.calm ? 60 : 260, done);
    }
    function hop(b) {
      phase = 'jump';
      step++;
      jump(spot(), () => {
        G.replay(b, 'lit'); b.classList.add('done');
        S.note(walk.song[step - 1]);
        if (step < size()) G.turns(whose()); else G.turns(-1);
        if (step === size()) G.later(330, arrive); else { phase = 'walk'; hint(); }
      });
    }
    async function splash(b, r) {
      phase = 'splash';
      $('look-again').disabled = true;
      jump(place[`${r}${b.dataset.c}`], () => { b.classList.add('sunk'); $('walker').classList.add('wet'); S.note('C', { sour: true }); });
      const { reveal } = await G.mine(new Promise((ok) => G.later(420, () => ok(round.wrong('river' + at)))));
      lit = lit || reveal;
      step = 0;
      $('walker').classList.remove('wet');
      b.classList.remove('sunk');
      el.querySelectorAll('.stone.done').forEach((s) => s.classList.remove('done'));
      stand();
      G.turns(-1);
      G.say(TEXT.splash, true);
      G.later(1500, sing);
    }
    function arrive() {
      phase = 'there';
      step++;
      jump(place.goal, () => {
        M.sounds.match();
        $('buried').classList.add('open');
        tokens.push(buried[at]);
        const end = last();
        G.say(end ? TEXT.song : D.pick(TEXT.there));
        G.count(at + 1);
        // the whole song at once: every stone of the path dances to it
        if (end) walk.song.slice(0, size()).forEach((n, r) => G.later(700 + r * 210, () => { G.replay(stoneAt(r), 'lit'); S.note(n); }));
        G.later(end ? 1300 + size() * 210 : 1500, () => { at++; if (at < walk.sizes.length) river(false); else done(); });
      });
    }
    function done() {
      const stars = round.stars(), far = walk.sizes[walk.sizes.length - 1];
      G.grew('path', stars, 1);
      G.finish({ stars, mode: 'path', tokens, guests: [], song: walk.song.slice(0, far), again: start });
    }
    return {
      start, layout, stop: () => {}, text: () => { if ($('look-again')) $('look-again').setAttribute('aria-label', M.t(TEXT.again)); },
      state: () => ({ mode: 'path', at, step, phase, path: walk && walk.path, sizes: walk && walk.sizes, hearts: round.hearts, busy: round.busy, lit }),
    };
  };
})();
