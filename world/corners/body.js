// The corner of El cos humà on the island: El gegant Atxim, a see-through giant who sits between two stone terraces. The inhabitants of the
// body are his prizes: put inside him, each one makes music with his body, until he cannot hold it any more and… atxim! (docs/WORLD.md)
// This is the light file: the twelve inhabitants, their tricks and the giant as he is seen on the land. His insides are in body-scene.js.
(function () {
  const W = window.Mellis.world, L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const o = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, c, w = 4) => `<path d="${d}" fill="${c}" ${o(w)}/>`;               // a shape with its outline
  const l = (d, w = 4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const c = (x, y, r, a, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" ${o(w)}/>`;
  const f = (d, a, op = 1) => `<path d="${d}" fill="${a}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const shine = (x, y, rx, ry, a = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".65" transform="rotate(${a} ${x} ${y})"/>`;
  const eye = (x, y, r = 6, dx = 0, dy = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${o(2.6)}/><circle cx="${x + dx}" cy="${y + dy}" r="${r * 0.52}" fill="${INK}"/><circle cx="${x + dx + r * 0.2}" cy="${y + dy - r * 0.24}" r="${r * 0.18}" fill="#fff"/>`;
  const joy = (x, y, k = 6) => l(`M${x - k} ${y + 2} q${k} ${-k * 1.4} ${k * 2} 0`, 3.6), shut = (x, y, k = 6) => l(`M${x - k} ${y} q${k} ${k} ${k * 2} 0`, 3.6);
  const cheek = (x, y, r = 4.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5f7e" opacity=".5"/>`;
  const smile = (x, y, k = 8) => l(`M${x - k} ${y} q${k} ${k} ${k * 2} 0`, 3.6);
  const laugh = (x, y, k = 10) => `<path d="M${x - k} ${y} h${k * 2} q${-k * 0.2} ${k * 1.25} ${-k} ${k * 1.25} q${-k * 0.8} 0 ${-k} ${-k * 1.25} z" fill="#7a2140" ${o(3)}/><path d="M${x - k * 0.5} ${y + k * 0.86} q${k * 0.5} ${-k * 0.5} ${k} 0 q${-k * 0.5} ${k * 0.44} ${-k} 0 z" fill="#ff8fab"/>`;
  const shoe = (x, a = '#e5383b', s = 1) => p(`M${x - 8 * s} 98 v-6 q0 -5 6 -5 h4 q${8 * s} 1 ${s > 0 ? 9 : -1} 11 z`, a, 3.4);

  // ---------- The twelve inhabitants: [level 1, what comes on top with its trick] ----------
  const coil = (a) => [0, 1, 2].map((i) => l(`M34 ${66 + i * 8} q16 9 32 0`, 9) + l(`M34 ${66 + i * 8} q16 9 32 0`, 4.4, a)).join('');
  const lobes = (x, y, r, n, k, a, turn = 0) => { let d = ''; for (let i = 0; i <= n; i++) { const t = turn + i / n * 6.2832, u = t - 3.1416 / n, q = [x + Math.cos(t) * r, y + Math.sin(t) * r], m = [x + Math.cos(u) * r * k, y + Math.sin(u) * r * k]; d += i ? ` Q${m.map((v) => v.toFixed(1))} ${q.map((v) => v.toFixed(1))}` : `M${q.map((v) => v.toFixed(1))}`; } return p(d + ' Z', a); };
  const spikes = (x, y, r1, r2, n, a, from = 0, to = 6.2832) => { let d = ''; for (let i = 0; i <= n * 2; i++) { const t = from + (to - from) * i / (n * 2), r = i % 2 ? r2 : r1; d += `${i ? 'L' : 'M'}${(x + Math.cos(t) * r).toFixed(1)} ${(y + Math.sin(t) * r).toFixed(1)} `; } return p(d + 'Z', a); };
  const ART = {
    // A round thing on a spring, with the hiccup still in its mouth
    hiccup: [coil('#ffb703') + p('M26 96 q0 -9 12 -9 h24 q12 0 12 9 z', '#ffb703') + p('M24 40 L10 26 M76 40 L90 26', 'none', 5) + c(50, 38, 27, '#ff7ac0') + shine(37, 24, 8, 4.6) + eye(40, 34, 7.4, 0, -1) + eye(60, 34, 7.4, 0, -1) + cheek(30, 45) + cheek(70, 45) + `<ellipse cx="50" cy="50" rx="6" ry="7" fill="#7a2140" ${o(3)}/>`,
      c(9, 24, 6, '#fff', 3) + c(91, 24, 6, '#fff', 3) + shoe(36, '#e5383b', -1) + shoe(64) + l('M18 60 l-9 4 M82 60 l9 4 M16 74 l-10 0 M84 74 l10 0', 3.6, '#ff9f1c')],
    // A bone that walks, its bow tie and the two mallets of its xylophone
    bone: [l('M42 84 V95 M58 84 V95', 5) + l('M32 52 L18 62 M68 52 L82 62', 5) + p('M38 74 C38 58 38 46 38 32 C22 34 18 12 34 12 C40 12 46 16 50 22 C54 16 60 12 66 12 C82 12 78 34 62 32 C62 46 62 58 62 74 C80 72 80 92 64 91 C58 91 54 87 50 82 C46 87 42 91 36 91 C20 92 20 72 38 74 Z', '#fffdf2') + f('M56 34 V72 q4 0 4 -4 V34 z', '#d9d4ea') + eye(44, 42, 5.8) + eye(57, 42, 5.8) + cheek(41, 52, 3.4) + cheek(60, 52, 3.4) + smile(50.5, 51, 6) + p('M50 66 l-12 -6 v13 z M50 66 l12 -6 v13 z', '#3a86ff', 3) + c(50, 66, 3.4, '#ffd23f', 2.6),
      l('M18 62 L6 40 M82 62 L94 40', 4.4, '#a86a2c') + c(5, 37, 7, '#ff5a7a', 3.4) + c(95, 37, 7, '#3fb36b', 3.4)],
    // The germ that made friends: legs with a ball at the end, all round it, and a feather
    microbe: [[-150, -118, -62, -30, 0, 30, 150, 180].map((a) => { const t = a / 57.3, x = 50 + Math.cos(t) * 42, y = 54 + Math.sin(t) * 38; return l(`M50 54 L${x.toFixed(1)} ${y.toFixed(1)}`, 5) + c(x.toFixed(1), y.toFixed(1), 5.6, '#ffd23f', 3.2); }).join('') + l('M40 80 V94 h-6 M60 80 V94 h6', 5) + c(50, 54, 29, '#2ec4b6') + shine(36, 38, 8, 4.6) + `<circle cx="66" cy="70" r="4" fill="#1d9c91"/><circle cx="34" cy="68" r="3" fill="#1d9c91"/>` + joy(40, 48, 6.6) + joy(61, 48, 6.6) + cheek(31, 57) + cheek(70, 57) + laugh(50, 57, 10),
      `<g transform="rotate(28 88 70)">${p('M88 96 C76 74 78 50 90 38 C100 54 100 76 88 96 Z', '#ff8fc4', 3.4) + l('M88 98 V52 M88 66 l-6 -5 M88 76 l-6 -5 M89 66 l6 -6 M89 76 l6 -6', 2.6)}</g>`],
    // A burp with a face: a light cloud with its cheeks full
    gas: [p('M20 88 C2 86 2 64 16 62 C8 42 26 30 38 36 C46 20 72 24 72 40 C90 38 96 58 84 66 C94 78 84 92 70 88 C66 98 54 96 50 90 C42 98 28 98 20 88 Z', '#c7a6ff') + f('M22 80 C12 78 12 68 20 66 M70 82 C80 84 86 76 80 72', '#a57cf0', 0.55) + shine(34, 46, 8, 4.6) + eye(40, 56, 6.8, 0, 1) + eye(62, 56, 6.8, 0, 1) + c(27, 70, 7.4, '#ff9fc0', 2.6) + c(75, 70, 7.4, '#ff9fc0', 2.6) + `<ellipse cx="51" cy="73" rx="5" ry="5.6" fill="#7a2140" ${o(3)}/>`,
      c(20, 26, 8, '#e6d8ff', 3.4) + c(82, 22, 10, '#e6d8ff', 3.4) + c(34, 12, 5, '#e6d8ff', 3) + shine(79, 18, 3, 2) + shine(18, 23, 2.6, 1.6)],
    // The red cell, with the dimple in the middle, on wheels
    red: [p('M20 78 H78 L90 72', 'none', 6) + c(28, 88, 9, '#5b6bd6') + c(74, 88, 9, '#5b6bd6') + `<circle cx="28" cy="88" r="3" fill="#fff"/><circle cx="74" cy="88" r="3" fill="#fff"/>` + `<ellipse cx="50" cy="48" rx="42" ry="31" fill="#e5383b" ${o()}/><ellipse cx="50" cy="50" rx="27" ry="18" fill="#b81f33"/><path d="M26 44 Q50 30 74 44" fill="none" stroke="#ff8787" stroke-width="5" stroke-linecap="round"/>` + shine(24, 34, 9, 4.6) + eye(41, 48, 7, 1, 0) + eye(60, 48, 7, 1, 0) + `<path d="M43 60 q8 7 16 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`,
      p('M12 40 Q6 34 10 26 L30 32 Z', '#ffd23f', 3) + l('M2 50 h8 M0 62 h12 M4 74 h10', 4, '#7bdff2') + p('M82 32 q10 -18 -2 -24 q-14 0 -10 14 q2 8 12 10 z', '#7bdff2', 3.4) + l('M80 32 L74 38', 3) + shine(76, 14, 3, 2)],
    // The yawn is nearly all mouth, and wears its nightcap
    yawn: [p('M22 40 C22 18 76 14 78 42 L82 84 Q82 97 68 97 H32 Q18 97 18 84 Z', '#6f9bff') + p('M20 38 C18 12 58 2 84 22 Q98 30 92 50 Q88 34 76 36 Q48 24 20 38 Z', '#ffd23f') + l('M30 20 L38 30 M52 12 L56 27', 4, '#ff9f1c') + c(91, 53, 7, '#fff', 3.4) + shut(34, 47, 7) + shut(64, 47, 7) + `<ellipse cx="50" cy="73" rx="18" ry="17" fill="#6a1b3d" ${o()}/>` + f('M37 84 Q50 70 63 84 Q50 95 37 84 Z', '#ff8fab') + f('M40 59 h20 l-2 6 h-16 z', '#fff') + cheek(25, 62) + cheek(75, 62),
      p('M2 70 Q10 64 24 70 Q28 82 24 94 Q12 90 2 96 Q6 82 2 70 Z', '#fff', 3.4) + l('M9 78 h8 M9 86 h8', 2.6, '#b8c1d6') + l('M4 40 h10 L4 52 h10 M4 16 h8 l-8 9 h8', 3.4, '#6f9bff')],
    // An arm that flexes, with its face on the biggest part
    muscle: [l('M36 88 V96 M58 88 V96', 6) + p('M14 90 C2 66 18 42 44 48 C50 40 56 40 60 44 L62 28 C54 26 54 12 66 12 H80 C94 12 94 32 82 34 L84 66 C86 84 72 92 54 91 Z', '#ff8a5c') + l('M62 28 H82 M66 13 V21 M73 12 V21 M80 13 V21', 3) + l('M60 44 Q64 52 62 58', 3.4) + shine(24, 58, 8, 4.6, -50) + eye(33, 65, 6.4) + eye(53, 65, 6.4) + l('M25 56 L39 60 M61 56 L48 60', 4) + cheek(24, 76) + cheek(62, 76) + laugh(43, 74, 8),
      l('M50 8 H98', 6, '#9aa5bd') + `<rect x="42" y="-3" width="11" height="22" rx="4" fill="#5b6bd6" ${o(3.4)}/><rect x="91" y="-3" width="11" height="22" rx="4" fill="#5b6bd6" ${o(3.4)}/>` + p('M58 22 C54 14 62 9 68 12 H80 C90 12 92 20 88 26 Z', '#ff8a5c', 3.4) + l('M67 12 V20 M74 12 V20 M81 12 V20', 3)],
    // The bogey: it hangs, it drips and it shines
    snot: [p('M50 20 C64 20 70 32 72 46 C76 58 88 62 86 78 Q86 86 80 84 Q74 82 74 90 Q74 98 67 97 Q60 97 60 90 Q58 84 52 88 Q50 98 43 97 Q35 97 36 88 Q34 82 28 86 Q20 92 15 84 Q10 72 24 60 C32 52 28 20 50 20 Z', '#b3dd3c') + f('M70 50 C74 62 84 66 82 78 C74 74 70 66 70 50 Z', '#86b41f', 0.7) + shine(42, 32, 9, 5, -60) + shine(28, 70, 5, 3) + eye(42, 52, 7.4, 0, 1) + eye(61, 52, 7.4, 0, 1) + l('M42 68 q9 8 19 -1', 3.6) + f('M52 71 q0 9 5 8 q4 -1 3 -9 z', '#ff8fab'),
      `<circle cx="80" cy="36" r="17" fill="#e2f7a0" opacity=".92" ${o(3.6)}/>` + shine(74, 28, 5, 3.4) + l('M62 60 Q68 56 70 50', 3.6)],
    // Butterflies in the tummy
    butterfly: [p('M48 50 C30 14 2 20 6 42 C8 56 26 60 44 58 C22 60 12 76 22 88 C34 98 46 80 50 62 Z', '#ff5fa8') + p('M52 50 C70 14 98 20 94 42 C92 56 74 60 56 58 C78 60 88 76 78 88 C66 98 54 80 50 62 Z', '#ff5fa8') + `<circle cx="22" cy="40" r="7.4" fill="#ffd23f"/><circle cx="78" cy="40" r="7.4" fill="#ffd23f"/><circle cx="30" cy="79" r="5.4" fill="#7bdff2"/><circle cx="70" cy="79" r="5.4" fill="#7bdff2"/>` + p('M50 92 C42 86 42 60 44 54 H56 C58 60 58 86 50 92 Z', '#8f5bff') + l('M46 34 Q42 22 34 22 M54 34 Q58 22 66 22', 3.6) + c(50, 44, 15, '#ffe0a8') + eye(45, 43, 4.8) + eye(55.4, 43, 4.8) + cheek(40.5, 50, 3) + cheek(60, 50, 3) + smile(50, 50, 4.4),
      p('M33 25 C22 18 26 8 33 14 C40 8 44 18 33 25 Z', '#e5383b', 3) + p('M67 25 C56 18 60 8 67 14 C74 8 78 18 67 25 Z', '#e5383b', 3) + `<circle cx="10" cy="60" r="3.4" fill="#ffd23f"/><circle cx="90" cy="60" r="3.4" fill="#ffd23f"/><circle cx="14" cy="96" r="3" fill="#ff8fc4"/><circle cx="86" cy="96" r="3" fill="#ff8fc4"/>`],
    // The neuron: branches that fork, and a tail to stand on
    neuron: [[[50, 46, 14, 40, 4, 28], [50, 46, 20, 62, 6, 68], [50, 46, 26, 22, 24, 8], [50, 46, 86, 40, 96, 28], [50, 46, 80, 62, 94, 68], [50, 46, 74, 22, 76, 8]].map(([a, b, x, y, u, v]) => `<path d="M${a} ${b} L${x} ${y} L${u} ${v} M${x} ${y} l${x < 50 ? -11 : 11} 6" ${`fill="none"`} stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M${a} ${b} L${x} ${y} L${u} ${v} M${x} ${y} l${x < 50 ? -11 : 11} 6" fill="none" stroke="#8f5bff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + l('M50 70 C48 82 60 84 50 93 M50 93 L36 97 M50 93 L64 97', 12) + l('M50 70 C48 82 60 84 50 93 M50 93 L36 97 M50 93 L64 97', 5, '#8f5bff') + c(50, 46, 25, '#8f5bff') + shine(38, 32, 7, 4) + eye(40, 44, 7.4, 1, 0) + eye(60, 44, 7.4, -1, 0) + cheek(32, 54) + cheek(68, 54) + laugh(50, 54, 7),
      p('M92 34 l-12 4 l5 5 l-12 9 l18 -5 l-5 -5 z', '#ffd23f', 3) + p('M8 34 l12 4 l-5 5 l12 9 l-18 -5 l5 -5 z', '#ffd23f', 3) + p('M20 76 l-9 9 h7 l-4 11 l14 -14 h-7 z M80 76 l9 9 h-7 l4 11 l-14 -14 h7 z', '#ffd23f', 3)],
    // The shiver: all its hair on end, and its teeth chattering
    shiver: [l('M40 86 V96 M60 86 V96', 6) + spikes(50, 54, 33, 46, 15, '#9fe3ff') + c(50, 58, 27, '#dff6ff', 3.4) + eye(39, 51, 7.4, 1.4, 0) + eye(61, 51, 7.4, -1.4, 0) + `<rect x="36" y="63" width="28" height="12" rx="5" fill="#fff" ${o(3.4)}/>` + l('M36 69 H64 M43 63 V75 M50 63 V75 M57 63 V75', 2.4) + `<circle cx="30" cy="62" r="4.4" fill="#59b8ff" opacity=".6"/><circle cx="70" cy="62" r="4.4" fill="#59b8ff" opacity=".6"/>`,
      p('M24 76 Q50 92 76 76 L78 86 Q50 101 22 86 Z', '#e5383b', 3.4) + p('M62 86 L76 84 L80 99 L68 99 Z', '#e5383b', 3.4) + l('M69 98 v-5 M75 98 v-5', 2.6, '#fff') + l('M6 12 v14 M0 19 h12 M2 15 l8 8 M10 15 l-8 8 M94 10 v14 M88 17 h12 M90 13 l8 8 M98 13 l-8 8', 2.8, '#59b8ff')],
    // The white cell, who looks after everybody: soft and lumpy, with its shield
    white: [l('M38 88 V97 M60 88 V97', 6) + lobes(52, 52, 33, 9, 1.3, '#fff', 0.35) + `<circle cx="66" cy="70" r="8" fill="#d7c9ff" opacity=".8"/><circle cx="76" cy="52" r="5" fill="#d7c9ff" opacity=".8"/>` + f('M22 40 Q50 24 82 40 L80 48 Q50 34 24 48 Z', '#e5383b') + l('M22 40 Q50 24 82 40 M24 48 Q50 34 80 48', 2.6) + eye(46, 51, 7) + eye(66, 51, 7) + cheek(76, 61, 4) + smile(58, 62, 7) + p('M4 52 Q18 52 24 44 Q30 52 44 52 Q46 80 24 92 Q2 80 4 52 Z', '#3a86ff') + l('M24 54 V80 M13 65 H35', 7, '#fff'),
      p('M82 38 L98 32 L92 42 L99 50 L82 47 Z', '#e5383b', 3.4) + l('M88 92 L94 58', 5, '#ffb703') + c(95, 54, 7, '#8fdc7c', 3.4) + f('M6 55 Q18 55 24 48 V52 Q18 58 8 59 Z', '#fff', 0.7)],
  };
  const BOX = { muscle: '-2 -6 108 107', hiccup: '0 2 100 98' };
  const draw = (id) => (level) => `<svg viewBox="${BOX[id] || '-3 -1 106 102'}">${ART[id][0]}${level > 1 ? ART[id][1] : ''}</svg>`;
  // [its name, the shared move of its trick, what flies out of it, how it goes about]. What each one does inside him is in the scene
  const WHO = {
    hiccup: [L('El singlot botador', 'El hipo saltarín', 'Bouncing hiccup'), 'hop', '💥'],
    bone: [L("L'os xilofonista", 'El hueso xilofonista', 'Xylophone bone'), 'dance', '🎵'],
    microbe: [L('El microbi pessigoller', 'El microbio cosquillero', 'Tickly germ'), 'dance', '🪶'],
    gas: [L('El rot de bombolles', 'El eructo de burbujas', 'Bubbly burp'), 'fly', '🫧', 'flies'],
    red: [L('El glòbul vermell corredor', 'El glóbulo rojo corredor', 'Racing red cell'), 'spin', '💨', 'walks', 'rolls'],
    yawn: [L('El badall dormilec', 'El bostezo dormilón', 'Sleepy yawn'), 'glow', '💤'],
    muscle: [L('El múscul forçut', 'El músculo forzudo', 'Mighty muscle'), 'hop', '💪'],
    snot: [L('El moc bufador', 'El moco soplador', 'Blowing bogey'), 'splash', '💧'],
    butterfly: [L('La papallona de la panxa', 'La mariposa de la barriga', 'Tummy butterfly'), 'fly', '💗', 'flies'],
    neuron: [L('La neurona espurnejant', 'La neurona chispeante', 'Sparkling neuron'), 'glow', '⚡'],
    shiver: [L('El calfred tremolós', 'El escalofrío tembloroso', 'Chilly shiver'), 'dance', '❄️'],
    white: [L('El glòbul blanc valent', 'El glóbulo blanco valiente', 'Brave white cell'), 'wave', '🛡️'],
  };
  const prizes = Object.keys(WHO).map((id) => {
    const [name, move, bit, ...traits] = WHO[id];
    return { id, name, draw: draw(id), ...(traits.length ? { traits } : {}), trick(el, level) { W.bits(el, [bit], level === 3 ? 7 : 4, { up: true }); return W.make(move, el); } };
  });

  // ---------- The giant on the land: asleep with his chin on the grass; he wakes up; he sits, and his heart is seen; everybody plays inside him ----------
  const SKIN = '#8fe3d2', DARK = '#4fb3a8', HAIR = '#ff8c3a', STRAW = '#ffdf8f';
  const heart = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 10 C-18 -2 -14 -16 -5 -14 Q-1 -13 0 -9 Q1 -13 5 -14 C14 -16 18 -2 0 10 Z" fill="#e5383b" ${o(3 / k)}/>`;
  const hat = (x, y, k, t = 0) => `<g transform="translate(${x} ${y}) rotate(${t}) scale(${k})">${p('M-26 0 Q-24 -24 0 -24 Q24 -24 26 0 Z', STRAW)}${p('M-26 -2 Q0 -11 26 -2 V4 Q0 -5 -26 4 Z', '#e5383b', 3)}<ellipse cx="0" cy="3" rx="44" ry="8" fill="${STRAW}" ${o()}/>${l('M-34 3 Q0 9 34 3', 2, '#d9a441')}</g>`;
  const tuft = (x, y, s) => p(`M${x} ${y} q${-12 * s} -4 ${-14 * s} 6 q${-7 * s} 3 ${-2 * s} 9 q0 9 ${10 * s} 6 q8 -8 ${6 * s} -21 z`, HAIR, 3.4);
  function landmark({ have, total, gold }) {
    const big = have >= 6, all = have >= total, teeth = gold && gold >= total ? '#ffd23f' : '#fff';
    const face = (y, awake) => (awake ? `<circle cx="66" cy="${y}" r="9" fill="#fff" ${o(3)}/><circle cx="104" cy="${y}" r="9" fill="#fff" ${o(3)}/><circle cx="68" cy="${y + 1}" r="4.4" fill="${INK}"/><circle cx="102" cy="${y + 1}" r="4.4" fill="${INK}"/>` : shut(66, y, 8) + shut(104, y, 8)) +
      p(`M57 ${y - 13} q9 -7 17 -1 q-8 1 -17 1 z M96 ${y - 14} q9 -6 17 1 q-8 0 -17 -1 z`, HAIR, 3) + cheek(52, y + 14, 7) + cheek(118, y + 14, 7);
    const grin = (y, n) => `<path d="M62 ${y} Q85 ${y + 7} 108 ${y} Q106 ${y + 18} 85 ${y + 18} Q64 ${y + 18} 62 ${y} Z" fill="#7a2140" ${o(3.4)}/>` + [0, 1, 2, 3, 4].filter((i) => n > i).map((i) => `<rect x="${[81, 73, 89, 66, 97][i]}" y="${y + 2.6 + [1, 0.6, 0.6, 0, 0][i]}" width="7" height="8" rx="2" fill="${teeth}" ${o(2)}/>`).join('');
    const nose = (y, r) => `<circle cx="85" cy="${y}" r="${r}" fill="#ff5a6e" ${o(3.6)}/>` + shine(81, y - 4, 4, 2.4);
    if (!big) { // his head on the grass, like a hill; with somebody inside he opens his eyes
      const some = have > 0;
      return `<svg viewBox="0 0 170 146">${p('M8 146 Q2 118 34 118 H136 Q168 118 162 146 Z', '#5a8fe0')}${p('M20 146 Q12 126 28 124 Q42 124 42 146 Z M128 146 Q128 124 142 124 Q158 126 150 146 Z', SKIN)}${l('M27 146 v-9 M35 146 v-9 M136 146 v-9 M144 146 v-9', 3)}${tuft(38, 88, 1)}${tuft(132, 88, -1)}` +
        `${p('M34 104 C34 62 58 52 85 52 C112 52 136 62 136 104 C136 130 114 138 85 138 C56 138 34 130 34 104 Z', SKIN)}${f('M44 112 C46 132 66 134 85 134 C104 134 124 132 126 112 C116 126 100 128 85 128 C70 128 54 126 44 112 Z', DARK, 0.4)}${face(92, some)}${some ? grin(116, have > 2 ? 3 : 1) : l('M72 122 q13 7 26 0', 3.6)}${nose(106, 12)}${hat(85, 60, some ? 1.05 : 1.12, some ? -5 : 4)}` +
        `${some ? '' : `<circle cx="112" cy="104" r="9" fill="#e6fbff" opacity=".9" ${o(3)}/>` + l('M136 48 h12 l-12 13 h12 M154 24 h9 l-9 10 h9', 4, '#5b6bd6')}</svg>`;
    }
    // Sitting up, his body see-through
    const k = all ? 0 : 8, arm = (s) => { const x = (v) => 85 + s * v; return all ? l(`M${x(34)} 90 Q${x(66)} 84 ${x(64)} 44`, 19) + l(`M${x(34)} 90 Q${x(66)} 84 ${x(64)} 44`, 11.5, SKIN) + c(x(64), 40, 10, SKIN) + l(`M${x(59)} 32 v-7 M${x(65)} 30 v-8 M${x(71)} 33 v-6`, 4)
      : l(`M${x(36)} 100 Q${x(62)} 112 ${x(44)} 134`, 19) + l(`M${x(36)} 100 Q${x(62)} 112 ${x(44)} 134`, 11.5, SKIN); };
    const foot = (s) => p(`M${85 + s * 14} 146 q${s * 2} -17 ${s * 20} -17 q${s * 18} 1 ${s * 20} 17 z`, SKIN);
    const band = all ? `<g transform="translate(50 82) scale(.2)">${ART.hiccup[0]}</g><g transform="translate(100 82) scale(.2)">${ART.microbe[0]}</g><g transform="translate(62 106) scale(.21)">${ART.red[0]}</g><g transform="translate(87 106) scale(.21)">${ART.snot[0]}</g>` + heart(85, 96, 0.72) : heart(85, 114, 1);
    const line = all ? l('M6 16 Q85 34 164 16', 2.6) + ['#ff8fc4', '#ffd23f', '#7bdff2', '#8fdc7c'].map((a, i) => { const x = [18, 34, 134, 150][i], y = [19, 22, 22, 19][i]; return p(`M${x - 6} ${y} h12 v13 q-6 -4 -12 0 z`, a, 2.6); }).join('') : '';
    return `<svg viewBox="0 0 170 146">${line}${arm(-1)}${arm(1)}${p(`M45 ${88 + k} C34 ${112 + k} 36 142 60 142 H110 C134 142 136 ${112 + k} 125 ${88 + k} Q85 ${74 + k} 45 ${88 + k} Z`, '#c9f7ea')}${p('M42 124 Q85 136 128 124 Q130 143 110 143 H60 Q40 143 42 124 Z', '#5a8fe0', 3.4)}${band}` +
      `<g transform="translate(85 ${50 + k}) scale(.74) translate(-85 -92)">${tuft(38, 88, 1)}${tuft(132, 88, -1)}${p('M34 100 C34 62 58 52 85 52 C112 52 136 62 136 100 C136 130 114 138 85 138 C56 138 34 130 34 100 Z', SKIN)}${face(90, true)}${grin(114, all ? 5 : 3)}${nose(103, 12)}${hat(85, 60, 1.05, all ? 7 : -4)}</g>${foot(-1)}${foot(1)}</svg>`;
  }

  W.add({
    id: 'body', name: L('El gegant Atxim', 'El gigante Achís', 'Atishoo the Giant'), landmark, prizes, mount: 'scene',
    own: { INK, ART, BOX, SKIN, DARK, HAIR, STRAW },
    ground: ['#79c267', '#24503f'],
    spots: { up: [[11, 99.5], [39.6, 99.5], [89, 99.5]], side: [[5.9, 99.5], [17.6, 99.5], [94.1, 99.5]] },
  });
})();
