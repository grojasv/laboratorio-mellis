// 7. La nit: what goes on inside while she sleeps; then a whole evening: what the body asks for, what to play when the screen is off,
// and what helps her feel sleepy (the room gets darker and her eyes close). At the end she flies through her own dream until morning.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[7];
  const { INK, emo } = A;
  const stars = (n, h = 360) => Array.from({ length: n }, (_, i) => `<circle cx="${-160 + (i * 97) % 700}" cy="${-200 + (i * 61) % h}" r="${1.6 + i % 3}" fill="#fff" class="blink" style="--i:${i}"/>`).join('');
  const zz = (x, y) => [0, 1, 2].map((i) => `<g transform="translate(${x} ${y})"><text class="lab night big zz" style="--i:${i}">z</text></g>`).join('');
  const blanket = (d, c = '#7b8cff') => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

  // ---------- Playing: her bedroom at night, and the inside of her head in a big dream cloud ----------
  function sleeping(S) {
    const ideas = [['📚', 166, 80, 12, 42], ['🔢', 300, 40, -86, 82], ['🎵', 184, 124, 68, -2], ['🦕', 304, 88, -14, 34]];
    S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#2d2766"/><g opacity=".35">${Array.from({ length: 24 }, (_, i) => `<path d="M${-560 + i * 60} -900 V330" stroke="#4a3f96" stroke-width="16"/>`).join('')}</g><rect x="-900" y="336" width="2200" height="1200" fill="#1d1848"/><path d="M-900 336 H1300" stroke="${INK}" stroke-width="5"/>
      <rect x="12" y="6" width="92" height="104" rx="12" fill="#141046" stroke="${INK}" stroke-width="6"/><g>${[[30, 28], [84, 40], [40, 92], [88, 90], [64, 22]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff" class="blink" style="--i:${i}"/>`).join('')}</g>${emo('🌙', 58, 62, 46)}
      <path d="M22 330 V176 Q22 160 38 160 H46 V330 Z M330 330 V236 H348 V330 Z" fill="#b0713c" stroke="${INK}" stroke-width="5"/><rect x="36" y="272" width="300" height="42" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <rect x="44" y="214" width="112" height="62" rx="26" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(100 218) rotate(-14) scale(.92)">${A.head('sleep')}</g>${blanket('M130 268 Q150 216 200 220 Q270 214 340 236 V312 H122 Q116 288 130 268 Z')}<path d="M128 270 Q150 246 200 246" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>
      <circle cx="146" cy="186" r="6" fill="#fff"/><circle cx="160" cy="168" r="9" fill="#fff"/>
      <g class="dream" data-t="brain"><path d="M140 118 C104 96 126 48 162 52 C166 14 214 -2 238 18 C264 -8 316 6 316 40 C356 44 362 98 330 112 C330 146 282 158 262 142 C238 164 196 158 188 140 C168 148 142 138 140 118 Z" fill="#fff" stroke="${INK}" stroke-width="5"/>${A.brain(234, 66, 1.1)}${ideas.map(([e, x, y, dx, dy], i) => `<g class="idea" style="--i:${i};--dx:${dx}px;--dy:${dy}px;transform:rotate(${i % 2 ? 24 : -24}deg);transform-box:fill-box;transform-origin:center">${emo(e, x, y, 30)}</g>`).join('')}</g>
      <g class="dream" data-t="bones"><rect x="176" y="242" width="146" height="56" rx="24" fill="#1f4f94" stroke="#6fc3ff" stroke-width="5"/><g class="grow"><g transform="translate(190 270) rotate(-90)">${A.long(0, 62, 7)}</g><g transform="translate(256 270) rotate(-90)">${A.long(0, 52, 6)}</g></g></g>
      <g class="dream" data-t="battery"><circle cx="322" cy="190" r="30" fill="transparent"/><rect x="304" y="156" width="36" height="62" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="314" y="146" width="16" height="10" rx="3" fill="${INK}"/><rect x="309" y="161" width="26" height="52" rx="4" fill="#3fdc7f" class="charge"/>${emo('⚡', 322, 188, 24)}</g>
      <g class="dream" data-t="tablet"><circle class="halo" cx="70" cy="364" r="42" fill="#8fe6ff" opacity=".45"/><rect x="36" y="340" width="68" height="48" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="43" y="347" width="54" height="34" rx="4" fill="#59d0ff" class="screen"/>${emo('🎮', 70, 364, 26)}</g>${zz(136, 150)}`);
  }

  // ---------- The evening: one room with everything her body can ask for; she is taken there by hand ----------
  const SKY = ['#8fd8ff', '#ffc98a', '#ff9d7a', '#7a5cc0'];
  const window0 = (n, shut) => `<rect x="10" y="26" width="104" height="112" rx="12" fill="${SKY[n]}" stroke="${INK}" stroke-width="7" class="room-sky"/>${emo(n > 2 ? '🌙' : '☀️', 40, 58 + n * 12, 32)}${emo('🌳', 82, 106, 50)}<path d="M62 26 V138 M10 82 H114" stroke="#fff" stroke-width="5"/>${shut ? `<path d="M2 18 H62 V146 H2 Z M62 18 H122 V146 H62 Z" fill="#ff8f6b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M22 24 V140 M42 24 V140 M82 24 V140 M102 24 V140" stroke="#e5735f" stroke-width="5"/>` : ''}`;
  const WALL = `<rect x="-900" y="-900" width="2200" height="2600" fill="#ffe9c9"/><g opacity=".6">${Array.from({ length: 24 }, (_, i) => `<path d="M${-560 + i * 60} -900 V262" stroke="#ffdca6" stroke-width="18"/>`).join('')}</g><rect x="-900" y="262" width="2200" height="1200" fill="#d79a68"/><path d="M-900 262 H1300" stroke="${INK}" stroke-width="5"/>`;
  const SPOTS = { // where each thing is, and its drawing (what: the evening it is)
    eyes: { x: 62, y: 104, d: '' },
    warm: { x: 194, y: 52, d: `<path d="M152 14 H236" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M152 14 H236" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/><g id="coat">${emo('🧥', 194, 62, 84)}</g>` },
    drink: { x: 306, y: 116, d: `<path d="M262 170 H352 V262 H262 Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M252 146 H360 V160 Q350 182 306 182 Q262 182 252 160 Z" fill="#cfeaf7" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M340 146 V94 Q340 78 324 78 Q306 78 306 96 V104" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M340 146 V94 Q340 78 324 78 Q306 78 306 96 V104" fill="none" stroke="#b9c3dd" stroke-width="10" stroke-linecap="round"/><path d="M328 64 H354" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M328 64 H354" stroke="#3a86ff" stroke-width="6" stroke-linecap="round"/><g id="jet">${emo('💧', 306, 128, 22, 'bob')}</g>` },
    sleep: { x: 72, y: 306, d: `<path d="M2 384 V262 Q2 248 16 248 H22 V384 Z M140 384 V306 H154 V384 Z" fill="#b0713c" stroke="${INK}" stroke-width="5"/><rect x="14" y="322" width="132" height="34" rx="9" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="18" y="292" width="50" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M60 326 Q66 302 90 304 H148 V360 H56 Z" fill="#7b8cff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" id="quilt"/>` },
    move: { x: 194, y: 352, d: `<g id="ball">${emo('⚽', 194, 364, 52)}</g>` },
    eat: { x: 302, y: 312, d: `<path d="M256 334 V394 M348 334 V394" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M256 334 V394 M348 334 V394" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/><rect x="240" y="322" width="126" height="18" rx="8" fill="#e0a86a" stroke="${INK}" stroke-width="5"/><g id="dish">${emo('🍝', 302, 296, 62)}</g>` },
  };
  // she is drawn big (as when she stands alone) and made small: k
  const KID = { x: 180, y: 220, k: 0.56 };
  const kid = (inner) => `<g transform="scale(${KID.k}) translate(-180 -226)">${inner}</g>`;
  const LOOK = { // what her body shows, and what she does once she is where it wanted to go
    sleep: { mood: 'yawn', more: zz(214, 40), act: async (S, g, el) => { el.style.zIndex = 1; A.mood(g, 'sleep'); A.pose(g, { shoulder: 8, hip: 3, knee: 0, neck: 0 }, 200); el.firstElementChild.nextElementSibling.style.rotate = '-90deg'; S.at(el, 88, 300, 300); await S.wait(320); S.put('#top', `<path d="M66 336 Q70 274 96 278 H176 V360 H60 Z" fill="#7b8cff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M76 300 Q80 288 98 288 H170" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>${zz(40, 250)}`); B.fx.breathOut(); } },
    drink: { mood: 'tongue', more: [[104, 50], [256, 62], [270, 124], [90, 122]].map(([x, y], i) => emo('💦', x, y, 38, 'bob', `style="--i:${i}"`)).join(''), act: async (S, g) => { B.fx.water(); S.put('#jet', `<path d="M306 106 V160" stroke="#59b8ff" stroke-width="13" stroke-linecap="round" class="run-line"/>`); A.mood(g, 'puff'); await S.wait(700); B.fx.squelch(); A.mood(g, 'laugh'); A.loop(g, 'waving'); } },
    eat: { mood: 'sad', more: `<g fill="none" stroke="#ff7a4f" stroke-width="10" stroke-linecap="round">${[0, 1].map((i) => `<path d="M${240 + i * 28} 204 q15 13 0 26 t0 26" class="bob" style="--i:${i}"/><path d="M${120 - i * 28} 204 q-15 13 0 26 t0 26" class="bob" style="--i:${i}"/>`).join('')}</g>`, act: async (S, g) => { A.mood(g, 'chew'); A.pose(g, 'eat'); for (let i = 0; i < 3; i++) { B.fx.crunch(); S.cls(S.$('#dish'), 'shaking', 500); await S.wait(420); } S.put('#dish', ''); A.mood(g, 'laugh'); } },
    move: { mood: 'sad', sit: true, more: `${emo('💫', 268, 330, 48, 'bob')}${emo('💫', 92, 330, 48, 'bob', 'style="--i:1"')}`, act: async (S, g) => { A.mood(g, 'laugh'); A.loop(g, 'jump', 1.2); S.$('#ball').classList.add('bounce'); M.sounds.boing(); } },
    eyes: { mood: 'effort', sit: true, more: `<g transform="translate(180 226)" class="slab"><circle r="54" fill="#8fe6ff" opacity=".5"/><rect x="-38" y="-24" width="76" height="50" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-31" y="-17" width="62" height="36" rx="4" fill="#59d0ff"/></g>`, act: async (S, g) => { A.mood(g, 'happy'); A.pose(g, { shoulder1: 128, elbow1: 12, neck: -10 }); S.put('#top', emo('🐦', 100, 52, 34, 'bob')); [4, 5, 6].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), i * 160)); } },
    warm: { mood: 'nerves', loop: 'shiver', more: [[92, 84], [268, 74], [290, 190], [66, 196]].map(([x, y], i) => emo('❄️', x, y, 40, 'bob', `style="--i:${i}"`)).join(''), act: async (S, g) => { S.put('#coat', ''); g.insertAdjacentHTML('beforeend', `<g class="pop">${emo('🧥', 0, -58, 112)}</g>`); B.fx.snap(); A.mood(g, 'laugh'); A.loop(g, 'dance', 0.8); } },
  };
  const SEAT = `<path d="M132 300 V210 M132 300 H232 M140 300 V384 M224 300 V384" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M132 300 V210 M132 300 H232 M140 300 V384 M224 300 V384" stroke="#4f9bd9" stroke-width="9" stroke-linecap="round"/>`;
  async function takeHer(S, i, q) {
    const K = LOOK[q.id], rest = () => { A.stopLoop(g); A.mood(g, K.mood); if (K.sit) A.pose(g, q.id === 'eyes' ? { shoulder: 26, elbow: -66, hip: 40, knee: -36, neck: 8 } : { shoulder: 10, elbow: 4, hip: 40, knee: -36 }, 200); else A.loop(g, K.loop || 'breathe', K.loop ? 1 : 0.6); };
    S.draw(`${WALL}${window0(i, !q.spots.includes('eyes'))}${q.spots.map((id) => `<g data-spot="${id}">${SPOTS[id].d}</g>`).join('')}${K.sit ? `<g transform="translate(${KID.x} ${KID.y}) scale(${KID.k}) translate(-180 -226)">${SEAT}</g>` : ''}`);
    S.things([{ id: 'kid', x: KID.x, y: KID.y, r: 62, d: kid(`${A.girl({ x: 180, y: K.sit ? 254 : 258, s: K.sit ? 0.98 : 1.04, mood: K.mood })}<g id="clue" class="sign">${K.more}</g>`) }]);
    S.add('<g id="top"></g>');
    const g = S.$('[data-girl]'); rest();
    await S.drag({
      key: 's' + i, say: i ? [q.ask] : [q.ask, T.needs], ex: 'need', right: (a) => a.spot === q.id, one: () => ['kid', q.id], spots: () => q.spots.map((id) => ({ id, x: SPOTS[id].x, y: SPOTS[id].y, r: 58 })),
      grab: () => { A.mood(g, 'wow'); A.loop(g, 'kick', 1.2); }, drop: (id, el, hit) => { if (!hit) rest(); },
      over: (id) => S.$$('[data-spot]').forEach((x) => x.classList.toggle('hot', x.dataset.spot === id)),
      bad: async (a) => { // no, not this: she shakes her head, and what she feels gets bigger
        A.stopLoop(g); A.mood(g, 'sad'); await S.at(a.el, a.at.x, a.at.y, 160); S.cls(S.$('#clue'), 'grow-sign', 1500); B.fx.gurgle();
        for (const n of [-16, 16, -16, 16, 0]) await A.pose(g, { ...A.both({}), neck: n }, 190);
        await S.wait(300); rest();
      },
      good: async (a) => { A.stopLoop(g); A.pose(g, {}, 200); S.put('#clue', ''); await S.at(a.el, a.at.x + (q.id === 'eat' || q.id === 'drink' ? -44 : 0), a.at.y + (q.id === 'eyes' ? 72 : q.id === 'move' ? -46 : q.id === 'warm' ? 90 : q.id === 'drink' ? 40 : 0), 200); await K.act(S, g, a.el); await S.wait(1700); },
    });
  }
  // in bed, ready for the night
  function bed(S, mood) {
    S.draw(`<g class="bed-all">${WALL}<g transform="translate(0 -14)">${window0(3)}</g><path d="M8 384 V190 Q8 170 28 170 H40 V384 Z" fill="#b0713c" stroke="${INK}" stroke-width="5"/><rect x="60" y="150" width="190" height="130" rx="40" fill="#fff" stroke="${INK}" stroke-width="5"/><g class="in-bed">${A.girl({ x: 156, y: 306, s: 0.98, mood })}</g>
      ${blanket('M30 300 Q90 262 156 270 Q250 262 346 300 V396 H30 Z')}<path d="M40 306 Q100 278 156 284 Q250 278 336 306" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>${emo('🧸', 292, 262, 58)}<g id="noise"></g></g>`);
    S.add('<rect x="-900" y="-900" width="2200" height="2600" class="dark" opacity=".06"/><path d="M-900 334 H1300 V1400 H-900 Z" fill="#fff" stroke="' + INK + '" stroke-width="5"/><g id="top"></g>');
  }

  B.place(7, {
    draw: sleeping,
    async explore(S, before) {
      S.say(T.explore);
      await S.touchAll('.dream', (id, el) => {
        S.say(U.NIGHT[id]);
        if (id === 'brain') { el.classList.add('tidy'); [0, 2, 4, 5].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), 200 + i * 160)); } else if (id === 'tablet') { el.classList.add('off'); B.fx.snap(); } else { el.classList.add('lit'); if (id === 'bones') [1, 3, 5].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), i * 380)); else B.fx.zap(); }
      }, before);
    },
    async mission(S) {
      const signs = S.make.signs(3), calm = S.make.calm();
      S.steps(5);
      for (const [i, q] of signs.entries()) { await takeHer(S, i, q); S.step(); }
      // in bed: what helps makes the room darker and her eyes smaller; what makes noise or light wakes her up
      bed(S, 'calm');
      const g = S.$('[data-girl]'), MOOD = ['calm', 'yawn', 'sleep'], left = [...calm.right], it = (id) => calm.items.find((c) => c.id === id);
      A.pose(g, { shoulder: 12, neck: 0 }, 0);
      S.things(calm.items.map((c, i) => ({ id: c.id, x: 38 + i * 71, y: 366, d: emo(c.e, 0, 0, 56), r: 34 })));
      S.add('<g id="name"></g>');
      const name = (id) => S.put('#name', id ? `<g class="pop">${S.lab(it(id).name, 180, 322, { cls: 'big' })}</g>` : '');
      for (const i of [0, 1]) {
        await S.drag({
          key: 'c' + i, say: [i ? T.more : T.calm], ex: 'calm', right: (a) => left.includes(a.item), one: () => [left[0], 'bed'], spots: () => [{ id: 'bed', x: 170, y: 196, r: 112 }],
          grab: name, drop: () => name(null),
          bad: async (a) => { await S.at(a.el, 266, 128, 180); a.el.querySelector('.drag-in').style.scale = '1.4'; S.$('.dark').style.opacity = 0; A.mood(g, 'wow'); A.pose(g, { shoulder: 90, elbow: -40 }, 200); S.cls(a.el.querySelector('.drag-in'), 'shaking', 700); [0, 260, 520].forEach((ms) => setTimeout(() => S.alive() && M.sounds.boing(), ms)); await S.wait(1500); a.el.querySelector('.drag-in').style.scale = ''; A.mood(g, MOOD[i]); A.pose(g, { shoulder: 12 }, 300); S.$('.dark').style.opacity = 0.06 + i * 0.22; },
          good: async (a) => { left.splice(left.indexOf(a.item), 1); await S.at(a.el, i ? 60 : 300, i ? 186 : 138, 260); a.el.querySelector('.drag-in').style.scale = '1.25'; A.mood(g, MOOD[i + 1]); A.pose(g, { neck: 7 + i * 8, shoulder: 12 }, 700); S.$('.dark').style.opacity = 0.28 + i * 0.2; [4, 2, 0].forEach((n, k) => setTimeout(() => S.alive() && B.fx.bone(n), k * 300)); await S.wait(1500); a.el.removeAttribute('data-d'); },
        });
        S.step();
      }
      S.put('#top', zz(200, 120)); await S.wait(1100);
    },
    async wow(S) {
      const cloud = (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-50 20 C-74 14 -62 -16 -40 -12 C-34 -38 4 -40 12 -18 C34 -30 58 -8 48 8 C62 22 40 30 28 24 H-36 Z" fill="#fff"/></g>`;
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#2a1b6b"/>${stars(46, 620)}<g transform="translate(300 40)">${emo('🌕', 0, 0, 92)}</g>
        ${[[0, -40, 1], [0, 90, 1.5], [0, 330, 1.3], [0, 210, 0.9]].map(([x, y, s], i) => `<g class="past slow" style="--i:${i}">${cloud(x, y, s, 0.5)}</g>`).join('')}
        ${[A.heart(0, 40, 2), A.brain(0, 340, 1.6), emo('🥪', 0, -30, 66), A.poo(0, 120, 1.2, true), A.butterfly(0, 300, '#ff9f1c', 0, 1.8)].map((d, i) => `<g class="past" style="--i:${i}"><g class="bob" style="--i:${i}">${d}</g></g>`).join('')}
        <g class="bed-fly" style="transform-origin:180px 240px"><path d="M50 260 V170 Q50 156 64 156 H74 V290 Z M300 290 V214 H316 V290 Z" fill="#b0713c" stroke="${INK}" stroke-width="5"/><rect x="60" y="250" width="252" height="34" rx="9" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="70" y="194" width="104" height="58" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(122 196) rotate(-10) scale(.86)">${A.head('calm')}</g>${blanket('M146 250 Q166 200 214 204 Q270 200 314 218 V286 H138 Q134 266 146 250 Z', '#ff8fbf')}
        ${[[84, 306], [288, 306]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-6 -20 L-10 0 M6 -20 L10 0" stroke="${INK}" stroke-width="4"/><path d="M-10 0 H10 L0 34 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" class="blink"/></g>`).join('')}</g>${[0, 1, 2].map((i) => `<g class="past slow" style="--i:${i + 0.5}">${cloud(0, 370 + i * 10, 1.9, 0.85)}</g>`).join('')}`);
      [0, 2, 4, 6, 4, 2, 5, 6].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), 200 + i * 420));
      await S.tell(T.wow); await S.wait(2600);
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#ffd9a0"/><g class="sun-up"><g class="sunrays">${Array.from({ length: 12 }, (_, i) => `<path d="M180 130 L${(180 + Math.cos(i * Math.PI / 6) * 620).toFixed(0)} ${(130 + Math.sin(i * Math.PI / 6) * 620).toFixed(0)} L${(180 + Math.cos(i * Math.PI / 6 + 0.24) * 620).toFixed(0)} ${(130 + Math.sin(i * Math.PI / 6 + 0.24) * 620).toFixed(0)} Z" fill="#fff2b8" opacity=".75"/>`).join('')}</g><circle cx="180" cy="130" r="92" fill="#ffd23f" stroke="${INK}" stroke-width="6"/></g>
        <path d="M-900 330 H1300 V1400 H-900 Z" fill="#8fd18a"/><path d="M-900 330 H1300" stroke="${INK}" stroke-width="5"/>${emo('🐓', 58, 306, 74, 'bob')}${emo('🌻', 312, 306, 78, 'sway')}${A.girl({ x: 180, y: 262, s: 1.02, mood: 'yawn' })}`);
      const p = S.$('[data-girl]'); A.pose(p, 'tiptoe', 900); M.sounds.win(); await S.wait(1100); A.mood(p, 'laugh'); A.loop(p, 'jump', 1.1);
      await S.tell(T.morning); A.loop(p, 'dance'); await S.wait(1600);
    },
  });
})();
