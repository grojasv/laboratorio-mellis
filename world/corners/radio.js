// The corner of Ràdio Mellis on the island: El far de la ràdio, a lighthouse with a big mouth. She talks to its microphone and the lighthouse
// says it back; each prize on its balconies changes the voice in its own way, and with the balconies full they all sing with it (docs/WORLD.md).
// This is the light file: the twelve singers, their tricks and the lighthouse as it is seen on the land. The rest is in radio-scene.js.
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
  const shut = (x, y, k = 6) => l(`M${x - k} ${y} q${k} ${k} ${k * 2} 0`, 3.4), joy = (x, y, k = 6) => l(`M${x - k} ${y + 2} q${k} ${-k * 1.4} ${k * 2} 0`, 3.4);
  const cheek = (x, y, r = 4.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5f7e" opacity=".5"/>`;
  const smile = (x, y, k = 8) => l(`M${x - k} ${y} q${k} ${k} ${k * 2} 0`, 3.4);
  const laugh = (x, y, k = 10) => `<path d="M${x - k} ${y} h${k * 2} q${-k * 0.2} ${k * 1.25} ${-k} ${k * 1.25} q${-k * 0.8} 0 ${-k} ${-k * 1.25} z" fill="#7a2140" ${o(3)}/><path d="M${x - k * 0.5} ${y + k * 0.86} q${k * 0.5} ${-k * 0.5} ${k} 0 q${-k * 0.5} ${k * 0.44} ${-k} 0 z" fill="#ff8fab"/>`;
  const note = (x, y, k = 1, a = '#ff5a7a') => `<g transform="translate(${x} ${y}) scale(${k})">${l('M4 0 V-18 q8 1 9 9', 3.6)}<ellipse cx="0" cy="0" rx="5.500" ry="4.200" fill="${a}" ${o(2.6)}/></g>`;

  // ---------- The twelve singers: [level 1, what comes on top with its trick] ----------
  const gull = (x, y, k, open) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-15 44 C-20 14 -16 -14 0 -14 C16 -14 20 14 15 44 Z', '#fff')}${f('M8 -8 C14 2 14 30 11 42 L4 42 C10 24 10 6 4 -10 Z', '#cfd8ea')}${eye(-5, -1, 4.6)}${eye(6, -1, 4.6)}${open ? p('M-7 8 L0 4 L8 8 L1 24 Z', '#ff9f1c', 3) + f('M-3 9 L4 9 L1 17 Z', '#7a2140') : p('M-6 8 L1 5 L8 8 L1 17 Z', '#ff9f1c', 3)}</g>`;
  const ART = {
    // A big conch on its feet: whatever it hears stays going round inside
    shell: [p('M32 97 v-8 h12 v8 M56 97 v-8 h12 v8', '#ff9f8a', 3.4) + p('M46 8 L58 8 L62 20 L74 24 L74 36 L88 42 L84 56 C88 78 72 92 50 92 C26 92 10 78 14 58 C15 48 24 42 28 38 L26 28 L38 22 Z', '#ffd9b8') + l('M38 22 Q50 30 62 20 M28 37 Q48 48 74 35 M18 50 Q30 58 40 56', 3.4, '#e0955f') + p('M44 86 C22 84 20 60 40 54 C62 48 84 56 78 72 C74 86 58 90 44 86 Z', '#ff8fa3', 3.4) + eye(42, 65, 7, 1) + eye(62, 65, 7, -1) + `<ellipse cx="52" cy="78" rx="6" ry="5" fill="#7a2140" ${o(2.8)}/>`,
      l('M4 40 q-5 12 0 24 M95 60 q5 10 0 20', 4, '#4ea8de') + l('M90 14 q8 6 8 16', 4, '#4ea8de') + note(12, 26, 0.9, '#4ea8de')],
    // Round and light, with its knot, its string and two little hands
    balloon: [l('M50 72 q-10 8 0 14 q9 6 -2 11', 3.4) + p('M50 4 C76 4 88 22 84 42 C81 58 64 70 50 72 C36 70 19 58 16 42 C12 22 24 4 50 4 Z', '#ff6b8b') + p('M44 78 L50 70 L56 78 Z', '#ff6b8b', 3) + shine(30, 20, 9, 5) + eye(40, 34, 7.6, 0, -1) + eye(60, 34, 7.6, 0, -1) + cheek(28, 47) + cheek(72, 47) + laugh(50, 47, 8) + l('M18 50 L6 42 M82 50 L94 42', 4),
      p('M50 80 l-15 -7 v15 z M50 80 l15 -7 v15 z', '#3a86ff', 3) + c(50, 80, 4, '#fff', 2.6) + l('M4 24 l5 5 M96 24 l-5 5 M4 60 l6 -3 M96 60 l-6 -3', 3.6, '#ff9f1c')],
    // The one with the deepest voice of the sea
    walrus: [p('M8 96 C4 60 22 20 50 20 C78 20 96 60 92 96 Z', '#9a7b6a') + f('M80 88 C82 60 72 36 58 26 C82 34 92 64 88 92 Z', '#7a5c4e', 0.6) + p('M8 96 C-2 92 2 78 14 80 L24 96 Z M92 96 C102 92 98 78 86 80 L76 96 Z', '#7a5c4e') + eye(37, 42, 6) + eye(63, 42, 6) + p('M40 64 L38 90 Q43 93 46 88 L48 66 Z M60 64 L62 90 Q57 93 54 88 L52 66 Z', '#fffdf2', 3) + p('M50 54 C30 48 22 60 28 68 C34 76 46 74 50 68 C54 74 66 76 72 68 C78 60 70 48 50 54 Z', '#e8cdb8') + `<ellipse cx="50" cy="54" rx="8" ry="5.500" fill="${INK}"/>` + [[35, 62], [40, 67], [65, 62], [60, 67]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700" fill="${INK}"/>`).join(''),
      p('M22 27 Q50 6 78 27 L74 33 Q50 18 26 33 Z', '#3a86ff', 3.4) + p('M36 16 q14 -10 28 0 l4 7 q-18 -8 -36 0 z', '#3a86ff', 3.4) + p('M50 80 l-9 -5 v11 z M50 80 l9 -5 v11 z', '#e5383b', 2.8)],
    // One eye, two aerials and a coil: it speaks with sparks
    alien: [l('M36 24 Q30 10 18 10 M64 24 Q70 10 82 10', 4) + c(16, 10, 7, '#ff5fa2', 3.4) + c(84, 10, 7, '#ff5fa2', 3.4) + p('M20 72 Q8 86 14 96 M38 76 Q34 88 40 96 M62 76 Q66 88 60 96 M80 72 Q92 86 86 96', 'none', 9) + l('M20 72 Q8 86 14 96 M38 76 Q34 88 40 96 M62 76 Q66 88 60 96 M80 72 Q92 86 86 96', 4, '#7ddc5a') + p('M50 18 C80 18 92 40 86 62 C82 78 66 82 50 82 C34 82 18 78 14 62 C8 40 20 18 50 18 Z', '#8be86a') + shine(28, 32, 8, 5) + eye(50, 43, 15) + l('M34 67 l6 -5 l6 6 l6 -6 l6 6 l6 -5', 3.6),
      l('M2 34 l7 5 l-5 5 l8 6 M98 34 l-7 5 l5 5 l-8 6', 3.6, '#ffb703') + p('M44 88 h12 l4 9 h-20 z', '#c9b6ff', 3)],
    // It walks backwards, and so it speaks
    lizard: [l('M50 82 C76 96 98 84 94 64 C92 50 78 52 80 62', 13) + l('M50 82 C76 96 98 84 94 64 C92 50 78 52 80 62', 6.5, '#2bb5a0') + l('M32 60 L14 52 M66 58 L78 44 M34 82 L18 94 M58 86 L66 97', 9) + l('M32 60 L14 52 M66 58 L78 44 M34 82 L18 94 M58 86 L66 97', 3.6, '#2bb5a0') + p('M46 6 C66 6 72 22 66 36 C74 52 72 88 48 90 C26 88 26 52 34 38 C26 22 30 6 46 6 Z', '#2bb5a0') + f('M42 48 C58 46 62 80 48 84 C36 80 36 52 42 48 Z', '#d6f5a0') + l('M41 58 h15 M40 67 h17 M42 76 h13', 2.6, '#8fc95a') + eye(38, 20, 6.4, -2) + eye(58, 20, 6.4, -2) + smile(48, 30, 7),
      l('M74 14 a13 13 0 1 1 5 13 M74 14 l-4 -7 M74 14 l8 0', 4.2, '#ff7a3d') + l('M62 48 l10 4 M63 62 l10 1', 3, '#1b7f72')],
    // A goldfish that takes its bowl everywhere, on two feet
    fish: [l('M36 88 V96 h-8 M64 88 V96 h8', 4.4) + p('M30 14 H70 L72 22 C100 34 98 90 50 90 C2 90 0 34 28 22 Z', '#e4f7ff') + f('M10 46 Q26 40 40 46 T70 46 T90 46 C94 70 78 87 50 87 C22 87 6 70 10 46 Z', '#7cc8f2') + p('M70 60 L88 48 L86 74 Z', '#ff9f1c', 3.4) + p('M24 61 C30 44 60 44 72 61 C60 78 30 78 24 61 Z', '#ff9f1c') + f('M44 51 q8 10 0 20 l6 0 q8 -10 0 -20 z', '#ffd7a0') + eye(36, 57, 6.4, -1) + `<ellipse cx="25" cy="66" rx="4.500" ry="4" fill="#7a2140" ${o(2.4)}/>` + l('M30 14 H70', 5) + shine(20, 42, 4, 10, 20),
      c(20, 34, 4, '#fff', 2.4) + c(28, 6, 5, '#fff', 2.4) + c(40, 27, 3.4, '#fff', 2.4) + c(76, 5, 3.6, '#fff', 2.4) + p('M80 86 l3 -16 l5 0 l1 8 l5 1 l-2 8 z', '#ff5fa2', 2.8)],
    // Meee-eee-eee
    goat: [l('M32 82 V95 M44 84 V95 M60 84 V95 M72 82 V95', 8.5) + l('M32 82 V91 M44 84 V91 M60 84 V91 M72 82 V91', 3, '#fff6e6') + p('M24 74 C20 54 36 50 52 50 C74 50 82 60 80 74 C80 88 28 90 24 74 Z', '#fff6e6') + p('M80 62 q12 -10 14 -1 q-4 8 -14 8 z', '#fff6e6', 3.4) + p('M34 24 C20 20 14 4 26 0 C24 10 34 12 42 18 Z M60 24 C74 20 80 4 68 0 C70 10 60 12 52 18 Z', '#c99a5b', 3.4) + p('M28 30 C14 24 6 32 8 40 C16 46 26 42 30 38 Z M66 30 C80 24 88 32 86 40 C78 46 68 42 64 38 Z', '#f0d9b8', 3.4) + p('M47 16 C66 16 70 32 66 48 C64 62 56 68 47 68 C38 68 30 62 28 48 C24 32 28 16 47 16 Z', '#fff6e6') + p('M41 66 Q47 94 54 66 Z', '#f0d9b8', 3.2) + eye(38, 36, 6) + eye(56, 36, 6) + `<ellipse cx="47" cy="57" rx="8" ry="6.500" fill="#7a2140" ${o(2.8)}/>` + f('M42 60 q5 -4 10 0 q-5 5 -10 0 z', '#ff8fab') + l('M43 48 l4 3 l4 -3', 3),
      l('M32 72 Q47 82 62 72', 5, '#e5383b') + c(47, 79, 6, '#ffb703', 3) + l('M94 32 q-5 4 0 8 q5 4 0 8 M4 54 q-4 4 0 8 q4 4 0 8', 3.6, '#ff7a3d')],
    // Three of them, always at the same time
    gulls: [l('M24 88 V97 h-5 M50 90 V97 h-5 M76 88 V97 h5', 4, '#ff9f1c') + gull(25, 46, 1, 0) + gull(76, 46, 1, 0) + gull(50, 34, 1.24, 1) + p('M4 70 q-6 8 2 18 l8 -6 z M96 70 q6 8 -2 18 l-8 -6 z', '#cfd8ea', 3.2),
      p('M50 74 l-11 -6 v13 z M50 74 l11 -6 v13 z', '#ff5a7a', 3) + p('M25 78 l-8 -5 v10 z M25 78 l8 -5 v10 z', '#3a86ff', 2.8) + p('M76 78 l-8 -5 v10 z M76 78 l8 -5 v10 z', '#3fb36b', 2.8)],
    // Always gets caught at the same place
    disc: [l('M36 84 V96 h-9 M64 84 V96 h9', 4.6) + c(50, 47, 42, '#3b3b52') + l('M20 47 a30 30 0 0 1 30 -30 M80 47 a30 30 0 0 1 -30 30', 2.8, '#8d8db0') + l('M14 47 a36 36 0 0 1 36 -36 M86 47 a36 36 0 0 1 -36 36', 2, '#6a6a8c') + c(50, 47, 23, '#ffcf3f', 3.4) + eye(42, 42, 5.6) + eye(58, 42, 5.6) + laugh(50, 51, 7) + l('M9 56 L-1 66 M91 56 L101 66', 4.4),
      l('M66 2 l-6 12 l8 5 l-6 12', 3.6, '#fff') + l('M97 8 L92 30 L78 38', 5, '#9aa7c7') + p('M73 35 l10 -2 l2 8 l-9 4 z', '#e5383b', 2.8)],
    // Everything in its own good time
    snail: [p('M4 96 C2 84 16 80 30 82 C46 84 70 80 82 86 C94 90 98 96 96 96 Z', '#ffd9a0') + p('M6 94 C0 70 4 54 16 52 C28 52 30 66 28 84 Z', '#ffd9a0') + l('M10 54 L4 34 M22 54 L28 36', 4.2) + eye(4, 31, 6.6, 0, 1) + eye(29, 32, 6.6, 0, 1) + p('M60 20 C84 20 96 38 94 58 C92 78 76 88 58 86 C38 86 28 72 30 54 C32 34 44 20 60 20 Z', '#b07be0') + l('M62 86 C82 82 86 58 74 46 C62 36 44 46 46 60 C48 72 64 72 65 62 C65 56 58 55 57 60', 4.6, '#7b45b0') + smile(13, 68, 6) + cheek(22, 66, 3.6),
      p('M34 30 C36 12 60 8 70 18 L36 34 Z', '#ff6b6b', 3.4) + c(74, 16, 5, '#fff', 3) + l('M48 14 l4 13', 3, '#fff')],
    // It does not know how to speak softly
    megaphone: [l('M36 80 V96 h-9 M52 80 V96 h9', 4.8) + p('M30 60 h16 l4 22 h-18 z', '#5b6bd6', 3.4) + p('M8 40 C8 32 14 30 20 30 L70 6 C78 24 78 66 70 84 L20 62 C12 62 8 56 8 48 Z', '#ff5a4d') + f('M22 56 L68 77 C71 71 72 64 73 58 L22 48 Z', '#c93228', 0.55) + `<ellipse cx="74" cy="45" rx="17" ry="40" fill="#ffe9d6" ${o()}/><ellipse cx="77" cy="58" rx="9" ry="16" fill="#7a2140" ${o(3)}/>` + f('M71 68 q6 -7 12 0 q-6 9 -12 0 z', '#ff8fab') + eye(69, 26, 6.6, 2) + eye(83, 27, 6.6, 1) + shine(36, 32, 9, 3.4, -25),
      l('M97 18 l6 -6 M99 45 h6 M97 72 l6 6', 4, '#ff9f1c') + p('M22 63 q-2 14 8 18 l5 -6 q-6 -4 -5 -11 z', '#ffd23f', 3) + p('M12 34 l-2 -12 l10 5 l8 -8 l3 9 z', '#3fb36b', 2.8)],
    // The great voice of the henhouse, with her pearls
    hen: [l('M42 86 V96 h-8 M58 86 V96 h8', 4.4, '#ff9f1c') + p('M84 58 C98 46 102 62 94 74 C90 84 78 86 72 84 Z', '#e8793a') + p('M50 8 C66 8 70 22 68 34 C84 44 90 60 84 74 C78 88 24 90 16 72 C10 56 20 42 32 34 C30 20 36 8 50 8 Z', '#fffaf0') + p('M38 11 C32 2 42 -2 44 5 C46 -3 55 -3 55 4 C60 -2 67 4 61 11 Z', '#e5383b', 3) + eye(42, 22, 5.6, 0, -1) + eye(59, 22, 5.6, 0, -1) + p('M43 32 L51 27 L59 32 L51 46 Z', '#ff9f1c', 3) + f('M46 33 h10 l-5 8 z', '#7a2140') + p('M44 41 q-3 9 3 9 q4 -1 3 -7 z', '#e5383b', 2.6) + p('M22 58 C8 52 2 62 6 72 C14 80 28 74 30 66 Z', '#ffe0c2', 3.4) + l('M58 66 q10 8 18 -2 M54 76 q12 6 20 -2', 3, '#e6cfae'),
      [[31, 47], [38, 53], [47, 56], [56, 55], [64, 50], [70, 43]].map(([x, y]) => c(x, y, 4.4, '#fff', 2.4)).join('') + p('M4 70 L-1 44 Q12 40 22 50 Z', '#ff5fa2', 3) + l('M4 70 L8 46 M4 70 L15 48', 2.4) + note(88, 30, 0.9)],
  };
  const BOX = { disc: '-4 1 108 97', megaphone: '1 -1 106 99', hen: '-4 -5 107 103', goat: '-2 -4 102 102' };
  const draw = (id) => (level) => `<svg viewBox="${BOX[id] || '-3 -1 106 100'}">${ART[id][0]}${level > 1 ? ART[id][1] : ''}</svg>`;
  // [its name, the shared move of its trick, what flies out of it, how it goes about]. What each one does to a voice is in the scene
  const WHO = {
    shell: [L("La petxina de l'eco", 'La concha del eco', 'Echo shell'), 'wave', '🌀'],
    balloon: [L("El globus d'heli", 'El globo de helio', 'Helium balloon'), 'fly', '🎈', 'flies'],
    walrus: [L('La morsa de veu fonda', 'La morsa de voz grave', 'Deep-voiced walrus'), 'hop', '🎵', 'swims'],
    alien: [L("L'extraterrestre elèctric", 'El extraterrestre eléctrico', 'Electric alien'), 'glow', '⚡', 'flies'],
    lizard: [L('La sargantana del revés', 'La lagartija del revés', 'Backwards lizard'), 'spin', '🔄'],
    fish: [L('El peix de la peixera', 'El pez de la pecera', 'Goldfish in its bowl'), 'splash', '🫧', 'walks'],
    goat: [L('La cabra que bela', 'La cabra que bala', 'Bleating goat'), 'dance', '🎶'],
    gulls: [L('El cor de gavines', 'El coro de gaviotas', 'Seagull choir'), 'sing', '🎶', 'flies', 'sings'],
    disc: [L('El disc ratllat', 'El disco rayado', 'Scratched record'), 'spin', '🎵', 'walks', 'rolls'],
    snail: [L('El caragol calmós', 'El caracol calmoso', 'Slow snail'), 'wave', '💤'],
    megaphone: [L('El megàfon cridaner', 'El megáfono gritón', 'Shouty megaphone'), 'hop', '💥'],
    hen: [L("La gallina d'òpera", 'La gallina de ópera', 'Opera hen'), 'sing', '🎶', 'walks', 'sings'],
  };
  const prizes = Object.keys(WHO).map((id) => {
    const [name, move, bit, ...traits] = WHO[id];
    return { id, name, draw: draw(id), ...(traits.length ? { traits } : {}), trick(el, level) { W.bits(el, [bit], level === 3 ? 7 : 4, { up: true }); return W.make(move, el); } };
  });

  // ---------- The lighthouse on the land: a lamp on a rock; a small one; with its aerial; with its balconies full and the waves going out ----------
  const RED = '#ff5a4d', WHITE = '#fffaf0', GLASS = '#fff3b0';
  const rock = (w) => p(`M${85 - w} 146 Q${85 - w - 4} 130 ${85 - w * 0.7} 130 Q${85 - w * 0.5} 118 ${85 - w * 0.2} 123 Q${85 + w * 0.1} 114 ${85 + w * 0.45} 123 Q${85 + w * 0.75} 122 ${85 + w * 0.8} 132 Q${85 + w + 5} 134 ${85 + w} 146 Z`, '#a9a4c4') + f(`M${85 - w * 0.6} 133 q8 -8 20 -6 q-8 4 -12 9 z M${85 + w * 0.2} 127 q10 -6 18 -1 q-8 2 -12 7 z`, '#fff', 0.4);
  // Its head: the lamp room with the eyes, and the mouth in the red below
  function headOf(x, y, k, awake, all) {
    const e = awake ? `<circle cx="-11" cy="-6" r="7.500" fill="#fff" ${o(3)}/><circle cx="11" cy="-6" r="7.500" fill="#fff" ${o(3)}/><circle cx="-10" cy="-5" r="3.800" fill="${INK}"/><circle cx="10" cy="-5" r="3.800" fill="${INK}"/>` : shut(-10, -6, 6) + shut(10, -6, 6);
    return `<g transform="translate(${x} ${y}) scale(${k})">${p('M-24 10 L-22 -18 H22 L24 10 Z', GLASS)}${p('M-28 -17 Q0 -50 28 -17 Z', RED)}${e}${p('M-32 10 H32 V19 H-32 Z', '#5b6bd6', 3.6)}${p('M-25 19 H25 L28 48 H-28 Z', RED)}${awake ? laugh(0, 25, all ? 17 : 12) : smile(0, 30, 9)}${cheek(-19, 28, 4)}${cheek(19, 28, 4)}</g>`;
  }
  const waves = (x, y, a, n = 2) => Array.from({ length: n }, (_, i) => { const r = 13 + i * 11; return l(`M${x - r} ${y - r * 0.7} q${-r * 0.55} ${r * 0.7} 0 ${r * 1.4} M${x + r} ${y - r * 0.7} q${r * 0.55} ${r * 0.7} 0 ${r * 1.4}`, 4, a); }).join('');
  const small = (id, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${ART[id][0]}</g>`;
  function landmark({ have, total, gold }) {
    const big = have >= 6, all = have >= total, bulb = gold && gold >= total ? '#ffd23f' : '#ff3b5c';
    if (!have) // only a lamp on a rock, asleep
      return `<svg viewBox="0 0 170 146">${rock(52)}${l('M85 122 V92', 8)}${l('M85 122 V92', 3, '#9aa7c7')}${p('M70 92 L73 66 H97 L100 92 Z', GLASS)}${p('M66 66 Q85 42 104 66 Z', RED)}${shut(79, 78, 4.4)}${shut(92, 78, 4.4)}${l('M81 86 q4 3 8 0', 3)}${l('M112 58 h10 l-10 11 h10 M128 38 h8 l-8 9 h8', 3.6, '#5b6bd6')}</svg>`;
    if (!big) return `<svg viewBox="0 0 170 146">${rock(58)}${p('M64 100 H106 L110 126 Q85 132 60 126 Z', WHITE)}${p('M79 128 V116 Q85 108 91 116 V128 Z', '#5b6bd6', 3)}${headOf(85, 54, 0.98, true, false)}</svg>`;
    const y = all ? 42 : 48, top = y + 34, aerial = l(`M85 ${y - 24} V6`, 4) + l(`M77 ${y - 27} L85 10 L93 ${y - 27}`, 2.6) + c(85, 7, 5, bulb, 3);
    const lit = all ? '#ffe27a' : '#7bdff2', band = p(`M${64} ${top + 22} H106 L107 ${top + 34} H63 Z`, RED, 3);
    const deck = (yy, w) => p(`M${85 - w} ${yy} H${85 + w} V${yy + 7} H${85 - w} Z`, '#5b6bd6', 3) + l(`M${85 - w + 4} ${yy} v-9 M${85 + w - 4} ${yy} v-9 M${85 - w + 1} ${yy - 9} h9 M${85 + w - 10} ${yy - 9} h9`, 3);
    return `<svg viewBox="0 0 170 146">${rock(all ? 72 : 64)}${all ? waves(85, 9, '#4ea8de', 3) : waves(85, 9, '#4ea8de', 1)}${aerial}${p(`M67 ${top} H103 L112 130 Q85 137 58 130 Z`, WHITE)}${band}${[[76, 0], [94, 0]].map(([x]) => c(x, top + 14, 4.6, lit, 3)).join('')}${p('M77 133 V121 Q85 111 93 121 V133 Z', '#5b6bd6', 3)}${headOf(85, y, 0.72, true, all)}` +
      `${deck(top + 42, all ? 46 : 31)}${all ? small('hen', 38, 88, 0.32) + small('walrus', 101, 87, 0.33) + small('balloon', 7, 58, 0.36) + p('M132 138 q18 8 34 0 l-3 8 h-28 z', '#ff9f1c', 3) + l('M148 137 V108', 3.4) + p('M151 110 Q168 122 151 132 Z', '#ff8fc4', 3) + p('M145 112 Q130 124 145 132 Z', '#7bdff2', 3) : ''}</svg>`;
  }

  W.add({
    id: 'radio', name: L('El far de la ràdio', 'El faro de la radio', 'The radio lighthouse'), landmark, prizes, mount: 'scene',
    own: { INK, ART, BOX, RED, WHITE, GLASS, L },
    ground: ['#e9c98f', '#5a4a6e'],
    // Two visitors at the sides, in the sea or by the coast; the third on the doorstep of the lighthouse
    spots: { up: [[9.5, 63], [90.5, 63], [50, 65]], side: [[6, 41], [94, 41], [50, 84]] },
    words: {
      next: [L('Fes un teatre a la ràdio i vendrà!', '¡Haz un teatro en la radio y vendrá!', 'Make a radio play and it will come!'), L('Un altre teatre i aprèn el seu truc!', '¡Otro teatro y aprende su truco!', 'One more play and it learns its trick!'), L('Llegiu-ne un entre dues i serà daurat!', '¡Leed uno entre dos y será dorado!', 'Read one with somebody and it turns golden!'), L('És daurat!', '¡Es dorado!', 'It is golden!')],
      play: L('A la ràdio!', '¡A la radio!', 'To the radio!'),
      steps: ['📖', '🎙️', '🎁'],
    },
  });
})();
