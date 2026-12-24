// The corner of L'escola dels monstres (docs/WORLD.md): what the school gains, and HER monsters using it.
// Her monsters are not prizes: they come from mellis.monsters.album and .waiting (only read here) and live in the yard and at the
// windows; with fewer than three, pupils of the house keep them company. Their words, drawings and acts are the game's own files
// (monsters-data.js, monsters-art.js, monsters-acts.css), brought by `mount`.
//   ⭐ a sleepy thing that hops · ⭐⭐ it wakes up and one of her monsters uses it · ⭐⭐⭐ three of them, in a grander way
// The megaphone is a toy in English with no wrong answers: a colour + a part + something to do, and the ones that match come and do it.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const M = window.Mellis || Mellis, W = M.world;

  // ---------- Drawings: each one is a creature too (it has eyes). data-p names what moves in its trick ----------
  const K = '#3a3a5c';
  const o = (w) => `stroke="${K}" stroke-width="${w || 4}" stroke-linejoin="round" stroke-linecap="round"`;
  const pipe = (d, c, w) => `<path d="${d}" fill="none" ${o(w + 7)}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // Asleep until it learns its trick (level 1): the lids are down. [x, y, r] each
  const eyes = (lv, lid, list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${o(3)}/><circle cx="${x}" cy="${y + (lv === 1 ? r * 0.35 : 0)}" r="${r * 0.52}" fill="${K}"/>${lv === 1
    ? `<path d="M${x - r} ${y + r * 0.2} A${r} ${r} 0 1 1 ${x + r} ${y + r * 0.2} z" fill="${lid}" ${o(3)}/>` : `<circle cx="${x + r * 0.2}" cy="${y - r * 0.25}" r="${r * 0.18}" fill="#fff"/>`}`).join('');
  const mouth = (lv, x, y, w) => (lv === 1 ? `<path d="M${x - w * 0.3} ${y + 1} h${w * 0.6}" fill="none" ${o(3)}/>`
    : `<path d="M${x - w / 2} ${y} h${w} q${-w * 0.08} ${w * 0.62} ${-w / 2} ${w * 0.62} q${-w * 0.42} 0 ${-w / 2} ${-w * 0.62} z" fill="#a3203f" ${o(3)}/><path d="M${x - w * 0.22} ${y + 1} h${w * 0.2} v${w * 0.2} h${-w * 0.2} z" fill="#fff"/>`);
  const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

  const wheelOf = (x, y, r) => `<g data-p="tyre" data-at="${x} ${y}"><circle cx="${x}" cy="${y}" r="${r}" fill="#5b6080" ${o()}/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#fff" ${o(3)}/><path d="M${x} ${y - r * 0.42} V${y + r * 0.42}" ${o(2.5)}/></g>`;
  const ART = {
    bell: (lv) => svg(100, 100, `${pipe('M14 95 V14 M86 95 V14 M6 14 H94', '#c98a4f', 7)}
      <g data-p="bell" data-at="50 16"><path d="M50 18 V26" ${o(6)}/><circle cx="50" cy="78" r="8" fill="#ff6fb5" ${o()}/>${lv > 1 ? `<path d="M50 84 V92" ${o()}/><circle cx="50" cy="93" r="5" fill="#ff5a5a" ${o(3)}/>` : ''}
      <path d="M50 24 C31 24 28 40 27 54 C26 64 20 67 18 74 H82 C80 67 74 64 73 54 C72 40 69 24 50 24 z" fill="#2ec4b6" ${o()}/><path d="M24 65 H76" ${o(3)}/>${eyes(lv, '#22a89c', [[40, 43, 8], [60, 43, 8]])}${mouth(lv, 50, 54, 14)}</g>`),
    slide: (lv) => svg(104, 100, `${pipe('M10 95 V44 M30 95 V44 M10 60 H30 M10 76 H30', '#ffb35c', 5)}${pipe('M66 95 V72', '#ffb35c', 5)}
      <path d="M40 38 C64 38 58 82 97 85" fill="none" ${o(26)}/><path d="M40 38 C64 38 58 82 97 85" fill="none" stroke="#ff7fae" stroke-width="18.5" stroke-linecap="round"/><path d="M50 42 C62 50 60 80 92 85" fill="none" stroke="#d94f86" stroke-width="3" stroke-linecap="round"/>
      <path d="M12 14 L4 2 L22 8 z M52 14 L62 2 L43 8 z" fill="#ffe066" ${o()}/><path d="M6 44 C0 16 14 6 33 6 C54 6 64 18 60 36 Q58 40 50 36 Q46 46 38 38 Q32 48 25 40 Q20 48 6 44 z" fill="#8f5fe8" ${o()}/>${eyes(lv, '#7a4ad4', [[22, 22, 8.5], [44, 22, 8.5]])}`),
    drum: (lv) => svg(100, 96, `${pipe('M28 26 L12 7', '#ffd59a', 4)}${pipe('M72 26 L88 7', '#ffd59a', 4)}<circle cx="11" cy="7" r="6" fill="#4aa3ff" ${o()}/><circle cx="89" cy="7" r="6" fill="#4aa3ff" ${o()}/>
      <path d="M10 34 V78 Q50 106 90 78 V34 z" fill="#ff5a5a" ${o()}/><path d="M10 78 Q50 106 90 78 V69 Q50 97 10 69 z M10 34 V44 Q50 66 90 44 V34 z" fill="#fff4d6" ${o()}/>
      <g data-p="skin" data-at="50 34"><ellipse cx="50" cy="33" rx="40" ry="12" fill="#fff" ${o()}/><ellipse cx="50" cy="33" rx="22" ry="5.5" fill="#dbe6ff"/></g>${eyes(lv, '#d93f49', [[36, 62, 8], [64, 62, 8]])}${mouth(lv, 50, 69, 15)}`),
    trampoline: (lv) => svg(104, 88, `${pipe('M10 80 V12 M94 80 V12', '#8a90a8', 5)}<path d="M10 14 Q52 38 94 14" fill="none" ${o(3)}/>${[[23, 20, '#ff6fb5'], [43, 25, '#ffe066'], [61, 25, '#7bdff2'], [81, 20, '#ff9f1c']].map(([x, y, c]) => `<path d="M${x - 7} ${y - 1} h14 l-7 13 z" fill="${c}" ${o(3)}/>`).join('')}
      ${pipe('M26 74 V83 M78 74 V83', '#8a90a8', 5)}<path d="M4 52 V64 Q52 92 100 64 V52 z" fill="#5cc46a" ${o()}/><ellipse cx="52" cy="51" rx="48" ry="14" fill="#8be08f" ${o()}/>
      <g data-p="mat" data-at="52 51"><ellipse cx="52" cy="50" rx="35" ry="8.5" fill="#4b3a6e" ${o(3)}/></g>${eyes(lv, '#46a855', [[40, 69, 7], [64, 69, 7]])}`),
    icecream: (lv) => svg(100, 100, `${pipe('M24 56 V20', '#ffd59a', 4)}<path d="M2 26 Q24 -8 48 26 Q42 20 36 26 Q30 20 25 26 Q19 20 13 26 Q8 20 2 26 z" fill="#ff9f1c" ${o()}/><path d="M17 23 Q21 8 25 6 Q30 9 32 23 Q29 21 25 25 Q21 21 17 23 z" fill="#fff"/>
      <path d="M55 38 H89 L72 66 z" fill="#ffc77d" ${o()}/><path d="M63 40 L76 58 M81 40 L67 58" stroke="#c98a4f" stroke-width="2.5"/><circle cx="62" cy="31" r="11" fill="#8be0c4" ${o()}/><circle cx="82" cy="31" r="11" fill="#c79bff" ${o()}/><circle cx="72" cy="19" r="11" fill="#fff4d6" ${o()}/>${lv > 1 ? `<circle cx="72" cy="7" r="4.5" fill="#ff3b3b" ${o(3)}/>` : ''}
      <path d="M8 52 H92 V84 H8 z" fill="#ff8cc6" ${o()}/><path d="M8 52 H92 V60 H8 z" fill="#fff" ${o()}/>${eyes(lv, '#e76bab', [[38, 70, 7], [60, 70, 7]])}${mouth(lv, 49, 76, 9)}${wheelOf(22, 88, 10)}${wheelOf(78, 88, 10)}`),
    swing: (lv) => svg(104, 100, `${pipe('M6 95 L20 10 L34 95 M70 95 L84 10 L98 95', '#4aa3ff', 6)}${pipe('M14 10 H90', '#ffe066', 7)}
      <g data-p="swing" data-at="52 10"><path d="M38 12 V62 M66 12 V62" ${o(4)}/><rect x="29" y="56" width="46" height="25" rx="12" fill="#5cc46a" ${o()}/>${eyes(lv, '#46a855', [[43, 66, 6.5], [61, 66, 6.5]])}${lv > 1 ? `<path d="M48 74 q4 4 8 0" fill="none" ${o(3)}/>` : ''}</g>`),
    bubbles: (lv) => svg(100, 100, `<path d="M20 92 L14 97 M52 92 L58 97" ${o(8)}/>${pipe('M10 66 H3 V52', '#ffd59a', 4)}<path d="M46 56 C66 54 60 34 52 14 Q72 -2 97 22 C82 32 82 76 50 84 z" fill="#ff9f1c" ${o()}/><ellipse cx="75" cy="16" rx="24" ry="8" transform="rotate(14 75 16)" fill="#a34e00" ${o()}/>
      <circle cx="36" cy="66" r="29" fill="#a86bea" ${o()}/><circle cx="36" cy="66" r="21" fill="#e9d8ff" ${o(3)}/>${eyes(lv, '#c5a2f5', [[28, 62, 7], [45, 62, 7]])}${mouth(lv, 36, 73, 12)}
      ${(lv === 1 ? [[72, 13, 7]] : [[66, 11, 8], [83, 8, 7], [74, 22, 6]]).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9f3ff" ${o(3)}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#fff"/>`).join('')}`),
    rocket: (lv) => svg(92, 104, `${lv > 1 ? '<g data-p="flame" data-at="46 84" opacity="0"><path d="M32 86 Q30 108 40 104 Q46 126 53 104 Q62 108 60 86 z" fill="#ff9f1c" stroke="#ff5a5a" stroke-width="4" stroke-linejoin="round"/><path d="M39 86 Q46 112 53 86 z" fill="#ffe066"/></g>' : ''}
      <path d="M26 50 L6 78 L8 101 L30 80 z M66 50 L86 78 L84 101 L62 80 z" fill="#ff5a5a" ${o()}/><path d="M34 78 H58 L63 92 H29 z" fill="#8a90a8" ${o()}/><path d="M46 3 C70 20 74 50 66 80 H26 C18 50 22 20 46 3 z" fill="#7bdff2" ${o()}/><path d="M46 3 C56 10 62 18 65 27 H27 C30 18 36 10 46 3 z" fill="#ff5a5a" ${o()}/>${eyes(lv, '#4fc2da', [[46, 45, 14]])}${mouth(lv, 46, 64, 15)}`),
    bus: (lv) => svg(104, 86, `${pipe('M8 30 V8', '#8a90a8', 3)}<path d="M9 5 H28 L23 11 L28 17 H9 z" fill="#ffe066" ${o()}/><path d="M4 26 H88 Q100 26 100 42 V74 H4 z" fill="#e5383b" ${o()}/><path d="M4 26 H88 Q94 26 97 33 H4 z" fill="#fff" ${o()}/>
      <rect x="11" y="41" width="17" height="15" rx="4" fill="#bfeaff" ${o(3)}/><rect x="33" y="41" width="17" height="15" rx="4" fill="#bfeaff" ${o(3)}/><path d="M4 63 H100" ${o(3)}/>${eyes(lv, '#c22b31', [[66, 48, 9], [87, 48, 9]])}${mouth(lv, 78, 60, 14)}${wheelOf(25, 74, 10)}${wheelOf(77, 75, 10)}`),
    pool: (lv) => svg(104, 98, `<path d="M94 62 Q106 46 98 34 Q86 38 78 54 z" fill="#ffa9d2" ${o()}/><ellipse cx="54" cy="72" rx="46" ry="23" fill="#ff6fb5" ${o()}/><path d="M54 95 a46 23 0 0 1 -20 -2 l4 -12 a34 14 0 0 0 30 0 l6 11 a46 23 0 0 1 -20 3 z" fill="#fff" ${o(3)}/><g data-p="water" data-at="54 65"><ellipse cx="54" cy="65" rx="34" ry="12" fill="#4fc3f7" ${o()}/><path d="M34 64 q5 -5 10 0 t10 0 M56 70 q5 -5 10 0 t10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      ${pipe('M17 72 C-2 54 32 44 24 22', '#ff8cc6', 13)}<path d="M40 14 Q60 16 52 34 Q48 26 36 27 z" fill="#ffe9c4" ${o()}/><path d="M51 22 Q56 28 52 34 Q49 29 46 27 z" fill="${K}"/><circle cx="27" cy="19" r="15" fill="#ff8cc6" ${o()}/>${eyes(lv, '#e76bab', [[30, 17, 7.5]])}`),
    wheel: (lv) => svg(100, 104, `${pipe('M24 100 L50 48 L76 100', '#ff9f1c', 7)}<path d="M16 100 H84" ${o(6)}/><g data-p="wheel" data-at="50 48">${[0, 60, 120].map((a) => `<path d="M50 14 V82" transform="rotate(${a} 50 48)" ${o(4)}/>`).join('')}<circle cx="50" cy="48" r="33" fill="none" ${o(9)}/><circle cx="50" cy="48" r="33" fill="none" stroke="#2ec4b6" stroke-width="3.5"/>
      ${[['#ff5a5a', 0], ['#ffe066', 60], ['#5cc46a', 120], ['#4aa3ff', 180], ['#ff8cc6', 240], ['#a86bea', 300]].map(([c, a]) => { const x = 50 + 33 * Math.sin(a * Math.PI / 180), y = 48 - 33 * Math.cos(a * Math.PI / 180); return `<g data-p="cab" data-at="${x.toFixed(1)} ${y.toFixed(1)}"><path d="M${(x - 9).toFixed(1)} ${(y - 2).toFixed(1)} h18 q0 12 -9 12 q-9 0 -9 -12 z" fill="${c}" ${o(3)}/><path d="M${(x - 9).toFixed(1)} ${(y - 2).toFixed(1)} q9 -14 18 0" fill="#fff" ${o(3)}/></g>`; }).join('')}</g>
      <circle cx="50" cy="48" r="17" fill="#8f5fe8" ${o()}/>${eyes(lv, '#7a4ad4', [[50, 46, 9.5]])}${lv > 1 ? `<path d="M45 58 q5 4 10 0" fill="none" ${o(3)}/>` : ''}`),
    piano: (lv) => svg(104, 96, `<path d="M14 34 L38 5 Q74 -2 98 16 L92 36 z" fill="#4b3a9e" ${o()}/><path d="M80 34 L72 12" ${o(4)}/>${pipe('M18 74 V91 M86 74 V91', '#4b3a9e', 6)}<path d="M6 50 Q6 28 30 28 H74 Q98 28 98 50 V58 H6 z" fill="#4aa3ff" ${o()}/>
      <g data-p="keys" data-at="52 66"><rect x="4" y="56" width="96" height="21" rx="6" fill="#fff" ${o()}/>${[18, 32, 46, 60, 74, 87].map((x) => `<path d="M${x} 58 V76" ${o(2.5)}/>`).join('')}${[18, 32, 60, 74, 87].map((x) => `<path d="M${x - 3.5} 57 h7 v10 h-7 z" fill="${K}"/>`).join('')}</g>${eyes(lv, '#2f86e0', [[38, 42, 8.5], [66, 42, 8.5]])}`),
  };

  // ---------- The school seen from its place: a hut, a school, a castle of a school. It is a monster too ----------
  function landmark({ have, total }) {
    const size = have >= total ? 3 : have >= 6 ? 2 : 1;
    let lit = have;
    const pane = (x, y) => `<path d="M${x} ${y + 17} v-9 a7 7 0 0 1 14 0 v9 z" fill="${lit-- > 0 ? '#ffe27a' : '#8fb7d8'}" ${o(3)}/>`;
    const wing = (x) => `<path d="M${x} 80 h40 v52 h-40 z" fill="#ffc98a" ${o()}/><path d="M${x - 5} 82 l8 -17 h34 l8 17 z" fill="#8f5fe8" ${o()}/>${pane(x + 5, 88)}${pane(x + 22, 88)}${pane(x + 5, 110)}${pane(x + 22, 110)}`;
    const tower = (x, c) => `<path d="M${x} 48 h24 v84 h-24 z" fill="#ffd9a0" ${o()}/><path d="M${x - 5} 50 L${x + 12} 14 L${x + 29} 50 z" fill="${c}" ${o()}/>${pane(x + 5, 58)}<path d="M${x + 12} 14 V3" ${o(3)}/><path d="M${x + 12} 2 h13 l-4 4 4 4 h-13 z" fill="#ff6fb5" ${o(2.5)}/>`;
    const roof = size === 1 ? 'M50 80 L85 44 L120 80 z' : 'M46 62 L85 20 L124 62 z', wall = size === 1 ? 'M56 78 h58 v54 h-58 z' : 'M54 60 h62 v72 h-62 z', y = size === 1 ? 66 : 48;
    return `<svg viewBox="0 0 170 146" xmlns="http://www.w3.org/2000/svg"><ellipse cx="85" cy="134" rx="82" ry="10" fill="#4f9f58"/>
      ${size > 1 ? wing(16) + wing(114) : `<path d="M22 132 v-18 M32 132 v-18 M42 132 v-18 M18 120 h30 M128 132 v-18 M138 132 v-18 M148 132 v-18 M122 120 h30" ${o(4)}/>`}
      ${size > 2 ? tower(2, '#2ec4b6') + tower(144, '#2ec4b6') + '<path d="M14 44 Q85 78 156 44" fill="none" stroke="#3a3a5c" stroke-width="2.5"/>' + ['#ff5a5a', '#ffe066', '#4aa3ff', '#5cc46a', '#ff8cc6'].map((c, i) => `<path d="M${38 + i * 21} ${[54, 59, 61, 59, 54][i]} h11 l-5.5 10 z" fill="${c}" ${o(2)}/>`).join('') : ''}
      <path d="${wall}" fill="#ffd9a0" ${o()}/><path d="${roof}" fill="#e5684a" ${o()}/>
      ${eyes(have ? 2 : 1, '#c9543a', [[74, y + 1, 8], [96, y + 1, 8]])}${size > 1 ? pane(62, 72) + pane(94, 72) : pane(60, 86) + pane(96, 86)}
      <path d="M72 132 V110 a13 13 0 0 1 26 0 V132 z" fill="#7b2550" ${o()}/><path d="M74 107 l5 8 5 -9 5 9 5 -8" fill="#fff" ${o(2)}/>
    </svg>`;
  }

  // ---------- The pupils of the house (when she has made fewer than three) ----------
  const HOUSE = [
    { color: 'blue', eyes: 1, arms: 2, size: 'normal', mouth: 'smile', top: 'bow', can: 'dance', likes: 'cake' },
    { color: 'green', eyes: 3, arms: 4, size: 'normal', top: 'horns', mouth: 'teeth', can: 'hop' },
    { color: 'orange', eyes: 2, arms: 2, size: 'small', back: 'wings', mouth: 'tongue', can: 'fly' },
  ];

  // ---------- Tricks: the thing does its own, and her monsters use it ----------
  // Places are in % of the prize's width: [x from its left, y up from its feet]. A path is a list of [time 0–1, x, y, turn, size, squash].
  // `now` is the scene while she is in this corner; on the prize's card, or visiting another corner, the thing works by itself.
  let now = null;
  const N = (f, at, d, type, vol, to) => W.note(f, at, d, type, vol, to);
  const boom = (at, f) => { N(f || 130, at, 0.28, 'sine', 0.4, 48); N(900, at, 0.05, 'square', 0.04, 300); };
  const tada = (at) => [523, 659, 784, 1047].forEach((f, i) => N(f, at + i * 0.07, 0.5, 'triangle', 0.13));
  // one who sits on something that moves or turns: self frames are [time, dx, dy up, turn], round the point `pivot`
  const seated = (self, [sx, sy], [px, py], size, dt) => self.map(([t, dx, dy, r]) => {
    const a = (r || 0) * Math.PI / 180, x = sx - px, y = sy - py;
    return [t, px + dx + x * Math.cos(a) + y * Math.sin(a), py + dy + y * Math.cos(a) - x * Math.sin(a) + (dt || 0), r || 0, size];
  });
  const beats = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / n)).flat();
  const swingAt = (lv) => [0, 0.6, -0.8, 1, -1, 1, -1, 0].map((k, i) => [i / 7, 0, 0, k * (lv > 2 ? 58 : 28)]);

  const TRICK = {
    bell: {
      ms: (lv) => (lv > 2 ? 3400 : 2300), parts: (lv) => ({ bell: [0, -1, 1, -1, 1, -1, 0.5, 0].map((k) => ({ transform: `rotate(${k * (lv > 2 ? 27 : 15)}deg)` })) }),
      // the first one pulls the rope; the others jump under it
      from: (i) => [[50, -14], [6, 0], [98, 0]][i],
      path: (i, lv) => beats(lv > 2 ? 6 : 4, (k, t) => { const n = lv > 2 ? 6 : 4, d = 1 / n, x = [50, 6, 98][i], y = i ? 0 : -14, side = i ? 0 : (k % 2 ? 9 : -9); return [[t, x, y, 0, 0.68, 0.88], [t + d * 0.5, x + side, i ? 46 : 8, side * 1.4, 0.68, 1.08]]; }).concat([[1, [50, 6, 98][i], i ? 0 : -14, 0, 0.68]]),
      sound: (lv) => (lv > 2 ? [784, 659, 523, 392, 523, 659, 784, 1047] : [784, 587, 784, 587]).forEach((f, i) => { N(f, i * (lv > 2 ? 0.4 : 0.52), 1.3, 'sine', 0.17); N(f * 2.76, i * (lv > 2 ? 0.4 : 0.52), 0.5, 'sine', 0.05); }),
      end: (el, lv) => { if (lv > 2) W.bits(el, ['🔔', '⭐', '🎵'], 9); },
    },
    slide: {
      ms: () => 2500, gap: 620, from: () => [19, 0],
      path: (i, lv) => [[0, 19, 0, 0, 0.7], [0.1, 19, 14, -7, 0.7], [0.2, 21, 28, 7, 0.7], [0.3, 19, 42, -7, 0.7], [0.4, 26, 62, 0, 0.7], [0.48, 44, 56, 0, 0.7, 0.85], [0.6, 59, 36, 28, 0.7], [0.72, 78, 18, 20, 0.7], [0.8, 96, 10, 0, 0.7],
        [0.9, 116, lv > 2 ? 58 : 26, lv > 2 ? 200 : 8, 0.75], [1, 128, 0, lv > 2 ? 360 : 0, 0.8]],
      sound: (lv) => [0, 1, 2].slice(0, lv > 2 ? 3 : 1).forEach((i) => { const t = i * 0.62; [330, 392, 440, 523].forEach((f, k) => N(f, t + k * 0.22, 0.12, 'triangle', 0.14)); N(1250, t + 1.15, 0.75, 'sine', 0.13, 240); boom(t + 2.35, 160); }),
      cues: (el, lv) => [0, 1, 2].slice(0, lv > 2 ? 3 : 1).map((i) => [2300 + i * 620, () => W.bits(el, lv > 2 ? ['⭐', '✨'] : ['💨'], lv > 2 ? 5 : 2, { y: 0.85 })]),
    },
    drum: {
      ms: (lv) => (lv > 2 ? 3300 : 2000), from: (i) => [[50, 0], [-8, 0], [108, 0]][i],
      parts: (lv) => ({ skin: beats(lv > 2 ? 8 : 4, () => [{ transform: 'scale(1.04, .7)' }, { transform: 'none' }]).concat([{ transform: 'none' }]) }),
      path: (i, lv) => { const n = lv > 2 ? 8 : 4, x = [50, -8, 108][i]; return [[0, x, 0, 0, 0.75], [0.08, x, i ? 0 : 92, 0, 0.75]].concat(beats(n, (k, t) => { const a = 0.12 + t * 0.85, d = 0.85 / n; return i ? [[a, x, k % 2 ? 0 : 30, k % 2 ? 0 : (i > 1 ? -12 : 12), 0.75]] : [[a, x, 62, 0, 0.75, 0.82], [a + d * 0.5, x, lv > 2 ? 108 : 90, k % 2 ? 14 : -14, 0.75, 1.06]]; }), [[1, x, i ? 0 : 62, 0, 0.75]]); },
      sound: (lv) => { const n = lv > 2 ? 8 : 4, d = (lv > 2 ? 3300 : 2000) / 1000; for (let k = 0; k < n; k++) { boom((0.12 + k / n * 0.85) * d, k % 4 === 3 ? 190 : 120); if (lv > 2) N(1700, (0.12 + (k + 0.5) / n * 0.85) * d, 0.06, 'square', 0.035); } },
      end: (el, lv) => W.bits(el, ['🥁', '🎵', '💥'], lv > 2 ? 9 : 3, { up: true }),
    },
    trampoline: {
      ms: (lv) => (lv > 2 ? 3600 : 2700), from: (i) => [[50, 0], [16, 0], [84, 0]][i],
      parts: (lv) => ({ mat: beats(lv > 2 ? 5 : 4, () => [{ transform: 'translateY(5px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }]).concat([{ transform: 'none' }]) }),
      // higher and higher; golden: three at once, with a somersault in every jump
      path: (i, lv) => {
        const n = lv > 2 ? 5 : 4, x = [50, 22, 78][i], high = lv > 2 ? [90, 130, 165, 165, 110] : [75, 100, 125, 90], flip = lv > 2 ? (i === 1 ? -360 : 360) : 0;
        return beats(n, (k, t) => [[t, x, 36, k * flip, 0.72, 0.78], [t + 0.5 / n, x, high[(k + i) % n], (k + 0.5) * flip + (flip ? 0 : k % 2 ? 10 : -10), 0.72, 1.08]]).concat([[1, x, 36, n * flip, 0.72]]);
      },
      sound: (lv) => { const n = lv > 2 ? 5 : 4, d = (lv > 2 ? 3.6 : 2.7) / n; for (let k = 0; k < n; k++) N(170 + k * 45, k * d, d * 0.6, 'sine', 0.2, 620 + k * 110); },
      end: (el, lv) => W.bits(el, ['⭐', '✨'], lv > 2 ? 10 : 3, { y: 0 }),
    },
    icecream: {
      ms: (lv) => (lv > 2 ? 3000 : 2300), from: (i) => [[104, 0], [-6, 0], [48, -9]][i], self: () => [[0, 0, 0, 0], [0.1, 0, 0, -5], [0.2, 0, 7, 5], [0.3, 0, 0, -3], [0.4, 0, 0, 0], [1, 0, 0, 0]],
      path: (i) => { const [x, y] = [[104, 0], [-6, 0], [48, -9]][i]; return [[0, x, y, 0, 0.85], [0.3, x, y + 16, 0, 0.85, 1.06], [0.4, x, y, 0, 0.85]].concat([0.5, 0.6, 0.7, 0.8].flatMap((t) => [[t, x, y, 0, 0.85, 0.84], [t + 0.05, x, y, 0, 0.85, 1.05]]), [[0.92, x, y + 24, 10, 0.85], [1, x, y, 0, 0.85]]); },
      sound: () => { [784, 659, 784, 988, 880, 784].forEach((f, i) => N(f, i * 0.15, 0.25, 'sine', 0.13)); [1.25, 1.5, 1.75, 2].forEach((t) => N(300, t, 0.08, 'square', 0.04, 160)); },
      cues: (el, lv) => [[250, () => W.bits(el, ['🍦', '🍧', '🍨'], lv > 2 ? 12 : 3, { up: true, fall: lv > 2 ? 90 : 40 })], [1900, () => W.bits(el, ['💛', '😋', '💜'], lv > 2 ? 6 : 2, { up: true })]],
    },
    swing: {
      ms: (lv) => (lv > 2 ? 4200 : 3000), from: (i) => [[50, 0], [-6, 0], [108, 0]][i],
      parts: (lv) => ({ swing: swingAt(lv).map(([t, , , r]) => ({ offset: t, transform: `rotate(${-r}deg)` })) }),
      path: (i, lv) => (i ? beats(7, (k, t) => [[t, i > 1 ? 108 : -6, (k + i) % 2 ? 0 : 34, 0, 0.72, (k + i) % 2 ? 0.86 : 1.06]]).concat([[1, i > 1 ? 108 : -6, 0, 0, 0.72]]) : seated(swingAt(lv), [50, 40], [50, 86], 0.72).map((f) => [f[0], f[1], f[2], f[3], f[4]])),
      sound: (lv) => { const d = (lv > 2 ? 4.2 : 3) / 7; for (let k = 0; k < 7; k++) N(k % 2 ? 520 : 390, k * d, d * 0.9, 'sine', 0.12, k % 2 ? 390 : 520); if (lv > 2) tada(3.7); },
      end: (el, lv) => { if (lv > 2) W.bits(el, ['💛', '⭐', '💚'], 9); },
    },
    bubbles: {
      ms: (lv) => (lv > 2 ? 4200 : 3300), gap: 260, from: () => [100, 0], bubble: [0.1, 0.8],
      self: () => [[0, 0, 0, 0], [0.06, 0, 0, -5], [0.12, 0, 4, 5], [0.18, 0, 0, -5], [0.24, 0, 4, 5], [0.32, 0, 0, 0], [1, 0, 0, 0]],
      path: (i, lv) => { const x = [92, 60, 124][i] - (lv > 2 ? 10 : 0), top = lv > 2 ? [150, 125, 100][i] : 105; return [[0, 100, 0, 0, 0.7], [0.1, 86, 52, 0, 0.45], [0.3, x + 9, top * 0.6, -9, 0.62], [0.5, x - 9, top * 0.85, 9, 0.62], [0.66, x + 7, top, -7, 0.62], [0.8, x, top + 6, 0, 0.62], [0.9, x, 0, 0, 0.72, 0.7], [0.95, x, 16, 0, 0.72], [1, x, 0, 0, 0.72]]; },
      sound: (lv) => { for (let k = 0; k < 9; k++) N(500 + (k * 137) % 500, k * 0.2, 0.13, 'sine', 0.1, 1100 + (k * 91) % 400); [0, 1, 2].slice(0, lv > 2 ? 3 : 1).forEach((i) => N(1500, (lv > 2 ? 3.36 : 2.64) + i * 0.26, 0.09, 'sine', 0.2, 300)); },
      cues: (el, lv) => [0, 700, 1400].map((t) => [t, () => W.bits(el, ['🫧'], lv > 2 ? 6 : 3, { up: true, y: 0.1 })]),
    },
    rocket: {
      ms: (lv) => (lv > 2 ? 4000 : 2900), from: (i) => [[50, 0], [2, 0], [98, 0]][i], front: true,
      self: (lv) => (lv > 2 ? [[0, 0, 0, 0], [0.05, -2, 0, -2], [0.1, 2, 0, 2], [0.15, -2, 0, -2], [0.2, 0, 0, 0], [0.36, 0, 150, 0], [0.46, 40, 190, 90], [0.56, 0, 220, 180], [0.66, -40, 180, 270], [0.76, 0, 140, 360], [0.94, 0, 0, 360], [1, 0, 0, 360]]
        : [[0, 0, 0, 0], [0.07, -2, 0, -2], [0.14, 2, 0, 2], [0.2, -2, 0, -2], [0.26, 0, 0, 0], [0.5, 0, 105, 0], [0.6, 0, 118, 5], [0.7, 0, 105, -5], [0.94, 0, 0, 0], [1, 0, 0, 0]]),
      parts: () => ({ flame: [[0, 0], [0.12, 1], [0.92, 1], [0.95, 0], [1, 0]].map(([offset, opacity]) => ({ offset, opacity })) }),
      path: (i, lv) => seated(TRICK.rocket.self(lv), [[50, 104], [8, 40], [92, 40]][i], [50, 55], 0.55),
      sound: (lv) => { N(70, 0, 0.8, 'sawtooth', 0.07, 130); N(130, 0.7, lv > 2 ? 1.6 : 1, 'sawtooth', 0.06, 620); N(620, lv > 2 ? 2.4 : 1.8, 0.9, 'sine', 0.12, 160); boom(lv > 2 ? 3.7 : 2.7, 90); },
      cues: (el, lv) => [[500, () => W.bits(el, ['💨', '☁️'], 5, { y: 0.95 })], ...(lv > 2 ? [[2100, () => W.bits(el, ['✨', '⭐', '🌟'], 12)]] : [])],
    },
    bus: {
      ms: (lv) => (lv > 2 ? 4200 : 2600), from: (i) => [30 + i * 22, 0], front: true,
      self: (lv, at) => (lv > 2 ? [[0, 0, 0, 0], [0.08, -8, 0, 3], [0.45, at.right + 20, 0, -2], [0.451, -at.left - 20, 0, -2], [0.9, 7, 0, -3], [0.96, 0, 0, 2], [1, 0, 0, 0]]
        : ((d) => [[0, 0, 0, 0], [0.1, -6, 0, 3], [0.45, d, 0, -2], [0.55, d, 0, 2], [0.92, 0, 0, -2], [1, 0, 0, 0]])(at.right > 200 ? Math.min(150, at.right - 105) : at.left > 200 ? -Math.min(150, at.left - 105) : 0)),
      parts: (lv) => ({ tyre: [{ transform: 'rotate(0deg)' }, { transform: `rotate(${lv > 2 ? 2160 : 360}deg)` }] }),
      path: (i, lv, at) => seated(TRICK.bus.self(lv, at), [[34, 55], [60, 55], [82, 55]][i], [50, 0], 0.55).map((f, k) => [f[0], f[1], f[2] + (k % 2 ? 5 : 0), f[3], f[4]]),
      sound: (lv) => { [0, 0.2].forEach((t) => { N(330, t, 0.15, 'square', 0.07); N(415, t, 0.15, 'square', 0.07); }); for (let k = 0; k < (lv > 2 ? 16 : 9); k++) N(85 + (k % 2) * 16, 0.5 + k * 0.2, 0.16, 'sawtooth', 0.045); if (lv > 2) [3.5, 3.7].forEach((t) => { N(330, t, 0.15, 'square', 0.07); N(415, t, 0.15, 'square', 0.07); }); },
      cues: (el, lv) => [[300, () => W.bits(el, ['💨'], lv > 2 ? 5 : 3, { y: 0.8 })]],
    },
    pool: {
      ms: () => 2700, gap: 520, from: () => [-6, 0],
      parts: () => ({ water: [0, 0, 1, 0, 0.6, 0, 0.3, 0].map((k) => ({ transform: `scale(${1 + k * 0.05}, ${1 + k * 0.3})` })) }),
      path: (i, lv) => { const x = [52, 36, 68][i], r = lv > 2 ? 360 : 0; return [[0, -6, 0, 0, 0.7, 0.85], [0.18, 16, lv > 2 ? 150 : 100, r / 2, 0.68], [0.32, x, 26, r, 0.6, 0.7], [0.4, x, 46, r, 0.6], [0.48, x, 28, r - 6, 0.6], [0.58, x + 5, 34, r + 8, 0.6], [0.68, x - 5, 28, r - 8, 0.6], [0.78, x, 34, r, 0.6], [0.9, 96, 66, r, 0.68], [1, 116, 0, r, 0.75]]; },
      sound: (lv) => [0, 1, 2].slice(0, lv > 2 ? 3 : 1).forEach((i) => { const t = i * 0.52; N(300, t, 0.4, 'sine', 0.13, 900); N(800, t + 0.85, 0.4, 'sine', 0.2, 130); N(1700, t + 0.9, 0.25, 'sine', 0.08, 500); }),
      cues: (el, lv) => [0, 1, 2].slice(0, lv > 2 ? 3 : 1).map((i) => [860 + i * 520, () => W.bits(el, ['💧', '💦'], lv > 2 ? 10 : 7, { up: true, y: 0.6, fall: 50 })]),
    },
    wheel: {
      ms: (lv) => (lv > 2 ? 5200 : 3600), from: (i) => [[50, 0], [6, 0], [94, 0]][i],
      parts: (lv) => { const all = lv > 2 ? 720 : 360; return { wheel: [{ transform: 'rotate(0deg)' }, { transform: `rotate(${all}deg)` }], cab: [{ transform: 'rotate(0deg)' }, { transform: `rotate(${-all}deg)` }] }; },
      path: (i, lv) => { const n = lv > 2 ? 32 : 16, all = lv > 2 ? 720 : 360; return Array.from({ length: n + 1 }, (_, k) => { const a = (180 + i * 120 + all * k / n) * Math.PI / 180; return [k / n, 50 + 33 * Math.sin(a), 52 + 33 * Math.cos(a) - 5, 0, 0.42]; }); },
      sound: (lv) => { const tune = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 523]; for (let k = 0; k < (lv > 2 ? 16 : 11); k++) { N(tune[k], k * 0.31, 0.3, 'triangle', 0.13); if (!(k % 2)) N(tune[k] / 4, k * 0.31, 0.2, 'triangle', 0.12); } },
      end: (el, lv) => { if (lv > 2) W.bits(el, ['🎆', '✨', '🎇', '⭐'], 12); },
    },
    piano: {
      ms: (lv) => (lv > 2 ? 3900 : 2300), gap: 260, from: () => [6, 0],
      parts: (lv) => ({ keys: beats(lv > 2 ? 12 : 6, () => [{ transform: 'none' }, { transform: 'translateY(2.5px)' }]).concat([{ transform: 'none' }]) }),
      path: (i, lv) => { const go = [10, 26, 42, 58, 74, 90], all = lv > 2 ? go.concat([...go].reverse()) : go, n = all.length; return all.flatMap((x, k) => [[k / n, x, 34, 0, 0.6, 0.82], [(k + 0.5) / n, x + (all[k + 1] != null ? (all[k + 1] - x) / 2 : 0), 62, k % 2 ? 9 : -9, 0.6, 1.05]]).concat([[1, all[n - 1], 34, 0, 0.6]]); },
      sound: (lv) => { const s = [523, 587, 659, 784, 880, 1047], all = lv > 2 ? s.concat([...s].reverse()) : s, d = (lv > 2 ? 3.9 : 2.3) / all.length; all.forEach((f, k) => { N(f, k * d, 0.45, 'triangle', 0.18); if (lv > 2) { N(f * 0.75, k * d + 0.26, 0.4, 'triangle', 0.09); if (!(k % 2)) N(f / 4, k * d, 0.4, 'sine', 0.16); } }); },
      end: (el, lv) => W.bits(el, ['🎵', '🎶', '♪'], lv > 2 ? 10 : 4, { up: true, color: '#9b5de5' }),
    },
  };

  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const ended = (a, ms) => new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, ms + 400); });
  // The thing's own movement (its whole drawing, and the parts named in it)
  function work(el, T, lv, at) {
    const ms = T.ms(lv), all = [];
    if (el._trick) el._trick.cancel();
    if (T.self) {
      el.style.transformOrigin = '50% 60%';
      const a = (el._trick = el.animate(T.self(lv, at).map(([offset, x, y, r]) => ({ offset, transform: `translate(${x}%, ${(-y * el.offsetWidth / 100).toFixed(1)}px) rotate(${r || 0}deg)` })), { duration: ms, easing: 'linear' }));
      all.push(ended(a, ms));
    }
    const parts = T.parts ? T.parts(lv) : {};
    Object.keys(parts).forEach((name) => el.querySelectorAll(`[data-p="${name}"]`).forEach((g) => {
      const [x, y] = g.dataset.at.split(' ');
      g.style.transformBox = 'view-box';
      g.style.transformOrigin = `${x}px ${y}px`;
      all.push(ended(g.animate(parts[name], { duration: ms, easing: name === 'wheel' || name === 'cab' || name === 'tyre' ? 'linear' : 'ease-in-out' }), ms));
    }));
    return Promise.all(all.length ? all : [nap(ms)]);
  }
  const busyWith = new WeakMap();                             // a tap while it works does not start it again
  const trick = (id) => (el, lv) => use(id, el, lv);
  function use(id, el, lv, quiet) {
    if (busyWith.has(el)) return busyWith.get(el);
    const run = doIt(TRICK[id], el, lv, quiet).finally(() => busyWith.delete(el));
    busyWith.set(el, run);
    return run;
  }
  async function doIt(T, el, lv, quiet) {
    if (M.calm || !el.animate) { if (!quiet) T.sound(lv); if (T.end) T.end(el, lv); await nap(600); return; }
    const scene = now, host = scene && el.closest('.ms-p'), at = { left: 100, right: 100 };
    const riders = host && scene.has(host) ? scene.call(lv > 2 ? 3 : 1, host) : [];
    const epoch = scene && scene.epoch, on = () => !host || !riders.length || (now === scene && scene.epoch === epoch);
    if (riders.length) {
      host.dataset.moved = 'ride';                            // the island's own life leaves it alone meanwhile
      if (T.front) host.classList.add('ms-front');
      Object.assign(at, scene.room(host));
    }
    try {
      await Promise.all(riders.map((m, i) => scene.run(m, host, T.from(i, lv))));
      if (!on()) return;
      if (!quiet) { T.sound(lv); (T.cues ? T.cues(el, lv) : []).forEach(([ms, fn]) => setTimeout(() => { if (on() && el.isConnected) fn(); }, ms)); }
      const ms = T.ms(lv);
      await Promise.all([work(el, T, lv, at), ...riders.map((m, i) => scene.ride(m, host, T.path(i, lv, at), ms, i * (T.gap || 0), T.bubble))]);
      if (!on()) return;
      if (!quiet && T.end) T.end(el, lv);
      if (riders.length && lv > 2 && !quiet) scene.cheer(riders);
      await Promise.all(riders.map((m) => scene.home(m)));
    } finally {
      riders.forEach((m) => { m.free = true; });
      if (riders.length) { delete host.dataset.moved; host.classList.remove('ms-front'); }
    }
  }

  const DEF = {
    id: 'monsters',
    name: L("L'escola dels monstres", 'La escuela de los monstruos', 'Monster School'),
    landmark,
    prizes: [
      { id: 'bell', name: L('La campana', 'La campana', 'The school bell'), traits: ['walks', 'sings'] },
      { id: 'slide', name: L('El tobogan', 'El tobogán', 'The slide'), traits: ['walks', 'plays'] },
      { id: 'drum', name: L('El tambor', 'El tambor', 'The drum'), traits: ['walks', 'sings'] },
      { id: 'trampoline', name: L('El llit elàstic', 'La cama elástica', 'The trampoline'), traits: ['walks', 'plays'] },
      { id: 'icecream', name: L('El carretó de gelats', 'El carrito de los helados', 'The ice cream cart'), traits: ['walks', 'rolls'] },
      { id: 'swing', name: L('El gronxador', 'El columpio', 'The swing'), traits: ['walks', 'plays'] },
      { id: 'bubbles', name: L('La màquina de bombolles', 'La máquina de burbujas', 'The bubble machine'), traits: ['walks', 'dances'] },
      { id: 'rocket', name: L('El coet', 'El cohete', 'The rocket'), traits: ['flies', 'strong'] },
      { id: 'bus', name: L("L'autobús de l'escola", 'El autobús del colegio', 'The school bus'), traits: ['walks', 'rolls', 'strong'] },
      { id: 'pool', name: L('La piscina', 'La piscina', 'The pool'), traits: ['swims', 'sleeps'] },
      { id: 'wheel', name: L('La sínia', 'La noria', 'The big wheel'), traits: ['walks', 'rolls'] },
      { id: 'piano', name: L('El piano', 'El piano', 'The piano'), traits: ['walks', 'sings'] },
    ].map((p) => ({ ...p, draw: ART[p.id], trick: trick(p.id) })),
    ground: ['#64bf5b', '#2d7050'], lamps: { up: [[50, 60]], side: [[4, 78], [96, 78]] },
    spots: [[50, 58], [51, 82], [10, 83]],
    mount: 'scene',
    own: { K, o, eyes, HOUSE, N, nap, ended, use, playing: (scene) => { if (scene !== undefined) now = scene; return now; } },
  };
  W.add(DEF);
})();
