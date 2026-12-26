// La baralla de la Pica — Wonder Cards Set 3: Dinosaurs (#25–#36)
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = 'var(--ink, #3a3a5c)';
  const S = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
  // Shared bits: a friendly eye, a pink cheek and a grassy ground with rounded bottom corners.
  const eye = (x, y, r = 5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${S} stroke-width="2.5"/>` +
    `<circle cx="${x + 1}" cy="${y + 0.5}" r="${(r * 0.52).toFixed(1)}" fill="${INK}"/>` +
    `<circle cx="${x + 2}" cy="${y - 1}" r="${(r * 0.22).toFixed(1)}" fill="#fff"/>`;
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" fill="#ff6fb5" opacity="0.55"/>`;
  const ground = (fill) =>
    `<path d="M0 96Q80 86 160 96V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="${fill}"/>`;
  const SVG = (body) =>
    `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  const CARDS = [
    {
      id: 'd01',
      num: 25,
      set: 'dinos',
      rarity: 'common',
      emoji: '🦏',
      color: '#3fb36b',
      name: L('Triceratops', 'Triceratops', 'Triceratops'),
      fact: L(
        'El Triceratops menjava plantes. Tenia tres banyes i un gran collar d’os al voltant del cap!',
        'El Triceratops comía plantas. ¡Tenía tres cuernos y un gran collar de hueso alrededor de la cabeza!',
        'Triceratops ate plants. It had three horns and a big bony frill around its head!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#d8f3dc"/>
<circle cx="26" cy="22" r="10" fill="#ffd23f" ${S} stroke-width="3"/>
${ground('#a7dc8f')}
<path d="M36 68Q16 70 8 86Q24 84 40 80Z" fill="#3fb36b" ${S} stroke-width="3"/>
<rect x="40" y="78" width="14" height="20" rx="6" fill="#2f9e5a" ${S} stroke-width="3"/>
<rect x="58" y="80" width="14" height="18" rx="6" fill="#2f9e5a" ${S} stroke-width="3"/>
<rect x="80" y="80" width="14" height="18" rx="6" fill="#3fb36b" ${S} stroke-width="3"/>
<rect x="96" y="78" width="14" height="20" rx="6" fill="#3fb36b" ${S} stroke-width="3"/>
<ellipse cx="68" cy="68" rx="36" ry="22" fill="#3fb36b" ${S} stroke-width="3.5"/>
<circle cx="56" cy="60" r="4" fill="#2a9d58"/><circle cx="72" cy="55" r="3" fill="#2a9d58"/><circle cx="48" cy="72" r="3" fill="#2a9d58"/>
<circle cx="110" cy="52" r="25" fill="#ff9f1c" ${S} stroke-width="3.5"/>
<circle cx="110" cy="52" r="16" fill="#ffd23f"/>
<circle cx="91" cy="40" r="3" fill="#fff3c4"/><circle cx="102" cy="31" r="3" fill="#fff3c4"/><circle cx="118" cy="30" r="3" fill="#fff3c4"/><circle cx="130" cy="39" r="3" fill="#fff3c4"/>
<path d="M114 54L120 22L125 56Z" fill="#fff3c4" ${S} stroke-width="3"/>
<path d="M124 56L138 28L134 60Z" fill="#fff3c4" ${S} stroke-width="3"/>
<ellipse cx="124" cy="68" rx="22" ry="15" fill="#3fb36b" ${S} stroke-width="3.5"/>
<path d="M140 62Q154 66 144 78Q136 76 136 70Z" fill="#f4a261" ${S} stroke-width="3"/>
<path d="M137 60L142 46L145 61Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
${eye(124, 63)}${cheek(116, 73)}
<path d="M126 75Q132 79 137 75" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd02',
      num: 26,
      set: 'dinos',
      rarity: 'common',
      emoji: '🦔',
      color: '#2ec4b6',
      name: L('Estegosaure', 'Estegosaurio', 'Stegosaurus'),
      fact: L(
        'L’Estegosaure tenia plaques d’os a l’esquena. A la punta de la cua hi duia quatre punxes!',
        'El Estegosaurio tenía placas de hueso en la espalda. ¡En la punta de la cola tenía cuatro pinchos!',
        'Stegosaurus had bony plates along its back. It had four sharp spikes at the tip of its tail!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#fff1d6"/>
<ellipse cx="128" cy="22" rx="16" ry="7" fill="#fff" ${S} stroke-width="2.5"/>
${ground('#b8e0a0')}
<path d="M40 64Q38 44 49 38Q57 50 55 62Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M52 58Q53 32 66 27Q73 42 69 56Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M68 54Q71 25 84 22Q91 38 85 54Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M84 56Q89 33 101 31Q105 46 99 60Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M98 62Q103 46 112 45Q115 56 108 66Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M15 58L5 44L21 59Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M20 62L16 44L27 63Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M15 63L2 64L17 69Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M18 66L8 76L23 70Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M44 70Q24 70 14 58Q14 74 40 84Z" fill="#2ec4b6" ${S} stroke-width="3"/>
<rect x="44" y="76" width="13" height="21" rx="5" fill="#23a99c" ${S} stroke-width="3"/>
<rect x="60" y="78" width="13" height="19" rx="5" fill="#23a99c" ${S} stroke-width="3"/>
<rect x="86" y="78" width="13" height="19" rx="5" fill="#2ec4b6" ${S} stroke-width="3"/>
<rect x="100" y="76" width="13" height="21" rx="5" fill="#2ec4b6" ${S} stroke-width="3"/>
<ellipse cx="76" cy="68" rx="38" ry="20" fill="#2ec4b6" ${S} stroke-width="3.5"/>
<ellipse cx="78" cy="78" rx="24" ry="7" fill="#9be7df"/>
<ellipse cx="124" cy="80" rx="14" ry="10" fill="#2ec4b6" ${S} stroke-width="3.5"/>
${eye(126, 76, 4.5)}${cheek(119, 85)}
<path d="M129 85Q133 88 137 84" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd03',
      num: 27,
      set: 'dinos',
      rarity: 'common',
      emoji: '🦕',
      color: '#3a86ff',
      name: L('Braquiosaure', 'Braquiosaurio', 'Brachiosaurus'),
      fact: L(
        'El Braquiosaure tenia les potes del davant més llargues. Amb el coll tan alt arribava a les fulles dels arbres!',
        'El Braquiosaurio tenía las patas delanteras más largas. ¡Con un cuello tan largo alcanzaba las hojas de los árboles!',
        'Brachiosaurus had longer front legs. Its tall neck helped it reach leaves high in the trees!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#d7ecff"/>
${ground('#a7dc8f')}
<rect x="144" y="30" width="8" height="64" rx="3" fill="#a0673a" ${S} stroke-width="3"/>
<circle cx="148" cy="24" r="15" fill="#3fb36b" ${S} stroke-width="3"/>
<circle cx="138" cy="38" r="8" fill="#3fb36b" ${S} stroke-width="3"/>
<path d="M40 76Q18 80 8 94Q26 92 44 86Z" fill="#7bb4ff" ${S} stroke-width="3"/>
<rect x="38" y="76" width="13" height="22" rx="5" fill="#5b9cf0" ${S} stroke-width="3"/>
<rect x="53" y="78" width="13" height="20" rx="5" fill="#5b9cf0" ${S} stroke-width="3"/>
<rect x="72" y="64" width="13" height="34" rx="5" fill="#7bb4ff" ${S} stroke-width="3"/>
<rect x="86" y="62" width="13" height="36" rx="5" fill="#7bb4ff" ${S} stroke-width="3"/>
<path d="M70 70Q80 40 104 20L118 30Q96 46 92 72Z" fill="#7bb4ff" ${S} stroke-width="3.5"/>
<circle cx="96" cy="42" r="3" fill="#5b9cf0"/><circle cx="88" cy="56" r="3" fill="#5b9cf0"/>
<ellipse cx="66" cy="70" rx="31" ry="17" transform="rotate(-18 66 70)" fill="#7bb4ff" ${S} stroke-width="3.5"/>
<ellipse cx="66" cy="76" rx="18" ry="6" transform="rotate(-18 66 76)" fill="#bcd9ff"/>
<circle cx="109" cy="16" r="6" fill="#7bb4ff" ${S} stroke-width="3"/>
<ellipse cx="115" cy="24" rx="14" ry="9" fill="#7bb4ff" ${S} stroke-width="3.5"/>
<path d="M126 26Q133 18 140 24Q133 31 126 26Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
${eye(112, 21, 4)}${cheek(108, 28)}
<path d="M117 29Q121 31 125 28" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd04',
      num: 28,
      set: 'dinos',
      rarity: 'common',
      emoji: '🛡️',
      color: '#c58b4b',
      name: L('Anquilosaure', 'Anquilosaurio', 'Ankylosaurus'),
      fact: L(
        'L’Anquilosaure anava cobert d’una armadura d’os. A la punta de la cua hi tenia una maça ben feixuga!',
        'El Anquilosaurio llevaba una armadura de hueso. ¡Tenía una maza muy pesada en la punta de la cola!',
        'Ankylosaurus wore bony armour. It had a heavy club at the end of its tail!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe8cc"/>
<circle cx="132" cy="22" r="11" fill="#ff9f1c" ${S} stroke-width="3"/>
${ground('#e9c46a')}
<circle cx="146" cy="100" r="5" fill="#d4a373" ${S} stroke-width="2"/>
<path d="M34 76L16 66L16 78L34 84Z" fill="#c58b4b" ${S} stroke-width="3"/>
<ellipse cx="13" cy="72" rx="10" ry="9" fill="#8a5a2b" ${S} stroke-width="3"/>
<circle cx="10" cy="68" r="2.5" fill="#e9b872"/><circle cx="15" cy="76" r="2.5" fill="#e9b872"/>
<rect x="34" y="78" width="14" height="18" rx="5" fill="#a8713a" ${S} stroke-width="3"/>
<rect x="52" y="80" width="14" height="16" rx="5" fill="#a8713a" ${S} stroke-width="3"/>
<rect x="92" y="80" width="14" height="16" rx="5" fill="#c58b4b" ${S} stroke-width="3"/>
<rect x="108" y="78" width="14" height="18" rx="5" fill="#c58b4b" ${S} stroke-width="3"/>
<path d="M58 47L63 34L70 45Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M78 45L83 32L90 45Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M98 47L105 35L109 49Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<path d="M26 84Q28 46 76 44Q122 46 128 84Z" fill="#c58b4b" ${S} stroke-width="3.5"/>
<circle cx="44" cy="66" r="5" fill="#8a5a2b" ${S} stroke-width="2"/>
<circle cx="60" cy="56" r="5" fill="#8a5a2b" ${S} stroke-width="2"/>
<circle cx="77" cy="53" r="5" fill="#8a5a2b" ${S} stroke-width="2"/>
<circle cx="94" cy="56" r="5" fill="#8a5a2b" ${S} stroke-width="2"/>
<circle cx="110" cy="66" r="5" fill="#8a5a2b" ${S} stroke-width="2"/>
<circle cx="54" cy="75" r="4" fill="#e9b872" ${S} stroke-width="2"/>
<circle cx="70" cy="68" r="4" fill="#e9b872" ${S} stroke-width="2"/>
<circle cx="86" cy="68" r="4" fill="#e9b872" ${S} stroke-width="2"/>
<circle cx="101" cy="75" r="4" fill="#e9b872" ${S} stroke-width="2"/>
<path d="M126 70L123 60L132 67Z" fill="#fff3c4" ${S} stroke-width="2.5"/>
<ellipse cx="134" cy="78" rx="15" ry="11" fill="#c58b4b" ${S} stroke-width="3.5"/>
${eye(136, 75, 4.5)}${cheek(130, 84)}
<path d="M139 84Q144 87 148 82" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd05',
      num: 29,
      set: 'dinos',
      rarity: 'common',
      emoji: '🪶',
      color: '#9b5de5',
      name: L('Velociraptor', 'Velociraptor', 'Velociraptor'),
      fact: L(
        'El Velociraptor era ràpid i llest. Era gros com un indiot i anava cobert de plomes!',
        'El Velociraptor era rápido y listo. ¡Era del tamaño de un pavo y tenía plumas!',
        'Velociraptor was fast and clever. It was about the size of a turkey and covered in feathers!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#e9f7ef"/>
${ground('#b7e4a7')}
<path d="M146 96Q140 76 150 62M146 96Q136 84 132 72M146 96Q152 82 158 76" fill="none" stroke="#3fb36b" stroke-width="4" stroke-linecap="round"/>
<path d="M22 52Q6 40 2 50Q4 60 22 60Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M62 58Q34 54 14 50Q30 64 64 72Z" fill="#9b5de5" ${S} stroke-width="3"/>
<path d="M76 78L72 98L82 98M90 78L92 98L102 98" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M76 78L72 98L82 98M90 78L92 98L102 98" fill="none" stroke="#ffb703" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M82 98Q86 92 82 89M102 98Q106 92 102 89" fill="none" ${S} stroke-width="2.5"/>
<path d="M94 58Q100 44 106 40L114 48Q106 56 102 68Z" fill="#9b5de5" ${S} stroke-width="3"/>
<path d="M62 56Q65 42 72 49Q76 39 82 48Q88 39 93 52Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<ellipse cx="80" cy="64" rx="24" ry="16" fill="#9b5de5" ${S} stroke-width="3.5"/>
<ellipse cx="84" cy="71" rx="14" ry="6" fill="#c9a7f5"/>
<path d="M86 62Q100 64 106 76Q92 79 84 70Z" fill="#ff6fb5" ${S} stroke-width="3"/>
<path d="M92 68L98 74M96 66L103 72" fill="none" ${S} stroke-width="2"/>
<path d="M102 34Q95 25 104 26Q103 20 111 28Z" fill="#ff6fb5" ${S} stroke-width="2.5"/>
<path d="M100 40Q104 30 116 30Q132 32 138 40Q132 47 116 48Q104 48 100 40Z" fill="#9b5de5" ${S} stroke-width="3.5"/>
${eye(112, 37, 4.5)}${cheek(108, 44)}
<path d="M120 43Q128 46 134 41" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd06',
      num: 30,
      set: 'dinos',
      rarity: 'common',
      emoji: '🎺',
      color: '#ffd23f',
      name: L('Parasaurolophus', 'Parasaurolophus', 'Parasaurolophus'),
      fact: L(
        'El Parasaurolophus tenia una cresta llarga i buida al cap. Potser la cresta sonava com una trompeta!',
        'El Parasaurolophus tenía una cresta larga y hueca en la cabeza. ¡Quizá su cresta sonaba como una trompeta!',
        'Parasaurolophus had a long hollow crest on its head. Its crest may have sounded like a trumpet!'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#fde2e4"/>
${ground('#a7dc8f')}
<path d="M40 72Q18 74 6 90Q24 88 44 84Z" fill="#ffd23f" ${S} stroke-width="3"/>
<rect x="50" y="78" width="16" height="20" rx="6" fill="#f4b400" ${S} stroke-width="3"/>
<rect x="66" y="80" width="14" height="18" rx="6" fill="#f4b400" ${S} stroke-width="3"/>
<rect x="90" y="80" width="11" height="18" rx="5" fill="#ffd23f" ${S} stroke-width="3"/>
<path d="M86 66Q100 50 106 44L118 52Q104 64 98 78Z" fill="#ffd23f" ${S} stroke-width="3"/>
<ellipse cx="68" cy="70" rx="32" ry="20" fill="#ffd23f" ${S} stroke-width="3.5"/>
<path d="M56 52Q60 60 56 68M70 51Q74 60 70 68M84 54Q88 61 84 68" fill="none" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/>
<path d="M112 40Q96 22 76 20" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
<path d="M112 40Q96 22 76 20" fill="none" stroke="#e5383b" stroke-width="7.5" stroke-linecap="round"/>
<ellipse cx="116" cy="46" rx="14" ry="10" fill="#ffd23f" ${S} stroke-width="3.5"/>
<path d="M126 43Q142 41 145 49Q139 56 126 54Z" fill="#ff9f1c" ${S} stroke-width="3"/>
${eye(115, 43, 4.5)}${cheek(110, 51)}
<path d="M131 51Q136 53 140 50" fill="none" ${S} stroke-width="2.5"/>
<path d="M149 40Q153 46 149 52M154 37Q160 46 154 55" fill="none" stroke="#e5383b" stroke-width="2.5" stroke-linecap="round"/>
<ellipse cx="141" cy="24" rx="4.5" ry="3.5" fill="#9b5de5" ${S} stroke-width="2"/>
<path d="M145 24V11Q150 12 152 17" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd07',
      num: 31,
      set: 'dinos',
      rarity: 'common',
      emoji: '📏',
      color: '#2ec4b6',
      name: L('Diplodocus', 'Diplodocus', 'Diplodocus'),
      fact: L(
        'El Diplodocus era més llarg que una pista de tennis! Tenia una cua llarguíssima com un fuet.',
        '¡El Diplodocus era más largo que una pista de tenis! Tenía una cola larguísima como un látigo.',
        'Diplodocus was longer than a tennis court! It had a very long tail like a whip.'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#d9f2f7"/>
<path d="M0 80Q30 56 60 76Q92 58 124 78Q144 66 160 74V96H0Z" fill="#b9e3c6"/>
${ground('#a7dc8f')}
<path d="M46 68Q22 62 4 52Q16 70 46 82Z" fill="#2ec4b6" ${S} stroke-width="3"/>
<rect x="48" y="80" width="12" height="18" rx="5" fill="#23a99c" ${S} stroke-width="3"/>
<rect x="62" y="82" width="12" height="16" rx="5" fill="#23a99c" ${S} stroke-width="3"/>
<rect x="80" y="82" width="12" height="16" rx="5" fill="#2ec4b6" ${S} stroke-width="3"/>
<rect x="94" y="80" width="12" height="18" rx="5" fill="#2ec4b6" ${S} stroke-width="3"/>
<path d="M88 68Q110 40 130 32L136 44Q116 52 100 80Z" fill="#2ec4b6" ${S} stroke-width="3.5"/>
<ellipse cx="72" cy="72" rx="30" ry="17" fill="#2ec4b6" ${S} stroke-width="3.5"/>
<path d="M54 60Q58 66 54 72M66 56Q70 63 66 70M78 56Q82 63 78 70M90 60Q94 66 90 72" fill="none" stroke="#1a9488" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="74" cy="81" rx="18" ry="5" fill="#9be7df"/>
<ellipse cx="138" cy="38" rx="13" ry="8.5" fill="#2ec4b6" ${S} stroke-width="3.5"/>
${eye(137, 35, 4)}${cheek(133, 42)}
<path d="M141 42Q145 44 149 40" fill="none" ${S} stroke-width="2.5"/>`),
    },
    {
      id: 'd08',
      num: 32,
      set: 'dinos',
      rarity: 'rare',
      emoji: '⛵',
      color: '#e5383b',
      name: L('Espinosaure', 'Espinosaurio', 'Spinosaurus'),
      fact: L(
        'L’Espinosaure era enorme! Tenia una gran vela a l’esquena i un musell de cocodril per pescar peixos.',
        '¡El Espinosaurio era enorme! Tenía una gran vela en la espalda y un hocico de cocodrilo para pescar peces.',
        'Spinosaurus was enormous! It had a big sail on its back and a crocodile-like snout for catching fish.'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#cdeefd"/>
<path d="M10 92Q8 70 14 60M18 92Q18 74 24 66" fill="none" stroke="#3fb36b" stroke-width="4" stroke-linecap="round"/>
<path d="M44 62Q50 14 80 12Q104 14 108 58Z" fill="#e5383b" ${S} stroke-width="3.5"/>
<path d="M60 56L57 28M76 54L78 18M92 56L96 28" fill="none" stroke="#ffb3a7" stroke-width="3" stroke-linecap="round"/>
<path d="M42 70Q20 72 6 64Q18 80 44 82Z" fill="#2a9d8f" ${S} stroke-width="3"/>
<rect x="58" y="76" width="14" height="22" rx="5" fill="#21867a" ${S} stroke-width="3"/>
<rect x="76" y="76" width="14" height="22" rx="5" fill="#2a9d8f" ${S} stroke-width="3"/>
<ellipse cx="74" cy="66" rx="32" ry="18" fill="#2a9d8f" ${S} stroke-width="3.5"/>
<ellipse cx="78" cy="74" rx="18" ry="6" fill="#8fd3c7"/>
<path d="M98 72Q104 74 106 80" fill="none" ${S} stroke-width="3"/>
<path d="M132 70Q141 63 150 70Q141 77 132 70Z" fill="#ffd23f" ${S} stroke-width="2.5"/>
<path d="M132 70L125 65V75Z" fill="#ffd23f" ${S} stroke-width="2.5"/>
<path d="M96 58Q106 48 118 51L150 56Q155 60 150 64L118 68Q104 70 96 66Z" fill="#2a9d8f" ${S} stroke-width="3.5"/>
<path d="M124 66L126 70L128 66M132 65L134 69L136 65" fill="#fff" ${S} stroke-width="1.5"/>
<circle cx="146" cy="57" r="1.5" fill="${INK}"/>
${eye(112, 56, 4.5)}${cheek(108, 63)}
<path d="M0 92Q20 86 40 92T80 92T120 92T160 92V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#7fb8ff" opacity="0.85"/>
<path d="M30 102Q40 98 50 102M100 106Q110 102 120 106" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
    },
    {
      id: 'd09',
      num: 33,
      set: 'dinos',
      rarity: 'rare',
      emoji: '🪽',
      color: '#ff6fb5',
      name: L('Pteranodon', 'Pteranodon', 'Pteranodon'),
      fact: L(
        'El Pteranodon volava, però no era un dinosaure! Era un rèptil volador amb ales més amples que un cotxe.',
        '¡El Pteranodon volaba, pero no era un dinosaurio! Era un reptil volador con alas más anchas que un coche.',
        'Pteranodon could fly, but it wasn’t a dinosaur! It was a flying reptile with wings wider than a car.'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe5b4"/>
<circle cx="126" cy="96" r="20" fill="#ff9f1c" opacity="0.7"/>
<path d="M0 100Q40 94 80 100T160 100V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#7fb8ff"/>
<ellipse cx="28" cy="22" rx="16" ry="6" fill="#fff" ${S} stroke-width="2.5"/>
<ellipse cx="136" cy="16" rx="12" ry="5" fill="#fff" ${S} stroke-width="2.5"/>
<path d="M72 58Q40 40 6 52Q34 58 50 74Q62 72 72 68Z" fill="#ff6fb5" ${S} stroke-width="3.5"/>
<path d="M88 58Q118 38 152 46Q126 56 112 74Q98 72 88 68Z" fill="#ff6fb5" ${S} stroke-width="3.5"/>
<path d="M66 60Q44 52 20 54M94 60Q116 50 138 48" fill="none" stroke="#ffb3d9" stroke-width="3" stroke-linecap="round"/>
<path d="M74 72L70 80M86 72L88 80" fill="none" ${S} stroke-width="3"/>
<ellipse cx="80" cy="64" rx="14" ry="10" fill="#9b5de5" ${S} stroke-width="3.5"/>
<path d="M91 44L64 30L93 38Z" fill="#ffd23f" ${S} stroke-width="3"/>
<path d="M102 43L134 48L102 53Z" fill="#ffd23f" ${S} stroke-width="3"/>
<ellipse cx="96" cy="47" rx="10" ry="8" fill="#9b5de5" ${S} stroke-width="3.5"/>
${eye(96, 45, 3.8)}${cheek(92, 51)}`),
    },
    {
      id: 'd10',
      num: 34,
      set: 'dinos',
      rarity: 'rare',
      emoji: '🌊',
      color: '#3a86ff',
      name: L('Plesiosaure', 'Plesiosaurio', 'Plesiosaurus'),
      fact: L(
        'El Plesiosaure no era un dinosaure! Era un rèptil de la mar, de coll llarg, que nedava amb quatre aletes.',
        '¡El Plesiosaurio no era un dinosaurio! Era un reptil del mar, de cuello largo, que nadaba con cuatro aletas.',
        'Plesiosaurus wasn’t a dinosaur! It was a long-necked sea reptile that swam with four big flippers.'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#bde0fe"/>
<path d="M30 0H46L20 90H8Z" fill="#fff" opacity="0.3"/>
<path d="M100 0H112L96 90H86Z" fill="#fff" opacity="0.3"/>
<path d="M0 104Q40 96 80 102T160 100V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#f2d49b"/>
<path d="M18 106Q12 94 20 86M146 104Q152 92 144 84" fill="none" stroke="#3fb36b" stroke-width="4" stroke-linecap="round"/>
<circle cx="148" cy="22" r="4" fill="none" stroke="#fff" stroke-width="2.5"/>
<circle cx="140" cy="12" r="2.5" fill="none" stroke="#fff" stroke-width="2"/>
<path d="M50 64Q38 54 28 52Q38 66 56 70Z" fill="#1fa595" ${S} stroke-width="3"/>
<path d="M86 62Q96 50 106 48Q102 62 92 68Z" fill="#1fa595" ${S} stroke-width="3"/>
<path d="M42 72Q28 74 18 82Q30 82 44 78Z" fill="#3a86ff" ${S} stroke-width="3"/>
<path d="M90 66Q110 46 126 34L134 42Q118 56 98 78Z" fill="#3a86ff" ${S} stroke-width="3.5"/>
<ellipse cx="70" cy="72" rx="30" ry="15" fill="#3a86ff" ${S} stroke-width="3.5"/>
<ellipse cx="72" cy="79" rx="20" ry="5" fill="#a9cbff"/>
<path d="M52 80Q38 92 28 96Q46 96 62 84Z" fill="#2ec4b6" ${S} stroke-width="3"/>
<path d="M84 80Q90 96 100 100Q102 88 94 78Z" fill="#2ec4b6" ${S} stroke-width="3"/>
<ellipse cx="134" cy="35" rx="13" ry="8.5" fill="#3a86ff" ${S} stroke-width="3.5"/>
${eye(134, 32, 4)}${cheek(129, 39)}
<path d="M138 40Q142 42 146 38" fill="none" ${S} stroke-width="2.5"/>
<circle cx="152" cy="34" r="2.5" fill="none" stroke="#fff" stroke-width="2"/>`),
    },
    {
      id: 'd11',
      num: 35,
      set: 'dinos',
      rarity: 'rare',
      emoji: '🐦',
      color: '#9b5de5',
      name: L('Arqueòpterix', 'Arqueoptérix', 'Archaeopteryx'),
      fact: L(
        'L’Arqueòpterix tenia plomes, ales i dents! Ens ajuda a entendre que els ocells venen dels dinosaures.',
        '¡El Arqueoptérix tenía plumas, alas y dientes! Nos ayuda a entender que las aves vienen de los dinosaurios.',
        'Archaeopteryx had feathers, wings and teeth! It helps us see that birds come from dinosaurs.'
      ),
      svg: SVG(`<rect x="0" y="0" width="160" height="120" rx="12" fill="#e8f5d6"/>
<circle cx="140" cy="20" r="14" fill="#a7dc8f"/><circle cx="20" cy="104" r="12" fill="#a7dc8f"/>
<path d="M0 96Q80 88 160 98V106Q80 96 0 104Z" fill="#a0673a" ${S} stroke-width="3"/>
<path d="M140 100Q146 88 156 90Q152 100 140 100Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
<path d="M62 72Q36 64 8 70Q12 78 8 86Q36 88 62 80Z" fill="#3a86ff" ${S} stroke-width="3"/>
<path d="M60 76Q36 77 12 78" fill="none" stroke="#1d5fcf" stroke-width="2.5" stroke-linecap="round"/>
<path d="M74 80L72 94M86 80L88 94" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
<path d="M74 80L72 94M86 80L88 94" fill="none" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="80" cy="68" rx="20" ry="16" fill="#9b5de5" ${S} stroke-width="3.5"/>
<ellipse cx="84" cy="74" rx="11" ry="6" fill="#c9a7f5"/>
<path d="M84 62Q72 28 40 18Q46 38 58 52Q64 64 78 72Z" fill="#3a86ff" ${S} stroke-width="3.5"/>
<path d="M40 18Q46 38 58 52L63 47Q53 34 48 21Z" fill="#ffd23f"/>
<path d="M63 32Q56 28 58 22M68 34Q66 27 70 22" fill="none" ${S} stroke-width="2.5"/>
<path d="M102 36Q98 26 106 28Q108 22 112 32Z" fill="#ffd23f" ${S} stroke-width="2.5"/>
<path d="M96 46Q100 36 110 36Q126 38 132 46Q126 55 110 55Q100 55 96 46Z" fill="#9b5de5" ${S} stroke-width="3.5"/>
<path d="M114 53L116 57L118 53ZM121 52L123 56L125 52Z" fill="#fff" ${S} stroke-width="1.5"/>
${eye(110, 44, 4.5)}${cheek(105, 50)}`),
    },
    {
      id: 'd12',
      num: 36,
      set: 'dinos',
      rarity: 'legendary',
      emoji: '🦖',
      color: '#ffd23f',
      name: L('Tiranosaure rex', 'Tiranosaurio rex', 'Tyrannosaurus rex'),
      fact: L(
        'El Tiranosaure rex tenia dents grosses com plàtans! Mossegava amb molta força i només tenia dos dits a cada mà.',
        '¡El Tiranosaurio rex tenía dientes grandes como plátanos! Mordía con mucha fuerza y solo tenía dos dedos en cada mano.',
        'Tyrannosaurus rex had teeth as big as bananas! It had a powerful bite and just two fingers on each tiny hand.'
      ),
      svg: SVG(`<defs><radialGradient id="d12-glow" cx="0.6" cy="0.4" r="0.7"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffd98a"/></radialGradient></defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="url(#d12-glow)"/>
<path d="M0 96L20 50Q28 44 36 50L60 96Z" fill="#9c6b4e" ${S} stroke-width="3"/>
<path d="M20 50Q28 44 36 50L33 58L28 52L24 58Z" fill="#ff6b35" ${S} stroke-width="2.5"/>
<circle cx="30" cy="34" r="6" fill="#e6e1f0"/><circle cx="38" cy="24" r="7" fill="#e6e1f0"/><circle cx="30" cy="14" r="5" fill="#e6e1f0"/>
<path d="M146 54L148 59L153 60L148 62L146 67L144 62L139 60L144 59Z" fill="#ffd23f" ${S} stroke-width="2"/>
<path d="M60 18L62 22L66 23L62 25L60 29L58 25L54 23L58 22Z" fill="#ffd23f" ${S} stroke-width="2"/>
${ground('#c9e4a5')}
<path d="M66 62Q36 60 10 74Q36 76 66 78Z" fill="#3fb36b" ${S} stroke-width="3"/>
<rect x="94" y="78" width="12" height="18" rx="5" fill="#2f9e5a" ${S} stroke-width="3"/>
<ellipse cx="102" cy="97" rx="9" ry="3.5" fill="#2f9e5a" ${S} stroke-width="2.5"/>
<ellipse cx="88" cy="62" rx="26" ry="20" transform="rotate(-20 88 62)" fill="#3fb36b" ${S} stroke-width="3.5"/>
<path d="M70 50Q74 56 70 62M80 44Q84 50 80 56" fill="none" stroke="#2a9d58" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="96" cy="68" rx="12" ry="9" transform="rotate(-20 96 68)" fill="#ffe08a"/>
<ellipse cx="80" cy="76" rx="13" ry="15" fill="#2f9e5a" ${S} stroke-width="3"/>
<rect x="76" y="80" width="12" height="18" rx="5" fill="#2f9e5a" ${S} stroke-width="3"/>
<ellipse cx="84" cy="97" rx="9" ry="3.5" fill="#2f9e5a" ${S} stroke-width="2.5"/>
<path d="M104 62Q112 62 114 67" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
<path d="M104 62Q112 62 114 67" fill="none" stroke="#3fb36b" stroke-width="3" stroke-linecap="round"/>
<path d="M114 67L117 66M114 67L116 70" fill="none" ${S} stroke-width="2"/>
<path d="M110 46L146 44Q144 56 126 57Q112 57 110 46Z" fill="#3fb36b" ${S} stroke-width="3"/>
<path d="M120 44L123 51L126 44ZM129 44L132 51L135 44ZM138 43L140 49L143 43Z" fill="#fff" ${S} stroke-width="1.8"/>
<path d="M100 34Q104 20 124 20Q146 20 152 32Q154 40 148 44L118 47Q104 48 100 40Z" fill="#3fb36b" ${S} stroke-width="3.5"/>
<circle cx="146" cy="30" r="1.6" fill="${INK}"/>
<path d="M112 20L114 9L120 15L125 6L130 15L136 9L137 20Z" fill="#ffd23f" ${S} stroke-width="2.5"/>
<circle cx="125" cy="14" r="2" fill="#e5383b"/>
${eye(118, 31)}${cheek(112, 39)}`),
    },
  ];
  window.PICA_WONDERS = (window.PICA_WONDERS || []).concat(CARDS);
})();
