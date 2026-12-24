// The same little drawings appear on the route, beside the road and in the performances.
// All artwork uses a 100 × 100 square. Gold pieces have a gilded road and a new detail.
(function () {
  const ink = '#373254';
  const svg = (art, width = 100) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="100" viewBox="0 0 ${width} 100"><g stroke="${ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
  const path = (d, fill = 'none', stroke = ink, w = 2.6) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const dot = (x, y, r, c, edge = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}"/>`;
  const group = (art, transform) => `<g transform="${transform}">${art}</g>`;
  const face = (x, y) => group(dot(-11, 0, 3.6, ink) + dot(11, 0, 3.6, ink) + dot(-12,-1,1,'white') + dot(10,-1,1,'white') +
    path('M-4 5 Q0 11 4 5') + path('M-17 5h4M13 5h4','none','#ff8d8a',4), `translate(${x} ${y})`);
  const star = path('M50 4 64 33 96 37 73 60 79 92 50 77 21 92 27 60 4 37 36 33Z','#ffdb52') + face(50,49);
  const wheel = Array.from({length:6}, (_, i) => group(path('M50 50 43 15 56 10 54 41Z','#f1f8ff') +
    path('M45 24 55 21M47 34 54 32'),`rotate(${i*60} 50 50)`)).join('') + dot(50,50,6,'#ff746d',ink);
  const arch = (c, glow) => path('M4 92V51A46 46 0 0 1 96 51V92H78V51A28 28 0 0 0 22 51V92Z',c) +
    path('M4 62H22M78 62H96M9 31 25 39M91 31 75 39M33 8 40 25M67 8 60 25') + dot(50,14,6,glow,ink);
  const water = path('M3 81Q14 71 25 81T47 81T69 81T96 81V95H3Z','#46dbe1');
  const art = {
    fish: path('M67 49 94 27V75L67 61Q33 87 7 52Q28 17 67 49Z','#ff8255') +
      path('M48 38Q54 28 39 23L28 38M42 67Q58 79 55 62','#ffd95b') + dot(24,49,6,'white',ink) + dot(22,49,3,ink) + path('M61 49 55 56 61 60M39 42Q46 52 38 61'),
    bridge: water + path('M7 86V57Q50 21 93 57V86H80Q51 54 20 86Z','#ac6046') +
      path('M10 58V28H18V51M82 51V28H90V58M45 39V13H55V39','#ffc05d') + path('M14 30Q31 14 50 16T86 30','none','#764334',4) +
      path('M3 52Q50 16 97 52V65Q50 31 3 65Z','#ffd379') + path('M20 42V54M40 35V46M60 35V46M80 42V54'),
    portal: arch('#dac0a0','#ffe989'),
    tunnel: path('M11 92V48Q50 -19 89 48V92Z','#35335e') + arch('#dac0a0','#ffe989'),
    mill: path('M22 94 32 40H68L78 94Z','#fff2c7') + path('M26 41 50 12 74 41Z','#e86b50') + path('M42 93V76A8 8 0 0 1 58 76V93Z','#549cc4'),
    wheel,
    whale: path('M76 62Q84 47 79 33Q68 33 64 21Q76 18 83 25Q88 16 97 17Q99 30 88 34Q98 90 40 89Q4 89 4 59Q4 33 35 33Q62 33 76 62Z','#568ee9') +
      path('M6 69Q35 82 75 70Q65 89 37 89Q13 88 6 69Z','#c6f6ff') + path('M51 71Q68 65 64 82Q56 85 51 71Z','#4482d3') + face(32,56) +
      path('M34 30Q23 3 16 20M34 30Q44 1 52 14','none','#52deef',5),
    light: path('M20 93 33 27H65L78 93Z','#fff9de') + path('M30 46H69L72 61H27ZM23 80H75L78 93H20Z','#fa5a56') +
      path('M33 30V12H65V30Z','#ffd75a') + path('M25 14 49 2 73 14ZM25 29H73V36H25Z','#4a639b') + path('M45 42H54V52H45Z',ink),
    gull: path('M44 56Q18 19 3 41Q21 39 42 69Q49 75 57 66Q79 37 97 40Q74 17 53 53Z','#fffcf2') +
      dot(48,57,8,'white',ink) + path('M45 60 52 60 48 66Z','#ffb332',ink,1) + dot(46,56,1.6,ink) + dot(51,56,1.6,ink),
    ship: path('M49 10V73M48 14 10 65H48ZM55 25Q82 42 86 65H55Z','#fff6d7') + path('M49 10H76L49 21ZM6 71H94L78 89H22Z','#ff705b') +
      dot(30,79,3,'white') + dot(50,79,3,'white') + dot(70,79,3,'white'),
    star, arch: arch('#c97167','#93f8f6'),
    bat: path('M50 56Q30 19 3 30Q16 41 11 53Q25 51 26 65Q39 60 50 79Q61 60 74 65Q75 51 89 53Q84 41 97 30Q70 19 50 56Z','#8361c9') +
      path('M31 49 33 26 44 38H56L67 26 69 49Q70 73 50 73T31 49Z','#bc98ed') + face(50,52),
    planet: dot(50,50,32,'#f1a0ca',ink) + path('M23 33Q44 42 65 22M36 78Q67 73 80 55','none','#ca6ab3',5) +
      path('M18 45Q-25 87 60 59Q111 42 80 31L82 39Q106 43 46 68Q-20 90 18 53Z','#ffde75') + face(47,45),
    balloon: path('M29 60 42 83H58L71 60M36 80H64L60 95H40Z','#ffcc62') +
      path('M39 72C-13 25 22 4 50 4S113 25 61 72Z','#ff6d6c') + path('M44 72Q13 15 50 4Q87 15 56 72Z','#ffe680') + face(50,36),
    elephant: dot(24,47,22,'#ac9eda',ink)+dot(76,47,22,'#ac9eda',ink)+dot(50,45,31,'#bcb8ef',ink)+
      path('M43 59Q48 96 76 86Q93 80 88 64L76 65Q72 82 57 59','#bcb8ef') + face(50,43),
    giraffe: path('M42 96 32 49 65 45 76 96','#ffbf4a')+path('M43 80H52L58 91H45M63 70L70 68 72 80H63Z','#b3603e','none')+
      path('M35 41Q4 42 8 21Q27 18 35 41M64 41Q97 42 92 21Q74 18 64 41M39 28 35 10M61 28 65 10','#ffd467') +
      dot(35,10,6,'#b66145',ink)+dot(65,10,6,'#b66145',ink)+dot(50,43,26,'#ffce58',ink)+
      path('M29 52Q50 43 71 52Q77 73 50 73T29 52Z','#ffecc4')+face(50,44),
  };
  const land = { wood: ['#9de2ee','#79b855'], sea: ['#aeeaff','#26b8ce'], moon: ['#48479e','#c27672'], plain: ['#ffda82','#e3a34b'] };
  const piece = (id, landscape, scenery, feature, shape, gold, ca, es, en) => ({
    id, landscape, scenery, feature, shape, gold, name: { ca, es, en },
    draw(level) {
      const golden = level === 3, [sky, ground] = land[landscape];
      const icon = art[scenery] + (scenery === 'mill' ? group(wheel,'translate(9 -4) scale(.82)') : '');
      return svg(path('M2 85V26Q2 7 21 7H79Q98 7 98 26V85Q98 97 85 97H15Q2 97 2 85Z',sky) +
        path('M2 61Q25 52 50 60T98 60V85Q98 97 85 97H15Q2 97 2 85Z',ground) +
        group(icon, 'translate(12 0) scale(.76)') +
        path('M2 73Q25 62 50 73T98 73V88Q75 99 50 88T2 88Z',golden ? '#ffca28' : '#775074') +
        path('M9 78l8 -2M32 76l8 2M57 83l8 2M81 85l8 -2','none','white',3) +
        (golden ? group(star,'translate(61 0) scale(.39)') : ''));
    },
  });
  // Shape = horizontal bend and climb as fractions of the viewport.
  const pieces = [
    piece('bridge','wood','bridge','fish',[.14, .095],'🐠','El pont dels peixos','El puente de los peces','Fish bridge'),
    piece('tunnel','wood','tunnel','lights',[-.24, .04],'✨','El túnel de les cuques de llum','El túnel de las luciérnagas','Firefly tunnel'),
    piece('mill','wood','mill','wheel',[.21, -.05],'🌻','El molí de vent','El molino de viento','Windmill'),
    piece('whale','sea','whale','lift',[-.12, .05],'💦','La balena gegant','La ballena gigante','Giant whale'),
    piece('gulls','sea','light','gull',[.2, .025],'🪶','El far de les gavines','El faro de las gaviotas','Gull lighthouse'),
    piece('regatta','sea','ship','regatta',[-.22, -.04],'🐬','La regata','La regata','Sailing race'),
    piece('comet','moon','star','comet',[.22, -.09],'💫','La pluja d’estels','La lluvia de estrellas','Shooting stars'),
    piece('bats','moon','arch','bat',[-.23, -.075],'🌟','L’arc dels ratpenats','El arco de los murciélagos','Bat arch'),
    piece('orbit','moon','planet','orbit',[.24, .065],'🪐','La volta a Saturn','La vuelta a Saturno','Saturn spin'),
    piece('flight','plain','balloon','flight',[-.19, .092],'🎈','Els globus de colors','Los globos de colores','Balloon rally'),
    piece('rainbow','plain','elephant','rainbow',[.21, .045],'🌈','La dutxa de l’elefant','La ducha del elefante','Elephant shower'),
    piece('flutter','plain','giraffe','flutter',[-.22, -.055],'🦋','La girafa i les papallones','La jirafa y las mariposas','Butterfly giraffe'),
  ];
  // Both screens read the same clockwise lap, including gaps left by dragging.
  function readLap(saved, levels) {
    const lap = Array(12).fill(null);
    if (Array.isArray(saved)) saved.slice(0,12).forEach((id,i) => {
      if (typeof id === 'string' && Object.hasOwn(byId,id) && levels[id] && !lap.includes(id)) lap[i] = id;
    });
    return lap;
  }
  window.CHITA_TRACK = { pieces, land, readLap, sprite: key => svg(art[key]) };
  // The prizes use the very same silhouettes as the race, with no tile behind them.
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const title = L('El circuit de na Chita', 'El circuito de Chita', "Chita’s Circuit");
  const byId = Object.fromEntries(pieces.map(p => [p.id, p]));
  const icon = (shape, x, y, s) => group(art[shape], `translate(${x} ${y}) scale(${s})`);
  const rainbow = ['#fa5960','#ffae3c','#ffe44c','#77dc85','#54caff','#b67bef'].map((col,i) =>
    path(`M${4+i*4} 60a${46-i*4} ${46-i*4} 0 0 1 ${92-i*8} 0`,'none',col,5)).join('');
  const tricks = {
    whale: ['splash','💦','🐟'], flutter: ['wave','🦋','🌸'], rainbow: ['splash','💧','🌈'],
    gulls: ['fly','🪶','🌊'], orbit: ['spin','⭐','💫'], bridge: ['hop','🐟','💦'],
    mill: ['spin','🍃','🌻'], regatta: ['wave','🌊','🐬'], tunnel: ['glow','✨','💡'],
    comet: ['fly','💫','⭐'], bats: ['dance','🌙','🦇'], flight: ['fly','🎈','☁️'],
  };
  function picture(p, level) {
    const { id, scenery } = p;
    const main = id === 'bats' ? 'bat' : scenery;
    let artWork = art[main];
    if (id === 'mill') artWork += icon('wheel',9,-4,.82);
    if (level >= 2) {
      if (id === 'gulls') artWork += icon('gull',53,19,.49);
      if (id === 'bridge') artWork += icon('fish',26,-6,.46);
      if (id === 'rainbow') artWork = rainbow + group(artWork,'translate(9 22) scale(.8)');
      if (id === 'tunnel') artWork += dot(41,58,5,'#fff484') + dot(59,73,4,'#fff484');
    }
    return `<svg viewBox="0 0 100 100"><g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${artWork}</g></svg>`;
  }
  // How each one goes about the island
  const goes = {
    whale: ['swims','sings'], flutter: ['walks','dances'], rainbow: ['walks','strong'], gulls: ['walks','glows'], orbit: ['flies','rolls'], bridge: ['walks','strong'],
    mill: ['walks','rolls'], regatta: ['swims','plays'], tunnel: ['walks','glows'], comet: ['flies','glows'], bats: ['flies','sleeps'], flight: ['flies','strong'],
  };
  const prizes = Object.keys(tricks).map(id => ({
    id, name: byId[id].name, traits: goes[id], draw: level => picture(byId[id], level),
    trick(el, level) {
      const [move, first, extra] = tricks[id];
      W.bits(el, level === 3 ? [first, extra] : [first], level === 3 ? 6 : 3, { up: true });
      return W.make(move, el);
    },
  }));
  // The tower of the race: a cabin with a window on four legs, the chequered flag on its roof (the lighthouse of the island is another one)
  const tower = path('M34 62 26 94M66 62 74 94M31 76 70 90M69 76 30 90','none','#825787',5) + path('M22 38H78V64H22Z','#ffbe3c') + path('M30 44H70V56H30Z','#bfeaff') +
    path('M15 38 27 25H73L85 38Z','#2fa9a0') + path('M44 25V0','none') + path('M45 1H77V19H45Z','#fff') +
    `<path stroke="none" fill="${ink}" d="M45 1h8v6h-8zM61 1h8v6h-8zM53 7h8v6h-8zM69 7h8v6h-8zM45 13h8v6h-8zM61 13h8v6h-8z"/>`;
  function landmark({ have, total, gold }) {
    const circuit = 'M38 115Q5 108 22 75Q42 47 79 65T141 61Q172 82 145 113Q121 136 38 115Z';
    let detail = group(tower,'translate(102 6) scale(.78)') + icon('gull',12,6,.45);
    if (have) detail += icon('whale',22,37,.79);
    if (have >= 3) detail += icon('balloon',59,1,.46);
    if (have >= 6) detail += icon('giraffe',98,60,.68);
    if (have >= 9) detail += icon('planet',4,7,.55);
    if (have >= total) detail += icon('elephant',30,72,.72);
    return `<svg viewBox="0 0 170 146"><g stroke="${ink}" stroke-width="3" stroke-linejoin="round">
      ${path(circuit,'#84d086',ink,24)}${path(circuit,'none',gold ? '#ffbe3c' : '#825787',17)}
      <path d="${circuit}" fill="none" stroke="#fff4cc" stroke-dasharray="6 5"/>
      ${detail}</g></svg>`;
  }

  W.add({id:'cheetah', name:title, landmark, prizes, mount:'scene',
    own:{ svg, path, group, art, face, star, icon, rainbow, land, byId, picture, readLap, tricks, prizes },
    sky:['#b8e889','#346252'],ground:['#ffc26b','#49395d'],spots:{ up:[[32,60],[68,60],[50,64]], side:[[14,66],[48,66],[31,82]] }});
})();
