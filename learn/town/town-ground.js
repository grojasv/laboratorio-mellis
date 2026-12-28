// "El meu poble": the ground of the town and what stands about in it. Two drawings of the same ground: as it is, and as a plan. The
// blocks are a grid (town-core.js) but no street is quite straight: every crossing and every door has its own small shift (spot).
(function () {
  const C = window.TOWN_CORE, A = window.TOWN_ART, { r, c, p, NO, thin, INK, many, rnd } = A;
  const WID = 496, HEI = 800, DEPTH = 46, WALL = 58, BW = 104;
  const X0 = -540, Y0 = -170, W = 1580, H = 1240; // the country around, drawn too: there is never an empty edge
  const ROW = [60, 200, 380, 520, 690];                        // the north side of each row of houses: the square needs more room
  const LANE = [122, 192, 262, 352, 442, 512, 582, 628, 752];  // each crossing or door, from the north
  const sx = (x, y) => 6 * Math.sin(y * 1.700 + x * .6 + .4), sy = (x, y) => (y === 7 ? 0 : 7 * Math.sin(x * 1.150 + y * .8));
  const nx = (x, y) => 23 + 75 * x + sx(x, y), ny = (x, y) => LANE[y] + sy(x, y);
  const at = (n) => { const [x, y] = C.xy(n); return { x: nx(x, y), y: ny(x, y) }; };
  // the north-west corner of a building's block, and any point of it
  const spot = (id, dx = 0, dy = 0) => { const { c: ci, r: ri } = C.AT[id], q = at(C.door(id)); return { x: q.x - 52 + dx, y: q.y - DEPTH - 16 + dy, ri, ci }; };

  // a soft line through points
  const smooth = (pts) => { let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], e = pts[i + 1], f = pts[i + 2] || e; d += `C${(b[0] + (e[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (e[1] - a[1]) / 6).toFixed(1)} ${(e[0] - (f[0] - b[0]) / 6).toFixed(1)} ${(e[1] - (f[1] - b[1]) / 6).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`; } return d; };
  const across = (y) => { const a = []; for (let x = 0; x < 7; x++) a.push([nx(x, y), ny(x, y)]); return a; };
  const down = (x) => { const a = []; for (let y = 0; y < 9; y++) a.push([nx(x, y), ny(x, y)]); return a; };
  const RIVER = [[X0, 560], [-300, 600], [-120, 640], ...[0, 2, 4, 6].map((x) => [nx(x, 7), 628 + (x % 4 ? 5 : -4)]), [600, 610], [760, 660], [X0 + W, 640]];

  const HUE = {
    real: { grass: '#a8cf73', dab: ['#97c164', '#b9dc86', '#8fbb5e'], road: '#e3cfa8', edge: '#b3946a', stone: ['#d5bd91', '#efdfbf', '#cdb283'], pave: '#efdfc0', water: '#5fc3dd', bank: '#c9b184', foam: '#c9f1fa', soil: '#c79a68', square: '#f2dcb2', park: '#86c65c', path: '#ecd8ae', field: ['#d9c46a', '#b9cf6a', '#c99c62', '#93bd5a'], rail: '#8a6a4a', bed: '#cbbd9f', yard: '#bfd98a' },
    plan: { grass: '#cdeaa6', road: '#ffd873', edge: '#c08a1e', pave: '#ffd873', water: '#58bfe6', bank: '#2f86b5', foam: '#bfeaf8', soil: '#dcb98a', square: '#ffe9bf', park: '#7fcf6b', path: '#fff1c9', field: ['#f2e08c', '#dcee9c', '#ecc890', '#b9e08a'], rail: '#6a5acd', bed: '#e4def8', yard: '#dcefb4' },
  };
  function ground(plan) {
    const h = plan ? HUE.plan : HUE.real, q = rnd(plan ? 8 : 5);
    let o = `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${h.grass}" ${NO}/>`;
    // the country: fields in strips, olive groves, paths
    const field = (x, y, w, d, k, f, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${r(0, 0, w, d, h.field[f], 6, `stroke="${plan ? '#a9b86a' : '#8a9a4e'}" stroke-width="2"`)}${k === 'rows' ? many(Math.floor(d / 11), (i) => p(`M6 ${8 + i * 11}h${w - 12}`, 'none', `stroke="${plan ? '#b9a04a' : '#8f7a3a'}" stroke-opacity=".45" stroke-width="3"`)) : many(Math.floor(w / 26) * Math.floor(d / 24), (i) => { const a = 13 + (i % Math.floor(w / 26)) * 26, b = 12 + Math.floor(i / Math.floor(w / 26)) * 24; return c(a + 2, b + 3, 7.500, 'rgba(60,70,40,.2)', NO) + c(a, b, 7.500, plan ? '#7fb35e' : '#7f9f5c', `stroke="${plan ? '#4c7f3c' : '#5b7a40'}" stroke-width="1.400"`) + c(a - 2, b - 2, 2.500, plan ? '#a5d183' : '#a9c380', NO); })}</g>`;
    o += [[-250, 60, 190, 110, 'rows', 0, 4], [-270, 210, 200, 120, 'trees', 3, -3], [-240, 370, 180, 130, 'rows', 1, 2], [-500, 90, 210, 150, 'trees', 1, 3], [-500, 290, 200, 130, 'rows', 2, -2], [-480, 450, 190, 100, 'rows', 0, 3], [-250, 700, 190, 110, 'trees', 3, 3], [-480, 690, 200, 140, 'rows', 1, -3], [-230, 850, 230, 110, 'rows', 2, -2], [-500, 870, 220, 120, 'trees', 0, 2],
      [560, 60, 190, 120, 'trees', 3, -4], [566, 215, 200, 110, 'rows', 2, 3], [556, 360, 190, 130, 'trees', 1, -2], [570, 500, 180, 80, 'rows', 0, 3], [790, 70, 210, 150, 'rows', 1, 3], [800, 250, 200, 140, 'trees', 3, -2], [790, 420, 210, 150, 'rows', 0, 2], [560, 700, 200, 120, 'rows', 1, -3], [790, 710, 210, 130, 'trees', 3, 3], [560, 860, 210, 110, 'trees', 0, 2], [800, 870, 200, 120, 'rows', 2, -2], [30, 880, 200, 100, 'trees', 3, 2], [270, 890, 230, 110, 'rows', 0, -2]].map((f) => field(...f)).join('');
    if (!plan) o += many(420, () => p(`M${(X0 + q() * W).toFixed(0)} ${(Y0 + q() * H).toFixed(0)}q2-5 4 0q2-6 4 0`, 'none', `stroke="${h.dab[Math.floor(q() * 3)]}" stroke-width="2"`));
    // the road in and out of the town
    const cas = (d, w) => p(d, 'none', `stroke="${h.edge}" stroke-width="${w + 4}"`), fill = (d, w) => p(d, 'none', `stroke="${h.road}" stroke-width="${w}"`);
    const out = [smooth([[X0, 470], [-280, 520], [-90, 460], [nx(0, 4), ny(0, 4)]]), smooth([[nx(6, 4), ny(6, 4)], [560, 470], [780, 600], [X0 + W, 590]].map(([a, b]) => [a, b - (a > 500 ? 0 : 0)])), smooth([[nx(3, 8), ny(3, 8)], [nx(3, 8) + 20, 850], [260, 960], [330, Y0 + H]])];
    // the railway, behind the station
    o += r(X0, 14, W, 26, h.bed, 0, NO) + many(Math.floor(W / 11), (i) => p(`M${X0 + i * 11} 17v20`, 'none', `stroke="${plan ? '#9b8fe0' : '#9a7650'}" stroke-width="${plan ? 2 : 3.500}"`)) + p(`M${X0} 21h${W}M${X0} 33h${W}`, 'none', `stroke="${plan ? '#6a5acd' : '#6d6a80'}" stroke-width="2.600"`);
    // yards and gardens behind the houses
    C.BLOCKS.forEach((row) => row.forEach((id) => { if (id === 'square' || id === 'park') return; const s = spot(id); const up = s.ri === 2 ? 74 : s.ri === 4 ? 14 : s.ri === 0 ? 8 : 26; o += r(s.x - 4, s.y - up, BW + 8, DEPTH + up + 4, h.yard, 6, `stroke="${plan ? '#8fb35c' : '#93ab5c'}" stroke-width="1.600"`); }));
    // the vegetable gardens behind the bakery and the market
    ['bakery', 'market'].forEach((id) => { const s = spot(id); o += many(4, (i) => r(s.x + 6, s.y - 68 + i * 13, 92, 8, h.soil, 3, NO) + (plan ? '' : many(9, (k) => c(s.x + 12 + k * 10, s.y - 64 + i * 13, 3.200, ['#5fae4a', '#7cc36a', '#4d9a4a', '#a3d977'][(i + k * (i + 1)) % 4], `stroke="#3f7a34" stroke-width=".8"`) + (i % 2 ? c(s.x + 13 + k * 10, s.y - 65 + i * 13, 1.300, ['#e5383b', '#ff9f1c'][k % 2], NO) : '')))); });
    // the stream, and the park's green down to it
    const riv = smooth(RIVER);
    o += p(riv, 'none', `stroke="${h.bank}" stroke-width="${plan ? 29 : 32}"`) + p(riv, 'none', `stroke="${h.water}" stroke-width="24"`);
    o += plan ? p(riv, 'none', `stroke="${h.foam}" stroke-width="2.200" stroke-dasharray="16 20"`) : many(34, () => { const a = -120 + q() * 740; return `<ellipse cx="${a.toFixed(0)}" cy="${(628 + (q() < .5 ? -15 : 15) + q() * 4).toFixed(0)}" rx="${(4 + q() * 4).toFixed(1)}" ry="3.200" fill="${['#d9d2c4', '#bdb5a6', '#efe9dc'][Math.floor(q() * 3)]}" stroke="#8f8574" stroke-width="1"/>`; });
    // the streets
    const ways = [0, 2, 4, 6, 8].map((y) => smooth(across(y))).concat([0, 2, 4, 6].map((x) => smooth(down(x))));
    o += out.map((d) => cas(d, 22)).join('') + ways.map((d, i) => cas(d, i < 5 ? 34 : 25)).join('') + out.map((d) => fill(d, 22)).join('') + ways.map((d, i) => fill(d, i < 5 ? 34 : 25)).join('');
    // the square: the heart, from the town hall's street to its own
    const sq = spot('square');
    o += p(`M${sq.x - 22} ${sq.y - 92}q74-10 148 0q8 70 0 146q-74 8-148 0q-8-76 0-146z`, h.square, `stroke="${h.edge}" stroke-width="2.400"`);
    if (!plan) { o += many(6, (i) => p(`M${sq.x - 18} ${sq.y - 78 + i * 25}q70-7 140 0`, 'none', 'stroke="#dcbf8c" stroke-width="1.400"')) + many(7, (i) => p(`M${sq.x - 8 + i * 20} ${sq.y - 92}q-2 70 0 142`, 'none', 'stroke="#dcbf8c" stroke-width="1.400"')) + `<ellipse cx="${sq.x + 52}" cy="${sq.y + 12}" rx="38" ry="34" fill="#f8e8c8" stroke="#d9b87f" stroke-width="2"/>` + many(12, (i) => p(`M${sq.x + 52} ${sq.y + 12}L${(sq.x + 52 + Math.cos(i * .5236) * 38).toFixed(1)} ${(sq.y + 12 + Math.sin(i * .5236) * 34).toFixed(1)}`, 'none', 'stroke="#e6cd9c" stroke-width="1.400"')); }
    // the park
    const pk = spot('park');
    o += p(`M${pk.x - 8} ${pk.y - 32}q60-8 120 0q10 40 2 80q-62 8-124 0q-8-40 2-80z`, h.park, `stroke="${plan ? '#3f9142' : '#5d9a3c'}" stroke-width="2.600"`) + p(`M${pk.x + 52} ${pk.y + 48}c-6-24-40-14-36-38s40-18 60-24`, 'none', `stroke="${h.path}" stroke-width="9"`) + `<ellipse cx="${pk.x + 78}" cy="${pk.y + 14}" rx="24" ry="13" fill="${h.water}" stroke="${h.bank}" stroke-width="2.600"/>`;
    if (!plan) o += p(`M${pk.x + 66} ${pk.y + 10}q5-3 9 0M${pk.x + 80} ${pk.y + 18}q5-3 9 0`, 'none', `stroke="${h.foam}" stroke-width="1.600"`) + many(22, (i) => c((pk.x + 2 + q() * 44).toFixed(1), (pk.y - 24 + q() * 20).toFixed(1), 2, ['#ff6fb5', '#fff', '#ffd23f', '#9b5de5'][i % 4], NO));
    // bridges over the stream
    [0, 2, 4, 6].forEach((x) => { const a = nx(x, 7); o += r(a - 15, 607, 30, 42, h.road, 2, NO) + (plan ? '' : many(6, (i) => p(`M${a - 11} ${612 + i * 6.500}h22`, 'none', `stroke="${h.stone[2]}" stroke-width="1.400"`))) + r(a - 18, 606, 6, 44, plan ? '#c08a1e' : '#cbb086', 2.500, `stroke="${plan ? '#8a6212' : '#8a7049'}" stroke-width="1.600"`) + r(a + 12, 606, 6, 44, plan ? '#c08a1e' : '#cbb086', 2.500, `stroke="${plan ? '#8a6212' : '#8a7049'}" stroke-width="1.600"`); });
    if (plan) return o;
    // cobbles, the steps of the steep lanes, the shade of the houses
    [0, 2, 4, 6, 8].forEach((y) => { for (let i = 0; i < 90; i++) { const x = q() * 6, a = Math.floor(x), f = x - a, X = nx(a, y) * (1 - f) + nx(a + 1, y) * f, Y = ny(a, y) * (1 - f) + ny(a + 1, y) * f; o += r((X - 4).toFixed(1), (Y - 14 + q() * 26).toFixed(1), (5 + q() * 5).toFixed(1), 3.600, h.stone[Math.floor(q() * 3)], 1.600, NO); } });
    [[0, 1], [6, 1], [2, 3], [4, 3], [0, 5], [6, 5], [2, 5], [4, 1]].forEach(([x, y]) => { const n = y === 3 ? 0 : 8; for (let i = 0; i < n; i++) { const Y = LANE[y] - 22 + i * 6, X = nx(x, y); o += r((X - 12).toFixed(1), Y.toFixed(1), 24, 4.600, i % 2 ? '#e9d8b4' : '#dcc698', 1, `stroke="#b3946a" stroke-width="1"`); } });
    C.BLOCKS.forEach((row) => row.forEach((id) => { if (id === 'square' || id === 'park') return; const s = spot(id); o += p(`M${s.x + BW - 2} ${s.y + 4}l12 10v${DEPTH - 6}l-12 2zM${s.x + 4} ${s.y + DEPTH}h${BW - 4}l10 5H${s.x + 10}z`, 'rgba(70,50,60,.2)', NO); }));
    return o;
  }
  // The foam of the stream slides along, a piece between each two bridges (and bends): drawn step by step, all of it was painted again
  // for each picture, and a tablet could not keep up. Each piece is a straight line of dashes, seen through a window as wide as the water.
  const stream = () => {
    const LONG = 38, cuts = [X0, -300, -120, ...[0, 2, 4, 6].map((x) => nx(x, 7)), 600, 760, X0 + W], bridge = (i) => (i > 2 && i < 7 ? 19 : 0);
    const level = (x) => { const i = Math.max(1, RIVER.findIndex((q) => q[0] >= x)), [a, b] = [RIVER[i - 1], RIVER[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
    const box = (x, y, w, h) => `left:calc(${x.toFixed(1)}*var(--u));top:calc(${y.toFixed(1)}*var(--u));width:calc(${w.toFixed(1)}*var(--u));height:calc(${h.toFixed(1)}*var(--u))`;
    return `<div class="gd gd-flow" aria-hidden="true">${cuts.slice(1).map((end, i) => {
      const a = cuts[i] + bridge(i), b = end - bridge(i + 1), ya = level(a), yb = level(b), k = (yb - ya) / (b - a), dx = LONG / Math.hypot(1, k), top = Math.min(ya, yb) - 9, w = b - a + LONG + 2, h = Math.abs(yb - ya) + 18, y0 = ya - top - k * dx;
      const foam = (w1, dash, x, y) => `<path d="M${x} ${(y0 + y).toFixed(1)}L${w.toFixed(1)} ${(y0 + y + k * (w - x)).toFixed(1)}" fill="none" stroke="${HUE.real.foam}" stroke-width="${w1}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
      return `<i style="${box(a - X0, top - Y0, b - a, h)}"><svg class="flow" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="none" style="${box(-dx, 0, w, h)};--dx:${dx.toFixed(2)};--dy:${(k * dx).toFixed(2)}">${foam(1.8, '12 26', 2, -5)}${foam(1.6, '9 29', 16, 5)}</svg></i>`;
    }).join('')}</div>`;
  };
  const sheet = (plan) => `<svg class="gd ${plan ? 'gd-plan' : ''}" viewBox="${X0} ${Y0} ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" fill="none">${ground(plan)}</g></svg>`;

  // ---------- what stands about: front w × h, and from above tw × th ----------
  const K = (w, h, front, tw, th, top) => ({ w, h, front, tw, th, top });
  const crown = (x, y, rad, f, g, d) => c(x, y, rad, f) + c(x - rad * .35, y - rad * .35, rad * .28, g, NO) + c(x + rad * .4, y - rad * .1, rad * .16, g, NO) + p(`M${x - rad * .5} ${y + rad * .55}q${rad * .5} ${rad * .4} ${rad} 0`, 'none', `stroke="${d}" stroke-width="1.600"`);
  const seat = (x) => p(`M${x} 48V36h8M${x} 42h8v6M${x + 1} 36V30`, 'none', 'stroke="#2a7f9e" stroke-width="2"');
  Object.assign(A.PROP, {
    plane: K(50, 66, p('M22 66l1-24h5l1 24z', '#cdbf9f') + c(25.500, 50, 1.600, '#a89a78', NO) + c(24.500, 58, 1.600, '#e9dfc6', NO) + p('M25 46L14 34M26 44l10-12', 'none', 'stroke="#b3a582" stroke-width="3"') + c(13, 26, 11, '#6fb84e') + c(37, 25, 11.500, '#6fb84e') + crown(25, 17, 15, '#83c95e', '#b4e58c', '#5da23e'), 46, 46, c(23, 23, 21, '#6fb84e') + c(17, 17, 7, '#a5dd7c', NO) + c(30, 28, 5, '#8fd168', NO)),
    olive: K(36, 40, p('M15 40c3-8-2-12 1-18h5c1 6 5 9 3 18z', '#9b8568') + p('M18 38c1-6-1-9 1-14', 'none', thin) + c(9, 18, 8, '#8fa56a') + c(27, 17, 8.500, '#8fa56a') + crown(18, 12, 11, '#a3b87c', '#ccdaa8', '#748a50'), 30, 30, c(15, 15, 13.500, '#8fa56a') + c(11, 11, 4.500, '#bccd98', NO)),
    orange: K(30, 38, r(13, 24, 4, 14, '#8a5a38', 1) + crown(15, 14, 13, '#4f9e45', '#7cc36a', '#38772f') + [[8, 11], [18, 6], [22, 15], [12, 19], [16, 13], [21, 21]].map(([x, y]) => c(x, y, 2.300, '#ff9f1c', 'stroke-width=".9"')).join(''), 28, 28, c(14, 14, 12.500, '#4f9e45') + [[8, 11], [18, 6], [20, 16], [12, 19]].map(([x, y]) => c(x, y, 2, '#ff9f1c', NO)).join('')),
    cypress: K(16, 58, r(6, 50, 4, 8, '#7a4f33', 1) + p('M8 0c7 12 8 34 5 52H3C0 34 1 12 8 0z', '#3f7d4e') + p('M7 12c-2 10-2 22-1 32', 'none', 'stroke="#6aa873" stroke-width="1.500"'), 16, 16, c(8, 8, 7, '#3f7d4e') + c(7, 7, 2.500, '#6aa873', NO)),
    bush: K(26, 14, c(7, 9, 5.500, '#5fae4a') + c(19, 9, 5.500, '#5fae4a') + c(13, 7, 6.500, '#7cc36a') + c(9, 7, 1.500, '#ff6fb5', NO) + c(15, 5, 1.500, '#ff6fb5', NO) + c(19, 9, 1.500, '#ffc2e2', NO), 26, 14, r(1, 1, 24, 12, '#5fae4a', 6)),
    lamp: K(16, 44, p('M8 44V14M5 43.500h6', 'none', 'stroke-width="2.600"') + p('M8 16c0-6 5-5 5-9', 'none') + p('M8 14l-4-8h8z', '#fff6cf', 'class="bulb"') + p('M3 6h10L8 1z', '#3f4a63'), 10, 10, c(5, 5, 4, '#fff6cf')),
    bench: K(32, 17, r(1, 1, 30, 4, '#c98b5a', 1) + r(1, 8, 30, 3.500, '#b5723c', 1) + p('M5 11v6M27 11v6M5 1v7M27 1v7', 'none', 'stroke-width="2.200"'), 30, 11, r(1, 1, 28, 9, '#c98b5a', 1) + p('M1 5h28', 'none', thin)),
    fountain: K(54, 42, `<g class="jet">${p('M27 18C25 5 14 5 13 18M27 18C29 5 40 5 41 18M27 18V3', 'none', 'stroke="#7fd3f0" stroke-width="3"')}</g>` + r(24, 17, 6, 14, '#e8dcc2', 1) + p('M13 20h28c0 6-6 7-14 7s-14-1-14-7z', '#f6ecd6') + p('M2 30h50c0 8-7 12-25 12S2 38 2 30z', '#e2cfa6') + `<ellipse cx="27" cy="30" rx="25" ry="4.600" fill="#7fd3f0"/>` + p('M10 30q5-2 9 0M34 31q5-2 9 0', 'none', 'stroke="#fff" stroke-width="1.400"') + p('M14 37v4M27 38v4M40 37v4', 'none', thin), 50, 50, c(25, 25, 23, '#e2cfa6') + c(25, 25, 18, '#7fd3f0') + c(25, 25, 7, '#f6ecd6') + c(25, 25, 3, '#7fd3f0')),
    cafe: K(48, 54, p('M24 50V10', 'none', 'stroke-width="2.400"') + p('M4 16C8 3 40 3 44 16z', '#ff6b4a') + p('M14 16C15 8 20 6 24 5.500 28 6 33 8 34 16z', '#fff3dc', thin) + p('M4 16h40', 'none') + seat(6) + p('M42 48V36h-8M42 42h-8v6M41 36V30', 'none', 'stroke="#2a7f9e" stroke-width="2"') + `<ellipse cx="24" cy="37" rx="10" ry="2.600" fill="#fff"/>` + r(18, 32, 3.500, 4.500, '#ffd23f', .8, 'stroke-width=".9"') + c(28, 34.500, 2, '#c9741a', 'stroke-width=".9"') + p('M18 50h12', 'none', 'stroke-width="2"'), 36, 36, c(18, 18, 16, '#ff6b4a') + p('M18 2v32M2 18h32M7 7l22 22M29 7L7 29', 'none', 'stroke="#fff3dc" stroke-width="3"') + c(18, 18, 2, INK)),
    church: K(66, 104, r(2, 14, 24, 90, '#f0d8a6', 1) + A.stones(2, 14, 24, 90, '#e2c48a', 16, 4) + p('M0 15L14-2l14 17z', '#c96f3f') + p('M14-2v-7M11-6h6', 'none', 'stroke-width="1.800"') + p('M7 40V28a7 7 0 0 1 14 0v12z', '#8fbfe0') + p('M9.500 36c0-9 9-9 9 0l1.500 2H8z', '#ffb703', 'stroke-width="1.200" class="bell"') + r(1, 44, 26, 3, '#d9b87f', 1, thin) + c(14, 56, 6, '#fff') + p('M14 56v-4M14 56h3', 'none', thin) + r(26, 50, 38, 54, '#f7e4ba', 1) + A.stones(26, 50, 38, 54, '#e9cf9a', 12, 9) + p('M23 51L45 32l22 19z', '#c96f3f') + p('M45 32v-7M42.500 28h5', 'none', 'stroke-width="1.600"') + c(45, 62, 7, '#8f6fd6') + p('M45 55v14M38 62h14M40 57l10 10M50 57L40 67', 'none', 'stroke="#ffd98a" stroke-width="1.200"') + p('M36 104V86a9 9 0 0 1 18 0v18z', '#7a4a2b', 'class="door"') + p('M45 77v27', 'none', thin), 60, 30, r(1, 4, 18, 18, '#c96f3f') + p('M1 4l18 18M19 4L1 22', 'none', thin) + r(19, 1, 40, 28, '#dd8a55') + p('M39 1v28', 'none')),
    wash: K(66, 34, p('M3 34V2M63 34V2', 'none', 'stroke="#8a5a38" stroke-width="2.600"') + p('M3 5q30 7 60 0', 'none', thin) + `<g class="sway2">${r(8, 7, 12, 16, '#fff', 1, thin) + p('M24 9h12l3 5-3 1v9H24v-9l-3-1z', '#ff8fab', thin) + p('M42 9h5v14h-5zM48 9h5v14h-5z', '#8ecae6', thin) + r(55, 7, 6, 12, '#ffd23f', 1, thin)}</g>`, 60, 8, p('M2 4h56', 'none') + r(8, 1, 12, 6, '#fff', 0, thin) + r(24, 1, 12, 6, '#ff8fab', 0, thin) + r(42, 1, 10, 6, '#8ecae6', 0, thin)),
    well: K(28, 40, p('M5 24V6M23 24V6', 'none', 'stroke="#8a5a38" stroke-width="2.600"') + p('M1 8L14 0l13 8z', '#c96f3f') + p('M14 8v9', 'none', thin) + r(11, 16, 6, 6, '#c98b5a', 1, thin) + p('M3 24h22l-2 16H5z', '#e2cfa6') + `<ellipse cx="14" cy="24" rx="11" ry="2.600" fill="#5a6b86"/>` + p('M4 31h20M9 31v9M18 26v5', 'none', thin), 24, 20, c(12, 10, 9, '#e2cfa6') + c(12, 10, 6, '#5a6b86', thin)),
    bike: K(34, 22, c(8, 15, 6, 'none', 'stroke-width="1.800"') + c(26, 15, 6, 'none', 'stroke-width="1.800"') + p('M8 15l5-9h9l4 9M13 6l5 9 4-9M22 6l-1-4h4M10 4h6', 'none', 'stroke="#e5383b" stroke-width="2"') + r(23, 3, 8, 5, '#d9a06a', 1, thin), 28, 8, p('M2 4h24', 'none', 'stroke="#e5383b" stroke-width="2.600"')),
    marge: K(60, 14, r(0, 2, 60, 12, '#cdbb98', 2) + many(9, (i) => r(1 + i * 6.600, 3 + (i % 2), 6, 5, ['#e0d2b4', '#b9a680', '#d6c5a0'][i % 3], 1.500, 'stroke-width=".8"') + r(1 + ((i * 6.600 + 3) % 54), 8.500, 6, 5, ['#b9a680', '#e0d2b4', '#c7b48f'][i % 3], 1.500, 'stroke-width=".8"')), 60, 5, r(0, 0, 60, 5, '#cdbb98', 1)),
    sheep: K(26, 20, p('M8 14v6M18 14v6', 'none', 'stroke-width="2.200"') + [[7, 9], [13, 7], [19, 9], [10, 12], [16, 12]].map(([x, y]) => c(x, y, 5, '#fff', 'stroke-width="1.200"')).join('') + r(5, 5, 16, 9, '#fff', 4, NO) + `<ellipse cx="22.500" cy="8" rx="3.500" ry="4.500" fill="#4a4358"/>`, 20, 12, `<ellipse cx="10" cy="6" rx="8" ry="5" fill="#fff"/>`),
    duck: K(14, 11, p('M1 7c2 5 10 5 11 0V3', '#ffd23f') + c(10.500, 3, 2.600, '#ffd23f') + p('M13 3l1.500.6L13 4.500z', '#ff9f1c', thin) + c(11, 2.600, .6, INK, NO), 8, 6, `<ellipse cx="4" cy="3" rx="3.500" ry="2.500" fill="#ffd23f"/>`),
    boxes: K(28, 14, many(3, (i) => p(`M${1 + i * 9} 7h8l-1 7H${2 + i * 9}z`, '#c26a3f', thin) + c(5 + i * 9, 4, 3.600, '#5fae4a', 'stroke-width="1"') + c(3.500 + i * 9, 3, 1.200, ['#e5383b', '#ffd23f', '#ff6fb5'][i], NO) + c(6.500 + i * 9, 4, 1.200, ['#e5383b', '#ffd23f', '#ff6fb5'][i], NO)), 26, 8, many(3, (i) => c(5 + i * 8, 4, 3.500, '#5fae4a', thin))),
  });
  for (const k of ['slide', 'swing', 'racks', 'books', 'stall', 'tree', 'almond', 'pine']) { const d = A.PROP[k]; if (d && !d.tw) { d.tw = { slide: 36, swing: 34, racks: 34, stall: 30 }[k] || 22; d.th = { slide: 22, swing: 21, racks: 15, books: 18, stall: 18 }[k] || 22; } }

  // [kind, building it belongs to, dx, dy of its foot from the block's corner]
  const SCENERY = [
    ['church', 'square', 14, -42], ['plane', 'square', 74, -48], ['plane', 'square', 112, -26], ['cafe', 'square', 92, 14], ['cafe', 'square', 116, 40], ['fountain', 'square', 50, 34], ['bench', 'square', 6, 20], ['plane', 'square', -14, 8], ['lamp', 'square', -14, 50], ['lamp', 'square', 122, 52], ['boxes', 'square', 14, -38],
    ['wash', 'bakery', 42, -72], ['orange', 'bakery', 94, -78], ['orange', 'market', 8, -76], ['well', 'market', 84, -74], ['orange', 'market', 50, -80],
    ['olive', 'station', -28, 36], ['cypress', 'station', 128, 22], ['almond', 'station', 118, 34], ['orange', 'school', 118, 30], ['cypress', 'fire', 120, 26], ['cypress', 'fire', 132, 34], ['bike', 'school', -20, 58],
    ['almond', 'library', -20, 30], ['bush', 'library', 118, 50], ['olive', 'police', 126, 34], ['lamp', 'library', 114, 62], ['lamp', 'police', -10, 62], ['cypress', 'townhall', -10, 36], ['cypress', 'townhall', 114, 36],
    ['olive', 'bakery', -26, 26], ['marge', 'bakery', -34, -6], ['almond', 'market', 128, 28], ['boxes', 'market', 126, 52],
    ['cypress', 'pharmacy', -16, 30], ['orange', 'pharmacy', 122, 30], ['bench', 'post', -20, 50], ['almond', 'health', 126, 26], ['lamp', 'post', 114, 62], ['lamp', 'pharmacy', -12, 62],
    ['plane', 'park', 8, 4], ['almond', 'park', 32, -14], ['pine', 'park', 110, 0], ['slide', 'park', 40, 36], ['bench', 'park', 92, 44], ['duck', 'park', 72, 14], ['duck', 'park', 88, 18],
    ['orange', 'home', -18, 32], ['bush', 'home', 122, 48], ['wash', 'home2', 136, 40], ['olive', 'home2', -12, 28], ['lamp', 'home', 122, 64], ['lamp', 'home2', -14, 64],
    ['sheep', 'home', -44, 90], ['sheep', 'home', -16, 104], ['olive', 'home', 40, 112], ['olive', 'park', 20, 108], ['almond', 'park', 88, 118], ['olive', 'home2', 60, 110], ['marge', 'home2', 40, 96], ['marge', 'home', 60, 94], ['cypress', 'home2', 132, 104], ['bush', 'home', 100, 104],
  ];
  // what she chose for the square stays there (mission 7)
  const WISH = { trees: [['almond', 'square', 28, 46], ['almond', 'square', 78, 48]], swings: [['swing', 'square', 20, 46]], bikes: [['racks', 'square', 12, 46]], books: [['books', 'square', 24, 46]] };

  // the same streets and the same square before they were paved: earth, cart ruts and grass (mission 6 lays it over the ground)
  function earth() {
    const q = rnd(12), sq = spot('square'), ways = [0, 2, 4, 6, 8].map((y) => smooth(across(y))).concat([0, 2, 4, 6].map((x) => smooth(down(x))));
    let o = ways.map((d, i) => p(d, 'none', `stroke="#d0a874" stroke-width="${i < 5 ? 33 : 24}"`)).join('') + p(`M${sq.x - 21} ${sq.y - 91}q73-10 146 0q8 70 0 144q-73 8-146 0q-8-76 0-144z`, '#d6b07c', NO);
    o += ways.slice(0, 5).map((d) => p(d, 'none', 'stroke="#b58b58" stroke-width="2.400" transform="translate(0 -7)"') + p(d, 'none', 'stroke="#b58b58" stroke-width="2.400" transform="translate(0 7)"')).join('');
    o += many(26, () => { const x = sq.x - 14 + q() * 130, y = sq.y - 84 + q() * 132; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(3 + q() * 6).toFixed(1)}" ry="${(1.200 + q() * 1.600).toFixed(1)}" fill="${q() < .5 ? '#c79c66' : '#e2c08e'}" stroke="none"/>`; });
    o += many(34, (i) => { const side = i % 4, k = q(), x = side < 2 ? sq.x - 18 + k * 140 : side === 2 ? sq.x - 20 + q() * 5 : sq.x + 120 + q() * 5, y = side === 0 ? sq.y - 88 + q() * 5 : side === 1 ? sq.y + 48 + q() * 5 : sq.y - 88 + k * 138; return p(`M${x.toFixed(0)} ${y.toFixed(0)}q-1-5-4-7M${x.toFixed(0)} ${y.toFixed(0)}v-8M${x.toFixed(0)} ${y.toFixed(0)}q1-5 4-6`, 'none', 'stroke="#7f9f4c" stroke-width="1.600"'); });
    return `<svg class="gd gd-earth" viewBox="${X0} ${Y0} ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" fill="none">${o}</g></svg>`;
  }

  window.TOWN_GROUND = { sheet, stream, earth, ground, SCENERY, WISH, spot, at, nx, ny, WID, HEI, DEPTH, WALL, BW, X0, Y0, W, H, LANE, ROW };
})();
