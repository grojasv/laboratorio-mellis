// The long mystery: somebody the detectives do not know leaves one odd trace in every case. After six she can put them together and
// find out who it is. Three stories, one after another; every one of them is shy, and kind.
// Three of the six traces say how the friend looks (the colour or the shape of one thing). The other three tell who they are.
(function () {
  'use strict';
  const { shuffle } = window.Mellis, art = window.DArt;
  const { ink, cream, honey, white, path, line, oval, dot, box, group, glint, svg } = art.pen, { face } = window.DProps;
  const L = (ca, es, en) => ({ ca, es, en });
  const many = (list, draw) => list.map(draw).join('');
  const starry = (x, y, r, n, fill, w = 4) => path('M' + Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r * (n === 5 ? .55 : .66) : r; return (x + k * Math.cos(a)).toFixed(1) + ' ' + (y + k * Math.sin(a)).toFixed(1); }).join('L') + 'Z', fill, w);
  const button = (x, y, r, star) => (star ? starry(x, y, r * 1.25, 5, honey, 3) : dot(x, y, r, honey, 3)) + dot(x - r * .28, y, r * .15, ink) + dot(x + r * .28, y, r * .15, ink);
  const SOCK = { stripes: '#ff7bac', dots: '#5cc0ff' }, HAT = { blue: '#4a78d8', red: '#d8433f' }, DUST = { gold: '#ffd23d', pink: '#ff9dc8' }, MITT = { green: '#4fbf78', violet: '#9a6be0' }, SCALE = { blue: '#4aa3ea', green: '#4fc79a' };
  const sock = (x, y, kind, flip) => group(`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`, path('M-10 0H10V18Q24 20 22 30Q20 35 12 35H-6Q-14 35 -12 24Z', SOCK[kind], 3.4) + (kind === 'stripes' ? line('M-10 7H10M-11 15H10', white, 4) : dot(-4, 8, 2.6, white) + dot(5, 15, 2.6, white) + dot(-3, 25, 2.6, white) + dot(11, 27, 2.6, white)));

  // looks = the three things that change; the other parts are always the same
  const DRAW = {
    giant: ({ hat, button: b, sock: k }) => svg('0 0 140 170', line('M50 128V140M90 128V140', ink, 20) + line('M50 128V140M90 128V140', '#5b6b85', 13) + sock(48, 134, k, true) + sock(92, 134, k) +
      path('M26 84Q30 66 70 66Q110 66 114 84L120 132H20Z', '#8a6bd1', 4) + many([84, 100, 116], y => button(70, y, 5.5, b === 'star')) + line('M28 88Q12 104 18 122', ink, 19) + line('M28 88Q12 104 18 122', '#8a6bd1', 12) + dot(19, 125, 8, '#f3bd8f', 3.4) +
      `<g class="wave" style="transform-origin:112px 88px">${line('M112 88Q132 80 130 60', ink, 19) + line('M112 88Q132 80 130 60', '#8a6bd1', 12) + dot(130, 57, 8, '#f3bd8f', 3.4)}</g>` +
      path('M30 48Q30 14 70 14Q110 14 110 48Q110 80 70 80Q30 80 30 48Z', '#f3bd8f', 4) + path('M36 56Q36 84 70 88Q104 84 104 56Q96 66 86 64Q70 60 54 64Q44 66 36 56Z', '#b0682f', 4) + face(70, 46, 1.15) + path('M28 36Q30 2 70 2Q110 2 112 36Q70 24 28 36Z', HAT[hat], 4) + path('M24 38Q70 22 116 38L114 46Q70 32 26 46Z', white, 3.4) + dot(70, 3, 7, white, 3.4)),
    star: ({ dust, points, mitt }) => svg('0 0 140 140', line('M52 108V126M88 108V126', ink, 12) + line('M52 108V126M88 108V126', DUST[dust], 6) + oval(49, 128, 10, 6, '#6b4a86', 3.4) + oval(91, 128, 10, 6, '#6b4a86', 3.4) + line('M28 72L10 86M112 72L130 58', ink, 12) + line('M28 72L10 86M112 72L130 58', DUST[dust], 6) + dot(9, 88, 9, MITT[mitt], 3.4) + dot(131, 56, 9, MITT[mitt], 3.4) +
      starry(70, 66, 58, points, DUST[dust], 5) + face(70, 66, 1.25) + glint(38, 40, .9) + path('M46 88Q70 100 94 88L96 97Q70 110 44 97Z', MITT[mitt], 3.4)),
    water: ({ scale, fin, charm }) => svg('0 0 140 150', path('M96 128Q136 132 134 98Q144 86 128 82Q116 88 122 98Q120 112 100 108Z', SCALE[scale], 4) + (fin === 'round' ? many([[30, 34], [110, 34]], ([x, y]) => dot(x, y, 14, '#ff9d6b', 4)) : path('M34 44L10 22L20 46L12 60ZM106 44L130 22L120 46L128 60Z', '#ff9d6b', 4)) +
      path('M40 84Q30 142 48 144H94Q112 142 100 84Z', SCALE[scale], 4) + path('M54 92Q50 138 70 140Q90 138 86 92Z', '#e8fbff', 3) + line('M54 108H86M53 122H87', '#a9dcec', 3) + oval(46, 144, 15, 7, SCALE[scale], 4) + oval(94, 144, 15, 7, SCALE[scale], 4) + path('M28 52Q28 14 70 14Q112 14 112 52Q112 86 70 86Q28 86 28 52Z', SCALE[scale], 4) + oval(70, 68, 26, 13, '#d9f6ff', 3) + dot(62, 63, 2.6, ink) + dot(78, 63, 2.6, ink) + face(70, 46, 1.35) +
      path('M58 16Q60 2 70 0Q80 2 82 16Z', '#ff9d6b', 4) + line('M46 88Q70 102 94 88', '#7a4a2a', 3) + (charm === 'shell' ? path('M70 92Q84 94 82 106L70 113L58 106Q56 94 70 92Z', '#ffd0e0', 3.4) + line('M70 95V111M63 97L66 109M77 97L74 109', '#d8679b', 2) : starry(70, 103, 12, 5, honey, 3.4))),
  };

  const pic = body => svg('0 0 100 100', body);
  const print = (fill, n) => oval(50, 60, 26, 34, fill, 4) + many(Array.from({ length: n }, (_, i) => i), i => dot(26 + i * 48 / (n - 1), 20 - Math.sin(Math.PI * i / (n - 1)) * 9, 7.5, fill, 3.4));
  const STORIES = [
    { id: 'giant', looks: { hat: ['blue', 'red'], button: ['star', 'round'], sock: ['stripes', 'dots'] }, is: { hat: 'blue', button: 'star', sock: 'stripes' }, place: 'forest',
      line: L('Som en Bru, el gegant! De nit us cus els abrics. Em feia vergonya dir hola!', '¡Soy Bru, el gigante! De noche os coso los abrigos. ¡Me daba vergüenza decir hola!', 'I’m Bru, the giant! At night I mend your coats. I was too shy to say hello!'),
      traces: [
        [pic(print('#b98a5a', 5) + group('translate(74 78) scale(.28)', group('translate(-30 -35)', window.DTraces.sole('paw')))), L('Una petjada més grossa que una banyera!', '¡Una huella más grande que una bañera!', 'A footprint bigger than a bath!')],
        [pic(button(50, 52, 32, true)), L('Un botó en forma d’estrella!', '¡Un botón con forma de estrella!', 'A button shaped like a star!')],
        [pic(dot(48, 54, 32, HAT.blue, 4) + line('M22 40Q48 26 74 40M18 54Q48 40 79 54M22 70Q48 56 74 70M36 26Q52 52 40 84', '#8fb0f2', 4) + line('M70 78Q92 92 96 72', HAT.blue, 5)), L('Llana blava per fer un capell enorme!', '¡Lana azul para hacer un gorro enorme!', 'Blue wool for an enormous hat!')],
        [pic(group('translate(44 14) scale(2.1)', sock(0, 0, 'stripes'))), L('Un calcetí de ratlles. Hi cabria un cavall!', 'Un calcetín de rayas. ¡Cabe un caballo!', 'A stripy sock. A horse would fit inside!')],
        [pic(box(12, 44, 76, 46, 8, '#25b574', 4) + line('M24 58L34 66M24 66L34 58M44 58L54 66M44 66L54 58M64 58L74 66M64 66L74 58', white, 4) + line('M64 48L88 10', ink, 7) + line('M64 48L88 10', '#dfe6ee', 3)), L('Algú ha cosit tots els abrics romputs!', '¡Alguien ha cosido todos los abrigos rotos!', 'Someone has mended all the torn coats!')],
        [pic(box(10, 18, 80, 66, 5, white, 4) + `<g fill="none" stroke="#4a78d8" stroke-width="5"><path d="M24 40Q34 28 42 40T60 40T76 38M24 56H66"/></g>` + group('translate(62 58) scale(.24)', path('M50 88C10 58 6 30 24 18C38 10 48 20 50 32C52 20 62 10 76 18C94 30 90 58 50 88Z', '#ff5d7d', 8))), L('Una carta: vull ser amic vostre, però em fa vergonya.', 'Una carta: quiero ser vuestro amigo, pero me da vergüenza.', 'A letter: I want to be your friend, but I’m shy.')],
      ] },
    { id: 'star', looks: { dust: ['gold', 'pink'], points: [5, 6], mitt: ['green', 'violet'] }, is: { dust: 'pink', points: 6, mitt: 'green' }, place: 'castle',
      line: L('Som na Guspira, una estrella! He caigut del cel i cercava una escala!', '¡Soy Chispa, una estrella! ¡Me he caído del cielo y buscaba una escalera!', 'I’m Sparkle, a star! I fell from the sky and needed a ladder!'),
      traces: [
        [pic(path('M8 82Q30 50 52 66Q70 44 92 82Z', DUST.pink, 4) + glint(30, 36, 1.4, DUST.pink) + glint(62, 26, 1.8, DUST.pink) + glint(80, 48, 1.1, DUST.pink)), L('Pols de color rosa que fa llum!', '¡Polvo rosa que brilla!', 'Pink dust that glows!')],
        [pic(box(8, 8, 84, 84, 6, '#c98a4e', 4) + line('M8 36H92M8 64H92', '#a4633d', 3) + starry(50, 50, 32, 6, '#3a2733', 4)), L('Una marca amb sis puntes a terra!', '¡Una marca de seis puntas en el suelo!', 'A mark with six points on the floor!')],
        [pic(path('M30 88V54Q14 52 14 38Q22 28 32 38Q30 12 52 12Q78 12 76 44V88Z', MITT.green, 4) + box(26, 74, 54, 15, 5, white, 4)), L('Un guant verd petitíssim. És calent!', 'Un guante verde pequeñísimo. ¡Está caliente!', 'A tiny green mitten. It’s warm!')],
        [pic(line('M34 92L42 8M66 92L58 8M37 76H63M39 58H61M40 40H60M41 22H59', ink, 9) + line('M34 92L42 8M66 92L58 8M37 76H63M39 58H61M40 40H60M41 22H59', honey, 4)), L('Una escala que puja fins a la teulada!', '¡Una escalera que sube hasta el tejado!', 'A ladder that goes up to the roof!')],
        [pic(box(6, 14, 88, 72, 5, '#1f2a5c', 4) + line('M20 66L38 40L58 54L78 28', '#8fb0f2', 3) + many([[20, 66], [38, 40], [58, 54], [78, 28]], ([x, y]) => glint(x, y, .9, honey)) + line('M66 74L78 62M78 74L66 62', '#ff5d7d', 5)), L('Un mapa del cel amb una creu!', '¡Un mapa del cielo con una cruz!', 'A map of the sky with a cross on it!')],
        [pic(box(12, 20, 76, 62, 5, '#2c2548', 4) + `<path d="M50 72C28 56 26 44 36 38C44 34 49 40 50 46C51 40 56 34 64 38C74 44 72 56 50 72Z" fill="none" stroke="#ff9dc8" stroke-width="5"/>` + glint(26, 32, .6, DUST.pink) + glint(76, 70, .7, DUST.pink)), L('Algú ha dibuixat un cor amb llum!', '¡Alguien ha dibujado un corazón con luz!', 'Someone has drawn a heart made of light!')],
      ] },
    { id: 'water', looks: { scale: ['blue', 'green'], fin: ['round', 'sharp'], charm: ['shell', 'star'] }, is: { scale: 'green', fin: 'sharp', charm: 'shell' }, place: 'museum',
      line: L('Som na Gota, una dragona d’aigua! Volia jugar amb vosaltres!', '¡Soy Gota, una dragona de agua! ¡Quería jugar con vosotras!', 'I’m Drip, a water dragon! I wanted to play with you!'),
      traces: [
        [pic(oval(50, 72, 44, 18, '#6fd0ff', 4, '#1c6fa8') + oval(36, 68, 10, 4, white) + group('translate(64 34) scale(2.4)', art.drop(0, 0, 1))), L('Un toll d’aigua que fa olor de mar!', '¡Un charco que huele a mar!', 'A puddle that smells of the sea!')],
        [pic(path('M50 8Q88 26 84 62Q70 92 50 94Q30 92 16 62Q12 26 50 8Z', SCALE.green, 4) + line('M50 20V80M32 34Q50 48 68 34M28 56Q50 72 72 56', '#d9fff0', 4)), L('Una escata verda i brillant!', '¡Una escama verde y brillante!', 'A shiny green scale!')],
        [pic(box(6, 20, 88, 66, 5, white, 4) + path('M34 44L14 30L22 48L15 64ZM66 44L86 30L78 48L85 64Z', '#ff9d6b', 3.4) + oval(50, 54, 21, 20, white, 3.4) + line('M42 51h.1M58 51h.1', ink, 6) + line('M42 62Q50 68 58 62', ink, 3) + path('M12 86Q24 76 34 86', '#9fdcff', 2.6, '#6fb6de')), L('Un dibuix banyat. Té les aletes punxegudes!', 'Un dibujo mojado. ¡Tiene las aletas de punta!', 'A wet drawing. The fins are pointed!')],
        [pic(line('M14 18Q50 60 86 18', '#7a4a2a', 5) + path('M50 40Q82 44 78 72L50 90L22 72Q18 44 50 40Z', '#ffd0e0', 4) + line('M50 46V84M34 50L42 82M66 50L58 82', '#d8679b', 4)), L('Un collar amb una petxina!', '¡Un collar con una concha!', 'A necklace with a seashell!')],
        [pic(dot(50, 50, 40, '#d9f4ff80', 5, '#8fd3ee') + line('M30 40Q34 26 48 22', white, 7) + line('M50 40V56M42 48H58', '#8fd3ee', 0)), L('Una bombolla que mai no esclata!', '¡Una burbuja que nunca explota!', 'A bubble that never pops!')],
        [pic(dot(50, 52, 36, '#ff7d5c', 5) + path('M50 16Q66 34 64 52Q66 72 50 88Q34 72 36 52Q34 34 50 16Z', white, 4) + path('M18 84Q34 74 38 92M66 94Q74 76 90 84', '#6fd0ff', 3, '#1c6fa8')), L('Una pilota banyada. Algú vol jugar!', 'Una pelota mojada. ¡Alguien quiere jugar!', 'A wet ball. Someone wants to play!')],
      ] },
  ];

  // The portrait she puts together starts with two parts wrong.
  function sketch({ looks, is }) {
    const keys = shuffle(Object.keys(looks)), wrong = keys.slice(0, 2), look = { ...is };
    for (const k of wrong) look[k] = looks[k].find(v => v !== is[k]);
    return look;
  }
  const same = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
  // What is saved: { story, traces, stars }. The stories before `story` are solved. Anything strange in it starts again from what makes sense.
  function read(saved) {
    const int = (v, max) => (Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);
    const story = int(saved?.story, STORIES.length), stars = Array.isArray(saved?.stars) ? saved.stars : [];
    return { story, traces: story === STORIES.length ? 0 : int(saved?.traces, 6), stars: STORIES.slice(0, story).map((_, i) => int(stars[i], 3) || 1) };
  }
  // One part on its own, for the buttons of the portrait.
  const PART = {
    hat: v => path('M10 66Q12 18 50 18Q88 18 90 66Q50 50 10 66Z', HAT[v], 4) + path('M6 68Q50 48 94 68L91 80Q50 62 9 80Z', white, 3.6) + dot(50, 17, 9, white, 3.6),
    button: v => button(50, 52, 32, v === 'star'), sock: v => group('translate(44 14) scale(2.1)', sock(0, 0, v)),
    dust: v => glint(36, 44, 2.6, DUST[v]) + glint(70, 64, 1.9, DUST[v]) + glint(72, 24, 1.3, DUST[v]), points: v => starry(50, 52, 42, v, '#ded6ef', 5),
    mitt: v => path('M30 88V54Q14 52 14 38Q22 28 32 38Q30 12 52 12Q78 12 76 44V88Z', MITT[v], 4) + box(26, 74, 54, 15, 5, white, 4),
    scale: v => path('M50 8Q88 26 84 62Q70 92 50 94Q30 92 16 62Q12 26 50 8Z', SCALE[v], 4) + line('M50 20V80M32 34Q50 48 68 34M28 56Q50 72 72 56', white, 4),
    fin: v => (v === 'round' ? dot(24, 50, 19, '#ff9d6b', 4) + dot(76, 50, 19, '#ff9d6b', 4) : path('M36 50L6 20L18 52L8 82ZM64 50L94 20L82 52L92 82Z', '#ff9d6b', 4)) + oval(50, 52, 21, 25, white, 4) + line('M42 50h.1M58 50h.1', ink, 6),
    charm: v => line('M14 18Q50 50 86 18', '#7a4a2a', 5) + (v === 'shell' ? path('M50 40Q82 44 78 72L50 90L22 72Q18 44 50 40Z', '#ffd0e0', 4) + line('M50 46V84M34 50L42 82M66 50L58 82', '#d8679b', 4) : starry(50, 62, 28, 5, honey, 4)),
  };
  window.DFriends = { STORIES, part: (key, v) => pic(PART[key](v)), draw: (id, look) => DRAW[id](look || STORIES.find(s => s.id === id).is), sketch, same, read };
})();
