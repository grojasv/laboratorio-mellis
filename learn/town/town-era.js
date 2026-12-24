// "El meu poble": her square in three times. now · mid: the 1960s · old: about 1900. It is the same village: the same houses, trees, church
// and light, and each thing changes where it stands (the fountain becomes a pump with its jars, the street lamp a gas lamp, the shop
// window, the clothes of the same neighbours). TOWN_ERA.open(map) lays the other two times over the town; dial turns the years.
(function () {
  const TK = window.TK, M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART, G = window.TOWN_GROUND, { r, c, p, NO, thin, INK, many } = A;
  const ERA = ['now', 'mid', 'old'];
  const { spot } = G;

  // ---------- the same neighbours, dressed as then ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a.length === 4 ? '#' + [...a.slice(1)].map((k) => k + k).join('') : a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const F = { woman: 1, woman2: 1, old: 1 };
  function dress(id, e) {
    const o = typeof id === 'string' ? { ...A.LOOK[id], f: A.LOOK[id].f || F[id] } : { ...id };
    if (e === 'now') return o;
    delete o.badge; delete o.coat;
    if (o.wheels) { delete o.wheels; o.stick = 1; }
    if (e === 'mid') return { ...o, top: mix(o.top, '#e8d8b4', .35), legs: o.f ? mix(o.legs, '#8a6f8a', .35) : '#5d6b82', skirt: o.f ? 1 : 0 };
    return { ...o, top: mix(o.top, '#8d7358', .6), legs: o.f ? '#5d4a3f' : '#6b5a44', skirt: o.f ? 1 : 0, apron: o.f && !o.kid ? '#efe6d2' : 0, ...(o.f && !o.kid ? { hair: 'scarf', hc: mix(o.top, '#7a4a3a', .55) } : {}), hat: !o.f ? (o.kid ? 'straw' : o.hat ? o.hat : 'cap') : 0 };
  }
  // somebody with the feet at (x, y), as big as the people who walk in the town
  const who = (id, e, x, y, k = .74, flip) => { const o = dress(id, e), s = o.kid ? k * .8 : k; return `<g transform="translate(${flip ? x + 20 * s : x - 20 * s} ${y - 57 * s}) scale(${flip ? -s : s} ${s})">${A.body(o)}</g>`; };
  const it = (id, x, y, s) => `<g transform="translate(${x} ${y - 60 * s}) scale(${s})">${TK.oldPics[id]}</g>`;
  const shade = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${Math.min(5, w * .24).toFixed(1)}" fill="rgba(40,30,60,.22)" ${NO}/>`;
  const jar = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-3-15h6l-1 3c6 2 6 9 1 12h-6c-5-3-5-10 1-12z', '#c9743f') + p('M-3-13c-4 0-4 5-3 6M3-13c4 0 4 5 3 6', 'none', thin)}</g>`;
  const bottle = (x, y, f = '#8ecfb0') => p(`M${x} ${y}v-9l1.500-3v-4h3v4l1.500 3v9z`, f, thin);

  // ---------- the houses, before ----------
  const WALL = { station: '#f6dfb2', school: '#ffe08a', fire: '#e9b7a4', library: '#e2d6ee', townhall: '#f3dcae', police: '#cfdcf0', bakery: '#f8cf9c', market: '#dcebd2', pharmacy: '#eef3e2', post: '#f7e08e', health: '#f6efe2', home: '#f7c9b8', home2: '#cfe6f5' };
  const board = (id, e, x, y, s) => (e === 'old' ? r(x - 3, y - 2, s + 6, s + 4, '#a8794a', 1) : r(x - 3, y - 2, s + 6, s + 4, '#fff3dc', 1)) + A.at(id, x, y, s);
  const aerial = (x, y) => p(`M${x} ${y}v-19M${x - 7} ${y - 18}h14M${x - 5} ${y - 14}h10M${x - 3} ${y - 10}h6`, 'none', 'stroke-width="1.400"');
  function plain(id, e, n) { // a village house: its own colour, older
    const old = e === 'old', f = mix(WALL[id], old ? '#d8bd8c' : '#f0dcb4', old ? .55 : .3), st = mix(f, '#a8794a', .22), sh = old ? '#7a5a3e' : ['#2f8f6b', '#3a6ea5', '#a1561a'][n % 3];
    const W = (x, y, w, h) => A.shutter(x, y, w, h, sh);
    return A.wall(f, st, old ? '#a8694a' : '#c4643c', 5 + n * 4, old ? 34 : 26) + r(16 + (n % 2) * 60, -12, 10, 18, st) + r(14.500 + (n % 2) * 60, -15, 13, 4, '#a8694a', 1) + (old ? '' : aerial(72 - (n % 2) * 40, 6)) +
      W(15, 12, 10, 13) + W(47, 12, 10, 13) + W(79, 12, 10, 13) + A.archway(43, 35, 18, old ? '#7a5a3e' : '#8a5a38') + W(14, 38, 11, 13) + W(80, 38, 11, 13) + (n % 2 ? A.pot(64, '#e5383b') : A.vine(33, 28, 38, 7, old ? '#c98bb0' : '#e0408f', 18, 6 + n)) + (old ? A.pot(4, '#c98b3a') : '');
  }
  const townhall = (e) => { const old = e === 'old', f = old ? '#e2cb9a' : '#efd8a8';
    return A.wall(f, old ? '#cbb07a' : '#e0c288', old ? '#a8694a' : '#c4643c', 17) + r(42, -18, 20, 24, mix(f, '#ffffff', .25)) + p('M38-17L52-31l14 14z', old ? '#a8694a' : '#c4643c') + (old ? p('M46 4V-6a6 6 0 0 1 12 0V4z', '#8fbfe0') + p('M49 0c0-7 6-7 6 0l1 2h-8z', '#c9942a', 'stroke-width="1.200" class="bell"') : c(52, -7, 7, '#fff') + p('M52-7v-4M52-7h3', 'none', 'stroke-width="1.400"')) +
      A.shutter(9, 11, 9, 13, old ? '#7a5a3e' : '#2f8f6b') + A.shutter(86, 11, 9, 13, old ? '#7a5a3e' : '#2f8f6b') + A.archway(46, 11, 12, '#7a4a2b', 28) + r(28, 26, 48, 4, '#d8b77c', 1) + r(28, 30, 48, 3, '#c9a468', 1, thin) +
      many(3, (i) => p(`M${9 + i * 31} 64V48a12 12 0 0 1 24 0v16z`, i === 1 ? '#7a4a2b' : '#b8925c')) + p('M52 36v28', 'none', thin) + (old ? '' : p('M61 21v-15', 'none', 'stroke-width="1.300"') + p('M61 6q4-2.500 7 0t6 0v7q-3 2.500-6 0t-7 0z', '#ffd23f', thin)); };
  const bakery = (e) => { const old = e === 'old', f = old ? '#e6c08c' : '#f3cc98';
    return A.wall(f, old ? '#cfa468' : '#e6b87c', old ? '#96593a' : '#b9602c', 23) + r(80, -20, 10, 26, '#e9d3a8') + r(78.500, -23, 13, 4, '#a8694a', 1) + A.shutter(14, 11, 9, 12, '#8a5a38') + A.shutter(82, 11, 9, 12, '#8a5a38') + (old ? p('M50 6h22M68 6v6', 'none', 'stroke-width="2"') + p('M60 24c-3-9 8-14 16-10 4 3 0 10-5 11-4 1-10 2-11-1z', '#e8a452') + p('M66 16l3 4M71 14l3 4', 'none', thin) : board('bakery', e, 46, 11, 13)) +
      r(9, 38, 42, 21, '#5d3a20', 2) + r(11, 40, 38, 17, '#f3dcae', 1, 'class="pane"') + many(old ? 2 : 3, (i) => p(`M${14 + i * (old ? 18 : 12)} 55c-1-8 ${old ? 15 : 10}-9 ${old ? 16 : 11}-1z`, '#d99a4e', thin)) + (old ? '' : A.awning(6, 30, 48, '#c8553d', '#fbe9cf', 8)) + A.archway(68, 34, 18, '#7a4a2b') + (old ? p('M90 64c-3-9 0-13 5-13s8 4 5 13z', '#e9dcc0', thin) + p('M91 52h8', 'none', thin) : A.pot(90, '#ffd23f')); };
  const post = (e) => { const old = e === 'old', f = old ? '#e2c884' : '#f7dd86';
    return A.wall(f, old ? '#cbae6a' : '#e6c768', old ? '#96693a' : '#b0761a', 31) + (old ? '' : aerial(20, 6)) + A.shutter(12, 11, 9, 13, '#3a5a9c') + A.shutter(83, 11, 9, 13, '#3a5a9c') + board('post', e, 44, 9, 16) + A.archway(43, 34, 18, old ? '#5d4a3a' : '#3a5a9c') + A.shutter(14, 38, 11, 13, '#3a5a9c') + (old ? r(74, 42, 14, 12, '#7a5a3e', 1) + r(77, 45, 8, 2, INK, 1, NO) : p('M72 64V44a7 7 0 0 1 14 0v20z', '#e8b91f') + r(75, 46, 8, 2.500, INK, 1, NO)); };
  // the shop: today's market; then a grocer's; before, by weight
  const market = (e) => { const old = e === 'old', f = old ? '#dcc79a' : '#e2ecd0';
    return A.wall(f, old ? '#c4a870' : '#cfdcb4', old ? '#a8694a' : '#c4643c', 29) + (old ? '' : aerial(84, 6)) + A.shutter(12, 11, 9, 12, old ? '#7a5a3e' : '#3c9a4e') + A.shutter(83, 11, 9, 12, old ? '#7a5a3e' : '#3c9a4e') + board('market', e, 44.500, 8, 15) +
      (old ? r(8, 34, 58, 30, '#5d3f28', 1) + r(6, 50, 62, 14, '#a8794a', 1) + p('M37 34v7M26 41h22M28 41v5M46 41v5', 'none', 'stroke="#e9c46a" stroke-width="1.800"') + p('M23 46h10l-2 3h-6zM41 46h10l-2 3h-6z', '#e9c46a', thin) + many(3, (i) => p(`M${10 + i * 19} 64c-3-10 0-14 6-14s9 4 6 14z`, '#efe2c2', thin) + `<ellipse cx="${16 + i * 19}" cy="51" rx="5" ry="2.200" fill="${['#e9b86a', '#b5563a', '#8a9a4e'][i]}" stroke-width="1"/>`)
        : r(8, 34, 58, 26, '#3f6b4a', 1) + r(10, 36, 54, 22, '#fff6dc', 1, 'class="pane"') + p('M10 47h54', 'none', thin) + many(7, (i) => bottle(12 + i * 7.300, 47, i % 2 ? '#8ecfb0' : '#c9e6f2')) + many(5, (i) => r(12 + i * 10.500, 50, 8, 7, ['#e5383b', '#ffd23f', '#3a86ff', '#ff9f1c', '#9b5de5'][i], 1, thin)) + A.awning(5, 27, 64, '#c8553d', '#fbe9cf', 10)) + A.archway(76, 35, 17, '#7a4a2b'); };
  const FRONT = { townhall, bakery, post, market };
  const houseOf = (id, e) => (e === 'now' ? A.FRONT[id] : FRONT[id] ? FRONT[id](e) : plain(id, e, Object.keys(WALL).indexOf(id)));
  const roofOf = (e, i) => (e === 'old' ? A.tiles('#c08058', '#9c5c3a') : A.tiles('#d8774a', '#b4532e')) + r(i % 2 ? 74 : 20, 26, 10, 10, '#e9d3a8') + c(i % 2 ? 79 : 25, 31, 2.500, '#2a2030', NO);
  const frontSvg = (id, e, cls) => `<svg class="${cls}" viewBox="0 -40 104 104" aria-hidden="true"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none">${houseOf(id, e)}</g></svg>`;

  // ---------- what changes, where it stands: [block, dx, dy of its foot], its size, and its three drawings (y grows down to h) ----------
  const lampNow = (x) => p(`M${x} 50V9c0-7 9-7 11-5`, 'none', 'stroke="#5d6b82" stroke-width="3"') + r(x + 5, 2, 11, 4, '#f2fbff', 2, 'class="bulb"') + p(`M${x + 6} 9l-3 7M${x + 10.500} 9v8M${x + 15} 9l3 7`, 'none', 'stroke="#fff6a8" stroke-width="1.500"');
  const lampMid = (x) => p(`M${x} 50V12`, 'none', 'stroke="#3f5a4c" stroke-width="4"') + p(`M${x - 9} 11h18l-4-7h-10z`, '#3f5a4c') + p(`M${x - 5} 11c0 11 10 11 10 0z`, '#ffe98a', 'class="bulb"') + p(`M${x - 5} 50h10`, 'none', 'stroke-width="3"');
  const lampOld = (x) => p(`M${x} 50V17M${x - 5} 23h10`, 'none', 'stroke-width="3"') + p(`M${x - 6} 17h12l2-13h-16z`, '#fff3c4', 'class="bulb"') + p(`M${x - 9} 4h18l-6-6h-6z`, '#2f3550') + `<g class="flame">${p(`M${x} 16c-3.500-3 0-6 0-9 3 3 3.500 6 0 9z`, '#ff9f1c', NO)}</g>`;
  const LAMP = { now: lampNow, mid: lampMid, old: lampOld };
  const rail = r(28, 21, 48, 2, '#8d6a48', 1, thin) + many(12, (i) => p(`M${30 + i * 4} 30v-8`, 'none', 'stroke-width="1"')) + r(28, 26, 48, 4, '#d8b77c', 1);
  const mule = (x, y) => `<g transform="translate(${x} ${y})">${p('M0-20c6-9 25-9 33-4l7-14 6-2 2 6 8 8-3 6-10-2-5 12v14h-5V-9H11V4H6L4-9z', '#a8794a') + p('M42-37l-6 14M-6-16h12', 'none', 'stroke-width="2.200"') + c(50, -31, 1.200, INK, NO) + p('M0-17c-5 4-6 10-4 15', 'none', 'stroke="#6b4a30" stroke-width="3"')}</g>`;
  const SPOT = {
    wash: { at: ['bakery', 52, -58], w: 100, h: 52,
      now: () => p('M4 52V6M66 52V6', 'none', 'stroke="#8a5a38" stroke-width="2.600"') + p('M4 9q31 7 62 0', 'none', thin) + `<g class="sway2">${r(9, 11, 12, 16, '#fff', 1, thin) + p('M25 13h12l3 5-3 1v9H25v-9l-3-1z', '#ff8fab', thin) + r(43, 12, 7, 14, '#8ecae6', 1, thin)}</g>` + shade(60, 52, 14) + it('washer', 72, 54, .56) + who('man2', 'now', 54, 53) + p('M44 40h14l-2 9h-10z', '#ffd23f', thin) + who('kid3', 'now', 34, 53),
      mid: () => shade(58, 52, 30) + p('M4 52V6M44 52V6', 'none', 'stroke="#8a5a38" stroke-width="2.600"') + p('M4 9q20 6 40 0', 'none', thin) + r(9, 11, 11, 16, '#fff', 1, thin) + r(26, 11, 11, 14, '#f3c6c0', 1, thin) + it('wringer', 56, 54, .66) + who('woman', 'mid', 50, 53),
      old: () => shade(50, 52, 48) + p('M4 30V8h92v22', 'none', 'stroke="#8a5a38" stroke-width="3"') + p('M-2 9L10-3h80l12 12z', '#a8694a') + many(8, (i) => p(`M${12 + i * 11}-2v10`, 'none', 'stroke-opacity=".3"')) + who('woman', 'old', 26, 46, .7) + who('woman2', 'old', 70, 46, .7) + r(2, 34, 96, 18, '#cdb583', 2) + A.stones(2, 38, 96, 14, '#b89a64', 12, 8) + p('M6 34h88v7H6z', '#7fc3dc') + p('M18 40l-4-9h16l2 9zM62 40l-4-9h16l2 9z', '#a8794a', thin) + p('M16 38c8-4 12 4 20 0M60 38c8-4 12 4 20 0', 'none', 'stroke="#fff" stroke-width="4"') },
    vote: { at: ['townhall', 52, 46], w: 104, h: 104, box: '0 -40 104 104',
      now: () => who('townhall', 'now', 44, 39, .62) + who('man', 'now', 60, 39, .62) + rail + shade(28, 71, 12) + shade(80, 71, 12) + who('woman', 'now', 18, 72, .66) + who('kid2', 'now', 78, 72, .74) + r(33, 55, 17, 15, '#fff', 1) + p('M37 55v-7h9v7M37 62h9', '#ffd23f', thin),
      mid: () => `<g transform="translate(39.500 3) scale(.62)">${A.body({ ...dress('man2', 'mid'), top: '#4a4f66', sash: 1 })}</g>` + rail,
      old: () => `<g transform="translate(39.500 3) scale(.62)">${A.body({ ...dress('man2', 'old'), top: '#3a3a48', legs: '#3a3a48', sash: 1 })}</g>` + rail + shade(40, 71, 22) + who('man', 'old', 32, 72, .7) + who('station', 'old', 88, 73, .66) + who({ ...A.LOOK.oldman }, 'old', 50, 72, .7) },
    school: { at: ['square', 36, -24], w: 78, h: 50,
      now: () => shade(38, 50, 34) + who('school', 'now', 38, 48, .72) + who('kid', 'now', 14, 50, .78) + who('kid3', 'now', 60, 50, .78) + r(6, 33, 9, 11, '#9b5de5', 2, thin) + r(62, 33, 9, 11, '#ff6b4a', 2, thin),
      mid: () => shade(17, 50, 17) + shade(61, 50, 17) + p('M39 50V-14', 'none', 'stroke="#8a5a38" stroke-width="3.400"') + p('M39-13H17l-6 7.500 6 7.500h22z', '#ffe9b8') + p('M39-13h22l6 7.500-6 7.500H39z', '#cfe6b8') + c(22, -5, 4.500, '#8a5a38', thin) + c(30, -5, 4.500, '#8a5a38', thin) + c(26, -5.500, 5, '#ffd9b8', thin) + p('M21-6c0-7 10-7 10 0-3-2-7-2-10 0z', '#8a5a38', thin) + c(52, -5.500, 5, '#f1b98c', thin) + p('M47-6c0-8 10-8 10 0-3-2-7-2-10 0z', '#3a2a20', thin) + who({ ...A.LOOK.kid, f: 1, top: '#ffffff' }, 'mid', 10, 50, .78) + who({ ...A.LOOK.twin1, sash: 0, f: 1, top: '#ffffff' }, 'mid', 25, 50, .78) + who({ ...A.LOOK.kid3, top: '#ffffff' }, 'mid', 53, 50, .78, 1) + who({ ...A.LOOK.kid2, top: '#ffffff' }, 'mid', 68, 50, .78, 1),
      old: () => shade(38, 50, 34) + `<g transform="translate(46 29)">${A.PROP.sheep.front}</g>` + who({ ...A.LOOK.kid3, specs: 0 }, 'old', 34, 50, .8) + p('M44 48L47 14c1-6 7-4 5 1', 'none', 'stroke="#8a5a38" stroke-width="2.200"') + who({ ...A.LOOK.kid, f: 1 }, 'old', 12, 50, .8) + p('M14 37h16l-2 10H16z', '#d9b56a', thin) + many(3, (i) => c(18 + i * 4, 36, 2.600, '#8a9a4e', thin)) },
    water: { at: ['square', 50, 34], w: 74, h: 54,
      now: () => `<g transform="translate(10 11)">${A.PROP.fountain.front}</g>`,
      mid: () => shade(36, 53, 28) + p('M12 40h48l-4 13H16z', '#dcc89c') + `<ellipse cx="36" cy="40" rx="24" ry="4" fill="#7fd3f0"/>` + r(28, 10, 16, 30, '#eadcb8', 1) + p('M25 11L36 1l11 10z', '#cdb283') + p('M28 24h-6v4', 'none', 'stroke="#8a93a8" stroke-width="3.400"') + p('M22 29v10', 'none', 'stroke="#7fd3f0" stroke-width="2.400" class="flow2"') + c(36, 18, 3.500, '#c9a468', thin) + p('M56 53l-2-13h13l-2 13z', '#b8c4d6') + p('M54 40c0-9 13-9 13 0', 'none', thin),
      old: () => shade(36, 53, 32) + r(20, 45, 26, 8, '#cdb583', 1) + r(28, 16, 9, 30, '#4b6a5a', 1) + c(32.500, 14, 5, '#4b6a5a') + p('M28 26H18v5', 'none', 'stroke="#4b6a5a" stroke-width="4.600"') + p('M28 26H18v5', 'none', `stroke="${INK}" stroke-width="1"`) + p('M18 32v9', 'none', 'stroke="#7fd3f0" stroke-width="2.600" class="flow2"') + `<g class="lever">${p('M34 15c8-6 14-2 20 8', 'none', 'stroke-width="3.400"')}</g>` + jar(18, 53, .9) + jar(6, 53, 1.050) + who({ ...A.LOOK.market, apron: 0 }, 'old', 60, 53) + jar(60, 13, .9) },
    shop: { at: ['market', 52, 46], w: 104, h: 104, box: '0 -40 104 104',
      now: () => shade(26, 73, 26) + shade(74, 73, 12) + p('M6 73a7 7 0 1 0 .1 0M44 73a7 7 0 1 0 .1 0', 'none', 'stroke-width="2.200"') + p('M6 66l8-12h22l8 12M36 54v-5h6', 'none', 'stroke="#ff7a1a" stroke-width="2.600"') + r(0, 45, 18, 15, '#d9a06a', 1) + p('M9 45v15', 'none', 'stroke="#fff3cf" stroke-width="2.200"') + who({ sk: 'd', hair: 'short', hc: '#241a20', top: '#ff7a1a', legs: '#3f4a63', hat: 'helmet' }, 'now', 60, 74) + r(66, 54, 16, 13, '#d9a06a', 1) + p('M74 54v13', 'none', 'stroke="#fff3cf" stroke-width="2"') + who('woman2', 'now', 92, 74),
      mid: () => shade(38, 73, 18) + who('market', 'mid', 84, 66, .7) + who('woman2', 'mid', 34, 74) + r(44, 61, 18, 12, '#c98b5a', 1) + bottle(45, 63) + bottle(51, 63) + bottle(57, 63),
      old: () => who('market', 'old', 84, 66, .7) + shade(38, 73, 18) + who('woman2', 'old', 36, 74) + p('M46 60h19l-3 13H49z', '#d9b56a') + p('M48 60c0-12 15-12 15 0M48 65h15M49 69h13', 'none', thin) + c(53, 59, 3, '#e5383b', thin) + p('M57 60c1-6 6-6 5 0z', '#8a9a4e', thin) },
    light: { at: ['square', 136, 53], w: 44, h: 54,
      now: () => `<g transform="translate(0 4)">${lampNow(8)}</g>`, mid: () => `<g transform="translate(0 4)">${lampMid(8)}</g>`,
      old: () => `<g transform="translate(0 4)">${lampOld(8)}</g>` + shade(30, 53, 11) + who('fire', 'old', 30, 54, .72) + p('M37 38L14 12', 'none', 'stroke="#8a5a38" stroke-width="2"') },
    ride: { at: ['square', 56, 82], w: 116, h: 50,
      now: () => shade(26, 49, 24) + shade(64, 49, 28) + `<g transform="translate(0 -4)">${it('ecar', 0, 60, .8).replace(/#3ec6b8/g, '#9b5de5')}</g>` + it('ecar', 34, 60, .98) + shade(103, 49, 12) + p('M92 42a7 7 0 1 0 .1 0M112 42a7 7 0 1 0 .1 0', 'none', 'stroke-width="2.200"') + p('M92 42l6-13h9l5 13M98 29l7 13', 'none', 'stroke="#ff6fb5" stroke-width="2.400"') + who({ ...A.LOOK.kid2, hat: 'helmet', kid: 0 }, 'now', 102, 45, .6),
      mid: () => shade(48, 49, 36) + it('sixty', 14, 60, 1.080) + who('man', 'mid', 96, 50),
      old: () => shade(56, 49, 54) + it('cart', 0, 60, .98) + who('man', 'old', 28, 30, .62) + mule(58, 44) },
    phone: { at: ['square', -30, 42], w: 42, h: 60,
      now: () => shade(21, 59, 12) + who('library', 'now', 21, 60) + r(30, 38, 8, 14, '#2a2f45', 2) + r(31.500, 40, 5, 9, '#8fd6ff', .5, NO),
      mid: () => shade(21, 59, 20) + r(2, 6, 38, 53, '#d64545', 2) + r(7, 14, 28, 43, '#dff3ff', 1) + who('library', 'mid', 19, 58, .68) + p('M28 29c6 0 6 8 1 10', 'none', 'stroke-width="3"') + r(1, 1, 40, 8, '#a32e2e', 1) + r(10, 3, 22, 4, '#fff3dc', 1, NO) + p('M7 40h28M21 14v43', 'none', 'stroke="#d64545" stroke-width="1.400"'),
      old: () => shade(21, 59, 18) + who({ ...A.LOOK.post, bag: '#8a5a38', hat: 'cap' }, 'old', 10, 60, .72) + who('library', 'old', 31, 60, .72) + r(15, 38, 14, 10, '#fff6dd', 1, thin) + p('M15 38l7 5 7-5', 'none', thin) + c(22, 44, 1.500, '#e5383b', NO) },
    play: { at: ['bakery', 58, 92], w: 100, h: 48,
      now: () => shade(24, 47, 16) + shade(74, 47, 16) + p('M4 44l14-9 14 9M18 35v0', 'none') + who('kid', 'now', 20, 48, .82) + c(42, 42, 6, '#ffd23f') + p('M36 42h12M42 36v12', 'none', thin) + who('kid2', 'now', 74, 48, .82) + r(80, 31, 15, 10, '#2a2f45', 2) + r(82, 33, 11, 6, '#8fd6ff', .5, NO),
      mid: () => many(5, (i) => p(`M${2 + i * 10} 48l2-9h10l-2 9z`, 'rgba(255,255,255,.35)', 'stroke="#fff" stroke-width="2"')) + `<g class="hop">${who({ ...A.LOOK.kid, f: 1 }, 'mid', 26, 44, .82)}</g>` + `<path class="rope" d="M66 30c-18 26 38 26 20 0" fill="none" stroke="#e5383b" stroke-width="2.200"/>` + `<g class="hop">${who('kid2', 'mid', 76, 45, .82)}</g>` + c(56, 45, 2.600, '#3a86ff', thin) + c(62, 47, 2.600, '#2a9d4a', thin),
      old: () => shade(22, 47, 16) + shade(74, 47, 16) + who('kid2', 'old', 18, 48, .82) + `<g class="top">${p('M44 47l-8-10h16z', '#c8553d') + p('M34 37h20M44 37v-5', 'none', 'stroke-width="2"')}</g>` + p('M27 35c6 0 9 1 12 3', 'none', thin) + who({ ...A.LOOK.kid, f: 1 }, 'old', 72, 48, .82) + `<g transform="translate(80 28) scale(.42)">${c(12, 8, 8, '#f1dcb8') + p('M6 16h12l5 22H1z', '#a35a6a') + p('M9 7h.1M15 7h.1', 'none', 'stroke-width="3"')}</g>` },
  };
  const cafe = {
    now: () => A.PROP.cafe.front,
    mid: () => shade(24, 53, 20) + `<ellipse cx="24" cy="37" rx="11" ry="3" fill="#cfd8e6"/>` + p('M24 38v14M17 52h14', 'none', 'stroke-width="2.200"') + p('M5 52V36h9M5 43h9v9M43 52V36h-9M43 43h-9v9', 'none', 'stroke="#a1561a" stroke-width="2"') + bottle(18, 36, '#8ecfb0') + r(27, 31, 5, 5, '#e5383b', 1, thin),
    old: () => shade(24, 53, 16) + `<g transform="translate(6 32) scale(1.250)">${A.PROP.sheep.front}</g>`,
  };
  // what is about and changes with them, with the moment it follows
  const ABOUT = [['cafe', 'square', 92, 14, 'water'], ['cafe', 'square', 116, 40, 'light']];
  const WITH = { station: 'vote', school: 'vote', fire: 'vote', library: 'wash', townhall: 'vote', police: 'shop', bakery: 'wash', market: 'shop', pharmacy: 'play', post: 'ride', health: 'light', home: 'play', home2: 'light' };
  // the way the years go: round the square, and back the other way round
  const ROUND = ['wash', 'vote', 'school', 'water', 'shop', 'light', 'ride', 'phone', 'play'], N = ROUND.length;
  // where a thing from today hides: [dx, dy of its foot from the square's corner, how high above it, how wide]
  const HIDE = { mobile: [96, 16, 19, 23], flattv: [-76, 38, 25, 36], scooter: [90, -14, 0, 36], solar: [28, -41, 58, 30], drone: [98, 32, 74, 38], laptop: [6, 21, 10, 30], traffic: [-6, 56, 0, 46], plane: [92, -60, 72, 56] };

  // ---------- the machine ----------
  // dial: 0 now, 1 when Grandma was little, 2 a long time ago. It runs after the crank (want), never so fast that a change is not seen
  let on = null, dial = 0;
  const lim = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  const SVG = (w, h, body, cls, box) => `<svg class="${cls}" viewBox="${box || `0 0 ${w} ${h}`}" aria-hidden="true"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`;
  function open(map, o = {}) {
    close();
    dial = o.dial || 0;
    const host = map.host, made = [], items = Object.fromEntries(ROUND.map((k) => [k, { sets: [], q: -1 }]));
    const add = (cls, x, y, html, z) => { const el = document.createElement('div'); el.className = 'ob ' + cls; el.style.setProperty('--x', x.toFixed(1)); el.style.setProperty('--y', y.toFixed(1)); el.style.zIndex = Math.round(z || y); el.innerHTML = html; map.objs.appendChild(el); made.push(el); return el; };
    const three = (d) => ERA.map((e) => SVG(d.w, d.h, d[e](), 'is-' + e, d.box)).join('');
    const size = (d) => `width:calc(${d.w} * var(--u));height:calc(${d.h} * var(--u))`;
    host.classList.add('eras'); map.wasHour = host.dataset.hour; host.dataset.hour = 0;
    ROUND.forEach((k) => { const d = SPOT[k], q = spot(...d.at), el = add('era', q.x, q.y, `<span class="spot" data-k="${k}" style="${size(d)}">${three(d)}</span>`, q.y + (d.box ? 1 : 0)); items[k].el = el.firstChild; items[k].x = q.x; items[k].y = q.y; items[k].h = d.h; items[k].sets.push([...el.querySelectorAll('svg')]); });
    ABOUT.forEach(([kind, id, dx, dy, k]) => { const q = spot(id, dx, dy), d = { ...cafe, w: 48, h: 54 }; items[k].sets.push([...add('era', q.x, q.y, `<span class="aside" data-kind="${kind}" style="${size(d)}">${three(d)}</span>`).querySelectorAll('svg')]); });
    { const own = spot('square', 122, 52); map.objs.querySelectorAll('.pr.lamp').forEach((l) => { const x = +l.style.getPropertyValue('--x'), y = +l.style.getPropertyValue('--y'); if (Math.hypot(x - own.x, y - own.y) < 3) return; const d = { w: 24, h: 50, now: () => lampNow(8), mid: () => lampMid(8), old: () => lampOld(8) }; items.light.sets.push([...add('era', x + 4, y, `<span class="aside" style="${size(d)}">${three(d)}</span>`).querySelectorAll('svg')]); }); }
    Object.entries(WITH).forEach(([id, k], i) => { // the houses: their other two fronts and roofs, in the same place
      const b = map.blds[id], f = b.querySelector('.b-front'), t = b.querySelector('.b-roof'), box = document.createElement('div');
      box.innerHTML = ['mid', 'old'].map((e) => SVG(104, 46, roofOf(e, i), 'b-roof is-' + e)).join('') + ['mid', 'old'].map((e) => frontSvg(id, e, 'b-front is-' + e)).join('');
      const z = [...box.children]; made.push(...z); b.insertBefore(z[0], f); b.insertBefore(z[1], f); f.after(z[2], z[3]);
      items[k].sets.push([f, z[2], z[3]], [t, z[0], z[1]]);
    });
    { const g = document.createElement('div'); g.innerHTML = G.earth(); const el = g.firstChild; host.querySelector('.tw-g').appendChild(el); made.push(el); map.eraEarth = el; }
    if (!o.alone) { const q = spot('square', 0, 21); const el = add('era sitting', q.x, q.y, `<span class="aside" style="${size({ w: 31, h: 44 })}">${SVG(40, 58, A.body({ ...A.LOOK.old, stick: 0 }), 'is-now')}</span>`), z = el.querySelector('svg'); items.school.sets.push([z, null, null]); }
    (o.strays || []).forEach((id) => { const [dx, dy, up, w] = HIDE[id], q = spot('square', dx, dy); add('strayo', q.x, q.y, `<span class="stray" data-id="${id}" style="width:calc(${w} * var(--u));bottom:calc(${up} * var(--u))">${A.svg(60, 60, TK.oldPics[id])}</span>`, up > 50 ? 2000 : q.y + 2); });
    const mid0 = spot('square', 52, 30);
    on = { map, earth: map.eraEarth, tint: host.querySelector('.tm-tint'), made, items, folk: [], want: dial, max: .5, raf: 0, last: 0, done: null, era: null, eye: { x: mid0.x, y: mid0.y, path: [] }, home: mid0, free: false, undo: o.undo };
    paint(); view(true);
    return on;
  }
  function close() {
    if (!on) return;
    const w = on; on = null; cancelAnimationFrame(w.raf);
    w.made.forEach((x) => x.remove());
    Object.values(w.items).forEach((z) => z.sets.forEach((s) => { if (s[0]) { s[0].style.visibility = ''; s[0].style.scale = ''; } }));
    w.map.host.classList.remove('eras', 'odd'); w.tint.style.opacity = ''; delete w.map.host.dataset.era;
  }
  // people who walk about change their clothes too
  function dressed(w) { const f = w.el.querySelector('.pp-front'); f.classList.add('trio'); f.innerHTML = ERA.map((e) => `<span class="o-${e}">${A.svg(44, 66, `<g transform="translate(2 8)${A.LOOK[w.who].kid ? ' translate(4.500 13) scale(.78)' : ''}">${A.body(dress(w.who, e))}</g>`, 'who')}</span>`).join(''); }

  // the camera goes with what is changing, and comes back to the whole square when the years stand still
  function view(now) {
    const { map, eye, home } = on, i = lim((dial >= 1 ? 2 - dial : dial) * N - .5, 0, N - 1), a = on.items[ROUND[Math.floor(i)]], b = on.items[ROUND[Math.min(N - 1, Math.floor(i) + 1)]], f = i % 1;
    const still = dial === on.want && dial % 1 === 0;
    const x = a.x + (b.x - a.x) * f, y = a.y - a.h * .3 + (b.y - b.h * .3 - a.y + a.h * .3) * f;
    eye.x = still ? home.x : home.x + lim((x - home.x) * .62, -74, 74); eye.y = still ? home.y : home.y + lim((y + 34 - home.y) * .62, -92, 26);
    if (now) { map.look(eye.x, eye.y, { ms: 0, rest: null }); return; }
    if (map.held) return; // her finger is on the town: it is hers
    if (map.following !== eye) { map.follow(eye); map.stay(null); } map.wake();
  }
  const back = (q) => 1 + 2.700 * (q - 1) ** 3 + 1.700 * (q - 1) ** 2;
  function paint() {
    const t = dial, host = on.map.host;
    const g = Math.round(t * 16) / 16; if (on.shown !== g) { on.shown = g; on.earth.style.opacity = g / 2; on.tint.style.opacity = g * .07; }
    ROUND.forEach((k, i) => {
      const z = on.items[k], q = lim((t * N - i - .05) / .9, 0, 1) + lim(((t - 1) * N - (N - 1 - i) - .05) / .9, 0, 1);
      if (q === z.q) return;
      // one sinks into the ground and the other one springs up in its place
      const m = Math.floor(q), f = q - m, n = f < .5 ? m : m + 1, k1 = Math.max(.02, !f ? 1 : f < .5 ? 1 - 4 * f * f : back(2 * f - 1));
      z.sets.forEach((s) => s.forEach((x, j) => { if (!x) return; x.style.visibility = j === n ? 'visible' : 'hidden'; if (j === n) x.style.scale = !f || x.classList.contains('b-roof') ? '' : x.classList.contains('b-front') ? `1 ${(.86 + .14 * k1).toFixed(3)}` : `${(1 + (1 - k1) * .16).toFixed(3)} ${k1.toFixed(3)}`; }));
      if (z.n !== undefined && z.n !== n) { spark(z, n); TK.note([1047, 784, 523][n] * [1, 1.122, 1.260, 1.498, 1.682, 1.498, 1.260, 1.122, 1][i], 0, .22, { type: 'sine', v: .12 }); }
      z.q = q; z.n = n;
    });
    const e = ERA[Math.round(t)];
    if (on.era !== e) { const first = !on.era; on.era = e; host.dataset.era = e; document.querySelectorAll('.erab').forEach((b) => b.classList.toggle('on', b.dataset.e === e)); if (!first) { sound(e); if (on.changed) on.changed(e); } }
  }
  function spark(z) {
    const el = document.createElement('i'); el.className = 'ob sparko'; el.innerHTML = '<b></b>'.repeat(8); el.style.setProperty('--x', z.x.toFixed(1)); el.style.setProperty('--y', z.y.toFixed(1)); el.querySelectorAll('b').forEach((b, i) => b.style.setProperty('--a', i * 45 + 'deg'));
    on.map.objs.appendChild(el); setTimeout(() => el.remove(), 650);
  }
  // each time has its own sound: hooves and a bell · a small car and its horn, a tune on the wireless · a bicycle bell, an electric hum
  function sound(e) {
    const { note, noise } = TK;
    if (e === 'old') { [0, .18, .42, .6, .84, 1.020].forEach((t, i) => { note(i % 2 ? 330 : 420, t, .05, { v: .1 }); noise(.04, { t, f: 900, v: .1 }); }); note(392, .3, 1.200, { type: 'sine', v: .1 }); note(392, 1, 1.200, { type: 'sine', v: .08 }); }
    if (e === 'mid') { [0, .11, .22, .33, .44, .55].forEach((t) => noise(.06, { t, kind: 'lowpass', f: 260, v: .2 })); note(330, .5, .22, { type: 'square', v: .05 }); note(262, .78, .3, { type: 'square', v: .05 }); [659, 587, 659, 784].forEach((f, i) => note(f, 1.200 + i * .16, .15, { type: 'square', v: .025 })); }
    if (e === 'now') { note(180, 0, .9, { type: 'sine', to: 520, v: .07 }); [0, .12, .5, .62].forEach((t) => note(2093, .5 + t, .16, { type: 'sine', v: .07 })); }
  }
  function wake() { if (on && !on.raf) { const mine = on; mine.last = performance.now(); mine.raf = requestAnimationFrame(function tick(now) {
    if (on !== mine) return;
    const dt = Math.min(.05, Math.max(0, now - mine.last) / 1000), d = mine.want - dial; mine.last = now; mine.raf = 0;
    if (d) { const m = mine.max * dt; dial = Math.abs(d) <= m || M.calm ? mine.want : dial + Math.sign(d) * m; paint(); if (!mine.free) view(); }
    if (dial === mine.want && mine.done) { const ok = mine.done; mine.done = null; ok(); }
    if (dial !== mine.want && !mine.raf) mine.raf = requestAnimationFrame(tick);
  }); } }
  // ms: how long a whole time takes
  function spin(to, ms = 1800) { on.want = to; on.max = 1000 / ms; if (on.turned) on.turned(); return new Promise((ok) => { on.done = ok; wake(); }); }
  // what is under her finger: what sneaked in first, then the nearest thing in front
  function hit(q) {
    const b = on.map.host.getBoundingClientRect(), X = q.x + b.left, Y = q.y + b.top, inside = (e, m) => { const z = e.getBoundingClientRect(); return X >= z.left - m && X <= z.right + m && Y >= z.top - m && Y <= z.bottom + m; };
    const st = [...on.map.objs.querySelectorAll('.stray:not(.gone)')].find((e) => on.map.host.classList.contains('odd') && inside(e, 7)); if (st) return { stray: st.dataset.id, el: st };
    const all = ROUND.map((k) => ({ k, el: on.items[k].el, y: on.items[k].y })).sort((x, y) => y.y - x.y), one = all.find((x) => inside(x.el, 0));
    return one ? { k: one.k, el: one.el } : null;
  }

  // a bit of the same street in each time, for the things she puts in order
  const EARTH = { now: '#efdfc0', mid: '#e6cfa4', old: '#d6b07c' };
  const slice = (e) => { const old = e === 'old', g = { now: '#cdb283', mid: '#c2a272', old: '#b58b58' }[e], sky = { now: ['#7fcdf7', '#e2f5fb'], mid: ['#9ad4ee', '#f3f6e4'], old: ['#b4d6e0', '#fbefd0'] }[e];
    return `<svg class="street" viewBox="0 0 100 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk-${e}" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none"><rect x="-150" y="-900" width="400" height="905" fill="${sky[0]}" ${NO}/><rect x="-150" y="0" width="400" height="150" fill="url(#sk-${e})" ${NO}/>${p('M-150 130c40-40 80-20 120-40s60 10 100-10 80 10 180 0v80H-150z', '#9ccc7c', NO)}<rect x="-150" y="150" width="400" height="400" fill="${EARTH[e]}" ${NO}/>${old ? p('M-150 196h400M-150 212h400', 'none', `stroke="${g}" stroke-width="2.400"`) : many(9, (i) => p(`M-150 ${160 + i * 14}h400`, 'none', `stroke="${g}" stroke-opacity=".5" stroke-width="1.200"`))}<g transform="translate(-14 100)"><g transform="translate(0 -17) scale(1 .5)">${old ? A.tiles('#c08058', '#9c5c3a') : A.tiles('#d8774a', '#b4532e')}</g>${houseOf('bakery', e)}</g>${shade(93, 176, 6)}<g transform="translate(83 126)">${LAMP[e](8)}</g></g></svg>`; };

  window.TOWN_ERA = { ERA, SPOT, ROUND, HIDE, WITH, dress, who, houseOf, slice, EARTH, open, close, spin, wake, hit, view, paint, dressed, lim, get dial() { return dial; }, set dial(v) { dial = v; }, get on() { return on; } };
})();
