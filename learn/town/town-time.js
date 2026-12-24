// "El meu poble", mission 6: abans i ara. She stands in the town's own square, and a crank takes it back in time: as she turns it, forwards
// or backwards, things change one by one where they stand (town-era.js). She looks, finds what cannot be there yet, and puts in order
// what did the same job. At the end Grandma's own years go by on her bench, and a real question to ask at home.
(function () {
  const TK = window.TK, M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART, T = window.TOWN, E = window.TOWN_ERA, { r, c, p, NO, thin, INK } = A;
  const L = (ca, es, en) => ({ ca, es, en });
  const { sfx, on, wait, $ } = TK;
  const X = {
    crank: L('Gira la manovella i viatja en el temps!', '¡Gira la manivela y viaja en el tiempo!', 'Turn the crank and travel in time!'),
    touch: L('La mateixa plaça! Toca les coses i mira com han canviat.', '¡La misma plaza! Toca las cosas y mira cómo han cambiado.', 'The same square! Tap things and see how they have changed.'),
    stray: L("Alerta! Aquí s'han colat coses d'ara. Troba-les!", '¡Atención! Aquí se han colado cosas de ahora. ¡Encuéntralas!', 'Watch out! Things from today have sneaked in here. Find them!'),
    thenHow: L('Pensa si ja existia quan la padrina era petita.', 'Piensa si ya existía cuando la abuela era pequeña.', 'Think: did it exist when Grandma was little?'),
    notYet: L('En aquell temps encara no n\'hi havia!', '¡En aquel tiempo todavía no había!', 'There weren\'t any in those days!'),
    order: L("Ordena-ho: primer el més antic i al final el d'ara.", 'Ordénalo: primero lo más antiguo y al final lo de ahora.', 'Put them in order: the oldest first and today\'s last.'),
    gran: L('La padrina també va ser petita, en aquesta mateixa plaça.', 'La abuela también fue pequeña, en esta misma plaza.', 'Grandma was little once too, in this very square.'),
    ask: L('Fes aquesta pregunta a una persona gran de casa.', 'Haz esta pregunta a una persona mayor de casa.', 'Ask an older person at home this question.'),
  };
  const { ERA } = E, lim = E.lim;

  // ---------- small drawings (60 × 60), for the order, for what sneaks in and for the square in each time ----------
  const wheel = (x, y, R, sp = 6) => c(x, y, R, 'none', 'stroke="#8a5a38" stroke-width="3"') + Array.from({ length: sp }, (_, i) => p(`M${x} ${y}L${(x + Math.cos(i * 6.283 / sp) * R).toFixed(1)} ${(y + Math.sin(i * 6.283 / sp) * R).toFixed(1)}`, 'none', 'stroke="#8a5a38" stroke-width="1.600"')).join('');
  const tyre = (x, y, R) => c(x, y, R, INK) + c(x, y, R * .45, '#cfd8e6', thin);
  const IT = {
    cart: wheel(20, 44, 12) + wheel(46, 44, 12) + p('M6 24h50l-4 14H10z', '#c98b5a') + p('M10 31h42M22 24v14M38 24v14', 'none', thin) + p('M12 24c6-10 32-10 38 0', '#f3cf7a'),
    sixty: tyre(17, 46, 7) + tyre(45, 46, 7) + p('M4 44V34c2-4 8-5 12-6 4-10 22-12 28 0 6 0 12 2 12 8v8z', '#ff6b4a') + p('M19 28c4-6 9-7 11-7v8H19zM33 21c4 0 8 3 9 8h-9z', '#dff3ff', thin) + c(53, 37, 2, '#ffe66b', thin),
    ecar: tyre(17, 46, 7) + tyre(43, 46, 7) + p('M3 44V33l9-3 10-11h18l11 12 6 3v10z', '#3ec6b8') + p('M15 30l8-8h7v8zM33 22h6l7 8H33z', '#dff3ff', thin) + p('M32 34l-4 6h6l-3 6', 'none', 'stroke="#fff" stroke-width="2.200"') + p('M57 38c4 0 1-14 1-20M55 12h6v6h-6z', '#fff'),
    letter: p('M8 20h36l6 6v24H8z', '#fff6dd') + p('M14 28h26M14 34h24M14 40h18', 'none', thin) + p('M52 4C42 10 34 24 32 38c8-4 18-16 20-34z', '#8ecae6') + p('M52 4L30 42', 'none') + c(40, 45, 3.500, '#e5383b', thin),
    dial: p('M12 24c0-10 36-10 36 0v6H40v-5H20v5h-8z', INK) + p('M14 32h32l8 20H6z', '#2f3550') + c(30, 41, 9, '#f6f1e6') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => c(30 + Math.cos(i * .785) * 6, 41 + Math.sin(i * .785) * 6, 1.300, INK, NO)).join('') + c(30, 41, 2, '#e5383b', NO),
    mobile: r(18, 5, 24, 50, '#2a2f45', 5) + r(21, 10, 18, 37, '#8fd6ff', 1, thin) + [0, 1, 2, 3, 4, 5].map((i) => r(23 + (i % 3) * 5, 13 + Math.floor(i / 3) * 6, 4, 4, ['#ff6fb5', '#ffd23f', '#5fbf6a'][i % 3], 1, NO)).join('') + c(30, 51, 1.600, '#fff', NO),
    board: p('M6 30h48v22H6z', '#cfc4b0') + p('M10 34h40v12H10z', '#7fd3f0') + p('M18 34l8-18h16l-6 18z', '#c98b5a') + p('M24 21h15M22 25h15M21 29h15', 'none', thin) + p('M14 37c8-5 14 4 24 0v7H16z', '#fff') + c(44, 38, 2.500, '#fff', thin) + c(47, 34, 1.800, '#fff', thin),
    wringer: r(12, 24, 32, 28, '#e8f3f7', 4) + p('M16 52v5M40 52v5M12 32h32', 'none') + c(28, 42, 5, '#bfe6f7') + r(10, 10, 36, 5, '#c98b5a', 2) + r(10, 16, 36, 5, '#c98b5a', 2) + p('M46 13h6v8', 'none', 'stroke-width="2.400"') + p('M20 15.500c4 6 12 2 14 9', 'none', 'stroke="#ff8fab" stroke-width="3"'),
    washer: r(10, 6, 40, 48, '#fff', 4) + p('M10 16h40', 'none') + c(17, 11, 2, '#3a86ff', thin) + r(32, 9, 14, 4, '#2a2f45', 1, NO) + c(30, 35, 13, '#cfd8e6') + c(30, 35, 9, '#8fd6ff') + p('M23 36q4-4 7 0t7 0', 'none', 'stroke="#fff" stroke-width="2.400"'),
    quill: p('M50 4C34 8 22 24 20 44c14-4 28-22 30-40z', '#fff') + p('M50 4L16 52', 'none') + p('M8 42h16l2 14H6z', '#2f3550') + r(9, 38, 14, 5, '#5d6b82', 1),
    typewriter: r(16, 6, 28, 20, '#fff', 1) + p('M20 11h18M20 15h14', 'none', thin) + r(8, 22, 44, 8, INK, 3) + p('M10 30h40l6 24H4z', '#5d8a7d') + [0, 1, 2].map((j) => [0, 1, 2, 3, 4, 5].map((i) => c(14 + i * 6.400 - j, 36 + j * 6, 2.200, '#f6f1e6', thin)).join('')).join(''),
    laptop: r(10, 10, 40, 28, '#2a2f45', 3) + r(13, 13, 34, 22, '#8fd6ff', 1, thin) + p('M4 40h52l-3 8H7z', '#cfd8e6') + p('M24 43h12', 'none') + p('M19 28l6-7 5 5 4-3 6 6z', '#5fbf6a', thin),
    radio: p('M8 52V26C8 4 52 4 52 26v26z', '#a8703f') + p('M16 40V26c0-12 28-12 28 0v14z', '#f3dcb7') + p('M23 18v22M30 16v24M37 18v22', 'none', thin) + c(20, 46, 3, '#ffe7a0', thin) + c(40, 46, 3, '#ffe7a0', thin),
    bwtv: r(6, 16, 48, 32, '#a8703f', 4) + r(11, 20, 28, 24, '#cfcfd6', 6) + c(25, 30, 4, '#8a8a96', thin) + p('M18 42c1-8 13-8 14 0z', '#6b6b78', thin) + c(46, 26, 2.600, '#ffe7a0', thin) + c(46, 34, 2.600, '#ffe7a0', thin) + p('M30 16L20 4M30 16L42 5M14 48l-3 8M46 48l3 8', 'none', 'stroke-width="2"'),
    flattv: r(3, 10, 54, 33, '#22263a', 2) + r(6, 13, 48, 27, '#5fbf6a', 1, thin) + r(6, 13, 48, 12, '#8fd6ff', 1, thin) + c(44, 19, 4, '#ffd23f', NO) + p('M12 40c4-12 10-12 14 0M30 40c4-8 10-8 14 0', '#ff6fb5', thin) + p('M30 43v6M20 51h20', 'none', 'stroke-width="2.600"'),
    hearth: p('M4 56V14h52v42H46V28H14v28z', '#c97b4a') + p('M14 56V28h32v28z', '#3a2018') + p('M22 54c-3-10 6-12 7-20 8 6 12 12 8 20z', '#ff9f1c', NO) + p('M27 54c0-6 4-6 4-11 4 4 4 8 2 11z', '#ffe066', NO) + p('M20 55h22', 'none', 'stroke="#8a5a38" stroke-width="4"') + p('M22 34h16c0 9-16 9-16 0zM30 28v6', '#5d6b82'),
    gas: r(6, 26, 34, 30, '#fff', 2) + r(10, 36, 26, 16, '#cfd8e6', 1, thin) + [12, 19, 26, 33].map((x) => c(x, 31, 1.800, INK, NO)).join('') + p('M12 24h8M26 24h8', 'none', 'stroke-width="2.600"') + p('M13 22c0-4 2-4 2-7 3 3 3 5 2 7M27 22c0-4 2-4 2-7 3 3 3 5 2 7', '#5ab8ff', thin) + p('M44 54V34c0-6 12-6 12 0v20z', '#ff7a1a') + r(48, 24, 4, 6, '#8a93a8', 1),
    hob: p('M4 40h52v6H4z', '#5d6b82') + p('M10 26h40l6 14H4z', '#22263a') + `<ellipse cx="21" cy="33" rx="8" ry="3.500" fill="none" stroke="#ff6b4a" stroke-width="2"/><ellipse cx="41" cy="33" rx="7" ry="3" fill="none" stroke="#8a93a8"/>` + p('M12 14h20v14c0 4-20 4-20 0z', '#cfd8e6') + p('M32 18h12', 'none', 'stroke-width="3"') + p('M17 9q3-4 0-7M25 9q3-4 0-7', 'none', 'stroke="#9fb2c8"'),
    gramophone: r(8, 40, 36, 14, '#a8703f', 2) + `<ellipse cx="26" cy="39" rx="15" ry="4" fill="${INK}"/>` + p('M30 36c6-4 4-12 0-18C24 8 40-2 56 6c2 12-6 22-18 16', '#f2b84b') + `<ellipse cx="49" cy="12" rx="6" ry="11" transform="rotate(-38 49 12)" fill="#c97b1a"/>` + p('M44 48h8v-6', 'none', 'stroke-width="2.600"'),
    turntable: p('M6 24L12 6h42l-6 18z', '#ff8fab') + r(4, 24, 48, 24, '#ffb703', 3) + `<ellipse cx="24" cy="33" rx="15" ry="6.500" fill="${INK}"/><ellipse cx="24" cy="33" rx="4" ry="1.800" fill="#e5383b"/>` + p('M45 28v6l-10 3', 'none', 'stroke-width="2.200"') + p('M8 44h14', 'none', thin),
    phones: p('M10 36C8 4 52 4 50 36', 'none', 'stroke-width="7"') + p('M10 36C8 4 52 4 50 36', 'none', 'stroke="#9b5de5" stroke-width="4"') + r(4, 32, 12, 20, '#9b5de5', 5) + r(44, 32, 12, 20, '#9b5de5', 5) + p('M24 44q6-6 12 0M27 49q3-3 6 0', 'none', 'stroke="#3a86ff" stroke-width="2.200"'),
    scooter: p('M46 46L40 10h-8', 'none', 'stroke-width="5"') + p('M46 46L40 10h-8', 'none', 'stroke="#5dd39e" stroke-width="2.400"') + p('M12 46h28', 'none', 'stroke-width="6"') + p('M12 46h28', 'none', 'stroke="#5dd39e" stroke-width="3"') + tyre(12, 49, 6) + tyre(47, 49, 6) + c(42, 18, 2, '#ffe66b', thin),
    solar: p('M8 44L18 14h38L46 44z', '#2f62c4') + p('M14 27h37M11 36h37M31 14L21 44M43 14L33 44', 'none', 'stroke="#cfe0ff" stroke-width="1.600"') + p('M26 44v8M40 44v8', 'none', 'stroke-width="2.400"'),
    drone: r(20, 24, 20, 12, '#5d6b82', 5) + p('M20 26L8 18M40 26l12-8M22 36l-4 7M38 36l4 7', 'none', 'stroke-width="2.600"') + `<g class="rotor"><ellipse cx="8" cy="17" rx="9" ry="2.600" fill="#cfd8e6"/><ellipse cx="52" cy="17" rx="9" ry="2.600" fill="#cfd8e6"/></g>` + c(30, 32, 3, '#e5383b', thin),
    traffic: p('M30 60V44', 'none', 'stroke-width="5"') + r(19, 4, 22, 42, '#2a2f45', 5) + c(30, 13, 5, '#e5383b', thin) + c(30, 25, 5, '#ffd23f', thin) + c(30, 37, 5, '#2ad16a', thin),
    plane: p('M4 32c8-6 34-8 44-6 8 1 10 6 4 8-10 3-38 4-48-2z', '#fff') + p('M8 30L2 16h7l9 12z', '#3a86ff') + p('M24 32l-8 16h8l16-15z', '#3a86ff') + p('M20 29h22', 'none', 'stroke-dasharray="2 3" stroke-width="2"') + p('M46 27l5 2', 'none'),
  };
  const pic = (id) => A.svg(60, 60, IT[id]);
  TK.oldPics = IT;
  // ---------- the crank: half a turn takes her from today to a long time ago, and the three times are marked on its way ----------
  const CRANK = () => `<div class="crankrow">${ERA.map((e) => `<button class="erab e-${e}${ERA[Math.round(E.dial)] === e ? ' on' : ''}" data-e="${e}">${M.t(T.ERAS[e])}</button>`).join('')}<div class="crank" id="crank"><svg viewBox="0 0 200 104" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p('M6 104a94 94 0 0 1 188 0z', '#c98b5a')}${p('M22 104a78 78 0 0 1 156 0', 'none', 'stroke="#8a5a38" stroke-width="15"')}${p('M22 104a78 78 0 0 1 156 0', 'none', `stroke="#f3dcb7" stroke-width="10"`)}${Array.from({ length: 17 }, (_, i) => { const a = i * Math.PI / 16, z = i % 8 ? 2 : 6.500; return c(100 + Math.cos(a) * 78, 104 - Math.sin(a) * 78, z, i % 8 ? '#8a5a38' : '#ffd23f', i % 8 ? NO : 'stroke-width="2.400"'); }).join('')}<g class="crank-w">${p('M100 104h78', 'none', 'stroke-width="13"') + p('M100 104h78', 'none', 'stroke="#9fb0c8" stroke-width="8"') + c(178, 104, 17, '#e5383b') + c(173, 99, 5, '#ff9a90', NO)}</g>${c(100, 104, 17, '#8a93a8')}</g></svg></div></div>`;
  const turnCrank = () => { const w = document.querySelector('.crank-w'); if (w && E.on) w.style.transform = `rotate(${-E.on.want * 90}deg)`; };
  function wireCrank(t) {
    const k = t.querySelector('#crank'); let id = null, last = 0, acc = 0, from = 0;
    const ang = (e) => { const b = k.getBoundingClientRect(); return Math.atan2(b.bottom - e.clientY, e.clientX - b.left - b.width / 2); };
    k.addEventListener('pointerdown', (e) => { if (!E.on) return; id = e.pointerId; last = ang(e); from = Math.round(E.on.want); E.on.done = null; k.classList.add('held'); try { k.setPointerCapture(id); } catch { /* the finger is gone */ } });
    k.addEventListener('pointermove', (e) => { const sq = E.on; if (e.pointerId !== id || !sq) return; let d = ang(e) - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last += d; acc += Math.abs(d); if (acc > .1) { acc = 0; sfx.crank(); } sq.max = .6; sq.want = lim(sq.want + d / (Math.PI / 2), 0, 2); turnCrank(); E.wake(); });
    const up = (e) => { if (e.pointerId !== id) return; id = null; k.classList.remove('held'); if (!E.on) return; const w = E.on.want, d = w - from; E.spin(Math.abs(d) > .15 ? (d > 0 ? Math.ceil(w - .15) : Math.floor(w + .15)) : from, 1500); }; // a short turn is enough: it goes on to the next time
    k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up);
    t.querySelectorAll('.erab').forEach((b) => b.addEventListener('click', () => { M.sounds.pop(); if (E.on) E.spin(ERA.indexOf(b.dataset.e), 2300); }));
    turnCrank();
  }

  TK.lesson(6, {
    icon: '🕰️', name: L('Abans i ara', 'Antes y ahora', 'Then and now'), gift: () => A.person('old'),
    async start(again) {
      const deal = this.deal = C.timeDeal(), N = 5, map = TK.map;
      this.now = { step: 'look' };
      const square = (o) => { const z = E.open(map, { dial: E.dial, ...o }); z.turned = turnCrank; map.hold(false); return z; };
      E.dial = 0;
      const sq = square();
      // three neighbours stroll about, in the clothes of each time
      TK.crowd(3, ['old', 'oldman']).forEach(E.dressed);
      // she travels: every thing says what it was then
      const seen = new Set(), eras = new Set(['now']);
      const still = () => E.on && E.dial === E.on.want && E.dial % 1 === 0;
      let go1 = null, called = false, about = null;      // about: the thing the board speaks of
      const ready = () => { if (!called && go1 && eras.size === 3 && seen.size >= (again ? 0 : 4)) { called = true; TK.go(go1); } };
      const tap = (el) => { el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); };
      TK.touch = { tap: (id, n, q) => { const g = still() && E.hit(q); if (!g || !g.k) return; const era = ERA[E.dial]; M.sounds.pop(); about = g.k; seen.add(g.k + era); tap(g.el); TK.ask(T.SPOTS[g.k][era], { face: 'old' }); ready(); } };
      // the board goes with the time: what that same thing is like now
      sq.changed = (e) => { eras.add(e); if (about) TK.ask(T.SPOTS[about][e], { face: 'old', quiet: ERA[Math.round(sq.want)] !== e }); else if (eras.size === 2 && !seen.size) TK.ask(X.touch, { face: 'old' }); ready(); };
      TK.ask(X.crank, { face: 'old' });
      TK.tray(CRANK, wireCrank);
      if (!again) { const b = $('crank').getBoundingClientRect(), k = b.width * .39, z = b.left + b.width / 2 - 14; this.f = TK.finger(z + k, b.bottom - 14, z, b.bottom - k - 10, { ms: 1300, times: 3 }); $('crank').addEventListener('pointerdown', () => this.f && this.f.stop(), { once: true }); }
      await on(new Promise((ok) => { go1 = ok; ready(); }));
      TK.touch = null;
      // what cannot be there yet
      for (const [i, st] of deal.stray.entries()) {
        this.now = { step: 'stray', ids: st.ids, era: st.era, i };
        TK.dots(i, N);
        const left = new Set(st.ids), c0 = map.spot('square', 52, 30);
        TK.ask(X.stray, { face: 'old' });
        TK.hint(() => TK.ask(X.thenHow, { face: 'old' }));
        TK.tray(() => `<div class="finds">${st.ids.map((id) => `<span class="${left.has(id) ? '' : 'got'}">${left.has(id) ? '?' : pic(id)}</span>`).join('')}</div>`);
        square({ strays: st.ids });
        const stray = (id) => map.objs.querySelector(`.stray[data-id="${id}"]`), show = (id) => { const [dx, dy, up] = E.HIDE[id], q = map.spot('square', dx, dy); return map.look(q.x, q.y - up * .6, { rest: null }); };
        // there first; then once round the square, so that she knows there is more of it than she sees
        await on(E.spin(ERA.indexOf(st.era), 2000));
        map.host.classList.add('odd'); E.on.free = true;
        for (const x of [-70, 84, 0]) { await on(map.look(c0.x + x, c0.y, { ms: 750, rest: null })); await wait(M.calm ? 60 : 200); }
        const take = async (id) => { left.delete(id); stray(id).classList.add('gone'); sfx.magic(); TK.drawTray(); await TK.tell(X.notYet, { face: 'old' }); };
        while (left.size) {
          const g = await on(new Promise((ok) => { TK.touch = { tap: (b, n, q) => { const h = TK.free() && E.hit(q); if (h) { TK.touch = null; ok(h); } } }; }));
          if (g.stray) { await take(g.stray); if (left.size) TK.ask(X.stray, { face: 'old', quiet: true }); continue; }
          const { reveal } = await TK.wrong('stray' + i, g.el);
          if (reveal) { const one = [...left][0]; await on(show(one)); stray(one).classList.add('look'); await wait(1100); await take(one); }
        }
        TK.hint(null);
      }
      // what did the same job, from the oldest to today's
      TK.tray('');
      for (const [i, o] of deal.orders.entries()) {
        const set = T.ORDERS.find((x) => x.id === o.id), right = set.items.map((x) => x[0]);
        this.now = { step: 'order', right, i };
        TK.dots(2 + i, N);
        let put = [null, null, null];
        const name = (id) => M.t(set.items.find((x) => x[0] === id)[1]);
        E.close(); $('scene').hidden = false; $('scene').innerHTML = '<div class="line" id="line"></div>';
        const line = $('line');
        const words = () => `${M.t(set.say)}. ${M.t(X.order)}`;
        let send = null, sure = false;
        const paintLine = (cls = '') => {
          line.className = 'line ' + cls;
          line.innerHTML = ['old', 'mid', 'now'].map((e, k) => `<button class="slot e-${e}" data-k="${k}" style="background:${E.EARTH[e]}">${STREET[e]}<span class="slot-p${put[k] ? ' on' : ''}">${put[k] ? pic(put[k]) : ''}</span><small>${M.t(T.ERAS[e])}</small></button>`).join('');
          line.querySelectorAll('.slot').forEach((b) => b.addEventListener('click', () => { const k = +b.dataset.k; if (!TK.free() || sure || !put[k]) return; put[k] = null; M.sounds.flip(); paintLine(); TK.drawTray(); check(); }));
        };
        const check = () => { if (put.every(Boolean)) TK.go(() => send(), { label: '✅' }); else TK.go(null); };
        const place = (id, k) => { if (!TK.free() || sure || put.includes(id)) return; const j = k === undefined ? put.indexOf(null) : k; if (j < 0) return; put[j] = id; sfx.tap(); TK.say(name(id)); paintLine(); TK.drawTray(); check(); };
        paintLine();
        TK.ask(words, { face: 'old', say: () => M.t(X.order) });
        TK.hint(() => TK.ask(X.thenHow, { face: 'old' }));
        TK.tray(() => `<div class="cards3">${o.shown.map((id) => `<button class="card3${put.includes(id) ? ' used' : ''}" data-id="${id}">${pic(id)}<span>${name(id)}</span></button>`).join('')}</div>`, (t) => t.querySelectorAll('.card3').forEach((b) => TK.dragTile(b, { tap: () => place(b.dataset.id), drop: (x, y) => { const el = document.elementFromPoint(x, y + 26), sl = el && el.closest('.slot'); if (sl) { const k = +sl.dataset.k; if (put[k]) put[k] = null; place(b.dataset.id, k); } } })));
        this.lang = () => paintLine();
        for (;;) {
          await on(new Promise((ok) => { send = ok; check(); }));
          TK.go(null);
          if (put.every((x, k) => x === right[k])) break;
          const { reveal } = await TK.wrong('o' + i, line);
          if (reveal) { put = right.slice(); break; }
          put = [null, null, null]; paintLine(); TK.drawTray();
        }
        sure = true; TK.hint(null); TK.drawTray(); paintLine('won'); sfx.good();
        await wait(1900);
        this.lang = null;
      }
      this.now = null; TK.dots(N, N); TK.tray(''); TK.keep();
      // Grandma's years, from when she was little to now, on her own bench: it stays before her, and the years go by around it
      $('scene').hidden = true; $('scene').innerHTML = '';
      square({ dial: 1, alone: true }); E.on.free = true;
      const seat = map.spot('square', 6, 21), age = document.createElement('div'); age.className = 'ob ages'; age.style.setProperty('--x', seat.x); age.style.setProperty('--y', seat.y); age.style.zIndex = Math.round(seat.y) + 1; age.innerHTML = [girl(), young(), A.person('old')].map((x, i) => `<span class="${i ? '' : 'on'}">${x}</span>`).join(''); map.objs.appendChild(age); E.on.made.push(age);
      map.look(seat.x + 18, seat.y, { ms: 0, rest: null, u: map.nearU * 1.250, up: 26 });
      TK.ask(X.gran, { face: 'old' });
      await wait(1300);
      const show = (k) => { [...age.children].forEach((x, i) => x.classList.toggle('on', i === k)); sfx.magic(); };
      await on(E.spin(.5, 5200)); show(1); await wait(700); await on(E.spin(0, 5200)); show(2); await wait(1500);
      // the question to take home
      const q = M.pick(T.ASK), card = document.createElement('div'); card.className = 'askcard';
      const fill = () => { card.innerHTML = `${A.person('old')}<b>${M.t(q)}</b>`; }; fill(); $('scene').hidden = false; $('scene').appendChild(card); this.lang = fill;
      TK.ask(X.ask, { face: 'twin1', say: () => `${M.t(X.ask)} ${M.t(q)}` });
      await TK.button();
      TK.finish();
    },
    stop() { E.close(); this.lang = null; if (this.f) this.f.stop(); document.querySelectorAll('.dragging').forEach((x) => x.remove()); },
  });
  // a bit of street in each time, where she puts what belongs to it
  const STREET = Object.fromEntries(ERA.map((e) => [e, E.slice(e)]));
  const OLD = (o) => ({ skirt: 1, legs: '#5d4a3f', ...o }); // dressed as then
  const girl = () => A.svg(44, 66, `<g transform="translate(2 8)">${A.body(OLD({ sk: 'a', hair: 'tails', hc: '#8a5a38', bow: '#e5383b', top: '#b5838d', legs: '#6d6875' }))}</g>`, 'who');
  const young = () => A.svg(44, 66, `<g transform="translate(2 8)">${A.body(OLD({ sk: 'a', hair: 'bun', hc: '#8a5a38', top: '#b5838d', legs: '#6d6875' }))}</g>`, 'who');
  window.TOWN_TIME_ART = { IT, HIDE: E.HIDE, get dial() { return E.dial; }, get sq() { return E.on; }, spin: E.spin };
})();
