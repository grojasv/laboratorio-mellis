// 6. L'escut: germs made big enough to see (she really scrubs them off), and a house where n'Osset, the cloth bear, tries every danger first.
// Nothing frightening: the bear slips, bounces and laughs. Always the same end: it is fixed, or a grown-up is told.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[6];
  const { INK, SKIN, SKIN2, emo } = A;
  const COL = ['#a4e05a', '#c99bff', '#ff9f6b', '#7bdcd0', '#ff8fbf'];
  const HANDS = `<g class="big-hand"><g stroke="${INK}" stroke-linecap="round" fill="none"><path d="M96 246 L62 122 M144 224 L128 62 M196 222 L204 56 M244 240 L278 96" stroke-width="58"/><path d="M262 330 L318 244" stroke-width="60"/></g><rect x="70" y="206" width="206" height="250" rx="76" fill="${SKIN}" stroke="${INK}" stroke-width="7"/><g stroke="${SKIN}" stroke-linecap="round" fill="none"><path d="M96 246 L62 122 M144 224 L128 62 M196 222 L204 56 M244 240 L278 96" stroke-width="45"/><path d="M250 340 L318 244" stroke-width="47"/></g><path d="M110 330 Q176 280 240 322 M112 372 Q170 340 200 392" fill="none" stroke="${SKIN2}" stroke-width="8" stroke-linecap="round"/></g>`;
  const SPOTS = [[64, 130], [130, 76], [204, 74], [274, 110], [312, 250], [124, 250], [196, 250], [160, 330], [236, 356], [98, 180]];
  const WALL = `<rect x="-900" y="-900" width="2200" height="2600" fill="#c9f1f0"/><g stroke="#fff" stroke-width="5" opacity=".8">${Array.from({ length: 26 }, (_, i) => `<path d="M${-500 + i * 58} -900 V1300 M-900 ${-500 + i * 58} H1300"/>`).join('')}</g>`;

  // ---------- the rooms: six things in each, one of them a danger ----------
  const thing = (id, x, y, d, w = 34) => `<g data-a="${id}" class="stuff"><circle cx="${x}" cy="${y}" r="${w}" fill="transparent"/>${d}</g>`;
  const e = (id, x, y, ch, size = 54) => thing(id, x, y, emo(ch, x, y, size), Math.max(32, size / 1.7));
  const room = (wall, floor, body) => `<rect x="-900" y="-900" width="2200" height="1240" fill="${wall}"/><rect x="-900" y="270" width="2200" height="1200" fill="${floor}"/><path d="M-900 270 H1300" stroke="${INK}" stroke-width="5"/>${body}`;
  const ROOM = {
    kitchen: () => room('#ffeecb', '#e6b98a', `<rect x="120" y="150" width="150" height="140" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="138" y="196" width="114" height="74" rx="10" fill="#5a5f7d" stroke="${INK}" stroke-width="4"/><path d="M146 172 h20 M224 172 h20" stroke="#ff9f1c" stroke-width="10" stroke-linecap="round"/><ellipse cx="172" cy="150" rx="40" ry="8" fill="#ff7a4f" stroke="${INK}" stroke-width="3"/>
      ${thing('pan', 210, 138, `<g class="pan"><path d="M204 140 L292 128" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M204 140 L292 128" stroke="#6b4a2f" stroke-width="10" stroke-linecap="round"/><path d="M128 122 H216 L208 148 Q206 152 200 152 H144 Q138 152 136 148 Z" fill="#7d84a8" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>${emo('🥚', 170, 116, 26)}</g><rect x="126" y="100" width="180" height="56" fill="transparent"/>`)}
      ${thing('fridge', 58, 206, `<rect x="16" y="110" width="84" height="182" rx="14" fill="#cfe8ff" stroke="${INK}" stroke-width="5"/><path d="M16 176 h84 M88 132 v26 M88 190 v36" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${emo('🌈', 48, 144, 28)}`, 44)}${e('fruit', 316, 214, '🍎', 46)}<rect x="284" y="238" width="90" height="52" rx="6" fill="#c98a4b" stroke="${INK}" stroke-width="5"/>${e('plant', 64, 80, '🪴', 50)}${e('clock', 216, 38, '🕰️', 50)}${e('chair', 322, 340, '🪑', 66)}`),
    bath: () => room('#cfeeff', '#f3e3ff', `${thing('puddle', 196, 342, `<path d="M108 344 q8 -28 52 -26 t62 4 q58 -4 58 20 q0 26 -62 26 q-46 10 -78 -2 q-34 0 -32 -22z" fill="#6cc6ff" stroke="${INK}" stroke-width="4.5"/><path d="M146 336 q18 -8 38 -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="104" y="312" width="180" height="64" fill="transparent"/>`)}
      ${e('bathtub', 84, 222, '🛁', 118)}${thing('towel', 316, 130, `<path d="M270 84 H356" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M286 84 h54 v76 h-54 z" fill="#ff9ec7" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M286 140 h54" stroke="#fff" stroke-width="7"/>`)}${e('mirror', 214, 88, '🪞', 72)}${e('duck', 96, 116, '🦆', 42)}${thing('mat', 318, 316, `<ellipse cx="318" cy="318" rx="48" ry="18" fill="#7bd389" stroke="${INK}" stroke-width="4.5"/><ellipse cx="318" cy="318" rx="30" ry="9" fill="none" stroke="#fff" stroke-width="4"/>`)}`),
    stairs: () => room('#ffe0ec', '#d9a679', `<g fill="#e8bb86" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${[0, 1, 2, 3, 4].map((i) => `<path d="M${110 + i * 52} ${372 - i * 52} h300 v52 h-300 z"/>`).join('')}</g>
      <g stroke="${INK}" stroke-width="7">${[0, 1, 2, 3].map((i) => `<path d="M${136 + i * 52} ${372 - i * 52} v-104"/>`).join('')}</g>${thing('rail', 292, 112, `<path d="M116 288 L330 74" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M116 288 L330 74" stroke="#9b5de5" stroke-width="10" stroke-linecap="round"/>`, 34)}${thing('toys', 226, 226, `<g class="scoot">${emo('🛴', 226, 226, 92)}</g>`, 46)}${e('picture', 48, 56, '🖼️', 58)}${e('lamp', 176, 40, '💡', 46)}${e('window', 56, 168, '🪟', 74)}${e('cat', 44, 352, '🐈', 60)}`),
    laundry: () => room('#dff7e4', '#c9d6e8', `${thing('washer', 78, 222, `<rect x="20" y="152" width="118" height="138" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="79" cy="230" r="40" fill="#9bdcff" stroke="${INK}" stroke-width="5"/><g class="cogw" style="transform-origin:79px 230px"><path d="M56 226 q12 -16 24 0 t24 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g><circle cx="40" cy="170" r="6" fill="#ff9f1c"/><path d="M96 170 h28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, 56)}
      <g class="shelf"><path d="M196 92 H350" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M196 92 H350" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/></g>${thing('bleach', 196, 324, `<g class="bottle"><path d="M176 296 v-10 h22 v10 q18 6 18 24 v38 q0 8 -8 8 h-42 q-8 0 -8 -8 v-38 q0 -18 18 -24 z" fill="#ffe14d" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><rect x="174" y="274" width="26" height="14" rx="4" fill="#e5383b" stroke="${INK}" stroke-width="4"/><rect x="166" y="322" width="42" height="32" rx="5" fill="#fff" stroke="${INK}" stroke-width="3"/>${emo('☠️', 187, 338, 24)}</g>`, 44)}${e('basket', 300, 330, '🧺', 70)}${e('shirt', 262, 150, '👕', 56)}${e('broom', 330, 212, '🧹', 72)}${e('sun', 74, 62, '☀️', 56)}`),
    bedroom: () => room('#e5dcff', '#f0c9a0', `<rect x="196" y="24" width="132" height="146" rx="8" fill="#a9e2ff" stroke="${INK}" stroke-width="6"/>${emo('☁️', 262, 70, 44, 'bob')}<path d="M196 24 L160 44 V190 L196 170 M328 24 L360 44 V190 L328 170" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${thing('stool', 262, 226, `<g class="chair-w">${emo('🪑', 262, 222, 92)}</g>`, 46)}${e('bed', 76, 226, '🛏️', 124)}${e('lamp', 112, 76, '🪔', 44)}${e('books', 44, 96, '📚', 52)}${e('teddy', 312, 330, '🪀', 48)}${thing('rug', 166, 344, `<ellipse cx="166" cy="346" rx="78" ry="24" fill="#ff9ec7" stroke="${INK}" stroke-width="4.5"/><ellipse cx="166" cy="346" rx="52" ry="13" fill="none" stroke="#fff" stroke-width="5"/>`)}`),
  };
  const bear = (x, y, s = 1) => `<g id="bear" style="transform: translate(${x}px, ${y}px)"><g transform="scale(${s})"><g class="bear-in">${emo('🧸', 0, 0, 66)}<path d="M8 -26 l14 8 M10 -16 l10 -12" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M8 -26 l14 8 M10 -16 l10 -12" stroke="#ffd98a" stroke-width="4" stroke-linecap="round"/></g></g></g>`;
  // what the bear does with each danger, and how the fix looks
  const TRY = { kitchen: [292, 140], bath: [196, 316], stairs: [226, 190], laundry: [150, 330], bedroom: [262, 176] };
  const HOME = { kitchen: [180, 326], bath: [204, 262], stairs: [292, 184], laundry: [104, 338], bedroom: [250, 316] };
  const START = { kitchen: [180, 326], bath: [250, 262], stairs: [152, 342], laundry: [104, 338], bedroom: [250, 316] };


  // ---------- the germs: three things done with na Bruna's own body, or with her finger ----------
  const cloudOf = (list) => list.map(([x, y], k) => `<g class="germ-w" data-x="${x < 180 ? -1 : 1}">${A.germ(x, y, 0.9, COL[k % 5], k)}</g>`).join('');
  const flee = (S) => { S.$$('.germ-w').forEach((x) => { x.style.transition = 'transform .9s ease-out'; x.style.transform = `translate(${x.dataset.x * 420}px, -60px) rotate(${x.dataset.x * 500}deg)`; }); M.sounds.boing(); };
  const spray = (S, x, y, dx, dy, n = 8) => S.put('#over', Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${y})"><g class="burst slow-b" style="--dx:${dx + (i % 4 - 1.5) * 60}px;--dy:${dy + (i * 37) % 120 - 60}px;--i:${i}">${A.germ(0, 0, 0.62, COL[i % 5], i)}</g></g>`).join(''));
  const DO = {
    // A cough is coming: her hand, her elbow or her head, whatever she moves is how na Bruna coughs
    async cough(S, q, key) {
      const BY = 326, BS = 1.48; let got = null;
      S.draw(`${WALL}${cloudOf([[36, 40], [326, 40], [34, 330], [322, 330]])}${A.girl({ x: 160, y: BY, s: BS, mood: 'puff' })}<g id="over"></g>`);
      const g = S.$('[data-girl]'), from = { shoulder1: 70, elbow1: -8 }, POSE = { hand: { shoulder1: 42, elbow1: -152, neck: 4 }, elbow: { shoulder1: 212, elbow1: 84, neck: 10 }, head: { ...from, neck: -26 } };
      // her arm goes in front of her face
      { let arm = g.querySelector('[data-j="shoulder1"]'), all = arm.parentNode; const hd = g.querySelector('.hd'); while (!all.contains(hd)) { arm = all; all = arm.parentNode; } all.append(arm); }
      A.pose(g, from, 0);
      const at = { hand: S.joint(g.querySelector('.hold[data-hold="1"]')), elbow: S.joint(g.querySelector('[data-j="elbow1"]')), head: { x: 160, y: BY - BS * 196 } };
      const ring = '<circle r="21" fill="#ffd23f" fill-opacity=".35" stroke="#ff9f1c" stroke-width="5" stroke-dasharray="8 6" class="handle"/>';
      S.things(Object.entries(at).map(([id, p]) => ({ id, x: p.x, y: p.y, d: ring, r: 27 })));
      const mouth = { x: 160, y: BY - BS * 126 }, sky = { x: 160, y: -46 }, mix = (id, t) => { const a = A.both(from), b = A.both(POSE[id]); return Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t])); };
      const cough = async () => { A.mood(g, 'effort'); A.apply(g, { ...g.__pose, y: 6 }); B.fx.breathOut(); B.fx.crunch(); await S.wait(160); A.apply(g, { ...g.__pose, y: 0 }); };
      const rings = (v) => S.$$('.drag').forEach((d) => { d.style.visibility = v ? '' : 'hidden'; });
      await S.drag({
        key, say: [q.ask], ex: 'germ', right: (a) => a.item === 'elbow' && a.spot === 'mouth', one: () => ['elbow', 'mouth'], spots: () => [{ id: 'mouth', ...mouth, r: 74 }, { id: 'sky', ...sky, r: 52 }].filter((t) => !got || (got === 'head') === (t.id === 'sky')), // her head goes up, her arm goes to her mouth
        grab: (id) => { got = id; A.mood(g, 'puff'); S.$$(`.drag:not([data-d="${id}"])`).forEach((d) => { d.style.visibility = 'hidden'; }); }, drag: (id, p) => { const end = id === 'head' ? sky : mouth, h = at[id], all = Math.hypot(h.x - end.x, h.y - end.y); A.apply(g, mix(id, Math.max(0, Math.min(1, 1 - (Math.hypot(p.x - end.x, p.y - end.y) - 30) / all)))); },
        drop: (id, el, hit) => { got = null; if (!hit) { A.pose(g, from, 250); rings(true); } },
        bad: async (a) => { // on her hand they stay and travel with her; up in the air they rain on everybody
          rings(false); const palm = a.item === 'hand' && a.spot === 'mouth'; A.pose(g, palm ? POSE.hand : POSE.head, 140); await S.wait(160); await cough();
          if (palm) { g.querySelector('.hold[data-hold="1"]').innerHTML = [[-12, -2], [2, 6], [12, -4], [0, -12], [-6, 14]].map(([x, y], i) => A.germ(x, y, 0.42, COL[i], i)).join(''); A.mood(g, 'wow'); await A.pose(g, { shoulder1: 128, elbow1: 20 }, 350); A.loop(g, 'waving'); await S.wait(1900); g.querySelector('.hold[data-hold="1"]').innerHTML = ''; } else { spray(S, 160, 100, 0, 60, 14); A.mood(g, 'wow'); await S.wait(1900); S.put('#over', ''); }
          S.$$('.germ').forEach((x) => S.cls(x.firstChild, 'jolly', 900)); A.mood(g, 'puff'); A.pose(g, from, 250); rings(true);
        },
        good: async () => { rings(false); await A.pose(g, POSE.elbow, 200); await cough(); await S.wait(200); await cough(); await S.wait(500); S.put('#over', `<g class="pop">${emo('⭐', 262, 76, 48)}</g>`); await S.wait(250); flee(S); await S.wait(600); A.mood(g, 'laugh'); A.pose(g, { shoulder1: 128, elbow1: 20 }, 400); await S.wait(1000); },
      });
    },
    // A little cut: first it is washed, then the plaster
    async knee(S, q, key) {
      const small = [[118, 122], [246, 120], [180, 226]];
      S.draw(`${WALL}<path d="M-90 96 L176 138 L214 470" fill="none" stroke="${INK}" stroke-width="150" stroke-linecap="round" stroke-linejoin="round"/><path d="M-90 96 L176 138 L214 470" fill="none" stroke="${SKIN}" stroke-width="137" stroke-linecap="round" stroke-linejoin="round"/><path d="M-120 14 L30 38 Q44 100 16 184 L-120 168 Z" fill="#2ec4b6" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M116 92 q20 -14 42 -4 M118 196 q18 16 44 10" fill="none" stroke="${SKIN2}" stroke-width="7" stroke-linecap="round"/>
        <g class="cut"><path d="M166 152 q12 -10 22 2 q12 10 24 -4" fill="none" stroke="#e5383b" stroke-width="9" stroke-linecap="round"/><g class="dirt">${[[158, 134], [204, 168], [226, 140], [172, 178], [190, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#8a5a2c"/>`).join('')}</g></g><g id="germs">${small.map(([x, y], i) => A.germ(x, y, 0.8, COL[i], i)).join('')}</g><g id="over"></g><path d="M-900 326 H1300 V1400 H-900 Z" fill="#fff" stroke="${INK}" stroke-width="5"/>`);
      S.things([['wash', '🧼'], ['plaster', '🩹'], ['sock', '🧦'], ['hanky', '🧻']].map(([id, ch], i) => ({ id, x: 48 + i * 88, y: 364, d: emo(ch, 0, 0, 62) + (id === 'hanky' ? A.germ(8, 6, 0.6, COL[1], 9) : ''), r: 36 })).sort((a, b) => a.x - b.x));
      const spot = { id: 'knee', x: 188, y: 152, r: 74 };
      const step = (k, right, good) => S.drag({ key: key + k, say: k ? null : [q.ask], ex: 'germ', right: (a) => a.item === right, one: () => [right, 'knee'], spots: () => [spot], good,
        bad: async (a) => { await S.at(a.el, spot.x, spot.y, 140); B.fx.squelch(); await S.wait(300); S.$$('.germ').forEach((x) => S.cls(x.firstChild, 'jolly', 900)); a.el.classList.add('dangle'); if (k === 0 || a.item === 'hanky') M.sounds.giggle(); await S.wait(900); a.el.classList.remove('dangle'); await S.at(a.el, 250, 330, 360); } });
      await step(0, 'wash', async (a) => {
        for (let n = 0; n < 5; n++) { await S.at(a.el, spot.x + (n % 2 ? 34 : -34), spot.y + (n - 2) * 9, 170); B.fx.squelch(); S.add(Array.from({ length: 5 }, (_, i) => `<circle cx="${spot.x + (i * 41 + n * 23) % 110 - 55}" cy="${spot.y + (i * 29 + n * 31) % 90 - 45}" r="${9 + (i * 5 + n) % 12}" fill="#fff" opacity=".93" class="pop"/>`).join(''), '#over'); }
        a.el.classList.add('used'); B.fx.water(); S.$$('.germ').forEach((g, i) => { g.style.transition = `transform .9s ${i * 90}ms ease-in, opacity .4s .7s`; g.classList.add('gone'); }); await S.wait(700); S.$('.dirt').remove(); S.put('#over', ''); S.put('#germs', ''); M.sounds.match(); await S.wait(300);
      });
      await step(1, 'plaster', async (a) => { await S.at(a.el, spot.x, spot.y, 160); a.el.querySelector('.drag-in').style.scale = '1.7'; B.fx.snap(); await S.wait(500); S.put('#over', `<g class="pop">${emo('⭐', 262, 96, 46)}${emo('⭐', 110, 214, 34)}</g>`); M.sounds.giggle(); await S.wait(1200); });
    },
    // The used tissue: the bin, the table or n'Osset
    async tissue(S, q, key) {
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#e5dcff"/><path d="M-900 300 H1300 V1400 H-900 Z" fill="#d9a679"/><path d="M-900 300 H1300" stroke="${INK}" stroke-width="5"/>${A.girl({ x: 180, y: 214, s: 0.94, mood: 'happy' })}
        <g data-spot="table"><path d="M22 292 V384 M98 292 V384" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M22 292 V384 M98 292 V384" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="276" width="124" height="20" rx="8" fill="#e0a86a" stroke="${INK}" stroke-width="5"/>${emo('🍪', 30, 252, 36)}${emo('🥛', 84, 246, 46)}</g><g data-spot="bin">${emo('🗑️', 200, 362, 74)}</g><g data-spot="bear">${emo('🧸', 304, 332, 104)}</g><g id="over"></g>`);
      const g = S.$('[data-girl]'); A.pose(g, { shoulder1: 40, elbow1: -152 }, 0); B.fx.breathOut();
      S.things([{ id: 'paper', x: 252, y: 120, d: `<g class="bob"><path d="M-24 -10 L-8 -24 L4 -14 L20 -22 L18 -4 L28 10 L8 12 L0 26 L-10 12 L-28 16 L-18 2 Z" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>${A.germ(0, 0, 0.5, COL[0], 0)}</g>`, r: 36 }]);
      const at = { table: [58, 250], bin: [200, 350], bear: [304, 320] };
      await S.drag({
        key, say: [q.ask], ex: 'germ', right: (a) => a.spot === 'bin', one: () => ['paper', 'bin'], spots: () => Object.entries(at).map(([id, [x, y]]) => ({ id, x, y, r: 62 })),
        over: (id) => Object.keys(at).forEach((k) => S.$(`[data-spot="${k}"]`).classList.toggle('hot', k === id)),
        bad: async (a) => { await S.at(a.el, a.at.x, a.at.y, 140); const [x, y] = at[a.spot]; spray(S, x, y, 0, -40, 7); A.mood(g, 'wow'); S.cls(S.$(`[data-spot="${a.spot}"]`), 'no', 700); if (a.spot === 'bear') { B.fx.breathOut(); M.sounds.boing(); } else B.fx.gurgle(); await S.wait(1600); S.put('#over', ''); A.mood(g, 'happy'); },
        good: async (a) => { await S.at(a.el, 200, 326, 150); a.el.querySelector('.drag-in').style.scale = '.2'; B.fx.plop(); await S.wait(250); a.el.classList.add('used'); S.cls(S.$('[data-spot="bin"]'), 'no', 500); A.mood(g, 'laugh'); A.loop(g, 'clap'); await S.wait(1500); },
      });
    },
  };

  // ---------- the rooms, put right with her finger ----------
  const target = (x, y, r = 44) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".45" stroke="#2fbf71" stroke-width="6" stroke-dasharray="10 9" class="nag"/>`;
  // takes a thing of the room from where it is to its place, (dx, dy) away
  const carry = (S, sel, dx, dy) => S.until((done, on) => {
    const el = S.$(sel); let from = null, x = 0, y = 0; const all = el.closest('.stuff') || el; all.parentNode.append(all); // in front of the rug
    const put = (ms) => { el.style.transition = ms ? `transform ${ms}ms` : 'none'; el.style.transform = `translate(${x}px, ${y}px)`; };
    const end = () => { x = dx; y = dy; put(200); from = null; setTimeout(done, 260); };
    on('down', (p) => { const s = S.where(el); if (Math.hypot(p.x - s.x, p.y - s.y) < 74) { from = { x: p.x - x, y: p.y - y }; M.sounds.pop(); } });
    on('move', (p) => { if (from) { x = p.x - from.x; y = p.y - from.y; put(0); } });
    on('up', () => { if (!from) return; from = null; if (Math.hypot(x - dx, y - dy) < 66) end(); else { x = y = 0; put(300); } });
    S.self(end);
  });
  const GROWN = `<g class="grown"><path d="M-34 170 V60 Q-36 18 0 16 Q36 18 34 60 V170 Z" fill="#9b5de5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-26 36 Q-62 60 -66 96" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M-26 36 Q-62 60 -66 96" fill="none" stroke="#9b5de5" stroke-width="15" stroke-linecap="round"/><circle cx="-67" cy="102" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/><circle cy="-52" cx="0" r="15" fill="#8b8fa8" stroke="${INK}" stroke-width="5"/><circle cy="-14" r="34" fill="${SKIN}" stroke="${INK}" stroke-width="5"/><path d="M-34 -14 Q-38 -52 0 -50 Q38 -52 34 -14 Q22 -34 0 -34 Q-22 -34 -34 -14 Z" fill="#8b8fa8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g fill="none" stroke="${INK}" stroke-width="3.6"><circle cx="-13" cy="-10" r="9"/><circle cx="13" cy="-10" r="9"/><path d="M-4 -10 h8 M-9 8 q9 9 18 0" stroke-linecap="round"/></g><circle cx="-13" cy="-10" r="3" fill="${INK}"/><circle cx="13" cy="-10" r="3" fill="${INK}"/></g>`;
  const FIX = {
    kitchen: (S) => S.until((done, on) => { // the handle turns with her finger
      const pan = S.$('.pan'); let from = null, t = 0; const set = () => { pan.style.transition = 'none'; pan.style.transform = `translate(${344 * t}px, 0) scale(${1 - 2 * t}, 1)`; };
      const end = () => { from = null; pan.style.transition = ''; pan.style.transform = 'translate(344px, 0) scale(-1, 1)'; setTimeout(done, 450); };
      on('down', (p) => { if (Math.abs(p.y - 134) < 60 && p.x > 120) { from = p.x; M.sounds.pop(); } }); on('move', (p) => { if (from === null) return; t = Math.max(0, Math.min(1, (from - p.x) / 170)); set(); }); on('up', () => { if (from === null) return; if (t > 0.6) end(); else { t = 0; from = null; pan.style.transition = ''; pan.style.transform = ''; } });
      S.self(end);
    }),
    bath: (S) => S.until((done, on) => { // rub, rub, rub, until it is dry
      const el = S.$('[data-p="puddle"]'); let left = 16, prev = null; S.put('#over', `<g id="cloth" style="transform:translate(196px,268px)"><g class="nag"><path d="M-36 -18 Q-10 -30 34 -18 L40 16 Q6 30 -38 18 Z" fill="#ff9ec7" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-26 -6 H26 M-28 6 H28" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>`);
      const rub = (n) => { left -= n; el.style.transition = 'opacity .2s, transform .2s'; el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; el.style.opacity = Math.max(0, left / 16).toFixed(2); el.style.transform = `scale(${0.4 + 0.6 * Math.max(0, left) / 16})`; if (left <= 0) { S.put('#over', ''); done(); } };
      on('down', (p) => { prev = p; M.sounds.pop(); }); on('up', () => { prev = null; });
      on('move', (p) => { if (!prev) return; const c = S.$('#cloth'); if (c) { c.style.transform = `translate(${p.x}px, ${p.y - 8}px)`; c.firstChild.classList.remove('nag'); } if (Math.hypot(p.x - prev.x, p.y - prev.y) < 16) return; prev = p; if (Math.abs(p.x - 196) < 110 && Math.abs(p.y - 342) < 56) { rub(1); B.fx.squelch(); } });
      S.self(() => rub(16));
    }),
    stairs: async (S) => { S.put('#over', target(60, 268)); await carry(S, '.scoot', -166, 42); },
    bedroom: async (S) => { S.put('#over', target(166, 306)); await carry(S, '.chair-w', -96, 84); },
    laundry: async (S) => { // it is poison: the grown-up is the one who picks it up
      S.put('#over', `<g id="gran" data-t="gran" style="transform:translate(330px, 200px)"><rect x="-96" y="-74" width="150" height="262" fill="transparent"/><g class="bob">${GROWN}</g></g>`);
      const gran = S.$('#gran'), end = (done) => { M.sounds.pop(); done(); };
      await S.until((done, on) => { on('down', (p) => { if (p.el.closest('#gran')) end(done); }); S.self(() => end(done)); });
      await S.move(gran, 'translate(268px, 200px)', 700); S.$('.bottle').style.transition = 'transform .8s'; S.$('.bottle').style.transform = 'translate(128px, -266px) scale(.98)'; await S.wait(800); S.move(gran, 'translate(330px, 200px)', 500);
    },
  };

  B.place(6, {
    draw(S) { S.draw(`${WALL}${HANDS}<g id="foam"></g><g id="germs">${SPOTS.map(([x, y], i) => A.germ(x, y, 0.86, COL[i % 5], i)).join('')}</g><g id="tap"></g><g id="over"></g>`); },
    async explore(S) {
      await S.tell(T.explore);
      const rain = (n) => { S.put('#over', Array.from({ length: 18 }, (_, i) => emo('💧', 20 + (i * 71) % 330, -30 - (i % 4) * 40, 34, 'shower', `style="--i:${i % 7}"`)).join('')); for (let i = 0; i < n; i++) setTimeout(() => S.alive() && B.fx.water(), i * 350); };
      const tool = (ch, x, y) => S.put('#tap', `<g data-a="tool" class="tool"><circle cx="${x}" cy="${y}" r="46" fill="#fff" stroke="#ff9f1c" stroke-width="7"/>${emo(ch, x, y, 54)}</g>`);
      const press = async (ch, line) => { tool(ch, 58, 340); S.say(line); document.body.classList.add('asking'); await S.tap(); document.body.classList.remove('asking'); S.put('#tap', ''); M.sounds.pop(); };
      await press('🚿', T.wash[0]); rain(3); await S.wait(1300); S.put('#over', '');
      await press('🧼', T.wash[1]);
      S.put('#foam', SPOTS.map(([x, y], i) => `<circle cx="${x + 12}" cy="${y + 10}" r="13" fill="#fff" opacity=".95" class="pop" style="--i:${i}"/>`).join('')); await S.wait(500);
      // scrub: every germ needs the finger over it for a while, and grows foam
      S.say(T.wash[2]);
      const left = SPOTS.map(() => 7), foam = S.$('#foam'); let snd = 0;
      await S.until((done, on) => {
        let down = false, prev = null;
        const rub = (p, k = 1) => {
          SPOTS.forEach(([x, y], i) => {
            if (left[i] <= 0 || Math.hypot(p.x - x, p.y - y) > 46) return;
            left[i] -= k;
            if (left[i] <= 0) { const g = S.$(`[data-germ="${i}"]`); g.classList.add('dizzy'); B.fx.bone(i); if (left.every((n) => n <= 0)) setTimeout(done, 600); }
          });
          if (foam.childElementCount < 90) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', p.x + Math.random() * 40 - 20); c.setAttribute('cy', p.y + Math.random() * 40 - 20); c.setAttribute('r', 7 + Math.random() * 13); c.setAttribute('class', 'bubble-w'); foam.appendChild(c); }
          if (performance.now() - snd > 260) { snd = performance.now(); B.fx.squelch(); }
        };
        on('down', (p) => { down = true; prev = p; rub(p, 2); });
        on('move', (p) => { if (!down || Math.hypot(p.x - prev.x, p.y - prev.y) < 7) return; prev = p; rub(p); });
        on('up', () => { down = false; });
      }, () => { const c = S.svg.getScreenCTM(); SPOTS.forEach(([x, y]) => { for (let k = 0; k < 4; k++) S.svg.parentNode.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: c.e + x * c.a, clientY: c.f + y * c.d })); }); });
      await press('🚿', T.wash[3]); rain(4); S.$$('.germ').forEach((g, i) => { g.style.transition = `transform 1.2s ${i * 60}ms ease-in, opacity .4s ${900 + i * 60}ms`; g.classList.add('gone'); }); S.$('#foam').classList.add('gone'); M.sounds.giggle();
      await S.wait(1900); S.put('#over', ''); S.put('#germs', '');
      await press('🧻', T.wash[4]); S.$('.big-hand').classList.add('shine'); M.sounds.match();
      await S.tell(T.bye);
    },
    async mission(S) {
      const germs = S.make.germs(2), rooms = S.make.rooms(2);
      S.steps(5);
      for (const [i, q] of germs.entries()) { await DO[q.id](S, q, 'g' + i); S.step(); }
      for (const [i, r] of rooms.entries()) {
        S.draw(ROOM[r.id]() + bear(...START[r.id], 0.9) + '<g id="over"></g>');
        const b = S.$('#bear'), [x, y] = TRY[r.id], [hx, hy] = HOME[r.id];
        await S.ask({ key: 'r' + i, say: [r.ask], right: r.danger, ex: 'danger', good: async () => { // the bear tries it first
          await S.move(b, `translate(${x}px, ${y}px)`, 600); S.$('.bear-in').classList.add('oops'); M.sounds.boing(); S.put('#over', emo('💫', x, y - 40, 44, 'pop')); await S.wait(1000);
          S.put('#over', ''); S.$('.bear-in').classList.remove('oops'); await S.move(b, `translate(${hx}px, ${hy}px)`, 450);
        } });
        S.clean(); S.$$('.stuff').forEach((t) => { t.dataset.p = t.dataset.a; delete t.dataset.a; });
        S.say(r.fix); await FIX[r.id](S);
        M.sounds.match(); S.$('.bear-in').classList.add('happy'); M.sounds.giggle(); S.put('#over', emo('⭐', x, y - 20, 60, 'pop')); await S.wait(1400); S.step();
      }
      // 112, dialled by herself
      const D = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, ''];
      S.draw(`${WALL}<rect x="66" y="-6" width="228" height="412" rx="38" fill="#3a3a5c"/><rect x="80" y="8" width="200" height="384" rx="26" fill="#fff"/><rect x="96" y="22" width="168" height="62" rx="16" fill="#e8f6ff" stroke="${INK}" stroke-width="4"/><g id="dial"></g>${D.map((n, k) => (n === '' ? '' : `<g data-a="${n}"><circle cx="${116 + (k % 3) * 64}" cy="${126 + Math.floor(k / 3) * 70}" r="30" fill="#f1ecff" stroke="${INK}" stroke-width="4"/><text x="${116 + (k % 3) * 64}" y="${128 + Math.floor(k / 3) * 70}" class="digit">${n}</text></g>`)).join('')}<g id="over"></g>${bear(322, 352, 0.8)}`);
      // they show it, it goes, and she dials it from memory
      S.put('#dial', '<text x="180" y="55" class="digit big pop">112</text>'); [0, 0, 2].forEach((n, k) => setTimeout(() => S.alive() && B.fx.bone(n), k * 300));
      await S.tell(T.number); S.put('#dial', '');
      let typed = '';
      for (const [k, n] of ['1', '1', '2'].entries()) {
        await S.ask({ key: 'call' + k, say: k ? null : [T.call], right: n, good: async () => { typed += n; S.put('#dial', `<text x="180" y="55" class="digit big">${typed}</text>`); B.fx.bone(k * 2); } });
        S.clean();
      }
      S.put('#over', emo('🚑', 180, 330, 84, 'pop')); [5, 3, 5, 3].forEach((n, k) => setTimeout(() => S.alive() && B.fx.bone(n), k * 260));
      await S.tell(T.called); S.step();
    },
    async wow(S) {
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" class="dusk"/><path d="M-900 330 H1300 V1400 H-900 Z" fill="#6fbf73"/><path d="M-900 330 H1300" stroke="${INK}" stroke-width="5"/>
        <g class="home"><rect x="98" y="150" width="164" height="182" fill="#fff1d6" stroke="${INK}" stroke-width="6"/><path d="M78 154 L180 62 L282 154 Z" fill="#e5735f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${[[118, 176], [204, 176]].map(([x, y]) => `<rect x="${x}" y="${y}" width="38" height="42" rx="5" fill="#fff6a8" stroke="${INK}" stroke-width="4"/><path d="M${x + 19} ${y} v42 M${x} ${y + 21} h38" stroke="${INK}" stroke-width="3"/>`).join('')}<path d="M156 332 V262 Q180 240 204 262 V332 Z" fill="#9b5de5" stroke="${INK}" stroke-width="5"/></g>
        <g class="big-dome"><path d="M-6 336 A186 300 0 0 1 366 336 Z" fill="#8ff0e4" fill-opacity=".3" stroke="#2ec4b6" stroke-width="8"/><path d="M34 200 Q58 110 120 66" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/></g>
        <g class="cape"><path d="M58 236 Q20 300 34 356 L90 356 Q104 296 84 236 Z" fill="#e5383b" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" class="cape-in"/></g>${A.girl({ x: 72, y: 300, s: 0.62, mood: 'laugh' })}<g transform="translate(300 334)"><g class="bear-in happy">${emo('🧸', 0, 0, 66)}${emo('🏅', 4, 16, 30)}</g></g>
        <g class="parade">${Array.from({ length: 9 }, (_, i) => `<g class="roll" style="--i:${i}">${A.germ(0, 0, 0.8, COL[i % 5], i)}</g>`).join('')}</g>`);
      const g = S.$('[data-girl]'); A.pose(g, 'star', 300);
      B.fx.zap(); await S.wait(700); S.$('.big-dome').classList.add('open'); M.sounds.win(); A.pose(g, { shoulder1: 160, shoulder: 60, 'elbow-1': -90, hip: 16 }, 400);
      for (let i = 0; i < 9; i++) setTimeout(() => S.alive() && B.fx.bone(i), 900 + i * 260);
      await S.tell(T.wow); await S.wait(2600);
    },
  });
})();
