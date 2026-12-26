// El bosc de la Nou, «Què falta?»: she looks at the picnic as long as she likes, Pica covers it with her wing and takes something,
// or changes two things over. There is one right answer, so the normal Mellis rule: 3 hearts, no hints, the 2nd miss shows it.
// She chooses and then hands it in (✅), so a tap by mistake costs nothing.
(function () {
  window.NouModes = window.NouModes || {};
  window.NouModes.blanket = (G) => {
    const { M, D, A, S, L, $ } = G;
    const el = $('blanket');
    const TEXT = {
      look: L('Mira-ho bé, tant com vulguis!', '¡Míralo bien, el tiempo que quieras!', 'Take a good look, as long as you like!'),
      team: L("Mirau-ho bé! Després una tria i l'altra ho comprova.", '¡Miradlo bien! Después una elige y la otra lo comprueba.', 'Take a good look! Then one chooses and the other checks.'),
      ready: L('Ja ho tenc!', '¡Ya lo tengo!', "I've got it!"),
      one: L('Què ha pres la Pica?', '¿Qué se ha llevado Pica?', 'What did Pip take?'),
      two: L('Quines dues coses ha pres la Pica?', '¿Qué dos cosas se ha llevado Pica?', 'Which two things did Pip take?'),
      swap: L('Quines dues coses han canviat de lloc?', '¿Qué dos cosas han cambiado de sitio?', 'Which two things changed places?'),
      caught: [L('Enxampada, Pica!', '¡Pillada, Pica!', 'Caught you, Pip!'), L('Tot torna al seu lloc!', '¡Todo vuelve a su sitio!', 'Everything back in its place!'), L('Quina memòria!', '¡Qué memoria!', 'What a memory!')],
      shown: L('Era això!', '¡Era esto!', 'This was it!'),
      // ways to remember: the owl says one before each look
      tips: [
        L('Digues els noms en veu alta.', 'Di los nombres en voz alta.', 'Say the names out loud.'),
        L('Mira-les fila per fila.', 'Míralas fila por fila.', 'Look at them row by row.'),
        L("Inventa't una història amb totes.", 'Inventa una historia con todas.', 'Make up a story with all of them.'),
        L('Tanca els ulls i torna-les a dir.', 'Cierra los ojos y dilas otra vez.', 'Close your eyes and say them again.'),
      ],
    };
    // rows of the blanket for 5 to 9 things
    const ROWS = { 5: [3, 2], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3] };
    let qs = [], at = 0, q = null, chosen = [], phase = 'look', tokens = [], tips = [];
    const round = M.round({ heartsEl: $('hearts'), onOut: () => start() });

    function start() {
      qs = D.blanketRound(G.grow('blanket')); at = 0; tokens = [];
      tips = D.mixed(TEXT.tips);
      M.music.play('autumn');
      G.stage('blanket', { count: qs.length, basket: '🧺', hearts: true });
      round.start();
      el.innerHTML = `<div class="cloth" id="cloth"></div><div class="tray" id="tray"></div>
        <div class="hand-in"><span class="pica" id="pica" data-host="quiet">${A.pica()}</span><button class="big-go" id="ready"></button></div>`;
      $('ready').onclick = go;
      ask();
    }
    function ask() {
      q = qs[at]; chosen = []; phase = 'lay';
      G.turns(-1);
      el.classList.remove('asking');
      $('cloth').innerHTML = `<div class="things">${spots(q.things)}</div><div class="wing" id="wing">${A.wing()}</div>`;
      $('cloth').classList.add('laying');
      layout();
      tray();
      button();
      G.say(G.team ? TEXT.team : TEXT.look, at === 0);
      // the button wakes once everything is on the blanket and she has had time to look
      G.later(M.calm ? 900 : 700 + q.n * 110, () => { phase = 'look'; $('cloth').classList.remove('laying'); button(); });
    }
    const spots = (list) => { let i = 0; return ROWS[list.length].map((k) => `<div class="th-row">${Array.from({ length: k }, () => { const x = list[i]; const h = `<button class="thing${x ? '' : ' gone'}" data-i="${i}" data-x="${x || ''}" style="--i:${i};--r:${(i * 37) % 17 - 8}deg" aria-label="${x || '?'}"><i>${x || ''}</i></button>`; i++; return h; }).join('')}</div>`).join(''); };
    function tray() {
      if (phase === 'lay' || phase === 'look' || phase === 'cover') { $('tray').innerHTML = `<span class="tip"><span class="tip-owl">${A.friend('owl')}</span><span>${M.t(tips[at % tips.length])}</span></span>`; return; }
      $('tray').innerHTML = q.kind === 'swap'
        ? `<span class="slot">${chosen[0] || '?'}</span><b class="swap-sign">↔️</b><span class="slot">${chosen[1] || '?'}</span>`
        : q.options.map((x) => `<button class="option${chosen.includes(x) ? ' on' : ''}" data-x="${x}" aria-label="${x}" aria-pressed="${chosen.includes(x)}">${x}</button>`).join('');
      $('tray').dataset.n = q.kind === 'swap' ? 2 : q.options.length;
    }
    function button() {
      const b = $('ready'), asking = phase === 'ask';
      b.classList.toggle('check', asking || phase === 'told');
      b.innerHTML = asking || phase === 'told' ? `✅${G.team ? `<span class="whose">${G.bow(1 - at % 2)}</span>` : ''}` : M.t(TEXT.ready);
      // as a team they both look; then one of them chooses and the other hands it in, and they change over on the next blanket
      if (asking) G.turns(chosen.length === q.k ? 1 - at % 2 : at % 2);
      b.disabled = asking ? chosen.length !== q.k : phase !== 'look';
    }
    const question = () => (q.kind === 'swap' ? TEXT.swap : q.k === 2 ? TEXT.two : TEXT.one);

    function go() {
      if (phase === 'look') cover();
      else if (phase === 'ask' && chosen.length === q.k) check();
    }
    // Pica comes over the blanket; under her wing it changes, and she goes back as if nothing had happened
    function cover() {
      phase = 'cover';
      button();
      const w = $('wing');
      $('pica').classList.add('away');
      w.classList.add('over');
      S.flap();
      G.later(M.calm ? 500 : 780, () => { $('cloth').querySelector('.things').innerHTML = spots(q.then); layout(); });
      G.later(M.calm ? 900 : 1250, () => { S.croak(); w.classList.add('off'); w.classList.remove('over'); $('pica').classList.remove('away'); });
      G.later(M.calm ? 1000 : 1700, () => {
        phase = 'ask';
        el.classList.add('asking');
        tray(); button();
        G.say(question(), true);
      });
    }
    function choose(x) {
      if (phase !== 'ask' || !x) return;
      if (chosen.includes(x)) chosen = chosen.filter((y) => y !== x);
      else { chosen.push(x); if (chosen.length > q.k) chosen.shift(); }
      M.sounds.pop();
      tray(); button();
      if (q.kind === 'swap') el.querySelectorAll('.thing').forEach((t) => t.classList.toggle('on', chosen.includes(t.dataset.x)));
    }
    el.addEventListener('click', (e) => {
      const o = e.target.closest('.option'), t = e.target.closest('.thing');
      if (o) choose(o.dataset.x);
      else if (t && t.dataset.x) { G.replay(t, 'hop'); if (phase === 'ask' && q.kind === 'swap') choose(t.dataset.x); else if (phase !== 'cover') S.note('CDEGACDEG'[+t.dataset.i], { soft: 0.5 }); }
      else if (e.target.closest('#pica') && phase !== 'cover') { S.croak(); G.replay($('pica'), 'hop'); }
    });

    async function check() {
      phase = 'told';
      G.turns(-1);
      $('ready').disabled = true;
      if (D.solved(q, chosen)) { right(true); return; }
      const { reveal } = await G.mine(round.wrong('q' + at));
      if (reveal) right(false);
      else { phase = 'ask'; chosen = []; tray(); button(); el.querySelectorAll('.thing.on').forEach((t) => t.classList.remove('on')); }
    }
    // What was taken flies out from under her wing, each to its place; two that changed over change back
    function right(hers) {
      if (hers) { M.sounds.match(); tokens.push(...q.right); G.say(D.pick(TEXT.caught)); } else G.say(TEXT.shown, true);
      G.replay($('pica'), 'startled');
      S.croak();
      const things = $('cloth').querySelector('.things');
      if (q.kind === 'swap') el.querySelectorAll('.thing').forEach((t) => t.classList.toggle('told', q.right.includes(t.dataset.x)));
      else {
        el.querySelectorAll('.option').forEach((o) => o.classList.toggle('told', q.right.includes(o.dataset.x)));
        q.right.forEach((x, i) => G.later(150 + i * 260, () => M.fly($('pica'), things.querySelectorAll('.thing.gone')[i] || things, { html: `<span class="back">${x}</span>`, ms: 620, lift: 90, spin: 360 }).then(() => {
          const place = things.querySelector('.thing.gone');
          if (!place) return;
          place.classList.remove('gone'); place.dataset.x = x; place.innerHTML = `<i>${x}</i>`; G.replay(place, 'hop');
        })));
      }
      G.later(hers ? 900 : 1300, () => { if (q.kind === 'swap') { things.innerHTML = spots(q.things); layout(); } things.classList.add('party'); });
      G.count(at + 1);
      G.later(hers ? 2100 : 3000, () => { things.classList.remove('party'); at++; if (at < qs.length) ask(); else done(); });
    }
    function done() {
      const stars = round.stars();
      G.grew('blanket', stars, 2);
      G.finish({ stars, mode: 'blanket', tokens, guests: ['pica'], again: start });
    }

    function layout() {
      if (el.hidden || !q) return;
      const c = $('cloth'), rows = ROWS[q.n], w = c.clientWidth, h = c.clientHeight;
      const size = Math.floor(Math.min((w - 24) / 3.25, (h - 18) / rows.length - 6, 110));
      c.style.setProperty('--t', size + 'px');
    }
    return {
      start, layout, stop: () => {}, text: () => { if (q) { tray(); button(); } },
      state: () => ({ mode: 'blanket', at, phase, q, chosen, hearts: round.hearts, busy: round.busy, tokens }),
    };
  };
})();
