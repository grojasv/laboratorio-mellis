// The land she travels: the camera, the finger, the signs and one picture after another. What the island asks and is told, and which file has what: docs/WORLD.md, "The land". Without WebGL 2 the island
// uses its double.   const land = IslandLand(root, island)
(() => {
  const HERE = document.currentScript.src.replace(/[^/]*$/, '');
  let probe = document.createElement('canvas').getContext('webgl2', Painter.how(false, /[?&]keep/.test(location.search))); if (!probe) return; const info = probe.getExtension('WEBGL_debug_renderer_info'), chip = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));

  window.IslandLand = (root, island) => {
    // PACE: how fast its time goes by (the browser tests make it quicker: the trips are the same, only shorter)
    const M = window.Mellis, { ss, mix, hash, REGIONS, LOOP } = Land, P = Pieces.box, U = 30, PACE = window.landPace || 1, clock = Land.now = () => performance.now() * PACE, Q = new URLSearchParams(location.search);
    LOOP.push(...REGIONS.map((g) => g.id).filter((id) => !LOOP.includes(id)));   // a new region joins the walk by itself
    const regionBy = (id) => REGIONS.find((g) => g.id === id), calm = () => !!M.calm;
    root.classList.add('isle'); root.insertAdjacentHTML('afterbegin', '<div class="i-stage"></div><div class="i-hud"></div>');   // over them, the clouds she comes through (index.html)
    const stage = root.querySelector('.i-stage'), hud = root.querySelector('.i-hud');

    // ---------- What the verbs and the crowd see of the land ----------
    const live = [], bits = [], art = {}, album = new Map(), light = {}, timers = [];
    let still = [], shown = [], built, crowd, paint, soon, cam, corners = [], wonders = [], state = {}, feast = null, weather = 'sun', hour = 12, born = 0;
    const W = {
      live, bits, art, light, island, now: clock(), at: [0, 4], v: 90, camY: 0, riding: false, get calm() { return calm(); }, get built() { return built; }, rand: Math.random,
      after: (ms, f) => timers.push([W.now + ms, f]), season: (t) => (t && t.s) || state.season, artId,
      voice(id) { const u = navigator.userActivation; if (u && !u.hasBeenActive) return; (Array.isArray(id) ? id : Life.VOICES[id] || []).forEach(([a, b, at, d, type, v]) => M.world.note(a, at, d, type, v, b)); },
      byPiece: (id) => [...shown, ...live].filter((t) => t.piece === id), tell(t) { const c = corners.find((x) => x.id === t.plot); if (c) say(t, M.t(c.name), '💤'); },
      get carried() { return !!carry; }, balloonAt: () => { if (carry) return pathOf(); const f = far(); return [tx - v * (upright ? mix(0.38, 0.33, f) : mix(0.62, 0.52, f)), cam.y + mix(6.4, 23, f), tz + v * mix(-0.35, upright ? -0.56 : -0.42, f) + 10 * f - v * 0.26 * band()]; },
      follow(t, once) { rising = false; if (once) { flyTo(t.x, t.z - 1, 22); return; } ride = t; W.riding = true; goal = null; vx = vz = 0; touched = W.now; },
    };
    // which drawing a thing wears today: its season's, its coloured lights in the feasts, or the one that moves
    function artId(t) { const p = P[t.piece] || {}; if (t.art) return t.art; if (t.pose) return `${t.piece}:b`; if (feast && feast.lights && t.near && p.near && p.near[t.s]) return p.near[t.s]; return (p.seasons && p.seasons[t.s]) || t.piece; }

    // ---------- How much the phone can do ----------
    // Each phone has a budget of dots, told by its chip and its memory (docs/WORLD.md, "One picture for every phone"); ease: a few less
    const STEPS = { 1: { dots: 0.7e6, share: 0.5 }, 2: { dots: 1.5e6, share: 0.78 }, 3: { dots: 3e6, share: 1 } }, KEY = 'island-dots';
    let level = 3, ease = 1, steady = false, fallen = 0; const fixed = +Q.get('paint') || 0;
    (() => { let was = null; try { was = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* only a convenience */ } const few = navigator.deviceMemory || 8, old = /Mali-(4|T[67])|Adreno \(TM\) [34]|PowerVR (SGX|Rogue G)|SwiftShader|llvmpipe|softpipe|Software/i.test(chip), small = few <= 3 || (navigator.hardwareConcurrency || 8) <= 3 || /Mali-(T|G[35])|Adreno \(TM\) (5|61)|PowerVR/.test(chip); level = STEPS[fixed] ? fixed : old || few < 1 ? 1 : small ? 2 : 3; if (!fixed && was && Date.now() - was.t < 2.6e9) { ease = was.ease; steady = was.steady; fallen = was.fallen || 0; } })();
    // Judged only while she moves the land, after 15 seconds; it changes once in a visit, when nothing moves
    // A card that breaks (the Pixel 10's), or that has taken the canvas away this month (fallen): with care, and from the second time a level lighter
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ease, steady, fallen, t: Date.now() })); } catch (e) { /* the same */ } }, lighter = () => { if (!fixed && fallen > 1 && level > 1) level--; };
    let care = Q.has('care') || fallen > 0 || /PowerVR/.test(chip); lighter(); const fell = () => { if (document.hidden) return; care = true; fallen++; lighter(); save(); };
    let late = false, changed = false; function slower() { if (fixed || steady || changed) return; changed = true; gaps.length = 0; if (ease > 0.5) { ease *= 0.75; shape(); } else steady = true; save(); }
    const gaps = [], js = [];

    // ---------- The album ----------
    let queue = Promise.resolve(), loading = 0; const PX = 46, WHO = 58, FINE = 92, WIDE = 13, BLANK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"></svg>', room = (pages, n, area, most) => Math.min(most, Math.round(Math.sqrt((pages * 4.19e6) / Math.max(1, n) / area))); let fill = null;   // dots per unit: a thing, somebody, somebody near · WIDE: how wide a corner's house is on the land
    // room(): the more there are, the smaller each one is drawn, so that all of them fit
    // …and what is asked for while others are being drawn is drawn together, in one go
    let next1 = null; const add = (list) => {
      if (next1) { for (const q of list) next1.list.set(q.id, q); return next1.done; } const me = next1 = { list: new Map(list.map((q) => [q.id, q])) }; loading++;
      return (me.done = queue = queue.then(() => (me.list.size ? hush1() : 0)).then(() => { if (next1 === me) next1 = null; return (paint || soon) && me.list.size ? (paint || soon).add([...me.list.values()]) : null; }).catch((e) => console.warn(e)).then((r) => { loading--; fill = r || fill; all((t) => { t.a = null; }); dirty = true; }));
    };
    // what is not on the screen yet waits while the land moves: to draw it could be seen as a stop
    const moving = () => fingers.size > 0 || !!goal || clock() - touched < 260, hush1 = () => new Promise((ok) => { const q = () => (!parted || !awake || lost || !moving() ? ok() : setTimeout(q, 90)); q(); });
    const all = (f) => { still.forEach(f); live.forEach(f); };
    // a drawing that is not in the album yet (a feast's, another season's) goes in it the first time it is needed on the screen
    const lacking = new Set(), lack = (id) => { if (P[id] && !asked1.has(id)) lacking.add(id); }, other = () => { const { season, was } = Year.seasonAt(island.date()), now = new Set(), not = new Set(); for (const p of Object.values(P)) for (const [s, id] of Object.entries(p.seasons || {})) (s === season || s === was ? now : not).add(id); return (id) => not.has(id) && !now.has(id); };
    const NIGHTCAP = ['sheet', 'site', 'egg', 'tent', 'mole'];
    // drawn with some room round it (a hat, a tail), the feet where they were
    const roomy = (id) => { const [w, h] = P[id].box, [side, top] = P[id].mid ? [0, 0] : P[id].room || (P[id].folk ? [2, 5] : [2.5, 2.5]); return { svg: Pieces.svg(id).replace(/viewBox="[^"]*"/, `viewBox="${-side} ${-top} ${w + side * 2} ${h + top}"`), w: (w + side * 2) / U, h: (h + top) / U }; };
    const drawn = (id) => ({ id, ...roomy(id), px: P[id].px || (P[id].folk ? WHO : PX * (P[id].bit ? 1.3 : P[id].big2 ? 1.5 : 1)) }), asked1 = new Set();
    const need = (ids) => { const list = ids.filter((id) => P[id] && !art[id] && !asked1.has(id)); list.forEach((id) => asked1.add(id)); if (list.length) add(list.map(drawn)); };   // what is only needed from some day on
    function firstSheets() {
      const late = other(), list = Object.keys(P).filter((id) => !late(id) && !P[id].wonder && !P[id].site && !P[id].hand).map(drawn);
      const b = Pieces.twins();
      if (b) { const vt = b.V(b.pair), vb = b.V(b.basket), hT = (148 * vt[3]) / vt[2], y = 250 - 96, yb = y + hT - 48, h = yb + (148 * vb[3]) / vb[2];
        list.push({ id: 'balloon', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${h}">${b.put(b.env, 0, 0, 200)}${b.put(b.pair, 26, y, 148)}${b.put(b.basket, 26, yb, 148)}</svg>`, w: 6, h: (6 * h) / 200, px: PX }); }
      return add([...fine.blanks(), ...list]);
    }

    // In the album everybody is of a modest size; what comes near her is drawn again, sharp, in one of a few places of the same size
    const fine = (() => {
      const slots = [...Array(6)].map((_, i) => ({ id: `fine:${i}`, w: 5.6, h: 4.8, px: FINE, seen: 0 })).concat({ id: 'fine:b', w: WIDE + 0.4, h: 18, px: 44, seen: 0, big: true }), of = {};
      return {
        blanks: () => slots.map((q) => ({ id: q.id, svg: BLANK, w: q.w, h: q.h, px: q.px })), of: (id) => of[id] && art[of[id].id], forget(id) { if (of[id]) { of[id].of = null; delete of[id]; } },
        look() {
          if (loading || v > 30 || parted && moving()) return; const want = [], sharp = cam.k || 1;
          for (const t of [...shown, ...live]) { const big = t.home && t.corner; if (!(big || t.prize || t.folk) || t.hidden || !t.a) continue; const s = paint.toScreen(t.x, t.y, t.z); if (s.d < 1 || s.x < -60 || s.x > cam.w + 60 || s.y < 0 || s.y > cam.h * 1.3) continue; const id = artId(t), has = album.get(id); if (!has || s.s * scale(t) * sharp < has.px * 1.25 * paint.sharp) continue; const e = Math.hypot(s.x - cam.w / 2, s.y - cam.h * 0.6); want.push([e, id, big]); if (t.folk) want.push([e + 1, id.endsWith(':b') ? id.slice(0, -2) : `${id}:b`, big]); }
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
    // Asks again, and paints only what is different. ids: only these corners, whose file has come (their prizes go out of doors, and no more)
    function ask(ids) {
      if (ids) { ids = ids.filter((id) => homes.has(id)); if (!ids.length) return Promise.resolve(); const some = island.corners(ids); corners = corners.map((c) => some.find((q) => q.id === c.id) || c); } else { corners = island.corners().filter((c) => !c.shut); veil(); asked2(); } if (doors) W.after(0, doors.dress);
      const list = [], on = corners.filter((c) => c.joined), pxHome = room(0.5, on.length, 150, PX), pxOut = room(0.66, on.reduce((n, c) => n + (c.out.length || Math.min(5, c.have)), 0), 19, WHO);   // also those whose file has not come yet
      for (const c of corners) if (c.joined && (!ids || ids.includes(c.id))) {
        let t = homes.get(c.id); const p = Land.plot(c.shelf, c.plot); if (!p) continue;
        if (!t) { t = { piece: 'corner', art: `corner:${c.id}`, x: p.x, z: p.z, y: built.height(p.x, p.z), corner: c.id, home: true, region: p.region, lamps: [[-62, 40, 74], [62, 40, 74], [0, 150, 130]] }; homes.set(c.id, t); still.push(t); }
        t.c = c; if (c.svg && c.svg !== t.svg) { const [, , w, h] = boxOf(c.svg), grew = !!t.svg; t.svg = c.svg; fine.forget(t.art); list.push({ id: t.art, svg: c.svg, w: WIDE, h: (WIDE * h) / w, px: pxHome }); if (grew) W.move(t, 'squash'); }
        const key = c.out.map((q) => `${q.id}${q.level}${q.gold ? 1 : 0}${q.newest ? 1 : 0}`).join();
        if (key !== t.key) {
          t.key = key; const ids = c.out.map((q) => `prize:${c.id}:${q.id}`); (t.ids || []).filter((id) => !ids.includes(id)).forEach((id) => { next1 = null; queue.then(() => paint && paint.drop(id)); }); t.ids = ids;
          c.out.forEach((q, i) => { const [, , w, h] = boxOf(q.svg), was = album.get(ids[i]); if (!was || was.svg !== q.svg) list.push({ id: ids[i], svg: q.svg, w: (crowd.TALL * w) / h, h: crowd.TALL, px: pxOut, gold: q.gold }); fine.forget(ids[i]); }); crowd.prizes(t, c.out);
        }
      }
      if (ids && !corners.some((c) => ids.includes(c.id) && (c.gift || c.out.some((q) => q.newest)))) { if (calm()) crowd.still(); const done = add(list); dress(); return done; }
      wonder(); crowd.board(); if (calm()) crowd.still(); crowd.dusk();
      still = still.filter((t) => !t.puff && (!t.home || homes.has(t.corner))); if (clouds) { still.push(...clouds.list()); parted1 = clouds.part(); parted1.then(() => { still = still.filter((t) => !t.gone); dress(); }); } const done = add(list); hands.sync(); dress(); labels(); return done;
    }
    // the wonders: a building site of three stages, and then a toy
    const toys = () => [...Object.values(Toys.list), ...Object.values(Toys.more)], asked2 = () => { wonders = island.wonders ? island.wonders() : []; if (island.guest && island.guest()) wonders.push({ id: 'visit', open: true, stage: 3 }); return wonders; };   // …and whoever comes to visit, who is played like one of them
    // The clouds over what she has not opened yet (clouds.js, which comes only for who has them): the regions with no house to see
    let clouds = null, cloudsP = null, parted1; const closed = new Set(), veil = () => { closed.clear(); if (island.open) for (const g of REGIONS) if (!island.open(g.shelf || g.with)) closed.add(g.id); };
    const hid = (t) => closed.size > 0 && !(t.home && t.corner || t.puff || t.prize || t.cloud || t.balloon || t.gull || t.sea) && shutAt(t.x, t.z);
    // under the clouds: the nearest middle is of a closed region, and there is no house of hers beside it
    const shutAt = (x, z) => ![...homes.values()].some((t) => Math.hypot(t.x - x, t.z - z) < 9) && closed.has(REGIONS.reduce((b, g) => { const e = Math.hypot(g.at[0] - x, g.at[1] - z); return e < b[0] ? [e, g.id] : b; }, [1e9])[1]);
    let opening = '', rooms = []; const mine = {};   // rooms: the ground that is theirs · mine: what each one remembers
    function wonder() {
      const of = (id) => { const w = wonders.find((x) => x.id === id); return !w ? { stage: 0, k: 0, open: false, none: true } : { ...w, k: Math.min(1, w.stage / (w.of || 3)), open: w.open && opening !== id }; };
      const l = of('lighthouse'), t = of('train'), tower = still.find((x) => x.piece === 'lighthouse');
      if (tower) { tower.site = !l.open; tower.art = l.open ? null : `lighthouse${Math.min(2, Math.floor(l.k * 2.99))}`; tower.a = null; tower.tapAs = l.open ? null : 'build'; tower.lamps = l.open ? null : []; }
      light.rails = t.open ? 1e6 : t.none ? 0 : crowd.LEN * Math.min(0.94, t.k * 0.94);
      still = still.filter((x) => !x.wonder); rooms = wonders.map((w) => Toys.ROOMS[w.id]).filter(Boolean);
      for (const d of toys()) {
        const w = of(d.id), me = (mine[d.id] = mine[d.id] || {}); d.on = !w.none && w.open; me.w = w; if (w.none) continue;
        const stage = Math.min(2, w.stage || 0), list = d.on ? d.put(W, me) : d.site ? d.site(W, stage, me) : [...(d.sea ? [{ piece: 'raft', x: d.at[0], z: d.at[1] - 0.02, sea: true, tapAs: 'build' }] : []), { piece: `works${stage}`, x: d.at[0], z: d.at[1], up: d.sea ? 0.5 : 0, sea: d.sea }];
        for (const e of list) { const q = { ...e, wonder: d.id, y: e.sea ? e.up || 0 : built.height(e.x, e.z) }; if (e.paint) { q.paint = d; q.me = me; q.x0 = q.x; q.y0 = q.y; } if (e.verb) q.tapAs = e.verb; if (!e.live) still.push(q); else if (!me.t) { me.t = q; live.push(q); } }
        need(d.on && !Toys.more[d.id] ? Object.keys(P).filter((id) => P[id].wonder === d.id) : list.map((e) => e.piece)); if (d.on && d.move) d.move(W, me, 0, toy === d);
      }
      if (t.open && P.engine) crowd.lay();
    }
    // What each thing wears today, and what is not seen (out of season, or too much for this phone)
    function dress() {
      const s = state, share = STEPS[level].share; shown = [];
      still.forEach((t, i) => {
        const p = P[t.piece] || {}, h = (hash(`${t.x.toFixed(1)},${t.z.toFixed(1)}`) % 1000) / 1000; t.s = h < s.k ? s.season : s.was; t.a = null; t.i = i;
        t.glow = feast && feast.lights && t.near && /pine|cypress|olive|orange|palm/.test(t.piece) ? [[-14, 26, 26, '#ff8fa8'], [12, 40, 26, '#8fe0ff'], [-4, 56, 26, '#ffe07a']] : null;
        if (hid(t)) return; if (t.region && t.size && !t.tapAs && rooms.some((c) => Math.hypot(c[0] - t.x, c[1] - t.z) < c[2])) return; if (hands.all.size && t.size && !t.mine && !t.tapAs && !t.home && !t.year && (p.solid || 0) < 0.9 && hands.covers(t)) return;
        if ((p.only && !p.only.includes(t.s)) || (p.not && p.not.includes(t.s))) return;
        if (t.region && !t.tapAs && share < 1 && (p.solid || 0) < 2 && t.size && h * 0.999 > (p.solid > 0.9 ? share + 0.14 : share) && !t.near) return;
        shown.push(t);
      });
      shown.sort((a, b) => a.z - b.z); dirty = true;
    }

    // ---------- The day: its hour, its season, its feast, its weather, its surprise ----------
    let surprise = null, day = '', sky = { rain: 0, bow: 0, wet: 0 }, lit = -1;
    function today(force) {
      const d = island.date(), key = d.toDateString(); hour = Life.hourOf(d); lit = -1; if (key === day && !force) return; day = key;
      state = Year.seasonAt(d); feast = Year.feastAt(d); weather = Year.weatherAt(d, feast); const s = Year.SEASONS[state.season], was = Year.SEASONS[state.was];
      light.snow = Math.min(40, mix(Math.min(40, was.snow), Math.min(40, s.snow), state.k)); light.grass = was.grass.map((v, i) => mix(v, s.grass[i], state.k)); light.bloom = mix(was.flowers, s.flowers, state.k); light.wind = calm() ? 0 : weather === 'wind' ? 1.9 : 1;
      still = still.filter((t) => !t.year); const put = ([piece, x, z, e]) => still.push({ piece, x, z, y: Math.max(0, built.height(x, z)), year: true, near: true, ...e }); s.add.forEach(put); if (feast) feast.add.forEach(put);
      const fountain = still.find((t) => t.piece === 'fountain'), moved = still.some((t) => t.year && t.piece === 'xmas'); if (fountain) { fountain.x = moved ? -21.6 : -18.6; fountain.z = moved ? -0.8 : -1.6; }
      if (weather === 'rain') for (const h of [...homes.values(), { x: -18.6, z: -2 }]) for (const i of [-1, 1]) { const x = h.x + i * 4.4, z = h.z + 5.6 + i; still.push({ piece: 'puddle', x, z, y: built.height(x, z), year: true, puddle: true, size: 0.9 }); }
      crowd.guests(state.season, feast);
      for (let i = live.length - 1; i >= 0; i--) if (live[i].surprise) live.splice(i, 1); const def = Life.surpriseOf(d); surprise = { def }; const n = live.length; surprise.t = def.start(W); for (let i = n; i < live.length; i++) live[i].surprise = true;
      if (paint) paint.tint((tinted = built.tint(state.season, state.was, state.k))); air.length = 0;
    }
    let tinted = null;
    let eve = 0, shown0 = 12; const dusky = () => { const h = ((hour % 24) + 24) % 24; return h > 5 && h < 20.8 ? h + (21 - h) * ss(0, 1, eve) : hour; };   // eve: how much of the evening has fallen because she plays with light
    function relight() { const r = sky.rain + eve * 10; if (lit === r) return; lit = r; shown0 = dusky(); Life.light(shown0, light); falls(sky.rain); }
    function falls(r) { if (r > 0) { const g = mix(0.72, 0.3, light.night); light.top = light.top.map((c, i) => mix(c, g * [0.78, 0.86, 1][i], r * 0.8)); light.low = light.low.map((c, i) => mix(c, g * [1.05, 1.1, 1.2][i], r * 0.8)); light.light = light.light.map((c, i) => c * mix(1, [0.8, 0.86, 0.93][i], r)); light.fog = light.low; light.glitter *= 1 - r * 0.8; light.dark = [...light.dark.slice(0, 3), light.dark[3] * (1 - r * 0.6)]; } }

    // ---------- The camera: v = how many units of land fit across the short side of the screen ----------
    const NEAR = 8, STOP = 12, HOME = 15;   // STOP: as near as her fingers go, so that a house is still a house; NEAR: only to look at one face
    let tilt = 0, high = 0.98, v = 150, tx = -6, tz = -2, vx = 0, vz = 0, goal = null, ride = null, whole = 90, upright = true, back = null, face = null;   // face: who she is looking at from very close
    const PAD = { x0: -80, x1: 64, z0: -86, z1: 85 }, MX = -6,   // MX, mid(): the middle of the whole island, which has an islet in the west
      far = () => Math.max(0, Math.min(1, Math.log(v / HOME) / Math.log(whole / HOME))), mid = () => (upright ? -3 : 3), away = () => v > whole * 0.7;
    // what floats over the top of the land (the round buttons): signs and the camera's middle keep clear of it
    const cover = () => { const b = document.querySelector('.topbar'); if (!b) return 0; const r = root.getBoundingClientRect(); return Math.max(0, Math.min(120, b.getBoundingClientRect().bottom - r.top)); };
    function shape() {
      const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight), was = away() || !cam.w || cam.w < 2, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt((STEPS[level].dots * ease) / (w * h))), cv = paint.gl.canvas;
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); cam.w = w; cam.h = h; cam.k = k; cam.top = cover(); const b = document.getElementById('snap'), q = b && b.getClientRects()[0], r = root.getBoundingClientRect(); lens = q ? [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top, 40] : null; upright = h >= w; high = +Q.get('high') || mix(0.98, 1.1, ss(1.35, 1.65, h / w));   // a long phone looks from a little higher, and the island fills more of it
      whole = upright ? Math.max(164, (160 * w) / (h - 96 - cam.top * 0.6)) : Math.max((160 * h) / Math.max(200, w - 140), (124 * h) / Math.max(160, h - 20 - cam.top)); if ((was && !goal) || v > whole) v = whole; signs.forEach((s) => { s.w = 0; }); settled = ''; dirty = true;
    }
    function look(jump) {
      const f = far(), close = Math.max(0, Math.min(1, Math.log(HOME / v) / Math.log(HOME / NEAR)));
      cam.pitch = mix(mix(upright ? 0.4 : 0.5, 0.24, close), upright ? high : 0.64, ss(0, 1, f * 1.08)) + (upright ? 0.5 : 0.24) * band() - tilt; cam.fov = upright ? mix(0.86, 0.46, f) : mix(0.66, 0.5, f);
      const half = Math.tan(cam.fov / 2); cam.dist = upright ? (v * cam.h) / cam.w / (2 * half) : v / (2 * half);
      cam.curve = mix(0.0052, 0, ss(0.05, 0.85, f)); cam.off = upright ? mix(-0.1, 0, f) + (70 / cam.h) * mix(0.3, 1, f) - (cam.top / cam.h) * mix(0.3, 0.7, f) : mix(mix(-0.27, -0.1, close), -0.02, ss(0.3, 0.75, f)) - (cam.top / cam.h) * 0.5;
      cam.x = tx; cam.z = tz; const y = Math.max(0, built.height(tx, tz)) * mix(1, 0.2, f) + close * 1.25; cam.y += (y - cam.y) * (jump || calm() ? 1 : 0.12); paint.aim(); W.at[0] = tx; W.at[1] = tz; W.v = v; W.camY = cam.y;
    }
    // band: 1 where a whole region is seen, 0 near a house and high up. There the camera is higher, the names stand at the feet of the houses and
    // the neighbours are pale (docs/WORLD.md, "Games first")
    const band = () => ss(28, 38, v) * (1 - ss(62, 100, v)), feet = () => ss(30, 37, v), pales = {}; let mist = 0, Z = null;
    function pale() {
      const w = hint() || toy || ride || hands.held ? { whole: true } : where(), up = 1 - ss(62, 100, v); W.here = w.whole || up < 0.5 ? '' : w.region;
      for (const g of REGIONS) { const to = w.whole || g.id === w.region ? 0 : up, was = pales[g.id] || 0; pales[g.id] = calm() || Math.abs(to - was) < 0.01 ? to : was + (to - was) * Math.min(1, dt * 4); if (pales[g.id] !== was) dirty = true; }
    }
    const paleOf = (t) => (t.cloud || t.puff || t.balloon || t.train || t.car || t.gull ? 0 : pales[t.rg || (t.rg = t.region || (t.corner && homes.get(t.corner) || {}).region || landAt(t.x, t.z).id)] || 0);
    // her prizes and the villagers come out when she is near: at each door only one waits for her (lead)
    const nearby = (t) => (t.folk || t.kiteOf || (t.prize && !t.lead && !t.held && !t.car && !toy) ? 1 - ss(27, 34, v) : 1);
    const keep = () => { const free = 1 - far(), open = Math.min(1, free * 2.2), out = 2 + 10 * ss(0.6, 0.9, free), a = mix(mid(), PAD.z0, Math.min(1, free * 2)), b = mix(mid(), PAD.z1, Math.min(1, free * 2)); tx = Math.max(mix(MX, PAD.x0, open) - out, Math.min(mix(MX, PAD.x1, open) + out, tx)); tz = Math.max(a, Math.min(b, tz)); };
    // A trip: it rises a little on the way when it goes far. → true when it gets there, false when she takes the map in her hands
    function flyTo(x, z, to, ms, region) {
      stop(); rising = false; const d = Math.hypot(x - tx, z - tz); touched = W.now; if (region !== undefined) tellAt(region);
      if (!awake) { tx = x; tz = z; v = to; return Promise.resolve(true); }
      return new Promise((ok) => { goal = { x0: tx, z0: tz, v0: v, x, z, v: to, t0: W.now, ms: calm() ? 1 : ms || 700 + d * 14, up: Math.max(0, Math.min(whole - Math.max(v, to), d * 0.5)), ok, region }; dirty = true; });
    }
    function stop() { if (toy) leave(); if (goal) { const g = goal; goal = null; g.ok(false); } ride = null; face = null; W.riding = false; vx = vz = 0; }
    // the region of a place: the nearest middle, or the nearest house (by the border, a house is of its own region)
    let casa0; const landAt = (x, z) => { let b, d = 1e9; for (const g of REGIONS) { const e = Math.hypot(g.at[0] - x, g.at[1] - z); if (e < d) { d = e; b = g; } } for (const t of [...homes.values(), casa0 || (casa0 = casa()) || {}]) { const e = Math.hypot(t.x - x, t.z - z) + 3; if (e < d) { d = e; b = regionBy(t.region || 'poble'); } } return b; };
    const under0 = () => landAt(tx, tz);
    let told = null; const tellAt = (id) => { if (id !== told) { told = id; island.at(id); } };
    const where = () => { const w = goal && goal.region !== undefined ? !goal.region : away(); return { region: w ? '' : (goal && goal.region) || under0().id, whole: w }; };
    // a place → [x, z, how near]
    const doorOf = (t) => (upright ? [t.x, t.z + 1.6, 16.5] : [t.x, t.z - 0.6, 24]), frontOf = (t) => [t.x, t.z + (upright ? 3.4 : 4.6), upright ? 25 : 19];
    function viewOf(g) { // a region is seen from where all the houses that have moved in fit, with none cut at an edge
      const hs = [...homes.values()].filter((t) => t.region === g.id); if (!hs.length) return [g.at[0], g.at[1] + 1, upright ? g.view * 0.8 : g.view * 0.66];
      const xs = [...hs.map((t) => t.x), g.at[0]], zs = [...hs.map((t) => t.z), g.at[1]], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, deep = z1 - z0;
      const wide = Math.max(...hs.map((t) => 2 * (Math.abs(t.x - cx) + 7.5 + Math.max(0, t.z - cz) * 0.24))), few = closed.size && hs.length < 4;   // what is nearer to her needs more room · few: the first houses of all, whole, whatever they look like
      return [cx + (upright && g.east || 0), cz + 1 - (few ? 3 : 0) - (upright ? g.north || 0 : Math.min(0, g.north || 0) * 0.6 - Math.max(0, deep - 24) * 0.2), upright ? Math.max(g.view * 0.8, few ? wide * 1.13 : Math.min(56, wide)) : Math.max(g.view * 0.66, Math.min(few ? 50 : 44, Math.max(wide / 1.5, deep + (few ? 26 : 12))) - Math.min(0, g.north || 0))];
    }
    const casa = () => still.find((t) => t.piece === 'casa');   // the twins' own house: a place, but not a corner
    function spotOf(place) {
      if (place.corner === 'casa' && casa()) return { to: doorOf(casa()), region: 'poble' };
      if (place.corner) { const t = homes.get(place.corner); if (t) return { to: doorOf(t), region: t.region, t }; const c = corners.find((x) => x.id === place.corner), p = c && Land.plot(c.shelf, c.plot); if (p) return { to: [p.x, p.z + 2, 24], region: p.region }; }
      const w = place.wonder && Toys.get(place.wonder), e = place.wonder === 'train' && crowd.train.cars[0]; if (w) return { to: e ? [e.x + (e.flip ? 4 : -4), e.z - 0.6, upright ? 19 : 16] : place.play ? (w.on && w.eye && mine[w.id].x != null ? w.eye(W, mine[w.id], upright) : w.view(upright)) : w.see(upright, mine[w.id] || {}), region: w.region, w };
      const g = regionBy(place.region) || REGIONS.find((r) => r.shelf && r.shelf === place.region); if (g && !closed.has(g.id)) return { to: viewOf(g), region: g.id };
      return { to: [MX, mid(), whole], region: '' };
    }
    const visit = (g) => { hush(); return flyTo(...viewOf(g), 0, g.id); };
    function go(place) { hush(); const s = spotOf(place); if (s.t) setOff(s.t); const trip = flyTo(...s.to, 0, s.region); if (s.t) atDoor(s.t); if (s.w) { before(s.w); face.with = s.w; } return trip; }
    // the wonder she has come to see: nothing stands before it, no name is over it, and it is easier to touch. The train waits for her
    function before(w) { const [x, z, wide] = w.front ? w.front(W, mine[w.id] || {}) : [w.at[0], w.at[1], w.room * 2]; face = { x, z, wide, wonder: w.id }; }
    const atDoor = (t) => { face = { x: t.x, z: t.z + 8.4, wide: 10, corner: t.corner }; };   // nothing of the neighbours stands before her prizes
    // towards a door: it remembers where she was, to bring her back afterwards
    function setOff(t) { if (!back || back.corner !== t.corner) back = { corner: t.corner, tx, tz, v, region: where().region }; island.going(t.corner); }
    async function enter(t) { hush(); setOff(t); if (await flyTo(...doorOf(t), 750, t.region)) island.enter(t.corner); }

    // ---------- Her own hand (hand.js): the things she puts ----------
    const hands = Hand.on(W, {
      awake: () => awake, ready: () => ready, get whenReady() { return readyP; }, at: () => [tx, tz, v], need, flyTo: (x, z, to) => flyTo(x, z, to, 0), free() { if (toy) leave(); if (meet().held) meet().drop(); hush(); grab = null; rising = false; },
      show(list) { still = still.filter((t) => !t.mine).concat(list); dress(); }, took(t) { labels(); touched = clock(); dirty = true; if (fingers.size === 1) { const [x, y] = [...fingers.values()][0]; stop(); if (hands.down(x, y)) { moved = true; hands.moving(true); } } },
    });
    W.meet = () => crowd.meet; W.scale = (t) => scale(t); W.wide = () => cam.w; W.pieces = (ids) => need(ids); W.homes = homes; W.say = (t, text, icon) => say(t, text, icon);
    // the corners whose prizes come to help number i: five of those that have some, each day from another one on
    W.helpers = (i) => { const all = [...homes.values()].filter((t) => t.c && t.c.have).map((t) => t.corner).sort(); return Array.from({ length: Math.min(5, all.length) }, (_, k) => all[(i * 2 + k) % all.length]); }; W.far = () => far();
    // a drawing that is not one of the pieces: it goes in a square of the album that is always the same
    W.draw = (id, svg, side, px = PX) => { const [, , w, h] = boxOf(svg), S = 100, k = S / Math.max(w, h), x = (S - w * k) / 2; return add([{ id, w: side, h: side, px, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">${svg.replace(/^\s*<svg/, `<svg x="${x}" y="${S - h * k}" width="${w * k}" height="${h * k}"`)}</svg>` }]); };
    // something that moves on a thing: x, y in the measures of its box, from the middle of its foot
    W.onto = (t, piece, x, y, q) => { const a = art[piece], k = scale(t), m = t.flip ? -1 : 1, r = (q.rot || 0) * m, s = (q.size || 1) * k, h = (q.hang || 0) / U * k; if (!a) return; const n = (t.warm || 0) * light.night; plainly({ rot: r, flip: !!q.flip !== !!t.flip, alpha: t.fade == null ? 1 : t.fade, ax: (x / U) * k * m + Math.sin(r) * h, ay: (y / U) * k - Math.cos(r) * h + (q.foot ? (P[piece].box[1] / U) * s / 2 : 0), r: 1 + n * 0.95, g: 1 + n * 0.42, b: 1 - n * 0.22 }); paint.put(a, t.x, t.y + (t.dy || 0), t.z + 0.06, a.w * s, a.h * s, o); };

    // ---------- The finger ----------
    // how long a tap lasted is told by the finger itself (e.timeStamp): on a busy phone its events come late, and together
    const fingers = new Map(); let down = null, touched = 0, pinch = null, moved = false, lastTap = null;
    const spotAt = (e) => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointerdown', (e) => { if (!awake || !paint || !parted) return; if (clouds && clouds.end()) { if (goal) goal.ms = 1; return; } told0(); try { stage.setPointerCapture(e.pointerId); } catch (x) { /* a finger already up */ } const [x, y] = spotAt(e); fingers.set(e.pointerId, [x, y]); touched = clock(); vx = vz = 0; if (hands.held) { if (fingers.size === 1) { down = { x, y, t: e.timeStamp }; moved = false; hands.moving(false); if (!hands.down(x, y)) stop(); } else { if (hands.drag) hands.up(true); moved = true; pinch = null; stop(); } dirty = true; return; }
      if (toy) { moved = fingers.size > 1; down = { x, y, t: e.timeStamp }; if (fingers.size === 1 && toy.down) toy.down(W, mine[toy.id], x, y); shown1 = true; if (M.audio) M.audio(); return; } if (fingers.size === 1) { down = { x, y, t: e.timeStamp }; moved = false; } else { moved = true; pinch = null; if (!meet().held) stop(); } if (M.audio) M.audio();
      grab = fingers.size === 1 && v < 58 ? prizeAt(x, y) : null; if (grab) { const d = down, g = grab; W.after(280, () => { if (down === d && grab === g && !moved && fingers.size === 1) take(g); }); } else if (fingers.size === 1 && v < 58) { const d = down, t = under(x, y); if (t && t.mine) W.after(500, () => { if (down === d && !moved && fingers.size === 1 && !hands.held && awake) { moved = true; if (M.buzz) M.buzz(20); island.lift(t.key); } }); } });
    stage.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId); if (!f || !awake || !paint) return; const [x0, y0] = f, [x, y] = spotAt(e); touched = clock(); dirty = true; if (hands.drag) { if (!moved && Math.hypot(x - down.x, y - down.y) > 8) { moved = true; hands.moving(true); } f[0] = x; f[1] = y; return; } if (toy) { if (!moved && Math.hypot(x - down.x, y - down.y) > 7) moved = true; if (fingers.size === 1 && moved && toy.drag) toy.drag(W, mine[toy.id], x, y); f[0] = x; f[1] = y; return; } if (meet().held) { f[0] = x; f[1] = y; return; }
      if (fingers.size === 1) {
        if (!moved && Math.hypot(x - down.x, y - down.y) < 9) return; if (!moved) { moved = true; f[0] = x; f[1] = y; if (grab && v < 30) { take(grab); return; } stop(); return; }
        const a = paint.toLand(x0, Math.max(y0, 60)), b = paint.toLand(x, Math.max(y, 60)); let dx, dz; if (a && b) { dx = a.x - b.x; dz = a.z - b.z; } else { const u = v / Math.min(cam.w, cam.h); dx = (x0 - x) * u; dz = (y0 - y) * u * 1.6; }
        const cap = v * 0.16; dx = Math.max(-cap, Math.min(cap, dx)); dz = Math.max(-cap, Math.min(cap, dz)); tx += dx; tz += dz; const dt = Math.max(8, clock() - (f[2] || clock() - 16)); f[2] = clock(); vx = mix(vx, (dx / dt) * 1000, 0.5); vz = mix(vz, (dz / dt) * 1000, 0.5); keep();
      }
      f[0] = x; f[1] = y;
      if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (pinch) zoomAt(mx, my, pinch.d / d, pinch.mx, pinch.my); pinch = { d, mx, my }; }
    });
    function zoomAt(mx, my, k, ox = mx, oy = my) { const a = paint.toLand(ox, oy); v = Math.max(Math.min(v, STOP), Math.min(whole, v * k)); look(); const b = paint.toLand(mx, my); if (a && b) { const cap = v * 0.2; tx += Math.max(-cap, Math.min(cap, a.x - b.x)); tz += Math.max(-cap, Math.min(cap, a.z - b.z)); } keep(); look(); touched = clock(); dirty = true; }
    const lift = (e) => { if (!fingers.delete(e.pointerId) || !awake || !paint) return; pinch = null; grab = null; if (hands.held) { if (hands.drag) { hands.up(moved); hands.moving(false); vx = vz = 0; } if (fingers.size) { moved = true; vx = vz = 0; } dirty = true; return; } if (toy) { if (!fingers.size && toy.up && down) toy.up(W, mine[toy.id], ...spotAt(e), e.timeStamp - down.t, moved || e.type !== 'pointerup'); vx = vz = 0; dirty = true; return; } if (meet().held) { if (!fingers.size) meet().drop(); moved = true; vx = vz = 0; dirty = true; return; } if (e.type === 'pointerup' && !moved && down && e.timeStamp - down.t < 700) tap(...spotAt(e)); if (fingers.size) { moved = true; vx = vz = 0; } else if (clock() - touched > 90 || calm()) vx = vz = 0; };
    stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
    stage.addEventListener('wheel', (e) => { e.preventDefault(); if (!awake || !paint || !parted) return; stop(); zoomAt(...spotAt(e), Math.exp(e.deltaY * 0.0016)); }, { passive: false });
    window.addEventListener('keydown', (e) => { if (!awake || !paint || !parted || e.altKey || e.ctrlKey || e.metaKey || !(document.activeElement === document.body || root.contains(document.activeElement))) return; const s = v * 0.18, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { e.preventDefault(); flyTo(tx + k[0], tz + k[1], v, 260); } if (e.key === '+') flyTo(tx, tz, Math.max(Math.min(v, STOP), v * 0.7), 300); if (e.key === '-') flyTo(tx, tz, Math.min(whole, v * 1.4), 300); });

    const scale = (t) => (t.size || 1) * (t.wk || 1) * (t.home && t.corner ? mix(1, bigger(), far()) : t.plot ? mix(1, 1.15, far()) : t.prize && t.group ? mix(1, 1.25, far()) : t.site || t.piece === 'lighthouse' ? mix(1, 1.2, far()) : 1) * (t.balloon ? mix(0.42, 1.9, far()) : 1) * (t.car && t.prize ? 0.74 : 1) * (t.held ? 1.1 : 1) * (t.tiny ? 1 - 0.4 * t.tiny : 1);
    // One of her prizes under the finger, and only if the finger is on its drawing: from near it comes at once with the finger that moves,
    // from farther (or with a finger that waits) it takes a moment, so that travelling is always travelling
    let seatsTill = 0; const seats = (w) => { seatsTill = W.now + 6000; settled = ''; for (let i = 0; i < (w.sat || 0); i++) W.after(i * 130, () => { const f = [523, 587, 659, 784, 880, 1047][i % 6]; W.voice([[f, f, 0, 0.2, 'triangle', 0.09]]); }); };
    let grab = null, calls = null, doors = null; const meet = () => crowd.meet, hint = () => { if (clock() - hinted > 500 * PACE) { hinted = clock(); hint0 = island.hint ? island.hint() : ''; } return hint0; }; let hinted = -1e9, hint0 = '';   // asked for in every picture, looked up twice a second
    function prizeAt(px, py) { let best = null, d = 1e9; for (const t of live) { if (!t.prize || t.hidden || !t.a || t.fade < 0.4) continue; const s = paint.toScreen(t.x, t.y, t.z); if (s.d < 1) continue; const k = scale(t) * s.s, w = Math.max(26, t.a.w * k * 0.8), h = Math.max(30, t.a.h * k * 0.94); if (Math.abs(px - s.x) > w / 2 || py > s.y + 3 || py < s.y - h) continue; const e = Math.hypot(px - s.x, py - s.y + h / 2) - t.z * 3; if (e < d) { d = e; best = t; } } return best; }
    function take(t) { grab = null; moved = true; stop(); hush(); meet().hold(t); W.move(t, 'squash'); dirty = true; }
    // the point of the land under a point of the screen, hills and all
    W.point = (px, py, low = 0) => { let y = cam.y, g = null; for (let i = 0; i < 4; i++) { g = paint.toLand(px, py, y); if (!g) return null; y = Math.max(low, built.height(g.x, g.z)); } return g; };
    W.screen = (x, y, z) => paint.toScreen(x, y, z); W.eye = () => paint.eye();
    // near an edge of the screen the land moves under the finger that carries something
    function edges(px, py) { const m = 54, s = v * 0.5 * dt, top = (cam.top || 0) + 30, foot = cam.h - (upright ? 84 : 10); let a = 0, b = 0; if (px < m) a = px / m - 1; else if (px > cam.w - m) a = 1 - (cam.w - px) / m; if (py < top + m) b = Math.max(-1, (py - top) / m - 1); else if (py > foot - m) b = Math.min(1, 1 - (foot - py) / m); if (a || b) { tx += a * s; tz += b * s * 1.2; keep(); } }
    function carrying() { const t = meet().held, f = [...fingers.values()][0]; if (!t) return; if (!f) { meet().drop(); return; } edges(f[0], f[1]); const k = paint.toScreen(t.x, t.y, t.z).s * scale(t) * (t.a ? t.a.h : 4), g = W.point(f[0], Math.max(f[1] + k * 0.42, (cam.top || 0) + 40)); if (g) meet().carry(g.x, g.z, dt); touched = clock(); dirty = true; }

    // the real places of the island (marks.js): she looks at one of them, and nothing stands before it
    let marks = null; const watch = (x, z, to, wide, region, front) => { const trip = flyTo(x, z, to, 0, region); face = { x, z: front, wide, wonder: 'mark' }; return trip; };

    // What is under the finger: the smallest thing that she can see there, with room for a child's finger
    function under(px, py) {
      let best = null, score = 1e9, door = null, bh = 0; const high = v > whole * 0.72;
      for (const t of [...shown, ...live]) {
        const p = P[t.piece] || {}, verb = t.tapAs || (t.home && t.corner ? 'corner' : t.prize ? 'prize' : p.tap); if (!verb || t.ghost || t.hidden || t.out) continue;
        if (high && ((!p.big && !t.today && !t.balloon && !t.cloud && !t.home && !t.train && !t.prize && !t.calls) || t.plot)) continue;
        const a = t.box || t.a; if (!a) continue; const k = scale(t), s = paint.toScreen(t.x, t.y, t.z); if (s.d < 1) continue;
        const w = Math.max(a.w * k * s.s * (t.cloud ? 0.7 : 0.86), 30), h = Math.max(a.h * k * s.s, 34), m = t.mid ? h / 2 : 0; if (Math.abs(px - s.x) > w / 2 || py > s.y + m + 5 || py < s.y + m - h) continue;
        if (t.cloud && s.d < cam.dist * 0.62) continue; if (t.fade < 0.4 || t.veil > 0.5) continue;
        const who = t.animal || t.calls || t.prize || t.today || t.folk || t.train, q = (who ? 0.25 : 1) * w * h * (1 + Math.hypot(px - s.x, py - (s.y + m - h / 2)) / (w + h)) - t.z * 2; if ((t.home && t.corner) || verb === 'toy' || (t.piece === 'casa' && island.house)) door = t; if (q < score) { score = q; best = t; bh = h; }
      }
<<<<<<< HEAD
      // all of the house with the hand is its door, and nobody behind a building takes the finger from it
      const to = homes.get(hint()); if (to && !high && !to.hidden && (to.box || to.a) && inside(to, px, py)) return to;
=======
      // where one tap starts to play, all of the house is its door, whoever walks before it or behind
      for (const to of homes.values()) if (to.c.go && to.a && inside(to, px, py)) return to;
      // …and nobody who is behind a building takes the finger from it: a child with a kite behind the tree is not seen
>>>>>>> first-visit-island
      if (door && best !== door && (best.animal || best.folk) && best.z < door.z - 0.3 && inside(door, px, py)) return door;
      const who = best && (best.animal || best.prize || best.today || best.folk || best.train || best.calls), seen = face && face.wonder, near = high || (who && !seen) || (who && best.car) ? null : wonderAt(px, py), first = who ? best : seen ? null : door;
      if (near && !(first && first.z > near.z && inside(first, px, py))) return near;
      // a building goes before the flowers at its feet and before what is behind it
      if (door && best !== door && !(best.animal || best.prize || best.today || best.folk || best.train || best.balloon || best.calls) && (bh < 40 || best.z < door.z - 0.5)) return door;
      return best;
    }
    // a wonder that is open is touched also from as far as a thumb
    const seenAt = (t) => { const a = t.box || t.a, k = scale(t), s = paint.toScreen(t.x, t.y, t.z), h = a.h * k * s.s; return [s.x, s.y + (t.mid ? h / 2 : 0) - h / 2, a.w * k * s.s * 0.86, h, s.d]; };
    const inside = (t, px, py) => { const [x, y, w, h] = seenAt(t); return Math.abs(px - x) < w / 2 && Math.abs(py - y) < h / 2; };
    function wonderAt(px, py) {
      let best = null, d = 1e9;
      for (const t of [...shown, ...live]) {
        const id = t.train || t.car ? 'train' : t.piece === 'lighthouse' ? 'lighthouse' : t.tapAs === 'toy' && t.wonder, w = id && Toys.get(id); if (!w || !w.on || t.hidden || t.fade < 0.4 || !(t.box || t.a)) continue;
        const [x, y, bw, bh, far] = seenAt(t); if (far < 1) continue; const e = Math.hypot(Math.max(0, Math.abs(px - x) - bw / 2), Math.max(0, Math.abs(py - y) - bh / 2)); const hers = face && face.wonder; if (e >= (hers === id ? 56 : hers ? 1 : Math.min(26, bw * 0.5))) continue; const q = hers === id ? e - 99 : e; if (q < d) { d = q; best = t; }
      }
      return best;
    }
    function tap(px, py) {
      rising = false; dirty = true; const top = [...signs].reverse().find((s) => s.on && Math.abs(px - s.px) < (s.pw || s.w) / 2 && py > s.py && py < s.py + (s.ph || s.h)); if (top && (top.corner || top.gift)) W.voice('pop'); if (top && top.corner && !top.pin && px > top.px + top.pw / 2 - 46) { island.play(top.corner.corner); return; } if (top) { top.fn(); return; } hush();   // a corner's name is its door, and its ▶️ starts the game
      if (hands.held) return; let t = (doors && doors.at(px, py)) || (marks ? marks.at(px, py, under(px, py)) : under(px, py)); if (t && t.calls) t = calls.tease(t); const again = lastTap && lastTap.t === t && W.now - lastTap.at < 6000; lastTap = { t, at: W.now };
      if (t) {
        if (t.home && t.corner) { W.move(t, 'squash'); W.voice('pop'); if (W.here && t.region !== W.here) { visit(regionBy(t.region)); return; } if (v > 57 && !t.c.go) { setOff(t); back.v = v; flyTo(...frontOf(t), 0, t.region); atDoor(t); } else enter(t); return; }
        if (t.piece === 'casa' && island.house) { W.move(t, 'squash'); W.voice('pop'); flyTo(...doorOf(t), 750, 'poble').then((ok) => ok && island.enter('casa')); return; }
        if (t.mine) { hands.touch(t); return; }
        if (v > 60 && (t.prize || t.folk)) { act(t); flyTo(t.x, t.z, 22, 0, regionAt(t.x, t.z)); return; }
        act(t); if (t.car && t.prize && !W.riding) { W.ride(t); return; }
        if (again && (t.prize || t.folk || t.animal) && !t.car && v > NEAR * 1.2) closer(t); return;
      }
      if (clouds && clouds.tap(px, py)) return; const g = paint.toLand(px, py); if (!g || (far() < 0.5 && py < cam.h * (1 - light.horizon) - 6)) { wink = W.now; W.voice('hello'); return; }   // the sky: the sun or the moon turns round
      if (v > whole * 0.72) { let b, d = 1e9; REGIONS.forEach((r) => !closed.has(r.id) && Land.groundOf(r).forEach((c) => { const e = Math.hypot(g.x - c[0], g.z - c[1]) - c[2]; if (e < d) { d = e; b = r; } })); if (d < 3) { W.voice('hello'); visit(b); return; } }
      if (built.height(g.x, g.z) > light.snow) { W.voice('pop'); for (let i = 0; i < 9; i++) crowd.bit('flake', g.x, built.height(g.x, g.z) + 0.6, g.z, { vx: (Math.random() - 0.5) * 7, vy: 3 + Math.random() * 4, g: 8, size: 1.2, ms: 1200 }); return; }
      if (crowd.train.cars.length && built.rails.some((r) => Math.hypot(r[0] - g.x, r[2] - g.z) < 1.4)) { W.voice('steam'); crowd.train.cars.forEach((c, i) => W.after(i * 90, () => W.move(c, 'hop'))); return; }   // on the rails, the train whistles from wherever it is
      W.sprout(g.x, g.z); if (built.height(g.x, g.z) > 0.4) W.voice('pop');
    }
    const regionAt = (x, z) => landAt(x, z).id;
    // the second tap on somebody brings her face to face
    const closer = (t) => { t.busy = W.now + 2600; t.wait = 3; flyTo(t.x, t.z + 0.2, NEAR, 900); face = t; };
    function act(t) { const [verb, arg] = (t.tapAs || (t.prize ? 'prize' : P[t.piece].tap)).split(':'); if (verb === 'beam' || (verb === 'build' && t.piece === 'lighthouse')) { island.wonder('lighthouse'); if (verb === 'beam') play('lighthouse'); } else if (verb === 'part') { t.paint.touch(W, t.me, t); return; } else if (verb === 'toy') { W.voice('pop'); play(t.wonder); } if (t.wonder) island.wonder(t.wonder); if (verb === 'build') { const w = wonders.find((x) => !x.open && x.seats); if (w) seats(w); } if (Life.VERBS[verb]) Life.VERBS[verb](t, arg, W); }

    // ---------- A wonder in her hands: her finger is for it, and the land rests ----------
    let toy = null, toyAt = 0, shown1 = false;
    async function play(id) { await rest(); const d = Toys.get(id); if (!d || !d.on || !(d.start || d.down) || hands.held) return false; if (toy === d) return true; const trip = flyTo(...spotOf({ wonder: id, play: true }).to, 0, d.region); before(d); if (!(await trip) || !awake || hands.held) return false; toy = d; W.toy = d; shown1 = false; toyAt = clock(); rising = false; hush(); if (d.start) d.start(W, mine[id]); if (island.playing) island.playing(id); labels(); dirty = true; return true; }
    function leave() { const d = toy; if (!d) return; toy = null; W.toy = null; if (d.stop) d.stop(W, mine[d.id]); if (island.playing) island.playing(''); labels(); dirty = true; }
    // what a wonder draws with: a piece (or a drawing of the album) and a light, anywhere
    W.put = (a, x, y, z, q = {}) => { const f = Z ? Z.wk : 1, p = typeof a === 'string' ? P[a] : null, A = p ? art[a] : a, k = (q.size || 1) * f, n = (q.warm || 0) * light.night, r = q.rot || 0; if (!A || !A.w) return; if (Z) { x = mix(Z.x, x, f); y = mix(Z.y, y, f); } plainly({ mid: q.mid == null ? !!(p && p.mid) : q.mid, rot: r, sq: q.sq || 0, alpha: q.alpha == null ? 1 : q.alpha, flip: !!q.flip, flash: mist || q.flash || 0, sway: q.sway || 0, shadow: mist ? 0 : q.shadow || 0, r: q.r || 1 + n * 0.95, g: q.g || 1 + n * 0.42, b: q.b || 1 - n * 0.22, ax: q.hang ? Math.sin(r) * q.hang * f : 0, ay: q.hang ? -Math.cos(r) * q.hang * f : 0 }); paint.put(A, x, y, z, A.w * k, A.h * k, o); };
    W.tall = () => cam.h; W.mine = mine; W.line = (a, b, w) => { const p = paint.toScreen(...a), q = paint.toScreen(...b), m = a.map((v, i) => (v + b[i]) / 2), s = paint.toScreen(...m), dx = q.x - p.x, dy = p.y - q.y; if (!art.rope || p.d < 1 || q.d < 1) return; plainly({ rot: Math.atan2(dy, dx) - Math.PI / 2 }); paint.put(art.rope, m[0], m[1], m[2], w, Math.hypot(dx, dy) / s.s + 0.1, o); };   // a rope between two points
    W.glow = (x, y, z, q, [r, g, b], alpha, high) => { if (alpha < 0.01) return; if (Z) { x = mix(Z.x, x, Z.wk); y = mix(Z.y, y, Z.wk); q *= Z.wk; } plainly({ r, g, b, alpha: mist ? alpha * 0.4 : alpha }); paint.put(paint.GLOW, x, y, z, q, high || q, o); };
    W.ground = (x, z) => Math.max(0, built.height(x, z)); W.coast = (x, z) => { const i = Math.round((x - Land.X0) / Land.STEP), j = Math.round((z - Land.Z0) / Land.STEP); return i < 0 || j < 0 || i >= Land.NX || j >= Land.NZ ? -14 : built.coast[j * Land.NX + i]; };

    // ---------- Signs over the land (few words, big letters) ----------
    const signs = [], tint = (t) => { const g = regionBy(t.region), s = g && (window.MELLIS_SHELVES || []).find((x) => x.id === g.shelf); return s ? s.color : '#fff'; }; let bubble = null; const HAND = '<span class="i-hand" aria-hidden="true">👆</span>', esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const had = new Map();   // the signs of before: one that says the same is the same one, already in its place and measured
    const NONE = { t: undefined, g: undefined, c: undefined, corner: undefined, gift: undefined, here: undefined, does: undefined, stay: false };
    const sign = (cls, html, x, y, z, show, fn) => { const key = cls + html, old = had.get(key); if (old) had.delete(key); const el = old ? old.el : document.createElement('button'); if (!old) { el.type = 'button'; el.className = cls; el.innerHTML = html; el.tabIndex = -1; hud.append(el); } el.onclick = fn; const s = Object.assign(old || { el, on: null, cls, key }, NONE, { x, y, z, show, fn }); signs.push(s); return s; };
    // a long name goes in two lines: a region's before its last word, a game's by the middle
    const lines = (s, half) => { let i = s.lastIndexOf(' '); if (half) for (let j = 0; j < s.length; j++) if (s[j] === ' ' && Math.abs(j - s.length / 2) < Math.abs(i - s.length / 2)) i = j; return i < 0 || s.length < 12 ? esc(s) : `${esc(s.slice(0, i))} <br>${esc(s.slice(i + 1))}`; };
    function labels() {
      hinted = -1e9; if (bubble) hush(); for (const s of signs.splice(0)) if (had.has(s.key)) s.el.remove(); else had.set(s.key, s); settled = ''; const to = homes.get(hint()), gifts = corners.filter((c) => c.gift && homes.has(c.id)).sort((a, b) => (b.id === lead) - (a.id === lead)); if (to) sign('i-do tap here', HAND, 0, 0, 0, () => !toy && !hands.held && !carry && !rising, () => {}).here = to;
      for (const g of REGIONS) if (!closed.has(g.id)) { const s = g.shelf && (window.MELLIS_SHELVES || []).find((x) => x.id === g.shelf); sign(`i-sign${s ? '' : ' small'}`, `${s ? `<i style="--of: ${s.color}">${s.icon}</i>` : ''}<b>${lines(M.t(g.name))}</b>`, g.sign[0], Math.max(0, built.height(...g.sign)), g.sign[1], away, () => { W.voice('hello'); visit(g); }).g = g; }
      for (const t of homes.values()) { const c = t.c; sign('i-plate', `<i aria-hidden="true" style="--of: ${tint(t)}">${c.icon || ''}</i><b>${lines(c.game ? M.t(c.game) : nameOf(c), 1)}</b><em aria-hidden="true"></em><span><u style="width:${(c.have / (c.total || 1)) * 100}%"></u></span>`, t.x, t.y, t.z + 0.9, () => !ride && !to && (!face || !(face.corner || face.wonder) || face.corner === t.corner) && v < 58 && v > 9 && Math.abs(t.x - tx) < v * (upright ? 0.5 : 0.9) && Math.abs(t.z - tz) < v * 0.8 && t.near3, () => enter(t)).corner = t; }
      if (tale && tale.t) { const s = sign('i-parcel', `<span class="i-box">${window.WorldArt ? WorldArt.parcel(1) : '🎁'}</span>`, 0, 0, 0, () => true, () => {}); s.gift = tale.t; }
      gifts.forEach((c, i) => { const s = sign(`i-parcel${i ? ' more' : ''}`, `<span class="i-ray"></span><span class="i-box">${window.WorldArt ? WorldArt.parcel(c.gift === true ? 2 : c.gift) : '🎁'}</span>${i ? '' : HAND}`, 0, 0, 0, () => true, () => open(c.id)); s.gift = homes.get(c.id); s.el.setAttribute('aria-label', '🎁 ' + nameOf(c)); });
      const calling = !to && !gifts.length && island.guest && island.guest(), came = calling && !calling.done && Toys.more.visit; if (came) { // somebody waits at the cove today
        const [x, z] = came.at, s = sign('i-found guest', `<i>${Pieces.svg(`guest${calling.i % Murals.WHO}`)}</i>`, x, 2, z + (upright ? 4 : -7), () => !rising && !hands.held && !gifts.length && v > 24 && v < 58 && !carry && Math.hypot(x - tx, z - tz) < v * 0.8, () => { W.voice('hello'); play('visit'); }), net = navigator.connection; s.el.setAttribute('aria-label', M.t(island.says('name') || { ca: '👋' }));
        came.plan(W, net && net.saveData).then((wish) => { if (wish && s.el.isConnected && !s.el.querySelector('em')) { s.el.insertAdjacentHTML('beforeend', `<em>${Pieces.svg(`wish-${wish}`)}</em>`); dirty = true; } }).catch(() => 0); }   // …and why: what they ask for

      const w = wonders.find((x) => !x.open && x.seats), site = w && !to && Toys.get(w.id); if (site) { // the next wonder says who it needs: a row of places, with the faces of those who are here already
        const faces = island.faces ? island.faces(w.sat) : []; sign('i-seats', [...Array(w.seats)].map((_, i) => `<i class="${i < w.sat ? 'in' : ''}">${i < w.sat ? faces[i] || '⭐' : ''}</i>`).join(''), site.at[0], site.sea ? 6.4 : built.height(...site.at) + (w.id === 'lighthouse' ? 8.6 : 6.4), site.at[1], () => W.now < seatsTill || (v < 28 && Math.hypot(site.at[0] - tx, site.at[1] - tz) < v * 0.5), () => { seats(w); flyTo(...site.see(upright, {}), 0, site.region); }).el.setAttribute('aria-label', M.t(w.name)); }
      if (toy) { if (toy.hand) { const d = toy, s = sign(`i-do ${toy.hand(W, mine[toy.id], upright)[3]}`, HAND, 0, 0, 0, () => !shown1 && toy === d, () => { shown1 = true; }); s.does = d; } }
      had.forEach((s) => s.el.remove()); had.clear(); dirty = true;
    }
    // ---------- The parcel: the twins' balloon brings it down to a door, and there it waits, over everything ----------
    let carry = null, lead = ''; // lead: the corner whose parcel is the great one; the others that wait are small, and only where they are
    const aside = () => (upright ? [6.4, 14] : [10, 8.4]);   // from the door: clear of the building and of the friends in front of it
    const giftAt = (t) => { // where it is now: under the balloon, falling, or at the door
      const x = t.x + aside()[0], z = t.z + aside()[1], y = Math.max(0, built.height(x, z)); if (!carry || carry.t !== t) return [x, y, z];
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
    // What all this is for, once: each house is a game, and the balloon brings a prize that lives there. Her finger ends it. → true when it is over
    let tale = null; const told0 = () => { if (!tale) return; const q = tale; tale = null; q.box.end(); if (!q.idle) { carry = null; labels(); } };
    // …or only a line under the bar for a moment, for who cannot hear it
    function note(line, ms = 5200) { rest().then(() => { if (!awake || tale) return; const q = (tale = { idle: true, box: doors.note(() => M.t(line), [], hud) }); setTimeout(() => { if (tale === q) told0(); }, ms); }); }
    async function tell(id, line) {
      if (!ready) await readyP; await rest(); const t = homes.get(id); if (!t || !awake || toy || hands.held || fingers.size) return false; told0(); rising = false; W.now = clock();
      const who = live.find((x) => x.prize && x.newest), [each, circle] = [0, 1].map((i) => () => M.t(line).split(/(?<=\.) /)[i]), svg = who && corners.flatMap((c) => c.out).find((q) => q.newest), q = (tale = { box: doors.note(each, ['🎲', '⭐', '🎁', svg ? svg.svg : '🏠'], hud) }), nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), on = () => tale === q && awake, [x, z0, to] = frontOf(t), z = z0 - (upright ? 3.6 : 2); labels();
      if (calm()) { flyTo(x, z, to, 0, t.region); await nap(2600); for (let i = 0; i < 4; i++) q.box.step(circle); await nap(4500); if (on()) { told0(); flyTo(MX, mid(), whole, 0, ''); } return true; }
      if (!away()) { flyTo(MX, mid(), whole, 1300, ''); await nap(1100); } if (!on()) return true; doors.wave(); await nap(1900); if (!on()) return true;
      const ms = 4200; q.t = t; carry = { t, t0: W.now, ms, a: [t.x - 26, t.z - 22], from: null }; labels(); q.box.step(circle); flyTo(x, z, to, ms * 0.6, t.region); await nap(1500); if (on()) q.box.step(); await nap(ms - 1500); if (!on()) return true;
      const g = giftAt(t); carry = null; q.t = null; labels(); W.voice('party'); q.box.step(); for (let i = 0; i < 14; i++) crowd.bit(i % 3 ? 'star' : 'heart', g[0], g[1] + 1.4, g[2] + 0.2, { vx: (Math.random() - 0.5) * 9, vy: 3 + Math.random() * 5, g: 9, size: 1.2, ms: 1100 });
      await nap(500); if (!on()) return true; q.box.step(); const p = live.find((o) => o.prize && o.newest); W.move(t, 'squash'); if (p) { const b = { x: p.x, z: p.z }; flyTo(b.x, b.z - (upright ? 6 : 9.5), upright ? 17 : 21, 800, t.region); for (const at of [500, 1300, 2100]) W.after(at, () => { if (on()) { p.busy = W.now + 1200; W.move(p, 'leap'); W.burst(p, 'heart', 5, 0.6, 1.2); W.voice('pop'); } }); } await nap(3000); if (!on()) return true;
      told0(); await flyTo(MX, mid(), whole, 1800, ''); return true;
    }
    const pathOf = () => { const c = carry, q = Math.min(1, (W.now - c.t0) / (c.ms * 0.8)), e = 1 - (1 - q) * (1 - q), t = c.t; return [mix(c.a[0], t.x + aside()[0], e), Math.max(0, built.height(t.x, t.z)) + mix(30, 12.5, e), mix(c.a[1], t.z + aside()[1] - 0.4, e)]; };
    function say(t, text, icon) { hush(); bubble = sign('i-say', `${icon ? `<i>${icon}</i>` : ''}<b>${esc(text)}</b>`, t.x, t.y, t.z, () => true, () => hush()); bubble.t = t; bubble.till = W.now + 3200; dirty = true; }
    function hush() { if (bubble) { bubble.el.remove(); signs.splice(signs.indexOf(bubble), 1); bubble = null; } }
    // every sign that has no size yet, all in one go: the page is laid out once, not once for each
    function measure() { const raw = signs.filter((s) => !s.w && !s.here && !s.does && !s.gift); for (const s of raw) if (s.pin) { s.pin = false; s.el.classList.remove('pin'); } for (const s of raw) { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; } }
    function placeSigns() {
      if (bubble && W.now > bubble.till) hush();
      const over = under0().id; if (v < 60) [...homes.values()].map((t) => [t, Math.hypot(t.x - tx, t.z - tz)]).sort((a, b) => a[1] - b[1]).forEach(([t, d], i) => { t.near3 = v < 34 ? i < 3 : t.region === over; });   // near, three names of corners; from higher, those of the region under her
      const high1 = v >= 34; if (high1 !== afar) { afar = high1; hud.classList.toggle('far', afar); for (const s of signs) if (s.corner) s.w = 0; settled = ''; } const many = high1 && [...homes.values()].filter((t) => t.region === over).length > (cam.w < 480 ? 3 : 4); if (many !== packed) { packed = many; hud.classList.toggle('many', many); for (const s of signs) if (s.corner) s.w = 0; settled = ''; }   // a full region: smaller names, and more places for each
      measure(); hud.classList.toggle('ask', clock() - touched > 4200 && !goal && !carry);
      top0 = (cam.top || 0) + 4; const busy = toy || hands.held || (tale && !tale.idle), boxOf = (t, w, up, down, much) => { const p = paint.toScreen(t.x, t.y, t.z), k = scale(t) * p.s; return [p.x - t.a.w * k * w, p.y - t.a.h * k * up, p.x + t.a.w * k * w, p.y - t.a.h * k * down, much]; };
      // what a sign must not cover, and how much it matters: other signs, the faces of her prizes, the buildings
      const taken = v < 60 ? live.filter((t) => t.prize && t.a && !t.hidden && !t.sea).map((t) => boxOf(t, 0.42, 1, 0, 3 - 2.9 * feet())) : []; if (lens) taken.push(lens); if (doors) taken.push(...doors.boxes()); if (away()) for (const t of homes.values()) if (t.a) { const b = boxOf(t, 0.44, 0.9, 0, 1); b[3] += 16; taken.push(b); }
      side = upright ? 6 : 68; foot = cam.h - (upright ? 82 : 6); for (const s of signs) if (s.gift) { if (busy && !(tale && s.gift === tale.t)) { s.on = false; s.el.classList.remove('on'); } else parcel(s, taken); }
      if (feet() && v < 60) for (const t of homes.values()) if (t.region === over && t.a) taken.push(boxOf(t, 0.4, 1, 0.3, 9));
      if (high1 && !busy) settle(taken);
      const named = new Set(); for (const s of signs) {
        if (busy && !s.does && !s.gift && s !== bubble) { if (s.on !== false) { s.on = false; s.el.classList.remove('on'); s.el.tabIndex = -1; } continue; }
        let on = s.show(); const t = s.t, c = s.corner; if (s.gift) continue; if (s.here) { const h = s.here, q = paint.toScreen(h.x + 0.6, h.y + (h.a ? h.a.h * scale(h) * 0.34 : 3), h.z); on = on && q.d > 1; if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); } s.w = s.h = 1; s.px = s.py = -99; s.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`; continue; } if (s.does) { const h = s.does.hand(W, mine[s.does.id], upright), q = paint.toScreen(h[0], h[1], h[2]); if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); } s.w = s.h = 1; s.px = -99; s.py = -99; s.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`; continue; }
        const p = !on ? null : t ? paint.toScreen(t.x, t.y, t.z, (t.a ? t.a.h * scale(t) : 3) * (t.mid ? 0.5 : 1)) : c ? roofOf(c) : paint.toScreen(s.x, s.y, s.z);
        if (on && (s.g && (p.y > cam.h + 6 || p.y < -30) || s.cls.startsWith('i-found') && (p.x < 8 || p.x > cam.w - 8 || p.y < 40 || p.y > cam.h - 8))) on = false; const turn = () => { if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); s.el.tabIndex = on ? 0 : -1; } }; if (!on) { turn(); continue; }
        const q = !c || !high1 ? nameOn(s, p, taken) : s.stay || !s.room ? pinOf(s, p, taken) : footOf(s, p, s.room);
        const { x, y, w, high } = q; s.room = q.room; if (c && !!q.pin !== !!s.pin) { s.pin = !!q.pin; s.el.classList.toggle('pin', s.pin); }
        turn(); if (!on) continue; if (c) named.add(c);
        taken.push([x - w / 2, y, x + w / 2, y + high, 14]); s.px = x; s.py = y; s.pw = w; s.ph = high; s.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0)`;
      }
      for (const t of homes.values()) t.named = named.has(t);
    }
    const ROOM = [[0, 0], [0, 9], [0, -9], [-16, 0], [16, 0], [0, 18], [0, -18], [0, 34], [0, -34], [0, 52], [0, -52], [0, 60], [0, -60], [0, 74], [0, -74], [-28, 0], [28, 0], [-28, 34], [28, 34], [-28, -34], [28, -34], [0, 98], [0, -98], [-56, 0], [56, 0], [-56, 40], [56, 40], [-56, -40], [56, -40], [-56, 90], [56, 90], [-56, -90], [56, -90], [0, 130], [0, -130]];

    const CROWD = [0, 10, -10, 20, 32, 44].flatMap((y) => [0, -18, 18, -36, 36, -56, 56, -76, 76, -100, 100].map((x) => [x, y])), PIN = 44, PINS = [0, 14, -14, 28, -28, 42].flatMap((y) => [0, -14, 14, -28, 28, -42, 42].map((x) => [x, y]));
    let lens = null, packed = false, afar = false, settled = '', top0 = 0, side = 0, foot = 0;
    const over2 = (b, x0, y0, x1, y1) => Math.max(0, Math.min(x1, b[2]) - Math.max(x0, b[0])) * Math.max(0, Math.min(y1, b[3]) - Math.max(y0, b[1]));   // how much of a sign lies on what is there
    // the nearest place that covers the least, and it does not jump for little
    function roomFor(s, x, y, w, high, list, wide, down, taken) {
      x = Math.max(w / 2 + side, Math.min(cam.w - w / 2 - side, x)); y = Math.max(top0, Math.min(foot - high, y)); let low = 1e9, best = null;
      for (const d of list) {
        if (Math.abs(d[0]) > wide || Math.abs(d[1]) > down) continue; const X = x + d[0], Y = y + d[1]; if (Y < top0 || Y + high > foot || X - w / 2 < side || X + w / 2 > cam.w - side) continue;
        let bad = (Math.abs(d[0]) + Math.abs(d[1])) * (s.g ? 14 : 8); for (const b of taken) bad += over2(b, X - w / 2 - 3, Y, X + w / 2 + 3, Y + high) * b[4]; if (d === s.room) bad = bad * 0.75 - 60; if (bad < low) { low = bad; best = d; }
      }
      return { x: x + (best ? best[0] : 0), y: y + (best ? best[1] : 0), w, high, room: best };
    }
    // where a sign would like to be; sideways the names of the edges step out over the sea
    function nameOn(s, p, taken) {
      const t = s.t, c = s.corner, few = s.g || c; let x = p.x; if (!upright && s.g && !s.y) x += Math.max(-1, Math.min(1, (s.x + 2) / 14)) * s.w * 0.4;
      return roomFor(s, x, t ? p.y - s.h : c ? p.y - s.h * 0.8 : s.cls.startsWith('i-found') ? p.y - 84 : p.y, s.w, s.h, s === bubble ? [] : ROOM, few ? 30 : 99, s.g && away() && (upright || s.y) ? 20 : few ? 60 : 130, taken);   // from high up the name of a region stays by it
    }
    // the round plate with the game's drawing, on its house
    const pinOf = (s, p, taken) => Object.assign(roomFor(s, p.x, p.y - PIN * 0.4, PIN, PIN, PINS, 99, 99, taken), { pin: true });
    // a name in a region: at the foot of its house, and from there where settle says
    const roofOf = (c) => paint.toScreen(c.x, c.y, c.z, (c.a ? c.a.h * scale(c) : 12) * (1 - feet()));
    const footOf = (s, p, d) => ({ x: Math.max(s.w / 2 + side, Math.min(cam.w - s.w / 2 - side, p.x)) + d[0] * Math.max(1, s.w / 104), y: Math.max(top0, Math.min(foot - s.h, p.y - mix(s.h * 0.8, 9, feet()))) + d[1], w: s.w, high: s.h, room: d });
    // The names of a region, all at once, once for each place she looks from (docs/WORLD.md, "Each house is a game")
    function settle(base) {
      const mine = signs.filter((s) => s.corner && s.show()), key = [goal ? '' : [cam.w, cam.h, Math.round(v / 3), Math.round(tx / 3), Math.round(tz / 3)], mine.map((s) => [s.corner.c.id, s.corner.a && s.corner.a.h])].join('|'); if (key === settled) return; const come = settled[0] === '|'; settled = key;
      const lie = (a, b) => over2(b, a[0] - 3, a[1], a[2] + 3, a[3]) * 14 + (over2(b, a[2] - 46, a[1], a[2], a[3]) + over2(a, b[2] - 46, b[1], b[2], b[3])) * 60, doors = mine.map((s) => paint.toScreen(s.corner.x, s.corner.y, s.corner.z));
      const all = mine.map((s, i) => { const p = roofOf(s.corner); return CROWD.map((d) => {
        const { x, y } = footOf(s, p, d), b = [x - s.w / 2, y, x + s.w / 2, y + s.h], far1 = doors.map((q) => Math.hypot(q.x - x, q.y - y)), own = far1.splice(i, 1)[0];
        return { d, b, bad: Math.hypot(d[0], d[1] * 1.3) * 14 + Math.max(0, own + 12 - Math.min(...far1)) * 300 + base.reduce((n, q) => n + over2(q, ...b) * q[4], b[0] < side || b[2] > cam.w - side || b[1] < top0 || b[3] > foot ? 1e6 : 0) };
      }); });
      const way = (pick, back, hold = 1) => {
        const now = all.map(pick), bad = (k, j) => now.reduce((n, o, i) => (i === j ? n : n + lie(k.b, o.b)), k.bad);
        for (let i = all.length * 12; i--;) { const j = back ? i % all.length : all.length - 1 - (i % all.length); for (const k of all[j]) if (bad(k, j) < bad(now[j], j) - hold) now[j] = k; }
        return { now, sum: now.reduce((n, k, j) => n + k.bad + bad(k, j), 0) };
      };
      const least = (at) => at.reduce((a, b) => (b.bad < a.bad ? b : a)), was = way((at, i) => at.find((k) => k.d === mine[i].room) || at[0], 0, 600), fresh = [way(least), way(least, 1), way((at) => at[0], 1)].sort((a, b) => a.sum - b.sum)[0], { now } = fresh.sum * (come ? 1 : 1.5) < was.sum ? fresh : was;
      mine.forEach((s, i) => { s.room = now[i].d; s.stay = mine.some((q, j) => j < i && !q.stay && over2(now[j].b, ...now[i].b) > s.w * s.h * 0.06); });
    }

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
      const p0 = paleOf(t); if (t.wonder === 'wheel' || t.wonder === 'balloon') { const to = toy || (face && face.wonder === t.wonder) ? 1 : 1 - 0.3 * band(); t.wk = calm() || !t.wk ? to : t.wk + (to - t.wk) * Math.min(1, dt * 5); }
      if (t.paint) { t.a = t.box; mist = p0 > 0.02 ? -p0 : 0; Z = t.wk < 0.995 ? t : null; t.paint.paint(W, t.me, t); mist = 0; Z = null; return; }
      const id = artId(t); if (t.on !== id) { t.on = id; t.a = null; } const a = t.a || (t.a = art[id]); if (!a) { lack(id); return; } const now = W.now, still = calm(), p = (id !== t.piece && P[id]) || P[t.piece] || {}, k = scale(t), kw = k * (t.squeeze || 1); let alpha = 1, dy = t.lift || 0;
      o.sway = p.sway || 0; o.flip = !!t.flip; o.mid = !!(t.mid || p.mid); o.shadow = p.float || t.sea || p.flat || t.cloud || t.puddle ? 0 : 1; o.r = o.g = o.b = 1; o.flash = 0; o.glass = !!p.smoke || p.tap === 'house' || p.tap === 'spin' || p.tap === 'bell'; o.ax = o.ay = 0; o.rot = t.tilt || 0; o.sq = t.sq0 || 0; o.clear = !!(t.cloud || t.balloon);
      if (t.lit > now) o.flash = 0.12;
      if (t.prize || t.wonder) { if (!t.came) t.came = still || t.held ? 1 : now; const q = (now - t.came) / 500; if (q < 1) alpha *= Math.max(0.03, q); }   // who comes later appears little by little
      if (t.move) { const m = Life.MOVES[t.move.kind], q = (now - t.move.t0) / m.ms; if (q >= 1) t.move = null; else { pose.dy = pose.rot = pose.sq = 0; m.f(q, pose); dy += pose.dy; o.rot += pose.rot; o.sq += pose.sq; if (q < 0.25) o.flash = 0.25 - q; } }
      else if (still) { /* nothing moves by itself */ } else if (p.float || t.sea) { dy += Math.sin(now / 900 + t.x) * 0.1; o.rot = Math.sin(now / 1300 + t.z) * 0.035; }
      else if (t.gait) { dy += Math.abs(Math.sin(t.gait)) * (t.prize ? 0.42 : t.piece === 'post' ? 0.04 : 0.12); o.rot = Math.sin(t.gait) * (t.piece === 'post' ? 0.02 : 0.06); if (t.prize) o.sq = Math.max(0, 0.12 - Math.abs(Math.sin(t.gait)) * 0.4); }
      else if (t.prize || p.big || t.home || t.folk) o.sq += Math.sin(now / 520 + t.x * 3) * (t.plot || t.home ? 0.012 : t.prize || t.folk ? 0.022 : t.piece === 'drac' ? 0.02 : 0);
      if (id === 'fire') o.sq += still ? 0 : Math.sin(now / 110) * 0.05;
      const s = paint.toScreen(t.x, t.y, t.z);
      if (t.cloud) { const f = far(); alpha = 0.94 * ss(mix(1.25, 0.5, f), mix(1.6, 0.75, f), s.d / cam.dist); if (t.wet > now) t.art = 'cloudWet'; else t.art = null; if (alpha < 0.02) return; }
      // from very close, what stands between her and the one she looks at becomes glass
      else if (v < 24 && t.z > tz + 0.8) { t.fade = ss(0.5, 0.78, s.d / cam.dist); alpha = t.fade; if (alpha < 0.02) return; } else t.fade = 1;
      const n0 = nearby(t); if (n0 < 1) { t.fade = Math.min(t.fade, n0); alpha *= n0; if (n0 < 0.02) return; }
      const veil = face && t !== face && t.z > face.z + 0.2 && !(face.wonder && (t.wonder === face.wonder || a.h * k < 3.2)) && Math.abs(t.x - face.x) < (a.w * k + (face.wide || 2.6)) / 2 && !t.cloud && !(face.corner && t.corner === face.corner) && !(face.corner && a.h * k < 2) ? 1 : 0; if (veil || t.veil > 0.01) { t.veil = still ? veil : (t.veil || 0) + (veil - (t.veil || 0)) * Math.min(1, dt * 5); alpha *= 1 - t.veil * 0.92; }   // nobody stands in front of that one
      if (t.puddle) { alpha *= sky.wet; t.ghost = sky.wet < 0.4; if (sky.wet < 0.02) return; }
      if (t.alpha != null) alpha *= t.alpha; if (t.angle != null) o.rot += t.angle; if (t.balloon) { o.shadow = 1; o.r = o.g = 1 + light.night * 0.75; o.b = 1 + light.night * 0.2; }
      // the lamps near by warm it up in the evening
      else if (light.night > 0.05 && !t.cloud && !t.sea) { if (t.warm == null || t.gait !== undefined && (frames + Math.floor(t.x)) % 8 === 0) t.warm = t.home && t.corner ? 1 : built.warm(t.x, t.z); const q = t.warm * light.night; o.r = 1 + q * 0.95; o.g = 1 + q * 0.42; o.b = 1 - q * 0.22; }
      if (p0 > 0.02) { o.flash = -p0; o.shadow = p0 > 0.5 ? 0 : o.shadow; }
      o.alpha = alpha; if (t.still) o.shadow = 0; if (t.mine) t.dy = dy;
      const near = v < 30 && fine.of(id) || a; paint.put(near, t.x, t.y + dy, t.z, near.w * kw, near.h * k, o);
      const sq = o.sq, turn = o.rot;
      if (t.gold && art.crown && p0 < 0.5) { const c = art.crown; o.shadow = 0; o.ax = -Math.sin(turn) * a.h * k; o.ay = Math.cos(turn) * a.h * k * (1 - sq) - 0.25 * k; paint.put(c, t.x, t.y + dy, t.z + 0.02, c.w * k, c.h * k, o); o.ax = o.ay = 0; if (!still && v < 60 && Math.random() < dt * 0.5) crowd.bit('spark', t.x + (Math.random() - 0.5) * 2.4, t.y + Math.random() * 3.4, t.z + 0.2, { size: 1.1, ms: 700 }); }
      if (t.kiteOf) { const h = t.kiteOf, x0 = h.x + (h.flip ? -0.75 : 0.75), y0 = h.y + 1.8, dx = t.x - x0, dyy = t.y - 0.8 - y0, len = Math.hypot(dx, dyy); plainly({ rot: Math.atan2(dyy, dx) - Math.PI / 2, alpha: 0.8 }); paint.put(art.line, (t.x + x0) / 2, (t.y - 0.8 + y0) / 2, t.z - 0.02, 0.1, len, o); }
      if (sky.rain > 0.3 && !t.guest && (t.folk || (t.prize && !t.sea && !t.orbit)) && !p.skips) { const u = art.paraigua, w = t.folk ? 1.25 : 1.5; plainly({ mid: false, alpha: alpha * ss(0.3, 0.6, sky.rain) }); paint.put(u, t.x + 0.3, t.y + dy + a.h * k * 0.74, t.z - 0.03, u.w * w, u.h * w, o); }
      if (p.parts && !t.site) for (const c of p.parts) { const b = art[c.piece]; if (!b) continue; const boost = t.boost ? Math.max(0, 1 - (now - t.boost) / 3200) : 0; t.spin = (t.spin || 0) + dt * (c.spin * (light.wind || 0) + boost * 13); o.rot = -t.spin; o.ax = (c.at[0] / U) * k; o.ay = (c.at[1] / U) * k * (1 - sq); o.mid = true; o.sway = 0; o.sq = 0; o.glass = false; paint.put(b, t.x, t.y + dy, t.z + 0.05, b.w * k, b.h * k, o); }
      if (t.piece === 'drac') { const open = t.awake > now && Math.sin(now / 400) < 0.985, b = art[open ? 'dracEyes1' : 'dracEyes0']; o.shadow = 0; paint.put(b, t.x, t.y + dy, t.z + 0.05, b.w * k, b.h * k, o); if (!open && !still && Math.random() < dt * 0.7) crowd.bit('zzz', t.x + 0.6, t.y + 3.4, t.z + 0.5, { vx: 0.5, vy: 1, size: 1.5, grow: 0.8, ms: 2300 }); }
      if (p.smoke && light.top[0] < 0.6 && Math.random() < dt * 0.25 && v < 60 && !still) W.smoke(t);
      if (id === 'fire' && !still && v < 60 && Math.random() < dt * 5) crowd.bit('spark', t.x + (Math.random() - 0.5) * 1.6, t.y + 2.4, t.z + 0.1, { vx: (Math.random() - 0.5), vy: 2.6, size: 0.9, ms: 1300 });
      // the lamps
      const lamps = t.lamps || t.glow || p.lamps, on = lamps && (light.night > 0.25 + (t.lampAt = t.lampAt || (hash(t.piece + t.x) % 50) / 140 + 1e-6) || t.lit > now || id === 'fire' || (sky.rain > 0.5 && t.home));
      if (on) { const pow = Math.max(light.night, t.lit > now ? 0.8 : id === 'fire' ? 0.55 : sky.rain * 0.5) * (still ? 0.74 : 0.72 + 0.04 * Math.sin(now / 160 + t.x * 7));
        for (const [lx, ly, r, col] of lamps) { const c = col ? rgb(col) : [1, 0.74, 0.34], q = (r / U) * 2.9 * k * mix(1, t.still ? 1.9 : homes.size > 10 ? 0.8 : 1.3, far()); plainly({ r: c[0], g: c[1], b: c[2], alpha: alpha * (1 - p0 * 0.7) * pow * (col && !still ? 0.9 + 0.35 * Math.sin(now / 420 + lx) : 1), ax: ((t.flip ? -lx : lx) / U) * kw, ay: (ly / U) * k }); paint.put(paint.GLOW, t.x, t.y + dy, t.z + 0.1, q, q, o); } }
      if (t.def && t.def.over) t.def.over(t, W);
      if (t.aim && !t.site) { const b = p.beam, X = t.x + (b[0] / U) * k, Y = t.y + (b[1] / U) * k, a0 = paint.toScreen(X, Y, t.z), a1 = paint.toScreen(...t.aim), dx = a1.x - a0.x, dy = a0.y - a1.y, len = Math.hypot(dx, dy) / a0.s + 2, an = Math.atan2(dy, dx); plainly({ rot: an, g: 0.93, b: 0.66, alpha: 0.75, ax: (b[0] / U) * k + Math.cos(an) * len / 2, ay: (b[1] / U) * k + Math.sin(an) * len / 2 }); paint.put(paint.BEAM, t.x, t.y, t.z + 4, len, 7, o); W.glow(t.aim[0], t.aim[1] + 0.8, t.aim[2] + 0.4, 11, [1, 0.9, 0.6], 0.8); W.glow(X, Y, t.z + 0.12, 8, [1, 0.93, 0.7], 0.9); }
      else if (p.beam && !t.site && (light.night > 0.4 || t.beam > now)) { const b = p.beam, an = still ? 0.4 : now / 1500, c = Math.cos(an), len = 34 * Math.abs(c) + 2, pw = Math.max(light.night, t.beam > now ? 0.8 : 0); plainly({ rot: c < 0 ? Math.PI : 0, g: 0.93, b: 0.66, alpha: 0.6 * pw, ax: (b[0] / U) * k + (c < 0 ? -len / 2 : len / 2), ay: (b[1] / U) * k }); paint.put(paint.BEAM, t.x, t.y, t.z + 0.1, len, 8, o); if (Math.sin(an) > 0.6) { const q = 9 * (Math.sin(an) - 0.6) * 2.5 + 2; o.ax = (b[0] / U) * k; o.rot = 0; paint.put(paint.GLOW, t.x, t.y, t.z + 0.12, q, q, o); } }
    }
    function showBit(b) {
      const k = (W.now - b.t0) / b.ms, a = art[b.piece]; if (!a) { lack(b.piece); return; } let s = b.size * (b.grow ? 1 + k * b.grow : 1); const al = (b.alpha == null ? 1 : b.alpha) * ss(0, b.grow ? 0.5 : 0.22, 1 - k); if (b.bloom) s *= Math.min(1.15, k * 26);
      plainly({ sway: b.bloom ? 1 : 0, flip: !!b.flip, mid: !b.bloom && b.peep == null, shadow: b.bounce ? 0.8 : 0, flash: b.piece === 'spark' || b.piece === 'star' ? 0.3 : 0, rot: b.rot, sq: b.flap ? Math.sin(W.now / b.flap) * 0.32 : 0, alpha: al }); paint.put(a, b.x, b.y, b.z, a.w * s, a.h * s, o);
      if (b.lamp) { plainly({ r: 1, g: 0.7, b: 0.3, alpha: al * 0.6 }); paint.put(paint.GLOW, b.x, b.y, b.z + 0.02, 3.2, 3.2, o); }
    }
    function showBalls() { const a = art.ball; if (a && v < 30) for (const b of [...crowd.groups.map((g) => g.ball), ...meet().balls()]) if (b) { plainly({ rot: b[3], shadow: 1 }); paint.put(a, b[0], b[1], b[2], a.w * 1.5, a.h * 1.5, o); } }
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
    function heavens() { const h = ((shown0 % 24) + 24) % 24, day = (h - 7) / 12, night = ((h < 12 ? h + 24 : h) - 20) / 10, H = light.horizon, R = 1 - H + 0.1, w = Math.min(cam.w, cam.h), dim = 1 - sky.rain * 0.85, now = calm() ? 0 : W.now;
      if (day > -0.08 && day < 1.08) { const sx = 0.8 - day * 0.56, sy = H + R * Math.sin(Math.max(-0.2, Math.min(1.1, day)) * Math.PI) * 0.46, rot = Math.sin(now / 2400) * 0.12 + spin(); plainly({ clear: true, rot, g: 0.8, b: 0.45, alpha: 0.5 * dim }); paint.sky(paint.GLOW, sx, sy, w * 0.62, o); plainly({ clear: true, rot, alpha: dim }); paint.sky(art.sun, sx, sy, w * 0.17, o); }
      if (night > 0 && night < 1) { const sx = 0.8 - night * 0.55, sy = H + R * Math.sin(night * Math.PI) * 0.5, rot = Math.sin(now / 2600) * 0.06 + spin(); plainly({ clear: true, rot, r: 0.6, g: 0.7, alpha: 0.45 * dim }); paint.sky(paint.GLOW, sx, sy, w * 0.55, o); plainly({ clear: true, rot, r: 2, g: 1.75, b: 1.1, alpha: dim }); paint.sky(art.moon, sx, sy, w * 0.14, o); } }

    let judge = Infinity, awake = false, parted = false, proof = 0, good = 0, last = 0, frames = 0, ready = false, dirty = true, lost = false, retry = 0, asked = 0;
    function frame(at) {
      asked = 0; if (!awake) return; asked = requestAnimationFrame(frame); if (document.hidden) return; if (lost) { again(); return; } if (!paint) return; at *= PACE;
      // at rest it breathes at 30 pictures a second and gets drowsy little by little (docs/WORLD.md, "The phone stays cool"). With "reduce motion", only when something changes
      const quiet = clock() - touched, rest = quiet > 5000 && !goal && !fingers.size && !ride && !(toy && toy.busy && toy.busy(mine[toy.id])); const lull = !rest || toy || quiet < 20e3 ? 0 : quiet < 60e3 ? 64 : quiet < 180e3 ? 120 : 480; if ((rest || steady) && at - last < (lull || 29) * PACE) return;
      if (rest && parted) { callFar(); if (at > judge && marks && paint) paint.dive(); }
      if (calm() && parted && !dirty && !(toy && (fingers.size || (toy.busy && toy.busy(mine[toy.id])))) && !goal && !fingers.size && !bits.length && !timers.length && !bubble && W.now - wink > 1200 && !shown.some((t) => t.move) && !live.some((t) => t.move)) { last = at; return; } dirty = false;
      const gap = at - last; last = at; const t0 = clock(); W.now = t0; dt = Math.min(0.05 * PACE, gap / 1000); if (gap < 700 * PACE && !loading && t0 > judge && (fingers.size || goal || ride)) { gaps.push(gap / PACE); if (gaps.length > 240) gaps.shift(); }
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i] && timers[i][0] <= t0) timers.splice(i, 1)[0][1]();
      Year.sky(weather, (t0 - born) / 1000, sky); if (calm()) { sky.rain = 0; sky.bow = sky.wet = weather === 'rain' ? 1 : 0; } const dim = toy && toy.dusk ? 1 : 0, fast = toy && Toys.more[toy.id] ? 2.4 : 1; if (eve !== dim) { eve = calm() ? dim : dim ? Math.min(1, eve + dt * 0.55 * fast) : Math.max(0, eve - dt * 0.8 * fast); if (eve === dim) crowd.dusk(); } const lean = (toy && toy.tilt) || 0; tilt = Math.abs(tilt - lean) < 0.002 || calm() ? lean : tilt + (lean - tilt) * Math.min(1, dt * 2.4); relight(); light.time = calm() ? 8 : t0 / 1000;
      if (goal) { const g = goal, k = Math.min(1, (t0 - g.t0) / g.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; tx = mix(g.x0, g.x, e); tz = mix(g.z0, g.z, e); v = Math.exp(mix(Math.log(g.v0), Math.log(g.v), e)) + Math.sin(e * Math.PI) * g.up * 0.55; if (k >= 1) { goal = null; tellAt(g.region !== undefined ? g.region : where().region); setTimeout(() => g.ok(true)); } }
      else if (ride) { const q = 1 - Math.exp(-dt * 2.6); tx += (ride.x - tx) * q; tz += (ride.z - 0.6 - tz) * q; v += ((upright ? 21 : 17) - v) * q * 0.7; tellAt(under0().id); touched = t0; }
      else if (toy) { const e = toy.eye ? toy.eye(W, mine[toy.id], upright) : toy.view(upright), q = calm() ? 1 : 1 - Math.exp(-dt * 4); tx += (e[0] - tx) * q; tz += (e[1] - tz) * q; v += (e[2] - v) * q; if (toy.front) before(toy); if (toy.eye) tellAt(under0().id); if (fingers.size) toyAt = t0; else if (t0 - toyAt > 90000) leave(); }
      else if (face && face.with && face.with.eye && !fingers.size && mine[face.wonder].x != null) { const e = face.with.see(upright, mine[face.wonder]), q = Math.hypot(e[0] - tx, e[1] - tz) < 0.8 ? 0 : calm() ? 1 : 1 - Math.exp(-dt * 2.6); tx += (e[0] - tx) * q; tz += (e[1] - tz) * q; }   // the whale does not stay where it was: the camera goes with it until she touches the land
      else if (!fingers.size && Math.abs(vx) + Math.abs(vz) > 0.05) { tx += vx * dt; tz += vz * dt; const q = Math.exp(-dt * 3.4); vx *= q; vz *= q; keep(); } else if (!fingers.size && !rising) tellAt(where().region);
      if (face && face.wonder === 'train' && !ride && crowd.train.wait < 1) crowd.train.wait = 1; if (hands.held) face = hands.held; else if (face && face.mine) face = null;   // nobody stands in front of what she is placing
      if (ready && meet().held) carrying(); if (ready && hands.drag && moved && fingers.size) { const [x, y] = [...fingers.values()][0]; edges(x, y); hands.carry(x, y, dt); touched = t0; } if (!goal && !ride && !toy) keep(); W.upright = upright; W.few = level < 3; look(); W.dive = null; if (ready) for (const d of toys()) if (d.on && d.move && (toy === d || !calm() || !mine[d.id].still)) { mine[d.id].still = true; d.move(W, mine[d.id], dt, toy === d); } light.dive = W.dive; light.horizon = 0.5 + 0.5 * (Math.tan(cam.pitch) / Math.tan(cam.fov / 2) + cam.off) - mix(0.1, 0, far());
      if (ready) { if (!calm()) crowd.move(dt); hands.move(dt); crowd.moveBits(dt); if (clouds) clouds.move(); if (calls) calls.move(dt); if (t0 - calledAt > 400) callNear(); }
      if (ready && marks) marks.move();
      if (ready) pale();
      // from the back to the front, only what is on the screen
      paint.begin(); live.sort((a, b) => a.z - b.z); if (frames % 16 === 0) for (const t of live) t.out = hid(t);
      const zs = paint.toLand(cam.w / 2, cam.h + 30), zn = paint.toLand(cam.w / 2, 0), z1 = zs ? zs.z + 3 : 200, z0 = zn ? zn.z - 30 : -200, wide = (z) => (cam.dist + (tz - z)) * Math.tan(cam.fov / 2) * (cam.w / cam.h) * 1.12 + 8;
      if (ready) {
        if (light.horizon < 1.1) heavens(); let j = 0, q = 0, bow = false; const n = shown.length, m = live.length, zb = tz - v * 0.42;
        while (j < n || q < m) { const t = q >= m || (j < n && shown[j].z <= live[q].z) ? shown[j++] : live[q++]; if (!bow && t.z > zb) { bow = true; rainbow(); } if (t.hidden || t.out || t.z < z0 || t.z > z1 || (Math.abs(t.x - tx) > wide(t.z) && !t.cloud)) continue; show(t); }
        showBalls(); if (calls) calls.over(); for (const b of bits) showBit(b); showAir(); for (const d of toys()) if (d.on && d.over) d.over(W, mine[d.id]); if (doors) doors.over(v, dt);
      }
      if (lacking.size) { need([...lacking]); lacking.clear(); } light.hid = !parted && !proof; paint.draw(light); placeSigns(); js.push(clock() - t0); if (js.length > 240) js.shift();
      // a phone that cannot keep up gets a softer picture, never a slower one
      if (frames % 12 === 6 && ready && !goal) fine.look();
      if (!parted) { // behind the clouds: when the ground is painted and ten pictures in a row have come on time, they part
        const now1 = performance.now(); if (proof) { good = gap / PACE < (level < 2 ? 60 : 36) ? good + 1 : 0; if (good > 9 || now1 - proof > 1500) lift1(); } else if (stood && !loading && !paint.T.fine) { proof = now1; good = 0; } return; }
      if (late && rest && t0 > judge) { late = false; slower(); }
      if (++frames % 16 || late || gaps.length < 200) return; if (gaps.slice(-200).sort((a, b) => a - b)[100] > 25) late = true;
    }
    const wake = () => { if (awake && !asked) { if (judge < 1e99) judge = Math.max(judge, clock() + 1500); last = clock(); asked = requestAnimationFrame(frame); } };

    // ---------- The canvas, the first time and every time the phone takes it away ----------
    function easel() { const cv = (level > 1 && probe && probe.canvas) || document.createElement('canvas'); probe = null; cv.setAttribute('aria-hidden', 'true'); const next = Painter(cv, { level, care, art, album, keep: Q.has('keep') }); return next && !next.gl.isContextLost() ? next : null; }
    async function canvas() {
      if (soon && soon.gl.isContextLost()) { soon = null; fell(); } const next = soon || easel(); soon = null; if (!next || next.gl.isContextLost()) return false; await next.ground(built, nap); if (next.gl.isContextLost()) return false; const cv = next.gl.canvas;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (paint && paint.gl.canvas === cv) { fell(); lost = true; retry = 0; dirty = true; } });
      if (paint) { const old = paint.gl.canvas, x = paint.gl.getExtension('WEBGL_lose_context'), was = cam; paint = null; if (x) x.loseContext(); old.remove(); cam = next.cam; Object.assign(cam, was); } else cam = next.cam;
      stage.append(cv); paint = next; shape(); look(true); if (tinted) paint.tint(tinted); return true;
    }
    // The same island on a new canvas. After four noes the page starts again: with no canvas, the list of games
    let tries = 0; const no = () => { lost = true; if (++tries > 3) location.reload(); };
    async function again() {
      if (clock() < retry || again.on || tries > 3) return; again.on = true; retry = clock() + 1500 * PACE; lost = false; root.classList.remove('ready', 'gone'); const fly = root.querySelector('.w-fly'); if (fly) fly.style = '';
      try { if (!(await canvas())) { no(); return; } const mine1 = paint; await add([...album.values()]); if (lost || paint !== mine1 || mine1.gl.isContextLost()) { no(); return; } } catch (e) { console.warn(e); no(); return; } finally { again.on = false; }
      tries = 0; dress(); dirty = true; if (parted) root.classList.add('ready');
    }
    let resolve; const readyP = new Promise((ok) => { resolve = ok; });
    // The ground takes the longest: it is worked out a little at a time. Behind an open corner, only when the phone has nothing else to do and she
    // has let it be for a second (warm)
    let stirred = 0; const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60)), nap = () => new Promise((ok) => { if (!awake) { const q = () => (awake || performance.now() - stirred > 1000 ? idle(ok, { timeout: 200 }) : setTimeout(q, 200)); q(); } else if (window.scheduler && scheduler.yield) scheduler.yield().then(ok); else setTimeout(ok); });
    let groundP = null; const ground = () => (groundP = groundP || (async () => { if (!corners.length) corners = island.corners(); const list = plan(); built = await Land.grow(list, nap, () => (awake ? 24 : 8)); return list; })());
    // whatever happens she does not stay in the clouds: with no land there is still the list of games (world.js)
    const begin0 = () => start().catch((e) => { console.error(e); if (parted) return; paint = null; stage.textContent = ''; can(); resolve(); });
    async function start() {
      fetchLate(); early1(); try { soon = easel(); } catch (e) { console.warn(e); } await nap(); const early = soon, looks = soon && soon.ready(), sheets = soon && firstSheets(), list = await ground(); if (soon) soon.grain(); await looks; crowd = Crowd(W); crowd.settle(); still.push(...built.things); await nap(); if (!(await canvas())) { can(); resolve(); return; } await nap();
      today(true); await nap(); relight(); settleAt(place0); await nap(); wake(); await (early === paint ? sheets : firstSheets()); if (document.fonts) await document.fonts.ready.catch(() => 0); if (cloudsP) { await cloudsP.catch((e) => console.warn(e)); clouds = window.Clouds && Clouds(W, { closed, shutAt, shut: () => island.corners().filter((c) => c.shut).map((c) => Land.plot(c.shelf, c.plot)) }); } ask(); await nap();
      ready = true; born = clock(); W.now = born; if (calm()) crowd.still(); crowd.dusk(); if (W.balloon) [W.balloon.x, W.balloon.y, W.balloon.z] = W.balloonAt(); dress(); dirty = true; can();
      if (list.some((h) => !h.joined)) { add(sleepers(list)); dress(); }
      // all that would stop the phone later is done now
      const long = new Promise((ok) => setTimeout(ok, 5000)); callNear(); await Promise.race([Promise.all([rest(), beforeP, nearP]).catch((e) => console.warn(e)), long]); await nap(); await Promise.race([queue, long]); await nap(); await Promise.race([queue, long]);
      stood = true; dirty = true; if (!awake) lift1();
    }
    // The files of the corners where she will come down are asked for at once, while the ground is being worked out
    let beforeP = null; function early1() {
      corners = island.corners(); veil(); if (corners.some((c) => c.shut)) cloudsP = file1('clouds.js'); if (island.before) beforeP = island.before(); if (!island.near) return; const n = newest() || (place0 && !(place0.corner || place0.region || place0.wonder) && { x: -18.6, z: 0 }); if (!n || hint()) return;
      const ids = corners.filter((c) => { const p = c.joined && c.have && Land.plot(c.shelf, c.plot); return p && Math.hypot(p.x - n.x, p.z - n.z - 4) < 26; }).map((c) => c.id); ids.forEach((id) => called.add(id)); nearP = island.near(ids);
    }
    let stood = false, nearP = null, can; const canP = new Promise((ok) => { can = ok; });
    // The clouds part, and the balloon goes to its place over the land
    function lift1() {
      if (parted) return; parted = true; proof = 0; judge = clock() + 15e3 * PACE; farAt = clock() + 5000; born = touched = clock(); dirty = true; const fly = root.querySelector('.w-fly');
      if (fly && awake && W.balloon && !calm()) { const b = W.balloon, p = paint.toScreen(b.x, b.y, b.z), r = fly.getBoundingClientRect(), o = root.getBoundingClientRect(), a = art.balloon; if (a && r.width) { b.hidden = true; setTimeout(() => { b.hidden = false; dirty = true; }, 1000); } if (a && r.width) fly.style.transform = `translate(${(p.x - (r.left - o.left + r.width / 2)).toFixed(1)}px, ${(p.y - (r.top - o.top + r.height / 2)).toFixed(1)}px) scale(${((a.w * scale(b) * p.s) / r.width).toFixed(3)})`; }
      root.classList.add('ready', 'full'); requestAnimationFrame(() => requestAnimationFrame(resolve)); if (rising) opening0(); setTimeout(() => root.classList.add('gone'), awake ? 1600 : 0);
    }
    // The first look. With nothing won yet: down to the houses there are. After that: from the newest of her prizes up to the whole
    async function opening0() {
      const to = homes.get(place0.front ? place0.corner : hint()); if (!to) { W.after(newest() ? 1700 : 600, () => { if (!rising) return; rising = false; if (!fingers.size && !goal) flyTo(MX, mid(), whole, 2400, ''); }); return; }
      await rest(); W.after(calm() ? 0 : 900, async () => { if (!rising) return; rising = false; if (fingers.size || goal) return; if (await flyTo(...viewOf(regionBy(to.region)), 2200, to.region) && hint() && island.calling) island.calling(); });
    }
    const newest = () => { const c = corners.find((q) => q.id === (island.newest ? island.newest() : '') && q.joined); return c && Land.plot(c.shelf, c.plot); };
    // What the first picture does not need comes as soon as it is up
    // (all asked for at once, while the ground is being worked out, and run in this order)
    const LATE = ['toys-art.js', 'toys.js', 'meetings.js', 'calls.js', 'doors.js', '../guests.js', 'visits-art.js', 'visits-scenes.js', 'visits.js', 'landmarks-art.js', 'landmarks.js', 'dragon.js', 'marks.js'], fetchLate = () => { Pieces.later(); if (!window.Drac) LATE.forEach((f) => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = HERE + f; document.head.append(l); }); };
    const file1 = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.async = false; s.src = HERE + f; s.onload = ok; s.onerror = no; document.head.append(s); });
    let more = null; const rest = () => (more = more || (Object.keys(Toys.list).length && window.Drac ? Promise.resolve() : Promise.all([canP, Pieces.later()]).then(() => Promise.all(LATE.map(file1))))
      .then(() => { marks = marks || Marks(W, { hud, trip: watch, watched: () => !!face && face.wonder === 'mark', seat: (id) => landAt(...Toys.ROOMS[id]).id, drop: (f) => { still = still.filter((t) => !f(t)); } }); })
      .then(() => { crowd.meets(); calls = Calls(W, { homes, next: (id) => (island.next ? island.next(id) : ''), hint, lately: () => (island.lately ? island.lately() : []), wonder: () => { const w = wonders.find((x) => !x.open && !x.team); return w && (w.id === 'lighthouse' ? still.find((t) => t.piece === 'lighthouse') : still.find((t) => t.wonder === w.id && t.piece !== 'raft')); } }); need(['peekWho', 'peekEyes', 'peekShut']); doors = Doors(W, { homes, named: (t) => !!t.named, top: () => (cam.top || 0) + 54, tint }); doors.dress(); asked2(); wonder(); dress(); labels(); dirty = true; }).catch((e) => { more = null; console.warn(e); }));
    // The corners she is near, or is flying to: their prizes come out of doors (island.near loads their files, once each)
    let calledAt = 0; const called = new Set();
    // …and the rest of them quietly, one at a time, once she has let the island be for five seconds. Never on a phone that saves data
    let farAt = Infinity;
    function callFar() {
      if (clock() < farAt || !island.near) return; const net = navigator.connection; if (net && net.saveData) { farAt = clock() + 5000; return; }
      const t = [...homes.values()].filter((o) => !called.has(o.corner) && o.c && o.c.have).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz))[0];
      farAt = Infinity; if (!t) { farAt = clock() + 5000; return; } called.add(t.corner); Promise.resolve(island.near([t.corner])).then(() => { farAt = clock() + 900; });
    }
    function callNear() {
      calledAt = clock(); if (!island.near) return; const x = goal ? goal.x : tx, z = goal ? goal.z : tz, h = goal ? goal.v : v; if (h > 60) return;
      const ids = [...homes.values()].filter((t) => !called.has(t.corner) && Math.hypot(t.x - x, t.z - z) < Math.max(26, h * 0.95)).map((t) => t.corner); if (ids.length) { ids.forEach((id) => called.add(id)); nearP = Promise.all([nearP, island.near(ids)]); }
    }
    let started = false, rising = false, place0 = null;
    const aimAt = (p) => { place0 = p; rising = (!calm() || !!hint() || p.front) && (p.front || !(p.corner || p.region || p.wonder)); };   // where she will be once there is land
    function show0(place) {
      awake = true; const first = !started; if (first) { started = true; aimAt(place || {}); begin0(); return; } if (!paint) { if (place) aimAt(place); return; }
      today(); shape(); stop(); settleAt(place); if (ready) ask(); wake(); if (stood) lift1();
    }
    function settleAt(place) {
      if (place) {
        const s = spotOf(place); [tx, tz, v] = s.to; if (rising && !hint() && !place.front) { const n = newest(); [tx, tz, v] = n ? [n.x, n.z + 4, 26] : [-18.6, 0, 26]; } told = s.region; look(true); hush();
        if (s.t && place.corner) { const b = back && back.corner === place.corner ? back : { tx: viewOf(regionBy(s.region))[0], tz: viewOf(regionBy(s.region))[1], v: viewOf(regionBy(s.region))[2], region: s.region }; back = null; W.now = clock(); told = null; W.after(calm() ? 0 : 500, () => { if (!fingers.size && !goal) flyTo(b.tx, b.tz, Math.min(whole, b.v), 0, b.region); }); }
      } else look(true);
      touched = clock(); dirty = true;
    }
    // The clouds go from a shelf she has just won: it is hers already (island.open), and this is only the moment. → when it is over
    async function part(shelf, line) {
      await rest(); if (!ready || !awake || !clouds) return; rising = false; ask(); const g = REGIONS.find((r) => r.shelf === shelf); note(line, 3400); root.classList.add('parting'); flyTo(...viewOf(g), 1100, g.id); const whole1 = await parted1; root.classList.remove('parting'); if (whole1) doors.wave();
    }
    let own = 0;                                                      // how many times she has asked for something else
    async function unveil(id) {
      const was = own; if (!ready) return; await rest(); if (own !== was) return; opening = id; asked2(); wonder(); dress(); const s = spotOf({ wonder: id }), trip = flyTo(...s.to, 0, s.region); before(s.w); await trip;
      const t = id === 'lighthouse' ? shown.find((x) => x.piece === 'lighthouse') : shown.find((x) => x.wonder === id && x.piece !== 'raft'), nap = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 200) : ms));
      if (t) { for (let i = 0; i < 3; i++) { W.voice('knock'); W.move(t, 'squash'); W.burst(t, 'smoke', 5, 0.3, 1.2); await nap(420); } }
      opening = ''; wonder(); dress(); const n = id === 'lighthouse' ? shown.find((x) => x.piece === 'lighthouse') : id === 'train' ? crowd.train.cars[0] : (mine[id] || {}).t || shown.find((x) => x.wonder === id && x.paint) || shown.find((x) => x.wonder === id); if (n) { n.a = n.a || n.box; W.move(n, 'squash'); W.burst(n, 'star', 22, 0.7, 1.4); W.burst(n, 'confetti', 14, 0.8, 1.4); W.voice('party'); if (id === 'lighthouse') { n.beam = W.now + 14000; n.lit = W.now + 14000; } }
      await nap(1100); if (id === 'train') { W.voice('steam'); crowd.train.wait = 0.2; await nap(2200); } else if (awake && !goal && !fingers.size && !hands.held) { await nap(700); if (own === was) play(id); }   // and it is in her hands at once
    }
    // Behind a corner she has come to straight from a game: the whole land, to its last drawing. A phone that saves data gets only the ground
    function warm() { if (started) return; const net = navigator.connection; if (net && net.saveData) { ground().catch(() => { groundP = null; }); return; } started = true; begin0(); }
    document.addEventListener('pointerdown', () => { stirred = performance.now(); }, { capture: true, passive: true }); setTimeout(warm, 1500);
    if (window.ResizeObserver) new ResizeObserver(() => { if (paint && awake && root.clientWidth) shape(); }).observe(root);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && awake) { dirty = true; if (paint && paint.gl.isContextLost()) lost = true; } });

    if (Q.has('meter')) readyP.then(() => document.head.append(Object.assign(document.createElement('script'), { src: `${HERE}meter.js` })));   // how it goes on this very phone, in a corner: ?meter=1
    return {
      ready: readyP, show: show0, change(ids) { if (ready) { if (!ids) today(); ask(ids); if (tale) tale.box.again(); } },
      sleep() { hands.end(); awake = false; leave(); if (ready && meet().held) meet().drop(); stop(); fingers.clear(); timers.length = 0; bits.length = 0; hush(); },
      flyTo: (place) => (place && place.wonder && !Toys.get(place.wonder) ? rest().then(() => go(place)) : paint ? go(place || {}) : readyP.then(() => (paint ? go(place || {}) : false))),
      step(d) { if (!paint) return; const w = where(), i = w.whole ? (d > 0 ? -1 : 0) : LOOP.indexOf(w.region); W.voice('pop'); visit(regionBy(LOOP[(i + d + LOOP.length) % LOOP.length])); },
      mine() { own++; told0(); rising = false; stop(); },                    // she asks for something: what the land tells and any flight of its own end
      unveil, bring, tell, note, part, stop: leave,
      // the land as she sees it now, for a postcard: painted once as big as the card needs, also on a phone that paints it small
      picture() {
        if (!paint || !ready || !awake || lost || paint.gl.isContextLost()) return null; const cv = paint.gl.canvas, was = [cv.width, cv.height, cam.k], k = Math.min(3, (upright ? 1000 : 1270) / cam.w), out = document.createElement('canvas');
        const once = (w, h, q) => { cv.width = w; cv.height = h; cam.k = q; cancelAnimationFrame(asked); last = -1e9; dirty = true; frame(performance.now()); };
        const undo = toy && toy.pose && toy.pose(W, mine[toy.id]);   // a wonder stands still for its picture
        try { once(Math.round(cam.w * k), Math.round(cam.h * k), k); } finally { if (undo) undo(); } out.width = cv.width; out.height = cv.height; out.getContext('2d').drawImage(cv, 0, 0); once(...was); return out;
      },
      hold: hands.hold, drop(to) { const r = root.getBoundingClientRect(), p = hands.drop(to && [to[0] - r.left, to[1] - r.top]); touched = clock(); labels(); dirty = true; return p; }, door(place) { const r = root.getBoundingClientRect(); if (!paint) return [r.left + r.width / 2, r.top + r.height / 2]; const p = place || {}, t = p.corner === 'casa' ? casa() : p.corner && homes.get(p.corner), g = p.region && regionBy(p.region), w = p.wonder && spotOf(p).to, s = t ? paint.toScreen(t.x, t.y + 2.4, t.z) : g ? paint.toScreen(g.at[0], built.height(...g.at), g.at[1]) : w ? paint.toScreen(w[0], 2, w[1]) : { x: cam.w / 2, y: cam.h / 2 }; return [r.left + s.x, r.top + s.y]; },
      mark: (id, seek) => rest().then(() => (marks ? marks.go(id, seek) : false)),
      regions: LOOP.map((id) => regionBy(id)).map((g) => ({ id: g.id, name: g.name, shelf: g.shelf })), get where() { return paint ? where() : { region: '', whole: true }; },
      // for the tests
<<<<<<< HEAD
      test: { hint, get marks() { return marks; }, play, leave, mine, hands, signs: () => signs, doors: () => (doors ? doors.seen() : []), get toy() { return toy ? toy.id : ''; }, get going() { return !!goal || rising || !ready; }, W, live, bits, gaps, js, homes, crowd: () => crowd, built: () => built, paint: () => paint, cam: () => cam, shown: () => shown, tap, under, act, sky, get level() { return level; }, get dots() { return { ease, steady, chip, care, fallen }; }, get fill() { return fill; }, get full() { return root.classList.contains('full'); }, get at() { return [tx, tz, v]; }, set at(p) { stop(); rising = false; [tx, tz, v] = p; look(true); told = where().region; dirty = true; }, get whole() { return whole; }, set hour(h) { hour = h; lit = -1; relight(); crowd.dusk(); dirty = true; }, get hour() { return hour; }, rain: (s) => { born = clock() - s * 1000; weather = 'rain'; }, calm: () => (weather = 'sun'), stay: () => { touched = clock() + 6e5; }, signs, slower, get face() { return face; }, wonderAt, screen: (t) => paint.toScreen(t.x, t.y, t.z) },
=======
      test: { hinted: () => hint(), seenAt, get marks() { return marks; }, play, leave, mine, hands, signs: () => signs, doors: () => (doors ? doors.seen() : []), get toy() { return toy ? toy.id : ''; }, get going() { return !!goal || rising || !ready; }, W, live, bits, gaps, js, homes, crowd: () => crowd, built: () => built, paint: () => paint, cam: () => cam, shown: () => shown, tap, under, act, sky, get level() { return level; }, get dots() { return { ease, steady, chip, care, fallen }; }, get fill() { return fill; }, get full() { return root.classList.contains('full'); }, get at() { return [tx, tz, v]; }, set at(p) { stop(); rising = false; [tx, tz, v] = p; look(true); told = where().region; dirty = true; }, get whole() { return whole; }, set hour(h) { hour = h; lit = -1; relight(); crowd.dusk(); dirty = true; }, get hour() { return hour; }, rain: (s) => { born = clock() - s * 1000; weather = 'rain'; }, calm: () => (weather = 'sun'), stay: () => { touched = clock() + 6e5; }, signs, slower, get face() { return face; }, wonderAt, screen: (t) => paint.toScreen(t.x, t.y, t.z) },
>>>>>>> first-visit-island
    };
  };
})();
