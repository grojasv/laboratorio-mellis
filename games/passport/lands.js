// The land of a book: every book the family stamps becomes a small floating land. The game (games/passport/) builds it before her eyes, and
// the ship of the island (world/corners/passport-scene.js) sails to it. Everything comes from what the book already keeps:
//   its cover stands in the middle as a giant book, and its colour is the ground; each sticker is a thing that answers a finger (THING);
//   whoever read it looks out from behind the book, with the face they gave it.
// It reads a book and never writes it. An old or odd one (no stickers, no cover, no title) has a land too.
//   BOOK_LANDS.sketch() → the land that is still to come, in pencil: it draws itself and rubs itself out
//   BOOK_LANDS.make(book, family) → element      .open(land, on)      .act(land, tag) → what that thing does      .all(land, tag) → the whole land does it
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const FACES = [
    { e: '🥱', name: L('Avorrit', 'Aburrido', 'Boring') },
    { e: '😐', name: L('Normalet', 'Normalito', 'So-so') },
    { e: '🙂', name: L('Bé', 'Bien', 'Good') },
    { e: '😃', name: L('Molt xulo', 'Muy chulo', 'Really cool') },
    { e: '🤩', name: L('Increïble!', '¡Increíble!', 'Amazing!') },
  ];
  const TAGS = [
    { id: 'funny', e: '😂', name: L('Divertit', 'Divertido', 'Funny') },
    { id: 'scary', e: '😱', name: L('Fa por', 'Da miedo', 'Scary') },
    { id: 'sad', e: '😢', name: L('Trist', 'Triste', 'Sad') },
    { id: 'sweet', e: '🥰', name: L('Tendre', 'Tierno', 'Sweet') },
    { id: 'wow', e: '🤯', name: L('Sorprenent', 'Sorprendente', 'Surprising') },
    { id: 'adventure', e: '🐉', name: L('Aventura', 'Aventura', 'Adventure') },
    { id: 'magic', e: '🪄', name: L('Màgic', 'Mágico', 'Magic') },
    { id: 'learn', e: '🧠', name: L('Aprens coses', 'Aprendes cosas', 'You learn things') },
    { id: 'animals', e: '🐾', name: L('Animals', 'Animales', 'Animals') },
  ];
  // The family's medals, worked out from the books every time: the ship wears them as flags
  const MEDALS = [
    { id: 'first', e: '🎫', name: L('Primer segell', 'Primer sello', 'First stamp'), ok: (b) => b.length >= 1 },
    { id: 'five', e: '🥉', name: L('5 llibres', '5 libros', '5 books'), ok: (b) => b.length >= 5 },
    { id: 'ten', e: '🥈', name: L('10 llibres', '10 libros', '10 books'), ok: (b) => b.length >= 10 },
    { id: 'twenty', e: '🥇', name: L('20 llibres', '20 libros', '20 books'), ok: (b) => b.length >= 20 },
    { id: 'family', e: '👨‍👩‍👧‍👧', name: L('Llibre de família', 'Libro de familia', 'Family book'), ok: (b) => b.some((x) => Object.keys(x.readers || {}).length >= 3) },
    { id: 'polyglot', e: '🌍', name: L('Poliglotes', 'Políglotas', 'Language stars'), ok: (b) => new Set(b.map((x) => x.lang).filter(Boolean)).size >= 3 },
    { id: 'feelings', e: '🎭', name: L('Totes les emocions', 'Todas las emociones', 'All the feelings'), ok: (b) => ['funny', 'scary', 'sad', 'sweet'].every((t) => b.some((x) => (x.tags || []).includes(t))) },
  ];
  // Whatever was saved, in the shape the rest reads. The books stay as they are: this is only how they are looked at
  const FAMILY = [{ id: 'm1', e: '👧', name: '' }, { id: 'm2', e: '👧🏻', name: '' }, { id: 'm3', e: '👩', name: '' }, { id: 'm4', e: '👨', name: '' }];
  const books = () => { const l = M.store.get('mellis.passport.books', []); return Array.isArray(l) ? l.filter((b) => b && typeof b === 'object') : []; };
  const family = () => { const f = M.store.get('mellis.passport.family', null), l = Array.isArray(f) ? f.filter((m) => m && m.id) : []; return l.length ? l : FAMILY; };
  const tagsOf = (b) => [...new Set(Array.isArray(b.tags) ? b.tags : [])].filter((t) => TAGS.some((x) => x.id === t)).slice(0, 3);
  const readersOf = (b, fam) => (fam || family()).filter((m) => b.readers && FACES[b.readers[m.id]]).map((m) => ({ ...m, face: b.readers[m.id] }));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isColor = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
  const cover = (b) => (/^data:image\//.test(b.cover || '') ? `<img src="${esc(b.cover)}" alt="" draggable="false">` : `<span class="bl-emoji" style="background:${isColor(b.color) ? b.color : '#9b5de5'}">${esc(b.emoji || '📖')}</span>`);

  // ---------- The drawings: 100 × 100, the feet at 100. data-m: what moves when it is tapped ----------
  const INK = '#3a3a5c', line = (w = 4, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w = 4) => `<path d="${d}" fill="${fill}" ${w ? line(w) : ''}/>`, S = (d, c = INK, w = 4) => `<path d="${d}" fill="none" ${line(w, c)}/>`;
  const O = (x, y, a, b, fill, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${w ? line(w) : ''}/>`, C = (x, y, r, fill, w = 4) => O(x, y, r, r, fill, w);
  const R = (x, y, a, b, r, fill, w = 4) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${fill}" ${w ? line(w) : ''}/>`;
  const mv = (s, x = 50, y = 100) => `<g data-m style="transform-origin:${x}px ${y}px">${s}</g>`;
  const eye = (x, y, r = 4) => C(x, y, r, INK, 0) + C(x + r * 0.32, y - r * 0.36, r * 0.36, '#fff', 0);
  const DRAW = {
    funny: P('M2 100 Q6 18 50 18 Q94 18 98 100 Z', '#ffd23f') + P('M14 60 Q24 28 50 26 Q34 40 30 62 Z', '#ffe88a', 0) + S('M50 18 q-2 -10 -10 -10 M50 18 q2 -12 12 -12 M50 18 V4', '#4fb83a', 5) + S('M24 52 l12 -7 l-10 -4 M76 52 l-12 -7 l10 -4', INK, 4.6) + O(20, 64, 6, 4, '#ff9f6b', 0) + O(80, 64, 6, 4, '#ff9f6b', 0) + mv(P('M28 60 H72 Q72 92 50 92 Q28 92 28 60 Z', '#a8324f') + P('M36 82 Q50 70 64 82 Q58 90 50 90 Q42 90 36 82 Z', '#ff7899', 0) + P('M32 60 H68 V67 H32 Z', '#fff', 2.4), 50, 60),
    scary: P('M22 100 L16 44 H78 L82 100 Z', '#7a5a9e') + P('M8 46 L30 16 L40 26 L58 2 L66 24 L90 44 Z', '#4a3a6e') + S('M24 70 l8 0 M66 84 h10 M22 86 h8', '#5b4480', 4) + mv(C(33, 58, 9, '#ffe27a') + C(63, 58, 9, '#ffe27a') + O(34, 59, 3, 6, INK, 0) + O(62, 59, 3, 6, INK, 0), 48, 58) + P('M36 100 V84 Q36 74 48 74 Q60 74 60 84 V100 Z', '#2f2447') + P('M37 84 l5 7 l6 -7 l6 7 l5 -7', '#fff', 2.6) + S('M76 22 q10 -6 18 2 M94 24 V40', '#4a3a6e', 4),
    sad: O(50, 88, 48, 12, '#4fb8ff') + O(50, 86, 34, 6, '#a9e0ff', 0) + mv(P('M22 48 Q6 46 8 32 Q12 22 22 24 Q26 6 46 10 Q60 0 72 14 Q88 14 90 30 Q92 48 74 48 Z', '#c3cee4') + S('M36 24 l7 -3 M64 24 l-7 -3', INK, 3) + eye(40, 31) + eye(60, 31) + S('M44 42 q6 -6 12 0', INK, 3), 50, 48) + [[28, 60], [44, 66], [60, 60], [74, 66]].map(([x, y]) => P(`M${x} ${y - 6} q6 8 0 10 q-6 -2 0 -10 z`, '#3aa0ff', 2.4)).join('') + S('M18 90 q6 4 12 0 M64 92 q6 4 12 0', '#fff', 3),
    sweet: P('M8 100 Q-6 84 10 74 Q8 58 26 60 Q34 46 50 54 Q66 46 74 60 Q92 58 90 74 Q106 84 92 100 Z', '#ffc2dd') + P('M12 96 Q50 84 88 96 L92 100 H8 Z', '#ff9cc8', 0) + S('M32 76 q6 6 12 0 M56 76 q6 6 12 0 M44 86 q6 6 12 0', INK, 3.6) + O(28, 84, 5, 3.4, '#ff7eb0', 0) + O(72, 84, 5, 3.4, '#ff7eb0', 0) + mv(P('M50 54 C10 28 24 0 50 18 C76 0 90 28 50 54 Z', '#ff4d6d') + P('M30 20 Q32 13 39 13', 'none', 0) + S('M31 24 q1 -8 8 -9', '#ffb3c4', 4), 50, 54),
    wow: P('M10 54 H90 L84 100 H16 Z', '#3a86ff') + P('M42 54 H58 L56 100 H44 Z', '#ffd23f', 3) + O(32, 74, 7, 8, '#fff', 3) + O(68, 74, 7, 8, '#fff', 3) + eye(32, 75, 3.6) + eye(68, 75, 3.6) + O(50, 88, 6, 7, '#a8324f', 3) + mv(R(4, 38, 92, 17, 4, '#5a9bff') + P('M42 38 H58 V55 H42 Z', '#ffd23f', 3) + P('M50 38 Q22 36 26 20 Q38 14 50 38 Q62 14 74 20 Q78 36 50 38 Z', '#ff5d8f'), 88, 50),
    adventure: P('M0 100 L26 30 L42 48 L60 12 L100 100 Z', '#a98f78') + P('M60 12 L74 42 L64 38 L56 46 L48 36 Z', '#fff', 3) + S('M18 70 l8 -10 M82 76 l-8 -10', '#8a7260', 4) + S('M60 14 V-4', INK, 4) + P('M60 -6 L78 0 L60 7 Z', '#e5383b', 3) + P('M28 100 V80 Q28 58 50 58 Q72 58 72 80 V100 Z', '#3d2f45') + mv(P('M34 100 V84 Q34 70 50 70 Q66 70 66 84 V100 Z', '#4fc96a') + P('M38 73 l-5 -9 l11 4 M62 73 l5 -9 l-11 4', '#ffd23f', 3) + C(43, 80, 5, '#fff', 2.6) + C(57, 80, 5, '#fff', 2.6) + eye(43, 81, 2.6) + eye(57, 81, 2.6) + O(50, 92, 9, 5, '#9be8a8', 2.6) + C(47, 91, 1.4, INK, 0) + C(53, 91, 1.4, INK, 0), 50, 100),
    magic: P('M36 100 Q42 74 36 54 H64 Q58 74 64 100 Z', '#fff3dc') + eye(44, 72) + eye(56, 72) + S('M44 80 q6 6 12 0', INK, 3) + mv(P('M2 56 Q4 12 50 10 Q96 12 98 56 Q76 64 50 62 Q24 64 2 56 Z', '#b15cf0') + C(28, 36, 8, '#ffe27a', 3) + C(52, 26, 7, '#ffe27a', 3) + C(74, 40, 9, '#ffe27a', 3) + C(48, 48, 5, '#ffe27a', 3), 50, 60) + S('M8 74 v10 M3 79 h10 M90 78 v8 M86 82 h8', '#ffd23f', 3.6),
    learn: P('M30 100 L36 40 H64 L70 100 Z', '#fff') + P('M34 60 H66 L67.500 74 H32.500 Z M31 88 H69 L70 100 H30 Z', '#ff6b6b', 3.4) + R(28, 34, 44, 9, 3, '#5a6fd0') + mv(S('M20 12 L8 6 M18 26 H4 M80 12 L92 6 M82 26 H96', '#ffb300', 5) + C(50, 16, 17, '#ffe45c') + S('M44 24 L46 12 L50 20 L54 12 L56 24', '#ff9f1c', 3), 50, 18) + R(41, 28, 18, 8, 2, '#8b93b8', 3) + eye(44, 52, 3.4) + eye(56, 52, 3.4) + P('M44 100 V92 Q44 86 50 86 Q56 86 56 92 V100 Z', '#5a6fd0', 3),
    animals: P('M42 100 Q46 74 40 58 H60 Q54 74 58 100 Z', '#b9743f') + P('M18 64 Q-4 58 6 40 Q2 20 24 20 Q34 0 54 8 Q76 0 82 22 Q102 28 94 46 Q98 64 76 64 Q50 74 18 64 Z', '#5bbf5f') + mv(P('M16 34 L18 24 L26 30 Z M40 34 L38 24 L30 30 Z', '#ff9f45', 2.6) + C(28, 39, 11, '#ff9f45', 3) + eye(24, 38, 2.4) + eye(32, 38, 2.4) + O(28, 44, 2.6, 2, INK, 0), 28, 52) + mv(C(47, 14, 5, '#a8b8c5', 2.6) + C(67, 14, 5, '#a8b8c5', 2.6) + C(57, 22, 11, '#a8b8c5', 3) + eye(53, 21, 2.4) + eye(61, 21, 2.4) + O(57, 26, 3, 4, INK, 0), 57, 34) + mv(C(74, 48, 11, '#ffe45c', 3) + eye(71, 46, 2.4) + eye(78, 46, 2.4) + P('M71 50 h8 l-4 6 z', '#ff8a3d', 2.4) + S('M74 37 v-5', INK, 2.6), 74, 60),
    // where she chose no sticker: a tree with pages for leaves
    tree: P('M44 100 Q48 70 44 52 H56 Q52 70 56 100 Z', '#b9743f') + mv([[50, 22, 0], [28, 34, -50], [72, 34, 50], [36, 50, -80], [64, 50, 80], [38, 16, -25], [62, 16, 25]].map(([x, y, r], i) => `<g transform="rotate(${r} ${x} ${y})">${R(x - 11, y - 14, 22, 28, 3, ['#fff8e6', '#ffe9b0', '#fff8e6'][i % 3], 3)}${S(`M${x - 5} ${y - 5} h10 M${x - 5} ${y + 1} h10 M${x - 5} ${y + 7} h6`, '#b7b2cf', 2.4)}</g>`).join(''), 50, 60),
  };
  // what flies out of each thing, how it crosses the whole land (fall, rise, cross) and how it sounds
  const THING = {
    funny: { bits: ['😂', '😆'], all: ['😂', '😆', '😂'], way: 'rise', play: () => [740, 660, 740, 620, 740, 580].forEach((n, i) => W.note(n, i * 0.13, 0.12, 'triangle', 0.15, n * 0.8)), move: [[0, 0], [0, 4, 1.05, 1.3], [0, 0, 1, 0.7], [0, 4, 1.05, 1.3], [0, 0, 1, 0.7], [0, 4, 1.05, 1.3], [0, 0]] },
    scary: { bits: ['🦇', '👻'], all: ['🦇', '👻', '🦇'], way: 'cross', dark: 1, play: () => { W.note(330, 0, 1.1, 'sine', 0.16, 150); W.note(520, 0.5, 0.8, 'triangle', 0.07, 780); }, move: [[0, 0], [0, 0, 1, 0.1], [0, 0], [0, 0, 1, 0.1], [0, 0, 1.25, 1.25], [0, 0]] },
    sad: { bits: ['💧'], all: ['💧', '💧', '💙'], way: 'fall', play: () => [880, 740, 990, 830, 700].forEach((n, i) => W.note(n, i * 0.18, 0.14, 'sine', 0.09, n * 0.6)), move: [[0, 0], [-6, 0], [6, 0], [-6, 0], [6, 0], [0, 0]] },
    sweet: { bits: ['💗', '💛'], all: ['💗', '💛', '💙'], way: 'rise', play: () => [392, 494, 587, 784].forEach((n, i) => W.note(n, i * 0.16, 0.45, 'sine', 0.12)), move: [[0, 0], [0, -6, 1.16, 1.16], [0, 0], [0, -6, 1.16, 1.16], [0, 0]] },
    wow: { bits: ['🎉', '🧦', '🍩', '🐸', '⭐'], all: ['🎉', '⭐', '🎈', '🍩'], way: 'fall', play: () => { W.note(170, 0, 0.45, 'sine', 0.22, 880); [784, 988, 1319].forEach((n, i) => W.note(n, 0.4 + i * 0.08, 0.3, 'triangle', 0.13)); }, move: [[0, 0], [0, 3, 1.04, 0.8], [0, -44, 1, 1, 26], [0, -36, 1, 1, 14], [0, 0]] },
    adventure: { bits: ['🔥'], all: ['🐉', '🔥'], way: 'cross', play: () => { W.note(110, 0, 0.7, 'sawtooth', 0.08, 70); [392, 523, 659].forEach((n, i) => W.note(n, 0.55 + i * 0.12, 0.22, 'square', 0.05)); }, move: [[0, 0], [0, -14, 1.3, 1.3], [0, -10, 1.4, 1.25], [0, -14, 1.3, 1.3], [0, 0]] },
    magic: { bits: ['✨', '⭐'], all: ['✨', '⭐', '🌟'], way: 'rise', play: () => [659, 784, 988, 1175, 1568].forEach((n, i) => W.note(n, i * 0.1, 0.6, 'sine', 0.09)), move: [[0, 0], [0, -26, 1, 1, -8], [0, -30, 1, 1, 8], [0, -26, 1, 1, -4], [0, 0]] },
    learn: { bits: ['💡', '❗'], all: ['💡', '🌍', '🔭', '🦴'], way: 'rise', play: () => [523, 659, 784, 1047].forEach((n, i) => W.note(n, i * 0.12, 0.3, 'triangle', 0.14)), move: [[0, 0], [0, 0, 1.3, 1.3], [0, 0, 0.9, 0.9], [0, 0, 1.3, 1.3], [0, 0]] },
    animals: { bits: ['🐾'], all: ['🐈', '🐕', '🐇', '🐢'], way: 'cross', play: () => { W.note(620, 0, 0.2, 'triangle', 0.15, 880); W.note(300, 0.3, 0.16, 'square', 0.05, 200); W.note(1175, 0.55, 0.12, 'sine', 0.12, 1568); W.note(1175, 0.72, 0.12, 'sine', 0.12, 1568); }, move: [[0, 0], [0, -14], [0, 0], [0, -14], [0, 0]] },
    tree: { bits: ['📄', '🍃'], all: ['📄', '🍃'], way: 'fall', play: () => [330, 294, 330].forEach((n, i) => W.note(n, i * 0.12, 0.16, 'sine', 0.1, n * 1.5)), move: [[0, 0, 1, 1, -5], [0, 0, 1, 1, 5], [0, 0, 1, 1, -5], [0, 0]] },
  };

  const CSS = `
  .bl { position: relative; container-type: inline-size; aspect-ratio: 360 / 250; width: 100%; --ground: #7ed957; }
  .bl > * { position: absolute; }
  .bl-soil { inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  .bl button { background: none; border: 0; padding: 0; line-height: 0; -webkit-tap-highlight-color: transparent; touch-action: none; }
  .bl-t { width: 27%; height: 38.900%; transform-origin: 50% 100%; }
  .bl button.bl-t:active, .bl button.bl-book:active { transform: none; }
  .bl-t svg { width: 100%; height: 100%; overflow: visible; display: block; }
  .bl-t.a { left: 5%; top: 32.500%; } .bl-t.b { left: 68%; top: 32.500%; } .bl-t.b.low { left: 70%; top: 38.500%; width: 23%; height: 33%; } .bl-t.c { left: 73.500%; top: -3%; width: 20.600%; height: 29.600%; }
  .bl-islet { left: 70.500%; top: 23.500%; width: 26.500%; height: 9%; pointer-events: none; overflow: visible; }
  .bl .bl-book { left: 37.500%; top: 22.500%; width: 25%; height: 48%; perspective: 90cqw; }
  .bl-book > * { position: absolute; inset: 0; border: max(2px, 1cqw) solid ${INK}; border-radius: .8cqw 2cqw 2cqw .8cqw; box-sizing: border-box; overflow: hidden; }
  .bl-in { background: linear-gradient(90deg, #e9dcc0, #fff8e6 16%); display: grid; place-content: center; place-items: center; font-size: 6.600cqw; line-height: 1.2; }
  .bl-back { transform: translate(6%, 2.500%); background: #fff8e6; }
  .bl-cover { transform-origin: 0 50%; transition: transform .6s cubic-bezier(.3, 1.3, .5, 1); background: #fff; }
  .bl.open .bl-cover { transform: rotateY(-126deg); }
  .bl-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .bl-emoji { width: 100%; height: 100%; display: grid; place-items: center; font-size: 14cqw; line-height: 1; }
  .bl-cover::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0, 0, 0, .25), transparent 9%, rgba(255, 255, 255, .25) 13%, transparent 20%); }
  .bl-who { left: 0; right: 0; top: 23%; height: 0; display: flex; justify-content: center; gap: .6cqw; }
  .bl .bl-who button { display: block; width: 12cqw; height: 17cqw; margin-top: -1cqw; font-size: 9cqw; line-height: 1; text-align: center; transform: translateY(12%) scale(.8); opacity: 0; transition: transform .5s cubic-bezier(.3, 1.6, .5, 1), opacity .15s; pointer-events: none; }
  .bl.open .bl-who button { transform: translateY(-96%); opacity: 1; pointer-events: auto; }
  .bl-who i { display: block; font-style: normal; font-size: 7cqw; line-height: .95; }
  .bl-who.many button { margin-inline: -1.5cqw; }
  .bl-dark { inset: -6% -3%; border-radius: 50%; background: radial-gradient(closest-side, rgba(32, 18, 66, .84) 62%, rgba(32, 18, 66, 0)); opacity: 0; transition: opacity .5s; pointer-events: none; }
  .bl.dark .bl-dark { opacity: 1; }
  .bl-fx { inset: 0; pointer-events: none; }
  .bl-fx b { position: absolute; font-size: 8cqw; line-height: 1; font-weight: 400; }
  .bl-sketch > div { overflow: hidden; pointer-events: none; animation: bl-sk1 12s linear infinite both; } .bl-sketch > div > svg { display: block; width: 100%; height: 100%; overflow: visible; animation: bl-sk2 12s linear infinite both; }
  @keyframes bl-sk1 { 0% { transform: translateX(-101%); } 7.500%, 54% { transform: none; } 60%, 100% { transform: translateX(101%); } } @keyframes bl-sk2 { 0% { transform: translateX(101%); } 7.500%, 54% { transform: none; } 60%, 100% { transform: translateX(-101%); } }
  .bl-sketch svg { color: #57548c; } [data-night=yes] .bl-sketch svg { color: #e6e4ff; } .bl-sketch svg * { fill: none; } .bl-sketch svg [stroke] { stroke: currentColor; stroke-dasharray: 7 6; stroke-width: 3.4; } .bl-sketch svg [fill="${INK}"]:not([stroke]) { fill: currentColor; }
  .bl-sketch .g { left: 0; top: 54%; width: 100%; height: 48%; } .bl-sketch .a { left: 5%; top: 32.500%; } .bl-sketch .b { left: 68%; top: 32.500%; } .bl-sketch .c { left: 73%; top: -3%; width: 20%; height: 29%; } .bl-sketch .k { left: 37.500%; top: 22.500%; width: 25%; height: 48%; } .bl-sketch .a, .bl-sketch .b { width: 27%; height: 38.900%; }
  .bl-sketch > i { left: 0; top: 0; width: 100%; height: 100%; font-style: normal; font-size: 13cqw; line-height: 1; pointer-events: none; animation: bl-pen 12s linear infinite both; } .bl-sketch > i > span { position: absolute; left: 0; top: 0; margin-top: -11cqw; transform: scaleX(-1); transform-origin: 50% 50%; }
  @keyframes bl-pen { 0% { transform: translate(0, 72%); } 7.500% { transform: translate(100%, 72%); } 8.300% { transform: translate(5%, 60%); } 15.800% { transform: translate(32%, 60%); } 16.600% { transform: translate(37%, 50%); } 24.100% { transform: translate(62%, 50%); } 25% { transform: translate(68%, 60%); } 32.500% { transform: translate(95%, 60%); } 33.300% { transform: translate(73%, 18%); } 40.800%, 50% { transform: translate(93%, 18%); }
    54% { transform: translate(0, 72%); } 60% { transform: translate(100%, 72%); } 62.300% { transform: translate(5%, 60%); } 68.300% { transform: translate(32%, 60%); } 70.600% { transform: translate(37%, 50%); } 76.600% { transform: translate(62%, 50%); } 79% { transform: translate(68%, 60%); } 85% { transform: translate(95%, 60%); } 87.300% { transform: translate(73%, 18%); } 93.300% { transform: translate(93%, 18%); } 100% { transform: translate(0, 72%); } }
  .bl-sketch > u { left: 42%; top: 33%; width: 16%; aspect-ratio: 1; box-sizing: border-box; border: max(3px, 1cqw) solid ${INK}; border-radius: 50%; background: #ffd23f; color: ${INK}; display: grid; place-items: center; font: 700 11cqw/1 inherit; font-size: 11cqw; line-height: 1; text-decoration: none; animation: bl-plus 1.6s ease-in-out infinite alternate; } @keyframes bl-plus { to { transform: scale(1.1); } }
  @media (prefers-reduced-motion: reduce) { .bl-sketch > div, .bl-sketch > div > svg, .bl-sketch > u { animation: none; } .bl-sketch > i { display: none; } }`;
  function style() { if (document.getElementById('bl-css')) return; const s = document.createElement('style'); s.id = 'bl-css'; s.textContent = CSS; document.head.append(s); }

  // The most vivid colour of a cover's photo, light enough to be a ground. Kept only while the page is open
  const seen = new Map();
  function tone(b) {
    if (!/^data:image\//.test(b.cover || '')) return Promise.resolve(b.color);
    const key = b.cover.length + b.cover.slice(-60);
    if (!seen.has(key)) seen.set(key, new Promise((ok) => {
      const img = new Image();
      img.onerror = () => ok(b.color);
      img.onload = () => {
        try {
          const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 12; g.drawImage(img, 0, 0, 12, 12);
          const d = g.getImageData(0, 0, 12, 12).data, bins = {};
          for (let i = 0; i < d.length; i += 4) {
            const [r, q, u] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], hi = Math.max(r, q, u), lo = Math.min(r, q, u), v = hi - lo;
            if (v < 0.12) continue;
            const h = Math.round(((hi === r ? ((q - u) / v + 6) % 6 : hi === q ? (u - r) / v + 2 : (r - q) / v + 4) * 60) / 24) * 24 % 360;
            bins[h] = (bins[h] || 0) + v;
          }
          const best = Object.keys(bins).sort((x, y) => bins[y] - bins[x])[0];
          ok(best === undefined ? '#b9c3dd' : `hsl(${best} 68% 62%)`);
        } catch (e) { ok(b.color); }
      };
      img.src = b.cover;
    }));
    return seen.get(key);
  }
  // the ground: a slice of land that floats, with its earth and roots under it
  const soil = `<svg class="bl-soil" viewBox="0 0 360 250" aria-hidden="true">${P('M16 178 Q40 206 78 212 Q96 240 126 226 Q150 262 184 246 Q214 254 232 226 Q262 236 284 210 Q322 204 344 178 Z', '#a8764c')}${P('M60 200 Q110 216 180 214 Q250 216 300 200 Q250 226 180 226 Q100 226 60 200 Z', '#8a5c3a', 0)}${[[96, 218, 5], [150, 234, 6], [212, 230, 5], [262, 214, 4]].map(([x, y, r]) => O(x, y, r, r * 0.7, '#d9b48a', 0)).join('')}<path d="M10 176 Q14 146 180 144 Q346 146 350 176 Q346 206 180 208 Q14 206 10 176 Z" style="fill:var(--ground)" ${line(4)}/><ellipse cx="180" cy="176" rx="168" ry="30" fill="#fff" opacity=".2"/><path d="M34 172 Q60 152 180 151 Q300 152 326 172 Q300 160 180 160 Q60 160 34 172 Z" fill="#fff" opacity=".35"/>${[[50, 190], [122, 200], [246, 198], [306, 188]].map(([x, y], i) => C(x, y, 3.4, ['#fff', '#ffe27a'][i % 2], 0) + S(`M${x} ${y + 4} v5`, '#3f8f4a', 2.4)).join('')}</svg>`;
  const islet = `<svg class="bl-islet" viewBox="0 0 96 24" preserveAspectRatio="none" aria-hidden="true">${P('M4 8 Q20 22 48 23 Q76 22 92 8 Z', '#a8764c')}<ellipse cx="48" cy="8" rx="45" ry="6.500" style="fill:var(--ground)" ${line(3.4)}/></svg>`;
  const svg = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${DRAW[id]}</svg>`;
  // what stands on the land, by its stickers: [thing, place]
  function things(b) { const t = tagsOf(b); return [[t[0] || 'tree', 'a'], [t[1] || 'tree', 'b'], ...(t[2] ? [[t[2], 'c']] : [])]; }

  // The next book's land, not there yet: a pencil draws it piece by piece, turns round and rubs it out; the next time with other things
  function sketch() {
    style();
    const el = document.createElement('div'), ids = TAGS.map((t) => t.id), at = (c, s) => { el.querySelector('.' + c).innerHTML = s; };
    let n = 0;
    el.className = 'bl bl-sketch';
    el.innerHTML = `${['g', 'a', 'k', 'b', 'c'].map((c, i) => `<div class="${c}" style="animation-delay:${i}s"></div>`).join('')}<i><span>✏️</span></i><u>+</u>`;
    at('g', `<svg viewBox="0 136 360 118" aria-hidden="true">${P('M10 176 Q14 146 180 144 Q346 146 350 176 Q346 206 180 208 Q14 206 10 176 Z M16 178 Q40 206 78 212 Q96 240 126 226 Q150 262 184 246 Q214 254 232 226 Q262 236 284 210 Q322 204 344 178', 'none')}</svg>`);
    at('k', `<svg viewBox="0 0 90 120" aria-hidden="true">${R(4, 4, 80, 110, 6, 'none') + S('M14 6 V112')}</svg>`);
    const things = () => ['a', 'b', 'c'].forEach((c, i) => { at(c, svg(ids[(n + i * 4) % ids.length])); el.querySelectorAll(`.${c} > svg`).forEach((x) => { x.style.animationDelay = `${[1, 3, 4][i]}s`; }); });
    things(); el.querySelector('.k > svg').style.animationDelay = '2s';
    el.querySelector('.g').addEventListener('animationiteration', (e) => { if (e.target === e.currentTarget) { n++; things(); } });
    return el;
  }
  function make(b, fam) {
    style();
    const el = document.createElement('div'), who = readersOf(b, fam);
    el.className = 'bl';
    if (isColor(b.color)) el.style.setProperty('--ground', b.color);
    tone(b).then((c) => { if (c) el.style.setProperty('--ground', c); });
    const name = (t) => { const x = TAGS.find((y) => y.id === t); return x ? M.t(x.name) : '🌳'; };
    el.innerHTML = `${soil}${things(b).map(([t, at]) => `${at === 'c' ? islet : ''}<button type="button" class="bl-t ${at}${at === 'b' && tagsOf(b).length > 2 ? ' low' : ''}" data-tag="${t}" aria-label="${esc(name(t))}">${svg(t)}</button>`).join('')}
      <div class="bl-who${who.length > 5 ? ' many' : ''}">${who.map((m) => `<button type="button" data-face="${m.face}" aria-label="${esc(m.name || m.e)}"><i>${FACES[m.face].e}</i>${esc(m.e)}</button>`).join('')}</div>
      <button type="button" class="bl-book" aria-label="${esc(b.title || '📖')}"><span class="bl-back"></span><span class="bl-in">${tagsOf(b).map((t) => `<span>${TAGS.find((x) => x.id === t).e}</span>`).join('') || '📖'}</span><span class="bl-cover">${cover(b)}</span></button><div class="bl-dark"></div><div class="bl-fx"></div>`;
    el.addEventListener('click', (e) => {
      const t = e.target.closest('.bl-t'), h = e.target.closest('.bl-who button');
      if (t) act(el, t.dataset.tag, t);
      else if (h) { const f = +h.dataset.face; hop(h); W.note([220, 330, 440, 587, 784][f], 0, 0.3, 'triangle', 0.15, [180, 330, 494, 784, 1175][f]); M.speak(M.spoken(M.t(FACES[f].name)), M.lang); } else if (e.target.closest('.bl-book')) open(el);
    });
    return el;
  }
  const anim = (el, frames, o) => (M.calm || !el.animate ? null : el.animate(frames, { easing: 'ease-in-out', ...o }));
  const hop = (h) => anim(h, [{ translate: '0 0' }, { translate: '0 -30%' }, { translate: '0 0' }, { translate: '0 -14%' }, { translate: '0 0' }], { duration: 600 });
  // the cover opens and whoever read it looks out
  function open(el, on = !el.classList.contains('open')) {
    el.classList.toggle('open', on);
    [330, 440, 554, 659].slice(0, on ? 4 : 2).forEach((n, i) => W.note(on ? n : 440 - i * 110, i * 0.08, 0.16, 'triangle', 0.13));
    if (on) el.querySelectorAll('.bl-who button').forEach((h, i) => { h.style.transitionDelay = `${0.25 + i * 0.1}s`; if (h.dataset.face > 2) setTimeout(() => hop(h), 900 + i * 100); });
    else el.querySelectorAll('.bl-who button').forEach((h) => { h.style.transitionDelay = '0s'; });
  }
  // one thing does what it does
  function act(el, tag, at = el.querySelector(`.bl-t[data-tag="${tag}"]`)) {
    const t = THING[tag];
    if (!t || !at) return;
    t.play();
    W.bits(at, t.bits, 5, { up: true, y: 0.3 });
    at.querySelectorAll('[data-m]').forEach((g, i) => anim(g, t.move.map(([x, y, a = 1, b = a, r = 0]) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${a}, ${b})` })), { duration: 1300, delay: i * 130 }));
    anim(at, [{ transform: 'none' }, { transform: 'scale(1.06, .94)' }, { transform: 'scale(.97, 1.05)' }, { transform: 'none' }], { duration: 420 });
    if (t.dark) { el.classList.add('dark'); clearTimeout(el._dark); el._dark = setTimeout(() => el.classList.remove('dark'), 1700); }
  }
  // the whole land does it: everything on it moves, and what flies out crosses it from side to side
  function all(el, tag) {
    const t = THING[tag], fx = el.querySelector('.bl-fx');
    if (!t || !fx) return;
    const own = el.querySelector(`.bl-t[data-tag="${tag}"]`);
    if (own) act(el, tag, own); else t.play();
    if (t.dark) { el.classList.add('dark'); clearTimeout(el._dark); el._dark = setTimeout(() => el.classList.remove('dark'), 2600); }
    if (M.calm) return;
    const w = el.clientWidth, h = el.clientHeight, n = 11;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('b'), x = (0.06 + (i * 0.61803) % 0.88) * w, y = (0.12 + (i * 0.37) % 0.5) * h, d = i % 2 ? 1 : -1;
      b.textContent = t.all[i % t.all.length];
      const [from, to] = t.way === 'fall' ? [[x, -h * 0.1], [x + d * 14, h * 0.78]] : t.way === 'rise' ? [[x, h * 0.72], [x + d * 22, -h * 0.12]] : [[d > 0 ? -w * 0.12 : w * 1.02, y], [d > 0 ? w * 1.02 : -w * 0.12, y]];
      const turn = t.way === 'cross' ? `scaleX(${d > 0 ? -1 : 1})` : `rotate(${d * 24}deg)`, mid = [(from[0] + to[0]) / 2 + (t.way === 'cross' ? 0 : -d * 16), (from[1] + to[1]) / 2 - (t.way === 'cross' ? h * 0.09 : 0)];
      fx.append(b);
      const a = anim(b, [{ transform: `translate(${from[0]}px, ${from[1]}px) ${turn}`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${mid[0]}px, ${mid[1]}px) ${turn}`, opacity: 1, offset: 0.5 }, { opacity: 1, offset: 0.82 }, { transform: `translate(${to[0]}px, ${to[1]}px) ${turn}`, opacity: 0 }], { duration: 1500 + (i % 4) * 260, delay: i * 90, fill: 'backwards' });
      if (a) a.onfinish = () => b.remove(); else b.remove();
    }
    const move = tag === 'magic' ? [{ translate: '0 0' }, { translate: '0 -16%' }, { translate: '0 -12%' }, { translate: '0 -16%' }, { translate: '0 0' }] : [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }, { rotate: '0deg' }];
    el.querySelectorAll('.bl-t, .bl-book').forEach((x, i) => anim(x, move, { duration: tag === 'magic' ? 2600 : 900, delay: i * 70 }));
  }
  // a thing jumps out of the ground (she has just chosen its sticker, or the land rises for the first time)
  const rise = (x, i = 0) => anim(x, [{ transform: 'translateY(30%) scale(.1)', opacity: 0 }, { transform: 'translateY(-12%) scale(1.12, 1.18)', opacity: 1, offset: 0.6 }, { transform: 'scale(1.06, .92)', offset: 0.8 }, { transform: 'none' }], { duration: 620, delay: i * 170, fill: 'backwards' });

  window.BOOK_LANDS = { FACES, TAGS, MEDALS, books, family, tagsOf, readersOf, cover, svg, make, open, act, all, rise, style, sketch };
})();
