// La casa de na Xiruca: the corner of the potions on the island (docs/WORLD.md). The sixteen customers of her shop, each with the spell
// it once asked for. Its scene, the wood where that magic rains, is in potions-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const ink = '#3a3a5c', cream = '#fff4c9', gold = '#ffcb39', pink = '#ff779c';
  // ---------- Drawing: the same customers as in the shop (games/potions/cast.js), with a thicker line, to be told apart at 56 px ----------
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const p = (d, c = 'none', s = ink, w = 3.8) => `<path d="${d}" fill="${c}"${s === 'none' ? '' : ` stroke="${s}" stroke-width="${w}"`}/>`;
  const e = (x, y, r, c, ry = r, s = ink, w = 3.8) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"${s === 'none' ? '' : ` stroke="${s}" stroke-width="${w}"`}/>`;
  const r = (x, y, w, h, c, rx = 3, s = ink, b = 3.8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"${s === 'none' ? '' : ` stroke="${s}" stroke-width="${b}"`}/>`;
  const g = (v, x = 0, y = 0, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${v}</g>`;
  const at = (v, x, y, w, a = 0) => g(g(v, -50, -50), x, y, w / 100, a);
  const pair = (v) => v + `<g transform="translate(100 0) scale(-1 1)">${v}</g>`;
  const dot = (x, y, r, c, ry = r) => e(x, y, r, c, ry, 'none');
  const svg = (v, box = '0 0 100 100') => `<svg viewBox="${box}"><g stroke-linecap="round" stroke-linejoin="round">${v}</g></svg>`;
  let glad = false;                                                  // the face it has: calm as it arrives, laughing once it knows its trick
  const eye = dot(-11, 0, 4.4, ink, 6) + dot(-12.2, -2.2, 1.5, '#fff');
  const face = (x, y, k = 1) => g(dot(-17, 7, 5, pink, 2.8) + dot(17, 7, 5, pink, 2.8) + (glad ? p('M-16 0q5-9 10 0M6 0q5-9 10 0', 'none', ink, 3) + p('M-7 5H7Q0 20-7 5Z', '#f84e77', ink, 2.4) : eye + g(eye, 22) + p('M-5 6Q0 11 5 6', 'none', ink, 2.8)), x, y, k);
  const paw=(c)=>pair(e(32,88,11,c,6));
  const ear=(c)=>pair(e(23,26,17,c)+dot(23,26,10,'#ffb3af'));
  const star=p('M50 4L64 32L95 37L73 59L78 91L50 76L22 91L27 59L5 37L36 32Z',gold)+p('M26 44l14-3 9-17','none',cream,5);
  const flower=each(6,i=>g(e(0,-24,14,'#ff739e',20),50,50,1,60*i))+e(50,50,18,gold)+dot(44,45,5,cream);
  const bow=pair(p('M50 43Q-3 1 11 49Q0 99 50 57Z','#ef536c'))+e(50,50,11,gold);
  const wing=p('M93 72C72 29 6-10 8 19Q8 30 33 40C-3 30 10 61 39 61C14 79 60 100 93 72Z','#fffbed')+p('M62 64L32 46M69 72L43 68','none','#b8e4ff',5);
  const people = {
    snail: () => p('M4 86Q25 86 55 65C66 59 51 24 76 24Q101 23 95 59L90 81Q88 95 67 95H16Z','#a7eb80')+
      p('M64 30L60 12M86 29L91 12')+e(60,11,5,gold)+e(91,11,5,gold)+
      e(34,58,31,'#ff9166')+p('M48 86C2 91-1 35 33 36C64 37 61 74 37 72C17 70 26 49 37 53Q44 55 39 61','#ffd15d')+
      p('M13 46l7-7','none',cream,4)+face(79,45,.69),
    ghost: () => p('M10 80C26 57 4 11 51 9C97 9 73 58 94 76Q97 89 81 82Q74 97 60 85Q50 102 37 87Q24 96 20 83Q5 90 10 80Z','#bde8ff')+
      p('M19 62C20 24 24 15 52 15Q79 16 77 57Q45 73 19 62','#f7fcff','none')+
      pair(p('M20 55C0 49 3 70 25 72','#fff'))+face(49,42,1.21)+at(bow,50,72,26),
    wolf: () => p('M71 80Q102 85 94 50Q82 68 67 61Z','#8899cb')+paw('#596492')+
      p('M31 86L27 53L12 45L17 39L14 5L39 21Q50 16 62 21L85 4L83 38L92 46L75 56L71 85Z','#93acdf')+
      pair(p('M20 15L31 24L21 31Z','#ff99aa','none'))+
      p('M20 45Q39 38 50 52Q64 37 81 45Q69 69 50 80Q31 67 20 45','#fff2db','none')+face(50,40,1.17)+at(bow,50,72,26),
    mouse: () => p('M55 81Q101 99 94 67Q91 55 84 68','none',ink,7)+p('M55 81Q101 99 94 67Q91 55 84 68','none','#ffb2b5',3)+
      ear('#c5a5ef')+paw('#ffb2b5')+e(50,61,29,'#c5a5ef',30)+dot(50,69,20,'#fff5db')+e(50,44,31,'#ceb4f8',25)+
      face(50,40,1.02)+pair(p('M31 50L13 47M30 54L14 58','none',ink,1.6))+dot(50,44,3,'#f35282'),
    elephant: () => (pair(p('M42 40C10-28-15 58 20 69Q33 74 42 57Z','#8bb1f0')+dot(20,41,11,'#fac1dd',18)))+
      r(27,52,46,41,'#8bb1f0',10)+p('M50 81V94')+e(50,44,29,'#a2c9ff',31)+face(50,40,1.08)+
      p('M44 53C44 93 79 83 77 63L67 61Q65 74 57 53','#a2c9ff')+p('M47 61l7-2M50 67l6-3','none','#5273a1',2)+at(flower,57,15,21),
    chameleon: () => p('M67 52C119 59 89 103 66 86Q52 72 69 67Q80 66 76 76L68 74','#73dbc0',ink,4)+
      p('M12 46L9 16L25 21L31 6L46 16L61 5L68 19Q96 33 75 54L65 83H23Z','#89de64')+
      paw('#61c054')+e(45,46,39,'#9ceb75',26)+pair(dot(27,42,12,cream,13))+face(50,43,1.54)+p('M28 66L39 72L50 66L61 72','none','#128d86',4),
    fish: () => each(12,i=>g(p('M-7-28L0-44L7-28Z','#ffa146'),48,52,1,i*30))+p('M70 53Q99 13 92 52Q100 88 71 64Z','#ff8361')+
      e(45,52,37,'#ffbc47',36)+dot(45,66,29,'#fff3ba',19)+face(45,44,1.27)+pair(p('M21 57Q0 52 8 72Q23 70 26 61','#ff8361'))+
      each(3,i=>dot(32+i*12,27-i%2*4,3,'#e86b45')),
    dragon: () => pair(p('M32 63L6 41L8 75L24 69L32 80Z','#ff9973'))+paw('#249e91')+
      pair(p('M25 35L23 5L42 25Z',gold))+p('M46 23L52 7L61 22L74 17L72 36Z','#ff795f')+
      r(26,41,48,48,'#45c7a6',18)+dot(50,71,16,'#ffe899',17)+r(18,19,64,43,'#5edbc2',20)+
      face(50,38,1.21)+pair(p('M26 51l6 8 5-6Z','white',ink,2))+p('M40 68H60M41 76H59','none','#f8a453',3),
    cactus: () => p('M32 75Q5 74 6 46Q6 35 17 38Q21 40 21 51Q21 58 30 58V31C30 3 70 3 70 31V50Q79 50 79 38Q79 25 90 30Q96 32 94 44Q94 66 69 68L68 92H32Z','#51c97f')+
      p('M38 27V80M62 27V79M50 24V82','none','#36a567',3)+face(50,40,.87)+at(flower,37,15,28)+
      p('M10 41L4 36M17 64L10 67M86 50L97 48M34 61L29 54M64 73L70 68M66 31L74 27','none',ink,2)+paw('#48a577'),
    penguin: () => p('M31 81L15 95H43L50 83L59 95H85L68 78Z','#ffa938')+
      pair(p('M32 32Q8 44 6 70Q17 74 30 57','#40436e'))+e(50,49,32,'#323861',41)+
      p('M50 33C24 10 11 86 50 84C92 86 76 10 50 33Z','#fff7db','none')+face(50,42,.95)+p('M43 47L50 44L57 47L50 54Z','#ffb336',ink,1.6)+
      p('M28 58Q50 66 72 58L75 67L62 70L70 83L58 85L50 70L25 66Z','#ff5864'),
    frog: () => pair(e(26,76,21,'#58bd52',12))+e(50,61,29,'#85df5b',28)+dot(50,68,20,cream,18)+
      p('M15 35C9 10 34 2 44 20H56C66 2 91 10 85 35C105 69-5 69 15 35Z','#86e462')+
      pair(dot(28,30,11,cream,12))+face(50,31,1.82)+paw('#a4ed63'),
    yeti: () => pair(p('M20 27Q4 19 18 5Q17 18 35 13Z','#91c9ef'))+paw('#87d2e7')+
      p('M10 79L16 65L7 68Q5 44 17 37L15 26L26 27Q23 12 50 5L47 14L67 9L66 18L83 20L79 32L91 31L85 45L97 68L85 65L89 80L73 78L68 91L57 86L48 94L37 86L28 90L25 80Z','#ebfaff')+
      e(50,45,27,'#91dffa',20)+face(50,42,1.13)+pair(p('M30 54l5 8 4-6Z','white',ink,1.7))+p('M24 70l10 6 8-5 6 8 9-6 10 3','none','#b4dcf6',4),
    octopus: () => each(5,i=>g(p('M0 0Q-16 33 3 28Q10 25 4 17L13 20Q16 38-2 38Q-23 37-13 0','#ff879e'),25+14*i,55,1,24-i*12))+
      e(50,42,35,'#ff779c',33)+dot(32,23,7,'#ffbaba',4)+face(50,43,1.2)+at(star,73,18,24),
    mole: () => p('M8 80Q12 16 48 16Q89 16 91 80Q67 96 8 80Z','#745776')+dot(50,61,29,'#f9c8ac',24)+
      pair(e(24,79,17,'#ffb99b',11)+p('M16 79l-2 8M23 78l-1 11M30 79v10','none','#8d544b',2))+
      pair(e(32,40,16,'#b4def3',16,ink,4)+p('M21 38l7-7','none','white',3))+face(50,40,1.5)+e(50,47,7,pink,4),
    bunny: () => pair(e(34,26,10,'#fff1f7',23)+dot(34,26,5,'#ffacae',17))+paw('#fff1f7')+
      e(50,71,24,'#ffe7ed',22)+e(50,53,32,'#fff6f1',24)+face(50,50,1.15)+at(bow,50,78,25),
    duck: () => p('M22 51Q-1 39 11 68Q20 94 53 89Q88 90 87 58Z',gold)+
      e(54,39,30,'#ffdf57',28)+face(54,35,1.1)+p('M41 42Q54 37 68 43Q58 55 41 47Z','#ff882b',ink,2)+
      p('M50 65Q30 62 26 73Q38 86 56 74','#ffb934')+p('M35 17Q48 3 73 12L77 22L49 18L25 22Z','#ff6b5c'),
  };

  // ---------- The sixteen spells: what falls from the cloud. The id is the one the game keeps (games/potions/orders.js) ----------
  const drop = p('M50 6Q88 52 78 72Q68 94 50 94T22 72Q12 52 50 6Z', '#5fb4ff', ink, 6) + p('M36 60Q34 76 48 80', 'none', '#fff', 7);
  const balloon = (x, y, w, c) => p(`M${x} ${y + w * 1.2}Q${x + 6} ${y + w * 2} 50 98`, 'none', ink, 3) + e(x, y, w, c, w * 1.2) + p(`M${x - w * .45} ${y - w * .1}Q${x - w * .4} ${y - w * .65} ${x} ${y - w * .75}`, 'none', '#fff', 4);
  const ICON = {
    dash: wing, light: dot(50, 50, 46, '#fff3a6') + star,
    sing: p('M34 78V20L84 10V68', 'none', ink, 15) + p('M34 78V20L84 10V68', 'none', '#5f9dff', 7) + e(24, 80, 15, '#5f9dff', 12) + e(74, 70, 15, '#5f9dff', 12),
    grow: r(36, 48, 28, 44, cream, 10) + p('M4 56Q8 8 50 8T96 56Q50 70 4 56Z', '#ff5f6d') + dot(30, 36, 8, '#fff') + dot(58, 26, 9, '#fff') + dot(76, 46, 6, '#fff'),
    float: balloon(24, 34, 18, '#ff88c4') + balloon(76, 34, 18, '#ffcb39') + balloon(50, 24, 20, '#73bdff'),
    rainbow: ['#ff5f6d', '#ffb33d', '#6ede79', '#5f9dff'].map((c, i) => p(`M${8 + i * 10} 82a${42 - i * 10} ${50 - i * 10} 0 0 1 ${84 - i * 20} 0`, 'none', c, 11)).join('') + p('M3 82a47 56 0 0 1 94 0M43 82a7 14 0 0 1 14 0', 'none', ink, 3.4),
    bubbles: e(50, 50, 42, '#c9f3ffb0') + p('M24 44Q28 24 48 20', 'none', '#fff', 8) + dot(70, 70, 6, '#fff'),
    tiny: p('M18 94V34Q18 6 50 6T82 34V94Z', '#c9743c', ink, 5) + p('M32 94V40Q32 20 50 20T68 40V94', 'none', '#8f4a24', 4) + dot(62, 58, 6, gold),
    bloom: flower, twins: each(2, (i) => g(e(0, 0, 21, '#ff5f6d', 22) + p('M-9-8Q-7-14 0-14', 'none', '#fff', 5), 28 + i * 44, 70)) + p('M28 50Q34 22 56 8Q66 26 72 50', 'none', '#4fae68', 6) + p('M56 8Q80 0 92 16Q72 26 56 8Z', '#7bd13f'),
    bounce: p('M24 92H76M26 78L74 66M26 60L74 48M26 42L74 30M24 16H76', 'none', ink, 15) + p('M24 92H76M26 78L74 66M26 60L74 48M26 42L74 30M24 16H76', 'none', '#7bd13f', 7),
    snow: each(3, (i) => g(p('M-42 0H42M-30-12L-18 0L-30 12M30-12L18 0L30 12', 'none', ink, 15), 50, 50, 1, i * 60)) + each(3, (i) => g(p('M-42 0H42M-30-12L-18 0L-30 12M30-12L18 0L30 12', 'none', '#d9f6ff', 7), 50, 50, 1, i * 60)),
    spin: p('M50 4V24', 'none', ink, 9) + p('M10 40Q50 12 90 40Q80 74 50 96Q20 74 10 40Z', '#23c2b0') + p('M12 44Q50 62 88 44L80 60Q50 76 20 60Z', '#ffe27a', 'none') + p('M10 40Q50 60 90 40', 'none', ink, 3),
    moon: p('M50 2Q80 26 72 70H28Q20 26 50 2Z', '#f4f2ff') + p('M50 2Q66 14 71 32H29Q34 14 50 2Z', '#ff5f6d') + e(50, 46, 11, '#8fd8ff') + p('M28 56L10 78L30 74M72 56L90 78L70 74', '#6a6bf0') + p('M38 72Q40 90 50 98Q60 90 62 72Z', '#ffb33d'),
    hide: p('M24 70L28 12H72L76 70Z', '#4a4163') + p('M26 54H75L76 70H24Z', '#ff5f8a', 'none') + e(50, 74, 46, '#4a4163', 13),
    rain: drop,
  };
  const COLOR = { dash: '#fb7858', light: '#ffd83d', sing: '#5f9dff', grow: '#4fce74', float: '#ff88c4', rainbow: '#9e6bff', bubbles: '#2fc6f0', tiny: '#ff9d3c', bloom: '#ff5fa8', twins: '#a27bff', bounce: '#7bd13f', snow: '#8fdcff', spin: '#23c2b0', moon: '#6a6bf0', hide: '#b18cff', rain: '#3f8df5' };

  // What each one has from its potion, from two stars on: [behind it, in front of it]
  const put = (id, x, y, w, a = 0) => at(ICON[id], x, y, w, a);
  const HAS = {
    snail: () => [at(wing, 6, 30, 46, 8) + g(at(wing, 0, 0, 46, 8), 62, 24, 1).replace('scale(1)', 'scale(-1 1)'), ''],
    ghost: () => [dot(50, 50, 58, '#fff0a0') + each(8, (i) => g(p('M0-52V-64', 'none', '#ffc928', 6), 50, 50, 1, 22 + i * 45)), put('light', 86, 74, 34)],
    wolf: () => [put('sing', 98, 22, 34, 10), p('M82 92L72 68', 'none', ink, 9) + p('M82 92L72 68', 'none', '#cfd8ff', 3.6) + e(69, 61, 9, '#5b5b86')],
    mouse: () => ['', p('M50 76L98 62V92L52 96Z', '#ffd34f') + dot(68, 84, 5, '#e79f2a') + dot(86, 76, 6, '#e79f2a') + dot(84, 90, 3.4, '#e79f2a') + paw('#ffb2b5')],
    elephant: () => [balloon(6, 4, 14, '#ffcb39').replace('50 98', '26 72') + balloon(96, 2, 14, '#7bd13f').replace('50 98', '76 72'), ''],
    chameleon: () => ['', ['#ff5f6d', '#ffb33d', '#fff07a', '#5f9dff', '#9e6bff'].map((c, i) => p(`M${70 + i * 4.6} ${22 + i * 3}Q${84 + i * 3} ${38 + i * 2} ${76 + i * 2} ${50 + i * 5}`, 'none', c, 5)).join('')],
    fish: () => [put('bubbles', 98, 14, 26) + put('bubbles', 4, 12, 18), put('bubbles', 86, 88, 30)],
    dragon: () => ['', r(70, 70, 28, 22, '#ffb0cf', 4) + p('M70 78Q77 86 84 78T98 78', 'none', '#fff', 4) + r(81, 56, 6, 14, '#fff', 2, ink, 3) + p('M84 40Q92 50 84 56Q76 50 84 40Z', gold, ink, 3)],
    cactus: () => ['', put('bloom', 72, 20, 28) + put('bloom', 88, 62, 24) + put('bloom', 14, 66, 24)],
    penguin: () => [g(people.penguin(), 58, 26, .72), ''],
    frog: () => [each(2, (i) => put('bounce', 26 + i * 48, 100, 26)), ''],
    yeti: () => [put('snow', 100, 14, 34) + put('snow', -2, 24, 26), p('M22 62Q50 78 80 62L82 72Q50 88 20 72Z', '#ff5f6d') + p('M66 74L72 92L84 88L78 70Z', '#ff5f6d')],
    octopus: () => ['', put('spin', 94, 74, 36, 14) + p('M20 36Q4 44 8 62M80 36Q92 40 94 52', 'none', '#ffcb39', 5)],
    mole: () => [put('moon', 100, 18, 40, 24), e(50, 48, 43, '#d8f3ff66', 41) + p('M20 34Q28 18 44 14', 'none', '#fff', 5)],
    bunny: () => ['', put('hide', 88, 80, 38, 10) + put('light', 88, 54, 14)],
    duck: () => [p('M88 96V42', 'none', ink, 6) + p('M56 44Q60 14 88 14T120 44Q112 38 104 44Q96 38 88 44Q80 38 72 44Q64 38 56 44Z', '#ff88c4'), put('rain', 6, 20, 18) + put('rain', 22, 4, 14)],
  };
  const draw = (id) => (level) => {
    glad = level >= 2;
    const [back, front] = glad ? HAS[id]() : ['', ''];
    return svg(back + people[id]() + front);
  };

  // ---------- Their tricks: the magic of each one, on itself ----------
  const N = (...a) => W.note(...a), bits = (...a) => W.bits(...a);
  const to = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${a}deg) scale(${sx}, ${sy})` }), rest = to(0, 0);
  const run = (el, frames, ms, origin = '50% 95%') => {
    if (M.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = origin;
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((ok) => { a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 300); });
  };
  const tune = (list, gap, type, vol, dur = .2) => list.forEach((f, i) => f && N(f, i * gap, dur, type, vol));
  const see = (x) => ({ opacity: x });
  const TRICK = {
    dash(el) { N(200, 0, .5, 'sawtooth', .05, 900); N(900, .5, .5, 'sine', .1, 300); bits(el, ['💨', '✨'], 7); return run(el, [rest, to(-12, 0, -8, 1.1, .9), to(90, -40, 18), { ...to(90, -40, 18, -1, 1), offset: .45 }, { ...to(-90, -60, -16, -1, 1), offset: .7 }, to(-90, -60, -16), rest], 1300); },
    light(el) { tune([784, 988, 1319, 1568], .1, 'sine', .1, .5); bits(el, ['💡', '⭐', '✨'], 9); return run(el, [rest, { ...rest, filter: 'brightness(1)' }, { ...to(0, -12, 0, 1.25), filter: 'brightness(1.6) drop-shadow(0 0 16px #ffd83d)' }, { ...to(0, -12, 6, 1.2), filter: 'brightness(1.3) drop-shadow(0 0 22px #ffd83d)' }, rest], 1300); },
    sing(el) { tune([523, 659, 784, 1047, 784, 1047], .17, 'triangle', .15, .24); bits(el, ['🎵', '🎶'], 7, { up: true, y: 0, each: 130 }); return run(el, [rest, to(0, 0, -12, 1, 1.08), to(0, -8, 12, 1, 1.02), to(0, 0, -12, 1, 1.08), to(0, -8, 12, 1, 1.02), to(0, -14, 0, 1.1), rest], 1400); },
    grow(el) { [0, .18, .36].forEach((t, i) => N(120 + i * 70, t, .2, 'sine', .28, 200 + i * 110)); N(70, .9, .4, 'sine', .35, 45); bits(el, ['🧀', '💪'], 6); return run(el, [rest, to(0, 0, 0, 1.3), to(0, 0, 0, 1.2), to(0, 0, 0, 1.7), to(0, 0, 0, 1.55), to(0, 0, 0, 2.1), to(0, 0, 3, 2.1), rest], 1700); },
    float(el) { N(300, 0, 1.1, 'sine', .13, 800); N(800, 1.2, .5, 'sine', .1, 300); bits(el, ['🎈'], 5, { up: true, y: 0 }); return run(el, [rest, to(0, -40, -8), to(12, -80, 8), to(-6, -90, -6), rest], 1900); },
    rainbow(el) { tune([523, 587, 659, 698, 784, 880, 988, 1047], .11, 'triangle', .11); bits(el, ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪'], 9); return run(el, Array.from({ length: 9 }, (_, i) => ({ transform: `scale(${1 + (i % 2) * .12})`, filter: `hue-rotate(${i * 45}deg) saturate(1.5)` })), 1300); },
    bubbles(el) { each(6, (i) => N(500 + i * 130, i * .13, .12, 'sine', .12, 1000 + i * 150)); bits(el, ['🫧'], 12, { up: true, y: .2 }); return run(el, [rest, to(0, 0, 0, .9, 1.15), to(0, -14, 0, 1.12, .92), to(0, 0, 0, .9, 1.15), to(0, -20, 6, 1.1), rest], 1200); },
    tiny(el) { N(900, 0, .4, 'sine', .14, 1900); N(380, .95, .3, 'sawtooth', .07, 1200); bits(el, ['🔥', '🕯️', '🎂'], 6); return run(el, [rest, to(0, 0, 0, .3), to(-60, 0, 0, .3), to(-60, -20, 0, .3), to(60, 0, 0, .3), to(60, -20, 0, .3), to(0, 0, 0, .3), to(0, -10, 0, 1.2), rest], 1500); },
    bloom(el) { tune([659, 784, 988, 1175], .13, 'sine', .11, .4); bits(el, ['🌸', '🌼', '🌺'], 12, { fall: 40 }); return run(el, [rest, to(0, 4, 0, 1.1, .85), to(0, -10, 0, 1.15, 1.2), to(0, -6, 10, 1.15), to(0, -6, -10, 1.15), rest], 1300); },
    twins(el) {
      tune([587, 587, 784, 784, 988, 988], .13, 'triangle', .13);
      const two = !M.calm && el.cloneNode(true);
      if (two && el.parentElement) { Object.assign(two.style, { position: 'absolute', left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, pointerEvents: 'none' }); el.after(two); two.animate([rest, to(55, -20, 10), to(55, 0), to(55, -26, -10), to(55, 0), rest], { duration: 1500 }).onfinish = () => two.remove(); setTimeout(() => two.remove(), 1800); }
      return run(el, [rest, to(-55, 0), to(-55, -26, 10), to(-55, 0), to(-55, -20, -10), rest], 1500);
    },
    bounce(el) { [0, .36, .72].forEach((t, i) => { N(180, t, .26, 'sine', .22, 520 + i * 160); }); return run(el, [rest, to(0, 6, 0, 1.3, .6), to(0, -60, 0, .85, 1.2), to(0, 6, 0, 1.3, .6), to(0, -90, 180, .9, 1.1), to(0, 6, 360, 1.3, .6), to(0, -30, 360), to(0, 0, 360)], 1500, '50% 60%'); },
    snow(el) { [0, .12, .24, .36].forEach((t, i) => N(1800 - i * 220, t, .3, 'sine', .07)); bits(el, ['❄️', '⛄'], 11, { fall: 80, y: 0 }); return run(el, [rest, ...Array.from({ length: 9 }, (_, i) => to(i % 2 ? 5 : -5, 0, i % 2 ? 3 : -3)), to(0, -14, 0, 1.12), rest], 1200); },
    spin(el) { N(300, 0, 1.1, 'triangle', .12, 1300); bits(el, ['💫', '🎀'], 7); return run(el, [rest, ...Array.from({ length: 8 }, (_, i) => to(i < 4 ? i * 5 : 40 - i * 5, -10, 0, i % 2 ? 1 : -1, 1)), rest], 1300); },
    moon(el) { N(110, 0, .6, 'sawtooth', .08, 700); tune([1319, 1568, 2093], .16, 'sine', .08); bits(el, ['🚀', '⭐', '🧀'], 8); return run(el, [rest, to(0, 6, 0, 1.14, .8), to(0, -120, 0, .8, 1.1), to(40, -140, 120, .8), to(0, -110, 300, .8), to(0, 0, 360, 1.1, .85), to(0, 0, 360)], 1700, '50% 50%'); },
    hide(el) { N(1200, 0, .3, 'sine', .1, 200); N(200, .8, .35, 'sine', .13, 1300); bits(el, ['🎩', '💨', '✨'], 8); return run(el, [rest, { ...to(0, 0, 0, 1.2, .8), ...see(1) }, { ...to(0, 0, 0, .3), ...see(0), offset: .25 }, { ...to(50, 0, 0, .3), ...see(0), offset: .6 }, { ...to(50, -20, 0, 1.2), ...see(1), offset: .75 }, rest], 1500); },
    rain(el) { [0, .1, .2, .3, .4, .5].forEach((t, i) => N(600 + i * 110, t, .1, 'sine', .11, 900 + i * 130)); bits(el, ['💧', '☔'], 11, { up: true, y: .6 }); return run(el, [rest, to(0, 4, 0, 1.1, .84), to(0, -34, -6), to(0, -28, 6), to(0, -36, -6), rest], 1500); },
  };

  // In the order they arrive: the order of the shop's customers. Never rename an id: it is what is saved
  const prizes = [
    ['snail', 'dash', L('El caragol corredor', 'El caracol corredor', 'The racing snail'), ['walks', 'runs']],
    ['ghost', 'light', L('El fantasma lluminós', 'El fantasma luminoso', 'The glowing ghost'), ['flies', 'glows']],
    ['wolf', 'sing', L('El llop cantant', 'El lobo cantante', 'The singing wolf'), ['walks', 'sings']],
    ['mouse', 'grow', L('El ratolí gegant', 'El ratón gigante', 'The giant mouse'), ['walks', 'strong']],
    ['elephant', 'float', L("L'elefant volador", 'El elefante volador', 'The flying elephant'), ['flies', 'strong']],
    ['chameleon', 'rainbow', L('El camaleó de colors', 'El camaleón de colores', 'The colourful chameleon'), ['walks', 'plays']],
    ['fish', 'bubbles', L('El peix de les bombolles', 'El pez de las burbujas', 'The bubble fish'), ['swims', 'plays']],
    ['dragon', 'tiny', L('El drac petitó', 'El dragón chiquitín', 'The tiny dragon'), ['flies', 'plays']],
    ['cactus', 'bloom', L('El cactus florit', 'El cactus florido', 'The blooming cactus'), ['walks', 'sleeps']],
    ['penguin', 'twins', L('Els pingüins bessons', 'Los pingüinos mellizos', 'The twin penguins'), ['walks', 'dances']],
    ['frog', 'bounce', L('La granota botadora', 'La rana saltarina', 'The bouncing frog'), ['walks', 'plays']],
    ['yeti', 'snow', L('El ieti de la neu', 'El yeti de la nieve', 'The snow yeti'), ['walks', 'strong']],
    ['octopus', 'spin', L('El pop ballarí', 'El pulpo bailarín', 'The dancing octopus'), ['swims', 'dances']],
    ['mole', 'moon', L('El talp astronauta', 'El topo astronauta', 'The astronaut mole'), ['walks', 'rolls']],
    ['bunny', 'hide', L('El conill invisible', 'El conejo invisible', 'The invisible bunny'), ['walks', 'runs']],
    ['duck', 'rain', L("L'ànec de la pluja", 'El pato de la lluvia', 'The rain duck'), ['swims', 'sings']],
  ].map(([id, spell, name, traits]) => ({ id, spell, name, traits, trick: TRICK[spell], draw: draw(id) }));

  // ---------- The house on the land: a crooked hut, a lit one with its smoke, a floor more with the cauldron on the balcony, a tower like a witch's hat.
  // The smoke has the colour of the last cloud she made in the wood ----------
  const smoke = (x, y, k, c) => g(p('M0 0Q-9-8-2-15Q-13-20-7-30Q-14-43 1-45Q15-46 13-33Q22-25 11-17Q17-6 5-1Z', c, ink, 3) + p('M-1-37Q3-41 7-38', 'none', '#fff', 3), x, y, k);
  const flask = (x, y, k, c) => g(p('M-3-14V-8Q-9-4-8 1Q-7 5 0 5T8 1Q9-4 3-8V-14Z', '#e4fbff', ink, 2.4) + p('M-7-1Q0-4 7-1Q7 4 0 4T-7-1Z', c, 'none') + r(-4, -17, 8, 4, '#c98250', 1, ink, 2), x, y, k);
  function landmark({ have, total, gold: g3 }) {
    const all = have >= total, tall = have >= 12, big = have >= 6, wall = '#f3d9b1', wood = '#a8683c', hat = '#7a4bb0', dark = '#5f3791', w = 3;
    const [c1, c2] = (W.get && W.get('potions', 'smoke', null)) || ['dash', 'float'], a = COLOR[c1] || COLOR.dash, b = COLOR[c2] || a;
    const ground = e(85, 137, 78, '#7fae5a', 8, 'none');
    const win = (x, y, q, on) => e(x, y, q, on ? '#ffe27a' : '#6a7fa8', q, ink, w) + p(`M${x - q} ${y}H${x + q}M${x} ${y - q}V${y + q}`, 'none', ink, 2);
    const door = (x, y, k = 1) => g(p('M-13 0V-20Q-13-33 0-33T13-20V0Z', wood, ink, w) + p('M-4 0V-31M5 0V-31', 'none', '#7d4a28', 2) + dot(8, -15, 2, gold), x, y, k);
    const pot = (x, y, k, c) => g(p('M-15-16H15Q20 2 0 2T-15-16Z', '#4b456d', ink, w) + e(0, -17, 17, c, 5, ink, w) + dot(-6, -23, 3, c) + dot(5, -27, 4, c), x, y, k);
    const pipe = (x, y, h, q = 14) => r(x - q / 2, y - h, q, h, '#b98a78', 2, ink, w) + r(x - q / 2 - 3, y - h - 5, q + 6, 7, '#93655a', 2, ink, w);
    const out = (s) => svg(ground + s, '0 0 170 146');
    if (!big) return out(pipe(110, 74, 24) + p('M50 136L46 82H122L118 136Z', wall, ink, w) + p('M34 88Q60 70 70 44Q76 28 96 32Q88 40 96 54Q110 78 136 86Q84 98 34 88Z', hat, ink, w) + door(84, 136) + win(107, 108, 7, 0) + p('M52 100L64 98M54 124L62 126', 'none', '#cda878', 3) + pot(28, 136, .8, '#8fd3ff'));
    if (!tall) return out(smoke(114, 38, .74, a) + pipe(114, 72, 32) + p('M40 136L36 78H128L124 136Z', wall, ink, w) + p('M22 86Q52 66 64 36Q72 14 98 18Q88 28 96 46Q112 74 148 84Q84 98 22 86Z', hat, ink, w) + p('M52 62Q80 72 108 62L112 70Q80 82 46 71Z', '#ffcb39', ink, 2.4) + door(74, 136, 1.1) + win(108, 108, 11, 1)
      + r(10, 118, 30, 5, wood, 1, ink, 2.4) + p('M14 123V136M36 123V136', 'none', ink, 3) + flask(17, 112, .9, a) + flask(32, 112, .9, b) + pot(146, 136, .95, a));
    if (!all) return out(smoke(120, 32, .64, a) + pipe(120, 62, 28) + r(38, 88, 88, 48, wall, 2, ink, w) + p('M46 90L42 52H122L118 90Z', '#ffe6c4', ink, w) + p('M26 60Q56 44 66 18Q72 0 98 4Q88 12 96 26Q110 50 142 58Q84 72 26 60Z', hat, ink, w) + p('M56 40Q80 50 106 40L110 48Q80 58 50 49Z', '#ffcb39', ink, 2.4)
      + win(64, 76, 8, 1) + win(92, 76, 8, 1) + door(64, 136, 1.1) + win(100, 114, 11, 1) + r(116, 88, 46, 6, wood, 1, ink, w) + p('M122 94V136M156 94V136', 'none', wood, 5) + pot(140, 88, .95, a) + p('M118 88V72M162 88V72M118 74H124M156 74H162', 'none', ink, 3) + flask(16, 131, 1, b) + flask(28, 131, .8, a));
    return out(smoke(34, 36, .68, b) + pipe(34, 64, 24, 12) + smoke(136, 34, .68, a) + pipe(136, 62, 24, 12) + p('M18 66H54L50 136H22Z', '#ffe6c4', ink, w) + p('M12 70L36 40L60 70Z', dark, ink, w) + p('M118 64H154L150 136H122Z', '#ffe6c4', ink, w) + p('M112 68L136 38L160 68Z', dark, ink, w)
      + p('M48 136L54 58H116L122 136Z', wall, ink, w) + p('M30 66Q60 52 70 20Q74 -2 104 2Q92 9 100 26Q112 54 140 64Q84 80 30 66Z', g3 ? '#8f56cf' : hat, ink, w) + p('M60 44Q84 54 109 44L113 53Q84 64 54 54Z', '#ffcb39', ink, 2.4) + r(78, 46, 13, 12, 'none', 2, '#a87900', 3)
      + win(73, 84, 8, 1) + win(98, 84, 8, 1) + win(36, 88, 7, 1) + win(136, 86, 7, 1) + door(85, 136, 1.15) + pot(136, 136, .9, a) + flask(28, 130, 1, b) + flask(44, 130, .9, a)
      + (g3 ? at(star, 104, 10, 15) : ''));
  }

  W.add({
    id: 'potions', name: L('La casa de na Xiruca', 'La casa de Xiruca', "Xiruca's House"), landmark, prizes, mount: 'scene',
    own: { ink, cream, gold, pink, each, p, e, r, g, at, pair, dot, svg, ICON, COLOR, HAS, flask, wing, star, flower }, ground: ['#6fb35c', '#24503f'], orb: false,
    spots: { up: [[25, 75], [54, 87], [88, 72.5]], side: [[55.5, 99.5], [66.5, 98], [54.5, 57]] }, lamps: [],
  });
})();
