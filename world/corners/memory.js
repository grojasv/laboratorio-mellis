// La casa de l'arbre: the corner of the memory game on the island (docs/WORLD.md). Here, what the land and the game show:
// the drawings of Nou and her friends (games/memory/memory-art.js takes them from here), the prizes and the tree on the land.
// The run, the rope and what each one does to the walnut are in memory-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const st = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const line = `fill="none" ${st}`, fine = `fill="none" ${thin}`;
  // class="eyes" is for the game, whose hosts blink; a prize stands alone, with no classes (bare)
  const eyes = (l, r, y, s = 4.6) => `<g class="eyes"><circle cx="${l}" cy="${y}" r="${s}" fill="${INK}"/><circle cx="${r}" cy="${y}" r="${s}" fill="${INK}"/>` +
    `<circle cx="${l + 1.5}" cy="${y - 1.7}" r="${s * .36}" fill="#fff"/><circle cx="${r + 1.5}" cy="${y - 1.7}" r="${s * .36}" fill="#fff"/></g>`;
  const cheeks = (l, r, y) => `<circle cx="${l}" cy="${y}" r="4.6" fill="#ff8fb4" opacity=".65"/><circle cx="${r}" cy="${y}" r="4.6" fill="#ff8fb4" opacity=".65"/>`;
  const smile = (x, y, w = 6) => `<path d="M${x - w} ${y} q${w} ${w * .9} ${w * 2} 0" ${fine}/>`;
  const bare = (s) => s.replace(/ class="[^"]*"/g, '');

  // ---------- Nou (0 0 120 110) and her friends (0 0 100 100, their feet on the bottom edge) ----------
  const NOU = `
    <g class="tail"><path d="M70 96 C104 98 120 70 108 44 C98 22 72 22 70 42 C68 56 88 54 90 66 C92 80 76 84 70 96 Z" fill="#c8733a" ${st}/>
      <path d="M96 40 C104 50 104 64 96 72" fill="none" stroke="#e9a46a" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="52" cy="80" rx="22" ry="24" fill="#d9864a" ${st}/><ellipse cx="52" cy="86" rx="12" ry="15" fill="#fbe3c8"/>
    <path d="M32 32 l-4 -16 l12 9 z M64 30 l6 -15 l4 15 z" fill="#d9864a" ${st}/>
    <circle cx="50" cy="44" r="22" fill="#d9864a" ${st}/><ellipse cx="50" cy="52" rx="12" ry="9" fill="#fbe3c8"/>
    ${eyes(42, 58, 42)}<ellipse cx="50" cy="50" rx="3.5" ry="2.5" fill="${INK}"/>
    <path d="M45 55 q5 4 10 0" ${fine}/><rect x="47" y="56" width="6" height="5" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
    ${cheeks(36, 64, 51)}
    <g class="acorn"><ellipse cx="52" cy="78" rx="8" ry="10" fill="#b5651d" ${thin}/><path d="M43 72 q9 -9 18 0 z" fill="#6b3f2a" ${thin}/><path d="M52 63 v-4" ${fine}/></g>
    <path d="M38 74 q6 6 14 4 M66 74 q-6 6 -14 4" ${line}/>`;
  const spikes = (cx, cy, r1, r2, n) => Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ') + ' Z';
  const FRIENDS = {
    hedgehog: `<path d="${spikes(50, 50, 47, 38, 17)}" fill="#8a5a3c" ${st}/><path d="${spikes(50, 50, 38, 32, 14)}" fill="#a9714c"/>
      <ellipse cx="38" cy="95" rx="9" ry="4.5" fill="#e9b98a" ${thin}/><ellipse cx="62" cy="95" rx="9" ry="4.5" fill="#e9b98a" ${thin}/>
      <path d="M24 50 Q24 28 50 28 Q76 28 76 50 Q80 92 50 92 Q20 92 24 50 Z" fill="#fbe0bf" ${st}/>
      ${eyes(40, 60, 46)}<ellipse cx="50" cy="55" rx="5" ry="4" fill="${INK}"/>${smile(50, 62)}${cheeks(32, 68, 56)}<path d="M34 74 q8 6 14 2 M66 74 q-8 6 -14 2" ${fine}/>`,
    mouse: `<path d="M70 88 Q96 92 92 70" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M70 88 Q96 92 92 70" fill="none" stroke="#f2a7bd" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="17" fill="#a9b2c9" ${st}/><circle cx="76" cy="24" r="17" fill="#a9b2c9" ${st}/><circle cx="24" cy="25" r="9.5" fill="#f7b9cb"/><circle cx="76" cy="25" r="9.5" fill="#f7b9cb"/>
      <path d="M30 96 Q24 62 50 62 Q76 62 70 96 Z" fill="#a9b2c9" ${st}/><ellipse cx="50" cy="84" rx="12" ry="12" fill="#eef1f8"/>
      <ellipse cx="50" cy="44" rx="27" ry="23" fill="#b9c1d6" ${st}/>${eyes(40, 60, 41)}<ellipse cx="50" cy="52" rx="4.5" ry="3.6" fill="#ef6f97" ${thin}/>${smile(50, 58, 5)}
      <path d="M26 52 l-12 -3 M26 56 l-11 3 M74 52 l12 -3 M74 56 l11 3" ${fine}/><path d="M36 76 q7 5 13 1 M64 76 q-7 5 -13 1" ${fine}/>`,
    rabbit: `<path d="M34 36 Q20 4 34 3 Q46 6 46 34 Z" fill="#f4efe6" ${st}/><path d="M66 36 Q80 4 66 3 Q54 6 54 34 Z" fill="#f4efe6" ${st}/><path d="M36 30 Q30 12 35 11 Q41 14 41 30 Z M64 30 Q70 12 65 11 Q59 14 59 30 Z" fill="#f7b9cb"/>
      <ellipse cx="50" cy="82" rx="23" ry="15.5" fill="#f4efe6" ${st}/><ellipse cx="36" cy="95" rx="11" ry="4.5" fill="#f4efe6" ${thin}/><ellipse cx="64" cy="95" rx="11" ry="4.5" fill="#f4efe6" ${thin}/>
      <ellipse cx="50" cy="50" rx="27" ry="22" fill="#fffaf1" ${st}/>${eyes(39, 61, 47)}<path d="M46 54 h8 l-4 4.5 z" fill="#ef6f97" ${thin}/><path d="M50 59 q-5 5 -9 1 M50 59 q5 5 9 1" ${fine}/>
      <path d="M47 62 h6 v6 h-6 z M50 62 v6" fill="#fff" stroke="${INK}" stroke-width="1.8"/>${cheeks(30, 70, 56)}`,
    owl: `<path d="M22 22 L20 6 L38 14 Q50 10 62 14 L80 6 L78 22 Q88 40 84 66 Q80 94 50 94 Q20 94 16 66 Q12 40 22 22 Z" fill="#9a6b43" ${st}/>
      <path d="M50 52 Q74 56 70 78 Q64 90 50 90 Q36 90 30 78 Q26 56 50 52 Z" fill="#f0d3a4"/><path d="M40 66 q3 4 6 0 M54 66 q3 4 6 0 M47 76 q3 4 6 0" ${fine}/>
      <circle cx="36" cy="36" r="15" fill="#fff6df" ${st}/><circle cx="64" cy="36" r="15" fill="#fff6df" ${st}/>${eyes(37, 63, 36, 6.4)}
      <path d="M44 44 h12 l-6 11 z" fill="#ffb02e" ${thin}/><path d="M18 50 Q10 70 24 82 Q30 66 26 50 Z M82 50 Q90 70 76 82 Q70 66 74 50 Z" fill="#7f5533" ${thin}/>
      <path d="M38 93 v5 M43 93 v5 M57 93 v5 M62 93 v5" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/>`,
    frog: `<ellipse cx="50" cy="78" rx="24" ry="18" fill="#58b85c" ${st}/><ellipse cx="50" cy="82" rx="14" ry="12" fill="#d8f3b4"/>
      <path d="M26 78 Q6 78 10 95 H34 M74 78 Q94 78 90 95 H66" fill="#58b85c" ${st}/>
      <circle cx="29" cy="25" r="13" fill="#6fce6f" ${st}/><circle cx="71" cy="25" r="13" fill="#6fce6f" ${st}/>
      <path d="M14 46 Q14 26 50 26 Q86 26 86 46 Q86 68 50 68 Q14 68 14 46 Z" fill="#6fce6f" ${st}/><circle cx="29" cy="25" r="8.5" fill="#fff"/><circle cx="71" cy="25" r="8.5" fill="#fff"/>${eyes(30, 70, 26, 5)}
      <path d="M26 49 Q50 66 74 49" ${line}/>${cheeks(23, 77, 45)}<circle cx="46" cy="40" r="1.6" fill="${INK}"/><circle cx="54" cy="40" r="1.6" fill="${INK}"/>`,
    mole: `<path d="M18 96 Q12 18 50 18 Q88 18 82 96 Z" fill="#5c6284" ${st}/><path d="M34 94 Q30 66 50 66 Q70 66 66 94 Z" fill="#858bb0"/>
      <circle cx="38" cy="40" r="11" fill="#e8f6ff" ${st}/><circle cx="62" cy="40" r="11" fill="#e8f6ff" ${st}/><path d="M49 40 h2" ${line}/>${eyes(39, 61, 40, 4)}
      <ellipse cx="50" cy="54" rx="9" ry="7" fill="#f49ab4" ${st}/>${smile(50, 64, 5)}<path d="M12 78 l10 -8 q8 0 8 10 l-8 8 q-10 0 -10 -10 z M88 78 l-10 -8 q-8 0 -8 10 l8 8 q10 0 10 -10 z" fill="#f7b9cb" ${thin}/>
      <path d="M33 21 Q50 4 67 21 Z" fill="#ffd23f" ${st}/><circle cx="50" cy="15" r="4.5" fill="#fff" ${thin}/>`,
    ladybird: `<path d="M40 22 Q34 6 24 8 M60 22 Q66 6 76 8" ${line}/><circle cx="24" cy="8" r="4" fill="${INK}"/><circle cx="76" cy="8" r="4" fill="${INK}"/>
      <path d="M22 76 l-10 6 M20 64 l-12 0 M78 76 l10 6 M80 64 l12 0 M34 92 v5 M66 92 v5" ${line}/>
      <ellipse cx="50" cy="68" rx="33" ry="27" fill="#ef4444" ${st}/><path d="M50 46 V95" ${line}/><g fill="${INK}"><circle cx="34" cy="66" r="5.6"/><circle cx="66" cy="66" r="5.6"/><circle cx="37" cy="83" r="4.6"/><circle cx="63" cy="83" r="4.6"/></g>
      <ellipse cx="50" cy="37" rx="25" ry="20" fill="#50507a" ${st}/><ellipse cx="50" cy="41" rx="18" ry="13" fill="#ffe3c4"/>${eyes(42, 58, 38, 4.4)}${smile(50, 46, 5)}${cheeks(36, 64, 45)}`,
    fox: `<path d="M68 92 Q100 94 95 62 Q92 48 82 58 Q86 76 64 82 Z" fill="#f08436" ${st}/><path d="M95 62 Q92 48 82 58 Q83 63 82 67 Q90 72 95 62 Z" fill="#fff" ${thin}/>
      <path d="M30 96 Q26 62 50 62 Q74 62 70 96 Z" fill="#f08436" ${st}/><path d="M41 95 Q40 74 50 72 Q60 74 59 95 Z" fill="#fff6ea"/>
      <path d="M20 40 L18 6 L42 22 Z M80 40 L82 6 L58 22 Z" fill="#f08436" ${st}/><path d="M22 20 L20 10 L29 16 Z M78 20 L80 10 L71 16 Z" fill="${INK}"/>
      <path d="M16 38 Q24 18 50 18 Q76 18 84 38 Q74 60 50 66 Q26 60 16 38 Z" fill="#f08436" ${st}/><path d="M19 42 Q34 40 44 54 L50 65 Q28 60 19 42 Z M81 42 Q66 40 56 54 L50 65 Q72 60 81 42 Z" fill="#fff6ea"/>
      ${eyes(38, 62, 39)}<ellipse cx="50" cy="60" rx="5" ry="4" fill="${INK}"/><path d="M34 70 Q50 78 66 70 L66 77 Q50 85 34 77 Z" fill="#2ec4b6" ${thin}/>`,
    firefly: `<path d="M40 22 Q34 6 22 9 M60 22 Q66 6 78 9" ${line}/><circle cx="22" cy="9" r="4.4" fill="#ffd23f" ${thin}/><circle cx="78" cy="9" r="4.4" fill="#ffd23f" ${thin}/>
      <path d="M44 48 Q20 26 6 40 Q-2 56 16 64 Q34 70 46 58 Z M56 48 Q80 26 94 40 Q102 56 84 64 Q66 70 54 58 Z" fill="#d6f1ff" ${st}/><path d="M36 52 q-10 -6 -20 -4 M64 52 q10 -6 20 -4" ${fine}/>
      <path d="M32 74 Q32 52 50 52 Q68 52 68 74 Q68 97 50 97 Q32 97 32 74 Z" fill="#ffe94d" ${st}/><path d="M33 66 Q35 52 50 52 Q65 52 67 66 Q50 74 33 66 Z" fill="#7a5bd0" ${thin}/><circle cx="50" cy="83" r="6.5" fill="#fffbd6"/>
      <ellipse cx="50" cy="34" rx="22" ry="19" fill="#7a5bd0" ${st}/><ellipse cx="50" cy="38" rx="16" ry="12.5" fill="#ffe3c4"/>${eyes(43, 57, 36, 4.2)}${smile(50, 43, 4.5)}${cheeks(38, 62, 42)}`,
    woodpecker: `<path d="M34 74 L18 99 L31 97 L46 86 Z" fill="#2b2f4e" ${st}/><path d="M44 96 h-8 M44 90 v7 h9 M60 90 v7 h9" fill="none" stroke="#ff9f1c" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 66 Q34 40 54 38 Q78 44 74 72 Q70 94 50 93 Q32 90 32 66 Z" fill="#fff6e2" ${st}/><path d="M52 93 Q70 92 73 74 Q62 72 54 80 Z" fill="#f0443e" ${thin}/>
      <path d="M32 66 Q32 44 48 40 Q58 56 48 78 Q40 88 34 78 Z" fill="#2b2f4e" ${st}/><path d="M38 58 h10 M37 67 h11 M38 76 h8" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M36 32 L18 22 L34 18 L26 4 L46 10 Q58 4 68 14 Z" fill="#f0443e" ${st}/><path d="M76 24 L99 32 L76 38 Z" fill="#ffc02e" ${st}/>
      <path d="M36 32 Q38 14 57 13 Q78 14 79 32 Q78 48 58 49 Q36 48 36 32 Z" fill="#fff6e2" ${st}/><path d="M37 28 Q44 12 60 13 Q74 16 77 24 Q56 18 37 28 Z" fill="#f0443e"/><path d="M52 44 Q62 46 72 40" ${line}/>
      <g class="eyes"><circle cx="65" cy="30" r="5.4" fill="${INK}"/><circle cx="66.8" cy="28" r="1.9" fill="#fff"/></g><circle cx="54" cy="37" r="4.4" fill="#ff8fb4" opacity=".7"/>`,
    cricket: `<path d="M42 20 Q34 2 12 6 M58 20 Q66 2 88 6" ${line}/>
      <path d="M36 78 L10 46 L16 96 H26 M64 78 L90 46 L84 96 H94" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M36 78 L10 46 L16 96 H26 M64 78 L90 46 L84 96 H94" fill="none" stroke="#7cc243" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M32 76 Q32 50 50 50 Q68 50 68 76 Q66 97 50 97 Q34 97 32 76 Z" fill="#9bd84f" ${st}/><path d="M40 90 q10 6 20 0" ${fine}/>
      <path d="M27 36 Q26 16 50 16 Q74 16 73 36 Q70 55 50 55 Q30 55 27 36 Z" fill="#b6ea6a" ${st}/>${eyes(40, 60, 34, 5.4)}${smile(50, 42, 6)}${cheeks(33, 67, 42)}
      <path d="M36 66 Q28 72 34 78 Q30 88 40 88 Q46 86 47 80 Q54 78 52 70 Q46 62 36 66 Z" fill="#c8642b" ${thin}/><path d="M48 70 L66 58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M26 66 L58 88" stroke="#fff6e2" stroke-width="3" stroke-linecap="round"/><path d="M38 76 l6 -5" ${fine}/>`,
  };
  const PICA = `
    <path d="M34 72 L4 100 L20 102 L48 84 Z" fill="#23407a" ${st}/><path d="M16 96 L34 80" stroke="#2ec4b6" stroke-width="4" stroke-linecap="round"/>
    <path d="M52 94 v11 M52 105 h-7 M52 105 h7 M70 94 v11 M70 105 h-7 M70 105 h7" stroke="#ff9f1c" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="M32 68 Q34 44 62 44 Q92 46 88 74 Q84 98 58 97 Q34 95 32 68 Z" fill="#2b2f4e" ${st}/><path d="M56 62 Q86 58 84 78 Q78 94 60 93 Q50 78 56 62 Z" fill="#fff"/>
    <circle cx="74" cy="34" r="23" fill="#2b2f4e" ${st}/><path d="M92 32 L114 40 L92 46 Q88 39 92 32 Z" fill="#ffc02e" ${st}/><path d="M93 40 L112 40" ${fine}/>
    <circle cx="80" cy="30" r="8.5" fill="#fff"/><g class="eyes"><circle cx="82" cy="30" r="4.6" fill="${INK}"/><circle cx="83.6" cy="28.4" r="1.7" fill="#fff"/></g><circle cx="73" cy="44" r="4.4" fill="#ff8fb4" opacity=".7"/>
    <g class="flap"><path d="M36 58 Q18 74 34 90 Q58 90 64 66 Q54 52 36 58 Z" fill="#2ec4b6" ${st}/><path d="M34 76 q12 2 20 -8 M38 84 q12 0 18 -8" ${fine}/></g>`;

  // ---------- The prizes: level 2 has what it needs for its trick ----------
  const HAS = {
    frog: `<ellipse cx="50" cy="96" rx="47" ry="6" fill="#2f9e63" ${thin}/><path d="M80 94 q-4 -12 4 -14 q8 2 4 14 z" fill="#ff8fc4" ${thin}/>`,
    firefly: '<path d="M22 78 l-13 4 M78 78 l13 4 M28 92 l-9 8 M72 92 l9 8" fill="none" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/><ellipse cx="44" cy="68" rx="6" ry="9" fill="#fff" opacity=".8"/>',
    rabbit: `<path d="M24 98 V88 Q36 82 48 90 V98 Z M76 98 V88 Q64 82 52 90 V98 Z" fill="#f0443e" ${thin}/><path d="M25 97 h22 M53 97 h22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`,
    mouse: `<path d="M30 64 Q50 74 70 64 L71 73 Q50 82 29 73 Z" fill="#f0443e" ${thin}/><path d="M68 70 L90 60 L84 72 L93 80 Z" fill="#f0443e" ${thin}/>`,
    woodpecker: `<path d="M33 76 Q52 86 74 72 L73 80 Q52 93 35 84 Z" fill="#a05a2c" ${thin}/><path d="M60 78 v13 M55 79 h11" stroke="#9aa5bd" stroke-width="5" stroke-linecap="round"/>`,
    owl: `<path d="M22 54 Q50 68 78 54 L80 63 Q50 77 20 63 Z" fill="#3b82f6" ${thin}/><path d="M74 60 L98 70 L90 76 L94 86 L70 68 Z" fill="#3b82f6" ${thin}/>`,
    ladybird: `<path d="M80 92 L93 48" stroke="#c8733a" stroke-width="5" stroke-linecap="round"/><path d="M88 50 Q84 34 98 28 Q102 42 98 52 Z" fill="#2ec4b6" ${thin}/><path d="M12 88 q-8 6 0 10 q10 2 8 -6 q-2 -8 -8 -4 z" fill="#ffd23f" ${thin}/>`,
    hedgehog: `<path d="M8 34 q-10 -14 6 -20 q12 6 4 20 z M86 26 q0 -16 14 -14 q4 14 -10 18 z" fill="#ff9f1c" ${thin}/><circle cx="85" cy="70" r="10" fill="#f0443e" ${thin}/><path d="M85 61 q1 -5 5 -6" ${fine}/>`,
    mole: `<path d="M90 98 V54" stroke="#a05a2c" stroke-width="5" stroke-linecap="round"/><path d="M81 54 h18 v-12 q-9 -12 -18 0 z" fill="#b8c1d6" ${thin}/>`,
    cricket: `<path d="M50 58 l-12 -6 v12 z M50 58 l12 -6 v12 z" fill="#f0443e" ${thin}/><path d="M80 34 v-14 l10 -3 v13" ${fine}/><circle cx="78" cy="35" r="3.6" fill="${INK}"/><circle cx="88" cy="31" r="3.6" fill="${INK}"/>`,
    pica: `<circle cx="106" cy="58" r="8.5" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="106" cy="58" r="8.5" fill="none" stroke="#ffd23f" stroke-width="3.4"/><path d="M99 48 l7 -7 l7 7 l-7 6 z" fill="#7be0ff" ${thin}/>`,
    fox: `<path d="M34 68 Q50 78 66 68 L78 97 H22 Z" fill="#8f4fd6" ${thin}/><path d="M44 76 L39 96 H61 L56 76 Z" fill="#fff6ea"/><path d="M8 94 L26 72" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M22 77 l4 -5" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`,
  };
  const LOW = { frog: 1 };                                         // what goes under the drawing and not over it
  const draw = (id) => (level) => {
    const art = id === 'pica' ? PICA : FRIENDS[id], has = level >= 2 ? HAS[id] : '';
    return `<svg viewBox="${id === 'pica' ? '0 -4 120 112' : '-2 0 104 101'}">${bare(LOW[id] ? has + art : art + has).replace(/\n\s*/g, '')}</svg>`;
  };
  // [its name, the shared move of its trick, what flies out of it]. What each one does to the walnut is in the scene
  const WHO = {
    frog: [L('La granota golafre', 'La rana tragona', 'Gulping frog'), 'hop', '💦', 'walks', 'plays'],
    firefly: [L('La cuca de llum', 'La luciérnaga', 'Firefly'), 'glow', '✨', 'flies', 'glows'],
    rabbit: [L('El conill saltador', 'El conejo saltarín', 'Jumping rabbit'), 'hop', '🥕', 'walks', 'runs'],
    mouse: [L('El ratolí corredor', 'El ratón corredor', 'Racing mouse'), 'spin', '💨', 'walks', 'runs'],
    woodpecker: [L('El picot fuster', 'El pájaro carpintero', 'Woodpecker'), 'wave', '🪵', 'flies', 'plays'],
    owl: [L('El mussol pilot', 'El búho piloto', 'Pilot owl'), 'fly', '☁️', 'flies', 'sleeps'],
    ladybird: [L('La marieta pintora', 'La mariquita pintora', 'Painter ladybird'), 'dance', '🎨', 'walks', 'dances'],
    hedgehog: [L("L'eriçó rodador", 'El erizo rodador', 'Rolling hedgehog'), 'spin', '🍂', 'walks', 'rolls'],
    mole: [L('El talp excavador', 'El topo excavador', 'Digging mole'), 'splash', '🟤', 'walks', 'strong'],
    cricket: [L('El grill violinista', 'El grillo violinista', 'Fiddler cricket'), 'sing', '🎵', 'walks', 'sings'],
    pica: [L('La garsa Pica', 'La urraca Pica', 'Pica the magpie'), 'fly', '💍', 'flies', 'sings'],
    fox: [L('La guineu maga', 'El zorro mago', 'Magician fox'), 'wave', '🪄', 'walks', 'plays'],
  };
  const prizes = Object.keys(WHO).map((id) => {
    const [name, move, bit, ...traits] = WHO[id];
    return { id, name, draw: draw(id), ...(traits.length ? { traits } : {}), trick(el, level) { W.bits(el, [bit], level === 3 ? 7 : 4, { up: true }); return W.make(move, el); } };
  });

  // ---------- The tree on the land: Nou's hollow and a ladder; then a cabin and the basket; then another one, the bridge, the slide and the lanterns ----------
  const o = (w = 3.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, O = o();
  const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const cabin = (roof) => `<path d="M4 30 H52 V64 H4 Z" fill="#e2a869" ${O}/><path d="M4 41 h48 M4 52 h48" stroke="#b97a42" stroke-width="2"/><path d="M-4 32 L28 6 L60 32 Z" fill="${roof}" ${O}/><circle cx="28" cy="46" r="9" fill="#ffe27a" ${O}/><path d="M28 37 v18 M19 46 h18" stroke="${INK}" stroke-width="2.6"/><path d="M-6 65 H62" ${o(7)}/><path d="M-6 65 H62" stroke="#a5683a" stroke-width="3" stroke-linecap="round"/>`;
  const lantern = (x, y, c) => `<path d="M${x} ${y - 7} v5" ${o(2.4)}/><rect x="${x - 4.5}" y="${y - 2}" width="9" height="11" rx="4" fill="${c}" ${o(2.4)}/>`;
  function landmark({ have, total, gold }) {
    const big = have >= 6, all = have >= total, roof = gold && gold >= total ? '#ffd23f' : '#e5533b';
    const leaf = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/>`, soft = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fd16a"/>`;
    const crown = all ? leaf(40, 44, 34, '#5fae4b') + leaf(132, 42, 34, '#5fae4b') + leaf(86, 30, 31, '#6fbf56') + soft(76, 20, 12) + soft(30, 32, 11) + soft(140, 28, 11)
      : big ? leaf(48, 58, 31, '#5fae4b') + leaf(124, 56, 31, '#5fae4b') + leaf(86, 42, 31, '#6fbf56') + soft(78, 32, 12) + soft(40, 48, 10) + soft(130, 44, 10)
        : leaf(58, 74, 26, '#5fae4b') + leaf(114, 74, 26, '#5fae4b') + leaf(86, 58, 28, '#6fbf56') + soft(78, 50, 11) + soft(52, 68, 8) + soft(118, 64, 8);
    const trunk = `<path d="M66 144 Q74 118 70 80 H102 Q98 118 108 144 Q88 138 66 144 Z" fill="#a5683a" ${O}/><path d="M78 92 q-2 14 0 24 M94 96 q3 10 1 18" stroke="#7d4a27" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const ladder = `<path d="M54 144 L64 84 M66 144 L73 84 M57 132 H69 M59 119 H71 M61 106 H72 M63 94 H73" ${o(3)}/>`;
    const nou = at(76, 110, 0.27, `<ellipse cx="46" cy="56" rx="56" ry="60" fill="#3d2438" ${o(11)}/>${bare(NOU)}`);
    const some = have && !big ? lantern(44, 104, '#ffe27a') + lantern(128, 104, '#ff9fcf') : '';
    const home = big ? at(28, all ? 44 : 50, 0.82, cabin(roof)) : '';
    const rope = big ? `<path d="M${all ? 142 : 134} ${all ? 60 : 72} V120" ${o(2.8)}/><path d="M${(all ? 142 : 134) - 11} 118 h22 l-4 15 h-14 z" fill="#d99a4e" ${O}/><circle cx="${all ? 142 : 134}" cy="116" r="6" fill="#b5651d" ${o(2.6)}/>` : '';
    const more = all ? at(98, 34, 0.74, cabin('#8f6bff')) + `<path d="M74 98 Q88 106 100 84" fill="none" ${o(8)}/><path d="M74 98 Q88 106 100 84" fill="none" stroke="#e8c28a" stroke-width="3.6" stroke-dasharray="4 3"/>` +
      `<path d="M30 98 Q10 104 20 122 Q30 138 8 143" fill="none" ${o(13)}/><path d="M30 98 Q10 104 20 122 Q30 138 8 143" fill="none" stroke="#4fc3f7" stroke-width="6.5" stroke-linecap="round"/>` +
      lantern(12, 82, '#ffe27a') + lantern(86, 72, '#ff9fcf') + lantern(162, 80, '#9be7ff') + `<path d="M52 47 V24 L70 30 L52 37" fill="${gold ? '#ffd23f' : '#ff6fb5'}" ${o(3)}/>` : '';
    return `<svg viewBox="0 0 170 146"><g>${crown}${big ? '' : ladder}${trunk}${nou}${some}${rope}${home}${big && !all ? ladder : ''}${more}</g></svg>`;
  }

  W.add({
    id: 'memory', name: L("La casa de l'arbre", 'La casa del árbol', 'The tree house'), landmark, prizes, mount: 'scene',
    own: { NOU, PICA, FRIENDS, INK, bare, spikes },
    ground: ['#79c267', '#24503f'],
    spots: { up: [[10, 99], [28, 99], [46, 99]], side: [[8, 99], [24, 99], [40, 99]] },
  });
})();
