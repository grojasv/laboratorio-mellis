// El mercat de la Guardiola
(function () {
  const M = window.Mellis;
  const { stock, customers, wallet, fewest, review, sum } = window.Market;
  const { pig, till, friend, pal, product, cash, mm } = window.MarketArt;
  const $ = id => document.getElementById(id);
  const firstVisit = new URLSearchParams(location.search).get('go') === '1';
  const L = (ca, es, en) => ({ ca, es, en });
  const t = M.t;
  const ALBUM = 'mellis.shop.items', WEAK = 'mellis.shop.weak';
  const levels = [
    [L('Monedes', 'Monedas', 'Coins'), '1 € · 2 € · 5 €', '#a8edd6'],
    [L('Cèntims', 'Céntimos', 'Cents'), '50 c · 1,30 €', '#ffdd92'],
    [L('Bitllets', 'Billetes', 'Notes'), '10 € · 20 €', '#b6dafe'],
    [L('El canvi', 'El cambio', 'Change'), '10 € − 7 €', '#f9b9ce'],
    [L('Dues coses', 'Dos cosas', 'Two things'), '🍎 + 🧸', '#ffbf8e'],
    [L('Arriben els doblers?', '¿Me llega?', 'Enough money?'), '👛 → 🧺', '#bcf0a2'],
    [L('Detectiu del canvi', 'Detective del cambio', 'Change detective'), '🔎  5 € − 3 €', '#d2c4ff'],
    [L('Feim un euro', 'Un euro', 'Make a euro'), '20 c + ? = 1 €', '#ffe786'],
  ];
  const title = L('El mercat de la Guardiola', 'El mercado de Hucha', "Penny's Market");
  const task = [
    null, L('Paga just!', '¡Paga lo justo!', 'Pay the exact amount!'), null, null,
    L('Torna el canvi.', 'Devuelve el cambio.', 'Give the change.'),
    L('Paga les dues coses.', 'Paga las dos cosas.', 'Pay for both things.'),
    L('Quin cistell puc comprar?', '¿Qué cesta puedo comprar?', 'Which basket can I buy?'),
    L('Està bé el canvi?', '¿Está bien el cambio?', 'Is the change right?'),
    L("Afegeix el que falta per fer un euro.", 'Añade lo que falta para un euro.', 'Add the rest to make one euro.'),
  ];
  const pay = L('Paga', 'Pagar', 'Pay'), check = L('Comprova', 'Comprueba', 'Check');
  const give = L('Torna el canvi', 'Dar el cambio', 'Give change');
  const yes = L('Sí', 'Sí', 'Yes'), fix = L('No', 'No', 'No');
  const paid = L('Pag amb', 'Pago con', 'I pay with');
  const purse = L('Tenc', 'Tengo', 'I have');
  const win = L('Tot venut!', '¡Todo vendido!', 'Sold out!');
  const again = L('Una altra vegada!', '¡Otra vez!', 'Again!');
  const reveal = L('Era així!', '¡Era así!', 'It goes like this!');
  const list = L('Ho vull tot, però el meu moneder és petit!', '¡Lo quiero todo, pero mi monedero es pequeño!', 'I want it all, but my purse is tiny!');
  const thanks = L('Gràcies!', '¡Gracias!', 'Thank you!');
  const nextUp = L('Següent!', '¡Siguiente!', 'Next!');
  const firstLine = L('Toca les monedes i paga!', '¡Toca las monedas y paga!', 'Tap the coins and pay!');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const round = M.round({ heartsEl: $('hearts'), onOut: () => start(level) });
  const album = () => M.store.get(ALBUM, {});
  const weak = () => {
    const keys = M.store.get(WEAK, []);
    return Array.isArray(keys) ? keys.filter(k => typeof k === 'string').slice(-24) : [];
  };
  let level, deck, done, current, tray, choice, verdict, busy, selling, missed, showing, previous, guide = '', slips = 0;
  const change = () => level === 4 || level === 7;
  const line = () => t(level === 6 ? list : current.items[0].line);
  const instruction = () => t(task[level] || task[1]);
  const answer = () => verdict === 'yes' ? 'yes' : [choice, verdict, ...tray.slice().sort()].join('/');
  const rightVerdict = () => current.target === current.offer ? 'yes' : 'fix';
  const basket = () => current.options?.[choice] || current;
  const price = cents => {
    if (cents < 100) return cents + ' c';
    const value = (cents / 100).toFixed(cents % 100 ? 2 : 0);
    return M.lang === 'en' ? '€' + value : value.replace('.', ',') + ' €';
  };
  function spoken(cents) {
    const e = Math.floor(cents / 100), c = cents % 100;
    return [e && e + (e === 1 ? ' euro' : ' euros'), c && c + ' ' + t(L('cèntims', 'céntimos', 'cents'))].filter(Boolean).join(' ');
  }
  function money(v, tag = 'button') {
    return `<${tag} data-v="${v}" class="money ${v >= 500 ? 'note' : 'coin'}" style="--d:${mm[v]}" aria-label="${spoken(v)}">${cash(v)}</${tag}>`;
  }
  function tags(items, prices) {
    return items.map(({ e, name }, i) => `<span class="goods" aria-label="${t(name)}">${product(e)}<b class="price">${price(prices[i])}</b></span>`).join('<strong>+</strong>');
  }
  function repeat() {
    if (busy) return;
    const request = current;
    M.speak(M.spoken(line()), M.lang, { onend: () => {
      if (current === request && !busy && !$('play').hidden) M.speak(M.spoken(instruction()), M.lang);
    } });
  }

  // A run of taps carried over from a previous screen must stop before it
  // can choose, submit, dismiss an explanation or start the next round.
  let lastTap = -Infinity, crossing = false;
  function boundary() { crossing = crossing && performance.now() - lastTap < 320; }
  document.addEventListener('pointerdown', e => {
    const now = performance.now();
    if (now - lastTap > 300) crossing = false;
    lastTap = now;
    if ((busy && !$('play').hidden && !showing) || (!$('show').hidden && $('win').hidden)) crossing = true;
  }, true);
  document.addEventListener('click', e => {
    if (crossing && e.detail && e.target.closest('main, #win')) e.stopImmediatePropagation();
  }, true);

  function start(n) {
    const last = firstVisit ? deck?.[0]?.key : current?.key;
    level = n;
    deck = window.Market.deal(level, firstVisit ? [] : weak(), last, firstVisit);
    done = eaten = 0;
    round.start();
    leaveWin();
    $('levels').hidden = true;
    $('play').hidden = false;
    fill();
    $('progress').innerHTML = deck.map(q => `<span>${friend(q.who)}</span>`).join('');
    next();
  }
  function next() {
    boundary();
    current = deck[done];
    tray = [];
    choice = -1;
    verdict = previous = '';
    busy = selling = showing = missed = false;
    guide = firstVisit && !done ? 'coin' : '';
    $('play').dataset.level = level;
    $('slip').hidden = true;
    $('play').classList.remove('sold', 'using');
    $('who').innerHTML = pal(current.who);
    renderQuestion();
    // out of the queue at the top, down to the counter
    const slot = $('progress').children[done], who = $('who');
    slot.className = 'now';
    if (!M.calm) {
      const from = slot.getBoundingClientRect(), to = who.getBoundingClientRect();
      const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.bottom - to.bottom;
      who.firstElementChild.animate([
        { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})`, easing: 'ease-in' },
        { transform: 'translate(0, 0) scale(1.06, .9)', offset: .62, easing: 'ease-out' },
        { transform: 'translateY(-9%) scale(.97, 1.04)', offset: .8, easing: 'ease-in' },
        { transform: 'none' },
      ], 620);
    }
    if (firstVisit) {
      if (guide) {
        const req = current;
        setTimeout(() => { if (current === req && guide && !busy && !$('play').hidden) M.speak(M.spoken(t(firstLine)), M.lang); }, 450);
      }
    } else repeat();
  }
  function renderQuestion() {
    const q = current;
    $('line').textContent = line();
    if (selling) return;
    const tender = change() ? `<span class="tender">${t(paid)} ${money(q.paid, 'span')}</span>` : '';
    $('order').innerHTML = level === 6 ? `<span class="purse">👛 ${t(purse)} <b class="price">${price(q.paid)}</b></span>` :
      tags(q.items, q.prices) + tender + (level === 8 ? `<span class="purse">${price(q.paid)} + ?</span>` : '');
    $('order').querySelector('.price').id = 'price';
    $('wallet').innerHTML = (firstVisit ? [100, 200] : wallet[level]).map(v => money(v)).join('');
    $('choices').hidden = level !== 6;
    $('choices').innerHTML = (q.options || []).map((o, i) => `<button data-index="${i}">${tags(o.items, o.prices)}</button>`).join('');
    $('verdict').hidden = level !== 7;
    $('verdict').firstElementChild.textContent = '👍 ' + t(yes);
    $('verdict').lastElementChild.textContent = '👎 ' + t(fix);
    $('pay').textContent = '✅ ' + t(level === 4 ? give : [6, 7].includes(level) ? check : pay);
    renderAnswer();
  }
  function renderAnswer() {
    const detective = level === 7, build = level !== 6 && (!detective || verdict === 'fix');
    const proposed = detective ? ' ' + price(current.offer) : '';
    const solution = level === 6 ? pricesOf(current).map(price).join(' + ') + ' = ' + price(current.price) :
      change() ? price(current.paid) + ' − ' + price(current.price) + ' = ' + price(current.target) :
      level === 8 ? price(current.paid) + ' + ' + price(current.target) + ' = ' + price(100) :
      level === 5 ? current.prices.map(price).join(' + ') + ' = ' + price(current.price) : price(current.price);
    $('task').textContent = showing ? '💡 ' + solution : verdict === 'fix' ? t(task[4]) : firstVisit ? (guide ? t(firstLine) : '') : instruction() + proposed;
    $('task').hidden = firstVisit && !guide && !selling && !showing;
    for (const b of $('choices').children) b.setAttribute('aria-pressed', Number(b.dataset.index) === choice);
    for (const b of $('verdict').children) b.setAttribute('aria-pressed', verdict === b.dataset.answer);
    $('tray').hidden = $('wallet').hidden = !build;
    $('play').classList.toggle('fixing', detective && build);
    // only what changed: a coin still in the air keeps falling when the next one follows
    const shown = [...$('tray').children];
    if (shown.some(b => b.tagName !== 'BUTTON') || shown.map(b => b.dataset.v).join() !== tray.slice(0, shown.length).join()) {
      $('tray').innerHTML = tray.map(v => money(v)).join('');
    } else tray.slice(shown.length).forEach(v => $('tray').insertAdjacentHTML('beforeend', money(v)));
    if (detective && !build) {
      $('tray').hidden = false;
      $('tray').innerHTML = fewest(current.offer, level).map(v => money(v, 'span')).join('');
    }
    $('pay').hidden = showing;
    $('next').hidden = !showing;
    $('pay').disabled = busy || previous === answer() || (build ? !tray.length : detective ? !verdict : choice < 0);
    for (const b of $('wallet').children) b.classList.toggle('first-touch', guide === 'coin' && Number(b.dataset.v) === current.target);
    $('pay').classList.toggle('first-touch', guide === 'pay');
  }
  $('choices').onclick = e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    choice = Number(b.dataset.index);
    M.sounds.pop();
    renderAnswer();
  };
  $('verdict').onclick = e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    verdict = b.dataset.answer;
    M.sounds.flip();
    renderAnswer();
  };
  $('wallet').onclick = e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    if (tray.length >= 10) { M.sounds.miss(); return; }
    const v = Number(b.dataset.v);
    tray.push(v);
    if (guide) guide = guide === 'coin' && tray.length === 1 && v === current.target ? 'pay' : '';
    renderAnswer();
    drop(b, $('tray').lastElementChild, v);
  };
  // Coins are heavy: up, down, two bounces, and they ring each time. A note floats.
  function drop(from, piece, v) {
    if (v >= 500) rustle(.16, 2600); else M.sounds.flip();
    if (M.calm) { if (v < 500) ring(v, 1); return; }
    const a = from.getBoundingClientRect(), z = piece.getBoundingClientRect();
    const x = a.left + a.width / 2 - z.left - z.width / 2, y = a.top + a.height / 2 - z.top - z.height / 2;
    if (v >= 500) {
      piece.animate([
        { transform: `translate(${x}px, ${y}px)`, easing: 'ease-out' },
        { transform: `translate(${x * .4 + 14}px, -34px) rotate(16deg)`, offset: .4, easing: 'ease-in-out' },
        { transform: 'translate(-10px, -16px) rotate(-10deg)', offset: .72, easing: 'ease-in-out' },
        { transform: 'none' },
      ], 560);
      return;
    }
    const ms = 640;
    piece.animate([
      { transform: `translate(${x}px, ${y}px)`, easing: 'ease-out' },
      { transform: `translate(${x * .45}px, -46px) rotateX(400deg) rotate(80deg)`, offset: .32, easing: 'ease-in' },
      { transform: 'translate(0, 0) rotate(200deg) scale(1.1, .86)', offset: .56, easing: 'ease-out' },
      { transform: 'translate(0, -17px) rotate(270deg)', offset: .72, easing: 'ease-in' },
      { transform: 'translate(0, 0) rotate(330deg) scale(1.04, .94)', offset: .86, easing: 'ease-out' },
      { transform: 'translate(0, -4px) rotate(350deg)', offset: .93, easing: 'ease-in' },
      { transform: 'rotate(360deg)' },
    ], ms);
    [[.56, 1], [.86, .45], [1, .2]].forEach(([when, loud]) => setTimeout(() => ring(v, loud), when * ms));
  }
  $('tray').onclick = e => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    tray.splice([...$('tray').children].indexOf(b), 1);
    b.remove();
    guide = '';
    M.sounds.pop();
    renderAnswer();
  };
  function correct() {
    if (level === 6) return sum(basket().prices) <= current.paid;
    if (level === 7 && (verdict === 'yes' || rightVerdict() === 'yes')) return verdict === rightVerdict();
    return sum(tray) === current.target;
  }
  $('pay').onclick = async () => {
    if (busy || $('pay').disabled) return;
    busy = true;
    guide = '';
    $('pay').disabled = true;
    $('pay').classList.remove('first-touch');
    M.hush();
    if (correct()) {
      if (!missed && !firstVisit) M.store.set(WEAK, review(weak(), current.key, false));
      sold();
      return;
    }
    missed = true;
    if (!firstVisit) M.store.set(WEAK, review(weak(), current.key, true));
    previous = answer();
    // a silly fright, never the same twice in a row; it says nothing about the amount
    $('who').innerHTML = `<span class="pal oops ${['faint', 'spin', 'melt', 'jump'][slips++ % 4]}">${friend(current.who, 'oops')}</span>`;
    const result = await round.wrong(current.key);
    boundary();
    $('who').innerHTML = pal(current.who);
    if (result.reveal) {
      showing = true;
      if (level === 7) verdict = rightVerdict();
      if (level === 6) choice = current.options.findIndex(o => sum(o.prices) <= current.paid);
      else tray = fewest(current.target, level);
      M.speak(M.spoken(t(reveal)), M.lang);
    } else busy = false;
    renderAnswer();
  };
  $('next').onclick = () => {
    if (!showing) return;
    showing = false;
    $('next').hidden = true;
    sold();
  };
  // ---------- The shop's own noises ----------
  function chord(freqs, vol, secs, delay = 0) {
    if (M.isMuted()) return;
    const ac = M.audio();
    if (!ac) return;
    freqs.forEach((freq, i) => {
      const o = ac.createOscillator(), gain = ac.createGain(), now = ac.currentTime + delay, end = secs / (1 + i * .5);
      o.frequency.value = freq;
      gain.gain.setValueAtTime(Math.max(.0002, vol / (i + 1)), now);
      gain.gain.exponentialRampToValueAtTime(.0001, now + end);
      o.connect(gain).connect(ac.destination);
      o.start(now); o.stop(now + end + .02);
    });
  }
  const pitch = { 10: 3500, 20: 3050, 50: 2650, 100: 2350, 200: 1980 };
  const ring = (v, loud) => chord([1, 1.52, 2.74].map(n => n * (pitch[v] || 2300)), .085 * loud, .34);   // metal, bigger = lower
  const ding = () => { M.sounds.match(); chord([1320, 2640, 3960], .1, .75); };
  let grain;
  function rustle(secs, freq, loud = .16) {   // paper: a breath of filtered noise
    if (M.isMuted()) return;
    const ac = M.audio();
    if (!ac) return;
    if (!grain) {
      grain = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
      const data = grain.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), gain = ac.createGain(), now = ac.currentTime;
    src.buffer = grain;
    band.type = 'bandpass'; band.frequency.value = freq; band.Q.value = .8;
    gain.gain.setValueAtTime(loud, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + secs);
    src.connect(band).connect(gain).connect(ac.destination);
    src.start(now, Math.random() * .2, secs);
  }
  const crunch = () => [0, .3, .6].forEach(at => setTimeout(() => rustle(.09, 1300, .3), at * 1000));
  const noise = {
    eat: crunch, drink: () => M.sounds.raspberry(), wear: () => M.sounds.boing(), ride: () => M.sounds.whoosh(),
    fly: () => M.sounds.whoosh(), bounce: () => M.sounds.boing(), yoyo: () => M.sounds.boing(), hug: () => M.sounds.giggle(),
    draw: () => rustle(.4, 4200), play: () => [330, 415, 494, 659].forEach((f, i) => chord([f, f * 2], .1, .6, i * .07)),
  };

  // ---------- A sale ----------
  // Guardiola eats every coin. Her cheeks fill up through the round; after every fourth customer she is full,
  // so she jingles and drops it all into the till.
  let eaten = 0;
  const fill = () => $('pig').style.setProperty('--full', (eaten % 4 || 0) / 4);
  function chomp(v) {
    ring(v, .8);
    $('pig').classList.add('chomp');
    clearTimeout(chomp.timer);
    chomp.timer = setTimeout(() => $('pig').classList.remove('chomp'), 170);
  }
  function jingle() {
    for (let i = 0; i < 9; i++) setTimeout(() => ring([10, 20, 50, 100, 200][i % 5], .7), i * 75);
    if (M.calm) return;
    $('pig').animate([0, 1, -1, 1, -1, 1, -1, 0].map(n => ({ transform: `translateY(${n && -4}px) rotate(${n * 13}deg)` })), 720);
    if (firstVisit) return;
    for (let i = 0; i < 6; i++) setTimeout(() => {
      if ($('play').hidden) return;
      M.fly($('pig'), $('till'), { html: `<i class="spill">${cash([10, 20, 50, 100, 200][i % 5])}</i>`, ms: 420, lift: 46, spin: 360, scale: .6 });
    }, i * 90);
  }
  // Money to its place: notes in the till's drawer, coins in the pig, change in the customer's hands.
  async function hand(piece, v, i, to, html) {
    if (!M.calm) await wait(i * 90);
    const flight = M.fly(piece, to, { ms: 400, lift: 30, scale: html ? .8 : .45, spin: v < 500 ? 360 : 20, ...(html ? { html } : {}) });
    if (!html) piece.style.opacity = 0;
    await flight;
    if (v >= 500) rustle(.14, 2400);
    else if (to === $('pig')) chomp(v); else ring(v, .7);
  }
  const spill = (v) => `<i class="spill ${v >= 500 ? 'paper' : ''}">${cash(v)}</i>`;

  async function sold() {
    const q = current, sale = basket(), slot = $('progress').children[done], who = $('who');
    const last = ++done === deck.length;
    selling = true;
    if (last) {
      if (!firstVisit) {
        const saved = album();
        if (!M.store.get('mellis.shop.old', null)) M.store.set('mellis.shop.old', { ...saved });   // from before the island: `before` in games.js
        for (const { items } of deck) for (const { e } of items) saved[e] = Math.max(saved[e] || 0, round.stars() === 3 ? 2 : 1);
        M.store.set(ALBUM, saved);                    // the 🧺 of her stall on the island
      }
      M.world.win('shop', round.stars());
    }
    ding();
    $('play').classList.add('sold');
    $('task').hidden = false;
    $('task').textContent = t(thanks);   // the task is done: Guardiola has something else to say
    M.speak(M.spoken(t(thanks)), M.lang);
    const place = v => (v >= 500 ? $('till') : $('pig'));
    const coins = [...$('tray').children].map((piece, i) => hand(piece, Number(piece.dataset.v), i, change() ? who : place(Number(piece.dataset.v))));
    const tender = $('order').querySelector('.tender .money');
    if (tender) coins.push(hand(tender, q.paid, 0, $('till')));
    if (level === 6) fewest(q.price, 1).forEach((v, i) => coins.push(hand($('order').querySelector('.purse'), v, i, place(v), spill(v))));
    await Promise.all(coins);
    eaten++;
    fill();

    // the counter is cleared, the customer steps forward and the thing jumps into their hands
    const goods = [...(level === 6 ? $('choices').children[choice] : $('order')).querySelectorAll('.goods svg')].map(g => g.getBoundingClientRect());
    const before = who.firstElementChild.offsetWidth;
    $('play').classList.add('using');
    $('choices').hidden = $('tray').hidden = true;
    if (eaten % 4 === 0) jingle();
    if (!M.calm) who.firstElementChild.animate([{ transform: `scale(${before / who.firstElementChild.offsetWidth})` }, { transform: 'scale(1.06, .95)', offset: .7 }, { transform: 'none' }], 380);
    await Promise.all(goods.map((r, i) => M.fly({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, who,
      { html: `<i class="gift">${product(sale.items[i].e)}</i>`, ms: 430, lift: 44, spin: i ? -360 : 360, scale: 2 })));
    who.innerHTML = pal(q.who, sale.items);
    noise[sale.items[0].action]();
    slot.className = 'done';
    slot.innerHTML = product(sale.items[0].e);
    if (!firstVisit) printSale(q, sale);
    await wait(M.calm ? (firstVisit ? 400 : 700) : 1750);
    if (!last) {
      $('task').textContent = t(nextUp);
      M.speak(M.spoken(t(nextUp)), M.lang);
      chord([1760, 2640], .08, .5);
    }
    await leave(sale.items[0].action);
    if (last) finish(); else next();
  }
  // They go home their own way: up in the air, on wheels, or hopping.
  function leave(action) {
    const body = $('who').firstElementChild;
    if (M.calm) return Promise.resolve();
    const away = -$('who').getBoundingClientRect().right - 40;
    const steps = action === 'fly' ? [{ transform: 'none' }, { transform: 'translate(12%, -20%) rotate(6deg)', offset: .3 }, { transform: 'translate(30%, -260%) rotate(-8deg)' }]
      : action === 'ride' ? [{ transform: 'none' }, { transform: 'translateX(9%) rotate(7deg)', offset: .3, easing: 'ease-in' }, { transform: `translateX(${away}px) rotate(-14deg)` }]
      : [0, 1, 2, 3, 4].map(i => ({ transform: `translate(${away * i / 4}px, ${i % 2 ? -14 : 0}px) rotate(${i % 2 ? -7 : 0}deg)` }));
    return body.animate(steps, { duration: action === 'fly' ? 620 : 520, fill: 'forwards' }).finished.catch(() => {});
  }

  // The paper comes up out of the till, beside the customer.
  function printSale(q, sale) {
    $('slip').innerHTML = sale.prices.map((v, i) => `<span>${product(sale.items[i].e)} ${price(v)}</span>`).join('')
      + (sale.items.length === 2 ? `<b>= ${price(q.price)}</b>` : '<b>✓</b>');
    $('slip').hidden = false;
    rustle(.3, 3400);
  }

  // ---------- The finale ----------
  // Eight customers walk down the winding road of the village, each one using what they bought, and stop together.
  let run = 0, printed = false;
  const scale = [523, 587, 659, 698, 784, 880, 988, 1047];
  function spots(W, H) {
    const wide = W > H;
    const rows = wide ? [[.96, Math.min(W * .22, H * .42), 4], [.57, Math.min(W * .17, H * .33), 4]]
      : [[.95, W * .34, 3], [.725, W * .3, 3], [.525, W * .27, 2]];
    return rows.flatMap(([y, size, n], row) => Array.from({ length: n }, (_, i) =>
      ({ x: W * (n === 2 ? [.31, .69] : n === 3 ? [.5, .18, .82] : [.38, .62, .13, .87])[i], y: H * y, size, row })));
  }
  function street(W, H) {
    const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`, at = spots(W, H), wide = W > H;
    const back = at[7].y, front = at[0].y, middle = (at[3].y + (wide ? front : 0)) / (wide ? 2 : 1), sky = back - at[7].size * .72;
    const colors = ['#ffd9a0', '#f9b98f', '#ffe9c4', '#f6c7a6', '#ffdf9a', '#f3b68a', '#ffe9c4'];
    const n = wide ? 9 : 5, w = W / n;
    const houses = Array.from({ length: n }, (_, i) => {
      const h = w * [1.05, 1.4, .95, 1.55, 1.15][i % 5], x = i * w, y = sky + 8 - h;
      const win = (a, b) => `<rect x="${x + w * a}" y="${y + h * b}" width="${w * .2}" height="${w * .27}" rx="2" fill="var(--glass)"/><rect x="${x + w * a - w * .09}" y="${y + h * b}" width="${w * .08}" height="${w * .27}" fill="#3f9b74"/><rect x="${x + w * a + w * .21}" y="${y + h * b}" width="${w * .08}" height="${w * .27}" fill="#3f9b74"/>`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h + 30}" fill="${colors[i % 7]}"/>` + p(`M${x - 4} ${y}L${x + w / 2} ${y - w * .3}L${x + w + 4} ${y}Z`, '#d9714e') + win(.15, .16) + win(.62, .16)
        + `<rect x="${x + w * .37}" y="${y + h - w * .36}" width="${w * .26}" height="${w * .5}" rx="${w * .13}" fill="#8a5a3c"/>`;
    }).join('');
    const flags = (y, sag) => Array.from({ length: 11 }, (_, i) => {
      const x = W * (i + .5) / 11, dy = y + sag * (1 - ((i - 5) / 5.5) ** 2), f = Math.min(W, H) * .06;
      return p(`M${x - f / 2} ${dy}h${f}l${-f / 2} ${f}Z`, ['#ff6884', '#ffd23f', '#50dbc5', '#73bdff'][i % 4], 'stroke-width="2"');
    }).join('');
    const road = `M${W * 1.2} ${back}H${W * .24}Q${-W * .06} ${back} ${W * .1} ${(back + middle) / 2}T${W * .5} ${middle}` + (wide ? '' : `H${W * .8}Q${W * 1.1} ${middle} ${W * .92} ${(middle + front) / 2}`) + (wide ? `T${W * .8} ${front + 4}H${W * 1.2}` : `T${W * .4} ${front + 4}H${-W * .2}`);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">`
      + `<circle cx="${W * .1}" cy="${H * (wide ? .3 : .2)}" r="${Math.min(W, H) * .07}" fill="var(--sun)"/>`
      + p(`M-9 ${sky - H * .06}Q${W * .3} ${sky - H * .2} ${W * .62} ${sky - H * .05}T${W + 9} ${sky - H * .1}V${H}H-9Z`, 'var(--hill)', 'stroke="none"')
      + houses + p(`M-9 ${sky + 10}Q${W / 2} ${sky - 4} ${W + 9} ${sky + 10}V${H + 9}H-9Z`, 'var(--grass)')
      + `<path d="${road}" fill="none" stroke="#3a3a5c" stroke-width="${H * .085 + 6}"/><path d="${road}" fill="none" stroke="var(--road)" stroke-width="${H * .085}"/>`
      + flags(H * .015, H * .05) + '</g></svg>';
  }
  const still = ({ x, y, size }) => `translate(${x - size / 2}px, ${y - size}px)`;
  function settle() {   // everybody in their final place (also after turning the phone)
    const W = innerWidth, H = innerHeight, at = spots(W, H), wide = W > H;
    const stand = firstVisit && !wide
      ? [[.95, W * .35, 0], [.725, W * .31, 1]].flatMap(([y, size, row]) => [.27, .73].map(x => ({ x: W * x, y: H * y, size, row })))
      : at;
    $('street').innerHTML = street(W, H);
    [...$('queue').children].forEach((el, i) => {
      el.style.width = el.style.height = stand[i].size + 'px';
      el.style.zIndex = 9 - stand[i].row;
      el.style.transform = still(stand[i]);
    });
    return { W, H, at, stand };
  }
  function walk(el, i, { W, at, stand }) {
    const me = stand[i], back = at[7], wide = innerWidth > innerHeight, points = [{ x: W * 1.2, y: back.y, size: back.size }];
    if (me.row > 0 || wide) points.push(...(me.row === 2 || (wide && me.row === 1) ? [] : [{ x: W * .1, y: back.y, size: back.size }]));
    else points.push({ x: W * .1, y: back.y, size: back.size }, { x: W * .88, y: at[3].y, size: at[3].size });
    points.push(me);
    const far = points.map((p, j) => (j ? Math.hypot(p.x - points[j - 1].x, p.y - points[j - 1].y) : 0));
    const all = far.reduce((a, b) => a + b);
    let gone = 0;
    const frames = points.map((p, j) => {
      gone += far[j];
      return { transform: `translate(${p.x - me.size / 2}px, ${p.y - me.size}px) scale(${p.size / me.size})`, offset: Math.min(1, gone / all) };
    });
    return el.animate(frames, { duration: all / (wide || firstVisit ? 290 : 235) * 1000 * (wide ? 1 : 390 / Math.max(W, 390)), delay: i * (firstVisit ? 380 : 620), fill: 'both' });
  }
  async function parade(id) {
    $('win').hidden = true;
    $('show').hidden = false;
    $('show').classList.remove('party', 'over');
    $('queue').innerHTML = deck.map((q, i) => `<button class="walker walking" data-i="${i}"><span class="step">${pal(q.who, q.items)}</span></button>`).join('');
    const place = settle();
    if (!M.calm) {
      await Promise.all([...$('queue').children].map((el, i) => {
        const trip = walk(el, i, place);
        return trip.finished.then(() => {
          trip.cancel();
          el.classList.remove('walking');
          if (id === run) chord([scale[i], scale[i] * 2], .14, .5);
        }, () => {});
      }));
      if (id !== run) return;
      $('queue').insertAdjacentHTML('beforebegin', '<div id="rain">' + Array.from({ length: 16 }, (_, i) =>
        `<i style="left:${(i * 37 + 5) % 96}%;--i:${i % 8};--z:${20 + i * 7 % 16}px">${cash([200, 100, 50, 20][i % 4])}</i>`).join('') + '</div>');
    }
    $('show').classList.add('party');
    M.sounds.win();
    M.speak(M.spoken(t(win)), M.lang);
    await wait(M.calm ? (firstVisit ? 500 : 1500) : 1000);
    if (M.calm) return;
    // one by one, so she can look at each; and as long as she keeps tapping them, the party goes on
    for (const el of [...$('queue').children]) {
      if (id !== run) return;
      act(el);
      await wait(620);
    }
    do await wait(500); while (id === run && performance.now() - poked < 1700);
  }
  // Each one shows what the thing does, big: by turns at the party, and whenever she taps them.
  let poked = -Infinity;
  const big = 'scale(1.32)';
  const shows = {
    eat: ['none', big, `${big} rotate(-9deg)`, 'scale(1.42, 1.22)', `${big} rotate(9deg)`, 'scale(1.42, 1.22)', 'none'],
    drink: ['none', big, `${big} rotate(-14deg)`, `${big} rotate(-14deg)`, 'translateY(-26%) scale(1.2, 1.4)', 'none'],
    wear: ['none', big, `${big} rotateY(180deg)`, `${big} rotateY(360deg)`, `${big} rotateY(360deg)`, 'rotateY(360deg)'],
    ride: ['none', 'translateX(-46%) scale(1.15) rotate(-12deg)', 'translateX(46%) scale(1.15) rotate(12deg)', 'translateX(-20%) rotate(-7deg)', 'none'],
    fly: ['none', 'translateY(-48%) rotate(-12deg)', 'translateY(-88%) rotate(11deg)', 'translateY(-52%) rotate(-8deg)', 'none'],
    bounce: ['none', 'scale(1.3, 1.1)', `translateY(-14%) ${big}`, 'scale(1.3, 1.1)', `translateY(-14%) ${big}`, 'none'],
    yoyo: ['none', big, `${big} rotate(8deg)`, `${big} rotate(-8deg)`, big, 'none'],
    hug: ['none', `${big} rotate(-15deg)`, `${big} rotate(15deg)`, `${big} rotate(-15deg)`, `${big} rotate(15deg)`, 'none'],
    draw: ['none', big, `${big} rotate(-10deg)`, `${big} rotate(350deg)`, `${big} rotate(360deg)`, 'rotate(360deg)'],
    play: ['none', `${big} rotate(-13deg)`, `translateY(-12%) ${big} rotate(13deg)`, `${big} rotate(-13deg)`, `translateY(-12%) ${big} rotate(13deg)`, 'none'],
  };
  const props = {
    wear: ['none', 'translateY(-95%) rotate(180deg)', 'translateY(-95%) rotate(200deg)', 'rotate(360deg)'],
    bounce: ['none', 'translateY(-150%) rotate(180deg)', 'none', 'translateY(-150%) rotate(360deg)', 'none'],
    yoyo: ['none', 'translateY(75%) rotate(400deg)', 'translateY(-110%) rotate(0)', 'translateY(75%) rotate(400deg)', 'none'],
  };
  function act(el) {
    const { action } = deck[el.dataset.i].items[0];
    if (el.classList.contains('acting')) return;
    noise[action]();
    if (M.calm) return;
    el.classList.add('acting');
    const frames = list => list.map(transform => ({ transform, easing: 'ease-in-out' }));
    if (props[action]) el.querySelectorAll('.use').forEach(prop => prop.animate(frames(props[action]), 1000));
    el.firstElementChild.animate(frames(shows[action]), 1150).finished.catch(() => {}).then(() => el.classList.remove('acting'));
  }
  async function finish(again) {
    boundary();
    const id = ++run;
    $('play').hidden = true;
    printed = again === true;
    await parade(id);
    if (id === run) ticket();
  }
  function leaveWin() {
    run++;
    $('win').hidden = $('show').hidden = true;
    $('queue').replaceChildren();
    $('rain')?.remove();
    cancelAnimationFrame(reel.frame);
  }

  // The long ticket. It unrolls line by line on its own; her finger pulls it faster, and afterwards moves it up and down.
  const reel = { out: 0, up: 0, ends: [], long: 0, tall: 0, line: 0, rest: 0, frame: 0, y: null };
  // level 6 shuffles the baskets, so the prices are the ones of the basket that fits the purse
  const pricesOf = q => (q.options ? q.options.find(o => o.items === q.items) : q).prices;
  function receipt() {
    const shiny = round.stars() === 3;
    $('paper').className = shiny ? 'gold' : '';
    $('paper').innerHTML = `<div class="row head">${t(title)}</div>` + deck.map(q => q.items.map((item, i) =>
      `<div class="row"><i>${i ? '' : friend(q.who)}</i><i>${product(item.e)}</i><span>${t(item.name)}</span><b>${price(pricesOf(q)[i])}</b></div>`).join('')).join('')
      + `<div class="row total"><span>Total</span><b>${price(sum(deck.map(q => q.price)))}</b></div>`;
    const base = $('paper').getBoundingClientRect().top;
    reel.ends = [...$('paper').children].map(row => row.getBoundingClientRect().bottom - base);
    reel.long = $('paper').offsetHeight;
    reel.tall = $('reel').clientHeight - 16;
    $('unroll').style.height = reel.long + 'px';
    if (printed) reel.out = reel.long;
    reel.up = Math.min(reel.up, Math.max(0, reel.out - reel.tall));
  }
  function drawRoll() {
    const { out, long, up } = reel;
    $('unroll').style.transform = `translateY(${out - long - up}px)`;
    $('paper').style.transform = `translateY(${long - out}px)`;
    $('roll').style.transform = `translateY(${out - up - 4}px)`;
    $('roll').firstElementChild.style.transform = `scaleY(${1.35 - .6 * out / long})`;
  }
  function pull(px) {
    const before = reel.ends.filter(y => y <= reel.out).length;
    reel.out = Math.min(reel.long, reel.out + px);
    reel.up = Math.max(0, reel.out - reel.tall);
    if (reel.ends.filter(y => y <= reel.out).length > before) { rustle(.13, 3000 + Math.random() * 900, .2); M.sounds.tick(); }
    if (reel.out < reel.long || printed) return;
    printed = true;
    chord([1320, 1980, 2640], .1, .8);
    if (!M.calm) $('roll').animate([{ translate: '0 0' }, { translate: '0 12px' }, { translate: '0 -6px' }, { translate: '0 0' }], 420);
  }
  function unwind(now) {
    const dt = Math.min(50, now - (reel.last || now)) / 1000;
    reel.last = now;
    if (reel.y === null && now > reel.rest) {
      const goal = reel.ends[reel.line] ?? reel.long;
      pull(Math.min(goal - reel.out, 210 * dt));
      if (reel.out >= goal - .5) { reel.line = reel.ends.filter(y => y <= reel.out + 1).length; reel.rest = now + 110; }
    }
    drawRoll();
    if (!printed) reel.frame = requestAnimationFrame(unwind);
  }
  function ticket() {
    boundary();
    $('rain')?.remove();
    if (!firstVisit) $('queue').replaceChildren();
    $('show').classList.remove('party');
    $('show').classList.add('over');
    $('show').hidden = false;
    $('win').hidden = false;
    $('win-stars').innerHTML = M.starsHTML(round.stars());
    M.world.gift($('gift'), 'shop');
    if (firstVisit) return;
    Object.assign(reel, { out: 0, up: 0, line: 0, rest: 0, last: 0, y: null });
    if (M.calm) printed = true;
    receipt();
    reel.up = 0;
    drawRoll();
    if (!printed) reel.frame = requestAnimationFrame(unwind);
  }
  $('reel').addEventListener('pointerdown', e => {
    reel.y = e.clientY;
    try { $('reel').setPointerCapture(e.pointerId); } catch (err) { /* a finger that is already gone */ }
  });
  $('reel').addEventListener('pointermove', e => {
    if (reel.y === null) return;
    const dy = e.clientY - reel.y;
    reel.y = e.clientY;
    if (!printed && dy > 0) pull(dy * 1.5);
    else reel.up = Math.max(0, Math.min(reel.up - dy, reel.out - reel.tall));
    drawRoll();
  });
  for (const type of ['pointerup', 'pointercancel']) $('reel').addEventListener(type, () => {
    reel.y = null;
    reel.rest = performance.now() + 350;
    reel.line = reel.ends.filter(y => y <= reel.out + 1).length;
  });
  $('queue').onclick = e => {
    const b = e.target.closest('.walker');
    if (!b) return;
    poked = performance.now();
    act(b);
  };
  addEventListener('resize', () => {
    if ($('show').hidden) return;
    for (const el of $('queue').children) el.getAnimations().forEach(a => a.finish());
    settle();
    if (!$('win').hidden && !firstVisit) { receipt(); drawRoll(); }
  });

  function renderText() {
    $('title').textContent = t(title);
    document.title = t(title) + ' · Laboratorio Mellis';
    $('grid').innerHTML = levels.map(([label, sample, color], i) =>
      `<button class="level" data-level="${i + 1}" style="background:${color}"><span class="level-name">${t(label)}</span>
       <span class="level-sub">${i === 1 ? '50 c · ' + price(130) : sample}</span></button>`).join('');
    $('win-text').textContent = $('show-text').textContent = t(win);
    $('skip').ariaLabel = '⏩';
    $('win-pig').ariaLabel = $('again').ariaLabel = t(again);
    M.world.shadow($('for-prize'), 'shop');
    if (!$('play').hidden) renderQuestion();
    if (!$('win').hidden && !firstVisit) { receipt(); drawRoll(); }
  }
  $('pig-levels').innerHTML = $('pig').innerHTML = $('win-pig').innerHTML = pig;
  $('till').innerHTML = till;
  $('shopfront').innerHTML = friend(customers[0]) + product('🍦') + till + product('🍎') + friend(customers[1]);
  $('grid').onclick = e => {
    const b = e.target.closest('.level');
    if (b) { M.sounds.pop(); start(Number(b.dataset.level)); }
  };
  $('win-pig').onclick = () => { if (firstVisit) return; M.sounds.pop(); finish(true); };   // the parade again
  $('skip').onclick = () => { M.sounds.pop(); M.hush(); run++; ticket(); };
  $('line').onclick = repeat;
  $('task').onclick = () => { if (firstVisit && guide && !busy) M.speak(M.spoken(t(firstLine)), M.lang); };
  $('again').onclick = () => { M.sounds.pop(); start(level); };
  M.mountControls($('controls'));
  M.onLang(renderText);
  M.music.button($('music'));
  M.music.play('spring');
  if (firstVisit) {
    document.body.classList.add('first-visit');
    $('again').hidden = $('reel').hidden = true;
    $('win-pig').removeAttribute('role');
  }
  renderText();
  if (firstVisit) start(1);
  window.__shop = () => ({ current, level, done, busy, tray, choice, verdict, showing, fewest, stock, pal });
  window.__shop.finale = () => finish();   // the parade and the ticket of the round being played; saves nothing
})();
