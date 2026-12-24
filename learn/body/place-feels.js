// 8. Les emocions: each feeling changes something she can point at in the body (the heart, the throat, the belly, the cheeks).
// Rule 7: no hearts. A choice that does not help shows how na Bruna feels then, and she picks again. No feeling is a bad one.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[8];
  const { INK, emo } = A;
  const BG = { joy: '#fff0a8', fear: '#b9c2ff', anger: '#ffc2b0', sad: '#bfe4f5', nerves: '#e6d0ff', shy: '#ffd3e4', none: '#d8f3e6', calm: '#c9f2dc' };
  const cheeks = (o) => `<circle cx="-27" cy="-134" r="12" fill="#ff3f5e" opacity="${o}" class="blush"/><circle cx="27" cy="-134" r="12" fill="#ff3f5e" opacity="${o}" class="blush"/>`;
  const H = (cls) => `<g class="${cls}">${A.heart(0, -62, 0.86)}</g>`;
  const FEEL = { // face, what the body does, what is seen inside
    joy: { mood: 'laugh', loop: 'jump', in: H('calm-h') + [[-20, -84], [20, -84], [-16, -22], [16, -22], [0, -100]].map(([x, y], i) => `<path d="M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3} Z" fill="#fff" stroke="#ff9f1c" stroke-width="2" class="twinkle" style="--i:${i}"/>`).join('') },
    fear: { mood: 'fear', loop: 'shiver', in: H('quick') },
    anger: { mood: 'angry', pose: 'tense', in: `${cheeks(0.85)}${[-24, 0, 24].map((x, i) => `<path d="M${x} -224 q9 -9 0 -18 t0 -18" fill="none" stroke="#ff5a4f" stroke-width="7" stroke-linecap="round" class="heat" style="--i:${i}"/>`).join('')}${H('quick')}` },
    sad: { mood: 'sad', pose: { shoulder: 6, neck: 9, elbow: 2 }, in: `<g class="knot"><path d="M-12 -98 C-14 -112 14 -112 12 -98 C10 -86 -10 -86 -4 -98 C0 -106 12 -100 6 -92" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-12 -98 C-14 -112 14 -112 12 -98 C10 -86 -10 -86 -4 -98 C0 -106 12 -100 6 -92" fill="none" stroke="#5bc0eb" stroke-width="5" stroke-linecap="round"/></g><path d="M-22 -136 q-7 11 0 14 q7 -3 0 -14 z" fill="#5bc0eb" stroke="${INK}" stroke-width="2" class="tear"/>${H('calm-h')}` },
    nerves: { mood: 'nerves', pose: { shoulder: 18, elbow: -96 }, in: [[-13, -30, '#ff9f1c'], [13, -36, '#c58bff'], [0, -14, '#2ec4b6'], [2, -52, '#ff6fb5']].map(([x, y, c], i) => A.butterfly(x, y, c, i, 0.62)).join('') },
    shy: { mood: 'shy', pose: { shoulder: 40, elbow: -128, neck: 10, 'hip-1': 2, knee: 0 }, in: cheeks(1) + H('calm-h') },
    calm: { mood: 'calm', loop: 'breathe', in: H('calm-h') },
  };
  function show(S, f) {
    const g = S.$('[data-girl]'), k = FEEL[f];
    S.$('.mind').style.fill = BG[f]; A.stopLoop(g); A.mood(g, k.mood); S.put('.inside-her', k.in);
    if (k.loop) A.loop(g, k.loop, f === 'joy' ? 1.1 : 0.7); else A.pose(g, k.pose, 350);
  }
  const NOISE = { joy: () => M.sounds.giggle(), fear: () => { B.fx.beat(); setTimeout(B.fx.beat, 380); setTimeout(B.fx.beat, 760); }, anger: () => B.fx.gurgle(), sad: () => B.fx.drip(), nerves: () => [2, 5, 3, 6].forEach((n, i) => setTimeout(() => B.fx.bone(n), i * 110)), shy: () => M.sounds.pop() };
  const mind = (body, floor = 392) => `<rect x="-900" y="-900" width="2200" height="2600" class="mind" style="fill:${BG.none}"/><g opacity=".5">${[[40, 40, 60], [330, 130, 80], [20, 300, 90], [300, 370, 70], [180, -60, 90]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".5"/>`).join('')}</g><ellipse cx="180" cy="${floor}" rx="96" ry="13" fill="${INK}" opacity=".14"/>${body}<g id="top"></g>`;
  const bruna = (o = {}) => A.girl({ x: 180, y: 262, s: 1.04, look: 'glass', organs: '<g class="inside-her"></g>', ...o });
  const CL = 'M-42 16 C-60 10 -52 -16 -34 -14 C-30 -36 4 -38 10 -20 C30 -30 50 -10 42 6 C52 20 34 28 24 22 H-30 Z';
  const cloud = (f, x, y, s = 1) => `<g class="feel-cloud" data-t="${f}" transform="translate(${x} ${y}) scale(${s})"><g class="cl"><g class="bob" style="--i:${x + y}"><path d="${CL}" fill="${U.FEELS[f].color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${A.face(FEEL[f].mood, -3, 0, 0.62)}</g></g></g>`;
  // what is going on around her in each moment
  const PROP = {
    show: `${emo('🎤', 300, 196, 62)}${emo('🎵', 56, 74, 44, 'bob')}${emo('🎭', 52, 196, 56)}`, dog: `<g class="shake">${emo('🐕', 62, 338, 104)}</g><g class="bob"><path d="M112 288 L130 276 M116 306 H138 M112 324 L130 336" stroke="#ff5a4f" stroke-width="7" stroke-linecap="round"/></g>`,
    tower: ['#ff6fb5', '#2ec4b6', '#ffd23f', '#9b5de5', '#ff9f1c'].map((c, i) => `<rect x="${[24, 66, 40, 290, 318][i]}" y="${[356, 362, 326, 352, 320][i]}" width="34" height="28" rx="5" fill="${c}" stroke="${INK}" stroke-width="4" transform="rotate(${[-14, 20, 44, 12, -30][i]} ${[41, 83, 57, 307, 335][i]} 350)"/>`).join(''),
    moving: `${emo('🚚', 62, 330, 88)}${emo('👋', 60, 226, 48, 'sway')}`, party: `${emo('🎁', 58, 344, 66)}${emo('🎈', 48, 90, 58, 'bob')}${emo('🎈', 316, 110, 58, 'bob', 'style="--i:2"')}${emo('🎉', 312, 344, 62)}`, pyjama: `${emo('🏫', 58, 118, 74)}${emo('👀', 312, 150, 48, 'bob')}${emo('👀', 316, 256, 48, 'bob', 'style="--i:2"')}`,
  };

  B.place(8, {
    kind: true, // rule 7: no hearts
    draw(S) {
      S.draw(mind(`${bruna()}${Object.keys(U.FEELS).map((f, i) => { const x = i % 2 ? 308 : 52, y = 50 + Math.floor(i / 2) * 132; return cloud(f, x, y) + S.lab(U.FEELS[f].name, x, y + 48); }).join('')}`));
      S.put('.inside-her', FEEL.calm.in); A.loop(S.$('[data-girl]'), 'breathe', 0.6);
    },
    async explore(S, before) {
      S.say(T.explore);
      await S.touchAll('.feel-cloud', (f, el) => { S.$$('.feel-cloud').forEach((c) => c.classList.toggle('now', c === el)); show(S, f); NOISE[f](); S.say(U.FEELS[f].fact); }, before);
    },
    async mission(S) {
      const moments = S.make.moments(3), helps = S.make.helps(1);
      let first = 0;
      S.steps(moments.length + helps.length + 1);
      for (const [i, q] of moments.entries()) { // she shows it with her body; the feeling is put inside her chest, where it is felt
        S.draw(mind(`<g transform="translate(0 -74)">${PROP[q.id]}</g>${bruna({ y: 200, s: 0.84 })}<g id="chest" class="nag"><circle cx="180" cy="148" r="34" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="5" stroke-dasharray="7 8" stroke-linecap="round"/></g>`, 304));
        const g = S.$('[data-girl]'); const rest = () => { show(S, q.f); S.$('.mind').style.fill = BG.none; }; rest(); NOISE[q.f]();
        S.things(q.options.map((f, k) => ({ id: f, x: 47 + k * 89, y: 346, r: 42, d: `<path d="${CL}" transform="scale(.82)" fill="${U.FEELS[f].color}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>${A.face(FEEL[f].mood, -3, 0, 0.55)}${S.lab(U.FEELS[f].name, 0, 42)}` })));
        const { first: yes } = await S.drag({
          key: 'm' + i, say: i ? [q.ask] : [q.ask, T.feel], right: (a) => a.item === q.right, one: () => [q.right, 'chest'], spots: () => [{ id: 'chest', x: 180, y: 160, r: 82 }],
          over: (id) => S.$('#chest').classList.toggle('hot', !!id),
          // another feeling would show in another way: she tries it on for a moment, and it does not stay
          bad: async (a) => { await S.at(a.el, 180, 150, 160); a.el.style.opacity = 0; show(S, a.item); NOISE[a.item](); await S.wait(1300); a.el.style.opacity = ''; M.sounds.boing(); rest(); S.home(a.el, 400); await S.sayWait(T.not); },
          good: async (a) => { await S.at(a.el, 180, 150, 180); a.el.querySelector('.drag-in').style.scale = '.3'; B.fx.plop(); await S.wait(220); a.el.classList.add('used'); S.put('#chest', ''); show(S, q.f); S.put('#top', `<g class="pop">${cloud(q.f, 296, 40, 1.2)}</g>`); NOISE[q.f](); await S.wait(1700); },
        });
        if (yes) first++;
        S.step();
      }
      for (const q of helps) {
        S.draw(mind(bruna())); show(S, q.f); NOISE[q.f]();
        S.keys(q.options);
        if (await S.askKind({ say: [q.ask], right: q.right, // what does not help makes it bigger, and she sees it
          not: async (id) => { S.put('#top', `${emo(q.options.find((o) => o.id === id).e, 292, 96, 66, 'pop')}${cloud(q.f, 60, 70, 1.5)}`); S.cls(S.$('.inside-her').parentNode.parentNode, 'worse', 1600); NOISE[q.f](); await S.sayWait(T.worse); S.put('#top', ''); },
          good: async () => { S.put('#top', `${emo(q.options.find((o) => o.id === q.right).e, 292, 96, 66, 'pop')}`); show(S, 'calm'); await S.sayWait(T.better); } })) first++;
        S.noKeys(); S.step();
      }
      // three slow breaths, with her own finger
      S.draw(mind(`<circle cx="180" cy="196" r="60" fill="#8fe0c0" opacity=".5" id="air"/><circle cx="180" cy="196" r="176" fill="none" stroke="#2fbf71" stroke-width="7" stroke-dasharray="3 14" stroke-linecap="round"/>${bruna()}`)); show(S, 'calm'); A.stopLoop(S.$('[data-girl]'));
      S.say(T.breathe);
      const air = S.$('#air'), g = S.$('[data-girl]');
      for (let i = 0; i < 3; i++) {
        await S.hold({ ms: 2000, start: () => { A.mood(g, 'puff'); B.fx.breathIn(); }, end: () => { A.mood(g, 'calm'); B.fx.breathOut(); }, on: (v) => { air.setAttribute('r', (60 + v * 116).toFixed(1)); A.apply(g, A.both({ shoulder: 14 + v * 34, elbow: 6, y: -v * 7 })); } });
        S.put('#top', Array.from({ length: i + 1 }, (_, k) => emo('🌿', 140 + k * 40, 20, 36, k === i ? 'pop' : '')).join('')); B.fx.bone(i * 2);
      }
      S.step(); await S.wait(600);
      return first >= 4 ? 3 : first >= 2 ? 2 : 1;
    },
    async wow(S) {
      const C = Object.values(U.FEELS).map((f) => f.color), ids = Object.keys(U.FEELS);
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#bfeaff"/><g class="bow" fill="none" stroke-linecap="round">${C.map((c, i) => `<path d="M${-10 + i * 15} 330 A${190 - i * 15} ${280 - i * 15} 0 0 1 ${370 - i * 15} 330" stroke="${c}" stroke-width="16" style="--i:${i}"/>`).join('')}</g>
        <path d="M-900 326 H1300 V1400 H-900 Z" fill="#8fd18a"/><path d="M-900 326 H1300" stroke="${INK}" stroke-width="5"/>${bruna({ y: 262, mood: 'nerves' })}<g id="top"></g><g class="bub-way" transform="translate(-900 90)">${A.bubble({ s: 1.15 })}</g>`);
      const told = S.sayWait(T.wow), g = S.$('[data-girl]'); S.put('.inside-her', FEEL.nerves.in); A.pose(g, { shoulder: 18, elbow: -96 });
      await S.wait(900); S.put('.inside-her', FEEL.joy.in); A.mood(g, 'laugh'); A.pose(g, 'cheer', 300); M.sounds.whoosh();
      S.put('#top', Array.from({ length: 16 }, (_, i) => { const a = (i * 137) * Math.PI / 180, r = 110 + (i % 4) * 34; return `<g transform="translate(180 226)"><g class="free" style="--i:${i};--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r - 50).toFixed(0)}px">${A.butterfly(0, 0, C[i % 6], i, 1.25)}</g></g>`; }).join(''));
      [0, 1, 2, 3, 4, 5, 6].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), 200 + i * 130));
      await S.wait(1500); M.sounds.win(); A.loop(g, 'dance');
      S.travel(S.$('.bub-way'), S.add('<path id="bw" d="M-120 120 C-20 40 10 10 44 34" fill="none"/>').firstChild, 1800);
      S.add(ids.map((f, i) => `<g class="past slow" style="--i:${i * 0.8}">${cloud(f, 0, -20 + (i % 3) * 44, 0.8)}</g>`).join(''));
      S.svg.appendChild(S.$('.bub-way')); await told; await S.wait(3200);
    },
  });
})();
