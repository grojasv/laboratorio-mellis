// El nostre teatre: the puppets' corner on the island (docs/WORLD.md). The prizes are the company of a string puppet theatre: each
// one has a job in the show. The theatre itself, where she directs them all, is in puppets-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });

  // ---------- The company. Each one as it is when it comes; with its tool in the air, hard at work, from two stars ----------
  const ink = '#3a3a5c', pink = '#ff7899', mint = '#50dbc5', sun = '#ffcc51', blue = '#73bdff', violet = '#aa8bff', cream = '#fff3d4', orange = '#ff9f45', green = '#7fd66f', red = '#ff5f6d', wood = '#d98f4e', teal = '#268e98', night = '#5b4b9a';
  const svg = (body) => `<svg viewBox="0 0 100 100"><g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const c = (x, y, r, fill, stroke = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const r = (x, y, w, h, rx, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
  const line = (d, color, w = 4) => p(d, 'none', `stroke="${color}" stroke-width="${w}"`);
  const feet = (a, b, fill = orange, y = 94) => e(a, y, 9, 5, fill) + e(b, y, 9, 5, fill);
  const eyes = (x, y, gap, k = 1) => [x - gap, x + gap].map((q) => c(q, y, 4.4 * k, ink, 'none') + c(q + 1.4 * k, y - 1.5 * k, 1.6 * k, '#fff', 'none')).join('');
  const face = (x, y, on, gap = 10, k = 1) => eyes(x, y, gap, k)
    + [x - gap * 1.65, x + gap * 1.65].map((q) => c(q, y + 6 * k, 2.8 * k, '#ff90a3', 'none')).join('')
    + (on ? p(`M${x - 6 * k} ${y + 5 * k}H${x + 6 * k}Q${x + 5 * k} ${y + 14 * k} ${x} ${y + 14 * k}Q${x - 5 * k} ${y + 14 * k} ${x - 6 * k} ${y + 5 * k}Z`, '#b8405e', 'stroke-width="3"') : p(`M${x - 4 * k} ${y + 6 * k}Q${x} ${y + 10 * k} ${x + 4 * k} ${y + 6 * k}`, 'none', 'stroke-width="3"'));
  const star = (x, y, q, fill = sun) => p(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? q * .48 : q; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`; }).join('') + 'Z', fill, 'stroke-width="2.6"');
  const ring = (x, y, q, n, a0, a1, fn) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return fn(x + Math.cos(a) * q, y + Math.sin(a) * q, a, i); }).join('');

  const DRAW = {
    light: (on, gold) => p('M40 44Q2 14 8 46Q12 62 40 56ZM60 44Q98 14 92 46Q88 62 60 56Z', '#d5f3ff') + (on ? line('M20 74L4 68M18 86L1 90M80 74L96 68M82 86L99 90', sun, 5) : '')
      + p('M30 62Q26 96 50 97Q74 96 70 62Z', on ? '#ffe45c' : '#ffd98a') + p('M30 74Q50 82 70 74M34 87Q50 93 66 87', 'none', 'stroke-width="3"') + line('M40 24Q34 12 26 12M60 24Q66 12 74 12', ink) + c(25, 12, 4, sun) + c(75, 12, 4, sun)
      + c(50, 43, 23, violet) + face(50, 41, on, 9) + (gold ? star(15, 26, 8) + star(85, 26, 8) : ''),
    drum: (on, gold) => c(22, 23, 17, '#a9a4c8') + c(78, 23, 17, '#a9a4c8') + c(22, 23, 8.5, pink, 'none') + c(78, 23, 8.5, pink, 'none') + p('M26 60Q22 22 50 20Q78 22 74 60Z', '#c9c5e3') + face(50, 36, on, 10) + c(50, 41, 3.4, ink, 'none')
      + (on ? p('M30 60L8 44M70 60L92 44', 'none', 'stroke-width="5"') + c(7, 43, 5, cream) + c(93, 43, 5, cream) : '') + p('M16 63V88Q50 106 84 88V63Z', red) + p('M17 82L31 68L42 90L54 70L66 90L74 68L83 82', 'none', `stroke="${cream}" stroke-width="3.4"`) + e(50, 63, 34, 9, cream)
      + (on ? '' : p('M34 63L58 57M66 64L42 58', 'none', 'stroke-width="4"')) + (gold ? star(50, 83, 9) : ''),
    rain: (on, gold) => (on ? line('M14 72L10 84M30 80L26 94M70 80L66 94M88 72L84 84', '#3f9be8', 5) : '') + p('M36 74V94M64 74V94', 'none', 'stroke-width="8"')
      + p('M20 76Q0 74 4 56Q-2 38 18 34Q20 14 42 20Q58 6 72 22Q94 20 92 42Q106 56 92 68Q84 80 66 76Q52 84 40 76Q30 82 20 76Z', '#eef7ff') + line('M20 48Q28 42 34 48M72 62Q80 56 86 62', '#a9cdea', 3.4)
      + p('M28 44Q16 44 14 54Q24 58 32 52ZM72 44Q84 44 86 54Q76 58 68 52Z', '#8d86b8') + e(50, 53, 20, 19, '#b9b2dd') + face(50, 49, on, 9, .95) + (gold ? line('M22 30Q50 -8 78 30', pink, 3.6) + line('M28 32Q50 0 72 32', sun, 3.6) : ''),
    trap: (on, gold) => p('M4 74L20 58H80L96 74Z', '#4a3a6e') + (on ? p('M80 58L98 26L104 40L96 74Z', wood) : '') + p('M24 72V46Q24 16 50 16Q76 16 76 46V72Z', '#7d6a9c') + p('M30 30Q50 6 70 30Z', sun) + p('M26 31H74', 'none', 'stroke-width="6"') + c(50, 22, 5, '#fff')
      + c(38, 42, 7.5, cream) + c(62, 42, 7.5, cream) + c(39, 43, 3, ink, 'none') + c(61, 43, 3, ink, 'none') + p('M45 42H55', 'none', 'stroke-width="3"') + e(50, 53, 7, 5, pink) + (on ? p('M43 60H57Q56 69 50 69Q44 69 43 60Z', '#b8405e', 'stroke-width="3"') : p('M45 62Q50 66 55 62', 'none', 'stroke-width="3"'))
      + p('M4 74H96V95H4Z', wood) + p('M34 76V94M66 76V94', 'none', 'stroke-width="3"') + p('M16 70Q12 82 20 84Q32 85 33 72ZM84 70Q88 82 80 84Q68 85 67 72Z', '#ffb7c8') + (gold ? star(50, 85, 8) : ''),
    painter: (on, gold) => { const tail = 'M62 78Q88 84 95 66Q100 46 84 42Q70 40 69 53Q70 64 80 62Q86 60 84 54'; return p(tail, 'none', 'stroke-width="12"') + line(tail, on ? orange : green, 5.4)
      + p('M26 82L20 95H30M56 82L62 95H52', 'none', 'stroke-width="6"') + p('M8 50Q4 30 20 24L26 6L44 14Q58 20 64 40L72 66Q70 88 42 86Q10 84 8 50Z', green) + p('M27 7Q34 20 48 17', 'none', 'stroke-width="3"') + (on ? c(56, 52, 6, pink, 'none') + c(62, 68, 5, sun, 'none') + c(48, 73, 6, blue, 'none') : line('M52 40Q62 50 62 64', '#4fae48', 4))
      + c(18, 38, 10, cream) + c(41, 36, 10, cream) + c(16, 39, 4, ink, 'none') + c(40, 37, 4, ink, 'none') + (on ? p('M12 54H42Q40 67 27 67Q14 67 12 54Z', '#b8405e', 'stroke-width="3"') : p('M12 55Q26 66 44 55', 'none', 'stroke-width="3.4"'))
      + (on ? p('M12 78L-2 38', 'none', 'stroke-width="5"') + p('M-8 38Q-8 22 -4 16Q6 24 4 36Z', pink) : p('M10 78Q-4 70 -4 84Q-2 98 14 96Q30 94 26 82Z', wood) + c(4, 84, 3, pink, 'none') + c(13, 89, 3, sun, 'none')) + (gold ? star(88, 88, 9) : ''); },
    wind: (on, gold) => ring(50, 66, on ? 48 : 34, on ? 9 : 5, on ? -186 : -140, on ? 6 : -40, (x, y, a, i) => p(`M50 70L${x.toFixed(1)} ${y.toFixed(1)}`, 'none', 'stroke-width="17"') + line(`M50 70L${x.toFixed(1)} ${y.toFixed(1)}`, [mint, blue][i % 2], 10) + c(x, y, 6.5, sun) + c(x, y, 2.6, night, 'none'))
      + p('M34 94Q30 66 40 56Q36 24 50 24Q64 24 60 56Q70 66 66 94Z', '#3e7fd6') + line('M46 20L42 11M50 19V9M54 20L58 11', ink, 3.4) + eyes(50, 40, 6, .9) + p('M44 47L50 57L56 47Z', orange, 'stroke-width="3"') + p('M42 74Q50 80 58 74', 'none', 'stroke-width="3"') + feet(42, 58)
      + (gold ? star(50, 84, 8) : ''),
    tailor: (on, gold) => p('M8 88L2 72L12 68L2 54L15 52L8 36L22 38L20 20L34 27L38 10L49 22L60 9L65 25L80 18L79 35L94 34L88 50L99 56L89 66L97 78L88 88Z', '#8b5e4a') + (on ? [[8, 36, pink], [38, 10, mint], [60, 9, sun], [94, 34, blue], [20, 20, violet], [80, 18, red]].map(([x, y, f]) => c(x, y, 5, f)).join('') : '')
      + p('M24 90Q18 44 50 44Q82 44 76 90Z', '#ffe0b8') + face(50, 62, on, 12) + e(50, 68, 4, 3, ink, 'stroke="none"') + line('M30 82Q50 94 70 82', sun, 7) + p('M38 86V89M50 88V91M62 86V89', 'none', 'stroke-width="2.4"') + feet(36, 64, '#8b5e4a')
      + (on ? r(82, 74, 18, 21, 4, red) + p('M82 80H100M82 88H100', 'none', 'stroke-width="2.4"') : '') + (gold ? star(12, 86, 9) : ''),
    music: (on, gold) => { const n = on ? 6 : 4, w = on ? 11.5 : 12, x0 = on ? 3 : 14; return Array.from({ length: n }, (_, i) => p(`M${x0 + i * w} ${on && i % 2 ? 52 : 58}h${w}V${on && i % 2 ? 90 : 88}h${-w}z`, i % 2 ? red : cream) + e(x0 + i * w + w / 2, 94, 5, 4, violet)).join('')
      + r(x0 - 4, 50, 12, 46, 5, teal) + r(x0 + n * w - 2, 48, 20, 48, 6, teal) + [58, 67, 76, 85].map((y) => r(x0 + n * w + 5, y, 11, 5, 1, '#fff', 'stroke-width="2"')).join('') + line(`M${x0 + n * w - 4} 14L${x0 + n * w - 11} 3M${x0 + n * w + 12} 13L${x0 + n * w + 18} 3`, ink) + c(x0 + n * w - 12, 4, 4, pink) + c(x0 + n * w + 19, 4, 4, pink)
      + c(x0 + n * w + 4, 32, 21, green) + face(x0 + n * w + 4, 30, on, 8, .95) + (on ? line('M14 40V20L30 15V34', night, 4) + e(10, 41, 5, 4, night, 'stroke="none"') + e(26, 35, 5, 4, night, 'stroke="none"') : '') + (gold ? star(46, 36, 8) : ''); },
    thunder: (on, gold) => p('M30 80L18 94M42 86L38 97M70 80L82 94M58 86L62 97', 'none', 'stroke-width="5"') + p(on ? 'M20 62Q8 56 12 42M80 62Q92 56 88 42' : 'M20 62Q4 58 10 44M80 62Q96 58 90 44', 'none', 'stroke-width="8"') + line(on ? 'M20 62Q8 56 12 42M80 62Q92 56 88 42' : 'M20 62Q4 58 10 44M80 62Q96 58 90 44', '#ff7a59', 3)
      + (on ? p('M54 0L42 16H51L45 31L62 12H52L60 0Z', sun, 'stroke-width="3"') + e(22, 25, 11, 21, sun, 'transform="rotate(14 22 25)"') + e(78, 25, 11, 21, sun, 'transform="rotate(-14 78 25)"') : e(12, 32, 16, 9, sun) + e(88, 32, 16, 9, sun)) + p('M40 52V40M60 52V40') + c(40, 38, 7, '#fff') + c(60, 38, 7, '#fff') + c(41, 38, 3, ink, 'none') + c(59, 38, 3, ink, 'none')
      + p('M14 68Q16 48 50 48Q84 48 86 68Q80 89 50 89Q20 89 14 68Z', '#ff7a59') + (on ? p('M40 64H60Q58 78 50 78Q42 78 40 64Z', '#b8405e', 'stroke-width="3"') : p('M42 68Q50 75 58 68', 'none', 'stroke-width="3"')) + c(28, 66, 4, '#ffb199', 'none') + c(72, 66, 4, '#ffb199', 'none') + (gold ? star(50, 57, 0) + star(24, 78, 7) + star(76, 78, 7) : ''),
    fly: (on, gold) => p(on ? 'M50 34Q24 -2 0 14Q8 24 4 38Q18 34 22 48Q34 42 50 60Q66 42 78 48Q82 34 96 38Q92 24 100 14Q76 -2 50 34Z' : 'M50 40Q30 18 6 32Q12 46 6 62Q20 58 26 72Q38 62 50 70Q62 62 74 72Q80 58 94 62Q88 46 94 32Q70 18 50 40Z', night)
      + p('M36 26L32 8L46 19ZM64 26L68 8L54 19Z', '#8a6be0') + e(50, 46, 19, 27, '#8a6be0') + face(50, 36, on, 8, .95) + p('M45 47V51M55 47V51', 'none', 'stroke="#fff" stroke-width="3"') + (on ? p('M44 70V80M56 70V80') + c(50, 86, 11, sun) + c(50, 86, 3, ink, 'none') : p('M44 72V78M56 72V78M50 80V84') + p('M50 84Q60 84 58 92Q50 100 44 92', 'none', 'stroke-width="5"'))
      + (gold ? star(16, 78, 8) + star(84, 78, 8) : ''),
    prompter: (on, gold) => feet(24, 66, '#8fcf6a') + p('M6 88Q4 40 42 38Q80 40 78 88Z', teal) + p('M22 86Q20 62 42 60Q64 62 62 86M42 60V40M23 66L10 58M61 66L74 58', 'none', 'stroke-width="3.4"') + p('M68 88Q72 60 66 44Q62 18 82 18Q100 20 96 42Q92 62 92 88Z', '#a6de7f') + eyes(82, 34, 6, .95) + c(82, 34, 11, 'none') + (on ? e(82, 53, 5, 6, '#b8405e', 'stroke-width="3"') : p('M77 50Q82 55 87 50', 'none', 'stroke-width="3"'))
      + (on ? p('M4 6H54Q60 6 60 12V26Q60 32 54 32H46L52 42L34 32H4Q-2 32 -2 26V12Q-2 6 4 6Z', '#fff') + line('M8 15H50M8 23H38', violet, 4) : '') + p('M34 74L58 80L82 74V94L58 99L34 94Z', cream) + p('M58 80V98', 'none', 'stroke-width="3"') + (gold ? star(22, 48, 8) : ''),
    usher: (on, gold) => (on ? p('M84 60L108 24L118 52Z', '#fff3a8', 'stroke="none" opacity=".9"') : '') + p('M22 60Q4 66 8 82L26 76Z', night) + p('M20 92Q14 34 50 32Q86 34 80 92Z', night) + p('M30 92Q26 58 36 50Q50 58 64 50Q74 58 70 92Z', '#fff') + e(39, 47, 10, 11, '#fff', 'stroke="none"') + e(61, 47, 10, 11, '#fff', 'stroke="none"') + eyes(50, 46, 10) + p(on ? 'M42 54H58L50 68Z' : 'M42 54H58L50 62Z', orange, 'stroke-width="3"')
      + p('M26 34Q24 14 50 14Q76 14 74 34Q50 26 26 34Z', red) + p('M26 34Q50 26 74 34', 'none', `stroke="${sun}" stroke-width="4"`) + p('M44 72L50 76L56 72V82L50 78L44 82Z', red, 'stroke-width="3"') + p(on ? 'M78 62Q92 60 88 58' : 'M78 60Q96 66 90 82', night, 'stroke-width="9"') + (on ? p('M76 58L88 46L95 53L83 65Z', sun) : r(82, 76, 12, 18, 3, sun)) + feet(38, 62) + (gold ? star(50, 21, 6) : ''),
  };
  const draw = (id) => (level) => svg(DRAW[id](level >= 2, level >= 3));

  // ---------- Their tricks, wherever they are ----------
  const N = W.note, bits = (el, signs, n, o) => W.bits(el, signs, n, o);
  const at = (x, y, a = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}%, ${y}%) rotate(${a}deg) scale(${sx}, ${sy})` });
  const run = (el, frames, ms, origin = '50% 95%') => {
    if (M.calm || !el.animate) return new Promise((ok) => setTimeout(ok, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = origin;
    const a = (el._trick = el.animate(frames, { duration: ms, easing: 'ease-in-out' }));
    return new Promise((ok) => { a.onfinish = a.oncancel = ok; setTimeout(ok, ms + 300); });
  };
  const beats = (n, gap, fn) => { for (let i = 0; i < n; i++) fn(i, i * gap); };
  const rest = at(0, 0);
  const roll = (n = 14) => { beats(n, .055, (i, t) => N(150 + (i % 2) * 24, t, .06, 'triangle', .1 + i * .008, 90)); N(120, n * .055 + .05, .3, 'triangle', .3, 60); N(3200, n * .055 + .05, .35, 'square', .02, 2400); };
  const TRICK = {
    light(el) { N(880, 0, .5, 'sine', .1, 1760); bits(el, ['✨'], 6); return run(el, [rest, at(-14, -26, -12), at(10, -44, 12), at(16, -18, -8), at(-8, -30, 10), rest], 1500, '50% 50%'); },
    drum(el) { roll(); bits(el, ['🥁', '♪'], 4, { up: true, y: 0 }); return run(el, [rest, ...Array.from({ length: 10 }, (_, i) => at(i % 2 ? 2 : -2, i % 2 ? -3 : 0, i % 2 ? 4 : -4)), at(0, -26, 0, 1.1), at(0, 0, 0, 1.15, .8), rest], 1300); },
    rain(el) { beats(9, .09, (i, t) => N(1500 - (i * 331) % 700, t, .06, 'sine', .07, 700)); bits(el, ['💧'], 8, { y: .8, fall: 60 }); return run(el, [rest, at(0, -14, 0, 1.08, .94), at(-3, -14, -4, 1.08, .94), at(3, -14, 4, 1.08, .94), at(-3, -14, -4), rest], 1200); },
    trap(el) { N(300, 0, .3, 'square', .06, 90); N(180, .8, .22, 'sine', .16, 620); return run(el, [rest, at(0, 6, 0, 1.06, .8), at(0, 62, 0, .9, .3), at(0, 62, 0, .9, .3), at(0, -26, 0, .94, 1.14), at(0, 0, 0, 1.12, .84), rest], 1300); },
    painter(el) { [523, 587, 659, 784, 880].forEach((f, i) => N(f, i * .13, .2, 'sine', .1)); bits(el, ['🎨', '🖌️'], 4); return run(el, [rest, at(-8, 0, -10), at(8, -8, 9), at(-8, -8, -10), at(8, 0, 9), at(0, 0, 0, 1.12, .88), rest], 1200); },
    wind(el) { N(240, 0, 1.1, 'sawtooth', .035, 620); bits(el, ['🍃', '💨'], 7); return run(el, [rest, at(0, 0, -16), at(0, 0, 16), at(0, 0, -20), at(0, 0, 20), at(0, 0, -10), rest], 1300); },
    tailor(el) { beats(6, .1, (i, t) => N(i % 2 ? 1900 : 1500, t, .04, 'square', .05)); bits(el, ['✂️', '🧵'], 5); return run(el, [rest, at(0, 0, 0, 1.1, .86), at(0, -20, 180, .9), at(0, -20, 360, .9), at(0, 0, 360, 1.12, .84), at(0, 0, 360)], 1100, '50% 55%'); },
    music(el) { [523, 659, 784, 659, 698, 880, 784].forEach((f, i) => { N(f, i * .17, .2, 'sawtooth', .045); N(f / 2, i * .17, .2, 'square', .02); }); bits(el, ['♪', '♫'], 5, { up: true, y: 0 }); return run(el, [rest, at(0, 0, 0, 1.2, .9), at(0, 0, 0, .84, 1.08), at(0, 0, 0, 1.22, .9), at(0, 0, 0, .84, 1.08), at(0, 0, 0, 1.2, .9), rest], 1400); },
    thunder(el) { beats(4, .02, (i, t) => N(3000 + i * 830, t, .9, 'square', .018, 1800)); N(90, .05, 1, 'sawtooth', .16, 40); bits(el, ['⚡', '💥'], 5); return run(el, [rest, at(0, 0, 0, 1.24, .9), at(0, -10, 0, .8, 1.16), at(-5, 0, -6), at(5, 0, 6), at(-4, 0, -4), rest], 900); },
    fly(el) { N(300, 0, .9, 'sine', .12, 900); return run(el, [rest, at(0, -36, -8), at(-16, -64, 10), at(14, -74, -10), at(0, -30, 6), at(0, 0, 0, 1.08, .92), rest], 1700, '50% 40%'); },
    prompter(el) { beats(5, .13, (i, t) => N(420 + (i * 97) % 160, t, .09, 'triangle', .06)); bits(el, ['💬', '🤫'], 3, { up: true, y: 0 }); return run(el, [rest, at(8, 0, 8), at(10, 0, 11, 1.05), at(8, 0, 7), at(10, 0, 11, 1.05), rest], 1300); },
    usher(el) { [784, 988, 1175].forEach((f, i) => N(f, i * .14, .3, 'sine', .11)); bits(el, ['🎟️'], 4); return run(el, [rest, at(-12, 0, -9), at(-2, 0, 9), at(12, 0, -9), at(20, 0, 9), at(8, 0, -9), at(0, 0, 9), rest], 1400); },
  };
  // In the order they arrive, so that the stage soon has jobs that mix. Never rename an id: it is what is saved
  const prizes = [
    ['light', L('La cuca de llum', 'La luciérnaga de los focos', 'Spotlight firefly'), ['flies', 'glows']],
    ['drum', L('El ratolí del tambor', 'El ratón del tambor', 'Drummer mouse'), ['walks', 'sings']],
    ['rain', L("L'ovella de la pluja", 'La oveja de la lluvia', 'Rain sheep'), ['walks', 'sleeps']],
    ['trap', L('El talp de la trapa', 'El topo de la trampilla', 'Trapdoor mole'), ['walks', 'strong']],
    ['painter', L('El camaleó pintor', 'El camaleón pintor', 'Painter chameleon'), ['walks', 'plays']],
    ['wind', L('El paó del vent', 'El pavo real del viento', 'Windy peacock'), ['walks', 'dances']],
    ['tailor', L("L'eriçó sastre", 'El erizo sastre', 'Tailor hedgehog'), ['walks', 'rolls']],
    ['music', L("L'eruga acordió", 'La oruga acordeón', 'Accordion caterpillar'), ['walks', 'sings']],
    ['thunder', L('El cranc dels trons', 'El cangrejo de los truenos', 'Thunder crab'), ['walks', 'strong']],
    ['fly', L('La ratapinyada voladora', 'El murciélago volador', 'High-flying bat'), ['flies', 'plays']],
    ['prompter', L('La tortuga apuntadora', 'La tortuga apuntadora', 'Prompter tortoise'), ['walks', 'sleeps']],
    ['usher', L('El pingüí acomodador', 'El pingüino acomodador', 'Usher penguin'), ['walks', 'swims', 'runs']],
  ].map(([id, name, traits]) => ({ id, name, traits, trick: TRICK[id], draw: draw(id) }));

  // ---------- The theatre on the land: a striped booth in the street, a wooden theatre, then the great one with its columns ----------
  const O = (w = 3) => `stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const s = (d, fill = 'none', w = 3) => `<path d="${d}" fill="${fill}" ${O(w)}/>`;
  const dot = (x, y, q, fill, w = 2) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${fill}" ${O(w)}/>`;
  const box = (x, y, w, h, fill, k = 3, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${O(k)}/>`;
  const stripes = (x, y, w, h, n) => box(x, y, w, h, '#fff3d9') + Array.from({ length: n }, (_, i) => `<rect x="${x + (i * 2 + .5) * w / (n * 2)}" y="${y}" width="${w / (n * 2)}" height="${h}" fill="#e5383b"/>`).join('') + box(x, y, w, h, 'none');
  const mask = (x, y, k, fill, glad) => `<g transform="translate(${x} ${y}) scale(${k})">${s('M-12 -11Q0 -15 12 -11V2Q10 14 0 15Q-10 14 -12 2Z', fill, 3)}${s(glad ? 'M-7 -3q3 -4 5 0M2 -3q3 -4 5 0' : 'M-7 -4l5 2M7 -4l-5 2', 'none', 2.4)}${s(glad ? 'M-6 4Q0 13 6 4Z' : 'M-5 9Q0 2 5 9', glad ? '#b8405e' : 'none', 2.4)}</g>`;
  const flag = (x, y, fill) => s(`M${x} ${y}V${y - 17}`, 'none', 2.6) + s(`M${x} ${y - 17}l15 5 -15 5z`, fill, 2.2);
  const bulbs = (list, lit = '#ffe27a') => list.map(([x, y]) => dot(x, y, 2.7, lit, 1.5)).join('');
  // Hers, the first ones to have come, on the stage of the booth or at the windows
  const mine = (n) => { const lv = (W.levels && W.levels('puppets')) || {}; return [...prizes].sort((a, b) => !!lv[b.id] - !!lv[a.id]).slice(0, n); };
  const stand = (z, x, y, w) => z.draw(1).replace('<svg ', `<svg x="${x}" y="${y - w}" width="${w}" height="${w}" overflow="visible" `);
  const stage = (x, y, w, h, who, open = true) => box(x, y, w, h, '#3b2a5c') + (open ? `<rect x="${x + 2}" y="${y + h - 9}" width="${w - 4}" height="7" fill="${wood}"/>` : '') + who.map((z, i, l) => { const q = Math.min(h - 14, (w - 8) / l.length); return s(`M${x + w / 2 + (i - (l.length - 1) / 2) * q} ${y}v${h - 8 - q}`, 'none', 1.4) + stand(z, x + w / 2 + (i - l.length / 2) * q, y + h - 4, q); }).join('')
    + (open ? s(`M${x} ${y}h11q0 ${h * .6} -11 ${h * .8}zM${x + w} ${y}h-11q0 ${h * .6} 11 ${h * .8}z`, '#e5383b', 2.6) : s(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, '#e5383b', 2.6) + s(Array.from({ length: 5 }, (_, i) => `M${x + (i + 1) * w / 6} ${y}v${h}`).join(''), 'none', i5(w)))
    + s(`M${x - 2} ${y - 2}h${w + 4}v7` + Array.from({ length: 4 }, () => `q${-(w + 4) / 8} 8 ${-(w + 4) / 4} 0`).join('') + 'z', '#ffcc51', 2.6);
  function i5(w) { return w > 50 ? 1.8 : 1.4; }
  function landmark({ have, total, gold }) {
    const all = have >= total, big = have >= 6, roof = gold ? '#ffd23f' : '#c0392b', trim = gold ? '#ffd23f' : '#ffcc51';
    const ground = '<ellipse cx="85" cy="136" rx="82" ry="9" fill="#c9a877"/>', who = mine(Math.min(have, 3));
    if (!big) { // the booth: narrow and alone; then its stage opens, it has its first ones up there, a bench and flags
      const w = have ? 58 : 48, x = 85 - w / 2, top = have ? 44 : 58;
      return `<svg viewBox="0 0 170 146">${ground}${have >= 4 ? s('M12 134V104M158 134V104', 'none', 4) + s('M12 104Q36 116 56 66M158 104Q134 116 114 66', 'none', 1.8) + [[20, 105], [36, 97], [48, 82], [150, 105], [134, 97], [122, 82]].map(([a, b], i) => s(`M${a - 4} ${b}h8l-4 9z`, [pink, sun, mint, blue, sun, pink][i], 1.8)).join('') : ''}
        ${stripes(x, top + 40, w, 134 - top - 40, have ? 5 : 4)}${box(x, top, w, 42, '#fff3d9')}${stage(x + 5, top + 5, w - 10, 34, who.slice(0, have > 1 ? 2 : 1), !!have)}
        ${s(`M${x - 6} ${top}L85 ${top - (have ? 25 : 19)}L${x + w + 6} ${top}${`q${-(w + 12) / 10} 9 ${-(w + 12) / 5} 0`.repeat(5)}z`, '#e5383b')}${flag(85, top - (have ? 25 : 19), sun)}
        ${have >= 2 ? [30, 140].map((a) => s(`M${a - 12} 134v-9M${a + 12} 134v-9`, 'none', 3.4) + box(a - 17, 119, 34, 6, wood, 2.6, 2)).join('') : ''}</svg>`;
    }
    const window2 = (x, y, z) => box(x, y, 21, 25, '#ffe27a', 2.6, 9) + (z ? stand(z, x + 1.5, y + 24, 18) : s(`M${x + 10.5} ${y}v25`, 'none', 1.8));
    const poster = (x, a, b) => box(x, 108, 14, 20, a, 2.2, 1.5) + `<circle cx="${x + 7}" cy="116" r="4" fill="${b}"/>`;
    const more = mine(have).slice(3), column = (x) => box(x - 4, 70, 8, 58, '#fff8e6', 2.6) + box(x - 6, 65, 12, 6, trim, 2.4) + box(x - 6, 126, 12, 7, trim, 2.4);
    const wing = have >= 8 ? [4, 132].map((x, i) => box(x, 76, 34, 56, all ? '#ff9d86' : '#e8b07a') + s(`M${x - 3} 77L${x + 17} ${all ? 58 : 62}L${x + 37} 77Z`, roof) + window2(x + 6.5, 80, more[i]) + poster(x + 3, ['#5ccf7a', '#ffb347'][i], ['#8e54e9', '#ff6f61'][i]) + poster(x + 18, ['#ff8cc6', '#4aa3ff'][i], ['#ff9f1c', '#f27824'][i]) + (all ? flag(x + 17, 58, [pink, mint][i]) : '')).join('') : '';
    const steps = box(all ? 34 : 42, 129, all ? 102 : 86, 7, '#e6d5b8', 2.6, 1);
    return `<svg viewBox="0 0 170 146">${ground}${wing}
      ${box(38, 62, 94, 70, all ? '#ffd9b0' : '#d99a5b')}${all ? '' : s('M39 78h16M39 96h16M39 114h16M115 78h16M115 96h16M115 114h16', 'none', 1.6)}
      ${all ? s('M52 40Q54 6 85 6Q116 6 118 40Z', roof) + s('M68 40Q68 12 85 6Q102 12 102 40', 'none', 2) + flag(85, 8, sun) : ''}
      ${s(`M30 63L85 ${all ? 28 : 27}L140 63Z`, all ? '#fff3d9' : roof)}${all ? s('M30 63L85 28L140 63', 'none', 6) + `<path d="M30 63L85 28L140 63" fill="none" stroke="${trim}" stroke-width="2.6"/>` : ''}${box(33, 60, 104, 8, trim, 2.8, 2)}
      ${mask(all ? 77 : 78, 49, .62, '#fff', true)}${mask(all ? 94 : 93, 50, .62, all ? '#bfe3ff' : '#ffd9e4', false)}
      ${stage(58, 76, 54, 53, who.slice(0, 2))}${have >= 7 ? [47, 123].map(column).join('') : ''}${steps}
      ${have >= 9 ? bulbs([[40, 64], [55, 64], [70, 64], [85, 64], [100, 64], [115, 64], [130, 64]]) : ''}${all ? bulbs([[44, 54.5], [57, 46], [71, 37], [99, 37], [113, 46], [126, 54.5]]) : flag(85, 28, sun)}
      ${have >= 10 ? [38, 132].map((x) => box(x - 5, 127, 10, 9, '#e0714f', 2.4, 1) + dot(x, 121, 7, green, 2.6)).join('') : ''}</svg>`;
  }

  W.add({
    id: 'puppets', name: L('El nostre teatre', 'Nuestro teatro', 'Our Theatre'), landmark, prizes, mount: 'scene',
    own: { ink, svg, p, c, e, r, line, star, prizes, colors: { pink, mint, sun, blue, violet, cream, orange, green, red, wood, teal, night } },
    sky: ['#4b1f3f', '#2c1436'], orb: false, ground: ['#7a4326', '#3e2444'],
    spots: { up: [[10, 26], [90, 26], [50, 69.5]], side: [[6.3, 27], [93.7, 27], [18.2, 27]] },
  });
})();
