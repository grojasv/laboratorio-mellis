// "El meu poble": the town as a place. The camera stays down in it, two or three houses at a time, and she walks it with her finger. Only
// the balloon (mission 3) lifts it: at tilt 0 she sees the fronts from the street, at 1 she is right above them and the same town is a
// plan. Nothing is swapped: the fronts fold away while roofs and ground open up. The ground and what stands on it: town-ground.js.
// Units are the town's own (496 wide); --u is how many pixels one of them is.
(function () {
  const M = window.Mellis, C = window.TOWN_CORE, A = window.TOWN_ART, G = window.TOWN_GROUND;
  const { r, c, p, NO, thin } = A, { WID, HEI, DEPTH, WALL, BW, at, spot } = G;
  const LOWS = .86, LOWR = .5; // how much of the ground, and of the roofs, she sees from the street
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))), ease = (q) => (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q));
  const CLOUD = '<svg viewBox="0 0 80 40" aria-hidden="true"><path d="M16 34a12 12 0 0 1 1-24 17 17 0 0 1 32-3 13 13 0 0 1 16 12 8 8 0 0 1-2 15z" fill="#fff" opacity=".92"/></svg>';
  // the mountains behind the town, with the mill
  const FAR = `<svg class="far-hills" viewBox="0 0 600 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 110C40 70 60 78 90 52s34-6 60 16 40-50 74-44 44 60 82 40 44-58 80-40 46 50 84 34 50-46 80-24 30 34 50 30v90H0z" fill="#9fb6d8"/><path d="M0 122c50-34 90-8 140-26s70-20 120 4 90-26 150-14 90 26 190 4v60H0z" fill="#8fbf9a"/><path d="M0 134c70-22 130 4 210-8s150-14 230 0 110-6 160-10v40H0z" fill="#9ccc7c"/><g stroke="${A.INK}" stroke-width="1.600" stroke-linejoin="round"><path d="M404 112l3-34h16l3 34z" fill="#fff3dc"/><path d="M405 79l10-12 10 12z" fill="#c96f3f"/><circle cx="415" cy="92" r="2.500" fill="#6b4226"/><g class="sails"><path d="M415 80V52l7 3v22zM415 80h28l-3 7h-22zM415 80v28l-7-3V83zM415 80h-28l3-7h22z" fill="#fff" stroke-width="1.200"/></g></g>${[[60, 118], [74, 122], [230, 116], [246, 119], [520, 116], [536, 120]].map(([x, y]) => `<path d="M${x} ${y}c4 6 4 12 2 18h-4c-2-6-2-12 2-18z" fill="#4c8a58"/>`).join('')}</svg>`;

  window.TownMap = function (host) {
    host.classList.add('tm');
    const V = `viewBox="0 0 ${WID} ${HEI}" preserveAspectRatio="none" aria-hidden="true"`;
    host.innerHTML = `<div class="tw"><div class="tw-g">${G.sheet(false)}${G.stream()}${G.sheet(true)}</div><svg class="tw-dots" ${V}>${C.ROADS.map((n) => { const q = at(n); return `<circle cx="${q.x}" cy="${q.y}" r="6.500"/>`; }).join('')}</svg><svg class="tw-way" ${V}></svg><div class="tw-o"></div><div class="tm-tint"></div><div class="tw-top"></div></div><div class="tm-far"><i class="sun"></i>${FAR}</div><div class="tm-clouds">${CLOUD.repeat(4)}</div>`;
    const tw = host.querySelector('.tw'), objs = host.querySelector('.tw-o'), over = host.querySelector('.tw-top'), wayEl = host.querySelector('.tw-way'), far = host.querySelector('.tm-far');
    let W = 0, H = 0, tilt = 0, ub = 0, where = '', s = LOWS, pad = { top: 0, bottom: 0, left: 0, right: 0 }, tiltSet = -1;
    const cam = { x: 0, y: 0, u: 1 }, low = { x: 0, y: 0 };
    let raf = 0, last = 0, anim = null, fol = null, fling = null, held = false, back = 0, rest = null, settling = 0;
    const walkers = new Set(), blds = {};

    const thing = (cls, x, y, html) => { const el = document.createElement('div'); el.className = 'ob ' + cls; el.style.setProperty('--x', x.toFixed(1)); el.style.setProperty('--y', y.toFixed(1)); el.style.zIndex = Math.round(y); el.innerHTML = html; objs.appendChild(el); return el; };
    Object.keys(C.AT).forEach((id) => {
      const q = spot(id), open = id === 'square' || id === 'park'; // no walls: only their sign, for the plan
      const el = thing('bl' + (open ? ' open' : ''), q.x, q.y + DEPTH, open ? `<span class="b-sign">${A.sign(id)}</span>` : A.roof(id) + A.front(id) + `<span class="b-sign">${A.sign(id)}</span>` + (id === 'bakery' ? '<i class="smoke"></i><i class="smoke s2"></i>' : ''));
      el.dataset.id = id; el.style.setProperty('--g', A.COLOR[id]); blds[id] = el;
    });
    const prop = (kind, x, y, cls = '') => {
      const d = A.PROP[kind];
      const el = thing('pr ' + kind + ' ' + cls, x, y, `<span class="pr-front" style="width:calc(${d.w} * var(--u));height:calc(${d.h} * var(--u))">${A.svg(d.w, d.h, d.front)}</span><span class="pr-top" style="width:calc(${d.tw} * var(--u))">${A.svg(d.tw, d.th, d.top)}</span>`);
      if (kind === 'lamp') { const g = document.createElement('i'); g.className = 'halo'; g.style.setProperty('--x', x); g.style.setProperty('--y', y); over.appendChild(g); }
      return el;
    };
    const placed = ([kind, id, dx, dy], cls) => { const q = spot(id, dx, dy); return prop(kind, q.x, q.y, cls); };
    G.SCENERY.forEach((x) => placed(x));
    // the train, on its rails behind the station
    const train = thing('train', 0, 36, `<svg class="tr-front" viewBox="0 0 150 26" aria-hidden="true"><g stroke="${A.INK}" stroke-width="1.600" stroke-linejoin="round">${[0, 50, 100].map((x) => r(x + 2, 3, 46, 18, '#6a5acd', x === 100 ? 6 : 3) + r(x + 7, 7, 10, 7, '#dff3ff', 1, thin) + r(x + 20, 7, 10, 7, '#dff3ff', 1, thin) + r(x + 33, 7, 10, 7, '#dff3ff', 1, thin) + c(x + 12, 22, 3, A.INK) + c(x + 38, 22, 3, A.INK)).join('')}</g></svg><svg class="tr-top" viewBox="0 0 150 16" aria-hidden="true"><g stroke="${A.INK}" stroke-width="1.600">${[0, 50, 100].map((x) => r(x + 2, 2, 46, 12, '#8d7fe6', 3)).join('')}</g></svg>`);

    // ---------- the camera ----------
    const mid = () => ({ x: (pad.left + W - pad.right) / 2, y: (pad.top + H - pad.bottom) / 2 });
    const nearU = () => clamp(Math.min(W / 186, H / 205), 1.750, 3.600);
    const farU = () => Math.min((W - pad.left - pad.right - 10) / (WID + 6), (H - pad.top - pad.bottom - 10) / (HEI - 44));
    const FAR_AT = { x: WID / 2, y: 28 + (HEI - 20) / 2 };
    function keep() { // never past the edge of the country she can walk
      if (tilt > .02) return;
      const m = mid(), k = cam.u * s;
      cam.x = clamp(cam.x, m.x / cam.u - 42, WID + 42 - (W - pad.right * .85 - m.x) / cam.u); cam.y = clamp(cam.y, m.y / k - 66, HEI + 74 - (H - pad.bottom * .8 - m.y) / k);
    }
    // While the town goes by, the small things on the houses wait (.going, town.css): a tablet can then keep up with her finger
    let going = 0;
    const passes = () => { if (going) clearTimeout(going); else host.classList.add('going'); going = setTimeout(() => { going = 0; host.classList.remove('going'); }, 260); };
    function apply() {
      if (!W) return;
      if (tiltSet !== tilt) {
        tiltSet = tilt; s = mix(LOWS, 1, tilt);
        const e = host.style, up = Math.cos(tilt * Math.PI / 2);
        e.setProperty('--s', s.toFixed(4)); e.setProperty('--c', up.toFixed(4)); e.setProperty('--r', mix(LOWR, 1, tilt).toFixed(4)); e.setProperty('--t', tilt.toFixed(4)); e.setProperty('--sign', Math.max(0, Math.min(1, (tilt - .6) / .32)).toFixed(3));
        host.classList.toggle('up', tilt > .5); host.classList.toggle('flat', tilt > .97); host.classList.toggle('low', tilt < .02);
      }
      if (!ub) base();
      const m = mid(), to = `translate3d(${(m.x - cam.x * cam.u).toFixed(2)}px, ${(m.y - cam.y * cam.u * s).toFixed(2)}px, 0) scale(${(cam.u / ub).toFixed(4)})`;
      if (to !== where) { where = to; tw.style.transform = to; passes(); }
      far.style.transform = `translate3d(${(-(cam.x - WID / 2) * .11 * nearU()).toFixed(1)}px, ${(-Math.max(0, cam.y - 60) * .045 - tilt * 260).toFixed(1)}px, 0)`;
      if (Math.abs(cam.u / ub - 1) > .01) { clearTimeout(settling); settling = setTimeout(base, 140); }
    }
    // drawn again at its own size once it is still: sharp, and nothing is drawn twice while it moves
    function base() { clearTimeout(settling); if (anim) { settling = setTimeout(base, 140); return; } ub = cam.u; host.style.setProperty('--u', ub.toFixed(4) + 'px'); apply(); }
    function fit() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const first = !W, turned = w !== W || h !== H;
      W = w; H = h;
      if (first) { low.x = cam.x = WID / 2; low.y = cam.y = 400; }
      if (tilt > .02) setTilt(tilt); else { if (!anim && (first || turned || Math.abs(cam.u / nearU() - 1) > .01) && !zoomed) cam.u = framed ? framed().u : nearU(); keep(); apply(); }
      if (turned) base();
    }
    let zoomed = null, framed = null;
    // 0 = down in the street, where she was; 1 = the whole town from the balloon
    function setTilt(t) {
      t = Math.max(0, Math.min(1, t));
      if (tilt <= .001) { low.x = cam.x; low.y = cam.y; low.u = framed ? cam.u : 0; }
      tilt = t;
      cam.u = Math.exp(mix(Math.log(low.u || nearU()), Math.log(farU()), t)); cam.x = mix(low.x, FAR_AT.x, t); cam.y = mix(low.y, FAR_AT.y, t);
      keep(); apply();
    }
    // where the balloon will come down: beside somebody
    function land(x, y) { if (tilt < .02) return; const h = { ...cam }, t = tilt; tilt = 0; s = LOWS; cam.u = nearU(); cam.x = x; cam.y = y - 34; keep(); low.x = cam.x; low.y = cam.y; low.u = 0; Object.assign(cam, h); tilt = t; s = mix(LOWS, 1, t); }
    function run(ms, step) { // one camera move at a time; a new one takes over
      if (anim) anim.end(false);
      fling = null;
      return new Promise((ok) => {
        const me = { end: (whole) => { if (anim === me) anim = null; ok(whole); }, t0: performance.now() };
        if (M.calm || !ms || document.hidden) { step(1); anim = null; base(); ok(true); return; }
        me.step = (now) => { const q = Math.min(1, Math.max(0, now - me.t0) / ms); step(ease(q)); if (q >= 1) { me.end(true); base(); } };
        anim = me; wake();
      });
    }
    function tiltTo(t, ms = 1400) { const a = tilt; fol = null; return a === t ? Promise.resolve(true) : run(ms, (q) => setTilt(mix(a, t, q))); }
    // the camera glides to a point of the town (what is there ends a little under the middle, with its house above it)
    function look(x, y, o = {}) {
      if (tilt > .02) return Promise.resolve(true);
      const a = { ...cam }, m = mid();
      framed = null; zoomed = null; fol = null; rest = o.rest === undefined ? { x, y } : o.rest;
      const b = { u: o.u || nearU() };
      const hold = { ...cam }; cam.x = x; cam.y = y - (o.up === undefined ? 34 : o.up); cam.u = b.u; keep(); b.x = cam.x; b.y = cam.y; Object.assign(cam, hold);
      const d = Math.hypot((b.x - a.x) * b.u, (b.y - a.y) * b.u * s);
      return run(o.ms === undefined ? clamp(d * 1.500, 350, 1100) : o.ms, (q) => { cam.x = mix(a.x, b.x, q); cam.y = mix(a.y, b.y, q); cam.u = mix(a.u, b.u, q); if (q >= 1 || !o.wild) keep(); apply(); });
    }
    // near, but wide enough for all these points (en Bip's errands)
    function frame(pts, o = {}) {
      const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y), x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34, y0 = Math.min(...ys) - (o.up || 62), y1 = Math.max(...ys) + 26;
      const to = () => ({ u: Math.min(nearU(), (W - pad.left - pad.right) / (x1 - x0), (H - pad.top - pad.bottom) / ((y1 - y0) * s)), x: (x0 + x1) / 2, y: (y0 + y1) / 2 });
      const a = { ...cam }; fol = null; rest = null; zoomed = null; framed = to; back = 0;
      return run(o.ms === undefined ? 800 : o.ms, (q) => { const b = to(); cam.x = mix(a.x, b.x, q); cam.y = mix(a.y, b.y, q); cam.u = mix(a.u, b.u, q); apply(); });
    }
    // to the door of a building and in, or back out to the street
    function zoomTo(id, z = 1.900) {
      const a = { ...cam }; fol = null;
      if (!id) { zoomed = null; return run(420, (q) => { cam.u = mix(a.u, framed ? framed().u : nearU(), q); keep(); apply(); }); }
      const q0 = at(C.door(id)); zoomed = id; framed = null; rest = null;
      return run(560, (q) => { cam.x = mix(a.x, q0.x, q); cam.y = mix(a.y, q0.y - 40, q); cam.u = mix(a.u, nearU() * z, q); apply(); });
    }
    const follow = (w) => { fol = w; if (w) { rest = w; zoomed = null; framed = null; if (anim) anim.end(false); } wake(); };
    // where the camera goes back to when she has finished looking about: somebody, or a place
    const stay = (w) => { rest = w; };
    function pan(dx, dy) { if (tilt > .02) return; if (anim) anim.end(false); fol = null; fling = null; cam.x -= dx / cam.u; cam.y -= dy / (cam.u * s); keep(); apply(); back = performance.now(); }
    function glide(vx, vy) { if (tilt > .02 || M.calm) return; if (Math.hypot(vx, vy) > 60) fling = { vx, vy }; back = performance.now(); wake(); }
    const hold = (y) => { held = y; back = performance.now(); if (!y) wake(); };
    const seen = (x, y, m = 0) => { const q = screen(x, y); return q.x > pad.left + m && q.x < W - pad.right - m && q.y > pad.top + m && q.y < H - pad.bottom - m; };

    // ---------- where is the finger? ----------
    const local = (e) => { const b = host.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const world = (px, py) => { const m = mid(); return { x: cam.x + (px - m.x) / cam.u, y: cam.y + (py - m.y) / (cam.u * s) }; };
    const screen = (x, y) => { const m = mid(); return { x: m.x + (x - cam.x) * cam.u, y: m.y + (y - cam.y) * cam.u * s }; };
    const IDS = Object.keys(C.AT).reverse(); // the nearest row first: it stands in front
    function hit(px, py) {
      const w = world(px, py), up = Math.cos(tilt * Math.PI / 2), rs = mix(LOWR, 1, tilt);
      for (const id of IDS) {
        const q = spot(id), f = (q.y + DEPTH) * s, y = w.y * s;
        if (w.x < q.x - 6 || w.x > q.x + BW + 6) continue;
        if (id === 'square') { if (w.y >= q.y - 84 && w.y <= q.y + 76) return id; continue; }
        if (id === 'park') { if (w.y >= q.y - 26 && w.y <= q.y + 76) return id; continue; }
        if (y <= f + 27 * s && y >= f - DEPTH * rs - WALL * up - 3) return id;
      }
      return null;
    }
    function nearest(px, py) { const w = world(px, py); let best = null, d = 1e9; for (const n of C.NODES) { const q = at(n), dd = (q.x - w.x) ** 2 + (q.y - w.y) ** 2; if (dd < d) { d = dd; best = n; } } return best; }

    // ---------- people ----------
    function walker(o) {
      const el = thing('pp ' + (o.cls || ''), 0, 0, `<span class="pp-shade"></span><span class="pp-top">${o.top || (o.who ? A.above(o.who) : '')}</span><span class="pp-front">${o.html || A.person(o.who)}</span>`);
      const w = { el, who: o.who, pic: o.html, node: o.node, x: 0, y: 0, path: [], speed: o.speed || 190, done: null, dir: 1 };
      const put = () => { el.style.setProperty('--x', w.x.toFixed(2)); el.style.setProperty('--y', w.y.toFixed(2)); el.style.zIndex = Math.round(w.y); };
      w.put = (x, y) => { w.x = x; w.y = y; put(); };
      w.jump = (n) => { w.node = n; w.path = []; const q = at(n); w.put(q.x, q.y); el.classList.remove('walking'); };
      w.goTo = (n, speed) => { // along the streets; a new place on the way is fine
        const from = w.path.length ? w.path[0] : w.node;
        const way = C.way(from, n);
        if (w.path.length) w.path = way; else w.path = way.slice(1);
        // turned back half-way along a street: no need to reach its end first
        if (w.path.length > 1 && w.path[1] === w.node) w.path.shift();
        if (speed) w.speed = speed;
        if (w.done) w.done(false);
        return new Promise((ok) => { w.done = ok; if (!w.path.length) { w.done = null; ok(true); return; } el.classList.add('walking'); wake(); });
      };
      w.along = async (way, speed) => { for (const n of way) if (!(await w.goTo(n, speed))) return false; return true; };
      w.stop = () => { if (w.path.length) w.path = w.path.slice(0, 1); };
      w.far = () => { let d = 0, a = w; for (const n of w.path) { const q = at(n); d += Math.hypot(q.x - a.x, q.y - a.y); a = q; } return d; }; // how much is left to walk
      w.moveTo = (x, y, ms = 500) => new Promise((ok) => { const x0 = w.x, y0 = w.y, t0 = performance.now(); if (M.calm) { w.put(x, y); ok(); return; } el.classList.add('walking'); if (x !== x0) face(x > x0 ? 1 : -1); (function f(now) { const q = Math.min(1, Math.max(0, now - t0) / ms); w.put(x0 + (x - x0) * q, y0 + (y - y0) * q); if (q < 1 && el.isConnected) requestAnimationFrame(f); else { el.classList.remove('walking'); ok(); } })(t0); });
      const face = (d) => { if (d !== w.dir) { w.dir = d; el.style.setProperty('--face', d); } };
      w.face = face;
      w.mood = (m) => { el.classList.toggle('sad', m === 'sad'); el.classList.toggle('joy', m === 'joy'); };
      w.act = (cls, ms = 1200) => { el.classList.add(cls); return new Promise((ok) => setTimeout(() => { el.classList.remove(cls); ok(); }, ms)); };
      w.pop = (html, ms = 1500) => { const b = document.createElement('span'); b.className = 'pp-pop'; b.innerHTML = html; el.appendChild(b); if (ms) setTimeout(() => b.remove(), ms); return b; };
      w.remove = () => { walkers.delete(w); if (fol === w) fol = null; if (rest === w) rest = null; if (w.done) w.done(false); el.remove(); };
      w.step = (dt) => {
        if (!w.path.length) return false;
        const q = at(w.path[0]), dx = q.x - w.x, dy = q.y - w.y, d = Math.hypot(dx, dy), m = w.speed * dt * (M.calm ? 2 : 1) * (map.fast || 1);
        if (Math.abs(dx) > 2) face(dx > 0 ? 1 : -1);
        el.classList.toggle('up-down', Math.abs(dy) > Math.abs(dx));
        if (d <= m) { w.node = w.path.shift(); w.x = q.x; w.y = q.y; if (!w.path.length) { el.classList.remove('walking'); const ok = w.done; w.done = null; put(); if (ok) ok(true); return false; } } else { w.x += dx / d * m; w.y += dy / d * m; }
        put();
        if (w.onStep) w.onStep(w);
        return true;
      };
      if (o.node) w.jump(o.node); else w.put(o.x || 0, o.y || 0);
      walkers.add(w);
      return w;
    }
    function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function tick(now) {
      const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; raf = 0;
      let any = false;
      for (const w of [...walkers]) if (w.step(dt)) any = true;
      if (anim) { anim.step(now); any = true; } else if (fol && tilt < .02) {
        const x0 = cam.x, y0 = cam.y, k = 1 - Math.exp(-dt * (held ? 3.200 : 4.500));
        cam.x += (fol.x + (fol.lead ? fol.lead.x : 0) - cam.x) * k; cam.y += (fol.y - 34 + (fol.lead ? fol.lead.y : 0) - cam.y) * k; cam.u += (nearU() - cam.u) * k; keep(); apply();
        if (Math.hypot(cam.x - x0, cam.y - y0) > .02 || fol.path.length || held) any = true;
      } else if (fling) {
        fling.vx *= Math.exp(-dt * 3.400); fling.vy *= Math.exp(-dt * 3.400);
        cam.x -= fling.vx * dt / cam.u; cam.y -= fling.vy * dt / (cam.u * s); keep(); apply();
        if (Math.hypot(fling.vx, fling.vy) < 12) fling = null;
        any = true;
      }
      if (map.onMove) map.onMove();
      // she has looked about for a while: back to who is waiting
      if (!held && !anim && !fol && rest && tilt < .02 && back) { any = true; if (now - back > 3200) { back = 0; const w = rest; if (framed) frameNow(700); else look(w.x, w.y, { rest: w }).then((whole) => { if (whole && w.el && w.path.length) follow(w); }); } }
      if (any && !raf) raf = requestAnimationFrame(tick);
    }

    // ---------- marks on the town ----------
    const flag = (ids, cls) => { Object.entries(blds).forEach(([id, el]) => el.classList.toggle(cls, [].concat(ids || []).includes(id))); };
    // the town's own sign over a building: its name (only one at a time)
    function name(id, text) {
      over.querySelectorAll('.b-name').forEach((x) => x.remove());
      if (!id) return;
      const q = spot(id), el = document.createElement('span');
      el.className = 'b-name'; el.textContent = text;
      el.style.setProperty('--x', q.x + 52); el.style.setProperty('--y', q.y + DEPTH);
      over.appendChild(el);
      // whole on the screen, also for the houses at its edge
      const b = el.getBoundingClientRect(), hb = host.getBoundingClientRect(), a = hb.left + pad.left + 6, z = hb.right - pad.right - 6;
      const over1 = b.left < a ? a - b.left : b.right > z ? z - b.right : 0;
      if (over1) el.style.marginLeft = over1 + 'px';
    }
    // a route of dots on the ground, along the bends of the streets
    function route(nodes, cls = '', cut = 0) {
      if (!nodes) { wayEl.innerHTML = ''; return; }
      const pts = nodes.map(at), d = 'M' + pts.map((q) => `${q.x} ${q.y}`).join('L');
      const e = pts[pts.length - 1];
      wayEl.innerHTML = `<path class="route ${cls}" d="${d}"/>` + (cut ? '' : `<g class="cross" transform="translate(${e.x} ${e.y})"><path d="M-9-9L9 9M9-9L-9 9"/></g>`);
    }
    function pin(n, html, cls = '') { const q = typeof n === 'string' ? at(n) : n, el = document.createElement('span'); el.className = 'pin ' + cls; el.innerHTML = html; el.style.setProperty('--x', q.x); el.style.setProperty('--y', q.y); over.appendChild(el); return el; }
    function wish(id) { objs.querySelectorAll('.wish').forEach((x) => x.remove()); (G.WISH[id] || []).forEach((x) => placed(x, 'wish')); }
    function clear() {
      [...walkers].forEach((w) => w.remove()); route(null); name(null); over.querySelectorAll('.pin').forEach((x) => x.remove());
      ['hot', 'shut', 'want', 'blank', 'good', 'oops', 'gold', 'rush', 'lit', 'knock'].forEach((x) => flag([], x)); host.classList.remove('night', 'dusk', 'party', 'dots');
      if (anim) anim.end(false); fol = rest = fling = zoomed = framed = null; back = 0; map.onMove = null; fit();
    }
    // what floats over the town (the sentence, the hearts): the camera keeps people out from under it
    function setPad(v, ms = 380) {
      const a = { ...pad }, b = { top: 0, bottom: 0, left: 0, right: 0, ...v };
      if (['top', 'bottom', 'left', 'right'].every((k) => Math.abs(a[k] - b[k]) < 2)) return;
      pad = b; // the world stays where it was, then glides to its new middle
      if (tilt > .02) { setTilt(tilt); base(); return; }
      if (framed && !anim) { frameNow(ms); return; }
      if (W) { const m1 = { x: (a.left + W - a.right) / 2, y: (a.top + H - a.bottom) / 2 }, m2 = mid(); cam.x += (m2.x - m1.x) / cam.u; cam.y += (m2.y - m1.y) / (cam.u * s); apply(); if (rest && !anim && !fol && !held && !zoomed) { back = performance.now() - 2900; wake(); } }
    }
    function frameNow(ms) { const f = framed, a = { ...cam }; run(ms, (q) => { const b = f(); cam.x = mix(a.x, b.x, q); cam.y = mix(a.y, b.y, q); cam.u = mix(a.u, b.u, q); apply(); }); }

    const map = { host, fit, setTilt, tiltTo, get tilt() { return tilt; }, look, frame, land, follow, stay, pan, glide, hold, seen, zoomTo, hit, nearest, local, world, screen, walker, wake, flag, name, route, pin, wish, clear, blds, train, prop, over, objs, at, spot, get u() { return cam.u; }, get nearU() { return nearU(); }, get held() { return held; }, cam, setPad, get pad() { return pad; }, onMove: null, get following() { return fol; } };
    if (window.ResizeObserver) new ResizeObserver(() => fit()).observe(host);
    fit();
    return map;
  };
})();
