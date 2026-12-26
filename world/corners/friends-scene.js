// The scene of friends: brought when she goes in (docs/WORLD.md, "Two files"). Its prizes and its building are in friends.js.
//
// The whole almond tree of the friends on one screen: seventeen of them sit on its branches or swing under them, and Martina rolls on the grass.
// The toy is a ribbon: she touches a friend and then another (or draws the ribbon from one to the other with her finger) and it ties them.
// Whoever she touches passes what they brought along the ribbons, as big as a head: each friend jumps as it comes and the ribbon lights up behind it.
// The longer the chain, the bigger its end (3, 6, 10); with the eighteen in one chain the tree wakes up and dances, and they all fly around it.
// A friend has two hands: a third ribbon, drawn with the finger, lets go of the oldest one. A ring makes a wheel of what everybody brought.
// The leaves where a friend sits turn into flowers, so the tree is as pink as she has friends. At night the ribbons light up.
(function () {
  const M = window.Mellis, W = M.world, OWN = W.def('friends').own;
  const { L, KIDS, FRIENDS, THINGS, flower, pen } = OWN, { P, line, O, INK, range } = pen;

  // ---------- The rules of the ribbons: pure functions, tested in scripts/test.mjs. A list of [a, b], the oldest first ----------
  const HANDS = 2;
  const ofs = (list, id) => list.filter((t) => t.includes(id)), other = (t, id) => (t[0] === id ? t[1] : t[0]);
  // a new ribbon; who already has two lets go of the oldest. The same two again: nothing changes
  function tie(list, a, b) {
    if (a === b || list.some((t) => t.includes(a) && t.includes(b))) return list;
    const drop = [a, b].map((id) => ofs(list, id)).filter((x) => x.length >= HANDS).map((x) => x[0]);
    return [...list.filter((t) => !drop.includes(t)), [a, b]];
  }
  // whom it reaches from one friend: [{ id, from, step }], the nearest first
  function chain(list, start) {
    const out = [], seen = new Set([start]);
    for (let now = [start], step = 1; now.length; step++) {
      const next = [];
      now.forEach((from) => ofs(list, from).forEach((t) => { const id = other(t, from); if (!seen.has(id)) { seen.add(id); next.push(id); out.push({ id, from, step }); } }));
      now = next;
    }
    return out;
  }
  // the ring a friend is in, in order, or null
  function ring(list, id) {
    const out = [id];
    for (let last = null, at = id; ;) {
      const t = ofs(list, at).find((x) => x !== last);
      if (!t) return null;
      last = t; at = other(t, at);
      if (at === id) return out.length > 2 ? out : null;
      out.push(at);
    }
  }
  // how big the end of a chain is: 0 two friends, 1 from three, 2 from six, 3 from ten, 4 the eighteen of them; and how long each step takes: a long chain runs
  const tier = (n) => [3, 6, 10, 18].filter((x) => n >= x).length, pace = (steps) => Math.max(290, 640 - steps * 26);
  OWN.ribbons = { HANDS, tie, chain, ring, tier, pace };

  const T = {
    ring: L('Quina rotllana més bona!', '¡Qué buen corro!', 'What a lovely circle!'),
    all: L("Tots amics! L'ametler és ple de flors!", '¡Todos amigos! ¡El almendro está lleno de flores!', 'Everyone\'s friends! The almond tree is full of flowers!'),
  };

  // ---------- Where everybody is ----------
  // rows from the top: how far down the branch is (part of the height), its half length (part of the width), and who sits there [id, across %, swing: hangs from the branch above]
  const ROWS = {
    up: { tall: .16, wide: .163, rows: [[.212, .4, ['tomeu', 20], ['neus', 41], ['bel', 61], ['sira', 81]], [.395, .47, ['toni', 14], ['lin', 37], ['nil', 63], ['luka', 86]], [.58, .5, ['aina', 10], ['pol', 30], ['marc', 50], ['guiem', 70], ['samir', 90]], [.775, .24, ['biel', 12, 1], ['nur', 35], ['jan', 65], ['laia', 88, 1]]], low: [12.5, 98] },
    side: { tall: .24, wide: .113, rows: [[.275, .47, ['toni', 8], ['tomeu', 25], ['neus', 42], ['bel', 58], ['sira', 75], ['lin', 92]], [.51, .44, ['aina', 16], ['pol', 33], ['marc', 50], ['guiem', 67], ['samir', 84]], [.745, .3, ['biel', 8, 1], ['nil', 25], ['nur', 41], ['jan', 59], ['luka', 75], ['laia', 92, 1]]], low: [14, 98] },
  };
  const n1 = (v) => +v.toFixed(1);
  // everything in pixels of the stage: { side, kid: their width, rows: [{ y, half }], seats: { id: { x, y, swing } } }
  function plan(w, h) {
    const side = w > h * 1.15, R = ROWS[side ? 'side' : 'up'], kid = Math.max(57, Math.min(w * R.wide, h * R.tall, 132)), seats = {};
    const rows = R.rows.map(([y, half]) => ({ y: y * h, half: half * w })), cx = w / 2, bend = kid * .2;
    const at = (r, x) => { const q = Math.max(0, 1 - Math.abs(x - cx) / r.half); return r.y + bend * q * q; };
    R.rows.forEach((r, i) => r.slice(2).forEach(([id, x, swing]) => { const px = x / 100 * w; seats[id] = { x: px, y: swing ? rows[i].y + bend * .6 : at(rows[i], px), swing: swing ? rows[i].y + bend * .6 - at(rows[i - 1], px) : 0, row: i }; }));
    seats.martina = { x: R.low[0] / 100 * w, y: R.low[1] / 100 * h, low: true };
    return { side, w, h, kid, rows, seats, cx, bend };
  }

  // ---------- The drawings ----------
  const hill = (w, h, y, a, c) => `<path d="M0 ${n1(h * y)}Q${n1(w * .28)} ${n1(h * (y - a))} ${n1(w * .55)} ${n1(h * y)}T${w} ${n1(h * (y - a * .4))}V${h}H0Z" fill="${c}"/>`;
  const land = ({ w, h, side }) => { const y = side ? .66 : .74; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${hill(w, h, y, .12, '#b9e3ad')}${hill(w, h, y + .07, -.05, '#9fd68f')}${hill(w, h, .87, .03, '#8bcf74')}${hill(w, h, .945, -.012, '#7cc365')}${range(9).map((i) => `<g transform="translate(${n1(w * (.04 + i * .118))} ${n1(h * (.9 + (i * 7 % 4) * .022))})">${line('M-4 0Q-4-6-7-8M0 0V-10M4 0Q4-6 7-8', 2, '#5fae52')}${O(9, -5, 2.6, 2.6, ['#fff', '#ffd23f', '#ff9fc2'][i % 3])}</g>`).join('')}</svg>`; };
  // a branch goes out from the trunk to both sides, thinner and thinner
  const branch = ({ cx, bend, kid }, r) => { const f = (k) => { const x = cx + k * r.half, m = cx + k * r.half / 2, t = kid * .13; return `M${n1(cx)} ${n1(r.y + bend - t)}Q${n1(m)} ${n1(r.y - t * .75)} ${n1(x)} ${n1(r.y - 2)}Q${n1(x + k * 5)} ${n1(r.y + 1.5)} ${n1(x)} ${n1(r.y + 4)}Q${n1(m)} ${n1(r.y + t * .8)} ${n1(cx)} ${n1(r.y + bend + t * 1.5)}Z`; }; return P(f(1) + f(-1), '#a57850', 3.4); };
  function tree(p) {
    const { w, h, cx, kid, rows, seats } = p, up = Object.entries(seats).filter(([, s]) => !s.low), r = kid * .92, base = h * .955, top = rows[0].y, foot = kid * .62;
    const leaf = up.filter(([, s]) => !s.swing).map(([id, s], i) => [id, s.x, s.y - kid * .5, r * (1 + (i % 3) * .06)]), more = rows.flatMap((q, i) => [-1, 1].map((k) => ['', cx + k * q.half * .5, q.y - kid * .2, r]));
    const all = [...leaf, ...more, ['', cx, rows[0].y - kid * .55, r]], c = (x, y, q, f) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(q)}" fill="${f}"/>`;
    const trunk = `M${n1(cx - foot)} ${n1(base)}Q${n1(cx - kid * .26)} ${n1(h * .86)} ${n1(cx - kid * .24)} ${n1(h * .7)}L${n1(cx - kid * .1)} ${n1(top)}H${n1(cx + kid * .1)}L${n1(cx + kid * .24)} ${n1(h * .7)}Q${n1(cx + kid * .26)} ${n1(h * .86)} ${n1(cx + foot)} ${n1(base)}Q${n1(cx + foot * .45)} ${n1(base - 5)} ${n1(cx)} ${n1(base)}Q${n1(cx - foot * .45)} ${n1(base - 5)} ${n1(cx - foot)} ${n1(base)}Z`;
    return `<svg viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="${cx}" cy="${n1(base)}" rx="${n1(kid * 1.5)}" ry="7" fill="#2b255030"/>
      ${all.map(([, x, y, q]) => c(x, y, q + 4, INK)).join('')}${all.map(([, x, y, q]) => c(x, y, q, '#6cb862')).join('')}${all.map(([, x, y, q]) => c(x - q * .14, y - q * .2, q * .7, '#86ca74')).join('')}
      ${leaf.map(([id, x, y, q]) => `<g class="friends-pink" data-pink="${id}" style="transform-origin:${n1(x)}px ${n1(y)}px">${c(x, y, q * .97, '#f58fb4')}${c(x - q * .12, y - q * .18, q * .72, '#ffb7d0')}${range(6).map((i) => { const a = i * 1.047 + x, d = q * (.62 + (i % 2) * .2); return flower(n1(x + Math.cos(a) * d), n1(y + Math.sin(a) * d), n1(kid * .11), '#fff'); }).join('')}</g>`).join('')}
      ${P(trunk, '#a57850', 3.6)}${line(`M${n1(cx - kid * .08)} ${n1(h * .9)}Q${n1(cx - kid * .12)} ${n1(h * .7)} ${n1(cx - kid * .02)} ${n1(h * .5)}M${n1(cx + kid * .14)} ${n1(h * .88)}Q${n1(cx + kid * .12)} ${n1(h * .78)} ${n1(cx + kid * .1)} ${n1(h * .66)}`, 2.6, '#8a5f39')}
      ${rows.map((q) => branch(p, q)).join('')}${rows.flatMap((q, i) => [-1, 1].flatMap((k) => [.36, .68].map((t) => { const x = cx + k * q.half * t, y = q.y + p.bend * (1 - t) * (1 - t) + kid * .13; return `<g class="friends-bulb">${line(`M${n1(x)} ${n1(y - 4)}V${n1(y + 3)}`, 1.6)}<circle cx="${n1(x)}" cy="${n1(y + 7)}" r="4" fill="${['#ffd23f', '#ff8f70', '#7fd3ff'][(i + (k > 0)) % 3]}" stroke="${INK}" stroke-width="1.6"/></g>`; }))).join('')}</svg>`;
  }
  const heart = `<svg viewBox="0 0 40 38" aria-hidden="true">${P('M20 34C-4 19 5 2 20 11C35 2 44 19 20 34Z', '#ff8fb5', 3.4)}</svg>`;
  const can = `<svg viewBox="0 0 74 60" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${line('M50 24Q70 20 66 38Q63 50 52 48', 8)}${line('M50 24Q70 20 66 38Q63 50 52 48', 3, '#5fb8e8')}${P('M22 22L6 8L2 13L20 40Z', '#5fb8e8', 3.4)}${P('M18 20H54L58 57H16Z', '#5fb8e8', 3.4)}${line('M24 30H50', 3, '#bfe6ff')}</svg>`;
  const rope = (s, kid) => { const h = s.swing, w = kid, x0 = w * .1, x1 = w * .9; return `<svg class="friends-rope" viewBox="0 0 ${n1(w)} ${n1(h + 8)}" style="height:${n1(h + 8)}px" stroke-linejoin="round" aria-hidden="true">${line(`M${n1(x0)} 0V${n1(h)}M${n1(x1)} 0V${n1(h)}`, 5)}${line(`M${n1(x0)} 0V${n1(h)}M${n1(x1)} 0V${n1(h)}`, 2.2, '#f1d9a8')}${P(`M2 ${n1(h - 2)}H${n1(w - 2)}V${n1(h + 6)}H2Z`, '#ff6b5e', 3)}</svg>`; };
  const thing = (id) => { const held = FRIENDS[id].hold[2], t = THINGS[held ? held[1] : { bel: 'ropeIcon', neus: 'rainbow' }[id]]; return t ? `<svg viewBox="-2 -2 ${t[0] + 4} ${t[1] + 4}" stroke-linecap="round" stroke-linejoin="round">${t[2]}</svg>` : FRIENDS[id].sign; };

  const petal = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${flower(12, 12, 9, c)}</svg>`;
  // the face of the tree, for its dance: a puff of blossom with two eyes that shut when it laughs
  const face = `<svg viewBox="0 0 200 170" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${[4, 0].map((d) => [[100, 84, 74], [44, 96, 40], [156, 96, 40], [62, 48, 40], [138, 48, 40], [100, 122, 42]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + d}" fill="${d ? INK : '#ffb7d0'}"/>`).join('')).join('')}
    ${O(46, 100, 15, 10, '#ff8fb5')}${O(154, 100, 15, 10, '#ff8fb5')}<g class="friends-eyes">${[68, 132].map((x) => O(x, 72, 17, 21, '#fff', 4) + O(x + 2, 75, 9, 12, INK) + O(x + 5, 70, 4, 4, '#fff')).join('')}</g>${P('M66 104Q100 114 134 104Q130 144 100 144Q70 144 66 104Z', '#b3304f', 4)}${P('M82 134Q100 122 118 134Q110 142 100 142Q90 142 82 134Z', '#ff8fb5', 0)}</svg>`;
  const boot = `<svg viewBox="0 0 46 40" stroke-linejoin="round" aria-hidden="true">${P('M12 3H30V20Q44 21 43 36H12Z', '#ff6b5e', 4)}${P('M10 3H32V11H10Z', '#fff', 3.4)}</svg>`;

  const CSS = `
    .friends-w { position: absolute; inset: 0; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
    .friends-land, .friends-tree { position: absolute; inset: 0; }
    .friends-land > svg, .friends-tree > svg, .friends-tied, .friends-front, .friends-lit { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .friends-tied, .friends-front, .friends-lit { z-index: 2; pointer-events: none; overflow: visible; } .friends-front { z-index: 30; } .friends-lit { z-index: 31; }
    .friends-all { position: absolute; inset: 0; z-index: 1; } .friends-tree { transform-origin: 50% 94%; }
    .friends-pink { opacity: 0; transform: scale(.2); transition: transform .9s cubic-bezier(.3, 1.5, .6, 1), opacity .5s; } .friends-pink.on { opacity: 1; transform: none; }
    .friends-every circle[fill="#6cb862"] { fill: #f58fb4; } .friends-every circle[fill="#86ca74"] { fill: #ffb7d0; }
    .friends-seat { position: absolute; left: var(--x); top: var(--y); width: var(--kid); height: 0; margin-left: calc(var(--kid) / -2); z-index: var(--z); }
    .friends-seat > button { position: absolute; left: 0; bottom: 0; width: 100%; translate: 0 var(--drop); }
    .friends-seat.sits [data-a="legs"] { display: none; } .friends-seat.sits [data-a="sit"] { display: inline; }
    .friends-seat.sits .w-out [data-a="legs"] { display: inline; } .friends-seat.sits .w-out [data-a="sit"] { display: none; }
    .friends-seat.head { rotate: 180deg; }
    .friends-rope { position: absolute; left: 0; bottom: -8px; width: 100%; overflow: visible; }
    .friends-near > button { scale: 1.16; } .friends-up { z-index: 40; }
    .friends-has > button::after { content: ''; position: absolute; left: 50%; bottom: 20%; width: 96%; aspect-ratio: 1; translate: -50% 0; z-index: -1; border-radius: 50%; background: radial-gradient(circle, #fff9 0 40%, #fff0 70%); }
    .friends-heart { position: absolute; padding: 6px; background: none; border: 0; translate: -50% -50%; z-index: 1; width: 52px; height: 52px; line-height: 0; } .friends-heart svg { width: 100%; }
    .friends-can { position: absolute; left: 92%; top: 97%; translate: -50% -100%; width: 48px; padding: 0; background: none; border: 0; z-index: 4; line-height: 0; transform-origin: 20% 90%; } .friends-can svg { width: 100%; }
    .friends-show { position: absolute; inset: 0; z-index: 60; overflow: hidden; pointer-events: none; }
    .friends-thing, .friends-petal { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); font-size: calc(var(--s) * .8); line-height: var(--s); text-align: center; }
    .friends-thing svg, .friends-petal svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .friends-thing::before { content: ''; position: absolute; inset: -26%; z-index: -1; border-radius: 50%; background: radial-gradient(circle, #fffffff0 0 26%, #fff3a8b0 44%, #ffe14d00 68%); }
    .friends-big::before { inset: 0; background: radial-gradient(circle, #fffc 0 20%, #fff3a866 46%, #ffe14d00 70%); }
    .friends-wheel { position: absolute; left: 50%; top: 44%; width: 0; height: 0; }
    .friends-rays { position: absolute; left: 50%; top: 44%; width: 1200px; height: 1200px; margin: -600px 0 0 -600px; z-index: 1; pointer-events: none; border-radius: 50%; background: repeating-conic-gradient(#fff3a8 0 10deg, #ffd23f00 14deg 26deg, #fff3a8 30deg); }
    .friends-face { position: absolute; z-index: 2; translate: -50% -50%; pointer-events: none; } .friends-face svg { display: block; width: 100%; overflow: visible; } .friends-eyes { transform-origin: 100px 74px; }
    .friends-boot { position: absolute; z-index: 1; width: calc(var(--kid) * .62); pointer-events: none; }
    .friends-dance { pointer-events: none; } .friends-dance :is(.friends-rope, .friends-heart, .friends-tied, .friends-front) { opacity: 0; } .friends-dance .friends-seat { z-index: 20; }
    .friends-hand { position: absolute; left: 0; top: 0; z-index: 70; font-size: 40px; line-height: 1; pointer-events: none; }
    .friends-light { opacity: 0; } [data-night="yes"] .friends-light { opacity: 1; }
    [data-night="yes"] .friends-land, [data-night="yes"] .friends-tree { filter: brightness(.74) saturate(.92); }
    [data-night="yes"] .friends-bulb circle { filter: brightness(1.7) drop-shadow(0 0 5px #ffe27a) drop-shadow(0 0 10px #ffcf4d); }`;

  function mount(stage, api) {
    stage.innerHTML = `<style>${CSS}</style><div class="friends-w"><div class="friends-land"></div><div class="friends-all"><div class="friends-tree"></div><button class="friends-heart" data-toy="glow" aria-label="💗">${heart}</button><svg class="friends-tied" stroke-linecap="round" aria-hidden="true"></svg><svg class="friends-front" stroke-linecap="round" aria-hidden="true"></svg><svg class="friends-lit" stroke-linecap="round" aria-hidden="true"></svg></div><div class="friends-show"></div><button class="friends-can" data-toy="splash" aria-label="💧">${can}</button></div>`;
    const $ = (q) => stage.querySelector(q), field = $('.friends-w'), all = $('.friends-all'), tied = $('.friends-tied'), front = $('.friends-front'), lit = $('.friends-lit'), show = $('.friends-show'), els = {}, boxes = {};
    let at = null, dead = false, held = null, tail = null, ghost = null, era = 0;
    const known = (list) => (Array.isArray(list) ? list.filter((t) => Array.isArray(t) && t.length === 2 && t.every((id) => FRIENDS[id])) : []);
    let ties = known(api.get('ties', []));
    const here = (id) => !!api.levels[id], friends = () => Object.keys(FRIENDS).filter(here);

    Object.keys(FRIENDS).forEach((id) => {
      const box = document.createElement('div'), el = api.prize(id);
      box.className = 'friends-seat'; box.dataset.seat = id; box.append(el); all.append(box);
      boxes[id] = box; els[id] = el;
    });
    // ---------- Laid out in the size of the stage, again when it changes ----------
    function layout() {
      const w = field.clientWidth, h = field.clientHeight;
      if (!w || !h || (at && at.w === w && at.h === h)) return;
      if (at) hush();
      at = plan(w, h);
      [tied, front, lit].forEach((n) => n.setAttribute('viewBox', `0 0 ${w} ${h}`));
      field.style.setProperty('--kid', at.kid + 'px');
      $('.friends-land').innerHTML = land(at); $('.friends-tree').innerHTML = tree(at);
      const hb = $('.friends-heart'); hb.style.left = '50%'; hb.style.top = n1(h * (at.side ? .8 : .7)) + 'px';
      Object.entries(at.seats).forEach(([id, s]) => {
        const box = boxes[id], tall = els[id].querySelector('svg')?.viewBox?.baseVal;
        box.style.cssText = `--x:${n1(s.x)}px;--y:${n1(s.y)}px;--z:${s.low ? 6 : 3 + s.row};--drop:${s.low ? 0 : n1(at.kid * 23 / 136)}px`;
        box.classList.toggle('sits', !s.low); box.dataset.tall = tall ? n1(tall.height / tall.width) : 1.25;
        box.querySelector('.friends-rope')?.remove();
        if (s.swing) { box.insertAdjacentHTML('afterbegin', rope(s, at.kid)); box.style.transformOrigin = `50% ${n1(-s.swing)}px`; }
      });
      pinks(); draw();
    }
    const pinks = () => field.querySelectorAll('[data-pink]').forEach((n) => n.classList.toggle('on', here(n.dataset.pink))) || $('.friends-tree').classList.toggle('friends-every', friends().length > 16);

    // ---------- The ribbons ----------
    const hand = (id) => { const s = at.seats[id]; return [s.x, s.y - at.kid * (s.low ? .42 : .22)]; };
    const beside = (a, b) => !at.seats[a].low && at.seats[a].row === at.seats[b].row;   // on the same branch: the ribbon hangs in front of them
    const sag = ([ax, ay], [bx, by], low = 0) => [(ax + bx) / 2, Math.max(ay, by) * .5 + (ay + by) / 4 + 10 + low + Math.hypot(ax - bx, ay - by) * .14];
    const on = (a, m, b, t) => [0, 1].map((i) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * m[i] + t * t * b[i]);
    const thick = () => Math.max(7, at.kid * .13), swag = (a, b, low) => `M${a.map(n1)}Q${sag(a, b, low).map(n1)} ${b.map(n1)}`;
    const LOW = () => at.kid * .3;
    // a ribbon of two colours with its own outline, a light line around it, and a knot in each hand
    function band(a, b, ca, cb, low = 0) {
      const m = sag(a, b, low), d = swag(a, b, low), k = thick(), n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 26)), knob = ([x, y], c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(k * .85)}" fill="${c}" stroke="${INK}" stroke-width="2.8"/>`;
      return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${n1(k + 9)}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${n1(k + 5)}"/><path d="${d}" fill="none" stroke="${ca}" stroke-width="${n1(k)}"/><path d="${d}" fill="none" stroke="${cb}" stroke-width="${n1(k)}" stroke-dasharray="10 12" stroke-linecap="butt"/>${knob(a, ca)}${knob(b, cb)}<g class="friends-light">${range(n).map((i) => { const [x, y] = on(a, m, b, (i + .5) / n); return `<circle cx="${n1(x)}" cy="${n1(y)}" r="8" fill="#ffe27a55"/><circle cx="${n1(x)}" cy="${n1(y)}" r="3.4" fill="#fff3b0" stroke="#e0a21c" stroke-width="1.2"/>`; }).join('')}</g>`;
    }
    const color = (id) => KIDS[id].top;
    const loose = () => (held && tail ? [held, tail] : ghost);                           // the one in her hand, or in the hand of the finger that shows how
    function draw() {
      if (!at) return;
      const list = ties.filter((t) => t.every(here)), one = ([a, b]) => `<g data-tie="${a}-${b}">${band(hand(a), hand(b), color(a), color(b), beside(a, b) ? LOW() : 0)}</g>`, free = loose();
      tied.innerHTML = list.filter((t) => !beside(...t)).map(one).join('');
      front.innerHTML = list.filter((t) => beside(...t)).map(one).join('') + (free ? `<g>${band(hand(free[0]), free[1], color(free[0]), '#fff')}<circle cx="${n1(free[1][0])}" cy="${n1(free[1][1])}" r="9" fill="#ffe14d" stroke="${INK}" stroke-width="3"/></g>` : '');
    }
    const near = (id) => Object.entries(boxes).forEach(([k, b]) => { b.classList.toggle('friends-near', k === id); b.classList.toggle('friends-has', k === held); });
    // one end of a ribbon in the hand of a friend, waiting for another friend; after a while it is put away
    let waiting = 0;
    function hold(id) {
      const x = hand(id), k = x[0] > at.w / 2 ? -1 : 1;
      held = id; tail = [x[0] + k * at.kid * .62, x[1] + at.kid * .42]; near(null); draw();
      const mine = ++waiting;
      api.after(6000, () => { if (mine === waiting && held === id && !drag) drop(); });
    }
    function drop() { held = null; tail = null; waiting++; near(null); draw(); }

    function knot(a, b, tapped) {
      const was = ties;
      ties = tie(ties, a, b);
      api.set('ties', ties);
      drop(); hush();
      [4, 6, 8].forEach((n, i) => W.note(W.SCALE[n % W.SCALE.length], i * .07, .18, 'triangle', .12));
      const g = all.querySelector(`[data-tie="${a}-${b}"]`);
      if (ties !== was && g && !api.calm) g.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(6px)', offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
      W.bits(els[b], ['💛'], 3, { up: true });
      const r = ring(ties, a), mine = era;
      if (r && ties !== was) { api.after(450, () => { if (mine === era) party(r); }); return; }
      if (ties !== was && tier(chain(ties.filter((t) => t.every(here)), a).length + 1)) { api.after(500, () => { if (mine === era) send(a); }); return; }   // three or more: it shows at once what it does
      if (!tapped) api.poke(els[b]);
      api.after(tapped ? 120 : 260, () => api.poke(els[a]));
    }

    // ---------- What the whole screen does ----------
    const mid = () => [at.w / 2, at.h * .44], move = ([x, y], k = 1, r = 0) => `translate(${n1(x)}px, ${n1(y)}px) scale(${k}) rotate(${r}deg)`;
    let stop = null;                                                                     // puts the dance away
    function hush() { era++; show.querySelectorAll(':scope > :not(.friends-hand)').forEach((n) => n.remove()); all.querySelectorAll('.friends-rays').forEach((n) => n.remove()); lit.innerHTML = ''; if (stop) stop(); }
    // something that comes, acts and goes; with "reduce motion" it only appears, still, and goes
    function put(cls, html, size, home = show) { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; if (size) n.style.setProperty('--s', n1(size) + 'px'); home.append(n); return n; }
    function act(n, frames, ms, o, still) {
      if (api.calm) { n.style.transform = still || ''; n.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: ms, fill: 'both' }).onfinish = () => n.remove(); return n; }
      n.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'both', ...o }).onfinish = () => n.remove();
      return n;
    }
    // a friend jumps off the branch, big and in front of everybody, or swings right up
    function leap(id, up = 1) {
      const b = boxes[id], s = at.seats[id], k = Math.min(at.kid * up, Math.max(0, s.y - at.kid * 1.62) / .62);   // the top branch jumps lower: no head leaves the scene
      if (api.calm) return;
      b.classList.add('friends-up');
      const how = s.swing ? [0, 38, -34, 22, -12, 0].map((d) => ({ transform: `rotate(${d}deg)` }))
        : [['none'], [`translateY(${n1(k * .06)}px) scale(1.14, .84)`], [`translateY(${n1(-k * .62)}px) scale(1.34) rotate(-9deg)`], [`translateY(${n1(-k * .56)}px) scale(1.34) rotate(9deg)`], ['scale(1.18, .84)'], ['none']].map(([transform]) => ({ transform }));
      b.animate(how, { duration: s.swing ? 1300 : 820, easing: 'ease-in-out' }).onfinish = () => b.classList.remove('friends-up');
    }
    const wave = (list, gap = 45, up) => { const mine = era; list.forEach((id, i) => api.after(i * gap, () => { if (mine === era) leap(id, up); })); };
    // blossom that falls all over the screen
    function shower(n, over) {
      for (let i = 0; i < (api.calm ? Math.min(n, 14) : n); i++) {
        const x = (i + Math.random()) / n * at.w * 7 % at.w, ms = 1700 + Math.random() * 1100, y = Math.random() * at.h, p = put('friends-petal', petal(['#ffb9d3', '#ff8fb5', '#fff', '#ffd23f'][i % 4]), 24 + (i * 7 % 5) * 7);
        act(p, [{ transform: move([x, -40]) }, { transform: move([x + 40, at.h * .5], 1, 160) }, { transform: move([x - 10, at.h + 40], 1, 330) }], ms, { easing: 'linear', delay: Math.random() * over }, move([x, y]));
      }
    }
    const rays = (ms) => act(put('friends-rays', '', 0, all), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: .85, transform: 'scale(1) rotate(24deg)', offset: .16 }, { opacity: .85, transform: 'scale(1) rotate(90deg)', offset: .82 }, { opacity: 0, transform: 'scale(1.2) rotate(110deg)' }], ms, { easing: 'linear' });
    const sway = (times) => { if (!api.calm) $('.friends-tree').animate(range(times * 2 + 1).map((i) => ({ transform: i === 0 || i === times * 2 ? 'none' : i % 2 ? `rotate(${i % 4 === 1 ? 3 : -3}deg) scale(1.02, .97)` : 'scale(.98, 1.04)' })), { duration: times * 520, easing: 'ease-in-out' }); };
    const cheer = (n) => [0, 2, 4, 7, 4, 7].slice(0, 2 + n).forEach((k, i) => W.note(W.SCALE[k], i * .12, .34, 'triangle', .15));
    // copies of something fly out over the edges
    function scatter(what, n, [x, y], size) {
      const far = Math.hypot(at.w, at.h) * .62;
      if (!api.calm) what.slice(0, n).concat(range(Math.max(0, n - what.length)).map((i) => what[i % what.length])).forEach((w, i) => { const a = i / n * 6.283 - 1.57; act(put('friends-thing', w, size), [{ transform: move([x, y], .5), opacity: 1 }, { transform: move([x + Math.cos(a) * far * .5, y + Math.sin(a) * far * .5], 1.1, 180), opacity: 1 }, { transform: move([x + Math.cos(a) * far, y + Math.sin(a) * far], .9, 330), opacity: 0 }], 1000, { easing: 'ease-out' }); });
    }

    // From hand to hand: what they brought leaps to the next friend, as big as a head, and the ribbon lights up behind it
    function light(from, to, ms) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), d = swag(hand(from), hand(to), beside(from, to) ? LOW() : 0), k = thick();
      g.innerHTML = [[INK, k + 9], ['#ffd21f', k + 4], ['#fffbe0', k * .45]].map(([c, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" pathLength="1" stroke-dasharray="1 1"/>`).join('');
      lit.append(g);
      if (!api.calm) g.querySelectorAll('path').forEach((p) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'backwards' }));
    }
    function fly(from, to, what, ms, size) {
      const up = ([x, y]) => [x, y - at.kid * .5], a = up(hand(from)), b = up(hand(to)), m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - at.kid * .7];
      act(put('friends-thing', what, size), range(9).map((i) => ({ transform: move(on(a, m, b, i / 8), [.6, 1.05, 1.2, 1.25, 1.25, 1.25, 1.2, 1.1, .8][i], i % 8 ? (i % 2 ? -12 : 12) : 0) })), ms, {}, move(b));
    }
    const dim = (t) => { const mine = era; api.after(t, () => { if (mine !== era) return; [...lit.children].forEach((g) => { g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = () => g.remove(); }); }); };   // the ribbons go back to their colours
    function send(id) {
      hush();
      const mine = era, what = thing(id), list = chain(ties.filter((t) => t.every(here)), id), steps = list.length ? list[list.length - 1].step : 0, ms = pace(steps), then = (t, fn) => api.after(t, () => { if (mine === era) fn(); });
      leap(id);
      if (!steps) return;
      list.forEach(({ id: to, from, step }) => {
        then(180 + (step - 1) * ms, () => { light(from, to, ms * .9); fly(from, to, what, ms, at.kid * Math.min(1.5, 1 + step * .04)); });
        then(180 + step * ms - 70, () => { W.note(262 * 2 ** ([0, 2, 4, 7, 9][step % 5] / 12 + Math.floor(step / 5)), 0, .24, 'triangle', .15); api.poke(els[to]); leap(to); });
      });
      then(180 + steps * ms + 260, () => { const group = [id, ...list.map((x) => x.id)], r = ring(ties, id); if (r) party(r); else grand(group, group[group.length - 1], what); });
    }
    // The end of a chain. Two: hearts. From three on, what went along it grows in the middle of the screen, the bigger the longer the chain, and bursts
    function grand(group, last, what) {
      const t = tier(group.length), mine = era;
      if (t > 3) { dance(group); return; }
      if (!t) { W.bits(els[last], ['💛', '💛', '✨'], 7, { up: true }); dim(900); return; }
      const ms = [0, 1900, 2500, 3200][t], size = Math.min(at.w * .8, at.h * .6) * [0, .55, .78, 1][t], a = hand(last), c = mid();
      dim(ms + 500); cheer(t); shower([0, 16, 34, 60][t], ms * .5);
      if (t > 1) { rays(ms + 500); sway(t * 2); }
      wave(group); if (t > 1) api.after(1000, () => { if (mine === era) wave(t > 2 ? friends() : group, 35); });
      if (t > 2) api.after(1900, () => { if (mine === era) wave(friends(), 25, 1.2); });
      act(put('friends-thing friends-big', what, size), [{ transform: move(a, .2) }, { transform: move(c, 1.12, -10), offset: .22 }, { transform: move(c, 1, 8), offset: .4 }, { transform: move(c, 1.06, -8), offset: .6 }, { transform: move(c, .92, 6), offset: .82 }, { transform: move(c, 1.25, 0), opacity: 1, offset: .93 }, { transform: move(c, 1.4), opacity: 0 }], ms, {}, move(c));
      api.after(ms * .92, () => { if (mine === era) { scatter([what], 4 + t * 4, c, at.kid * .9); W.note(180, 0, .4, 'sine', .2, 720); friends().forEach((id) => W.bits(els[id], ['🌸'], 1, { up: true })); } });
    }
    // A closed ring: what each one brought flies to the middle, and together they make a wheel that turns around a big heart, in front of everybody
    function party(r) {
      if (r.length >= Object.keys(FRIENDS).length) { dance(r); return; }
      hush();
      const mine = era, n = r.length, c = mid(), R = Math.min(at.w * .36, at.h * .33), size = Math.min(R * 1.0, 6.283 * R / n * 1.02, at.w * .3), gap = Math.min(170, 1300 / n), t1 = n * gap + 420, ms = 2900, then = (t, fn) => api.after(t, () => { if (mine === era) fn(); });
      dim(t1 + ms + 400); api.say(T.ring); rays(t1 + ms + 200); shower(26, t1);
      const wheel = put('friends-wheel', ''), beat = put('friends-thing friends-big', heart, R * .95), spots = r.map((_, i) => { const a = i / n * 6.283 - 1.57; return [Math.cos(a) * R, Math.sin(a) * R]; });
      act(beat, [{ transform: move(c, 0) }, ...range(8).map((i) => ({ transform: move(c, i % 2 ? 1.22 : .95), opacity: 1 })), { transform: move(c, 2.6), opacity: 0 }], t1 + ms, {}, move(c));
      r.forEach((id, i) => then(i * gap, () => {
        const h = hand(id), q = spots[i], from = [h[0] - c[0], h[1] - c[1]], th = put('friends-thing', thing(id), size, wheel);
        light(id, r[(i + 1) % n], 380); leap(id); W.note(W.SCALE[i % 8], 0, .2, 'triangle', .14);
        if (api.calm) th.style.transform = move(q); else th.animate([{ transform: move(from, .3) }, { transform: move([(from[0] + q[0]) / 2, Math.min(from[1], q[1]) - 40], 1.3, 180) }, { transform: move(q, 1, 360) }], { duration: 520, easing: 'ease-out', fill: 'both' });
      }));
      then(t1, () => {
        cheer(4); shower(44, 1500); sway(5); wave(r, 30); act(wheel, [{ transform: 'none' }, { transform: 'rotate(200deg) scale(1.12)', offset: .45 }, { transform: 'rotate(400deg)', offset: .84, opacity: 1 }, { transform: 'rotate(470deg) scale(2.6)', opacity: 0 }], ms);
        then(900, () => wave(friends(), 30)); then(1900, () => wave(friends(), 20, 1.2)); then(ms * .86, () => { scatter(r.map(thing), Math.max(10, n), c, at.kid); blossom(); });
      });
    }
    // The eighteen in one chain, which happens nowhere else: the tree opens its eyes, puts its boots on and dances, and they fly around it on their ribbon
    function dance(order) {
      hush();
      const mine = era, { w, h, kid, seats } = at, n = order.length, [IN, OUT, END] = [800, 5000, 5800], [cx, cy] = [w / 2, h * .47], rx = w / 2 - kid * .5, ry = h / 2 - kid * .72;
      api.say(T.all); shower(46, 4400); rays(END); [0, 2, 4, 2, 5, 4, 2, 4, 7, 5, 4, 2, 4, 5, 6, 7].forEach((k, i) => W.note(W.SCALE[k], .3 + i * .3, .26, 'triangle', .11));
      // places on the oval, all at the same distance: { u: 0…1 } → [x, y]
      const pts = range(181).map((i) => [cx + rx * Math.cos(i / 180 * 6.2832 - 1.57), cy + ry * Math.sin(i / 180 * 6.2832 - 1.57)]), sum = [0]; pts.slice(1).forEach((p, i) => sum.push(sum[i] + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])));
      const oval = (u) => { const q = ((u % 1) + 1) % 1 * sum[180]; let i = 1; while (i < 180 && sum[i] < q) i++; const k = (q - sum[i - 1]) / (sum[i] - sum[i - 1] || 1); return [0, 1].map((j) => pts[i - 1][j] + (pts[i][j] - pts[i - 1][j]) * k); };
      // each one flies to the place that is nearest: the turn and the direction with the shortest way for all of them
      const [from, dir] = range(72).map((i) => [(i >> 1) / 36, i % 2 ? 1 : -1]).map((p) => [p, order.reduce((m, id, i) => { const [x, y] = oval(p[0] + p[1] * i / n); return m + Math.hypot(x - seats[id].x, y - seats[id].y) ** 2; }, 0)]).sort((p, q) => p[1] - q[1])[0][0];
      const beats = range(17).map((i) => ({ transform: i % 16 ? (i % 2 ? `translateY(${n1(-kid * .28)}px) rotate(${i % 4 === 1 ? 7 : -7}deg) scale(.97, 1.05)` : 'translateY(0) scale(1.07, .9)') : 'none' })), how = { duration: END - 500, delay: 250, easing: 'ease-in-out', fill: 'backwards' };
      const eyes = put('friends-face', face, 0, all), size = Math.min(w * .6, h * .52); eyes.style.cssText = `left:${cx}px;top:${n1(cy - h * .05)}px;width:${n1(size)}px`;
      const boots = [-1, 1].map((q) => { const b = put('friends-boot', boot, 0, all); b.style.cssText = `left:${n1(cx + q * kid * .42 - kid * .31)}px;top:${n1(h * .925)}px;scale:${q} 1`; return b; });
      act(eyes, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .1 }, ...range(14).map((i) => ({ transform: i % 2 ? `translateY(${n1(-kid * .3)}px) rotate(${i % 4 === 1 ? 8 : -8}deg)` : 'scale(1.06, .93)' })), { transform: 'scale(1)', offset: .93 }, { transform: 'scale(0)' }], END, {});
      boots.forEach((b, i) => act(b, [{ transform: 'translateY(16px) scale(0)' }, ...range(16).map((j) => ({ transform: `translateY(${(j + i) % 2 ? n1(-kid * .34) : 0}px) rotate(${(j + i) % 2 ? -16 : 0}deg)` })), { transform: 'scale(0)' }], END, {}));
      all.classList.add('friends-dance');
      const runs = [];
      if (!api.calm) { runs.push($('.friends-tree').animate(beats, how)); eyes.querySelector('.friends-eyes').animate([{ transform: 'none' }, { transform: 'none', offset: .42 }, { transform: 'scaleY(.12)', offset: .5 }, { transform: 'none', offset: .58 }, { transform: 'none' }], { duration: 1300, iterations: 5 }); }
      stop = () => { stop = null; all.classList.remove('friends-dance'); runs.forEach((a) => a.cancel()); eyes.remove(); boots.forEach((b) => b.remove()); order.forEach((id) => { boxes[id].style.transform = ''; }); lit.innerHTML = ''; };
      lit.innerHTML = [['#fff', 9], [INK, 5], ['#ff5d8f', 0]].map(([c, k]) => `<path fill="none" stroke="${c}" stroke-width="${n1(thick() + k)}" stroke-linejoin="round"/>`).join('') + `<path fill="none" stroke="#ffd23f" stroke-width="${n1(thick())}" stroke-dasharray="14 14" stroke-linecap="butt"/>`;
      const lines = [...lit.children], t0 = performance.now(), ease = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
      const step = () => {
        if (mine !== era || dead) return;
        const t = performance.now() - t0, k = api.calm ? 1 : ease(t / IN) - ease((t - OUT) / (END - OUT)), u = api.calm ? 0 : ease(t / END), hands = [];
        order.forEach((id, i) => {
          const s = seats[id], [x, y] = oval(from + dir * i / n + u), b = Math.sin(t / 150 + i * 1.6) * kid * .07 * k, dx = (x - s.x) * k, dy = (y + kid * .5 - s.y + b) * k;
          boxes[id].style.transform = `translate(${n1(dx)}px, ${n1(dy)}px) rotate(${n1(Math.sin(t / 260 + i) * 9 * k)}deg) scale(${(1 + Math.sin(k * 3.14) * .25).toFixed(3)})`;
          hands.push([s.x + dx, s.y + dy - kid * .24]);
        });
        const d = hands.map((p, i) => { const q = hands[i - 1]; return i ? `Q${n1((p[0] + q[0]) / 2)} ${n1((p[1] + q[1]) / 2 + kid * .3)} ${p.map(n1).join(' ')}` : `M${p.map(n1).join(' ')}`; }).join('');
        lines.forEach((l) => l.setAttribute('d', d));
        if (t < END) requestAnimationFrame(step); else { stop(); blossom(); }
      };
      step();
    }
    function blossom() {
      W.make('glow', $('.friends-heart'));
      friends().forEach((id, i) => api.after(i * 60, () => W.bits(els[id], ['🌸', '🌸', '💮'], 3, { up: true })));
      if (!api.calm) field.querySelectorAll('.friends-pink.on').forEach((n, i) => n.animate([{ transform: 'none' }, { transform: 'scale(1.18) rotate(5deg)' }, { transform: 'none' }], { duration: 900, delay: i * 40, easing: 'ease-in-out' }));
    }
    // ---------- Her finger ----------
    let drag = null;
    const spot = (e) => { const r = field.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const whose = (e) => { const el = e.target.closest('.friends-seat .w-prize'); return el && here(el.dataset.prize) && !el.classList.contains('w-away') ? el.dataset.prize : null; };
    const closest = ([x, y], but) => friends().filter((id) => id !== but).map((id) => { const s = at.seats[id]; return [id, Math.hypot(s.x - x, s.y - at.kid * .5 - y)]; }).sort((a, b) => a[1] - b[1]).find(([, d]) => d < at.kid * .75)?.[0] || null;
    field.addEventListener('pointerdown', (e) => { const id = whose(e); unshow(); if (id && !drag) drag = { id, from: spot(e), n: e.pointerId, far: false }; });
    field.addEventListener('pointermove', (e) => {
      if (!drag || drag.n !== e.pointerId) return;
      const p = spot(e);
      if (!drag.far) {
        if (Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) < 14) return;
        drag.far = true; els[drag.id].dataset.moved = '1'; held = drag.id; waiting++; hush(); W.note(520, 0, .14, 'sine', .1, 780);
      }
      tail = p; near(closest(p, drag.id)); draw();
    });
    const up = (e) => {
      if (!drag || drag.n !== e.pointerId) return;
      const { id, far } = drag; drag = null;
      if (!far) return;
      setTimeout(() => { delete els[id].dataset.moved; }, 60);
      const to = e.type === 'pointerup' ? closest(spot(e), id) : null;
      if (to) knot(id, to); else drop();
    };
    ['pointerup', 'pointercancel'].forEach((n) => field.addEventListener(n, up));
    field.addEventListener('click', (e) => {
      const seat = e.target.closest('.friends-seat'), id = whose(e);
      if (!seat || !id || els[id].dataset.moved) return;
      const full = ofs(ties.filter((t) => t.every(here)), id).length >= HANDS;         // both hands taken: a tap never undoes a ribbon, only drawing one does
      if (held && held !== id && !full) { api.used(e); knot(held, id, true); return; }
      if (held) { const same = held === id; drop(); if (same) return; }
      if (friends().length > 1 && !full) hold(id);
      send(id);
    });
    $('.friends-heart').addEventListener('click', () => { hush(); [0, 2, 4, 6].forEach((n, i) => W.note(W.SCALE[n], i * .09, .3, 'sine', .12)); blossom(); });
    $('.friends-can').addEventListener('click', (e) => {
      const b = e.currentTarget;
      W.note(700, 0, .5, 'sine', .08, 320); W.bits(b, ['💧'], 6, { up: false });
      if (!api.calm) b.animate([{ transform: 'none' }, { transform: 'rotate(-32deg)', offset: .3 }, { transform: 'rotate(-32deg)', offset: .7 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
      api.after(600, () => W.bits($('.friends-heart'), ['🌼', '🌷', '🌸'], 4, { up: true }));
    });

    // While there is no ribbon, once in each visit: a finger presses a friend, draws the ribbon to another one, lets go, and the two of them jump
    let shown = false, finger = null;
    function unshow() { if (finger) { finger.remove(); finger = null; ghost = null; near(null); draw(); } }
    function teach() {
      const two = friends();
      if (shown || dead || two.length < 2 || ties.length || !at || held) return;
      const far = (p) => Math.hypot(at.seats[p[0]].x - at.seats[p[1]].x, at.seats[p[0]].y - at.seats[p[1]].y);
      const [a, b] = two.flatMap((p, i) => two.slice(i + 1).map((q) => [p, q])).map((p) => [p, Math.abs(far(p) - at.kid * 2.4)]).sort((p, q) => p[1] - q[1])[0][0];
      shown = true;
      const me = document.createElement('div'); finger = me; me.className = 'friends-hand'; me.textContent = '👆'; show.append(me);
      const t0 = performance.now(), MS = api.calm ? 3200 : 3600, ease = (k) => k * k * (3 - 2 * k), part = (t, x, y) => Math.max(0, Math.min(1, (t - x) / (y - x)));
      const step = () => {
        if (finger !== me || dead) return;
        const t = (performance.now() - t0) / MS, A = hand(a), B = hand(b), k = api.calm ? (t > .3 ? 1 : 0) : ease(part(t, .28, .68)), p = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], press = part(t, .14, .22) - part(t, .74, .8);
        me.style.transform = `translate(${n1(p[0] - 17)}px, ${n1(p[1] - 2 + (1 - press) * 14)}px) scale(${n1(1.25 - press * .25)})`; me.style.opacity = Math.min(1, part(t, 0, .1), 1 - part(t, .9, 1));
        ghost = t > .2 && t < .93 ? [a, p] : null; near(k > .85 && t < .93 ? b : null); draw();
        if (t > .78 && !me.done) { me.done = true; W.note(784, 0, .2, 'triangle', .12); leap(a); leap(b); }
        if (t < 1) requestAnimationFrame(step); else unshow();
      };
      step();
    }
    api.after(1800, teach);

    layout();
    const ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(field);
    return {
      arrive(id) { api.paint(els[id]); pinks(); draw(); api.after(3500, teach); return els[id]; },
      destroy() { dead = true; hush(); if (ro) ro.disconnect(); },
    };
  }
  W.mount('friends', mount);
})();
