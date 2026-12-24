// The kitchen: the pot, where whatever she throws in becomes a dish with a face that somebody eats, and the door of the fridge, where her
// postcards and the magnets stay wherever she moves them. What a dish does depends only on what is in it.
//   HouseKitchen(C) → { cook, fridge, away }      C: what the parts of the house share (house.js)
window.HouseKitchen = (C) => {
  const { M, W, k, t, esc, pick } = C, L = (ca, es, en) => ({ ca, es, en }), h = () => C.h;
  const T = {
    cook: L('Què cuinam?', '¿Qué cocinamos?', 'What shall we cook?'), who: L("Qui s'ho menja?", '¿Quién se lo come?', 'Who will eat it?'), stir: L('Remenau!', '¡Removed!', 'Stir!'),
    good: L('Boníssim!', '¡Buenísimo!', 'Delicious!'), hot: L('Crema!', '¡Pica!', 'Hot, hot!'), yuck: L('Ecs! Un calcetí!', '¡Puaj! ¡Un calcetín!', 'Yuck! A sock!'), sour: L('Que agre!', '¡Qué ácido!', 'So sour!'),
    fridge: L('Aquí hi penjarem les vostres postals!', '¡Aquí colgaremos vuestras postales!', 'We will hang your postcards here!'), card: L('Una postal', 'Una postal', 'A postcard'),
  };
  const FOOD = [['🍅', '#ff6b57'], ['🥕', '#ffa43d'], ['🧀', '#ffe066'], ['🍓', '#ff7fa8'], ['🍫', '#a8683c'], ['🐟', '#8fd3f0'], ['🌶️', '#ff3b30'], ['🍋', '#fff05a'], ['🥦', '#7ed957'], ['🧦', '#a78bfa']];
  const mix = (all) => { const n = all.map((i) => FOOD[i][1].slice(1).match(/../g).map((x) => parseInt(x, 16))); return `rgb(${[0, 1, 2].map((i) => Math.round(n.reduce((s, c) => s + c[i], 0) / n.length)).join(',')})`; };
  // A bowl with a face, and what she threw in peeping out
  const dish = (all) => `<svg viewBox="0 0 120 110" aria-hidden="true"><g font-size="34" text-anchor="middle">${all.map((i, n) => `<text x="${60 + (n - (all.length - 1) / 2) * 32}" y="${n % 2 ? 40 : 46}">${FOOD[i][0]}</text>`).join('')}</g><ellipse cx="60" cy="50" rx="52" ry="12" fill="${mix(all)}" stroke="#3a3a5c" stroke-width="4"/><path d="M8 50 Q10 98 42 102 H78 Q110 98 112 50 Q60 74 8 50 Z" fill="#fff" stroke="#3a3a5c" stroke-width="4" stroke-linejoin="round"/><circle cx="44" cy="78" r="4.500" fill="#3a3a5c"/><circle cx="76" cy="78" r="4.500" fill="#3a3a5c"/><path d="M52 84 q8 9 16 0" fill="#ff7f9f" stroke="#3a3a5c" stroke-width="3" stroke-linejoin="round"/><path class="steam" d="M34 20 q-7 -8 0 -15 M86 20 q7 -8 0 -15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;

  // ---------- The pot, big: two or three things in, a stir, and out comes a dish ----------
  function cook() {
    if (h().big) return;
    C.big.untag(); C.big.unrack();
    const mine = h(), LK = mine.look, inside = [];
    let done = false;
    LK.className = 'h-big b-cook';
    LK.innerHTML = `<button type="button" class="x" aria-label="${esc(t(C.T.close))}">✕</button><div class="hb-twins">${[0, 1].map((i) => `<span class="h-twin p-hold" data-twin="${i}">${C.folk.rig(i)}</span>`).join('')}</div>
      <button type="button" class="ck-pot" data-stir aria-label="${esc(t(T.stir))}">${C.R.POT('#cfefff')}<i class="ck-spoon" aria-hidden="true">🥄</i></button><div class="ck-row">${FOOD.map(([e], i) => `<button type="button" data-food="${i}" aria-label="${e}">${e}</button>`).join('')}</div>`;
    C.hats.draw();
    const pot = LK.querySelector('.ck-pot'), soup = LK.querySelector('.soup'), kids = LK.querySelectorAll('.hb-twins .h-twin');
    const stir = async () => {
      if (done || inside.length < 2) { M.sounds.boing(); W.make('hop', pot, true); return; }
      done = true;
      LK.classList.add('stir'); LK.querySelectorAll('.kid').forEach((x) => M.face(x, 'laugh'));
      for (let i = 0; i < 6; i++) W.note(200 + i * 45, i * 0.16, 0.14, 'sine', 0.16, 260 + i * 60);
      W.bits(pot, ['🫧', '💨', '✨'], 12, { up: true });
      C.after(M.calm ? 200 : 1300, () => { if (h().big !== big) return; big.quick = true; C.big.shut(); M.sounds.match(); serve(inside); });
    };
    const big = (mine.big = {
      quick: true,
      tap(e) {
        const f = e.target.closest('[data-food]');
        if (!f) { if (e.target.closest('[data-stir]')) stir(); return; }
        if (done || f.classList.contains('gone')) return;
        const i = +f.dataset.food;
        inside.push(i); f.classList.add('gone');
        M.sounds.pop();
        const who = kids[inside.length % 2], full = inside.length === 3;
        who.classList.add('p-up'); C.after(500, () => who.classList.remove('p-up'));
        M.face(who.querySelector('.kid'), { 6: 'surprised', 9: 'dizzy', 4: 'love', 7: 'wink' }[i] || 'happy');
        M.fly(f, pot, { html: FOOD[i][0], ms: 480, lift: 90, spin: 300 }).then(() => {
          if (h() !== mine || mine.big !== big) return;
          soup.setAttribute('fill', mix(inside)); W.note(420, 0, 0.16, 'sine', 0.2, 180); W.make('hop', pot, true); W.bits(pot, i === 6 ? ['🔥'] : i === 9 ? ['🪰', '💚'] : ['💧', '🫧'], 6, { up: true });
          LK.classList.toggle('ready', inside.length > 1);
          if (inside.length === 2) k.say(T.stir);
          if (full) C.after(450, stir);
        });
      },
    });
    C.over(true);
    C.big.faces('starry');
    k.say(T.cook);
  }

  // ---------- The dish on the table: she takes it to whoever she likes ----------
  function serve(inside) {
    away();
    const n = 2, side = C.folk.side(), el = document.createElement('button'), d = { el, room: n, x: side ? 72 : 36, y: side ? 80 : 87.5, inside: [...inside] };
    el.type = 'button'; el.className = 'h-dish'; el.innerHTML = dish(inside); el.setAttribute('aria-label', '🍲');
    h().layer.append(el); h().dish = d;
    place(d);
    if (!M.calm) el.firstElementChild.animate([{ transform: 'translate(0, -160%) rotate(-200deg) scale(.4)' }, { transform: 'scale(1.2, .8)', offset: 0.8 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' });
    C.say(T.who);
    grip(d);
    // somebody smells it from the garden
    C.after(1600, () => { if (h().dish === d) C.folk.visit(null, (g) => { C.folk.walk(g, side ? 88 : 80, side ? 97 : 95); W.bits(g.el, ['👃', '😋'], 4, { up: true }); }); });
  }
  const place = (d) => { const w = h().stage.clientWidth, v = h().stage.clientHeight; d.el.style.transform = `translate(${((d.room + d.x / 100) * w).toFixed(1)}px, ${((d.y / 100) * v).toFixed(1)}px) translate(-50%, -100%)`; };
  function grip(d) {
    d.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, home = [d.x, d.y];
      let far = false;
      try { d.el.setPointerCapture(e.pointerId); } catch (err) { /* a finger that has already gone */ }
      const mv = (ev) => { if (!far && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; if (!far) { far = true; d.el.classList.add('held'); M.sounds.pop(); } const b = h().stage.getBoundingClientRect(); d.x = ((ev.clientX - b.left + h().line.scrollLeft) / b.width - d.room) * 100; d.y = ((ev.clientY - b.top) / b.height) * 100 + 5; place(d); C.folk.all().forEach((a) => a.el.classList.toggle('want', C.under(ev.clientX, ev.clientY) === a)); };
      const end = (ev) => {
        ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => d.el.removeEventListener(n, n === 'pointermove' ? mv : end));
        if (!h() || h().dish !== d) return;
        d.el.classList.remove('held'); C.folk.all().forEach((a) => a.el.classList.remove('want'));
        // a tap gives it to the one who sits nearest
        const a = far ? C.under(ev.clientX, ev.clientY) : C.folk.all().filter((q) => q.room === h().at && q.kind === 'twin').sort((p, q) => Math.abs(p.x - d.x) - Math.abs(q.x - d.x))[0];
        if (a) { away(); taste(a, d.inside); } else { [d.x, d.y] = home; place(d); M.sounds.boing(); }
      };
      d.el.addEventListener('pointermove', mv); d.el.addEventListener('pointerup', end); d.el.addEventListener('pointercancel', end);
    });
  }
  function away() { if (h() && h().dish) { h().dish.el.remove(); h().dish = null; } }
  // What each one thinks of it
  function taste(a, inside) {
    const F = C.folk, has = (i) => inside.includes(i), odd = has(9), hot = has(6), sour = has(7);
    F.prop(a, dish(inside)); F.pose(a, a.place && /sofa|read|seesaw/.test(a.place.id) && 'sit', 'eat'); F.face(a, 'tongue');
    [0, 170, 340, 510].forEach((d) => C.after(d, () => W.note(180 + Math.random() * 90, 0, 0.07, 'square', 0.07)));
    const end = (face, bits, line, move) => { F.prop(a); F.pose(a, a.place && /sofa|read|seesaw/.test(a.place.id) && 'sit', move === 'hot' && 'up'); F.face(a, face); W.bits(a.el, bits, 10, { up: true }); if (line) k.say(line); if (move === 'hot') { if (!M.calm) a.bod.animate([0, 1, 2, 3, 4, 5, 6].map((i) => ({ translate: `${i % 2 ? 5 : -5}% ${i % 2 ? -14 : 0}%` })), { duration: 900 }); M.sounds.whoosh(); } else W.make(move || 'hop', a.bod, true); F.soon(a, 3000, () => { F.pose(a, a.place && /sofa|read|seesaw/.test(a.place.id) && 'sit'); F.face(a, 'happy'); }); };
    F.soon(a, 1100, () => {
      if (a.kind === 'mon') { M.sounds.raspberry(); end('', odd || hot ? ['💛', '😍', '🤤'] : ['😋', '💛'], T.good, 'dance'); C.after(900, () => a.el.isConnected && F.trick(a)); return; }     // they like everything, and socks most of all
      if (a.kind === 'cat') { if (has(5) && !odd && !hot) end('', ['💛', '🐟', '🎵'], T.good, 'spin'); else { M.sounds.sneeze(); end('', ['🙄', '💨'], null, 'wave'); F.walk(a, a.x > 50 ? a.x - 25 : a.x + 25, a.y); } return; }
      if (hot) end('surprised', ['🔥', '🔥', '💨'], T.hot, 'hot'); else if (odd) { M.sounds.raspberry(); end('dizzy', ['🤢', '🧦'], T.yuck, 'wave'); } else if (sour) { M.sounds.sneeze(); end('wink', ['🍋', '⚡'], T.sour, 'wave'); } else { M.sounds.match(); end('love', ['😋', '💛', '⭐'], T.good, 'hop'); }
    });
  }

  // ---------- The door of the fridge: everything on it moves with a finger, and stays ----------
  const NAME = [...'MELLIS'].map((c, i) => [c, ['#ff5f7e', '#ffb800', '#2ec4b6', '#3a86ff', '#9b5de5', '#ff8c42'][i]]), SHAPES = ['⭐', '❤️', '🐟', '🍓'];
  const num = (v) => typeof v === 'number' && v >= 0 && v <= 100;
  const spot = (v) => (Array.isArray(v) && num(v[0]) && num(v[1]) ? v : null);
  function fridge() {
    if (h().big) return;
    C.big.untag(); C.big.unrack();
    const mine = h(), LK = mine.look, P = window.Postcard, all = P.list(), own = C.mine(), mag = Array.isArray(own.mag) ? own.mag : [], side = C.folk.side(), cols = side ? 4 : all.length > 6 ? 3 : 2, rows = Math.max(1, Math.ceil(all.length / cols)), door = mine.root.querySelector('.s-fridge');
    const card = (c, i) => { const p = spot(c.at) || [(i % cols + 0.5) * (100 / cols), 30 + (Math.floor(i / cols) + 0.5) * (66 / rows)]; return `<button type="button" class="fd-card" data-card="${i}" aria-label="${esc(t(T.card))}" style="left:${p[0]}%;top:${p[1]}%;--w:${side ? 21 : cols === 3 ? 30 : 43}%;--r:${(i * 29) % 13 - 6}deg"><img src="${c.img}" alt="" draggable="false"><i style="--c:${NAME[i % 6][1]}"></i></button>`; };
    const small = (html, i) => { const p = spot(mag[i]) || (i < 6 ? [side ? 28 + i * 9 : 13 + i * 15, 10] : [[8, 32, 62, 92][i - 6], side ? 24 : 19]); return `<button type="button" class="fd-mag" data-mag="${i}" aria-label="${esc(html.replace(/<[^>]+>/g, ''))}" style="left:${p[0]}%;top:${p[1]}%;--r:${(i * 37) % 21 - 10}deg">${html}</button>`; };
    LK.className = 'h-big b-door';
    LK.innerHTML = `<button type="button" class="x" aria-label="${esc(t(C.T.close))}">✕</button><div class="fd" data-door>${all.map(card).join('')}${NAME.map(([c, color], i) => small(`<b style="color:${color}">${c}</b>`, i)).join('')}${SHAPES.map((e, i) => small(`<b>${e}</b>`, i + 6)).join('')}</div>`;
    const big = (mine.big = { quick: true, tap() {}, stop() { door.classList.remove('open'); C.again('fridge'); } });
    C.over(true);
    W.note(240, 0, 0.3, 'triangle', 0.12, 420);
    if (!M.calm) LK.querySelector('.fd').animate([{ transform: 'perspective(900px) rotateY(-50deg) scale(.6)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3, 1.2, .5, 1)' });
    if (!all.length) C.say(T.fridge);
    const box = LK.querySelector('.fd');
    let top = 10;
    box.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.fd-card, .fd-mag');
      if (!el) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, r = box.getBoundingClientRect(), from = [parseFloat(el.style.left), parseFloat(el.style.top)];
      let far = false, at = from;
      el.style.zIndex = ++top;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* a finger that has already gone */ }
      const mv = (ev) => { if (!far && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; if (!far) { far = true; el.classList.add('held'); M.sounds.pop(); } at = [Math.max(4, Math.min(96, from[0] + ((ev.clientX - x0) / r.width) * 100)), Math.max(5, Math.min(95, from[1] + ((ev.clientY - y0) / r.height) * 100))].map((v) => Math.round(v * 10) / 10); el.style.left = `${at[0]}%`; el.style.top = `${at[1]}%`; };
      const end = () => {
        ['pointermove', 'pointerup', 'pointercancel'].forEach((n) => el.removeEventListener(n, n === 'pointermove' ? mv : end));
        el.classList.remove('held');
        if (mine !== h() || mine.big !== big) return;
        const i = +(el.dataset.card || el.dataset.mag);
        if (far) { M.sounds.clink(); if (el.dataset.card) P.place(all[i], at); else { const now = C.mine(), list = Array.isArray(now.mag) ? [...now.mag] : []; for (let j = 0; j < 10; j++) list[j] = list[j] || null; list[i] = at; C.keep({ mag: list }); } return; }
        if (el.dataset.card) P.big(i, () => { if (h() === mine && mine.big === big) { big.closing = false; C.big.shut().then(fridge); } }); else { M.sounds.pop(); if (i < 6) W.note(330 + i * 70, 0, 0.3, 'triangle', 0.16); W.make(pick(['hop', 'spin']), el.firstElementChild, true); }
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  }
  return { cook, fridge, away, place: () => { if (h().dish) place(h().dish); }, taste };
};
