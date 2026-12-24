// El niu volador: a grove where the friends live, and a wide world to fly over. She draws a road in the sky and the nest flies it; at the
// edge of the screen the world goes on under her finger. Four lands with the places of her Wonder Cards, and space above them.
// cards-places.js has what stands in each place and what it does (the acts); here is everything that flies.
// Units: the world is measured in units, not in pixels; y 0 is the ground, up is negative, and SKY is the floor of space.
(function () {
  const M = Mellis, W = M.world, { prizes, own } = W.def('cards');
  const { lines, path, dot, group, pica, nest, wings } = own;
  const L = (ca, es, en) => ({ ca, es, en });
  const T = { draw: L('Dibuixa un camí pel cel!', '¡Dibuja un camino en el cielo!', 'Draw a path in the sky!'), again: L('Torna a volar!', '¡Vuelve a volar!', 'Fly again!'), back: L('Al niu!', '¡Al nido!', 'To the nest!') };
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n)), mod = (x, n) => ((x % n) + n) % n, smooth = (u) => u * u * (3 - 2 * u);
  const GAP = 520, H = GAP / 2 + 1, SKY = -700, FLOOR = 52; // from place to place · the floor of space · the ground under y 0 that is always seen

  const loads = {};
  const load = (src) => loads[src] ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = W.BASE + src; s.onload = ok;
    s.onerror = () => { delete loads[src]; s.remove(); no(new Error(s.src)); };
    document.head.append(s);
  });

  const css = `
    .cards-sky, .cards-sky > div { position: absolute; inset: 0; } .cards-sky { overflow: hidden; z-index: 4; isolation: isolate; }
    .cards-sky > div { pointer-events: none; } .cards-sky svg:not(.w-crown) { display: block; overflow: visible; } .cards-sky [hidden] { display: none !important; }
    .cards-far > div, .cards-mid > div { position: absolute; left: 0; bottom: 0; transform-origin: 0 100%; will-change: transform; display: flex; }
    .cards-far svg, .cards-mid svg { flex: none; width: 901px; margin-right: -1px; height: 260px; overflow: hidden !important; }
    .cards-land { transition: opacity .7s; } .cards-land.old { opacity: 0; }
    [data-night=yes] :is(.cards-far, .cards-mid, .cards-tile) { filter: brightness(.58) saturate(.85); }
    .cards-space { background: radial-gradient(circle, #fff 0 1px, transparent 1.8px) 2px 6px / 89px 81px, radial-gradient(circle, #ffeaa8 0 1.7px, transparent 2.4px) 21px 38px / 139px 155px, linear-gradient(transparent, #2c2768 62%, #4b4ba6); opacity: 0; } .cards-day { opacity: 0; } .cards-space, .cards-day { will-change: opacity; } .cards-wood, .cards-far, .cards-mid { will-change: transform; }
    .cards-space::after { content: ''; position: absolute; left: -40%; right: -40%; bottom: 0; height: 13%; border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: linear-gradient(#a8ecff, #4aa3ff 34%, #2f7fe0); box-shadow: 0 -4px 30px 6px #8fdcff99; }
    .cards-tint { opacity: .9; mask-image: linear-gradient(transparent, #000 42%); } .cards-world { transform-origin: 0 0; will-change: transform; } .cards-shaker { will-change: translate; }
    .cards-lift { transform-origin: 0 0; } .cards-world > *, .cards-lift > * { position: absolute; left: 0; top: 0; }
    .cards-tile { width: ${GAP + 2}px; height: 420px; margin: -120px 0 0 -${H}px; z-index: 1; } .cards-tile svg { width: 100%; height: 100%; }
    .cards-dark { width: 3000px; height: 2200px; margin: -1500px 0 0 -1500px; background: #12143f; opacity: 0; z-index: 2; will-change: transform, opacity; }
    .cards-place { width: 400px; height: 380px; margin: -320px 0 0 -200px; z-index: 4; transition: opacity .4s; } .cards-place.dim { opacity: .3; } .cards-sky:not(.out) .cards-place, .by-home .cards-place { opacity: 0; }
    .cards-place > svg { width: 100%; height: 100%; } .cards-place > .mist-art { filter: brightness(0); opacity: .26; } [data-night=yes] .cards-place > .mist-art, .up .cards-place > .mist-art { filter: brightness(0) invert(1); opacity: .22; }
    .cards-place > svg + svg { position: absolute; inset: 0; } .cards-place.space { mask-image: linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent); } .cards-place.gold::after { content: '✦'; position: absolute; left: 73%; top: 30%; font-size: 30px; line-height: 1; color: #ffe957; text-shadow: 0 0 3px var(--ink), 0 2px 0 var(--ink); }
    .cards-things { width: 400px; height: 380px; margin: -320px 0 0 -200px; z-index: 3; transition: opacity .4s; } .cards-things svg { width: 100%; height: 100%; } .cards-sky:not(.out) .cards-things { opacity: 0; }
    .cards-ink { width: 1px; height: 1px; z-index: 5; } .cards-ink svg { width: 1px; height: 1px; } .cards-sprout { width: 60px; height: 60px; margin: -56px 0 0 -30px; z-index: 5; }
    .cards-plane { width: 100px; height: 76px; margin: -38px 0 0 -50px; will-change: transform; } .cards-plane > div { position: absolute; inset: 0; } .cards-plane svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .cards-side { transition: transform .25s; } .cards-bob { position: absolute; inset: 0; } .cards-flood { width: 1500px; height: 1300px; margin: 0 0 0 -750px; z-index: 5; background: linear-gradient(#5ccdf666, #2b8fdf80 32%, #1c5fb89c); visibility: hidden; border-top: 8px solid #e8fbff; }
    .cards-air { width: 170px; height: 170px; left: -35px !important; top: -52px !important; inset: auto; border-radius: 50%; border: 3px solid #eafcffcc; background: radial-gradient(circle at 32% 26%, #ffffffb0 0 9%, transparent 10%), #dff6ff33; opacity: 0; transition: opacity .3s; } .wet .cards-air { opacity: 1; }
    .cards-fly { cursor: crosshair; touch-action: none; user-select: none; outline-offset: -4px; } .cards-sky > .cards-fly { pointer-events: auto; }
    .cards-roost { transition: opacity .35s; } .acting .cards-roost { opacity: 0; pointer-events: none; } .cards-wood > svg { width: 100%; height: 100%; } [data-night=yes] .cards-wood { filter: brightness(.72) saturate(.9); } .cards-sky.out .cards-roost .w-prize { pointer-events: none; }
    .cards-roost .w-prize { position: absolute; pointer-events: auto; translate: -50% -50%; width: var(--size); height: var(--size); touch-action: none; transition: scale .2s; } .cards-roost .held { z-index: 60; scale: 1.25; }
    .cards-roost .aboard .w-pic { opacity: 0; } .cards-roost .aboard::before { background: none; } .cards-roost .aboard::after { content: '♥'; position: absolute; inset: 14%; border: 3px dashed #ffffffd9; border-radius: 50%; background: #ffffff59; color: #ff487c; display: grid; place-items: center; font-size: calc(var(--size) * .36); line-height: 1; translate: none; left: 14%; top: 14%; }
    .cards-btn { position: absolute; bottom: 8px; width: 50px; height: 48px; padding: 0; border: 3px solid var(--ink); border-radius: 18px; box-shadow: 0 3px 0 var(--ink); background: #fff2b6; color: var(--on-light); font-size: 1.45rem; line-height: 1; }
    .cards-home { left: 7px; } .cards-repeat { right: 7px; background: var(--yellow); }
    .cards-fact { position: absolute; top: 5px; left: 50%; translate: -50%; width: max-content; max-width: min(95%, 560px); padding: 6px 11px; border: 3px solid var(--ink); border-radius: 18px; box-shadow: 0 3px 0 var(--ink); background: var(--surface); color: var(--text); font-weight: 700; line-height: 1.14; text-align: center; font-size: min(1.02rem, 4.7vw); } .cards-fact b { color: var(--on-light); background: #ffe899; padding: 0 6px; border-radius: 8px; }
    .cards-cue { transition: opacity .3s; } .cards-cue path { fill: none; stroke: #fff; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1 13; filter: drop-shadow(0 0 1.5px var(--ink)) drop-shadow(0 2px 0 #3a3a5c99); } .cards-cue svg { position: absolute; inset: 0; width: 100%; height: 100%; } .cards-cue i { position: absolute; left: 0; top: 0; font-style: normal; font-size: 2.6rem; line-height: 1; filter: drop-shadow(0 3px 0 #1e1e4666); offset-rotate: 0deg; offset-anchor: 40% 6%; }
    .cards-sky.out ~ .w-guest { opacity: 0; pointer-events: none; } .cards-sky.up ~ .wl-fall { opacity: 0; } .cards-sky ~ .w-guest, .cards-sky ~ .wl-fall { transition: opacity .3s; }
    @media (min-aspect-ratio: 1/1) { .cards-fact { font-size: min(1rem, 4.6dvh); padding: 3px 11px; } }
    @media (prefers-reduced-motion: no-preference) {
      .cards-bob { animation: cards-bob 3s ease-in-out infinite; } @keyframes cards-bob { 50% { translate: 0 -4px; rotate: -2deg; } } .going .cards-bob { animation: none; }
      .flap-l, .flap-r { animation: cards-flap 1.1s ease-in-out alternate infinite; } .flap-l { transform-origin: 54px 68px; } .flap-r { transform-origin: 115px 68px; } .going :is(.flap-l, .flap-r) { animation-duration: .17s; } @keyframes cards-flap { from { transform: scaleY(1.05); } to { transform: scaleY(-.5); } }
      .fire { transform-origin: -22px 93px; animation: cards-fire .1s alternate infinite; } @keyframes cards-fire { from { transform: scaleX(.35); } to { transform: scaleX(.6); } } .going .fire { animation-name: cards-blast; } @keyframes cards-blast { from { transform: scaleX(1); } to { transform: scaleX(1.5); } }
      .prop { transform-origin: 183px 82px; animation: cards-prop .16s linear infinite; } @keyframes cards-prop { 50% { transform: scaleY(.1); } }
      .cards-mistart { animation: cards-mist 7s ease-in-out infinite; } @keyframes cards-mist { 50% { transform: translate(7px, -4px); } }
      .cards-cue i { animation: cards-cue 2.6s ease-in-out infinite; } @keyframes cards-cue { 0% { offset-distance: 0%; opacity: 0; scale: 1.2; } 12% { opacity: 1; scale: 1; } 80% { offset-distance: 100%; opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }
    }`;

  // ====================================================================================================================
  //  THE FOUR LANDS: what is far, what is halfway (900 wide, and they join end to end), and the ground under each place
  // ====================================================================================================================
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const pine = (x, y, k = 1, c = '#4fae6f') => group(`translate(${x} ${y}) scale(${k})`, path('M0 0V-12', 'none', 5) + path('M-17 -8L0 -48L17 -8Z', c, 3));
  const palm = (x, y, k = 1) => group(`translate(${x} ${y}) scale(${k})`, path('M-4 0Q4 -30 -2 -62L5 -62Q12 -30 6 0Z', '#a8744b', 2.8) + path('M2 -62Q-22 -82 -36 -60Q-18 -66 2 -60Q-14 -50 -18 -36Q0 -44 3 -60Q12 -42 28 -38Q22 -54 4 -61Q24 -68 38 -54Q30 -82 2 -62Z', '#5dbb63', 2.8));
  const sakura = (x, y, k = 1) => group(`translate(${x} ${y}) scale(${k})`, path('M0 0Q4 -18 -2 -34M1 -20L12 -34', 'none', 7) + dot(-12, -44, 15, '#ffb3d4', 3) + dot(12, -46, 16, '#ff9ecb', 3) + dot(0, -58, 15, '#ffc7e0', 3));
  const house = (x, y, k = 1, roof = '#e8745a') => group(`translate(${x} ${y}) scale(${k})`, path('M-15 0V-20H15V0Z', '#fff6e6', 3) + path('M-19 -18L0 -34L19 -18Z', roof, 3) + path('M-4 0V-10H4V0', '#8a5a48', 2));
  const LAND = {
    serra: {
      far: path('M-9 260V150H0L70 78L120 118L196 40L262 128L330 86L402 150L486 58L560 134L640 92L720 146L800 88L900 150H909V260Z', '#9cc7c4', 3) + path('M196 40L222 75L204 86L188 70L172 78L164 72ZM486 58L508 80L490 92L474 78L464 82Z', '#eef6f2', 2.4),
      mid: path('M-9 260V196H0Q90 150 190 188T400 186Q500 140 610 184T900 196H909V260Z', '#7cc46a', 3) + pine(60, 186, .9) + pine(92, 178, 1.15) + pine(560, 170, 1.1) + pine(596, 178, .85) + house(286, 194, 1.1) + house(322, 198, .9) + house(254, 198, .85) + path('M342 192V146H362V192Z', '#fff6e6', 3) + path('M338 148L352 126L366 148Z', '#e8745a', 3) + group('translate(738 186)', path('M-12 4L-8 -44H8L12 4Z', '#fff6e6', 3) + path('M-10 -42L0 -56L10 -42Z', '#e8745a', 3) + path('M0 -42L30 -64M0 -42L-30 -20M0 -42L22 -12M0 -42L-22 -72', 'none', 5)),
      top: '#8fd06a', low: '#6fbf59',
      bits: (r) => times(7, (i) => { const x = -250 + mod(r * 71 + i * 83, 500), y = 24 + (i % 3) * 12; return i % 2 ? path(`M${x} ${y}q-3 -9 -7 -11M${x} ${y}V${y - 13}M${x} ${y}q3 -9 7 -11`, 'none', 2.4) : dot(x, y - 8, 4, ['#fff', '#ffd23f', '#ff8fa3'][(r + i) % 3], 2); }) + (r % 3 ? '' : group('translate(226 6) scale(.8)', path('M-16 0V-9M-7 0V-9M7 0V-9M14 0V-9', 'none', 4) + path('M-22 -14Q-24 -28 -10 -26Q-2 -36 8 -27Q22 -28 20 -14Q18 -4 -2 -6Q-22 -4 -22 -14Z', '#fffdf6', 3) + dot(24, -21, 7, '#5d5566', 2.6))),
    },
    reef: {
      far: path('M-9 260V166H900H909V260Z', '#6cc4f2', 0) + path('M0 166H900', 'none', 3) + path('M120 166Q160 118 214 142Q262 130 288 166ZM610 166Q660 128 712 166Z', '#8fcf9a', 3) + times(9, (i) => path(`M${40 + i * 100} ${186 + (i % 3) * 14}h36`, 'none', 2)) + group('translate(440 178)', path('M-24 0H24L16 12H-16Z', '#ff695c', 3) + path('M0 0V-44L-22 -6ZM5 -2V-34L22 -6Z', '#fffdf6', 3)),
      mid: path('M-9 260V212H0Q38 198 75 212T150 212T225 212T300 212T375 212T450 212T525 212T600 212T675 212T750 212T825 212T900 212H909V260Z', '#4fb0ea', 3) + group('translate(230 214)', path('M-44 4Q0 -26 44 4Z', '#f6dc9e', 3) + palm(-4, -8, .95)) + group('translate(690 214)', path('M-34 4Q0 -20 34 4Z', '#b8a68f', 3) + path('M-9 -8L-6 -74H6L9 -8Z', '#fff', 3) + path('M-8 -28H8M-7 -50H7', '#ff695c', 9) + path('M-9 -74H9L0 -92Z', '#ff695c', 3)),
      top: '#58b8f0', low: '#3f9fe0', sea: true,
      bits: (r) => times(6, (i) => path(`M${-250 + mod(r * 53 + i * 67, 470)} ${20 + (i % 3) * 13}q8 -7 16 0t16 0`, 'none', 2.4)) + (r % 2 ? group('translate(234 14)', P.fish) : ''),
    },
    sand: {
      far: path('M-9 260V170H0Q90 116 200 160T420 150Q540 100 660 158T900 170H909V260Z', '#f3cd92', 3) + path('M300 154L342 92L384 154ZM360 156L392 110L424 156Z', '#e6b26a', 3) + path('M342 92L384 154H358ZM392 110L424 156H404Z', '#cf9550', 2.4),
      mid: path('M-9 260V206H0Q110 150 230 196T470 200Q600 148 720 194T900 206H909V260Z', '#f0be74', 3) + palm(130, 186, 1.05) + palm(168, 192, .8) + palm(640, 180, 1) + [0, 1].map((i) => group(`translate(${380 + i * 74} 206) scale(.9)`, path('M-22 0V-18M-12 0V-18M8 0V-18M17 0V-18', 'none', 4) + path('M-27 -16Q-28 -32 -14 -30Q-6 -46 2 -30Q12 -30 18 -34L22 -48L34 -48Q36 -42 26 -40Q26 -16 10 -15Z', '#d99a55', 3))).join(''),
      top: '#f6d594', low: '#e8bb70',
      bits: (r) => times(4, (i) => path(`M${-240 + mod(r * 61 + i * 97, 450)} ${20 + (i % 3) * 13}q16 -8 34 0`, 'none', 2.2)) + (r % 2 ? group('translate(232 6) scale(.8)', path('M-7 0V-44Q0 -54 7 -44V0ZM-7 -14Q-24 -14 -22 -34M7 -20Q24 -20 22 -38', '#6cc572', 3)) : palm(232, 4, .8)),
    },
    fuji: {
      far: path('M-9 260V160H0Q60 120 120 150L190 92Q206 80 222 92L300 150Q380 110 450 146T620 140Q700 96 780 140T900 160H909V260Z', '#b7b4e6', 3) + path('M190 92Q206 80 222 92L236 104L216 114L206 104L190 116L174 106Z', '#fff', 2.4),
      mid: path('M-9 260V202H0Q100 160 220 194T440 192Q560 152 680 190T900 202H909V260Z', '#a9d98a', 3) + sakura(74, 186, 1.05) + sakura(120, 180, .85) + sakura(560, 174, 1.1) + sakura(850, 200, .9) + group('translate(330 200)', times(3, (i) => path(`M${-17 + i * 4} ${-i * 27}V${-20 - i * 27}H${17 - i * 4}V${-i * 27}Z`, '#fff6e6', 3) + path(`M${-31 + i * 5} ${-18 - i * 27}Q0 ${-30 - i * 27} ${31 - i * 5} ${-18 - i * 27}L${17 - i * 3} ${-31 - i * 27}H${-17 + i * 3}Z`, '#e8745a', 3)) + path('M0 -86V-100', 'none', 4)),
      top: '#bce39a', low: '#9fd181',
      bits: (r) => times(8, (i) => { const x = -250 + mod(r * 79 + i * 71, 500), y = 22 + (i % 3) * 13; return `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${i * 40} ${x} ${y})" fill="#ff9ecb" stroke-width="1.6"/>`; }) + (r % 2 ? group('translate(234 6)', path('M-9 0H9L6 -8H-6ZM-4 -8V-22H4V-8M-13 -22H13L9 -34H-9ZM-16 -34H16L0 -45Z', '#d8d3e6', 2.6) + dot(0, -28, 3.4, '#ffd23f', 1.6)) : sakura(232, 6, .8)),
    },
  };
  const ISLET = ['i10', 'i02', 'i09', 'd09'];
  function ground(land, id, i) {
    const c = LAND[land], snow = id === 'w12', r = mod(i * 7 + 3, 11);
    // the line goes only on top: the pieces join without a seam
    const line = c.sea ? `M-${H} 4${times(12, () => `q${H / 24} -9 ${H / 12} 0t${H / 12} 0`)}` : `M-${H} 4Q-${H / 2} -10 0 2T${H} 4`, body = path(`${line}V300H-${H}Z`, c.sea || !snow ? c.top : '#f7fbff', 0).replace('/>', ' stroke="none"/>') + path(line, 'none', 3);
    return `<svg viewBox="-${H} -120 ${2 * H} 420"><g ${lines}>${body}${path(`M-${H} 40Q-120 26 0 38T${H} 40V300H-${H}Z`, snow ? '#dceaf7' : c.low, 0).replace('/>', ' stroke="none"/>')}${ISLET.includes(id) || (c.sea && id === 'grove') ? path('M-168 10Q-110 -12 0 -8T168 10Q100 26 0 24T-168 10Z', '#f6dc9e', 3) : ''}${snow ? '' : c.bits(r)}</g></svg>`;
  }

  // ====================================================================================================================
  //  THE NEST AND WHO IS ON IT. The friends themselves are its wheels, its balloon, its nose, its rocket
  // ====================================================================================================================
  let P = {};
  const inside = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  function vehicle([pilot, engine, trail, look], level) {
    const f = (id) => inside(W.prize('cards', id).draw(Math.min(2, level(id)))), at = (id, t) => group(t, f(id));
    const back = {
      balloon: path('M58 -4L24 60M112 -4L146 60', 'none', 3) + at('balloon', 'translate(33 -100) scale(1.04)'),
      plane: path('M58 88L-20 48L-14 76L64 104M112 88L188 48L182 76L106 104', '#60aaff'),
      rocket: `<g class="fire">${path('M-22 70Q-70 74 -92 93Q-70 112 -22 116Z', '#ff9f3f', 3) + path('M-22 80Q-52 84 -62 93Q-50 102 -22 106Z', '#fff3a0', 2)}</g>` + at('rocket', 'translate(72 56) rotate(90) scale(.74)'),
    }[engine] || (engine ? '' : (() => { const [, l, r] = wings.match(/d="(M54[^M]*)(M115[^"]*)"/) || []; return `<g class="flap-l">${path(l, '#fdf9f1')}</g><g class="flap-r">${path(r, '#fdf9f1')}</g>`; })());
    const front = {
      wheel: [44, 126].map((x) => `<g transform="translate(${x} 110)"><g class="roll">${group('translate(-25 -27) scale(.5)', f('wheel'))}</g></g>`).join(''),
      plane: `<g class="prop">${path('M183 54V110', 'none', 7)}</g>` + at('plane', 'translate(128 54) scale(.54)'),
    }[engine] || '';
    return `<svg viewBox="0 0 170 130"><g ${lines}>${back}
      ${trail ? path('M14 60Q-4 48 -8 16', 'none', 3) + at(trail, 'translate(-36 -34) scale(.5)') : ''}
      ${group(pilot ? 'translate(14 -6) scale(.78)' : 'translate(42 -8) scale(.88)', pica)}${pilot ? at(pilot, 'translate(74 -8) scale(.8)') : ''}${nest}
      ${look ? at(look, 'translate(126 30) scale(.44)') : ''}${front}</g></svg>`;
  }
  // What each one changes. speed: units a second · go(dist, slope): faster and slower on its own road
  const ENGINE = {
    none: { speed: 215 }, wheel: { speed: 235, go: (slope) => clamp(1 + slope * 1.1, .42, 2.3), lean: 1 },
    balloon: { speed: 130, lean: 0, lift: 30 }, plane: { speed: 335, lean: .9 }, rocket: { speed: 250, lean: 1, burst: 900 },
  };
  const PILOT = { // [dx, dy, turn, size] at this distance
    tri: (d) => { const u = mod(d, 380) / 210, a = u * 2 * Math.PI; return u > 1 ? [0, 0, 0, 1] : [Math.sin(a) * 52, -52 + Math.cos(a) * 52, -a * 57.3, 1]; },
    stego: (d) => { const b = Math.abs(Math.sin(d / 38)); return [0, -b * 46, Math.cos(d / 38) * 9, 1 + (b < .25 ? (.25 - b) * .5 : 0)]; },
    ptera: (d) => [0, Math.sin(d / 74) * 46, Math.cos(d / 74) * 24, 1],
    rex: (d) => { const u = mod(d, 330) / 150; return [u < 1 ? Math.sin(u * 40) * 3 : 0, 0, 0, u < 1 ? 1 + Math.sin(u * Math.PI) * .55 : 1]; },
  };
  const COLORS = ['#ff5d5d', '#ff9f3f', '#ffe14d', '#69cf6c', '#4aa3ff', '#a87bff'];

  // ====================================================================================================================
  //  THE GROVE: one tree with the nest in its fork, and sixteen places to live with room around each one
  // ====================================================================================================================
  function grove(wood, root, seats, w, h, ground, visitors) {
    const wide = w > h * 1.35, floor = h - (visitors ? Math.min(w * .2, 96, innerHeight * .17) + 13 : 3), mid = w / 2;
    const size = clamp(wide ? Math.min(.112 * w, .235 * floor) : Math.min(.175 * w, .142 * floor), 61, 100);
    root.style.setProperty('--size', size + 'px');
    // The rows, from the top of the tree to the grass; the nest is in the middle of them
    const first = size / 2 + 5, last = floor - size / 2, row = (u) => first + (last - first) * u, at = {};
    const [a, b, c] = wide ? [row(0), row(.5), row(1)] : [row(.205), row(.41), row(.665)], nestY = wide ? row(.47) : row(.43), fork = nestY + (wide ? 44 : 54);
    const rows = [0, 0, 0, 0];
    for (const p of prizes) {
      const i = rows[p.suit]++, out = i % 2 ? 1 : 0;
      let x, y, right = p.suit === 1, leaf = true;
      if (wide) {
        if (p.suit < 2) [x, y, leaf] = [[.12, b, 1], [.262, b, 1], [.322, a, 1], [.322, c, 0]][i];
        else { x = [.064, .193][out]; right = i > 1; y = p.suit === 2 ? a : c; leaf = p.suit === 2; }
      } else if (p.suit < 2) [x, y] = [[.1, a], [.1, b], [.12, c], [.335, c - size * .1]][i];
      else { x = [.107, .33][out]; right = i > 1; y = p.suit === 2 ? row(0) + (out ? 0 : size * .12) : last; leaf = p.suit === 2; }
      if (right) x = 1 - x;
      at[p.id] = [x * w, y, leaf]; seats[p.id].style.left = x * w + 'px'; seats[p.id].style.top = y + 'px';
    }
    // The wood: all its outlines first, so that a branch grows out of the other without a line between them
    const limbs = [], limb = (d, thick) => { const width = thick * size / 63; limbs.push([d, width], [d, width, 1]); }, foot = Math.max(ground + 14, floor), half = size * .5;
    if (wide) {
      limb(`M${mid} ${fork}C${w * .4} ${fork} ${w * .43} ${a + half} ${w * .3} ${a + half}H${w * .05}`, 11);
      limb(`M${mid} ${fork + 6}Q${w * .34} ${fork + 10} ${w * .08} ${b + half}`, 13);
    } else {
      limb(`M${mid} ${fork}C${w * .25} ${fork} ${w * .2} ${a + size} ${w * .27} ${a}Q${w * .3} ${row(0) + size * .8} ${w * .33} ${row(0) + half}`, 13);
      limb(`M${w * .25} ${a + size * .3}Q${w * .2} ${row(0) + size} ${w * .1} ${row(0) + half}`, 9);
      limb(`M${w * .235} ${a + size * .9}Q${w * .16} ${a + size * .62} ${w * .07} ${a + half}`, 9);
      limb(`M${mid} ${fork + 8}Q${w * .25} ${fork + 4} ${w * .07} ${b + half}`, 12);
      limb(`M${mid} ${c + size * 1.2}Q${w * .34} ${c + size * .8} ${w * .06} ${c + half}`, 14);
    }
    const t = clamp(w * .052, 17, 40), low = wide ? fork : fork - 8;
    const side = (i) => `transform="${i ? `translate(${w} 0) scale(-1 1)` : ''}"`, trunk = `M${mid - t * .9} ${low}Q${mid - t * .75} ${foot - t * 1.6} ${mid - t * 2} ${foot}H${mid + t * 2}Q${mid + t * .75} ${foot - t * 1.6} ${mid + t * .9} ${low}Z`;
    const all = (ink) => [0, 1].map((i) => `<g ${side(i)} fill="none">${limbs.filter((l) => !l[2] === ink).map(([d, width]) => `<path d="${d}" stroke="${ink ? '#3a3a5c' : '#b8764c'}" stroke-width="${ink ? width + 6 : width}"/>`).join('')}</g>`).join('');
    const puff = (x, y, k, color) => group(`translate(${x} ${y}) scale(${k})`, path('M-50 6Q-58 -16 -36 -20Q-28 -38 -8 -28Q10 -42 26 -26Q50 -28 50 -6Q58 12 34 16Q18 28 0 18Q-20 28 -34 16Q-46 18 -50 6Z', color, 3 / k) + path('M-26 -8q7 -7 14 -1M12 -12q8 -6 14 1', 'none', 2.2 / k));
    const leaves = prizes.filter((p) => at[p.id][2]).map((p, i) => puff(at[p.id][0], at[p.id][1] + size * .34, size / 93, ['#67af64', '#7dbd59', '#8dc956'][(i * 2 + p.suit) % 3])).join('');
    wood.innerHTML = `<svg viewBox="0 0 ${w} ${h}"><g ${lines}>${visitors ? path(`M-9 ${h + 9}V${floor - size * .22}Q${mid} ${floor - size * .52} ${w + 9} ${floor - size * .22}V${h + 9}Z`, '#a2da7c', 3) : ''}${all(true)}${path(trunk, '#b8764c', 3)}${all(false)}
      ${path(`M${mid - t * .3} ${foot - t * 1.3}q-3 -${t} 2 -${t * 1.7}M${mid + t * .35} ${foot - t * 1.8}q4 -${t * .8} 0 -${t * 1.5}`, 'none', 2.4)}${puff(mid - size * .5, fork - 2, size / 80, '#5ba566')}${puff(mid + size * .5, fork - 2, size / 80, '#67af64')}${leaves}</g></svg>`;
    return nestY;
  }

  // Through all the points without a corner: [x, y, size, turn], and the fifth jumps
  function spline(pts) {
    const n = pts.length - 1;
    return (u) => {
      const f = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, q = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
      if (n < 1) return pts[0];
      const v = [0, 1, 2, 3].map((k) => { const [a, b, c, d] = q.map((p) => p[k]); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); });
      v[2] = Math.max(.01, v[2]);
      return [...v, t < .5 ? q[1][4] : q[2][4]];
    };
  }

  W.mount('cards', (stage, api) => {
    const query = W.FIXTURE ? new URLSearchParams(location.search) : null, demo = query && query.get('wonder');
    const packs = window.MELLIS_GAMES.find((g) => g.id === 'cards').packs;
    const away = () => new Set(api.away), level = (id) => api.levels[id];
    const crew = [0, 1, 2, 3].map((i) => {
      const have = prizes.filter((p) => p.suit === i && api.levels[p.id] && !away().has(p.id)), was = (api.get('crew', []) || [])[i];
      return was === 0 ? 0 : ((have.find((p) => p.id === was) || have[0])?.id || 0);
    });
    // In the test corner the album is made up from the prizes: the family's cards are never read nor changed there
    let album = {};
    function readAlbum() {
      if (!W.FIXTURE) { album = M.store.get('mellis.cards.album', {}) || {}; return; }
      for (const p of prizes) packs[p.id].slice(0, api.levels[p.id]).forEach((id) => { album[id] = api.levels[p.id] === 3 ? 2 : 1; });
      if (demo) album[demo] = 2;
    }
    readAlbum();
    const won = (id) => album[id] === 1 || album[id] === 2;

    stage.innerHTML = `<style>${css}</style><div class="cards-sky">
      <div class="cards-day"></div><div class="cards-far"></div><div class="cards-mid"></div><div class="cards-space"></div><div class="cards-tint"></div><div class="cards-wood"></div>
      <div class="cards-shaker"><div class="cards-world"><div class="cards-dark"></div><div class="cards-ink"><svg><g ${lines} fill="none"><g class="past"></g><g class="now"></g><polyline class="cards-road" stroke="#fff" stroke-width="6" stroke-dasharray="1 13"/></g></svg></div>
        <div class="cards-plane" style="z-index:6"><div class="cards-side"><div class="cards-bob"><div class="cards-nest" data-toy="fly" style="position:absolute;inset:0"></div></div></div><div class="cards-tow"></div><div class="cards-air"></div></div><div class="cards-flood"></div></div></div>
      <div class="cards-fly" tabindex="0" role="button" aria-label="${M.t(T.draw)}"></div>
      <div class="cards-roost"></div><div class="cards-lift"></div><div class="cards-cue"></div>
      <button class="cards-btn cards-home" aria-label="${M.t(T.back)}" hidden>🪺</button><button class="cards-btn cards-repeat" aria-label="${M.t(T.again)}" hidden>↻</button>
      <button class="cards-fact" hidden></button></div>`;
    const $ = (name) => stage.querySelector('.cards-' + name);
    const scene = $('sky'), world = $('world'), fly = $('fly'), roost = $('roost'), wood = $('wood'), lift = $('lift'), plane = $('plane'), fact = $('fact'), dark = $('dark'), space = $('space'), ink = $('ink').querySelector('svg'), road = $('road'), cue = $('cue');

    let dead = false, ready = false, home = true, w = 1, h = 1, s = 1, K = 1.36, wide = false;
    const nestAt = { x: 0, y: 0, k: 1, r: 0 }, cam = { x: 0, y: 0 };                // where it is seen
    const me = { x: 0, y: 0, tilt: 0, dist: 0, dir: 1, amp: 0, boost: 0 };          // where the road has it, before what the pilot does
    let way = [], aim = null, last = null, show = null, seat = null, drawing = false, finger = null, lately = null, frame = 0, clock = 0, idle = 0;

    // ---------- The world she has: every card she has won, and one shape in the mist where there are more to come ----------
    let ring = [], sky = [], off = { g: 0, s: 0 }, PL = null, before = null; // before: the tree stands just before this place
    function chart() {
      const keep = (list) => list.filter((id, i) => won(id) || i === 0 || won(list[i - 1]) || (i === list.length - 1 && !list.some(won)));
      ring = Object.entries(PL.LANDS).flatMap(([land, list]) => keep(list).map((id) => ({ id, land })));
      const i = Math.max(0, ring.findIndex((x) => x.id === before)); before = ring[i].id; ring.splice(i, 0, { id: 'grove', land: ring[i].land });
      sky = keep(PL.SKY).map((id) => ({ id }));
      for (let i = 0; sky.length < 4; i++) if (!sky.some((x) => x.id === PL.SKY[i])) sky.push({ id: PL.SKY[i] });
    }
    const up = () => cam.y < SKY / 2, list = (sp) => (sp ? sky : ring), floor = (sp) => (sp ? SKY : 0), zero = (sp) => (sp ? off.s : off.g);
    const near = (x, sp = up()) => Math.round((x - zero(sp)) / GAP), spotX = (i, sp = up()) => zero(sp) + i * GAP, what = (i, sp = up()) => list(sp)[mod(i, list(sp).length)];
    // The grand tour of a tap on the nest: three places on the ground and one up in space, and so on to the last one
    const tour = () => { const g = ring.filter((x) => won(x.id)), q = sky.filter((x) => won(x.id)), out = []; while (g.length || q.length) { out.push(...g.splice(0, 3)); if (q.length) out.push(q.shift()); } return out.map((x) => x.id); };
    // Going up or down the other half is put so that its next place is right there
    function bind(sp, id) { const l = list(sp), i = Math.max(0, l.findIndex((x) => x.id === id)); off[sp ? 's' : 'g'] = me.x + 150 - i * GAP; for (const [key, x] of places) if (x.sp === sp) { x.el.remove(); places.delete(key); } }
    const nextIn = (sp) => { const t = tour(), i = t.indexOf(lately), ok = (id) => (id[0] === 's') === sp; for (let n = 1; n <= t.length; n++) { const id = t[mod(i + n, t.length)]; if (ok(id)) return id; } return list(sp).find((x) => x.id !== 'grove').id; };
    // The tree is put down before a place, and that place stays where it was: what has grown there stays too
    function plant(id) {
      const old = ring.findIndex((x) => x.id === id), x = spotX(old, false);
      before = id; chart(); const i = ring.findIndex((q) => q.id === 'grove');
      off.g = x - (i + 1) * GAP; homeX = cam.x = me.x = spotX(i, false); cam.y = 0;
      for (const [key, p] of places) { p.el.remove(); places.delete(key); }
      while (olds.length) olds.pop().remove(); now = null;
    }

    // ---------- Size and camera ----------
    const guests = () => !!stage.querySelector('.w-guest');
    let nestPx = 0, homeX = 0;
    const homeY = () => (nestPx - h) / s + FLOOR;
    const top = () => FLOOR - h / s; // the top edge of the screen, from the floor
    function fit() { // the size of the layout, never the one seen: while its door opens the whole corner is drawn small
      if (!fly.clientWidth) return;
      w = fly.clientWidth; h = fly.clientHeight; wide = w > h; s = Math.min(w / 300, h / (wide ? 330 : 390)); K = wide ? 1.42 : 1.36;
      fly.classList.toggle('with-guests', guests());
      nestPx = grove(wood, roost, seats, w, h, h - FLOOR * s, guests());
      if (home) { me.y = homeY(); Object.assign(nestAt, { x: me.x, y: me.y, k: K, r: 0 }); }
      paint(); pointTheWay();
    }
    // The whole sky goes to the colour of the night little by little, the top bar with it
    let gloom = 0;
    const NIGHT = [20, 26, 69], day = $('day');
    function nightfall(v) {
      v = Math.round(v * 30) / 30;
      if (v === gloom) return;
      gloom = v;
      if (!v) { api.sky(); day.style.opacity = 0; return; }
      const l = api.light, c = `rgb(${l.top.match(/\d+/g).slice(0, 3).map((x, i) => Math.round(x * (1 - v) + NIGHT[i] * v)).join(',')})`;
      api.sky(c, c); day.style.background = `linear-gradient(transparent, ${l.low} 62%)`; day.style.opacity = 1 - v;
    }
    let landNow = '', alt = -1, shown = 1;
    function paint() {
      const x = w / 2 - cam.x * s, y = h - FLOOR * s - cam.y * s;
      world.style.transform = `translate(${x}px, ${y}px) scale(${s})`; if (parading) lift.style.transform = world.style.transform;
      plane.style.transform = `translate(${nestAt.x}px, ${nestAt.y}px) rotate(${nestAt.r}deg) scale(${nestAt.k})`;
      dark.style.transform = `translate(${cam.x}px, ${cam.y}px)`;
      $('far').style.transform = `translateY(${-cam.y * s * .55}px)`; $('mid').style.transform = `translateY(${-cam.y * s * .8}px)`;
      stage.querySelectorAll('.cards-far > div').forEach((d) => { d.style.transform = `translate(${-mod(cam.x * .18, 900) * s}px, ${-(FLOOR - 26) * s}px) scale(${s})`; });
      stage.querySelectorAll('.cards-mid > div').forEach((d) => { d.style.transform = `translate(${-mod(cam.x * .45, 900) * s}px, ${-(FLOOR - 40) * s}px) scale(${s})`; });
      const a = Math.round(clamp((-cam.y - 90) / 420, 0, 1) * 40) / 40;
      if (a !== alt) {
        scene.classList.toggle('up', a > .8); alt = a; space.style.opacity = a;
      }
      nightfall(Math.max(a, me.gloom || 0));
      const far = clamp((SKY + 330 - cam.y) / 200, 0, 1); // what stands in space comes out of the dark, and is never seen from below
      if (far !== shown) { shown = far; for (const x of places.values()) if (x.sp) x.el.style.opacity = far === 1 ? '' : far; }
      if (ready) places_();
      // the tree and who lives in it are a piece of the world like any other
      if (!home && ready) { const n = ring.length, g = ring.findIndex((q) => q.id === 'grove'), i = near(cam.x, false); homeX = spotX(i + mod(g - i + (n >> 1), n) - (n >> 1), false); }
      const far_ = Math.abs(homeX - cam.x), seen = far_ * s < w && -cam.y < h / s;
      wood.style.transform = roost.style.transform = `translate(${(homeX - cam.x) * s}px, ${-cam.y * s}px)`;
      wood.hidden = !seen; roost.hidden = !seen || far_ > 350; roost.style.opacity = far_ < 200 ? '' : clamp((350 - far_) / 150, 0, 1);
      scene.classList.toggle('by-home', wide && far_ < 260);
    }
    function land(name) {
      if (name === landNow) return;
      landNow = name;
      for (const k of ['far', 'mid']) {
        const box = $(k), d = document.createElement('div');
        [...box.children].forEach((x) => { x.classList.add('old'); setTimeout(() => x.remove(), 800); });
        d.className = 'cards-land'; d.innerHTML = `<svg viewBox="0 0 900 260"><g ${lines}>${LAND[name][k]}</g></svg>`.repeat(wide ? 3 : 2);
        box.append(d);
      }
    }

    // ---------- What is near is in the page; the rest of the world is not ----------
    const places = new Map();
    function places_() {
      const sp = up(), mid = near(cam.x, sp), reach = Math.ceil(w / s / 2 / GAP + .6);
      if (!sp) land(what(mid, false).land);
      const want = new Set();
      for (const q of cam.y > SKY + 120 && cam.y < -120 ? [false, true] : [sp]) for (let i = near(cam.x, q) - reach; i <= near(cam.x, q) + reach; i++) want.add((q ? 's' : 'g') + i);
      for (const [key, x] of places) if (!want.has(key) && x.i !== show?.place.i) { x.el.remove(); places.delete(key); }
      for (const key of want) if (!places.has(key)) places.set(key, place(+key.slice(1), key[0] === 's'));
    }
    function place(i, sp) {
      const { id, land: name } = what(i, sp), x = spotX(i, sp), el = document.createElement('div'), mine = won(id), has = PL.all[id];
      if (id === 'grove') { el.style.cssText = `left:${x}px;top:0;width:0;height:0`; el.innerHTML = `<div class="cards-tile" style="position:absolute">${ground(name, id, i)}</div>`; world.append(el); return { i, sp, id, x, el, asked: true, box: el, things: [] }; }
      el.style.cssText = `left:${x}px;top:${floor(sp)}px;width:0;height:0`; // no transform here: what is inside goes between the night and the nest
      const veil = [[-70, -34, 1.5], [62, -60, 1.6], [-8, -108, 1.35], [6, -12, 1.7]].map(([a, b, k], j) => group(`translate(${a} ${b}) scale(${k})`, `<path class="cards-mistart" style="animation-delay:${-j * 1.7}s" d="M-50 14Q-58 -8 -32 -9Q-22 -33 2 -21Q28 -29 34 -7Q58 -8 50 14Z" fill="#fff" opacity=".62" stroke="none"/>`)).join('');
      el.innerHTML = `${sp ? '' : `<div class="cards-tile" style="position:absolute">${ground(name, id, i)}</div>`}
        <div class="cards-things" style="position:absolute"></div>
        <div class="cards-place${mine ? '' : ' mist'}${album[id] === 2 ? ' gold' : ''}${['s02', 's11'].includes(id) ? ' space' : ''}" data-card="${id}" style="position:absolute"><svg viewBox="-200 -320 400 380"${mine ? '' : ' class="mist-art"'}><g ${lines}>${has.art}</g></svg>${mine ? '' : `<svg viewBox="-200 -320 400 380"><g ${lines}>${veil}<g class="p-ask" opacity="0">${group('translate(0 -90)', path('M-26 -36H26V36H-26Z', '#4cd4c3', 4) + path('M-18 -28H18V28H-18Z', '#fff4ce', 3) + `<text y="15" font-size="42" font-weight="700" text-anchor="middle" fill="#3a3a5c" stroke="none">?</text>`)}</g></g></svg>`}</div>`;
      if (sp && shown < 1) el.style.opacity = shown;
      world.append(el);
      const out = { i, sp, id, x, el, mine, art: el.querySelector('.cards-place > svg > g'), box: el.querySelector('.cards-place'), things: [] };
      things(out);
      return out;
    }

    // ---------- Things of the sky between two places: she flies through them ----------
    function things(p) {
      const kind = mod(p.i * 5 + p.id.charCodeAt(2), p.sp ? 3 : 4), g = p.el.querySelector('.cards-things'), at = [];
      const put = (x, y, r, art, hit) => at.push({ x, y, r, art, hit });
      const gone = (el, frames, ms) => { const a = el.animate(frames, { duration: ms, fill: 'forwards', easing: 'ease-out' }); return a; };
      if (kind === 0) for (let i = 0; i < 5; i++) put(186 + i * 30, -178 - Math.sin(i / 4 * Math.PI) * 46, 52, `<g transform="scale(1.15)">${P.star}</g>`, (el) => { gone(el, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) scale(1.6) rotate(140deg)', opacity: 0 }], 520); W.note(W.SCALE[i], 0, .3); if (i === 4) W.bits(plane, ['⭐', '✨'], 6); });
      else if (kind === 1 && !p.sp) put(260, -196, 74, PL.cloud(0, 0, 1.05), (el) => {
        el.animate([{ transform: 'none' }, { transform: 'translateY(16px) scale(1.2, .7)' }, { transform: 'translateY(-10px) scale(.92, 1.14)' }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
        W.note(180, 0, .3, 'sine', .2, 420); me.kick = -58; for (let i = 0; i < 3; i++) sprout('flower', p.x + 230 + i * 30, 500 + i * 160);
        for (let i = 0; i < 6; i++) { const d = add(g, P.drop, 226 + i * 14, -176); d.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(160px)', offset: .9 }, { opacity: 0, transform: 'translateY(172px)' }], { duration: 620, delay: i * 70, fill: 'both', easing: 'ease-in' }).onfinish = () => d.remove(); }
      });
      else if (kind === 1) for (let i = 0; i < 4; i++) put(186 + i * 40, -110 - (i % 2) * 90 - i * 8, 58, `<g transform="scale(${1 + (i % 3) * .3})">${path('M-15 8L-16 -6L-4 -15L11 -11L17 3L5 14Z', '#b7a8c9', 3) + dot(-3, -3, 3.6, '#9a89b0') + dot(6, 4, 2.6, '#9a89b0')}</g>`, (el) => { gone(el, [{ transform: 'none' }, { transform: `translate(${60 + i * 20}px, ${i % 2 ? -150 : 130}px) rotate(${400 + i * 90}deg)`, opacity: 1, offset: .8 }, { transform: `translate(${90 + i * 20}px, ${i % 2 ? -190 : 170}px) rotate(500deg)`, opacity: 0 }], 1300); W.note(300 + i * 60, 0, .14, 'square', .08, 150); me.kick = i % 2 ? 26 : -26; });
      else if (kind === 2) put(260, -196, 86, p.sp
        ? path('M-26 -4Q-24 -30 0 -30Q24 -30 26 -4Z', '#bff3ff', 3) + dot(0, -14, 9, '#8bd472', 2.6) + dot(-3, -16, 1.8, '#3a3a5c') + dot(4, -16, 1.8, '#3a3a5c') + path('M-44 2Q0 -18 44 2Q26 18 0 17T-44 2Z', '#b98cff', 3) + dot(-20, 5, 3.6, '#ffdf52', 1.6) + dot(0, 8, 3.6, '#ffdf52', 1.6) + dot(20, 5, 3.6, '#ffdf52', 1.6)
        : [[-30, 14], [0, 0], [30, 16]].map(([a, b]) => group(`translate(${a} ${b}) scale(1.15)`, P.bird)).join(''), (el) => { el.style.opacity = 0; follow(el.innerHTML); if (p.sp) [880, 1175, 988, 1318].forEach((f, i) => W.note(f, i * .12, .12, 'square', .07)); else [1500, 1800, 1600].forEach((f, i) => W.note(f, i * .1, .1, 'sine', .1, f + 400)); });
      else put(258, -170, 76, path('M0 0Q14 60 -10 104T0 170', 'none', 2.4) + `<g transform="rotate(14)">${path('M0 -46L32 -8L0 34L-32 -8Z', '#ff8fa3', 3) + path('M0 -46V34M-32 -8H32', 'none', 2.6) + path('M0 34L-9 48M0 34L9 48', 'none', 4)}</g>`, (el) => { el.animate([{ transform: 'none' }, { transform: 'translate(-34px, -50px) rotate(-200deg)' }, { transform: 'translate(26px, -66px) rotate(-400deg)' }, { transform: 'rotate(-720deg)' }], { duration: 1700, easing: 'ease-in-out' }); W.note(400, 0, 1.2, 'sine', .11, 1100); });
      g.innerHTML = `<svg viewBox="-200 -320 400 380"><g ${lines}>${at.map((x) => `<g transform="translate(${x.x} ${x.y})"><g>${x.art}</g></g>`).join('')}</g></svg>`;
      [...g.querySelectorAll('svg > g > g')].forEach((el, i) => { p.things.push({ x: p.x + at[i].x, y: floor(p.sp) + at[i].y, r: at[i].r, hit: at[i].hit, el: el.firstElementChild }); });
    }
    function add(box, art, x, y, back) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), into = box.querySelector ? box.querySelector('svg > g') || box : box;
      g.setAttribute('transform', `translate(${x} ${y})`); g.innerHTML = `<g>${art}</g>`;
      if (back) into.prepend(g); else into.append(g);
      const el = g.firstElementChild, drop = el.remove.bind(el); el.remove = () => { drop(); g.remove(); };
      return el;
    }
    // Birds (or somebody from far away) that come along for a while
    function follow(art) {
      const el = document.createElement('div');
      el.innerHTML = `<svg viewBox="0 0 100 76"><g ${lines}>${group('translate(-46 -8) scale(.8)', art)}</g></svg>`;
      plane.append(el);
      el.animate([{ transform: 'translate(90px, -30px)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .08 }, ...[.25, .42, .59, .76].map((o, i) => ({ transform: `translate(${i % 2 ? -8 : 6}px, ${i % 2 ? 9 : -9}px)`, opacity: 1, offset: o })), { transform: 'none', opacity: 1, offset: .92 }, { transform: 'translate(-120px, -90px)', opacity: 0 }], { duration: 7000 }).onfinish = () => el.remove();
    }
    // What grows under the trail and stays there
    const sprouts = [];
    function sprout(kind, x, wait = 0) {
      const el = document.createElement('div'), n = sprouts.length, c = COLORS[n % 6], sea = what(near(x, false), false).land === 'reef';
      const art = kind === 'snow' ? path('M-26 4Q-20 -9 -6 -6Q4 -14 14 -5Q26 -4 27 4Q0 9 -26 4Z', '#fff', 2.4) + (n % 3 ? '' : dot(0, -14, 10, '#fff', 2.6) + dot(0, -30, 7, '#fff', 2.6) + dot(-2, -31, 1.3, '#3a3a5c') + dot(3, -31, 1.3, '#3a3a5c'))
        : sea ? path('M-20 0Q-10 -8 0 -7L4 -1L10 -6Q24 -4 20 3Q0 11 -20 0Z', '#5dbb63', 2.6) + (kind === 'lamp' ? path('M0 0V-12', 'none', 3) + dot(0, -18, 8, '#fff3a0', 2.4) : path('M-10 -4Q-14 -14 -6 -14Q-4 -22 1 -15Q8 -18 8 -8Q2 -2 -10 -4Z', c, 2.4)) // on the sea, water lilies
        : kind === 'lamp' ? path('M0 4V-24', 'none', 4) + dot(0, -30, 9, '#fff3a0', 2.6) : path('M0 4Q-4 -10 0 -24M0 -6Q-10 -8 -12 -16', 'none', 3.4) + times(5, (i) => dot(Math.cos(i * 1.257) * 7, -28 + Math.sin(i * 1.257) * 7, 5.4, c, 2)) + dot(0, -28, 4.4, '#fff3a0', 1.8);
      el.className = 'cards-sprout'; el.style.transform = `translate(${x}px, ${6 + (n % 3) * 8}px)`;
      el.innerHTML = `<svg viewBox="-30 -56 60 60"><g ${lines}>${art}</g></svg>`;
      world.append(el); sprouts.push(el);
      if (!api.calm) el.firstChild.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 520, delay: wait, fill: 'backwards', easing: 'ease-out' });
      if (sprouts.length > 48) sprouts.shift().remove();
    }

    // ---------- The trail: it stays in the sky where she flew ----------
    let now = null;
    const olds = [];
    function trailStart() {
      if (now && now.n < 2) now.g.remove();
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), kind = crew[2] || '';
      const one = (c, wd, more = '') => `<polyline stroke="${c}" stroke-width="${wd}" ${more}/>`;
      g.innerHTML = { sun: one('#3a3a5c', 37, 'stroke-linecap="butt"') + COLORS.map((c) => one(c, 6, 'stroke-linecap="butt"')).join(''), moon: one('#fff7c9', 3, 'stroke-dasharray="2 9"'), saturn: one('#3a3a5c', 13) + one('#ff9ecb', 8), comet: one('#3a3a5c', 21) + one('#9fe9ff', 16) + one('#fff', 6, 'stroke-dasharray="18 12"') }[kind] || one('#3a3a5c55', 12) + one('#fff', 8);
      ink.querySelector('.now').append(g);
      now = { g, kind, lines: [...g.querySelectorAll('polyline')], n: 0, far: 0, beat: 0 };
      olds.push(g); while (olds.length > 9) olds.shift().remove();
    }
    function trail(x, y) {
      if (!now || now.n > 170) { const was = now; trailStart(); if (was) trail(was.x, was.y); }
      if (now.n) { const d = Math.hypot(x - now.x, y - now.y); if (d < 7) return; now.far += d; }
      if (now.kind === 'sun') { // each band keeps its own side of the road, also when it turns
        const a = Math.atan2(y - (now.y ?? y), x - (now.x ?? x - 1)), b = now.turn ?? a; now.turn = b + Math.atan2(Math.sin(a - b), Math.cos(a - b)) * .45;
      }
      now.x = x; now.y = y; now.n++;
      now.lines.forEach((l, i) => { const pt = ink.createSVGPoint(), off = now.kind === 'sun' && i ? (i - 3.5) * 5.2 : 0; pt.x = x - Math.sin(now.turn || 0) * off; pt.y = y + Math.cos(now.turn || 0) * off; l.points.appendItem(pt); });
      const step = { sun: 74, moon: 34, saturn: 86, comet: 52 }[now.kind];
      if (!step || now.far < now.beat * step) return;
      const n = now.beat++, ground = y > SKY / 2;
      if (now.kind === 'moon') { const e = add(now.g, group(`scale(${.7 + (n % 3) * .3})`, P.star), x, y + (n % 2 ? 10 : -10)); grow(e); if (n % 3 === 0) W.note(W.SCALE[(n / 3) % 8], 0, .5, 'sine', .12); if (ground && n % 5 === 2) sprout('lamp', x); }
      if (now.kind === 'saturn') { const e = add(now.g, `<ellipse rx="10" ry="30" fill="none" stroke="#3a3a5c" stroke-width="10"/><ellipse rx="10" ry="30" fill="none" stroke="#94ede1" stroke-width="5"/>`, x, y); e.parentNode.setAttribute('transform', `translate(${x} ${y}) rotate(${me.tilt})`); e.animate([{ transform: 'scale(.2) rotate(0deg)' }, { transform: 'scale(1.5) rotate(180deg)' }, { transform: 'scale(1) rotate(360deg)' }], { duration: api.calm ? 1 : 700, easing: 'ease-out' }); me.boost = 1; W.note(330 + (n % 5) * 80, 0, .25, 'triangle', .13, 660 + (n % 5) * 120); }
      if (now.kind === 'sun' && ground) sprout('flower', x);
      if (now.kind === 'comet') {
        if (ground) sprout('snow', x, 900);
        const e = add(now.g, path('M0 -9V9M-8 -4.500L8 4.500M8 -4.500L-8 4.500', 'none', 3.6) + `<path d="M0 -9V9M-8 -4.500L8 4.500M8 -4.500L-8 4.500" stroke="#fff" stroke-width="2"/>`, x, y);
        const a = e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${n % 2 ? 24 : -24}px, ${ground ? -y : 160}px) rotate(260deg)`, opacity: ground ? 1 : 0 }], { duration: api.calm ? 1 : 1100 + Math.min(900, -y), easing: 'ease-in' }); a.onfinish = () => e.remove();
      }
    }
    const grow = (e) => { if (!api.calm) e.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); };
    const drawRoad = () => road.setAttribute('points', way.length ? [[me.x, me.y], ...way].map((p) => p.join(',')).join(' ') : '');

    // ====================================================================================================================
    //  AN ACT: a small stage with its own clock
    // ====================================================================================================================
    function begin(p, target) {
      const def = PL.all[p.id], seg = [], timers = [], anims = [], gone = [], back = floor(p.sp);
      let t = 0, pose = [nestAt.x - p.x, nestAt.y - back, nestAt.k / 1.28, mod(nestAt.r + 180, 360) - 180, 1], darks = [], finish = null, held = null;
      const own = (list) => anims.push(...list), later = (ms, fn) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
      const frames = (list, ease) => list.map((f) => ({ ...(typeof f === 'string' ? { transform: f } : f), easing: ease || (list.length < 9 ? 'ease-in-out' : 'linear') }));
      const run = (el, list, ms, { d = 0, n = 1, hold, ease, fill } = {}) => { const a = el.animate(frames(list, ease === 'linear' || /^ease-/.test(ease || '') ? 'linear' : ''), { duration: ms, delay: t + d, iterations: n, easing: /^ease-/.test(ease || '') ? ease : 'linear', fill: fill || (hold ? 'forwards' : 'none') }); own([a]); return a; };
      const act = {
        ride(pts, ms) { const to = pts.map(([x, y, k = 1, r = Math.round(pose[3] / 360) * 360, z = 1]) => [x, y, k, r, z]), go = spline([pose, ...to]); seg.push({ a: t, ms, at: (u) => go(.6 * u + .4 * smooth(u)) }); pose = to[to.length - 1]; t += ms; },
        carry(name, pts, sit, ms, { o = sit, ease, jump } = {}) {
          const go = spline(pts.map(([x, y, r = 0]) => [x, y, 1, r, 1])), e = { in: (u) => u * u, out: (u) => u * (2 - u) }[ease] || smooth, from = pose;
          const seat_ = (u) => { const [x, y, , r] = go(e(u)), q = r * Math.PI / 180, a = sit[0] - o[0], b = sit[1] - o[1]; return [o[0] + x + a * Math.cos(q) - b * Math.sin(q), o[1] + y + a * Math.sin(q) + b * Math.cos(q), sit[2] ?? 1, r, 1]; };
          seg.push({ a: t, ms, at: (u) => { const p = seat_(u), b = jump ? 0 : Math.max(0, 1 - u * 6); return b ? p.map((v, i) => (i < 4 ? v + (from[i] - seat_(0)[i]) * b : v)) : p; } });
          act.move(name, Array.from({ length: 41 }, (_, i) => { const [x, y, , r] = go(e(i / 40)); return PL.T(x, y, r); }), ms, { o, ease: 'linear', hold: 1 });
          pose = seat_(1); t += ms;
        },
        move(name, list, ms, opts = {}) { p.art.querySelectorAll('.p-' + name).forEach((el) => { if (opts.o) el.style.transformOrigin = `${opts.o[0]}px ${opts.o[1]}px`; run(el, list, ms, opts); }); },
        put(art, x, y, list, ms, opts = {}) { const el = add(p.art, art, x, y, opts.back); gone.push(el); run(el, list, ms, { ...opts, fill: 'both' }).onfinish = () => { if (!opts.hold) el.remove(); }; },
        tone(f, d = 0, long = .3, kind, loud, to) { later(t + d * 1000, () => W.note(f, 0, long, kind, loud, to)); },
        dark(v, d = 0, until) { darks.push([v, t + d, until && t + until]); },
        flood(ms) { const el = $('flood'); el.style.left = `${p.x}px`; el.style.top = `${back}px`; own([el.animate([{ transform: 'translateY(40px)', visibility: 'visible', easing: 'ease-out' }, { transform: 'translateY(-420px)', visibility: 'visible', offset: .17 }, { transform: 'translateY(-405px)', visibility: 'visible', offset: .5 }, { transform: 'translateY(-420px)', visibility: 'visible', offset: .82, easing: 'ease-in' }, { transform: 'translateY(60px)', visibility: 'visible' }], { duration: ms, delay: t })]); later(t + ms * .1, () => plane.classList.add('wet')); later(t + ms * .9, () => plane.classList.remove('wet')); act.tone(300, 0, .9, 'sine', .14, 110); act.tone(110, ms * .00083, .8, 'sine', .14, 330); },
        shake() { own([$('shaker').animate([0, -5, 6, -5, 4, -2, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? 4 : -3}px` })), { duration: 420, delay: t + 80 })]); },
        tint(colors, ms) { own([$('tint').animate(colors.map((backgroundColor) => ({ backgroundColor })), { duration: ms, delay: t })]); },
        tow(art, ms, behind) { later(t, () => { held?.remove(); held = document.createElement('div'); held.innerHTML = `<svg viewBox="0 0 100 76"><g ${lines}>${art}</g></svg>`; if (behind) plane.prepend(held); else plane.append(held); const mine = held; later(ms, () => mine.remove()); }); },
        under(art, ms) { act.tow(group('translate(50 74)', art), ms); },
        rest(ms) { const p = pose; seg.push({ a: t, ms, at: () => p }); t += ms; },
        arrive(where) { finish = where; },
      };
      if (!api.calm) {
        try { def.act(act); } catch (e) { console.error(p.id, e); }
        darks.forEach(([v, a, b = t]) => { own([dark.animate([{ opacity: 0 }, { opacity: v, offset: Math.min(.4, 600 / (b - a)) }, { opacity: v, offset: Math.max(.6, 1 - 600 / (b - a)) }, { opacity: 0 }], { duration: b - a, delay: a })]); });
        if (album[p.id] === 2) later(Math.max(0, t - 500), () => W.bits(plane, ['✨', '⭐'], 8));
      }
      show = { place: p, t0: performance.now(), ms: t, climb: () => finish, dark: (ms) => !p.sp && darks.some(([v, a, b = t]) => v > .45 && ms > a && ms < b - 500), end() { timers.forEach(clearTimeout); anims.forEach((a) => a.cancel()); gone.forEach((e) => e.remove()); held?.remove(); plane.classList.remove('wet'); plane.style.zIndex = 6; },
        at(ms) { const q = seg.find((x) => ms < x.a + x.ms) || seg[seg.length - 1]; return q ? q.at(clamp((ms - q.a) / q.ms, 0, 1)) : pose; }, finish: () => finish };
      last = { i: p.i, sp: p.sp }; lately = p.id; way = []; aim = null; drawing = false; drawRoad(); now = null; scene.classList.add('acting');
      for (const x of places.values()) x.box.classList.toggle('dim', x !== p);
      tell(p.id); remember();
      if (api.calm) { stopAct(); settle(); }
    }
    let look = null;
    const lookAt = () => (last ? spotX(last.i, last.sp) : me.x + (look ? look.d * (wide ? 60 : 74) : 0));
    const spotRest = () => { // beside a place, or in the open air: never under a button nor out of the screen
      const p = last && [...places.values()].find((x) => x.i === last.i && x.sp === last.sp), b = floor(up());
      if (home) return [homeX, homeY()];
      if (!p || Math.abs(p.x - me.x) > 200) { // in the open sky, with the next place (or its shape in the mist) in sight at one side
        const at = near(me.x), q = [at - 2, at - 1, at, at + 1, at + 2].filter((i) => what(i).id !== 'grove').flatMap((i) => [1, -1].map((d) => ({ i, d, x: spotX(i) - d * 170 }))).sort((m, n) => Math.abs(m.x - me.x) - (m.d === me.dir) * 70 - Math.abs(n.x - me.x) + (n.d === me.dir) * 70)[0];
        look = q; return [q.x, clamp(me.y, b + Math.max(-236, top() + (crew[1] === 'balloon' ? 66 : 42) * K), b - 120)];
      }
      const own = PL.all[p.id].rest; return own ? [p.x + own[0], b + own[1]] : wide ? [p.x - 178, b - 140] : [p.x, b + Math.max(-236, top() + (fact.hidden ? 0 : fact.offsetHeight + 6) / s + (crew[1] === 'balloon' ? 66 : 40) * K)];
    };
    function stopAct() {
      if (!show) return;
      const go = show.finish(), p = show.place;
      show.end(); show = null; scene.classList.remove('acting');
      for (const x of places.values()) x.box.classList.remove('dim');
      Object.assign(me, { x: nestAt.x, y: nestAt.y, tilt: 0, amp: 0, dist: 0 });
      nestAt.r = mod(nestAt.r + 180, 360) - 180;
      return go && { go, p };
    }
    function settle() { // with no movement at all everything is already in its place
      const [x, y] = spotRest();
      Object.assign(me, { x, y, tilt: 0 }); Object.assign(nestAt, { x, y, k: K, r: 0 });
      cam.x = lookAt(); paint();
    }

    // ---------- One short true thing from her card, said aloud ----------
    const SECOND = ['w02', 'w03', 'w05', 'w07', 'w09', 'w10', 'w12', 'd02', 'd03', 'd04', 'd05', 'd06', 'i04', 'i06', 's02', 's05', 's06', 's08', 's09', 's12'];
    let hush = 0;
    function tell(id) {
      const card = PL.card(id), all = M.t(card.fact).match(/.*?[.!?](?=\s|$)/g).map((x) => x.trim()), text = all[SECOND.includes(id) && all[1] ? 1 : 0], name = M.t(card.name);
      const b = document.createElement('b'); b.textContent = name + '.';
      if (text.toLowerCase().includes(name.toLowerCase())) fact.textContent = text; else fact.replaceChildren(b, ' ' + text);
      fact.hidden = false; say();
    }
    function say() { M.speak(M.spoken(fact.textContent), M.lang); clearTimeout(hush); hush = api.after(11000, () => { fact.hidden = true; }); }
    function quiet() { if (!fact.hidden) { fact.hidden = true; M.hush(); } }

    // ====================================================================================================================
    //  FLYING
    // ====================================================================================================================
    const point = (e) => { const b = fly.getBoundingClientRect(), k = w / b.width; return [clamp((e.clientX - b.left) * k, 0, w), clamp((e.clientY - b.top) * k, 0, h)]; };
    const toWorld = ([x, y]) => [cam.x + (x - w / 2) / s, cam.y + (y - h) / s + FLOOR];
    let trip = [];
    function takeOff() {
      if (home) { home = false; lower(); scene.classList.add('out'); $('home').hidden = $('repeat').hidden = false; for (const id of crew) if (id) W.note(300, 0, .3, 'sine', .08, 600); }
      pointTheWay(false); idle = 0;
      if (!now) { trailStart(); me.dist = 0; }
      const e = crew[1]; W.note({ wheel: 133, balloon: 240, plane: 430, rocket: 116 }[e] || 330, 0, .56, 'sine', .1, { wheel: 88, balloon: 450, plane: 260, rocket: 930 }[e] || 523);
      wakeUp();
    }
    let drifting = false;
    // The road grows with every move of the finger, and also when the finger is still and the world goes on under it
    function extend() {
      if (!finger || !drawing) return;
      const q = toWorld(finger), end = way[way.length - 1] || [me.x, me.y];
      q[1] = clamp(q[1], SKY + top() + 50, -26);
      if (Math.hypot(q[0] - end[0], q[1] - end[1]) > 9) { way.push(q); trip.push(q); }
    }
    function step(dt) {
      const sp = up(), flying = way.length > 0;
      extend();
      if (api.calm && drawing) { drawRoad(); return true; } // no flight while she draws: the nest will be at the end of the road
      if (show) {
        const ms = performance.now() - show.t0, [x, y, k, r, z] = show.at(ms), b = floor(show.place.sp);
        const roof = show.climb() ? -1e4 : top() + (fact.offsetHeight + 8) / s + k * 52; // never behind what she reads
        Object.assign(nestAt, { x: show.place.x + x, y: b + Math.max(roof, y - k * 9), k: k * 1.28, r }); // her face is what matters: bigger than its seat
        plane.style.zIndex = z ? 6 : 3;
        camera(show.place.x + clamp(x * .4, -60, 60), show.climb() && y < -260 ? Math.max(SKY, b + y + 230) : b, dt, 4);
        if (ms >= show.ms) { const more = stopAct(); if (seat?.used) { drawing = true; trailStart(); return true; } if (more) { cam.y = SKY; me.y = clamp(me.y, SKY + top() + 60, SKY - 120); bind(true, nextIn(true)); last = null; const i = near(me.x + 150, true); if (won(what(i, true).id)) go(i); else drift(); } }
        return true;
      }
      const e = ENGINE[crew[1] || 'none'], fun = PILOT[crew[0]];
      let left = 0;
      if (flying) {
        for (let i = 0, a = [me.x, me.y]; i < way.length; a = way[i++]) left += Math.hypot(way[i][0] - a[0], way[i][1] - a[1]);
        const dx = way[0][0] - me.x, dy = way[0][1] - me.y, d0 = Math.hypot(dx, dy) || 1;
        me.slope = (me.slope || 0) + (dy / d0 - (me.slope || 0)) * Math.min(1, dt * 7);
        me.run = Math.min(1, (me.run || 0) + dt * 1.6);
        me.boost = Math.max(0, me.boost - dt * 1.8);
        let go_ = e.speed * (e.go ? e.go(me.slope) : 1) * (1 + Math.min(1.6, left / 900)) * (1 + me.boost * .8) + (e.burst || 0) * me.run * me.run;
        go_ *= Math.min(1, .25 + left / 90) * (aim ? Math.max(1, left / (go_ * 2.2)) : 1);
        let d = go_ * dt; me.dist += d;
        while (d > 0 && way.length) { const [ax, ay] = way[0], n = Math.hypot(ax - me.x, ay - me.y); if (n <= d) { me.x = ax; me.y = ay; d -= n; way.shift(); } else { me.x += (ax - me.x) / n * d; me.y += (ay - me.y) / n * d; d = 0; } }
        if (Math.abs(dx) > 2) me.dir = dx > 0 ? 1 : -1;
        const tilt = clamp(Math.atan2(dy, Math.abs(dx)) * 57.3, -62, 62) * me.dir; me.tilt += (tilt - me.tilt) * Math.min(1, dt * 9);
        if (!parading) drawRoad(); else if (!way.length) paraded();
      } else { me.run = 0; me.tilt += (0 - me.tilt) * Math.min(1, dt * 5); }
      me.amp += ((flying ? Math.min(1, left / 70) : 0) - me.amp) * Math.min(1, dt * 6);
      me.kick = (me.kick || 0) * Math.max(0, 1 - dt * 3); me.push = (me.push || 0) + ((me.kick || 0) - (me.push || 0)) * Math.min(1, dt * 8);
      if (!flying && !drawing) { const [x, y] = spotRest(), q = Math.min(1, dt * 3), far = Math.hypot(x - me.x, y - me.y), k = far > 1 ? Math.min(q, 190 * dt / far) : 1; me.x += (x - me.x) * k; me.y += (y - me.y) * k; drifting = far > 1; } else drifting = false;
      const [ox, oy, or, ok] = fun ? fun(me.dist) : [0, 0, 0, 1], a = me.amp;
      const x = me.x + ox * a * me.dir, y = me.y + oy * a + me.push - (e.lift || 0) * a, soft = Math.min(1, dt * 16);
      nestAt.x += (x - nestAt.x) * soft; nestAt.y += (Math.max(y, SKY + top() + 40 * K) - nestAt.y) * soft; nestAt.k += (K * (1 + (ok - 1) * a) - nestAt.k) * soft;
      const turn = me.tilt * (e.lean ?? .5) + or * a * me.dir; nestAt.r += (((turn - nestAt.r + 540) % 360) - 180) * soft;
      plane.querySelector('.cards-side').style.transform = me.dir < 0 && flying ? 'scaleX(-1)' : '';
      plane.querySelectorAll('.roll').forEach((g) => g.setAttribute('transform', `rotate(${me.dist * 2.2})`));
      if (flying) {
        trail(nestAt.x - me.dir * 34 * a, nestAt.y + 6);
        if (crew[0] === 'rex' && Math.floor((me.dist + 200) / 330) !== me.roar) { const first = me.roar == null; me.roar = Math.floor((me.dist + 200) / 330); if (!first || me.dist > 60) roar(); }
        if (!home) for (const p of places.values()) {
          for (const q of p.things) if (!q.done && Math.hypot(q.x - nestAt.x, q.y - nestAt.y) < q.r) { q.done = true; if (!api.calm) q.hit(q.el); }
          if (!p.mine && !p.asked && p.sp === sp && Math.abs(p.x - nestAt.x) < 60) { p.asked = true; W.note(260, 0, .5, 'sine', .1, 380); if (!api.calm) { const ask = p.box.querySelector('.p-ask'); ask.style.transformOrigin = '0 -90px'; ask.animate([{ opacity: 0, transform: 'scale(.2, .2)' }, { opacity: 1, transform: 'scale(1.1)' }, { opacity: 1, transform: 'scaleX(-1)' }, { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px)' }], { duration: 1900 }); } }
        }
        if (last && (last.sp !== sp || Math.abs(spotX(last.i, last.sp) - me.x) > 250)) last = null;
        if (last === null && fact.hidden === false) quiet();
        const i = near(nestAt.x, sp), p = places.get((sp ? 's' : 'g') + i), settled = sp ? cam.y < SKY + 160 : cam.y > -160;
        if (!home && p && p.mine && settled && Math.abs(p.x - nestAt.x) < 70 && (!last || last.i !== i) && (!aim || aim === p.id)) { begin(p); return true; }
      }
      // the camera: a little ahead of the nest, and up with it
      const ahead = drawing && finger ? clamp((finger[0] / w - .5) * 150, -75, 75) : 0;
      let cy = cam.y;
      if (home) cy = 0; else if (flying) { const high = cam.y - nestAt.y, vh = h / s; if (high > vh * .68) cy = nestAt.y + vh * .68; else if (high < vh * .2) cy = nestAt.y + vh * .2; } else cy = up() ? SKY : 0;
      const was = up();
      camera(home ? homeX : flying || drawing ? me.x + ahead : lookAt(), clamp(cy, SKY, 0), dt, flying ? 5 : 3);
      if (was !== up()) { const id = aim && (aim[0] === 's') === up() ? aim : nextIn(up()); bind(up(), id); last = null; if (aim && aim[0] === 's' === up()) { const i = list(up()).findIndex((q) => q.id === aim); way = [[spotX(i) - 60, floor(up()) - 200], [spotX(i), floor(up()) - 190]]; } }
      if (!flying && !drawing && !home) { idle++; if (idle === 420) pointTheWay(true); if (!last && look && (idle === 70 || idle === 260)) call(places.get((up() ? 's' : 'g') + look.i)); }
      const still = Math.abs(nestAt.x - x) + Math.abs(nestAt.y - y) + Math.abs(nestAt.r - turn) + Math.abs(me.tilt) < .4 && !drifting && Math.abs(cam.y - clamp(cy, SKY, 0)) < .5;
      return flying || drawing || !still || (!home && idle < 420);
    }
    function camera(x, y, dt, q) { const f = 1 - Math.exp(-dt * q); cam.x += (x - cam.x) * f; cam.y += (y - cam.y) * f; const half = w / s / 2 - 44; if (!show) cam.x = clamp(cam.x, nestAt.x - half, nestAt.x + half); }
    // The place ahead says "here I am", so that she sees there is something to do
    function call(p) {
      if (!p || api.calm) return;
      p.box.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 760, easing: 'ease-in-out' }); W.note(660, 0, .2, 'sine', .07, 880);
      for (let i = 0; i < 4; i++) { const e = add(p.box, P.star, -78 + i * 46, -150 - (i % 2) * 46); e.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.5)' }, { opacity: 0, transform: 'translateY(-26px) scale(.6)' }], { duration: 900, delay: i * 130, fill: 'both' }).onfinish = () => e.remove(); }
    }
    // A new friend is aboard: a turn around the tree, and everybody sees what the nest does now
    let parading = false;
    const lower = () => { if (parading) { parading = false; world.append(plane); } };
    function parade() {
      if (dead || !home || way.length || api.calm) return;
      if (stage.parentElement.querySelector('.c-moment') || document.querySelector('#arrival:not([hidden])')) { api.after(700, parade); return; } // first the corner's own party
      parading = true; lift.append(plane); paint(); pointTheWay(false); now = null; trailStart(); me.dist = 0; me.run = 0;
      const x = homeX, y = homeY(), room = Math.min(-60 - y, wide ? 90 : 120), rx = wide ? 150 : 78, turn = Array.from({ length: 16 }, (_, i) => { const a = (i + 1) / 16 * 2 * Math.PI; return [x + Math.sin(a) * rx, y + (1 - Math.cos(a)) / 2 * room]; });
      way = ['plane', 'rocket'].includes(crew[1]) ? [...turn, ...turn] : turn;
      wakeUp();
    }
    function paraded() {
      lower();
      const was = olds.pop(); now = null; if (was) was.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900 }).onfinish = () => was.remove();
      prizes.forEach((p, i) => { if (api.levels[p.id] && !crew.includes(p.id)) seats[p.id].animate([{ transform: 'none' }, { transform: 'translateY(-13px) rotate(-5deg)' }, { transform: 'none' }, { transform: 'translateY(-6px) rotate(4deg)' }, { transform: 'none' }], { duration: 640, delay: (i % 5) * 60, easing: 'ease-in-out' }); });
      [523, 659, 784].forEach((f, i) => W.note(f, i * .09, .22)); pointTheWay();
    }
    function roar() {
      W.note(143, 0, .75, 'sawtooth', .09, 48); W.note(90, .05, .7, 'square', .05, 40);
      for (let i = 0; i < 2; i++) { const d = document.createElement('div'); d.innerHTML = `<svg viewBox="0 0 100 76"><circle cx="50" cy="38" r="40" fill="none" stroke="#fff" stroke-width="6"/></svg>`; plane.append(d); d.animate([{ transform: 'scale(.4)', opacity: .9 }, { transform: 'scale(3.4)', opacity: 0 }], { duration: 800, delay: i * 170, fill: 'both' }).onfinish = () => d.remove(); }
      for (const p of places.values()) { p.box.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 0' }], { duration: 700, delay: 120 }); p.things.forEach((q) => { if (!q.done) q.el.animate([{ transform: 'none' }, { transform: `translate(${Math.sign(q.x - nestAt.x) * 90}px, -50px)` }, { transform: 'none' }], { duration: 1500, easing: 'ease-out' }); }); }
    }
    function tick(t) {
      frame = 0;
      if (dead) return;
      const dt = Math.min(.05, (t - clock) / 1000 || .016); clock = t;
      const more = step(dt);
      plane.classList.toggle('going', way.length > 0 || !!show);
      const night = !show && !up() && (way.length || drawing) && crew[2] === 'moon' ? .5 : 0; me.night = (me.night || 0) + (night - (me.night || 0)) * Math.min(1, dt * 3); dark.style.opacity = me.night < .01 ? 0 : me.night;
      const gl = show ? (show.dark(performance.now() - show.t0) ? 1 : 0) : night ? .9 : 0; me.gloom = (me.gloom || 0) + (gl - (me.gloom || 0)) * Math.min(1, dt * 4); if (me.gloom < .02) me.gloom = 0;
      paint();
      if (more || me.night > .01 || me.gloom) wakeUp();
      else { drift(); }
    }
    function wakeUp() { if (!frame && !dead) { clock = performance.now(); frame = requestAnimationFrame(tick); } }
    function drift() { if (!home) remember(); }
    function go(i, sp = up()) { // straight to a place, in a nice curve
      const x = spotX(i, sp), b = floor(sp); aim = what(i, sp).id; last = null;
      way = [[(me.x * 2 + x) / 3, Math.max(b + top() + 70, Math.min(me.y, b - 170) - 40)], [(me.x + x * 2) / 3, b - 210], [x, b - 190]];
      if (Math.abs(me.x - x) < 80) way = [[me.x - 60, b - 230], [x - 90, b - 170], [x, b - 190]];
      trip = way.slice(); drawRoad(); takeOff();
    }
    // A tap on the nest: to the next place of her tour, wherever it is
    function onward(first) {
      if (!ready) return;
      const t = tour(), id = first || t[mod(t.indexOf(lately) + 1, t.length)];
      if (!id) { way = [[me.x + 120, me.y - 60], [me.x + 260, floor(up()) - 200], [me.x + GAP, floor(up()) - 170]]; trip = way.slice(); takeOff(); if (api.calm) { me.x += GAP; way = []; last = null; settle(); } return; }
      const sp = id[0] === 's';
      if (show) stopAct();
      last = null; quiet();
      if (api.calm) { home = false; scene.classList.add('out'); $('home').hidden = $('repeat').hidden = false; pointTheWay(false); if (sp !== up()) cam.y = floor(sp); }
      if (api.calm || sp !== up()) { if (api.calm) { bind(sp, id); cam.x = me.x = spotX(list(sp).findIndex((q) => q.id === id), sp); me.y = floor(sp) - 236; nestAt.x = me.x; nestAt.y = me.y; paint(); begin(places.get((sp ? 's' : 'g') + near(me.x, sp))); return; }
        aim = id; way = sp ? [[me.x + 40, -300], [me.x + 60, -520], [me.x + 40, -760], [me.x + 90, SKY - 190]] : [[me.x + 40, SKY - 40], [me.x + 60, -420], [me.x + 90, -200]]; trip = []; takeOff(); return; }
      const l = list(sp), n = l.length, want = l.findIndex((q) => q.id === id), here = near(me.x, sp); let i = here + mod(want - here, n); if (spotX(i, sp) < me.x + 40 && i === here && !home) i += n;
      if (home && i - here > 1) { plant(id); i = near(me.x, sp) + 1; } else if (i - here > 4) { bind(sp, id); i = near(me.x + 150, sp); }
      go(i, sp);
    }
    // The same drawing again, from where she is now: another crew makes another flight of it
    function replay() {
      const from = trip; if (show) stopAct(); quiet();
      if (from.length < 2 || api.calm) { onward(); return; }
      const [ax, ay] = from[0]; aim = null; way = from.map(([x, y]) => [x - ax + me.x, clamp(y - ay + me.y, floor(up()) + top() + 40, floor(up()) - 30)]); trip = way.slice(); drawRoad(); takeOff();
    }
    function goHome() {
      stopAct(); quiet(); way = []; drawRoad(); drawing = false; finger = null; aim = null; last = null; now = null;
      home = true; idle = 0; lower(); if (ready) plant(nextIn(false));
      me.gloom = me.night = 0; dark.style.opacity = 0; me.y = homeY(); Object.assign(nestAt, { x: me.x, y: me.y, k: K, r: 0 }); me.tilt = me.amp = 0; plane.querySelector('.cards-side').style.transform = '';
      scene.classList.remove('out'); $('home').hidden = true; $('repeat').hidden = true;
      if (!api.calm) { for (const el of [wood, roost]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); plane.classList.remove('going'); }
      paint(); pointTheWay(true);
    }
    function remember() { const id = lately; if (id) api.set('stop', { id }); }

    // A finger that draws a road, until she draws one
    let learnt = false;
    function pointTheWay(on = home && !learnt) {
      if (!on || learnt > 1) { cue.innerHTML = ''; return; }
      const [x, y] = [w / 2 + (nestAt.x - cam.x) * s, h - FLOOR * s + (nestAt.y - cam.y) * s], d = home ? `M${x + 30} ${y}C${x + w * .1} ${y - h * .12} ${x + w * .16} ${y + h * .15} ${x + w * .27} ${y + h * .02}` : `M${x + 34} ${y}C${x + w * .14} ${y - h * .08} ${x + w * .2} ${y + h * .16} ${x + w * .36} ${y + h * .06}`;
      cue.innerHTML = `<svg><path d="${d}"/></svg><i aria-hidden="true" style="offset-path:path('${d}');offset-distance:100%">👆</i>`;
    }

    fly.addEventListener('pointerdown', (e) => {
      if (finger || e.button !== 0 || !ready) return;
      if (show && performance.now() - show.t0 < 700) return; // the same finger that has just brought her here
      fly.setPointerCapture(e.pointerId); seat = { id: e.pointerId, from: point(e) }; finger = point(e);
    });
    fly.addEventListener('pointermove', (e) => {
      if (!seat || seat.id !== e.pointerId) return;
      finger = point(e);
      if (!drawing && !seat.used && Math.hypot(finger[0] - seat.from[0], finger[1] - seat.from[1]) > 12) {
        seat.used = true; learnt++; if (show) stopAct(); aim = null; way = []; trip = []; drawing = true; $('repeat').hidden = false;
        takeOff();
      }
      extend();
    });
    function release(e) {
      if (!seat || seat.id !== e.pointerId) return;
      const at = finger, used = seat.used; seat = finger = null;
      if (used) { drawing = false; if (api.calm && way.length) landNow_(); return; }
      if (e.type === 'lostpointercapture' || e.type === 'pointercancel') return;
      learnt++;
      const q = toWorld(at), i = near(q[0]);
      if (Math.hypot(q[0] - nestAt.x, q[1] - nestAt.y) < 62 * (show ? .01 : 1)) { onward(); return; }
      if (!home && Math.abs(q[0] - spotX(i)) < 130 && won(what(i).id)) { if (show) stopAct(); quiet(); $('repeat').hidden = false; if (api.calm) { onward(what(i).id); return; } go(i); return; }
      if (show) return;
      if (!home && !up() && Math.abs(q[0] - homeX) < 80 && q[1] > -330) { goHome(); return; } // the tree itself
      way = [[(me.x + q[0]) / 2, Math.min(me.y, q[1]) - 24], q]; trip = way.slice(); aim = null; $('repeat').hidden = false; takeOff(); if (api.calm) landNow_();
    }
    // With "reduce motion" the road is drawn and the nest is simply at its end
    function landNow_() {
      trailStart(); for (const [x, y] of way) { trail(x, y); me.x = x; me.y = y; }
      way = []; drawRoad(); now = null; home = false; $('home').hidden = $('repeat').hidden = false; scene.classList.add('out');
      cam.x = me.x; const i = near(me.x); paint(); const p = places.get((up() ? 's' : 'g') + i);
      if (p && p.mine && Math.abs(p.x - me.x) < 90) begin(p); else { last = null; quiet(); settle(); }
    }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => fly.addEventListener(k, release));
    fly.addEventListener('keydown', (e) => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); onward(); } });
    $('repeat').onclick = replay; $('home').onclick = goHome; fact.onclick = say;

    // ---------- The friends: a tap or a drag, and they jump aboard; a tap on the empty place and they come back ----------
    const seats = {};
    function assemble() {
      $('nest').innerHTML = vehicle(crew, level);
      for (const p of prizes) { const on = crew.includes(p.id), el = seats[p.id]; el.classList.toggle('aboard', on); el.setAttribute('aria-pressed', on); if (on) el.dataset.moved = '1'; else delete el.dataset.moved; }
    }
    function board(p, quick) {
      const el = seats[p.id], off_ = crew[p.suit] === p.id && !quick, before = crew[p.suit];
      crew[p.suit] = off_ ? 0 : p.id; api.set('crew', crew);
      const pop = () => { if (dead) return; assemble(); if (off_ || api.calm) return; plane.querySelector('.cards-nest').animate([{ transform: 'none' }, { transform: 'translateY(12px) scale(1.1, .86)' }, { transform: 'translateY(-14px) scale(.95, 1.1)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); W.bits(plane, [{ sun: '🌈', moon: '⭐', comet: '❄️', saturn: '🪐', rocket: '🔥', wheel: '💨', plane: '💨', balloon: '☁️' }[p.id] || '♥'], 5); };
      W.note(off_ ? 500 : 330, 0, .3, 'sine', .16, off_ ? 260 : 760);
      if (p.suit === 3 && !off_ && ready) toLand(p.id, before !== p.id);
      if (api.calm) { pop(); return; }
      if (off_) { pop(); M.fly(plane, el, { html: `<div style="width:60px">${p.draw(level(p.id))}</div>`, ms: 380, lift: 40 }); return; }
      const pic = el.querySelector('.w-pic'); if (pic) pic.style.visibility = 'hidden';
      M.fly(el, plane, { html: `<div style="width:64px">${p.draw(level(p.id))}</div>`, ms: 430, lift: 56 }).then(() => { if (pic) pic.style.visibility = ''; pop(); });
    }
    // A friend of the lands is where she goes: its own land comes under the grove
    function toLand(id, moved) {
      const l = ring.filter((x) => x.land === id && x.id !== 'grove'), first = l.find((x) => won(x.id) && packs[id].includes(x.id)) || l.find((x) => won(x.id)) || l[0];
      plant(first.id); me.y = homeY(); Object.assign(nestAt, { x: me.x, y: me.y });
      while (sprouts.length) sprouts.pop().remove();
      land(id); paint(); if (moved) lately = tour()[mod(tour().indexOf(first.id) - 1, tour().length)] || null;
    }
    for (const p of prizes) {
      const el = (seats[p.id] = api.prize(p.id)), mine = () => api.levels[p.id] && !el.classList.contains('w-away');
      let hold = null;
      el.addEventListener('pointerdown', (e) => { if (mine() && !el.classList.contains('aboard')) { hold = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); } });
      el.addEventListener('pointermove', (e) => { if (!hold) return; const dx = e.clientX - hold[0], dy = e.clientY - hold[1]; if (!el.dataset.moved && Math.hypot(dx, dy) < 9) return; el.dataset.moved = '1'; el.classList.add('held'); el.style.transform = `translate(${dx}px, ${dy}px)`; });
      const drop = (e) => {
        if (!hold) return; hold = null;
        if (!el.dataset.moved) return;
        const a = el.getBoundingClientRect(), b = plane.getBoundingClientRect(), on = e.type === 'pointerup' && Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2) < b.width * .75;
        if (on) board(p); else if (!api.calm) el.animate([{ transform: el.style.transform }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
        el.classList.remove('held'); el.style.transform = ''; el._dragged = true; setTimeout(() => { el._dragged = false; if (!el.classList.contains('aboard')) delete el.dataset.moved; }, 0);
      };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => el.addEventListener(k, drop));
      el.addEventListener('click', (e) => { if (!mine() || el._dragged) return; api.used(e); board(p); });
      roost.append(el);
    }

    assemble(); fit();
    land(crew[3] || 'serra');
    const resize = new ResizeObserver(fit), visitors = new MutationObserver(fit);
    resize.observe(stage); visitors.observe(stage, { childList: true });
    Promise.all([...['wonders', 'dinos', 'inventions', 'space'].map((f) => load(`games/cards/${f}-data.js`)), load('world/corners/cards-places.js')]).then(() => {
      if (dead) return;
      PL = W.def('cards').places; PL.all = PL.build(); P = PL.P;
      chart(); ready = true;
      const was = api.get('stop', null)?.id;
      if (was && won(was) && was[0] !== 's') { lately = was; plant(nextIn(false)); Object.assign(nestAt, { x: me.x }); } else toLand(crew[3] || 'serra', true);
      landNow = ''; paint(); fly.dataset.ready = 'yes';
      if (demo && PL.all[demo]) onward(demo);
    }).catch(console.error);
    return {
      arrive(id) {
        readAlbum(); if (!home) goHome(); if (parading) { way = []; paraded(); }
        api.paint(seats[id]);
        const p = W.prize('cards', id);
        if (ready) { chart(); plant(before); Object.assign(nestAt, { x: me.x }); paint(); }
        if (crew[p.suit] !== id) { crew[p.suit] = 0; assemble(); } else { seats[id].classList.remove('aboard'); delete seats[id].dataset.moved; }
        api.after(api.calm ? 0 : 1700, () => { if (home && (!crew[p.suit] || crew[p.suit] === id)) { board(p, true); api.after(1100, parade); } else assemble(); }); // it climbs aboard and the nest shows what it does
        return seats[id];
      },
      destroy() { dead = true; cancelAnimationFrame(frame); clearTimeout(hush); if (show) show.end(); resize.disconnect(); visitors.disconnect(); M.hush(); },
    };
  });
})();
