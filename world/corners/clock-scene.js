// The scene of clock: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in clock.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const { INK, mod, pad, timeWords, BIRDS, PRIZES, byId, byHour } = W.def('clock').own;

  // ---------- 4 stacked tower floors & hour-to-floor mapping ----------
  // Names match what each 6-hour floor actually holds (doors already carry the hour badges, so every title stays on 1 line even at 130% text).
  const FLOORS = [
    { key: 'migdia', icon: '☀️', label: L('Migdia i horabaixa', 'Mediodía y tarde', 'Midday and afternoon'), ids: BIRDS.slice(0, 6).map((b) => b.id) },
    { key: 'mati', icon: '🌅', label: L('Matí', 'Mañana', 'Morning'), ids: BIRDS.slice(6, 12).map((b) => b.id) },
    { key: 'vespre', icon: '🌇', label: L('Vespre i nit', 'Tarde y noche', 'Evening and night'), ids: BIRDS.slice(12, 18).map((b) => b.id) },
    { key: 'nit', icon: '🌙', label: L('Matinada', 'Madrugada', 'Small hours'), ids: BIRDS.slice(18, 24).map((b) => b.id) },
  ];
  const floorOfId = (id) => Math.max(0, FLOORS.findIndex((f) => f.ids.includes(id)));
  const floorOfHour = (H) => {
    const h = mod(H, 24);
    if (h >= 12 && h <= 17) return 0;
    if (h >= 6 && h <= 11) return 1;
    if (h >= 18 && h <= 23) return 2;
    return 3;
  };

  // ---------- Every hour has a charming village cameo from the very first cuckoo! ----------
  const CAMEOS = [
    { e: '🌠', line: L('Mitjanit màgica! Tots fora!', '¡Medianoche mágica! ¡Todos fuera!', 'Magic midnight! Everybody out!') },
    { e: '🦉', line: L('Un mussol canta a la teulada!', '¡Un búho canta en el tejado!', 'An owl hoots on the roof!') },
    { e: '🐈‍⬛', line: L('Un moix passeja pel campanar!', '¡Un gato pasea por el campanario!', 'A cat strolls along the roof!') },
    { e: '🦇', line: L('Una rata pinyada fa tombarelles!', '¡Un murciélago da volteretas!', 'A bat does somersaults!') },
    { e: '🚂', line: L('Passa el tren de matinada! Xuuu-xuuu!', '¡Pasa el tren de madrugada! ¡Chuuu-chuuu!', 'The early train puffs by! Choo-choo!') },
    { e: '🥐', line: L('El forner encén el forn d’ensaïmades!', '¡El panadero enciende el horno de ensaimadas!', 'The baker lights the oven!') },
    { e: '🐓', line: L('Quiriquic! El gall desperta el poble!', '¡Kikirikí! ¡El gallo despierta al pueblo!', 'Cock-a-doodle-doo! Good morning!') },
    { e: '🚲', line: L('El carter reparteix les cartes!', '¡El cartero reparte las cartas!', 'The postman delivers the letters!') },
    { e: '🎒', line: L('Els infants van cap a l’escola!', '¡Los niños van hacia el cole!', 'Off to school through the village!') },
    { e: '🎺', line: L('La banda assaja a la plaça!', '¡La banda ensaya en la plaza!', 'The brass band plays in the square!') },
    { e: '🍊', line: L('Obre el mercat de taronges!', '¡Abre el mercado de naranjas!', 'The market opens! Lovely oranges!') },
    { e: '🍦', line: L('El gelater toca la campaneta!', '¡El heladero toca la campanilla!', 'The ice-cream bell rings!') },
    { e: '🔔', line: L('Les dotze! Tots fora!', '¡Las doce! ¡Todos fuera!', 'Twelve o’clock! Everybody out!') },
    { e: '🍲', line: L('Olor de sopa bona per tot el poble!', '¡Todo el pueblo huele a sopa rica!', 'The whole village smells of yummy soup!') },
    { e: '🌿', line: L('Hora de becaina sota la figuera!', '¡Hora de siesta bajo la higuera!', 'Nap time under the fig tree!') },
    { e: '⛵', line: L('Una barqueta surt a la mar!', '¡Una barquita sale al mar!', 'A little boat sails out to sea!') },
    { e: '🪁', line: L('Un estel vola damunt la torre!', '¡Una cometa vuela sobre la torre!', 'A kite flies over the tower!') },
    { e: '🥖', line: L('Hora de berenar pa amb oli!', '¡Hora de merendar pan con aceite!', 'Time for a seaside snack!') },
    { e: '🕊️', line: L('Els coloms tornen al campanar!', '¡Las palomas vuelven al campanario!', 'The pigeons fly home to the bell tower!') },
    { e: '🏮', line: L('El fanaler encén els fanals!', '¡El farolero enciende las farolas!', 'The lamplighter lights the lamps!') },
    { e: '🎸', line: L('Música dolça des d’un balcó!', '¡Música dulce desde un balcón!', 'Soft guitar music from a balcony!') },
    { moon: true, line: L('Surt la lluna damunt la mar!', '¡Sale la luna sobre el mar!', 'The moon rises over the sea!') },
    { e: '🐱', line: L('El moix del campanar badalla!', '¡El gato del campanario bosteza!', 'The bell tower cat gives a big yawn!') },
    { e: '✨', line: L('Les estrelles piquen l’ullet!', '¡Las estrellas guiñan un ojo!', 'The stars twinkle overhead!') },
  ];
  const QUART_MSG = {
    15: L('🎵 Toc d’un quart!', '🎵 ¡Y cuarto! ¡Din, don!', '🎵 Quarter-past chime!'),
    30: L('🎶 Toc de dos quarts!', '🎶 ¡Y media! ¡Din, don!', '🎶 Half-past chime!'),
    45: L('✨ Toc de tres quarts!', '✨ ¡Menos cuarto! ¡Din, don!', '✨ Quarter-to chime!'),
  };

  // ---------- Sky colours of the top bar, which follows the hour (api.sky) ----------
  const SKY_BAR = {
    dawn: ['#f29086', '#753f4b'],
    day: ['#6ec6f8', '#2a5f9e'],
    dusk: ['#695478', '#443254'],
    night: ['#141a46', '#0e1233'],
  };

  // ---------- Tower bell & Westminster quarter chimes (via W.note) ----------
  function ringBellStroke(step, total) {
    const base = total === 12 && step === 12 ? 523.25 : 392;
    W.note(base, 0, 0.45, 'triangle', 0.16);
    W.note(base * 2, 0, 0.28, 'sine', 0.08);
  }
  function playQuarterChime(m, api) {
    const tunes = {
      15: [659.25, 783.99, 880, 987.77],
      30: [987.77, 783.99, 880, 659.25, 783.99, 1046.5],
      45: [783.99, 987.77, 880, 659.25, 783.99, 880, 987.77, 1174.66],
    };
    (tunes[m] || []).forEach((f, i) => {
      api.after(i * 145, () => {
        W.note(f, 0, 0.34, 'triangle', 0.15);
        W.note(f * 2, 0, 0.18, 'sine', 0.05);
      });
    });
  }
  function playMagicChime(api) {
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      api.after(i * 90, () => W.note(f, 0, 0.55, 'sine', 0.11));
    });
  }

  // ---------- Interactive Tower Clock SVG ----------
  const polar = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r];
  function renderClockSVG(mins24) {
    const H = Math.floor(mod(mins24, 1440) / 60), m = mod(mins24, 60);
    const hDeg = ((H % 12) * 60 + m) / 2, mDeg = m * 6;
    const isNight = H >= 21 || H < 6;
    let s = `<circle r="112" fill="${isNight ? '#2a2a4c' : '#8d5a2b'}" stroke="${INK}" stroke-width="5"/>`;
    s += `<circle r="98" fill="${isNight ? '#eef2ff' : '#fffaf0'}" stroke="${INK}" stroke-width="3"/>`;
    s += `<path d="M0 0 L0 -96 A96 96 0 0 1 96 0 Z" fill="#ffd23f" opacity=".16"/>`;
    s += `<path d="M0 0 L96 0 A96 96 0 0 1 0 96 Z" fill="#2ec4b6" opacity=".14"/>`;
    s += `<path d="M0 0 L0 96 A96 96 0 0 1 -96 0 Z" fill="#ff9f1c" opacity=".14"/>`;
    for (let i = 0; i < 12; i++) {
      const q = i % 3 === 0;
      const [x1, y1] = polar(i * 30, q ? 80 : 86), [x2, y2] = polar(i * 30, 94);
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${q ? '#c75b39' : INK}" stroke-width="${q ? 4.5 : 2.5}" stroke-linecap="round"/>`;
      const [nx, ny] = polar((i || 12) * 30, 67);
      s += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${q ? 20 : 16}" font-weight="700" fill="${INK}">${i || 12}</text>`;
    }
    s += `<g transform="rotate(${hDeg.toFixed(1)})"><path d="M-6 12 L-5 -44 Q0 -54 5 -44 L6 12 Z" fill="${INK}" stroke="#fff" stroke-width="2"/><circle cy="-48" r="11" fill="#3a86ff" stroke="${INK}" stroke-width="3"/></g>`;
    s += `<g transform="rotate(${mDeg.toFixed(1)})"><path d="M-3.5 14 L-3 -74 Q0 -82 3 -74 L3.5 14 Z" fill="#e63946" stroke="${INK}" stroke-width="1.5"/><circle cy="-76" r="11" fill="#e63946" stroke="${INK}" stroke-width="3"/></g>`;
    s += `<circle r="8.5" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>`;
    return s;
  }

  // ---------- Panoramic Village + Mediterranean Sea backdrop SVG ----------
  const VILLAGE_SVG = `<svg class="ct-panorama" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
    <!-- Mediterranean sea horizon -->
    <rect x="0" y="96" width="600" height="104" class="ct-sea"/>
    <path d="M24 114 q18 -4 36 0 t36 0 M230 112 q16 -4 32 0 t32 0 M485 112 q18 -4 36 0 t36 0 M38 134 q14 -3 28 0 M512 132 q14 -3 28 0" fill="none" stroke="rgba(255,255,255,.38)" stroke-width="3" stroke-linecap="round"/>
    <!-- Green coastal hills -->
    <path d="M0 200 V132 Q72 96 160 128 Q230 144 300 132 Q370 122 455 124 Q532 98 600 128 V200 Z" class="ct-hill"/>
    <!-- Left Mallorcan cottages with windows that light up at dusk/night -->
    <rect x="10" y="92" width="44" height="46" fill="#e8c39e" stroke="${INK}" stroke-width="3"/>
    <polygon points="4,92 32,70 60,92" fill="#c75b39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="20" y="104" width="10" height="12" rx="2" class="ct-win"/>
    <rect x="36" y="104" width="10" height="12" rx="2" class="ct-win"/>
    <rect x="60" y="102" width="38" height="38" fill="#d99a6c" stroke="${INK}" stroke-width="3"/>
    <polygon points="55,102 79,84 103,102" fill="#b84a39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="74" y="112" width="10" height="12" rx="2" class="ct-win"/>
    <!-- Mid-left village cottages: visible in the open horizon gap in sideways (640x360) view! -->
    <g class="ct-mid-village">
      <rect x="198" y="88" width="38" height="44" fill="#e8c39e" stroke="${INK}" stroke-width="3"/>
      <polygon points="192,88 217,68 242,88" fill="#c75b39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="206" y="100" width="9" height="11" rx="2" class="ct-win"/>
      <rect x="220" y="100" width="9" height="11" rx="2" class="ct-win"/>
      <rect x="240" y="98" width="32" height="34" fill="#d99a6c" stroke="${INK}" stroke-width="3"/>
      <polygon points="236,98 256,82 276,98" fill="#b84a39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="251" y="108" width="9" height="11" rx="2" class="ct-win"/>
      <circle cx="284" cy="116" r="12" fill="#3b7a57" stroke="${INK}" stroke-width="2.5"/>
    </g>
    <!-- Right Mallorcan cottages -->
    <rect x="498" y="100" width="38" height="38" fill="#e5b98e" stroke="${INK}" stroke-width="3"/>
    <polygon points="493,100 517,84 541,100" fill="#b84a39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="512" y="110" width="10" height="12" rx="2" class="ct-win"/>
    <rect x="542" y="90" width="44" height="48" fill="#d99a6c" stroke="${INK}" stroke-width="3"/>
    <polygon points="536,90 564,68 592,90" fill="#c75b39" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="552" y="102" width="10" height="12" rx="2" class="ct-win"/>
    <rect x="568" y="102" width="10" height="12" rx="2" class="ct-win"/>
    <!-- Street lamps glowing at dusk/night -->
    <line x1="112" y1="140" x2="112" y2="112" stroke="${INK}" stroke-width="3"/>
    <circle cx="112" cy="109" r="5" class="ct-lamp"/>
    <line x1="486" y1="140" x2="486" y2="112" stroke="${INK}" stroke-width="3"/>
    <circle cx="486" cy="109" r="5" class="ct-lamp"/>
  </svg>`;

  // ---------- Pitched Terracotta Belfry Roof SVG (real tower proportions, never squashed!) ----------
  const ROOF_SVG = `<svg class="ct-roof-svg" viewBox="0 0 210 68" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Roof tiles + pitched gable -->
    <polygon points="8,64 105,6 202,64" fill="#c75b39" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M36 47 H174 M62 32 H148" stroke="#9e3f24" stroke-width="2.5" opacity=".55"/>
    <!-- Stone bell arch tucked under the roof peak -->
    <path d="M84 64 V44 A21 21 0 0 1 126 44 V64 Z" fill="#3a2842" stroke="${INK}" stroke-width="3.5"/>
    <!-- Gold finial at roof peak -->
    <circle cx="105" cy="6" r="5" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
  </svg>`;

  // ---------- Stage CSS (scoped to .ct-*) ----------
  const STYLE = `<style>
    .ct-root {
      position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden;
      transition: background .6s ease;
      --ct-sky1: #6ec6f8; --ct-sky2: #daf3ff;
      --ct-stone: #e6c79c; --ct-stone2: #cca16e; --ct-stone-line: rgba(90, 58, 28, .18);
      --ct-door: #4f2f1e; --ct-pill-bg: #fffaf0; --ct-pill-ink: #2b2440;
      --ct-sea: #3ca9dc; --ct-hill: #66b85c; --ct-win: #647c99; --ct-lamp: #d9cfa4;
      background: linear-gradient(180deg, var(--ct-sky1) 0%, var(--ct-sky2) 56%, var(--ct-sea) 56%);
    }
    .ct-root[data-sky="dawn"] {
      --ct-sky1: #f29086; --ct-sky2: #ffe5b4; --ct-sea: #4f8ec4; --ct-hill: #5da65b;
      --ct-win: #ffd97d; --ct-lamp: #ffe066;
    }
    .ct-root[data-sky="day"] {
      --ct-sky1: #6ec6f8; --ct-sky2: #daf3ff; --ct-sea: #3ca9dc; --ct-hill: #66b85c;
      --ct-win: #7aa3c7; --ct-lamp: #e6dfbe;
    }
    .ct-root[data-sky="dusk"] {
      --ct-sky1: #695478; --ct-sky2: #f4a261; --ct-sea: #2d4e85; --ct-hill: #3f6f4c;
      --ct-win: #ffd23f; --ct-lamp: #ffd23f;
    }
    .ct-root[data-sky="night"] {
      --ct-sky1: #141a46; --ct-sky2: #31316d; --ct-stone: #998268; --ct-stone2: #7b6650;
      --ct-sea: #162b5c; --ct-hill: #24453a; --ct-win: #ffe066; --ct-lamp: #ffe066;
    }
    @media (prefers-color-scheme: dark) {
      .ct-root { --ct-pill-bg: #262542; --ct-pill-ink: #fff6e5; }
      .ct-root[data-sky="day"] { --ct-sky1: #2a5f9e; --ct-sky2: #5b8ec4; --ct-sea: #1e4d80; --ct-hill: #3a7a4a; }
    }

    /* Sky & village panorama behind the stone tower */
    .ct-sky-layer { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }
    .ct-stars { position: absolute; left: 0; right: 0; top: 0; opacity: 0; transition: opacity .6s; color: #fff6cc; font-size: 1rem; letter-spacing: 24px; padding: 6px 12px; }
    .ct-root[data-sky="night"] .ct-stars { opacity: .9; }
    .ct-orb {
      position: absolute; top: 8px; left: 50%; font-size: 2.1rem; line-height: 1;
      transform: translateX(-50%); transition: transform .6s ease;
    }
    .ct-root[data-sky="dawn"] .ct-orb { transform: translate(-135px, 14px); }
    .ct-root[data-sky="day"] .ct-orb { transform: translate(-115px, 0); }
    .ct-root[data-sky="dusk"] .ct-orb { transform: translate(122px, 14px); }
    .ct-root[data-sky="night"] .ct-orb { transform: translate(118px, 2px); }
    .ct-panorama { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 48%; }
    .ct-panorama .ct-sea { fill: var(--ct-sea); transition: fill .6s; }
    .ct-panorama .ct-hill { fill: var(--ct-hill); transition: fill .6s; }
    .ct-panorama .ct-win { fill: var(--ct-win); stroke: var(--ink); stroke-width: 1.8; transition: fill .5s; }
    .ct-panorama .ct-lamp { fill: var(--ct-lamp); stroke: var(--ink); stroke-width: 1.8; transition: fill .5s; }

    /* Main tower layout */
    .ct-wrap {
      position: relative; z-index: 2; flex: 1; min-height: 0;
      display: flex; flex-direction: column; align-items: center;
      padding: 0 8px 4px; gap: 0;
    }

    /* Unified stone belfry: pitched terracotta roof + bell + stone clock turret standing directly on the tower! */
    .ct-dial-area {
      position: relative; flex: 0 0 auto; width: min(94%, 430px);
      display: flex; flex-direction: column; align-items: center; gap: 0;
    }
    .ct-belfry {
      position: relative; z-index: 3;
      display: flex; flex-direction: column; align-items: center;
      width: clamp(164px, 46vw, 198px);
    }
    .ct-roof {
      position: relative; width: 112%; aspect-ratio: 210 / 68;
      margin-top: -12px; margin-bottom: -5px; z-index: 4;
      display: flex; align-items: flex-end; justify-content: center;
    }
    @media (min-height: 760px) {
      .ct-roof { margin-top: 2px; }
    }
    .ct-roof-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
    .ct-bell {
      position: relative; z-index: 5; font-size: 1.45rem; line-height: 1; margin-bottom: 5px;
      display: inline-block; transform-origin: 50% 10%;
      background: none; border: 0; padding: 0; cursor: pointer;
    }
    .ct-spire-toy {
      position: absolute; left: 50%; top: 0; width: 28px; height: 18px;
      transform: translateX(-50%); pointer-events: none;
    }
    .ct-bell.ringing { animation: ct-bell .28s ease-in-out infinite alternate; }
    @keyframes ct-bell { from { transform: rotate(-22deg); } to { transform: rotate(22deg); } }

    /* Stone masonry turret holding the clock dial (same marès stone as the lower tower!) */
    .ct-belfry-wall {
      position: relative; z-index: 3; width: 100%;
      background:
        repeating-linear-gradient(180deg, transparent 0 22px, var(--ct-stone-line) 22px 24px),
        linear-gradient(90deg, rgba(0, 0, 0, .09) 0%, transparent 14%, transparent 86%, rgba(0, 0, 0, .12) 100%),
        linear-gradient(180deg, var(--ct-stone) 0%, var(--ct-stone2) 100%);
      border: 4px solid var(--ink); border-bottom: 0; border-radius: 6px 6px 0 0;
      box-shadow: inset 0 4px 0 rgba(255, 255, 255, .28);
      padding: 6px 8px 8px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
    }
    .ct-clock-btn {
      position: relative; width: min(37vw, 22dvh, 148px); aspect-ratio: 1; flex: none;
      padding: 0; background: none; border: 0; line-height: 0; touch-action: none; cursor: grab;
    }
    .ct-clock-btn:active { cursor: grabbing; }
    .ct-clock-btn svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 3px 0 rgba(40, 30, 60, .28)); }

    /* Side controls & cameos positioned cleanly in the open sky flanking the stone belfry (never pushing the dial off-center!) */
    .ct-side-btns {
      position: absolute; right: -56px; top: 50%; transform: translateY(-50%); z-index: 6;
      display: flex; flex-direction: column; gap: 8px;
    }
    .ct-icon-btn {
      width: 44px; height: 44px; border-radius: 50%; padding: 0;
      background: var(--ct-pill-bg); color: var(--ct-pill-ink);
      border: 3px solid var(--ink); box-shadow: 0 3px 0 var(--ink);
      font-size: 1.28rem; display: grid; place-items: center;
    }
    .ct-icon-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--ink); }

    .ct-cameo {
      position: absolute; left: 8px; top: 34px; z-index: 15;
      font-size: 2rem; line-height: 1; pointer-events: none;
      filter: drop-shadow(0 3px 0 rgba(30, 20, 50, .35));
      animation: ct-cameo-in .35s cubic-bezier(.3, 1.5, .6, 1);
    }
    .ct-cameo[hidden] { display: none; }
    @keyframes ct-cameo-in { from { transform: scale(.3) translateY(10px); opacity: 0; } to { transform: none; opacity: 1; } }

    /* Stroke counter pill: pops cleanly on the left flank of the belfry on every chime stroke (1, 2, 3...) */
    .ct-stroke {
      position: absolute; left: 4px; bottom: 38px; z-index: 25;
      min-width: 44px; height: 44px; padding: 0 10px; border-radius: 999px;
      background: #ffd23f; color: #2b1d00; border: 3.5px solid var(--ink);
      box-shadow: 0 4px 0 var(--ink); font-size: 1.35rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; gap: 3px;
      pointer-events: none;
    }
    .ct-stroke[hidden] { display: none; }
    .ct-stroke.pop { animation: ct-spop .22s cubic-bezier(.3, 1.6, .6, 1); }
    @keyframes ct-spop { from { transform: scale(.6); } to { transform: scale(1.1); } }

    /* Info bar strictly BELOW the clock face (carved stone ribbon across the tower waist, never covers the dial!) */
    .ct-info-slot {
      position: relative; z-index: 8; width: 100%; min-height: 30px; margin-top: -5px; margin-bottom: -8px;
      display: flex; align-items: center; justify-content: center;
    }
    .ct-readout {
      display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap;
      background: var(--ct-pill-bg); color: var(--ct-pill-ink);
      border: 3px solid var(--ink); border-radius: 999px; box-shadow: 0 3px 0 var(--ink);
      padding: 2px 10px; max-width: 98%; line-height: 1.15;
    }
    .ct-readout[hidden] { display: none; }
    .ct-dig { font-weight: 700; font-size: 0.9rem; font-variant-numeric: tabular-nums; color: #c75b39; flex: none; }
    .ct-words { font-weight: 700; font-size: 0.86rem; text-align: center; }
    @media (prefers-color-scheme: dark) { .ct-dig { color: #ffd23f; } }

    .ct-banner {
      background: #ffd23f; color: #2b1d00; border: 3px solid var(--ink); border-radius: 999px;
      box-shadow: 0 3px 0 var(--ink); padding: 2px 12px; font-weight: 700; font-size: 0.88rem;
      max-width: 98%; text-align: center; line-height: 1.18;
      pointer-events: none; animation: ct-bpop .24s cubic-bezier(.3, 1.5, .6, 1);
    }
    .ct-banner[hidden] { display: none; }
    @keyframes ct-bpop { from { transform: scale(.82); opacity: 0; } to { transform: scale(1); opacity: 1; } }

    /* Stone tower shaft with battlements, masonry courses & arched cuckoo doors */
    .ct-tower {
      position: relative; flex: 1 1 auto; min-height: 0; width: min(92%, 426px); margin-top: 6px;
      background:
        repeating-linear-gradient(180deg, transparent 0 26px, var(--ct-stone-line) 26px 28px),
        linear-gradient(90deg, rgba(0, 0, 0, .09) 0%, transparent 10%, transparent 90%, rgba(0, 0, 0, .12) 100%),
        linear-gradient(180deg, var(--ct-stone) 0%, var(--ct-stone2) 100%);
      border: 4px solid var(--ink); border-radius: 10px 10px 14px 14px;
      box-shadow: inset 0 5px 0 rgba(255, 255, 255, .28), 0 6px 0 rgba(30, 20, 40, .25);
      padding: 8px 8px 6px; display: flex; flex-direction: column; gap: 4px;
    }
    /* Crenellated stone battlements along the tower shoulders */
    .ct-tower::before {
      content: ''; position: absolute; left: 8px; right: 8px; top: -10px; height: 9px;
      background: repeating-linear-gradient(90deg, var(--ct-stone) 0 18px, transparent 18px 30px);
      filter: drop-shadow(0 -2.5px 0 var(--ink)) drop-shadow(2px 0 0 var(--ink)) drop-shadow(-2px 0 0 var(--ink));
      pointer-events: none;
    }

    .ct-nav {
      flex: none; display: flex; align-items: center; justify-content: space-between; gap: 5px;
    }
    .ct-nav button {
      min-width: 44px; height: 44px; padding: 0 8px; border-radius: 14px;
      background: var(--yellow); color: var(--on-light);
      border: 3px solid var(--ink); box-shadow: 0 3px 0 var(--ink);
      font-size: 1.05rem; font-weight: 700; line-height: 1; flex: none;
    }
    .ct-nav button:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--ink); }
    .ct-floor-mid {
      flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px;
    }
    .ct-floor-title {
      width: 100%; text-align: center; font-weight: 700; font-size: clamp(12.5px, 0.76rem, 15px); line-height: 1.1;
      background: var(--ct-pill-bg); color: var(--ct-pill-ink);
      border: 2.5px solid var(--ink); border-radius: 999px; padding: 4px 4px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .ct-storey-dots { display: flex; gap: 5px; }
    .ct-storey-dots i { width: 10px; height: 6px; border-radius: 4px; background: rgba(58, 58, 92, .28); border: 1.5px solid var(--ink); display: block; }
    .ct-storey-dots i.on { background: #ffd23f; transform: scaleX(1.35); }

    .ct-doors {
      flex: 1 1 auto; min-height: 0;
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: 6px; align-items: stretch;
    }
    .ct-doors.lift-up { animation: ct-lift-up .34s cubic-bezier(.25, .9, .35, 1); }
    .ct-doors.lift-down { animation: ct-lift-down .34s cubic-bezier(.25, .9, .35, 1); }
    @keyframes ct-lift-up { from { transform: translateY(18px); opacity: .25; } to { transform: none; opacity: 1; } }
    @keyframes ct-lift-down { from { transform: translateY(-18px); opacity: .25; } to { transform: none; opacity: 1; } }

    .ct-door {
      position: relative; min-width: 0; min-height: 0;
      background: radial-gradient(circle at 50% 44%, #6a442e 0%, var(--ct-door) 76%);
      border: 3.5px solid var(--ink); border-radius: 42% 42% 10px 10px / 30% 30% 10px 10px;
      box-shadow: inset 0 4px 8px rgba(0, 0, 0, .42), 0 3px 0 rgba(40, 25, 18, .3);
      display: flex; align-items: flex-end; justify-content: center; padding: 4px 2px 3px;
      transition: transform .22s ease;
    }
    .ct-door.ct-lit {
      background: radial-gradient(circle at 50% 42%, #fff3b8 0%, #f4a261 70%, #b5653d 100%);
      box-shadow: 0 0 14px rgba(255, 210, 63, .9), inset 0 0 8px rgba(255, 255, 255, .6);
    }
    /* Resident bursting OUT towards her (1.6×) while counting strokes! */
    .ct-door.ct-out { z-index: 40; }
    .ct-door.ct-out .w-prize {
      transform: scale(1.6) translateY(-10%);
      transition: transform .26s cubic-bezier(.25, 1.5, .5, 1);
      filter: drop-shadow(0 10px 14px rgba(20, 15, 45, .45));
    }
    .ct-door.ct-out.ct-bob .w-prize {
      transform: scale(1.7) translateY(-16%) rotate(-5deg);
    }
    .ct-door.ct-knock { animation: ct-knock .42s ease-in-out; }
    @keyframes ct-knock { 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
    .ct-hr {
      position: absolute; left: 4px; top: 3px; z-index: 4; pointer-events: none;
      background: var(--ct-pill-bg); color: var(--ct-pill-ink);
      border: 2px solid var(--ink); border-radius: 999px;
      padding: 0 5px; font-size: 0.76rem; font-weight: 700; line-height: 1.25;
      font-variant-numeric: tabular-nums;
    }
    .ct-zzz {
      position: absolute; right: 3px; top: 2px; z-index: 5; pointer-events: none;
      font-size: 0.95rem; line-height: 1; display: none;
    }
    .ct-door.ct-asleep .ct-zzz { display: block; }
    .ct-door.ct-asleep .w-prize { opacity: .68; }

    /* Prize inside each door: GUARANTEED >= 60px wide at 360×640, 640×360 and 130% text! */
    .ct-door .w-prize {
      position: relative; z-index: 2;
      width: clamp(60px, 18vw, 80px); max-width: 94%;
      display: block; flex: none;
      transition: transform .28s ease;
    }
    .ct-door .w-prize.w-lv0 .w-pic > svg { filter: brightness(0) invert(1); opacity: .34; }

    /* Landscape (640×360): complete stone clock belfry standing to the ground on the left, village visible between, gallery right! */
    @media (min-aspect-ratio: 1/1) and (max-height: 560px) {
      .ct-panorama { height: 64%; }
      .ct-wrap {
        display: grid; grid-template-columns: 162px minmax(0, 1fr);
        align-items: stretch; gap: 46px; padding: 0 8px 4px 10px;
      }
      .ct-dial-area {
        width: 100%; height: 100%; justify-content: flex-end; gap: 0;
      }
      .ct-belfry {
        width: 100%; flex: 1 1 auto; min-height: 0;
      }
      .ct-roof { width: 112%; margin-top: -10px; margin-bottom: -4px; flex: none; }
      .ct-bell { font-size: 1.2rem; margin-bottom: 3px; }
      .ct-belfry-wall {
        flex: 1 1 auto; justify-content: flex-start; gap: 4px;
        border-bottom: 4px solid var(--ink); border-radius: 6px 6px 10px 10px;
        padding: 4px 6px 38px;
      }
      .ct-clock-btn { width: min(22vw, 41dvh, 132px); }
      .ct-side-btns {
        position: static; transform: none; flex-direction: row; gap: 10px; margin-top: 2px;
      }
      .ct-icon-btn { width: 44px; height: 44px; font-size: 1.15rem; }
      .ct-cameo { left: auto; right: -38px; top: 8px; font-size: 1.65rem; }
      .ct-stroke { left: auto; right: -42px; top: 44px; bottom: auto; min-width: 38px; height: 38px; font-size: 1.1rem; }
      .ct-info-slot {
        margin-top: 0; margin-bottom: 0; min-height: 26px; width: 100%;
        position: absolute; left: 0; right: 0; bottom: 5px; padding: 0 4px;
      }
      .ct-readout { padding: 2px 6px; gap: 4px; flex-wrap: wrap; }
      .ct-dig { font-size: 0.78rem; }
      .ct-words { font-size: 0.74rem; }
      .ct-banner { font-size: 0.76rem; padding: 2px 7px; }
      .ct-tower { width: auto; margin-top: 10px; padding: 6px 6px 5px; gap: 4px; }
      .ct-nav button { min-width: 44px; height: 44px; }
      .ct-floor-title { font-size: 0.8rem; padding: 3px 6px; }
      .ct-doors { gap: 5px; }
      .ct-door { padding: 2px 2px 2px; }
      .ct-door .w-prize { width: clamp(60px, 11.5vw, 76px); }
      .ct-root ~ .w-guest { width: 56px; }
      /* the sun going down and the moon show in the same gap */
      .ct-root[data-sky="dusk"] .ct-orb, .ct-root[data-sky="night"] .ct-orb { transform: translate(-80px, 30px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .ct-bell.ringing, .ct-doors.lift-up, .ct-doors.lift-down, .ct-cameo, .ct-banner, .ct-stroke.pop { animation: none !important; }
    }
  </style>`;

  // ---------- Corner mount ----------
  function mount(stage, api) {
    let mins24 = Number(api.get('mins24', 720));
    if (!Number.isFinite(mins24)) mins24 = 720;
    mins24 = mod(Math.round(mins24 / 15) * 15, 1440);
    let floor = floorOfHour(Math.floor(mins24 / 60));

    stage.innerHTML = `${STYLE}
      <div class="ct-root" data-sky="day">
        <div class="ct-sky-layer" aria-hidden="true">
          <div class="ct-stars">✦ ✧ ★ ✦ ✧ ★ ✦</div>
          <div class="ct-orb">☀️</div>
          ${VILLAGE_SVG}
        </div>
        <div class="ct-wrap">
          <div class="ct-dial-area">
            <span class="ct-cameo" hidden aria-hidden="true"></span>
            <span class="ct-stroke" hidden aria-hidden="true"></span>
            <div class="ct-belfry">
              <div class="ct-roof">
                ${ROOF_SVG}
                <span class="ct-spire-toy" data-toy="sing" aria-hidden="true"></span>
                <button type="button" class="ct-bell" aria-label="bell">🔔</button>
              </div>
              <div class="ct-belfry-wall">
                <button type="button" class="ct-clock-btn" aria-label="clock">
                  <svg viewBox="-120 -120 240 240" xmlns="http://www.w3.org/2000/svg"></svg>
                </button>
                <div class="ct-side-btns">
                  <button type="button" class="ct-icon-btn ct-ampm" aria-label="day-night">🌙</button>
                  <button type="button" class="ct-icon-btn ct-say" aria-label="listen">🔊</button>
                </div>
              </div>
            </div>
            <div class="ct-info-slot">
              <div class="ct-readout">
                <span class="ct-dig"></span>
                <span class="ct-words"></span>
              </div>
              <div class="ct-banner" hidden></div>
            </div>
          </div>
          <div class="ct-tower">
            <div class="ct-nav">
              <button type="button" class="ct-prev" aria-label="down">▼</button>
              <div class="ct-floor-mid">
                <span class="ct-floor-title"></span>
                <span class="ct-storey-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              </div>
              <button type="button" class="ct-next" aria-label="up">▲</button>
            </div>
            <div class="ct-doors"></div>
          </div>
        </div>
      </div>`;

    const root = stage.querySelector('.ct-root');
    const orb = root.querySelector('.ct-orb');
    const bellEl = root.querySelector('.ct-bell');
    const cameoEl = root.querySelector('.ct-cameo');
    const strokeEl = root.querySelector('.ct-stroke');
    const readoutEl = root.querySelector('.ct-readout');
    const bannerEl = root.querySelector('.ct-banner');
    const clockBtn = root.querySelector('.ct-clock-btn');
    const clockSvg = clockBtn.querySelector('svg');
    const ampmBtn = root.querySelector('.ct-ampm');
    const sayBtn = root.querySelector('.ct-say');
    const digEl = root.querySelector('.ct-dig');
    const wordsEl = root.querySelector('.ct-words');
    const titleEl = root.querySelector('.ct-floor-title');
    const dotsEl = root.querySelector('.ct-storey-dots');
    const doorsEl = root.querySelector('.ct-doors');
    const prevBtn = root.querySelector('.ct-prev');
    const nextBtn = root.querySelector('.ct-next');

    const prizeEls = {};
    PRIZES.forEach((p) => { prizeEls[p.id] = api.prize(p.id); });

    let bannerTimer = 0, cameoTimer = 0, strokeSeq = 0;

    function clearPerformance() {
      strokeSeq++;
      clearTimeout(cameoTimer);
      cameoEl.hidden = true;
      bellEl.classList.remove('ringing');
      strokeEl.hidden = true;
      doorsEl.querySelectorAll('.ct-door').forEach((d) => d.classList.remove('ct-out', 'ct-bob', 'ct-lit'));
    }

    function flashBanner(msg, ms = 2500) {
      clearTimeout(bannerTimer);
      bannerEl.textContent = M.t(msg);
      bannerEl.hidden = false;
      readoutEl.hidden = true;
      bannerTimer = api.after(ms, () => {
        bannerEl.hidden = true;
        readoutEl.hidden = false;
      });
    }

    function showCameo(emoji, ms = 2600) {
      clearTimeout(cameoTimer);
      cameoEl.textContent = emoji;
      cameoEl.hidden = false;
      cameoTimer = api.after(ms, () => { cameoEl.hidden = true; });
    }

    // Nine at night: the sky's own moon comes up from behind the sea, to its place
    function moonrise() {
      if (api.calm || !orb.animate) return;
      orb.style.transition = 'none';
      const { e: x, f: y } = new DOMMatrix(getComputedStyle(orb).transform), sea = root.clientHeight * 0.56;
      orb.animate([{ transform: `translate(${x}px, ${sea}px) scale(1.5)` }, { transform: `translate(${x}px, ${sea * 0.3}px) scale(1.5)`, offset: 0.6 }, { transform: `translate(${x}px, ${y}px)` }], { duration: 3200, easing: 'ease-out' }).onfinish = () => { orb.style.transition = ''; };
    }

    function skyMode(H) {
      if (H >= 5 && H < 8) return 'dawn';
      if (H >= 8 && H < 17) return 'day';
      if (H >= 17 && H < 21) return 'dusk';
      return 'night';
    }

    let wasNight = false;
    function updateSkyAndReadout(followFloor = false) {
      const H = Math.floor(mod(mins24, 1440) / 60), m = mod(mins24, 60);
      const sk = skyMode(H);
      const isNight = H >= 21 || H < 6;
      if (isNight && !wasNight) {
        doorsEl.querySelectorAll('.ct-door').forEach((d) => { delete d.dataset.awake; d.classList.remove('ct-lit'); });
      }
      wasNight = isNight;
      root.dataset.sky = sk;
      api.sky(...SKY_BAR[sk]);
      orb.textContent = sk === 'night' ? '🌙' : '☀️';
      // Show what the button switches TO (one moon at night, one sun during the day!)
      ampmBtn.textContent = isNight ? '☀️' : '🌙';
      clockSvg.innerHTML = renderClockSVG(mins24);
      digEl.textContent = `${pad(H)}:${pad(m)}`;
      wordsEl.textContent = timeWords(H, m);
      if (followFloor) {
        const want = floorOfHour(H);
        if (want !== floor) renderFloor(want, want > floor ? 'up' : 'down');
      }
      updateSleepState();
    }

    function updateSleepState() {
      const H = Math.floor(mod(mins24, 1440) / 60);
      const isNight = H >= 21 || H < 6;
      doorsEl.querySelectorAll('.ct-door').forEach((d) => {
        const id = d.dataset.id, b = byId(id);
        const lv = api.levels[id] || 0;
        const daytimeBird = b && b.hour >= 6 && b.hour <= 19;
        d.classList.toggle('ct-asleep', !!(lv && isNight && daytimeBird && !d.dataset.awake));
      });
    }

    function renderFloor(f, dir) {
      floor = mod(f, FLOORS.length);
      api.set('floor', floor);
      const fl = FLOORS[floor];
      titleEl.textContent = `${fl.icon} ${M.t(fl.label)}`;
      [...dotsEl.children].forEach((dot, i) => dot.classList.toggle('on', i === floor));
      doorsEl.classList.remove('lift-up', 'lift-down');
      doorsEl.innerHTML = '';
      const away = api.away;
      fl.ids.forEach((id) => {
        const b = byId(id);
        const el = prizeEls[id];
        api.paint(el);
        el.classList.toggle('w-away', away.includes(id));
        const door = document.createElement('div');
        door.className = 'ct-door';
        door.dataset.id = id;
        door.dataset.hour = String(b.hour);
        door.innerHTML = `<span class="ct-hr">${b.hour}h</span><span class="ct-zzz" aria-hidden="true">💤</span>`;
        door.appendChild(el);
        doorsEl.appendChild(door);
      });
      if (dir && !M.calm) {
        void doorsEl.offsetWidth;
        doorsEl.classList.add(dir === 'up' ? 'lift-up' : 'lift-down');
      }
      updateSleepState();
    }

    function lightDoor(id, ms = 2400) {
      const d = doorsEl.querySelector(`.ct-door[data-id="${id}"]`);
      if (!d) return null;
      d.dataset.awake = '1';
      d.classList.remove('ct-asleep');
      d.classList.add('ct-lit');
      api.after(ms, () => { d.classList.remove('ct-lit'); });
      return d;
    }

    // Count out the hour strokes (1, 2, 3... h12)! If the resident is won, it bursts OUT to 1.6x and sings on each beat!
    function strikeCount(h12, doorEl, birdId, onDone) {
      const seq = ++strokeSeq;
      bellEl.classList.add('ringing');
      if (doorEl) {
        doorEl.dataset.awake = '1';
        doorEl.classList.remove('ct-asleep');
        doorEl.classList.add('ct-lit', 'ct-out');
      }
      const gap = h12 > 6 ? 240 : 320;
      if (M.calm) {
        ringBellStroke(h12, h12);
        strokeEl.textContent = `🔔 ${h12}`;
        strokeEl.hidden = false;
        api.after(1400, () => {
          if (seq !== strokeSeq) return;
          bellEl.classList.remove('ringing');
          strokeEl.hidden = true;
          if (doorEl) doorEl.classList.remove('ct-out', 'ct-bob', 'ct-lit');
          if (onDone) onDone();
        });
        return;
      }
      for (let i = 1; i <= h12; i++) {
        api.after((i - 1) * gap, () => {
          if (seq !== strokeSeq) return;
          ringBellStroke(i, h12);
          strokeEl.textContent = `🔔 ${i}`;
          strokeEl.hidden = false;
          strokeEl.classList.remove('pop'); void strokeEl.offsetWidth; strokeEl.classList.add('pop');
          if (doorEl) {
            doorEl.classList.add('ct-bob');
            api.after(Math.round(gap * 0.52), () => { if (seq === strokeSeq) doorEl.classList.remove('ct-bob'); });
          }
          if (birdId && prizeEls[birdId] && prizeEls[birdId].isConnected && i % 2 === 1) {
            W.bits(prizeEls[birdId], ['♪', '♫'], 1, { up: true, y: 0.1, color: '#9b5de5' });
          }
        });
      }
      api.after(h12 * gap + 420, () => {
        if (seq !== strokeSeq) return;
        bellEl.classList.remove('ringing');
        strokeEl.hidden = true;
        if (doorEl) doorEl.classList.remove('ct-out', 'ct-bob');
        api.after(650, () => { if (seq === strokeSeq && doorEl) doorEl.classList.remove('ct-lit'); });
        if (onDone) onDone();
      });
    }

    function performOnFloor(ids, withSpeech) {
      const won = ids.filter((id) => api.levels[id] && !api.away.includes(id));
      won.forEach((id, i) => {
        api.after(i * 170, () => {
          const el = prizeEls[id];
          if (!el || !el.isConnected) return;
          lightDoor(id, 2600);
          if (withSpeech && i === 0) {
            api.poke(el);
          } else {
            const b = byId(id), lv = api.levels[id] || 1;
            const kind = lv >= 2 && b ? b.kind : 'hop';
            W.make(kind, el.firstElementChild || el, i > 0);
            if (lv === 3) W.bits(el, ['✨', '⭐'], 5, { color: '#ffb300' });
          }
        });
      });
      return won.length;
    }

    // ---------- Trigger what happens at the chosen time! ----------
    function chimeNow(speakTime = true) {
      clearPerformance();
      const H = Math.floor(mod(mins24, 1440) / 60), m = mod(mins24, 60);
      const h12 = H % 12 || 12;
      const phrase = timeWords(H, m);
      api.set('mins24', mins24);

      // Always keep the floor synced to the hour she set!
      const wantFloor = floorOfHour(H);
      if (wantFloor !== floor) renderFloor(wantFloor, wantFloor > floor ? 'up' : 'down');

      // Quarter discoveries (:15, :30, :45) — banner sits BELOW the clock face!
      if (m !== 0) {
        playQuarterChime(m, api);
        W.bits(clockBtn, m === 15 ? ['🎵'] : m === 30 ? ['🎶', '🎵'] : ['✨', '🎵'], 5, { up: true, color: '#9b5de5' });
        flashBanner(QUART_MSG[m], 2200);
        if (speakTime && M.speak) M.speak(phrase, M.lang);
        FLOORS[floor].ids.filter((id) => api.levels[id] && !api.away.includes(id)).forEach((id, i) => {
          api.after(200 + i * 140, () => {
            const el = prizeEls[id];
            if (el && el.isConnected) W.make('wave', el.firstElementChild || el, true);
          });
        });
        return;
      }

      // Every single o'clock has a village cameo + counted strokes from the very first cuckoo!
      const cameo = CAMEOS[H];
      if (cameo) {
        if (cameo.moon) moonrise(); else showCameo(cameo.e, Math.max(2600, h12 * 260 + 900));
        flashBanner(cameo.line, Math.max(2400, h12 * 250 + 800));
      }
      if (speakTime && M.speak) M.speak(phrase, M.lang);

      // Special 12:00 (Migdia) & 00:00 (Mitjanit): 12 counted bells + EVERYBODY bursts out!
      if (H === 12 || H === 0) {
        if (H === 0) playMagicChime(api);
        W.bits(clockBtn, H === 0 ? ['🌠', '✨', '⭐'] : ['🔔', '✨', '⭐'], 10);
        const resident = byHour(H);
        const hasRes = resident && api.levels[resident.id] && !api.away.includes(resident.id);
        const resDoor = hasRes ? doorsEl.querySelector(`.ct-door[data-id="${resident.id}"]`) : null;
        // Count 1..12 with the main resident stepping out, then all won birds on the floor celebrate together!
        strikeCount(12, resDoor, hasRes ? resident.id : null, () => {
          const n = performOnFloor(FLOORS[floor].ids, false);
          if (!n) {
            const anyWon = BIRDS.find((b) => api.levels[b.id] && !api.away.includes(b.id));
            if (anyWon) {
              renderFloor(floorOfId(anyWon.id), 'up');
              performOnFloor(FLOORS[floor].ids, true);
            }
          }
        });
        return;
      }

      // Regular o'clock (1..11, 13..23): resident bursts OUT to 1.6x, counts 1..h12, performs, then returns!
      const resident = byHour(H);
      const hasRes = resident && api.levels[resident.id] && !api.away.includes(resident.id);
      const door = resident ? doorsEl.querySelector(`.ct-door[data-id="${resident.id}"]`) : null;
      if (hasRes && door) {
        const el = prizeEls[resident.id];
        strikeCount(h12, door, resident.id, () => {
          if (el && el.isConnected) api.poke(el);
        });
      } else {
        // Shadow hour: the bell still counts 1..h12 AND the village cameo plays, plus a playful knock on the door!
        if (door) {
          door.classList.remove('ct-knock'); void door.offsetWidth; door.classList.add('ct-knock');
        }
        strikeCount(h12, null, null, null);
      }
    }

    // ---------- Dragging the tower clock hands (snaps to 15-min marks, auto day/night wrap & floor lift!) ----------
    let drag = null, prevA = 0, moved = false;
    function angleOf(e) {
      const r = clockSvg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 240 - 120;
      const y = (e.clientY - r.top) / r.height * 240 - 120;
      return { a: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), d: Math.hypot(x, y) };
    }
    const gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
    let rawMins = mins24;

    const onPointerMove = (e) => {
      if (!drag) return;
      const { a } = angleOf(e);
      let delta = a - prevA;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      if (Math.abs(delta) > 1.5) moved = true;
      prevA = a;
      rawMins = mod(rawMins + (drag === 'min' ? delta / 6 : delta * 2), 1440);
      const snapped = mod(Math.round(rawMins / 15) * 15, 1440);
      if (snapped !== mins24) {
        mins24 = snapped;
        W.note(520, 0, 0.04, 'triangle', 0.08);
        updateSkyAndReadout(true);
      }
    };
    const onPointerUp = () => {
      if (!drag) return;
      drag = null;
      if (!moved) {
        mins24 = mod(Math.floor(mins24 / 60) * 60 + 60, 1440);
        rawMins = mins24;
        updateSkyAndReadout(true);
      }
      chimeNow(true);
    };

    clockBtn.addEventListener('pointerdown', (e) => {
      clearPerformance();
      const { a, d } = angleOf(e);
      const mDeg = mod(mins24, 60) * 6, hDeg = mod(mins24, 720) / 2;
      const gm = gap(a, mDeg), gh = gap(a, hDeg);
      drag = gm + 14 < gh ? 'min' : gh + 14 < gm ? 'hour' : d > 58 ? 'min' : 'hour';
      prevA = a;
      rawMins = mins24;
      moved = false;
      try { clockBtn.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
      e.preventDefault();
    });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    ampmBtn.addEventListener('click', () => {
      mins24 = mod(mins24 + 720, 1440);
      rawMins = mins24;
      if (M.sounds && M.sounds.flip) M.sounds.flip();
      updateSkyAndReadout(true);
      chimeNow(true);
    });
    sayBtn.addEventListener('click', () => {
      chimeNow(true);
    });
    bellEl.addEventListener('click', () => {
      chimeNow(true);
    });
    prevBtn.addEventListener('click', () => {
      clearPerformance();
      if (M.sounds && M.sounds.flip) M.sounds.flip();
      renderFloor(floor - 1, 'down');
    });
    nextBtn.addEventListener('click', () => {
      clearPerformance();
      if (M.sounds && M.sounds.flip) M.sounds.flip();
      renderFloor(floor + 1, 'up');
    });
    doorsEl.addEventListener('click', (e) => {
      const d = e.target.closest('.ct-door.ct-asleep');
      if (d) { d.dataset.awake = '1'; d.classList.remove('ct-asleep'); }
    });

    // Initial render
    renderFloor(floor);
    updateSkyAndReadout(false);

    // Test & helper hook
    root.__tower = {
      setTime(H, m = 0, chime = true) {
        mins24 = mod(H * 60 + m, 1440);
        rawMins = mins24;
        updateSkyAndReadout(true);
        if (chime) chimeNow(false);
      },
      setFloor(f) { renderFloor(f, f > floor ? 'up' : 'down'); },
      get state() {
        return {
          mins24, floor, sky: root.dataset.sky, words: wordsEl.textContent,
          banner: bannerEl.hidden ? '' : bannerEl.textContent,
          cameo: cameoEl.hidden ? '' : cameoEl.textContent,
          stroke: strokeEl.hidden ? '' : strokeEl.textContent,
          outId: (doorsEl.querySelector('.ct-door.ct-out') || {}).dataset?.id || '',
        };
      },
    };

    return {
      arrive(id) {
        clearPerformance();
        const f = floorOfId(id);
        renderFloor(f, f > floor ? 'up' : 'down');
        const el = prizeEls[id];
        api.paint(el);
        lightDoor(id, 3000);
        return el;
      },
      destroy() {
        clearPerformance();
        clearTimeout(bannerTimer);
        clearTimeout(cameoTimer);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      },
    };
  }
  W.mount('clock', mount);
})();
