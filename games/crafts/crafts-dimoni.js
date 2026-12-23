// Taller Mellis: the talking demon for Sant Antoni (16 and 17 January). One sheet of A4, folded once, whose mouth opens by itself.
// The mouth is worked out from the real paper (cm): a cut of 4 across the fold and two triangles folded back 3.5 above and below it.
// Pulled forward, each triangle keeps its three sides, so its tip can only be in one place for each opening of the page (mouth(), below).
(() => {
  const { INK, ST, f, svg, rect, poly, arrow, during, draw, cut, turn, slide, pulse, moving, refl, ease, crease, LOOP } = window.CRAFT_DRAW;
  const UP = '#dfe9fb', IN = '#fff', LONG = 29.7, HALF = 10.5, LIP = 17.5, CUT = 4, RISE = 3.5;   // LIP: how far down the fold the cut is

  // ---------- The demon, half of it: [cm from the fold, cm from the top] ----------
  const bez = (a, b, c, d, n = 7) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const HORN = [[2.6, 6.4], ...bez([2.6, 6.4], [3.2, 3.4], [6.2, 4], [8.7, 0.7]), ...bez([8.7, 0.7], [9.6, 4.2], [8, 6.6], [6.8, 8.4])];
  const HEAD = [[0, 6.6], [0.7, 4.9], [1.5, 6.3], [2.6, 6.4], ...bez([2.6, 6.4], [4.4, 6.5], [6, 7.2], [6.8, 8.4], 4), [7.1, 10.4], [10.2, 9.3], [8.2, 14.4],
    ...bez([8.2, 14.4], [8.4, 19.2], [6.4, 22.8], [3.2, 24], 6), ...bez([3.2, 24], [2.6, 26.6], [1.2, 28], [0, 29.2], 4)];
  const CUTLINE = [[0, 6.6], [0.7, 4.9], [1.5, 6.3], ...HORN, ...HEAD.slice(8)];      // the whole edge, in one go of the scissors
  const BEARD = [[0, 22.4], [2, 22.2], [4.6, 23.2], [3.2, 24], ...bez([3.2, 24], [2.6, 26.6], [1.2, 28], [0, 29.2], 4)];
  const round = (u, v, r, q = r, n = 14) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * 2 * Math.PI), v + q * Math.sin(i / n * 2 * Math.PI)]);

  // ---------- The open page in 3D ----------
  // half: half the angle between the two sides (90° = flat). x to the right, y towards her, z up from the cut.
  function mouth(half, s = CUT, h = RISE) {
    const c = Math.cos(half), y = 2 * s * c / (1 + s * s * c * c / h / h);
    return { up: [0, y, y * s * c / h], down: [0, y, -y * s * c / h] };              // the tips of the two triangles
  }
  const onPage = ([u, v], half, side) => [side * u * Math.sin(half), u * Math.cos(half), LIP - v];
  function view({ k = 6, cx = 100, cy = 11 + LIP * 6, yaw = 0, tilt = 0.2 } = {}) {
    return ([x, y, z]) => { const a = x * Math.cos(yaw) - y * Math.sin(yaw), b = x * Math.sin(yaw) + y * Math.cos(yaw); return [cx + k * a, cy - k * (z * Math.cos(tilt) - b * Math.sin(tilt))]; };
  }
  const RED = '#e5484d', DARK = '#b3262e', HORNS = '#f3b53f', HAIR = '#4a2b52';
  // poses: [{ half, pull }] at the moments `times`: pull 0 = the triangles still flat on the page, 1 = pulled forward
  function devil(poses, times, { paint = 1, s = CUT, h = RISE, ...cam } = {}) {
    const see = view(cam), seen = (half, side) => { const [a, b, c] = [[0, 0], [5, 0], [0, 9]].map((p) => see(onPage(p, half, side))); return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * side > 0; };
    const page = (pts, side, fill, attrs = ST, on = () => true) => moving('polygon', poses.map((o) => ({ pts: pts.map((p) => see(onPage(p, o.half, side))), fill, on: on(o) })), times, attrs);
    const both = (pts, fill, attrs, on) => [-1, 1].map((d) => page(pts, d, fill, attrs, on && ((o) => on(o, d)))).join('');
    const shape = (side, near) => {                                                    // near: the side that closes over the mouth, drawn after it
      const inside = (o) => seen(o.half, side), on = near ? (o) => !inside(o) : inside;
      return near ? page(CUTLINE, side, UP, ST, on) : page(paint ? HEAD : CUTLINE, side, paint ? RED : IN, ST, on) + (paint ? page(HORN, side, HORNS, ST, on) + page(BEARD, side, HAIR, ST, on) : '');
    };
    const tip = (o, up) => { const m = mouth(o.half, s, h)[up ? 'up' : 'down'], p = o.pull === undefined ? 1 : o.pull; return m.map((v) => v * p); };
    const lip = (up, side, pts, fill, attrs) => moving('polygon', poses.map((o) => {     // pts: parts of the triangle, [towards the corner, towards the tip]
      const A = onPage([0, LIP + (up ? -h : h)], o.half, side), E = onPage([s, LIP], o.half, side), T = tip(o, up);
      return { pts: pts.map(([e, t]) => see(A.map((a, i) => a + (E[i] - a) * e + (T[i] - a) * t))), fill };
    }), times, attrs);
    const line = `fill="none" ${ST}`, bare = 'stroke="none"';
    const lips = [true, false].flatMap((up) => [-1, 1].map((d) => lip(up, d, [[0, 0], [1, 0], [0, 1]], paint ? (up ? RED : DARK) : IN, ST)
      + (paint ? lip(up, d, up ? [[0.72, 0.28], [0.46, 0.54], [0.5, 0.26]] : [[0.4, 0.6], [0.16, 0.84], [0.2, 0.56]], '#fff', `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`) : '')));
    const hole = moving('polygon', poses.map((o) => ({ pts: [see(onPage([0, LIP - h], o.half, 1)), see(onPage([s, LIP], o.half, 1)), see(onPage([0, LIP + h], o.half, 1)), see(onPage([s, LIP], o.half, -1))], fill: '#5b1230' })), times, line);
    const eyes = paint ? both(round(3.5, 11.3, 1.75, 2), '#fff', ST, (o, d) => seen(o.half, d)) + both(round(3, 11.7, 0.75, 0.9), INK, bare, (o, d) => seen(o.half, d))
      + both([[1.5, 8.9], [3.6, 7.7], [5.8, 8.1], [5.8, 9], [3.7, 8.7], [1.8, 9.8]], HAIR, bare, (o, d) => seen(o.half, d)) + both(round(6.3, 16.6, 0.95), '#ff8d8d', bare, (o, d) => seen(o.half, d)) + both(round(0.7, 13.1, 0.32, 0.42), INK, bare, (o, d) => seen(o.half, d)) : '';
    return `${shape(-1)}${shape(1)}${eyes}${hole}${lips.join('')}${shape(-1, true)}${shape(1, true)}`;
  }
  const DEG = Math.PI / 180;
  const talk = (n = 10, wide = 40, from = 80) => {              // it opens and shuts the mouth, never twice the same
    const beats = [1, 0.35, 0.8, 0.5, 1, 0.2, 0.7, 0.4, 0.9, 0.3], poses = [], times = [];
    for (let i = 0; i < n; i++) { poses.push({ half: from * DEG }, { half: (from - wide * beats[i % beats.length]) * DEG }); times.push(i / n, (i + 0.5) / n); }
    return [[...poses, poses[0]], [...times, 1]];
  };

  // ---------- The steps ----------
  const K = 6, X0 = 100 - HALF * K / 2, Y0 = 11;                // folded, the fold on the left: the whole sheet
  const ZK = 11, ZX = 58, ZY = 100 - LIP * ZK;                  // and seen from nearer, the cut in the middle of the picture
  const flat = (pts, k = K, x = X0, y = Y0) => pts.map(([u, v]) => [x + k * u, y + k * v]);
  const near = (pts) => flat(pts, ZK, ZX, ZY), mirror = (pts) => pts.map(([x, y]) => [200 - x, y]);
  const path = (pts) => `M${pts.map((p) => p.map(f).join(' ')).join(' L')}`;
  const foldLine = (x, y1, y2) => `<path d="M${f(x)} ${f(y1)} V${f(y2)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  const FULL = [[0, 0], [HALF, 0], [HALF, LONG], [0, LONG]];
  const A = [0, LIP - RISE], B = [0, LIP + RISE], E = [CUT, LIP], O = [0, LIP];
  const NOTCH = [...CUTLINE, B, E, A];                          // the shape without the two triangles
  const fingers = [0, 1, 2].map((i) => `<rect x="${f(ZX + 2 + i * CUT * ZK / 3)}" y="-60" width="${f(CUT * ZK / 3 - 1)}" height="154" rx="7" fill="#f2b48c" stroke="${INK}" stroke-width="2"/><path d="M${f(ZX + 5.5 + i * CUT * ZK / 3)} 88 h7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('');
  const flaps = (at, keysUp, keysDown) => [[A, keysUp], [B, keysDown]].map(([c, keys]) => { const [o, e, p] = at([O, E, c]); return turn(poly([o, e, p], UP), poly([refl(o, e, p), e, p], UP), p, e, keys); }).join('');
  const back = (at) => [A, B].map((c) => { const [o, e, p] = at([O, E, c]); return crease(`M${p.map(f).join(' ')} L${e.map(f).join(' ')}`); }).join('');
  const slit = (at) => { const [o, e] = at([O, E]); return `<path d="M${o.map(f).join(' ')} L${e.map(f).join(' ')}" fill="none" ${ST}/>`; };
  const swap = (pts) => mirror(near(pts));
  const DIMONI = [
    () => { // like a book: the left side goes over the right one
      const w = HALF * K, h = LONG * K, L = 100 - w, R = 100;
      return svg(`${rect(R, Y0, w, h, IN)}${turn(rect(L, Y0, w, h, IN), rect(R, Y0, w, h, UP), [100, 0], [100, 200], [[0, 1], [0.12, 1], [0.6, -1], [1, -1]])}${during(foldLine(100, Y0, Y0 + h) + pulse(100, Y0, 5) + pulse(100, Y0 + h, 5), 0.64)}`);
    },
    () => svg(`${poly(flat(FULL), UP)}${foldLine(X0, Y0, Y0 + LONG * K)}${draw(path(flat(CUTLINE)), 0.05, 0.85, '#e5383b', 3)}`, undefined, 6),
    () => { const s = flat(CUTLINE); return svg(`${during(poly(flat(FULL), UP) + foldLine(X0, Y0, Y0 + LONG * K), 0, 0.84)}${during(cut(path(s), 0.04, 0.8), 0, 0.84)}${during(poly(s, UP) + foldLine(X0, s[0][1], s[s.length - 1][1]), 0.8)}`, undefined, 7); },
    () => { // three fingers from the fold: that is how long the cut is
      const [o, e] = near([O, E]), line = `M${o.map(f).join(' ')} L${e.map(f).join(' ')}`;
      return svg(`${poly(near(CUTLINE), UP)}${foldLine(ZX, -20, 220)}${during(slide(fingers, 0, -90, 0.02, 0.18), 0, 0.42)}${during(cut(line, 0.48, 0.8), 0.42, 0.86)}${during(slit(near), 0.82)}`, undefined, 6);
    },
    () => svg(`${poly(near(NOTCH), UP)}${flaps(near, [[0, 1], [0.08, 1], [0.38, -1], [1, -1]], [[0, 1], [0.45, 1], [0.75, -1], [1, -1]])}`, undefined, 5),
    () => { // back to their place, the paper over, and the same again on this side
      const whole = (at) => poly(at(CUTLINE), UP) + slit(at) + back(at);
      return svg(`${during(poly(near(NOTCH), UP) + flaps(near, [[0, -1], [0.05, -1], [0.17, 1], [1, 1]], [[0, -1], [0.05, -1], [0.17, 1], [1, 1]]), 0, 0.24)}
        ${during(turn(whole(near), whole(swap), [100, 0], [100, 200], [[0, 1], [0.24, 1], [0.46, -1], [1, -1]]) + arrow('M60 186 Q100 200 140 186'), 0.18, 0.54)}
        ${during(poly(swap(NOTCH), UP) + flaps(swap, [[0, 1], [0.56, 1], [0.72, -1], [1, -1]], [[0, 1], [0.76, 1], [0.92, -1], [1, -1]]), 0.5)}`, undefined, 8);
    },
    () => { // open it like a book and pull the two triangles forward
      const n = 8, open = Array.from({ length: n + 1 }, (_, i) => ({ half: (12 + 53 * ease(i / n)) * DEG, pull: 0 })), pull = [0.3, 0.65, 1].map((p) => ({ half: 65 * DEG, pull: p }));
      return svg(devil([open[0], ...open, open[n], ...pull, pull[2]], [0, ...open.map((_, i) => 0.05 + 0.4 * i / n), 0.55, 0.62, 0.7, 0.78, 1], { paint: 0, yaw: 0.42 }), undefined, 6);
    },
    () => { // shut it with the mouth inside, press, open: it opens the mouth
      const n = 8, go = (a, b) => Array.from({ length: n + 1 }, (_, i) => ({ half: (a + (b - a) * ease(i / n)) * DEG })), shut = go(65, 7), open = go(7, 62);
      return svg(`${devil([shut[0], ...shut, ...open, open[n]], [0, ...shut.map((_, i) => 0.05 + 0.3 * i / n), ...open.map((_, i) => 0.55 + 0.3 * i / n), 1], { paint: 0, yaw: 0.42 })}${during(pulse(82, 60, 10) + pulse(80, 112, 10) + pulse(82, 160, 10), 0.36, 0.53)}`, undefined, 7);
    },
    () => { // paint it, a part at a time
      const one = [{ half: 68 * DEG }], bare = devil(one, [0], { paint: 0 }), full = devil(one, [0]), x = 100, w = (y, h) => `<clipPath id="__ID__p${y}"><rect x="0" y="${y}" width="200" height="${h}"/></clipPath>`;
      return svg(`${bare}${[[0, 58.5], [58, 38.5], [96, 42.5], [138, 62]].map(([y, h], i) => `${w(y, h)}<g clip-path="url(#__ID__p${y})">${during(full, 0.08 + i * 0.2)}</g>`).join('')}
        ${during(`<g><text font-size="24" x="8" y="-8" text-anchor="middle">🖍️</text><animateMotion ${LOOP} path="M${x - 40} 40 L${x + 40} 48 L${x - 46} 78 L${x + 46} 88 L${x - 40} 120 L${x + 40} 126 L${x - 20} 160 L${x + 10} 180" keyPoints="0;0;1;1" keyTimes="0;0.05;0.8;1" calcMode="linear"/></g>`, 0, 0.82)}`, undefined, 6);
    },
    () => { const [p, t] = talk(); return svg(devil(p, t), undefined, 6); },
  ];
  const front = (half = 66, o) => devil([{ half: half * DEG }], [0], o);
  Object.assign(window.CRAFT_ART, { dimoni: { steps: DIMONI, preview: () => svg(front(62)), live: () => { const [p, t] = talk(); return svg(devil(p, t), undefined, 6); },
    front: () => svg(front(89.9, { tilt: 0 })), fit: [1.95, 100, 100], parts: [[`${path([...CUTLINE.map(([u, v]) => [100 + 6 * u, 11 + 6 * v]), ...CUTLINE.map(([u, v]) => [100 - 6 * u, 11 + 6 * v]).reverse()])} Z`, 0, 0]] } });
  Object.assign(window.CRAFT_GEO, { mouth, demon: { CUTLINE, LIP, CUT, RISE, LONG, HALF, front } });
})();
