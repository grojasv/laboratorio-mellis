// "El meu poble": every drawing, as SVG text: the signs, the people (standing, and the top of the head from the balloon), en Bip, en Tro and
// the smaller things. The houses are in town-houses.js; the trees, the church and the square's tables in town-ground.js.
(function () {
  const INK = '#3a3a5c';
  const svg = (w, h, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`;
  const r = (x, y, w, h, f, rx = 1.5, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${more}/>`;
  const c = (x, y, rad, f, more = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${more}/>`;
  const p = (d, f = 'none', more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const NO = 'stroke="none"';
  const thin = 'stroke-width="1"';

  // ---------- the signs: what each place is on a plan (24 × 24, white on its colour) ----------
  const COLOR = { station: '#6a5acd', school: '#e4572e', fire: '#d62839', library: '#7a4fd0', townhall: '#a8672f', police: '#2f62c4', bakery: '#c9741a', square: '#2a9db5', market: '#3c9a4e', pharmacy: '#12a37a', post: '#c99700', health: '#d6457a', home: '#8a7f9e', home2: '#8a7f9e', park: '#3f9142' };
  const W = `fill="#fff" ${NO}`, w = 'stroke="#fff" stroke-width="2.4" fill="none"';
  const GLYPH = {
    station: `<rect x="6" y="3.5" width="12" height="13" rx="3" ${W}/><path d="M8 20l2.4-3.4M16 20l-2.4-3.4" ${w}/><rect x="8" y="6" width="8" height="4.6" rx="1" fill="var(--g)" ${NO}/><circle cx="9.2" cy="13.6" r="1.2" fill="var(--g)" ${NO}/><circle cx="14.8" cy="13.6" r="1.2" fill="var(--g)" ${NO}/>`,
    school: `<path d="M5 19l1.4-5L16 4.4l3.6 3.6L10 17.6z" ${W}/><path d="M14 6.4l3.6 3.6" stroke="var(--g)" stroke-width="1.6"/>`,
    fire: `<path d="M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.600 1.400-4 2.400-5.400.6 1.600 1.200 2.200 2 2.400C10 8 10.500 5 12 3z" ${W}/><path d="M12 13c.5 1.600 2 2.200 2 4a2 2 0 0 1-4 0c0-1.800 1.500-2.400 2-4z" fill="var(--g)" ${NO}/>`,
    library: `<path d="M12 7C9.500 5 6 4.800 3.500 5.300v12.400c2.500-.5 6-.3 8.500 1.700 2.500-2 6-2.200 8.500-1.700V5.300C18 4.800 14.500 5 12 7z" ${W}/><path d="M12 7v12" stroke="var(--g)" stroke-width="1.6"/>`,
    townhall: `<path d="M3.500 9.500L12 4l8.500 5.500zM4.500 18h15v2.500h-15z" ${W}/><path d="M6.800 11v5.500M12 11v5.500M17.200 11v5.500" ${w}/>`,
    police: `<path d="M12 3l7.500 2.500v6c0 5-3.500 8-7.500 9.500-4-1.500-7.500-4.500-7.500-9.500v-6z" ${W}/><path d="M12 7l1.300 2.700 3 .4-2.200 2.100.5 3L12 13.800l-2.600 1.400.5-3-2.200-2.100 3-.4z" fill="var(--g)" ${NO}/>`,
    bakery: `<path d="M4 15.500C3 10 9 5.500 15 4.500c4-.6 5.800 2 4.800 5.500C18 15.500 13 20 8 19.500c-2-.2-3.700-1.800-4-4z" ${W}/><path d="M9 11l2.500 3M12.500 8.300l2.500 3" stroke="var(--g)" stroke-width="1.700"/>`,
    square: `<path d="M12 10V5M12 6C9 3 6.500 5.500 7 8.500M12 6c3-3 5.500-.5 5 2.500" ${w}/><path d="M4 12h16c0 3-2 4.500-5 5v2.500H9V17c-3-.5-5-2-5-5z" ${W}/>`,
    market: `<path d="M12 8c-3.500-2-8 0-7.500 5.500C5 17.500 8 21 10 20.500c1-.3 3-.3 4 0 2 .5 5-3 5.500-7C20 8 15.500 6 12 8z" ${W}/><path d="M12 7.500C12 5 13.500 3.500 15.500 3" ${w}/>`,
    pharmacy: `<path d="M9.300 4h5.400v5.300H20v5.400h-5.300V20H9.300v-5.300H4V9.300h5.300z" ${W}/>`,
    post: `<rect x="3" y="6" width="18" height="12.500" rx="1.500" ${W}/><path d="M3.800 7.200L12 13.500l8.200-6.300" stroke="var(--g)" stroke-width="1.700" fill="none"/>`,
    health: `<path d="M12 20C3 14 2.500 9 4.500 6.500 7 3.500 10.500 5 12 7.800c1.500-2.800 5-4.300 7.500-1.300C21.500 9 21 14 12 20z" ${W}/><path d="M6 12h3l1.500-3 2.500 5.500L14.500 12H18" stroke="var(--g)" stroke-width="1.700" fill="none"/>`,
    home: `<path d="M3.500 12L12 4.500 20.500 12H18v7.500H6V12z" ${W}/><rect x="10" y="13.500" width="4" height="6" fill="var(--g)" ${NO}/>`,
    park: `<path d="M12 3a5 5 0 0 1 4.800 6.300A4.300 4.300 0 0 1 15.500 17.500h-7A4.300 4.300 0 0 1 7.200 9.300 5 5 0 0 1 12 3z" ${W}/><path d="M12 13v8" ${w}/><path d="M12 12v5.500" stroke="var(--g)" stroke-width="1.600"/>`,
  };
  GLYPH.home2 = GLYPH.home;
  const sign = (id) => `<svg class="glyph" viewBox="0 0 24 24" style="--g:${COLOR[id]}" aria-hidden="true"><rect x=".8" y=".8" width="22.400" height="22.400" rx="5.500" fill="${COLOR[id]}" stroke="${INK}" stroke-width="1.300"/><g stroke-linejoin="round" stroke-linecap="round" fill="none">${GLYPH[id]}</g></svg>`;
  // the same sign inside a drawing, s units wide
  const at = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 24})" style="--g:${COLOR[id]}"><rect x=".8" y=".8" width="22.400" height="22.400" rx="5.500" fill="${COLOR[id]}" stroke-width="1.800"/>${GLYPH[id]}</g>`;

  const win = (x, y, W0 = 11, H = 11) => r(x, y, W0, H, '#bfe6f7', 1.500, 'class="pane"') + p(`M${x + W0 / 2} ${y}v${H}M${x} ${y + H / 2}h${W0}`, 'none', thin);
  const awning = (x, y, W0, a, b, n = 6) => { const s = W0 / n; let o = ''; for (let i = 0; i < n; i++) o += p(`M${x + i * s} ${y}h${s}v6a${s / 2} 3 0 0 1-${s} 0z`, i % 2 ? b : a, thin); return o; };

  // ---------- things that stand in the streets: [front, w, h, top, footprint] ----------
  const PROP = {
    tree: { w: 22, h: 30, front: r(9, 18, 4, 12, '#9a6a43', 1) + c(11, 11, 10, '#5fbf6a') + c(7, 8, 2.500, '#8ddd92', NO), top: c(11, 11, 10, '#5fbf6a') + c(8, 8, 3, '#8ddd92', NO) },
    almond: { w: 22, h: 30, front: p('M11 30V18M11 22l5-5', 'none', 'stroke="#7a4f33" stroke-width="3"') + c(11, 11, 10, '#ffc9de') + c(7, 8, 1.800, '#fff', NO) + c(14, 13, 1.800, '#fff', NO) + c(12, 6, 1.500, '#ff8fb8', NO), top: c(11, 11, 10, '#ffc9de') + c(8, 9, 2, '#fff', NO) + c(14, 13, 2, '#ff8fb8', NO) },
    pine: { w: 22, h: 34, front: r(9, 24, 4, 10, '#8a5a38', 1) + p('M11 1l9 13h-4l5 11H1l5-11H2z', '#2f8f5b'), top: p('M11 1l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', '#2f8f5b') },
    lamp: { w: 10, h: 32, front: p('M5 32V9', 'none', 'stroke-width="2.400"') + c(5, 6, 4, '#fff6cf', 'class="bulb"'), top: c(5, 5, 4, '#fff6cf') },
    bench: { w: 26, h: 14, front: r(1, 1, 24, 4, '#c98b5a', 1) + r(1, 7, 24, 3, '#b5723c', 1) + p('M4 10v4M22 10v4', 'none', 'stroke-width="2"'), top: r(1, 1, 24, 8, '#c98b5a', 1) + p('M1 5h24', 'none', thin) },
    fountain: { w: 44, h: 34, front: `<g class="jet">${p('M22 14C20 4 12 4 11 14M22 14C24 4 32 4 33 14M22 14V3', 'none', 'stroke="#7fd3f0" stroke-width="2.600"')}</g>` + r(20, 13, 4, 12, '#e8e2d6', 1) + p('M11 16h22c0 5-5 6-11 6s-11-1-11-6z', '#f6f1e6') + p('M2 24h40c0 7-6 10-20 10S2 31 2 24z', '#e8e2d6') + `<ellipse cx="22" cy="24" rx="20" ry="3.500" fill="#7fd3f0"/>`, top: c(22, 22, 20, '#e8e2d6') + c(22, 22, 15.500, '#7fd3f0') + c(22, 22, 6, '#f6f1e6') + c(22, 22, 2.500, '#7fd3f0') },
    slide: { w: 36, h: 32, front: p('M8 32V6M14 32V6M8 13h6M8 20h6M8 27h6', 'none', 'stroke-width="2"') + p('M8 6h8c6 4 8 20 19 22v4C22 31 18 14 13 11H8z', '#ff6fb5') , top: r(1, 6, 9, 10, '#ffd23f', 1) + r(10, 7, 25, 8, '#ff6fb5', 2) },
    swing: { w: 34, h: 30, front: p('M3 30L8 2h18l5 28M8 2L4 30M26 2l4 28', 'none', 'stroke="#3a86ff" stroke-width="2.400"') + `<g class="sway">${p('M13 3v18M21 3v18', 'none', thin) + r(11, 21, 12, 3, '#ffd23f', 1)}</g>`, top: r(2, 9, 30, 3, '#3a86ff', 1) + r(11, 7, 12, 7, '#ffd23f', 1) },
    racks: { w: 34, h: 18, front: c(8, 12, 5, 'none') + c(20, 12, 5, 'none') + p('M8 12l4-7h6l2 7M12 5l3 7h5M18 5V3h3', 'none', 'stroke="#e5383b" stroke-width="1.800"') + p('M27 18V6a3 3 0 0 1 6 0v12', 'none', 'stroke="#8a93a8" stroke-width="2"'), top: r(2, 6, 28, 3, '#e5383b', 1) + p('M4 4v8M26 4v8', 'none') },
    books: { w: 22, h: 30, front: r(9, 20, 4, 10, '#9a6a43', 1) + r(2, 8, 18, 14, '#fff3cf') + p('M0 9L11 1l11 8z', '#9b5de5') + r(5, 11, 3, 9, '#e5383b', .5, thin) + r(8, 11, 3, 9, '#3a86ff', .5, thin) + r(11, 11, 3, 9, '#ffd23f', .5, thin) + r(14, 11, 3, 9, '#2ec4b6', .5, thin), top: r(1, 3, 20, 14, '#9b5de5', 1) + p('M1 10h20', 'none') },
    stall: { w: 30, h: 26, front: r(3, 14, 24, 12, '#c98b5a') + awning(1, 3, 28, '#e5383b', '#fff', 5), top: r(1, 2, 28, 14, '#e5383b', 1) },
  };

  // ---------- people (40 × 58) ----------
  const SKIN = { a: '#ffd9b8', b: '#f1b98c', c: '#c98a5e', d: '#8d5a3b' };
  const LOOK = {
    // the twelve who work here
    school: { sk: 'a', hair: 'bun', hc: '#7a4a2b', top: '#3a86ff', legs: '#5d4b8a', specs: 1, f: 1 },
    health: { sk: 'c', hair: 'long', hc: '#2d2230', top: '#ffffff', coat: 1, legs: '#5b9fc8', steth: 1, f: 1 },
    townhall: { sk: 'b', hair: 'bob', hc: '#5a3424', top: '#9b5de5', legs: '#3f3466', sash: 1, f: 1 },
    bakery: { sk: 'a', hair: 'short', hc: '#a0622d', top: '#ffffff', legs: '#c98b5a', hat: 'chef', beard: 1 },
    market: { sk: 'b', hair: 'pony', hc: '#c4622d', top: '#ffd23f', apron: '#3c9a4e', legs: '#5d6b82', f: 1 },
    pharmacy: { sk: 'd', hair: 'short', hc: '#241a20', top: '#ffffff', coat: 1, legs: '#12896a', badge: '#12a37a' },
    library: { sk: 'a', hair: 'long', hc: '#b8b3c4', top: '#ff8fab', legs: '#7a4fd0', specs: 1, f: 1 },
    park: { sk: 'c', hair: 'short', hc: '#3a2a20', top: '#7cc36a', apron: '#4d7d3a', legs: '#6b4f34', hat: 'straw' },
    fire: { sk: 'b', hair: 'pony', hc: '#3a2a20', top: '#c9a227', band: '#fff', legs: '#c9a227', hat: 'helmet', f: 1 },
    police: { sk: 'a', hair: 'short', hc: '#5a3424', top: '#2f62c4', legs: '#22335c', hat: 'cap', badge: '#ffd23f' },
    post: { sk: 'c', hair: 'curly', hc: '#2d2230', top: '#ffd23f', legs: '#3a5a9c', bag: '#3a5a9c' },
    station: { sk: 'b', hair: 'bob', hc: '#2d2230', top: '#6a5acd', legs: '#3a3468', hat: 'cap2', f: 1 },
    // the neighbours
    kid: { sk: 'b', hair: 'pony', hc: '#5a3424', top: '#ff9f1c', legs: '#3a86ff', kid: 1 },
    kid2: { sk: 'd', hair: 'curly', hc: '#241a20', top: '#2ec4b6', legs: '#e4572e', kid: 1 },
    kid3: { sk: 'a', hair: 'short', hc: '#d99a3f', top: '#e5383b', legs: '#5d6b82', kid: 1, specs: 1 },
    man: { sk: 'c', hair: 'short', hc: '#2d2230', top: '#5b9fc8', legs: '#5d4b3a', beard: 1 },
    man2: { sk: 'a', hair: 'bald', hc: '#c4622d', top: '#8fce9b', legs: '#3f4a63', beard: 1 },
    woman: { sk: 'd', hair: 'curly', hc: '#241a20', top: '#ff6fb5', legs: '#5f43b2', skirt: 1 },
    woman2: { sk: 'b', hair: 'scarf', hc: '#2a9db5', top: '#c77dff', legs: '#4d4668', skirt: 1 },
    old: { sk: 'a', hair: 'bun', hc: '#e4e0ea', top: '#b5838d', legs: '#6d6875', skirt: 1, specs: 1, stick: 1 },
    oldman: { sk: 'b', hair: 'bald', hc: '#e4e0ea', top: '#84a98c', legs: '#52796f', specs: 1, wheels: 1 },
    // the twins, for a day
    twin1: { sk: 'a', hair: 'tails', hc: '#8a5a38', bow: '#ff6fb5', top: '#ff6fb5', legs: '#9b5de5', kid: 1, sash: 1, skirt: 1 },
    twin2: { sk: 'a', hair: 'tails', hc: '#8a5a38', bow: '#2ec4b6', top: '#2ec4b6', legs: '#3a86ff', kid: 1, sash: 1, skirt: 1 },
  };
  function hairBack(o) {
    const h = o.hc;
    return { long: p('M9 14c-2 10-1 16 1 19h20c2-3 3-9 1-19z', h), pony: p('M29 9c8 1 8 12 4 17-3-1-5-6-6-10z', h), bun: c(20, 3, 5, h), tails: p('M8 13c-7 1-8 12-4 17 4 0 6-6 6-12zM32 13c7 1 8 12 4 17-4 0-6-6-6-12z', h) + c(9, 14, 2.200, o.bow || h, thin) + c(31, 14, 2.200, o.bow || h, thin), curly: [[9, 12], [10, 7], [14, 3], [20, 2], [26, 3], [30, 7], [31, 12], [31, 18], [9, 18]].map(([x, y]) => c(x, y, 4.500, h)).join(''), bob: p('M8 14c-1 6-1 9 0 12h24c1-3 1-6 0-12z', h), scarf: p('M8 14c-3 9-2 15 1 18h22c3-3 4-9 1-18z', h) }[o.hair] || '';
  }
  function hairFront(o) {
    const h = o.hc;
    if (o.hair === 'bald') return p('M9.500 17c-2-3-1-6 1-7M30.500 17c2-3 1-6-1-7', 'none', `stroke="${h}" stroke-width="3"`);
    if (o.hair === 'scarf') return p('M8.500 17C7 3 33 3 31.500 17 28 9 12 9 8.500 17z', h);
    if (o.hair === 'curly') return p('M9.500 14C11 7 16 9 18 7c3 3 9 0 12.500 7C31 3 25 2 20 2S9 3 9.500 14z', h);
    return p('M9 16C7 3 14 2 20 2s13 1 11 14c-2-4-5-6-8-7-4 3-10 2-14 7z', h);
  }
  const HAT = {
    chef: p('M12 8C6 6 9-3 15-1c2-5 9-5 11 0 6-2 8 7 2 9l-1 4H13z', '#fff'),
    straw: p('M6 9c8-3 20-3 28 0 1 3-29 3-28 0z', '#f3cf7a') + p('M12 8c0-9 16-9 16 0-4 1.500-12 1.500-16 0z', '#f3cf7a') + p('M12 7c4 1.500 12 1.500 16 0', 'none', 'stroke="#e5383b" stroke-width="2"'),
    helmet: p('M9 10C9-3 31-3 31 10z', '#ffe14a') + p('M6 10h28', 'none', 'stroke-width="3"') + p('M20 0v10', 'none', 'stroke="#e5383b" stroke-width="2.400"'),
    cap: p('M9 8C9 0 31 0 31 8z', '#22335c') + p('M8 9h24v2H8z', INK) + c(20, 5, 2, '#ffd23f', thin),
    cap2: p('M9 8C9 0 31 0 31 8z', '#4b3fa0') + p('M8 9h24v2H8z', '#e5383b') + c(20, 5, 2, '#ffd23f', thin),
  };
  const TOPS = { chef: '#fff', straw: '#f3cf7a', helmet: '#ffe14a', cap: '#22335c', cap2: '#4b3fa0' };
  function body(o) {
    const sk = SKIN[o.sk];
    const legs = o.wheels ? '' : `<g class="leg la">${r(14, 43, 5.500, 12, o.legs, 2)}${r(12.500, 53, 7.500, 4, INK, 2, NO)}</g><g class="leg lb">${r(20.500, 43, 5.500, 12, o.legs, 2)}${r(20.500, 53, 7.500, 4, INK, 2, NO)}</g>`;
    const torso = o.skirt ? p('M13 26h14l5 20H8z', o.legs) + p('M12 26h16l1 12H11z', o.top) : p('M12 26h16l1.500 19h-19z', o.top);
    return (o.wheels ? c(12, 50, 7.500, 'none', 'stroke-width="2.200"') + p('M8 38h21v7H8zM7 28v14M29 45l5 8h4', '#5b9fc8') + r(20, 42, 13, 5, o.legs, 2) + r(29, 44, 5, 10, o.legs, 2) : '') +
      hairBack(o) + legs + torso +
      (o.coat ? p('M20 27v18M15 27l5 6 5-6', 'none', thin) : '') +
      (o.apron ? p('M14 31h12v14H14z', o.apron, thin) : '') +
      (o.band ? p('M11.500 36h17M11 41h18', 'none', `stroke="${o.band}" stroke-width="2"`) : '') +
      (o.badge ? c(24, 31, 1.800, o.badge, thin) : '') +
      (o.steth ? p('M15 26c0 8 9 8 10 0M20 32v4', 'none', 'stroke="#5d6b82" stroke-width="1.700"') + c(20, 37, 1.700, '#cfd8e6', thin) : '') +
      (o.sash ? p('M12 27l4-1 12 15-1 4z', '#ffd23f', thin) + c(26, 41, 2.200, '#e5383b', thin) : '') +
      (o.bag ? p('M13 27l13 12', 'none', 'stroke-width="2"') + r(23, 37, 11, 9, o.bag, 1.500) : '') +
      `<g class="arm aa">${p('M12.500 28c-4 3-5 7-5 11', 'none', `stroke="${INK}" stroke-width="6"`) + p('M12.500 28c-4 3-5 7-5 11', 'none', `stroke="${o.top}" stroke-width="3.600"`) + c(7.500, 40, 2.600, sk, thin)}</g>` +
      `<g class="arm ab">${p('M27.500 28c4 3 5 7 5 11', 'none', `stroke="${INK}" stroke-width="6"`) + p('M27.500 28c4 3 5 7 5 11', 'none', `stroke="${o.top}" stroke-width="3.600"`) + c(32.500, 40, 2.600, sk, thin) + (o.stick ? p('M33 38v18M33 38c0-3-4-3-4 0', 'none', 'stroke="#8a5a38" stroke-width="2"') : '')}</g>` +
      c(20, 15, 11, sk) + hairFront(o) +
      `<g class="eyes" ${NO}>${c(16, 16, 1.500, INK, NO)}${c(24, 16, 1.500, INK, NO)}</g>` +
      (o.specs ? c(16, 16, 3.400, 'none', thin) + c(24, 16, 3.400, 'none', thin) + p('M19.400 16h1.200', 'none', thin) : '') +
      (o.beard ? p('M12 19c1 9 15 9 16 0-3 2-4 0-8 0s-5 2-8 0z', o.hair === 'bald' ? o.hc : o.hc, thin) : '') +
      c(13, 19.500, 1.700, '#ff9f8f', `${NO} opacity=".55"`) + c(27, 19.500, 1.700, '#ff9f8f', `${NO} opacity=".55"`) +
      p('M17 20.500q3 3 6 0', 'none', 'class="smile"') + p('M17 22.500q3-3 6 0', 'none', 'class="frown"') +
      (o.hat ? HAT[o.hat] : '');
  }
  const person = (id, cls = '') => { const o = LOOK[id]; return `<svg class="who ${cls}" viewBox="-2 -8 44 66" aria-hidden="true"><g stroke="${INK}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" fill="none"${o.kid ? ' transform="translate(4.500 13) scale(.78)"' : ''}>${body(o)}</g></svg>`; };
  // from the balloon: a head and two shoulders
  const above = (id) => { const o = LOOK[id]; return `<svg class="who-top" viewBox="0 0 24 24" aria-hidden="true"><g stroke="${INK}" stroke-width="1.500"><ellipse cx="12" cy="13" rx="10" ry="6" fill="${o.top}"/>${o.hat ? c(12, 11, o.hat === 'straw' ? 9 : 6.500, TOPS[o.hat]) + c(12, 11, 3.500, TOPS[o.hat], thin) : c(12, 11, 6, o.hair === 'bald' ? SKIN[o.sk] : o.hc) + (o.hair === 'tails' ? c(4.500, 11, 2.500, o.hc) + c(19.500, 11, 2.500, o.hc) : '')}</g></svg>`; };

  // en Bip, seen from above: it has a clear front (its eyes and its arrow)
  const bip = `<svg class="bip" viewBox="0 0 48 48" aria-hidden="true"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${r(4, 14, 7, 11, '#5d6b82', 2.500) + r(4, 29, 7, 11, '#5d6b82', 2.500) + r(37, 14, 7, 11, '#5d6b82', 2.500) + r(37, 29, 7, 11, '#5d6b82', 2.500) + r(9, 9, 30, 34, '#ffd23f', 9) + p('M24 9V3', 'none') + c(24, 3, 2.500, '#ff6fb5')}<g class="eyes">${c(17.500, 14, 4.500, '#fff') + c(30.500, 14, 4.500, '#fff') + c(17.500, 13, 2, INK, NO) + c(30.500, 13, 2, INK, NO)}</g>${p('M24 20l7 8h-4v8h-6v-8h-4z', '#ff6fb5')}</g></svg>`;
  // na Tro, the postwoman's dog, from the side and from above
  const dog = `<svg class="who dog" viewBox="-2 -14 44 40" aria-hidden="true"><g stroke="${INK}" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path class="tail" d="M7 6C2 4 1-2 4-5" fill="none" stroke="#c98b5a" stroke-width="4"/><g class="leg la">${r(9, 14, 4.500, 11, '#c98b5a', 2)}</g><g class="leg lb">${r(24, 14, 4.500, 11, '#c98b5a', 2)}</g>${r(6, 4, 24, 13, '#e0a56c', 6)}${c(30, 1, 9, '#e0a56c')}${p('M24-5c-5 0-6 9-3 12 3-1 5-6 5-10z', '#8a5a38')}<g class="eyes">${c(31, -1, 1.600, INK, NO)}</g>${c(38.500, 2, 1.900, INK, NO)}${p('M33 6q3 2 5-1', 'none')}${p('M22 8c4 3 9 4 13 2', 'none', 'stroke="#e5383b" stroke-width="3"')}</g></svg>`;
  const dogTop = `<svg class="who-top" viewBox="0 0 24 24" aria-hidden="true"><g stroke="${INK}" stroke-width="1.500"><ellipse cx="10" cy="12" rx="8" ry="5" fill="#e0a56c"/>${c(18, 12, 4.500, '#e0a56c')}<path d="M16 7.500c2-1 3 0 3 2M16 16.500c2 1 3 0 3-2" fill="#8a5a38"/></g></svg>`;

  window.TOWN_ART = { INK, svg, r, c, p, NO, thin, COLOR, GLYPH, sign, at, PROP, SKIN, LOOK, person, body, above, bip, dog, dogTop, win, awning }; // the houses: town-houses.js
})();
