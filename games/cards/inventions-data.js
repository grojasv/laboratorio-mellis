// La baralla de la Pica — Wonder Cards Set 4: Inventions (#37–#48)
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = 'var(--ink, #3a3a5c)';
  const S = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
  const CARDS = [
    {
      id: 'i01',
      num: 37,
      set: 'inventions',
      rarity: 'common',
      emoji: '🛞',
      color: '#ff9f1c',
      name: L('La roda', 'La rueda', 'The Wheel'),
      fact: L(
        'La roda es va inventar fa més de 5.000 anys. Primer servia per fer olles de fang i després per moure carros!',
        'La rueda se inventó hace más de cinco mil años. ¡Primero servía para hacer ollas de barro y después para mover carros!',
        'The wheel was invented over five thousand years ago. First it helped make clay pots, then it rolled carts along!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe9c7"/>
<circle cx="132" cy="24" r="12" fill="#ffd23f" ${S} stroke-width="3"/>
<path d="M0 96H160V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#f2c48d"/>
<path d="M14 96H150" ${S} stroke-width="3" fill="none"/>
<path d="M14 50H32M8 64H28M14 78H32" ${S} stroke-width="3" fill="none"/>
<circle cx="84" cy="62" r="34" fill="#b8763e" ${S} stroke-width="3.5"/>
<circle cx="84" cy="62" r="25" fill="#e0a96d" ${S} stroke-width="3"/>
<path d="M84 37V87M59 62H109M66.3 44.3L101.7 79.7M101.7 44.3L66.3 79.7" ${S} stroke-width="3.5" fill="none"/>
<circle cx="84" cy="62" r="8" fill="#ffd23f" ${S} stroke-width="3"/>
<circle cx="40" cy="100" r="4" fill="#fff6e6" ${S} stroke-width="2"/>
<circle cx="30" cy="104" r="3" fill="#fff6e6" ${S} stroke-width="2"/>
</svg>`,
    },
    {
      id: 'i02',
      num: 38,
      set: 'inventions',
      rarity: 'common',
      emoji: '🧭',
      color: '#2ec4b6',
      name: L('La brúixola', 'La brújula', 'The Compass'),
      fact: L(
        'La brúixola té una agulla imantada que sempre assenyala el nord. Així els exploradors no es perdien!',
        'La brújula tiene una aguja imantada que siempre señala el norte. ¡Así los exploradores no se perdían!',
        'A compass has a magnetic needle that always points north. It helped explorers find their way!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#d4f4ef"/>
<path d="M18 22L21 29L28 30L21 33L18 40L15 33L8 30L15 29Z" fill="#ffd23f" ${S} stroke-width="2"/>
<path d="M140 84L142 89L147 90L142 92L140 97L138 92L133 90L138 89Z" fill="#ff6fb5" ${S} stroke-width="2"/>
<circle cx="80" cy="14" r="7" fill="none" ${S} stroke-width="3.5"/>
<circle cx="80" cy="62" r="42" fill="#e9b949" ${S} stroke-width="3.5"/>
<circle cx="80" cy="62" r="33" fill="#fff6e0" ${S} stroke-width="3"/>
<path d="M80 31V38M80 86V93M49 62H56M104 62H111" ${S} stroke-width="3" fill="none"/>
<path d="M58 40L61 43M102 40L99 43M58 84L61 81M102 84L99 81" ${S} stroke-width="2.5" fill="none"/>
<path d="M80 34L88 62H72Z" fill="#e5383b" ${S} stroke-width="3"/>
<path d="M72 62H88L80 90Z" fill="#3a86ff" ${S} stroke-width="3"/>
<circle cx="80" cy="62" r="5" fill="#ffd23f" ${S} stroke-width="2.5"/>
</svg>`,
    },
    {
      id: 'i03',
      num: 39,
      set: 'inventions',
      rarity: 'common',
      emoji: '📜',
      color: '#ffd23f',
      name: L('El paper', 'El papel', 'Paper'),
      fact: L(
        'El paper es va inventar a la Xina antiga amb fibres de plantes. Abans s’escrivia sobre fang, pedra o seda!',
        'El papel se inventó en la antigua China con fibras de plantas. ¡Antes se escribía sobre barro, piedra o seda!',
        'Paper was invented in ancient China from plant fibres. Before that, people wrote on clay, stone or silk!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#fff0d4"/>
<path d="M22 104C20 80 24 56 34 34" ${S} stroke-width="3" fill="none"/>
<path d="M30 46C18 42 12 46 10 52C20 56 26 52 30 46Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
<path d="M26 66C38 60 44 64 46 70C36 74 30 72 26 66Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
<path d="M23 86C12 82 8 86 6 92C16 96 20 92 23 86Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
<rect x="56" y="30" width="62" height="74" rx="4" fill="#f3e2bf" ${S} stroke-width="3" transform="rotate(-8 87 67)"/>
<rect x="52" y="24" width="62" height="74" rx="4" fill="#fffaf0" ${S} stroke-width="3.5"/>
<path d="M62 40H104M62 52H104M62 64H96M62 76H100" ${S} stroke-width="2.5" fill="none" opacity="0.55"/>
<path d="M110 92L140 28" ${S} stroke-width="4" fill="none"/>
<path d="M140 28L146 16L134 24Z" fill="#9b5de5" ${S} stroke-width="2.5"/>
<path d="M110 92L104 104L114 98Z" fill="#3a3a5c" ${S} stroke-width="2.5"/>
</svg>`,
    },
    {
      id: 'i04',
      num: 40,
      set: 'inventions',
      rarity: 'common',
      emoji: '🚲',
      color: '#ff6fb5',
      name: L('La bicicleta', 'La bicicleta', 'The Bicycle'),
      fact: L(
        'La bicicleta només es mou amb la força de les teves cames. No fa fum: és un dels invents més nets!',
        'La bicicleta solo se mueve con la fuerza de tus piernas. ¡No echa humo: es uno de los inventos más limpios!',
        'A bicycle moves only with the power of your legs. It makes no smoke, so it\'s one of the cleanest inventions ever!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#d6ecff"/>
<ellipse cx="34" cy="26" rx="16" ry="7" fill="#ffffff" ${S} stroke-width="2.5"/>
<ellipse cx="124" cy="20" rx="13" ry="6" fill="#ffffff" ${S} stroke-width="2.5"/>
<path d="M0 100H160V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#8fd694"/>
<circle cx="42" cy="78" r="21" fill="none" ${S} stroke-width="4"/>
<circle cx="118" cy="78" r="21" fill="none" ${S} stroke-width="4"/>
<circle cx="42" cy="78" r="4" fill="#ffd23f" ${S} stroke-width="2"/>
<circle cx="118" cy="78" r="4" fill="#ffd23f" ${S} stroke-width="2"/>
<path d="M42 78L74 78L104 50L64 50Z" fill="none" stroke="#ff6fb5" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M104 50L118 78M74 78L60 40" fill="none" stroke="#ff6fb5" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M102 44L104 50M98 38L110 36" ${S} stroke-width="4" fill="none"/>
<path d="M50 38H68" ${S} stroke-width="6" fill="none"/>
<circle cx="74" cy="78" r="6" fill="#2ec4b6" ${S} stroke-width="2.5"/>
<path d="M74 78L80 88M76 90H86" ${S} stroke-width="3" fill="none"/>
</svg>`,
    },
    {
      id: 'i05',
      num: 41,
      set: 'inventions',
      rarity: 'common',
      emoji: '💡',
      color: '#ffd23f',
      name: L('La bombeta', 'La bombilla', 'The Light Bulb'),
      fact: L(
        'La bombeta converteix l’electricitat en llum. Gràcies a ella podem llegir contes quan el sol ja s’ha post!',
        'La bombilla convierte la electricidad en luz. ¡Gracias a ella podemos leer cuentos cuando ya se ha puesto el sol!',
        'A light bulb turns electricity into light. Thanks to it, we can read stories after the sun goes down!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#3f3b7a"/>
<circle cx="22" cy="22" r="2.5" fill="#fff6c4"/>
<circle cx="138" cy="30" r="2.5" fill="#fff6c4"/>
<circle cx="130" cy="100" r="2" fill="#fff6c4"/>
<circle cx="28" cy="96" r="2" fill="#fff6c4"/>
<circle cx="80" cy="48" r="40" fill="#fff6c4" opacity="0.2"/><circle cx="80" cy="48" r="31" fill="#fff6c4" opacity="0.2"/>
<path d="M80 8V0M40 48H30M130 48H120M52 20L45 13M108 20L115 13M52 76L45 83M108 76L115 83" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M68 76C68 66 56 60 56 46C56 32 67 22 80 22C93 22 104 32 104 46C104 60 92 66 92 76Z" fill="#fff3a8" ${S} stroke-width="3.5"/>
<path d="M72 76L74 54L78 60L82 54L86 60L88 76" fill="none" stroke="#ff9f1c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M64 36C66 30 70 27 74 26" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
<rect x="66" y="76" width="28" height="18" rx="3" fill="#b9bcc8" ${S} stroke-width="3"/>
<path d="M66 82H94M66 88H94" ${S} stroke-width="2.5" fill="none"/>
<path d="M72 94H88L84 102H76Z" fill="#7a7d8c" ${S} stroke-width="3"/>
</svg>`,
    },
    {
      id: 'i06',
      num: 42,
      set: 'inventions',
      rarity: 'common',
      emoji: '🔭',
      color: '#3a86ff',
      name: L('El telescopi', 'El telescopio', 'The Telescope'),
      fact: L(
        'Amb les lents i els miralls del telescopi veim molt lluny. Hi podem veure els cràters de la Lluna i els anells de Saturn!',
        'Con las lentes y los espejos del telescopio vemos muy lejos. ¡Podemos ver los cráteres de la Luna y los anillos de Saturno!',
        'A telescope uses lenses and mirrors to see far away. You can see craters on the Moon and the rings of Saturn!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#2b2f6e"/>
<circle cx="70" cy="18" r="2" fill="#fff6c4"/>
<circle cx="18" cy="56" r="2" fill="#fff6c4"/>
<circle cx="150" cy="70" r="2" fill="#fff6c4"/>
<circle cx="28" cy="26" r="15" fill="#fff3c4" ${S} stroke-width="3"/>
<circle cx="23" cy="22" r="3.5" fill="#e8d28f"/>
<circle cx="33" cy="31" r="2.5" fill="#e8d28f"/>
<ellipse cx="128" cy="30" rx="24" ry="7" fill="none" stroke="#ffd23f" stroke-width="4" transform="rotate(-15 128 30)"/>
<circle cx="128" cy="30" r="11" fill="#ff9f1c" ${S} stroke-width="3"/>
<path d="M106 34C114 34 140 28 150 24" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
<path d="M78 76L58 112M78 76L98 112M78 76V112" fill="none" stroke="#c98a4b" stroke-width="5" stroke-linecap="round"/>
<g transform="rotate(-28 78 70)">
<rect x="40" y="62" width="70" height="17" rx="4" fill="#3a86ff" ${S} stroke-width="3.5"/>
<rect x="106" y="58" width="12" height="25" rx="3" fill="#e9b949" ${S} stroke-width="3"/>
<rect x="30" y="65" width="12" height="11" rx="2" fill="#e9b949" ${S} stroke-width="3"/>
<path d="M66 62V79M80 62V79" stroke="#e9b949" stroke-width="4"/>
</g>
<circle cx="78" cy="76" r="5" fill="#ffd23f" ${S} stroke-width="2.5"/>
</svg>`,
    },
    {
      id: 'i07',
      num: 43,
      set: 'inventions',
      rarity: 'common',
      emoji: '📖',
      color: '#9b5de5',
      name: L('La impremta', 'La imprenta', 'The Printing Press'),
      fact: L(
        'La impremta estampava pàgines senceres amb tinta. Així es podien fer molts llibres i arribar a tothom!',
        'La imprenta estampaba páginas enteras con tinta. ¡Así se podían hacer muchos libros y llegar a todo el mundo!',
        'The printing press stamped whole pages with ink. Now lots of books could be made, so many more people could read!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#f9e2c6"/>
<path d="M0 104H160V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#d9a873"/>
<rect x="34" y="12" width="12" height="92" rx="2" fill="#a0632f" ${S} stroke-width="3"/>
<rect x="94" y="12" width="12" height="92" rx="2" fill="#a0632f" ${S} stroke-width="3"/>
<rect x="28" y="12" width="84" height="14" rx="3" fill="#c98a4b" ${S} stroke-width="3"/>
<rect x="64" y="26" width="12" height="22" fill="#b9bcc8" ${S} stroke-width="3"/>
<path d="M64 32H76M64 40H76" ${S} stroke-width="2" fill="none"/>
<path d="M70 38L124 30" ${S} stroke-width="4" fill="none"/>
<circle cx="126" cy="30" r="5" fill="#e5383b" ${S} stroke-width="2.5"/>
<rect x="50" y="48" width="40" height="10" rx="2" fill="#c98a4b" ${S} stroke-width="3"/>
<rect x="40" y="72" width="60" height="10" rx="2" fill="#c98a4b" ${S} stroke-width="3"/>
<rect x="110" y="64" width="38" height="34" rx="2" fill="#fffaf0" ${S} stroke-width="3" transform="rotate(10 129 81)"/>
<path d="M116 74H140M115 81H139M114 88H132" stroke="#9b5de5" stroke-width="3" stroke-linecap="round" fill="none" transform="rotate(10 129 81)"/>
<circle cx="16" cy="90" r="8" fill="#3a3a5c" ${S} stroke-width="2.5"/>
<path d="M16 82V70" ${S} stroke-width="3.5" fill="none"/>
</svg>`,
    },
    {
      id: 'i08',
      num: 44,
      set: 'inventions',
      rarity: 'rare',
      emoji: '🎈',
      color: '#e5383b',
      name: L('El globus aerostàtic', 'El globo aerostático', 'The Hot-Air Balloon'),
      fact: L(
        'El globus va ser la primera màquina voladora amb passatgers. El 1783, els primers van ser una ovella, un ànec i un gall!',
        'El globo fue la primera máquina voladora con pasajeros. ¡En 1783, los primeros fueron una oveja, un pato y un gallo!',
        'The balloon was the first flying machine with passengers. In 1783, the very first were a sheep, a duck and a cockerel!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#bfe6ff"/>
<ellipse cx="28" cy="86" rx="20" ry="8" fill="#ffffff" ${S} stroke-width="2.5"/>
<ellipse cx="134" cy="40" rx="18" ry="7" fill="#ffffff" ${S} stroke-width="2.5"/>
<path d="M80 8C56 8 46 26 46 42C46 58 62 70 70 80H90C98 70 114 58 114 42C114 26 104 8 80 8Z" fill="#e5383b" ${S} stroke-width="3.5"/>
<path d="M80 8C70 10 64 26 64 42C64 58 72 70 75 80H85C88 70 96 58 96 42C96 26 90 10 80 8Z" fill="#ffd23f" ${S} stroke-width="3"/>
<path d="M80 8V80" ${S} stroke-width="3" fill="none"/>
<path d="M48 36H112" stroke="#3a86ff" stroke-width="5" fill="none"/>
<path d="M46 42C46 26 56 8 80 8C104 8 114 26 114 42C114 58 98 70 90 80H70C62 70 46 58 46 42Z" fill="none" ${S} stroke-width="3.5"/>
<path d="M70 80L68 92M90 80L92 92" ${S} stroke-width="2.5" fill="none"/>
<rect x="64" y="92" width="32" height="18" rx="3" fill="#c98a4b" ${S} stroke-width="3"/>
<path d="M64 101H96M74 92V110M86 92V110" ${S} stroke-width="2" fill="none"/>
<circle cx="70" cy="89" r="5" fill="#ffffff" ${S} stroke-width="2"/>
<circle cx="80" cy="88" r="4.5" fill="#ffd23f" ${S} stroke-width="2"/>
<path d="M83 88L87 89L83 90" fill="#ff9f1c" ${S} stroke-width="1.5"/>
<circle cx="90" cy="89" r="4.5" fill="#fff6e0" ${S} stroke-width="2"/>
<path d="M88 84L90 81L92 84" fill="#e5383b" ${S} stroke-width="1.5"/>
</svg>`,
    },
    {
      id: 'i09',
      num: 45,
      set: 'inventions',
      rarity: 'rare',
      emoji: '🔬',
      color: '#3fb36b',
      name: L('El microscopi', 'El microscopio', 'The Microscope'),
      fact: L(
        'El microscopi fa veure enorme el que és petitíssim. Amb ell descobrim cèl·lules i bestioles dins d’una gota d’aigua!',
        'El microscopio hace que lo pequeñísimo se vea enorme. ¡Con él descubrimos células y bichitos dentro de una gota de agua!',
        'A microscope makes tiny things look huge. It shows us cells and tiny creatures inside a drop of water!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#e0f5e8"/>
<rect x="18" y="98" width="62" height="10" rx="4" fill="#9b5de5" ${S} stroke-width="3"/>
<path d="M60 98C70 80 70 60 56 44" fill="none" ${S} stroke-width="9"/>
<path d="M60 98C70 80 70 60 56 44" fill="none" stroke="#9b5de5" stroke-width="4" stroke-linecap="round"/>
<rect x="22" y="74" width="40" height="7" rx="2" fill="#b9bcc8" ${S} stroke-width="3"/>
<g transform="rotate(-25 44 44)">
<rect x="36" y="26" width="16" height="40" rx="3" fill="#ffffff" ${S} stroke-width="3"/>
<rect x="33" y="18" width="22" height="10" rx="3" fill="#2ec4b6" ${S} stroke-width="3"/>
<rect x="40" y="66" width="8" height="8" rx="1" fill="#b9bcc8" ${S} stroke-width="2.5"/>
</g>
<circle cx="116" cy="54" r="34" fill="#d4f4ef" ${S} stroke-width="3.5"/>
<path d="M98 60C98 50 108 46 114 50C120 54 118 66 110 68C104 70 98 66 98 60Z" fill="#3fb36b" ${S} stroke-width="2.5"/>
<circle cx="108" cy="58" r="3.5" fill="#1f7a45"/>
<path d="M122 34C130 32 138 38 136 46C134 52 126 52 122 48C118 44 116 36 122 34Z" fill="#ff6fb5" ${S} stroke-width="2.5"/>
<circle cx="128" cy="42" r="3" fill="#c2368a"/>
<circle cx="132" cy="70" r="6" fill="#ffd23f" ${S} stroke-width="2.5"/>
<path d="M126 70C122 74 122 78 118 80" fill="none" ${S} stroke-width="2"/>
<path d="M90 76L74 92" ${S} stroke-width="3" fill="none" stroke-dasharray="4 5"/>
</svg>`,
    },
    {
      id: 'i10',
      num: 46,
      set: 'inventions',
      rarity: 'rare',
      emoji: '✈️',
      color: '#3a86ff',
      name: L('L’avió', 'El avión', 'The Aeroplane'),
      fact: L(
        'El 1903, el primer avió amb motor va volar 12 segons i només 36 metres. Menys del que fa de llarg un avió gegant!',
        'En 1903, el primer avión con motor voló doce segundos y solo treinta y seis metros. ¡Menos de lo que mide un avión gigante!',
        'In 1903, the first plane with an engine flew just 36 metres in 12 seconds. That\'s shorter than a jumbo jet!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#cfe8ff"/>
<ellipse cx="30" cy="22" rx="18" ry="7" fill="#ffffff" ${S} stroke-width="2.5"/>
<ellipse cx="128" cy="98" rx="20" ry="8" fill="#ffffff" ${S} stroke-width="2.5"/>
<path d="M8 66H22M4 78H18" ${S} stroke-width="3" fill="none"/>
<rect x="30" y="38" width="96" height="9" rx="4" fill="#ffd23f" ${S} stroke-width="3"/>
<rect x="30" y="76" width="96" height="9" rx="4" fill="#ffd23f" ${S} stroke-width="3"/>
<path d="M44 47V76M78 47V76M112 47V76" ${S} stroke-width="3" fill="none"/>
<path d="M30 60C30 54 40 52 60 52H124C134 52 140 56 140 62C140 68 134 70 124 70H60C40 70 30 66 30 60Z" fill="#e5383b" ${S} stroke-width="3.5"/>
<path d="M32 60L18 46L14 70Z" fill="#3a86ff" ${S} stroke-width="3"/>
<circle cx="96" cy="60" r="6" fill="#d6ecff" ${S} stroke-width="2.5"/>
<rect x="140" y="58" width="6" height="8" rx="2" fill="#b9bcc8" ${S} stroke-width="2.5"/>
<path d="M146 44V80" ${S} stroke-width="4" fill="none"/>
<path d="M70 85L66 96M90 85L94 96" ${S} stroke-width="3" fill="none"/>
<circle cx="66" cy="99" r="4.5" fill="#3a3a5c"/>
<circle cx="94" cy="99" r="4.5" fill="#3a3a5c"/>
</svg>`,
    },
    {
      id: 'i11',
      num: 47,
      set: 'inventions',
      rarity: 'rare',
      emoji: '👆',
      color: '#ff6fb5',
      name: L('El braille', 'El braille', 'Braille'),
      fact: L(
        'Louis Braille va inventar, amb només 15 anys, un codi de puntets en relleu. Així les persones cegues poden llegir amb els dits!',
        'Louis Braille inventó, con solo quince años, un código de puntitos en relieve. ¡Así las personas ciegas pueden leer con los dedos!',
        'Louis Braille was just 15 when he invented a code of raised dots. It lets blind people read with their fingers!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<rect x="0" y="0" width="160" height="120" rx="12" fill="#ffe3f1"/>
<path d="M80 30C64 22 38 22 16 28V104C38 98 64 98 80 106C96 98 122 98 144 104V28C122 22 96 22 80 30Z" fill="#9b5de5" ${S} stroke-width="3.5"/>
<path d="M80 34C66 26 42 26 22 32V98C42 93 66 94 80 101Z" fill="#fffaf0" ${S} stroke-width="3"/>
<path d="M80 34C94 26 118 26 138 32V98C118 93 94 94 80 101Z" fill="#fffaf0" ${S} stroke-width="3"/>
<g fill="#ff6fb5" stroke="${INK}" stroke-width="1.5">
<circle cx="32" cy="46" r="3.2"/><circle cx="32" cy="56" r="3.2"/><circle cx="42" cy="46" r="3.2"/>
<circle cx="56" cy="46" r="3.2"/><circle cx="66" cy="56" r="3.2"/><circle cx="56" cy="66" r="3.2"/>
<circle cx="32" cy="78" r="3.2"/><circle cx="42" cy="78" r="3.2"/><circle cx="42" cy="88" r="3.2"/>
<circle cx="56" cy="78" r="3.2"/><circle cx="56" cy="88" r="3.2"/><circle cx="66" cy="88" r="3.2"/>
<circle cx="92" cy="46" r="3.2"/><circle cx="102" cy="56" r="3.2"/><circle cx="92" cy="66" r="3.2"/>
<circle cx="116" cy="46" r="3.2"/><circle cx="126" cy="46" r="3.2"/><circle cx="116" cy="56" r="3.2"/>
</g>
<path d="M112 120V92C112 84 120 72 126 66C130 62 136 64 134 70L128 82H146C152 82 154 90 148 92V120Z" fill="#f6c7a1" ${S} stroke-width="3"/>
<path d="M128 74C130 70 132 68 133 68" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
</svg>`,
    },
    {
      id: 'i12',
      num: 48,
      set: 'inventions',
      rarity: 'legendary',
      emoji: '🚀',
      color: '#9b5de5',
      name: L('El coet espacial', 'El cohete espacial', 'The Space Rocket'),
      fact: L(
        'Els coets tenen motors molt potents que vencen la gravetat de la Terra. Duen astronautes, telescopis i robots a l’espai!',
        'Los cohetes tienen motores muy potentes que vencen la gravedad de la Tierra. ¡Llevan astronautas, telescopios y robots al espacio!',
        'Rockets have super powerful engines that beat Earth’s gravity. They carry astronauts, telescopes and robots into space!'
      ),
      svg: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="i12-sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#2a1e5c"/>
<stop offset="1" stop-color="#6a3fb5"/>
</linearGradient>
<linearGradient id="i12-flame" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffd23f"/>
<stop offset="1" stop-color="#ff6f1c"/>
</linearGradient>
</defs>
<rect x="0" y="0" width="160" height="120" rx="12" fill="url(#i12-sky)"/>
<path d="M22 18L24 23L29 24L24 26L22 31L20 26L15 24L20 23Z" fill="#ffd23f"/>
<path d="M136 52L138 57L143 58L138 60L136 65L134 60L129 58L134 57Z" fill="#ffd23f"/>
<circle cx="130" cy="16" r="2" fill="#ffffff"/>
<circle cx="40" cy="60" r="2" fill="#ffffff"/>
<circle cx="112" cy="36" r="1.8" fill="#ffffff"/>
<path d="M0 104C40 92 120 92 160 104V108A12 12 0 0 1 148 120H12A12 12 0 0 1 0 108Z" fill="#3a86ff"/>
<path d="M18 104C30 98 44 98 52 102C46 108 30 110 18 104Z" fill="#3fb36b"/>
<path d="M104 100C116 96 130 98 138 102C128 106 114 106 104 100Z" fill="#3fb36b"/>
<path d="M70 86C70 98 76 108 80 114C84 108 90 98 90 86Z" fill="url(#i12-flame)" ${S} stroke-width="3"/>
<path d="M66 64L52 82L66 80Z" fill="#e5383b" ${S} stroke-width="3"/>
<path d="M94 64L108 82L94 80Z" fill="#e5383b" ${S} stroke-width="3"/>
<path d="M80 8C92 20 96 40 96 60V84H64V60C64 40 68 20 80 8Z" fill="#ffffff" ${S} stroke-width="3.5"/>
<path d="M80 8C86 14 90 20 92 28H68C70 20 74 14 80 8Z" fill="#e5383b" ${S} stroke-width="3"/>
<circle cx="80" cy="46" r="9" fill="#2ec4b6" ${S} stroke-width="3"/>
<path d="M76 42C77 40 79 39 81 39" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
<path d="M80 66V84" ${S} stroke-width="3" fill="none"/>
<rect x="66" y="84" width="28" height="6" rx="2" fill="#ffd23f" ${S} stroke-width="3"/>
</svg>`,
    },
  ];
  window.PICA_WONDERS = (window.PICA_WONDERS || []).concat(CARDS);
})();
