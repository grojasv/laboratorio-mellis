// The scene of crafts: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in crafts.js.
(function () {
  const M = window.Mellis, W = M.world;
  const L = (ca, es, en) => ({ ca, es, en });
  const HERE = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  const { O, INK, ROW, prizes } = W.def('crafts').own;

  // ---------- The scene ----------
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -300 V-10" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-34 12 q-4 -18 14 -18 q6 -16 22 -10 q14 -10 22 6 q16 0 14 22 Z" fill="#fff" stroke="#c4d9ee" stroke-width="3"/></g>`;
  // a hill of torn paper: the colour, and the white edge of the tear
  const torn = (pts, y0, fill) => { const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + (i % 2 ? 3 : -2)}`).join(' '); return `<path d="${d} V${y0} H${pts[0][0]} Z" fill="#fff" transform="translate(0 -5)"/><path d="${d} V${y0} H${pts[0][0]} Z" fill="${fill}"/>`; };
  const curve = (f0, step = 14) => Array.from({ length: Math.ceil(1000 / step) }, (_, i) => { const x = i * step - 300; return [x, +f0(x).toFixed(1)]; });
  // upright and sideways: the same land, with its hills lower down when there is little height
  const land = (kind, box, [a, b, c]) => `<svg data-land="${kind}" viewBox="${box}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g><path d="M70 -300 V44" stroke="#fff" stroke-width="2" opacity=".7"/><circle class="crafts-orb" cx="70" cy="66" r="30" fill="#ffd23f" stroke="#fff" stroke-width="5"/></g>${cloud(200, 74, 1)}${cloud(330, 40, 0.8)}
    ${torn(curve((x) => a - 34 * Math.sin(x / 70) - 14 * Math.sin(x / 31)), 700, '#8fd0a5')}${torn(curve((x) => b - 18 * Math.sin(x / 90 + 2)), 700, '#74c37f')}${torn(curve((x) => c + 8 * Math.sin(x / 60)), 700, '#f3d79a')}</svg>`;
  const LAND = land('up', '0 0 400 520', [230, 285, 332]) + land('side', '0 0 640 380', [150, 196, 236]);
  const wave = (fill) => `<svg viewBox="0 0 800 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22 ${Array.from({ length: 20 }, () => 'q20 -24 40 0').join(' ')} V90 H0 Z" fill="#fff" transform="translate(0 -5)"/><path d="M0 22 ${Array.from({ length: 20 }, () => 'q20 -24 40 0').join(' ')} V90 H0 Z" fill="${fill}"/></svg>`;
  const mill = `<svg viewBox="0 0 80 110" aria-hidden="true"><path d="M24 108 L32 44 h16 L56 108 Z" fill="#fff6e0" ${O}/><path d="M40 44 h8 L56 108 H40 Z" fill="#2a1f5c" opacity=".12"/><path d="M34 108 v-16 h12 v16" fill="#7a4a2a" ${O.replace('"4"', '"3"')}/><g data-turn="40 42">${['#ff5d8f', '#ffd23f', '#2ec4b6', '#8f6bff'].map((c, i) => `<path transform="rotate(${i * 90} 40 42)" d="M40 42 L40 6 L56 14 Z" fill="${c}" ${O.replace('"4"', '"3"')}/>`).join('')}</g><circle cx="40" cy="42" r="5" fill="${INK}"/></svg>`;
  const CSS = `
    .crafts-w { position: absolute; inset: 0; touch-action: none; overflow: hidden; }
    .crafts-w > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .crafts-w > [data-land=side] { display: none; }
    .crafts-sea { position: absolute; left: 0; width: 200%; height: 15%; will-change: transform; pointer-events: none; }
    .crafts-sea svg { width: 100%; height: 100%; display: block; }
    .crafts-p, .crafts-mill, .crafts-mine { position: absolute; left: var(--x); top: var(--y); width: min(21.5%, 17dvh); transform: translate(-50%, -100%); transform-origin: 0 0; will-change: rotate, translate; padding: 0; background: none; border: 0; line-height: 0; }
    .crafts-p:active, .crafts-mill:active, .crafts-mine:active { transform: translate(-50%, -100%); }
    .crafts-mill { width: min(17%, 13dvh); }
    .crafts-mill svg { width: 100%; height: auto; display: block; overflow: visible; }
    /* the button is her craft's whole place; the craft is as big as it can be and still stay inside while it moves (--kw, --kh: reach()) */
    .crafts-mine { z-index: 60; width: 24.4%; height: min(20%, 19dvh); container-type: size; }
    .crafts-mine canvas { --h: min((100cqw - 6px) / var(--kw), (100cqh - 4px) / var(--kh)); position: absolute; left: 50%; bottom: calc(var(--h) * var(--kd)); height: var(--h); width: auto; translate: -50% 0; filter: drop-shadow(0 3px 2px rgba(30, 20, 60, .3)); will-change: transform; }
    .crafts-say { position: absolute !important; z-index: 115; pointer-events: none; text-align: center; font-weight: 700; font-size: min(1.02rem, 19px); line-height: 1.15; --kit-bubble-edge-width: 3px; --kit-bubble-pad-y: 7px; --kit-bubble-pad-x: 10px; }
    .crafts-hand { position: absolute; left: 50%; top: 60%; font-size: 44px; z-index: 110; pointer-events: none; animation: crafts-hand 1.6s ease-in-out infinite; }
    @keyframes crafts-hand { 0%, 100% { transform: translateX(-120px) rotate(-12deg); opacity: .2; } 50% { transform: translateX(80px) rotate(12deg); opacity: 1; } }
    .crafts-puff { position: absolute; left: 0; top: 0; width: 60px; height: 26px; pointer-events: none; z-index: 109; }
    [data-night="yes"] .crafts-orb { fill: #fff8dc; } [data-night="yes"] .crafts-w > svg, [data-night="yes"] .crafts-sea { filter: brightness(.72) saturate(.95); }
    @media (orientation: landscape) and (max-height: 500px) { .crafts-w > [data-land=side] { display: block; } .crafts-w > [data-land=up] { display: none; } .crafts-p, .crafts-mill, .crafts-mine { left: var(--sx); top: var(--sy); } .crafts-p { width: max(58px, 12.4%); } .crafts-mill { width: 9.5%; } .crafts-mine { width: 13.8%; height: 27%; } .crafts-say { font-size: min(.95rem, 17px); } }`;
  // where each one lives: [upright, sideways], the feet in % of the stage
  const PLACE = {
    plane: [15, 23, 8, 27], kite: [39, 32, 31, 30], crane: [63, 23, 69, 27], butterfly: [87, 32, 92, 31],
    pinwheel: [13, 52, 7, 60], tulip: [35, 55, 21, 64], fan: [66, 55, 79, 64], cat: [87, 52, 93, 60],
    frog: [13, 95, 9, 97], dragon: [38, 98, 36, 98], boat: [63, 95, 64, 97], fish: [87, 98, 91, 98],
  };
  const FLY = ['plane', 'kite', 'crane', 'butterfly'];

  // Her crafts: the game's own files know their shapes and cut them out of her photos. They only come when she has something on the board.
  let shop = null;
  const getShop = () => (shop = shop || ['core', 'art', 'winter', 'dimoni', 'live'].reduce((p, n) => p.then(() => new Promise((ok, no) => {
    if (n === 'live' ? window.CRAFT_LIVE : n === 'core' && window.CRAFT_CORE) { ok(); return; }
    const s = document.createElement('script'); s.src = new URL(`../../games/crafts/crafts-${n}.js`, HERE || location.href).href; s.onload = ok; s.onerror = no; document.head.append(s);
  })), Promise.resolve()).catch((e) => { shop = null; throw e; }));
  const pins = () => { const list = M.store.get('mellis.crafts.board', []); return Array.isArray(list) ? list.filter((p) => p && typeof p.craft === 'string') : []; };
  // only the craft, with no empty paper around it, and its outline: the two ends of each row, from the middle of its feet, in its own heights
  function trim(card) {
    const w = 75, h = 100, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(card, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 <= x0) return [card, [[-0.375, 0], [0.375, 0], [-0.375, 1], [0.375, 1]]];
    const line = [], tall = y1 - y0 + 1, mid = (x0 + x1 + 1) / 2;
    for (let y = y0; y <= y1; y++) { let a = w, b = -1; for (let x = x0; x <= x1; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = x; } if (b >= 0) line.push([(a - mid) / tall, (y1 + 0.5 - y) / tall], [(b + 1 - mid) / tall, (y1 + 0.5 - y) / tall]); }
    const k = card.width / w, sx = x0 * k, sy = y0 * k, sw = (x1 - x0 + 1) * k, sh = (y1 - y0 + 1) * k, q = Math.min(1, 260 / Math.max(sw, sh)), out = document.createElement('canvas');
    out.width = Math.round(sw * q); out.height = Math.round(sh * q); out.getContext('2d').drawImage(card, sx, sy, sw, sh, 0, 0, out.width, out.height);
    return [out, line];
  }
  // how each craft moves when nobody touches it, and when she does: poses [x %, y %, degrees, scale x, scale y], all of them on its own spot
  const around = (n) => Array.from({ length: n * 8 + 1 }, (_, i) => [0, 0, i * 45]);
  const nod = (a) => [[0, 0, -a], [0, 0, a], [0, 0, -a]], jump = [[0, 0, 0], [0, 0, 0, 1.06, 0.86], [0, -16, 0, 0.94, 1.06], [0, 0, 0, 1.06, 0.9], [0, -6, 0], [0, 0, 0]], sway = [[0, 0, 0], [0, -6, -8], [0, 0, 0, 1.04, 0.94], [0, -6, 8], [0, 0, 0, 1.04, 0.94], [0, -6, -8], [0, 0, 0]];
  const IDLE = {
    camel: [nod(5), 2600], star: [[[0, 0, 0, 1, 1], [0, 0, 0, -1, 1], [0, 0, 0, 1, 1]], 5200], snow: [around(1), 14000], lantern: [nod(5), 3200], ghosts: [[[0, 0, -2], [0, -7, 2], [0, 0, -2]], 2400],
    mummy: [[[-4, 0, -4], [0, -4, 0], [4, 0, 4], [0, -4, 0], [-4, 0, -4]], 1800], fortune: [[[0, 0, 0], [0, -3, 0, 0.84, 1.05], [0, 0, 0]], 1900], dimoni: [[[0, 0, 0], [0, 0, 0, 0.9, 1.03], [0, 0, 0], [0, 0, 0, 0.94, 1.02], [0, 0, 0]], 2200],
  };
  const TOUCH = {
    camel: [sway, 1500, ['🍬', '🍭', '🍫'], [392, 523, 392, 659]], star: [[1, -1, 1, -1, 1].map((x) => [0, 0, 0, x, 1]), 1200, ['⭐', '✨'], [784, 988, 1175, 1568]], snow: [around(2), 1700, ['❄️'], [1568, 1319, 1175, 988]],
    lantern: [[[0, 0, 0], [0, 0, 0, 1.12, 1.12], [0, 0, 0], [0, 0, 0, 1.12, 1.12], [0, 0, 0]], 1500, ['✨', '💡'], [784, 988, 1175, 1568]], ghosts: [[[0, 0, 0], [0, -16, -5], [0, -8, 5], [0, -18, -5], [0, 0, 0]], 1900, ['👻'], [330, 494, 392, 587]],
    mummy: [jump, 800, ['🧻'], [262, 349, 523]], fortune: [sway, 1500, ['🔮', '✨'], [523, 659, 784, 1047]], dimoni: [jump, 800, ['🔥'], [262, 330, 523]],
  };
  const MIDDLE = ['snow', 'star'], WIND = 11;                      // they turn about their middle; and the most the wind can lean a craft
  const frames = (poses) => poses.map(([x, y, r, a = 1, b = 1]) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${a}, ${b})` }));
  // How far a craft gets, in its own heights, with everything it does and the wind on top: the width and the height it needs, and how far it dips
  // under its feet. (Its little jumps may pass over the top: there is nothing of hers up there.)
  function reach(craft, line, wide) {
    const turn = (x, y, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); return [x * c + y * n, y * c - x * n]; };
    const py = MIDDLE.includes(craft) ? 0.5 : 0.05, rest = (IDLE[craft] || IDLE.mummy)[0], pts = [];
    [...rest, ...(TOUCH[craft] || TOUCH.mummy)[0]].forEach(([x, y, r, a = 1, b = 1], i) => line.forEach(([px, h]) => { const q = turn(px * a, (h - py) * b, r); pts.push([q[0] + x / 100 * wide, q[1] + py - (i < rest.length ? y / 100 : 0)]); }));
    const down = Math.max(0, -Math.min(...pts.map((p) => p[1])));
    let side = 0, up = 0;
    pts.forEach(([x, y]) => [-WIND, 0, WIND].forEach((g) => { const q = turn(x, y + down, g); side = Math.max(side, Math.abs(q[0])); up = Math.max(up, q[1]); }));
    return [side * 2, up, down];
  }

  function mount(stage, api) {
    stage.innerHTML = `<style>${CSS}</style><div class="crafts-w">${LAND}<div class="crafts-sea" style="bottom:4%">${wave('#5cc3e6')}</div><div class="crafts-sea" style="bottom:-5%;margin-left:-50px">${wave('#2f9fd0')}</div>
      <button class="crafts-mill" data-toy="spin" aria-label="mill" style="--x:50%;--y:49%;--sx:50%;--sy:50%">${mill}</button></div>`;
    const field = stage.querySelector('.crafts-w'), seas = [...field.querySelectorAll('.crafts-sea')], millEl = field.querySelector('.crafts-mill'), els = {}, all = [];
    const put = (el, [x, y, sx, sy]) => { el.style.setProperty('--x', `${x}%`); el.style.setProperty('--y', `${y}%`); el.style.setProperty('--sx', `${sx}%`); el.style.setProperty('--sy', `${sy}%`); };
    // each paper thing: r sway (degrees), x y how far it was blown, and how fast; blades: what turns in it
    const thing = (el, kind) => { const t = { el, kind, r: 0, vr: 0, x: 0, y: 0, vx: 0, vy: 0, turn: 0, vt: 0, soft: kind === 'air' ? 26 : 60 }; all.push(t); return t; };
    prizes.forEach(({ id }) => {
      const el = (els[id] = api.prize(id)); el.classList.add('crafts-p'); put(el, PLACE[id]); el.style.zIndex = Math.round(PLACE[id][1]); field.append(el);
      thing(el, FLY.includes(id) ? 'air' : id === 'boat' || id === 'fish' ? 'sea' : 'land');
    });
    thing(millEl, 'mill');
    millEl.addEventListener('click', (e) => { if (blew) { e.stopPropagation(); return; } all.forEach((t) => { t.vt += 900; }); gust(1); W.note(300, 0, 0.5, 'sine', 0.1, 900); live(); });

    // ---------- The wind of her finger ----------
    let raf = 0, last = 0, from = null, blew = false, noise = 0, dead = false;
    function step(now) {
      raf = 0;
      if (dead) return;
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now;
      let busy = false;
      for (const t of all) {
        t.vr += (-t.r * t.soft - t.vr * 2.6) * dt; t.r = Math.max(-48, Math.min(48, t.r + t.vr * dt));
        if (t.kind === 'air' || t.kind === 'sea') {
          t.vx += (-t.x * 9 - t.vx * 1.7) * dt; t.vy += (-t.y * 9 - t.vy * 1.7) * dt; t.x += t.vx * dt; t.y += t.vy * dt;
          t.el.style.translate = `${t.x.toFixed(1)}px ${(t.kind === 'sea' ? 0 : t.y).toFixed(1)}px`;
        }
        t.el.style.rotate = `${(t.lean ? t.lean * Math.tanh(t.r / t.lean) : t.r).toFixed(2)}deg`;
        if (Math.abs(t.vt) > 4) { t.vt *= 1 - dt * 0.9; t.turn = (t.turn + t.vt * dt) % 360; t.el.querySelectorAll('[data-turn]').forEach((g) => { const [x, y] = g.dataset.turn.split(' '); g.setAttribute('transform', `rotate(${t.turn.toFixed(1)} ${x} ${y})`); }); busy = true; }
        if (Math.abs(t.r) > 0.2 || Math.abs(t.vr) > 1 || Math.abs(t.x) + Math.abs(t.y) > 0.5 || Math.abs(t.vx) + Math.abs(t.vy) > 2) busy = true;
        else { t.r = t.x = t.y = t.vx = t.vy = t.vr = 0; t.el.style.rotate = ''; t.el.style.translate = ''; }
      }
      if (busy) raf = requestAnimationFrame(step);
    }
    const live = () => { if (!raf && !dead && !api.calm) { last = performance.now(); raf = requestAnimationFrame(step); } };
    // a breath of air at (x, y) moving (dx, dy): near things take more of it
    function blow(x, y, dx, dy) {
      for (const t of all) {
        if (!t.at) { const b = t.el.getBoundingClientRect(); t.at = [b.left + b.width / 2, b.top + b.height / 2]; }   // where it stands, measured once each time
        const d = Math.hypot(t.at[0] - x, t.at[1] - y), k = Math.max(0, 1 - d / 150);
        if (!k) continue;
        t.vr += dx * k * 5; t.vt += (Math.abs(dx) + Math.abs(dy)) * k * 14;
        if (t.kind === 'air') { t.vx += dx * k * 14; t.vy += dy * k * 14; } else if (t.kind === 'sea') t.vx += dx * k * 8;
      }
      live();
    }
    function gust(d) { all.forEach((t, i) => api.after(i * 60, () => { t.vr += d * 46; if (t.kind === 'air') { t.vx += d * 40; t.vy -= 26; } live(); })); }
    const streak = (x, y, d) => {
      if (api.calm) return;
      const s = document.createElement('div'), r = field.getBoundingClientRect(); s.className = 'crafts-puff';
      s.innerHTML = `<svg viewBox="0 0 60 26" width="60" height="26"><path d="M2 9 H40 q12 0 12 -6 M10 18 H50" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
      field.append(s);
      s.animate([{ transform: `translate(${x - r.left - 30}px, ${y - r.top - 13}px) scale(${d}, 1)`, opacity: 0.95 }, { transform: `translate(${x - r.left - 30 + d * 90}px, ${y - r.top - 30}px) scale(${d}, 1)`, opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => s.remove();
    };
    let hand = null;
    field.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY, 0]; blew = false; all.forEach((t) => { t.at = null; }); });
    field.addEventListener('pointermove', (e) => {
      if (!from || (e.pointerType === 'mouse' && !e.buttons)) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      from = [e.clientX, e.clientY, from[2] + Math.hypot(dx, dy)];
      if (from[2] < 14) return;
      if (!blew) { blew = true; if (hand) { hand.remove(); hand = null; api.set('wind', 1); } }
      blow(e.clientX, e.clientY, dx, dy);
      const now = performance.now();
      if (now - noise > 260 && Math.hypot(dx, dy) > 3) { noise = now; W.note(260 + Math.random() * 160, 0, 0.32, 'sine', 0.07, 760); streak(e.clientX, e.clientY, dx < 0 ? -1 : 1); }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => field.addEventListener(n, () => { from = null; setTimeout(() => { blew = false; }, 60); }));
    field.addEventListener('click', (e) => { if (blew) { e.stopPropagation(); e.preventDefault(); } }, true);   // letting go after a blow is not a tap
    if (!api.calm) {
      seas.forEach((s, i) => s.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${i ? 40 : -40}px)` }], { duration: 2600 + i * 700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }));
      api.every(7000, () => gust(Math.random() < 0.5 ? -0.5 : 0.5));
      if (!api.get('wind', 0) && Object.values(api.levels).some(Boolean)) { hand = document.createElement('div'); hand.className = 'crafts-hand'; hand.textContent = '👆'; field.append(hand); }
    }

    // ---------- Her own crafts, among them ----------
    const row = [];                                               // what stands in each place of the row
    let next = 0;
    const free = () => [3, 2, 1, 0].filter((i) => i >= Math.min(3, api.guests.length));   // the visitors stand in the first ones
    async function bring(slot, list) {
      const p = list[next++ % list.length], LIVE = window.CRAFT_LIVE;
      if (!window.CRAFT_ART[p.craft]) return;
      const { card } = await LIVE.cutOut(p.craft, p.photo && p.cut ? p.photo : null, p.cut);
      if (dead) return;
      const el = document.createElement('button'), [c, line] = trim(card), [rest, ms] = IDLE[p.craft] || IDLE.mummy, [trick, long, signs, tune] = TOUCH[p.craft] || TOUCH.mummy;
      el.className = 'crafts-mine'; el.dataset.craft = p.craft; el.setAttribute('aria-label', p.craft); el.append(c); put(el, ROW[slot]);
      reach(p.craft, line, c.width / c.height).forEach((v, i) => c.style.setProperty(['--kw', '--kh', '--kd'][i], v.toFixed(3)));
      c.style.transformOrigin = MIDDLE.includes(p.craft) ? '50% 50%' : '50% 95%';
      field.append(el);
      if (!api.calm) { c.animate(frames(rest).map((k) => (p.craft === 'star' ? { ...k, easing: 'ease-in-out' } : k)), { duration: ms, iterations: Infinity, easing: MIDDLE.includes(p.craft) ? 'linear' : 'ease-in-out' }); el.animate([{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1 }], { duration: 500, easing: 'ease-out' }); }
      const t = thing(el, 'land'); t.lean = WIND; row[slot] = { el, t };
      let on = null;
      el.addEventListener('click', () => {
        tune.forEach((n, i) => W.note(n, i * 0.13, 0.25, 'triangle', 0.13)); W.bits(el, signs, 6, { up: true });
        if (!api.calm) { if (on) on.cancel(); on = c.animate(frames(trick), { duration: long, easing: 'ease-in-out' }); }
        const say = LIVE.WORDS[p.craft].say; if (say) talk(M.pick(say), el);
      });
    }
    // What a craft says, beside it in the row (over no prize), for as long as it speaks; with the sound off, the time to read it
    let bubble = null;
    function talk(line, el) {
      if (bubble) bubble.remove();
      const b = (bubble = document.createElement('p')), w = field.clientWidth, x = el.offsetLeft, k = el.offsetWidth / 2, side = innerWidth > innerHeight;
      b.className = 'crafts-say kit-bubble pop'; b.textContent = M.t(line);
      if (side && x > w * 0.3) {                                  // sideways: over its head, where only the mill is
        const wide = Math.min(250, w * 0.46), left = Math.max(w * 0.27, Math.min(w * 0.73 - wide, x - wide / 2));
        b.dataset.tail = 'bottom'; b.style.cssText = `width: ${wide.toFixed()}px; left: ${left.toFixed()}px; bottom: ${(field.clientHeight - el.offsetTop + el.firstElementChild.offsetHeight + 13).toFixed()}px; --kit-tail-at: ${Math.min(wide - 32, x - left).toFixed()}px`;
      } else {
        const left = x > w / 2, room = left ? x - k : w * (side ? 0.73 : 1) - x - k;
        b.dataset.tail = left ? 'right' : 'left'; b.style.cssText = `width: ${Math.min(250, room - 14).toFixed()}px; ${left ? 'right' : 'left'}: ${((left ? w - x : x) + k + 8).toFixed()}px; bottom: ${(field.clientHeight - el.offsetTop).toFixed()}px`;
      }
      field.append(b);
      if (b.dataset.tail !== 'bottom') b.style.setProperty('--kit-tail-at', `${Math.max(32, b.offsetHeight - el.firstElementChild.offsetHeight * 0.6).toFixed()}px`);   // by its face, however many lines
      const born = performance.now(), gone = () => { b.remove(); if (bubble === b) bubble = null; };
      M.speak(M.spoken(M.t(line)), M.lang, { onend: () => setTimeout(gone, Math.max(0, (M.isMuted() ? 3800 : 1500) - (performance.now() - born))) });
    }
    const leave = (slot) => { const q = row[slot]; row[slot] = null; if (!q) return; all.splice(all.indexOf(q.t), 1); if (api.calm) { q.el.remove(); return; } q.el.animate([{ opacity: 1 }, { opacity: 0, scale: 0.4 }], { duration: 400, fill: 'forwards' }).onfinish = () => q.el.remove(); };
    const list = pins().slice(0, 24);
    if (list.length) getShop().then(async () => {
      for (const slot of free().slice(0, list.length)) { if (dead) return; await bring(slot, list); }
      let turn = 0;
      api.every(8000, () => {                                     // more than fit: they take turns; and a visitor always has its place
        [0, 1, 2, 3].forEach((i) => { if (row[i] && !free().includes(i)) leave(i); });
        const here = free();
        if (list.length > here.length || here.some((i) => !row[i])) { const i = here.find((x) => !row[x]) ?? here[turn++ % here.length]; if (list.length >= here.length || !row[i]) { if (row.filter(Boolean).length < list.length || list.length > here.length) { leave(i); api.after(450, () => { if (free().includes(i) && !row[i]) bring(i, list).catch(() => {}); }); } } }
      });
    }).catch((e) => console.warn(e));

    return { arrive: (id) => api.paint(els[id]), destroy() { dead = true; cancelAnimationFrame(raf); } };
  }
  W.mount('crafts', mount);
})();
