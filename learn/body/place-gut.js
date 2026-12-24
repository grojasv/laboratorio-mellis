// 4. El viatge del menjar: the Bubble follows a slice of pa amb oli all the way down. At each stop her finger does the work of that part:
// chew, push, stir, let the good things into the blood, take the water. Then another snack: she finds its way through the body, and at each stop
// she has to remember which job is done there and do it, with nobody saying which.
(function () {
  const M = window.Mellis, A = window.BODY_ART, U = window.BODY_UNIT, B = window.BODY, T = U.S[4];
  const { INK, emo } = A;
  const H = 470; // from one stop to the next
  const deep = (id, a, b) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="180" cy="200" r="430"><stop offset=".25" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const tooth = (x, y, w, h, s) => `<path d="M${x} ${y} h${w} v${s * h * 0.62} q0 ${s * h * 0.38} ${-w / 2} ${s * h * 0.38} q${-w / 2} 0 ${-w / 2} ${-s * h * 0.38} z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x + w * 0.24} ${y + s * 8} v${s * h * 0.36}" stroke="#d5e6f5" stroke-width="5" stroke-linecap="round"/>`;
  const jaw = (s) => { const w = [40, 40, 46, 46, 40, 40], y = s > 0 ? 66 : 334; let x = 180 - w.reduce((a, b) => a + b, 0) / 2 - 2; return `<path d="${s > 0 ? 'M-900 -900 H1300 V60 Q180 118 -900 60 Z' : 'M-900 476 H1300 V340 Q180 282 -900 340 Z'}" fill="#ff8d9d" stroke="${INK}" stroke-width="5"/>` + w.map((k, i) => { const t = tooth(x, y + s * [2, 14, 20, 20, 14, 2][i], k, [52, 60, 56, 56, 60, 52][i], s); x += k + 1; return t; }).join(''); };
  const slice = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-52 -24 Q-62 -44 -38 -46 H38 Q62 -44 52 -24 V34 Q52 42 44 42 H-44 Q-52 42 -52 34 Z" fill="#c98a4b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-43 -24 Q-50 -36 -34 -37 H34 Q50 -36 43 -24 V32 H-43 Z" fill="#f08a5b"/><circle cx="-18" cy="-8" r="6" fill="#ffd98a"/><circle cx="16" cy="12" r="7" fill="#ffe58a"/><circle cx="20" cy="-20" r="4" fill="#ffe58a"/><circle cx="-22" cy="18" r="4" fill="#fff3b8"/></g>`;
  const crumb = (x, y, r, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#c98a4b', '#f08a5b', '#ffe08a'][i % 3]}" stroke="${INK}" stroke-width="3"/>`;
  const GOOD = [['#ffd23f', 60, 150], ['#7be08c', 128, 196], ['#ff8f6b', 196, 144], ['#8fd0ff', 262, 200], ['#ffd23f', 310, 140], ['#c99bff', 92, 250], ['#7be08c', 236, 258]];

  // ---------- the five stops of the journey, one under the other ----------
  const STOPS = [
    `<rect x="-900" y="-900" width="2200" height="1376" fill="#8a2a43"/><rect x="-900" y="392" width="2200" height="84" fill="#ff8d9d"/><ellipse cx="180" cy="336" rx="150" ry="66" fill="#ff7aa8" stroke="${INK}" stroke-width="5" class="tongue-in"/><g class="food">${slice(180, 206)}</g><g class="jaw up">${jaw(1)}</g><g class="jaw low">${jaw(-1)}</g>`,
    `<rect x="-900" y="0" width="2200" height="${H + 2}" fill="url(#g1)"/><path d="M92 -20 V${H + 20} M268 -20 V${H + 20}" stroke="${INK}" stroke-width="8"/><rect x="95" y="-20" width="170" height="${H + 40}" fill="#ffb3c4"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<g class="squeeze" style="--i:${i}"><path d="M95 ${i * 66 + 14} q36 18 0 38 M265 ${i * 66 + 14} q-36 18 0 38" fill="#ff8da6" stroke="${INK}" stroke-width="4"/></g>`).join('')}<g class="bolus" transform="translate(180 34)"><g class="bolus-in">${[[0, 0, 32], [-22, 14, 18], [22, 12, 18], [4, -24, 16]].map(([x, y, r], i) => crumb(x, y, r, i)).join('')}</g></g>`,
    `<rect x="-900" y="0" width="2200" height="${H + 2}" fill="url(#g2)"/><path d="M140 -20 C140 50 110 40 60 60 C-40 110 -10 380 150 392 C330 404 392 250 344 120 C316 50 224 70 220 40 V-20 Z" fill="#ffc2d8" stroke="${INK}" stroke-width="8"/><clipPath id="sack"><path d="M140 -20 C140 50 110 40 60 60 C-40 110 -10 380 150 392 C330 404 392 250 344 120 C316 50 224 70 220 40 V-20 Z"/></clipPath><g clip-path="url(#sack)"><path d="M-60 196 Q0 178 60 196 T180 196 T300 196 T420 196 V460 H-60 Z" fill="#d6e265" class="juice"/><path d="M-60 214 Q0 196 60 214 T180 214 T300 214 T420 214 V460 H-60 Z" fill="#c3d24c"/>${[[90, 300], [250, 340], [170, 270], [300, 280]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${7 + i * 2}" fill="#eef5a8" class="rise" style="--i:${i}"/>`).join('')}</g>
      <g transform="translate(176 268)"><g class="soup">${Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 * Math.PI, r = 22 + i * 8; return `<g class="bit">${crumb(Math.cos(a) * r, Math.sin(a) * r * 0.75, 17 - i * 0.6, i)}</g>`; }).join('')}</g></g><path class="swirl" d="M176 268 m-86 0 a86 66 0 1 1 30 50" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 17"/>`,
    `<rect x="-900" y="0" width="2200" height="${H + 2}" fill="url(#g3)"/>${Array.from({ length: 34 }, (_, i) => `<path d="M${-240 + i * 26} 336 v${-26 - (i % 3) * 8} a10 10 0 0 1 20 0 v${26 + (i % 3) * 8}" fill="#ffc1a8" stroke="${INK}" stroke-width="4" class="villus" style="--i:${i % 5}"/>`).join('')}${Array.from({ length: 34 }, (_, i) => `<path d="M${-240 + i * 26} 66 v${26 + (i % 3) * 8} a10 10 0 0 0 20 0 v${-26 - (i % 3) * 8}" fill="#ffc1a8" stroke="${INK}" stroke-width="4"/>`).join('')}<path d="M-900 330 H1300 V346 H-900 Z" fill="#e58f6e" stroke="${INK}" stroke-width="4"/><path d="M-900 50 H1300 V68 H-900 Z" fill="#e58f6e" stroke="${INK}" stroke-width="4"/>
      <rect x="-900" y="350" width="2200" height="56" fill="#ff5f70" stroke="${INK}" stroke-width="5"/><g class="sail">${Array.from({ length: 16 }, (_, i) => `<ellipse cx="${-340 + i * 70}" cy="${372 + (i % 2) * 14}" rx="15" ry="9" fill="#ff98a2" stroke="${INK}" stroke-width="3"/>`).join('')}</g>
      <g class="goods">${GOOD.map(([c, x, y], i) => `<g data-good="${i}" class="good" transform="translate(${x} ${y})"><circle r="30" fill="transparent"/><g class="bob" style="--i:${i}"><circle r="19" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M0 -10 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#fff" opacity=".9"/></g></g>`).join('')}</g><g class="rest">${[[150, 284], [178, 296], [206, 282]].map(([x, y], i) => `<g data-rest="1" class="good" transform="translate(${x} ${y})"><circle r="24" fill="transparent"/><circle r="16" fill="#9a6239" stroke="${INK}" stroke-width="3.5" class="bob" style="--i:${i}"/></g>`).join('')}</g>`,
    `<rect x="-900" y="0" width="2200" height="1500" fill="url(#g4)"/><path d="M-60 60 H300 Q340 60 340 104 V290 Q340 326 300 326 H214 V500" fill="none" stroke="${INK}" stroke-width="132" stroke-linejoin="round"/><path d="M-60 60 H300 Q340 60 340 104 V290 Q340 326 300 326 H214 V500" fill="none" stroke="#e9a184" stroke-width="120" stroke-linejoin="round"/>${[-10, 60, 130, 200].map((x) => `<path d="M${x} 4 q14 56 0 112" fill="none" stroke="#c97a5c" stroke-width="7" stroke-linecap="round"/>`).join('')}
      <g class="lump" transform="translate(120 62)"><g class="lump-in"><circle r="38" fill="#b98052" stroke="${INK}" stroke-width="4"/><circle cx="-24" cy="16" r="20" fill="#b98052" stroke="${INK}" stroke-width="4"/><circle cx="24" cy="14" r="22" fill="#b98052" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="4" r="30" fill="#b98052"/></g></g>
      <g class="drops">${[[64, 40], [104, 26], [150, 30], [180, 74], [84, 92]].map(([x, y], i) => `<g data-drop="${i}" class="good" transform="translate(${x} ${y})"><circle r="27" fill="transparent"/><g class="bob" style="--i:${i}"><path d="M0 -20 C12 -4 16 2 16 9 A16 15 0 0 1 -16 9 C-16 2 -12 -4 0 -20 Z" fill="#66c5ff" stroke="${INK}" stroke-width="4"/><path d="M-7 8 q1 7 7 8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g></g>`).join('')}</g>`,
  ];

  async function journey(S, food) {
    S.draw(`<defs>${deep('g1', '#ffd3cb', '#d96a80')}${deep('g2', '#ff9fb8', '#c94f74')}${deep('g3', '#ffe0cf', '#ee8f7a')}${deep('g4', '#ffd6c2', '#c96f5b')}</defs><g id="fall">${[4, 3, 2, 1, 0].map((i) => `<g class="stop" transform="translate(0 ${i * H})" data-stop="${i}">${STOPS[i]}</g>`).join('')}</g><g id="sub"><g class="bub-float">${A.bubble({ s: 0.62 })}</g></g>`);
    S.$('#sub').style.transform = 'translate(312px, 46px)';
    if (food) S.put('.food', emo(food, 180, 206, 118));
  }
  const down = async (S, i) => { B.fx.gurgle(); S.$('#fall').style.transform = `translateY(${-i * H}px)`; await S.wait(1200); };

  // what her finger does at each stop
  const DO = {
    async chew(S) {
      let n = 0;
      await S.until((done, on) => {
        const bite = () => {
          if (n >= 6) return; n++;
          S.cls(S.$('.jaw.up'), 'bite', 260); S.cls(S.$('.jaw.low'), 'bite', 260); B.fx.crunch();
          const k = [1, 2, 4, 6, 9, 13, 18][n], r = [0, 26, 22, 19, 15, 12, 10][n];
          S.put('.food', Array.from({ length: k }, (_, i) => crumb(180 + ((i * 47) % 150) - 72 + (k < 3 ? i * 30 : 0), 214 + ((i * 29) % 54) - 18, r, i)).join(''));
          if (n === 6) setTimeout(done, 500);
        };
        on('down', (p) => { if (p.el.closest('#scene')) bite(); });
      }, () => { for (let k = 0; k < 6; k++) S.svg.parentNode.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    },
    async push(S) {
      const ball = S.$('.bolus'), all = S.$$('.squeeze'); let y = 34, from = null;
      await S.until((done, on) => {
        const go = (d) => { y = Math.min(400, y + d); ball.setAttribute('transform', `translate(180 ${y.toFixed(1)})`); const k = Math.floor((y - 40) / 66); all.forEach((q, i) => q.classList.toggle('tight', i === k)); if (y >= 400) { B.fx.squelch(); done(); } };
        on('down', (p) => { from = p.y; go(16); B.fx.squelch(); });
        on('move', (p) => { if (from === null) return; if (p.y > from) go((p.y - from) * 0.6); from = p.y; });
        on('up', () => { from = null; });
      }, () => { for (let k = 0; k < 30; k++) S.svg.parentNode.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    },
    async mix(S) {
      const soup = S.$('.soup'), bits = S.$$('.bit'); let turned = 0, last = null, rot = 0;
      const stir = (d, done) => { turned += Math.abs(d); rot += d; soup.setAttribute('transform', `rotate(${(rot * 57.3).toFixed(1)})`); const t = Math.min(1, turned / 17); bits.forEach((b, i) => { b.style.opacity = Math.max(0, 1 - t * 1.25 + (i % 3) * 0.12).toFixed(2); }); S.$('.swirl').style.opacity = String(1 - t); if (t >= 1) { B.fx.gurgle(); done(); } };
      await S.until((done, on) => {
        const ang = (p) => Math.atan2(p.y - 268, p.x - 176); let snd = 0;
        on('down', (p) => { last = ang(p); stir(0.55, done); B.fx.gurgle(); });
        on('move', (p) => { if (last === null) return; let d = ang(p) - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = ang(p); if (Math.abs(d) < 1) stir(d, done); if (performance.now() - snd > 420) { snd = performance.now(); B.fx.gurgle(); } });
        on('up', () => { last = null; });
      }, () => { for (let k = 0; k < 34; k++) S.svg.parentNode.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    },
    async absorb(S) { // the good things go through the wall and sail away with the blood
      let left = GOOD.length;
      await S.until((done, on) => on('down', (p) => {
        const g = p.el.closest('[data-good]'); if (!g || g.dataset.gone) return;
        g.dataset.gone = 1; B.fx.bone(GOOD.length - left); left--;
        g.style.transition = 'transform .55s ease-in'; g.style.transform = `translate(${GOOD[+g.dataset.good][1]}px, 378px)`;
        setTimeout(() => { g.style.transition = 'transform 1.4s ease-in'; g.style.transform = `translate(760px, 378px)`; B.fx.drip(); }, 580);
        if (!left) setTimeout(done, 1300);
      }), () => S.$$('[data-good] .bob').forEach((g) => g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))));
    },
    async water(S) {
      let left = 5; const lump = S.$('.lump-in');
      await S.until((done, on) => on('down', (p) => {
        const g = p.el.closest('[data-drop]'); if (!g || g.dataset.gone) return;
        g.dataset.gone = 1; left--; B.fx.drip(); g.classList.add('fly-off');
        lump.style.transform = `scale(${0.6 + left * 0.08})`; lump.style.filter = `brightness(${0.7 + left * 0.06})`;
        if (!left) setTimeout(done, 700);
      }), () => S.$$('[data-drop] .bob').forEach((g) => g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))));
      const l = S.$('.lump'); l.innerHTML = A.poo(0, 0, 1.25); M.sounds.boing(); await S.wait(500);
      await S.travel(l, S.add('<path d="M120 62 H290 Q340 62 340 110 V280 Q340 326 296 326 Q214 326 214 372 V560" fill="none"/>', '[data-stop="4"]').firstChild, 1800); B.fx.plop();
    },
  };

  // ---------- the mission, first: na Bruna's whole inside at once, all of it over the desk ----------
  const P = { mouth: [180, 44], pipe: [180, 122], stomach: [214, 214], small: [180, 322], large: [180, 250], lungs: [82, 160], heart: [262, 160] };
  const KX = 34, KY = 66, KS = 0.81, on = ([x, y]) => ({ x: KX + x * KS, y: KY + y * KS });
  const LARGE = 'M88 366 V272 Q88 250 110 250 H252 Q274 250 274 272 V352 Q274 374 252 374 H184 V416', SMALL = 'M122 288 H232 Q246 288 246 300 Q246 312 232 312 H132 Q118 312 118 324 Q118 337 132 337 H238';
  function plan(S) {
    S.draw(`<defs>${deep('g5', '#ffe6d4', '#f0a27c')}</defs><rect x="-900" y="-900" width="2200" height="2600" fill="url(#g5)"/><g transform="translate(${KX} ${KY}) scale(${KS})">
      <path d="M72 -30 C72 -150 288 -150 288 -30 C288 30 256 74 226 84 V92 C300 98 350 130 356 210 L372 620 H-12 L4 210 C10 130 60 98 134 92 V84 C104 74 72 30 72 -30 Z" fill="${A.SKIN}" stroke="${INK}" stroke-width="6"/><path d="M4 236 L-6 620 H366 L356 236 Q180 208 4 236 Z" fill="#ffd23f" opacity=".5"/>
      ${A.circles([[92, -70, 34], [130, -112, 36], [180, -126, 38], [230, -112, 36], [268, -70, 34]], A.HAIR, 4)}<path d="M80 -44 Q180 -100 280 -44" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M80 -44 Q180 -100 280 -44" fill="none" stroke="#ffd23f" stroke-width="15" stroke-linecap="round"/><g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"><path d="M112 10 q17 -18 34 0 M214 10 q17 -18 34 0"/></g><circle cx="106" cy="32" r="13" fill="#ff7f7a" opacity=".5"/><circle cx="254" cy="32" r="13" fill="#ff7f7a" opacity=".5"/><path d="M172 18 q8 8 16 0" fill="none" stroke="${A.SKIN2}" stroke-width="6" stroke-linecap="round"/>
      <g data-p="lungs"><path d="M112 96 C74 100 44 150 46 192 C48 216 86 212 118 196 C126 190 124 120 112 96 Z" fill="#ff9dba" stroke="${INK}" stroke-width="5"/><path d="M112 96 C74 100 44 150 46 192 C48 216 86 212 118 196 C126 190 124 120 112 96 Z" transform="translate(360 0) scale(-1 1)" fill="#ff9dba" stroke="${INK}" stroke-width="5"/></g>
      <g data-p="heart"><g transform="translate(262 160) scale(1.75)">${A.heart(0, 0, 1)}</g></g>
      <g data-p="large"><path d="${LARGE}" fill="none" stroke="${INK}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/><path d="${LARGE}" fill="none" stroke="#e08e6c" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g data-p="small"><rect x="112" y="276" width="140" height="74" fill="transparent"/><path d="${SMALL}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${SMALL}" fill="none" stroke="#ffc9b0" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g data-p="pipe"><rect x="150" y="66" width="60" height="110" fill="transparent"/><path d="M180 62 V186" stroke="${INK}" stroke-width="30"/><path d="M180 58 V192" stroke="#ff9db4" stroke-width="20"/><path d="M172 92 h16 M172 114 h16 M172 136 h16" stroke="#d9668c" stroke-width="4" stroke-linecap="round"/></g>
      <g data-p="stomach"><path d="M168 176 C168 196 150 200 158 226 C172 262 256 262 262 208 C264 176 214 172 194 190 C192 184 192 180 192 176 Z" fill="#ff86b3" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>
      <g data-p="mouth"><path d="M140 32 Q180 48 220 32 Q216 76 180 76 Q144 76 140 32 Z" fill="#8a2a43" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M148 36 Q180 50 212 36 L210 44 Q180 57 150 44 Z" fill="#fff"/></g>
      </g><g id="names"></g><g id="over"></g>`);
  }
  const AT_ORGAN = [...Object.entries(P).filter(([id]) => id !== 'mouth').map(([id, q]) => ({ id, ...on(q), r: { small: 46, pipe: 34, stomach: 40 }[id] || 38 })), ...[[90, 300], [272, 300], [250, 368], [92, 356]].map((q) => ({ id: 'large', ...on(q), r: 30 }))];
  async function road(S, snack) {
    plan(S);
    const way = ['mouth', 'pipe', 'stomach', 'small', 'large'], from = on(P.mouth);
    S.things([{ id: 'snack', ...from, d: `<g class="bob"><g class="bite-food">${emo(snack.e, 0, 0, 50)}</g></g>`, r: 32 }]);
    const el = S.thing('snack'), organ = (id) => S.$(`[data-p="${id}"]`);
    S.say(snack.ask);
    for (let n = 1; n < way.length; n++) {
      const to = way[n];
      await S.drag({
        key: 'r' + n, ex: 'gut', still: n > 1 ? 0 : 900, right: (a) => a.spot === to, one: () => ['snack', to],
        spots: () => AT_ORGAN.filter((q) => q.id !== way[n - 1]), over: (id) => Object.keys(P).forEach((k) => organ(k).classList.toggle('hot', k === id)),
        bad: async (a) => { // the lungs cough it out, the heart jumps, a stop too far sends it back
          await S.at(el, a.at.x, a.at.y, 120); S.cls(organ(a.spot), 'gulp', 800);
          if (a.spot === 'lungs') { B.fx.breathOut(); S.put('#over', Array.from({ length: 6 }, (_, i) => `<circle cx="180" cy="${84 + i * 4}" r="${7 + i % 3 * 3}" fill="#fff" stroke="${INK}" stroke-width="2.5" class="burst" style="--dx:${(i - 2.5) * 34}px;--dy:${-60 - (i % 3) * 26}px;--i:${i}"/>`).join('')); } else if (a.spot === 'heart') B.fx.beat(); else B.fx.gurgle();
          el.classList.add('dangle'); await S.wait(700); el.classList.remove('dangle'); S.put('#over', '');
        },
        good: async (a) => {
          const { x, y } = on(P[to]); el.dataset.x = x; el.dataset.y = y; await S.at(el, x, y, 160);
          S.cls(organ(to), 'gulp', 800); B.fx.squelch();
          if (n === 1) S.put('.bite-food', `<g transform="scale(.9)">${[[0, 0, 16], [-13, 8, 10], [13, 7, 10]].map(([cx, cy, r], k) => crumb(cx, cy, r, k)).join('')}</g>`);
          S.put('#names', S.lab(U.GUT[n].name, x, y + (to === 'large' ? 66 : to === 'pipe' ? -34 : 44), { cls: 'big' })); await S.wait(700);
        },
      });
    }
    S.step(); await S.wait(500);
  }

  // ---------- then, at each stop, she does the job with her finger. What her finger did: ----------
  // tap, tap, tap = chew · a stroke down = push · round and round = stir · a thing sent through the wall = absorb (or rest: what is not good) · a drop taken out = water
  const FINGER = `<g class="finger"><path d="M-9 60 V26 Q-26 20 -24 38 L-20 58 Q-12 84 10 84 Q36 84 36 54 V40 Q34 28 26 34 Q24 22 15 28 Q12 18 7 24 V6 Q7 -4 -1 -4 Q-9 -4 -9 6 Z" fill="${A.SKIN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
  const SHOW = { chew: 'M180 190 v26 v-26 v26 v-26 v26', push: 'M180 70 V350', mix: 'M176 200 a68 60 0 1 1 -1 0 a68 60 0 1 1 -1 0', absorb: 'M60 150 V372', water: 'M104 30 V-60' };
  // five little signs of what her finger can do, all of them, for when she stops and thinks
  const SIGN = {
    chew: '<circle r="5" fill="#3a3a5c"/><circle r="12" fill="none" stroke="#3a3a5c" stroke-width="3.4"/>', push: '<path d="M0 -13 V11 M-9 3 L0 13 L9 3" fill="none" stroke="#3a3a5c" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',
    mix: '<path d="M-2 0 q7 -7 9 1 q0 10 -10 9 q-12 -3 -8 -15 q8 -12 21 -4" fill="none" stroke="#3a3a5c" stroke-width="4" stroke-linecap="round"/>', absorb: '<circle cy="-8" r="6" fill="#ffd23f" stroke="#3a3a5c" stroke-width="3"/><path d="M-14 4 H-5 M5 4 H14" stroke="#3a3a5c" stroke-width="4" stroke-linecap="round"/><path d="M0 1 V13" stroke="#e5383b" stroke-width="4" stroke-linecap="round"/>', water: `<path d="M0 -13 C8 -3 11 0 11 5 A11 10 0 0 1 -11 5 C-11 0 -8 -3 0 -13 Z" fill="#66c5ff" stroke="#3a3a5c" stroke-width="3"/>`,
  };
  const OUCH = [window.BODY_UNIT.UI.hic, window.BODY_UNIT.UI.grr];
  async function job(S, i) {
    const act = U.GUT[i].act, stop = S.$(`[data-stop="${i}"]`), base = i * H;
    S.put('#over', S.lab(U.GUT[i].name, i === 4 ? 128 : 180, [18, 386, 18, 18, 176][i], { cls: 'big' }));
    let sent = 0; const need = act === 'absorb' ? GOOD.length : 5;
    const food = stop.querySelector(['.food', '.bolus-in', '.soup', '.rest', '.lump-in'][i]);
    let thinking = setTimeout(() => legend(), 6000);
    const legend = () => { if (S.alive() && S.$('#legend')) S.put('#legend', `<rect x="42" y="38" width="236" height="48" rx="24" fill="#fff" stroke="${INK}" stroke-width="4"/>${Object.keys(SIGN).map((k, n) => `<g transform="translate(${70 + n * 45} 62)">${SIGN[k]}</g>`).join('')}`); };
    const send = (g) => { // through the wall, and away with the blood
      g.dataset.gone = 1; sent++; B.fx.bone(sent);
      const x = +g.getAttribute('transform').match(/[-\d.]+/)[0];
      g.style.transition = 'transform .45s ease-in'; g.style.transform = `translate(${x}px, 378px)`;
      setTimeout(() => { g.style.transition = 'transform 1.4s ease-in'; g.style.transform = 'translate(760px, 378px)'; }, 470);
    };
    const take = (g) => { g.dataset.gone = 1; sent++; B.fx.drip(); g.classList.add('fly-off'); const l = S.$('.lump-in'); l.style.transform = `scale(${1 - sent * 0.08})`; l.style.filter = `brightness(${1 - sent * 0.06})`; };
    await S.act({
      key: 'j' + i, say: [T.does], ex: 'gut', right: act, still: 900,
      set(answer, onp) {
        let taps = 0, pts = null, turn = 0, held = null, hs = null, last = 0;
        const trail = S.$('#trail'), of = (el) => el.closest && el.closest('[data-good], [data-rest], [data-drop]');
        const did = (g) => { if (g.dataset.rest) return answer('rest'); if (g.dataset.good) send(g); else take(g); if (sent === need) answer(act); };
        onp('down', (p) => { if (S.early || !p.el.closest('#scene')) return; held = of(p.el); if (held && held.dataset.gone) held = null; pts = [p]; turn = 0; hs = p; if (held) held.classList.add('held'); });
        onp('move', (p) => {
          if (!pts) return;
          const a = pts[pts.length - 1], far = Math.hypot(p.x - a.x, p.y - a.y);
          if (held) { const [x, y] = held.getAttribute('transform').match(/[-\d.]+/g).map(Number); held.style.transition = 'none'; held.style.transform = `translate(${x + p.x - hs.x}px, ${y + p.y - hs.y}px)`; pts.push(p); return; }
          if (far < 9) return;
          const b = pts[pts.length - 2];
          if (b) { let d = Math.atan2(p.y - a.y, p.x - a.x) - Math.atan2(a.y - b.y, a.x - b.x); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) < 2) turn += d; }
          pts.push(p); trail.setAttribute('d', 'M' + pts.slice(-26).map((q) => `${q.x.toFixed(0)} ${q.y.toFixed(0)}`).join(' L'));
          food.style.rotate = act === 'mix' ? `${turn * 57}deg` : `${Math.sin(pts.length) * 5}deg`; food.style.transformBox = 'fill-box'; food.style.transformOrigin = 'center';
          if (performance.now() - last > 400) { last = performance.now(); B.fx.gurgle(); }
          if (Math.abs(turn) > 6.6) { trail.setAttribute('d', ''); answer('mix'); }
        });
        onp('up', (p) => {
          if (!pts) return;
          const a = pts[0], z = pts[pts.length - 1], dx = z.x - a.x, dy = z.y - a.y, n = pts.length; pts = null; trail.setAttribute('d', '');
          if (held) {
            const g = held, far = Math.hypot(dx, dy); held = null; g.classList.remove('held');
            if (far < 10 || (act === 'absorb' ? z.y > 312 : far > 46)) did(g); else { g.style.transition = 'transform .3s'; g.style.transform = ''; }
            return;
          }
          if (Math.hypot(dx, dy) < 12 && n < 4) { taps++; B.fx.squelch(); if (act === 'chew') bite(S, taps); else S.cls(food, 'hop-in', 300); if (taps === 3) answer('chew'); return; }
          if (dy > 56 && Math.abs(dx) < dy) answer('push');
        });
        S.self(() => { if (act === 'absorb') S.$$('[data-good]').forEach((g) => { if (!g.dataset.gone) send(g); }); if (act === 'water') S.$$('[data-drop]').forEach((g) => { if (!g.dataset.gone) take(g); }); answer(act); }, () => answer(act === 'push' ? 'mix' : 'push'));
      },
      bad: async (a) => { // hiccup up there, a rumble down here
        food.style.rotate = ''; clearTimeout(thinking); S.put('#legend', '');
        if (i < 2) { M.sounds.boing(); } else { B.fx.gurgle(); setTimeout(() => S.alive() && B.fx.fart(), 500); }
        if (a === 'rest') { const r = S.$('.rest'); S.cls(r, 'no', 700); }
        S.cls(S.$('#fall'), 'jolt', 1300); S.add(`<g class="pop">${S.lab(OUCH[i < 2 ? 0 : 1], 180, 170, { cls: 'shout' })}</g>`, '#ouch'); await S.wait(1700); S.put('#ouch', '');
        if (i === 0) S.put('.food', emo(S.food, 180, 206, 118));
        thinking = setTimeout(legend, 2500);
      },
      show: async () => { // a finger comes and does it
        const f = S.add(`<g>${FINGER}</g>`, '#ouch').firstChild, w = S.add(`<path d="${SHOW[act]}" fill="none"/>`, '#ouch').firstChild; await S.travel(f, w, 1700); S.put('#ouch', '');
        if (act === 'absorb') S.$$('[data-good]').forEach((g) => { if (!g.dataset.gone) send(g); }); if (act === 'water') S.$$('[data-drop]').forEach((g) => { if (!g.dataset.gone) take(g); });
        return act;
      },
      good: async () => { clearTimeout(thinking); S.put('#legend', ''); food.style.rotate = ''; await END[act](S); },
    });
    S.put('#over', ''); S.step();
  }
  const bite = (S, n) => { const k = [1, 2, 4, 6, 9, 13, 18][n], r = [0, 26, 22, 19, 15, 12, 10][n]; S.cls(S.$('.jaw.up'), 'bite', 260); S.cls(S.$('.jaw.low'), 'bite', 260); B.fx.crunch(); S.put('.food', Array.from({ length: k }, (_, i) => crumb(180 + ((i * 47) % 150) - 72 + (k < 3 ? i * 30 : 0), 214 + ((i * 29) % 54) - 18, r, i)).join('')); };
  // the rest of the job, once she has begun it well
  const END = {
    chew: async (S) => { for (let n = 4; n < 7; n++) { bite(S, n); await S.wait(280); } },
    push: async (S) => { const ball = S.$('.bolus'), all = S.$$('.squeeze'); for (let k = 0; k <= 6; k++) { ball.style.transition = 'transform .26s'; ball.style.transform = `translate(180px, ${34 + k * 61}px)`; all.forEach((q, n) => q.classList.toggle('tight', n === k)); if (k % 2) B.fx.squelch(); await S.wait(250); } },
    mix: async (S) => { S.$('.soup').classList.add('spin'); B.fx.gurgle(); S.$$('.bit').forEach((b, n) => { b.style.opacity = n % 3 ? 0 : 0.25; }); S.$('.swirl').style.opacity = 0; await S.wait(1200); B.fx.gurgle(); },
    absorb: async (S) => { await S.wait(1200); },
    water: async (S) => { await S.wait(500); const l = S.$('.lump'); l.innerHTML = A.poo(0, 0, 1.25); M.sounds.boing(); await S.wait(500); await S.travel(l, S.add('<path d="M120 62 H290 Q340 62 340 110 V280 Q340 326 296 326 Q214 326 214 372 V560" fill="none"/>', '[data-stop="4"]').firstChild, 1800); B.fx.plop(); },
  };

  B.place(4, {
    draw(S) { journey(S); },
    async explore(S) {
      await S.tell(T.explore);
      for (const [i, g] of U.GUT.entries()) {
        if (i) await down(S, i);
        S.say(g.guide);
        await DO[g.act](S);
        M.sounds.match(); await S.wait(500);
      }
    },
    async mission(S) {
      const snack = S.make.snack(S.place.last); S.place.last = snack.id; S.food = snack.e;
      S.steps(1 + U.GUT.length);
      await road(S, snack);
      journey(S, snack.e); S.add('<g id="over"></g><path id="trail" class="trail"/><g id="legend"></g><g id="ouch"></g>');
      for (let i = 0; i < U.GUT.length; i++) { if (i) await down(S, i); await job(S, i); }
    },
    async wow(S, stars) {
      // the good things light up her whole body; then, trumpets: the poo and its throne
      const lines = ['M0 -20 V-90 L-30 -84 L-38 -44 L-42 -8', 'M0 -20 V-90 L30 -84 L38 -44 L42 -8', 'M0 -10 L-14 6 L-16 58 L-16 108', 'M0 -10 L14 6 L16 58 L16 108', 'M0 -20 V-150'];
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#2b1c5a"/><g>${Array.from({ length: 30 }, (_, i) => `<circle cx="${-80 + (i * 83) % 520}" cy="${-120 + (i * 137) % 620}" r="${2 + i % 3}" fill="#fff" class="blink" style="--i:${i}"/>`).join('')}</g><ellipse cx="180" cy="392" rx="200" ry="26" fill="#1c1240"/>
        ${A.girl({ x: 180, y: 262, s: 1.05, look: 'glass', mood: 'happy', organs: `<g class="energy">${lines.map((d, i) => `<path d="${d}" fill="none" stroke="${['#ffd23f', '#7be08c', '#8fd0ff', '#ff8f6b', '#c99bff'][i]}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" class="run-line" style="--i:${i}"/>`).join('')}</g>${A.stomach(4, -34, 0.6)}${A.gut(0, -4, 0.66)}` })}`);
      const g = S.$('[data-girl]');
      [0, 1, 2, 3, 4, 5, 6].forEach((n) => setTimeout(() => S.alive() && B.fx.bone(n), 300 + n * 170));
      const told = S.sayWait(T.wow); await S.wait(1900); A.mood(g, 'laugh'); A.loop(g, 'jump', 1.2); M.sounds.boing(); await S.wait(1200); await told; A.stopLoop(g);
      S.draw(`<rect x="-900" y="-900" width="2200" height="2600" fill="#9bdcf0"/><g opacity=".5">${Array.from({ length: 12 }, (_, i) => `<path d="M-500 ${-300 + i * 62} H900 M${-420 + i * 110} -400 V330" stroke="#fff" stroke-width="4"/>`).join('')}</g><rect x="-900" y="322" width="2200" height="900" fill="#e9c9ff"/><path d="M120 330 L240 330 L330 900 H30 Z" fill="#e5383b"/>
        <g class="throne"><rect x="112" y="92" width="136" height="96" rx="18" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="222" cy="116" r="10" fill="#ffd23f" stroke="${INK}" stroke-width="4" class="flush"/><path d="M96 208 H264 Q262 296 220 306 V352 H140 V306 Q98 296 96 208 Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="180" cy="208" rx="88" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/><ellipse cx="180" cy="210" rx="60" ry="14" fill="#66c5ff" stroke="${INK}" stroke-width="4"/></g>
        <g class="poo-way">${A.poo(180, 60, 1.6, stars === 3)}</g><path d="M118 212 Q180 252 242 212 L264 208 Q262 260 236 292 H124 Q98 260 96 208 Z" fill="#fff" class="front" opacity="0"/>
        ${emo('🎺', 24, 250, 62, 'bob', 'style="--i:0"')}<g transform="translate(336 250) scale(-1 1)">${emo('🎺', 0, 0, 62, 'bob', 'style="--i:1"')}</g>${emo('🧻', 312, 368, 50, 'bob', 'style="--i:2"')}${emo('🧼', 52, 368, 46, 'bob', 'style="--i:3"')}`);
      [2, 2, 2, 5].forEach((n, i) => setTimeout(() => S.alive() && B.fx.bone(n), [0, 160, 320, 480][i])); await S.wait(1700);
      const p = S.$('.poo-way'); p.style.transition = 'transform .8s cubic-bezier(.5, -.6, .7, 1)'; p.style.transform = 'translateY(128px) scale(.92)'; await S.wait(780); B.fx.plop();
      S.add([0, 1, 2, 3, 4, 5].map((i) => emo('💧', 130 + i * 20, 196, 28, 'burst', `style="--dx:${(i - 2.5) * 40}px;--dy:${-90 - (i % 3) * 30}px;--i:0"`)).join('')); await S.wait(700);
      p.style.transition = 'transform .9s ease-in, opacity .5s .5s'; p.style.transform = 'translateY(200px) scale(.05) rotate(700deg)'; p.style.opacity = '0'; p.style.transformOrigin = '180px 60px'; B.fx.water(); setTimeout(() => S.alive() && B.fx.water(), 300); M.sounds.win();
      await S.wait(2200);
    },
  });
})();
