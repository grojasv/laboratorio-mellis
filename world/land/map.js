// The land she travels: the camera, the finger, the signs and one picture after another. The interface with the island (what it asks,
// what it tells, what it offers) is docs/WORLD.md, "The land"; here is its other side:
//   const land = IslandLand(root, island)
// The data is in regions.js, the sums in shape.js, the drawings in pieces.js and folk.js, the hours and the answers in life.js, the year in
// year.js, who lives there in crowd.js and the painting in painter.js. Without WebGL 2 it does not exist, and the island uses its double.
(() => {
  const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) return; const info = probe.getExtension('WEBGL_debug_renderer_info'), chip = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER)), lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();

  window.IslandLand = (root, island) => {
    const M = window.Mellis, { ss, mix, hash, REGIONS, LOOP } = Land, P = Pieces.box, U = 30, clock = () => performance.now(), Q = new URLSearchParams(location.search);
    LOOP.push(...REGIONS.map((g) => g.id).filter((id) => !LOOP.includes(id)));   // a new region joins the walk by itself
    const regionBy = (id) => REGIONS.find((g) => g.id === id), calm = () => !!M.calm;
    root.classList.add('isle'); root.insertAdjacentHTML('beforeend', '<div class="i-stage"></div><div class="i-hud"></div><div class="i-veil"><i></i><i></i><i></i><i></i></div>');
    const stage = root.querySelector('.i-stage'), hud = root.querySelector('.i-hud');

    // ---------- What the verbs and the crowd see of the land ----------
    const live = [], bits = [], art = {}, album = new Map(), light = {}, timers = [];
    let still = [], shown = [], built, crowd, paint, cam, corners = [], wonders = [], state = {}, feast = null, weather = 'sun', hour = 12, born = 0;
    const W = {
      live, bits, art, light, island, now: clock(), at: [0, 4], v: 90, camY: 0, riding: false, get calm() { return calm(); }, get built() { return built; }, rand: Math.random,
      after: (ms, f) => timers.push([W.now + ms, f]), season: (t) => (t && t.s) || state.season, artId,
      voice(id) { (Life.VOICES[id] || []).forEach(([a, b, at, d, type, v]) => M.world.note(a, at, d, type, v, b)); },
      byPiece: (id) => [...shown, ...live].filter((t) => t.piece === id), tell(t) { const c = corners.find((x) => x.id === t.plot); if (c) say(t, M.t(c.name), '💤'); },
      get carried() { return !!carry; }, balloonAt: () => { if (carry) return pathOf(); const f = far(); return [tx - v * (upright ? mix(0.38, 0.33, f) : mix(0.62, 0.52, f)), cam.y + mix(6.4, 23, f), tz + v * mix(-0.35, upright ? -0.56 : 0.1, f) + 10 * f]; },
      follow(t, once) { rising = false; if (once) { flyTo(t.x, t.z - 1, 22); return; } ride = t; W.riding = true; goal = null; vx = vz = 0; touched = W.now; },
    };
    // which drawing a thing wears today: its season's, its coloured lights in the feasts, or the one that moves
    function artId(t) { const p = P[t.piece] || {}; if (t.art) return t.art; if (t.pose) return `${t.piece}:b`; if (feast && feast.lights && t.near && p.near && p.near[t.s]) return p.near[t.s]; return (p.seasons && p.seasons[t.s]) || t.piece; }

    // ---------- How much the phone can do: three steps, chosen by itself ----------
    // 3: all of it · 2: fewer dots, fewer trees · 1: half the dots, no shadows, a plain sea, 30 pictures a second. It goes down when the
    // pictures come late, never up in the same visit; it is remembered for six days. The first time it is guessed by the phone's memory and chip
    const STEPS = { 1: { res: 0.5, share: 0.5, gap: 30 }, 2: { res: 0.72, share: 0.78, gap: 0 }, 3: { res: 1, share: 1, gap: 0 } }, KEY = 'island-paint';
    let level = 3; const fixed = +Q.get('paint') || 0;
    (() => { let was = null; try { was = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* only a convenience */ } const small = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 3 || /Mali-(4|T[67])|Adreno \(TM\) [34]|Adreno \(TM\) 50\d|PowerVR (SGX|Rogue G)/.test(chip), none = /SwiftShader|llvmpipe|softpipe|Software/i.test(chip); level = fixed || (was && Date.now() - was.t < 5e8 ? was.level : none ? 1 : small ? 2 : 3); if (!STEPS[level]) level = 3; })();
    function slower(to = level - 1) { if (level === 1 || fixed) return; level = to; try { localStorage.setItem(KEY, JSON.stringify({ level, t: Date.now() })); } catch (e) { /* the same */ } gaps.length = 0; if (level === 1) lost = true; else { shape(); dress(); } }
    const gaps = [], js = [];

    // ---------- The album ----------
    let queue = Promise.resolve(), loading = 0; const PX = 46, WHO = 58, FINE = 92, WIDE = 13, BLANK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"></svg>', room = (pages, n, area, most) => Math.min(most, Math.round(Math.sqrt((pages * 4.19e6) / Math.max(1, n) / area))); let fill = null;   // dots per unit: a thing, somebody, somebody near · WIDE: how wide a corner's house is on the land
    // room(): the more there are, the smaller each one is drawn, so that the prizes and the buildings of forty games still fit in the album
    const add = (list) => (loading++, queue = queue.then(() => (paint && list.length ? paint.add(list) : null)).catch((e) => console.warn(e)).then((r) => { loading--; fill = r || fill; all((t) => { t.a = null; }); dirty = true; }));
    const all = (f) => { still.forEach(f); live.forEach(f); };
    const NIGHTCAP = ['sheet', 'site', 'egg', 'tent', 'mole'];
    // a hat, a tail or a rope may come a little out of its box: it is drawn with some room round it, the feet where they were
    const roomy = (id) => { const [w, h] = P[id].box, [side, top] = P[id].mid ? [0, 0] : P[id].room || (P[id].folk ? [2, 5] : [2.5, 2.5]); return { svg: Pieces.svg(id).replace(/viewBox="[^"]*"/, `viewBox="${-side} ${-top} ${w + side * 2} ${h + top}"`), w: (w + side * 2) / U, h: (h + top) / U }; };
    function firstSheets() {
      const list = Object.keys(P).filter((id) => !NIGHTCAP.includes(id)).map((id) => ({ id, ...roomy(id), px: P[id].folk ? WHO : PX * (P[id].bit ? 1.3 : P[id].big2 ? 1.5 : 1) }));
      const b = Pieces.twins();
      if (b) { const vt = b.V(b.pair), vb = b.V(b.basket), hT = (148 * vt[3]) / vt[2], y = 250 - 96, yb = y + hT - 48, h = yb + (148 * vb[3]) / vb[2];
        list.push({ id: 'balloon', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${h}">${b.put(b.env, 0, 0, 200)}${b.put(b.pair, 26, y, 148)}${b.put(b.basket, 26, yb, 148)}</svg>`, w: 6, h: (6 * h) / 200, px: PX }); }
      return add([...fine.blanks(), ...list]);
    }

    // The whole island fits in the album at a modest size, however many have moved in. What comes near her is drawn again, sharp, in one
    // of a few places that are always the same size: somebody small, or a building
    const fine = (() => {
      const slots = [...Array(6)].map((_, i) => ({ id: `fine:${i}`, w: 5.6, h: 4.8, px: FINE, seen: 0 })).concat({ id: 'fine:b', w: WIDE + 0.4, h: 18, px: 44, seen: 0, big: true }), of = {};
      return {
        blanks: () => slots.map((q) => ({ id: q.id, svg: BLANK, w: q.w, h: q.h, px: q.px })), of: (id) => of[id] && art[of[id].id], forget(id) { if (of[id]) { of[id].of = null; delete of[id]; } },
        look() {
          if (loading || v > 30) return; const want = [], sharp = cam.k || 1;
          for (const t of [...shown, ...live]) { const big = t.home && t.corner; if (!(big || t.prize || t.folk) || t.hidden || !t.a) continue; const s = paint.toScreen(t.x, t.y, t.z); if (s.d < 1 || s.x < -60 || s.x > cam.w + 60 || s.y < 0 || s.y > cam.h * 1.3) continue; const id = artId(t), has = album.get(id); if (!has || s.s * scale(t) * sharp < has.px * 1.25) continue; const e = Math.hypot(s.x - cam.w / 2, s.y - cam.h * 0.6); want.push([e, id, big]); if (t.folk) want.push([e + 1, id.endsWith(':b') ? id.slice(0, -2) : `${id}:b`, big]); }
          want.sort((a, b) => a[0] - b[0]); const now = []; let small = 0, large = 0; for (const w of want) if (w[2] ? large++ < 1 : small++ < 6) now.push(w); now.forEach(([, id]) => { if (of[id]) of[id].seen = W.now; });
          for (const [, id, big] of now) { const has = album.get(id); if (of[id] || !has || has.w > (big ? WIDE + 0.4 : 5.6) || has.h > (big ? 18 : 4.8)) continue;
            const q = slots.filter((x) => !!x.big === !!big && !(x.of && now.some((n) => n[1] === x.of))).sort((a, b) => a.seen - b.seen)[0]; if (!q) continue; if (q.of) delete of[q.of]; q.of = id; q.seen = W.now;
            const F = 100; add([{ id: q.id, w: q.w, h: q.h, px: q.px, gold: has.gold, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${q.w * F} ${q.h * F}">${has.svg.replace(/^\s*<svg/, `<svg x="${((q.w - has.w) / 2) * F}" y="${(q.h - has.h) * F}" width="${has.w * F}" height="${has.h * F}"`)}</svg>` }]).then(() => { if (q.of === id) of[id] = q; }); return; }   // one at a time
        },
      };
    })();

    // ---------- What the island says: the corners, the plots that sleep, the prizes, the wonders ----------
    const homes = new Map(), nameOf = (c) => M.t(c.name);
    const bigger = () => (homes.size <= 6 ? 1.6 : homes.size <= 14 ? 1.34 : 1.16);   // …and how much it grows seen from high up
    function plan() { // which plots are seen: every corner, and the next one or two of each region
      const list = [];
      for (const g of REGIONS) {
        const mine = corners.filter((c) => c.shelf === g.shelf && c.plot && Land.plot(c.shelf, c.plot)).sort((a, b) => a.plot - b.plot), on = mine.filter((c) => c.joined), next = mine.filter((c) => !c.joined).slice(0, on.length ? 1 : 2);
        on.forEach((c) => list.push({ id: c.id, plot: Land.plot(c.shelf, c.plot), joined: true, c })); next.forEach((c) => list.push({ id: c.id, plot: Land.plot(c.shelf, c.plot), c }));
      }
      return list;
    }
    function sleepers(list) {
      const out = [], used = {};
      for (const h of list) if (!h.joined) {
        const { x, z, region: r, n } = h.plot, kind = NIGHTCAP[(n * 2 + hash(r)) % 5], key = `${kind}:${h.c.color}`, y = built.height(x, z);
        if (!used[key]) { used[key] = 1; out.push({ id: key, svg: Pieces.svg(kind).replace(/SHEET/g, h.c.color), w: P[kind].box[0] / U, h: P[kind].box[1] / U, px: PX }); }
        out.push({ id: `sign:${h.id}`, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 56">${P.board.art()}<text x="20" y="24" font-size="19" text-anchor="middle">${h.c.icon}</text></svg>`, w: 40 / U, h: 56 / U, px: PX });
        still.push({ piece: kind, art: key, x, z, y, size: 0.95, plot: h.id }, { piece: 'board', art: `sign:${h.id}`, x: x + 2.6, z: z + 1.1, y: built.height(x + 2.6, z + 1.1), size: 1, plot: h.id });
      }
      return out;
    }
    const boxOf = (svg) => (/viewBox="([^"]+)"/.exec(svg) || [0, '0 0 100 100'])[1].trim().split(/[ ,]+/).map(Number);
    // Asks again, and paints only what is different
    function ask() {
      corners = island.corners(); wonders = island.wonders ? island.wonders() : [];
      const list = [], on = corners.filter((c) => c.joined), pxHome = room(0.55, on.length, 150, PX), pxOut = room(0.85, on.reduce((n, c) => n + c.out.length, 0), 19, WHO);
      for (const c of corners) if (c.joined) {
        let t = homes.get(c.id); const p = Land.plot(c.shelf, c.plot); if (!p) continue;
        if (!t) { t = { piece: 'corner', art: `corner:${c.id}`, x: p.x, z: p.z, y: built.height(p.x, p.z), corner: c.id, home: true, region: p.region, lamps: [[-62, 40, 74], [62, 40, 74], [0, 150, 130]] }; homes.set(c.id, t); still.push(t); }
        t.c = c; if (c.svg && c.svg !== t.svg) { const [, , w, h] = boxOf(c.svg), grew = !!t.svg; t.svg = c.svg; fine.forget(t.art); list.push({ id: t.art, svg: c.svg, w: WIDE, h: (WIDE * h) / w, px: pxHome }); if (grew) W.move(t, 'squash'); }
        const key = c.out.map((q) => `${q.id}${q.level}${q.gold ? 1 : 0}${q.newest ? 1 : 0}`).join();
        if (key !== t.key) {
          t.key = key; const ids = c.out.map((q) => `prize:${c.id}:${q.id}`); (t.ids || []).filter((id) => !ids.includes(id)).forEach((id) => queue.then(() => paint && paint.drop(id))); t.ids = ids;
          c.out.forEach((q, i) => { const [, , w, h] = boxOf(q.svg), was = album.get(ids[i]); if (!was || was.svg !== q.svg) list.push({ id: ids[i], svg: q.svg, w: (crowd.TALL * w) / h, h: crowd.TALL, px: pxOut, gold: q.gold }); fine.forget(ids[i]); }); crowd.prizes(t, c.out);
        }
      }
      wonder(); crowd.board(); if (calm()) crowd.still(); crowd.dusk();
      still = still.filter((t) => !t.home || homes.has(t.corner)); dress(); labels(); return add(list);
    }
    // the wonders: a building site of three stages, and then a toy
    let opening = '';
    function wonder() {
      const of = (id) => { const w = wonders.find((x) => x.id === id); return !w ? { stage: 0, k: 0, open: false, none: true } : { ...w, k: Math.min(1, w.stage / (w.of || 3)), open: w.open && opening !== id }; };
      const l = of('lighthouse'), t = of('train'), tower = still.find((x) => x.piece === 'lighthouse');
      if (tower) { tower.site = !l.open; tower.art = l.open ? null : `lighthouse${Math.min(2, Math.floor(l.k * 2.99))}`; tower.a = null; tower.tapAs = l.open ? null : 'build'; tower.lamps = l.open ? null : []; }
      light.rails = t.open ? 1e6 : t.none ? 0 : crowd.LEN * Math.min(0.94, t.k * 0.94);
      still = still.filter((x) => !x.wonder); const [sx, sz] = Land.RAILS.station, [px, pz] = Land.RAILS.pile;
      if (!t.none) { if (t.open || t.stage > 1) still.push({ piece: 'station', x: sx, z: sz, y: built.height(sx, sz), wonder: 'train', near: true }); else still.push({ piece: 'sleepers', x: sx + 0.6, z: sz + 1, y: built.height(sx, sz), wonder: 'train', size: 1.3, flip: true }); if (!t.open) still.push({ piece: 'sleepers', x: px, z: pz, y: built.height(px, pz), wonder: 'train' }); }
      if (t.open) crowd.lay();
    }
    // What each thing wears today, and what is not seen (out of season, or too much for this phone)
    function dress() {
      const s = state, share = STEPS[level].share; shown = [];
      still.forEach((t, i) => {
        const p = P[t.piece] || {}, h = (hash(`${t.x.toFixed(1)},${t.z.toFixed(1)}`) % 1000) / 1000; t.s = h < s.k ? s.season : s.was; t.a = null; t.i = i;
        t.glow = feast && feast.lights && t.near && /pine|cypress|olive|orange|palm/.test(t.piece) ? [[-14, 26, 26, '#ff8fa8'], [12, 40, 26, '#8fe0ff'], [-4, 56, 26, '#ffe07a']] : null;
        if ((p.only && !p.only.includes(t.s)) || (p.not && p.not.includes(t.s))) return;
        if (t.region && !t.tapAs && share < 1 && (p.solid || 0) < 2 && t.size && h * 0.999 > (p.solid > 0.9 ? share + 0.14 : share) && !t.near) return;
        shown.push(t);
      });
      shown.sort((a, b) => a.z - b.z); dirty = true;
    }

    // ---------- The day: its hour, its season, its feast, its weather, its surprise ----------
    let surprise = null, found = false, day = '', sky = { rain: 0, bow: 0, wet: 0 }, lit = -1;
    const mark = () => { found = true; try { sessionStorage.setItem('island.found', day); } catch (e) { /* only a convenience */ } };
    function today(force) {
      const d = island.date(), key = d.toDateString(); hour = Life.hourOf(d); lit = -1; if (key === day && !force) return; day = key;
      state = Year.seasonAt(d); feast = Year.feastAt(d); weather = Year.weatherAt(d, feast); const s = Year.SEASONS[state.season], was = Year.SEASONS[state.was];
      light.snow = Math.min(40, mix(Math.min(40, was.snow), Math.min(40, s.snow), state.k)); light.grass = was.grass.map((v, i) => mix(v, s.grass[i], state.k)); light.bloom = mix(was.flowers, s.flowers, state.k); light.wind = calm() ? 0 : weather === 'wind' ? 1.9 : 1;
      still = still.filter((t) => !t.year); const put = ([piece, x, z, e]) => still.push({ piece, x, z, y: Math.max(0, built.height(x, z)), year: true, near: true, ...e }); s.add.forEach(put); if (feast) feast.add.forEach(put);
      const fountain = still.find((t) => t.piece === 'fountain'), moved = still.some((t) => t.year && t.piece === 'xmas'); if (fountain) { fountain.x = moved ? -5 : -2; fountain.z = moved ? 8.4 : 7.6; }
      if (weather === 'rain') for (const h of [...homes.values(), { x: -2, z: 8 }]) for (const i of [-1, 1]) { const x = h.x + i * 4.4, z = h.z + 5.6 + i; still.push({ piece: 'puddle', x, z, y: built.height(x, z), year: true, puddle: true, size: 0.9 }); }
      crowd.guests(state.season, feast);
      for (let i = live.length - 1; i >= 0; i--) if (live[i].surprise) live.splice(i, 1); const def = Life.surpriseOf(d); surprise = { def }; const n = live.length; surprise.t = def.start(W); for (let i = n; i < live.length; i++) live[i].surprise = true;
      try { found = sessionStorage.getItem('island.found') === day; } catch (e) { found = false; }
      if (paint) paint.tint((tinted = built.tint(state.season, state.was, state.k))); air.length = 0;
    }
    let tinted = null;
    function relight() { const r = sky.rain; if (lit === r) return; lit = r; Life.light(hour, light); if (r > 0) { const g = mix(0.72, 0.3, light.night); light.top = light.top.map((c, i) => mix(c, g * [0.78, 0.86, 1][i], r * 0.8)); light.low = light.low.map((c, i) => mix(c, g * [1.05, 1.1, 1.2][i], r * 0.8)); light.light = light.light.map((c, i) => c * mix(1, [0.8, 0.86, 0.93][i], r)); light.fog = light.low; light.glitter *= 1 - r * 0.8; light.dark = [...light.dark.slice(0, 3), light.dark[3] * (1 - r * 0.6)]; } }

    // ---------- The camera: v = how many units of land fit across the short side of the screen ----------
    const NEAR = 5, HOME = 15; let v = 90, tx = 0, tz = 4, vx = 0, vz = 0, goal = null, ride = null, whole = 90, upright = true, back = null, face = null;   // face: who she is looking at from very close
    const PAD = { x: 46, z0: -72, z1: 79 }, far = () => Math.max(0, Math.min(1, Math.log(v / HOME) / Math.log(whole / HOME))), mid = () => (upright ? 2 : 3), away = () => v > whole * 0.7;
    // what floats over the top of the land (the round buttons): signs and the camera's middle keep clear of it
    const cover = () => { const b = document.querySelector('.topbar'); if (!b) return 0; const r = root.getBoundingClientRect(); return Math.max(0, Math.min(120, b.getBoundingClientRect().bottom - r.top)); };
    function shape() {
      const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight), was = away() || !cam.w || cam.w < 2, k = Math.min(devicePixelRatio || 1, 2) * STEPS[level].res, cv = paint.gl.canvas;
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); cam.w = w; cam.h = h; cam.k = k; cam.top = cover(); upright = h >= w;
      whole = upright ? Math.max(106, (146 * w) / (h - 96 - cam.top * 0.6)) : Math.max(80, (118 * h) / Math.max(200, w - 140)); if ((was && !goal) || v > whole) v = whole; signs.forEach((s) => { s.w = 0; }); dirty = true;
    }
    function look(jump) {
      const f = far(), close = Math.max(0, Math.min(1, Math.log(HOME / v) / Math.log(HOME / NEAR)));
      cam.pitch = mix(mix(0.4, 0.2, close), upright ? 0.98 : 0.64, ss(0, 1, f * 1.08)); cam.fov = upright ? mix(0.86, 0.46, f) : mix(0.66, 0.5, f);
      const half = Math.tan(cam.fov / 2); cam.dist = upright ? (v * cam.h) / cam.w / (2 * half) : v / (2 * half);
      cam.curve = mix(0.0052, 0, ss(0.05, 0.85, f)); cam.off = upright ? mix(-0.1, 0, f) + (70 / cam.h) * mix(0.3, 1, f) - (cam.top / cam.h) * mix(0.3, 0.7, f) : mix(mix(-0.27, -0.1, close), -0.02, ss(0.3, 0.75, f)) - (cam.top / cam.h) * 0.5;
      cam.x = tx; cam.z = tz; const y = Math.max(0, built.height(tx, tz)) * mix(1, 0.2, f) + close * 1.25; cam.y += (y - cam.y) * (jump || calm() ? 1 : 0.12); paint.aim(); W.at[0] = tx; W.at[1] = tz; W.v = v; W.camY = cam.y;
    }
    const keep = () => { const free = 1 - far(), lx = Math.max(2, PAD.x * Math.min(1, free * 2.2)), a = mix(mid(), PAD.z0, Math.min(1, free * 2)), b = mix(mid(), PAD.z1, Math.min(1, free * 2)); tx = Math.max(-lx, Math.min(lx, tx)); tz = Math.max(a, Math.min(b, tz)); };
    // A trip: it rises a little on the way when it goes far. → true when it gets there, false when she takes the map in her hands
    function flyTo(x, z, to, ms, region) {
      stop(); rising = false; const d = Math.hypot(x - tx, z - tz); touched = W.now; if (region !== undefined) tellAt(region);
      if (!awake) { tx = x; tz = z; v = to; return Promise.resolve(true); }
      return new Promise((ok) => { goal = { x0: tx, z0: tz, v0: v, x, z, v: to, t0: W.now, ms: calm() ? 1 : ms || 700 + d * 14, up: Math.max(0, Math.min(whole - Math.max(v, to), d * 0.5)), ok, region }; dirty = true; });
    }
    function stop() { if (goal) { const g = goal; goal = null; g.ok(false); } ride = null; face = null; W.riding = false; vx = vz = 0; }
    // the region of a place: the nearest middle, or the nearest house that has moved in (a house by the border is still of its own region)
    const landAt = (x, z) => { let b, d = 1e9; for (const g of REGIONS) { const e = Math.hypot(g.at[0] - x, g.at[1] - z); if (e < d) { d = e; b = g; } } for (const t of homes.values()) { const e = Math.hypot(t.x - x, t.z - z) + 3; if (e < d) { d = e; b = regionBy(t.region); } } return b; };
    const under0 = () => landAt(tx, tz);
    let told = null; const tellAt = (id) => { if (id !== told) { told = id; island.at(id); } };
    const where = () => { const w = goal && goal.region !== undefined ? !goal.region : away(); return { region: w ? '' : (goal && goal.region) || under0().id, whole: w }; };
    // a place → [x, z, how near]
    const doorOf = (t) => (upright ? [t.x, t.z + 1.6, 16.5] : [t.x, t.z - 0.6, 24]), frontOf = (t) => [t.x, t.z + (upright ? 3.4 : 4.6), upright ? 25 : 19];
    function viewOf(g) { // a region is seen from where all the houses that have moved in fit, with none cut at an edge
      const hs = [...homes.values()].filter((t) => t.region === g.id); if (!hs.length) return [g.at[0], g.at[1] + 1, upright ? g.view * 0.8 : g.view * 0.66];
      const xs = [...hs.map((t) => t.x), g.at[0]], zs = [...hs.map((t) => t.z), g.at[1]], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, deep = z1 - z0;
      const wide = Math.max(...hs.map((t) => 2 * (Math.abs(t.x - cx) + 7.5 + Math.max(0, t.z - cz) * 0.24)));   // what is nearer to her needs more room
      return [cx, cz + 1, upright ? Math.max(g.view * 0.8, Math.min(56, wide)) : Math.max(g.view * 0.66, Math.min(44, Math.max(wide / 1.5, deep + 12)))];
    }
    function spotOf(place) {
      if (place.corner) { const t = homes.get(place.corner); if (t) return { to: doorOf(t), region: t.region, t }; const c = corners.find((x) => x.id === place.corner), p = c && Land.plot(c.shelf, c.plot); if (p) return { to: [p.x, p.z + 2, 24], region: p.region }; }
      if (place.wonder === 'lighthouse') { const g = still.find((t) => t.piece === 'lighthouse') || { x: 35, z: -67 }; return { to: [g.x - 0.6, g.z - 3, upright ? 22 : 17], region: 'far' }; };
      if (place.wonder === 'train') { const e = crowd.train.cars[0]; return { to: e ? [e.x - 1.6, e.z - 1, 21] : [Land.RAILS.station[0] + 3.4, Land.RAILS.station[1] - 1, 21], region: 'poble' }; }
      const g = regionBy(place.region) || REGIONS.find((r) => r.shelf && r.shelf === place.region); if (g) return { to: viewOf(g), region: g.id };
      return { to: [0, mid(), whole], region: '' };
    }
    const visit = (g) => { hush(); return flyTo(...viewOf(g), 0, g.id); };
    function go(place) { hush(); const s = spotOf(place); if (s.t) setOff(s.t); const trip = flyTo(...s.to, 0, s.region); if (s.t) atDoor(s.t); return trip; }
    const atDoor = (t) => { face = { x: t.x, z: t.z + 8.4, wide: 10, corner: t.corner }; };   // nothing of the neighbours stands before her prizes
    // towards a door: it remembers where she was, to bring her back afterwards
    function setOff(t) { if (!back || back.corner !== t.corner) back = { corner: t.corner, tx, tz, v, region: where().region }; island.going(t.corner); }
    async function enter(t) { hush(); setOff(t); if (await flyTo(...doorOf(t), 750, t.region)) island.enter(t.corner); }

    // ---------- The finger ----------
    // how long a tap lasted is told by the finger itself (e.timeStamp): on a busy phone its events come late, and together
    const fingers = new Map(); let down = null, touched = 0, pinch = null, moved = false, lastTap = null;
    const spotAt = (e) => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointerdown', (e) => { if (!awake || !paint) return; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* a finger already up */ } const [x, y] = spotAt(e); fingers.set(e.pointerId, [x, y]); touched = clock(); vx = vz = 0; if (fingers.size === 1) { down = { x, y, t: e.timeStamp }; moved = false; } else { moved = true; pinch = null; stop(); } if (M.audio) M.audio(); });
    stage.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId); if (!f || !awake || !paint) return; const [x0, y0] = f, [x, y] = spotAt(e); touched = clock(); dirty = true;
      if (fingers.size === 1) {
        if (!moved && Math.hypot(x - down.x, y - down.y) < 9) return; if (!moved) { moved = true; f[0] = x; f[1] = y; stop(); return; }
        const a = paint.toLand(x0, Math.max(y0, 60)), b = paint.toLand(x, Math.max(y, 60)); let dx, dz; if (a && b) { dx = a.x - b.x; dz = a.z - b.z; } else { const u = v / Math.min(cam.w, cam.h); dx = (x0 - x) * u; dz = (y0 - y) * u * 1.6; }
        const cap = v * 0.16; dx = Math.max(-cap, Math.min(cap, dx)); dz = Math.max(-cap, Math.min(cap, dz)); tx += dx; tz += dz; const dt = Math.max(8, clock() - (f[2] || clock() - 16)); f[2] = clock(); vx = mix(vx, (dx / dt) * 1000, 0.5); vz = mix(vz, (dz / dt) * 1000, 0.5); keep();
      }
      f[0] = x; f[1] = y;
      if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (pinch) zoomAt(mx, my, pinch.d / d, pinch.mx, pinch.my); pinch = { d, mx, my }; }
    });
    function zoomAt(mx, my, k, ox = mx, oy = my) { const a = paint.toLand(ox, oy); v = Math.max(NEAR, Math.min(whole, v * k)); look(); const b = paint.toLand(mx, my); if (a && b) { const cap = v * 0.2; tx += Math.max(-cap, Math.min(cap, a.x - b.x)); tz += Math.max(-cap, Math.min(cap, a.z - b.z)); } keep(); look(); touched = clock(); dirty = true; }
    const lift = (e) => { if (!fingers.delete(e.pointerId) || !awake || !paint) return; pinch = null; if (e.type === 'pointerup' && !moved && down && e.timeStamp - down.t < 700) tap(...spotAt(e)); if (fingers.size) { moved = true; vx = vz = 0; } else if (clock() - touched > 90 || calm()) vx = vz = 0; };
    stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
    stage.addEventListener('wheel', (e) => { e.preventDefault(); if (!awake || !paint) return; stop(); zoomAt(...spotAt(e), Math.exp(e.deltaY * 0.0016)); }, { passive: false });
    window.addEventListener('keydown', (e) => { if (!awake || !paint || e.altKey || e.ctrlKey || e.metaKey || !(document.activeElement === document.body || root.contains(document.activeElement))) return; const s = v * 0.18, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { e.preventDefault(); flyTo(tx + k[0], tz + k[1], v, 260); } if (e.key === '+') flyTo(tx, tz, Math.max(NEAR, v * 0.7), 300); if (e.key === '-') flyTo(tx, tz, Math.min(whole, v * 1.4), 300); });

    const scale = (t) => (t.size || 1) * (t.home && t.corner ? mix(1, bigger(), far()) : t.plot ? mix(1, 1.15, far()) : t.prize && t.group ? mix(1, 1.25, far()) : t.site || t.piece === 'lighthouse' ? mix(1, 1.2, far()) : 1) * (t.balloon ? mix(0.42, 1.9, far()) : 1) * (t.car && t.prize ? 0.74 : 1);
    // What is under the finger: the smallest thing that she can see there, with room for a child's finger
    function under(px, py) {
      let best = null, score = 1e9, door = null, bh = 0; const high = v > whole * 0.72;
      for (const t of [...shown, ...live]) {
        const p = P[t.piece] || {}, verb = t.tapAs || (t.home && t.corner ? 'corner' : t.prize ? 'prize' : p.tap); if (!verb || t.ghost || t.hidden) continue;
        if (high && ((!p.big && !t.today && !t.balloon && !t.cloud && !t.home && !t.train && !t.prize) || t.plot)) continue;
        const a = t.a; if (!a) continue; const k = scale(t), s = paint.toScreen(t.x, t.y, t.z); if (s.d < 1) continue;
        const w = Math.max(a.w * k * s.s * (t.cloud ? 0.7 : 0.86), 30), h = Math.max(a.h * k * s.s, 34), m = t.mid ? h / 2 : 0; if (Math.abs(px - s.x) > w / 2 || py > s.y + m + 5 || py < s.y + m - h) continue;
        if (t.cloud && s.d < cam.dist * 0.62) continue; if (t.fade < 0.4) continue;
        const who = t.animal || t.prize || t.today || t.folk || t.train, q = (who ? 0.25 : 1) * w * h * (1 + Math.hypot(px - s.x, py - (s.y + m - h / 2)) / (w + h)) - t.z * 2; if (t.home && t.corner) door = t; if (q < score) { score = q; best = t; bh = h; }
      }
      // a building goes before the flowers at its feet and before what is behind it
      if (door && best !== door && !(best.animal || best.prize || best.today || best.folk || best.train || best.balloon) && (bh < 40 || best.z < door.z - 0.5)) return door;
      return best;
    }
    function tap(px, py) {
      rising = false; dirty = true; const top = [...signs].reverse().find((s) => s.on && Math.abs(px - s.px) < s.w / 2 && py > s.py && py < s.py + s.h); if (top && (top.corner || top.gift)) W.voice('pop'); if (top) { top.fn(); return; } hush();   // a corner's name is always its door
      const t = under(px, py), again = lastTap && lastTap.t === t && W.now - lastTap.at < 6000; lastTap = { t, at: W.now };
      if (t) {
        if (t.home && t.corner) { W.move(t, 'squash'); W.voice('pop'); if (v > 57) { setOff(t); back.v = v; flyTo(...frontOf(t), 0, t.region); atDoor(t); } else enter(t); return; }
        if (t.surprise) { mark(); }
        if (v > 60 && (t.prize || t.folk)) { act(t); flyTo(t.x, t.z, 22, 0, regionAt(t.x, t.z)); return; }
        act(t); if (t.car && t.prize && !W.riding) { W.ride(t); return; }
        if (again && (t.prize || t.folk || t.animal) && !t.car && v > NEAR * 1.5) closer(t); return;
      }
      const g = paint.toLand(px, py); if (!g || (far() < 0.5 && py < cam.h * (1 - light.horizon) - 6)) { wink = W.now; W.voice('hello'); return; }   // the sky: the sun or the moon turns round
      if (v > whole * 0.72) { let b, d = 1e9; REGIONS.forEach((r) => r.land.forEach((c) => { const e = Math.hypot(g.x - c[0], g.z - c[1]) - c[2]; if (e < d) { d = e; b = r; } })); if (d < 3) { W.voice('hello'); visit(b); return; } }
      if (built.height(g.x, g.z) > light.snow) { W.voice('pop'); for (let i = 0; i < 9; i++) crowd.bit('flake', g.x, built.height(g.x, g.z) + 0.6, g.z, { vx: (Math.random() - 0.5) * 7, vy: 3 + Math.random() * 4, g: 8, size: 1.2, ms: 1200 }); return; }
      if (crowd.train.cars.length && built.rails.some((r) => Math.hypot(r[0] - g.x, r[2] - g.z) < 1.4)) { W.voice('steam'); crowd.train.cars.forEach((c, i) => W.after(i * 90, () => W.move(c, 'hop'))); return; }   // on the rails, the train whistles from wherever it is
      W.sprout(g.x, g.z); if (built.height(g.x, g.z) > 0.4) W.voice('pop');
    }
    const regionAt = (x, z) => landAt(x, z).id;
    // the second tap on somebody brings her face to face
    const closer = (t) => { t.busy = W.now + 2600; t.wait = 3; flyTo(t.x, t.z + 0.2, upright ? NEAR * 1.25 : NEAR * 1.2, 900); face = t; };
    function act(t) { const [verb, arg] = (t.tapAs || (t.prize ? 'prize' : P[t.piece].tap)).split(':'); if (verb === 'beam' || (verb === 'build' && t.piece === 'lighthouse')) island.wonder('lighthouse'); else if (t.wonder) island.wonder(t.wonder); if (Life.VERBS[verb]) Life.VERBS[verb](t, arg, W); }

    // ---------- Signs over the land (few words, big letters) ----------
    const signs = []; let bubble = null; const HAND = '<span class="i-hand" aria-hidden="true">👆</span>', esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const sign = (cls, html, x, y, z, show, fn) => { const el = document.createElement('button'); el.type = 'button'; el.className = cls; el.innerHTML = html; el.onclick = fn; el.tabIndex = -1; hud.append(el); const s = { el, x, y, z, show, on: null, cls, fn }; signs.push(s); return s; };
    function labels() {
      signs.splice(0).forEach((s) => s.el.remove()); bubble = null; const hint = island.hint ? island.hint() : '', gifts = corners.filter((c) => c.gift && homes.has(c.id)).sort((a, b) => (b.id === lead) - (a.id === lead)), inside = (id, g) => { const t = homes.get(id); return t && t.region === g.id; };
      for (const g of REGIONS) { const s = g.shelf && (window.MELLIS_SHELVES || []).find((x) => x.id === g.shelf); sign(`i-sign${s ? '' : ' small'}`, `${s ? `<i>${s.icon}</i>` : ''}<b>${esc(M.t(g.name))}</b>${hint && inside(hint, g) ? HAND : ''}`, g.at[0], built.height(g.at[0], g.at[1]) + (g.id === 'far' ? 1 : 2), g.at[1] + (g.id === 'drac' || g.id === 'serra' ? 5 : 6), away, () => { W.voice('hello'); visit(g); }).g = g; }
      for (const t of homes.values()) { const c = t.c; sign('i-plate', `<b>${esc(nameOf(c))}</b><span><u style="width:${(c.have / (c.total || 1)) * 100}%"></u></span>${hint === c.id ? HAND : ''}`, t.x, t.y, t.z + 0.9, () => !ride && (!face || !face.corner || face.corner === t.corner) && v < 58 && v > 9 && Math.abs(t.x - tx) < v * (upright ? 0.5 : 0.9) && Math.abs(t.z - tz) < v * 0.6 && t.near3, () => enter(t)).corner = t; }
      const hi = !gifts.length && live.find((t) => t.prize && t.newest); if (hi) { const s = sign('i-hi', `<b>👋</b>`, 0, 0, 0, () => v > 34 && !hi.hidden, () => { act(hi); flyTo(hi.x, hi.z, 20, 0, regionAt(hi.x, hi.z)); }); s.t = hi; s.el.setAttribute('aria-label', M.t(hi.name || { ca: 'Hola!', es: '¡Hola!', en: 'Hello!' })); }
      gifts.forEach((c, i) => { const s = sign(`i-parcel${i ? ' more' : ''}`, `<span class="i-ray"></span><span class="i-box">${window.WorldArt ? WorldArt.parcel(c.gift === true ? 2 : c.gift) : '🎁'}</span>${i ? '' : HAND}`, 0, 0, 0, () => true, () => open(c.id)); s.gift = homes.get(c.id); s.el.setAttribute('aria-label', '🎁 ' + nameOf(c)); });
      if (surprise) { const { def, t } = surprise; sign('i-found', `<i>${def.icon}</i>`, def.at[0], 3, def.at[1], () => !found && !rising && v > 30 && (away() || Math.hypot(def.at[0] - tx, def.at[1] - tz) < v * 0.6) && !gifts.length && !carry, () => { mark(); W.voice('party'); flyTo(def.at[0], def.at[1], 34).then((ok) => { if (ok) say(t, M.t(def.name), ''); }); }).el.setAttribute('aria-label', M.t(def.name)); }
      dirty = true;
    }
    // ---------- The parcel: the twins' balloon brings it down to a door, and there it waits, over everything ----------
    let carry = null, lead = ''; // lead: the corner whose parcel is the great one; the others that wait are small, and only where they are
    const giftAt = (t) => { // where it is now: under the balloon, falling, or at the door
      const x = t.x + 5.4, z = t.z + 10.4, y = Math.max(0, built.height(x, z)); if (!carry || carry.t !== t) return [x, y, z];
      const q = (W.now - carry.t0) / carry.ms; if (q < 0.86) { const b = W.balloon; return [b.x, b.y - 7.4 * scale(b), b.z]; }
      const k = Math.min(1, (q - 0.86) / 0.14), [bx, by, bz] = carry.from || (carry.from = [W.balloon.x, W.balloon.y - 7.4 * scale(W.balloon), W.balloon.z]); return [mix(bx, x, k), mix(by, y, k * k), mix(bz, z, k)];
    };
    async function open(id) { const t = homes.get(id); if (!t) return; if (id !== lead) { lead = id; labels(); } if (v > 34 || Math.hypot(t.x - tx, t.z - tz) > v * 0.7) { W.voice('hello'); if (!(await flyTo(...frontOf(t), 0, t.region))) return; } if (island.gift) island.gift(id); else enter(t); }
    async function bring(id) { // → true when it is down, false if she took the map in her hands meanwhile
      if (!ready) await readyP; if (!homes.has(id)) { corners = island.corners(); ask(); } const t = homes.get(id); if (!t || !paint) return false; lead = id; labels(); const [x, z, to] = frontOf(t); rising = false;
      if (calm() || !awake) return flyTo(x, z, to, 0, t.region);
      const ms = 5200; carry = { t, t0: W.now, ms, a: [t.x - 26, t.z - 22], from: null }; W.voice('hello'); const there = await flyTo(x, z, to, ms * 0.62, t.region); if (!there) { carry = null; dirty = true; return false; }
      await new Promise((ok) => W.after(ms * 0.38 + 60, ok)); carry = null; W.voice('pop'); const g = giftAt(t); for (let i = 0; i < 12; i++) W.after(i * 20, () => crowd.bit('star', g[0], g[1] + 1, g[2] + 0.2, { vx: (Math.random() - 0.5) * 9, vy: 3 + Math.random() * 5, g: 9, size: 1.2, ms: 1100 })); dirty = true; return !goal;
    }
    const pathOf = () => { const c = carry, q = Math.min(1, (W.now - c.t0) / (c.ms * 0.8)), e = 1 - (1 - q) * (1 - q), t = c.t; return [mix(c.a[0], t.x + 5.4, e), Math.max(0, built.height(t.x, t.z)) + mix(30, 12.5, e), mix(c.a[1], t.z + 10, e)]; };
    function say(t, text, icon) { hush(); bubble = sign('i-say', `${icon ? `<i>${icon}</i>` : ''}<b>${esc(text)}</b>`, t.x, t.y, t.z, () => true, () => hush()); bubble.t = t; bubble.till = W.now + 3200; dirty = true; }
    function hush() { if (bubble) { bubble.el.remove(); signs.splice(signs.indexOf(bubble), 1); bubble = null; } }
    function placeSigns() {
      if (bubble && W.now > bubble.till) hush();
      const over = under0().id; if (v < 60) [...homes.values()].map((t) => [t, Math.hypot(t.x - tx, t.z - tz)]).sort((a, b) => a[1] - b[1]).forEach(([t, d], i) => { t.near3 = v < 34 ? i < 3 : t.region === over; });   // near, three names of corners; from higher, those of the region under her
      hud.classList.toggle('ask', clock() - touched > 4200 && !goal && !carry);
      const top0 = (cam.top || 0) + 4, faces = v < 60 ? live.filter((t) => t.prize && t.a && !t.hidden && !t.sea).map((t) => { const p = paint.toScreen(t.x, t.y, t.z), k = scale(t) * p.s; return [p.x - t.a.w * k * 0.42, p.y - t.a.h * k, p.x + t.a.w * k * 0.42, p.y]; }) : [];
      // what a sign must not cover, and how much it matters: other signs, the faces of her prizes, the buildings
      const taken = faces.map((b) => [...b, 3]); if (away()) for (const t of homes.values()) if (t.a) { const p = paint.toScreen(t.x, t.y, t.z), k = scale(t) * p.s; taken.push([p.x - t.a.w * k * 0.44, p.y - t.a.h * k * 0.9, p.x + t.a.w * k * 0.44, p.y + 16, 1]); }
      const side = upright ? 6 : 68, foot = cam.h - (upright ? 82 : 6); for (const s of signs) if (s.gift) parcel(s, taken);
      for (const s of signs) {
        let on = s.show(); const t = s.t, c = s.corner; if (s.gift) continue;
        const p = !on ? null : t ? paint.toScreen(t.x, t.y, t.z, (t.a ? t.a.h * scale(t) : 3) * (t.mid ? 0.5 : 1)) : c ? paint.toScreen(c.x, c.y, c.z, c.a ? c.a.h * scale(c) : 12) : paint.toScreen(s.x, s.y, s.z);
        if (on && (s.g && (p.y > cam.h + 6 || p.y < -30) || s.cls === 'i-found' && (p.x < 8 || p.x > cam.w - 8 || p.y < 40 || p.y > cam.h - 8))) on = false; const turn = () => { if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); s.el.tabIndex = on ? 0 : -1; } }; if (!on) { turn(); continue; }
        if (!s.w) { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; }
        // where it would like to be: over a head, over a roof, over its place; sideways the names of the edges step out over the sea
        let x = p.x, y = t ? p.y - s.h : c ? p.y - s.h * 0.8 : s.cls === 'i-found' ? p.y - 84 : p.y; if (!upright && s.g) x += Math.max(-1, Math.min(1, (s.x + 2) / 14)) * s.w * 0.4; if (s.cls === 'i-hi') x += s.w * 0.4;
        x = Math.max(s.w / 2 + side, Math.min(cam.w - s.w / 2 - side, x)); y = Math.max(top0, Math.min(foot - s.h, y));
        // …and where there is room: the nearest place that covers the least, and it does not jump for little
        if (s !== bubble) { let low = 1e9, best = null; for (const d of ROOM) { if ((s.g || c) && (Math.abs(d[0]) > 30 || Math.abs(d[1]) > 60)) continue; const X = x + d[0], Y = y + d[1]; if (Y < top0 || Y + s.h > foot || X - s.w / 2 < side || X + s.w / 2 > cam.w - side) continue; let bad = (Math.abs(d[0]) + Math.abs(d[1])) * (s.g ? 14 : 8); for (const b of taken) bad += Math.max(0, Math.min(X + s.w / 2 + 3, b[2]) - Math.max(X - s.w / 2 - 3, b[0])) * Math.max(0, Math.min(Y + s.h, b[3]) - Math.max(Y, b[1])) * b[4]; if (d === s.room) bad = bad * 0.75 - 60; if (bad < low) { low = bad; best = d; } } if (best) { s.room = best; x += best[0]; y += best[1]; }
          // a corner's name that would lie on another one waits until she comes nearer
          if (c && v >= 34) { let lies = 0; for (const b of taken) if (b[4] > 6) lies += Math.max(0, Math.min(x + s.w / 2, b[2]) - Math.max(x - s.w / 2, b[0])) * Math.max(0, Math.min(y + s.h, b[3]) - Math.max(y, b[1])); if (lies > s.w * s.h * (s.on ? 0.14 : 0.05)) on = false; } }
        turn(); if (!on) continue;
        taken.push([x - s.w / 2, y, x + s.w / 2, y + s.h, 14]); s.px = x; s.py = y; s.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0)`;
      }
    }
    const ROOM = [[0, 0], [0, 18], [0, -18], [0, 34], [0, -34], [0, 52], [0, -52], [0, 60], [0, -60], [0, 74], [0, -74], [-28, 0], [28, 0], [-28, 34], [28, 34], [-28, -34], [28, -34], [0, 98], [0, -98], [-56, 0], [56, 0], [-56, 40], [56, 40], [-56, -40], [56, -40], [-56, 90], [56, 90], [-56, -90], [56, -90], [0, 130], [0, -130]];

    // The parcel, over everything; when its door is out of sight it waits at that edge of the screen
    function parcel(s, taken) {
      const up = carry && carry.t === s.gift, q = up ? (W.now - carry.t0) / carry.ms : 1, [x, y, z] = giftAt(s.gift), p = paint.toScreen(x, y, z), big = Math.max(0.62, Math.min(1.1, p.s / 13)) * (s.cls.includes('more') ? 0.75 : up ? mix(0.62, 1, Math.max(0, Math.min(1, (q - 0.86) / 0.14))) : 1), w = 96 * big, side = upright ? 4 : 66, X = p.d < 1 ? cam.w / 2 : p.x, Y = p.d < 1 ? cam.h : p.y;
      const px = Math.max(w / 2 + side, Math.min(cam.w - w / 2 - side, X)), py = Math.max((cam.top || 0) + w, Math.min(cam.h - (upright ? 84 : 8), Y)); const far = Math.hypot(px - X, py - Y) > 30; s.el.classList.toggle('edge', far); s.on = !(far && (up || s.cls.includes('more'))); s.el.classList.toggle('on', s.on); s.el.tabIndex = s.on ? 0 : -1; s.el.classList.toggle('air', !!up);
      s.px = px; s.py = py - w; s.w = w; s.h = w; taken.push([px - w / 2, py - w, px + w / 2, py, 8]); s.el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%) scale(${big.toFixed(3)})`;
    }

    // ---------- One picture ----------
    const o = {}, pose = {}, air = [], rgbs = {}, rgb = (h) => (rgbs[h] = rgbs[h] || [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
    let dt = 0, wink = -1e9; const spin = () => { const q = (W.now - wink) / 1100; return q < 1 ? q * q * (3 - 2 * q) * Math.PI * 2 : 0; };
    const plainly = (more) => Object.assign(o, { sway: 0, flip: false, mid: true, shadow: 0, r: 1, g: 1, b: 1, flash: 0, glass: false, clear: false, ax: 0, ay: 0, rot: 0, sq: 0, alpha: 1 }, more);
    function show(t) {
      const id = artId(t); if (t.on !== id) { t.on = id; t.a = null; } const a = t.a || (t.a = art[id]); if (!a) return; const now = W.now, still = calm(), p = (id !== t.piece && P[id]) || P[t.piece] || {}, k = scale(t), kw = k * (t.squeeze || 1); let alpha = 1, dy = t.lift || 0;
      o.sway = p.sway || 0; o.flip = !!t.flip; o.mid = !!(t.mid || p.mid); o.shadow = p.float || t.sea || p.flat || t.cloud || t.puddle ? 0 : 1; o.r = o.g = o.b = 1; o.flash = 0; o.glass = !!p.smoke || p.tap === 'house' || p.tap === 'spin' || p.tap === 'bell'; o.ax = o.ay = 0; o.rot = t.tilt || 0; o.sq = t.sq0 || 0; o.clear = !!(t.cloud || t.balloon);
      if (t.lit > now) o.flash = 0.12;
      if (t.move) { const m = Life.MOVES[t.move.kind], q = (now - t.move.t0) / m.ms; if (q >= 1) t.move = null; else { pose.dy = pose.rot = pose.sq = 0; m.f(q, pose); dy += pose.dy; o.rot += pose.rot; o.sq += pose.sq; if (q < 0.25) o.flash = 0.25 - q; } }
      else if (still) { /* nothing moves by itself */ } else if (p.float || t.sea) { dy += Math.sin(now / 900 + t.x) * 0.1; o.rot = Math.sin(now / 1300 + t.z) * 0.035; }
      else if (t.gait) { dy += Math.abs(Math.sin(t.gait)) * (t.prize ? 0.42 : t.piece === 'post' ? 0.04 : 0.12); o.rot = Math.sin(t.gait) * (t.piece === 'post' ? 0.02 : 0.06); if (t.prize) o.sq = Math.max(0, 0.12 - Math.abs(Math.sin(t.gait)) * 0.4); }
      else if (t.prize || p.big || t.home || t.folk) o.sq += Math.sin(now / 520 + t.x * 3) * (t.plot || t.home ? 0.012 : t.prize || t.folk ? 0.022 : t.piece === 'drac' ? 0.02 : 0);
      if (id === 'fire') o.sq += still ? 0 : Math.sin(now / 110) * 0.05;
      const s = paint.toScreen(t.x, t.y, t.z);
      if (t.cloud) { const f = far(); alpha = 0.94 * ss(mix(1.25, 0.5, f), mix(1.6, 0.75, f), s.d / cam.dist); if (t.wet > now) t.art = 'cloudWet'; else t.art = null; if (alpha < 0.02) return; }
      // from very close, what stands between her and the one she looks at becomes glass
      else if (v < 24 && t.z > tz + 0.8) { t.fade = ss(0.5, 0.78, s.d / cam.dist); alpha = t.fade; if (alpha < 0.02) return; } else t.fade = 1;
      const veil = face && t !== face && t.z > face.z + 0.2 && Math.abs(t.x - face.x) < (a.w * k + (face.wide || 2.6)) / 2 && !t.cloud && !(face.corner && t.corner === face.corner) && !(face.corner && a.h * k < 2) ? 1 : 0; if (veil || t.veil > 0.01) { t.veil = still ? veil : (t.veil || 0) + (veil - (t.veil || 0)) * Math.min(1, dt * 5); alpha *= 1 - t.veil * 0.92; }   // nobody stands in front of that one
      if (t.puddle) { alpha *= sky.wet; t.ghost = sky.wet < 0.4; if (sky.wet < 0.02) return; }
      if (t.alpha != null) alpha *= t.alpha; if (t.angle != null) o.rot += t.angle; if (t.balloon) { o.shadow = 1; o.r = o.g = 1 + light.night * 0.75; o.b = 1 + light.night * 0.2; }
      // the lamps near by warm it up in the evening
      else if (light.night > 0.05 && !t.cloud && !t.sea) { if (t.warm == null || live.length > 0 && t.gait !== undefined) t.warm = t.home && t.corner ? 1 : built.warm(t.x, t.z); const q = t.warm * light.night; o.r = 1 + q * 0.95; o.g = 1 + q * 0.42; o.b = 1 - q * 0.22; }
      o.alpha = alpha; if (t.still) o.shadow = 0;
      const near = v < 30 && fine.of(id) || a; paint.put(near, t.x, t.y + dy, t.z, near.w * kw, near.h * k, o);
      const sq = o.sq, turn = o.rot;
      if (t.gold && art.crown) { const c = art.crown; o.shadow = 0; o.ax = -Math.sin(turn) * a.h * k; o.ay = Math.cos(turn) * a.h * k * (1 - sq) - 0.25 * k; paint.put(c, t.x, t.y + dy, t.z + 0.02, c.w * k, c.h * k, o); o.ax = o.ay = 0; if (!still && v < 60 && Math.random() < dt * 0.5) crowd.bit('spark', t.x + (Math.random() - 0.5) * 2.4, t.y + Math.random() * 3.4, t.z + 0.2, { size: 1.1, ms: 700 }); }
      if (t.kiteOf) { const h = t.kiteOf, x0 = h.x + (h.flip ? -0.75 : 0.75), y0 = h.y + 1.8, dx = t.x - x0, dyy = t.y - 0.8 - y0, len = Math.hypot(dx, dyy); plainly({ rot: Math.atan2(dyy, dx) - Math.PI / 2, alpha: 0.8 }); paint.put(art.line, (t.x + x0) / 2, (t.y - 0.8 + y0) / 2, t.z - 0.02, 0.1, len, o); }
      if (sky.rain > 0.3 && !t.guest && (t.folk || (t.prize && !t.sea && !t.orbit)) && !p.skips) { const u = art.paraigua, w = t.folk ? 1.25 : 1.5; plainly({ mid: false, alpha: alpha * ss(0.3, 0.6, sky.rain) }); paint.put(u, t.x + 0.3, t.y + dy + a.h * k * 0.74, t.z - 0.03, u.w * w, u.h * w, o); }
      if (p.parts && !t.site) for (const c of p.parts) { const b = art[c.piece], boost = t.boost ? Math.max(0, 1 - (now - t.boost) / 3200) : 0; t.spin = (t.spin || 0) + dt * (c.spin * (light.wind || 0) + boost * 13); o.rot = -t.spin; o.ax = (c.at[0] / U) * k; o.ay = (c.at[1] / U) * k * (1 - sq); o.mid = true; o.sway = 0; o.sq = 0; o.glass = false; paint.put(b, t.x, t.y + dy, t.z + 0.05, b.w * k, b.h * k, o); }
      if (t.piece === 'drac') { const open = t.awake > now && Math.sin(now / 400) < 0.985, b = art[open ? 'dracEyes1' : 'dracEyes0']; o.shadow = 0; paint.put(b, t.x, t.y + dy, t.z + 0.05, b.w * k, b.h * k, o); if (!open && !still && Math.random() < dt * 0.7) crowd.bit('zzz', t.x + 0.6, t.y + 3.4, t.z + 0.5, { vx: 0.5, vy: 1, size: 1.5, grow: 0.8, ms: 2300 }); }
      if (p.smoke && light.top[0] < 0.6 && Math.random() < dt * 0.25 && v < 60 && !still) W.smoke(t);
      if (id === 'fire' && !still && v < 60 && Math.random() < dt * 5) crowd.bit('spark', t.x + (Math.random() - 0.5) * 1.6, t.y + 2.4, t.z + 0.1, { vx: (Math.random() - 0.5), vy: 2.6, size: 0.9, ms: 1300 });
      // the lamps
      const lamps = t.lamps || t.glow || p.lamps, on = lamps && (light.night > 0.25 + (hash(t.piece + t.x) % 50) / 140 || t.lit > now || id === 'fire' || (sky.rain > 0.5 && t.home));
      if (on) { const pow = Math.max(light.night, t.lit > now ? 0.8 : id === 'fire' ? 0.55 : sky.rain * 0.5) * (still ? 0.74 : 0.72 + 0.04 * Math.sin(now / 160 + t.x * 7));
        for (const [lx, ly, r, col] of lamps) { const c = col ? rgb(col) : [1, 0.74, 0.34], q = (r / U) * 2.9 * k * mix(1, t.still ? 1.9 : homes.size > 10 ? 0.8 : 1.3, far()); plainly({ r: c[0], g: c[1], b: c[2], alpha: alpha * pow * (col && !still ? 0.9 + 0.35 * Math.sin(now / 420 + lx) : 1), ax: ((t.flip ? -lx : lx) / U) * kw, ay: (ly / U) * k }); paint.put(paint.GLOW, t.x, t.y + dy, t.z + 0.1, q, q, o); } }
      if (p.beam && !t.site && (light.night > 0.4 || t.beam > now)) { const b = p.beam, an = still ? 0.4 : now / 1500, c = Math.cos(an), len = 34 * Math.abs(c) + 2, pw = Math.max(light.night, t.beam > now ? 0.8 : 0); plainly({ rot: c < 0 ? Math.PI : 0, g: 0.93, b: 0.66, alpha: 0.6 * pw, ax: (b[0] / U) * k + (c < 0 ? -len / 2 : len / 2), ay: (b[1] / U) * k }); paint.put(paint.BEAM, t.x, t.y, t.z + 0.1, len, 8, o); if (Math.sin(an) > 0.6) { const q = 9 * (Math.sin(an) - 0.6) * 2.5 + 2; o.ax = (b[0] / U) * k; o.rot = 0; paint.put(paint.GLOW, t.x, t.y, t.z + 0.12, q, q, o); } }
    }
    function showBit(b) {
      const k = (W.now - b.t0) / b.ms, a = art[b.piece]; if (!a) return; let s = b.size * (b.grow ? 1 + k * b.grow : 1); const al = (b.alpha == null ? 1 : b.alpha) * ss(0, b.grow ? 0.5 : 0.22, 1 - k); if (b.bloom) s *= Math.min(1.15, k * 26);
      plainly({ sway: b.bloom ? 1 : 0, flip: !!b.flip, mid: !b.bloom && b.peep == null, shadow: b.bounce ? 0.8 : 0, flash: b.piece === 'spark' || b.piece === 'star' ? 0.3 : 0, rot: b.rot, sq: b.flap ? Math.sin(W.now / b.flap) * 0.32 : 0, alpha: al }); paint.put(a, b.x, b.y, b.z, a.w * s, a.h * s, o);
      if (b.lamp) { plainly({ r: 1, g: 0.7, b: 0.3, alpha: al * 0.6 }); paint.put(paint.GLOW, b.x, b.y, b.z + 0.02, 3.2, 3.2, o); }
    }
    function showBalls() { const a = art.ball; for (const g of crowd.groups) if (g.ball && a) { plainly({ rot: g.ball[3], shadow: 1 }); paint.put(a, g.ball[0], g.ball[1], g.ball[2], a.w * 1.5, a.h * 1.5, o); } }
    // what falls in this season or this feast, only near her; and the rain
    function showAir() {
      if (calm()) return; const s = (feast && feast.air) || Year.SEASONS[state.season].air, R = v * 0.85, few = STEPS[level].share, rnd = Math.random;
      if (s && v < 60 && !(s.where === 'night' && light.night < 0.4) && sky.rain < 0.3) {
        const kinds = [s.piece, ...(s.more || [])]; if (!air.length) for (let i = 0; i < s.n * few; i++) air.push({ x: tx + (rnd() - 0.5) * R * 2, y: cam.y + rnd() * 12, z: tz + (rnd() - 0.8) * R * 2, w: rnd() * 6, s: 0.7 + rnd() * 0.6, p: kinds[i % kinds.length] });
        for (const f of air) { const a = art[f.p]; f.y -= dt * s.fall * f.s; f.x += dt * (0.7 * light.wind + Math.sin(W.now / 900 + f.w) * 0.6); if (f.y < cam.y - 1) f.y = cam.y + 9 + rnd() * 5; if (f.y > cam.y + 16) f.y = cam.y; if (f.x > tx + R) f.x -= R * 2; if (f.x < tx - R) f.x += R * 2; if (f.z > tz + R * 0.4) f.z -= R * 2; if (f.z < tz - R * 1.6) f.z += R * 2;
          const al = s.where === 'high' ? 0.95 * ss(3, 6, built.height(f.x, f.z) + cam.y * 0.4) : ss(60, 45, v) * 0.95; if (al < 0.03 || !a) continue; const fly = f.p === 'butterfly'; plainly({ alpha: al, rot: fly || s.where === 'night' ? Math.sin(W.now / 500 + f.w) * 0.12 : W.now / 700 + f.w, sq: fly ? Math.sin(W.now / 80 + f.w) * 0.3 : 0 }); paint.put(a, f.x, f.y + (fly ? Math.sin(W.now / 400 + f.w) * 0.5 : 0), f.z, a.w * f.s * (s.size || 0.9), a.h * f.s * (s.size || 0.9), o); if (s.where === 'night') { plainly({ g: 0.7, b: 0.3, alpha: al * 0.5 }); paint.put(paint.GLOW, f.x, f.y, f.z, 3, 3, o); } }
      }
      if (sky.rain > 0.02) { const a = art.rainline, n = 120 * few * sky.rain, big = Math.max(1, v / 26); if (a) for (let i = 0; i < n; i++) { const h = (i * 0.618034) % 1, q = (i * 0.7548777) % 1, f = (W.now / 620 + h * 7) % 1; plainly({ rot: -0.09, alpha: 0.6 * sky.rain }); paint.put(a, tx + (h - 0.5) * R * 2.2 - f * big, cam.y + (1 - f) * 15 * big, tz + (q - 0.75) * R * 1.7, a.w * big, a.h * big, o); if (i % 5 === 0 && f > 0.8 && v < 40) { const x = tx + (q - 0.5) * R * 1.8, z = tz + (h - 0.7) * R * 1.5, e = art.splat; plainly({ mid: false, alpha: 0.7 }); paint.put(e, x, Math.max(0, built.height(x, z)), z, e.w, e.h, o); } } }
      if (weather === 'wind' && v < 60 && rnd() < dt * 0.5) crowd.bit('speed', tx - R, cam.y + 2 + rnd() * 7, tz - R * rnd(), { vx: 15, size: 1.1, ms: 1700, alpha: 0.7 });
    }
    const rainbow = () => { if (sky.bow > 0.02) { plainly({ mid: false, clear: true, alpha: sky.bow * 0.62 * (1 - light.night * 0.6) }); paint.put(paint.BOW, tx, cam.y - v * 0.04, tz - v * (upright ? 0.5 : 0.42), v * (upright ? 1.12 : 1.5), v * (upright ? 0.66 : 0.62), o); } };
    // the sun goes down behind the land, and the moon comes up
    function heavens() { const h = ((hour % 24) + 24) % 24, day = (h - 7) / 12, night = ((h < 12 ? h + 24 : h) - 20) / 10, H = light.horizon, R = 1 - H + 0.1, w = Math.min(cam.w, cam.h), dim = 1 - sky.rain * 0.85, now = calm() ? 0 : W.now;
      if (day > -0.08 && day < 1.08) { const sx = 0.8 - day * 0.56, sy = H + R * Math.sin(Math.max(-0.2, Math.min(1.1, day)) * Math.PI) * 0.46, rot = Math.sin(now / 2400) * 0.12 + spin(); plainly({ clear: true, rot, g: 0.8, b: 0.45, alpha: 0.5 * dim }); paint.sky(paint.GLOW, sx, sy, w * 0.62, o); plainly({ clear: true, rot, alpha: dim }); paint.sky(art.sun, sx, sy, w * 0.17, o); }
      if (night > 0 && night < 1) { const sx = 0.8 - night * 0.55, sy = H + R * Math.sin(night * Math.PI) * 0.5, rot = Math.sin(now / 2600) * 0.06 + spin(); plainly({ clear: true, rot, r: 0.6, g: 0.7, alpha: 0.45 * dim }); paint.sky(paint.GLOW, sx, sy, w * 0.55, o); plainly({ clear: true, rot, r: 2, g: 1.75, b: 1.1, alpha: dim }); paint.sky(art.moon, sx, sy, w * 0.14, o); } }

    let awake = false, last = 0, frames = 0, ready = false, dirty = true, lost = false, retry = 0, asked = 0;
    function frame(at) {
      asked = 0; if (!awake) return; asked = requestAnimationFrame(frame); if (document.hidden) return; if (lost) { again(); return; } if (!paint) return;
      // at rest the island breathes at 30 pictures a second; with "reduce motion", only when something changes
      const rest = clock() - touched > 5000 && !goal && !fingers.size && !ride; if ((rest || STEPS[level].gap) && at - last < 29) return;
      if (calm() && ready && !dirty && !goal && !fingers.size && !bits.length && !timers.length && !bubble && W.now - wink > 1200 && !shown.some((t) => t.move) && !live.some((t) => t.move)) { last = at; return; } dirty = false;
      const gap = at - last; last = at; const t0 = clock(); W.now = t0; dt = Math.min(0.05, gap / 1000); if (gap < 700 && !loading) { gaps.push(gap); if (gaps.length > 240) gaps.shift(); }
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i] && timers[i][0] <= t0) timers.splice(i, 1)[0][1]();
      Year.sky(weather, (t0 - born) / 1000, sky); if (calm()) { sky.rain = 0; sky.bow = sky.wet = weather === 'rain' ? 1 : 0; } relight(); light.time = calm() ? 8 : t0 / 1000;
      if (goal) { const g = goal, k = Math.min(1, (t0 - g.t0) / g.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; tx = mix(g.x0, g.x, e); tz = mix(g.z0, g.z, e); v = Math.exp(mix(Math.log(g.v0), Math.log(g.v), e)) + Math.sin(e * Math.PI) * g.up * 0.55; if (k >= 1) { goal = null; tellAt(g.region !== undefined ? g.region : where().region); setTimeout(() => g.ok(true)); } }
      else if (ride) { const q = 1 - Math.exp(-dt * 2.6); tx += (ride.x - tx) * q; tz += (ride.z - 0.6 - tz) * q; v += ((upright ? 21 : 17) - v) * q * 0.7; tellAt(under0().id); touched = t0; }
      else if (!fingers.size && Math.abs(vx) + Math.abs(vz) > 0.05) { tx += vx * dt; tz += vz * dt; const q = Math.exp(-dt * 3.4); vx *= q; vz *= q; keep(); } else if (!fingers.size && !rising) tellAt(where().region);
      if (!goal && !ride) keep(); look(); light.horizon = 0.5 + 0.5 * (Math.tan(cam.pitch) / Math.tan(cam.fov / 2) + cam.off) - mix(0.1, 0, far());
      if (ready) { if (!calm()) crowd.move(dt); crowd.moveBits(dt); }
      // from the back to the front, only what is on the screen
      paint.begin(); live.sort((a, b) => a.z - b.z);
      const zs = paint.toLand(cam.w / 2, cam.h + 30), zn = paint.toLand(cam.w / 2, 0), z1 = zs ? zs.z + 3 : 200, z0 = zn ? zn.z - 30 : -200, wide = (z) => (cam.dist + (tz - z)) * Math.tan(cam.fov / 2) * (cam.w / cam.h) * 1.12 + 8;
      if (ready) {
        if (light.horizon < 1.1) heavens(); let j = 0, q = 0, bow = false; const n = shown.length, m = live.length, zb = tz - v * 0.42;
        while (j < n || q < m) { const t = q >= m || (j < n && shown[j].z <= live[q].z) ? shown[j++] : live[q++]; if (!bow && t.z > zb) { bow = true; rainbow(); } if (t.hidden || t.z < z0 || t.z > z1 || (Math.abs(t.x - tx) > wide(t.z) && !t.cloud)) continue; show(t); }
        showBalls(); for (const b of bits) showBit(b); showAir();
      }
      paint.draw(light); placeSigns(); js.push(clock() - t0); if (js.length > 240) js.shift();
      // a phone that cannot keep up gets a softer picture, never a slower one
      if (frames % 12 === 6 && ready && !goal) fine.look();
      if (++frames % 16 || !ready || gaps.length < 16) return; const mid16 = gaps.slice(-16).sort((a, b) => a - b)[8];
      if (mid16 > 90) slower(1); else if (gaps.length >= 48) { const g = gaps.slice(-48).sort((a, b) => a - b)[24]; if (g > (rest ? 46 : STEPS[level].gap ? 60 : 25)) slower(); }
    }
    const wake = () => { if (awake && !asked) { last = clock(); asked = requestAnimationFrame(frame); } };

    // ---------- The canvas, the first time and every time the phone takes it away ----------
    function canvas() {
      const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); const next = Painter(cv, built, { level, art, album, keep: Q.has('keep') }); if (!next || next.gl.isContextLost()) return false;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (paint && paint.gl.canvas === cv) { lost = true; retry = 0; dirty = true; } });
      if (paint) { const old = paint.gl.canvas, x = paint.gl.getExtension('WEBGL_lose_context'), was = cam; paint = null; if (x) x.loseContext(); old.remove(); cam = next.cam; Object.assign(cam, was); } else cam = next.cam;
      stage.append(cv); paint = next; shape(); look(true); if (tinted) paint.tint(tinted); return true;
    }
    async function again() { // the same island on a new canvas; if the phone says no, once more in a while
      if (clock() < retry) return; retry = clock() + 1500; lost = false; try { if (!canvas()) { lost = true; return; } } catch (e) { console.warn(e); lost = true; return; }
      root.classList.remove('ready'); await add([...album.values()]); dress(); root.classList.add('ready');
    }
    let resolve; const readyP = new Promise((ok) => { resolve = ok; });
    async function start() {
      corners = island.corners(); const list = plan(); built = Land.build(list); crowd = Crowd(W); crowd.settle(); still.push(...built.things); if (!canvas()) { resolve(); return; }
      const signsOf = sleepers(list); today(true); relight(); wake(); await firstSheets(); if (document.fonts) await document.fonts.ready.catch(() => 0); ask();
      ready = true; born = clock(); W.now = born; if (calm()) crowd.still(); crowd.dusk(); if (W.balloon) [W.balloon.x, W.balloon.y, W.balloon.z] = W.balloonAt(); dress(); dirty = true; root.classList.add('ready');
      requestAnimationFrame(() => requestAnimationFrame(resolve)); if (rising) W.after(600, () => { if (!rising) return; rising = false; if (!fingers.size && !goal) flyTo(0, mid(), whole, 2400, ''); });
      await add(signsOf); root.classList.add('full');
    }
    let started = false, rising = false;
    function show0(place) {
      awake = true; const first = !started; if (first) { started = true; corners = island.corners(); rising = !calm() && (!place || !(place.corner || place.region || place.wonder)); start(); } else today(); if (!paint) return; shape(); stop();
      if (place || first) {
        const s = spotOf(place || {}); [tx, tz, v] = s.to; if (rising) { tx = -2; tz = 11; v = 26; } told = s.region; look(true); hush();
        if (s.t && place.corner) { const b = back && back.corner === place.corner ? back : { tx: viewOf(regionBy(s.region))[0], tz: viewOf(regionBy(s.region))[1], v: viewOf(regionBy(s.region))[2], region: s.region }; back = null; W.now = clock(); told = null; W.after(calm() ? 0 : 500, () => { if (!fingers.size && !goal) flyTo(b.tx, b.tz, Math.min(whole, b.v), 0, b.region); }); }
      } else look(true);
      touched = clock(); dirty = true; if (ready) { ask(); } wake();
    }
    async function unveil(id) {
      if (!ready) return; opening = id; wonders = island.wonders(); wonder(); dress(); const s = spotOf({ wonder: id }); if (id === 'train') s.to = [Land.RAILS.station[0] + 3.4, Land.RAILS.station[1] - 1, 23]; await flyTo(...s.to, 0, s.region);
      const t = id === 'lighthouse' ? shown.find((x) => x.piece === 'lighthouse') : shown.find((x) => x.wonder === 'train'), nap = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 200) : ms));
      if (t) { for (let i = 0; i < 3; i++) { W.voice('knock'); W.move(t, 'squash'); W.burst(t, 'smoke', 5, 0.3, 1.2); await nap(420); } }
      opening = ''; wonder(); dress(); const n = id === 'lighthouse' ? shown.find((x) => x.piece === 'lighthouse') : crowd.train.cars[0]; if (n) { W.move(n, 'squash'); W.burst(n, 'star', 22, 0.7, 1.4); W.burst(n, 'confetti', 14, 0.8, 1.4); W.voice('party'); if (id === 'lighthouse') { n.beam = W.now + 14000; n.lit = W.now + 14000; } }
      await nap(1100); if (id === 'train') { W.voice('steam'); crowd.train.wait = 0.2; } await nap(2200);
    }
    if (window.ResizeObserver) new ResizeObserver(() => { if (paint && awake && root.clientWidth) shape(); }).observe(root);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && awake) { dirty = true; if (paint && paint.gl.isContextLost()) lost = true; } });

    return {
      ready: readyP, show: show0, change() { if (ready) { today(); ask(); } },
      sleep() { awake = false; stop(); fingers.clear(); timers.length = 0; bits.length = 0; hush(); },
      flyTo: (place) => (paint ? go(place || {}) : readyP.then(() => (paint ? go(place || {}) : false))),
      step(d) { if (!paint) return; const w = where(), i = w.whole ? (d > 0 ? -1 : 0) : LOOP.indexOf(w.region); W.voice('pop'); visit(regionBy(LOOP[(i + d + LOOP.length) % LOOP.length])); },
      unveil, bring, door(place) { const r = root.getBoundingClientRect(); if (!paint) return [r.left + r.width / 2, r.top + r.height / 2]; const p = place || {}, t = p.corner && homes.get(p.corner), g = p.region && regionBy(p.region), w = p.wonder && spotOf(p).to, s = t ? paint.toScreen(t.x, t.y + 2.4, t.z) : g ? paint.toScreen(g.at[0], built.height(...g.at), g.at[1]) : w ? paint.toScreen(w[0], 2, w[1]) : { x: cam.w / 2, y: cam.h / 2 }; return [r.left + s.x, r.top + s.y]; },
      regions: LOOP.map((id) => regionBy(id)).map((g) => ({ id: g.id, name: g.name, shelf: g.shelf })), get where() { return paint ? where() : { region: '', whole: true }; },
      // for the tests
      test: { W, live, bits, gaps, js, homes, crowd: () => crowd, built: () => built, paint: () => paint, cam: () => cam, shown: () => shown, tap, under, act, sky, get level() { return level; }, get fill() { return fill; }, get full() { return root.classList.contains('full'); }, get at() { return [tx, tz, v]; }, set at(p) { stop(); rising = false; [tx, tz, v] = p; look(true); told = where().region; dirty = true; }, get whole() { return whole; }, set hour(h) { hour = h; lit = -1; relight(); crowd.dusk(); dirty = true; }, get hour() { return hour; }, rain: (s) => { born = clock() - s * 1000; weather = 'rain'; }, calm: () => (weather = 'sun'), stay: () => { touched = clock() + 6e5; }, signs, slower, screen: (t) => paint.toScreen(t.x, t.y, t.z) },
    };
  };
})();
