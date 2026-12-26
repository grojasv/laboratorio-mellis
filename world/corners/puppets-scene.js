// The scene of puppets: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in puppets.js.
// She is the director. The puppets hang from the game's own strings (games/puppets/marionette.js, brought from there with its
// drawings) and each prize does a job in the show, more than one at a time: the stage does what the company can do.
// From afar she sees the hall; the rope opens the curtain, the camera comes closer and the company runs to where each one works,
// all round the stage. The rope again: bows, applause, the camera goes back and tonight's little poster stays at the door (saved as
// who acted, the set and the jobs, never as a picture). In the dressing room she says who acts and in which costume.
// Her puppets, costumes and plays stay in the game's keys (mellis.puppets, mellis.puppets.plays): they are only read here.
(function () {
  const M = window.Mellis, W = M.world, N = W.note;
  const L = (ca, es, en) => ({ ca, es, en });
  const { ink, svg, p, c, e, r, line, star, prizes, colors } = W.def('puppets').own;
  const { pink, mint, sun, blue, violet, cream, red, wood } = colors;
  const T = {
    begin: L('Que comenci la funció!', '¡Que empiece la función!', 'Let the show begin!'),
    bravo: L('Bravo! Quina funció!', '¡Bravo! ¡Qué función!', 'Bravo! What a show!'),
    all: L('Avui hi ha treballat tothom! Bravo!', '¡Hoy han actuado todos! ¡Bravo!', 'Everybody was on stage today! Bravo!'),
    rope: L('Teló!', '¡Telón!', 'Curtain!'),
    who: L('Qui actua avui?', '¿Quién actúa hoy?', 'Who\'s on stage today?'),
    door: L('A la porta del teatre', 'En la puerta del teatro', 'At the theatre door'),
    nights: L('Les nostres funcions', 'Nuestras funciones', 'Our shows'),
    none: L('Obriu el teló i jugau: el cartell de cada funció quedarà aquí!', '¡Abrid el telón y jugad: el cartel de cada función se quedará aquí!', 'Open the curtain and play! Every show leaves its poster here!'),
    film: L('Mira la pel·lícula', 'Ver la película', 'Watch the film'),
    here: L('Al nostre teatre', 'A nuestro teatro', 'On our stage'),
    learn: L("A assajar-la!", '¡A ensayarla!', "Let's rehearse it!"),
    soon: L('Ben aviat!', '¡Muy pronto!', 'Coming soon!'),
    plain: L('Sense disfressa', 'Sin disfraz', 'No costume'),
    back: L('Torna', 'Volver', 'Back'),
  };
  const GAME = W.BASE + 'games/puppets/';
  const NEEDS = ['art', 'units/units', 'units/u1', 'units/u2', 'units/house', 'units/farm', 'units/body', 'units/toys', 'plays-art', 'plays-data', 'marionette'];
  const bring = (name) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${GAME}${name}.js`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(name)); }; document.head.appendChild(s); });
  let brought = null;                                               // one after another: each one needs the ones before
  const everything = () => (brought = brought || NEEDS.reduce((a, name) => a.then(() => bring(name)), Promise.resolve()).catch((err) => { brought = null; throw err; }));

  // ---------- The company of the tales ----------
  const FOLK = ['pig3', 'wolf', 'grandad', 'goldilocks', 'babyBear', 'gingerbread', 'fox', 'cat'];           // always there, as on the game's free stage
  const COME = { turnip: ['grandma', 'dog', 'mouse'], pigs: ['pig1', 'pig2'], goldilocks: ['papaBear', 'mamaBear'], gingerbread: ['baker', 'cow'] };   // they come with the play she has performed
  const DRESS = { turnip: ['grandad', 'grandma', 'mouse'], pigs: ['pig3', 'wolf'], goldilocks: ['goldilocks', 'papaBear', 'babyBear'], gingerbread: ['baker', 'gingerbread', 'fox'] };   // …and so do the costumes of its parts
  const PLAYS = {   // a play on her own stage: its set, its big thing, and who acts
    turnip: { set: 'farm', prop: 'turnip-big', cast: ['player', 'grandad', 'grandma'] },
    pigs: { set: 'meadow', prop: 'house-bricks', cast: ['pig3', 'wolf'] },
    goldilocks: { set: 'cottage', prop: 'bears-porridge', cast: ['goldilocks', 'babyBear', 'papaBear'] },
    gingerbread: { set: 'bakery', prop: 'oven-closed', cast: ['gingerbread', 'fox', 'baker'] },
  };
  const SETS = [['island', 'farm', 'forest', 'castle'], ['island', 'farm', 'forest', 'castle', 'cottage', 'bakery', 'meadow', 'riverbank', 'theatre'], ['island', 'moon', 'sea', 'farm', 'forest', 'castle', 'cottage', 'bakery', 'meadow', 'riverbank', 'theatre']];

  // Tunes everybody knows, in the language of the plays: a note for each step, - holds it
  const TUNES = [
    { ms: 210, notes: 'G4 A4 G4 F4 E4 F4 G4 - D4 E4 F4 - E4 F4 G4 - G4 A4 G4 F4 E4 F4 G4 - D4 - G4 - E4 C4 - -', bass: ['C3', 'G3', 'G3', 'C3', 'C3', 'G3', 'G3', 'C3'] },                     // London Bridge
    { ms: 150, notes: 'C4 - - C4 - - C4 - D4 E4 - - E4 - D4 E4 - F4 G4 - - - - - C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4 G4 - F4 E4 - D4 C4 - - - - -', bass: ['C3', 'G3', 'C3', 'G3', 'C3', 'G3', 'G3', 'C3'], beat: 6 },   // Row, row, row your boat
  ];
  const HZ = (n) => 440 * 2 ** (('C D EF G A B'.indexOf(n[0]) + 12 * (+n[1] + 1) - 69) / 12);

  // ---------- Drawings ----------
  const pic = (body, box = '0 0 100 100') => svg(body).replace('0 0 100 100', box);
  const CURTAIN = svg(p('M10 16H90V92H10Z', '#3b1230') + p('M10 16H47Q46 58 16 70V92H10ZM90 16H53Q54 58 84 70V92H90Z', '#e5383b') + p('M24 18Q22 46 14 60M36 18Q34 44 22 62M76 18Q78 46 86 60M64 18Q66 44 78 62', 'none', 'stroke-width="2.6"') + p('M4 6H96V20Q88 30 80 20Q72 30 64 20Q57 30 50 20Q43 30 36 20Q28 30 20 20Q12 30 4 20Z', sun) + c(16, 71, 5, sun) + c(84, 71, 5, sun));
  const UMBRELLA = `<svg class="puppets-umb" viewBox="0 -28 200 352"><g stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${p('M112 -108V-40L166 186', 'none', 'stroke-width="9"')}${p('M10 -34Q26 -102 112 -106Q198 -102 214 -34Q197 -52 180 -34Q163 -52 146 -34Q129 -52 112 -34Q95 -52 78 -34Q61 -52 44 -34Q27 -52 10 -34Z', pink)}${p('M78 -34Q84 -86 112 -106Q140 -86 146 -34', 'none')}</g></svg>`;
  const HOLE = svg(e(50, 80, 48, 15, '#1d1030') + p('M6 74Q50 56 94 74L88 44Q50 34 12 44Z', '#c98a4b') + p('M36 41L33 66M64 41L67 66', 'none', 'stroke-width="3"'));
  const RAINBOW = `<svg viewBox="0 0 400 220" preserveAspectRatio="none">${['#ff5f6d', '#ff9f45', '#ffcc51', '#7fd66f', '#73bdff', '#aa8bff'].map((f, i) => `<path d="M${22 + i * 13} 230V200A${178 - i * 13} ${170 - i * 13} 0 0 1 ${378 - i * 13} 200V230" fill="none" stroke="${f}" stroke-width="14"/>`).join('')}</svg>`;
  const BOLT = svg(p('M58 -40L22 44H46L28 104L80 28H54L82 -40Z', '#fff27a'));
  // The sets that are only here: the island outside, with its hour, its season and its feast; the moon; the bottom of the sea
  function island(api) {
    const l = window.WorldLight.on(api.date()), s = l.season, green = { winter: '#6fae86', blossom: '#8cc97a', spring: '#7cc86a', summer: '#a9c65e', autumn: '#b9b25a' }[s] || '#7cc86a', leaf = { winter: '#5d9d7c', blossom: '#ffc4dc', spring: '#5fbf5a', summer: '#4fa851', autumn: '#e8873a' }[s] || '#5fbf5a';
    const day = (l.hour - 7) / 12, moon = day < 0 || day > 1, tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-5 0V-34H5V0Z', '#a8743f')}${c(0, -56, 26, leaf)}${c(-20, -42, 18, leaf)}${c(20, -42, 18, leaf)}${s === 'blossom' || s === 'spring' ? [[-20, -44], [0, -64], [18, -46], [4, -44]].map(([a, b]) => c(a, b, 4, '#fff', 'none')).join('') : ''}</g>`;
    const feast = l.feast && (l.feast.id === 'christmas' || l.feast.id === 'kings') ? `${p('M318 232L346 122L374 232Z', '#2f9e6b')}${[[346, 160], [336, 188], [356, 196], [330, 216], [364, 220]].map(([x, y], i) => c(x, y, 5, [red, sun, blue, pink][i % 4])).join('')}${star(346, 118, 13)}`
      : l.feast && l.feast.id !== 'carnival' ? `${p('M322 234L372 222M322 222L372 234', 'none', 'stroke-width="9"')}${p('M346 224Q318 206 338 178Q340 194 348 190Q346 160 362 150Q362 176 372 188Q378 212 346 224Z', '#ff9f45')}${p('M348 220Q336 208 348 194Q360 208 348 220Z', sun, 'stroke="none"')}` : tree(346, 232, 1.25);
    return `<div class="puppets-sky" style="background:linear-gradient(${l.top}, ${l.low} 70%)"></div><svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice"><g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      ${l.night > .4 ? [[90, 40], [150, 66], [210, 30], [262, 58], [300, 26], [120, 92]].map(([x, y]) => c(x, y, 1.8, '#fff', 'none')).join('') : ''}${c(moon ? 268 : 292 - day * 170, moon ? 52 : 74 - Math.sin(day * Math.PI) * 34, 19, moon ? '#fdf6d0' : '#ffe45c')}
      <path d="M-20 196L46 104L92 146L150 84L214 150L272 98L340 156L420 110V210H-20Z" fill="#8fa9dc"/>${s === 'winter' || s === 'blossom' ? '<path d="M150 84L128 108L142 106L152 116L164 104L174 108ZM46 104L28 128L42 124L50 134L62 120Z" fill="#fff"/>' : ''}
      <path d="M-20 190Q120 160 420 188V290H-20Z" fill="${green}"/><g transform="translate(46 4)"><path d="M70 188L78 140H102L110 188Z" fill="#fff3dc"/><path d="M74 142L90 120L106 142Z" fill="#dd6f4c"/><path d="M90 136L58 108M90 136L122 108M90 136L60 166M90 136L120 166" fill="none" stroke-width="6"/><path d="M90 136L58 108M90 136L122 108M90 136L60 166M90 136L120 166" fill="none" stroke="#fff" stroke-width="2"/>${p('M84 188V172H96V188Z', '#8a5a3c')}</g>
      ${tree(24, 214, .95)}${feast}<path d="M-20 232Q200 218 420 232V290H-20Z" fill="${l.dark ? '#b28a58' : '#efcf9c'}"/></g></svg>${l.night > .05 ? `<div class="puppets-sky" style="background:#1c1a58;opacity:${(l.night * .38).toFixed(2)}"></div>` : ''}`;
  }
  const OWN_SETS = {
    moon: () => `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice"><rect width="400" height="280" fill="#241a5e"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 61.8) % 400}" cy="${(i * 37) % 190}" r="${1.4 + (i % 3)}" fill="#fff" opacity="${.5 + (i % 3) * .2}"/>`).join('')}<g stroke="${ink}" stroke-width="3.4" stroke-linejoin="round">
      <circle cx="306" cy="68" r="34" fill="#5bb6e8"/><path d="M280 58q14 -20 30 -12q-2 14 -16 12q-2 12 -14 10zM306 82q18 -14 28 2q-10 16 -24 12z" fill="#7fd66f"/>${p('M92 96L84 128L98 122H114L128 128L120 96Q106 40 92 96Z', '#fff')}${c(106, 88, 9, blue)}${p('M100 124L106 150L112 124Z', '#ff9f45')}
      <path d="M-10 206Q200 176 410 206V290H-10Z" fill="#d9d3ea"/><ellipse cx="80" cy="232" rx="34" ry="9" fill="#b6add2"/><ellipse cx="212" cy="214" rx="22" ry="6" fill="#b6add2"/><ellipse cx="324" cy="242" rx="42" ry="10" fill="#b6add2"/></g></svg>`,
    sea: () => `<svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice"><rect width="400" height="280" fill="#1f86bd"/><path d="M60 0L20 280H120L130 0ZM210 0L220 280H320L270 0Z" fill="#fff" opacity=".1"/><g stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
      ${p('M-10 226Q100 200 200 224T410 214V290H-10Z', '#f4d9a0')}${p('M40 232Q22 190 44 160Q62 128 42 96M66 236Q84 204 68 178', 'none', 'stroke-width="13"')}${line('M40 232Q22 190 44 160Q62 128 42 96M66 236Q84 204 68 178', '#4fc27a', 7)}${p('M334 228V176M334 204L308 180V160M334 192L362 168V148', 'none', 'stroke-width="19"')}${line('M334 228V176M334 204L308 180V160M334 192L362 168V148', '#ff7f9f', 12)}
      ${p('M150 74Q180 46 214 74L236 56V96L214 80Q180 106 150 74Z', '#ffb347')}${c(166, 71, 3.4, ink, 'none')}${p('M286 116Q306 98 328 116L344 104V132L328 120Q306 136 286 116Z', violet)}${c(297, 114, 2.8, ink, 'none')}${star(212, 246, 16, '#ff9f45')}</g>${[[110, 60, 7], [122, 90, 5], [262, 40, 8], [272, 74, 5], [250, 150, 6]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#ffffff44" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`,
  };

  // Where each one is, in % of the hall (the middle of its feet): far, all together in the stalls; near, at work round the stage
  const NEAR = {
    up: { light: [10, 25], rain: [35.5, 23], fly: [63.5, 23], wind: [8.5, 62], thunder: [91.5, 73], trap: [24, 88.5], prompter: [50, 88], tailor: [76, 88.5], drum: [11, 99.4], music: [37, 99.4], painter: [63, 99.4], usher: [89, 99.4] },
    side: { light: [6.5, 32], rain: [38.5, 28], fly: [61.5, 28], wind: [6.5, 77], thunder: [93.5, 79], painter: [6.5, 99.5], drum: [21, 99.5], trap: [35.5, 99.5], prompter: [50, 99.5], music: [64.5, 99.5], tailor: [79, 99.5], usher: [93.5, 99.5] },
  };
  const FAR = { up: (i) => (i < 6 ? [8.8 + i * 16.5, 98.4] : [12 + (i - 6) * 15.2, 84.4]), side: (i) => (i < 6 ? [9 + i * 16.4, 98.6] : [14 + (i - 6) * 14.4, 78.4]) };
  const GUESTS = { up: [[8.5, 43.5], [91.5, 43], [91.5, 58]], side: [[6.5, 54.5], [93.5, 56], [81, 31]] };      // where the visitors watch from, near
  const guestCss = (where) => GUESTS[where].map(([x, y], i) => `.puppets-near ~ .w-guest:nth-child(${i + 1} of .w-guest) { left: ${x}% !important; top: ${y}% !important; width: ${where === 'up' ? 'min(16%, 84px)' : 'min(11.4%, 18dvh)'} !important; }`).join(' ');

  const css = `
  .puppets-w { position: absolute; inset: 0; container-type: size; overflow: hidden; overflow: clip; user-select: none; -webkit-user-select: none; background: #3a1330; --sh: 78cqh; --far: .64; --fy: 4.5cqh; --z: clamp(56px, min(17.4cqw, 14cqh), 100px); --cam: 1.15s cubic-bezier(.6, 0, .25, 1); }
  .puppets-w button { font: inherit; touch-action: manipulation; }
  .puppets-w svg { overflow: visible; }

  /* the hall she sees from afar: the walls, the carpet; everything that is not the stage leaves when the camera comes closer */
  .puppets-wall { position: absolute; inset: 0; background: radial-gradient(ellipse 70% 46% at 50% 26%, #ffc46b66, #0000), radial-gradient(circle at 50% 0, #0000 5px, #ffffff0d 6px 8px, #0000 9px) 0 0 / 24px 30px, repeating-linear-gradient(90deg, #8a2947 0 18px, #7d2340 18px 36px); }
  .puppets-wall::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; top: calc(var(--fy) + var(--sh) * var(--far) - 8px); background: linear-gradient(#5a2a3d, #35172b); border-top: 5px solid ${ink}; box-shadow: inset 0 7px 0 #a8683a, inset 0 10px 0 ${ink}; }
  .puppets-wall::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; top: calc(var(--fy) + var(--sh) * var(--far) + 7px); background: linear-gradient(#d23a4c, #a3243c); clip-path: polygon(36% 0, 64% 0, 96% 100%, 4% 100%); opacity: .8; }
  .puppets-house { position: absolute; left: 0; top: 0; width: 100%; height: var(--sh); z-index: 3; transform-origin: 50% 0; transform: translateY(var(--fy)) scale(var(--far)); transition: transform var(--cam); }
  .puppets-near .puppets-house { transform: none; }
  .puppets-arch { position: absolute; inset: -26px -26px -14px; border: 26px solid #f4b62c; border-bottom: 16px solid #a8683a; border-radius: 34px 34px 6px 6px; box-shadow: 0 0 0 5px ${ink}, inset 0 0 0 5px ${ink}, 0 8px 0 5px #00000040; pointer-events: none; }
  .puppets-arch::before { content: ''; position: absolute; inset: -15px -15px auto; height: calc(100% + 22px); border-radius: 24px 24px 0 0; background: radial-gradient(circle, #fff6c8 0 4px, #ff9f1c 5px 6px, #0000 7px) 0 0 / 34px 34px round; -webkit-mask: linear-gradient(#000, #000) top / 100% 10px no-repeat, linear-gradient(#000, #000) left / 10px 100% no-repeat, linear-gradient(#000, #000) right / 10px 100% no-repeat; mask: linear-gradient(#000, #000) top / 100% 10px no-repeat, linear-gradient(#000, #000) left / 10px 100% no-repeat, linear-gradient(#000, #000) right / 10px 100% no-repeat; }
  .puppets-frame { position: absolute; inset: 0; overflow: hidden; overflow: clip; border-bottom: 6px solid #7a421c; box-shadow: 0 3px 0 ${ink}; background: #2a0e1b; box-sizing: border-box; }
  .puppets-stage { position: absolute; inset: 0; touch-action: none; cursor: grab; }

  /* the game's own string stage */
  .puppets-w :is(.m-backdrop, .m-bg-layer, .m-props, .m-actors, .m-strings, .m-fx, .puppets-sky) { position: absolute; inset: 0; pointer-events: none; }
  .puppets-w :is(.m-backdrop > svg, .m-bg-layer > svg, .m-strings) { position: absolute; inset: 0; width: 100%; height: 100%; }
  .m-props-back { z-index: 2; } .m-actors { z-index: 4; } .m-props-front { z-index: 5; } .m-strings { z-index: 6; } .m-fx { z-index: 8; }
  .puppets-w .m-bg-out { animation: puppets-out .65s ease-in-out forwards; } .puppets-w .m-bg-in { animation: puppets-in .65s ease-in-out forwards; }
  @keyframes puppets-out { to { transform: translateX(-100%); } } @keyframes puppets-in { from { transform: translateX(100%); } }
  .puppets-w .m-actor { position: absolute; left: 0; top: 0; aspect-ratio: 200 / 352; will-change: transform; }
  .puppets-w .m-actor::before { content: ''; position: absolute; left: 14%; right: 14%; bottom: 2%; height: 6%; border-radius: 50%; background: #1b103040; }
  .puppets-w .m-body { position: relative; width: 100%; height: 100%; transform-origin: 50% 82%; }
  .puppets-w .m-burst { position: absolute; font-size: 2rem; translate: -50% -50%; animation: puppets-burst 1.1s ease-out forwards; }
  @keyframes puppets-burst { from { transform: scale(.4); } to { transform: translateY(-90%) scale(1.35); opacity: 0; } }
  .puppets-w .m-demo-finger { position: absolute; font-size: 3rem; translate: -30% -10%; transition: left .6s ease-in-out, top .45s ease-in-out; z-index: 9; }
  .puppets-w .play-prop { position: absolute; } .puppets-w .play-prop svg { width: 100%; height: 100%; display: block; }
  .puppets-w .prop-giant-turnip { right: 2%; bottom: 8%; height: 56%; aspect-ratio: 180 / 230; } .puppets-w .prop-soil { right: 0; bottom: 2%; height: 18%; aspect-ratio: 210 / 68; }
  .puppets-w .prop-big-house { left: 14%; bottom: 6%; width: 66%; height: 78%; } .puppets-w .prop-big-oven { left: 16%; bottom: 8%; height: 52%; aspect-ratio: 1; }
  .puppets-w .prop-front-wide { left: 50%; bottom: 0; transform: translateX(-50%); width: min(72%, 340px); } .puppets-w .prop-front-wide svg { height: auto; }
  .face-flush { opacity: 0; }
  .puppets-in, .puppets-look { position: relative; width: 100%; height: 100%; transform-origin: 50% 90%; } .puppets-look > svg { display: block; width: 100%; height: 100%; }
  .puppets-fall .m-body { clip-path: inset(-80% -70% 5% -70%); } .puppets-fall.m-actor::before { opacity: 0; }
  .puppets-xray .puppets-look { filter: invert(1) hue-rotate(180deg) saturate(1.6) brightness(1.2); }
  .puppets-umb { position: absolute; inset: 0; width: 100%; height: 100%; transform-origin: 80% 58%; transform: scale(0); transition: transform .4s cubic-bezier(.3, 1.6, .5, 1); }
  .puppets-wet .puppets-umb { transform: none; }
  /* they blink, look at whoever is at work and open their eyes wide when it thunders */
  .puppets-w .m-actor .eyes { transform-box: fill-box; transform-origin: center; animation: puppets-wink 4.9s var(--bl, 0s) infinite; transition: scale .12s; } @keyframes puppets-wink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
  .puppets-pup { transition: transform .22s ease-out; } .puppets-boo.m-actor .eyes { animation: none; scale: 1.34; }

  /* what the company does on it. What falls and blows goes behind the puppets, so that they are always clear */
  .puppets-fx { position: absolute; inset: 0; pointer-events: none; }
  .puppets-bow { z-index: 1; opacity: 0; transition: opacity .8s; } .puppets-bow svg { width: 100%; height: 100%; } .puppets-rainbow .puppets-bow { opacity: .9; }
  .puppets-fall-in { z-index: 3; overflow: clip; opacity: 0; transition: opacity .5s; } .puppets-close { z-index: 7; }
  .puppets-rain .puppets-fall-in { opacity: 1; } .puppets-rain .puppets-close { opacity: .75; } .puppets-windy .puppets-fall-in { transform: skewX(24deg) scaleX(1.4); transition: transform .6s, opacity .5s; }
  .puppets-fall-in i { position: absolute; left: var(--x); top: -12%; width: 4px; height: 24px; border-radius: 4px; background: #9fdcff; box-shadow: 0 0 0 1px #3f8fc455; animation: puppets-drop var(--t) var(--d) linear infinite paused; }
  .puppets-rain .puppets-fall-in i { animation-play-state: running; }
  .puppets-snow .puppets-fall-in i { width: 13px; height: 13px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1.5px #9db8d8; animation-duration: calc(var(--t) * 3.6); }
  .puppets-stars .puppets-fall-in i { width: auto; height: auto; background: none; box-shadow: none; animation-duration: calc(var(--t) * 3); } .puppets-stars .puppets-fall-in i::before { content: '★'; color: #ffd84d; font-size: 25px; line-height: 1; text-shadow: 0 0 3px #b56a00, 0 0 8px #ffb300; }
  @keyframes puppets-drop { to { transform: translateY(112cqh); } }
  .puppets-gust { z-index: 3; } .puppets-gust i { position: absolute; top: var(--y); left: -14%; font-style: normal; font-size: 1.8rem; animation: puppets-gust var(--t) linear forwards; }
  @keyframes puppets-gust { to { transform: translate(128cqw, 40px) rotate(700deg); } }
  /* the spotlight: a soft dusk on the set (the puppets hardly notice it), and a warm round light that comes from the firefly's lamp */
  .puppets-dusk, .puppets-dim { position: absolute; inset: -100%; pointer-events: none; opacity: 0; transition: opacity .5s; will-change: transform; } .puppets-lit :is(.puppets-dusk, .puppets-dim) { opacity: 1; }
  .puppets-dusk { z-index: 3; background: radial-gradient(circle, #fff3b84d 0, #ffe89a3d calc(var(--r) * .8), #261c6078 calc(var(--r) * 1.5), #1d165088 calc(var(--r) * 2.4)); }
  .puppets-dim { z-index: 7; background: radial-gradient(circle, #fff0a52e 0 calc(var(--r) * .82), #ffe27a00 calc(var(--r) * 1.08), #1d165026 calc(var(--r) * 1.5)); }
  .puppets-cone { position: absolute; left: 0; top: 0; width: 100px; height: calc(var(--r) * 1.7); margin-top: calc(var(--r) * -.85); z-index: 7; transform-origin: 0 50%; clip-path: polygon(0 44%, 100% 0, 100% 100%, 0 56%); background: linear-gradient(90deg, #fff3a8b0, #fff3a80f); opacity: 0; transition: opacity .4s; pointer-events: none; } .puppets-lit .puppets-cone { opacity: .62; }
  .puppets-beam { position: absolute; left: 0; top: 0; width: calc(var(--r) * 2.7); height: calc(var(--r) * 2.7); margin: calc(var(--r) * -1.35); border-radius: 50%; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .5s; background: radial-gradient(circle, var(--c) 0 48%, #0000 70%); }
  .puppets-lit.puppets-gold .puppets-beam { opacity: .62; }
  .puppets-flash { z-index: 9; background: #fff; opacity: 0; }
  .puppets-bolt { position: absolute; top: 0; width: 30%; height: 58%; margin-left: -15%; z-index: 7; pointer-events: none; } .puppets-bolt svg { width: 100%; height: 100%; }
  .puppets-hole { position: absolute; z-index: 2; pointer-events: none; transform-origin: 50% 80%; translate: -50% -76%; aspect-ratio: 1; } .puppets-hole svg { width: 100%; height: 100%; }
  .puppets-talk { position: absolute; inset: 0; z-index: 60; pointer-events: none; }
  .puppets-say { position: absolute; left: 0; top: 0; max-width: min(66cqw, 330px); width: max-content; padding: 6px 13px; background: #fff; color: ${ink}; border: 3px solid ${ink}; border-radius: 17px; font-weight: 700; font-size: min(1.2rem, 27px); line-height: 1.15; text-align: center; box-sizing: border-box; }
  .puppets-say::after { content: ''; position: absolute; left: var(--tail, 50%); bottom: -11px; width: 14px; height: 14px; margin-left: -8px; background: #fff; border: solid ${ink}; border-width: 0 3px 3px 0; rotate: 45deg; }

  /* the curtain, its feet left free so that who is behind can be seen; above it, a bulb for each job done tonight */
  .puppets-cur { position: absolute; top: 0; bottom: 9%; width: 51%; z-index: 11; pointer-events: none; transition: transform 1.2s cubic-bezier(.6, 0, .3, 1); background: linear-gradient(#0000 70%, #5b0e2055), repeating-linear-gradient(90deg, #e03a47 0 16px, #a51f33 16px 25px, #c62c3c 25px 34px); border-bottom: 13px solid ${sun}; box-shadow: 0 3px 0 ${ink}, inset 0 -3px 0 ${ink}; }
  .puppets-cur:first-of-type { left: 0; } .puppets-cur.puppets-r { right: 0; }
  .puppets-open .puppets-cur { transform: translateX(-89%); } .puppets-open .puppets-cur.puppets-r { transform: translateX(89%); }
  .puppets-top { position: absolute; left: 0; right: 0; top: 0; height: 18px; z-index: 12; display: flex; justify-content: space-evenly; align-items: center; pointer-events: none; background: #c22a3a; border-bottom: 3px solid ${ink}; }
  .puppets-top::after { content: ''; position: absolute; left: 0; right: 0; top: 100%; height: 11px; margin-top: 2px; background: radial-gradient(circle at 15px -3px, ${sun} 0 10px, ${ink} 10.6px 13px, #0000 13.6px) 0 0 / 30px 12px; }
  .puppets-top i { position: relative; z-index: 1; width: 12px; height: 12px; border-radius: 50%; border: 2px solid ${ink}; background: #7a2433; box-sizing: border-box; }
  .puppets-top i.on { background: #ffe45c; box-shadow: 0 0 8px 3px #ffe45caa; } .puppets-full .puppets-top i { animation: puppets-blink .5s steps(2) infinite; animation-delay: var(--d); }
  @keyframes puppets-blink { 50% { background: #ff6fb5; } }

  /* the orchestra pit comes up in front of the stage, with its footlights */
  .puppets-pit { position: absolute; left: -4%; right: -4%; bottom: 0; height: calc(100cqh - var(--sh) + 5px); z-index: 6; pointer-events: none; transform: translateY(130%); transition: transform var(--cam); border-radius: 50% 50% 0 0 / 16px 16px 0 0; background: linear-gradient(#b5713a 0 9px, ${ink} 9px 12px, #4a2150 12px, #2a1230); border-top: 3px solid ${ink}; }
  .puppets-pit::before { content: ''; position: absolute; left: 3%; right: 3%; top: -13px; height: 12px; background: radial-gradient(circle at 50% 100%, #fff3b0 0 5px, #ffb92e 6px 7px, ${ink} 7.5px 9px, #0000 9.6px) 0 0 / 30px 12px round; }
  .puppets-near .puppets-pit { transform: none; }
  .puppets-aud { position: absolute; left: 50%; bottom: calc(100cqh - var(--sh) - 9cqh); width: min(100%, 78cqh); aspect-ratio: 360 / 104; translate: -50% 0; z-index: 7; pointer-events: none; opacity: 0; transform: translateY(70%); transition: transform .7s cubic-bezier(.3, 1.4, .5, 1), opacity .3s; }
  .puppets-aud svg { width: 100%; height: 100%; } .puppets-aud svg > rect { display: none; } .puppets-w:not(.puppets-clap) .puppets-aud { filter: brightness(.6) saturate(.85); } .puppets-near.puppets-seated .puppets-aud { transform: none; opacity: 1; }
  .puppets-aud > span { position: absolute; bottom: 34%; width: 14%; line-height: 0; }
  .puppets-aud .aud-arm-l, .puppets-aud .aud-arm-r { opacity: 0; } .puppets-clap .puppets-aud :is(.aud-arm-l, .aud-arm-r) { opacity: 1; } .puppets-clap .puppets-aud :is(.aud-char, span) { animation: puppets-clap .38s ease-in-out infinite; animation-delay: var(--d); }
  @keyframes puppets-clap { 50% { transform: translateY(-9px); } }

  /* the company: each one runs from the stalls to its place, and back when the curtain falls */
  .puppets-crew { position: absolute; inset: 0; z-index: 20; pointer-events: none; }
  .puppets-crew > div { position: absolute; left: 0; top: 0; width: var(--z); height: var(--z); z-index: calc(var(--y) * 1); translate: calc(var(--x) * 1cqw - 50%) calc(var(--y) * 1cqh - 100%); transition: opacity .4s; }
  .puppets-moves .puppets-crew > div { transition: translate 1s cubic-bezier(.5, -.1, .3, 1.08) var(--d), opacity .4s; }   /* only when the camera moves: a turn of the phone puts them in their place at once */
  .puppets-crew .w-prize { position: relative; z-index: 2; width: 100%; pointer-events: auto; transition: rotate .4s; }
  .puppets-crew > div::before { content: ''; position: absolute; left: 6%; right: 6%; bottom: -3px; height: 17%; border-radius: 50%; background: #1b0d2a66; }
  .puppets-crew > div::after { content: ''; position: absolute; left: 50%; bottom: -4%; width: 128%; height: 122%; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle, #fff0a0e6 0 30%, #ffd84d80 48%, #0000 70%); opacity: 0; transition: opacity .25s; }
  .puppets-crew > .puppets-on::after { opacity: 1; } .puppets-w:not(.puppets-calm) .puppets-crew > .puppets-on::after { animation: puppets-work .5s ease-in-out infinite alternate; } @keyframes puppets-work { to { opacity: .55; } }
  .puppets-near .puppets-crew > div:has(.w-lv0, .w-away) { opacity: 0; } .puppets-near .puppets-crew :is(.w-lv0, .w-away) { pointer-events: none; }
  .puppets-perch { position: absolute; left: 0; bottom: -7px; width: 100%; opacity: 0; transition: opacity .3s; pointer-events: none; } .puppets-near .puppets-perch { opacity: 1; transition-delay: .7s; } .puppets-perch svg { display: block; width: 100%; }
  .puppets-near [data-seat]:is([data-seat=light], [data-seat=rain], [data-seat=fly], [data-seat=wind], [data-seat=thunder])::before { opacity: 0; }
  .puppets-near [data-seat=fly]:not(.puppets-on) .w-prize { rotate: 180deg; }
  .puppets-crew .w-shadow .w-pic, .puppets-crew .w-lv0 .w-pic { filter: none; }
  .puppets-crew .w-pic.w-l3:not(.w-own) > svg:first-child { filter: none; } .puppets-crew .w-gilt { display: none; }
  .puppets-crew .w-pic.w-l3:not(.w-own)::after { color: #fff; font-size: 20px; animation: puppets-glint 11s calc(var(--i) * -2.9s) ease-in-out infinite; }
  @keyframes puppets-glint { 0%, 91%, 100% { transform: scale(.2) rotate(0); opacity: 0; } 95% { transform: scale(1.2) rotate(60deg); opacity: 1; } }

  /* on the walls: the boxes of the visitors, the stage door with its posters, the mirror of the dressing room */
  .puppets-box, .puppets-door, .puppets-room { position: absolute; left: 0; top: 0; translate: calc(var(--x) * 1cqw - 50%) calc(var(--y) * 1cqh - 100%); }
  .puppets-box { width: var(--w); z-index: 4; pointer-events: none; transition: opacity .4s; --w: min(20cqw, 96px, 17dvh); translate: calc(var(--x) * 1cqw - 50%) calc(var(--y) * 1cqh - 86%); } .puppets-box svg { display: block; width: 100%; }
  .puppets-near .puppets-box { opacity: 0; } .puppets-near .puppets-box.puppets-taken { opacity: 1; z-index: 19; --w: min(16cqw, 84px); }
  .puppets-moves .puppets-box { transition: translate var(--cam), opacity .4s; } .puppets-moves ~ .w-guest { transition: left 1.15s, top 1.15s, width 1.15s; } @media not (min-aspect-ratio: 1/1) { ${guestCss('up')} } @media (min-aspect-ratio: 1/1) { ${guestCss('side')} }
  .puppets-door, .puppets-room { width: clamp(58px, 17cqw, 104px); padding: 0; background: none; border: 0; line-height: 0; z-index: 5; transition: opacity .35s, scale .5s; } .puppets-door:active, .puppets-room:active { scale: .94; }
  .puppets-near :is(.puppets-door, .puppets-room) { opacity: 0; pointer-events: none; visibility: hidden; transition: opacity .35s, visibility 0s .35s; }
  .puppets-door svg, .puppets-room > svg { display: block; width: 100%; }
  .puppets-room > span { position: absolute; left: 17%; right: 17%; top: 10%; height: 62%; overflow: hidden; border-radius: 45% 45% 8px 8px; } .puppets-room > span svg { display: block; width: 100%; margin-top: 8%; }
  .puppets-door small { position: absolute; right: -4px; top: -6px; min-width: 25px; padding: 4px 5px; border-radius: 14px; background: #ff6fb5; color: #fff; border: 2.5px solid ${ink}; font-size: min(.85rem, 18px); line-height: 1; font-weight: 700; box-sizing: border-box; }

  /* the rope: in the middle of the curtain when it is time to pull it; at the side of the stage during the show */
  .puppets-rope { position: absolute; left: 0; top: 0; width: 92px; height: 38cqh; z-index: 30; padding: 0; background: none; border: 0; display: flex; flex-direction: column; align-items: center; color: ${ink}; translate: calc(50cqw - 50%) 0; transform-origin: 50% 0; } .puppets-moves .puppets-rope { transition: translate var(--cam), height var(--cam); }
  .puppets-near .puppets-rope { translate: calc(100cqw - 78%) 0; height: 28.5cqh; }
  .puppets-rope i { flex: 1; min-height: 0; width: 9px; border: 2.5px solid ${ink}; border-top: 0; border-bottom: 0; background: repeating-linear-gradient(-35deg, #ffd84d 0 5px, #d98f1e 5px 8px); }
  .puppets-rope span { flex: none; width: 46px; height: 58px; margin-top: -4px; } .puppets-rope svg { display: block; width: 100%; height: 100%; }
  .puppets-rope b { position: absolute; bottom: 60px; padding: 5px 12px; background: linear-gradient(#ffe88a, #ffc21a); border: 3px solid ${ink}; border-radius: 13px; box-shadow: 0 3px 0 ${ink}; font-size: min(1.25rem, 27px); line-height: 1.1; white-space: nowrap; transition: opacity .3s; } .puppets-near .puppets-rope b { opacity: 0; }
  .puppets-w:not(.puppets-near) .puppets-rope { animation: puppets-ring 1.9s ease-in-out infinite; } @keyframes puppets-ring { 0%, 55%, 100% { transform: none; } 14% { transform: rotate(4deg); } 30% { transform: rotate(-4deg); } 44% { transform: rotate(2deg); } }

  /* the dressing room and the façade: two places, drawn */
  .puppets-panel { position: absolute; inset: 0; z-index: 130; display: flex; flex-direction: column; color: ${ink}; overflow: hidden auto; }
  .puppets-panel[hidden] { display: none; } body:has(.puppets-panel:not([hidden])) :is(.w-say, .w-guest) { visibility: hidden; }
  .puppets-panel button { color: ${ink}; font-weight: 700; padding: 0; }
  .puppets-head { flex: none; position: relative; z-index: 3; display: flex; align-items: center; gap: 8px; padding: 6px 8px 4px; }
  .puppets-head b { flex: 1; min-width: 0; padding: 7px 12px; text-align: center; font-size: min(1.15rem, 25px); line-height: 1.08; border: 3px solid ${ink}; border-radius: 13px; background: linear-gradient(#fff6d8, #ffe08a); }
  .puppets-head button { flex: none; width: 48px; height: 46px; font-size: 1.2rem; line-height: 1; background: #fff; border: 3px solid ${ink}; border-radius: 14px; }

  .puppets-in-room { background: linear-gradient(#0000 68%, #7b4a35 68% calc(68% + 4px), #a86b46 calc(68% + 4px)), radial-gradient(circle at 12px 12px, #ffffff40 0 4px, #0000 5px) 0 0 / 34px 34px, linear-gradient(#f7a9b8, #ef8fa6); }
  .puppets-side { flex: 1; min-height: 0; display: grid; grid-template: minmax(120px, 1.5fr) minmax(104px, 1fr) minmax(104px, 1fr) / minmax(0, 1fr); gap: 4px; padding-bottom: 5px; }
  .puppets-mirror { min-height: 0; margin: 2px 12px 4px; padding: 19px; border-radius: 26px; border: 4px solid ${ink}; background: radial-gradient(circle, #fffbe0 0 4px, #ffc93c 5px 6.5px, ${ink} 7px 8.5px, #0000 9px) 0 0 / 27px 27px round, linear-gradient(#e0913f, #b9682a); }
  .puppets-mirror > div { position: relative; height: 100%; display: flex; justify-content: center; gap: 3%; padding: 5px 5px 0; box-sizing: border-box; border: 3px solid ${ink}; border-radius: 12px; overflow: hidden; background: linear-gradient(115deg, #0000 28%, #ffffff66 28% 36%, #0000 36% 41%, #ffffff55 41% 44%, #0000 44%), linear-gradient(#cfeefc, #a9d8ef 78%, #c98a5c 78%); }
  .puppets-mirror button { position: relative; flex: 0 1 32%; min-width: 0; height: 100%; background: none; border: 0; } .puppets-mirror button svg { position: absolute; left: 0; bottom: 4%; display: block; width: 100%; height: auto; max-height: 96%; }
  .puppets-mirror button::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 15%; border-radius: 50%; background: #0002; } .puppets-mirror button.on::before { top: -8px; height: auto; border-radius: 0; clip-path: polygon(34% 0, 66% 0, 100% 93%, 80% 100%, 20% 100%, 0 93%); background: linear-gradient(#fff8c4f2, #ffe16ab0); }
  .puppets-rail { position: relative; min-height: 0; }
  .puppets-rail::before { content: ''; position: absolute; left: -6px; right: -6px; top: 7px; height: 9px; background: linear-gradient(#e6a35c, #9c5a2a); border: 3px solid ${ink}; }
  .puppets-rail > div { position: relative; height: 100%; display: flex; gap: 2px; overflow: auto hidden; scrollbar-width: none; overscroll-behavior-x: contain; padding: 0 10px; box-sizing: border-box; } .puppets-rail > div::-webkit-scrollbar { display: none; }
  .puppets-rail button { position: relative; flex: none; width: clamp(66px, 20.5cqw, 96px); height: 100%; background: none; border: 0; transform-origin: 50% 10px; }
  .puppets-rail button > svg { display: block; position: absolute; left: 6%; width: 88%; top: 27px; height: calc(100% - 31px); } .puppets-rail button > .puppets-hook { left: 50%; top: 3px; width: 46px; height: 28px; margin-left: -23px; }
  .puppets-rail button:active { rotate: 5deg; } .puppets-rail button.on::before { content: ''; position: absolute; left: 2%; right: 2%; top: 22px; bottom: 0; border-radius: 16px; background: radial-gradient(closest-side, #fff6bdf5 40%, #ffe27ac0 75%, #ffe27a00); }
  .puppets-rail button.on::after { content: '✓'; position: absolute; right: 5px; bottom: 5px; width: 23px; height: 23px; border-radius: 50%; border: 2px solid ${ink}; background: #2f9e6b; color: #fff; font-size: 15px; line-height: 23px; }
  .puppets-swing > div > button { animation: puppets-hang .9s ease-out calc(var(--k) * 40ms) both; } @keyframes puppets-hang { 0% { transform: rotate(11deg); } 40% { transform: rotate(-7deg); } 70% { transform: rotate(3deg); } 100% { transform: none; } }

  .puppets-out { background: linear-gradient(var(--sky1), var(--sky2) 26%); }
  .puppets-out::before { content: ''; position: absolute; z-index: 0; left: 0; right: 0; top: 34px; bottom: 0; background: linear-gradient(#0000 calc(100% - 20px), ${ink} calc(100% - 20px) calc(100% - 17px), var(--floor) calc(100% - 17px)), radial-gradient(#ffffff16 30%, #0000 31%) 0 0 / 46px 24px, linear-gradient(var(--wall), var(--wall2)); border-top: 4px solid ${ink}; }
  .puppets-out .puppets-head b { border-radius: 16px; background: radial-gradient(circle, #fff7c4 0 3px, #ffb92e 4px 5px, #0000 6px) 0 0 / 17px 17px round, #b3243c; padding: 13px 14px; color: #fff; text-shadow: 0 2px 0 ${ink}; } .puppets-out .puppets-head b span { display: block; margin: 0; padding: 4px 6px; border-radius: 9px; background: #8f1a31; }
  .puppets-fronts { position: relative; z-index: 1; flex: 1 1 auto; min-height: 236px; display: grid; grid-template: repeat(2, minmax(0, 1fr)) / repeat(2, minmax(0, 1fr)); gap: 15px 12px; padding: 13px 13px 8px; }
  .puppets-bill { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; padding: 5px 5px 0 !important; box-sizing: border-box; text-align: center; color: #fff !important; background: linear-gradient(155deg, var(--a), var(--b)); border: 5px solid #f0b429; border-radius: 9px; outline: 3px solid ${ink}; box-shadow: inset 0 0 0 3px ${ink}, 0 7px 0 3px #0003; }
  .puppets-bill::before { content: ''; position: absolute; left: 50%; top: -17px; width: 40px; height: 13px; margin-left: -20px; border: 3px solid ${ink}; border-radius: 12px 12px 3px 3px; background: #ffd84d; box-sizing: border-box; z-index: 3; }
  .puppets-bill::after { content: ''; position: absolute; inset: -4px 0 0; pointer-events: none; background: radial-gradient(ellipse 62% 78% at 50% 0, #fff6bd80, #0000); }
  .puppets-bill b { position: relative; z-index: 2; font-size: min(.88rem, 17px); line-height: 1.05; padding-top: 2px; text-shadow: 0 2px 2px #0008; } .puppets-bill > span { flex: 1; min-height: 0; width: 100%; display: flex; justify-content: center; } .puppets-bill > span svg { min-width: 0; max-width: 50%; height: 100%; aspect-ratio: 200 / 352; }
  .puppets-bill em { position: absolute; z-index: 2; right: 5px; bottom: 3px; font-style: normal; font-size: .85rem; line-height: 1.2; }
  /* not performed yet: they peep over a curtain, soon */
  .puppets-bill.off > span { position: absolute; left: 3%; right: 3%; top: 26%; bottom: 34%; width: auto; } .puppets-bill.off > span svg { aspect-ratio: auto; width: 50%; overflow: hidden; } .puppets-bill.off > i { position: absolute; left: 0; right: 0; bottom: 0; height: 36%; border-top: 3px solid ${ink}; background: linear-gradient(${sun} 0 6px, ${ink} 6px 8px, #0000 8px), repeating-linear-gradient(90deg, #e03a47 0 10px, #a51f33 10px 15px, #c62c3c 15px 20px); }
  .puppets-bill.off > u { position: absolute; z-index: 2; left: -4px; right: -4px; bottom: 7%; padding: 4px 2px; text-decoration: none; background: linear-gradient(#ffe88a, #ffc21a); color: ${ink}; border: 3px solid ${ink}; border-radius: 9px; rotate: -4deg; font-size: min(.95rem, 21px); line-height: 1.05; }
  .puppets-nights { position: relative; z-index: 1; flex: none; margin: 0 8px 21px; padding: 4px 0 4px; border: 4px solid ${ink}; border-radius: 12px; background: repeating-linear-gradient(#c98a4f 0 22px, #a9682f 22px 24px); } .puppets-nights h3 { margin: 0 8px 4px; font-size: min(1.05rem, 23px); line-height: 1.1; color: #fff; text-shadow: 0 2px 0 ${ink}; }
  .puppets-nights > div { display: flex; gap: 8px; overflow: auto hidden; scrollbar-width: none; padding: 2px 8px 3px; } .puppets-nights > div::-webkit-scrollbar { display: none; } .puppets-nights p { margin: 0 6px; padding: 7px 10px; background: #fff8e6; border: 3px solid ${ink}; border-radius: 8px; font-weight: 600; font-size: min(1rem, 22px); line-height: 1.2; }
  .puppets-night { position: relative; flex: none; width: 108px; height: 82px; overflow: hidden; background: #2a0e1b; border: 3px solid ${ink}; border-radius: 8px; } .puppets-night:nth-child(odd) { rotate: -1.6deg; } .puppets-night:nth-child(even) { rotate: 1.4deg; }
  .puppets-night .puppets-mini { position: absolute; inset: 0 0 22px; overflow: hidden; } .puppets-mini > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .puppets-mini > span { position: absolute; inset: 12% 6% 0; display: flex; justify-content: center; } .puppets-mini > span svg { width: auto; height: 100%; aspect-ratio: 200 / 352; margin: 0 -3%; }
  .puppets-night small { position: absolute; left: 0; right: 0; bottom: 0; height: 22px; line-height: 22px; background: #fff3d4; font-size: min(.76rem, 14px); white-space: nowrap; }
  .puppets-night small i { display: inline-block; width: 9px; height: 9px; border: 2px solid ${ink}; border-radius: 50%; background: #ffd21f; vertical-align: -1px; }
  .puppets-big { position: relative; z-index: 1; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: 17px 12px 28px; } .puppets-big .puppets-bill { flex: 1; min-height: 0; width: min(100%, 320px); margin: 0 auto; border-width: 8px; }
  .puppets-big .puppets-bill b { font-size: min(1.25rem, 27px); padding-top: 6px; } .puppets-big .puppets-bill em { position: static; font-size: 1.3rem; } .puppets-big .off > u { font-size: min(1.35rem, 30px); }
  .puppets-acts { flex: none; display: flex; gap: 8px; } .puppets-acts button { flex: 1; min-height: 56px; background: linear-gradient(#ffb347, #ff9f1c); border: 3px solid ${ink}; border-radius: 15px; font-size: min(1.05rem, 23px); line-height: 1.05; box-shadow: 0 4px 0 ${ink}; }

  @media (min-aspect-ratio: 1/1) {
    .puppets-w { --sh: 90cqh; --far: .52; --fy: 5cqh; --z: clamp(56px, 19.4cqh, 104px); }
    .puppets-rope { width: 84px; } .puppets-near .puppets-rope { height: 35cqh; translate: calc(94cqw - 50%) 0; } .puppets-rope span { width: 40px; height: 50px; } .puppets-rope b { bottom: 50px; }
    .puppets-box { --w: min(12cqw, 96px, 17dvh); } .puppets-near .puppets-box.puppets-taken { --w: min(11.4cqw, 18dvh); }
    .puppets-door, .puppets-room { width: clamp(56px, 18.4cqh, 120px); }
    .puppets-aud { bottom: calc(100cqh - var(--sh) - 7cqh); width: min(62%, 100cqh); }
    .puppets-pit { left: -2%; right: -2%; }
    .puppets-side { grid-template: minmax(0, 1fr) minmax(0, 1fr) / 45% minmax(0, 1fr); } .puppets-side > * { min-width: 0; } .puppets-mirror { grid-row: 1 / 3; margin-right: 6px; } .puppets-rail button { width: clamp(62px, 15cqw, 100px); }
    .puppets-out::before { top: 22px; } .puppets-out .puppets-head { padding-bottom: 0; } .puppets-out .puppets-head b { padding: 8px 14px; } .puppets-out .puppets-head b span { padding: 1px 6px; }
    .puppets-fronts { min-height: 118px; grid-template: minmax(0, 1fr) / repeat(4, minmax(0, 1fr)); gap: 11px; padding: 15px 12px 8px; } .puppets-nights { margin-bottom: 20px; display: flex; align-items: center; padding: 4px 0; } .puppets-nights h3 { flex: none; width: 82px; margin: 0 4px 0 8px; } .puppets-nights > div { flex: 1; min-width: 0; } .puppets-night { height: 76px; }
    .puppets-bill b { font-size: min(.74rem, 14px); } .puppets-big { flex-direction: row; } .puppets-big .puppets-bill { width: 44%; flex: none; } .puppets-acts { flex: 1; flex-direction: column; justify-content: center; } .puppets-acts button { flex: none; min-height: 62px; }
  }
  @media (prefers-reduced-motion: reduce) { .puppets-w *, .puppets-w *::before, .puppets-w *::after { animation: none !important; transition: none !important; } }`;

  // An empty box of the theatre, where a visitor may be: dark inside, its little curtain and its golden rail
  const BOX = pic(p('M8 108V34Q8 6 50 6Q92 6 92 34V108Z', '#3b1230') + p('M8 60V34Q8 6 50 6Q22 20 20 60ZM92 60V34Q92 6 50 6Q78 20 80 60Z', '#d8323f', 'stroke-width="3"') + p('M0 98H100L92 118H8Z', sun) + p('M18 100L22 116M34 100L36 116M50 100V116M66 100L64 116M82 100L78 116', 'none', 'stroke-width="2.6"'), '0 0 100 118');
  const TASSEL = pic(p('M50 0V16', 'none', 'stroke-width="8"') + p('M28 52L22 116Q50 128 78 116L72 52Z', red) + p('M36 56L33 117M50 56V121M64 56L67 117', 'none', 'stroke-width="3.4"') + p('M24 40H76V54H24Z', sun) + c(50, 26, 19, sun), '0 0 100 126');
  const DOOR = (n) => pic(r(4, 14, 92, 136, 6, '#8a4b1f') + r(14, 24, 72, 126, 4, '#c0392b') + p('M50 24V150', 'none', 'stroke-width="3"') + [[20, 88], [56, 88]].map(([x, y]) => r(x, y, 24, 52, 3, '#a02a22', 'stroke-width="3"')).join('') + c(45, 82, 3, sun) + c(55, 82, 3, sun)
    + (n ? r(18, 32, 28, 42, 2, '#ffb347', 'stroke-width="3"') + r(54, 32, 28, 42, 2, '#8e7bff', 'stroke-width="3"') : r(27, 32, 46, 44, 2, cream, 'stroke-width="3"')) + (n ? c(32, 49, 8, pink) + c(68, 49, 8, mint) + p('M24 66h16M60 66h16', 'none', 'stroke-width="3"') : p('M37 46h26M37 56h26M37 66h16', 'none', 'stroke-width="3"'))
    + p('M-2 16Q50 -16 102 16V24H-2Z', '#e03a47') + p('M10 20L18 6M30 20L34 1M50 20V-1M70 20L66 1M90 20L82 6', 'none', 'stroke-width="3"') + r(-2, 146, 104, 8, 2, '#e6d5b8'), '-4 -4 108 160');
  const GLASS = pic(r(6, 4, 88, 116, 30, '#c9772f') + [[50, 11], [24, 17], [76, 17], [13, 40], [87, 40], [13, 66], [87, 66], [13, 92], [87, 92]].map(([x, y]) => c(x, y, 5.4, '#fff3b0', '#8a4b1f')).join('') + r(20, 20, 60, 92, 22, '#c4e9fa') + p('M0 112H100V124H0Z', '#e0a05a') + r(6, 124, 88, 28, 3, '#b9743c') + p('M50 124V152', 'none', 'stroke-width="3"') + c(42, 138, 3, sun) + c(58, 138, 3, sun) + p('M8 112V98H18V112ZM10 98V90H16V98', '#ff7899', 'stroke-width="3"') + p('M78 112L82 100H92L96 112Z', mint, 'stroke-width="3"'), '-4 -4 108 160');
  // What each one works on, seen only during the show: a swing, a cloud, a trapeze, a ledge on each side
  const ropes = (y) => p(`M16 -400V${y}M84 -400V${y}`, 'none', 'stroke-width="6"') + line(`M16 -400V${y}M84 -400V${y}`, '#e2b36a', 2.6);
  const PERCH = {
    light: pic(ropes(4) + r(2, 2, 96, 14, 5, wood), '0 0 100 18'), fly: pic(ropes(-84) + r(6, -90, 88, 11, 5, wood), '0 0 100 18'),
    rain: pic(p('M50 -400V-60', 'none', 'stroke-width="5"') + p('M8 20Q-8 6 10 -4Q16 -18 34 -10Q50 -22 66 -10Q86 -18 90 -4Q108 6 92 20Z', '#ffffff'), '0 0 100 22'),
    wind: pic(p('M-30 2H96V16H-30Z', wood) + p('M-20 44L62 16', 'none', 'stroke-width="6"'), '0 0 100 18'), thunder: pic(p('M4 2H130V16H4Z', wood) + p('M120 44L38 16', 'none', 'stroke-width="6"'), '0 0 100 18'),
  };
  const HANGER = `<svg class="puppets-hook" viewBox="0 0 100 60"><g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"><path d="M50 30V20Q62 18 60 8Q56 -2 46 4" stroke-width="6"/><path d="M50 30L4 56H96Z" stroke-width="13"/><path d="M50 30L4 56H96Z" stroke="#e2a45c" stroke-width="6"/></g></svg>`;
  const BAR = `<svg class="puppets-hook" viewBox="0 0 100 60"><g fill="none" stroke="${ink}" stroke-linecap="round"><path d="M50 4V20M18 26L8 60M50 26V60M82 26L92 60" stroke-width="3.4"/><path d="M14 24H86" stroke-width="14"/><path d="M14 24H86" stroke="#d99b52" stroke-width="7"/></g></svg>`;

  W.mount('puppets', (stage, api) => {
    const levels = api.levels, seats = {}, side = matchMedia('(min-aspect-ratio: 1/1)');
    const spots = W.def('puppets').spots, way = () => (side.matches ? 'side' : 'up');
    stage.innerHTML = `<style>${css}</style><div class="puppets-w ${api.calm ? 'puppets-calm' : ''}">
      <div class="puppets-wall"></div>${[0, 1, 2].map(() => `<div class="puppets-box">${BOX}</div>`).join('')}
      <button class="puppets-door" aria-label="${M.t(T.door)}"><span></span><small hidden></small></button><button class="puppets-room" aria-label="${M.t(T.who)}">${GLASS}<span></span></button>
      <div class="puppets-house"><div class="puppets-arch"></div><div class="puppets-frame"><div class="puppets-stage"></div>
        <div class="puppets-cur"></div><div class="puppets-cur puppets-r"></div><div class="puppets-top">${prizes.map((x, i) => `<i data-job="${x.id}" style="--d:${(i % 3) * -.17}s"></i>`).join('')}</div></div></div>
      <div class="puppets-pit"></div><div class="puppets-aud"></div>
      <div class="puppets-crew"></div>
      <button class="puppets-rope"><i></i><span data-toy="hop">${TASSEL}</span><b></b></button>
      <div class="puppets-talk"></div>
      <div class="puppets-panel" hidden></div></div>`;
    const $ = (s) => stage.querySelector(s), $$ = (s) => [...stage.querySelectorAll(s)], root = $('.puppets-w'), box = $('.puppets-stage'), rope = $('.puppets-rope'), panel = $('.puppets-panel'), aud = $('.puppets-aud'), door = $('.puppets-door'), room = $('.puppets-room');
    prizes.forEach(({ id }, i) => { const el = document.createElement('div'); el.dataset.seat = id; el.style.cssText = `--i:${(i * 5) % 12};--d:${i * 32}ms`; seats[id] = api.prize(id); el.innerHTML = PERCH[id] ? `<div class="puppets-perch">${PERCH[id]}</div>` : ''; el.appendChild(seats[id]); $('.puppets-crew').appendChild(el); });
    // Those of the pit spread along it: with five or fewer one row is enough, and the stage grows
    const PIT = ['drum', 'trap', 'music', 'prompter', 'painter', 'tailor', 'usher'];
    function workPlaces(w) {
      const at = { ...NEAR[w] }, come = PIT.filter((id) => levels[id] && !api.away.includes(id)), one = w === 'up' && come.length < 6;
      if (one) come.forEach((id, i) => { at[id] = [come.length === 1 ? 50 : 50 + (i - (come.length - 1) / 2) * Math.min(19.5, 100 / come.length), 99.2]; });
      if (one) root.style.setProperty('--sh', '86cqh'); else root.style.removeProperty('--sh');
      if (one) at.thunder = [91.5, 79];
      return at;
    }
    // The camera: near during the show, far when the curtain is down. Everybody has a place in each
    const put = (el, [x, y]) => { el.style.setProperty('--x', x); el.style.setProperty('--y', y); };
    let moving = 0;
    function camera(near) {
      const w = way(), atWork = workPlaces(w);
      if (near !== root.classList.contains('puppets-near')) { root.classList.add('puppets-moves'); clearTimeout(moving); moving = api.after(1600, () => root.classList.remove('puppets-moves')); }
      root.classList.toggle('puppets-near', near);
      prizes.forEach(({ id }, i) => put(seats[id].parentNode, near ? atWork[id] : FAR[w](i)));
      $$('.puppets-box').forEach((el, i) => { const has = i < api.guests.length; el.classList.toggle('puppets-taken', has); el.style.visibility = i < 2 || has ? '' : 'hidden'; put(el, near && has ? GUESTS[w][i] : spots[w][i]); });
      put(door, w === 'up' ? [10, 52.5] : [11, 57]); put(room, w === 'up' ? [90, 52.5] : [89, 57]);
      const tassel = rope.querySelector('span'); if (near) delete tassel.dataset.toy; else tassel.dataset.toy = 'hop';       // nobody goes to play with the rope in the middle of a show
    }
    const turned = () => camera(root.classList.contains('puppets-near'));
    camera(false); side.addEventListener('change', turned);
    rope.lastElementChild.textContent = M.t(T.rope);

    // ---------- What is hers: read from the game, never copied nor changed ----------
    const pups = () => { const a = M.store.get('mellis.puppets', []); return (Array.isArray(a) ? a : []).filter((x) => x && typeof x === 'object' && x.puppet && x.id); };
    const performed = () => { const all = M.store.get('mellis.puppets.plays', {}) || {}, out = {}; for (const k of Object.keys(all)) { const id = k.split('::')[0], x = all[k] || {}; if (PLAYS[id] && (!out[id] || (x.stars || 0) >= (out[id].stars || 0))) out[id] = { ...x, stars: x.stars || 0 }; } return out; };
    const wardrobe = () => {   // no costume, what any puppet can put on, every costume the twins have won, and the ones of the parts of her plays
      const U = window.PuppetUnits, n = {}, done = performed();
      for (const x of pups()) for (const k of Object.keys(x.units || {})) n[k] = Math.max(n[k] || 0, x.units[k] || 0);
      const won = Object.keys(n).filter((k) => n[k] >= 3).map((k) => (k === 'mix' ? U.extraCostumes.magic : (U.get(k) || {}).costume)).filter(Boolean).map((x) => x.id);
      return ['none', 'x:glasses', 'x:hat', 'x:bow', ...won, ...Object.keys(DRESS).filter((k) => done[k]).flatMap((k) => DRESS[k].map((q) => 'r:' + q))];
    };
    const people = () => [...pups().map((x) => 'p:' + x.id), ...(pups().length ? [] : ['helper']), ...FOLK, ...Object.keys(COME).filter((k) => performed()[k]).flatMap((k) => COME[k])];
    // One who acts: { w: who, c: costume }; no c: as they always go. The costumes of her puppets go on the tale ones too
    const parsed = document.createElement('div'), inner = (html, q) => { parsed.innerHTML = html; const el = parsed.querySelector(q); return el ? el.innerHTML : ''; };
    const looks = {};
    function look({ w, c: on }) {
      const key = w + '|' + (on || '') + '|' + (w.startsWith('p:') ? JSON.stringify((pups().find((x) => 'p:' + x.id === w) || {}).puppet || 0) : '');
      if (looks[key]) return looks[key];
      const PA = window.PuppetPlayArt, A = window.PuppetArt, mine = w.startsWith('p:') && pups().find((x) => 'p:' + x.id === w), kind = (on || '').slice(0, 2), what = (on || '').slice(2);
      let out;
      if (mine) {
        const q = { ...mine.puppet };
        if (kind === 'r:') out = PA.castSVG(what, { ...mine, puppet: q });
        else { if (kind === 'x:') { q.extra = what; q.costume = 'none'; } else if (on) q.costume = on; out = A.puppetSVG(q, null, { marionette: true }); }
      } else {
        out = PA.castSVG(w.startsWith('p:') ? 'helper' : w, null);
        const layer = !on || on === 'none' ? '' : kind === 'x:' ? inner(A.puppetSVG({ extra: what }, null, { marionette: true }), '.extra') : kind === 'r:' ? ['.role-head', '.role-face'].map((q) => inner(PA.castSVG(what, { puppet: { colour: 'pink' } }), q)).join('') : (window.PuppetUnits.costume(on) || {}).svg || '';
        if (layer) { parsed.innerHTML = out; const up = parsed.querySelector('.upper'); up.insertAdjacentHTML('beforeend', `<g>${layer}</g>`); out = parsed.innerHTML; }
      }
      return (looks[key] = out);
    }
    const known = (x) => x && typeof x.w === 'string' && (people().includes(x.w) || FOLK.includes(x.w) || x.w === 'player' || Object.values(COME).flat().includes(x.w));
    function firstCast() { const mine = pups().slice(0, 2).map((x) => ({ w: 'p:' + x.id })); return mine.length ? [...mine, { w: 'pig3' }].slice(0, 3) : [{ w: 'helper' }, { w: 'pig3' }]; }

    // ---------- Tonight ----------
    let S = null, cast = [], set = 'island', prop = '', open = false, busy = false, used = new Set(), gone = false, tune = 0, run = 0;
    const lit = new Set();                                        // who is at work now
    const lv = (id) => levels[id] || 0;
    const setOf = (name) => (name === 'island' ? island(api) : OWN_SETS[name] ? OWN_SETS[name]() : window.PuppetPlayArt.backdropSVG(name));
    const actors = () => (S ? [...S.actors.values()] : []);
    const inOf = (a) => a.el.querySelector('.puppets-in');
    const places = (n) => (side.matches ? [[.5], [.36, .64], [.27, .5, .73]] : [[.5], [.3, .7], [.215, .5, .785]])[n - 1] || [.5];
    function putOn() {
      S.clearActors();
      cast.forEach((x, i) => { const a = S.addActor({ id: 'a' + i, svg: `<div class="puppets-in">${UMBRELLA}<div class="puppets-look">${look(x)}</div></div>`, x: places(cast.length)[i], y: .9, scale: { mouse: .8, babyBear: .84, papaBear: 1.07 }[x.w] || 1 }); a.who = x; a.home = a.x; a.el.style.setProperty('--bl', `${-1.7 * i}s`); pupils(a); });
      face();
    }
    function face() { room.lastElementChild.innerHTML = look(cast[0]); }
    // What moves in their eyes when they look at something: the black of them, or the whole eye when it has no white
    function pupils(a) {
      const g = a.el.querySelector('.eyes'); if (!g) return;
      const all = [...g.children], white = (x) => x.tagName === 'circle' && x.getAttribute('fill') === '#fff' && +x.getAttribute('r') >= 9, some = all.some(white), q = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      q.setAttribute('class', 'puppets-pup'); q.append(...all.filter((x) => !some || (x.tagName === 'circle' && !white(x)))); g.appendChild(q); a.pup = q; a.seen = '';
    }
    function putSet(slide) { S.setBackdrop(setOf(set), { slide }); const q = prop ? window.PuppetPlayArt.propLayers(prop) : { back: '', front: '' }; S.setProps(q.back, q.front); }
    const keep = () => { api.set('cast', cast); api.set('stage', { set, prop }); };
    const on = (id, yes) => { yes ? lit.add(id) : lit.delete(id); $(`[data-seat="${id}"]`).classList.toggle('puppets-on', !!yes); };
    const rainbow = () => root.classList.toggle('puppets-rainbow', lit.has('rain') && lit.has('light'));
    const gust = () => { if (api.calm) return; const g = $('.puppets-gust'), el = document.createElement('i'); el.textContent = M.pick(root.classList.contains('puppets-snow') ? ['❄️', '💨'] : ['🍃', '🍂', '💨']); el.style.cssText = `--y:${8 + Math.random() * 70}%;--t:${1.1 + Math.random()}s`; g.appendChild(el); setTimeout(() => el.remove(), 2200); };

    // Before each step of the strings: the wind that pushes, who flies, the tune they move to, where they look, and the light
    const spot = { x: 0, y: 0 };
    let star = 'a0', finger = null, gaze = null, looked = 0, beat = null, size = 0;
    // They all look at whoever is at work: a prize, or a place of the stage
    const watch = (what, ms = 1500) => { gaze = { what, until: performance.now() + ms }; };
    const placeOf = (what) => { if (!what) return null; if (typeof what === 'object') return what; const el = seats[what].getBoundingClientRect(), q = box.getBoundingClientRect(); return { x: (el.left + el.width / 2 - q.left) * box.offsetWidth / q.width, y: (el.top + el.height / 2 - q.top) * box.offsetHeight / q.height }; };
    const headOf = (a) => ({ x: a.x * box.offsetWidth, y: (a.y + a.jumpY) * box.offsetHeight - a.el.offsetHeight * a.scale * .74 });
    function eyes(now, all) {
      if (now - looked < 110) return;
      looked = now;
      const at = gaze && gaze.until > now ? placeOf(gaze.what) : null, talker = root.dataset.talks && all.get(root.dataset.talks), up = lit.has('rain') && !at;
      for (const a of all.values()) {
        if (!a.pup) continue;
        const me = headOf(a), to = at || (talker && talker !== a ? headOf(talker) : null) || (finger && a.grabbedBy === null ? finger : null);
        let x = 0, y = 0;
        if (to) { const dx = to.x - me.x, dy = to.y - me.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 40); x = dx / d * 6 * k; y = dy / d * 6 * k; }
        else if (up) { x = Math.sin(now / 900 + a.idlePhase) * 2; y = -6; }
        else { const q = Math.floor(now / 1900 + a.idlePhase * 3) % 4; x = [0, 4.5, 0, -4.5][q]; y = q % 2 ? 0 : 1.5; }                             // at the audience, at each other
        const t = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; if (t !== a.seen) { a.seen = t; a.pup.style.transform = t; }
      }
    }
    function tick(dt, now, all) {
      const wind = lit.has('wind'), up = lit.has('fly'), music = lit.has('music') && beat && !api.calm, w = box.offsetWidth, h = box.offsetHeight;
      let i = 0;
      for (const a of all.values()) {
        const free = a.grabbedBy === null || a.grabbedBy === undefined, flying = up && a.up;
        a.reach = flying ? .34 : .22;
        if (!free) star = a.id;
        if (!free) a.home = undefined; else if (a.home === undefined) a.home = a.tx;                  // blown about, but round their own place: never all in a heap
        a.size = a.size || a.scale; a.scale += (a.size * (flying && !busy ? .82 : 1) - a.scale) * Math.min(1, dt * 5);   // up there they are a little farther
        if (free && !a.unhooked && !busy) {
          if (wind) { a.tx = Math.max(.17, Math.min(.83, a.home + Math.sin(now / 1100) * .06)); a.vTilt += (Math.sin(now / 150 + a.idlePhase) * 240 + 330) * dt; }
          a.ty = flying ? .7 + Math.sin(now / 520 + i * 2) * .03 : a.baseY;
          if (flying && lv('fly') === 3) a.tx = Math.max(.17, Math.min(.83, a.home + Math.sin(now / 760 + i * .6) * .07));
          if (music && !a.choreo) {   // on the beat: they lean, one arm up and then the other, and a little hop
            const s = (beat.n + i) % 2 ? 1 : -1;
            a.vTilt += 42 * 10 * s * dt; a.swing = (a.swing || 0) + (s - (a.swing || 0)) * Math.min(1, dt * 11);
            a.armL = 34 + a.swing * 52; a.armR = -34 + a.swing * 52; if (!flying) { a.legL += a.swing * 5; a.legR += a.swing * 5; }
            if (a.hopped !== beat.n) { a.hopped = beat.n; if (!flying && a.jumpY > -.01 && beat.n % 2 === 0) a.jumpV = -.5; }
          } else if (flying) { a.armL = 62 + Math.sin(now / 130 + i) * 18; a.armR = -62 - Math.sin(now / 130 + i) * 18; }
        }
        if (flying) { const k = Math.sin(now / 90 + i) * 9; a.legL += k; a.legR -= k; }
        i++;
      }
      eyes(now, all);
      if (lit.has('light')) {   // it follows her finger; when she lets go, the last one she moved, and the golden ones the others
        const list = [...all.values()], a = all.get(root.dataset.talks) || all.get(star) || list[0], mid = (q) => ({ x: q.x * w, y: (q.y + q.jumpY) * h - q.el.offsetHeight * q.scale * .5 }), to = finger || (a ? mid(a) : { x: w / 2, y: h / 2 }), k = Math.min(1, dt * 8);
        const r = Math.round((a ? a.el.offsetWidth : 90) * .74); if (r !== size) { size = r; box.style.setProperty('--r', r + 'px'); }
        spot.x += (to.x - spot.x) * k; spot.y += (to.y - spot.y) * k;
        const move = `translate(${(spot.x - w / 2).toFixed(1)}px, ${(spot.y - h / 2).toFixed(1)}px)`; $('.puppets-dusk').style.transform = move; $('.puppets-dim').style.transform = move;
        const lamp = NEAR[way()].light, lx = lamp[0] / 100 * root.offsetWidth, ly = lamp[1] / 100 * root.offsetHeight - seats.light.offsetHeight * .4, dx = spot.x - lx, dy = spot.y - ly;
        $('.puppets-cone').style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad) scaleX(${(Math.hypot(dx, dy) / 100).toFixed(3)})`;
        const others = list.filter((q) => q !== a); $$('.puppets-beam').forEach((el, n) => { const q = others[n % (others.length || 1)] || a; if (!q) return; const m = mid(q), side2 = others.length > 1 ? 0 : (n ? 1 : -1) * r * .5; el.style.transform = `translate(${(m.x + side2).toFixed(1)}px, ${m.y.toFixed(1)}px)`; });
      }
    }
    const aim = (ev) => { const q = box.getBoundingClientRect(); finger = { x: ev.clientX - q.left, y: ev.clientY - q.top }; };
    box.addEventListener('pointerdown', (ev) => { if (!open) { ropePull(); ev.stopPropagation(); return; } gaze = null; aim(ev); }, true);
    box.addEventListener('pointermove', (ev) => { if (finger) aim(ev); });
    ['pointerup', 'pointercancel'].forEach((k) => box.addEventListener(k, () => { finger = null; }));

    // ---------- The jobs. One star, a short turn; two, it goes on until she says stop; three, something golden ----------
    const jumpAll = (k = 1) => actors().forEach((a) => S.triggerJump(a.id, k));
    const timers = {};
    function shift(id, start, stop) {   // a job that goes on: tap, tap
      if (lit.has(id)) { stopJob(id); return; }
      on(id, true); watch(id); start(); jobs[id].stop = stop;
      if (lv(id) < 2) timers[id] = api.after(6000, () => stopJob(id));
    }
    function stopJob(id) { if (!lit.has(id)) return; if (timers[id]) { clearTimeout(timers[id]); timers[id] = 0; } on(id, false); if (jobs[id].stop) jobs[id].stop(); rainbow(); }
    const turn = (id, ms) => { on(id, true); watch(id, ms * .6); clearTimeout(timers[id]); timers[id] = api.after(ms, () => { on(id, false); doing = ''; next(); }); };   // a job done in one go
    // The big things in the middle of the stage come one at a time: the next ones wait, already lit, and the stage can be read
    const BIG = ['drum', 'trap', 'painter', 'tailor', 'thunder', 'prompter'], queue = [];
    let doing = '';
    function cue(id) { if (doing === 'prompter') hurry = true; if (queue.length < 3 && (id === 'painter' || (queue[queue.length - 1] || doing) !== id)) { queue.push(id); on(id, true); } next(); }
    function next() { if (doing || !queue.length || !open || busy) return; doing = queue.shift(); if (jobs[doing]() === false) { on(doing, false); doing = ''; next(); } }
    const wait = (ms) => new Promise((ok) => api.after(api.calm ? Math.min(ms, 300) : ms, ok));

    function play(n) {   // the caterpillar's tune, step by step; the mouse and the crab join in while it lasts
      const t = TUNES[n % TUNES.length], notes = t.notes.split(' '), bar = t.beat || 4, me = ++tune;
      let i = 0;
      const step = () => {
        if (gone || me !== tune || !lit.has('music')) return;
        const f = notes[i % notes.length], s = t.ms / 1000;
        if (f !== '-') { N(HZ(f), 0, s * 1.5, 'sawtooth', .034); N(HZ(f) * 1.004, 0, s * 1.5, 'square', .016); if (lv('music') === 3) N(HZ(f) * 1.26, 0, s * 1.3, 'triangle', .03); }
        if (i % bar === 0) { N(HZ(t.bass[Math.floor(i / bar) % t.bass.length]), 0, s * 2, 'triangle', .11); beat = { n: (beat ? beat.n : 0) + 1 }; if (!api.calm && beat.n % 2) W.bits(seats.music, [M.pick(['🎵', '🎶'])], 1, { up: true, y: 0 }); }
        if (band.has('drum')) { if (i % bar === 0) N(120, 0, .12, 'triangle', .26, 60); if (i % bar === bar / 2) N(210, 0, .07, 'square', .05, 120); }
        if (band.has('thunder') && i % (bar * 2) === bar) [2900, 4100].forEach((q) => N(q, 0, .16, 'square', .012, 2300));
        i++;
        if (i >= notes.length * 2 && lv('music') >= 2) { play(n + 1); return; }
        api.after(t.ms, step);
      };
      step();
    }
    const band = new Set();
    const DROPS = (n) => Array.from({ length: n }, (_, i) => `<i style="--x:${(i * 61.8) % 100}%;--t:${(.62 + ((i * 37) % 30) / 100).toFixed(2)}s;--d:${(-((i * 73) % 90) / 40).toFixed(2)}s"></i>`).join('');
    const wet = (kind) => { ['rain', 'snow', 'stars', 'wet'].forEach((k) => root.classList.toggle('puppets-' + k, k === 'rain' ? !!kind : k === 'wet' ? kind === 'rain' : kind === k)); };
    let falling = 0;
    const jobs = {
      light() { shift('light', () => { spot.x = box.offsetWidth * .12; spot.y = box.offsetHeight * .2; root.classList.add('puppets-lit'); root.classList.toggle('puppets-gold', lv('light') === 3); }, () => root.classList.remove('puppets-lit', 'puppets-gold')); },
      drum() {
        turn('drum', 1900);
        if (lit.has('music') && lv('drum') >= 2) band.add('drum');
        actors().forEach((a) => S.setChoreo(a.id, 'shiver'));
        api.after(api.calm ? 200 : 900, () => { actors().forEach((a) => S.setChoreo(a.id, null)); jumpAll(1.2); if (lv('drum') === 3) M.confetti && M.confetti(); });
        if (lv('drum') >= 2) api.after(api.calm ? 500 : 1500, () => { N(120, 0, .3, 'triangle', .3, 60); jumpAll(.9); });
      },
      rain() {
        const kinds = lv('rain') === 3 ? ['rain', 'snow', 'stars'] : lv('rain') === 2 ? ['rain', 'snow'] : ['rain'];
        if (lit.has('rain') && falling + 1 < kinds.length) { falling++; wet(kinds[falling]); return; }
        shift('rain', () => { falling = 0; wet('rain'); const drip = () => { if (gone || !lit.has('rain')) return; N((falling ? 1500 : 900) + Math.random() * 700, 0, .05, 'sine', falling ? .02 : .04, 500); api.after(falling ? 420 : 130, drip); }; drip(); }, () => wet(''));
      },
      trap() {
        const free = actors().filter((a) => !a.unhooked && (a.grabbedBy === null || a.grabbedBy === undefined)), who = lv('trap') === 3 ? free : free.length ? [M.pick(free)] : [];
        if (!who.length) return false;
        turn('trap', 2100); api.after(260, () => watch({ x: who[0].x * box.offsetWidth, y: box.offsetHeight }, 1500));
        const xs = who.map((a) => a.x), to = lv('trap') === 1 ? xs : who.length > 1 ? [...xs.slice(1), xs[0]] : [xs[0] > .5 ? .2 + Math.random() * .2 : .6 + Math.random() * .2];
        who.forEach((a, i) => drop(a, to[i]));
      },
      painter() {
        const all = SETS[lv('painter') - 1] || SETS[0];
        turn('painter', 850); prop = ''; set = all[(all.indexOf(set) + 1) % all.length]; keep(); putSet(true); M.sounds.whoosh();
      },
      wind() { shift('wind', () => { root.classList.add('puppets-windy'); const blow = () => { if (gone || !lit.has('wind')) return; N(230 + Math.random() * 160, 0, .9, 'sawtooth', .014, 420); gust(); if (lv('wind') === 3) gust(); api.after(420, blow); }; blow(); }, () => root.classList.remove('puppets-windy')); },
      tailor() {
        const all = wardrobe(), who = lv('tailor') >= 2 ? actors() : actors().slice(0, 1).map(() => M.pick(actors()));
        turn('tailor', 1200);
        who.forEach((a, i) => api.after(i * 160, () => { const now = a.who.c || ''; a.who.c = M.pick(all.filter((x) => x !== now && (x !== 'none' || !!now))); dressUp(a); }));
      },
      music() { shift('music', () => { band.clear(); beat = null; play(0); }, () => { tune++; band.clear(); beat = null; }); if (lit.has('music') && lit.has('drum')) band.add('drum'); },
      thunder() {
        turn('thunder', 1300);
        if (lit.has('music') && lv('thunder') >= 2) band.add('thunder');
        const flash = $('.puppets-flash'), who = M.pick(actors()); actors().forEach((a) => { a.el.classList.add('puppets-boo'); api.after(1000, () => a.el.classList.remove('puppets-boo')); if (!api.calm) S.triggerJump(a.id, 1.1); });
        if (!api.calm) flash.animate([{ opacity: .6 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' });
        if (lv('thunder') >= 2 && who) {
          const b = document.createElement('div'); b.className = 'puppets-bolt'; b.style.left = who.x * 100 + '%'; b.innerHTML = BOLT; box.appendChild(b); api.after(api.calm ? 900 : 480, () => b.remove());
          if (lv('thunder') === 3) { who.el.classList.add('puppets-xray'); api.after(900, () => who.el.classList.remove('puppets-xray')); }
        }
        actors().forEach((a) => { api.after(420, () => S && S.setChoreo(a.id, 'shiver')); api.after(1000, () => S && S.setChoreo(a.id, null)); });
      },
      fly() { shift('fly', () => { const all = actors(); (lv('fly') === 1 ? [M.pick(all)] : all).forEach((a) => { a.up = true; }); M.sounds.whoosh(); }, () => actors().forEach((a) => { a.up = false; a.ty = a.baseY; })); },
      prompter() { talk(); },
      usher() { shift('usher', () => { house(); root.classList.add('puppets-seated'); [0, .12, .24, .4].forEach((t) => N(300 + t * 500, t, .1, 'triangle', .07, 500)); }, () => root.classList.remove('puppets-seated')); },
    };
    function drop(a, x) {
      const el = inOf(a), hole = (at) => { const h = document.createElement('div'); h.className = 'puppets-hole'; h.style.cssText = `left:${at * 100}%;top:${a.baseY * 100}%;width:${Math.round(a.el.offsetWidth * a.scale * 1.12)}px`; h.innerHTML = HOLE; box.querySelector('.m-props-back').appendChild(h); if (!api.calm) h.animate([{ transform: 'scale(.2, 0)' }, { transform: 'none' }], { duration: 170 }); return h; };
      const h1 = hole(a.x);
      a.tx = a.x; a.unhooked = true; a.el.classList.add('puppets-fall'); N(520, .1, .45, 'sine', .12, 90);
      const down = [{ transform: 'none' }, { transform: 'translateY(-9%)', offset: .25 }, { transform: 'translateY(118%)' }];
      if (!api.calm) el.animate(down, { duration: 520, easing: 'ease-in', fill: 'forwards' });
      api.after(api.calm ? 200 : 780, () => {
        h1.remove(); const h2 = hole(x);
        a.x = a.tx = a.barX = x; a.vx = 0; a.home = x;
        N(140, 0, .3, 'sine', .15, 760);
        el.getAnimations().forEach((q) => q.cancel());
        if (!api.calm) el.animate([{ transform: 'translateY(118%)' }, { transform: 'translateY(-26%)', offset: .55 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
        api.after(api.calm ? 100 : 580, () => { a.unhooked = false; a.el.classList.remove('puppets-fall'); h2.remove(); S.triggerHop(a.id); });
      });
    }
    function dressUp(a) {
      const el = inOf(a), put = () => { el.lastElementChild.innerHTML = look(a.who); pupils(a); if (a.id === 'a0') face(); };
      M.sounds.whoosh(); keep();
      if (api.calm) { put(); return; }
      el.animate([1, 0, -1, 0, 1].map((k) => ({ transform: `scaleX(${k})` })), { duration: 620 }); api.after(155, put);
      S.spawnBurst('✨', a.x * 100, 46);
    }
    // The tortoise whispers and the puppet says it aloud, in English: hers what they say of themselves in the game, the others a line of their play
    let said = 0;
    function lines(a) {
      const me = a.who.w.startsWith('p:') && (pups().find((x) => 'p:' + x.id === a.who.w) || {}).me;
      if (me) return [me.name && `Hello! My name is ${me.name}.`, me.like && `I like ${me.like}.`, me.can && `I can ${me.can}!`, me.colour && `My favourite colour is ${me.colour}.`, me.dislike && `I don't like ${me.dislike}.`].filter(Boolean);
      const own = window.PuppetPlaysData.PLAYS.flatMap((x) => x.lines).filter((x) => x.speaker === a.who.w).map((x) => x.line.replace(/<[^>]+>/g, ''));
      return own.length ? own : window.PuppetPlaysData.HELLO;
    }
    let hurry = false;
    async function talk() {
      const me = ++run, all = actors(), n = Math.min(all.length, lv('prompter')), first = said++;
      on('prompter', true); hurry = false; watch('prompter', 700);
      for (let i = 0; i < n && !(i && hurry); i++) {   // somebody else waits to go on: the others will speak next time
        const a = all[(first + i) % all.length], l = lines(a), text = l[(first + i) % l.length], v = window.PuppetPlaysData.ROLE_VOICE[a.who.w] || window.PuppetPlaysData.ROLE_VOICE.player;
        $$('.puppets-say').forEach((x) => x.remove());
        const b = document.createElement('div'); b.className = 'puppets-say'; b.lang = 'en'; b.textContent = text; $('.puppets-talk').appendChild(b); root.dataset.talks = a.id;
        const follow = () => { const w = root.offsetWidth, half = b.offsetWidth / 2, x = a.x * w, at = Math.max(half + 5, Math.min(w - half - 5, x)), y = (a.y + a.jumpY) * box.offsetHeight - a.el.offsetHeight * a.scale * 1.02 - b.offsetHeight; b.style.transform = `translate(${(at - half).toFixed(1)}px, ${Math.max(6, y).toFixed(1)}px)`; b.style.setProperty('--tail', `${Math.max(16, Math.min(half * 2 - 16, x - at + half)).toFixed(0)}px`); }; follow();
        await new Promise((ok) => {
          let flap = 0, over = false; const t0 = performance.now();
          const end = () => { if (over) return; const left = 1500 - (performance.now() - t0); if (left > 0) { setTimeout(end, left); return; } over = true; clearInterval(flap); if (S) S.setJaw(a.id, 0); ok(); };
          flap = setInterval(() => { if (gone || me !== run) { clearInterval(flap); return; } S.setJaw(a.id, Math.random() < .25 ? 0 : .4 + Math.random() * .6); follow(); }, 60);
          M.speak(text, 'en', { voice: v.voice, pitch: v.pitch, rate: v.rate, onend: end });
        });
        if (gone || me !== run) return;
      }
      hush(); on('prompter', false); doing = ''; next();
    }
    const hush = () => { $$('.puppets-say').forEach((x) => x.remove()); delete root.dataset.talks; };
    // Who comes to see it: the lab's own; with a golden usher, between them, prizes of the other corners she has been to today
    function house() {
      const more = lv('usher') < 3 ? [] : M.shuffle((W.joined() || []).filter((id) => id !== 'puppets' && W.def(id)).flatMap((id) => { const have = W.levels(id) || {}; return Object.keys(have).filter((k) => have[k] && !(W.def(id).prizes.find((x) => x.id === k) || {}).own).map((k) => [id, k, have[k]]); })).slice(0, 4);
      aud.innerHTML = window.PuppetPlayArt.audienceSVG() + more.map(([id, k, n], i) => `<span style="left:${[14, 33.6, 53, 72.5][i]}%;--d:${i * .09}s">${W.svgOf(id, k, n)}</span>`).join('');
    }

    // ---------- The rope ----------
    const quiet = () => { queue.length = 0; doing = ''; for (const { id } of prizes) { stopJob(id); on(id, false); } run++; hush(); gaze = null; };
    const bulbs = () => { $$('.puppets-top i').forEach((x) => x.classList.toggle('on', used.has(x.dataset.job))); root.classList.toggle('puppets-full', used.size === prizes.length); };
    async function ropePull() {
      if (!S || busy) return;
      if (!open) {
        busy = true; used = new Set(); bulbs(); pullRope();
        for (let i = 0; i < 3; i++) N(150, i * .3, .12, 'square', .16, 90);
        await wait(950); if (gone) return;
        open = true; busy = false; root.classList.add('puppets-open'); camera(true); M.sounds.whoosh(); api.say(T.begin); jumpAll(.8);
        if (!api.get('shown', 0)) { api.set('shown', 1); api.after(1500, () => { if (open && !busy) S.runFingerDemo('a0'); }); }
        return;
      }
      busy = true; pullRope();
      const n = used.size, jobsDone = prizes.map((x) => x.id).filter((id) => used.has(id)), all = n === prizes.length, seated = root.classList.contains('puppets-seated');
      keepNight(jobsDone);                                                                                       // saved before anything moves
      quiet(); if (seated) root.classList.add('puppets-seated');
      root.classList.add('puppets-clap');
      actors().forEach((a, i) => { a.up = false; S.walkTo(a.id, places(cast.length)[i]); });
      prizes.forEach(({ id }, i) => { if (lv(id) && !api.away.includes(id)) api.after(i * 90, () => api.make('hop', seats[id].parentNode, true)); });        // the whole company cheers from the pit
      await wait(700); if (gone) return;
      api.say(all ? T.all : T.bravo); actors().forEach((a) => S.triggerBow(a.id, true));
      for (let i = 0; i < 26 + n * 6; i++) N(900 + Math.random() * 1700, i * .055 + Math.random() * .03, .03, 'square', .02 + n * .002, 500);     // clapping hands, more of them the more who have worked
      for (let i = 0; i < 2 + n; i++) api.after(200 + i * 150, () => S && S.spawnBurst(M.pick(['🌹', '💐', '🌸', '🌼']), 12 + Math.random() * 76, 74));
      if (all && !api.calm) M.confetti && M.confetti();
      await wait(1300); if (gone) return;
      actors().forEach((a) => S.triggerBow(a.id, false)); jumpAll(.9);
      await wait(1000 + n * 60); if (gone) return;
      open = false; root.classList.remove('puppets-open'); M.sounds.whoosh();
      await wait(900); if (gone) return;
      camera(false); await wait(1100); if (gone) return;
      root.classList.remove('puppets-clap', 'puppets-seated');
      doorSign(true); busy = false;
    }
    const pullRope = () => { if (!api.calm) rope.lastElementChild.previousElementSibling.animate([{ transform: 'none' }, { transform: 'translateY(16px) scaleY(1.12)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
    rope.addEventListener('click', ropePull);

    // ---------- The posters of her evenings ----------
    const nights = () => { const a = api.get('nights', []); return (Array.isArray(a) ? a : []).filter((x) => x && Array.isArray(x.c) && x.c.length); };
    const two = (n) => String(n).padStart(2, '0');
    function keepNight(j) {   // one a day: the last one of the day stays
      const d = api.date(), day = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
      api.set('nights', [...nights().filter((x) => x.d !== day), { d: day, c: cast.map((x) => ({ ...x })), b: set, ...(prop ? { p: prop } : {}), j }]);
    }
    const dayOf = (d) => { const [y, m, q] = String(d).split('-').map(Number); try { return new Date(y, m - 1, q).toLocaleDateString(M.lang, { day: 'numeric', month: 'short' }); } catch (err) { return d; } };
    const mini = (x) => `<span class="puppets-mini">${x.b === 'island' ? '<svg viewBox="0 0 100 80" preserveAspectRatio="none"><rect width="100" height="80" fill="#9fdcff"/><path d="M0 52L22 26L40 46L62 20L100 52V80H0Z" fill="#8fa9dc"/><path d="M0 54Q50 44 100 54V80H0Z" fill="#7cc86a"/></svg>' : setOf(SETS[2].includes(x.b) ? x.b : 'theatre')}<span>${x.c.slice(0, 3).map(look).join('')}</span></span>`;
    function doorSign(fresh) {
      const all = nights(), n = all.length;
      door.querySelector('small').hidden = !n; door.querySelector('small').textContent = n;
      door.firstElementChild.innerHTML = DOOR(n);
      if (fresh && !api.calm) { M.sounds.pop(); door.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-6deg)' }, { transform: 'scale(1)' }], 420); W.bits(door, ['🌟', '🌹'], 5, { up: true }); }
    }
    const shut = () => { panel.hidden = true; panel.innerHTML = ''; };
    const page = (kind, title, body, back) => { panel.className = `puppets-panel ${kind}`; panel.innerHTML = `<div class="puppets-head">${back ? `<button data-back aria-label="${M.t(T.back)}">↩️</button>` : ''}<b><span>${M.t(title)}</span></b><button data-shut aria-label="✕">✕</button></div>${body}`; panel.hidden = false; };
    // The street, at the hour it is on the island
    function street() {
      const l = window.WorldLight.on(api.date()), dark = l.night > .45, set2 = { '--sky1': l.top, '--sky2': l.low, '--wall': dark ? '#7d5377' : '#f2bf8e', '--wall2': dark ? '#5a3b63' : '#dd9a69', '--floor': l.season === 'winter' ? '#f3f8ff' : dark ? '#4a4468' : '#cdbfae' };
      for (const k of Object.keys(set2)) panel.style.setProperty(k, set2[k]);
    }
    const bill = (id, tag) => { const x = window.PuppetPlaysData.PLAYS.find((q) => q.id === id), info = performed()[id], hers = info && pups().find((q) => String(q.id) === String(info.profileId)); return `<${tag} class="puppets-bill ${info ? '' : 'off'}" data-play="${id}" style="--a:${x.poster.from};--b:${x.poster.to}"><b lang="en">${x.title.en}</b><span>${x.posterCast.map((q, i) => window.PuppetPlayArt.castSVG(q, i === (x.posterCast[0] === 'grandad' ? 1 : 0) && hers ? hers : null)).join('').replace(/viewBox="0 -28 200 352"/g, info ? '$&' : 'viewBox="0 -34 200 170" preserveAspectRatio="xMidYMax meet"')}</span>${info ? `<em>${'⭐'.repeat(info.stars)}</em>` : `<i></i><u>${M.t(T.soon)}</u>`}</${tag}>`; };
    function openDoor() {
      const list = nights().slice().reverse(); street();
      page('puppets-out', W.def('puppets').name, `<div class="puppets-fronts">${Object.keys(PLAYS).map((id) => bill(id, 'button')).join('')}</div><div class="puppets-nights"><h3>${M.t(T.nights)}</h3>${list.length ? `<div>${list.slice(0, 24).map((x, i) => `<button class="puppets-night" data-night="${i}">${mini(x)}<small>${dayOf(x.d)} · ${(x.j || []).length} <i></i></small></button>`).join('')}</div>` : `<p>${M.t(T.none)}</p>`}</div>`);
      if (!list.length) api.say(T.none);
    }
    function openPlay(id) {
      street();
      page('puppets-out', W.def('puppets').name, `<div class="puppets-big">${bill(id, 'div')}<div class="puppets-acts">${performed()[id] ? `<button data-film="${id}">🎬 ${M.t(T.film)}</button><button data-here="${id}">🎭 ${M.t(T.here)}</button>` : `<button data-learn="${id}">▶️ ${M.t(T.learn)}</button>`}</div></div>`, true);
    }
    // Tonight becomes that evening, or that play: the curtain closed, everybody in their place
    function stageIt(who, where, thing) {
      if (busy) return;
      quiet(); cast = who.filter(known).slice(0, 3).map((x) => ({ ...x })); if (!cast.length) cast = firstCast();
      set = SETS[2].includes(where) ? where : 'island'; prop = thing || ''; keep(); shut(); putOn(); putSet();
      open = false; root.classList.remove('puppets-open'); camera(false); api.after(700, ropePull);
    }
    // The dressing room: who acts, in front of the mirror; below, two rails that slide under her finger: the puppets, and the
    // costumes, each one on a dummy of plain cloth
    let chosen = 0;
    const dummies = {};
    function dummy(k) {
      if (dummies[k]) return dummies[k];
      const { COLOURS: { blue }, shade } = window.PuppetArt, kind = k.slice(0, 2), what = k.slice(2), q = { colour: 'blue', eyes: 'round', hair: 'none', extra: 'none', costume: 'none' };
      parsed.innerHTML = kind === 'r:' ? window.PuppetPlayArt.castSVG(what, { puppet: q }) : window.PuppetArt.puppetSVG(kind === 'x:' ? { ...q, extra: what } : { ...q, costume: k }, null, { marionette: true });
      parsed.querySelectorAll('.eyes, .legs, .jaw, .cavity').forEach((x) => x.remove());
      const el = parsed.querySelector('svg'); el.setAttribute('viewBox', '-6 -34 212 300');
      return (dummies[k] = parsed.innerHTML.split(blue).join('#f1ddc2').split(shade(blue, .8)).join('#dcc3a2'));
    }
    const worn = (x) => x.c || (x.w.startsWith('p:') && ((pups().find((q) => 'p:' + q.id === x.w) || { puppet: {} }).puppet.costume)) || 'none';
    function dressing(first) {
      const me = cast[chosen], list = wardrobe().filter((k, i, all) => all.indexOf(k) === i);
      page('puppets-in-room', T.who, `<div class="puppets-side"><div class="puppets-mirror"><div>${cast.map((x, i) => `<button data-one="${i}" class="${i === chosen ? 'on' : ''}">${look(x)}</button>`).join('')}</div></div>
        <div class="puppets-rail ${first ? 'puppets-swing' : ''}"><div>${people().map((w, i) => `<button data-who="${w}" style="--k:${i}" class="${cast.some((x) => x.w === w) ? 'on' : ''}">${BAR}${look({ w })}</button>`).join('')}</div></div>
        <div class="puppets-rail ${first ? 'puppets-swing' : ''}"><div>${list.map((k, i) => `<button data-wear="${k}" style="--k:${i}" class="${worn(me) === k ? 'on' : ''}" aria-label="${k === 'none' ? M.t(T.plain) : M.t(L('Disfressa', 'Disfraz', 'Costume'))}">${HANGER}${dummy(k)}</button>`).join('')}</div></div></div>`);
    }
    const redress = () => { const q = $$('.puppets-rail > div').map((x) => x.scrollLeft); dressing(); $$('.puppets-rail > div').forEach((x, i) => { x.scrollLeft = q[i]; }); };
    // A mouse slides the rails too
    let slide = null;
    panel.addEventListener('pointerdown', (ev) => { const el = ev.pointerType === 'mouse' && ev.target.closest('.puppets-rail > div, .puppets-nights > div'); slide = el ? { el, x: ev.clientX, from: el.scrollLeft, far: false } : null; });
    panel.addEventListener('pointermove', (ev) => { if (!slide || !ev.buttons) return; const d = ev.clientX - slide.x; if (Math.abs(d) > 6) slide.far = true; if (slide.far) slide.el.scrollLeft = slide.from - d; });
    panel.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b || (slide && slide.far)) return;
      const d = b.dataset;
      if ('shut' in d) { shut(); return; }
      if ('back' in d) { openDoor(); return; }
      if (d.play) openPlay(d.play);
      else if (d.night) { const x = nights().slice().reverse()[+d.night]; if (x) stageIt(x.c, x.b, x.p); }
      else if (d.film) { const x = performed()[d.film]; location.href = `${GAME}index.html?watch=${d.film}&who=${encodeURIComponent(x.profileId || '')}`; }
      else if (d.learn) location.href = `${GAME}index.html?play=${d.learn}`;
      else if (d.here) {
        const x = PLAYS[d.here], info = performed()[d.here], map = (info && info.castMap) || {}, hers = pups(), mine = (role) => hers.find((q) => String(q.id) === String(map[role] || (role === 'player' && info ? info.profileId : '')));
        stageIt(x.cast.map((role) => { const q = mine(role); return q ? (role === 'player' ? { w: 'p:' + q.id } : { w: 'p:' + q.id, c: 'r:' + role }) : { w: role === 'player' ? 'helper' : role }; }), x.set, x.prop);
      } else if (d.one) { chosen = +d.one; M.sounds.pop(); redress(); }
      else if (d.who) {   // in, or out; the fourth one takes the place of the one in the light
        const i = cast.findIndex((x) => x.w === d.who);
        if (i >= 0) { if (cast.length > 1) cast.splice(i, 1); chosen = Math.min(chosen, cast.length - 1); } else if (cast.length < 3) { cast.push({ w: d.who }); chosen = cast.length - 1; } else cast[chosen] = { w: d.who };
        M.sounds.pop(); keep(); putOn(); redress();
      } else if (d.wear) { const x = cast[chosen]; x.c = d.wear; M.sounds.match(); keep(); putOn(); redress(); }
    });
    door.addEventListener('click', () => { if (S && !busy) { M.sounds.flip(); openDoor(); } });
    room.addEventListener('click', () => { if (S && !busy) { M.sounds.flip(); chosen = Math.min(chosen, cast.length - 1); dressing(true); } });

    // ---------- The pit: a tap and to work (the prize does its own trick by itself) ----------
    async function work(id) {
      if (!S || busy || !lv(id) || api.away.includes(id)) return;
      if (!open) { await ropePull(); if (gone || !open) return; }
      used.add(id); bulbs(); if (BIG.includes(id)) cue(id); else jobs[id](); rainbow();
    }
    stage.addEventListener('click', (ev) => {
      const el = ev.target.closest('.puppets-crew .w-prize'); if (!el) return;
      const id = el.dataset.prize;
      if (!lv(id) || api.away.includes(id)) return;
      api.used(ev); work(id);                                         // it is for the show: no trip is offered (that is in 🎒)
    });

    M.cast();                                                       // the puppets' own voices
    everything().then(() => {
      if (gone) return;
      const saved = api.get('cast', null), st = api.get('stage', {}) || {};
      cast = (Array.isArray(saved) ? saved : []).filter(known).slice(0, 3); if (!cast.length) cast = firstCast();
      set = SETS[2].includes(st.set) ? st.set : 'island'; prop = typeof st.prop === 'string' ? st.prop : '';
      S = window.PuppetMarionette.createStage(box, { interactive: true, tick, fit: (r) => Math.max(70, Math.min(r.h * (side.matches ? .62 : .6) * 200 / 352, r.w * [.5, .42, .35][cast.length - 1])), onAction: (kind, id) => { if (kind === 'tap' && !M.calm) { const a = S.actors.get(id); if (a) S.spawnBurst('💛', a.x * 100, 40); } } });
      box.insertAdjacentHTML('beforeend', `<div class="puppets-fx puppets-bow">${RAINBOW}</div><div class="puppets-fx puppets-fall-in">${DROPS(34)}</div><div class="puppets-fx puppets-fall-in puppets-close">${DROPS(6)}</div><div class="puppets-fx puppets-gust"></div><div class="puppets-dusk"></div><div class="puppets-dim"></div><i class="puppets-beam" style="--c:#ff7ac0"></i><i class="puppets-beam" style="--c:#63c8ff"></i><i class="puppets-cone"></i><div class="puppets-fx puppets-flash"></div>`);
      putOn(); putSet(); house(); doorSign();
      root.dataset.ready = 'yes';
    }).catch((err) => console.warn('puppets', err));

    return {
      arrive(id) { const el = api.paint(seats[id]); api.after(1500, () => { if (!lit.has(id)) work(id); }); return el; },   // it has just come: it shows what it does
      destroy() { gone = true; tune++; side.removeEventListener('change', turned); if (S) S.destroy(); S = null; },
    };
  });
})();
