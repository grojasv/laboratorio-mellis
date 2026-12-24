// 3. El cor i els pulmons: inside the chest. She pumps the heart and fills the lungs with her finger; the blood runs as fast as the heart beats.
// Mission: how fast it beats for what na Bruna is doing (seen through the porthole), and who does each job. It ends with one huge breath.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[3];
  const { INK, emo } = A;
  const LUNG = 'M-14 -86 C-44 -96 -86 -20 -84 50 C-84 86 -46 82 -22 68 C-6 58 -2 40 -4 8 Z';
  const VEIN = 'M176 262 C120 300 40 300 -40 330 V470 H400 V320 C330 300 250 300 206 262', ARCH = 'M172 206 C150 150 120 150 60 150 S-40 120 -60 60 M206 204 C220 150 250 150 310 146 S400 110 420 60';
  const rib = (y, w) => [-1, 1].map((s) => `<path d="M${180 + s * 26} ${y - 14} C${180 + s * w * 0.7} ${y - 34} ${180 + s * w * 1.15} ${y} ${180 + s * w} ${y + 40}" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round" class="r-ink"/><path d="M${180 + s * 26} ${y - 14} C${180 + s * w * 0.7} ${y - 34} ${180 + s * w * 1.15} ${y} ${180 + s * w} ${y + 40}" fill="none" stroke="#ffeccb" stroke-width="13" stroke-linecap="round"/>`).join('');
  const INSIDE = `<defs><radialGradient id="deep" gradientUnits="userSpaceOnUse" cx="180" cy="190" r="420"><stop offset=".2" stop-color="#ffc9bf"/><stop offset="1" stop-color="#e8727f"/></radialGradient></defs><rect x="-900" y="-900" width="2200" height="2600" fill="url(#deep)"/><g opacity=".5">${Array.from({ length: 16 }, (_, i) => `<ellipse cx="${-160 + (i * 151) % 700}" cy="${-120 + (i * 97) % 660}" rx="${30 + (i * 13) % 40}" ry="${16 + (i * 7) % 20}" class="flesh-blob"/>`).join('')}</g>`;
  const heart = `<g class="hit-heart" data-p="heart" transform="translate(190 236)"><g class="big-heart"><path d="M12 -52 Q12 -84 44 -88 M-14 -50 Q-20 -80 -44 -84 M0 -54 V-84" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M12 -52 Q12 -84 44 -88" fill="none" stroke="#ff4d5e" stroke-width="17" stroke-linecap="round"/><path d="M-14 -50 Q-20 -80 -44 -84" fill="none" stroke="#5a8dee" stroke-width="17" stroke-linecap="round"/><path d="M0 -54 V-84" stroke="#ff4d5e" stroke-width="17" stroke-linecap="round"/>
    <path d="M4 62 C-66 26 -70 -26 -42 -44 C-24 -56 -4 -46 0 -32 C6 -50 30 -56 46 -42 C70 -20 58 28 4 62 Z" fill="#ff4d5e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-40 -22 q-12 16 0 36" fill="none" stroke="#ffb3ba" stroke-width="8" stroke-linecap="round"/><path d="M18 -34 C6 -10 22 0 12 28" fill="none" stroke="#c22b3d" stroke-width="5" stroke-linecap="round"/>
    <g><ellipse cx="-14" cy="-2" rx="5.4" ry="7" fill="${INK}"/><ellipse cx="16" cy="-2" rx="5.4" ry="7" fill="${INK}"/><path d="M-9 14 q10 10 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g></g>`;
  const draw = (S, o = {}) => S.draw(`${INSIDE}
    <g data-p="ribs" class="ribcage">${[40, 104, 168, 232, 296].map((y, i) => rib(y, [130, 164, 178, 176, 158][i])).join('')}<rect x="164" y="-40" width="32" height="400" rx="14" fill="#ffeccb" stroke="${INK}" stroke-width="4"/>${Array.from({ length: 9 }, (_, i) => `<path d="M164 ${i * 42} h32" stroke="${INK}" stroke-width="3" opacity=".4"/>`).join('')}</g>
    <g data-p="blood" class="vessels"><path d="${VEIN}" class="v-ink"/><path d="${ARCH}" class="v-ink"/><path d="${VEIN}" class="v-in"/><path d="${ARCH}" class="v-in"/><path id="vein" d="${VEIN}" fill="none"/><g id="cells"></g></g>
    <g data-p="windpipe" class="pipe"><path d="M180 -300 V62 M180 58 L136 104 M180 58 L224 104" stroke="${INK}" stroke-width="36" stroke-linecap="round" fill="none"/><path d="M180 -300 V62 M180 58 L136 104 M180 58 L224 104" stroke="#cdeeff" stroke-width="26" stroke-linecap="round" fill="none"/>${[-60, -40, -20, 0, 20, 40].map((y) => `<path d="M168 ${y} h24" stroke="#8cc8e8" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>
    <g data-p="lungs" class="lungs"><g transform="translate(150 190)"><g class="lung l"><path d="${LUNG}" class="lung-f"/><path d="M-20 -60 Q-44 -20 -58 30 M-34 -26 Q-34 10 -30 40" class="lung-l"/></g></g><g transform="translate(212 190) scale(-1 1)"><g class="lung r"><path d="${LUNG}" class="lung-f"/><path d="M-20 -60 Q-44 -20 -58 30 M-34 -26 Q-34 10 -30 40" class="lung-l"/></g></g></g>
    ${heart}<g id="air"></g><g id="port"></g><g id="over"></g>`);

  // The blood runs: each beat pushes it, and it slows down again
  function flow(S) {
    const vein = S.$('#vein'), len = vein.getTotalLength(), g = S.$('#cells');
    g.innerHTML = Array.from({ length: 22 }, (_, i) => `<g class="cell"><ellipse rx="12" ry="9" fill="#ff6b78" stroke="${INK}" stroke-width="3"/><ellipse rx="5" ry="3" fill="#d93a4b"/>${i % 2 ? '<circle cx="7" cy="-7" r="4.4" fill="#8fdcff" stroke="#3a3a5c" stroke-width="1.6"/>' : ''}</g>`).join('');
    const cells = [...g.children]; let at = 0, v = 26, last = performance.now();
    const place = () => cells.forEach((c, i) => { const p = vein.getPointAtLength((at + i * len / cells.length) % len); c.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); });
    place();
    if (!A.calm) (function step(now) { if (!S.alive() || !g.isConnected) return; const dt = Math.min(50, now - last) / 1000; last = now; at += v * dt; v += (26 - v) * dt * 2.2; place(); requestAnimationFrame(step); })(last);
    return () => { v = Math.min(420, v + 170); if (A.calm) { at += 30; place(); } };
  }
  const beat = (S, push) => { S.cls(S.$('.big-heart'), 'thump', 380); B.fx.beat(); push(); };
  const breath = (S, v) => { S.$$('.lung').forEach((l) => l.setAttribute('transform', `scale(${(1 + v * 0.26).toFixed(3)} ${(1 + v * 0.14).toFixed(3)})`)); };
  function puffs(S, dir) { // bubbles of air down the windpipe, or up again
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1, c = S.add(`<circle cx="180" cy="${dir > 0 ? -80 : 60}" r="${6 + i % 3 * 2}" fill="#fff" stroke="#6fc3ff" stroke-width="3" class="puff ${dir > 0 ? 'in' : 'out'}" style="--dx:${dir > 0 ? s * (26 + i * 8) : s * 5}px;--i:${i}"/>`, '#air');
      setTimeout(() => c.remove(), 1500);
    }
  }
  // na Bruna, outside, through the porthole: what she is doing, and what the heart makes of it
  const PX = 268, PY = 72, PR = 80;
  const steps = (dx) => Array.from({ length: 9 }, (_, i) => `<path d="M${-150 + i * 44 + dx} ${86 - i * 26 + 44} h44 v300 h-44 z" fill="#e8bb86" stroke="${INK}" stroke-width="4"/>`).join('');
  const bed = (day) => `<g class="bed-in"><path d="M-74 70 V6 h12 V70 Z M62 70 V26 h12 V70 Z" fill="#b0713c" stroke="${INK}" stroke-width="4"/><rect x="-66" y="34" width="134" height="26" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="-60" y="4" width="62" height="34" rx="15" fill="#fff" stroke="${INK}" stroke-width="4"/><g class="sleeper" transform="translate(-28 6) rotate(-12) scale(.62)">${A.head('sleep')}</g><path d="M-6 40 Q6 12 34 16 Q58 14 70 26 V58 H-10 Q-14 48 -6 40 Z" fill="${day ? '#ff8fbf' : '#7b8cff'}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
  const OUT = {
    sleep: ['#2a3170', `<rect x="-90" y="60" width="180" height="60" fill="#1d1848"/>${emo('🌙', 40, -46, 34)}${emo('⭐', 6, -58, 12)}${bed()}`],
    nap: ['#ffe3b8', `<rect x="-90" y="60" width="180" height="60" fill="#d9a679"/>${emo('🪟', 40, -40, 44)}${bed(true)}`],
    stairs: ['#ffe0ec', `<g class="stairs-in">${steps(0)}</g>`, 0, 4], walk: ['#bfeaff', `<g class="ground">${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${-130 + i * 66} 20)">${emo(i % 2 ? '🌷' : '🌳', 0, i % 2 ? 26 : 6, i % 2 ? 30 : 62)}</g>`).join('')}</g><path d="M-90 46 H90 V90 H-90 Z" fill="#8fd275" stroke="${INK}" stroke-width="4"/>`, 0, 8],
    bus: ['#cfe8ff', `<path d="M-90 40 H90 V90 H-90 Z" fill="#9aa3c7" stroke="${INK}" stroke-width="4"/><g class="ground">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-130 + i * 44} 66 h24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join('')}</g><g class="bus">${emo('🚌', 48, 10, 74)}</g>`, -28, 8],
    rope: ['#d8f3e6', `<path d="M-90 46 H90 V90 H-90 Z" fill="#8fd275" stroke="${INK}" stroke-width="4"/><g class="rope"><path d="M-30 0 C-60 110 60 110 30 0" fill="none" stroke="#e5383b" stroke-width="5"/></g>`, 0, 6],
  };
  const port = (S, d) => {
    const [bg, inside, gx, gy] = OUT[d.id];
    S.put('#port', `<g transform="translate(${PX} ${PY})"><defs><clipPath id="hole"><circle r="${PR}"/></clipPath></defs><circle r="${PR + 8}" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><g clip-path="url(#hole)"><rect x="-90" y="-90" width="180" height="180" fill="${bg}"/>${inside}${d.move === 'sleep' ? '' : `<g class="runner">${A.girl({ x: gx, y: gy, s: 0.36, mood: 'happy' })}</g>`}<g id="extra"></g></g><circle r="${PR}" fill="none" stroke="${INK}" stroke-width="4"/></g>`);
    if (d.move !== 'sleep') A.loop(S.$('#port [data-girl]'), d.move, 0.5);
  };
  const LOOKS = { sleep: 'sleep', nap: 'sleep' };
  // she moves as her heart beats: ms from one beat to the next
  const follow = (S, ms) => { const g = S.$('#port [data-girl]'); if (g) g.__speed = Math.min(2.6, 640 / ms); S.$$('#port .ground, #port .stairs-in, #port .rope').forEach((x) => { x.style.animationDuration = `${Math.max(180, Math.min(2400, ms * 1.3))}ms`; }); };
  // too slow, and she has to sit down; too fast in bed, and she cannot sleep; too fast on a walk, and off she shoots
  async function wrongPace(S, d, ms) {
    const g = S.$('#port [data-girl]'), extra = S.$('#extra');
    if (d.move === 'sleep') { const h = S.$('.sleeper .face'); h.innerHTML = A.FACES.wow; S.$('.bed-in').classList.add('jumpy'); M.sounds.boing(); await S.wait(2400); S.$('.bed-in').classList.remove('jumpy'); h.innerHTML = A.FACES[LOOKS[d.id]]; return; }
    if (ms > U.PACES[d.pace].to) { const bus = S.$('#port .bus'); if (bus) bus.classList.add('gone-by'); A.mood(g, 'sad'); A.pose(g, 'sit', 400); extra.innerHTML = emo('💤', 34, -34, 26, 'bob'); B.fx.breathOut(); await S.wait(2400); if (bus) bus.classList.remove('gone-by'); } else { A.mood(g, 'effort'); A.loop(g, 'run', 3); const r = S.$('.runner'); r.classList.add('shot'); M.sounds.whoosh(); await S.wait(2400); r.classList.remove('shot'); }
    extra.innerHTML = ''; A.mood(g, 'happy'); A.loop(g, d.move, 0.5);
  }
  const DOTS = 6;
  async function pump(S, d, i, push) {
    port(S, d);
    const dots = () => S.put('#over', `<g class="count">${Array.from({ length: DOTS }, (_, n) => `<circle cx="${107 + n * 29}" cy="366" r="10" fill="#fff" stroke="${INK}" stroke-width="3.4"/>`).join('')}</g>`);
    const fill = (n) => { const c = S.$$('.count circle')[n]; if (c) { c.setAttribute('fill', '#ff4d5e'); S.cls(c, 'thump-dot', 300); } };
    const P = U.PACES[d.pace];
    await S.act({
      key: 'p' + i, say: [d.ask, T.pace], ex: 'pace', still: 1500,
      right: (ms) => U.maker(Math.random).beats(ms).includes(d.pace),
      set(answer, on) {
        let at = []; dots();
        on('down', (p) => {
          if (S.early || at.length >= DOTS || Math.hypot(p.x - 192, p.y - 236) > 104) return;
          const now = performance.now();
          if (at.length && now - at[at.length - 1] > P.to && now - at[at.length - 1] > 2800) { at = []; dots(); } // she stopped to think: from the beginning
          at.push(now); beat(S, push); fill(at.length - 1);
          if (at.length > 1) follow(S, now - at[at.length - 2]);
          if (at.length === DOTS) { const last = at.slice(-5), ms = (last[4] - last[0]) / 4; setTimeout(() => answer(ms), 260); }
        });
        S.self(() => answer(P.ms), () => answer(d.pace === 'fast' ? 1200 : 150));
      },
      bad: (ms) => wrongPace(S, d, ms),
      show: async () => { dots(); S.put('#port #extra', ''); for (let n = 0; n < DOTS; n++) { beat(S, push); fill(n); await S.wait(P.ms); } return P.ms; },
      good: async () => { // it has learnt the pace and goes on alone
        S.say(T.learnt); follow(S, P.ms); const g = S.$('#port [data-girl]'); if (g) A.mood(g, 'laugh');
        for (let t = 0; t < 2600; t += P.ms) { beat(S, push); await S.wait(P.ms); }
      },
    });
    S.put('#over', ''); S.step();
  }
  // The lungs have taken in oxygen: she drags it to the one who carries it
  async function oxygen(S, push) {
    S.put('#port', ''); puffs(S, 1); B.fx.breathIn(); S.$('.lungs').classList.add('one-breath');
    S.say(T.oxygen); await S.wait(1300); S.$('.lungs').classList.remove('one-breath');
    const O2 = `<g class="bob">${[[-15, 6, 15], [14, -8, 17], [10, 18, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fdcff" stroke="${INK}" stroke-width="4"/><path d="M${x - r * 0.45} ${y - r * 0.2} q2 ${-r * 0.35} ${r * 0.4} ${-r * 0.35}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`).join('')}</g>`;
    S.things([{ id: 'o2', x: 116, y: 190, d: O2, r: 34 }], '#over');
    const vein = S.$('#vein'), len = vein.getTotalLength(), way = Array.from({ length: 24 }, (_, i) => vein.getPointAtLength(i * len / 23)).filter((q) => q.y < 396 && Math.hypot(q.x - 190, q.y - 236) > 78);
    await S.drag({
      key: 'o2', ex: 'job', right: (a) => a.spot === 'blood', one: () => ['o2', 'blood'],
      spots: () => [...way.map((q) => ({ id: 'blood', x: q.x, y: q.y, r: 34 })), { id: 'windpipe', x: 180, y: 10, r: 46 }, ...[[40, 60], [320, 60], [30, 130], [330, 130], [60, 30], [300, 30]].map(([x, y]) => ({ id: 'ribs', x, y, r: 38 }))],
      over: (id) => ['blood', 'windpipe', 'ribs'].forEach((k) => S.$(`[data-p="${k}"]`).classList.toggle('hot', k === id)),
      bad: async (a) => { // a bone does not take it, and the windpipe blows it back
        await S.at(a.el, a.at.x, a.at.y, 120); if (a.spot === 'ribs') { B.fx.bone(3); setTimeout(() => S.alive() && B.fx.bone(1), 160); } else { puffs(S, -1); B.fx.breathOut(); }
        S.cls(S.$(`[data-p="${a.spot}"]`), 'no', 700); M.sounds.boing(); await S.at(a.el, a.at.x < 180 ? 210 : 130, a.at.y + 110, 380); await S.wait(500);
      },
      good: async (a) => { a.el.classList.add('used'); S.$('#cells').classList.add('fresh'); for (let k = 0; k < 4; k++) { beat(S, push); B.fx.bone(k + 1); await S.wait(420); } S.say(U.CHEST.blood.fact); await S.wait(1700); },
    });
    S.step();
  }

  B.place(3, {
    draw(S) { draw(S); },
    async explore(S, before) {
      const push = flow(S), seen = new Set(); let v = 0, down = false, last = performance.now(), told = false;
      S.say(T.explore);
      ['heart', 'lungs', 'blood'].forEach((k) => { S.$(`[data-p="${k}"]`).classList.add('call'); });
      await S.until((done, on) => {
        const ready = () => { B.go.hidden = false; B.go.__fn = done; };
        if (before) ready();
        const see = (k) => { S.$(`[data-p="${k}"]`).classList.remove('call'); if (!seen.has(k)) S.say(U.CHEST[k].fact); seen.add(k); if (seen.size === 3) ready(); };
        on('down', (p) => {
          const el = p.el.closest('[data-p]'), k = el && el.dataset.p;
          if (k === 'heart') { beat(S, push); see('heart'); }
          if (k === 'blood') { push(); B.fx.squelch(); see('blood'); }
          if (k === 'lungs' || k === 'windpipe') { down = true; puffs(S, 1); B.fx.breathIn(); }
        });
        on('up', () => { if (!down) return; down = false; puffs(S, -1); B.fx.breathOut(); see('lungs'); });
        (function step(now) { if (!S.alive() || told) return; const dt = now - last; last = now; v = Math.max(0, Math.min(1, v + (down ? dt / 1300 : -dt / 900))); breath(S, v); requestAnimationFrame(step); })(last);
      });
      told = true; breath(S, 0);
    },
    async mission(S) {
      const doing = S.make.doing(), j = S.make.jobs(1)[0];
      S.steps(doing.length + 2);
      const push = flow(S);
      for (const [i, d] of doing.entries()) await pump(S, d, i, push);
      await oxygen(S, push);
      S.$$('[data-p]').forEach((el) => { el.dataset.a = el.dataset.p; });
      await S.ask({ key: 'job', say: [j.ask], right: j.id, ex: 'job', good: async () => {
        const at = { heart: [190, 322], lungs: [180, 150], windpipe: [180, 20], ribs: [180, 90] }[j.id];
        S.put('#over', S.lab(U.CHEST[j.id].name, at[0], at[1], { cls: 'big' }));
        if (j.id === 'heart') for (let k = 0; k < 3; k++) { beat(S, push); await S.wait(420); }
        if (j.id === 'lungs' || j.id === 'windpipe') { puffs(S, 1); B.fx.breathIn(); S.$('.lungs').classList.add('one-breath'); await S.wait(1300); puffs(S, -1); B.fx.breathOut(); await S.wait(500); S.$('.lungs').classList.remove('one-breath'); }
        if (j.id === 'ribs') { [0, 1, 2, 3, 4].forEach((n) => setTimeout(() => S.alive() && B.fx.bone(n), n * 110)); await S.wait(1200); }
        await S.wait(500); S.put('#over', '');
      } });
      S.clean(); S.step();
    },
    async wow(S) {
      // Outside: she fills na Bruna's lungs with her finger and na Bruna blows up a balloon as big as a house
      const stripes = ['#ff6fb5', '#ffd23f', '#9b5de5', '#2ec4b6', '#ff9f1c'];
      S.draw(`<g class="sky-far"><rect x="-900" y="-1500" width="2200" height="2900" class="open-sky"/>${[[40, -120], [300, -260], [90, -420], [270, -560], [330, -20], [20, -680]].map(([x, y], i) => `<g opacity=".95" class="bob" style="--i:${i}"><ellipse cx="${x}" cy="${y}" rx="52" ry="18" fill="#fff"/><ellipse cx="${x - 14}" cy="${y - 12}" rx="24" ry="18" fill="#fff"/><ellipse cx="${x + 16}" cy="${y - 8}" rx="20" ry="14" fill="#fff"/></g>`).join('')}
          <path d="M-900 330 Q-300 200 0 300 T500 290 T1300 320 V1400 H-900 Z" fill="#7cc665"/><path d="M-900 372 Q100 330 1300 380 V1400 H-900 Z" fill="#9adb7c"/>${[-60, 20, 330, 400].map((x) => `<g><path d="M${x} 372 v-26" stroke="#8a5a2c" stroke-width="9"/><circle cx="${x}" cy="332" r="22" fill="#4fa04a" stroke="${INK}" stroke-width="3.5"/></g>`).join('')}</g>
        <g class="fly-up"><g transform="translate(226 262)"><g class="balloon">${[0, 1, 2, 3, 4].map((i) => { const a = -90 + i * 36, b = a + 36, p = (d) => `${(Math.sin(d * Math.PI / 180) * 122).toFixed(1)}`; return `<path d="M0 0 C${p(a)} -60 ${p(a)} -230 0 -250 C${p(b)} -230 ${p(b)} -60 0 0 Z" fill="${stripes[i]}"/>`; }).join('')}<path d="M0 0 C-122 -60 -122 -230 0 -250 C122 -230 122 -60 0 0 Z" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-62 -196 q10 -26 34 -34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/></g>
          <g class="basket" opacity="0"><path d="M-24 0 L-30 54 M24 0 L30 54" stroke="${INK}" stroke-width="4"/><path d="M-38 54 h76 l-8 52 h-60 z" fill="#d9a05b" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-36 70 h72 M-34 86 h68" stroke="#a87238" stroke-width="4"/></g></g>
          <g class="rider">${A.girl({ x: 96, y: 286, s: 0.86, look: 'glass', mood: 'happy', organs: A.lungs(0, -60, 1.05) + A.heart(4, -62, 0.7) })}</g></g><g class="nose-air"></g>`);
      const g = S.$('[data-girl]'), ball = S.$('.balloon'), lungs = S.$('.or-lungs');
      S.$('.or-heart').classList.add('on');
      let size = 0.2; const set = () => ball.setAttribute('transform', `scale(${size.toFixed(3)})`); set();
      A.pose(g, { shoulder1: 78, elbow1: -20 }, 300);
      S.say(T.blow);
      for (let n = 0; n < 3; n++) {
        await S.hold({ ms: 1300, start: () => { B.fx.breathIn(); A.mood(g, 'wow'); }, on: (v) => { lungs.setAttribute('transform', `scale(${1 + v * 0.55})`); }, end: (v) => {
          if (v < 0.8) { A.mood(g, 'happy'); return; }
          A.mood(g, 'puff'); B.fx.breathOut(); const from = size, to = [0.45, 0.72, 1][n], t0 = performance.now();
          (function step(now) { if (!S.alive()) return; const t = Math.min(1, (now - t0) / 750); size = from + (to - from) * (1 - (1 - t) ** 2); set(); if (t < 1) requestAnimationFrame(step); })(t0);
          for (let k = 0; k < 6; k++) { const c = S.add(`<circle cx="104" cy="156" r="${5 + k}" fill="#fff" opacity=".9" class="gust" style="--i:${k}"/>`, '.nose-air'); setTimeout(() => c.remove(), 1000); }
        } });
      }
      A.mood(g, 'laugh'); M.sounds.boing(); S.$('.basket').setAttribute('opacity', '1');
      A.pose(g, 'cheer', 400);
      S.$('.rider').style.transform = 'translate(130px, 38px)';
      await S.wait(700);
      S.$('.basket').parentNode.parentNode.appendChild(S.$('.basket')); S.$('.basket').setAttribute('transform', 'translate(226 262)');
      S.$('.fly-up').classList.add('up'); S.$('.sky-far').classList.add('down'); M.sounds.win(); A.loop(g, 'waving');
      await S.tell(T.wow); await S.wait(1900);
    },
  });
})();
