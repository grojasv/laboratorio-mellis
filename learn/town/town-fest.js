// "El meu poble": the party that ends the first mission. Her own square at night: she runs her finger along the streets and the windows
// light up house by house, the bulbs between the plane trees with them; then everybody she has helped dances round the fountain.
(function () {
  const TK = window.TK, M = window.Mellis, A = window.TOWN_ART, { r, c, p, NO, thin, INK } = A;
  const L = (ca, es, en) => ({ ca, es, en });
  const { $, on, wait, sfx } = TK;
  const X = {
    lights: L('Ja és fosc! Passa el dit per les cases i encén els llums.', '¡Ya es de noche! Pasa el dedo por las casas y enciende las luces.', 'It\'s dark! Run your finger over the houses and turn on the lights.'),
    fest: L('Quin dia! Tothom ha trobat ajuda, i ara feim festa.', '¡Qué día! Todo el mundo ha encontrado ayuda, y ahora hacemos fiesta.', 'What a day! Everybody found help, and now we\'re having a party.'),
  };
  const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568, 1760, 1976];
  const BULB = ['#ffd23f', '#ff6fb5', '#5dffb0', '#8ecaff', '#ff9f1c'];
  // two musicians of the village: the bagpipes, and the whistle with its drum
  const player = (o, more) => A.svg(44, 66, `<g transform="translate(2 8)">${A.body({ ...o, hat: 'straw' }) + more}</g>`, 'who');
  const PIPES = player(A.LOOK.man, p('M10 30c-6 0-7 12 2 14s14-3 13-9-8-6-15-5z', '#a8513a') + p('M22 31l1-10M14 44l-3 12M10 31L2 14', 'none', 'stroke="#6b4226" stroke-width="3"') + c(2, 13, 2.200, '#f6ecd6', thin));
  const DRUM = player(A.LOOK.woman, r(4, 34, 14, 14, '#e5383b', 2) + p('M4 37h14M4 45h14', 'none', 'stroke="#fff3dc" stroke-width="2"') + p('M22 26l3 12', 'none', 'stroke="#6b4226" stroke-width="3"') + '<g class="stick">' + p('M31 40L14 35', 'none', 'stroke-width="2.200"') + '</g>');

  // the string of bulbs hangs from tree to tree (over the dark, so that it shines)
  function garland(map) {
    const s = .86, at = (dx, dy, up) => ({ x: dx + 40, y: dy * s - up + 130 }), P = [at(-46, 30, 66), at(-14, 8, 60), at(74, -48, 60), at(112, -26, 58), at(152, 40, 74)], strings = [[P[0], P[1], 4], [P[1], P[2], 7], [P[2], P[3], 7], [P[3], P[4], 6]];
    let wire = '', bulbs = '', n = 0;
    strings.forEach(([a, b, sag]) => { const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag * 2 }, k = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 11); wire += p(`M${a.x} ${a.y}Q${m.x} ${m.y} ${b.x} ${b.y}`, 'none', 'stroke-width="1.200"'); for (let i = 1; i < k; i++) { const t = i / k, u = 1 - t; bulbs += `<circle class="gb" style="--b:${BULB[n++ % 5]}" cx="${(u * u * a.x + 2 * u * t * m.x + t * t * b.x).toFixed(1)}" cy="${(u * u * a.y + 2 * u * t * m.y + t * t * b.y + 2.500).toFixed(1)}" r="4"/>`; } });
    const q = map.spot('square'), el = document.createElement('div'); el.className = 'ob garl'; el.style.setProperty('--x', q.x.toFixed(1)); el.style.setProperty('--y', q.y.toFixed(1));
    el.innerHTML = `<svg viewBox="0 0 190 170" aria-hidden="true"><g stroke="${INK}" stroke-width="1.200">${wire}${bulbs}</g></svg>`; map.over.appendChild(el);
    return el;
  }

  async function party(people, o = {}) {
    const map = TK.map, host = map.host, sc = $('scene'), mine = [], ids = Object.keys(map.blds).filter((id) => id !== 'park');
    TK.whole(true); TK.touch = null; map.flag(null, 'lit');
    [...map.objs.querySelectorAll('.pp')].forEach((x) => { x.style.display = 'none'; }); // whoever was strolling has gone to change
    TK.endParty = () => { mine.forEach((x) => x.remove()); host.classList.remove('feast', 'party'); sc.classList.remove('through'); TK.cur && (TK.cur.lang = null); };
    host.classList.add('feast'); map.route(null); map.name(null);
    const base = map.spot('square', 50, 30), put = (el) => { mine.push(el); return el; };
    // the neighbours wait round the fountain, the twins in front
    const ring = [...M.shuffle(people.slice()), 'townhall', 'twin1', 'twin2'], n = ring.length;
    const place = (k) => { const a = k * 2 * Math.PI; return { x: base.x + Math.cos(a) * 66, y: base.y + 4 + Math.sin(a) * 36 }; };
    const start = .25 + 1.500 / n; // the twins at the front
    const folk = ring.map((who, i) => { const q = place(start + (i + 1) / n), w = map.walker({ who, x: q.x, y: q.y, cls: 'guest' }); w.k = start + (i + 1) / n; put(w.el); return w; });
    [[PIPES, 96, -30], [DRUM, 118, -8]].forEach(([html, dx, dy]) => { const q = map.spot('square', dx, dy), w = map.walker({ html, x: q.x, y: q.y, cls: 'guest plays' }); put(w.el); });
    { const f = document.createElement('div'); f.className = 'floor'; host.querySelector('.tw-g').appendChild(put(f)); }
    const gar = put(garland(map)), bulbs = [...gar.querySelectorAll('.gb')];
    ids.forEach((id) => { const g = document.createElement('i'), q = map.spot(id, 52, id === 'square' ? 30 : 46); g.className = 'warm' + (id === 'square' ? ' wide' : ''); g.dataset.id = id; g.style.setProperty('--x', q.x); g.style.setProperty('--y', q.y); map.objs.appendChild(put(g)); });
    sc.hidden = false; sc.classList.add('through');
    sc.innerHTML = `<i class="moon"></i><div class="stars-n">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;--d:${(i % 5) * .4}s"></i>`).join('')}</div><button class="fest-say">${M.t(X.lights)}</button>`;
    const say = sc.querySelector('.fest-say'); say.addEventListener('click', () => TK.say(say.textContent));
    TK.cur.lang = () => { say.textContent = M.t(TK.cur.now && TK.cur.now.step === 'dance' ? X.fest : X.lights); };
    const lit = new Set(); let all = 99;
    const c0 = map.spot('square'), wide = window.innerWidth > window.innerHeight;
    await on(map.frame([{ x: c0.x - 50, y: c0.y - (wide ? 62 : 160) }, { x: c0.x + 154, y: c0.y + (wide ? 186 : 190) }], { ms: 0, up: wide ? 40 : 62 }));
    map.objs.querySelectorAll('.pr:not(.lamp):not(.fountain):not(.church)').forEach((x) => x.classList.toggle('dim', map.seen(+x.style.getPropertyValue('--x'), +x.style.getPropertyValue('--y') - 20, -60)));
    // the houses she can see, each with a point of it that is on the screen
    const b = host.getBoundingClientRect(), W = b.width, H = b.height, top = say.getBoundingClientRect().bottom - b.top, seen = {};
    ids.forEach((id) => { const q = map.spot(id), a = map.screen(q.x, q.y + 46), z = map.screen(q.x + 104, q.y + 46), h = 50 * map.u, x0 = Math.max(8, a.x), x1 = Math.min(W - 8, z.x), y0 = Math.max(top, a.y - h), y1 = Math.min(H - 8, a.y); if (x1 - x0 > 34 && y1 - y0 > 26) seen[id] = { x: b.left + (x0 + x1) / 2, y: b.top + (y0 + y1) / 2 }; });
    delete seen.square;                                            // everybody is there with the lamps on: it has nothing to light
    all = Object.keys(seen).length;
    // where her finger touches each one: all of it that is on the screen, also of a house cut by the edge
    const face = Object.fromEntries(ids.map((id) => { const e = map.blds[id].getBoundingClientRect(), f = map.blds[id].querySelector('.b-front')?.getBoundingClientRect() || e; return [id, { x0: f.left - b.left - 4, x1: f.right - b.left + 4, y0: f.top - b.top - 4, y1: f.bottom - b.top + 6 }]; }));
    if (TK.cur) TK.cur.now = { step: 'party', at: seen };
    const light = (id) => {
      if (lit.has(id) || id === 'square') return;
      lit.add(id); const k = Math.max(1, Object.keys(seen).filter((x) => lit.has(x)).length);
      map.flag([...lit], 'lit'); map.objs.querySelector(`.warm[data-id="${id}"]`).classList.add('on');
      bulbs.forEach((x, i) => x.classList.toggle('on', i < Math.max(3, Math.round(bulbs.length * k / all))));
      TK.note(SCALE[k - 1], 0, .5, { type: 'sine', v: .16 }); TK.note(SCALE[k - 1] / 2, 0, .3);
      const w = folk[(k * 3) % n]; w.act('hi', 900); // somebody is glad of it
    };
    let last = null;                                               // a quick finger jumps from point to point: everything between them counts too
    const near = (q) => { const a = last || q, n = Math.max(1, Math.ceil(Math.hypot(q.x - a.x, q.y - a.y) / 14)); for (let i = 1; i <= n; i++) { const x = a.x + (q.x - a.x) * i / n, y = a.y + (q.y - a.y) * i / n; for (const id of ids) { const f = face[id]; if (x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1) light(id); } } last = q; };
    const left = () => Object.keys(seen).filter((id) => !lit.has(id));
    // it never begins in the dark: the first light is on, and the finger shows where the next one is
    light(seen.townhall ? 'townhall' : Object.keys(seen)[0]);
    TK.say(M.t(X.lights));
    let fg = null, idle = 0;
    const show = () => { const from = [...lit].reverse().find((id) => seen[id]); if (!left().length || !say.isConnected) return; const a = seen[from], z = left().map((id) => seen[id]).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; fg = TK.finger(a.x - 16, a.y - 8, z.x - 16, z.y - 8, { times: 2, ms: 1500 }); };
    TK.after(500, function again() { if (!left().length) return; if (performance.now() - idle > 3500) show(); TK.after(3600, again); });
    await on(new Promise((ok) => {
      const doneMs = M.calm && o.short ? 100 : 450;
      const go = (q) => { idle = performance.now(); if (fg) { fg.stop(); fg = null; } near(q); if (!left().length) { TK.touch = null; setTimeout(ok, doneMs); } return true; };
      TK.touch = { grab(q) { last = null; return go(q); }, move: go, up() {}, tap() {} };
      // nobody waits for ever: after a while the neighbours turn on by themselves the lights that are still off
      TK.after(12500, function own() { if (!TK.touch) return; const id = left()[0]; if (id) light(id); if (left().length) { TK.after(420, own); return; } TK.touch = null; if (fg) { fg.stop(); fg = null; } setTimeout(ok, doneMs); });
    }));
    if (TK.cur) TK.cur.now = { step: 'dance' };
    // music! The camera comes down among them, and they dance round the fountain
    host.classList.add('party'); map.flag(ids, 'lit'); map.objs.querySelectorAll('.warm').forEach((x) => x.classList.add('on')); bulbs.forEach((x) => x.classList.add('on'));
    folk.forEach((w) => w.mood('joy'));
    map.look(base.x, base.y + 12, { ms: 1100, rest: null, up: 22 });
    let t0 = performance.now();
    if (!M.calm) requestAnimationFrame(function turn(now) { if (!say.isConnected || !folk[0].el.isConnected) return; const k = Math.max(0, now - t0) / 14000; folk.forEach((w) => { const q = place(w.k + k); w.face(q.y > w.y ? -1 : 1); w.put(q.x, q.y); }); requestAnimationFrame(turn); });
    sfx.party(); TK.after(2600, () => sfx.party()); TK.fireworks(o.short ? 8 : 12);
    say.textContent = M.t(X.fest);
    await Promise.all([TK.said(M.t(X.fest)), wait(M.calm && o.short ? 200 : o.short ? 3800 : 6200)]);
  }
  TK.party = party;
})();
