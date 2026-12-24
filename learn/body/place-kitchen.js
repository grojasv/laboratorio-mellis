// 5. Les màquines del cos: three machines live inside na Bruna, and each kind of food starts one. Mission: they have stopped, and she drops the
// foods into their funnels; she fills the plate (half, a quarter, a quarter), gives na Bruna her drink, and today there is cake too.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[5];
  const { INK, emo } = A;
  const AT = { engine: [66, 262], crane: [180, 262], shield: [294, 262], water: [180, 150] };
  const cog = (x, y, r, c, slow) => `<g transform="translate(${x} ${y})"><g class="cogw${slow ? ' back' : ''}">${Array.from({ length: 8 }, (_, i) => `<rect x="${-r * 0.2}" y="${-r * 1.28}" width="${r * 0.4}" height="${r * 0.5}" rx="2" transform="rotate(${i * 45})" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')}<circle r="${r}" fill="${c}" stroke="${INK}" stroke-width="3.4"/><circle r="${r * 0.36}" fill="#fff" stroke="${INK}" stroke-width="3"/></g></g>`;
  const box = (id, body) => `<g class="mac" data-m="${id}" transform="translate(${AT[id][0]} ${AT[id][1]})"><rect x="-53" y="-66" width="106" height="130" rx="20" fill="#fff" stroke="${U.MACHINES[id].color}" stroke-width="7"/><rect x="-57" y="-70" width="114" height="138" rx="24" fill="none" stroke="${INK}" stroke-width="3.4"/>${body}</g>`;
  const MAC = {
    engine: box('engine', `${cog(-18, -20, 20, '#ffb95a')}${cog(20, 8, 16, '#ff9f1c', true)}<g class="flame">${emo('🔥', -22, 34, 32)}</g><g class="gauge"><path d="M2 46 a20 20 0 0 1 40 0" fill="#fff6dc" stroke="${INK}" stroke-width="3.4"/><path d="M22 45 L10 33" stroke="#e5383b" stroke-width="4" stroke-linecap="round" class="needle"/></g>`),
    crane: box('crane', `<g class="blocks">${[[-36, 40, '#ff6fb5'], [-12, 40, '#ffd23f'], [12, 40, '#2ec4b6'], [-24, 18, '#9b5de5'], [0, 18, '#ff9f1c'], [-12, -4, '#2fbf71']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="22" height="20" rx="4" fill="${c}" stroke="${INK}" stroke-width="3" class="brick" style="--i:${i}"/>`).join('')}</g><path d="M38 58 V-50 H-38" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 58 V-50 H-38" fill="none" stroke="#e5383b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="hook"><path d="M-14 -50 V-24 q0 8 -7 6" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/></g>`),
    shield: box('shield', `<g class="guard"><path d="M0 -46 C18 -34 32 -34 40 -34 C42 10 24 40 0 52 C-24 40 -42 10 -40 -34 C-32 -34 -18 -34 0 -46 Z" fill="#3fb36b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0 -34 C12 -26 22 -24 29 -24 C30 8 18 30 0 40 Z" fill="#8fe0aa"/>${emo('⭐', 0, 2, 32)}</g>`),
  };
  const mouthHead = (mood) => `<g class="eater" transform="translate(180 62) scale(.94)">${A.head(mood || 'happy')}</g>`;
  const PLANT = (S, extra = '') => `<rect x="-900" y="-900" width="2200" height="2600" class="plant-bg"/><g opacity=".35">${Array.from({ length: 20 }, (_, i) => `<path d="M${-500 + i * 70} -500 V900" stroke="#fff" stroke-width="3"/>`).join('')}</g><path d="M-900 330 H1300 V1400 H-900 Z" fill="#c78fd9"/><path d="M-900 330 H1300" stroke="${INK}" stroke-width="5"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M180 78 V160 M180 130 H66 V196 M180 130 H294 V196 M180 160 V196" stroke="${INK}" stroke-width="28"/><path d="M180 78 V160 M180 130 H66 V196 M180 130 H294 V196 M180 160 V196" stroke="#ffd0dd" stroke-width="19"/></g><path id="to-engine" d="M180 66 V130 H66 V200" fill="none"/><path id="to-crane" d="M180 66 V200" fill="none"/><path id="to-shield" d="M180 66 V130 H294 V200" fill="none"/>
    ${MAC.engine}${MAC.crane}${MAC.shield}${['engine', 'crane', 'shield'].map((m) => `<g class="plate-name">${S.lab(U.MACHINES[m].name, AT[m][0], 348)}</g>`).join('')}${mouthHead()}${extra}<g id="top"></g>`;
  const run = (S, id, on = true) => { const m = S.$(`[data-m="${id}"]`); if (m) m.classList.toggle('on', on); };
  const noise = { engine: () => { B.fx.gurgle(); M.sounds.boing(); }, crane: () => [0, 2, 4].forEach((n, i) => setTimeout(() => B.fx.bone(n), i * 140)), shield: () => B.fx.zap(), water: () => { B.fx.water(); B.fx.drip(); } };
  const face = (S, m) => { const f = S.$('.eater .face'); if (f) f.innerHTML = A.FACES[m]; };
  // a food goes into her mouth, down the pipe, and starts its machine
  async function feed(S, e, m, from) {
    const g = S.add(`<g transform="translate(${from[0]} ${from[1]})">${emo(e, 0, 0, 44)}</g>`, '#top'), f = g.firstChild;
    face(S, 'eat'); f.style.transition = 'transform .5s ease-in'; void f.getBoundingClientRect(); f.style.transform = 'translate(180px, 66px) scale(.7)';
    await S.wait(500); face(S, 'chew'); B.fx.crunch(); f.style.display = 'none'; await S.wait(260); B.fx.crunch(); await S.wait(260); face(S, 'happy');
    if (m === 'water') { g.remove(); ['engine', 'crane', 'shield'].forEach((k) => { const p = S.$(`#to-${k}`); const d = S.add(`<g>${emo('💧', 0, 0, 26)}</g>`, '#top').firstChild; S.travel(d, p, 800).then(() => d.remove()); }); noise.water(); await S.wait(900); return; }
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.innerHTML = `<circle r="13" fill="${U.MACHINES[m].color}" stroke="${INK}" stroke-width="4"/>`; g.appendChild(t);
    await S.travel(t, S.$(`#to-${m}`), 800); g.remove(); run(S, m); noise[m]();
  }

  // ---------- the mission: the belt of foods below, the funnels above ----------
  const X = { engine: 64, crane: 180, shield: 296 };
  function plant2(S, foods) {
    const pipe = (m) => `<g class="funnel" data-f="${m}"><path d="M${X[m]} 128 V168" stroke="${INK}" stroke-width="30"/><path d="M${X[m]} 124 V172" stroke="#ffd0dd" stroke-width="20"/><path d="M${X[m] - 44} 92 H${X[m] + 44} L${X[m] + 16} 134 H${X[m] - 16} Z" fill="${U.MACHINES[m].color}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="${X[m]}" cy="92" rx="44" ry="11" fill="#5b3a63" stroke="${INK}" stroke-width="5"/></g>`;
    S.draw(`<rect x="-900" y="-900" width="2200" height="2600" class="plant-bg"/><g opacity=".35">${Array.from({ length: 20 }, (_, i) => `<path d="M${-500 + i * 70} -500 V900" stroke="#fff" stroke-width="3"/>`).join('')}</g><path d="M-900 322 H1300 V1400 H-900 Z" fill="#c78fd9"/>
      ${['engine', 'crane', 'shield'].map((m) => pipe(m) + `<g transform="translate(${X[m] - AT[m][0]} ${228 - AT[m][1]})">${MAC[m]}</g><g class="smoke" data-s="${m}"></g>${S.lab(U.MACHINES[m].name, X[m], 314)}`).join('')}
      <g class="eater" transform="translate(180 34) scale(.68)">${A.head('wow')}</g>
      <path d="M-900 334 H1300 V404 H-900 Z" fill="#6b6f95" stroke="${INK}" stroke-width="5"/><g class="belt">${Array.from({ length: 30 }, (_, i) => `<path d="M${-500 + i * 44} 338 V400" stroke="#8b90b8" stroke-width="5"/>`).join('')}</g><g id="top"></g>`);
    S.things(foods.map((f, i) => ({ id: f.id, x: 38 + i * 71, y: 368, d: emo(f.e, 0, 0, 58), r: 34 })));
  }
  const food = (id) => U.FOODS.find((f) => f.id === id);
  async function machines(S) {
    const foods = S.make.belt(), left = new Set(['engine', 'crane', 'shield']);
    plant2(S, foods); left.forEach((m) => S.$(`[data-m="${m}"]`).classList.add('off'));
    S.say(T.feed);
    while (left.size) {
      await S.drag({
        key: (a) => 'm' + a.spot, ex: 'machine', right: (a) => food(a.item).g === a.spot,
        one: (a) => { const m = a ? a.spot : [...left][0]; return [foods.find((f) => f.g === m && !S.thing(f.id).classList.contains('used')).id, m]; },
        spots: () => [...left].flatMap((m) => [{ id: m, x: X[m], y: 104, r: 56 }, { id: m, x: X[m], y: 214, r: 62 }]),
        over: (id) => ['engine', 'crane', 'shield'].forEach((m) => S.$(`[data-f="${m}"]`).classList.toggle('hot', m === id)),
        bad: async (a) => { // it goes in, and the machine shows what it makes of it
          const m = S.$(`[data-m="${a.spot}"]`), f = food(a.item), x = X[a.spot], inn = a.el.querySelector('.drag-in');
          await S.at(a.el, x, 88, 140); inn.style.scale = '.1'; B.fx.gurgle(); await S.wait(300);
          if (f.g === 'fun' && a.spot === 'engine') { // a big flame, out at once
            S.put('#top', `<g class="flash">${emo('🔥', x, 196, 150)}</g>`); M.sounds.whoosh(); run(S, 'engine'); face(S, 'wow'); await S.wait(650); run(S, 'engine', false); S.put('#top', ''); B.fx.breathOut();
          } else { S.cls(m, 'shaking', 700); B.fx.fart(); await S.wait(500); }
          S.put('#top', [0, 1, 2].map((i) => `<circle cx="${x - 16 + i * 16}" cy="${88 - i * 6}" r="${11 + i * 3}" fill="#fff" opacity=".85" class="burst" style="--dx:${(i - 1) * 40}px;--dy:-70px;--i:${i}"/>`).join(''));
          inn.style.scale = ''; M.sounds.boing(); await S.at(a.el, x, 26, 260); await S.wait(260); S.put('#top', '');
        },
        good: async (a) => {
          await S.at(a.el, X[a.spot], 88, 160); a.el.querySelector('.drag-in').style.scale = '.1'; B.fx.squelch(); await S.wait(260); a.el.classList.add('used');
          const d = S.add(`<circle cx="${X[a.spot]}" r="14" cy="124" fill="${U.MACHINES[a.spot].color}" stroke="${INK}" stroke-width="4" class="down"/>`, '#top'); await S.wait(420); d.remove();
          left.delete(a.spot); S.$(`[data-m="${a.spot}"]`).classList.remove('off'); run(S, a.spot); noise[a.spot](); face(S, left.size ? 'happy' : 'laugh');
          S.say(U.MACHINES[a.spot].fact); await S.wait(1500); S.step();
        },
      });
    }
    await S.wait(1400);
  }

  // ---------- the plate: the left half is for fruit and vegetables, the right half is two quarters ----------
  const QX = 180, QY = 182, QS = 0.82, q = (x, y) => [QX + (x - 180) * QS, QY + (y - 224) * QS];
  const SPOT = { shield: [q(118, 186), q(138, 266)], engine: [q(238, 178)], crane: [q(238, 272)] };
  const WEDGE = { shield: 'M180 98 A126 126 0 0 0 180 350 Z', engine: 'M180 98 A126 126 0 0 1 306 224 H180 Z', crane: 'M306 224 A126 126 0 0 1 180 350 V224 Z' };
  const MARK = { shield: '<path d="M0 -46 C18 -34 32 -34 40 -34 C42 10 24 40 0 52 C-24 40 -42 10 -40 -34 C-32 -34 -18 -34 0 -46 Z" fill="#3fb36b"/>', engine: `${Array.from({ length: 8 }, (_, i) => `<rect x="-9" y="-46" width="18" height="24" rx="3" transform="rotate(${i * 45})" fill="#ff9f1c"/>`).join('')}<circle r="33" fill="#ff9f1c"/><circle r="13" fill="#ffe6bd"/>`, crane: '<path d="M30 46 V-40 H-34 V-10" fill="none" stroke="#e5383b" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><rect x="-48" y="-10" width="28" height="26" rx="5" fill="#e5383b"/>' };
  function table(S, t) {
    const night = t.meal.id === 'dinner';
    S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="${night ? '#33407f' : '#bfeaff'}"/>${emo(night ? '🌙' : '☀️', 44, 26, 60, 'bob')}<path d="M-900 86 H1300 V1400 H-900 Z" fill="#ff9d8f"/><g opacity=".4">${Array.from({ length: 24 }, (_, i) => `<path d="M${-420 + i * 56} 86 V1000 M-900 ${114 + i * 56} H1300" stroke="#fff" stroke-width="16"/>`).join('')}</g><path d="M-900 86 H1300" stroke="${INK}" stroke-width="5"/>
      <g class="eater" transform="translate(180 24) scale(.84)">${A.head('happy')}</g><g transform="translate(${QX} ${QY}) scale(${QS}) translate(-180 -224)"><circle cx="180" cy="224" r="146" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="180" cy="224" r="130" fill="#f3f0ff" stroke="#d7d0ef" stroke-width="4"/>
      ${Object.entries(WEDGE).map(([g, d]) => `<path d="${d}" fill="${{ shield: '#cdf3d8', engine: '#ffe6bd', crane: '#ffd2d2' }[g]}" class="wedge" data-w="${g}"/>`).join('')}<path d="M180 98 V350 M180 224 H306" stroke="#fff" stroke-width="7"/>${[['shield', 116, 224, 0.8], ['engine', 238, 172, 0.62], ['crane', 238, 276, 0.6]].map(([g, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".32">${MARK[g]}</g>`).join('')}</g>
      <g transform="translate(29 190)">${emo('🍴', 0, 0, 46)}</g><path d="M-900 312 H1300 V404 H-900 Z" fill="#e0a86a" stroke="${INK}" stroke-width="5"/><g id="top"></g>`);
  }
  async function plate(S) {
    const t = S.make.table(), room = { ...t.room }, of = (id) => t.foods.find((f) => f.id === id);
    table(S, t);
    S.things(t.foods.map((f, i) => ({ id: f.id, x: 31 + i * 59.6, y: 356, d: emo(f.e, 0, 0, 54), r: 30 })));
    S.say(t.meal.ask, T.fill);
    while (Object.values(room).some(Boolean)) {
      const open = Object.keys(room).filter((g) => room[g]);
      await S.drag({
        key: (a) => 'q' + a.spot, ex: 'plate', right: (a) => of(a.item).g === a.spot, one: (a) => { const g = a ? a.spot : open[0]; return [t.foods.find((f) => f.g === g && !S.thing(f.id).classList.contains('put')).id, g]; },
        spots: () => open.flatMap((g) => SPOT[g].map(([x, y]) => ({ id: g, x, y, r: 54 }))), over: (id) => S.$$('.wedge').forEach((w) => w.classList.toggle('lit-w', w.dataset.w === id)),
        bad: async (a) => { await S.at(a.el, a.at.x, a.at.y, 120); face(S, 'wow'); a.el.classList.add('dangle'); await S.wait(800); a.el.classList.remove('dangle'); M.sounds.boing(); await S.at(a.el, a.at.x, 250, 260); face(S, 'happy'); },
        good: async (a) => {
          const g = a.spot, n = t.room[g] - room[g]; room[g]--; const [x, y] = SPOT[g][n];
          await S.at(a.el, x, y, 180); a.el.classList.add('put'); a.el.style.pointerEvents = 'none'; M.sounds.pop(); B.fx.bone(n + (g === 'crane' ? 4 : g === 'engine' ? 2 : 0)); face(S, 'tongue');
        },
      });
    }
    face(S, 'laugh'); S.$$('.drag:not(.put)').forEach((x) => x.classList.add('used'));
    await S.tell(T.plate); S.step();
    // and to drink: the glass goes to her mouth
    const d = S.make.drink();
    S.things(d.options.map((o, i) => ({ id: 'd-' + o.id, x: 84 + i * 96, y: 354, d: emo(o.e, 0, 0, 74), r: 38 })));
    await S.drag({
      key: 'drink', say: [T.drink], ex: 'need', right: (a) => a.item === 'd-water', one: () => ['d-water', 'mouth'], spots: () => [{ id: 'mouth', x: 180, y: 40, r: 74 }],
      over: (id) => face(S, id ? 'eat' : 'happy'),
      bad: async (a) => { await S.at(a.el, 180, 58, 140); face(S, 'puff'); B.fx.gurgle(); await S.wait(500); face(S, 'wow'); S.put('#top', `<g>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${150 + i * 15}" cy="40" r="${6 + i % 3 * 3}" fill="#fff" stroke="${INK}" stroke-width="2.5" class="burst" style="--dx:${(i - 2) * 40}px;--dy:-60px;--i:${i}"/>`).join('')}${S.lab(U.UI.hic, 270, 40, { cls: 'shout' })}</g>`); M.sounds.boing(); await S.wait(900); S.put('#top', ''); face(S, 'happy'); },
      good: async (a) => { await S.at(a.el, 180, 58, 200); face(S, 'chew'); noise.water(); await S.wait(900); a.el.classList.add('used'); face(S, 'laugh'); await S.wait(500); },
    });
    S.$$('.drag:not(.put)').forEach((x) => x.classList.add('used')); S.step();
    S.put('#top', `<g class="pop">${emo('🎂', 180, 352, 84)}</g>${[[54, 340, 0], [306, 340, 2]].map(([x, y, i]) => emo('🎈', x, y, 62, 'bob', `style="--i:${i}"`)).join('')}`); M.sounds.giggle();
    await S.tell(T.enjoy);
  }

  B.place(5, {
    draw(S) { S.draw(PLANT(S)); },
    async explore(S, before) {
      const foods = [['engine', '🍞', 44, 12], ['crane', '🐟', 44, 92], ['shield', '🍊', 316, 12], ['water', '💧', 316, 92]];
      S.add(`<g>${foods.map(([m, e, x, y]) => `<g data-t="${m}" class="dish"><circle cx="${x}" cy="${y}" r="37" fill="#fff" stroke="${INK}" stroke-width="4"/>${emo(e, x, y + 2, 44)}</g>`).join('')}</g>`);
      B.fit();
      let busy = false;
      S.say(T.explore);
      await S.touchAll('.dish', (m) => {
        if (busy) return false; busy = true;
        const f = foods.find((x) => x[0] === m);
        S.say(U.MACHINES[m].fact);
        feed(S, f[1], m, [f[2], f[3]]).then(() => { busy = false; });
      }, before);
    },
    async mission(S) {
      S.steps(5);
      await machines(S);
      await plate(S);
    },
    async wow(S) {
      // the three machines run a fair: the engine turns the wheel, the crane finishes the castle, the shield fires the lights
      const seat = Array.from({ length: 8 }, (_, i) => i * 45);
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" class="fair-sky"/>${Array.from({ length: 34 }, (_, i) => `<circle cx="${-120 + (i * 89) % 600}" cy="${-160 + (i * 53) % 420}" r="${1.6 + i % 3}" fill="#fff" class="blink" style="--i:${i}"/>`).join('')}
        <g class="rockets">${[[70, 10, '#ff6fb5'], [300, -30, '#ffd23f'], [180, -80, '#2ec4b6'], [30, -100, '#ff9f1c'], [330, 70, '#c99bff']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><g class="boom" style="--i:${i}">${Array.from({ length: 12 }, (_, k) => `<path d="M0 -14 V-46" transform="rotate(${k * 30})" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('')}</g></g>`).join('')}</g>
        <path d="M-900 340 H1300 V1400 H-900 Z" fill="#3c2a75"/>
        <g class="dome"><path d="M-20 344 A200 260 0 0 1 380 344" fill="#8ff0c4" fill-opacity=".14" stroke="#8ff0c4" stroke-width="6" stroke-dasharray="3 12" stroke-linecap="round" class="aura"/></g>
        <g class="wheel-g" transform="translate(12 48) scale(.86)"><path d="M96 210 L56 344 M96 210 L136 344" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M96 210 L56 344 M96 210 L136 344" stroke="#ff9f1c" stroke-width="7" stroke-linecap="round"/><g transform="translate(96 210)"><g class="wheel"><circle r="88" fill="none" stroke="${INK}" stroke-width="13"/><circle r="88" fill="none" stroke="#ffd23f" stroke-width="7"/>${seat.map((a) => `<path d="M0 0 V-88" transform="rotate(${a})" stroke="#ffd23f" stroke-width="5"/>`).join('')}${seat.map((a, i) => `<g transform="rotate(${a}) translate(0 -88)"><circle r="17" fill="${['#ff6fb5', '#2ec4b6', '#9b5de5', '#ff5a4f'][i % 4]}" stroke="${INK}" stroke-width="3.6"/><g class="seat">${emo(['🍞', '🐟', '🍊', '🥕', '🥚', '🍝', '🍎', '💧'][i], 0, 0, 22)}</g></g>`).join('')}</g></g></g>
        <g class="castle">${[[220, 270, 40, 74], [300, 270, 40, 74], [252, 240, 56, 104]].map(([x, y, w, h], i) => `<g class="tower" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${['#ff9ec7', '#ffd98a', '#c9b3ff'][i]}" stroke="${INK}" stroke-width="4"/><path d="M${x - 6} ${y} L${x + w / 2} ${y - 44} L${x + w + 6} ${y} Z" fill="${['#9b5de5', '#2ec4b6', '#ff5a4f'][i]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="${x + w / 2 - 7}" y="${y + 18}" width="14" height="20" rx="7" fill="#fff6a8" stroke="${INK}" stroke-width="3"/></g>`).join('')}</g>
        ${A.girl({ x: 184, y: 326, s: 0.62, mood: 'laugh' })}`);
      const g = S.$('[data-girl]');
      A.loop(g, 'jump', 1); noise.engine();
      setTimeout(() => S.alive() && noise.crane(), 700); setTimeout(() => S.alive() && noise.shield(), 1300);
      await S.wait(1400); M.sounds.win();
      await S.tell(T.wow); A.loop(g, 'dance'); await S.wait(2200);
    },
  });
})();
