// El refugi: the corner of Els animals on the island (docs/WORLD.md). Here, what the land and the game show: the twelve animals,
// what each one is, and the refuge on the land. The land she pulls with her finger and what each animal does to it: animals-scene.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const INK = '#3a3a5c';
  const st = `stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`, thin = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, fill, more = st) => `<path d="${d}" fill="${fill}" ${more}/>`, line = (d, more = thin) => `<path d="${d}" fill="none" ${more}/>`;
  const eye = (x, y, r = 5.4, dx = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${thin}/><circle cx="${x + dx}" cy="${y}" r="${r * 0.6}" fill="${INK}"/><circle cx="${x + dx + r * 0.2}" cy="${y - r * 0.25}" r="${r * 0.22}" fill="#fff"/>`;
  const dot = (x, y, r = 4.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.32}" cy="${y - r * 0.36}" r="${r * 0.36}" fill="#fff"/>`;
  const cheek = (x, y, r = 4.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#ff7f9f" opacity=".6"/>`;
  const spots = (c, list) => `<g fill="${c}">${list.map(([x, y, r, q]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${q || r}"/>`).join('')}</g>`;

  // ---------- The twelve, in a box of 100 x 100 with their feet on the bottom edge; level 2 brings something true about each one ----------
  const ART = {
    tortuga: () => `${p('M22 76 Q16 92 24 97 H37 L39 80 Z M58 80 L60 97 H73 Q78 90 72 74 Z', '#c9a94a')}${p('M8 78 Q2 84 6 87 Q14 86 18 80 Z', '#c9a94a')}
      ${p('M70 74 Q72 56 84 50 Q98 50 98 64 Q98 78 84 80 Q74 82 70 74 Z', '#dcc05c')}${p('M12 80 Q10 34 46 32 Q80 34 80 78 Q46 90 12 80 Z', '#b98a35')}
      ${p('M46 40 L60 50 L56 66 H36 L32 50 Z', '#f0cd62', thin)}${line('M46 40 V33 M60 50 L73 45 M56 66 L63 82 M36 66 L29 82 M32 50 L18 46')}${p('M12 78 Q46 90 80 76 Q82 84 76 86 Q46 94 16 87 Q10 85 12 78 Z', '#e2b850', thin)}
      ${dot(87, 60, 4.6)}${cheek(81, 68)}${line('M88 72 q5 1 8 -3')}`,
    dofi: () => `${p('M20 78 Q6 76 2 90 Q14 98 24 88 Q24 100 36 97 Q36 82 26 76 Z', '#4f7fb5')}${p('M52 26 Q46 8 60 4 Q62 16 72 22 Z', '#4f7fb5')}
      ${p('M18 82 Q16 38 52 22 Q78 12 88 32 Q98 36 99 46 Q94 52 82 50 Q84 64 66 66 Q36 66 26 88 Z', '#6fa3d8')}${p('M82 50 Q70 54 60 54 Q40 56 30 78 Q42 64 66 66 Q83 64 82 50 Z', '#eef6fc', thin)}
      ${p('M52 58 Q52 76 38 82 Q36 68 42 60 Z', '#4f7fb5')}${line('M83 43 Q91 46 98 45')}${dot(75, 35, 4.8)}${cheek(70, 45)}${line('M60 17 l4 1')}`,
    flamenc: () => `${line('M46 68 V97 h10 M58 68 L66 80 L54 86', `stroke="${INK}" stroke-width="7.4" stroke-linejoin="round" stroke-linecap="round"`)}${line('M46 68 V97 h10 M58 68 L66 80 L54 86', 'stroke="#ff5f93" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"')}
      ${line('M66 54 Q90 46 78 30 Q68 20 74 13', `stroke="${INK}" stroke-width="13.6" stroke-linecap="round"`)}${p('M10 56 Q24 34 52 38 Q76 42 74 56 Q66 74 42 72 Q18 72 10 56 Z', '#ff9dbf')}${line('M64 54 Q90 46 78 30 Q68 20 74 13', 'stroke="#ff9dbf" stroke-width="7.6" stroke-linecap="round"')}
      ${p('M4 50 Q22 38 44 46 Q50 62 28 66 Q10 66 4 50 Z', '#ff6f9f')}${p('M4 50 Q12 52 24 65 Q8 64 4 50 Z', '#4a4468', thin)}${line('M22 50 q12 -2 18 4')}
      <circle cx="73" cy="13" r="10.5" fill="#ff9dbf" ${st}/>${p('M82 9 Q97 10 95 24 Q92 31 88 27 Q88 19 80 18 Z', '#fff3e2', thin)}${p('M95 20 Q95 30 88 27 Q90 22 95 20 Z', INK, thin)}${dot(75, 11, 3.8)}${cheek(70, 18, 3.4)}`,
    ferreret: () => `${p('M6 97 Q8 84 26 84 H76 Q94 84 95 97 Z', '#9aa7b8')}${p('M22 80 Q0 76 8 92 H38 M78 80 Q100 76 92 92 H62', '#c99c3f')}
      ${p('M20 72 Q16 44 50 42 Q84 44 80 72 Q78 90 50 90 Q22 90 20 72 Z', '#e0b551')}${p('M32 76 Q34 64 50 64 Q66 64 68 76 Q64 88 50 88 Q36 88 32 76 Z', '#fff0c4', 'stroke="none"')}
      ${p('M12 42 Q12 18 50 20 Q88 18 88 42 Q86 64 50 64 Q14 64 12 42 Z', '#ecc668')}<circle cx="27" cy="26" r="13" fill="#ecc668" ${st}/><circle cx="73" cy="26" r="13" fill="#ecc668" ${st}/>
      <circle cx="28" cy="26" r="8.6" fill="#ffd84d" ${thin}/><circle cx="72" cy="26" r="8.6" fill="#ffd84d" ${thin}/><path d="M28 20.5 V31.5 M72 20.5 V31.5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="30.6" cy="22.6" r="2" fill="#fff"/><circle cx="74.6" cy="22.6" r="2" fill="#fff"/>
      ${spots('#6e8f3a', [[50, 28, 6, 4], [40, 36, 3], [61, 37, 3.4], [22, 48, 3.4], [80, 47, 3], [24, 74, 3.4], [77, 74, 3.6]])}${line('M30 48 Q50 60 70 48', st)}${cheek(20, 42)}${cheek(80, 42)}${p('M30 90 l-8 4 M34 91 l-3 5 M70 90 l8 4 M66 91 l3 5', 'none')}`,
    trencapinyons: () => `${p('M30 76 L6 92 L14 98 L42 88 Z', '#6b4438')}${line('M48 88 V97 h-7 M48 97 h7 M62 88 V97 h-7 M62 97 h7', `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`)}
      ${p('M24 64 Q20 26 54 20 Q86 18 88 50 Q88 90 54 91 Q28 90 24 64 Z', '#ee5a45')}${p('M44 88 Q42 66 62 60 Q82 58 86 62 Q80 90 54 91 Z', '#ffa98c', 'stroke="none"')}${p('M22 60 Q36 44 54 56 Q52 78 28 80 Q20 72 22 60 Z', '#7d4f40')}${line('M28 66 q10 -5 19 -2 M30 73 q9 -4 16 -2')}
      ${p('M82 34 Q98 26 98 42 Q96 50 91 51 Q92 44 82 45 Z', '#5a4a58', thin)}${p('M82 47 Q92 50 96 34 Q100 32 99 28 Q90 34 80 40 Z', '#86707f', thin)}${eye(70, 38, 6.6, 1.4)}${cheek(60, 48)}${p('M48 20 Q48 8 58 6 Q58 14 64 18 Z', '#ee5a45', thin)}`,
    careta: () => `${p('M66 52 Q92 26 98 44 Q92 66 70 72 Z', '#d98a4a')}${p('M34 52 Q8 26 2 44 Q8 66 30 72 Z', '#d98a4a')}${p('M36 84 Q24 90 24 98 Q36 98 42 90 Z M64 84 Q76 90 76 98 Q64 98 58 90 Z', '#d98a4a')}
      ${p('M50 38 Q82 40 78 70 Q70 94 50 95 Q30 94 22 70 Q18 40 50 38 Z', '#a5562f')}${p('M50 48 L63 56 V70 L50 78 L37 70 V56 Z', '#dd8c4c', thin)}${line('M50 48 V39 M63 56 L75 52 M63 70 L74 76 M50 78 V94 M37 70 L26 76 M37 56 L25 52')}
      ${p('M30 24 Q30 4 50 4 Q70 4 70 24 Q70 42 50 43 Q30 42 30 24 Z', '#eaa868')}${eye(41, 20, 6.4, 0.6)}${eye(59, 20, 6.4, -0.6)}${line('M43 32 Q50 38 57 32', st)}${cheek(34, 29)}${cheek(66, 29)}`,
    ratpenat: () => `${p('M40 46 Q18 18 2 26 Q8 38 2 58 Q14 54 18 68 Q26 58 34 74 Q38 64 44 68 Z M60 46 Q82 18 98 26 Q92 38 98 58 Q86 54 82 68 Q74 58 66 74 Q62 64 56 68 Z', '#6d4a86')}${line('M40 48 L12 34 M40 54 L18 62 M60 48 L88 34 M60 54 L82 62')}
      ${p('M34 28 L28 2 L48 16 Z M66 28 L72 2 L52 16 Z', '#a06b7a')}${p('M36 24 L33 11 L43 18 Z M64 24 L67 11 L57 18 Z', '#f2b3c0', 'stroke="none"')}${p('M34 68 Q34 46 50 46 Q66 46 66 68 Q64 92 50 93 Q36 92 34 68 Z', '#a06b7a')}${p('M41 72 Q41 58 50 58 Q59 58 59 72 Q57 84 50 85 Q43 84 41 72 Z', '#ecc8bd', 'stroke="none"')}
      <circle cx="50" cy="32" r="19.5" fill="#a06b7a" ${st}/>${eye(42, 30, 6.6, 0.8)}${eye(58, 30, 6.6, -0.8)}<ellipse cx="50" cy="38.5" rx="3.4" ry="2.4" fill="${INK}"/>${line('M43 42 q7 6 14 0')}${p('M45.5 44 l2 5 2.5 -4 Z M54.5 44 l-2 5 -2.5 -4 Z', '#fff', 'stroke="#3a3a5c" stroke-width="1.3" stroke-linejoin="round"')}${line('M42 93 v4 M58 93 v4', st)}`,
    cavallet: () => `${line('M46 74 Q46 92 58 95 Q72 96 72 84 Q71 76 63 78 Q58 81 63 86', `stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"`)}${line('M46 72 Q46 92 58 95 Q72 96 72 84 Q71 76 63 78 Q58 81 63 86', 'stroke="#ffb03a" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"')}
      ${p('M28 44 Q12 46 12 60 Q22 66 32 62 Z', '#ffd98a')}${p('M34 34 Q24 52 32 68 Q38 80 52 82 Q68 74 66 56 Q64 42 56 36 Z', '#ffb03a')}${p('M48 40 Q64 46 65 60 Q64 74 52 80 Q44 62 48 40 Z', '#ffe9b8', 'stroke="none"')}${line('M50 48 h13 M49 57 h16 M50 66 h13')}
      ${p('M30 20 L22 6 L36 10 L42 1 L48 11 L58 8 L54 20 Z', '#ff8a3c', thin)}${p('M28 28 Q30 11 48 13 Q62 14 66 24 L86 26 Q92 27 91 33 Q90 38 85 38 L66 38 Q58 46 44 44 Q28 42 28 28 Z', '#ffb03a')}${line('M88 27 q-4 5 -2 11')}${eye(52, 26, 6.6, 1.2)}${cheek(44, 37)}${line('M66 34 q5 1 8 -1')}`,
    sargantana: () => `${p('M4 98 Q4 80 24 78 Q44 74 60 80 Q88 80 94 98 Z', '#c9b79c')}${line('M22 72 Q2 70 6 54 Q12 40 24 48', `stroke="${INK}" stroke-width="12" stroke-linecap="round"`)}${line('M22 72 Q2 70 6 54 Q12 40 24 48', 'stroke="#2f8f7a" stroke-width="5.6" stroke-linecap="round"')}
      ${line('M34 72 L26 86 h-9 M54 66 L58 84 h9 M44 56 L30 50 M62 48 L78 58 l7 -4', `stroke="${INK}" stroke-width="8.6" stroke-linejoin="round" stroke-linecap="round"`)}${line('M34 72 L26 86 h-9 M54 66 L58 84 h9 M44 56 L30 50 M62 48 L78 58 l7 -4', 'stroke="#35a487" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"')}
      ${p('M18 72 Q34 48 50 42 Q58 24 70 26 Q74 48 58 66 Q42 82 18 72 Z', '#35a487')}${p('M30 76 Q50 72 60 52 Q66 44 70 38 Q72 50 58 66 Q46 78 30 76 Z', '#8fe3ff', 'stroke="none"')}${line('M26 68 Q44 60 58 38', `stroke="#1f6d5e" stroke-width="3.6" stroke-dasharray="5 5" stroke-linecap="round"`)}
      ${p('M52 24 Q52 6 72 5 Q92 6 97 18 Q95 32 74 35 Q54 36 52 24 Z', '#35a487')}${line('M72 28 Q86 29 95 20', st)}${eye(72, 16, 6, 1.2)}${cheek(64, 25)}<circle cx="91" cy="15" r="1.4" fill="${INK}"/>`,
    virot: () => `${p('M44 58 Q14 54 2 26 Q30 26 60 48 Z', '#5f5468')}${p('M18 66 L2 76 L8 84 L28 78 Z', '#5f5468')}${line('M44 84 V95 M56 84 V95', `stroke="${INK}" stroke-width="4" stroke-linecap="round"`)}${p('M44 92 L34 98 H48 Z M56 92 L52 98 H66 Z', '#ff9fb0', thin)}
      ${p('M16 70 Q30 48 58 46 Q84 44 86 62 Q80 88 48 88 Q26 86 16 70 Z', '#776a80')}${p('M28 80 Q56 76 84 62 Q80 88 48 88 Q36 87 28 80 Z', '#fff8ee', 'stroke="none"')}${p('M50 60 Q46 26 78 4 Q88 28 70 60 Q60 68 50 60 Z', '#8a7c94')}${line('M56 54 Q58 34 72 20 M64 56 Q70 42 76 30')}
      ${p('M62 48 Q62 30 78 30 Q94 31 93 47 Q90 60 76 60 Q64 58 62 48 Z', '#776a80')}${p('M91 40 Q99 40 99 48 Q99 55 94 54 Q95 50 90 50 Z', '#4a4358', thin)}${eye(80, 42, 5.6, 1)}${cheek(74, 52)}`,
    anfos: () => `${p('M22 62 L2 44 Q8 62 2 84 L22 72 Z', '#8a6a4a')}${p('M30 36 L34 18 L43 28 L49 14 L57 27 L65 15 L70 32 Z', '#a87f55')}${p('M14 66 Q18 32 54 28 Q92 28 97 56 Q98 92 54 94 Q20 92 14 66 Z', '#b58c60')}${p('M22 80 Q46 74 92 80 Q80 94 54 94 Q32 93 22 80 Z', '#f4dcb4', 'stroke="none"')}
      ${spots('#f4dcb4', [[34, 44, 4.6], [48, 38, 3.6], [28, 60, 3.8], [42, 56, 5], [54, 50, 3.4], [36, 72, 3.6]])}${p('M97 58 Q74 54 66 68 Q70 84 92 82 Q99 72 97 58 Z', '#c4485a')}${p('M78 74 Q86 70 94 76 Q90 82 82 81 Z', '#ff9db0', 'stroke="none"')}${p('M34 70 Q46 62 54 74 Q48 86 36 84 Z', '#a87f55')}${line('M40 74 l9 2 M39 79 l8 0')}
      ${eye(73, 43, 8.4, 1.6)}${line('M64 32 Q74 28 82 34')}${cheek(60, 62)}`,
    voltor: () => `${p('M34 60 Q8 56 2 22 Q12 26 16 34 Q18 26 24 24 Q28 34 42 42 Z M66 60 Q92 56 98 22 Q88 26 84 34 Q82 26 76 24 Q72 34 58 42 Z', '#4d4460')}${line('M16 34 Q20 44 28 50 M84 34 Q80 44 72 50')}${p('M40 88 V97 h-9 M40 97 h7 M60 88 V97 h9 M60 97 h-7', 'none', `stroke="${INK}" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"`)}
      ${p('M26 66 Q26 42 50 42 Q74 42 74 66 Q72 92 50 92 Q28 92 26 66 Z', '#5d5274')}${line('M42 66 q4 5 8 0 M50 66 q4 5 8 0 M46 77 q4 5 8 0')}${p('M24 48 Q22 38 32 38 Q36 32 44 36 Q50 31 56 36 Q64 32 68 38 Q78 38 76 48 Q70 57 60 52 Q50 60 40 52 Q30 57 24 48 Z', '#b29a7c')}
      ${p('M34 26 Q32 8 50 7 Q68 8 66 26 Q64 41 50 42 Q36 41 34 26 Z', '#e9c9bd')}${p('M34 20 Q36 6 50 6 Q64 6 66 20 Q58 13 50 15 Q42 13 34 20 Z', '#4d4460', thin)}${eye(42, 24, 5.6, 0.8)}${eye(58, 24, 5.6, -0.8)}${p('M44 29 Q50 24 56 29 Q57 38 51 44 Q50 46 48 43 Q43 37 44 29 Z', '#8fa6bd', thin)}${cheek(37, 32, 3.4)}${cheek(63, 32, 3.4)}`,
  };
  const flower = (x, y, r, c, m = '#ffd23f') => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.sin(a / 57.3) * r).toFixed(1)}" cy="${(y - Math.cos(a / 57.3) * r).toFixed(1)}" r="${(r * 0.72).toFixed(1)}" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.62).toFixed(1)}" fill="${m}" stroke="${INK}" stroke-width="1.6"/>`;
  const HAS = {
    tortuga: flower(30, 37, 5.5, '#ff8fc4') + flower(48, 29, 6, '#fff') + flower(65, 38, 5.5, '#b8a1ff'),
    dofi: `<circle cx="91" cy="20" r="9" fill="#ff5f6d" ${thin}/><path d="M83 16 Q91 21 99 17 M90 11 Q86 20 92 29" fill="none" stroke="#fff" stroke-width="3"/>`,
    flamenc: `<path d="M8 97 Q12 78 6 66 M16 97 Q18 82 22 74" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M8 97 Q12 78 6 66 M16 97 Q18 82 22 74" fill="none" stroke="#5fae4b" stroke-width="2.4" stroke-linecap="round"/><path d="M89 35 q8 -2 7 6 q-3 5 -7 2" fill="none" stroke="#ff6a3c" stroke-width="4" stroke-linecap="round"/>`,
    ferreret: [[12, 80], [19, 88], [28, 92], [38, 94], [62, 94], [72, 92], [81, 88], [88, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#fff6d0" ${thin}/><circle cx="${x}" cy="${y}" r="1.8" fill="${INK}"/>`).join(''),
    trencapinyons: `<path d="M74 66 Q92 60 96 76 Q96 92 82 96 Q68 90 68 76 Z" fill="#b0763f" ${thin}/><path d="M72 74 l8 5 8 -6 M71 82 l9 5 13 -7 M76 90 l6 2 6 -4" fill="none" ${thin}/>`,
    careta: `<g transform="translate(36 52) scale(.28)"><path d="M66 52 Q92 26 98 44 Q92 66 70 72 Z M34 52 Q8 26 2 44 Q8 66 30 72 Z" fill="#8fb0c9" stroke="${INK}" stroke-width="8"/><path d="M50 38 Q82 40 78 70 Q70 94 50 95 Q30 94 22 70 Q18 40 50 38 Z" fill="#5d86a5" stroke="${INK}" stroke-width="8"/><circle cx="50" cy="26" r="20" fill="#a9c8de" stroke="${INK}" stroke-width="8"/><circle cx="42" cy="24" r="5" fill="${INK}"/><circle cx="58" cy="24" r="5" fill="${INK}"/></g>`,
    ratpenat: `<path d="M50 66 a10 10 0 1 0 9 14 a8 8 0 0 1 -9 -14 z" fill="#ffe27a" ${thin}/>`,
    cavallet: `<path d="M84 98 Q76 74 88 52 M92 98 Q90 80 98 66" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M84 98 Q76 74 88 52 M92 98 Q90 80 98 66" fill="none" stroke="#3fa56a" stroke-width="3.6" stroke-linecap="round"/><circle cx="96" cy="16" r="4" fill="#e4f8ff" ${thin}/><circle cx="88" cy="7" r="2.8" fill="#e4f8ff" ${thin}/>`,
    sargantana: `<path d="M88 96 V72" ${st}/>${flower(88, 66, 6.5, '#ffe14d', '#ff9f1c')}<path d="M12 96 V88" ${st}/>${flower(12, 84, 5, '#ffe14d', '#ff9f1c')}`,
    virot: `<path d="M84 60 Q92 52 99 60 Q99 72 90 80 Q82 72 84 60 Z" fill="#9fd4e8" ${thin}/><path d="M86 80 L90 76 L96 82 Z" fill="#9fd4e8" ${thin}/><circle cx="93" cy="63" r="1.8" fill="${INK}"/>`,
    anfos: `<path d="M44 26 Q44 14 56 14 Q68 14 68 26 Z" fill="#ff7b54" ${thin}/><path d="M42 24 l-7 -7 M70 24 l7 -7" ${st}/><circle cx="34" cy="14" r="4" fill="#ff7b54" ${thin}/><circle cx="78" cy="14" r="4" fill="#ff7b54" ${thin}/><circle cx="52" cy="19" r="2" fill="${INK}"/><circle cx="60" cy="19" r="2" fill="${INK}"/>`,
    voltor: `<path d="M34 97 Q30 97 30 93 Q26 92 27 88 Q31 86 33 89 L64 82 Q65 78 69 79 Q72 82 70 85 Q74 88 71 91 Q68 92 66 89 L36 95 Q36 97 34 97 Z" fill="#fff6e4" ${thin}/>`,
  };
  const draw = (id) => (level) => `<svg viewBox="0 0 100 100">${(ART[id]() + (level >= 2 ? HAS[id] : '')).replace(/\n\s*/g, '')}</svg>`;
  // its name, the shared move of its trick, what flies out of it, how it goes about. What each one does to the land is in the scene
  const WHO = {
    tortuga: [L('La tortuga lliscadora', 'La tortuga patinadora', 'Sliding tortoise'), 'spin', '🌸', 'walks'],
    dofi: [L('El dofí saltador', 'El delfín saltarín', 'Leaping dolphin'), 'hop', '💦', 'swims'],
    flamenc: [L('El flamenc rosa', 'El flamenco rosa', 'Pink flamingo'), 'dance', '🌸', 'flies'],
    ferreret: [L('El ferreret del torrent', 'El ferreret del torrente', 'Torrent toad'), 'sing', '💧', 'walks', 'sings'],
    trencapinyons: [L('El trencapinyons sembrador', 'El piquituerto sembrador', 'Sowing crossbill'), 'fly', '🌱', 'flies'],
    careta: [L('La tortuga marina mare', 'La tortuga marina mamá', 'Mother sea turtle'), 'wave', '🥚', 'swims'],
    ratpenat: [L('La ratapinyada de la nit', 'El murciélago de la noche', 'Night bat'), 'fly', '✨', 'flies'],
    cavallet: [L('El cavallet de les bombolles', 'El caballito burbujas', 'Bubbly seahorse'), 'dance', '🫧', 'swims'],
    sargantana: [L("La sargantana de l'illot", 'La lagartija del islote', 'Islet lizard'), 'hop', '🌼', 'walks'],
    virot: [L('El virot del vent', 'La pardela del viento', 'Wind shearwater'), 'fly', '🍃', 'flies'],
    anfos: [L("L'anfós bevedor", 'El mero bebedor', 'Thirsty grouper'), 'splash', '💧', 'swims'],
    voltor: [L('El voltor del remolí', 'El buitre del remolino', 'Whirlwind vulture'), 'spin', '🪶', 'flies'],
  };
  const prizes = Object.keys(WHO).map((id) => {
    const [name, move, bit, ...traits] = WHO[id];
    return { id, name, draw: draw(id), traits, trick(el, level) { W.bits(el, [bit], level === 3 ? 7 : 4, { up: true }); return W.make(move, el); } };
  });

  // ---------- The refuge on the land: a dry mound with its sign; a pond, trees and a hide; the mountain and its fall; all of it ----------
  const o = (w = 3.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, O = o();
  const mini = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ART[id]()}</g>`;
  const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0 V-20 H3 V0 Z" fill="#a5683a" ${o(3.4)}/><path d="M-19 -18 Q-20 -34 -8 -36 Q-6 -52 0 -52 Q8 -52 9 -36 Q21 -34 19 -18 Q0 -11 -19 -18 Z" fill="#5fae4b" ${o(3.4)}/><path d="M-9 -28 Q-4 -34 2 -33" fill="none" stroke="#a5dc7a" stroke-width="3" stroke-linecap="round"/></g>`;
  function landmark({ have, total, gold }) {
    const some = have > 0, six = have >= 6, twelve = have >= Math.min(12, total), rich = gold >= total && total > 0;
    const peak = twelve ? 12 : six ? 46 : 84, land = six ? '#8bcf62' : '#d9c08a';
    const hill = twelve ? `M8 132 Q22 112 34 82 Q46 40 62 ${peak} Q70 8 78 ${peak + 6} Q90 50 104 76 Q122 100 162 120 V134 Q84 146 8 134 Z` : six ? `M8 132 Q26 116 42 80 Q56 44 72 ${peak} Q90 54 104 88 Q124 112 162 122 V134 Q84 146 8 134 Z` : `M8 134 Q36 110 60 ${peak + 6} Q80 ${peak - 4} 98 104 Q124 122 162 126 V136 Q84 146 8 136 Z`;
    const top = twelve ? `<path d="M44 62 Q52 34 62 12 Q70 6 78 18 Q86 40 97 63 Q88 56 82 64 Q74 54 66 64 Q58 54 44 62 Z" fill="#b9c0cf" ${o(3)}/><path d="M56 27 Q60 16 64 11 Q71 7 77 17 L82 28 Q76 25 71 30 Q64 23 56 27 Z" fill="#fff" ${o(2.4)}/>` : '';
    const fall = twelve ? `<path d="M68 30 Q64 54 74 74 Q84 92 88 122 H104 Q98 88 84 70 Q74 52 77 30 Z" fill="#8fe0f7" ${o(3)}/><path d="M73 40 Q71 56 80 72 M88 90 Q93 104 95 116" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : '';
    const pond = six ? `<path d="M74 126 Q84 114 112 116 Q146 116 148 126 Q138 138 108 137 Q80 137 74 126 Z" fill="${twelve ? '#ff9dc4' : '#6fd0ef'}" ${o(3)}/><path d="M92 124 h18 M118 130 h16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` : '';
    const hide = six ? `<path d="M${twelve ? 128 : 126} 112 V88 M150 112 V88" ${o(4.4)}/><path d="M118 88 V66 H158 V88 Z" fill="#d99a5b" ${O}/><path d="M112 68 L138 48 L164 68 Z" fill="${rich ? '#ffd23f' : '#e5533b'}" ${O}/><rect x="124" y="72" width="28" height="9" fill="#3a3a5c"/><circle cx="132" cy="76.5" r="2.2" fill="#fff"/><circle cx="144" cy="76.5" r="2.2" fill="#fff"/>` : '';
    const sign = !six ? `<path d="M118 126 V92" ${o(6)}/><path d="M118 125 V93" stroke="#a5683a" stroke-width="2.6"/><path d="M96 72 H136 L146 83 L136 94 H96 Z" fill="#ffe27a" ${O}/><g transform="translate(105 73) scale(.2)"><path d="M50 58 Q74 58 74 80 Q66 94 50 86 Q34 94 26 80 Q26 58 50 58 Z" fill="${INK}"/><circle cx="20" cy="50" r="11" fill="${INK}"/><circle cx="40" cy="30" r="12" fill="${INK}"/><circle cx="62" cy="30" r="12" fill="${INK}"/><circle cx="82" cy="50" r="11" fill="${INK}"/></g>` : '';
    const plants = !some ? `<path d="M46 116 q-3 -9 -8 -11 M46 116 q2 -9 7 -10" fill="none" ${o(3)}/>` : !six ? pine(48, 114, 0.7) + flower(76, 118, 4, '#ff8fc4') + flower(88, 124, 4, '#fff') : pine(28, 126, twelve ? 0.86 : 0.8) + pine(48, twelve ? 112 : 108, 0.66) + (twelve ? pine(12, 134, 0.6) : '') + flower(60, 124, 4, '#ff8fc4') + flower(68, 132, 4, '#ffd23f', '#ff9f1c');
    const folk = have >= 3 ? mini('tortuga', six ? 34 : 62, six ? 108 : 96, 0.3) : some ? mini('tortuga', 62, 98, 0.27) : '';
    const more = twelve ? mini('flamenc', 104, 92, 0.38) + `<path d="M138 48 V28 L156 34 L138 40" fill="${gold ? '#ffd23f' : '#ff6fb5'}" ${o(3)}/><path d="M20 30 q7 -8 13 0 q6 -8 13 0 M112 22 q6 -7 11 0 q5 -7 11 0" fill="none" ${o(3)}/>` : '';
    return `<svg viewBox="0 0 170 146"><g><path d="${hill}" fill="${land}" ${O}/>${six ? `<path d="M22 124 Q40 104 52 72" fill="none" stroke="#c5ec8f" stroke-width="5" stroke-linecap="round"/>` : `<path d="M34 124 q10 -5 18 0 M74 104 q8 -4 14 0" fill="none" stroke="#b89a62" stroke-width="3" stroke-linecap="round"/>`}${top}${fall}${hide}${pond}${sign}${plants}${folk}${more}</g></svg>`;
  }

  W.add({
    id: 'animals', name: L('El refugi', 'El refugio', 'The refuge'), landmark, prizes, mount: 'scene',
    own: { ART, INK, flower },
    ground: ['#7cc25f', '#24503f'],
    spots: { up: [[13, 99], [34, 99], [55, 99]], side: [[8, 99], [21, 99], [34, 99]] },
  });
})();
