// La impremta boja: the fifteen heroes of the books, cut out of their drawings as paper dolls with a white edge, standing on their feet.
// The finished page lets its hero out of the paper (press.js), and in Tinta's workshop on the island they stay (world/corners/press-scene.js).
// Needs press-art.js and a document. Every drawing is a picture of its own (200 × 200, the feet on the bottom edge), so a hero that
// grows, flies or is copied eight times is one light image and not eighty shapes.
//   PressCast.ids                 the books, in their order
//   PressCast.src(id, look)       the address of the picture, made once. look: { rainbow, gold: 1 (its edge) | 2 (all of it),
//                                 hole (what is left in the paper), ink: a colour (printed flat), mix: another id (its body), half: 'top' | 'low' }
//   PressCast.sel(id)             the part of the living drawing that is the hero
//   PressCast.over(id, scene)     where the picture sits exactly on it: { parts, x, y, size } on the screen
(function () {
  const A = window.PressArt, I = '#3a3a5c';
  // sel: the part of the drawing · off: what it leaves behind · box: x y w h round it · neck: middle, height and width where the head
  // ends (the drawing's own units): there it is cut in two, and there it takes somebody else's body
  // head, trunk: when it is mixed with another one, the parts that are its head, and what its body leaves behind (with none, it is cut in two)
  const CUT = {
    dog: { sel: '.dog', off: '.lump, .a-calm, .a-open', box: [90, 44, 124, 156], neck: [152, 129, 62], head: '.doghead', trunk: '.doghead' },
    cow: { sel: '.cow', off: '.mud, .a-calm', box: [-56, -38, 112, 148], neck: [0, 40, 56] },
    ghost: { sel: '.pink', off: '', box: [100, 24, 132, 134], neck: [166, 108, 84] },
    penguin: { sel: '.b3', off: '', box: [180, 76, 72, 106], neck: [214, 141, 54] },
    snail: { sel: '.snail', off: '.watch, .a-calm, .a-open', box: [6, 88, 178, 106], neck: [98, 148, 84] },
    dragon: { sel: '.dragon', off: '.icy, .rednose, .a-calm, .a-open', box: [16, -8, 130, 212], neck: [70, 112, 54], head: '.drhead', trunk: '.drhead, .wing' },
    robot: { sel: '.robot', off: '.a-calm', box: [10, 14, 140, 190], neck: [74, 111, 66], head: '.rohead', trunk: '.rohead' },
    mouse: { sel: '.a-fat', off: '', box: [-30, -34, 82, 76], neck: [0, 9, 38], wide: 58 },
    giraffe: { sel: '.giraffe', off: '.a-calm', box: [22, 0, 122, 202], neck: [94, 150, 34], head: '.neck', trunk: '.neck' },
    pirate: { sel: '.pirate', off: '.a-open', box: [18, 52, 144, 152], neck: [84, 138, 48], head: '.pihead', trunk: '.pihead' },
    croc: { sel: '.croc', off: '.throat, .lump2, .band, .wince, .shine', box: [-26, 48, 230, 160], neck: [70, 136, 84], head: '.lowjaw, .upjaw', trunk: '.lowjaw, .upjaw' },
    gorilla: { sel: '.gor', off: '.a-calm, .a-open, .mess, .lather', box: [80, 6, 164, 204], neck: [160, 142, 74], also: '.fluff', head: '.fluff', trunk: '.fluff, .gohead' },
    frog: { sel: '.frog', off: '.hic, .a-calm, .a-open', box: [-48, -86, 96, 90], neck: [0, -30, 62], head: '.froghead', trunk: '.froghead' },
    cat: { sel: '.catty', off: '.a-calm, .a-open', box: [-50, -94, 94, 116], neck: [0, -32, 44], head: '.cathead', trunk: '.cathead' },
    king: { sel: '.king', off: '.trou, .a-calm, .a-open', box: [88, 24, 124, 178], neck: [150, 110, 52], head: '.kihead', trunk: '.kihead' },
  };
  // On its page the crocodile is behind the dentist's floor: out of it, it needs its tail and its feet
  const MORE = { croc: ['<path d="M0 206 q-30 -2 -22 -40 q4 -16 -2 -26 q22 8 22 34 q0 14 16 18 z" fill="#3fae62"/>', '<path d="M14 208 q-4 -14 12 -14 h10 q12 2 10 14 z M58 208 q-4 -14 12 -14 h10 q12 2 10 14 z" fill="#4cc274"/>'] };
  const cut = {};
  // The hero as SVG text, in the units of its drawing
  function hero(id) {
    if (cut[id]) return cut[id];
    const c = CUT[id], d = document.createElement('div');
    d.innerHTML = A.scene(id, { act: 4, still: true });
    const who = d.querySelector(c.sel), more = c.also && d.querySelector(c.also);
    if (c.off) who.querySelectorAll(c.off).forEach((x) => x.remove());
    who.querySelectorAll('ellipse[opacity=".16"]').forEach((x) => x.remove());                  // its shadow stays on the page
    if (id === 'gorilla') [...who.children].slice(0, 2).forEach((x) => x.remove());             // and the hairdresser's chair
    const parts = [who, more].filter(Boolean), xml = new XMLSerializer(), text = (list) => list.map((x) => xml.serializeToString(x)).join(''), [behind, front] = MORE[id] || ['', ''], whole = () => behind + text(parts) + front, all = whole();
    const find = (sel) => parts.flatMap((x) => (x.matches(sel) ? [x] : [...x.querySelectorAll(sel)]));
    const head = c.head ? text(find(c.head)) : all;
    if (c.trunk) find(c.trunk).forEach((x) => { x.innerHTML = ''; });
    return (cut[id] = { all, head, trunk: whole() });
  }
  const clip = (name, x, y, w, h) => `<clipPath id="${name}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
  // One body or two halves of two: what is drawn, and the box it fills
  function body(id, mix) {
    const a = CUT[id];
    if (!mix || mix === id) return { box: a.box, neck: a.neck[1], defs: '', art: hero(id).all };
    const b = CUT[mix], k = Math.max(0.45, Math.min(2.1, b.neck[2] / a.neck[2])), dx = b.neck[0] - a.neck[0] * k, dy = b.neck[1] + 3 - a.neck[1] * k;
    const left = Math.min(b.box[0], a.box[0] * k + dx), right = Math.max(b.box[0] + b.box[2], (a.box[0] + a.box[2]) * k + dx), top = Math.min(b.neck[1], a.box[1] * k + dy);
    return { box: [left, top, right - left, b.box[1] + b.box[3] - top], neck: b.neck[1],
      defs: clip('head', a.neck[0] - (a.wide || 400) / 2, a.box[1] - 20, a.wide || 400, a.neck[1] + 20 - a.box[1]) + clip('body', b.box[0] - 20, b.neck[1], b.box[2] + 40, 300),
      art: `<g${b.trunk ? '' : ' clip-path="url(#body)"'}>${hero(mix).trunk}</g><g transform="translate(${dx} ${dy}) scale(${k})" stroke-width="${3 / k}"${a.head ? '' : ' clip-path="url(#head)"'}>${hero(id).head}</g>` };
  }
  const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3fd07a', '#3aa8ff', '#a06bff'];
  function svg(id, o) {
    const look = o || {}, { box: [x, y, w, h], neck, defs, art } = body(id, look.mix), k = Math.min(184 / w, 184 / h), tx = 100 - (x + w / 2) * k, ty = 193 - (y + h) * k, at = ty + neck * k;
    const edge = (r, c, name) => `<feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="${name}0"/><feFlood flood-color="${c}"/><feComposite operator="in" in2="${name}0" result="${name}"/>`;
    const zig = Array.from({ length: 11 }, (_, i) => `${i * 20} ${at + (i % 2 ? 7 : -7)}`).join(' L');
    const half = look.half ? `<clipPath id="half"><path d="${look.half === 'top' ? `M0 -10 L${zig} L200 -10 z` : `M0 210 L${zig} L200 210 z`}"/></clipPath>` : '';
    const drawn = `<g transform="translate(${tx} ${ty}) scale(${k})" stroke="${I}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${art}</g>`;
    const paint = look.gold > 1 ? `<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".45" stop-color="#ffc21a"/><stop offset=".6" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffab00"/></linearGradient>`
      : look.rainbow ? `<linearGradient id="p" x1="0" y1="0" x2=".25" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 6}" stop-color="${c}"/><stop offset="${(i + 1) / 6}" stop-color="${c}"/>`).join('')}</linearGradient>` : '';
    const over = paint ? `<mask id="m" style="mask-type:alpha">${drawn}</mask><rect width="200" height="200" fill="#fff" mask="url(#m)" opacity="${look.gold > 1 ? 0.3 : 0.42}"/><rect width="200" height="200" fill="url(#p)" mask="url(#m)" style="mix-blend-mode:multiply" opacity=".9"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs>${defs}${half}${paint}<filter id="e" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse">${
      look.ink ? `<feFlood flood-color="${look.ink}"/><feComposite operator="in" in2="SourceAlpha"/>` : look.hole ? `${edge(4, '#b9b0d6', 'a')}${edge(1.6, '#efeafa', 'b')}<feMerge><feMergeNode in="a"/><feMergeNode in="b"/></feMerge>`
        : `${edge(5.4, look.gold ? '#a86a00' : '#9a94bd', 'a')}${edge(4.2, look.gold ? '#ffe27a' : '#fff', 'b')}<feMerge><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>`}</filter></defs>`
      + `<g filter="url(#e)"><g${half ? ' clip-path="url(#half)"' : ''} style="isolation:isolate">${drawn}${over}</g></g></svg>`;
  }
  const made = {};
  const src = (id, look) => { const key = id + JSON.stringify(look || {}); return made[key] || (made[key] = `data:image/svg+xml,${encodeURIComponent(svg(id, look))}`); };
  // Where its picture goes to sit exactly on the hero of a living drawing: { x, y, size } on the screen
  function over(id, scene) {
    const c = CUT[id], el = scene.querySelector(c.sel), now = el && el.getScreenCTM(), own = el && el.transform.baseVal.consolidate(), [x, y, w, h] = c.box, k = Math.min(184 / w, 184 / h);
    if (!now) return null;
    // the picture is cut in the units outside its own transform attribute: what the style moves (the cow in the sky) is still to be added
    const m = own ? now.multiply(own.matrix.inverse()) : now, size = (200 / k) * Math.hypot(m.a, m.b), cx = x + w / 2, cy = y + h - 93 / k;
    return { parts: [el, c.also && scene.querySelector(c.also)].filter(Boolean), x: m.a * cx + m.c * cy + m.e - size / 2, y: m.b * cx + m.d * cy + m.f - size / 2, size };
  }
  window.PressCast = { ids: Object.keys(CUT), src, sel: (id) => CUT[id].sel, over };
})();
