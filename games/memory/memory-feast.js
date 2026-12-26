// El bosc de la Nou: the feast at the end of every round. The friends arrive one by one, each in its own way, and dance to a song;
// what she found is iced on cookies. A tap on a friend: it eats one of her cookies, and the next time it plays its instrument.
// The last cookie ends in a toast. Everything was saved before the feast began: here there is nothing to win or lose.
(function () {
  window.NouModes = window.NouModes || {};
  window.NouModes.feast = (G) => {
    const { M, D, A, S, L, $, replay } = G;
    const TEXT = {
      feast: L('La festa del bosc!', '¡La fiesta del bosque!', 'The feast in the wood!'),
      fox: L('La guineu només tenia gana!', '¡El zorro solo tenía hambre!', 'The fox was only hungry!'),
      full: L('Que bo! No en queda ni mica!', '¡Qué rico! ¡No queda ni una miga!', 'Yummy! Not a crumb left!'),
    };
    const TOOLS = { frog: '🥁', owl: '🎷', mouse: '🎻', rabbit: '🎺', hedgehog: '🎹', mole: '📯', ladybird: '🔔', fox: '🎸', pica: '🎤', nou: '🌰' };
    const STEP = 430, BEAT = 290;                                  // ms between two arrivals, and a note of the song
    const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'E'];
    let title = TEXT.feast, all = [], arrived = false, eaten = 0, toasted = false, sliced = false, song = [], tune = 0;
    // one thing at a time: dance, chew or plays
    const act = (g, what) => { g.classList.remove('dance', 'chew', 'plays'); replay(g, what); if (what === 'plays') G.later(850, () => g.classList.remove(what)); };
    const guests = () => [...$('guests').children];
    const head = (text, aloud) => { title = text; $('feast-title').textContent = M.t(text); if (aloud) M.speak(M.t(text), M.lang); };

    function start({ stars, tokens, guests: invited, song: hers }) {
      M.hush();
      M.music.play(null);
      G.Scene.time(1);
      $('feast').dataset.stars = stars;
      $('feast').classList.remove('cheers', 'party');
      head(TEXT.feast);
      arrived = false; eaten = 0; toasted = false; sliced = false; song = hers || D.pick(D.SONGS); tune++;
      // one star: a few friends; three: everybody, and the lanterns turn golden
      const more = D.mixed(A.FRIENDS.filter((f) => f !== 'fox')).slice(0, (stars === 3 ? 7 : stars === 2 ? 5 : 3) - invited.length);
      all = [...invited, ...more];
      all.splice(Math.ceil(all.length / 2), 0, 'nou');
      const draw = (f) => (f === 'nou' ? A.nou() : f === 'pica' ? A.pica() : A.friend(f));
      $('guests').innerHTML = all.map((f, i) => `<button class="guest g-${f}" data-who="${f}" data-note="${NOTES[i % NOTES.length]}" style="--i:${i}" aria-label="♪">
        ${f === 'mole' ? `<i class="hill">${A.lid('mound', 0)}</i>` : ''}<span class="stand"><span class="body">${draw(f)}</span></span><b class="tool">${TOOLS[f]}</b><b class="cup">${A.cup()}</b></button>`).join('');
      $('guests').style.setProperty('--n', all.length);
      $('lanterns').innerHTML = `<svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M-5 4 Q100 44 200 14 Q300 44 405 4" fill="none" stroke="#3a3a5c" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>` +
        [8, 22, 36, 50, 64, 78, 92].map((x, i) => `<i style="left:${x}%;top:${[13, 23, 17, 10, 18, 24, 13][i]}px;--i:${i}">${A.lantern(stars === 3 ? '#ffd23f' : ['#ff6fb5', '#ff9f1c', '#6fce6f', '#8f6bff'][i % 4])}</i>`).join('') +
        Array.from({ length: 12 }, (_, i) => `<b style="left:${(i * 37 + 6) % 96}%;top:${60 + (i * 53) % 190}px;--i:${i}"></b>`).join('');
      $('plates').innerHTML = tokens.map((t, i) => `<button class="plate" style="--i:${i}" aria-label="🍪"><span class="cookie">${A.cookie(stars === 3)}<span class="token-in">${t}</span></span></button>`).join('');
      $('plates').dataset.n = tokens.length;
      $('plates').style.setProperty('--n', tokens.length);
      $('cake').innerHTML = A.cake();
      $('cake').classList.remove('cut', 'soon');
      const go = $('feast-go');
      go.disabled = true;
      G.later(1300, () => { go.disabled = false; });
      // Nou is at home: she is the first one there
      const order = [...guests()].sort((a, b) => (b.dataset.who === 'nou') - (a.dataset.who === 'nou'));
      order.forEach((g, i) => G.later(150 + i * STEP, () => { g.classList.add('here'); S.arrive(g.dataset.who); }));
      G.later(150 + order.length * STEP + 500, () => {
        arrived = true;
        if (invited.includes('fox') && !toasted) head(TEXT.fox, true);
        if (eaten === tokens.length) toast(); else dance(3);
        if (sliced) G.later(300, share);
      });
    }

    // Everybody dances and one after the other they jump to a note; the song comes round a few times, then the music of the wood
    function dance(times) {
      const mine = ++tune, who = guests();
      $('feast').classList.add('party');
      const bar = song.length * BEAT + BEAT * 2;
      for (let t = 0; t < times; t++) song.forEach((n, i) => G.later(t * bar + i * BEAT, () => {
        if (mine !== tune) return;
        S.note(n, { soft: t ? 0.5 : 0.7 });
        if (i % 2 === 0) S.beat(i % 4 === 0);
        act(who[(i + t * 3) % who.length], 'dance');
        if (i === song.length - 1) who.forEach((g) => act(g, 'dance'));
      }));
      G.later(times * bar, () => { if (mine === tune) M.music.play('autumn'); });
    }

    // The cake: a slice for everybody, once. Tapped too early it waits until they are all there
    function share() {
      $('cake').classList.remove('soon');
      $('cake').classList.add('cut');
      M.sounds.pop();
      guests().forEach((g, i) => G.later(i * 90, () => G.mine(M.fly($('cake'), g, { html: `<span class="slice">${A.slice()}</span>`, scale: 0.6, ms: 520, lift: 70 })).then(() => { act(g, 'chew'); if (i % 3 === 0) S.crunch(); })));
    }
    $('cake').addEventListener('click', () => {
      if (sliced) return;
      sliced = true;
      if (arrived) share(); else { $('cake').classList.add('soon'); M.sounds.pop(); }
    });

    const left = () => [...document.querySelectorAll('.plate:not(.eaten)')];
    // A cookie goes to a friend's mouth
    function eat(plate, g) {
      plate.classList.add('eaten');
      G.mine(M.fly(plate, g, { html: `<span class="token">${plate.querySelector('.cookie').innerHTML}</span>`, scale: 0.25, ms: 480, lift: 50 })).then(() => {
        S.crunch();
        act(g, 'chew');
        eaten++;
        if (eaten === $('plates').children.length && arrived) G.later(500, toast);
      });
    }
    function toast() {
      if (toasted) return;
      toasted = true;
      tune++;
      M.music.play(null);
      head(TEXT.full, true);
      $('feast').classList.remove('party');
      $('feast').classList.add('cheers');
      G.later(520, () => { S.toast(); M.confetti(['🍪', '🌰', '⭐']); });
      G.later(2600, () => { $('feast').classList.remove('cheers'); dance(2); });
    }
    $('guests').addEventListener('click', (e) => {
      const g = e.target.closest('.guest.here');
      if (!g) return;
      const plates = left(), plays = g.dataset.ate === '1' || !plates.length;
      if (plays) { g.dataset.ate = ''; S.jam(g.dataset.who); act(g, 'plays'); } else { g.dataset.ate = '1'; eat(plates[0], g); }
    });
    // A tap on a cookie: the next friend at the table has it
    $('plates').addEventListener('click', (e) => {
      const p = e.target.closest('.plate:not(.eaten)'), here = guests().filter((g) => g.classList.contains('here'));
      if (p && here.length) eat(p, here[(document.querySelectorAll('.plate.eaten').length * 2 + 1) % here.length]);
    });
    return { start, text: () => { $('feast-title').textContent = M.t(title); }, state: () => ({ all, arrived, eaten, toasted }) };
  };
})();
