// La baralla de la Pica — Wonder Cards Set 2: Space (#13–#24)
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = 'var(--ink, #3a3a5c)';
  const OUT = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const OUT2 = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const SVG = (bg, body) =>
    `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
    `<rect x="0" y="0" width="160" height="120" rx="12" fill="${bg}"/>${body}</svg>`;
  // A four-point twinkle star.
  const spark = (x, y, s, c = '#fff') =>
    `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z" fill="${c}"/>`;
  // Tiny round stars: [[x, y, r], …].
  const dots = (list, c = '#fff') =>
    list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="0.85"/>`).join('');

  const CARDS = [
    {
      id: 's01',
      num: 13,
      set: 'space',
      rarity: 'common',
      emoji: '☀️',
      color: '#ff9f1c',
      name: L('El Sol', 'El Sol', 'The Sun'),
      fact: L(
        "El Sol és la nostra estrella brillant. A dins hi cabrien més d'un milió de Terres!",
        'El Sol es nuestra estrella brillante. ¡Dentro cabrían más de un millón de Tierras!',
        'The Sun is our glowing star. More than a million Earths could fit inside it!'
      ),
      svg: SVG('#2b1f5c',
        `<circle cx="80" cy="60" r="46" fill="#ffd23f" opacity="0.18"/>` +
        `<path d="M116 60H130M105.5 85.5L115.4 95.4M80 96V110M54.5 85.5L44.6 95.4M44 60H30M54.5 34.5L44.6 24.6M80 24V10M105.5 34.5L115.4 24.6" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M116 60H130M105.5 85.5L115.4 95.4M80 96V110M54.5 85.5L44.6 95.4M44 60H30M54.5 34.5L44.6 24.6M80 24V10M105.5 34.5L115.4 24.6" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="80" cy="60" r="31" fill="#ffd23f" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M62 50 Q66 38 80 36" fill="none" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/>` +
        `<ellipse cx="71" cy="57" rx="3" ry="4" fill="${INK}"/>` +
        `<ellipse cx="89" cy="57" rx="3" ry="4" fill="${INK}"/>` +
        `<circle cx="64" cy="67" r="4.5" fill="#ff6fb5" opacity="0.7"/>` +
        `<circle cx="96" cy="67" r="4.5" fill="#ff6fb5" opacity="0.7"/>` +
        `<path d="M70 69 Q80 78 90 69" fill="none" ${OUT}/>` +
        spark(18, 18, 6) + spark(142, 102, 6) + spark(140, 16, 4, '#ffd23f') +
        dots([[22, 100, 1.8], [132, 46, 1.5], [26, 52, 1.5]])
      ),
    },
    {
      id: 's02',
      num: 14,
      set: 'space',
      rarity: 'common',
      emoji: '🌕',
      color: '#8d99ff',
      name: L('La Lluna', 'La Luna', 'The Moon'),
      fact: L(
        "La Lluna és la veïna rocosa de la Terra, plena de cràters. La seva força estira la mar i fa les marees!",
        'La Luna es la vecina rocosa de la Tierra, llena de cráteres. ¡Su fuerza tira del mar y crea las mareas!',
        "The Moon is Earth's rocky neighbour, covered in craters. Its pull tugs on the oceans and makes the tides!"
      ),
      svg: SVG('#1d2457',
        `<circle cx="88" cy="56" r="44" fill="#fff8d6" opacity="0.12"/>` +
        `<circle cx="88" cy="56" r="38" fill="#e4e1f7" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M88 18 A38 38 0 0 1 88 94 A26 38 0 0 0 88 18 Z" fill="#c3bde8"/>` +
        `<circle cx="74" cy="42" r="8" fill="#b6afe0" ${OUT2}/>` +
        `<circle cx="102" cy="68" r="10" fill="#a9a1d8" ${OUT2}/>` +
        `<circle cx="76" cy="76" r="5" fill="#b6afe0" ${OUT2}/>` +
        `<circle cx="104" cy="38" r="4" fill="#a9a1d8" ${OUT2}/>` +
        `<path d="M62 60 Q60 48 66 38" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>` +
        `<circle cx="24" cy="96" r="13" fill="#3a86ff" ${OUT}/>` +
        `<path d="M15 90 Q20 85 25 89 Q27 95 21 97 Q16 96 15 90 Z M28 100 Q33 97 35 101 Q32 106 28 104 Z" fill="#3fb36b"/>` +
        spark(26, 22, 6) + spark(144, 100, 5, '#ffd23f') + spark(140, 18, 4) +
        dots([[44, 18, 1.6], [54, 106, 1.6], [146, 60, 1.6]])
      ),
    },
    {
      id: 's03',
      num: 15,
      set: 'space',
      rarity: 'common',
      emoji: '🔴',
      color: '#e5383b',
      name: L('Mart', 'Marte', 'Mars'),
      fact: L(
        'Mart és el planeta vermell perquè té pols rovellada. Té volcans gegants i robots exploradors que el recorren!',
        'Marte es el planeta rojo porque tiene polvo oxidado. ¡Tiene volcanes gigantes y robots exploradores que lo recorren!',
        'Mars is the Red Planet because of its rusty dust. It has giant volcanoes and robot rovers exploring it!'
      ),
      svg: SVG('#2a1a4f',
        `<defs><clipPath id="s03-clip"><circle cx="66" cy="58" r="40"/></clipPath></defs>` +
        `<circle cx="66" cy="58" r="40" fill="#e2603a"/>` +
        `<g clip-path="url(#s03-clip)">` +
        `<ellipse cx="66" cy="18" rx="22" ry="8" fill="#fff4f0"/>` +
        `<path d="M30 56 Q44 48 56 58 Q66 66 82 60 Q96 54 108 62 L108 76 Q92 70 80 76 Q62 82 48 72 Q38 66 30 70 Z" fill="#b9432a"/>` +
        `<path d="M66 44 L74 32 L82 44 Z" fill="#c94f30" ${OUT2}/>` +
        `<circle cx="48" cy="88" r="6" fill="#b9432a"/>` +
        `<circle cx="92" cy="40" r="4" fill="#b9432a"/>` +
        `</g>` +
        `<circle cx="66" cy="58" r="40" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M36 44 Q40 30 54 24" fill="none" stroke="#ffb199" stroke-width="3.5" stroke-linecap="round"/>` +
        `<path d="M112 104 L150 104" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="116" y="86" width="28" height="12" rx="3" fill="#ffd23f" ${OUT}/>` +
        `<rect x="118" y="80" width="24" height="5" rx="1" fill="#3a86ff" ${OUT2}/>` +
        `<path d="M138 86 V70" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="132" y="64" width="12" height="7" rx="3" fill="#fff" ${OUT2}/>` +
        `<circle cx="120" cy="100" r="4.5" fill="#6d6d8f" ${OUT2}/>` +
        `<circle cx="130" cy="100" r="4.5" fill="#6d6d8f" ${OUT2}/>` +
        `<circle cx="140" cy="100" r="4.5" fill="#6d6d8f" ${OUT2}/>` +
        `<circle cx="126" cy="26" r="5" fill="#a88c7a" ${OUT2}/>` +
        spark(146, 46, 5) + spark(18, 108, 5, '#ffd23f') +
        dots([[14, 16, 1.6], [104, 12, 1.5], [150, 14, 1.5]])
      ),
    },
    {
      id: 's04',
      num: 16,
      set: 'space',
      rarity: 'common',
      emoji: '🟠',
      color: '#e07a3f',
      name: L('Júpiter', 'Júpiter', 'Jupiter'),
      fact: L(
        'Júpiter és el planeta més gran del Sistema Solar. La seva Gran Taca Vermella és una tempesta més gran que la Terra!',
        'Júpiter es el planeta más grande del Sistema Solar. ¡Su Gran Mancha Roja es una tormenta más grande que la Tierra!',
        'Jupiter is the biggest planet in our Solar System. Its Great Red Spot is a swirling storm bigger than Earth!'
      ),
      svg: SVG('#24195a',
        `<defs><clipPath id="s04-clip"><circle cx="78" cy="60" r="44"/></clipPath></defs>` +
        `<circle cx="78" cy="60" r="44" fill="#f6d9a8"/>` +
        `<g clip-path="url(#s04-clip)">` +
        `<path d="M30 26 Q78 20 126 28 L126 36 Q78 30 30 34 Z" fill="#d98c4a"/>` +
        `<path d="M30 44 Q78 38 126 46 L126 56 Q78 50 30 54 Z" fill="#c8733a"/>` +
        `<path d="M30 66 Q78 60 126 68 L126 74 Q78 70 30 72 Z" fill="#e3a368"/>` +
        `<path d="M30 82 Q78 76 126 84 L126 94 Q78 88 30 92 Z" fill="#c8733a"/>` +
        `<path d="M30 100 Q78 96 126 102 L126 110 L30 110 Z" fill="#d98c4a"/>` +
        `</g>` +
        `<ellipse cx="96" cy="76" rx="13" ry="8" fill="#e5383b" ${OUT2}/>` +
        `<path d="M88 76 Q92 71 98 73 Q104 76 100 79" fill="none" stroke="#ff9a8a" stroke-width="2.5" stroke-linecap="round"/>` +
        `<circle cx="78" cy="60" r="44" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M44 40 Q50 26 66 20" fill="none" stroke="#fff3dc" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="136" cy="30" r="5" fill="#ffd23f" ${OUT2}/>` +
        `<circle cx="144" cy="80" r="4" fill="#cfd4f5" ${OUT2}/>` +
        `<circle cx="18" cy="84" r="4" fill="#ff9f1c" ${OUT2}/>` +
        spark(20, 22, 6) + spark(142, 106, 5, '#ffd23f') +
        dots([[150, 54, 1.6], [24, 108, 1.6], [128, 12, 1.5]])
      ),
    },
    {
      id: 's05',
      num: 17,
      set: 'space',
      rarity: 'common',
      emoji: '🪐',
      color: '#ffd23f',
      name: L('Saturn', 'Saturno', 'Saturn'),
      fact: L(
        "Saturn és un planeta daurat envoltat d'anells brillants. Els anells són moltíssims trossos de gel i roca!",
        'Saturno es un planeta dorado rodeado de anillos brillantes. ¡Los anillos son muchísimos trozos de hielo y roca!',
        'Saturn is a golden planet wrapped in sparkly rings. The rings are made of lots and lots of bits of ice and rock!'
      ),
      svg: SVG('#2a1d63',
        `<defs><clipPath id="s05-clip"><circle cx="80" cy="62" r="30"/></clipPath></defs>` +
        `<g transform="rotate(-14 80 62)">` +
        `<ellipse cx="80" cy="62" rx="64" ry="17" fill="none" stroke="${INK}" stroke-width="13"/>` +
        `<ellipse cx="80" cy="62" rx="64" ry="17" fill="none" stroke="#ffd23f" stroke-width="8"/>` +
        `<ellipse cx="80" cy="62" rx="64" ry="17" fill="none" stroke="#ff9f1c" stroke-width="2"/>` +
        `<circle cx="80" cy="62" r="30" fill="#f7c548"/>` +
        `<g clip-path="url(#s05-clip)">` +
        `<rect x="40" y="40" width="80" height="7" fill="#e9a93a"/>` +
        `<rect x="40" y="54" width="80" height="5" fill="#fbe08a"/>` +
        `<rect x="40" y="70" width="80" height="8" fill="#e9a93a"/>` +
        `</g>` +
        `<circle cx="80" cy="62" r="30" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M16 62 A64 17 0 0 0 144 62" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>` +
        `<path d="M16 62 A64 17 0 0 0 144 62" fill="none" stroke="#ffd23f" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M16 62 A64 17 0 0 0 144 62" fill="none" stroke="#ff9f1c" stroke-width="2"/>` +
        `<path d="M62 46 Q66 38 76 35" fill="none" stroke="#fff6cf" stroke-width="3.5" stroke-linecap="round"/>` +
        `</g>` +
        spark(22, 20, 6) + spark(138, 102, 6) + spark(140, 22, 4, '#ff6fb5') +
        dots([[30, 104, 1.6], [110, 12, 1.6], [150, 64, 1.5]])
      ),
    },
    {
      id: 's06',
      num: 18,
      set: 'space',
      rarity: 'common',
      emoji: '☄️',
      color: '#2ec4b6',
      name: L('Cometa', 'Cometa', 'Comet'),
      fact: L(
        "Un cometa és una bola de gel i pols que viatja per l'espai. A prop del Sol, li creix una cua brillant!",
        'Un cometa es una bola de hielo y polvo que viaja por el espacio. ¡Cerca del Sol, le crece una cola brillante!',
        'A comet is a ball of ice and dust zooming through space. Near the Sun, it grows a bright glowing tail!'
      ),
      svg: SVG('#1e1b4b',
        `<path d="M104 26 Q54 52 6 114 Q64 96 128 52 Z" fill="#9b5de5" opacity="0.55"/>` +
        `<path d="M106 30 Q62 60 14 112 Q70 90 124 48 Z" fill="#2ec4b6" ${OUT}/>` +
        `<path d="M108 34 Q72 62 34 102 Q78 84 120 46 Z" fill="#9ff3e8"/>` +
        `<path d="M110 38 Q86 60 60 86 Q90 72 116 44 Z" fill="#fff"/>` +
        `<circle cx="116" cy="38" r="22" fill="#bde0ff" opacity="0.3"/>` +
        `<circle cx="116" cy="38" r="14" fill="#e8f7ff" stroke="${INK}" stroke-width="3.5"/>` +
        `<circle cx="111" cy="34" r="3" fill="#bcd6ff"/>` +
        `<circle cx="121" cy="43" r="2.5" fill="#bcd6ff"/>` +
        `<path d="M108 30 Q112 26 118 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
        spark(30, 24, 7) + spark(146, 94, 6, '#ffd23f') + spark(70, 18, 4) +
        dots([[146, 14, 1.8], [96, 104, 1.6], [16, 60, 1.6], [132, 74, 1.5]])
      ),
    },
    {
      id: 's07',
      num: 19,
      set: 'space',
      rarity: 'common',
      emoji: '🧑‍🚀',
      color: '#3fb36b',
      name: L('Astronauta', 'Astronauta', 'Astronaut'),
      fact: L(
        "Els astronautes exploren l'espai. El seu vestit inflat du aire per respirar mentre suren per l'espai!",
        'Los astronautas exploran el espacio. ¡Su traje inflado lleva aire para respirar mientras flotan en el espacio!',
        'Astronauts explore space. Their puffy suits carry air to breathe while they float in space!'
      ),
      svg: SVG('#241a5e',
        `<path d="M4 96 Q30 112 48 92" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/>` +
        `<g transform="rotate(-12 80 62)">` +
        `<rect x="54" y="40" width="52" height="44" rx="10" fill="#cfd4f5" ${OUT}/>` +
        `<rect x="63" y="84" width="14" height="22" rx="6" fill="#fff" ${OUT}/>` +
        `<rect x="83" y="84" width="14" height="22" rx="6" fill="#fff" ${OUT}/>` +
        `<rect x="61" y="100" width="18" height="9" rx="4" fill="#9b5de5" ${OUT}/>` +
        `<rect x="81" y="100" width="18" height="9" rx="4" fill="#9b5de5" ${OUT}/>` +
        `<path d="M62 64 Q46 60 42 44" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>` +
        `<path d="M62 64 Q46 60 42 44" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="M98 64 Q114 70 118 86" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>` +
        `<path d="M98 64 Q114 70 118 86" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>` +
        `<circle cx="42" cy="42" r="6" fill="#ff6fb5" ${OUT}/>` +
        `<circle cx="118" cy="88" r="6" fill="#ff6fb5" ${OUT}/>` +
        `<rect x="58" y="52" width="44" height="40" rx="14" fill="#fff" ${OUT}/>` +
        `<rect x="70" y="64" width="20" height="14" rx="3" fill="#e6e9ff" ${OUT2}/>` +
        `<circle cx="75" cy="71" r="2.5" fill="#e5383b"/>` +
        `<circle cx="80" cy="71" r="2.5" fill="#ffd23f"/>` +
        `<circle cx="85" cy="71" r="2.5" fill="#2ec4b6"/>` +
        `<circle cx="80" cy="36" r="21" fill="#fff" stroke="${INK}" stroke-width="3.5"/>` +
        `<ellipse cx="80" cy="37" rx="15" ry="12" fill="#3a86ff" ${OUT2}/>` +
        `<path d="M70 32 Q74 27 81 27" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="88" cy="42" r="2" fill="#fff" opacity="0.8"/>` +
        `</g>` +
        spark(22, 22, 6) + spark(140, 22, 7, '#ffd23f') + spark(146, 70, 4) +
        dots([[30, 66, 1.6], [124, 110, 1.6], [112, 12, 1.5]])
      ),
    },
    {
      id: 's08',
      num: 20,
      set: 'space',
      rarity: 'rare',
      emoji: '🛰️',
      color: '#6c7cff',
      name: L('Estació Espacial', 'Estación Espacial', 'Space Station'),
      fact: L(
        "L'Estació Espacial és un laboratori que sura al voltant de la Terra. Li fa la volta unes 16 vegades cada dia!",
        'La Estación Espacial es un laboratorio que flota alrededor de la Tierra. ¡Le da la vuelta unas dieciséis veces cada día!',
        'The Space Station is a science lab floating around Earth. It zooms all the way around about 16 times every day!'
      ),
      svg: SVG('#1c2258',
        `<defs><clipPath id="s08-card"><rect x="0" y="0" width="160" height="120" rx="12"/></clipPath>` +
        `<clipPath id="s08-earth"><circle cx="80" cy="190" r="96"/></clipPath></defs>` +
        `<g clip-path="url(#s08-card)">` +
        `<circle cx="80" cy="190" r="104" fill="#2ec4b6" opacity="0.25"/>` +
        `<circle cx="80" cy="190" r="96" fill="#3a86ff"/>` +
        `<g clip-path="url(#s08-earth)">` +
        `<path d="M10 104 Q30 96 46 102 Q52 112 38 120 L8 120 Z" fill="#3fb36b"/>` +
        `<path d="M92 100 Q116 94 132 104 Q126 114 106 114 Q94 110 92 100 Z" fill="#3fb36b"/>` +
        `<path d="M56 112 Q70 106 84 112" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
        `</g>` +
        `<circle cx="80" cy="190" r="96" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
        `</g>` +
        `<rect x="26" y="44" width="108" height="6" rx="2" fill="#c9cde8" ${OUT2}/>` +
        `<rect x="30" y="20" width="22" height="20" rx="2" fill="#ff9f1c" ${OUT}/>` +
        `<rect x="30" y="54" width="22" height="20" rx="2" fill="#ff9f1c" ${OUT}/>` +
        `<rect x="108" y="20" width="22" height="20" rx="2" fill="#ff9f1c" ${OUT}/>` +
        `<rect x="108" y="54" width="22" height="20" rx="2" fill="#ff9f1c" ${OUT}/>` +
        `<path d="M41 20V40M30 30H52M41 54V74M30 64H52M119 20V40M108 30H130M119 54V74M108 64H130M41 40V44M41 50V54M119 40V44M119 50V54" stroke="${INK}" stroke-width="1.8"/>` +
        `<rect x="62" y="36" width="36" height="22" rx="8" fill="#fff" ${OUT}/>` +
        `<rect x="74" y="56" width="12" height="14" rx="4" fill="#e6e9ff" ${OUT}/>` +
        `<circle cx="72" cy="47" r="3.5" fill="#2ec4b6" ${OUT2}/>` +
        `<circle cx="88" cy="47" r="3.5" fill="#2ec4b6" ${OUT2}/>` +
        spark(16, 14, 5) + spark(146, 12, 5, '#ffd23f') + spark(146, 82, 4) +
        dots([[12, 70, 1.6], [62, 12, 1.5], [98, 16, 1.5]])
      ),
    },
    {
      id: 's09',
      num: 21,
      set: 'space',
      rarity: 'rare',
      emoji: '🔵',
      color: '#3a86ff',
      name: L('Neptú', 'Neptuno', 'Neptune'),
      fact: L(
        'Neptú és un gegant de gel blau, el planeta més llunyà del Sol. Hi bufen els vents més forts del Sistema Solar!',
        'Neptuno es un gigante de hielo azul, el planeta más lejano del Sol. ¡Allí soplan los vientos más fuertes del Sistema Solar!',
        'Neptune is a deep-blue ice giant, the furthest planet from the Sun. It has the strongest winds in the Solar System!'
      ),
      svg: SVG('#161a4a',
        `<defs><clipPath id="s09-clip"><circle cx="80" cy="60" r="38"/></clipPath></defs>` +
        `<circle cx="80" cy="60" r="38" fill="#3a86ff"/>` +
        `<g clip-path="url(#s09-clip)">` +
        `<path d="M40 34 Q80 28 120 36 L120 42 Q80 36 40 40 Z" fill="#6aa8ff"/>` +
        `<path d="M40 76 Q80 70 120 78 L120 86 Q80 80 40 84 Z" fill="#2563d9"/>` +
        `<ellipse cx="66" cy="62" rx="11" ry="6" fill="#1a3f9e"/>` +
        `<path d="M78 52 Q92 48 104 54" fill="none" stroke="#eaf4ff" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M58 72 Q66 70 74 72" fill="none" stroke="#eaf4ff" stroke-width="2.5" stroke-linecap="round"/>` +
        `</g>` +
        `<circle cx="80" cy="60" r="38" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M54 36 Q60 28 72 25" fill="none" stroke="#cfe3ff" stroke-width="3.5" stroke-linecap="round"/>` +
        `<path d="M10 40 Q26 30 38 38" fill="none" stroke="#2ec4b6" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M6 60 Q20 52 34 58" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` +
        `<path d="M122 66 Q136 74 152 66" fill="none" stroke="#2ec4b6" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M124 86 Q138 92 150 84" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="132" cy="28" r="5" fill="#ffc9e3" ${OUT2}/>` +
        spark(22, 98, 6) + spark(146, 108, 5, '#ffd23f') + spark(30, 14, 4) +
        dots([[146, 46, 1.6], [102, 110, 1.5], [60, 108, 1.5]])
      ),
    },
    {
      id: 's10',
      num: 22,
      set: 'space',
      rarity: 'rare',
      emoji: '🌀',
      color: '#9b5de5',
      name: L('Via Làctia', 'Vía Láctea', 'Milky Way'),
      fact: L(
        "La Via Làctia és la nostra galàxia en espiral. Té centenars de milers de milions d'estrelles, i el Sol n'és una!",
        'La Vía Láctea es nuestra galaxia en espiral. ¡Tiene cientos de miles de millones de estrellas, y el Sol es una!',
        'The Milky Way is our giant spiral galaxy. It has hundreds of billions of stars, and our Sun is one of them!'
      ),
      svg: SVG('#120f3a',
        `<defs><radialGradient id="s10-core" cx="50%" cy="50%" r="50%">` +
        `<stop offset="0%" stop-color="#fff6c2"/><stop offset="45%" stop-color="#ff9fd2" stop-opacity="0.6"/>` +
        `<stop offset="100%" stop-color="#9b5de5" stop-opacity="0"/></radialGradient></defs>` +
        `<circle cx="80" cy="60" r="56" fill="#9b5de5" opacity="0.15"/>` +
        `<g transform="rotate(-18 80 60)">` +
        `<path d="M80 60 C96 44 124 46 128 62 C132 80 110 96 84 96 C62 96 44 86 40 74" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>` +
        `<path d="M80 60 C64 76 36 74 32 58 C28 40 50 24 76 24 C98 24 116 34 120 46" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>` +
        `<path d="M80 60 C96 44 124 46 128 62 C132 80 110 96 84 96 C62 96 44 86 40 74" fill="none" stroke="#9b5de5" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M80 60 C64 76 36 74 32 58 C28 40 50 24 76 24 C98 24 116 34 120 46" fill="none" stroke="#9b5de5" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M80 60 C96 44 124 46 128 62 C132 80 110 96 84 96 C62 96 44 86 40 74" fill="none" stroke="#ff9fd2" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M80 60 C64 76 36 74 32 58 C28 40 50 24 76 24 C98 24 116 34 120 46" fill="none" stroke="#ff9fd2" stroke-width="4" stroke-linecap="round"/>` +
        `</g>` +
        `<circle cx="80" cy="60" r="24" fill="url(#s10-core)"/>` +
        `<circle cx="80" cy="60" r="10" fill="#fff6c2" stroke="${INK}" stroke-width="3"/>` +
        spark(80, 60, 6, '#ffd23f') +
        spark(114, 92, 4) + spark(40, 30, 4) + spark(18, 16, 6) + spark(146, 104, 6, '#ffd23f') +
        dots([[120, 40, 1.6], [44, 84, 1.6], [104, 22, 1.5], [58, 98, 1.5], [146, 20, 1.6], [14, 96, 1.6]])
      ),
    },
    {
      id: 's11',
      num: 23,
      set: 'space',
      rarity: 'rare',
      emoji: '🌑',
      color: '#5a4fcf',
      name: L('Eclipsi solar', 'Eclipse solar', 'Solar Eclipse'),
      fact: L(
        "En un eclipsi solar, la Lluna tapa el Sol i el dia es fa fosc. No miris mai el Sol sense ulleres d'eclipsi!",
        'En un eclipse solar, la Luna tapa el Sol y el día se oscurece. ¡Nunca mires al Sol sin gafas de eclipse!',
        'In a solar eclipse, the Moon hides the Sun and day turns dark. Never look at the Sun without eclipse glasses!'
      ),
      svg: SVG('#1b1640',
        `<defs><radialGradient id="s11-corona" cx="50%" cy="50%" r="50%">` +
        `<stop offset="45%" stop-color="#fff8d6"/><stop offset="70%" stop-color="#ffd23f" stop-opacity="0.55"/>` +
        `<stop offset="100%" stop-color="#ff9f1c" stop-opacity="0"/></radialGradient></defs>` +
        `<circle cx="80" cy="50" r="52" fill="url(#s11-corona)"/>` +
        `<path d="M80 2 L84 18 L80 16 L76 18 Z M80 98 L84 82 L80 84 L76 82 Z M28 50 L44 46 L42 50 L44 54 Z M132 50 L116 46 L118 50 L116 54 Z" fill="#fff3b0"/>` +
        `<circle cx="80" cy="50" r="28" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="82" cy="51" r="27" fill="#2a2350" stroke="${INK}" stroke-width="3.5"/>` +
        `<path d="M70 40 Q74 34 82 33" fill="none" stroke="#4a3f86" stroke-width="3" stroke-linecap="round"/>` +
        spark(59, 33, 9) +
        `<circle cx="59" cy="33" r="3" fill="#fff"/>` +
        `<path d="M0 96 Q28 80 56 92 Q84 78 112 90 Q136 80 160 88 L160 108 A12 12 0 0 1 148 120 L12 120 A12 12 0 0 1 0 108 Z" fill="#3b2f7a" ${OUT}/>` +
        `<path d="M0 108 Q40 98 80 106 Q120 98 160 104 L160 108 A12 12 0 0 1 148 120 L12 120 A12 12 0 0 1 0 108 Z" fill="#2a2160"/>` +
        `<rect x="118" y="86" width="12" height="10" fill="#9b5de5" ${OUT2}/>` +
        `<path d="M116 87 L124 80 L132 87 Z" fill="#ff6fb5" ${OUT2}/>` +
        `<rect x="122" y="89" width="4" height="4" fill="#ffd23f"/>` +
        spark(18, 20, 5) + spark(142, 18, 5) + spark(140, 66, 3.5, '#ffd23f') +
        dots([[20, 60, 1.5], [150, 40, 1.5], [12, 40, 1.4]])
      ),
    },
    {
      id: 's12',
      num: 24,
      set: 'space',
      rarity: 'legendary',
      emoji: '✨',
      color: '#ff6fb5',
      name: L('Nebulosa', 'Nebulosa', 'Nebula'),
      fact: L(
        "Una nebulosa és un núvol gegant de gas i pols d'estrelles de mil colors. En moltes neixen estrelles noves!",
        'Una nebulosa es una nube gigante de gas y polvo de estrellas de mil colores. ¡En muchas nacen estrellas nuevas!',
        'A nebula is a giant, colourful cloud of gas and stardust. In many of them, brand-new stars are born!'
      ),
      svg: SVG('#140c3a',
        `<defs>` +
        `<radialGradient id="s12-violet" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#c79bff"/><stop offset="100%" stop-color="#6a3fc4"/></radialGradient>` +
        `<radialGradient id="s12-pink" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#ffc2e2"/><stop offset="100%" stop-color="#ff6fb5"/></radialGradient>` +
        `<radialGradient id="s12-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffbe6"/><stop offset="55%" stop-color="#ffd23f" stop-opacity="0.7"/><stop offset="100%" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>` +
        `</defs>` +
        `<path d="M14 84 Q10 58 34 54 Q40 30 66 36 Q84 18 104 34 Q132 30 136 56 Q154 66 144 88 Q136 106 110 100 Q92 114 70 104 Q44 112 30 100 Q12 100 14 84 Z" fill="url(#s12-violet)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M36 80 Q36 60 56 60 Q64 44 84 50 Q102 42 112 58 Q130 62 122 80 Q116 96 96 92 Q82 102 64 94 Q42 98 36 80 Z" fill="url(#s12-pink)" ${OUT}/>` +
        `<path d="M54 74 Q56 62 70 64 Q78 56 90 64 Q102 68 96 80 Q88 88 76 84 Q60 88 54 74 Z" fill="#2ec4b6" ${OUT}/>` +
        `<path d="M62 74 Q66 68 74 70 Q82 66 88 72 Q86 80 78 79 Q68 82 62 74 Z" fill="#9ff3e8"/>` +
        `<path d="M24 76 Q30 66 42 66" fill="none" stroke="#e7d4ff" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M108 40 Q120 40 126 50" fill="none" stroke="#e7d4ff" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="78" cy="72" r="20" fill="url(#s12-core)"/>` +
        spark(78, 72, 12, '#ffd23f') +
        `<circle cx="78" cy="72" r="3.5" fill="#fff"/>` +
        spark(106, 52, 6) + spark(46, 90, 5) + spark(118, 84, 4, '#fff3b0') +
        spark(18, 18, 7, '#ffd23f') + spark(144, 16, 5) + spark(148, 108, 6, '#ffd23f') +
        dots([[56, 50, 1.6], [92, 96, 1.6], [130, 70, 1.5], [12, 110, 1.6], [84, 12, 1.6]])
      ),
    },
  ];

  window.PICA_WONDERS = (window.PICA_WONDERS || []).concat(CARDS);
})();
