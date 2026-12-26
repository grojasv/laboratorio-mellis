// La baralla de la Pica — Wonder Cards Set 1: World Wonders (#01–#12)
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = 'var(--ink, #3a3a5c)';
  const CARDS = [
    {
      id: 'w01',
      num: 1,
      set: 'wonders',
      rarity: 'common',
      emoji: '🫒',
      color: '#2ec4b6',
      name: L('Serra de Tramuntana', 'Sierra de Tramuntana', 'Serra de Tramuntana'),
      fact: L(
        'A Mallorca, la gent va fer murs de pedra seca per crear terrasses amb oliveres. És Patrimoni de la Humanitat!',
        'En Mallorca, la gente construyó muros de piedra seca para crear terrazas con olivos. ¡Es Patrimonio de la Humanidad!',
        'In Mallorca, people built dry-stone walls to make terraces for olive trees. It\'s a World Heritage Site!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w01-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#bfe9ff"/>
<g clip-path="url(#w01-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<circle cx="132" cy="24" r="11" fill="#ffd23f"/>
<path d="M-4 96 L30 34 L54 54 L84 16 L118 58 L140 46 L164 66 L164 124 L-4 124 Z" fill="#8cc084" stroke-width="3.5"/>
<path d="M74 30 L84 16 L94 30 L88 28 L84 33 L80 28 Z" fill="#c9c3b5" stroke-width="2.5"/>
<path d="M104 92 Q132 80 164 84 L164 124 L104 124 Z" fill="#3a86ff" stroke-width="3.5"/>
<path d="M118 100 q6 -4 12 0 q6 4 12 0" fill="none" stroke="#ffffff" stroke-width="2.5"/>
<path d="M8 82 Q40 72 74 80" fill="none" stroke="#d9b98a" stroke-width="4" stroke-dasharray="6 3"/>
<path d="M4 98 Q46 88 92 96" fill="none" stroke="#d9b98a" stroke-width="4" stroke-dasharray="6 3"/>
<path d="M2 114 Q50 104 100 112" fill="none" stroke="#d9b98a" stroke-width="4" stroke-dasharray="6 3"/>
<path d="M30 80 L30 70" fill="none" stroke="#8a5a3c" stroke-width="3"/>
<ellipse cx="30" cy="64" rx="10" ry="7" fill="#5a8f4a" stroke-width="2.5"/>
<path d="M60 96 L60 86" fill="none" stroke="#8a5a3c" stroke-width="3"/>
<ellipse cx="60" cy="80" rx="11" ry="7.5" fill="#5a8f4a" stroke-width="2.5"/>
<path d="M22 110 L22 100" fill="none" stroke="#8a5a3c" stroke-width="3"/>
<ellipse cx="22" cy="94" rx="10" ry="7" fill="#5a8f4a" stroke-width="2.5"/>
<path d="M80 108 L80 100" fill="none" stroke="#8a5a3c" stroke-width="3"/>
<ellipse cx="80" cy="94" rx="9" ry="6.5" fill="#5a8f4a" stroke-width="2.5"/>
<circle cx="57" cy="79" r="1.6" fill="#9b5de5" stroke="none"/>
<circle cx="64" cy="81" r="1.6" fill="#9b5de5" stroke="none"/>
</g>
</svg>`,
    },
    {
      id: 'w02',
      num: 2,
      set: 'wonders',
      rarity: 'common',
      emoji: '⛪',
      color: '#ff9f1c',
      name: L('Sagrada Família', 'Sagrada Familia', 'Sagrada Família'),
      fact: L(
        'Gaudí la va imaginar a Barcelona. Les columnes semblen arbres d’un bosc de pedra!',
        'Gaudí la imaginó en Barcelona. ¡Las columnas parecen árboles de un bosque de piedra!',
        'Gaudí designed it in Barcelona. Its columns look like trees in a stone forest!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w02-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe3f1"/>
<g clip-path="url(#w02-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<circle cx="24" cy="24" r="9" fill="#ffd23f"/>
<path d="M22 112 L22 52 Q30 26 38 52 L38 112 Z" fill="#e9c98b"/>
<path d="M42 112 L42 40 Q51 12 60 40 L60 112 Z" fill="#e9c98b"/>
<path d="M100 112 L100 40 Q109 12 118 40 L118 112 Z" fill="#e9c98b"/>
<path d="M122 112 L122 52 Q130 26 138 52 L138 112 Z" fill="#e9c98b"/>
<path d="M68 112 L68 30 Q80 -2 92 30 L92 112 Z" fill="#f2dba8" stroke-width="3.5"/>
<path d="M80 2 L80 14 M74 8 L86 8" fill="none" stroke="#ffd23f" stroke-width="3"/>
<circle cx="30" cy="34" r="3.5" fill="#e5383b" stroke-width="2"/>
<circle cx="51" cy="20" r="3.5" fill="#3fb36b" stroke-width="2"/>
<circle cx="109" cy="20" r="3.5" fill="#3a86ff" stroke-width="2"/>
<circle cx="130" cy="34" r="3.5" fill="#ff6fb5" stroke-width="2"/>
<path d="M12 120 L12 84 L148 84 L148 120 Z" fill="#d9b276" stroke-width="3.5"/>
<path d="M64 120 L64 100 Q80 82 96 100 L96 120 Z" fill="#9b5de5"/>
<path d="M28 106 L28 96 Q33 90 38 96 L38 106 Z" fill="#3a86ff" stroke-width="2.5"/>
<path d="M122 106 L122 96 Q127 90 132 96 L132 106 Z" fill="#3a86ff" stroke-width="2.5"/>
<ellipse cx="80" cy="50" rx="4" ry="6" fill="#ff9f1c" stroke-width="2"/>
<ellipse cx="51" cy="58" rx="3" ry="5" fill="#ff9f1c" stroke-width="2"/>
<ellipse cx="109" cy="58" rx="3" ry="5" fill="#ff9f1c" stroke-width="2"/>
</g>
</svg>`,
    },
    {
      id: 'w03',
      num: 3,
      set: 'wonders',
      rarity: 'common',
      emoji: '🐠',
      color: '#3a86ff',
      name: L('Gran Barrera de Corall', 'Gran Barrera de Coral', 'Great Barrier Reef'),
      fact: L(
        'És el grup d’esculls de corall més gran del món, a Austràlia. Hi viuen peixos pallasso i tortugues marines!',
        'Es el grupo de arrecifes de coral más grande del mundo, en Australia. ¡Allí viven peces payaso y tortugas marinas!',
        'It\'s the biggest group of coral reefs in the world, in Australia. Clownfish and sea turtles live there!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w03-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#7fdbe3"/>
<g clip-path="url(#w03-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 18 Q20 10 40 18 T80 18 T120 18 T164 18" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.8"/>
<path d="M-4 104 Q40 94 80 102 T164 100 L164 124 L-4 124 Z" fill="#ffe0a3" stroke-width="3.5"/>
<path d="M20 104 L20 80 M20 90 L10 76 M20 86 L30 70 M30 70 L34 62 M10 76 L6 66" fill="none" stroke="#ff6fb5" stroke-width="6"/>
<path d="M120 102 Q118 76 128 66 Q134 76 132 88 Q140 74 148 76 Q146 92 136 102 Z" fill="#ff9f1c"/>
<path d="M92 104 Q86 92 94 86 Q102 92 98 104 Z" fill="#9b5de5" stroke-width="2.5"/>
<circle cx="50" cy="100" r="7" fill="#e5383b" stroke-width="2.5"/>
<path d="M58 50 L50 42 L50 58 Z" fill="#ff9f1c" stroke-width="2.5"/>
<ellipse cx="72" cy="50" rx="15" ry="9" fill="#ff9f1c"/>
<path d="M66 42 Q63 50 66 58 M76 42 Q79 50 76 58" fill="none" stroke="#ffffff" stroke-width="3"/>
<circle cx="82" cy="48" r="1.8" fill="${INK}" stroke="none"/>
<ellipse cx="118" cy="38" rx="17" ry="11" fill="#3fb36b" stroke-width="3.5"/>
<path d="M110 34 L118 30 L126 34 L122 42 L114 42 Z" fill="#9fdc7c" stroke-width="2"/>
<circle cx="139" cy="34" r="6" fill="#9fdc7c"/>
<path d="M106 28 Q100 20 108 22 M106 48 Q100 56 108 54 M128 28 Q134 20 130 26 M128 48 Q134 56 130 50" fill="#9fdc7c" stroke-width="2.5"/>
<circle cx="141" cy="33" r="1.4" fill="${INK}" stroke="none"/>
<circle cx="36" cy="40" r="3" fill="none" stroke="#ffffff" stroke-width="2"/>
<circle cx="40" cy="30" r="2" fill="none" stroke="#ffffff" stroke-width="2"/>
</g>
</svg>`,
    },
    {
      id: 'w04',
      num: 4,
      set: 'wonders',
      rarity: 'common',
      emoji: '🐪',
      color: '#ffd23f',
      name: L('Piràmides de Gizeh', 'Pirámides de Guiza', 'Pyramids of Giza'),
      fact: L(
        'Els antics egipcis varen alçar les piràmides amb blocs de pedra enormes. Fa més de 4500 anys!',
        'Los antiguos egipcios levantaron las pirámides con enormes bloques de piedra. ¡Hace más de cuatro mil quinientos años!',
        'The ancient Egyptians built the pyramids from huge stone blocks. That was more than four thousand years ago!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w04-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe8a3"/>
<g clip-path="url(#w04-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<circle cx="130" cy="26" r="13" fill="#ff9f1c"/>
<path d="M112 98 L136 64 L160 98 Z" fill="#e8b75a"/>
<path d="M136 64 L144 98 L160 98 Z" fill="#c9963f" stroke-width="2.5"/>
<path d="M4 98 L36 54 L68 98 Z" fill="#e8b75a"/>
<path d="M36 54 L46 98 L68 98 Z" fill="#c9963f" stroke-width="2.5"/>
<path d="M34 100 L80 24 L126 100 Z" fill="#f2c46d" stroke-width="3.5"/>
<path d="M80 24 L94 100 L126 100 Z" fill="#d9a54d" stroke-width="3"/>
<path d="M68 44 L84 44 M58 62 L88 62 M48 80 L91 80" fill="none" stroke="#b9873a" stroke-width="2"/>
<path d="M72 30 L80 24 L86 30 Z" fill="#ffd23f" stroke-width="2"/>
<path d="M-4 104 Q40 92 80 102 T164 100 L164 124 L-4 124 Z" fill="#f7d58c" stroke-width="3.5"/>
<path d="M18 112 q4 -8 10 -6 q4 -8 10 -2 l0 8" fill="#c9963f" stroke-width="2.5"/>
<path d="M22 110 L22 116 M34 110 L34 116" fill="none" stroke-width="2.5"/>
</g>
</svg>`,
    },
    {
      id: 'w05',
      num: 5,
      set: 'wonders',
      rarity: 'common',
      emoji: '🦙',
      color: '#3fb36b',
      name: L('Machu Picchu', 'Machu Picchu', 'Machu Picchu'),
      fact: L(
        'Els inques varen fer aquesta ciutat de pedra als Andes, al Perú. És tan amunt que sovint queda entre núvols!',
        'Los incas construyeron esta ciudad de piedra en los Andes, en Perú. ¡Está tan alta que a menudo queda entre nubes!',
        'The Incas built this stone city high in the Andes of Peru. It\'s so high that clouds often float around it!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w05-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#d9f2ff"/>
<g clip-path="url(#w05-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 70 L30 40 L60 66 Z" fill="#a7c7a0" stroke-width="2.5"/>
<path d="M88 124 L96 40 Q112 6 128 36 L150 124 Z" fill="#3fb36b" stroke-width="3.5"/>
<path d="M100 24 q8 -6 16 0 q10 -2 10 6 q-18 4 -26 -6 Z" fill="#ffffff" stroke-width="2.5"/>
<path d="M-4 124 L-4 74 L96 74 L96 124 Z" fill="#7cc46a" stroke-width="3.5"/>
<path d="M-4 86 L96 86 M-4 98 L96 98 M-4 110 L96 110" fill="none" stroke="#5a9a4a" stroke-width="2.5"/>
<path d="M12 74 L12 62 L30 62 L30 74 Z" fill="#c9c3b5" stroke-width="2.5"/>
<path d="M9 63 L21 50 L33 63 Z" fill="#c9963f" stroke-width="2.5"/>
<path d="M40 74 L40 60 L60 60 L60 74 Z" fill="#c9c3b5" stroke-width="2.5"/>
<path d="M37 61 L50 47 L63 61 Z" fill="#c9963f" stroke-width="2.5"/>
<path d="M68 74 L68 64 L84 64 L84 74 Z" fill="#c9c3b5" stroke-width="2.5"/>
<path d="M65 65 L76 54 L87 65 Z" fill="#c9963f" stroke-width="2.5"/>
<path d="M2 30 q6 -8 14 -2 q8 -6 14 2 q-14 6 -28 0 Z" fill="#ffffff" stroke-width="2.5"/>
<ellipse cx="44" cy="100" rx="12" ry="7" fill="#ffffff"/>
<path d="M52 96 L54 82 L60 82 L58 98" fill="#ffffff"/>
<path d="M55 82 L54 76 M59 82 L60 76" fill="none" stroke-width="2.5"/>
<path d="M36 106 L36 114 M52 106 L52 114" fill="none" stroke-width="2.5"/>
<circle cx="58" cy="85" r="1.3" fill="${INK}" stroke="none"/>
<path d="M40 97 L48 97" fill="none" stroke="#ff6fb5" stroke-width="3"/>
</g>
</svg>`,
    },
    {
      id: 'w06',
      num: 6,
      set: 'wonders',
      rarity: 'common',
      emoji: '🧱',
      color: '#e5383b',
      name: L('Gran Muralla Xinesa', 'Gran Muralla China', 'Great Wall of China'),
      fact: L(
        'Aquesta muralla antiga serpenteja per les muntanyes durant milers de quilòmetres. És llarguíssima!',
        'Esta muralla antigua serpentea por las montañas durante miles de kilómetros. ¡Es larguísima!',
        'This ancient wall snakes over the mountains for thousands of kilometres. It\'s super long!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w06-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#cdeffd"/>
<g clip-path="url(#w06-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<circle cx="28" cy="22" r="10" fill="#ffd23f"/>
<path d="M-4 70 L30 36 L62 62 L100 26 L134 56 L164 38 L164 124 L-4 124 Z" fill="#8cc084" stroke-width="3.5"/>
<path d="M-4 96 L40 70 L80 92 L120 66 L164 86 L164 124 L-4 124 Z" fill="#5fae5a" stroke-width="3"/>
<path d="M-6 112 C20 104 30 72 56 70 C82 68 84 96 108 92 C132 88 128 54 166 50" fill="none" stroke="${INK}" stroke-width="17"/>
<path d="M-6 112 C20 104 30 72 56 70 C82 68 84 96 108 92 C132 88 128 54 166 50" fill="none" stroke="#e3c48f" stroke-width="11"/>
<path d="M-6 112 C20 104 30 72 56 70 C82 68 84 96 108 92 C132 88 128 54 166 50" fill="none" stroke="#c9a46a" stroke-width="2" stroke-dasharray="4 5"/>
<path d="M48 72 L48 54 L64 54 L64 72 Z" fill="#e3c48f"/>
<path d="M48 54 L48 49 L52 49 L52 54 M54 54 L54 49 L58 49 L58 54 M60 54 L60 49 L64 49 L64 54" fill="#e3c48f" stroke-width="2"/>
<path d="M54 72 L54 64 Q56 61 58 64 L58 72" fill="${INK}" stroke="none"/>
<path d="M128 62 L128 44 L144 44 L144 62 Z" fill="#e3c48f"/>
<path d="M128 44 L128 39 L132 39 L132 44 M134 44 L134 39 L138 39 L138 44 M140 44 L140 39 L144 39 L144 44" fill="#e3c48f" stroke-width="2"/>
<path d="M134 62 L134 54 Q136 51 138 54 L138 62" fill="${INK}" stroke="none"/>
<path d="M74 22 q4 -3 8 0 M86 16 q4 -3 8 0" fill="none" stroke-width="2.5"/>
</g>
</svg>`,
    },
    {
      id: 'w07',
      num: 7,
      set: 'wonders',
      rarity: 'common',
      emoji: '🌈',
      color: '#2ec4b6',
      name: L('Cascades Victòria', 'Cataratas Victoria', 'Victoria Falls'),
      fact: L(
        'Aquesta cascada gegant d’Àfrica aixeca tanta boira que des de lluny sembla fum. Sovint hi surt l’arc de Sant Martí!',
        'Esta catarata gigante de África levanta tanta niebla que de lejos parece humo. ¡A menudo sale el arcoíris!',
        'This giant African waterfall makes so much mist that from far away it looks like smoke. Rainbows often appear there!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w07-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#bde6ff"/>
<g clip-path="url(#w07-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 40 L164 40 L164 124 L-4 124 Z" fill="#a0673d" stroke-width="3.5"/>
<path d="M-4 40 Q40 30 80 38 T164 36 L164 46 L-4 46 Z" fill="#3fb36b" stroke-width="3"/>
<path d="M14 46 L146 46 L146 98 L14 98 Z" fill="#ffffff" stroke-width="3.5"/>
<path d="M26 50 L26 92 M42 50 L42 94 M58 50 L58 90 M74 50 L74 94 M90 50 L90 92 M106 50 L106 94 M122 50 L122 90 M136 50 L136 92" fill="none" stroke="#3a86ff" stroke-width="3"/>
<path d="M30 110 Q30 56 80 56 Q130 56 130 110" fill="none" stroke="#e5383b" stroke-width="4"/>
<path d="M36 110 Q36 62 80 62 Q124 62 124 110" fill="none" stroke="#ffd23f" stroke-width="4"/>
<path d="M42 110 Q42 68 80 68 Q118 68 118 110" fill="none" stroke="#3fb36b" stroke-width="4"/>
<path d="M48 110 Q48 74 80 74 Q112 74 112 110" fill="none" stroke="#9b5de5" stroke-width="4"/>
<path d="M-4 124 L-4 100 q12 -14 26 -4 q12 -14 28 -2 q14 -12 30 0 q14 -12 30 -2 q14 -12 28 0 q12 -10 26 0 L164 124 Z" fill="#ffffff" stroke-width="3"/>
<circle cx="22" cy="20" r="8" fill="#ffd23f"/>
<path d="M120 18 q8 -8 16 0 q8 -2 8 6 l-28 0 Z" fill="#ffffff" stroke-width="2.5"/>
</g>
</svg>`,
    },
    {
      id: 'w08',
      num: 8,
      set: 'wonders',
      rarity: 'rare',
      emoji: '🏛️',
      color: '#ff6fb5',
      name: L('Petra', 'Petra', 'Petra'),
      fact: L(
        'A Petra hi ha edificis tallats dins la roca rosa. Els nabateus els varen fer a Jordània fa uns 2000 anys.',
        'En Petra hay edificios tallados en la roca rosa. Los nabateos los hicieron en Jordania hace unos dos mil años.',
        'Petra has buildings carved into pink rock. The Nabataeans made them in Jordan around two thousand years ago.'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w08-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffd8c2"/>
<g clip-path="url(#w08-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 -4 L164 -4 L164 124 L-4 124 Z" fill="#e58f84" stroke="none"/>
<path d="M30 -4 Q22 30 28 60 Q20 90 26 124 L134 124 Q140 90 132 60 Q138 30 130 -4 Z" fill="#f7b7a3" stroke-width="3.5"/>
<path d="M8 20 Q14 40 6 60 M150 30 Q144 50 152 70 M14 88 Q20 100 12 112" fill="none" stroke="#c96a60" stroke-width="2.5"/>
<path d="M52 24 L52 18 Q80 4 108 18 L108 24 Z" fill="#f2a490"/>
<path d="M70 20 L70 6 Q80 -2 90 6 L90 20" fill="#f2a490"/>
<path d="M44 52 L80 30 L116 52 Z" fill="#f2a490"/>
<path d="M44 52 L116 52 L116 58 L44 58 Z" fill="#e88d7a" stroke-width="2.5"/>
<path d="M50 58 L50 110 M62 58 L62 110 M98 58 L98 110 M110 58 L110 110" fill="none" stroke-width="3"/>
<path d="M46 58 L114 58 L114 110 L46 110 Z" fill="none" stroke-width="3"/>
<path d="M72 110 L72 76 Q80 68 88 76 L88 110 Z" fill="#7a3b3b"/>
<path d="M40 110 L120 110 L124 118 L36 118 Z" fill="#d9776a" stroke-width="2.5"/>
<circle cx="80" cy="42" r="3" fill="#ffd23f" stroke-width="2"/>
<path d="M60 26 L60 22 M100 26 L100 22" fill="none" stroke-width="2"/>
</g>
</svg>`,
    },
    {
      id: 'w09',
      num: 9,
      set: 'wonders',
      rarity: 'rare',
      emoji: '🗻',
      color: '#9b5de5',
      name: L('Mont Fuji', 'Monte Fuji', 'Mount Fuji'),
      fact: L(
        'És un volcà amb el cim nevat i la muntanya més alta del Japó. A la primavera, els cirerers floreixen al seu voltant!',
        'Es un volcán con la cima nevada y la montaña más alta de Japón. ¡En primavera, los cerezos florecen a su alrededor!',
        'It\'s a volcano with a snowy top and the tallest mountain in Japan. In spring, cherry trees bloom all around it!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w09-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe0ec"/>
<g clip-path="url(#w09-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<circle cx="122" cy="30" r="14" fill="#e5383b"/>
<path d="M-4 100 L58 30 L102 30 L164 100 Z" fill="#6c7bd9" stroke-width="3.5"/>
<path d="M58 30 L102 30 L118 48 L108 44 L100 52 L90 44 L80 54 L70 44 L60 52 L52 44 L42 48 Z" fill="#ffffff" stroke-width="3"/>
<path d="M-4 96 L164 96 L164 124 L-4 124 Z" fill="#3a86ff" stroke-width="3.5"/>
<path d="M36 106 q6 -4 12 0 q6 4 12 0 M96 112 q6 -4 12 0 q6 4 12 0" fill="none" stroke="#ffffff" stroke-width="2.5"/>
<path d="M-4 18 Q18 22 32 40" fill="none" stroke="#8a5a3c" stroke-width="4"/>
<circle cx="8" cy="16" r="7" fill="#ff6fb5" stroke-width="2.5"/>
<circle cx="22" cy="26" r="7" fill="#ffb3d6" stroke-width="2.5"/>
<circle cx="32" cy="40" r="6" fill="#ff6fb5" stroke-width="2.5"/>
<circle cx="16" cy="36" r="5" fill="#ffb3d6" stroke-width="2.5"/>
<circle cx="8" cy="16" r="1.8" fill="#ffd23f" stroke="none"/>
<circle cx="22" cy="26" r="1.8" fill="#ffd23f" stroke="none"/>
<circle cx="32" cy="40" r="1.6" fill="#ffd23f" stroke="none"/>
<path d="M52 70 l3 3 M140 64 l3 -2" fill="none" stroke="#ff6fb5" stroke-width="3"/>
</g>
</svg>`,
    },
    {
      id: 'w10',
      num: 10,
      set: 'wonders',
      rarity: 'rare',
      emoji: '🕌',
      color: '#ff6fb5',
      name: L('Taj Mahal', 'Taj Mahal', 'Taj Mahal'),
      fact: L(
        'És un monument de marbre blanc de l’Índia. Sembla rosa quan surt el sol i daurat quan es pon!',
        'Es un monumento de mármol blanco de la India. ¡Parece rosa al amanecer y dorado al atardecer!',
        'This monument in India is made of white marble. It looks pink at sunrise and golden at sunset!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<clipPath id="w10-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath>
<linearGradient id="w10-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3d6"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
</defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="url(#w10-sky)"/>
<g clip-path="url(#w10-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M18 92 L18 38 L26 38 L26 92 Z" fill="#fff7f2"/>
<path d="M16 38 Q22 28 28 38 Z" fill="#fff7f2" stroke-width="2.5"/>
<path d="M134 92 L134 38 L142 38 L142 92 Z" fill="#fff7f2"/>
<path d="M132 38 Q138 28 144 38 Z" fill="#fff7f2" stroke-width="2.5"/>
<path d="M44 92 L44 54 L116 54 L116 92 Z" fill="#fff7f2" stroke-width="3.5"/>
<path d="M58 54 Q52 34 80 18 Q108 34 102 54 Z" fill="#ffffff" stroke-width="3.5"/>
<path d="M80 18 L80 8" fill="none" stroke-width="2.5"/>
<circle cx="80" cy="7" r="2.5" fill="#ffd23f" stroke-width="2"/>
<path d="M46 54 Q46 44 54 40 Q62 44 62 54 Z" fill="#ffffff" stroke-width="2.5"/>
<path d="M98 54 Q98 44 106 40 Q114 44 114 54 Z" fill="#ffffff" stroke-width="2.5"/>
<path d="M70 92 L70 70 Q80 58 90 70 L90 92 Z" fill="#9b5de5" stroke-width="2.5"/>
<path d="M50 80 L50 70 Q54 64 58 70 L58 80 Z M102 80 L102 70 Q106 64 110 70 L110 80 Z" fill="#c9b6f2" stroke-width="2"/>
<path d="M-4 92 L164 92 L164 124 L-4 124 Z" fill="#f2dba8" stroke-width="3.5"/>
<path d="M66 96 L94 96 L102 124 L58 124 Z" fill="#7fc8ff" stroke-width="3"/>
<path d="M76 104 L84 104 M74 114 L86 114" fill="none" stroke="#ffffff" stroke-width="2"/>
</g>
</svg>`,
    },
    {
      id: 'w11',
      num: 11,
      set: 'wonders',
      rarity: 'rare',
      emoji: '🦜',
      color: '#3fb36b',
      name: L('Selva Amazònica', 'Selva Amazónica', 'Amazon Rainforest'),
      fact: L(
        'És la selva tropical més gran del món. Hi viuen jaguars, guacamais i dofins rosats de riu!',
        'Es la selva tropical más grande del mundo. ¡Allí viven jaguares, guacamayos y delfines rosados de río!',
        'It\'s the biggest rainforest in the world. Jaguars, macaws and pink river dolphins live there!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="w11-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="#c8f2c0"/>
<g clip-path="url(#w11-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 30 Q20 10 40 24 Q60 4 84 22 Q108 2 128 20 Q148 8 164 22 L164 -4 L-4 -4 Z" fill="#2e8b57" stroke-width="3.5"/>
<path d="M-4 74 Q40 62 70 80 Q100 98 164 84 L164 124 L-4 124 Z" fill="#3a86ff" stroke-width="3.5"/>
<path d="M-4 74 L-4 60 Q20 52 40 66 Q20 66 -4 74 Z" fill="#3fb36b"/>
<path d="M164 84 L164 70 Q140 64 124 80 Q144 78 164 84 Z" fill="#3fb36b"/>
<path d="M20 104 q6 -4 12 0 M120 108 q6 -4 12 0" fill="none" stroke="#ffffff" stroke-width="2.5"/>
<path d="M54 104 Q66 80 92 88 Q86 96 98 98 Q84 104 76 100 Q64 104 54 104 Z" fill="#ff8fc4"/>
<path d="M92 88 L102 86" fill="none" stroke-width="3"/>
<path d="M70 88 L66 80 L76 86" fill="#ff8fc4" stroke-width="2.5"/>
<circle cx="86" cy="90" r="1.6" fill="${INK}" stroke="none"/>
<path d="M52 104 L44 100 L46 108 Z" fill="#ff8fc4" stroke-width="2.5"/>
<path d="M14 18 L16 60" fill="none" stroke="#8a5a3c" stroke-width="4"/>
<path d="M120 30 L150 30" fill="none" stroke="#8a5a3c" stroke-width="4"/>
<ellipse cx="134" cy="40" rx="8" ry="11" fill="#e5383b"/>
<path d="M128 40 Q122 54 130 60 Q134 50 136 44 Z" fill="#3a86ff" stroke-width="2.5"/>
<path d="M132 50 L128 66 L136 54 Z" fill="#ffd23f" stroke-width="2"/>
<circle cx="136" cy="28" r="6" fill="#e5383b"/>
<path d="M141 27 Q146 30 141 33 Z" fill="#ffd23f" stroke-width="2"/>
<circle cx="137" cy="27" r="1.6" fill="#ffffff" stroke="none"/>
</g>
</svg>`,
    },
    {
      id: 'w12',
      num: 12,
      set: 'wonders',
      rarity: 'legendary',
      emoji: '🌌',
      color: '#9b5de5',
      name: L('Aurora boreal', 'Aurora boreal', 'Northern Lights'),
      fact: L(
        'Petites partícules del Sol fan brillar l’aire del cel polar. Hi ballen cintes de llum verda i lila!',
        'Pequeñas partículas del Sol hacen brillar el aire del cielo polar. ¡En el cielo bailan cintas de luz verde y lila!',
        'Tiny particles from the Sun make the air glow near the poles. Ribbons of green and purple light dance in the sky!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<clipPath id="w12-clip"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath>
<linearGradient id="w12-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1745"/><stop offset="1" stop-color="#3b2f7a"/></linearGradient>
</defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="url(#w12-sky)"/>
<g clip-path="url(#w12-clip)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-4 40 C30 10 50 60 84 30 C112 6 132 44 164 20" fill="none" stroke="#3fe0a0" stroke-width="12" opacity="0.85"/>
<path d="M-4 56 C26 34 56 74 90 48 C118 28 140 62 164 40" fill="none" stroke="#b67cff" stroke-width="9" opacity="0.8"/>
<path d="M-4 40 C30 10 50 60 84 30 C112 6 132 44 164 20" fill="none" stroke="#d6ffe9" stroke-width="3" opacity="0.9"/>
<path d="M20 12 l0 6 M17 15 l6 0" fill="none" stroke="#ffffff" stroke-width="2"/>
<path d="M140 52 l0 6 M137 55 l6 0" fill="none" stroke="#ffd23f" stroke-width="2"/>
<circle cx="60" cy="10" r="1.6" fill="#ffffff" stroke="none"/>
<circle cx="110" cy="8" r="1.6" fill="#ffffff" stroke="none"/>
<circle cx="150" cy="12" r="1.4" fill="#ffffff" stroke="none"/>
<circle cx="40" cy="62" r="1.4" fill="#ffffff" stroke="none"/>
<path d="M-4 96 Q40 76 84 92 Q122 76 164 90 L164 124 L-4 124 Z" fill="#eef4ff" stroke-width="3.5"/>
<path d="M22 92 L30 70 L38 92 Z M26 82 L30 72 L34 82" fill="#2a6b5a" stroke-width="2.5"/>
<path d="M130 88 L138 62 L146 88 Z" fill="#2a6b5a" stroke-width="2.5"/>
<path d="M118 90 L124 74 L130 90 Z" fill="#2a6b5a" stroke-width="2.5"/>
<path d="M62 106 L62 92 L94 92 L94 106 Z" fill="#e5383b" stroke-width="3"/>
<path d="M58 93 L78 78 L98 93 Z" fill="#ffffff" stroke-width="3"/>
<path d="M72 100 L72 94 L80 94 L80 100 Z" fill="#ffd23f" stroke-width="2"/>
</g>
</svg>`,
    },
  ];
  window.PICA_WONDERS = (window.PICA_WONDERS || []).concat(CARDS);
})();
