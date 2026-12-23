// Taller Mellis: the drawings of the holiday crafts (New Year's fortune teller, Three Kings lantern, rocking camel).
// Everything is worked out from the real sizes (cm), so the drawing does what the paper does: the fortune teller and the lantern
// are small 3D models (rigid paper: no side ever changes its length), turned into moving polygons.
(() => {
  const { INK, LOOP, ST, f, svg, rect, poly, dash, arrow, during, draw, cut, turn, slide, slideOut, pulse, label, line, squareStep } = window.CRAFT_DRAW;
  const refl = ([x, y], [px, py], [qx, qy]) => {           // where a point lands when the paper is folded along p–q
    const dx = qx - px, dy = qy - py, t = ((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy);
    return [2 * (px + t * dx) - x, 2 * (py + t * dy) - y];
  };
  const ease = (t) => t * t * (3 - 2 * t);
  const pts = (a) => a.map((p) => p.map(f).join(',')).join(' ');
  const fix = (n) => Math.round(n * 1000) / 1000;
  // frames: [{ pts, on, fill }] at the moments `times` → one polygon that moves through them
  const same = (a) => a.every((x) => x === a[0]);
  function moving(tag, frames, times, attrs) {
    const kt = times.map(fix).join(';'), p = frames.map((x) => pts(x.pts)), on = frames.map((x) => (x.on === false ? 0 : 1)), fill = frames.map((x) => x.fill);
    if (same(on) && !on[0]) return '';
    return `<${tag} points="${p[0]}" ${fill[0] ? `fill="${fill[0]}"` : ''} opacity="${on[0]}" ${attrs}>${same(p) ? '' : `<animate attributeName="points" ${LOOP} values="${p.join(';')}" keyTimes="${kt}"/>`}
      ${same(on) ? '' : `<animate attributeName="opacity" calcMode="discrete" ${LOOP} values="${on.join(';')}" keyTimes="${kt}"/>`}
      ${same(fill) ? '' : `<animate attributeName="fill" calcMode="discrete" ${LOOP} values="${fill.join(';')}" keyTimes="${kt}"/>`}</${tag}>`;
  }

  // ---------- 🔮 fortune teller ----------
  // A4 → a square of 21 cm → corners to the middle twice → 10.5 cm. Two colours of paper, so she sees which side is up.
  const UP = '#dfe9fb', DOWN = '#fff', C = 100, Q = 85;       // Q: half the square (21 cm = 170)
  const COLORS = ['#ff6b6b', '#ffd23f', '#4cc9a6', '#5aa9ff'];
  const crease = (d) => `<path d="${d}" fill="none" stroke="#9fb0cf" stroke-width="1.6"/>`;
  const sq = (h) => [[C - h, C - h], [C + h, C - h], [C + h, C + h], [C - h, C + h]];
  const dia = (h) => [[C, C - h], [C + h, C], [C, C + h], [C - h, C]];
  const cornersIn = (ps, up, down, base, t0 = 0.06, step = 0.2) => `${base}${ps.map((p, i) => {   // each corner folds to the middle
    const a = ps[(i + 3) % 4], b = ps[(i + 1) % 4], m1 = [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2], m2 = [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2], t = t0 + i * step;
    return turn(poly([m1, p, m2], up), poly([m1, refl(p, m1, m2), m2], down), m1, m2, [[0, 1], [t, 1], [t + step * 0.85, -1], [1, -1]]);
  }).join('')}`;
  const mids = (ps) => ps.map((p, i) => [(p[0] + ps[(i + 1) % 4][0]) / 2, (p[1] + ps[(i + 1) % 4][1]) / 2]);
  const X = (h) => `M${C - h} ${C - h} L${C + h} ${C + h} M${C + h} ${C - h} L${C - h} ${C + h}`;
  const PLUS = (h) => `M${C} ${C - h} V${C + h} M${C - h} ${C} H${C + h}`;
  // the side with the numbers (four flaps meeting in the middle) and the side with the four squares
  const flapSide = (h) => `${poly(sq(h), DOWN)}<path d="${X(h)}" fill="none" ${ST}/>`;
  const squareSide = (h) => `${poly(sq(h), DOWN)}<path d="${PLUS(h)}" fill="none" ${ST}/>`;
  const NUMS = [[-1, -2], [1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1]];   // clockwise, two on each flap (thirds of h)
  const num = (h, i, x = C, y = C) => label(f(x + NUMS[i][0] * h / 3), f(y + NUMS[i][1] * h / 3 + h * 0.09), i + 1, f(h * 0.27));
  const about = (y) => arrow(`M60 ${y} Q100 ${y + 16} 140 ${y}`);    // "turn it over"

  // The folded paper in 3D. O is the middle, T the four tips, P the middles of the sides (1 = 5.25 cm), F the loose corners of the
  // finger pockets. `up` (0–1) lifts the tips from the table until they meet; `wide` opens it as a mouth, sideways or front to back.
  const S2 = Math.SQRT2;
  function teller({ up = 1, wide = 0, way = 0 }) {
    let T, P;
    if (!wide) {
      const e = up * Math.PI / 2, a = Math.cos(e) / S2, b = Math.sin(e), d = Math.atan2(b, a) - Math.acos(Math.min(1, 1 / S2 / Math.hypot(a, b)));
      T = [45, 135, 225, 315].map((g) => { const r = g * Math.PI / 180; return [S2 * Math.cos(e) * Math.cos(r), S2 * Math.cos(e) * Math.sin(r), S2 * Math.sin(e)]; });
      P = [0, 90, 180, 270].map((g) => { const r = g * Math.PI / 180; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; });
    } else {                                                  // two tips go left together and two go right
      const t = Math.PI / 2 - wide, z = 1 / S2 / Math.sin(t), y = Math.sqrt(Math.max(0, 1 - z * z)), k = t - Math.PI / 4;
      const R = [S2 * Math.cos(t), 0, S2 * Math.sin(t)], L = [-R[0], 0, R[2]];
      T = [R, L, L, R]; P = [[Math.cos(k), 0, Math.sin(k)], [0, y, z], [-Math.cos(k), 0, Math.sin(k)], [0, -y, z]];
      if (way) { const q = ([a, b, c]) => [-b, a, c]; T = [3, 0, 1, 2].map((i) => q(T[i])); P = [3, 0, 1, 2].map((i) => q(P[i])); }
    }
    const F = T.map((tip, i) => {                             // the pocket's loose corner: O seen in the mirror of the plane T–P–P', part of the way
      const p = P[i], q = P[(i + 1) % 4], u = p.map((v, j) => v - tip[j]), w = q.map((v, j) => v - tip[j]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
      const h = (tip[0] * n[0] + tip[1] * n[1] + tip[2] * n[2]) / l / l;
      return n.map((v) => 2 * h * v * 0.56);
    });
    return { T, P, F };
  }
  const TURN = -0.42, TILT = 0.62;                            // the camera: a little to one side, from above
  const cam = (k, cy) => ([x, y, z]) => {
    const a = x * Math.cos(TURN) - y * Math.sin(TURN), b = x * Math.sin(TURN) + y * Math.cos(TURN);
    return [C + k * a, cy - k * (z * Math.cos(TILT) + b * Math.sin(TILT)), b];
  };
  const facing = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;   // counter-clockwise on the screen
  function tellerArt(poses, times, { k = 58, cy = 150, colors = COLORS, fingers = true, nums = true } = {}) {
    const see = cam(k, cy), shots = poses.map((o) => { const m = teller(o); return { O: see([0, 0, 0]), T: m.T.map(see), P: m.P.map(see), F: m.F.map(see) }; });
    const face = (get, fill, hideBack = true) => moving('polygon', shots.map((s) => { const p = get(s); return { pts: p.map((q) => q.slice(0, 2)), on: !hideBack || facing(...p), fill }; }), times, ST);
    const order = [1, 0, 2, 3];                               // from the back to the front
    const pocket = (i) => face((s) => [s.T[i], s.P[i], s.F[i]], colors[i]) + face((s) => [s.T[i], s.F[i], s.P[(i + 1) % 4]], colors[i]);
    const inside = (i) => face((s) => [s.O, s.P[i], s.T[i]], DOWN, false) + face((s) => [s.O, s.T[i], s.P[(i + 1) % 4]], DOWN, false);
    const number = (n, tri) => {                              // written on the paper: it goes where its triangle goes
      const c = shots.map((s) => { const t = tri(s); return { x: (t[0][0] + t[1][0] + t[2][0]) / 3, y: (t[0][1] + t[1][1] + t[2][1]) / 3, on: facing(...t) ? 1 : 0, flat: Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])) > k * k * 0.22 }; });
      const kt = times.map(fix).join(';'), o = c.map((q) => (q.on && q.flat ? 1 : 0));
      if (!o.some(Boolean)) return '';
      return `<text font-size="${f(k * 0.27)}" font-weight="700" fill="${INK}" text-anchor="middle" font-family="Fredoka, sans-serif" x="${f(c[0].x)}" y="${f(c[0].y + k * 0.09)}" opacity="${o[0]}">${n}${c.length > 1 ? `
        <animate attributeName="x" ${LOOP} values="${c.map((q) => f(q.x)).join(';')}" keyTimes="${kt}"/><animate attributeName="y" ${LOOP} values="${c.map((q) => f(q.y + k * 0.09)).join(';')}" keyTimes="${kt}"/>
        <animate attributeName="opacity" calcMode="discrete" ${LOOP} values="${o.join(';')}" keyTimes="${kt}"/>` : ''}</text>`;
    };
    const numbers = (i) => (nums ? number(2 * i + 1, (s) => [s.O, s.P[i], s.T[i]]) + number(2 * i + 2, (s) => [s.O, s.T[i], s.P[(i + 1) % 4]]) : '');
    const finger = (i, back) => {                                   // a finger from below, up into its pocket
      const tip = shots.map((s) => [(s.T[i][0] * 0.28 + s.F[i][0] * 0.72), (s.T[i][1] * 0.28 + s.F[i][1] * 0.72)]), side = i % 3 ? -1 : 1;
      const poly4 = tip.map(([x, y]) => ({ pts: [[x, y], [x + side * 9, y + 200]] })).map((q, j) => ({ ...q, on: back || facing(shots[j].T[i], shots[j].P[i], shots[j].F[i]) || facing(shots[j].T[i], shots[j].F[i], shots[j].P[(i + 1) % 4]) }));
      return moving('polyline', poly4, times, `fill="none" stroke="${INK}" stroke-width="${f(k * 0.33)}" stroke-linecap="round"`) + moving('polyline', poly4, times, `fill="none" stroke="#f2b48c" stroke-width="${f(k * 0.33 - 5)}" stroke-linecap="round"`);
    };
    const [b1, b2, f1, f2] = order;
    return `${fingers ? order.map((i) => finger(i, true)).join('') : ''}${pocket(b1)}${pocket(b2)}${inside(b1)}${inside(b2)}${numbers(b1)}${numbers(b2)}
      ${inside(f1)}${inside(f2)}${numbers(f1)}${numbers(f2)}${fingers ? finger(f1) + finger(f2) : ''}${pocket(f1)}${pocket(f2)}`;
  }
  const mouths = () => {                                      // open and shut one way, then the other
    const n = 6, poses = [], times = [];
    [0, 1].forEach((way) => { for (let i = 0; i <= n * 2; i++) { if (way && !i) continue; const a = i <= n ? i / n : 2 - i / n; poses.push({ wide: 0.02 + ease(a) * 0.58, way }); times.push(way / 2 + i / n / 4 * 0.9); } });
    poses.push(poses[0]); times.push(1);
    return [poses, times];
  };
  const scribble = (x, y, w, lines) => Array.from({ length: lines }, (_, i) => `M${f(x - w * (1 - i * 0.32) / 2)} ${y - i * 9} h${f(w * (1 - i * 0.32))}`).join(' ');
  const TELLER = [
    () => squareStep(UP, DOWN),
    () => { // the first crease is already there; fold along the other diagonal and open again
      const s = sq(Q), old = crease(`M${C} ${C} L${C - Q} ${C + Q}`), tri = [s[0], s[1], s[2]];
      return svg(`${poly([s[0], s[2], s[3]], UP)}${old}${turn(poly(tri, UP) + crease(`M${C + Q} ${C - Q} L${C} ${C}`), poly(tri.map((p) => refl(p, s[0], s[2])), DOWN), s[0], s[2], [[0, 1], [0.08, 1], [0.35, -1], [0.5, -1], [0.75, 1], [1, 1]])}
        ${during(dash(`M${s[0].join(' ')} L${s[2].join(' ')}`) + pulse(C, C, 7), 0.77)}`, undefined, 6);
    },
    () => svg(cornersIn(sq(Q), UP, DOWN, poly(dia(Q), UP) + crease(X(Q / 2)) + pulse(C, C, 7)), undefined, 6),
    () => svg(`${turn(poly(dia(Q), DOWN) + `<path d="${PLUS(Q)}" fill="none" ${ST}/>`, poly(dia(Q), DOWN) + crease(X(Q / 2)), [C, 0], [C, 200], [[0, 1], [0.15, 1], [0.6, -1], [1, -1]])}${during(about(184), 0, 0.66)}`),
    () => svg(cornersIn(dia(Q), DOWN, DOWN, poly(sq(Q / 2), DOWN) + crease(X(Q / 2)) + pulse(C, C, 7)), undefined, 6),
    () => { // in half and open, both ways: now the creases mark the eight triangles
      const h = 60, top = [[C - h, C - h], [C + h, C - h], [C + h, C], [C - h, C]], left = [[C - h, C - h], [C, C - h], [C, C + h], [C - h, C + h]];
      const half = (box, p, q, lines, other, k) => turn(poly(box, DOWN) + `<path d="${lines}" fill="none" ${ST}/>`, poly(box.map((c) => refl(c, p, q)), DOWN) + `<path d="${other}" fill="none" ${ST}/>`, p, q, k);
      const a = `${poly([[C - h, C], [C + h, C], [C + h, C + h], [C - h, C + h]], DOWN)}<path d="M${C} ${C} L${C + h} ${C + h} M${C} ${C} L${C - h} ${C + h}" fill="none" ${ST}/>
        ${half(top, [C - h, C], [C + h, C], `M${C - h} ${C - h} L${C} ${C} L${C + h} ${C - h}`, `M${C} ${C} V${C + h}`, [[0, 1], [0.05, 1], [0.2, -1], [0.28, -1], [0.44, 1], [1, 1]])}`;
      const b = `${poly([[C, C - h], [C + h, C - h], [C + h, C + h], [C, C + h]], DOWN)}<path d="M${C + h} ${C - h} L${C} ${C} L${C + h} ${C + h}" fill="none" ${ST}/>${crease(`M${C} ${C} H${C + h}`)}
        ${half(left, [C, C - h], [C, C + h], `M${C - h} ${C - h} L${C} ${C} L${C - h} ${C + h} M${C} ${C}`, `M${C} ${C} H${C + h}`, [[0, 1], [0.52, 1], [0.67, -1], [0.75, -1], [0.9, 1], [1, 1]])}`;
      return svg(`${during(a, 0, 0.53)}${during(b, 0.48)}${during(dash(PLUS(h)), 0.91)}`, undefined, 7);
    },
    () => svg(`${flapSide(78)}${crease(PLUS(78))}${NUMS.map((_, i) => during(num(78, i), 0.05 + i * 0.1)).join('')}`, undefined, 5),
    () => { // the flaps open one by one: a wish behind each number, on the inside; at the end she has the four of them open
      const h = 46, s = sq(h), T = [0.05, 0.4, 0.58, 0.76];
      const wish = (x) => [18, 14, 8].map((w, k) => `M${x - w / 2} ${47 - k * 8} h${w}`).join(' '), star5 = (x) => `M${x} 29 l3 7 h8 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 h8 Z`;
      const flap = (i) => { const a = s[i], b = s[(i + 1) % 4], far = refl([C, C], a, b);
        return turn(poly([a, [C, C], b], DOWN) + num(h, 2 * i) + num(h, 2 * i + 1), poly([a, far, b], DOWN) + crease(`M${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2} L${far.join(' ')}`), a, b, [[0, 1], [T[i], 1], [T[i] + 0.08, -1], [1, -1]]); };
      const write = (i) => { const t = T[i] + 0.09, slow = i ? 0.035 : 0.12;
        const [one, two] = i % 2 ? [star5(C - 15), wish(C + 15)] : [wish(C - 15), star5(C + 15)];
        return during(`<g transform="rotate(${i * 90} ${C} ${C})">${draw(one, t, t + slow, '#9b5de5', 2.5)}${draw(two, t + slow, t + 2 * slow, '#ff6fb5', 2.5)}</g>`, t); };
      return svg(`${poly(s, DOWN)}${crease(X(h))}${crease(PLUS(h))}${[0, 1, 2, 3].map(flap).join('')}${[0, 1, 2, 3].map(write).join('')}`, undefined, 9);
    },
    () => { // turn it over: four squares, a colour each
      const h = 72, box = (i) => [[C, C - h], [C, C], [C - h, C], [C - h, C - h]][i];
      return svg(`${turn(flapSide(h) + NUMS.map((_, i) => num(h, i)).join(''), squareSide(h), [C, 0], [C, 200], [[0, 1], [0.08, 1], [0.32, -1], [1, -1]])}
        ${COLORS.map((c, i) => during(`<rect x="${box(i)[0]}" y="${box(i)[1]}" width="${h}" height="${h}" fill="${c}" ${ST}/>`, 0.38 + i * 0.13)).join('')}${during(about(186), 0, 0.34)}`, undefined, 6);
    },
    () => { // numbers up: the tips rise and meet
      const n = 9, poses = Array.from({ length: n + 1 }, (_, i) => ({ up: ease(i / n) * 0.97 })), times = poses.map((_, i) => 0.15 + 0.55 * i / n);
      return svg(tellerArt([poses[0], ...poses, poses[n]], [0, ...times, 1], { k: 62, cy: 138 }), undefined, 5);
    },
    () => { const [p, t] = mouths(); return svg(tellerArt(p, t, { k: 78, cy: 146 }), undefined, 6); },
  ];
  const tellerPreview = () => svg(tellerArt([{ wide: 0.3 }], [0], { fingers: false, k: 74, cy: 152 }), '14 22 172 172');

  // ---------- 🏮 lantern ----------
  // A4 lying down, 29.7 × 21 cm, 1 cm = 6. Folded in half the long way (10.5 cm), slits every 2.7 cm that stop 3 cm from the open
  // edge. Rolled with 1.5 cm on top of the other end: 9 cm across, so a phone (up to 8.3 cm wide with its case) stands inside.
  const CM = 6, LONG = 29.7, TALL = 21, RING = 3, GAP = LONG / 11, ROUND = LONG - 1.5;
  const PAINT = '#ff9f43', PAPER = '#fff', X0 = C - LONG * CM / 2, Y0 = C - TALL * CM / 2, W = LONG * CM, H = TALL * CM;
  const starAt = (x, y, r, fill = '#fff3b0') => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return `${f(x + q * Math.sin(a))} ${f(y - q * Math.cos(a))}`; }).join(' L')} Z" fill="${fill}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const SKY = [[26, 26], [66, 44], [108, 22], [150, 40], [44, 88], [92, 100], [132, 84], [164, 104]];
  const stars = (y0 = Y0, h = H) => SKY.filter(([, y]) => y < h - 8).map(([x, y], i) => starAt(X0 + x, y0 + y, i % 2 ? 7 : 9, i % 3 ? '#fff3b0' : '#ff6fb5')).join('');
  const sheet = (fill, y = Y0, h = H) => rect(f(X0), f(y), f(W), f(h), fill);
  const cuts = (y1, y2) => Array.from({ length: 10 }, (_, i) => `M${f(X0 + (i + 1) * GAP * CM)} ${f(y1)} V${f(y2)}`).join(' ');
  const stop = (y) => `<path d="M${f(X0)} ${f(y)} H${f(X0 + W)}" fill="none" stroke="#3a86ff" stroke-width="3"/>`;

  // The sheet in 3D: rolled by `roll` (0 flat … 1 a tube) and pressed down to `tall` cm; the slits open and the strips lean out.
  const TIP = 0.36, HALF = (TALL - 2 * RING) / 2;
  function tube({ roll = 1, tall = TALL }) {
    const whole = LONG / ROUND * 2 * Math.PI, turnBy = Math.max(0.001, whole * roll), r = LONG / turnBy, r1 = LONG / whole, mid = (tall - 2 * RING) / 2, out = Math.sqrt(Math.max(0, HALF * HALF - mid * mid));
    const spot = (s, z, o = 0, side = 0) => {                 // s: along the sheet from its middle; o: out from the tube; side: across the strip
      const a = s / r, x = r * Math.sin(a), y = r * Math.cos(a) - r + r1 * roll;
      return [x + o * Math.sin(a) + side * Math.cos(a), y + o * Math.cos(a) - side * Math.sin(a), z];
    };
    const eye = ([x, y, z]) => [C + x * CM, 0 - CM * (z * Math.cos(TIP) + y * Math.sin(TIP))];
    return Array.from({ length: 11 }, (_, i) => {
      const s0 = -LONG / 2 + i * GAP, s1 = s0 + GAP, sm = (s0 + s1) / 2, a = sm / r;
      const e = (s, z) => eye(spot(s, z)), m = (d) => eye(spot(sm, tall / 2, out, d * GAP / 2));
      return {
        outside: Math.cos(a) < 0 && roll > 0.3, low: [e(s0, 0), e(s1, 0), e(s1, RING), e(s0, RING)], high: [e(s0, tall), e(s1, tall), e(s1, tall - RING), e(s0, tall - RING)],
        strip: [e(s0, tall - RING), e(s1, tall - RING), m(1), e(s1, RING), e(s0, RING), m(-1)], fold: [m(-1), m(1)],
      };
    });
  }
  function lantern(poses, times, { cy = 160, between = '', glow = false } = {}) {
    const shots = poses.map(tube), paint = glow ? '#ffb65c' : PAINT, inner = glow ? '#ffe9a8' : PAPER, down = (p) => p.map(([x, y]) => [x, y + cy]);
    const panel = (i) => {
      const fr = (part, fill = true) => shots.map((s) => ({ pts: down(s[i][part]), fill: fill ? (s[i].outside ? paint : inner) : undefined }));
      const edge = (part) => shots.map((s) => ({ pts: down(s[i][part].slice(0, 2)) })), join = (part) => shots.map((s) => ({ pts: down(s[i][part].slice(2)) }));
      const plain = 'stroke-width="1" stroke="none"', ink = `fill="none" ${ST}`;
      const end = i === 0 || i === 10 ? shots.map((s) => ({ pts: down(i ? [s[i].high[1], s[i].high[2]] : [s[i].high[0], s[i].high[3]]) })) : null, end2 = end && shots.map((s) => ({ pts: down(i ? [s[i].low[1], s[i].low[2]] : [s[i].low[0], s[i].low[3]]) }));
      return `<g>${moving('polygon', fr('strip'), times, `${ST} ${glow ? 'fill-opacity=".92"' : ''}`)}${moving('polyline', shots.map((s) => ({ pts: down(s[i].fold) })), times, `fill="none" stroke="${INK}" stroke-width="1" opacity=".5"`)}
        ${moving('polygon', fr('low'), times, plain)}${moving('polygon', fr('high'), times, plain)}${[edge('low'), edge('high')].map((e) => moving('polyline', e, times, ink)).join('')}
        ${[join('low'), join('high')].map((e) => moving('polyline', e, times, `fill="none" stroke="${INK}" stroke-width=".6" opacity=".25"`)).join('')}${end ? moving('polyline', end, times, ink) + moving('polyline', end2, times, ink) : ''}</g>`;
    };
    const last = shots[shots.length - 1], order = [...Array(11).keys()].sort((a, b) => Math.abs(a - 5) - Math.abs(b - 5));   // from the back (the middle of the sheet) to the front (its ends)
    return `${order.filter((i) => !last[i].outside).map(panel).join('')}${between}${order.filter((i) => last[i].outside).map(panel).join('')}`;
  }
  const handle = (cy, tall) => {                              // 25 cm of paper from one side of the top ring to the other
    const r = ROUND / 2 / Math.PI * CM, y = cy - CM * (tall - 1.5) * Math.cos(TIP), d = `M${f(C - r)} ${f(y)} C${f(C - r)} ${f(y - 74)} ${f(C + r)} ${f(y - 74)} ${f(C + r)} ${f(y)}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13" /><path d="${d}" fill="none" stroke="#ff6fb5" stroke-width="8.5"/>`;
  };
  const REST = 18.6;                                          // cm: how tall it stays once pressed and let go (a phone is 17 at most)
  const flameSVG = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -26 C14 -8 15 2 8 9 A11 11 0 0 1 -8 9 C-15 2 -9 -6 0 -26 Z" fill="#ff9f1c"/><path d="M0 -10 C6 -1 6 4 3 8 A5 5 0 0 1 -3 8 C-6 4 -5 -1 0 -10 Z" fill="#fff3b0"/></g>`;
  const phone = (cy) => { const h = 16 * CM * Math.cos(TIP), w = 7.6 * CM; return `<rect x="${f(C - w / 2)}" y="${f(cy - h)}" width="${f(w)}" height="${f(h)}" rx="6" fill="#ffd98a" stroke="${INK}" stroke-width="4"/>${flameSVG(C, f(cy - h / 2), 1.5)}`; };
  // two fingers lying on the paper, against the open edge: that is how far the line is
  const fingers = (edge) => [0, 1].map((i) => `<rect x="142" y="${f(edge - (i + 1) * RING * CM / 2)}" width="80" height="${RING * CM / 2}" rx="4.5" fill="#f2b48c" stroke="${INK}" stroke-width="2"/><path d="M145 ${f(edge - (i + 0.5) * RING * CM / 2)} h5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('');
  const glueStick = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-9" y="0" width="18" height="34" rx="3" fill="#9b5de5" ${ST}/><rect x="-7" y="-10" width="14" height="11" rx="2" fill="#fff" ${ST}/></g>`;
  const LANTERN = [
    () => svg(`${sheet(PAPER)}<clipPath id="__ID__sh"><rect x="${f(X0)}" y="${f(Y0)}" width="${f(W)}" height="${f(H)}"/></clipPath><g clip-path="url(#__ID__sh)">${draw(`M${f(X0)} 48 H190 V72 H10 V96 H190 V120 H10 V144 H190 V158 H10`, 0.03, 0.6, PAINT, 28)}</g>
      <rect x="${f(X0)}" y="${f(Y0)}" width="${f(W)}" height="${f(H)}" rx="2" fill="none" ${ST}/>${SKY.map(([x, y], i) => during(starAt(X0 + x, Y0 + y, i % 2 ? 7 : 9, i % 3 ? '#fff3b0' : '#ff6fb5'), 0.62 + i * 0.03)).join('')}`, undefined, 5),
    () => { // paint down, then the top half comes down over the bottom half: the paint ends up outside, the fold on top
      const half = H / 2;
      return svg(`${during(`${turn(sheet(PAINT) + stars(), sheet(PAPER), [C, 0], [C, 200], [[0, 1], [0.1, 1], [0.36, -1], [1, -1]])}${about(180)}`, 0, 0.47)}
        ${during(`${rect(f(X0), C, f(W), f(half), PAPER)}${turn(rect(f(X0), f(Y0), f(W), f(half), PAPER), rect(f(X0), C, f(W), f(half), PAINT) + `<g transform="translate(0 ${f(half)})">${stars(Y0, half)}</g>`, [X0, C], [X0 + W, C], [[0, 1], [0.5, 1], [0.78, -1], [1, -1]])}`, 0.42)}`, undefined, 6);
    },
    () => { const y = 68, h = H / 2, l = y + h - RING * CM; return svg(`${sheet(PAINT, y, h)}${stars(y, h)}${foldMark(y)}${draw(`M${f(X0)} ${f(l)} H${f(X0 + W)}`, 0.3, 0.75, '#3a86ff', 3)}
      ${during(slide(fingers(y + h), 26, 0, 0.04, 0.22), 0, 0.84)}`); },
    () => { const y = 68, h = H / 2, l = y + h - RING * CM; return svg(`${sheet(PAINT, y, h)}${stars(y, h)}${foldMark(y)}${stop(l)}${during(cut(cuts(y, l), 0.03, 0.85), 0, 0.88)}${during(`<path d="${cuts(y, l)}" fill="none" ${ST}/>`, 0.86)}`, undefined, 7); },
    () => { // open: the paint is on the table side, the slits run up and down
      const half = H / 2, slits = (y1, y2) => `<path d="${cuts(y1, y2)}" fill="none" ${ST}/>`;
      return svg(`${rect(f(X0), C, f(W), f(half), PAPER)}${slits(C, Y0 + H - RING * CM)}${turn(rect(f(X0), f(Y0), f(W), f(half), PAPER) + slits(Y0 + RING * CM, C), sheet(PAINT, C, half) + `<g transform="translate(0 ${f(half)})">${stars(Y0, half)}</g>${slits(C, Y0 + H - RING * CM)}`, [X0, C], [X0 + W, C], [[0, -1], [0.12, -1], [0.5, 1], [1, 1]])}
        ${during(crease(`M${f(X0)} ${C} H${f(X0 + W)}`), 0.52)}`);
    },
    () => { // the two short ends come forward and meet: one goes 1.5 cm over the other
      const n = 12, poses = Array.from({ length: n + 1 }, (_, i) => ({ roll: ease(i / n) })), times = poses.map((_, i) => 0.1 + 0.55 * i / n);
      return svg(`${lantern([poses[0], ...poses, poses[n]], [0, ...times, 1])}${during(`${pulse(C, 148, 6)}${pulse(C, 57, 6)}${glueStick(168, 150)}`, 0.7, 0.93)}`, undefined, 6);
    },
    () => { // press: it gets shorter and the strips lean out; let go: it stays a bit shorter
      const n = 6, seq = [TALL, ...Array.from({ length: n }, (_, i) => TALL - (TALL - 16.8) * ease((i + 1) / n)), 17.6, REST, REST], times = [0, ...Array.from({ length: n }, (_, i) => 0.15 + 0.35 * (i + 1) / n), 0.66, 0.74, 1];
      const push = `<g>${arrow('M100 2 V26')}<animateTransform attributeName="transform" type="translate" ${LOOP} values="0 0;0 0;0 20;0 20;0 -6;0 -6" keyTimes="0;0.15;0.5;0.58;0.7;1"/></g>`;
      return svg(`${lantern(seq.map((tall) => ({ tall })), times)}${during(push, 0, 0.72)}`, undefined, 5);
    },
    () => { const y = Y0 + H - 18; return svg(`${during(`${sheet(PAPER)}<rect x="${f(X0)}" y="${f(y)}" width="${f(W)}" height="18" fill="#ff6fb5" ${ST}/>${cut(`M${f(X0)} ${f(y)} H${f(X0 + W)}`, 0.03, 0.32)}`, 0, 0.4)}
      ${during(lantern([{ tall: REST }], [0], { cy: 176, between: slide(handle(176, REST), 0, -60, 0.42, 0.72) }), 0.36)}`, undefined, 6); },
  ];
  function foldMark(y) { return `<path d="M${f(X0)} ${y} H${f(X0 + W)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${pulse(f(X0), y, 5)}${pulse(f(X0 + W), y, 5)}`; }
  const halo = `<defs><radialGradient id="__ID__gl"><stop offset="0" stop-color="#ffd76a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="122" r="94" fill="url(#__ID__gl)"/>`;
  const lanternPreview = () => svg(`${halo}${lantern([{ tall: REST }], [0], { cy: 180, glow: true, between: flameSVG(C, 128, 2.2) + handle(180, REST) })}`);
  // how the phone goes in: it stands on the table, a sock on each side of its feet, and the lantern comes down over it
  const sock = (x, fill) => `<ellipse cx="${x}" cy="178" rx="17" ry="8" fill="${fill}" ${ST}/><path d="M${x - 6} 172 q3 6 0 12 M${x + 2} 171 q3 7 0 14" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  const lanternOver = () => svg(`${halo}${during(phone(178) + sock(80, '#5aa9ff') + sock(120, '#ff6b6b'), 0, 0.62)}
    ${slide(lantern([{ tall: REST }], [0], { cy: 182, glow: true, between: during(phone(178), 0.6) + handle(182, REST) }), 0, -170, 0.25, 0.6)}`, '0 0 200 200', 6);

  // ---------- 🐪 rocking camel ----------
  // A plate of 18 cm on the flat side of a cereal box (19.5 × 30 cm). Folded in half, the round edge down, it rocks: the weight
  // stays below the middle of the circle (the fold), so it always comes back. 1 cm = 8 from the third step on.
  const GREY = '#d3c2a5', PRINT = '#ff8f3f', R = 72;
  const KINGS = [{ skin: '#ffdcc2', hair: '#f4f4f4', cloak: '#e5383b' }, { skin: '#f3c39c', hair: '#a5552a', cloak: '#2a9d8f' }, { skin: '#8a5a3c', hair: '#2b2130', cloak: '#6a4fd0' }];
  const disc = (fill, r = R, y = C) => `<circle cx="${C}" cy="${y}" r="${r}" fill="${fill}" ${ST}/>`;
  const semi = (fill, cy, r = R, cx = C) => `<path d="M${cx - r} ${cy} H${cx + r} A${r} ${r} 0 0 1 ${cx - r} ${cy} Z" fill="${fill}" ${ST}/>`;
  const boxPrint = (cy = C) => `${disc(PRINT, R, cy)}<g clip-path="url(#__ID__d)"><circle cx="${C + 22}" cy="${cy + 26}" r="34" fill="#fff" ${ST}/><path d="M${C + 4} ${cy + 26} a18 7 0 0 0 36 0 Z" fill="#ffd23f" ${ST}/><path d="M${C - 60} ${cy - 24} q20 -26 40 0 t40 0 t40 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`;
  const clipDisc = `<clipPath id="__ID__d"><circle cx="${C}" cy="${C}" r="${R - 1}"/></clipPath>`;
  // the camel, one piece: thick legs, easy to cut (coordinates from the fold; the feet stay 5 cm below it, inside the half circle)
  const CAMEL = 'M-44 -8 C-42 -34 -22 -58 -5 -58 C10 -58 14 -38 22 -28 Q36 -22 40 -56 Q41 -70 54 -70 L66 -67 Q77 -63 75 -55 Q72 -48 58 -48 Q58 -16 40 0 L40 40 L22 40 L22 12 Q-3 18 -25 12 L-25 40 L-43 40 Z';
  const camelFace = `<circle cx="59" cy="-61" r="2.6" fill="${INK}"/><path d="M64 -53 q5 1 8 -3" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M46 -68 q-6 -9 1 -12 q5 4 4 11" fill="#e0ab63" ${ST}/><path d="M-43 -6 q-9 8 -5 20" fill="none" ${ST}/>`;
  const saddle = (c) => `<path d="M-27 -42 Q-6 -34 14 -42 L20 -14 Q-6 -4 -33 -14 Z" fill="${c}" ${ST}/><path d="M-30 -19 Q-6 -9 18 -19" fill="none" stroke="#ffd23f" stroke-width="3.5"/>`;
  const camel = (cloth) => `<path d="${CAMEL}" fill="#e9bd7d" ${ST}/>${camelFace}${cloth ? saddle(cloth) : ''}`;
  const king = ({ skin, hair, cloak }) => `<path d="M-26 -34 Q-24 -74 -4 -76 Q16 -74 18 -34 Z" fill="${cloak}" ${ST}/><path d="M-9 -72 L-4 -40 L1 -72" fill="#fff" ${ST}/>
    <circle cx="-4" cy="-86" r="13" fill="${skin}" ${ST}/><path d="M-17 -86 Q-16 -66 -4 -66 Q8 -66 9 -86 Q4 -78 -4 -79 Q-12 -78 -17 -86 Z" fill="${hair}" ${ST}/>
    <circle cx="-9" cy="-88" r="1.9" fill="${INK}"/><circle cx="1" cy="-88" r="1.9" fill="${INK}"/><path d="M-17 -94 L-19 -110 L-11 -103 L-4 -113 L3 -103 L11 -110 L9 -94 Z" fill="#ffd23f" ${ST}/>`;
  const rug = (cy, cx = C, r = R) => `<path d="M${cx - r * 0.9} ${cy + r * 0.2} q${r * 0.3} ${r * 0.16} ${r * 0.6} 0 t${r * 0.6} 0 t${r * 0.6} 0" fill="none" stroke="#fff" stroke-width="${f(r * 0.05)}" stroke-linecap="round" opacity=".8"/>`;
  const SAND = '#f5d08a';
  // rolling on the table without slipping: a turn of θ moves the middle R·θ to that side; its height never changes
  const rocking = (body, cx, cy, r, deg = 13, times = 2, a = 0, amp = 1) => {
    const n = times * 2, vals = [0], kt = [0];
    if (a) { vals.push(0); kt.push(a); }
    for (let i = 1; i <= n; i++) { vals.push((i % 2 ? 1 : -1) * deg * (amp === 1 ? 1 : amp ** i)); kt.push(a + (1 - a) * (i - 0.5) / n); }
    vals.push(0); kt.push(1);
    const k = `keyTimes="${kt.map(fix).join(';')}" calcMode="spline" keySplines="${kt.slice(1).map(() => '.45 0 .55 1').join(';')}"`;
    return `<g><animateTransform attributeName="transform" type="translate" ${LOOP} values="${vals.map((d) => `${f(r * d * Math.PI / 180)} 0`).join(';')}" ${k}/>
      <g>${body}<animateTransform attributeName="transform" type="rotate" ${LOOP} values="${vals.map((d) => `${f(d)} ${cx} ${cy}`).join(';')}" ${k}/></g></g>`;
  };
  const table = (y) => `<path d="M6 ${y} H194" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const rider = (cy, k, { cloth = KINGS[0].cloak, who = KINGS[0] } = {}, s = 1) => `<g transform="translate(${C} ${cy}) scale(${s})">${who ? king(who) : ''}${semi(SAND, 0, R, 0)}${rug(0, 0)}${camel(cloth)}</g>`;
  const CAMELS = [
    () => { const x = C - 19.5 * 3, y = 10, r = 54; return svg(`${rect(f(x), y, 117, 180, GREY)}
      ${draw(`M100 ${80 - r} A${r} ${r} 0 1 1 99.9 ${80 - r}`, 0.06, 0.66, '#e5383b', 4)}${during(slideOut(`<circle cx="100" cy="80" r="${r - 2}" fill="#fff" ${ST}/><circle cx="100" cy="80" r="36" fill="#eef4ff" stroke="${INK}" stroke-width="1.5"/>`, 0, 130, 0.72, 0.9), 0, 0.9)}${during(`<g><text font-size="24" x="8" y="-8" text-anchor="middle">✏️</text><animateMotion ${LOOP} path="M100 ${80 - r} A${r} ${r} 0 1 1 99.9 ${80 - r}" keyPoints="0;0;1;1" keyTimes="0;0.06;0.66;1" calcMode="linear"/></g>`, 0, 0.7)}`, undefined, 5); },
    () => { const x = C - 19.5 * 3, r = 54, o = `M100 ${80 - r} A${r} ${r} 0 1 1 99.9 ${80 - r}`; return svg(`${rect(f(x), 10, 117, 180, GREY)}${during(`<circle cx="100" cy="80" r="${r}" fill="#fff8ef" ${ST}/>`, 0.74)}
      <g><circle cx="100" cy="80" r="${r}" fill="${GREY}" ${ST}/><animateTransform attributeName="transform" type="translate" ${LOOP} values="0 0;0 0;22 26;22 26" keyTimes="0;0.74;0.9;1"/></g>${during(cut(o, 0.05, 0.72), 0, 0.74)}`, undefined, 5); },
    () => { // the printed side up, then the top half comes down: the print ends up inside, the fold on top
      const half = (y) => `<clipPath id="__ID__h${y}"><rect x="0" y="${y}" width="200" height="100"/></clipPath><g clip-path="url(#__ID__h${y})">${boxPrint()}</g>`, edge = `<path d="M${C - R} ${C} H${C + R}" ${ST}/>`;
      return svg(`${clipDisc}${during(`${turn(disc(GREY), boxPrint(), [C, 0], [C, 200], [[0, 1], [0.08, 1], [0.32, -1], [1, -1]])}${about(184)}`, 0, 0.47)}
        ${during(`${half(C)}${edge}${turn(half(0), semi(GREY, C), [C - R, C], [C + R, C], [[0, 1], [0.5, 1], [0.78, -1], [1, -1]])}`, 0.42)}`, undefined, 6);
    },
    () => svg(`${table(168)}${rocking(`<g transform="translate(5 -5)">${semi(PRINT, 96)}</g>${semi(GREY, 96)}<path d="M28 96 H172" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`, C, 96, R, 14, 2, 0.4)}
      <g transform="translate(166 40)"><circle r="31" fill="#fff" ${ST}/><path d="M-17 16 H17" ${ST}/><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -18 L-2 15" stroke="${INK}"><animate attributeName="d" ${LOOP} values="M0 -18 L-2 15;M0 -18 L-2 15;M0 -16 L-9 15;M0 -16 L-9 15" keyTimes="0;0.08;0.3;1"/></path>
      <path d="M0 -18 L2 15" stroke="${INK}"><animate attributeName="d" ${LOOP} values="M0 -18 L2 15;M0 -18 L2 15;M0 -16 L9 15;M0 -16 L9 15" keyTimes="0;0.08;0.3;1"/></path></g></g>`, undefined, 5),
    () => svg(`${rect(12, 24, 176, 152, GREY)}<g transform="translate(84 114) scale(1.12)">${draw(CAMEL, 0.05, 0.72, INK, 2.6)}${during(camelFace, 0.75)}</g>`, undefined, 6),
    () => svg(`${during(rect(12, 24, 176, 152, GREY), 0, 0.62)}<g transform="translate(84 114) scale(1.12)"><path d="${CAMEL}" fill="${GREY}" ${ST}/>${camelFace}${during(camel(), 0.7)}${during(saddle(KINGS[0].cloak), 0.82)}${during(cut(CAMEL, 0.04, 0.6), 0, 0.62)}</g>`, undefined, 6),
    () => svg(`<g transform="translate(94 100) scale(1.12)">${semi(SAND, 0, R, 0)}${rug(0, 0)}<path d="M-34 0 H-26" stroke="none"/><path d="M-72 0 H72" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${slide(camel(KINGS[0].cloak), 0, -46, 0.1, 0.45)}${during(`${pulse(-34, 32, 8)}${pulse(31, 32, 8)}`, 0.5, 0.93)}
      ${during(`<path d="M-58 43 A72 72 0 0 0 58 43" fill="none" stroke="#2a9d8f" stroke-width="6" stroke-linecap="round"/><text x="70" y="68" font-size="22" text-anchor="middle">👍</text>`, 0.62, 0.93)}</g>`, undefined, 5),
    () => svg(`<g transform="translate(96 120) scale(.98)">${slide(king(KINGS[0]), 0, -78, 0.12, 0.6)}${semi(SAND, 0, R, 0)}${rug(0, 0)}${camel(KINGS[0].cloak)}</g>`),
    () => svg(`${table(192)}${rocking(rider(121, 0), C, 121, R, 12, 3, 0.06, 0.93)}`, undefined, 5),
  ];
  const camelPreview = () => svg(`<g transform="translate(-3 12)">${rider(108, 0)}</g>`);
  const parade = () => svg(`${table(150)}${KINGS.map((k, i) => { const s = 0.42, r = R * s, cx = 34 + i * 64, cy = 150 - r; return rocking(`<g transform="translate(${cx} ${f(cy)}) scale(${s})">${king(k)}${semi(SAND, 0, R, 0)}${rug(0, 0)}${camel(k.cloak)}</g>`, cx, f(cy), r, 11, 2); }).join('')}`, '0 50 200 110');

  Object.assign(window.CRAFT_ART, {
    fortune: { steps: TELLER, preview: tellerPreview, live: () => { const [p, t] = mouths(); return svg(tellerArt(p, t, { fingers: false, k: 70, cy: 152 }), '14 22 172 172', 6); } },
    lantern: { steps: LANTERN, preview: lanternPreview, live: lanternOver },
    camel: { steps: CAMELS, preview: camelPreview, live: parade },
  });
  // For «Cobra vida!» (see crafts-art.js): how each one looks from the front, its outline and its place in the photo
  const ROLL = f(ROUND / 2 / Math.PI * CM), LTOP = f(180 - CM * REST * Math.cos(TIP)), LMID = f(180 - CM * REST * Math.cos(TIP) / 2 - 4), WIDE = f(ROLL + CM * Math.sqrt(HALF * HALF - (REST / 2 - RING) ** 2));
  Object.assign(window.CRAFT_ART.fortune, { fit: [1.75, C, C], parts: [[`M${C - 72} ${C - 72} H${C + 72} V${C + 72} H${C - 72} Z`, 0, 0]],
    front: () => svg(`${squareSide(72)}${COLORS.map((c, i) => `<rect x="${[C, C, C - 72, C - 72][i]}" y="${[C - 72, C, C, C - 72][i]}" width="72" height="72" fill="${c}" ${ST}/>`).join('')}`) });
  Object.assign(window.CRAFT_ART.lantern, { fit: [2, C, 104], front: () => svg(lantern([{ tall: REST }], [0], { cy: 180, between: handle(180, REST) })),
    parts: [[`M${C - ROLL} ${LTOP} Q${C} ${LTOP - 12} ${C + ROLL} ${LTOP} V${LTOP + 17} L${C + WIDE} ${LMID} L${C + ROLL} 166 V180 Q${C} 192 ${C - ROLL} 180 V166 L${C - WIDE} ${LMID} L${C - ROLL} ${LTOP + 17} Z`, 0, 0],
      [`M${C - ROLL - 7} ${LTOP + 14} C${C - ROLL - 7} ${LTOP - 72} ${C + ROLL + 7} ${LTOP - 72} ${C + ROLL + 7} ${LTOP + 14} Z`, 0, 0]] });
  Object.assign(window.CRAFT_ART.camel, { fit: [1.72, 99, 100], front: camelPreview, pivot: [97, 120], radius: R,      // the middle of the circle it rocks on
    other: (i) => svg(`<g transform="translate(-3 12)">${rider(108, 0, { cloth: KINGS[i].cloak, who: KINGS[i] })}</g>`),
    parts: [[CAMEL, 97, 120], [`M${-R} -2 H${R} V0 A${R} ${R} 0 0 1 ${-R} 0 Z`, 97, 120], ['M-26 -34 Q-24 -74 -4 -76 Q16 -74 18 -34 Z', 97, 120], ['M-17 -70 L-19 -110 L-11 -103 L-4 -113 L3 -103 L11 -110 L9 -70 Z', 97, 120], ['M44 -66 Q38 -80 50 -80 L54 -66 Z', 97, 120]] });
  window.CRAFT_GEO = { teller, tube, cam, facing, ROUND, REST, slits: 10 };   // for the tests (paper never stretches) and for the crafts that come alive
  Object.assign(window.CRAFT_DRAW, { moving, refl, ease, crease });
})();
