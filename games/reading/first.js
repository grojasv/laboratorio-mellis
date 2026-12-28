// The first round (?go=1): a pop-up book lies flat, with somebody asleep in it, and it is her voice that stands it up. Three short
// sentences, each with something that grows while she reads: the page, what there is to eat, and a burp with a present in it. In the
// middle, one question that only what she has just read answers. It uses the game's own microphone and page (reading.js) and none of
// its eight stories. A phone cannot tell a word well read from a bad one, so here nothing she reads is ever short or wrong.
//   MellisReadFirst({ round, go(node), save(), end() }) → { story, open, voice(node, how much), read(node), last(el), ask, sayYes }
// Its spoken lines are L(…): recorded, unlike the rest of this game (speech/phrases.mjs). What SHE reads is S(…): nobody says it for her.
window.MellisReadFirst = function (api) {
  const M = window.Mellis, ART = window.MELLIS_REPAIR_ART, L = (ca, es, en) => ({ ca, es, en }), S = L;
  const ASK = L('Llegeix en veu alta i en Drac es despertarà!', '¡Lee en voz alta y Drac se despertará!', 'Read it out loud and Drac will wake up!');
  const YES = L('Digues que sí, i en Drac et sentirà!', '¡Di que sí, y Drac te oirá!', 'Say yes, and Drac will hear you!');
  const FEED = L('Què li dones?', '¿Qué le das?', 'What will you give him?');
  const FOOD = {
    '🍉': S('una síndria', 'una sandía', 'a watermelon'), '🧀': S('formatge', 'queso', 'some cheese'),
    '🥕': S('una pastanaga', 'una zanahoria', 'a carrot'), '🍎': S('una poma', 'una manzana', 'an apple'),
  };
  const menu = M.shuffle(Object.keys(FOOD)).slice(0, 3), right = M.pick(menu), wants = FOOD[right];
  const story = { id: 'dragon', level: 'short', nodes: {
    start: { text: S('En Drac dorm dins el llibre.', 'Drac duerme dentro del libro.', 'Drac is asleep in the book.') },
    hungry: { text: S(`Té gana. Vol ${wants.ca}.`, `Tiene hambre. Quiere ${wants.es}.`, `He is hungry. He wants ${wants.en}.`) },
    burp: { text: S('Gràcies! BUUUUURP!', '¡Gracias! ¡BUUUUURP!', 'Thank you! BUUUUURP!') },
  } };
  const GROWS = { start: '--o', hungry: '--f', burp: '--b' };   // what her voice stands up in each one, from 0 to 1 (first.css)

  const $ = (id) => document.getElementById(id), say = (line) => M.speak(M.spoken(M.t(line)), M.lang);
  const book = $('scene'), pic = (e) => ART.actorHTML(ART.actors(e)[0]);
  const later = (f, ms) => setTimeout(f, M.calm ? Math.min(ms, 120) : ms);
  const drac = M.world.def('reading').prizes.find((p) => p.id === 'drac').draw;
  const LIDS = '<svg class="lids" viewBox="0 0 100 100"><g fill="#43d185"><circle cx="35" cy="33" r="8"/><circle cx="65" cy="33" r="8"/></g><path d="M27 33q8 7 16 0M57 33q8 7 16 0" fill="none" stroke="#3a3a5c" stroke-width="3.600" stroke-linecap="round"/></svg>';
  const draw = (level, more = '') => { book.querySelector('.who').innerHTML = drac(level) + more; };
  const move = (el, frames, ms, o) => (M.calm || !el ? null : el.animate(frames, { duration: ms, easing: 'ease-in-out', ...o }));
  const act = () => document.querySelector('.first-book .act');
  const jump = (high = 40) => move(act(), [{ transform: 'none' }, { transform: 'scale(1.15, .8)', offset: 0.15 }, { transform: `translateY(-${high}%) scale(.94, 1.08) rotate(6deg)`, offset: 0.5 }, { transform: 'scale(1.12, .86)', offset: 0.85 }, { transform: 'none' }], 640);
  let eating = false;

  // As big as the room it has; the same page goes on to the last card
  function size(el) {
    const w = Math.max(130, Math.min((el.clientWidth - 4) / 1.13, el.clientHeight / 1.02, 520)), ph = Math.max(0.6, Math.min(1, el.clientHeight / w - 0.4));
    el.style.setProperty('--w', `${w.toFixed(1)}px`); el.style.setProperty('--ph', ph.toFixed(3));
    el.style.setProperty('--up', `${(0.37 * w + Math.max(0, el.clientHeight - (ph + 0.4) * w) / 2).toFixed(1)}px`);
  }
  let home = book;
  window.addEventListener('resize', () => size(home));

  function open() {
    const l = ART.layers('forest');
    book.className = 'theatre first-book asleep';
    book.innerHTML = `<div class="tilt"><div class="board"></div><div class="sc p-forest"><div class="floor" style="--ground:${ART.GROUND.forest}"></div>
      <div class="leaf"><div class="leaf-in">${l.tall}</div><div class="leaf-rev">${pic('⭐')}</div></div><div class="lay mid">${l.mid}</div>
      <div class="lay cast c1"><span class="act"><span class="mv mv-none"><span class="ld"><i class="em who"></i></span></span><b class="burp"><i>${pic('🎁')}</i></b></span></div>
      <div class="lay front">${l.front}</div><div class="lay foods">${menu.map((e) => `<button class="food" data-e="${e}" disabled>${pic(e)}</button>`).join('')}</div></div>
      <span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span></div>`;
    draw(1, LIDS);
    size(book);
    later(() => { if (document.querySelector('#mic.first-touch')) say(ASK); }, 450);
  }

  function voice(node, k) {
    if (node === 'burp' && k && !book.classList.contains('burping')) { book.classList.add('burping'); draw(2); }   // his mouth opens
    book.style.setProperty(GROWS[node], k.toFixed(3));
  }
  function read(node) {
    voice(node, 1);
    const grown = M.calm ? 0 : 650;
    if (node === 'start') {
      later(() => { book.classList.remove('asleep'); draw(1); M.sounds.boing(); jump(60); }, grown);
      later(() => api.go('hungry'), grown + 1300);
    } else if (node === 'hungry') later(() => {
      book.querySelectorAll('.food').forEach((b, i) => { b.disabled = false; move(b, [{ transform: 'none' }, { transform: 'translateY(-35%) scale(1.1)' }, { transform: 'none' }], 480, { delay: i * 160 }); });
      $('hearts').hidden = false;
      say(FEED);
    }, grown);
    else {
      api.save();                      // hers before anything moves
      [150, 118, 92].forEach((hz, i) => M.world.note(hz, i * 0.16, 0.42, 'sawtooth', 0.1, hz * 0.6));
      later(() => { book.classList.add('popped'); M.sounds.pop(); jump(60); }, grown + 150);
      later(api.end, grown + 1500);
    }
  }

  // Whatever she gives him flies to his mouth. What he did not ask for comes back.
  book.addEventListener('click', (ev) => {
    const b = ev.target.closest('.food');
    if (!b) { if (ev.target.closest('.act')) { M.sounds.pop(); jump(); } return; }
    if (b.disabled || eating || api.round.busy) return;
    M.hush();
    give(b);
  });
  async function give(b) {
    const mouth = book.querySelector('.who'), ok = b.dataset.e === right;
    eating = true;
    b.classList.add('gone');
    M.sounds.whoosh();
    const paper = { html: b.innerHTML, size: parseFloat(getComputedStyle(b).fontSize) };
    await M.fly(b, mouth, { ...paper, scale: 0.45, lift: 30, spin: 20, ms: 620 });
    if (ok) { eat(); return; }
    move(act(), [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-9deg)' }, { transform: 'none' }], 620);
    M.fly(mouth, b, { ...paper, lift: 70, spin: -300, ms: 560 }).then(() => { b.classList.remove('gone'); b.classList.add('no'); b.disabled = true; });
    const { reveal } = await api.round.wrong('food');
    eating = false;
    if (reveal) give(book.querySelector(`.food[data-e="${right}"]`));
  }
  function eat() {
    [0, 1, 2].forEach((i) => later(() => M.world.note(260 - i * 30, 0, 0.09, 'square', 0.07, 120), i * 190));
    move(act(), [{ transform: 'none' }, { transform: 'scale(1.1, .88)' }, { transform: 'none' }], 190, { iterations: 3 });
    later(() => { M.sounds.match(); book.classList.add('full'); jump(); }, 620);
    later(() => api.go('burp'), 1700);
  }

  // The page she stood up goes on to the last card, where he burps with her own voice
  function last(el) {
    el.classList.add('first-book', ...['full', 'burping', 'popped'].filter((c) => book.classList.contains(c)));
    ['--o', '--f', '--b'].forEach((v) => el.style.setProperty(v, 1));
    book.querySelector('.foods').remove();
    el.replaceChildren(book.firstElementChild);
    home = el;
    size(el);
    later(() => jump(60), 500);
    el.onclick = () => { M.sounds.giggle(); jump(60); };
    return { stop() {}, render() {} };
  }
  return { story, open, voice, read, last, ask: () => say(ASK), sayYes: () => say(YES) };
};
