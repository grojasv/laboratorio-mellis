// El bosc de la Nou: every drawing (SVG as text). Fixed colours, outline #3a3a5c, no ids, so a drawing can be on the page many times.
//   A.nou()  A.friend(id)  A.peek(id)  A.pica()  A.wing()  A.lid(kind, i)  A.grow(i)  A.home(id)  A.place(id)  A.clock(h, m)
//   A.trees(kind)  A.stone(i)  A.spot(id) (the four places of the wood)  A.basket()  A.cookie()  A.bow(color)  A.lantern(color)  A.lamp()  A.cup()  A.cake()  A.slice()
//   the glade: A.trunk()  A.trail()  A.plant(what)  A.beetle()   the river: A.lily(i)  A.fish()  A.ducks()
// The friends stand in 0 0 100 100 with their feet on the bottom edge and their eyes in the upper half: peek() is the same
// drawing cut under the eyes, so whoever lives under a leaf is the one who comes to the feast.
(function () {
  const INK = '#3a3a5c';
  const st = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const line = `fill="none" ${st}`, fine = `fill="none" ${thin}`;
  const svg = (box, body, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const eyes = (l, r, y, s = 4.6) => `<g class="eyes"><circle cx="${l}" cy="${y}" r="${s}" fill="${INK}"/><circle cx="${r}" cy="${y}" r="${s}" fill="${INK}"/>` +
    `<circle cx="${l + 1.5}" cy="${y - 1.7}" r="${s * .36}" fill="#fff"/><circle cx="${r + 1.5}" cy="${y - 1.7}" r="${s * .36}" fill="#fff"/></g>`;
  const cheeks = (l, r, y) => `<circle cx="${l}" cy="${y}" r="4.6" fill="#ff8fb4" opacity=".65"/><circle cx="${r}" cy="${y}" r="4.6" fill="#ff8fb4" opacity=".65"/>`;
  const smile = (x, y, w = 6) => `<path d="M${x - w} ${y} q${w} ${w * .9} ${w * 2} 0" ${fine}/>`;

  // ---------- Nou, the squirrel who forgets ----------
  const nou = () => svg('0 0 120 110', `
    <g class="tail"><path d="M70 96 C104 98 120 70 108 44 C98 22 72 22 70 42 C68 56 88 54 90 66 C92 80 76 84 70 96 Z" fill="#c8733a" ${st}/>
      <path d="M96 40 C104 50 104 64 96 72" fill="none" stroke="#e9a46a" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="52" cy="80" rx="22" ry="24" fill="#d9864a" ${st}/><ellipse cx="52" cy="86" rx="12" ry="15" fill="#fbe3c8"/>
    <path d="M32 32 l-4 -16 l12 9 z M64 30 l6 -15 l4 15 z" fill="#d9864a" ${st}/>
    <circle cx="50" cy="44" r="22" fill="#d9864a" ${st}/><ellipse cx="50" cy="52" rx="12" ry="9" fill="#fbe3c8"/>
    ${eyes(42, 58, 42)}<ellipse cx="50" cy="50" rx="3.5" ry="2.5" fill="${INK}"/>
    <path d="M45 55 q5 4 10 0" ${fine}/><rect x="47" y="56" width="6" height="5" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
    ${cheeks(36, 64, 51)}
    <g class="acorn"><ellipse cx="52" cy="78" rx="8" ry="10" fill="#b5651d" ${thin}/><path d="M43 72 q9 -9 18 0 z" fill="#6b3f2a" ${thin}/><path d="M52 63 v-4" ${fine}/></g>
    <path d="M38 74 q6 6 14 4 M66 74 q-6 6 -14 4" ${line}/>`);

  // ---------- The friends of the wood ----------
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
  };
  const friend = (id) => svg('0 0 100 100', FRIENDS[id]);
  const PEEK = { hedgehog: '4 6 92 52', mouse: '4 4 92 52', rabbit: '4 2 92 56', owl: '4 2 92 54', frog: '4 8 92 48', mole: '6 2 88 54', ladybird: '6 2 88 54', fox: '6 2 88 54' };
  const peek = (id) => svg(PEEK[id], FRIENDS[id], 'peek');

  // ---------- Pica, the magpie who takes shiny and tasty things ----------
  const pica = () => svg('0 0 120 110', `
    <path d="M34 72 L4 100 L20 102 L48 84 Z" fill="#23407a" ${st}/><path d="M16 96 L34 80" stroke="#2ec4b6" stroke-width="4" stroke-linecap="round"/>
    <path d="M52 94 v11 M52 105 h-7 M52 105 h7 M70 94 v11 M70 105 h-7 M70 105 h7" stroke="#ff9f1c" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="M32 68 Q34 44 62 44 Q92 46 88 74 Q84 98 58 97 Q34 95 32 68 Z" fill="#2b2f4e" ${st}/><path d="M56 62 Q86 58 84 78 Q78 94 60 93 Q50 78 56 62 Z" fill="#fff"/>
    <circle cx="74" cy="34" r="23" fill="#2b2f4e" ${st}/><path d="M92 32 L114 40 L92 46 Q88 39 92 32 Z" fill="#ffc02e" ${st}/><path d="M93 40 L112 40" ${fine}/>
    <circle cx="80" cy="30" r="8.5" fill="#fff"/><g class="eyes"><circle cx="82" cy="30" r="4.6" fill="${INK}"/><circle cx="83.6" cy="28.4" r="1.7" fill="#fff"/></g><circle cx="73" cy="44" r="4.4" fill="#ff8fb4" opacity=".7"/>
    <g class="flap"><path d="M36 58 Q18 74 34 90 Q58 90 64 66 Q54 52 36 58 Z" fill="#2ec4b6" ${st}/><path d="M34 76 q12 2 20 -8 M38 84 q12 0 18 -8" ${fine}/></g>`);
  // Her wing, big enough for a whole blanket
  const wing = () => svg('0 0 400 300', `<path d="M-10 40 Q120 -30 300 20 Q400 50 408 90 Q420 120 392 128 Q410 160 376 172 Q388 206 348 210 Q352 246 306 242 Q300 276 256 264 Q240 294 200 274 Q180 300 142 276 Q120 296 92 270 Q60 286 40 256 Q6 262 -10 232 Z" fill="#2b2f4e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-10 60 Q130 0 290 50 Q340 70 330 100 Q350 130 306 140 Q310 172 262 170 Q254 200 210 188 Q190 214 150 192 Q124 212 96 186 Q60 200 40 172 Q10 180 -10 160 Z" fill="#2ec4b6"/>
    <path d="M-10 74 Q120 20 250 66 Q280 84 262 104 Q240 130 196 122 Q170 142 130 124 Q90 140 60 118 Q20 126 -10 112 Z" fill="#fff" opacity=".92"/>
    <path d="M330 100 L392 128 M306 140 L376 172 M262 170 L348 210 M210 188 L256 264 M150 192 L142 276 M96 186 L92 270" stroke="#4a5183" stroke-width="5" stroke-linecap="round"/>`);

  // ---------- What covers the holes: each opens in its own way (memory.css moves .lf, .rock, .mound, .leafdoor) ----------
  const LEAF = 'M0 -21 C15 -15 17 6 0 22 C-17 6 -15 -15 0 -21 Z';
  const leaf = (x, y, r, c, n, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="lf lf${n}"><path d="${LEAF}" fill="${c}" ${st}/><path d="M0 -13 V25 M0 -3 l6 -5 M0 5 l-7 -5" ${fine}/></g></g>`;
  const LEAVES = [['#e8590c', '#ff9f1c', '#c92a2a'], ['#ffc02e', '#e8590c', '#a8c93a'], ['#c2366b', '#ff8a3d', '#ffc02e']];
  const DOORS = ['#3a86ff', '#e5383b', '#8a4fd3', '#12a594'];
  const lids = {
    leaf: (i) => { const [a, b, c] = LEAVES[i % 3]; return leaf(24, 48, -58, a, 1, 1.05) + leaf(76, 46, 52, b, 2, 1.05) + leaf(50, 32, 8, c, 3, 1.1) + leaf(20, 76, -96, b, 4) + leaf(80, 76, 98, a, 5) + leaf(38, 66, -28, c, 6, 1.15) + leaf(62, 70, 34, a, 7, 1.15) + leaf(50, 84, -88, b, 8, 1.05); },
    stone: (i) => `<g class="rock"><path d="M10 88 Q2 58 22 38 Q38 16 62 24 Q90 32 93 62 Q96 82 88 92 Q50 100 10 88 Z" fill="${['#a7aec4', '#b8b0a6', '#94a3b0'][i % 3]}" ${st}/>
      <path d="M26 46 Q38 30 56 34" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".65"/><path d="M70 52 l8 10 l-5 8 M30 72 l9 5" ${fine}/>
      <path d="M12 84 Q14 72 24 76 Q30 66 40 76 Q50 68 56 80 Q66 74 70 88 Q40 98 12 84 Z" fill="#5fae4e" ${thin}/></g>`,
    mound: (i) => `<g class="mound"><path d="M4 92 Q12 60 30 56 Q36 30 54 34 Q74 36 76 58 Q92 66 96 92 Q50 100 4 92 Z" fill="${['#9b6a43', '#8a5a3c', '#a87550'][i % 3]}" ${st}/>
      <g fill="#6f4630"><circle cx="34" cy="70" r="3.6"/><circle cx="54" cy="58" r="3"/><circle cx="70" cy="76" r="4"/><circle cx="48" cy="82" r="3"/><circle cx="20" cy="84" r="2.6"/></g>
      <path d="M54 34 V16 M54 24 Q42 22 42 11 Q54 11 54 22 Q56 8 69 9 Q68 22 54 24" fill="#6fce6f" ${thin}/></g>`,
    door: (i) => `<path d="M12 94 Q20 82 18 58 Q14 26 28 16 Q50 4 72 16 Q86 26 82 58 Q80 82 88 94 Q50 100 12 94 Z" fill="#8d5d3b" ${st}/><path d="M24 34 q-3 18 0 30 M77 30 q3 16 0 26 M22 74 l-3 12" ${fine}/>
      <path d="M31 92 V48 Q31 28 50 28 Q69 28 69 48 V92 Z" fill="#3b2a24" ${st}/><g class="leafdoor"><path d="M31 92 V48 Q31 28 50 28 Q69 28 69 48 V92 Z" fill="${DOORS[i % 4]}" ${st}/>
      <circle cx="50" cy="48" r="8" fill="#fff3c4" ${thin}/><path d="M50 40 v16 M42 48 h16" ${fine}/><circle cx="62" cy="70" r="3.6" fill="#ffd23f" ${thin}/><path d="M36 62 v24 M44 64 v24" ${fine} opacity=".35"/></g>`,
  };
  const LIDS = Object.keys(lids);
  const lid = (kind, i) => svg('0 0 100 100', lids[kind](i), `lid-${kind}`);
  // What grows where a pair was found: the wood is in bloom at the end
  const GROW = [
    `<path d="M50 96 V56 M50 80 Q36 80 33 68 Q46 66 50 78 M50 74 Q64 74 67 62 Q54 60 50 72" fill="#5fae4e" ${st}/><g fill="#ff8cc6" ${st}><circle cx="50" cy="26" r="11"/><circle cx="66" cy="37" r="11"/><circle cx="60" cy="55" r="11"/><circle cx="40" cy="55" r="11"/><circle cx="34" cy="37" r="11"/></g><circle cx="50" cy="42" r="9.5" fill="#ffd23f" ${st}/>`,
    `<path d="M38 96 Q42 74 38 58 H62 Q58 74 62 96 Z" fill="#fff3dc" ${st}/><path d="M12 60 Q14 20 50 20 Q86 20 88 60 Q50 70 12 60 Z" fill="#ef4444" ${st}/><g fill="#fff"><circle cx="34" cy="42" r="6.5"/><circle cx="58" cy="34" r="6"/><circle cx="72" cy="50" r="5.5"/><circle cx="49" cy="53" r="4.5"/></g>`,
    `<path d="M50 96 V60 M50 86 Q34 88 28 74 Q42 70 50 82 M50 80 Q66 82 72 68 Q58 64 50 76" fill="#5fae4e" ${st}/><path d="M30 62 Q24 34 32 24 L42 36 L50 20 L58 36 L68 24 Q76 34 70 62 Q50 72 30 62 Z" fill="#8f6bff" ${st}/><path d="M42 44 v12 M50 38 v18 M58 44 v12" ${fine} opacity=".5"/>`,
    `<path d="M50 96 V58 M50 84 Q36 84 32 72 Q46 70 50 80" fill="#5fae4e" ${st}/><path d="${spikes(50, 38, 27, 16, 9)}" fill="#ffc02e" ${st}/><circle cx="50" cy="38" r="12" fill="#a85a28" ${st}/>`,
    `<path d="M30 96 Q33 80 30 70 H48 Q45 80 48 96 Z M58 96 Q60 86 58 78 H72 Q70 86 72 96 Z" fill="#fff3dc" ${st}/><path d="M12 72 Q12 40 39 40 Q66 40 66 72 Q39 80 12 72 Z" fill="#c8733a" ${st}/><path d="M48 80 Q48 60 65 60 Q84 60 84 80 Q66 86 48 80 Z" fill="#e9a46a" ${st}/>`,
  ];
  const grow = (i) => svg('0 0 100 100', GROW[i % GROW.length]);

  // ---------- A clock (o'clock and the quarters) ----------
  function clock(h, m) {
    const hand = (deg, len, w, cls) => `<g class="${cls}" style="--deg:${deg}deg"><path d="M50 50 V${50 - len}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${deg} 50 50)"/></g>`;
    const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M50 8 V${i % 3 ? 12 : 15}" stroke="${INK}" stroke-width="${i % 3 ? 2 : 3.5}" transform="rotate(${i * 30} 50 50)"/>`).join('');
    const nums = [[12, 50, 29], [3, 79, 55.5], [6, 50, 83], [9, 21, 55.5]].map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="700" fill="#8a4fd3">${n}</text>`).join('');
    return svg('0 0 100 100', `<circle cx="50" cy="50" r="46" fill="#fff" stroke="${INK}" stroke-width="5"/>${ticks}${nums}` +
      hand((h % 12 + m / 60) * 30, 22, 6, 'hh') + hand(m * 6, 34, 4, 'mh') + `<circle cx="50" cy="50" r="4.5" fill="#ff6fb5" stroke="${INK}" stroke-width="2"/>`, 'clock');
  }

  // ---------- The homes ----------
  const GRASS = '<path d="M4 90 Q50 80 96 90 V97 Q50 101 4 97 Z" fill="#7cc56a"/>';
  const HOMES = {
    hive: `<path d="M50 4 V14" ${line}/><path d="M36 14 H64 Q72 22 66 28 H34 Q28 22 36 14 Z M28 28 H72 Q82 38 76 46 H24 Q18 38 28 28 Z M20 46 H80 Q90 57 82 66 H18 Q10 57 20 46 Z M22 66 H78 Q84 78 74 86 H26 Q16 78 22 66 Z" fill="#ffc02e" ${st}/><ellipse cx="50" cy="66" rx="11" ry="13" fill="#5a3416" ${st}/>`,
    nest: `<path d="M2 84 Q50 74 98 88" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M2 84 Q50 74 98 88" fill="none" stroke="#8d5d3b" stroke-width="7" stroke-linecap="round"/><path d="M82 82 q12 -16 14 -4 q-2 8 -14 4" fill="#6fce6f" ${thin}/>
      <ellipse cx="38" cy="42" rx="11" ry="15" fill="#e8f6ff" ${st}/><ellipse cx="60" cy="42" rx="11" ry="15" fill="#e8f6ff" ${st}/><path d="M10 48 H90 Q88 82 50 82 Q12 82 10 48 Z" fill="#b98247" ${st}/><path d="M18 56 L40 66 M34 54 L62 70 M54 54 L80 62 M24 70 L48 74 M60 76 L82 66" ${fine}/>`,
    web: `<rect x="3" y="3" width="94" height="94" rx="16" fill="#5c6284"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M50 6 V94 M6 50 H94 M18 18 L82 82 M82 18 L18 82"/><path d="M50 36 L60 40 L64 50 L60 60 L50 64 L40 60 L36 50 L40 40 Z M50 23 L69 31 L77 50 L69 69 L50 77 L31 69 L23 50 L31 31 Z M50 10 L78 22 L90 50 L78 78 L50 90 L22 78 L10 50 L22 22 Z"/></g>`,
    kennel: `<path d="M16 92 V46 H84 V92 Z" fill="#e58b4a" ${st}/><path d="M16 60 H84 M16 76 H84" ${fine} opacity=".45"/><path d="M4 50 L50 10 L96 50 L88 58 L50 26 L12 58 Z" fill="#d0312d" ${st}/><path d="M34 92 V68 Q34 52 50 52 Q66 52 66 68 V92 Z" fill="#4a2a1c" ${st}/>
      <path d="M41 40 h18 m-18 0 a3 3 0 1 1 -3 -3 a3 3 0 1 1 3 3 m18 0 a3 3 0 1 0 3 -3 a3 3 0 1 0 -3 3" fill="#fff" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    anthill: `${GRASS}<path d="M8 92 Q26 74 34 40 Q38 24 50 24 Q62 24 66 40 Q74 74 92 92 Q50 98 8 92 Z" fill="#b9793f" ${st}/><ellipse cx="50" cy="28" rx="10" ry="5" fill="#3b2418" ${thin}/><path d="M40 92 Q40 72 50 72 Q60 72 60 92 Z" fill="#3b2418" ${thin}/>
      <g fill="#7f4e26"><circle cx="38" cy="58" r="3"/><circle cx="60" cy="52" r="3"/><circle cx="66" cy="72" r="3"/><circle cx="30" cy="78" r="3"/><circle cx="48" cy="48" r="2.4"/></g>`,
    henhouse: `<path d="M22 78 V96 M78 78 V96" ${line}/><path d="M14 80 V38 H86 V80 Z" fill="#d0312d" ${st}/><path d="M6 42 L50 8 L94 42 Z" fill="#fff3dc" ${st}/><path d="M24 80 V60 Q24 50 34 50 Q44 50 44 60 V80 Z" fill="#4a1c14" ${thin}/><path d="M28 78 L8 97 M40 78 L22 98 M22 85 l12 0 M16 91 l12 0" ${fine}/>
      <rect x="54" y="52" width="24" height="18" rx="3" fill="#ffe08a" ${thin}/><path d="M66 52 v18 M54 61 h24" ${fine}/><path d="M50 18 q-5 0 -5 6 q5 6 10 0 q0 -6 -5 -6" fill="#ffc02e" ${thin}/>`,
    stable: `<path d="M10 94 V44 L50 14 L90 44 V94 Z" fill="#a8693a" ${st}/><path d="M2 48 L50 8 L98 48" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 48 L50 8 L98 48" fill="none" stroke="#6b3f2a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 94 V50 H74 V94 Z" fill="#3b2418" ${st}/><path d="M26 70 H74 V94 H26 Z" fill="#e0a05a" ${st}/><path d="M26 70 L74 94 M74 70 L26 94" ${fine}/><path d="M43 40 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`,
    sty: `<path d="M12 60 L50 26 L88 60 V72 H12 Z" fill="#f2a65a" ${st}/><path d="M4 62 L50 20 L96 62" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 62 L50 20 L96 62" fill="none" stroke="#c2566b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 72 V58 Q36 46 50 46 Q64 46 64 58 V72 Z" fill="#4a2a1c" ${thin}/><path d="M4 88 Q10 74 30 78 Q50 72 70 78 Q92 74 96 88 Q80 99 50 97 Q18 99 4 88 Z" fill="#8a5a3c" ${st}/><path d="M24 87 q8 -4 16 0 M56 90 q8 -4 16 0" stroke="#c9925f" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    cave: `<path d="M4 94 Q4 48 22 34 Q30 10 54 14 Q80 12 84 40 Q98 60 96 94 Z" fill="#8b93ab" ${st}/><path d="M22 94 Q20 46 50 44 Q80 46 78 94 Z" fill="#26263f" ${st}/><path d="M34 52 l4 13 l5 -17 M52 45 l5 18 l6 -14" fill="#8b93ab" ${thin}/><path d="M18 54 l8 -8 M70 26 l8 8" ${fine}/>`,
    bowl: `<path d="M22 20 Q-2 44 12 76 Q20 94 50 94 Q80 94 88 76 Q102 44 78 20 Z" fill="#dff4ff" ${st}/><path d="M8 48 Q30 40 50 48 Q72 56 93 47 Q98 90 50 91 Q4 90 8 48 Z" fill="#5fc4f2"/><path d="M22 20 H78" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M24 84 Q16 70 24 60 Q32 72 28 84 M34 86 Q30 76 38 70 Q42 80 38 87" fill="#3fa65a" ${thin}/><path d="M20 84 Q50 78 80 84 Q70 92 50 91 Q30 92 20 84 Z" fill="#f4d58a" ${thin}/><g fill="#fff"><circle cx="70" cy="60" r="3.4"/><circle cx="76" cy="50" r="2.4"/></g>`,
    burrow: `<path d="M2 94 Q6 44 50 40 Q94 44 98 94 Z" fill="#7cc56a" ${st}/><path d="M26 94 Q26 58 50 58 Q74 58 74 94 Z" fill="#3b2418" ${st}/><path d="M18 60 q-2 -10 -8 -12 M24 54 q0 -10 -4 -14 M80 58 q4 -10 10 -11" ${fine}/><path d="M78 42 L86 26 Q92 22 94 28 Z" fill="#ff8a3d" ${thin}/><path d="M91 24 q0 -10 6 -12 M91 24 q8 -4 8 2" stroke="#3fa65a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    shell: `<path d="M8 90 Q2 40 44 22 Q92 12 94 54 Q94 92 52 92 Z" fill="#e58b4a" ${st}/><path d="M52 92 Q88 86 84 54 Q80 30 54 34 Q30 40 34 62 Q38 80 56 76 Q70 72 66 58 Q62 48 52 52 Q46 56 50 62" fill="none" stroke="#8a4a1f" stroke-width="7" stroke-linecap="round"/><path d="M8 90 Q30 96 52 92" ${line}/>`,
  };
  const home = (id) => svg('0 0 100 100', HOMES[id], 'home-pic');

  // ---------- Things from Mallorca ----------
  const PLACES = {
    siurell: `<path d="M22 96 Q20 82 50 80 Q80 82 78 96 Z" fill="#fff" ${st}/><path d="M78 90 l14 -8 v12 z" fill="#fff" ${st}/><path d="M36 82 Q34 46 50 44 Q66 46 64 82 Z" fill="#fff" ${st}/><path d="M38 54 Q16 58 24 74 M62 54 Q84 58 76 74" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M38 54 Q16 58 24 74 M62 54 Q84 58 76 74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <circle cx="50" cy="32" r="14" fill="#fff" ${st}/><path d="M28 21 H72 L64 17 Q60 3 50 3 Q40 3 36 17 Z" fill="#fff" ${st}/><g stroke-width="4" stroke-linecap="round"><path d="M42 54 l0 18 M58 54 l0 18" stroke="#e5383b"/><path d="M50 52 v22" stroke="#2f9e44"/><path d="M34 90 v4 M50 88 v5 M66 90 v4" stroke="#e5383b"/><path d="M42 89 v4 M58 89 v4" stroke="#2f9e44"/><path d="M42 11 l3 -2 M55 10 l3 2" stroke="#e5383b"/></g><circle cx="45" cy="31" r="2" fill="${INK}"/><circle cx="55" cy="31" r="2" fill="${INK}"/><path d="M46 38 h8" ${fine}/>`,
    ensaimada: `<circle cx="50" cy="54" r="42" fill="#e9a44c" ${st}/><path d="M50 56 Q54 48 60 54 Q66 66 50 70 Q32 70 34 52 Q38 34 56 36 Q80 40 78 62 Q72 86 46 84 Q18 78 20 48 Q26 24 52 20" fill="none" stroke="#a8641f" stroke-width="5" stroke-linecap="round"/><g fill="#fff" opacity=".95"><circle cx="34" cy="30" r="3"/><circle cx="66" cy="26" r="3.4"/><circle cx="46" cy="28" r="2.4"/><circle cx="84" cy="50" r="3"/><circle cx="26" cy="62" r="3.2"/><circle cx="60" cy="78" r="3.4"/><circle cx="44" cy="46" r="2.8"/><circle cx="68" cy="50" r="2.6"/><circle cx="38" cy="76" r="2.6"/><circle cx="54" cy="62" r="2.4"/><circle cx="76" cy="76" r="2.6"/></g>`,
    xeremies: `<path d="M40 44 L14 8 M50 42 L40 6 M58 44 L64 8" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M40 44 L14 8 M50 42 L40 6 M58 44 L64 8" stroke="#8a4a24" stroke-width="6" stroke-linecap="round"/><g fill="#ffd23f" ${thin}><circle cx="14" cy="9" r="5.5"/><circle cx="40" cy="8" r="5.5"/><circle cx="64" cy="9" r="5.5"/></g>
      <path d="M14 62 Q14 38 44 40 Q84 38 88 58 Q90 82 54 82 Q16 86 14 62 Z" fill="#f2e2bf" ${st}/><path d="M26 54 q10 -6 20 -4" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M66 78 L84 97" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M66 78 L84 97" stroke="#8a4a24" stroke-width="6" stroke-linecap="round"/><path d="M70 83 h.1 M75 88 h.1 M80 93 h.1" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M84 48 L97 32" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M18 74 q4 12 0 18 M28 80 q4 10 0 16 M38 82 q4 9 0 14" stroke="#e5383b" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    mill: `<path d="M34 96 L38 46 H62 L66 96 Z" fill="#fff3dc" ${st}/><path d="M32 48 L50 24 L68 48 Z" fill="#c9562c" ${st}/><path d="M44 96 V80 Q44 74 50 74 Q56 74 56 80 V96 Z" fill="#3a86ff" ${thin}/><rect x="46" y="56" width="8" height="8" rx="2" fill="#7fb9ee" ${thin}/>
      <g class="sails">${range6((a) => `<g transform="rotate(${a} 50 40)"><path d="M50 40 V4" ${line}/><path d="M50 30 V6 L62 8 V28 Z" fill="#fff" ${thin}/><path d="M50 18 H62" ${fine}/></g>`)}<circle cx="50" cy="40" r="5" fill="#ffd23f" ${st}/></g>`,
    talaiot: `${GRASS}<path d="M12 92 L24 32 Q50 24 76 32 L88 92 Q50 98 12 92 Z" fill="#cdb48a" ${st}/><path d="M22 44 Q50 38 78 44 M20 57 Q50 52 81 57 M17 71 Q50 67 84 71 M36 32 V43 M56 29 V41 M46 41 V54 M66 42 V55 M30 45 V56 M34 56 V70 M70 57 V70 M24 72 V90 M74 72 V90" ${fine}/><path d="M40 94 V74 H60 V94 Z" fill="#3b2a24" ${st}/><path d="M36 74 H64" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M37 74 H63" stroke="#e5d0a8" stroke-width="3" stroke-linecap="round"/>`,
    seu: `<path d="M6 94 V46 H16 V94 M84 94 V46 H94 V94" fill="#e9c98c" ${st}/><path d="M6 46 L11 28 L16 46 Z M84 46 L89 28 L94 46 Z M22 32 L28 8 L34 32 Z M66 32 L72 8 L78 32 Z" fill="#d6ab62" ${st}/><path d="M22 94 V32 H34 L50 14 L66 32 H78 V94 Z" fill="#f4dcab" ${st}/>
      <circle cx="50" cy="46" r="13" fill="#3a86ff" ${st}/><g stroke-width="3.4" stroke-linecap="round"><path d="M50 37 V55" stroke="#ffd23f"/><path d="M41 46 H59" stroke="#ff6fb5"/><path d="M44 40 L56 52" stroke="#fff"/><path d="M56 40 L44 52" stroke="#6fce6f"/></g><path d="M38 94 V78 Q38 66 50 66 Q62 66 62 78 V94 Z" fill="#6b3f2a" ${st}/><path d="M50 68 V94 M28 44 V60 M72 44 V60 M28 72 V84 M72 72 V84" ${fine}/>`,
    dimoni: `<path d="M26 34 Q4 26 10 4 Q22 8 38 20 Z M74 34 Q96 26 90 4 Q78 8 62 20 Z" fill="#fff3dc" ${st}/><path d="M16 46 Q8 40 6 50 Q8 60 20 58 M84 46 Q92 40 94 50 Q92 60 80 58" fill="#c92a2a" ${st}/><path d="M18 50 Q18 18 50 18 Q82 18 82 50 Q82 84 50 94 Q18 84 18 50 Z" fill="#e5383b" ${st}/>
      <path d="M26 38 L44 46 M74 38 L56 46" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="37" cy="51" r="7.5" fill="#ffd23f" ${thin}/><circle cx="63" cy="51" r="7.5" fill="#ffd23f" ${thin}/><circle cx="38" cy="52" r="3.4" fill="${INK}"/><circle cx="62" cy="52" r="3.4" fill="${INK}"/><path d="M46 60 Q50 54 54 60 Q52 65 50 65 Q48 65 46 60 Z" fill="#a51d1d" ${thin}/>
      <path d="M30 68 Q50 80 70 68 Q66 86 50 87 Q34 86 30 68 Z" fill="#5a1420" ${st}/><path d="M37 72 l3 7 l4 -5 M63 72 l-3 7 l-4 -5" fill="#fff" ${thin}/>`,
    sobrassada: `<path d="M50 14 V4 M50 4 Q40 -1 42 7 M50 4 Q60 -1 58 7" ${line}/><path d="M50 13 Q82 22 84 56 Q84 94 50 95 Q16 94 16 56 Q18 22 50 13 Z" fill="#d9482b" ${st}/><path d="M50 13 Q32 40 34 92 M50 13 Q68 40 66 92 M22 36 Q50 48 78 36 M16 60 Q50 74 84 60" fill="none" stroke="#fff3dc" stroke-width="3.6"/><path d="M28 48 q-3 10 0 20" stroke="#ff9a7a" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    llaut: `<path d="M50 70 V8" ${line}/><path d="M50 10 Q88 28 84 62 L50 62 Z" fill="#fff" ${st}/><path d="M50 10 Q88 28 84 62" fill="none" stroke="#e5383b" stroke-width="3" transform="translate(-4 3)"/><path d="M50 10 L40 22" ${line}/><path d="M6 66 Q50 76 94 62 Q90 88 72 90 H28 Q10 88 6 66 Z" fill="#fff" ${st}/><path d="M9 74 Q50 84 91 72 L88 80 Q50 90 13 82 Z" fill="#3a86ff"/><path d="M6 66 Q50 76 94 62" ${line}/><path d="M2 92 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#3a9fd8" stroke-width="5" stroke-linecap="round"/>`,
    almond: `${GRASS}<path d="M42 94 Q48 74 44 58 L30 44 M46 66 Q52 54 66 44 M58 94 Q52 78 54 60" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M42 94 Q48 74 44 58 L30 44 M46 66 Q52 54 66 44 M58 94 Q52 78 54 60" fill="none" stroke="#7a4a2c" stroke-width="7" stroke-linecap="round"/><g fill="#ffd3e4" ${st}><circle cx="26" cy="40" r="17"/><circle cx="74" cy="40" r="17"/><circle cx="50" cy="24" r="20"/><circle cx="50" cy="46" r="13"/></g>
      <g fill="#fff"><circle cx="24" cy="34" r="4.4"/><circle cx="34" cy="46" r="3.8"/><circle cx="44" cy="18" r="4.4"/><circle cx="58" cy="28" r="4.4"/><circle cx="72" cy="36" r="4.4"/><circle cx="80" cy="46" r="3.8"/><circle cx="50" cy="44" r="3.8"/></g><g fill="#f0679b"><circle cx="24" cy="34" r="1.5"/><circle cx="44" cy="18" r="1.5"/><circle cx="58" cy="28" r="1.5"/><circle cx="72" cy="36" r="1.5"/><circle cx="50" cy="44" r="1.5"/></g>`,
    train: `<path d="M2 92 H98" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M50 16 L38 5 M50 16 L62 5 M34 5 H66" ${fine}/><path d="M8 28 Q8 15 24 15 H76 Q92 15 92 28 Z" fill="#fff3dc" ${st}/><path d="M12 28 H88 V80 H12 Z" fill="#b8682e" ${st}/><path d="M12 58 H88" ${line}/><path d="M22 62 V78 M34 62 V78 M46 62 V78 M58 62 V78 M70 62 V78" ${fine} opacity=".5"/>
      <g fill="#bfe6ff" ${thin}><rect x="19" y="34" width="17" height="19" rx="3"/><rect x="41.500" y="34" width="17" height="19" rx="3"/><rect x="64" y="34" width="17" height="19" rx="3"/></g><circle cx="28" cy="84" r="9" fill="#5c6284" ${st}/><circle cx="72" cy="84" r="9" fill="#5c6284" ${st}/><circle cx="50" cy="68" r="6" fill="#ffd23f" ${thin}/>`,
    panada: `<path d="M12 50 Q14 90 50 90 Q86 90 88 50 Z" fill="#e2a052" ${st}/><ellipse cx="50" cy="46" rx="42" ry="22" fill="#f3c27a" ${st}/><path d="M10 46 q5 -9 10 -2 q3 -11 11 -5 q4 -9 12 -5 q7 -7 14 0 q8 -4 12 5 q8 -6 11 5 q5 -7 10 2 q-1 9 -10 6 q-3 11 -11 7 q-4 9 -12 6 q-7 6 -14 0 q-8 3 -12 -6 q-8 4 -11 -7 q-9 3 -10 -6 z" fill="#f7d397" ${thin}/><path d="M50 40 v11 M44 46 h12" ${fine}/><path d="M22 68 q4 10 10 14" stroke="#fbd9a0" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  };
  function range6(f) { return [0, 60, 120, 180, 240, 300].map(f).join(''); }
  const place = (id) => svg('0 0 100 100', PLACES[id], 'place-pic');

  // ---------- The wood behind everything (its colours are the --w-… tokens of memory.css: day, dusk and night) ----------
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 V-26 H5 V0 Z" fill="var(--w-trunk)"/><path d="M0 -120 L30 -70 H18 L42 -36 H26 L50 -12 H-50 L-26 -36 H-42 L-18 -70 H-30 Z"/></g>`;
  const oak = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0 Q-4 -30 -8 -52 H8 Q4 -30 8 0 Z" fill="var(--w-trunk)"/><path d="M-10 -40 Q-54 -36 -50 -70 Q-58 -104 -22 -108 Q0 -134 26 -110 Q60 -104 52 -70 Q56 -36 10 -40 Z"/></g>`;
  const trees = (kind) => svg('0 0 900 190', kind === 'far'
    ? `<g fill="var(--w-far)">${[20, 95, 170, 250, 335, 410, 490, 560, 640, 720, 800, 880].map((x, i) => (i % 3 ? pine(x, 190, 0.9 + (i % 4) * .14) : oak(x, 190, 1.05 + (i % 2) * .2))).join('')}</g>`
    : `<g fill="var(--w-near)">${[60, 215, 300, 452, 610, 690, 845].map((x, i) => (i % 2 ? pine(x, 190, 1.1 + (i % 3) * .16) : oak(x, 190, 1.2 + (i % 3) * .1))).join('')}</g><path d="M0 190 V172 Q40 158 80 172 Q130 152 190 172 Q250 156 310 174 Q370 158 440 172 Q500 154 560 174 Q630 156 690 172 Q750 158 810 174 Q860 160 900 172 V190 Z" fill="var(--w-bush)"/>`);

  // ---------- Bits ----------
  // Six stones of the river, no two alike; the colour is --stone, so each can light up
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>`;
  const STONES = [
    `<path d="M8 58 Q4 30 34 20 Q70 12 90 36 Q102 64 78 78 Q38 88 16 76 Q8 70 8 58 Z" fill="var(--stone)" ${st}/>${shine('M24 40 Q38 26 58 28')}<path d="M68 38 l7 11 l-5 8 l6 9 M75 49 l9 2" ${fine}/>`,
    `<path d="M12 64 Q2 40 24 26 Q50 10 80 24 Q100 40 92 64 Q80 84 48 82 Q20 82 12 64 Z" fill="var(--stone)" ${st}/>${shine('M28 38 Q44 24 62 28')}<path d="M14 66 Q22 56 32 66 Q40 58 48 70 Q56 64 62 76 Q36 86 14 66 Z" fill="#6fce6f" ${thin}/>`,
    `<path d="M5 52 Q10 30 40 28 Q78 22 94 44 Q100 62 84 72 Q50 82 18 74 Q4 66 5 52 Z" fill="var(--stone)" ${st}/><path d="M8 58 Q36 48 60 54 Q82 58 96 50 M22 74 Q48 64 86 70" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>${shine('M26 38 Q38 34 50 34')}`,
    `<path d="M16 72 Q2 52 20 32 Q34 12 60 16 Q90 20 92 48 Q94 72 74 80 Q40 88 16 72 Z" fill="var(--stone)" ${st}/>${shine('M26 38 Q36 24 52 26')}<g fill="${INK}" opacity=".5"><circle cx="66" cy="36" r="3.4"/><circle cx="78" cy="52" r="3"/><circle cx="58" cy="56" r="3.8"/><circle cx="38" cy="54" r="2.8"/><circle cx="70" cy="68" r="3"/><circle cx="44" cy="70" r="3"/></g>`,
    `<path d="M10 54 Q12 24 48 18 Q86 16 92 50 Q92 78 54 82 Q12 82 10 54 Z" fill="var(--stone)" ${st}/>${shine('M22 42 Q28 32 38 28')}<path d="M54 52 q5 -5 9 1 q2 10 -9 11 q-15 0 -15 -14 q1 -16 18 -16 q19 2 18 20 q-2 13 -14 16" ${fine} stroke-width="3.4"/>`,
    `<path d="M8 62 L18 34 Q30 18 52 22 L78 26 Q96 38 92 62 Q80 80 48 80 Q18 80 8 62 Z" fill="var(--stone)" ${st}/><path d="M18 34 L42 44 L78 26 M42 44 L48 79" ${fine} opacity=".5"/>${shine('M30 30 Q38 27 46 28')}<path d="M72 62 q0 -10 5 -14" stroke="#3fa65a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#fff" ${thin} stroke-width="2"><circle cx="77" cy="40" r="4.6"/><circle cx="84" cy="46" r="4.6"/><circle cx="81" cy="54" r="4.6"/><circle cx="72" cy="53" r="4.6"/><circle cx="70" cy="45" r="4.6"/></g><circle cx="77" cy="47" r="4" fill="#ffd23f"/>`,
  ];
  const stone = (i) => svg('0 0 100 96', STONES[i % STONES.length]);
  // What else lives in the river: nothing here looks like a stone, and nothing can be tapped
  const lily = (i) => svg('0 0 60 40', `<path d="M30 22 L52 10 Q62 22 50 31 Q30 42 10 31 Q-2 20 12 11 Q30 2 46 7 Z" fill="#46a45a" stroke="#2f7d4a" stroke-width="2.4" stroke-linejoin="round"/>` +
    (i % 2 ? `<g fill="#ffd3e6" stroke="#b8537f" stroke-width="2" stroke-linejoin="round"><path d="M22 22 Q8 14 12 6 Q22 8 26 18 Z M26 22 Q18 6 25 -2 Q34 6 32 22 Z M30 22 Q32 8 44 6 Q46 16 34 23 Z"/></g><circle cx="27" cy="20" r="4" fill="#ffd23f"/>` : ''));
  const fish = () => svg('0 0 70 44', `<path d="M50 22 L66 8 Q62 22 66 36 Z" fill="#ff8a3d" ${thin}/><path d="M4 23 Q18 4 40 9 Q54 14 54 22 Q52 34 36 37 Q16 38 4 23 Z" fill="#ffb02e" ${thin}/><path d="M28 11 Q34 22 28 36" ${fine}/><circle cx="17" cy="20" r="3.2" fill="${INK}"/>`);
  const DUCK = (c, s, x) => `<g transform="translate(${x} ${44 - 44 * s}) scale(${s})"><path d="M8 26 Q2 20 4 14 Q14 22 24 20 Q34 12 32 8 Q34 -2 45 0 Q56 4 52 16 Q56 34 38 38 Q14 42 8 26 Z" fill="${c}" ${thin}/><path d="M53 8 L64 12 L53 16 Z" fill="#ff9f1c" ${thin}/><circle cx="46" cy="8" r="2.8" fill="${INK}"/><path d="M18 26 Q28 22 36 26 Q32 34 22 32 Z" fill="#fff" opacity=".6" ${thin}/></g>`;
  const ducks = () => svg('0 0 170 48', DUCK('#fff', 1, 104) + DUCK('#ffe066', .58, 64) + DUCK('#ffe066', .58, 32) + DUCK('#ffe066', .58, 0));

  // ---------- The glade: no ink here, it stays behind (memory-scene.js) ----------
  // An old tree at each edge: bark, moss, shelf mushrooms, roots and its leaves over the corner. Drawn for the left; the right is its mirror.
  const trunk = () => `<svg class="bark" viewBox="0 0 120 600" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path d="M-10 0 H54 Q48 180 56 330 Q60 440 74 500 Q86 552 118 588 Q92 584 76 566 Q74 590 62 602 H-10 Z" fill="var(--w-trunk)"/>
      <path d="M12 0 Q20 210 10 380 Q8 470 20 560 M32 60 Q28 240 36 360 Q40 460 54 540 M44 0 Q40 60 44 120" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" opacity=".16"/>
      <path d="M53 150 Q40 160 46 196 Q38 210 48 236 L52 240 Z M60 398 Q42 410 52 446 Q46 470 66 484 L70 490 Z M-10 540 Q20 520 40 552 Q62 548 76 566 Q74 590 62 602 H-10 Z" fill="var(--w-moss)"/>
      <path d="M51 300 q24 -6 26 8 q-12 8 -25 6 z M54 326 q18 -4 20 7 q-9 6 -20 4 z" fill="#e9b98a"/><path d="M52 312 q12 4 24 -3 M54 336 q10 3 19 -3" stroke="#000" stroke-width="2.4" fill="none" opacity=".2"/></svg>` +
    `<svg class="leaves" viewBox="0 0 170 130" aria-hidden="true"><path d="M-10 -10 H158 Q172 8 152 22 Q154 44 128 44 Q122 66 98 60 Q88 84 64 74 Q58 102 34 94 Q20 120 -10 108 Z" fill="var(--w-near)"/><path d="M-10 -10 H120 Q128 8 110 16 Q108 34 86 32 Q78 52 56 44 Q46 68 24 60 Q12 80 -10 72 Z" fill="var(--w-bush)"/></svg>`;
  const trail = () => `<svg class="trail" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M196 0 Q214 40 170 84 Q84 160 128 236 Q190 310 268 366 Q330 440 236 600 H70 Q190 470 176 408 Q96 330 60 262 Q24 160 130 78 Q172 40 178 0 Z" fill="var(--w-path)"/></svg>`;
  const blade = (x, r, h, c = 'var(--w-blade)') => `<path d="M${x} 58 Q${x + r * .3} ${58 - h * .6} ${x + r} ${58 - h}" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const PLANTS = {
    tuft: blade(20, -10, 26) + blade(28, -3, 38) + blade(35, 5, 32) + blade(42, 12, 22),
    clover: [[22, 40], [40, 46]].map(([x, y]) => `<g fill="var(--w-moss)"><circle cx="${x}" cy="${y - 8}" r="8"/><circle cx="${x - 8}" cy="${y + 3}" r="8"/><circle cx="${x + 8}" cy="${y + 3}" r="8"/></g>`).join(''),
    fern: [[-24, 24], [-12, 42], [4, 50], [18, 40], [28, 22]].map(([r, h]) => blade(30, r, h, 'var(--w-moss)')).join(''),
    pebbles: '<g fill="#b9b8b4"><ellipse cx="20" cy="50" rx="13" ry="8"/><ellipse cx="42" cy="53" rx="9" ry="6"/><ellipse cx="33" cy="42" rx="7" ry="5"/></g><g fill="#fff" opacity=".45"><ellipse cx="17" cy="47" rx="6" ry="2.6"/><ellipse cx="40" cy="51" rx="4" ry="2"/></g>',
    leaf: '<path d="M8 46 Q22 24 52 34 Q42 56 8 46 Z" fill="#e8923c"/><path d="M8 46 Q28 42 48 36" stroke="#000" stroke-width="2.4" fill="none" opacity=".25"/>',
    daisies: blade(18, -3, 20) + blade(40, 3, 28) + [[15, 34], [43, 26]].map(([x, y]) => `<g fill="#fff"><circle cx="${x}" cy="${y - 6}" r="5"/><circle cx="${x + 6}" cy="${y}" r="5"/><circle cx="${x}" cy="${y + 6}" r="5"/><circle cx="${x - 6}" cy="${y}" r="5"/></g><circle cx="${x}" cy="${y}" r="4" fill="#ffd23f"/>`).join(''),
    mushrooms: '<path d="M20 58 V38 H28 V58 Z M42 58 V46 H48 V58 Z" fill="#f3e3c6"/><path d="M8 40 Q10 20 24 20 Q38 20 40 40 Q24 46 8 40 Z" fill="#d9634a"/><path d="M35 48 Q36 36 45 36 Q54 36 55 48 Q45 52 35 48 Z" fill="#d98b4a"/><g fill="#fff" opacity=".8"><circle cx="19" cy="31" r="3"/><circle cx="29" cy="28" r="2.6"/></g>',
  };
  const plant = (what) => svg('0 0 60 60', PLANTS[what]);
  const beetle = () => svg('0 0 60 36', `<g class="legs" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M18 26 l-5 8 M28 28 l0 7 M38 26 l5 8"/></g><path d="M49 14 q6 -8 9 -5 M51 17 q8 -3 8 1" ${fine}/><circle cx="46" cy="20" r="8" fill="#3a3a5c"/><path d="M4 26 Q4 4 24 4 Q42 4 43 26 Q24 32 4 26 Z" fill="#2ea58f" ${thin}/><path d="M12 27 Q14 12 26 5" ${fine}/><path d="M20 12 q4 -4 9 -3" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="48" cy="18" r="2" fill="#fff"/>`);
  // The lantern beside each flower: glass and a flame, dark until the evening
  const lamp = () => svg('0 0 40 60', `<path d="M12 14 Q12 3 20 3 Q28 3 28 14" fill="none" ${thin}/><path d="M9 20 L14 12 H26 L31 20 Z" fill="#6b5b8a" ${thin}/><path d="M11 20 H29 V48 H11 Z" fill="#fff3b0" ${thin}/><path d="M20 26 Q28 36 20 44 Q12 36 20 26 Z" fill="#ff9f1c"/><path d="M20 33 Q24 38 20 43 Q16 38 20 33 Z" fill="#fff"/><path d="M7 48 H33 V55 H7 Z" fill="#6b5b8a" ${thin}/>`);
  // The cake of the feast: a slice for everybody, once
  const slice = () => svg('0 0 60 50', `<path d="M4 22 L52 10 Q58 16 56 24 V40 L6 44 Z" fill="#f6c98a" ${st}/><path d="M4 22 L52 10 Q58 16 56 24 L5 30 Z" fill="#ff9ccb" ${thin}/><path d="M6 37 L56 32" stroke="#fff" stroke-width="4"/><circle cx="46" cy="9" r="6" fill="#e5383b" ${thin}/>`);
  const cake = () => svg('0 0 150 104', `<path d="M66 88 H84 L90 100 H60 Z" fill="#c9d3ea" ${st}/><ellipse cx="75" cy="86" rx="70" ry="9" fill="#e8eef6" ${st}/>
    <g class="cake-body"><path d="M18 84 V56 Q75 44 132 56 V84 Q75 94 18 84 Z" fill="#f6c98a" ${st}/><path d="M18 73 Q75 83 132 73" fill="none" stroke="#fff" stroke-width="5"/><path d="M18 56 Q75 44 132 56 V62 Q126 72 119 63 Q111 74 103 65 Q94 76 86 66 Q76 78 67 66 Q58 76 50 65 Q41 74 33 63 Q25 71 18 62 Z" fill="#ff9ccb" ${st}/>
      <path d="M42 53 V32 Q75 23 108 32 V53 Q75 62 42 53 Z" fill="#fbe0bf" ${st}/><path d="M42 32 Q75 23 108 32 V37 Q102 46 96 38 Q89 48 82 40 Q75 50 68 40 Q61 48 54 38 Q48 45 42 37 Z" fill="#b98cff" ${st}/>
      <g fill="#e5383b" ${thin}><circle cx="54" cy="27" r="5.5"/><circle cx="96" cy="27" r="5.5"/></g><ellipse cx="75" cy="18" rx="9" ry="10" fill="#b5651d" ${thin}/><path d="M64 14 Q75 2 86 14 Q75 19 64 14 Z M75 7 V2" fill="#6b3f2a" ${thin}/></g>
    <g class="cake-crumbs" fill="#d59a55"><circle cx="50" cy="84" r="3"/><circle cx="66" cy="88" r="2.4"/><circle cx="88" cy="83" r="3.4"/><circle cx="104" cy="87" r="2.4"/><circle cx="77" cy="82" r="1.8"/></g>`);
  const cup = () => svg('0 0 50 56', `<path d="M36 22 Q50 20 48 32 Q46 42 34 42" fill="none" ${st}/><path d="M6 14 H38 L34 48 Q22 54 10 48 Z" fill="#c88a4a" ${st}/><ellipse cx="22" cy="14" rx="16" ry="5.5" fill="#ff8cc6" ${thin}/><path d="M9 26 H36 M10 38 H35" ${fine} opacity=".5"/>`);
  const bow = (c) => svg('0 0 60 44', `<path d="M30 22 L5 5 Q0 22 5 39 Z M30 22 L55 5 Q60 22 55 39 Z" fill="${c}" ${st}/><circle cx="30" cy="22" r="8" fill="${c}" ${st}/>`);
  const basket = () => svg('0 0 100 80', `<path d="M20 34 Q22 4 50 4 Q78 4 80 34" fill="none" stroke="${INK}" stroke-width="11"/><path d="M20 34 Q22 4 50 4 Q78 4 80 34" fill="none" stroke="#c88a4a" stroke-width="5"/><path d="M8 34 H92 L82 72 Q80 77 74 77 H26 Q20 77 18 72 Z" fill="#dba463" ${st}/><path d="M12 47 H88 M15 60 H85 M32 36 L36 76 M50 36 V76 M68 36 L64 76" ${fine} opacity=".55"/><path d="M4 34 H96" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M5 34 H95" stroke="#c88a4a" stroke-width="4" stroke-linecap="round"/>`);
  const cookie = (gold) => svg('0 0 100 100', `<path d="${spikes(50, 50, 47, 43, 16)}" fill="${gold ? '#ffd23f' : '#e6ab63'}" ${st}/><circle cx="50" cy="50" r="33" fill="#fff8ea" ${thin}/>`);
  const lantern = (c) => svg('0 0 40 56', `<path d="M20 0 V10" ${fine}/><rect x="11" y="9" width="18" height="6" rx="3" fill="${INK}"/><path d="M8 16 H32 Q42 32 32 48 H8 Q-2 32 8 16 Z" fill="${c}" ${thin}/><path d="M16 17 Q10 32 16 47 M24 17 Q30 32 24 47" ${fine} opacity=".45"/>`);

  // The four places of the wood, as she sees them when the game opens (memory.css moves .p-…)
  const spots = {
    pairs: `<ellipse cx="80" cy="118" rx="58" ry="16" fill="#4a3122" opacity=".85"/><g class="p-peek"><g transform="translate(42 40) scale(.76)">${FRIENDS.hedgehog}</g></g>
      <g transform="translate(20 66) scale(1.2 .74)">${lids.leaf(0)}</g><g transform="translate(112 22) scale(.5)">${GROW[1]}</g><g transform="translate(4 40) scale(.42)">${GROW[0]}</g>`,
    blanket: `<path d="M20 82 L140 82 L158 136 L2 136 Z" fill="#fff" ${st}/><g fill="#e5383b"><path d="M20 82 h24 l-7 18 h-23 z M68 82 h24 l1 18 h-26 z M116 82 h24 l6 18 h-23 z M37 100 h30 l-1 18 h-34 z M93 100 h30 l5 18 h-34 z M8 118 h24 l-7 18 h-23 z M66 118 h28 l2 18 h-32 z M128 118 h24 l6 18 h-24 z"/></g><path d="M20 82 L140 82 L158 136 L2 136 Z" fill="none" ${st}/>
      <text x="38" y="116" font-size="30" text-anchor="middle">🍎</text><text x="82" y="122" font-size="32" text-anchor="middle">🧁</text><text x="124" y="114" font-size="28" text-anchor="middle">🍒</text><g class="p-pica"><g transform="translate(40 -2) scale(.84)">${pica().replace(/<\/?svg[^>]*>/g, '')}</g></g>`,
    path: `<g style="--stone:#aab3cc">${[[14, 78], [58, 58], [100, 76], [56, 98]].map(([x, y], i) => `<g class="p-stone p-stone${i + 1}"><g transform="translate(${x} ${y}) scale(.46 .4)">${STONES[i % 2]}</g></g>`).join('')}</g>
      <g class="p-frog"><g transform="translate(99 40) scale(.5)">${FRIENDS.frog}</g></g><g fill="#fff" ${thin} stroke-width="2"><path class="p-note" d="M40 44 v-22 l16 -4 v20 a5.500 4.500 0 1 1 -4 -4 v-10 l-8 2 v18 a5.500 4.500 0 1 1 -4 -4 z"/></g>`,
    sounds: `<path d="M18 140 Q36 112 32 70 Q24 24 46 6 H114 Q136 24 128 70 Q124 112 142 140 Z" fill="#8d5d3b" ${st}/><path d="M40 34 q-5 30 0 54 M121 24 q5 26 0 44" ${fine}/>
      <g transform="translate(34 6) scale(.62)"><g class="p-door">${lids.door(0).slice(lids.door(0).indexOf('<g class="leafdoor">'))}</g></g><g transform="translate(66 6) scale(.62)">${lids.door(1).slice(lids.door(1).indexOf('<g class="leafdoor">'))}</g>
      <g transform="translate(34 66) scale(.62)">${lids.door(2).slice(lids.door(2).indexOf('<g class="leafdoor">'))}</g><g transform="translate(66 66) scale(.62)"><g class="p-door p-door2">${lids.door(3).slice(lids.door(3).indexOf('<g class="leafdoor">'))}</g></g>
      <g class="p-waves" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M136 34 q10 12 0 26"/><path d="M148 24 q18 22 0 46"/></g>`,
  };
  const spot = (id) => svg('0 0 160 140', spots[id]);

  window.NouArt = { nou, friend, FRIENDS: Object.keys(FRIENDS), peek, pica, wing, lid, LIDS, grow, clock, home, place, trees, trunk, trail, plant, beetle, stone, lily, fish, ducks, bow, lamp, cake, slice, cup, basket, cookie, lantern, spot };
})();
