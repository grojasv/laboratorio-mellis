// "El meu poble", missions 3 and 4: the town seen from the air is a plan. She pulls the balloon up and watches it happen, gives the
// roofs their signs back, follows a way that only shows from above; then en Bip, the delivery robot, does exactly what she says.
(function () {
  const TK = window.TK, M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART;
  const L = (ca, es, en) => ({ ca, es, en });
  const { sfx, on, wait, $ } = TK;
  const X = {
    pull: L('Puja al globus! Estira el poble cap avall amb el dit.', '¡Sube al globo! Tira del pueblo hacia abajo con el dedo.', 'Up in the balloon! Pull the town down with your finger.'),
    plan: L('Això és un plànol: el poble vist des de dalt.', 'Esto es un plano: el pueblo visto desde arriba.', 'This is a plan: the town seen from above.'),
    wind: L('Quin vent! Han volat quatre dibuixos. Torna cada un al seu lloc!', '¡Qué viento! Han volado cuatro dibujos. ¡Devuelve cada uno a su sitio!', 'What a wind! Four signs have blown away. Put each one back!'),
    lost: L("No te'n recordes? Baixa amb el globus i mira les façanes.", '¿No te acuerdas? Baja con el globo y mira las fachadas.', "Don't you remember? Go down in the balloon and look at the buildings."),
    way: L("El camí només es veu des del globus. Mira'l bé, baixa i duu en Tro fins a la creu.", 'El camino solo se ve desde el globo. Míralo bien, baja y lleva a Tro hasta la cruz.', 'You can only see the way from the balloon. Look carefully, go down and take Tro to the cross.'),
    next: L('Ara en Tro ensuma un altre camí. Mira el plànol!', 'Ahora Tro huele otro camino. ¡Mira el plano!', 'Now Tro has sniffed out another way. Look at the plan!'),
    how: L('Cerca on acaba el camí. A baix, cerca el mateix lloc.', 'Busca dónde acaba el camino. Abajo, busca el mismo sitio.', 'Find where the way ends. Down below, find the same place.'),
    bone: L('Una capsa plena d\'ossos! En Tro et dona les gràcies.', '¡Una caja llena de huesos! Tro te da las gracias.', 'A box full of bones! Tro says thank you.'),
    up: L('Pujar', 'Subir', 'Go up'), down: L('Baixar', 'Bajar', 'Go down'),
    bip: L("Aquest és en Bip. Duu'l fins a l'estrella amb els botons!", 'Este es Bip. ¡Llévalo hasta la estrella con los botones!', 'This is Bip. Take him to the star with the buttons!'),
    turn: L('Quan en Bip gira, la seva dreta també gira amb ell.', 'Cuando Bip gira, su derecha también gira con él.', 'When Bip turns, his left and right turn too.'),
    prog: L("Ara posa totes les ordres en fila. En Bip ha d'arribar al paquet!", 'Ahora pon todas las órdenes en fila. ¡Bip tiene que llegar al paquete!', 'Now put all the instructions in a row. Bip must get to the parcel!'),
    again: L('Un altre paquet! Prepara les ordres.', '¡Otro paquete! Prepara las órdenes.', 'Another parcel! Get the instructions ready.'),
    read: L('Ara llegeix tu les ordres. A quina bandera arribarà en Bip?', 'Ahora lee tú las órdenes. ¿A qué bandera llegará Bip?', 'Now you read the instructions. Which flag will Bip get to?'),
    bipwin: L('En Bip ja ha repartit tots els paquets. I quin ball!', 'Bip ya ha repartido todos los paquetes. ¡Y qué baile!', 'Bip has delivered every parcel. And what a dance!'),
    f: L('Endavant', 'Adelante', 'Forward'), l: L('Esquerra', 'Izquierda', 'Left'), r: L('Dreta', 'Derecha', 'Right'),
  };

  // ---------- the balloon ----------
  const BALLOON = `<svg class="bln" viewBox="0 0 60 84" aria-hidden="true"><g stroke="${A.INK}" stroke-width="2" stroke-linejoin="round"><path d="M30 2C10 2 2 16 4 30c2 12 14 22 18 30h16c4-8 16-18 18-30C58 16 50 2 30 2z" fill="#ff6fb5"/><path d="M30 2c-9 6-11 18-9 30 1 10 4 20 6 28h6c2-8 5-18 6-28 2-12 0-24-9-30z" fill="#ffd23f"/><path d="M22 60l2 8M38 60l-2 8" fill="none"/><path d="M20 68h20l-3 14H23z" fill="#c98b5a"/></g></svg>`;
  let lander = null; // who is waiting down there: the balloon comes down beside them
  // the clouds she goes through on the way up
  function clouds() { const t = TK.map.tilt, el = TK.map.host.querySelector('.tm-clouds'); el.style.opacity = Math.max(0, 1 - Math.abs(t - .48) / .3) * .95; [...el.children].forEach((c, i) => { c.style.left = [-8, 52, 14, 60][i] + '%'; c.style.top = [-30, -10, 20, 45][i] + t * 90 + '%'; }); }
  async function fly(t, to) { sfx.whoosh(t > .5); TK.map.name(null); if (to || lander) TK.map.land((to || lander).x, (to || lander).y); const id = setInterval(clouds, 40); await on(TK.map.tiltTo(t, 1300)); clearInterval(id); clouds(); }
  const flyBtn = () => `<button class="flybtn" id="fly">${BALLOON}<span>${M.t(TK.map.tilt > .5 ? X.down : X.up)}</span></button>`;
  function wireFly(t, then) { const b = t.querySelector('#fly'); if (b) b.addEventListener('click', async () => { if (!TK.free() || TK.flying) return; TK.flying = true; M.sounds.pop(); await fly(TK.map.tilt > .5 ? 0 : 1); TK.flying = false; if (then) then(); TK.drawRail(); }); }
  // pulling the town with a finger: the camera follows it
  function pull(done) {
    let y0 = 0, t0 = 0, top = false;
    TK.touch = {
      grab(q) { y0 = q.y; t0 = TK.map.tilt; return !TK.flying; },
      move(q) { const t = t0 + (q.y - y0) / (TK.map.host.clientHeight * .42), was = TK.map.tilt; TK.map.setTilt(t); clouds(); if (Math.floor(was * 8) !== Math.floor(TK.map.tilt * 8)) TK.noise(.18, { f: 500 + 900 * TK.map.tilt, v: .06 }); if (TK.map.tilt >= 1 && !top) { top = true; done(); } if (TK.map.tilt < .9) top = false; },
      // more than half way: the balloon goes on by itself
      up() { if (!top && TK.map.tilt > .5) { top = true; TK.touch = null; fly(1).then(done); } },
      tap(id) { if (id && TK.map.tilt > .9) { M.sounds.pop(); TK.say(TK.placeName(id)); TK.map.name(id, TK.placeName(id)); } },
    };
  }

  // ---------- 3. El plànol ----------
  TK.lesson(3, {
    icon: '🎈', name: L('El plànol', 'El plano', 'The plan'),
    gift: BALLOON,
    async start(again) {
      const map = TK.map, deal = this.deal = C.planDeal();
      this.now = null; TK.flying = false;
      { const q = map.spot('square', 70, 20); map.look(q.x, q.y, { ms: 0, rest: null }); }
      // the rise: hers, as slow or as fast as her finger goes
      if (!again) {
        TK.ask(X.pull, { face: BALLOON });
        const bl = document.createElement('div'); bl.className = 'rider'; bl.innerHTML = BALLOON; $('stage').appendChild(bl); this.rider = bl;
        const b = map.host.getBoundingClientRect();
        const f = TK.finger(b.left + b.width / 2, b.top + b.height * .2, b.left + b.width / 2, b.top + b.height * .72, { times: 3, ms: 1700 }); this.f = f;
        await on(new Promise((ok) => { pull(ok); }));
        f.stop(); sfx.magic();
        TK.ask(X.plan, { face: BALLOON });
        await TK.button();
        bl.remove();
      } else { await fly(1); }
      TK.touch = null; map.name(null);
      // the wind takes four signs
      const flown = deal.blanks, extra = M.pick(C.MAPPED.filter((id) => !flown.includes(id) && !['square', 'park'].includes(id)));
      let left = M.shuffle(flown.concat(extra)), sel = null, done = 0;
      const N = flown.length + deal.routes.length;
      TK.dots(0, N);
      sfx.whoosh(false); map.host.classList.add('gust'); TK.after(900, () => map.host.classList.remove('gust'));
      map.flag(flown, 'blank');
      TK.ask(X.wind, { face: BALLOON });
      TK.hint(() => TK.ask(X.lost, { face: BALLOON }));
      const tiles = () => `<div class="signs">${left.map((id) => `<button class="signb${sel === id ? ' sel' : ''}" data-id="${id}" aria-label="${TK.placeName(id)}">${A.sign(id)}</button>`).join('')}</div>${flyBtn()}`;
      TK.tray('');
      this.now = { step: 'signs', flown };
      await on(new Promise((ok) => {
        const put = async (sign, roof) => {
          if (!TK.free() || TK.flying || !roof || !left.includes(sign)) return;
          if (!map.blds[roof].classList.contains('blank')) return; // not a blank roof: nothing happens, nothing is lost
          sel = null;
          const place = async () => { left = left.filter((x) => x !== sign); map.blds[sign].classList.remove('blank'); map.name(sign, TK.placeName(sign)); sfx.good(); TK.say(TK.placeName(sign)); TK.drawRail(); done++; TK.dots(done, N); if (map.tilt < .5) await fly(1); await wait(900); map.name(null); if (done === flown.length) ok(); };
          if (sign === roof) { await place(); return; }
          TK.drawRail();
          const { reveal } = await TK.wrong('s' + sign, map.blds[roof]);
          if (reveal && flown.includes(sign)) { map.flag(sign, 'good'); await wait(900); map.flag(null, 'good'); await place(); } else if (reveal) { left = left.filter((x) => x !== sign); TK.drawRail(); }
        };
        TK.touch = { tap(id) { if (!id || !TK.free()) return; if (sel) put(sel, id); else if (map.tilt > .9 && !map.blds[id].classList.contains('blank')) { M.sounds.pop(); TK.say(TK.placeName(id)); map.name(id, TK.placeName(id)); } } };
        TK.rail(tiles, (t) => {
          wireFly(t);
          t.querySelectorAll('.signb').forEach((b) => dragTile(b, { tap() { if (!TK.free()) return; sel = sel === b.dataset.id ? null : b.dataset.id; M.sounds.pop(); if (sel) TK.say(TK.placeName(sel)); TK.drawRail(); }, drop(x, y) { const r = map.host.getBoundingClientRect(); put(b.dataset.id, map.hit(x - r.left, y - r.top)); }, over(x, y) { const r = map.host.getBoundingClientRect(); map.flag(map.hit(x - r.left, y - r.top), 'hot'); } }));
        });
      }));
      TK.touch = null; TK.hint(null); map.flag(null, 'hot');
      // the ways of en Tro
      const tro = map.walker({ node: C.door(deal.routes[0].from), html: A.dog, top: A.dogTop, cls: 'dogw me' }); tro.icon = A.dog;
      lander = tro;
      for (let i = 0; i < deal.routes.length; i++) {
        const rt = deal.routes[i];
        this.now = { step: 'way', right: rt.to, i };
        TK.dots(flown.length + i, N);
        if (map.tilt < 1) { TK.rail(() => ''); await fly(1); }
        map.route(rt.way);
        TK.ask(i ? X.next : X.way, { face: 'dog' });
        sfx.bark();
        TK.hint(() => TK.ask(X.how, { face: 'dog' }));
        TK.rail(flyBtn, (t) => wireFly(t));
        for (;;) {
          const id = await TK.lead(tro, { any: true, low: true });
          map.flag(null, 'hot'); map.name(null);
          if (id === rt.to) { sfx.good(); TK.rail(() => ''); break; }
          tro.pop('❓', 1800); sfx.bark();
          const { reveal } = await TK.wrong('w' + i, map.blds[id]);
          if (reveal) { TK.rail(() => ''); await fly(1); map.route(rt.way, 'ghost'); await wait(1200); await on(tro.goTo(C.door(rt.to), 260)); break; }
          map.follow(tro); tro.goTo(C.door(rt.from), 420);
        }
        TK.hint(null);
        tro.mood('joy'); tro.pop(i < deal.routes.length - 1 ? '🦴' : '🎁', 1500); sfx.bark();
        await wait(1500);
        map.route(null); tro.mood('');
      }
      this.now = null; TK.dots(N, N); TK.rail(null); TK.keep();
      if (map.tilt > .5) await fly(0); else map.look(tro.x, tro.y);
      map.host.classList.add('party'); sfx.party(); TK.fireworks(5);
      for (let i = 0; i < 6; i++) TK.after(i * 260, () => tro.pop('🦴', 1200));
      await TK.tell(X.bone, { face: 'dog', rest: 1600 });
      TK.finish();
    },
    stop() { lander = null; if (this.rider) this.rider.remove(); if (this.f) this.f.stop(); TK.map.host.classList.remove('gust'); TK.map.host.querySelector('.tm-clouds').style.opacity = 0; document.querySelectorAll('.dragging').forEach((x) => x.remove()); },
  });

  // a tile she can tap, or take with her finger to where it goes
  function dragTile(b, o) {
    let id = null, x0 = 0, y0 = 0, ghost = null;
    b.style.touchAction = 'none';
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (id !== null) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { b.setPointerCapture(id); } catch { /* the finger is gone */ } });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      if (!ghost && Math.hypot(e.clientX - x0, e.clientY - y0) > 8 && TK.free()) { ghost = document.createElement('div'); ghost.className = 'dragging'; ghost.innerHTML = b.innerHTML; document.body.appendChild(ghost); b.classList.add('taken'); M.sounds.pop(); if (o.take) o.take(); }
      if (ghost) { ghost.style.transform = `translate(${e.clientX}px, ${e.clientY - 26}px) translate(-50%, -50%)`; if (o.over) o.over(e.clientX, e.clientY - 26); }
    });
    const end = (e, ok) => { if (e.pointerId !== id) return; id = null; const g = ghost; ghost = null; b.classList.remove('taken'); if (g) { g.remove(); if (ok) o.drop(e.clientX, e.clientY - 26); } else if (ok && o.tap) o.tap(); };
    b.addEventListener('pointerup', (e) => end(e, true)); b.addEventListener('pointercancel', (e) => end(e, false));
  }
  TK.dragTile = dragTile;

  // ---------- 4. En Bip ----------
  const ARROW = {
    f: '<path d="M16 27V8M8 15l8-8 8 8"/>',
    l: '<path d="M25 26V17a7 7 0 0 0-7-7H7M13 3.500L6 10l7 6.500"/>',
    r: '<path d="M7 26V17a7 7 0 0 1 7-7h11M19 3.500L26 10l-7 6.500"/>',
  };
  const arrow = (c) => `<svg class="arr arr-${c}" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">${ARROW[c]}</g></svg>`;
  const FLAG = [['#e5383b', '★'], ['#3a86ff', '●'], ['#2a9d4a', '▲']];
  const flagSvg = (i) => `<svg class="flg" viewBox="0 0 34 40" aria-hidden="true"><path d="M6 39V3" stroke="${A.INK}" stroke-width="3" stroke-linecap="round"/><path d="M7 4h24l-5 9 5 9H7z" fill="${FLAG[i][0]}" stroke="${A.INK}" stroke-width="2" stroke-linejoin="round"/><text x="15" y="17.500" font-size="11" text-anchor="middle" fill="#fff" font-family="sans-serif">${FLAG[i][1]}</text></svg>`;
  let view = []; // the streets the camera shows for this errand: near, but all of it
  const show = (nodes, ms) => { view = nodes.map((n) => TK.map.at(n)); return TK.map.frame(view, { up: 56, ms }); };
  function bot(start) {
    const w = TK.map.walker({ node: start.n, html: BIPF, top: A.bip, cls: 'bot me' });
    w.at = { ...start }; w.rot = start.dir * 90;
    w.turn = () => w.el.style.setProperty('--rot', w.rot + 'deg');
    w.set = (s) => { w.at = { ...s }; let d = (s.dir * 90 - w.rot) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; w.rot += d; w.turn(); };
    // one order, done as he understands it
    w.do = async (c) => {
      if (c !== 'f') { w.at.dir = (w.at.dir + (c === 'l' ? 3 : 1)) % 4; w.rot += c === 'l' ? -90 : 90; w.turn(); sfx.beep(c === 'l' ? 1 : 2); await wait(M.calm ? 120 : 380); return true; }
      const m = C.next(w.at.n, w.at.dir, C.BIP);
      sfx.beep(0);
      if (m) { w.at.n = m; const q = TK.map.at(m); if (!TK.map.seen(q.x, q.y, 18)) { view.push(q); TK.map.frame(view, { up: 56 }); } await on(w.goTo(m, 190)); return true; }
      const [dx, dy] = C.DIR[w.at.dir], wet = w.at.dir === 0 && C.placeAt(w.at.n) === 'square';
      const q = TK.map.at(w.at.n);
      await on(w.moveTo(q.x + dx * 20, q.y + dy * 20, 180));
      if (wet) sfx.splash(); else sfx.bump();
      w.el.classList.add('dizzy'); w.pop(wet ? '💦' : '💫', 1300); M.buzz(60);
      await on(w.moveTo(q.x, q.y, 320));
      TK.after(900, () => w.el.classList.remove('dizzy'));
      return false;
    };
    w.turn();
    return w;
  }
  const BIPF = `<svg class="who" viewBox="0 0 40 44" aria-hidden="true"><g stroke="${A.INK}" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path d="M20 8V3" fill="none"/><circle cx="20" cy="3" r="2.200" fill="#ff6fb5"/><rect x="6" y="8" width="28" height="26" rx="8" fill="#ffd23f"/><rect x="10" y="13" width="20" height="10" rx="5" fill="#fff"/><g class="eyes"><circle cx="16" cy="18" r="2" fill="${A.INK}" stroke="none"/><circle cx="24" cy="18" r="2" fill="${A.INK}" stroke="none"/></g><path d="M16 28q4 3 8 0" fill="none"/><circle cx="12" cy="37" r="5" fill="#5d6b82"/><circle cx="28" cy="37" r="5" fill="#5d6b82"/></g></svg>`;
  TK.bot = bot;
  const orders = (off) => `<div class="orders">${['l', 'f', 'r'].map((c) => `<button class="order o-${c}" data-c="${c}"${off ? ' disabled' : ''}>${arrow(c)}<span>${M.t(X[c])}</span></button>`).join('')}</div>`;

  TK.lesson(4, {
    icon: '🤖', name: L('En Bip', 'Bip', 'Bip'),
    gift: BIPF,
    async start(again) {
      const map = TK.map;
      this.now = null;
      map.route(null); TK.tray('');
      map.host.classList.add('grid');
      const home = { n: '3,4', dir: 0 }, bip = this.bip = bot(home);
      let busy = false;
      // first she just drives: each button is one thing he does
      if (!again && !TK.best()[4]) {
        show(['3,4', '6,3', '3,2'], 0);
        const star = '6,3', pin = map.pin(star, '⭐', 'hop');
        this.now = { step: 'drive', goal: star };
        TK.ask(X.bip, { face: 'bip' });
        let n = 0;
        await on(new Promise((ok) => TK.tray(() => orders(), (t) => t.querySelectorAll('.order').forEach((b) => b.addEventListener('click', async () => {
          if (busy) return; busy = true;
          const c = b.dataset.c; TK.say(M.t(X[c]));
          await bip.do(c); busy = false;
          if (++n === 6) TK.ask(X.turn, { face: 'bip' });
          if (bip.at.n === star) ok();
        })))));
        pin.remove(); sfx.good(); bip.pop('⭐', 1200); TK.tray(''); await wait(1100);
      }
      const jobs = this.jobs = C.botDeal(bip.at), N = 6;
      for (let i = 0; i < 3; i++) {
        const { place, best } = jobs[i], goal = C.door(place), start = { ...bip.at };
        let prog = [], at = -1, fixed = false;
        this.now = { step: 'prog', best, i, goal };
        TK.dots(i, N);
        show([...C.way(start.n, goal), ...C.run(start, best).steps.map((x) => x.n)]);
        map.flag(place, 'good'); const box = map.pin(goal, '📦', 'hop');
        TK.ask(i ? X.again : X.prog, { face: 'bip' });
        TK.hint(() => example(X.prog));
        const strip = () => `<div class="strip" id="strip">${prog.map((c, k) => `<button class="ord o-${c}${k === at ? ' now' : ''}" data-k="${k}">${arrow(c)}</button>`).join('') || '<i class="hole"></i><i class="hole"></i><i class="hole"></i>'}<button class="run" id="run"${prog.length && !busy ? '' : ' disabled'}>▶️</button></div>${orders(busy)}`;
        const paint = () => { TK.drawTray(); };
        let start1 = null;
        TK.tray(strip, (t) => {
          t.querySelector('#run').addEventListener('click', () => { if (prog.length && !busy && TK.free() && start1) { M.sounds.pop(); start1(); } });
          t.querySelectorAll('.order').forEach((b) => b.addEventListener('click', () => { if (busy || !TK.free()) return; if (prog.length >= 8) { sfx.bump(); return; } prog.push(b.dataset.c); sfx.beep('flr'.indexOf(b.dataset.c)); paint(); }));
          t.querySelectorAll('.ord').forEach((b) => b.addEventListener('click', () => { if (busy || !TK.free()) return; prog.splice(+b.dataset.k, 1); M.sounds.flip(); paint(); }));
        });
        for (;;) {
          if (!fixed) await on(new Promise((ok) => { start1 = ok; }));
          busy = true; start1 = null; paint();
          let hit = false;
          for (at = 0; at < prog.length; at++) { paint(); if (!(await bip.do(prog[at]))) { hit = true; break; } await wait(90); }
          at = -1; paint();
          if (!hit && bip.at.n === goal) break;
          if (fixed) break;
          const door = C.placeAt(bip.at.n);
          if (!hit) bip.pop(door && door !== 'square' ? '🙅' : '❓', 1900);
          const { reveal } = await TK.wrong('b' + i);
          bip.jump(start.n); bip.set(start); show([...C.way(start.n, goal), ...C.run(start, best).steps.map((x) => x.n)]); await wait(400);
          if (reveal) { fixed = true; prog = best.slice(); map.route(C.way(start.n, goal), 'ghost'); paint(); await wait(1300); } else { busy = false; paint(); }
        }
        busy = false; TK.hint(null); map.route(null);
        bip.set({ n: goal, dir: bip.at.dir });
        box.remove(); map.flag(null, 'good'); sfx.good(); bip.pop('📦', 900);
        const who = map.walker({ x: map.at(goal).x + 26, y: map.at(goal).y - 4, who: TK.LOOKS(place), cls: '' }); who.pop('💛', 1300); who.mood('joy');
        TK.dots(i + 1, N); await wait(1300); who.remove();
      }
      // now she reads what he will do
      const reads = this.reads = C.readDeal(3);
      for (let i = 0; i < 3; i++) {
        const rd = reads[i];
        this.now = { step: 'read', right: rd.opts.indexOf(rd.end), i };
        TK.dots(3 + i, N);
        show([rd.start.n, ...rd.opts, ...C.run(rd.start, rd.prog).steps.map((x) => x.n)]);
        bip.jump(rd.start.n); bip.set(rd.start); bip.el.classList.remove('drop'); void bip.el.offsetWidth; bip.el.classList.add('drop');
        const pins = rd.opts.map((n, k) => map.pin(n, flagSvg(k), 'flagpin'));
        let at = -1, off = false;
        TK.ask(X.read, { face: 'bip' });
        TK.hint(() => example(X.read));
        const cards = () => `<div class="strip read">${rd.prog.map((c, k) => `<span class="ord o-${c}${k === at ? ' now' : ''}">${arrow(c)}</span>`).join('')}</div><div class="flags">${rd.opts.map((_, k) => `<button class="flagb" data-k="${k}"${off ? ' disabled' : ''}>${flagSvg(k)}</button>`).join('')}</div>`;
        for (;;) {
          const k = await on(new Promise((ok) => { TK.touch = { tap(id, n) { const j = rd.opts.indexOf(n); if (j >= 0 && TK.free()) ok(j); } }; TK.tray(cards, (t) => t.querySelectorAll('.flagb').forEach((b) => b.addEventListener('click', () => { if (TK.free()) ok(+b.dataset.k); }))); }));
          TK.touch = null;
          if (rd.opts[k] === rd.end) { sfx.good(); break; }
          const { reveal } = await TK.wrong('r' + i, pins[k]);
          if (reveal) break;
        }
        off = true; TK.hint(null);
        for (at = 0; at < rd.prog.length; at++) { TK.drawTray(); await bip.do(rd.prog[at]); await wait(120); }
        at = -1; TK.drawTray();
        bip.pop('🎉', 1000); sfx.good(); await wait(1000);
        pins.forEach((x) => x.remove());
      }
      this.now = null; TK.tray(''); TK.dots(N, N); TK.keep();
      map.host.classList.remove('grid');
      await on(map.look(bip.x, bip.y, { rest: null }));
      map.host.classList.add('party'); bip.mood('joy'); sfx.party(); TK.fireworks(5);
      await TK.tell(X.bipwin, { face: 'bip', rest: 1500 });
      TK.finish();
    },
    stop() { TK.map.host.classList.remove('grid'); TK.touch = null; if (this.demo) { this.demo.remove(); this.demo = null; } },
  });
  // 💡 the same thing done with another way, small, over the town: three orders and what he does with them
  function example(text) {
    if (TK.LESSONS[4].demo) TK.LESSONS[4].demo.remove(); // the same help again starts over
    const box = document.createElement('button'); box.className = 'demo'; $('stage').appendChild(box); TK.LESSONS[4].demo = box;
    const st = ['f', 'r', 'f', 'f'];
    box.innerHTML = `<span class="strip read">${st.map((c) => `<span class="ord o-${c}">${arrow(c)}</span>`).join('')}</span><span class="demo-g"><i class="dg-way"></i><i class="dg-bot">${A.bip}</i></span><b>✖️</b>`;
    TK.ask(text, { face: 'bip', quiet: true }); TK.say(M.t(X.turn));
    const el = box.querySelector('.dg-bot'), ords = [...box.querySelectorAll('.ord')];
    let stop = false; box.addEventListener('click', () => { stop = true; box.remove(); M.sounds.pop(); });
    (async () => { let x = 0, y = 1, d = 0; const set = () => { el.style.transform = `translate(${x * 46}px, ${y * 46}px) rotate(${d}deg)`; }; for (let r = 0; r < 3 && !stop && box.isConnected; r++) { x = 0; y = 1; d = 0; set(); await wait(700); for (let k = 0; k < st.length; k++) { if (stop) return; ords.forEach((o, j) => o.classList.toggle('now', j === k)); if (st[k] === 'r') d += 90; else if (d === 0) y--; else x++; set(); await wait(750); } await wait(700); } if (!stop) box.remove(); })();
  }
  TK.LOOKS = (place) => (A.LOOK[place] ? place : 'woman');
})();
