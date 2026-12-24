// 2. Ossos i músculs: the X-ray room. The skeleton is a toy (pull her hands and feet, tap the bones); in the mission three bones float in the
// water and she puts them in their place, oils the joint that is stuck, and takes a message from a sense to the brain and to the muscles.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[2];
  const { INK, emo } = A;
  const PX = 180, PY = 262, K = 1.06; // where she stands
  const ROOM = `<rect x="-900" y="-900" width="2200" height="2600" fill="#0d2350"/><g stroke="#1c3f7d" stroke-width="2">${Array.from({ length: 34 }, (_, i) => `<path d="M${-500 + i * 44} -500 V900 M-500 ${-500 + i * 44} H1000"/>`).join('')}</g>
    <g class="machine"><rect x="42" y="-6" width="276" height="414" rx="34" fill="#12316a" stroke="#6fc3ff" stroke-width="5"/><rect x="42" y="-6" width="276" height="414" rx="34" fill="none" stroke="#2f69b5" stroke-width="12" opacity=".35"/><rect class="scan" x="48" y="0" width="264" height="12" rx="6" fill="#9be7ff" opacity=".55"/></g>`;
  const LIGHTS = `<g>${[['#ff6fb5', 20, 40], ['#ffd23f', 20, 76], ['#2ec4b6', 20, 112], ['#ff9f1c', 340, 40], ['#9b5de5', 340, 76], ['#2fbf71', 340, 112]].map(([c, x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="${INK}" stroke-width="3" class="blink" style="--i:${i}"/>`).join('')}</g>`;
  const draw = (S, o = {}) => S.draw(`${ROOM}${LIGHTS}<g id="back"></g>${A.girl({ x: PX, y: PY, s: K, look: 'xray', mood: 'happy' })}<g id="over"></g>`);
  const girl = (S) => S.$('[data-girl]');
  const local = (p) => ({ x: (p.x - PX) / K, y: (p.y - PY) / K });
  const boneAt = { skull: [0, -147], ribs: [0, -58], spine: [0, -30], pelvis: [0, 2], femur: [14, 32], hand: [30, 0], foot: [16, 114], arm: [32, -62], shin: [16, 84] };

  // ---------- the pieces, each drawn alone round 0,0: they float beside her, a little bigger than hers ----------
  const PIECE = {
    skull: [0, -4, A.SKULL], ribs: [0, -56, `<path d="M0 -80 V-34" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M0 -80 V-34" stroke="${A.BO}" stroke-width="6" stroke-linecap="round"/>${A.RIBS}`], spine: [0, -53, A.SPINE], pelvis: [0, 1, A.PELVIS], femur: [0, 26, A.long(1, 51, 5.4)], hand: [0, 10, A.HAND], foot: [-5, 4, A.FOOT(-1)],
  };
  const piece = (id, k = 1.3) => `<g class="bob"><g transform="scale(${id === 'spine' ? 1.06 : k}) translate(${-PIECE[id][0]} ${-PIECE[id][1]})">${PIECE[id][2]}</g></g>`;
  const WATER = `<rect x="-900" y="-900" width="2200" height="2600" fill="#39c6e8" opacity=".2"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 83) % 372 - 6}" cy="430" r="${4 + (i * 5) % 8}" fill="none" stroke="#bff1ff" stroke-width="3" class="fizz" style="--i:${i}"/>`).join('')}`;

  B.place(2, {
    draw(S) { draw(S); },
    async explore(S, before) {
      const g = girl(S), hands = [['arm', -1], ['arm', 1], ['leg', -1], ['leg', 1]];
      // round handles on her hands and feet, so it is plain that they pull
      const grip = (part, s) => { const j = g.querySelector(`.bo [data-j="${part === 'arm' ? 'wrist' : 'ankle'}${s}"]`); const c = document.createElementNS('http://www.w3.org/2000/svg', 'g'); c.innerHTML = `<circle class="grip" cy="${part === 'arm' ? 9 : 4}" r="19"/>`; c.setAttribute('data-grip', part + s); j.appendChild(c); };
      hands.forEach(([p, s]) => grip(p, s));
      S.say(T.explore);
      A.loop(g, 'breathe', 0.4);
      const tried = new Set(); let held = null, told = 0;
      await S.until((done, on) => {
        const ready = () => { B.go.hidden = false; B.go.__fn = done; };
        if (before) ready();
        const count = (k) => { tried.add(k); if (tried.size >= 4) ready(); };
        on('down', (p) => {
          const h = p.el.closest('[data-grip]'), b = p.el.closest('[data-bone]');
          if (h) { held = [h.dataset.grip.slice(0, 3), +h.dataset.grip.slice(3)]; B.fx.snap(); g.classList.add('pulled'); return; }
          if (!b) return;
          const id = b.dataset.bone; M.sounds.pop(); B.fx.bone(Object.keys(boneAt).indexOf(id));
          S.$$(`[data-bone="${id}"]`).forEach((x) => S.cls(x, 'glow', 1300));
          const f = U.BONES[{ arm: 'x', shin: 'x' }[id] || id];
          S.say(f ? f.fact : T.bones); count(id);
        });
        on('move', (p) => { if (!held) return; const l = local(p); A.pull(g, held[0], held[1], l.x, l.y); });
        on('up', () => {
          if (!held) return;
          const [part, s] = held; held = null;
          count(part + s); B.fx.bone(part === 'arm' ? 4 : 1);
          if (told < 2) S.say(told ? T.muscles : T.bones), told++;
        });
      });
      S.$$('[data-grip]').forEach((x) => x.remove());
      A.pose(g, 'cheer', 300); await S.wait(500); await A.pose(g, 'stand', 300);
    },
    async mission(S) {
      const bones = S.make.bones(), j = S.make.joints(1)[0], order = S.make.orders()[0];
      S.steps(bones.gone.length + 2);
      await floating(S, bones);
      await stuck(S, j);
      await message(S, order);
    },
    async wow(S) {
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#160c33"/><g class="beams">${[['#ff6fb5', -20], ['#2ec4b6', 14], ['#ffd23f', 40]].map(([c, a], i) => `<path d="M180 -260 L${40 + i * 100} 460 L${160 + i * 100} 460 Z" fill="${c}" opacity=".2" class="beam" style="--i:${i}" transform="rotate(${a / 4} 180 -260)"/>`).join('')}</g>
        <ellipse cx="180" cy="392" rx="330" ry="66" fill="#3b2070"/><g>${Array.from({ length: 22 }, (_, i) => `<circle cx="${-60 + (i * 97) % 480}" cy="${-60 + (i * 61) % 250}" r="${2 + i % 3}" fill="#fff" class="blink" style="--i:${i}"/>`).join('')}</g>
        <g transform="translate(180 6)"><g class="disco"><path d="M0 -300 V-34" stroke="#cfd6ff" stroke-width="3"/><circle r="34" fill="#cfd6ff" stroke="${INK}" stroke-width="4"/><path d="M-33 -8 H33 M-33 9 H33 M-18 -28 Q-26 0 -18 28 M18 -28 Q26 0 18 28 M0 -34 V34" stroke="#8f97d8" stroke-width="3" fill="none"/></g></g>
        ${[[70, 300, 0.62, 'k1'], [292, 300, 0.62, 'k2']].map(([x, y, s, id]) => `<g data-girl="${id}" class="girl bare" transform="translate(${x} ${y}) scale(${s})"><g data-j="all">${A.bones()}</g></g>`).join('')}
        ${A.girl({ x: 180, y: 262, s: 0.98, look: 'xray', mood: 'laugh' })}${A.dog(290, 398, 0.9)}`);
      const g = S.$('[data-girl="bruna"]'), k1 = S.$('[data-girl="k1"]'), k2 = S.$('[data-girl="k2"]');
      g.classList.add('bare');
      const tune = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 2, 4, 6, 6, 5, 4]; let n = 0;
      const beat = setInterval(() => { if (!S.alive()) { clearInterval(beat); return; } B.fx.bone(tune[n++ % tune.length]); if (n % 2) B.fx.snap(); }, 230);
      A.loop(g, 'dance', 1.1); A.loop(k1, 'floss', 1.1); A.loop(k2, 'floss', 1.1);
      S.$('.dog').classList.add('run');
      await S.tell(T.wow); await S.wait(1200);
      A.loop(g, 'jump', 1.2); A.loop(k1, 'dance', 1.1); A.loop(k2, 'dance', 1.1); await S.wait(2200);
      g.classList.remove('bare', 'xray'); g.classList.add('flesh'); g.querySelector('.bo').remove(); M.sounds.win(); A.loop(g, 'clap'); // and back in her skin
      await S.wait(2200); clearInterval(beat);
    },
  });

  // Three bones are gone and five float round her: she drags each to its gap. One that does not belong there dangles, and drops off
  const USE = { // how she tries the bone she has just got back
    skull: { neck: 18 }, ribs: { shoulder: 64, y: -6 }, spine: { chest: 12, shoulder: 50 }, pelvis: { hip: 26, shoulder: 40, y: 4 }, femur: { 'hip-1': 78, 'knee-1': -6, shoulder: 40 }, hand: { 'shoulder-1': 132, 'elbow-1': 34 }, foot: { 'hip-1': 34, 'ankle-1': 26, shoulder: 60 },
  };
  async function floating(S, q) {
    draw(S);
    const g = girl(S), gap = {};
    S.put('#back', WATER);
    q.gone.forEach((id) => { gap[id] = S.$(`[data-bone="${id}"]`); gap[id].classList.add('gone'); }); // the first of the pair: one hand, one leg
    A.loop(g, 'breathe', 0.4);
    const AT = [[52, 64], [308, 92], [50, 206], [308, 250], [58, 344]];
    S.things(q.all.map((id, i) => ({ id, x: AT[i][0], y: AT[i][1], d: piece(id), r: 40 })));
    S.say(T.missing);
    const left = new Set(q.gone);
    while (left.size) {
      await S.drag({
        key: (a) => 'b' + a.spot, ex: 'bone', right: (a) => a.item === a.spot, one: (a) => (a ? [a.spot, a.spot] : [[...left][0], [...left][0]]),
        spots: () => [...left].map((id) => ({ id, ...S.where(gap[id]), r: 58 })),
        over: (id) => left.forEach((k) => gap[k].classList.toggle('hot', k === id)),
        bad: async (a) => { A.mood(g, 'wow'); await S.at(a.el, a.at.x, a.at.y, 140); a.el.classList.add('dangle'); B.fx.snap(); A.pose(g, USE[a.spot], 260); await S.wait(1000); a.el.classList.remove('dangle'); M.sounds.boing(); await S.at(a.el, a.at.x + 14, 392, 420); A.mood(g, 'happy'); A.loop(g, 'breathe', 0.4); },
        good: async (a) => {
          left.delete(a.item); await S.at(a.el, a.at.x, a.at.y, 160);
          a.el.classList.add('used'); gap[a.item].classList.remove('gone', 'hot'); S.cls(gap[a.item], 'glow', 1500); B.fx.snap(); B.fx.bone(5);
          S.say(U.BONES[a.item].fact); A.mood(g, 'laugh');
          for (let n = 0; n < 2; n++) { await A.pose(g, USE[a.item], 300); await A.pose(g, 'stand', 260); }
          await S.wait(600); A.mood(g, 'happy'); A.loop(g, 'breathe', 0.4); S.step();
        },
      });
    }
    await S.wait(900);
  }

  // A joint is stuck: she tries and only the rest of her moves
  const TRY = {
    neck: { want: { neck: 0 }, y: 0 }, shoulder: { want: { elbow1: 30, wrist1: 20 } }, elbow: { want: { shoulder1: 58 } }, wrist: { want: { shoulder1: 128, elbow1: 34 } },
    hip: { want: { knee1: -58 } }, knee: { want: { hip1: 46, 'shoulder-1': 40 } }, ankle: { want: { shoulder: 140 } },
  };
  const DONE = { neck: { neck: -20 }, shoulder: { shoulder1: 160 }, elbow: { shoulder1: 40, elbow1: -152 }, wrist: { shoulder1: 128, elbow1: 34, wrist1: 40 }, hip: { hip1: 82, knee1: -6 }, knee: { hip1: 60, knee1: -96, 'shoulder-1': 50 }, ankle: { ankle: 26, shoulder: 150, y: -12 } };
  const PROP = { neck: ['🪁', 286, -4], shoulder: ['🍎', 300, 6], elbow: ['🥄', 268, 214], wrist: ['👋', 292, 60], hip: ['🪜', 286, 330], knee: ['🏁', 300, 330], ankle: ['🍪', 180, -14] };
  // The tip of the can is its 0,0: that is what has to touch the joint
  const CAN = `<g class="can"><path d="M2 -2 L30 -34" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M2 -2 L30 -34" stroke="#cfd6ea" stroke-width="5" stroke-linecap="round"/><path d="M26 -46 H72 V-4 Q72 4 64 4 H34 Q26 4 26 -4 Z" fill="#2ec4b6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M34 -46 L42 -62 H56 L64 -46 Z" fill="#cfd6ea" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M72 -38 q20 4 14 22 q-4 8 -14 8" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M49 -34 C56 -24 60 -20 60 -14 A11 10 0 0 1 38 -14 C38 -20 42 -24 49 -34 Z" fill="#ffd23f"/><rect x="0" y="-60" width="90" height="70" fill="transparent"/></g>`;
  async function stuck(S, j) {
    draw(S);
    const g = girl(S), t = TRY[j]; let on = true, busy = false;
    S.put('#back', emo(PROP[j][0], PROP[j][1], PROP[j][2], 50, 'bob'));
    const dots = S.$$('[data-joint]'); dots.forEach((c) => c.classList.add('spot'));
    S.things([{ id: 'can', x: 26, y: 380, d: CAN, r: 14 }]);
    // she tries, and only the rest of her moves; while the can is in the air she keeps still with everything apart
    (async () => { while (on && S.alive()) { if (!busy) { await A.pose(g, t.want, 380); if (!busy) S.cls(g.querySelector('.bo'), 'tug', 500); } await new Promise((r) => setTimeout(r, 800)); if (!on || !S.alive()) return; if (!busy) await A.pose(g, 'stand', 380); await new Promise((r) => setTimeout(r, 800)); } })();
    const squirt = (a, c) => { S.cls(a.el.querySelector('.can'), 'pour', 800); B.fx.drip(); const d = S.add(`<g transform="translate(${a.at.x} ${a.at.y})"><path d="M0 -12 C8 0 11 4 11 9 A11 10 0 0 1 -11 9 C-11 4 -8 0 0 -12 Z" fill="${c}" stroke="${INK}" stroke-width="3" class="oil"/></g>`, '#over'); setTimeout(() => d.remove(), 1200); };
    await S.drag({
      key: 'joint', ex: 'joint', say: [U.JOINTS[j].stuck, T.joint], right: (a) => a.spot === j, one: () => ['can', j],
      spots: () => dots.map((c) => ({ id: c.dataset.joint, ...S.where(c), r: 34, c })),
      over: (id) => dots.forEach((c) => c.classList.toggle('hot', c.dataset.joint === id)),
      grab: () => { busy = true; A.pose(g, { shoulder: 50, elbow: 8, hip: 18 }, 260); }, drop: (i, el, hit) => { if (!hit) busy = false; },
      bad: async (a) => { squirt(a, '#ffd23f'); A.mood(g, 'wow'); S.cls(g.querySelector('.bo'), 'tug', 500); await S.wait(900); A.mood(g, 'happy'); busy = false; },
      good: async (a) => {
        on = false; S.put('#back', ''); squirt(a, '#ffd23f'); a.el.classList.add('used'); B.fx.snap(); M.sounds.pop();
        dots.forEach((c) => { c.classList.remove('spot', 'hot'); if (c.dataset.joint === j) c.classList.add('oiled'); });
        await A.pose(g, DONE[j], 420); M.sounds.boing(); A.mood(g, 'laugh');
        const { x, y } = S.where(dots.filter((c) => c.dataset.joint === j).pop());
        S.put('#over', S.lab(U.JOINTS[j].name, j === 'neck' ? x + 92 : Math.min(286, Math.max(74, x)), j === 'neck' ? y + 6 : y - 26, { cls: 'big' }));
        for (let n = 0; n < 2; n++) { await A.pose(g, 'stand', 260); await A.pose(g, DONE[j], 260); }
        await S.wait(900); S.put('#over', ''); A.pose(g, 'stand', 250);
      },
    });
    S.step();
  }

  // A message: a sense notices, the brain decides, the muscles move. Her finger is the message: it goes from place to place
  const AT = { eyes: [80, 36], ears: [58, 128], nose: [302, 128], brain: [180, 100], arms: [58, 240], legs: [298, 330] };
  const WAY = { eyes: 'M104 46 Q150 66 180 96', ears: 'M88 124 Q140 118 180 96', nose: 'M272 124 Q220 118 180 96', arms: 'M180 96 V172 L146 180 L100 232', legs: 'M180 96 V262 L196 300 L268 328' };
  async function message(S, o) {
    draw(S);
    const g = girl(S); A.loop(g, 'breathe', 0.4);
    const node = (id) => { const [x, y] = AT[id]; return `<g data-n="${id}" class="node"><circle cx="${x}" cy="${y}" r="36" fill="transparent"/><circle cx="${x}" cy="${y}" r="29" fill="#fff" stroke="${id === 'brain' ? '#ff6fb5' : ['arms', 'legs'].includes(id) ? '#2ec4b6' : '#ffd23f'}" stroke-width="6"/>${emo(U.NODES[id].e, x, y + 1, 40)}${S.lab(U.NODES[id].name, x, id === 'brain' ? y - 38 : y + 48, { cls: 'night' })}</g>`; };
    S.put('#over', `<g class="ways">${Object.values(WAY).map((d) => `<path d="${d}" fill="none" stroke="#2f69b5" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 11"/>`).join('')}</g><path id="trail" class="trail" d=""/><path id="way" d="" fill="none"/>${Object.keys(AT).map(node).join('')}<g class="spark" opacity="0"><circle r="17" fill="#fff36b" opacity=".45"/><circle r="9" fill="#fff36b" stroke="#ff9f1c" stroke-width="3"/></g><circle cx="312" cy="38" r="36" fill="#fff" stroke="${INK}" stroke-width="4"/>${emo(o.e, 312, 39, 48, 'bob')}`);
    const spark = S.$('.spark'), way = S.$('#way'), trail = S.$('#trail');
    let line = '', from = null;
    S.say(o.ask, T.path);
    for (const [n, id] of o.path.entries()) {
      await S.act({
        key: 'm' + n, ex: 'path', right: id, still: n ? 0 : 900,
        set: (answer, on) => {
          const hit = (p) => Object.keys(AT).find((k) => k !== from && Math.hypot(p.x - AT[k][0], p.y - AT[k][1]) < 34);
          on('down', (p) => { const k = hit(p); if (k && !S.early) answer(k); });
          on('move', (p) => { if (!from || !p.e.buttons) return; trail.setAttribute('d', `M${AT[from][0]} ${AT[from][1]} L${p.x.toFixed(0)} ${p.y.toFixed(0)}`); const k = hit(p); if (k) answer(k); });
          on('up', () => trail.setAttribute('d', ''));
          S.self(() => answer(id), () => answer(n ? 'nose' : 'brain'));
        },
        bad: async (k) => { trail.setAttribute('d', ''); const [x, y] = AT[k]; S.cls(S.$(`[data-n="${k}"]`), 'no', 700); S.add(`<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -34 V-48" transform="rotate(${i * 45})" stroke="#ff7a4f" stroke-width="6" stroke-linecap="round" class="ray"/>`).join('')}</g>`, '#over'); M.sounds.boing(); A.mood(g, 'wow'); await S.wait(1200); A.mood(g, 'happy'); },
        good: async () => {
          trail.setAttribute('d', ''); from = id;
          S.$(`[data-n="${id}"]`).classList.add('on'); B.fx.zap();
          if (n === 0) { line = `M${AT[id][0]} ${AT[id][1]} `; spark.setAttribute('opacity', '1'); spark.setAttribute('transform', `translate(${AT[id][0]} ${AT[id][1]})`); return; }
          way.setAttribute('d', n === 1 ? line + WAY[o.path[0]].replace('M', 'L') : WAY[id] + ` L${AT[id][0]} ${AT[id][1]}`);
          await S.travel(spark, way, n === 1 ? 500 : 800); B.fx.zap();
        },
      });
    }
    spark.setAttribute('opacity', '0');
    S.$$('.node, .ways').forEach((x) => x.classList.add('dim'));
    const act = { catch: () => A.pose(g, 'cheer', 300), dance: () => A.loop(g, 'dance'), walk: () => A.loop(g, 'walk'), wave: () => A.loop(g, 'waving'), run: () => A.loop(g, 'run'), cheer: () => A.loop(g, 'clap') }[o.move];
    act(); A.mood(g, 'laugh'); M.sounds.boing();
    if (o.move === 'catch') { const b = S.add(`<g>${emo('⚽', 330, -120, 50)}</g>`, '#over').firstChild; b.style.transition = 'transform .4s'; void b.getBoundingClientRect(); b.style.transform = `translate(${PX - 330}px, 178px)`; }
    await S.tell(T.chain);
    S.step();
  }
})();
