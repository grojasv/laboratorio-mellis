// The scene of shop: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in shop.js.
// She stands behind the counter. A customer comes and says "surprise me": every machine she has won does its own silly thing to
// them and leaves something on them, one on top of another, as many as she likes. She says what each thing costs, rings it up on
// the till, and they walk off through the market with everything on. Guardiola keeps the money for a party. Nothing is right or
// wrong here. 🧺 = what she has sold in the game (mellis.shop.items): those things can be given to a customer too.
// All the machines on the same customer = a photo of them for the stall, which stays (saved as what they wear, not as a picture).
// Whatever is piled up, the face is free: nothing that stays on a customer goes inside FACE (x 24…76, y 36…78 of the body).
(function () {
  const M = window.Mellis, W = M.world, N = W.note;
  const L = (ca, es, en) => ({ ca, es, en });
  const { ink, svg, p, c, puffs, prizes } = W.def('shop').own;
  const T = {
    ask: [L('Sorprèn-me!', '¡Sorpréndeme!', 'Surprise me!'), L('Vull una mica de tot!', '¡Quiero un poco de todo!', 'I want a bit of everything!'), L('Avui vull fer riure!', '¡Hoy quiero hacer reír!', 'Today I want to be funny!')],
    dear: L('Que car! M\'encanta!', '¡Qué caro! ¡Me encanta!', 'So expensive! I love it!'),
    cheap: L('Que barat!', '¡Qué barato!', 'So cheap!'),
    party: L('Festa al mercat!', '¡Fiesta en el mercado!', 'Party at the market!'),
    basket: L('Tot el que heu venut', 'Todo lo que habéis vendido', 'Everything you\'ve sold'),
    sell: L('Jugau i veneu: tot el que veneu apareixerà aquí!', '¡Jugad y vended: todo lo que vendáis aparecerá aquí!', 'Play and sell: everything you sell shows up here!'),
    all: L('Ho duu tot! Foto!', '¡Lo lleva todo! ¡Foto!', 'Wearing everything! Photo!'),
    photos: L('Les fotos dels clients', 'Las fotos de los clientes', 'Photos of the customers'),
    pose: L('Provau totes les màquines amb un client i li farem una foto!', '¡Probad todas las máquinas con un cliente y le haremos una foto!', "Try every machine on one customer and we'll take a photo!"),
    price: L('El preu', 'El precio', 'The price'), till: L('La caixa', 'La caja', 'The till'), drum: L('El tambor', 'El tambor', 'The drum'),
  };
  const PRICES = [1, 2, 5, 10, 20];

  // ---------- What stays on a customer. Places in hundredths of the body: [x, y, size]; `head` goes on top of what is already there ----------
  const STAY = {
    gum: { at: [9, 42, 36], art: svg(p('M50 38Q60 22 66 38Q84 30 78 48Q96 56 78 64Q82 82 64 74Q52 92 42 75Q22 84 26 66Q6 60 24 50Q16 32 36 38Q42 24 50 38Z', '#ff9ecb') + c(40, 56, 4, ink, 'none') + c(62, 56, 4, ink, 'none') + p('M42 48Q50 40 60 48', 'none', 'stroke="#fff"')) },
    parrot: { head: 13, at: [54, 3, 38], art: svg(p('M46 96Q20 70 34 34Q44 12 66 4Q80 34 68 66Q60 88 46 96Z', '#ff5f6d') + p('M46 96Q50 60 62 20M50 70L34 60M56 50L40 40M53 66L68 58', 'none')) },
    trolley: { at: [50, 4, 80], cls: 'shop-dizzy', art: svg(['#ffcc51', '#73bdff', '#ff7899'].map((f, i) => { const x = [14, 50, 86][i], y = [44, 28, 44][i]; return p(`M${x} ${y - 11}l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z`, f, 'stroke-width="3"'); }).join('')) },
    popcorn: { head: 21, at: [50, 4, 56], art: svg(puffs([[18, 78], [36, 72], [54, 76], [74, 72], [86, 82], [28, 58], [48, 54], [68, 56], [50, 38]], 12)) },
    icecream: { head: 34, at: [50, -2, 50], art: svg(p('M36 70L54 -4L74 70Z', '#f0b15c') + p('M44 40L68 56M58 24L40 62M50 12L62 26', 'none', 'stroke-width="2.5"') + p('M16 78Q12 58 34 62Q50 48 70 62Q92 58 88 78Q86 88 78 84Q74 98 64 86Q52 96 44 86Q34 98 28 86Q18 90 16 78Z', '#ff9ecb') + c(40, 72, 2.4, '#73bdff', 'none') + c(62, 74, 2.4, '#ffcc51', 'none')) },
    // the paper goes round the forehead and the belly, torn where the face is
    robot: { at: [50, 50, 100], art: svg(p('M15 37L85 24V12L19 25Z', '#fffdf4') + p('M10 60L22 57L19 63L23 67L20 73L12 74Z', '#fffdf4') + p('M90 56L79 58L82 64L78 69L81 74L90 71Z', '#fffdf4') + p('M20 88L82 80V93L24 101Z', '#fffdf4') + p('M80 82L104 92L99 101L82 93', '#fffdf4') + p('M26 30L42 27M50 25H51M58 23L74 20M30 93L48 90M56 89L72 86', 'none', 'stroke="#8a93b8" stroke-width="3"')) },
    scanner: { at: [27, 26, 29], art: `<svg viewBox="0 0 100 100"><g transform="rotate(-14 50 50)"><rect x="4" y="22" width="92" height="56" rx="8" fill="#fffdf4" stroke="${ink}" stroke-width="7"/><path d="M18 34V66M30 34V66M42 34V66M56 34V66M66 34V66M82 34V66" stroke="${ink}" stroke-width="6"/><path d="M24 34V66M50 34V66M74 34V66" stroke="${ink}" stroke-width="2.5"/></g></svg>` },
    balloons: { at: [96, 14, 62], cls: 'shop-bob', art: svg(p('M50 62Q40 78 24 98') + p('M50 62L42 70H58Z', '#aa8bff') + c(50, 32, 30, '#aa8bff') + p('M32 26Q35 15 45 12', 'none', 'stroke="#fff"')) },
  };

  // What she gives them from the basket: each thing where it is used, beside the face. Not here: in the hand (HAND)
  const HAND = [[83, 82, 40]], WORN = {
    '🧢': [[52, 4, 60]], '👑': [[50, 4, 46]], '🎩': [[50, -3, 62]], '⚽': [[50, -6, 40]], '🕶️': [[50, 22, 62]], '🎧': [[50, 39, 148]], '🧦': [[18, 11, 36], [84, 11, 36]],
    '👟': [[31, 93, 36], [69, 93, 36]], '🛼': [[31, 94, 38], [69, 94, 38]], '🛴': [[89, 74, 62]], '🛹': [[50, 91, 88]], '🎈': [[88, 28, 56]], '🪁': [[88, 14, 56]], '☂️': [[94, 20, 84]],
    '🌻': [[90, 70, 52]], '🎸': [[86, 80, 54]], '✏️': [[88, 74, 38]], '🎨': [[86, 82, 40]], '🪀': [[84, 84, 34]],
  };
  // How tall each hat is: the next one goes on top
  const HATS = { '🧢': 24, '👑': 24, '🎩': 34, '⚽': 28 }, tall = (k) => (STAY[k] && STAY[k].head) || HATS[k] || 0;
  const SHAPES = ['', 'scale(1.42, .8)', 'scale(.74, 1.24)'], HUES = [0, 75, 160, 255];
  const hueOf = (n) => (n ? `hue-rotate(${HUES[n]}deg) saturate(1.25)` : '');
  const COPIES = [[-6, 82, 48], [106, 82, 48], [14, 98, 38], [87, 98, 38]];

  // The drum of the pipers, in the street: her prizes go and play it too
  const DRUM = svg(p('M14 40V80Q50 100 86 80V40', '#ff7899') + p('M14 46L32 88L50 52L68 88L86 46', 'none', 'stroke="#fff8e6" stroke-width="4"') + `<ellipse cx="50" cy="38" rx="37" ry="15" fill="#fff8e6" stroke="${ink}" stroke-width="4"/>` + p('M30 34L4 12M70 34L94 10', 'none', 'stroke-width="5"') + c(31, 35, 5, '#f0b15c') + c(69, 35, 5, '#f0b15c'));

  // ---------- The square behind: mountains, houses of golden stone, the church and the palm tree ----------
  const house = (x, w, h, wall, roof, n) => `<path d="M${x} 150V${150 - h}h${w}V150z" fill="${wall}"/><path d="M${x - 5} ${151 - h}l${w / 2 + 5} -20l${w / 2 + 5} 20z" fill="${roof}"/>` + Array.from({ length: n }, (_, i) => { const wx = x + (i + .5) * w / n - 7; return `<path d="M${wx - 6} ${170 - h}h6v20h-6zM${wx + 14} ${170 - h}h6v20h-6z" fill="#3f9b74"/><path d="M${wx} ${170 - h}h14v20h-14z" class="shop-glass"/>`; }).join('');
  const square = `<svg class="shop-back" viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-200 150L-110 84L-50 116L20 54L84 108L150 66L214 112L286 44L350 100L430 70L560 150z" fill="#8fa9dc"/><path d="M20 54l-15 14 12 -2 6 8 10 -6 9 5zM286 44l-16 15 13 -3 6 9 9 -7 12 4z" fill="#fff" stroke="none"/>
      <path d="M-200 150V122Q-90 96 20 122T220 118T420 120T560 118V150z" fill="#7cc07a"/>
      ${house(-150, 62, 50, '#ffe0a8', '#dd6f4c', 2)}${house(-82, 54, 66, '#f8c9a0', '#c95f45', 2)}${house(-22, 60, 54, '#ffe9c2', '#dd6f4c', 2)}${house(44, 46, 74, '#f8c9a0', '#c95f45', 2)}
      <path d="M100 150V62h34v88z" fill="#ffe9c2"/><path d="M96 64l21 -28 21 28z" fill="#dd6f4c"/><path d="M117 36v-13M112 28h10" fill="none"/><path d="M109 96v-15a8 8 0 0 1 16 0v15z" class="shop-glass"/><circle cx="117" cy="112" r="8" fill="#fffdf4"/><path d="M117 107v5l4 2" fill="none"/>
      ${house(142, 66, 48, '#ffd9b0', '#dd6f4c', 2)}${house(216, 50, 70, '#ffe9c2', '#c95f45', 2)}${house(272, 64, 52, '#f8c9a0', '#dd6f4c', 2)}${house(342, 56, 68, '#ffe0a8', '#c95f45', 2)}${house(404, 70, 50, '#ffe9c2', '#dd6f4c', 2)}
      <path d="M-200 201V146Q180 138 560 146V201z" fill="#efcf9c"/><path d="M-40 162h26M30 176h34M96 160h22M170 180h30M240 164h28M310 178h30M380 162h26M-110 178h30M440 180h26" fill="none" stroke="#cfa36c"/>
      <path d="M210 152Q214 118 206 88L215 86Q223 120 221 152z" fill="#a8743f"/><path d="M211 88Q186 66 170 90Q190 82 211 88Q180 88 178 112Q190 94 211 88Q236 60 252 86Q232 78 211 88Q240 88 246 110Q232 94 211 88Q208 62 224 54Q216 70 211 88z" fill="#43a35f"/>
    </g></svg>`;
  // Its own colours follow the light of the land; --n: how much night there is, 0 to 1
  const mix = (a, b, k = 1) => `color-mix(in srgb, ${b} calc(var(--n) * ${100 * k}%), ${a})`;
  const css = `
  .shop-w { position: absolute; inset: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto auto; overflow: hidden; overflow: clip; user-select: none; -webkit-user-select: none; --n: 0; }
  .shop-w button { font: inherit; }
  .shop-street { position: relative; min-height: 0; container-type: size; z-index: 2; }
  .shop-sky { position: absolute; inset: 0; opacity: 0; transition: opacity .5s; background: linear-gradient(#141a52, #4d4aa8 78%); } .shop-party .shop-sky { opacity: 1; }
  .shop-orb { position: absolute; left: 70%; top: 15%; width: 44px; height: 44px; border-radius: 50%; background: ${mix('#fff2a0', '#fdf6d0')}; box-shadow: 0 0 0 7px #fff6, 0 0 26px 8px #fff5; }
  .shop-w .shop-back { position: absolute; inset: 0; overflow: hidden; }
  .shop-glass { fill: ${mix('#9cc9e8', '#ffdc7a')}; }
  .shop-shade { position: absolute; inset: 0; background: #1c1a58; opacity: calc(var(--n) * .5); }
  .shop-awn { position: absolute; left: -2%; right: -2%; top: 0; height: 26px; z-index: 4; background: repeating-linear-gradient(90deg, #35a06b 0 30px, #fff8e6 30px 60px); border-bottom: 3px solid ${ink}; }
  .shop-awn::after { content: ''; position: absolute; left: 0; right: 0; top: 100%; height: 13px; background: radial-gradient(circle at 15px 0, #35a06b 0 11px, ${ink} 11.6px 14px, #0000 14.6px) 0 0 / 60px 15px, radial-gradient(circle at 45px 0, #fff8e6 0 11px, ${ink} 11.6px 14px, #0000 14.6px) 0 0 / 60px 15px; }
  .shop-bulbs { position: absolute; left: 0; right: 0; top: 40px; height: 34px; z-index: 3; display: flex; justify-content: space-around; pointer-events: none; }
  .shop-bulbs i { width: 11px; height: 14px; border-radius: 50% 50% 55% 55%; border: 2px solid ${ink}; background: ${mix('#fff8d8', '#ffd84d')}; box-shadow: 0 0 calc(var(--n) * 14px) calc(var(--n) * 6px) #ffd23faa; translate: 0 var(--y); }
  .shop-party .shop-bulbs i { animation: shop-blink .5s steps(2) infinite; animation-delay: var(--d); }
  @keyframes shop-blink { 50% { background: #ff6fb5; } }

  /* the customer */
  .shop-c { position: absolute; left: 50%; bottom: 0; width: min(54cqw, 60cqh); aspect-ratio: 1; margin-left: calc(min(54cqw, 60cqh) / -2); padding: 0; border: 0; background: none; z-index: 6; line-height: 0; cursor: pointer; }
  .shop-c span, .shop-pass span, .shop-snap span { display: block; }
  .shop-w :is(.shop-go, .shop-act, .shop-shape, .shop-hue) { position: absolute; inset: 0; transform-origin: 50% 96%; }
  .shop-shape { transition: transform .45s cubic-bezier(.3, 1.8, .5, 1); }
  .shop-hue { transition: filter .5s; }
  .shop-w svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .shop-on { position: absolute; left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); width: calc(var(--s) * 1%); height: calc(var(--s) * 1%); translate: -50% -50%; pointer-events: none; }
  .shop-xray { filter: grayscale(1) invert(1) brightness(.8) sepia(1) hue-rotate(150deg) saturate(3); }
  .shop-cold { filter: sepia(1) hue-rotate(160deg) saturate(3.2) !important; }
  .shop-tummy { border-radius: 50%; background: #d6fbff; box-shadow: 0 0 0 3px ${ink}, 0 0 14px 5px #7ff4ff; }
  .shop-w .shop-tummy svg { width: 76%; height: 76%; margin: 12%; }
  .shop-beam { position: absolute; left: -14%; right: -14%; height: 5px; top: 0; border-radius: 4px; background: #ff2f4d; box-shadow: 0 0 12px 4px #ff2f4d99; }
  .shop-hook { position: absolute; left: 50%; bottom: 100%; width: 34%; height: 260cqh; translate: -50% 0; pointer-events: none; }
  .shop-hook::before { content: ''; position: absolute; left: 50%; bottom: 70%; top: 0; width: 6px; translate: -50% 0; background: #8a6be0; border: solid ${ink}; border-width: 0 3px; }
  .shop-hook::before { bottom: 44px; }
  .shop-w .shop-hook svg { position: absolute; bottom: 0; left: 0; height: auto; }
  .shop-idle { animation: shop-breathe 2.6s ease-in-out infinite; }
  @keyframes shop-breathe { 50% { transform: scale(1.025, .965); } }
  .shop-bob { transform-origin: 20% 100%; animation: shop-bob 1.9s ease-in-out infinite alternate; }
  @keyframes shop-bob { from { rotate: -9deg; } to { rotate: 10deg; } }
  .shop-dizzy { animation: shop-dizzy 1.4s linear infinite; }
  @keyframes shop-dizzy { 0%, 100% { transform: translateX(-7%) scaleX(.92); } 50% { transform: translate(7%, 4%) scaleX(1.05); } }
  .shop-pass { position: absolute; left: 0; bottom: 15cqh; width: min(20cqw, 27cqh); aspect-ratio: 1; z-index: 3; pointer-events: none; }
  .shop-w .shop-drum { position: absolute; right: 2.5cqw; bottom: 3cqh; width: 58px; height: 58px; padding: 0; border: 0; background: none; z-index: 5; }
  /* the photos: a frame that hangs from the stall, filled little by little with the machines a customer has tried */
  .shop-w .shop-wall { position: absolute; right: 2.5cqw; bottom: calc(3cqh + 63px); width: 58px; height: 56px; padding: 5px; border: 3px solid ${ink}; border-radius: 12px; z-index: 5; background: conic-gradient(#ff6fb5 calc(var(--k, 0) * 1%), #fff8e6 0); }
  .shop-wall::before { content: ''; position: absolute; left: 50%; bottom: 100%; height: 100cqh; border-left: 3px solid ${ink}; }
  .shop-wall small { position: absolute; left: 50%; bottom: -9px; translate: -50% 0; padding: 2px 6px; border-radius: 10px; background: #fff; color: ${ink}; border: 2px solid ${ink}; font-weight: 700; font-size: min(.8rem, 15px); line-height: 1; white-space: nowrap; }
  .shop-wall > span { display: grid; place-items: center; height: 100%; border-radius: 6px; overflow: hidden; background: #bfe9ff; font-size: 25px; line-height: 1; }
  .shop-snap { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; container-type: size; border-radius: 6px; background: linear-gradient(#9fdcff 0 72%, #efcf9c 72%); line-height: 0; }
  .shop-snap > span { position: absolute; left: 50%; bottom: 7cqh; width: min(var(--w, 58cqw), 44cqh); aspect-ratio: 1; translate: -50% 0; }
  .shop-w .shop-snap :is(.shop-bob, .shop-dizzy) { animation: none; }
  .shop-flash { position: absolute; inset: 0; z-index: 8; background: #fff; pointer-events: none; }
  .shop-polaroid { display: block; width: 84px; height: 92px; padding: 6px 6px 16px; box-sizing: border-box; background: #fffdf4; border: 3px solid ${ink}; border-radius: 8px; }
  .shop-rocket { position: absolute; width: 30cqmin; height: 30cqmin; margin: -15cqmin; z-index: 5; pointer-events: none; }
  .shop-coin { display: block; width: 30px; } .shop-coin.shop-note { width: 58px; }

  /* the counter, with the island's own cloth hanging from it */
  .shop-desk { position: relative; z-index: 7; display: grid; grid-template-columns: 1fr 1.05fr 1.75fr 1.05fr; gap: 7px; padding: 7px 8px 15px; background: ${mix('#e0a765', '#6a4468')}; border-top: 4px solid ${ink}; }
  .shop-desk::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 9px; background: linear-gradient(60deg, #2f6fc0 25%, #0000 25.5% 74.5%, #2f6fc0 75%) 0 0 / 11px 9px, linear-gradient(-60deg, #2f6fc0 25%, #0000 25.5% 74.5%, #2f6fc0 75%) 0 0 / 11px 9px, #fff8e6; border-top: 2px solid ${ink}; }
  .shop-desk button { position: relative; min-width: 0; height: 62px; padding: 3px; display: flex; align-items: center; justify-content: center; gap: 4px; color: var(--on-light, #3a3a5c); font-weight: 700; font-size: min(1.18rem, 26px); line-height: 1; background: #fff3d4; border: 3px solid ${ink}; border-radius: 16px; box-shadow: 0 4px 0 ${ink}; }
  .shop-desk button:active { translate: 0 3px; box-shadow: 0 1px 0 ${ink}; }
  .shop-desk .shop-basket { font-size: 1.95rem; }
  .shop-basket small { position: absolute; right: -5px; top: -8px; min-width: 24px; padding: 3px 5px; border-radius: 12px; background: #ff6fb5; color: #fff; border: 2px solid ${ink}; font-size: .8rem; box-sizing: border-box; }
  .shop-desk .shop-tag { background: #ffd84d; border-radius: 26px 12px 12px 26px; padding-left: 16px; }
  .shop-tag::before { content: ''; position: absolute; left: 7px; top: 50%; width: 9px; height: 9px; margin-top: -6px; border-radius: 50%; background: #fff; border: 2px solid ${ink}; }
  .shop-desk .shop-till { background: #50dbc5; padding: 3px 5px 3px 6px; }
  .shop-till b { flex: 1; min-width: 0; height: 40px; display: grid; place-items: center; border-radius: 9px; background: #17444f; color: #b8ffd9; border: 2px solid ${ink}; font-size: min(1.3rem, 28px); white-space: nowrap; }
  .shop-till i { flex: none; width: 48px; }
  .shop-till:not(.shop-open) .cashbox { opacity: 0; } .shop-till .drawer { transition: transform .16s; } .shop-till.shop-open .drawer { transform: translateY(12px); }
  .shop-desk .shop-pig { background: none; border: 0; box-shadow: none; padding: 0; }
  .shop-pig > span { width: 56px; transform-origin: 50% 90%; transition: scale .4s cubic-bezier(.3, 1.8, .5, 1); scale: var(--fat, 1); }
  .shop-pig .gulp { opacity: 0; } .shop-pig.shop-chomp .gulp { opacity: 1; } .shop-pig.shop-chomp .smile { opacity: 0; }
  .shop-pig small { position: absolute; left: 50%; bottom: -6px; translate: -50% 0; padding: 3px 7px; border-radius: 11px; background: #fff; border: 2px solid ${ink}; font-size: min(.92rem, 19px); white-space: nowrap; }

  /* her machines, on the shelves */
  .shop-shelf { position: relative; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); padding: 9px 3px 8px; row-gap: 14px; background: ${mix('#9a6238', '#635089')}; border-top: 3px solid ${ink}; }
  .shop-shelf > div { position: relative; display: grid; place-items: end center; }
  .shop-shelf > div::after { content: ''; position: absolute; left: 0; right: 0; bottom: -7px; height: 7px; background: ${mix('#d79a58', '#9a78ae')}; border-top: 2px solid ${ink}; }
  .shop-shelf .w-prize { position: relative; z-index: 2; width: clamp(56px, 15.8vw, 78px); }
  /* golden ones side by side: a crown, a golden shelf under them and a glint now and then, so that each machine keeps its shape and its colours */
  .shop-shelf .w-pic.w-l3:not(.w-own) > svg:first-child { filter: none; } .shop-shelf .w-gilt { display: none; }
  .shop-shelf .w-pic.w-l3:not(.w-own)::after { color: #fff; font-size: 22px; animation: shop-glint 11s calc(var(--i) * -2.9s) ease-in-out infinite; }
  @keyframes shop-glint { 0%, 91%, 100% { transform: scale(.2) rotate(0); opacity: 0; } 95% { transform: scale(1.2) rotate(60deg); opacity: 1; } }
  .shop-shelf > div:has(.w-lv3)::after { background: linear-gradient(#fff0a0, #ffc21a); }

  /* 🧺 */
  .shop-goods { position: absolute; inset: 0; z-index: 130; display: flex; flex-direction: column; padding: 8px 8px 10px; background: var(--surface, #fff); color: var(--text); }
  body:has(.shop-goods:not([hidden])) .w-say { visibility: hidden; }
  .shop-goods[hidden] { display: none; }
  .shop-head { display: flex; align-items: center; gap: 8px; min-height: 48px; }
  .shop-head b { flex: 1; font-size: min(1.12rem, 24px); line-height: 1.1; }
  .shop-w .shop-x { flex: none; width: 46px; height: 46px; padding: 0; border-radius: 14px; border: 3px solid ${ink}; background: #ffd84d; color: ${ink}; font-weight: 700; font-size: 1.2rem; }
  .shop-all { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: 5px; }
  .shop-all button { position: relative; min-width: 0; min-height: 0; padding: 5px; border: 2px solid var(--ink); border-radius: 13px; background: ${'#e9fbf6'}; }
  .shop-all button.shop-gold { background: radial-gradient(#fff6c4, #ffd23f); } .shop-gold::after { content: '⭐'; position: absolute; right: 1px; top: 0; font-size: 13px; line-height: 1; }
  .shop-all button:disabled { background: none; border-style: dashed; opacity: .55; } .shop-all button:disabled svg { filter: brightness(0); opacity: .28; }
  @media (prefers-color-scheme: dark) { .shop-all button:disabled svg { filter: brightness(0) invert(1); } }
  .shop-how { margin: 0 2px 8px; padding: 8px 12px; border-radius: 14px; background: #ffd84d; color: ${ink}; border: 3px solid ${ink}; font-weight: 700; font-size: min(1.08rem, 22px); line-height: 1.15; text-align: center; }
  .shop-all.shop-photos { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .shop-photos button:not(:disabled) { padding: 5px 5px 13px; background: #fffdf4; border-radius: 9px; box-shadow: 0 3px 0 ${ink}; }
  .shop-photos button:disabled svg { width: 62%; height: 62%; margin: auto; } .shop-photos button small { position: absolute; right: 4px; bottom: 0; font-weight: 700; font-size: 12px; line-height: 13px; color: ${ink}; }
  .shop-w .shop-big { flex: 1; min-height: 0; align-self: center; width: min(100%, 60dvh); padding: 10px 10px 26px; background: #fffdf4; border: 4px solid ${ink}; border-radius: 14px; }

  @media (orientation: landscape) {
    .shop-w { grid-template: minmax(0, 1fr) auto / minmax(0, 1fr) auto; }
    .shop-shelf { grid-area: 1 / 2 / 3 / 3; grid-template-columns: repeat(3, 1fr); align-content: space-evenly; padding: 4px 6px 8px; row-gap: 7px; border-top: 0; border-left: 4px solid ${ink}; }
    .shop-shelf .w-prize { width: clamp(56px, 17dvh, 92px); }
    .shop-street { grid-area: 1 / 1; } .shop-desk { grid-area: 2 / 1; }
    .shop-awn { height: 12px; } .shop-bulbs { top: 24px; }
    .shop-all { grid-template-columns: repeat(9, minmax(0, 1fr)); } .shop-all.shop-photos { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); }
    .shop-desk button { height: 58px; } .shop-pig > span { width: 50px; } .shop-till i { width: 42px; }
  }
  @media (orientation: landscape) and (max-width: 700px) { .shop-desk { gap: 5px; padding-inline: 5px; } .shop-desk button { font-size: min(1.05rem, 20px); } .shop-till b { font-size: min(1.1rem, 20px); } .shop-till i { width: 34px; } .shop-pig small { font-size: min(.85rem, 15px); } .shop-basket small { font-size: min(.8rem, 15px); } }`;

  const bring = (name) => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `${W.BASE}games/shop/${name}.js`; s.onload = ok; s.onerror = no;
    document.head.appendChild(s);
  });
  const euro = (n) => (M.lang === 'en' ? `€${n}` : `${n} €`);

  W.mount('shop', (stage, api) => {
    const levels = api.levels, seats = {};
    stage.innerHTML = `<style>${css}</style><div class="shop-w">
      <div class="shop-street"><div class="shop-sky"></div><div class="shop-orb"></div>${square}<div class="shop-shade"></div>
        <div class="shop-bulbs">${Array.from({ length: 9 }, (_, i) => `<i style="--y:${Math.round(16 * (1 - ((i - 4) / 4) ** 2))}px;--d:${(i % 3) * -.17}s"></i>`).join('')}</div><div class="shop-awn"></div><button class="shop-drum" data-toy="hop" aria-label="${M.t(T.drum)}"><span>${DRUM}</span></button><button class="shop-wall"><span>📷</span><small></small></button></div>
      <div class="shop-desk"><button class="shop-basket">🧺<small></small></button><button class="shop-tag"></button><button class="shop-till"><b></b><i></i></button><button class="shop-pig"><span></span><small></small></button></div>
      <div class="shop-shelf"></div>
      <div class="shop-goods" hidden></div></div>`;
    const $ = (s) => stage.querySelector(s), root = $('.shop-w'), street = $('.shop-street'), till = $('.shop-till'), pig = $('.shop-pig'), tag = $('.shop-tag'), basket = $('.shop-basket'), goods = $('.shop-goods'), wall = $('.shop-wall');
    for (const { id } of prizes) {
      const box = document.createElement('div');
      box.style.setProperty('--i', (prizes.findIndex((x) => x.id === id) * 5) % 12);
      seats[id] = api.prize(id);
      box.appendChild(seats[id]);
      $('.shop-shelf').appendChild(box);
    }

    // ---------- The hour of the land: the sky, what falls from it and the lights of a feast are the engine's (light.js) ----------
    const hex = (v) => '#' + v.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
    function daylight() {
      const l = api.light, up = ((l.hour % 24) + 24) % 24, day = (up - 7) / 12, moon = day < 0 || day > 1;
      root.style.setProperty('--n', l.night.toFixed(3));
      $('.shop-orb').style.cssText = moon ? 'left:76%;top:17%' : `left:${(82 - day * 70).toFixed(1)}%;top:${(44 - Math.sin(day * Math.PI) * 27).toFixed(1)}%`;
      const wood = hex([154, 98, 56].map((x, i) => x + ([99, 80, 137][i] - x) * l.night)); // the shelves go on under the buttons
      api.ground(wood, wood);
    }
    daylight();
    api.every(60000, daylight);

    // ---------- Money ----------
    let price = PRICES.includes(api.get('price', 5)) ? api.get('price', 5) : 5, total = 0, saved = Math.max(0, Math.min(9999, Math.round(Number(api.get('pig', 0))) || 0));
    const say = (line, el) => api.say(line, el);
    const ring = (f, at = 0) => [1, 1.52, 2.74].forEach((k, i) => N(f * k, at, .3, 'sine', .08 / (i + 1)));
    function money() {
      tag.textContent = euro(price); tag.setAttribute('aria-label', `${M.t(T.price)}: ${euro(price)}`);
      till.firstElementChild.textContent = euro(total); till.setAttribute('aria-label', `${M.t(T.till)}: ${euro(total)}`);
      pig.lastElementChild.textContent = euro(saved); pig.setAttribute('aria-label', `Guardiola: ${euro(saved)}`);
      pig.firstElementChild.style.setProperty('--fat', (1 + Math.min(.26, saved / 900)).toFixed(3));
    }
    const pump = (el, k = 1.14) => { if (!api.calm) el.animate([{ transform: 'none' }, { transform: `scale(${k}, ${2 - k})` }, { transform: `scale(${2 - k}, ${k})` }, { transform: 'none' }], 260); };
    tag.onclick = () => { price = PRICES[(PRICES.indexOf(price) + 1) % PRICES.length]; api.set('price', price); M.sounds.flip(); money(); pump(tag); };
    money();

    // ---------- The customer ----------
    let art = null, market = null, dead = false, who = null, c1 = null, act = null, queue = [], paying = false, partying = false, posing = false;
    // what they wear, in order: { who, on: [machines, things], shape, hue, copies }; used: the machines they have tried
    let look = null, used = new Set(), visits = 0;
    const outfits = [], faceOf = (mood) => { c1.querySelector('.shop-face').innerHTML = art.friend(who, mood); };
    const has = () => prizes.some((x) => levels[x.id]);
    const sold = () => { const a = M.store.get('mellis.shop.items', {}); return a && typeof a === 'object' && !Array.isArray(a) ? a : {}; };
    const ware = (n) => market.stock.filter((x) => sold()[x.e]).length;
    function newcomer() {
      if (dead) return;
      if (!queue.length) queue = M.shuffle([...market.customers]).filter((x) => x !== who);
      who = queue.pop(); look = { who, on: [], shape: 0, hue: 0, copies: 0 }; used = new Set(); visits++; total = 0; paying = posing = false; money(); tried();
      if (c1) c1.remove();
      c1 = document.createElement('button');
      c1.className = 'shop-c'; c1.setAttribute('aria-label', M.t(T.ask[0]));
      c1.innerHTML = `<span class="shop-go"><span class="shop-act"><span class="shop-shape${api.calm ? '' : ' shop-idle'}"><span class="shop-hue"><span class="shop-face"></span></span></span></span></span>`;
      street.appendChild(c1);
      faceOf();
      c1.onclick = tickle;
      N(330, 0, .16, 'triangle', .14, 494); N(494, .16, .24, 'triangle', .14, 660);
      if (!api.calm) c1.firstElementChild.animate([0, 1, 2, 3, 4].map((i) => ({ transform: `translate(${(1 - i / 4) * 190}%, ${i % 2 ? -13 : 0}%) rotate(${i % 2 ? 6 : 0}deg)` })), { duration: 760, easing: 'ease-in-out' });
      // it speaks once the parcels are open: api.every rests while they are
      const wait = api.every(850, () => { clearInterval(wait); if (c1 && !used.size && has() && goods.hidden) say(M.pick(T.ask), c1); });
    }
    // The drum: whoever is there dances to it
    const drum = $('.shop-drum');
    drum.onclick = () => {
      [0, .18, .36, .45, .54, .8].forEach((t, i) => N(i % 2 ? 190 : 130, t, .13, 'triangle', .3, 55));
      pump(drum.firstElementChild); W.bits(drum, ['🎵', '🎶'], 4, { up: true, y: 0 });
      if (c1 && !act && !paying && !partying && !posing) { faceOf('yum'); api.make('dance', c1.querySelector('.shop-act'), true); }
    };
    let laughs = 0;
    function tickle() {
      if (paying || act || posing) return;
      faceOf('yum'); M.sounds.giggle();
      api.make(['hop', 'dance', 'spin', 'wave'][laughs++ % 4], c1.querySelector('.shop-act'), true).then(() => { if (!act && !paying && c1) faceOf(used.size ? 'yum' : ''); });
    }
    // Everything they wear → [name, drawing, [x, y, size], class], hats on top of hats (a little closer when there are many)
    function pile(l) {
      const close = Math.min(1, 66 / l.on.reduce((n, k) => n + tall(k), 1)), out = [];
      let h = 0;
      for (const k of l.on) {
        const s = STAY[k], up = ([x, y, z]) => [x, tall(k) ? y - h * close : y, z];
        if (s) out.push([k, s.art, up(s.at), s.cls || '']);
        else {
          const item = market.stock.find((x) => x.e === k), box = document.createElement('div');
          if (!item) continue;
          box.innerHTML = art.pal(l.who, [item]);
          const use = box.querySelector('.use').innerHTML, mark = box.querySelector('.mark');
          (WORN[k] || HAND).forEach((at, i) => out.push([`ware-${k}-${i}`, use, up(at), ['eat', 'drink', 'hug', 'play', 'draw'].includes(item.action) ? 'shop-bob' : '']));
          if (mark) out.push([`ware-${k}-mark`, mark.innerHTML, k === '✏️' ? [50, 49, 50] : [50, 50, 100], '']);
        }
        h += tall(k);
      }
      COPIES.slice(0, l.copies * 2).forEach((at, i) => out.push([`copy${i}`, art.friend(l.who, 'yum'), at, '']));
      return out;
    }
    const spot = ([x, y, s]) => `--x:${x};--y:${y.toFixed(1)};--s:${s}`;
    // The same, as text: for those who walk by and for the photos
    const picture = (l) => `<span class="shop-act"><span class="shop-shape" style="transform:${SHAPES[l.shape] || 'none'}"><span class="shop-hue" style="filter:${hueOf(l.hue) || 'none'}"><span class="shop-face">${art.friend(l.who, 'yum')}</span></span>${pile(l).map(([, a, at, cls]) => `<span class="shop-on ${cls}" style="${spot(at)}">${a}</span>`).join('')}</span></span>`;
    // …and on the customer: what is new pops in
    function dress() {
      const body = c1.querySelector('.shop-shape'), items = pile(look), names = items.map((x) => x[0]);
      body.style.transform = SHAPES[look.shape]; body.classList.toggle('shop-idle', !look.shape && !api.calm);
      c1.querySelector('.shop-hue').style.filter = hueOf(look.hue);
      body.querySelectorAll('[data-on]').forEach((el) => { if (!names.includes(el.dataset.on)) el.remove(); });
      for (const [name, svgText, at, cls] of items) {
        let el = body.querySelector(`[data-on="${name}"]`);
        if (!el) {
          el = document.createElement('span');
          el.className = `shop-on ${cls}`; el.dataset.on = name; el.innerHTML = svgText;
          body.appendChild(el);
          if (!api.calm) el.animate([{ scale: .1 }, { scale: 1.25 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
        }
        el.style.cssText = spot(at);
      }
    }
    const crown = () => look.on.reduce((h, k) => h + tall(k), 0) * Math.min(1, 66 / look.on.reduce((n, k) => n + tall(k), 1));
    function stay(id) { if (!look.on.includes(id)) { look.on.push(id); dress(); } }

    // ---------- What each machine does to them: { ms, body, go(), end() } ----------
    const y = (n, x = 0, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${n}%) rotate(${a}deg) scale(${sx}, ${sy})` }), flat = y(0);
    const temp = (html, cls, css2 = '') => { const el = document.createElement('span'); el.className = cls; el.style.cssText = css2; el.innerHTML = html; c1.querySelector('.shop-act').appendChild(el); act.temps.push(el); return el; };
    const later = (ms, fn) => { const mine = act; api.after(api.calm ? 0 : ms, () => { if (act === mine) fn(); }); };
    const play = (el, frames, ms, o) => { if (!api.calm) { const a = el.animate(frames, { duration: ms, easing: 'ease-in-out', ...o }); act.moves.push(a); } };
    // what an act leaves for good: once, on time or as soon as another tap cuts it short
    const leave = (ms, fn) => { let done = false; act.done = () => { if (!done) { done = true; fn(); } }; later(ms, act.done); };
    const stuffed = () => M.pick(market.stock).e;
    const ACTS = {
      gum: { ms: 1500, body: [flat, y(0, 0, 0, 1.05, .94), y(-14), y(-34, 3, 5), y(-40, -3, -5), y(0, 0, 0, 1.16, .8), flat], go() {
        const b = temp(svg(c(50, 50, 46, '#ff9ecb99') + p('M22 40Q28 20 48 16', 'none', 'stroke="#fff"')), 'shop-on', '--x:50;--y:64;--s:78'); play(b, [{ scale: .04 }, { scale: .5, offset: .3 }, { scale: 1.3 }], 1050);
        N(180, 0, 1, 'sine', .16, 640); later(1050, () => { b.remove(); N(150, 0, .12, 'square', .14, 60); M.sounds.pop(); W.bits(c1, ['🩷', '💥'], 7, { y: .6 }); stay('gum'); }); } },
      scale: { ms: 900, body: [flat, y(-22), y(0, 0, 0, 1.2, .7), y(-8), flat], go() {
        const first = 1 + visits % 2, next = !look.shape ? first : look.shape === first ? 3 - first : 0;
        N(next === 1 ? 420 : 200, .1, .5, 'sine', .18, next === 1 ? 130 : 700); leave(300, () => { look.shape = next; dress(); M.sounds.boing(); }); } },
      parrot: { ms: 1900, body: [flat, y(0, 0, -8), y(0, 0, 9), y(0, 0, -8), y(0, 0, 9), flat], go() {
        const bird = temp(W.svgOf('shop', 'parrot', 2), 'shop-on', `--x:50;--y:${-9 - crown()};--s:56`); play(bird, [{ transform: 'translate(260%, -120%)' }, { transform: 'none', offset: .28 }, { transform: 'translateY(-14%) rotate(-10deg)', offset: .45 }, { transform: 'rotate(8deg)', offset: .6 }, { transform: 'none', offset: .75 }, { transform: 'translate(-260%, -150%)' }], 1900);
        const line = T.ask[0]; later(520, () => { faceOf('oops'); if (!M.isMuted()) M.speak(M.spoken(M.t(line)), M.lang, { pitch: 1.9, rate: 1.25 }); W.bits(bird, ['💬', '❗', '💬'], 4, { up: true, y: 0 }); }); later(1450, () => stay('parrot')); } },
      trolley: { ms: 2100, body: [flat, { ...y(0, 14, -7), offset: .14 }, { ...y(0, -250, -12), offset: .34 }, { ...y(0, -250), offset: .341 }, { ...y(0, 250, -12), offset: .345 }, { ...y(0, -250, -10), offset: .66 }, { ...y(0, 250), offset: .661 }, { ...y(0, 250, -12), offset: .665 }, { ...y(0, -12, 9), offset: .9 }, flat], go() {
        temp(W.svgOf('shop', 'trolley', 1), 'shop-on', '--x:52;--y:95;--s:92'); [0, .72, 1.35].forEach((t) => N(130, t, .55, 'sawtooth', .06, 480)); M.sounds.whoosh(); W.bits(c1, ['💨'], 4, { y: .9 }); later(1900, () => { stay('trolley'); M.sounds.boing(); }); } },
      popcorn: { ms: 1500, body: [flat, y(0, 0, 0, 1.12, .88), y(-12, 0, -8), flat, y(-22, 0, 9), flat, y(-34, 0, -11), y(0, 0, 0, 1.16, .8), flat], go() {
        for (let i = 0; i < 8; i++) N(420 + i * 100, .15 + i * .15, .06, 'square', .1, 150); [250, 620, 1000].forEach((t) => later(t, () => W.bits(c1, ['🍿'], 6, { up: true, y: .1, fall: 90 }))); later(1150, () => stay('popcorn')); } },
      icecream: { ms: 1900, body: [flat, { ...flat, offset: .2 }, { ...y(6, 0, 0, 1.1, .86), offset: .24 }, ...Array.from({ length: 14 }, (_, i) => ({ ...y(0, i % 2 ? 3.5 : -3.5), offset: .3 + i * .045 })), flat], go() {
        const top = look.on.includes('icecream') ? 0 : crown(), cone = temp(STAY.icecream.art, 'shop-on', `--x:50;--y:${-2 - top};--s:50`); play(cone, [{ transform: 'translateY(-320%) rotate(-200deg)' }, { transform: 'none' }], 400, { easing: 'ease-in' });
        N(900, 0, .38, 'sine', .12, 220); later(400, () => { cone.remove(); stay('icecream'); faceOf('oops'); c1.querySelector('.shop-face').classList.add('shop-cold'); M.sounds.pop(); for (let i = 0; i < 12; i++) N(i % 2 ? 1650 : 1500, .1 + i * .09, .05, 'square', .035); W.bits(c1, ['❄️', '🥶'], 5, { up: true, y: .1 }); }); } },
      robot: { ms: 1500, body: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: `scaleX(${Math.cos(i * Math.PI).toFixed(0) * (i % 2 ? .94 : 1)}) translateY(${i % 2 ? -7 : 0}%)` })), go() {
        for (let i = 0; i < 10; i++) N([523, 659, 784, 659][i % 4], i * .12, .06, 'square', .06); const roll = temp(svg(p('M-60 40H50V58H-60Z', '#fffdf4') + p('M-46 49H-20M-8 49H20', 'none', 'stroke="#8a93b8" stroke-width="3"') + c(54, 50, 14, '#fffdf4') + c(54, 50, 5, '#e6e0cc')), 'shop-on', '--x:30;--y:91;--s:56'); play(roll, [{ transform: 'translateX(-190%)' }, { transform: 'none', offset: .3 }, { transform: 'translateX(100%)', offset: .6 }, { transform: 'none' }], 1200); later(1000, () => { stay('robot'); roll.remove(); }); } },
      claw: { ms: 2300, body: [flat, { ...flat, offset: .22 }, { ...y(0, 0, 0, .94, 1.1), offset: .3 }, { ...y(-52, 0, -7), offset: .5 }, { ...y(-52, -34, 12), offset: .62 }, { ...y(-52, 34, -12), offset: .74 }, { ...y(-50), offset: .8, easing: 'ease-in' }, { ...y(0, 0, 0, 1.3, .66), offset: .89 }, { ...y(-9), offset: .94 }, flat], go() {
        const hook = temp(svg(p('M50 18V46M20 96Q8 52 50 46Q92 52 80 96', 'none', 'stroke-width="17"') + p('M50 18V46M20 96Q8 52 50 46Q92 52 80 96', 'none', 'stroke="#aa8bff" stroke-width="8"') + c(50, 44, 12, '#ffcc51')), 'shop-hook', 'bottom:74%'); play(hook, [{ transform: 'translateY(-100%)' }, { transform: 'none', offset: .22 }, { transform: 'none', offset: .79 }, { transform: 'translateY(-100%)', offset: .95 }, { transform: 'translateY(-100%)' }], 2300);
        N(300, 0, .5, 'sine', .1, 180); N(180, .7, .5, 'sine', .12, 620); N(760, 1.85, .25, 'sine', .15, 110); later(680, () => faceOf('oops')); leave(1950, () => { M.sounds.boing(); const mine = market.stock.filter((x) => sold()[x.e]); wear(M.pick(mine.length ? mine : market.stock).e); }); } },
      scanner: { ms: 2000, body: [flat, y(0, 0, 0, 1.03, .98), flat], go() {
        const beam = temp('', 'shop-beam'); play(beam, [{ transform: 'none' }, { transform: `translateY(${c1.offsetHeight}px)` }, { transform: 'none' }], 1700); [0, .3, .6, .9].forEach((t) => N(1568, t, .1, 'square', .07)); faceOf('oops');
        c1.querySelector('.shop-face').classList.add('shop-xray'); const e = stuffed(); later(520, () => { temp(art.product(e), 'shop-on shop-tummy', '--x:50;--y:92;--s:30'); M.sounds.giggle(); }); later(1800, () => stay('scanner')); } },
      juicer: { ms: 1500, body: [flat, y(0, 0, 0, 1.1, .92), y(0, 0, 0, .95, 1.06), y(0, 0, 0, 1.13, .9), y(0, 0, 0, .95, 1.06), y(0, 0, 0, 1.2, .86), y(-10), flat], go() {
        temp(svg(p('M14 30H76L68 97H22Z', '#dff5ff') + p('M17 48H73L67 94H23Z', ['#ff5f6d', '#7fd66f', '#aa8bff', '#ff9f45'][look.hue]) + p('M50 60L66 4L84 -4')), 'shop-on', '--x:14;--y:84;--s:36'); for (let i = 0; i < 5; i++) N(240, i * .19, .12, 'sine', .14, 380);
        leave(950, () => { look.hue = look.hue ? (look.hue + 1) % 4 : 1 + visits % 3; dress(); M.sounds.raspberry(); W.bits(c1, ['🫧', '💨'], 5, { up: true, y: .5 }); }); } },
      balloons: { ms: 2500, body: [flat, y(0, 0, 0, 1.15, 1.1), { ...y(-26, 0, -6, 1.32, 1.24), offset: .3 }, { ...y(-46, 6, 7, 1.38, 1.3), offset: .5 }, { ...y(-30, 90, 220, .9), offset: .62 }, { ...y(-70, -90, 480, .8), offset: .74 }, { ...y(-20, 40, 640, .85), offset: .85 }, y(0, 0, 720)], go() {
        N(230, 0, 1.2, 'sine', .13, 760); N(1000, 1.3, 1, 'sawtooth', .05, 110); faceOf('oops'); later(1300, () => W.bits(c1, ['💨'], 6)); later(2300, () => { stay('balloons'); faceOf('yum'); }); } },
      bell: { ms: 1500, body: [flat, y(-20), flat, y(-20), flat, y(-12), flat], go() {
        ring(1568); ring(1568, .4); ring(2093, .8); leave(200, () => { look.copies = Math.min(2, look.copies + 1); dress(); [660, 770, 880].forEach((f, i) => N(f, i * .13, .14, 'triangle', .14)); }); } },
    };
    // A thing from the basket (or out of the claw), in use: one at a time, on top of the rest
    function wear(e) {
      look.on = [...look.on.filter((k) => STAY[k]), e];
      dress(); faceOf('yum');
    }
    function finish() {
      if (!act) return;
      const a = act; act = null;
      a.moves.forEach((m) => m.cancel()); a.temps.forEach((t) => t.remove());
      clearTimeout(a.timer);
      if (STAY[a.id]) stay(a.id);
      if (a.done) a.done();
      c1.querySelector('.shop-face').classList.remove('shop-cold', 'shop-xray');
      faceOf('yum');
      if (!look.photo && everything()) photo();
    }
    function charge(n = price) {
      total += n; money(); pump(till.firstElementChild); N(1200, 0, .06, 'square', .05); N(1600, .07, .08, 'square', .05);
    }
    // She taps a machine: it does its trick, and what it makes goes to the customer
    function serve(id) {
      if (!c1 || paying || partying || posing) return;
      finish();
      if (posing) return;                                         // that was the last one: the photo first
      used.add(id); tried();
      const lv = levels[id], a = ACTS[id];
      charge();
      act = { id, moves: [], temps: [] };
      const mine = act, body = c1.querySelector('.shop-act');
      if (lv === 1 && !['scale', 'juicer', 'bell'].includes(id)) { // not its trick yet: they only get the thing, and jump for joy
        const s = STAY[id];
        faceOf('yum');
        if (!s) { let given = false; act.done = () => { if (!given) { given = true; wear(M.pick(market.stock).e); } }; }
        M.fly(seats[id], c1, { html: `<i style="display:block;width:46px">${s ? s.art : art.product(stuffed())}</i>`, ms: 420, lift: 60, spin: 360 }).then(() => { if (act !== mine) return; if (s) stay(id); else act.done(); M.sounds.pop(); play(body, [flat, y(0, 0, 0, 1.1, .86), y(-26), y(0, 0, 0, 1.1, .88), flat], 520); });
        act.timer = api.after(api.calm ? 700 : 1000, () => { if (act === mine) finish(); });
        return;
      }
      a.go();
      play(body, a.body, a.ms);
      act.timer = api.after(api.calm ? 1100 : a.ms, () => { if (act !== mine) return; finish(); if (lv === 3) tip(); });
    }
    // From a golden machine: a golden coin more for Guardiola
    function tip() { if (!c1) return; W.bits(c1, ['⭐', '✨'], 7, { color: '#ffb300' }); throwCoin(200, c1, 0); bank(2); }

    // ---------- All the machines on the same customer: a photo for the stall ----------
    const everything = () => prizes.every((x) => levels[x.id] && (used.has(x.id) || api.away.includes(x.id)));   // one that is visiting is not missed
    const photos = () => { const a = api.get('photos', {}), out = {}; for (const w of market.customers) out[w] = (a && Array.isArray(a[w]) ? a[w] : []).filter((l) => l && Array.isArray(l.on)).map((l) => ({ who: w, on: l.on, shape: l.shape | 0, hue: l.hue & 3, copies: l.copies | 0 })); return out; };
    const snap = (l) => `<span class="shop-snap"><span style="--w:${[58, 42, 76][l.shape] || 58}cqw">${picture(l)}</span></span>`;
    const tried = () => wall.style.setProperty('--k', Math.round(used.size / prizes.length * 100));
    function hang() { // the frame shows the last one
      const all = photos(), n = market.customers.filter((w) => all[w].length).length, last = all[api.get('photo', '')] || [];
      wall.lastElementChild.textContent = `${n}/${market.customers.length}`; wall.setAttribute('aria-label', `${M.t(T.photos)}: ${n}/${market.customers.length}`);
      wall.firstElementChild.innerHTML = last.length ? snap(last[last.length - 1]) : '📷';
    }
    async function photo() {
      posing = look.photo = true;
      const me = c1, mine = look, rest = (ms) => new Promise((ok) => api.after(api.calm ? Math.min(ms, 300) : ms, ok));
      const { on, shape, hue, copies } = look, a = api.get('photos', {}) || {};
      api.set('photos', { ...a, [who]: [...(Array.isArray(a[who]) ? a[who] : []), { on: [...on], shape, hue, copies }] }); api.set('photo', who);   // saved first
      say(T.all, me);
      [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => { N(f, i * .13, i === 7 ? .7 : .16, 'triangle', .17); if (i % 2) N(f / 2, i * .13, .2, 'sine', .12); });
      api.make('dance', me.querySelector('.shop-act'), true);
      await rest(1500);
      if (dead) return;
      const flash = document.createElement('div');
      flash.className = 'shop-flash'; street.appendChild(flash);
      N(2400, 0, .04, 'square', .12); N(1500, .07, .05, 'square', .1);
      if (!api.calm) flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in' });
      await rest(460);
      flash.remove();
      if (dead) return;
      W.bits(me, ['🌟', '🎉', '✨'], 12, { up: true, y: .2 });
      charge(50);                                                 // they would pay anything for it
      await M.fly(me, wall, { html: `<i class="shop-polaroid">${snap(mine)}</i>`, ms: 900, lift: 40, spin: 14, scale: .55 });
      if (dead) return;
      hang(); pump(wall.firstElementChild); M.sounds.match();
      posing = false;
    }

    // ---------- The till and Guardiola ----------
    let chew = 0;
    const throwCoin = (v, from, i) => new Promise((ok) => api.after(api.calm ? 0 : i * 80, () => M.fly(from, pig, { html: `<i class="shop-coin ${v >= 500 ? 'shop-note' : ''}">${art.cash(v)}</i>`, ms: 460, lift: 50, spin: v < 500 ? 360 : 25, scale: .5 }).then(() => {
      ring(v >= 500 ? 900 : 2100 - v); pig.classList.add('shop-chomp'); clearTimeout(chew); chew = setTimeout(() => pig.classList.remove('shop-chomp'), 170); ok();
    })));
    function bank(n) { saved = Math.min(9999, saved + n); api.set('pig', saved); money(); }
    const open = (ms) => { till.classList.add('shop-open'); api.after(ms, () => till.classList.remove('shop-open')); };
    till.onclick = async () => {
      if (!c1 || paying || partying || posing) return;
      M.sounds.match(); ring(1320); open(1100); pump(till);
      if (!total) { tickle(); return; }                           // nothing to pay: a laugh is free
      finish();
      if (posing) return;
      paying = true;
      const me = c1, due = total, dear = due >= 40, each = due <= 5;
      if (dear || each) { faceOf(dear ? 'oops' : 'yum'); say(dear ? T.dear : T.cheap, me); if (dear && !api.calm) me.querySelector('.shop-act').animate([flat, y(-30, 0, 0, .9, 1.12), y(0, 0, 0, 1.25, .7), y(0, 0, -9), y(0, 0, 9), flat], 900); if (dear) { M.sounds.sneeze(); W.bits(me, ['🦋', '💸'], 5, { up: true }); } await new Promise((ok) => api.after(api.calm ? 500 : 1000, ok)); faceOf('yum'); }
      const coins = [];
      let rest = due;
      for (const v of [20, 10, 5, 2, 1]) while (rest >= v) { rest -= v; coins.push(v * 100); }
      bank(due);                                                  // saved first; the coins are for the eyes
      await Promise.all(coins.slice(0, 9).map((v, i) => throwCoin(v, me, i)));
      if (dead) return;
      goodbye(me);
    };
    // Off they go through the market, with everything on; now and then they pass by again
    function goodbye(me) {
      outfits.push(look); if (outfits.length > 5) outfits.shift();
      M.sounds.whoosh();
      if (api.calm) { newcomer(); return; }
      me.firstElementChild.animate([0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: `translate(${-i * 46}%, ${i % 2 ? -14 : 0}%) rotate(${i % 2 ? -7 : 0}deg)` })), { duration: 900, easing: 'linear', fill: 'forwards' });
      api.after(800, newcomer);
    }
    let turn = 0;
    api.every(5200, () => {
      if (api.calm || !outfits.length || street.querySelector('.shop-pass')) return;
      const el = document.createElement('span'), way = turn++ % 2 ? 1 : -1, w = street.clientWidth;
      el.className = 'shop-pass';
      el.innerHTML = `<span class="shop-go">${picture(outfits[turn % outfits.length])}</span>`;
      street.appendChild(el);
      const size = el.offsetWidth, from = way > 0 ? -size * 1.4 : w + size * .4, to = way > 0 ? w + size * .4 : -size * 1.4, n = 16;
      el.animate(Array.from({ length: n + 1 }, (_, i) => ({ transform: `translate(${from + (to - from) * i / n}px, ${i % 2 ? -9 : 0}px) rotate(${i % 2 ? way * 5 : 0}deg)` })), { duration: 4600, easing: 'linear' }).onfinish = () => el.remove();
    });

    // The party: the more there is in the pig, the more rockets
    const spark = (color) => svg(Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 50 50)">${p('M50 6V26', 'none', `stroke="${color}" stroke-width="6"`)}${c(50, 36, 2.4, '#fff', 'none')}</g>`).join(''));
    function party() {
      if (partying || paying || posing || !art) return;
      if (!saved) { M.sounds.raspberry(); pump(pig.firstElementChild, 1.2); return; }
      finish();
      if (posing) return;
      partying = true;
      const n = Math.min(16, 4 + Math.floor(saved / 12)), dark = '#141a52';
      saved = 0; api.set('pig', 0);
      say(T.party, pig); M.sounds.win(); root.classList.add('shop-party');
      root.style.setProperty('--n', '1'); api.sky(dark, dark); api.ground('#635089', '#635089');
      if (!api.calm) pig.firstElementChild.animate([0, 1, -1, 1, -1, 1, -1, 0].map((k) => ({ transform: `translateY(${k && -7}px) rotate(${k * 14}deg)` })), 800);
      for (let i = 0; i < 10; i++) api.after(i * 70, () => ring([2350, 1980, 2650][i % 3]));
      W.bits(pig, ['🪙'], 10, { up: true, y: 0 });
      money();
      const all = prizes.filter((x) => levels[x.id] && !seats[x.id].classList.contains('w-away')).map((x) => seats[x.id]);
      const dance = () => { all.forEach((el, i) => { window.WorldLife.wake(el); api.make('dance', el.firstElementChild, i > 0); }); if (c1) { faceOf('yum'); api.make('dance', c1.querySelector('.shop-act'), true); } };
      dance(); api.after(2000, dance);
      const box = street.getBoundingClientRect(), shots = api.calm ? 3 : n;
      for (let i = 0; i < shots; i++) api.after(api.calm ? 0 : 250 + i * 260, () => {
        const el = document.createElement('span'), x = api.calm ? 20 + i * 30 : 10 + (i * 37) % 80, top2 = 22 + (i * 23) % 34;
        el.className = 'shop-rocket'; el.style.cssText = `left:${x}%;top:${top2}%`; el.innerHTML = spark(['#ff6fb5', '#ffe14d', '#6ff0ff', '#a6ff7a', '#ffa24d'][i % 5]);
        street.appendChild(el);
        N(300, 0, .3, 'sine', .07, 1300); N(120, .34, .3, 'triangle', .22, 45);
        if (!api.calm) el.animate([{ transform: `translateY(${box.height * .5}px) scale(.05)`, opacity: 0 }, { transform: 'scale(.12)', opacity: 1, offset: .32 }, { transform: 'scale(1.1)', opacity: 1, offset: .7 }, { transform: 'translateY(12px) scale(1.3)', opacity: 0 }], { duration: 1050, easing: 'ease-out' });
        api.after(api.calm ? 1800 : 1040, () => el.remove());
      });
      api.after(api.calm ? 1900 : Math.max(4000, 1300 + shots * 260), () => { partying = false; root.classList.remove('shop-party'); api.sky(); daylight(); });
    }
    pig.onclick = party;

    // ---------- 🧺: what she has sold in the game ----------
    const head = (title) => `<div class="shop-head"><b>${title}</b><button class="shop-x" aria-label="✕">✕</button></div>`;
    const how = (line) => { api.say(line); return `<p class="shop-how">${M.t(line)}</p>`; };
    function openGoods() {
      const a = sold(), n = ware();
      goods.innerHTML = `${head(`🧺 ${M.t(T.basket)}: ${n}/${market.stock.length}`)}${n ? '' : how(T.sell)}<div class="shop-all">${market.stock.map((x, i) => `<button data-ware="${i}" class="${a[x.e] === 2 ? 'shop-gold' : ''}" aria-label="${a[x.e] ? M.t(x.name) : '?'}" ${a[x.e] ? '' : 'disabled'}>${art.product(x.e)}</button>`).join('')}</div>`;
      goods.hidden = false;
      M.sounds.flip();
    }
    // The photos: one place for each customer, with the last one; a tap makes it big, and then the ones before it
    function openPhotos() {
      const all = photos(), n = market.customers.filter((w) => all[w].length).length;
      goods.innerHTML = `${head(`📷 ${M.t(T.photos)}: ${n}/${market.customers.length}`)}${n ? '' : how(T.pose)}<div class="shop-all shop-photos">${market.customers.map((w) => { const l = all[w]; return l.length ? `<button data-photo="${w}">${snap(l[l.length - 1])}${l.length > 1 ? `<small>×${l.length}</small>` : ''}</button>` : `<button disabled aria-label="?">${art.friend(w)}</button>`; }).join('')}</div>`;
      goods.hidden = false;
      M.sounds.flip();
    }
    function enlarge(w, i) {
      const l = photos()[w];
      if (i < 0) { openPhotos(); return; }
      goods.innerHTML = `${head(`📷 ${M.t(T.photos)}`)}<button class="shop-big" data-photo="${w}" data-i="${i}">${snap(l[i])}</button>`;
      M.sounds.giggle();
    }
    basket.onclick = () => { if (art && !paying && !partying && !posing) openGoods(); };
    wall.onclick = () => { if (art && !paying && !partying && !posing) openPhotos(); };
    goods.onclick = (e) => {
      if (e.target.closest('.shop-x')) { goods.hidden = true; M.sounds.flip(); return; }
      const pic = e.target.closest('[data-photo]');
      if (pic) { enlarge(pic.dataset.photo, pic.dataset.i ? pic.dataset.i - 1 : photos()[pic.dataset.photo].length - 1); return; }
      const b = e.target.closest('[data-ware]');
      if (!b || !c1 || paying) return;
      const item = market.stock[b.dataset.ware];
      goods.hidden = true;
      finish();
      if (posing) return;
      charge();
      const mine = c1, gold = sold()[item.e] === 2;
      M.fly(basket, c1, { html: `<i style="display:block;width:54px">${art.product(item.e)}</i>`, ms: 460, lift: 70, spin: 360 }).then(() => {
        if (dead || c1 !== mine || paying || posing) return;
        wear(item.e); M.sounds.boing(); api.make({ eat: 'hop', drink: 'hop', ride: 'spin', fly: 'fly', play: 'dance', bounce: 'hop' }[item.action] || 'wave', c1.querySelector('.shop-act'), true);
        if (gold) tip();
      });
    };

    // ---------- A tap on a machine ----------
    $('.shop-shelf').addEventListener('click', (e) => {
      const el = e.target.closest('.w-prize'), id = el && el.dataset.prize;
      if (!id || !levels[id] || el.dataset.moved || el.classList.contains('w-away') || !art) return;
      api.used(e);                                                // it is for the customer: no trip is offered (that is in 📒)
      serve(id);
    });

    Promise.all([window.MarketArt || bring('market-art'), window.Market || bring('market')]).then(() => {
      if (dead) return;
      art = window.MarketArt; market = window.Market;
      till.lastElementChild.innerHTML = art.till; pig.firstElementChild.innerHTML = art.pig;
      basket.lastElementChild.textContent = ware(); basket.setAttribute('aria-label', M.t(T.basket));
      hang(); newcomer();
    }).catch((e) => console.error(e));

    return {
      arrive(id) { return api.paint(seats[id]); },
      destroy() { dead = true; clearTimeout(chew); },
    };
  });
})();
