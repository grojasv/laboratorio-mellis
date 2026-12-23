// Taller Mellis: the drawings. IKEA-style line art, one action per step, animated with SMIL
// (works on iOS too). Every step loops on the same clock (D seconds) so its pieces stay in sync.
(() => {
  const INK = '#3a3a5c';
  const D = 4;                                       // seconds per animation loop
  const LOOP = `dur="${D}s" repeatCount="indefinite"`;
  const ST = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const f = (n) => Math.round(n * 10) / 10;

  // ---------- building blocks ----------
  let uid = 0;                                       // each drawing gets its own ids (several share a page)
  const svg = (body, vb = '0 0 200 200', secs = D) => { const id = `c${++uid}`; return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" data-secs="${secs}">
    <defs><marker id="__ID__ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 Z" fill="${INK}"/></marker></defs>${body}</svg>`.replace(/__ID__/g, id).replaceAll(`dur="${D}s"`, `dur="${secs}s"`); };   // secs: a longer loop for a step with more to do
  const rect = (x, y, w, h, fill = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" ${ST}/>`;
  const poly = (pts, fill = '#fff') => `<polygon points="${pts.map((p) => p.map(f).join(',')).join(' ')}" fill="${fill}" ${ST}/>`;
  const dash = (d, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>`;
  const arrow = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" marker-end="url(#__ID__ah)"/>`;
  // shown only between two moments of the loop (fractions 0–1)
  const during = (body, a, b = 1) => `<g opacity="${a ? 0 : 1}">${body}<animate attributeName="opacity" ${LOOP}
    values="${a ? '0;0;1;1' : '1;1'}${b < 1 ? ';0;0' : ''}" keyTimes="0;${a ? `${a};${Math.min(a + 0.05, b)};` : ''}${b < 1 ? `${b};${Math.min(b + 0.02, 1)};1` : '1'}"/></g>`;
  // draws a line little by little
  const draw = (d, a = 0.05, b = 0.6, color = INK, w = 2.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"
    stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">
    <animate attributeName="stroke-dashoffset" ${LOOP} values="100;100;0;0" keyTimes="0;${a};${b};1"/></path>`;
  // scissors travelling along a cut line (a red dashed line marks where to cut)
  const cut = (d, a = 0.05, b = 0.75) => `${dash(d, '#e5383b')}
    <g><text font-size="22" x="0" y="0" text-anchor="middle" dominant-baseline="central">✂️</text>
    <animateMotion ${LOOP} path="${d}" keyPoints="0;0;1;1" keyTimes="0;${a};${b};1" calcMode="linear"/></g>`;
  // a flap of paper folding over the crease through (ox, oy) at angle deg (0 = horizontal crease)
  const fold = (body, ox, oy, deg, a = 0.15, b = 0.6) => `<g transform="translate(${ox} ${oy}) rotate(${deg})"><g>
    <animateTransform attributeName="transform" type="scale" ${LOOP} values="1 1;1 1;1 -1;1 -1" keyTimes="0;${a};${b};1"/>
    <g transform="rotate(${-deg}) translate(${-ox} ${-oy})">${body}</g></g></g>`;
  // Paper that turns about the line from p to q and shows its other side: `before` narrows to nothing and `after` (drawn where it
  // ends up) opens on the other side. keys: [moment, 1 = as before … -1 = turned over], so it can also fold and open again.
  function turn(before, after, p, q, keys) {
    const k = [];
    keys.forEach(([t, s], i) => { const [t0, s0] = keys[i - 1] || [0, s]; if (s0 * s < 0) k.push([t0 + (t - t0) * s0 / (s0 - s), 0]); k.push([t, s]); });
    const deg = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
    const side = (body, sign) => `<g transform="translate(${p.map(f).join(' ')}) rotate(${f(deg)})"><g>
      <animateTransform attributeName="transform" type="scale" ${LOOP} values="${k.map(([, s]) => `1 ${f(Math.max(0, s * sign))}`).join(';')}" keyTimes="${k.map(([t]) => Math.round(t * 1000) / 1000).join(';')}"/>
      <g transform="rotate(${f(-deg)}) translate(${p.map((n) => f(-n)).join(' ')})">${body}</g></g></g>`;
    return side(before, 1) + side(after, -1);
  }
  // slides something in from (dx, dy)
  const slide = (body, dx, dy, a = 0.1, b = 0.6) => `<g>${body}<animateTransform attributeName="transform" type="translate" ${LOOP}
    values="${dx} ${dy};${dx} ${dy};0 0;0 0" keyTimes="0;${a};${b};1"/></g>`;
  // and away to (dx, dy)
  const slideOut = (body, dx, dy, a, b) => `<g>${body}<animateTransform attributeName="transform" type="translate" ${LOOP}
    values="0 0;0 0;${dx} ${dy};${dx} ${dy}" keyTimes="0;${a};${b};1"/></g>`;
  const pulse = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f" opacity=".7">
    <animate attributeName="r" ${LOOP} values="${r};${r * 1.5};${r}"/></circle>`;
  const label = (x, y, t, size = 16) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${INK}" text-anchor="middle" font-family="Fredoka, sans-serif">${t}</text>`;

  // ---------- 👻 ghost garland ----------
  // a ghost whose hands reach both edges of its panel (that's where the chain holds together)
  function ghost(cx, top, w, h) {
    const L = cx - w / 2, R = cx + w / 2, ay = top + h * 0.42, bw = w * 0.3, bot = top + h, s = (2 * bw) / 3;
    const head = `M${f(L)} ${f(ay - 7)} L${f(cx - bw)} ${f(ay - 9)} C${f(cx - bw)} ${f(top - 4)} ${f(cx + bw)} ${f(top - 4)} ${f(cx + bw)} ${f(ay - 9)} L${f(R)} ${f(ay - 7)}`;
    const body = `L${f(cx + bw)} ${f(ay + 6)} L${f(cx + bw)} ${f(bot)} Q${f(cx + bw - s / 2)} ${f(bot - 10)} ${f(cx + bw - s)} ${f(bot)}
      Q${f(cx)} ${f(bot - 10)} ${f(cx - bw + s)} ${f(bot)} Q${f(cx - bw + s / 2)} ${f(bot - 10)} ${f(cx - bw)} ${f(bot)} L${f(cx - bw)} ${f(ay + 6)} L${f(L)} ${f(ay + 7)}`;
    return {
      outline: `${head} L${f(R)} ${f(ay + 7)} ${body} Z`,
      cut: `${head} M${f(R)} ${f(ay + 7)} ${body}`,      // the hands stay uncut
      hands: [[L, ay], [R, ay]],
      face: (o = 1) => `<ellipse cx="${f(cx - w * 0.11)}" cy="${f(top + h * 0.26)}" rx="${f(w * 0.05)}" ry="${f(w * 0.08)}" fill="${INK}" opacity="${o}"/>
        <ellipse cx="${f(cx + w * 0.11)}" cy="${f(top + h * 0.26)}" rx="${f(w * 0.05)}" ry="${f(w * 0.08)}" fill="${INK}" opacity="${o}"/>
        <ellipse cx="${f(cx)}" cy="${f(top + h * 0.5)}" rx="${f(w * 0.06)}" ry="${f(w * 0.09)}" fill="${INK}" opacity="${o}"/>`,
    };
  }
  const chain = (faces) => [0, 1, 2, 3].map((i) => {
    const g = ghost(32.5 + i * 45, 50, 45, 80);
    return `<path d="${g.outline}" fill="#fff" ${ST}/>${faces ? g.face() : ''}`;
  }).join('');
  const ghostBlock = () => `${rect(56, 26, 100, 150, '#eee')}${rect(53, 23, 100, 150, '#f6f6f6')}${rect(50, 20, 100, 150)}`;
  const GHOSTS = [
    () => svg(`${rect(20, 45, 160, 110)}${cut('M20 100 H180')}`),
    () => svg(`${rect(20, 75, 80, 50)}${fold(rect(100, 75, 80, 50), 100, 100, 90)}${arrow('M160 65 Q100 25 45 62')}`),
    () => svg(`${rect(60, 45, 80, 50)}${fold(rect(100, 45, 40, 50), 100, 70, 90)}${arrow('M128 38 Q100 15 74 36')}
      ${during(`<g transform="translate(0 6)"><text x="100" y="128" font-size="18" text-anchor="middle">👁️</text>
        <path d="M50 140 H150 Q158 144 150 148 H50 Q42 152 50 156 H150 Q158 160 150 164 H50" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`, 0.6)}`),
    () => { const g = ghost(100, 40, 100, 120); return svg(`${ghostBlock()}${draw(g.outline, 0.05, 0.65)}${during(pulse(50, g.hands[0][1]) + pulse(150, g.hands[1][1]) + label(100, 192, '✋ ✋'), 0.7)}`); },
    () => { const g = ghost(100, 40, 100, 120); return svg(`${ghostBlock()}${pulse(50, g.hands[0][1])}${pulse(150, g.hands[1][1])}
      <path d="${g.outline}" fill="none" stroke="${INK}" stroke-width="2"/>${cut(g.cut, 0.05, 0.85)}`); },
    () => svg([0, 1, 2, 3].map((i) => { const g = ghost(32.5 + i * 45, 60, 45, 80); return during(`<path d="${g.outline}" fill="#fff" ${ST}/>`, 0.05 + i * 0.15); }).join('')),
    () => svg(`${[0, 1, 2, 3].map((i) => { const g = ghost(32.5 + i * 45, 60, 45, 80); return `<path d="${g.outline}" fill="#fff" ${ST}/>${during(g.face(), 0.1 + i * 0.15)}`; }).join('')}
      ${during(label(100, 175, 'BUUU!', 22), 0.75)}`),
  ];
  const ghostsPreview = () => svg(`${chain(true)}`, '0 40 200 100');

  // ---------- 🧻 toilet-roll mummy ----------
  const roll = (body = '') => `<clipPath id="__ID__rc"><path d="M70 40 V160 A30 8 0 0 0 130 160 V40 Z"/></clipPath>
    <path d="M70 40 V160 A30 8 0 0 0 130 160 V40" fill="#d9b48a" ${ST}/>
    <g clip-path="url(#__ID__rc)">${body}</g>
    <ellipse cx="100" cy="40" rx="30" ry="8" fill="#8b6b4a" ${ST}/>`;
  const BANDS = [52, 64, 76, 112, 124, 136, 148, 160];
  const band = (y, i) => `<rect x="60" y="${y - 6}" width="80" height="11" fill="#fff" stroke="${INK}" stroke-width="1.5" transform="rotate(${i % 2 ? 7 : -7} 100 ${y})"/>`;
  const eyes = (dy = 0) => `<g transform="translate(0 ${dy})"><circle cx="88" cy="94" r="9" fill="#fff" ${ST}/><circle cx="112" cy="94" r="9" fill="#fff" ${ST}/>
    <circle cx="90" cy="95" r="4" fill="${INK}"/><circle cx="110" cy="95" r="4" fill="${INK}"/></g>`;
  const wrapped = () => roll(BANDS.map(band).join(''));
  const glue = `<g><rect x="138" y="70" width="18" height="44" rx="3" fill="#9b5de5" ${ST}/><rect x="138" y="62" width="18" height="12" rx="2" fill="#fff" ${ST}/>
    <animateTransform attributeName="transform" type="translate" ${LOOP} values="0 -20;-40 10;0 40;-40 10;0 -20"/></g>`;
  const MUMMY = [
    () => svg(`${rect(45, 25, 110, 150)}${cut('M67 25 V175 M89 25 V175 M111 25 V175 M133 25 V175', 0.05, 0.85)}`),
    () => svg(`${roll(during('<rect x="70" y="40" width="60" height="125" fill="#fff" opacity=".45"/>', 0.3))}${glue}`),
    () => svg(`${roll(BANDS.map((y, i) => during(band(y, i), 0.05 + i * 0.08)).join(''))}
      ${during(`<rect x="66" y="84" width="68" height="20" rx="6" fill="none" stroke="#e5383b" stroke-width="2.5" stroke-dasharray="5 4"/>${label(100, 192, '👀')}`, 0.75)}`),
    () => svg(`<g transform="translate(-40 0)"><circle cx="100" cy="100" r="22" fill="#fff" ${ST}/></g><g transform="translate(40 0)"><circle cx="100" cy="100" r="22" fill="#fff" ${ST}/></g>
      ${cut('M82 100 A22 22 0 1 1 38 100 A22 22 0 1 1 82 100', 0.02, 0.45)}${during(`<circle cx="62" cy="102" r="8" fill="${INK}"/><circle cx="138" cy="102" r="8" fill="${INK}"/>`, 0.55)}
      ${during('<text x="100" y="150" font-size="26" text-anchor="middle">🖊️</text>', 0.5)}`),
    () => svg(`${wrapped()}${slide(eyes(), 0, -70, 0.1, 0.55)}`),
  ];
  const mummyPreview = () => svg(`${wrapped()}${eyes()}<path d="M128 140 q14 6 10 22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, '30 25 140 150');

  // ---------- ❄️ paper snowflake ----------
  // Three folds make 8 equal slices, each the mirror of the next. A slice is the triangle with corners at the middle of the
  // paper (O), the middle of a side (M) and a corner of the paper (A). Its two long sides, O–M and O–A, are folds: a snip there
  // opens into a whole hole. All that is drawn, also the open flake, comes from the snips below.
  const DEG = Math.PI / 180;
  const at = (deg, r) => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];   // seen from O: M is straight down (90°), A at 135°
  // each snip on a fold: from r1 to r2 along it, its tip `deep` degrees inside the slice (r = distance from O, the side M is at 1)
  const SNIPS = { M: [[0.26, 0.42, 0.34, 24], [0.64, 0.82, 0.74, 12]], A: [[0.42, 0.62, 0.5, 20], [0.74, 0.9, 0.83, 8]] };
  const RIM = [[90, 1], [97, 0.88], [104, 0.98], [113, 0.72], [123, 0.95], [135, 1.12]];   // the outer end: a wavy cut that also takes the corner off
  function slice(R) {
    const p = (deg, r) => at(deg, r * R);
    const snip = (fold, dir) => ([r1, r2, rt, deep]) => [p(fold, r1), p(fold + dir * deep, rt), p(fold, r2)];
    const m = SNIPS.M.map(snip(90, 1)), a = SNIPS.A.map(snip(135, -1)), rim = RIM.map(([d, r]) => p(d, r));
    return {
      O: [0, 0], M: p(90, 1), A: p(135, Math.SQRT2), rim,
      snips: [...m, ...a],
      left: [[0, 0], ...m.flat(), ...rim, ...a.slice().reverse().flatMap((q) => q.slice().reverse())],   // the paper that stays
      creases: [[[0, 0], m[0][0]], [m[0][2], m[1][0]], [m[1][2], rim[0]], [[0, 0], a[0][0]], [a[0][2], a[1][0]], [a[1][2], rim[rim.length - 1]]],
    };
  }
  const line = (pts) => `M${pts.map((p) => p.map(f).join(' ')).join(' L')}`;
  // the paper of one slice once it is cut: the cut edges in ink, the folds as faint lines
  function sliceArt(R) {
    const w = slice(R);
    return `<path d="${line(w.left)} Z" fill="#fff" stroke="#fff" stroke-width="1"/><path d="${w.creases.map(line).join(' ')}" fill="none" stroke="#b9c6dd" stroke-width="1.2"/>
      <path d="${[...w.snips, w.rim].map(line).join(' ')}" fill="none" ${ST}/>`;
  }
  // the 8 slices, opened: the same slice turned (0, 90, 180, 270) and mirrored
  const TURNS = [0, 90, 180, 270].flatMap((t) => [`rotate(${t})`, `rotate(${t}) scale(-1 1)`]);
  const flake = (R = 88) => `<g transform="translate(100 100)">${TURNS.map((t) => `<g transform="${t}">${sliceArt(R)}</g>`).join('')}</g>`;
  // opening it: each fold undone doubles the paper (1 slice, 2, 4, 8), the other way round from folding it
  function unfolding(R) {
    const open = (body, deg, a, b) => `${body}<g transform="rotate(${deg})"><g><animateTransform attributeName="transform" type="scale" ${LOOP} values="1 -1;1 -1;1 1;1 1" keyTimes="0;${a};${b};1"/>
      <g transform="scale(1 -1) rotate(${-deg})">${body}</g></g></g>`;
    return open(open(open(sliceArt(R), 90, 0.08, 0.26), 45, 0.32, 0.5), -45, 0.56, 0.76);
  }
  // Making a square from a sheet: the corner goes down to the other side, and the strip below is cut off
  // (the strip falls away and the paper opens: what she has at the end is a square)
  const squareStep = (up = '#fff', down = '#fff') => svg(`${during(poly([[150, 20], [150, 160], [50, 160], [50, 120]], up), 0, 0.62)}
    ${during(slideOut(poly([[50, 120], [150, 120], [150, 160], [50, 160]], up), 0, 34, 0.62, 0.72), 0.56, 0.72)}${during(poly([[150, 20], [150, 120], [50, 120]], up), 0.56)}
    ${turn(poly([[150, 20], [50, 20], [50, 120]], up), poly([[150, 20], [150, 120], [50, 120]], down), [150, 20], [50, 120], [[0, 1], [0.05, 1], [0.24, -1], [0.75, -1], [0.92, 1], [1, 1]])}
    ${during(cut('M50 120 H150', 0.32, 0.56), 0.27, 0.59)}`, undefined, 7);
  const SNOW = [
    () => squareStep(),
    () => svg(`${poly([[160, 40], [160, 160], [40, 160]])}${fold(poly([[40, 40], [160, 40], [40, 160]]), 40, 160, -45)}`),
    () => svg(`${poly([[40, 160], [160, 160], [100, 100]])}${fold(poly([[160, 40], [160, 160], [100, 100]]), 100, 100, 45)}`),
    () => svg(`<g transform="translate(-20 -68) scale(1.3)">${poly([[40, 160], [100, 160], [100, 100]])}${fold(poly([[100, 100], [160, 160], [100, 160]]), 100, 100, 90)}</g>`),
    () => {
      const w = slice(150), last = w.rim.length - 1, bit = (n, i) => during(poly(n, '#ffb3b3'), 0.14 + i * 0.16);
      return svg(`<g transform="translate(172 22)">${poly([w.O, w.M, w.A])}${w.snips.map(bit).join('')}${bit([...w.rim.slice(0, last), w.rim[last], w.A, w.M], 4)}
        ${cut([...w.snips, w.rim].map(line).join(' '), 0.05, 0.88)}</g>`, undefined, 7);
    },
    () => svg(`<g transform="translate(100 100)">${unfolding(90)}</g>`, undefined, 7),
  ];
  const snowPreview = () => svg(flake());

  // ---------- ⭐ slot-together 3D star ----------
  // 5 dots on a clock face (12, 2, 5, 7, 10), joined skipping one: the outline is the star
  function star(cx = 100, cy = 100, r = 42) {
    const P = [0, 2, 5, 7, 10].map((h) => { const a = h * Math.PI / 6; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; });
    const meet = (p1, p2, p3, p4) => {
      const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
      const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d;
      return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
    };
    const I = P.map((_, i) => meet(P[i], P[(i + 2) % 5], P[(i + 1) % 5], P[(i + 4) % 5]));
    const outline = P.flatMap((p, i) => [p, I[i]]);
    const c = [I.reduce((s, p) => s + p[0], 0) / 5, I.reduce((s, p) => s + p[1], 0) / 5];
    const pt = (p) => p.map(f).join(' ');
    return {
      P, outline, c,
      d: `M${outline.map(pt).join(' L')} Z`,
      lines: `M${[0, 2, 4, 1, 3, 0].map((i) => pt(P[i])).join(' L')}`,
      top: `M${pt(P[0])} L${pt(c)}`,
      bottom: `M${pt(I[2])} L${pt(c)}`,              // the notch between the two bottom legs (5 and 7)
    };
  }
  const YEL = '#ffd23f';
  const starShape = (s, fill = YEL) => `<path d="${s.d}" fill="${fill}" ${ST}/>`;
  const STAR = [
    () => svg(`${rect(20, 45, 80, 110, YEL)}${fold(rect(100, 45, 80, 110, YEL), 100, 100, 90)}${arrow('M160 35 Q100 0 45 32')}`),
    () => {
      const s = star(), nums = ['12', '2', '5', '7', '10'];
      return svg(`${rect(50, 30, 110, 140, YEL)}<line x1="50" y1="30" x2="50" y2="170" stroke="${INK}" stroke-width="5"/>
        <g transform="translate(5 0)">${s.P.map((p, i) => during(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${INK}"/>
        <text x="${f(100 + (p[0] - 100) * 1.35)}" y="${f(100 + (p[1] - 100) * 1.35 + 5)}" font-size="13" font-weight="700" text-anchor="middle" fill="#a0522d">${nums[i]}</text>`, 0.05 + i * 0.15)).join('')}</g>`);
    },
    () => { const s = star(); return svg(`${rect(50, 30, 110, 140, YEL)}<line x1="50" y1="30" x2="50" y2="170" stroke="${INK}" stroke-width="5"/>
      <g transform="translate(5 0)">${s.P.map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${INK}"/>`).join('')}${draw(s.lines, 0.05, 0.8)}</g>`); },
    () => {
      const s = star(105, 98, 56), paper = `<g opacity=".5">${rect(42, 22, 126, 150, YEL)}</g><line x1="42" y1="22" x2="42" y2="172" stroke="${INK}" stroke-width="5" opacity=".5"/>`;
      return svg(`${during(paper, 0, 0.66)}${during(`<g>${starShape(s, '#f2b705')}<animateTransform attributeName="transform" type="translate" ${LOOP}
        values="0 0;0 0;-28 -6;-28 -6" keyTimes="0;0.7;0.9;1"/></g>`, 0.66)}${during(starShape(s), 0, 0.66)}
        ${during(`<g>${starShape(s)}<animateTransform attributeName="transform" type="translate" ${LOOP} values="0 0;0 0;34 30;34 30" keyTimes="0;0.7;0.9;1"/></g>`, 0.66)}
        <path d="${s.lines}" fill="none" stroke="${INK}" stroke-width="1" opacity=".3"/>${cut(s.d, 0.02, 0.65)}`);
    },
    () => { const s = star(100, 100, 70); return svg(`${starShape(s)}${label(40, 40, '1', 26)}${cut(s.top, 0.05, 0.6)}${pulse(f(s.c[0]), f(s.c[1]), 6)}`); },
    () => { const s = star(100, 100, 70); return svg(`${starShape(s)}${label(40, 40, '2', 26)}${cut(s.bottom, 0.05, 0.6)}${pulse(f(s.c[0]), f(s.c[1]), 6)}`); },
    () => {
      const s = star(100, 100, 70), top = s.P[0][1], bot = s.outline[5][1];
      const edge = `<rect x="96" y="${f(top)}" width="8" height="${f(bot - top)}" rx="3" fill="#f2b705" ${ST}/>`;
      return svg(`${starShape(s)}${slide(edge, 0, -95, 0.1, 0.6)}${during(label(100, 196, '3D!', 22), 0.7)}`);
    },
  ];
  const starPreview = () => { const s = star(100, 100, 80); return svg(starShape(s)); };
  // the right half of the star, for the spinning 3D model (4 half-planes meeting at the middle)
  const starHalf = (fill) => { const s = star(100, 100, 80); return svg(starShape(s, fill), '100 0 100 200'); };

  // For «Cobra vida!»: front = the finished craft as the camera sees it; parts = its outline (paths, [path, x, y] when it is moved),
  // the shape of the window she puts over her photo; fit = [size, the point of the drawing that goes to the middle of the photo].
  window.CRAFT_ART = {
    ghosts: { steps: GHOSTS, preview: ghostsPreview, front: () => svg(chain(true)), parts: [0, 1, 2, 3].map((i) => [ghost(32.5 + i * 45, 50, 45, 80).outline, 0, 0]), fit: [1.56, 100, 90] },
    mummy: { steps: MUMMY, preview: mummyPreview, front: () => svg(`${wrapped()}${eyes()}`), parts: [['M67 38 Q100 24 133 38 V162 Q100 176 67 162 Z', 0, 0]], fit: [2.3, 100, 100] },
    snow: { steps: SNOW, preview: snowPreview, front: snowPreview, parts: [['M100 4 A96 96 0 1 1 99.9 4 Z', 0, 0]], fit: [1.44, 100, 100] },
    star: { steps: STAR, preview: starPreview, half: starHalf, front: starPreview, parts: [[star(100, 100, 80).d, 0, 0]], fit: [1.75, 100, 103] },
  };

  // the drawing tools, for the crafts in the other files
  window.CRAFT_DRAW = { INK, LOOP, ST, f, svg, rect, poly, dash, arrow, during, draw, cut, fold, turn, slide, slideOut, pulse, label, line, squareStep, slice };

  // Tisoreta, the chatty scissors: two halves that open and close around the screw
  window.TISORETA_SVG = `<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" class="tiso">
    <g class="half a"><path d="M55 74 L65 74 L62 10 Q59 3 56 10 Z" fill="#cfd8e3" ${ST}/>
      <path d="M62 76 L78 100" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cx="86" cy="110" rx="17" ry="13" fill="#ff6fb5" ${ST}/><ellipse cx="86" cy="110" rx="8" ry="5" fill="#fff8dc" ${ST}/></g>
    <g class="half b"><path d="M55 74 L65 74 L62 10 Q59 3 56 10 Z" fill="#e6edf5" ${ST}/>
      <path d="M58 76 L42 100" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cx="34" cy="110" rx="17" ry="13" fill="#ff6fb5" ${ST}/><ellipse cx="34" cy="110" rx="8" ry="5" fill="#fff8dc" ${ST}/></g>
    <circle cx="49" cy="68" r="10" fill="#fff" ${ST}/><circle cx="71" cy="68" r="10" fill="#fff" ${ST}/>
    <g class="eyes"><circle class="pupil" cx="51" cy="70" r="4.5" fill="${INK}"/><circle class="pupil" cx="73" cy="70" r="4.5" fill="${INK}"/></g>
    <circle cx="42" cy="82" r="4" fill="#ff6fb5" opacity=".5"/><circle cx="78" cy="82" r="4" fill="#ff6fb5" opacity=".5"/>
    <path d="M53 84 Q60 91 67 84" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></svg>`;
})();
