// L'illa de les Mellis: the one rewards world of the lab. The rules, what is saved and the pieces every page shares.
// The contract, with examples, is in docs/WORLD.md. The island itself (map, corners, the parcel's arrival) is in world/.
// Loaded after shared/app.js by the hub, the island, the families page and every game that has joined
// (a joined game also loads its own world/corners/<id>.js, for the names and drawings of its prizes).
// A game has joined when its entry in games.js says how many prizes its corner has: corner: 12.
(function () {
  const M = window.Mellis;
  const L = (ca, es, en) => ({ ca, es, en });
  const KEY = 'mellis.world';
  // Where the lab lives, from this file's own address: the same links work from the hub, a game or the island.
  const BASE = new URL('../', (document.currentScript && document.currentScript.src) || location.href).href;
  // The test corner (world/index.html?fixture=1) keeps its things in this tab only: it can never touch real prizes.
  const FIXTURE = /\/world\/(index\.html)?$/.test(location.pathname) && /[?&]fixture=1\b/.test(location.search);

  // ---------- The rules: pure functions, tested in scripts/test.mjs ----------
  // ids = the corner's prizes in order; levels = { id: 1..3 } (a prize that is not there is a shadow, level 0)
  // rules:start
  const rules = (() => {
    const ID = /^[A-Za-z0-9][\w-]{0,59}$/;                          // also keeps '__proto__' out of the saved objects
    const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
    const isLevel = (n) => n === 1 || n === 2 || n === 3;
    const GUESTS = 3;                                               // visitors a corner has room for
    const levelOf = (levels, id) => (isObj(levels) && own(levels, id) && isLevel(levels[id]) ? levels[id] : 0);
    const stars = (n) => Math.max(1, Math.min(3, Math.round(Number(n)) || 1));
    const shadow = (ids, levels) => ids.find((id) => !levelOf(levels, id));
    // the first of the lowest ones that can still improve
    const lowest = (ids, levels) => [1, 2].map((l) => ids.find((id) => levelOf(levels, id) === l)).find(Boolean);

    // The prize she plays for: the one she chose while it can still improve, else the next shadow, else the lowest; null = all golden
    function target(ids, levels, chosen) {
      if (ids.includes(chosen) && levelOf(levels, chosen) < 3) return chosen;
      return shadow(ids, levels) || lowest(ids, levels) || null;
    }
    // What a finished round brings: { prize, level, from, fresh }.
    // - the prize she plays for, if these stars improve it; if not, the next shadow
    // - no shadows left: the lowest prize goes up. Any round takes it to its trick (2); only three stars make it golden
    // - nothing can go up with these stars: again: true, a prize she has comes to celebrate (level = from)
    function win(ids, levels, chosen, n) {
      const got = stars(n), want = target(ids, levels, chosen);
      const give = (id, level) => ({ prize: id, level, from: levelOf(levels, id), fresh: !levelOf(levels, id) });
      if (want && got > levelOf(levels, want)) return give(want, got);
      const next = shadow(ids, levels);
      if (next) return give(next, got);
      const low = lowest(ids, levels);
      if (low && got > levelOf(levels, low)) return give(low, got);
      if (low && levelOf(levels, low) === 1) return give(low, 2);
      const id = want || ids[0];
      return id ? { ...give(id, levelOf(levels, id)), again: true } : null;
    }
    // A parcel joins the ones still closed; two for the same prize become one (from the oldest level to the newest). n: how many
    // rounds are in it (missing: one), because each finished round brings a thing for the land too
    const rounds = (x) => (Number.isInteger(x.n) && x.n > 1 && x.n < 1000 ? x.n : 1);
    function pack(parcels, got) {
      const same = parcels.find((x) => x.p === got.prize);
      if (!same) return [...parcels, { p: got.prize, l: got.level, f: got.from }];
      return parcels.map((x) => (x === same ? { p: x.p, l: Math.max(x.l, got.level), f: Math.min(x.f, got.from), n: rounds(x) + 1 } : x));
    }
    const count = (ids, levels) => ({
      have: ids.filter((id) => levelOf(levels, id)).length, total: ids.length, gold: ids.filter((id) => levelOf(levels, id) === 3).length,
    });
    // The wonders, built by all her prizes together, one after the other and each a little farther: the first at 4 prizes, the second at
    // 10, and the last of the list near LAST, within what the corners that have joined give (the test counts them): nobody ever waits for a corner that is not there. So a longer list only comes closer
    // together, and one that is open never closes. wonderAt(i, n): the prizes that open the i-th (from 1) of n
    // → the ones that are open and the next one, with its building site at stage 0…3 (3: it can open)
    const STAGES = 3, LAST = 120, SEATS = 6;
    const wonderAt = (i, n) => (i < 1 ? 0 : Math.round(6 * i - 2 + (n > 2 ? Math.max(0, Math.min(4, (LAST - 6 * n + 2) / ((n - 1) * (n - 2)))) : 0) * (i - 1) * (i - 2)));
    // seats: how many places its sign has, sat: how many are taken (the faces of her prizes)
    function wonders(list, have, opened, games) {
      const isOpen = (id) => Array.isArray(opened) && opened.includes(id), line = list.filter((x) => !x.team), next = line.findIndex((x) => !isOpen(x.id)), a = wonderAt(next, line.length), b = wonderAt(next + 1, line.length);
      const seats = Math.min(SEATS, b - a), part = (n) => Math.max(0, Math.min(n, Math.floor(n * (have - a) / (b - a))));
      return list.filter((x) => x.team || isOpen(x.id) || line.indexOf(x) === next)
        .map((x) => (x.team ? { id: x.id, name: x.name, team: true, open: isOpen(x.id), ...team(games) } : { id: x.id, name: x.name, of: STAGES, open: isOpen(x.id), stage: isOpen(x.id) ? STAGES : part(STAGES), ...(isOpen(x.id) ? {} : { seats, sat: part(seats) }) }));
    }
    // The last one of all needs every game of the lab, also those that have no corner yet: the dragon has a scale for each. games:
    // [{ id, have }] in their order for ever. A scale is stone (0), has its colour with the first prize (1), and is whole with NEED (2)
    const NEED = 3;
    function team(games) {
      const scales = (games || []).map((g) => ({ id: g.id, k: g.have >= NEED ? 2 : g.have > 0 ? 1 : 0, have: g.have }));
      return { of: Math.max(1, scales.length), stage: scales.filter((x) => x.k === 2).length, scales };
    }
    // Whatever was saved (or came in a backup) in the only shape the rest of the code sees:
    // { f: the format's number,
    //   c: { <corner>: { p: { prize: level }, t: chosen, w: [parcels], s: { the corner's own things } } }, v: [{ c, p, to }],
    //   l: { c, p } the last prize that came out of its parcel, only when there is one,
    //   b: { <corner>: [prizes] } what came over from a game's last album (once), and she has not been shown yet,
    //   o: [wonders] the ones already open, only when there is one,
    //   g: who has come to visit and been helped (guest, below), only when there is one,
    //   h: her own hand, the things she puts on the land (hand, below),
    //   y: { <what>: 1 } what has been told once (once, below),
    //   u: how much of the island is open while it is still opening (isOpen, below) }
    // What it does not know stays as it is (a newer version, or another tab, wrote it): what is saved only ever grows.
    // f only goes up, and only when an old shape means something else: a new field needs no new number.
    const FORMAT = 2;                                               // 1 = up to round 3 of the island, with no number
    const KNOWN = ['f', 'c', 'v', 'l', 'b', 'u'];
    function clean(raw) {
      const out = { f: Math.max(FORMAT, isObj(raw) && Number.isInteger(raw.f) ? raw.f : 0), c: {}, v: [] };
      if (isObj(raw)) for (const k of Object.keys(raw)) if (ID.test(k) && !KNOWN.includes(k)) out[k] = raw[k];
      const corners = isObj(raw) && isObj(raw.c) ? raw.c : {};
      for (const id of Object.keys(corners)) {
        const k = corners[id];
        if (!ID.test(id) || !isObj(k)) continue;
        const p = {};
        if (isObj(k.p)) for (const x of Object.keys(k.p)) if (ID.test(x) && isLevel(k.p[x])) p[x] = k.p[x];
        const w = [];
        for (const x of Array.isArray(k.w) ? k.w : []) {
          if (!isObj(x) || !ID.test(x.p) || !own(p, x.p) || !isLevel(x.l) || w.some((y) => y.p === x.p)) continue;
          w.push({ ...x, p: x.p, l: Math.min(x.l, p[x.p]), f: x.f === 1 || x.f === 2 || x.f === 3 ? Math.min(x.f, x.l) : 0 });
        }
        out.c[id] = { ...k, p, t: typeof k.t === 'string' && ID.test(k.t) ? k.t : null, w, s: isObj(k.s) ? k.s : {} };
      }
      for (const x of isObj(raw) && Array.isArray(raw.v) ? raw.v : []) {
        if (!isObj(x) || !ID.test(x.c) || !ID.test(x.p) || !ID.test(x.to) || x.c === x.to) continue;
        if (!out.c[x.c] || out.c[x.c].p[x.p] !== 3) continue;       // only golden prizes travel
        out.v = visit(out.v, x.c, x.p, x.to);
        out.v[out.v.length - 1] = { ...x };
      }
      const l = isObj(raw) && isObj(raw.l) ? raw.l : {};
      if (ID.test(l.c) && own(out.c, l.c) && ID.test(l.p) && own(out.c[l.c].p, l.p)) out.l = { ...l };
      const b = isObj(raw) && isObj(raw.b) ? raw.b : {};
      for (const id of Object.keys(b)) if (own(out.c, id) && Array.isArray(b[id])) out.b = { ...out.b, [id]: b[id].filter((x) => ID.test(x) && own(out.c[id].p, x)) };
      if (isObj(raw) && isObj(raw.u)) { const n = step(raw.u.n); out.u = { ...raw.u, n, s: Math.min(n, step(raw.u.s)) }; }
      return out;
    }
    // ---------- How much of the island is open ----------
    // A new child finds three houses, and the rest under the clouds. Each finished round, of any game, opens one step more, a shelf, for ever.
    // u: { n: the steps she has won, s: the ones she has seen open }. No u: all of it is open, as for anyone who played before the clouds
    const FIRST = ['memory', 'potions', 'cheetah'], STEPS = ['maths', 'language', 'world', 'english', 'make'];
    const step = (n) => (Number.isInteger(n) && n >= 0 ? Math.min(n, STEPS.length) : STEPS.length);
    // The first time ever, for who has played nothing and won nothing. true = there is something to save
    function begin(s) { if (s.u || Object.keys(s.c).length) return false; s.u = { n: 0, s: 0 }; return true; }
    const isWhole = (s) => !s.u || s.u.s >= STEPS.length;
    // A step she has won and not seen yet: the clouds wait for her
    const isAhead = (s) => !!s.u && s.u.s < s.u.n;
    // A shelf, or a game of it (id): a house with a prize in it is always seen
    const isOpen = (s, shelf, id) => isWhole(s) || STEPS.indexOf(shelf) < s.u.s || FIRST.includes(id) || !!(id && own(s.c, id) && Object.keys(s.c[id].p).length);
    const further = (s) => { if (s.u) s.u.n = step(s.u.n + 1); };
    // The next step she has won and not seen: it counts as seen from now on. → its shelf, or '' when there is none
    const reveal = (s) => (isAhead(s) ? STEPS[s.u.s++] : '');
    const openAll = (s) => { s.u = { n: STEPS.length, s: STEPS.length }; };
    // A golden prize goes to visit a corner (to = null: back home). In one place at a time; a full corner says goodbye to the oldest.
    function visit(visits, c, p, to) {
      let list = visits.filter((x) => !(x.c === c && x.p === p));
      if (!to || to === c) return list;
      const there = list.filter((x) => x.to === to);
      if (there.length >= GUESTS) list = list.filter((x) => x !== there[0]);
      return [...list, { c, p, to }];
    }
    // What she had won in a game's last album, before the island: { prize: level }. It comes over once, with no parcels, and
    // nothing she already has here goes down. true = something came
    function bring(s, id, won) {
      const got = Object.keys(won).filter((p) => ID.test(p) && isLevel(won[p]));
      if (!got.length || (s.b && own(s.b, id))) return false;
      const c = (s.c[id] = s.c[id] || { p: {}, t: null, w: [], s: {} });
      got.forEach((p) => { c.p[p] = Math.max(levelOf(c.p, p), won[p]); });
      // a parcel that waits is never taken away: the same prize comes out of it, as good as the old one was
      c.w = c.w.map((x) => (got.includes(x.p) ? { ...x, l: Math.max(x.l, won[x.p]) } : x));
      const come = got.filter((p) => !c.w.some((x) => x.p === p));
      s.b = { ...s.b, [id]: come };
      if (come.length) s.l = s.l || { c: id, p: come.find((p) => won[p] === 3) || come[come.length - 1] };
      return true;
    }
    // ---------- Her own hand: the things she puts on the island ----------
    // h: { l: [{ i: its number for ever, t: the thing, x, z: where it stands (missing: in the bag), f: 1 turned round }],
    //      d: how many she still has to choose, n: the last one that was there when she looked in her bag,
    //      m: the shape of the land those places are of (LAND; missing: the land before it was Mallorca) }
    const LAND = 2;
    // Read clean, never thrown away: what this version does not know (a thing of a newer one, another field) stays where it is
    const isAt = (x) => Number.isFinite(x.x) && Number.isFinite(x.z) && Math.abs(x.x) < 500 && Math.abs(x.z) < 500;
    const isThing = (x) => isObj(x) && Number.isInteger(x.i) && x.i > 0 && ID.test(x.t);
    const whole = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
    function hand(raw) {
      const h = isObj(raw) ? raw : {}, seenOnes = new Set();
      return { ...h, l: (Array.isArray(h.l) ? h.l : []).filter((x) => isThing(x) && !seenOnes.has(x.i) && seenOnes.add(x.i)), d: whole(h.d), n: whole(h.n) };
    }
    // One more for her, in the bag. → its number
    function give(h, t) { const i = h.l.reduce((n, x) => Math.max(n, x.i), 0) + 1; h.l.push({ i, t }); return i; }
    // A parcel is open: a thing to choose for each round that was in it. Only with all of the island open: before, there are games, prizes and clouds
    const due = (h, x) => { h.d += rounds(x); };
    // She takes one of the two. → its number, or nothing when there is none to choose
    const pick = (h, t) => { if (!h.d) return 0; h.d -= 1; return give(h, t); };
    // Somebody who already had prizes when the things came finds a few in her bag, once (h is saved from then on)
    function start(list, have) { const h = { ...hand(null), m: LAND }; for (let i = have < 4 ? 0 : Math.min(5, 3 + Math.floor(have / 20)); i > 0; i--) give(h, offer(list, h)[0]); return h; }
    // Which two come next: the ones she has fewest of (for how many of it there should be), in the list's order. No luck:
    // with the same things always the same two, so the one she leaves is one of the two again next time
    function offer(list, h) {
      const had = (t) => h.l.filter((x) => x.t === t.id).length / (t.many || 1);
      return list.map((t, i) => ({ id: t.id, n: had(t), i })).sort((a, b) => a.n - b.n || a.i - b.i).slice(0, 2).map((x) => x.id);
    }
    function put(h, i, at, flip) {
      const x = h.l.find((y) => y.i === i), r = (n) => Math.round(n * 10) / 10;
      if (!x) return false;
      delete x.x; delete x.z; delete x.f;
      if (at) { x.x = r(at[0]); x.z = r(at[1]); if (flip) x.f = 1; }
      return true;
    }
    // The land changed its shape: every thing that stands on it goes where to(x, z, its id) says, once
    const elsewhere = (h) => !(h.m >= LAND);
    function moved(h, to) {
      if (!elsewhere(h)) return false;
      for (const x of h.l) if (isAt(x)) { const at = to(x.x, x.z, x.t); put(h, x.i, at, x.f === 1); }
      h.m = LAND;
      return true;
    }
    // ---------- Who comes to visit the island, one each day she opens it ----------
    // g: { n: how many she has helped (each one left a tile of the wall by the beach), d: the day of the last, 'YYYY-MM-DD' }. The one who
    // has not been helped waits, whatever the days that pass: nothing is ever lost, and nothing is counted but the tiles.
    // → { i: its number, n: the tiles she has, done: it has been helped today }, or nothing until she has three prizes
    const VISITS = 3;
    function guest(g, day, have) {
      const n = isObj(g) ? whole(g.n) : 0, done = n > 0 && g.d === day;
      return have < VISITS && !n ? null : { i: done ? n - 1 : n, n, done };
    }
    const helped = (g, day) => { const was = isObj(g) ? g : {}; return was.d === day && whole(was.n) ? was : { ...was, n: whole(was.n) + 1, d: day }; };
    return { guest, helped, hand, give, offer, due, pick, start, put, isAt, LAND, elsewhere, moved, wonders, wonderAt, FIRST, STEPS, begin, isWhole, isAhead, isOpen, further, reveal, openAll, GUESTS, FORMAT, ID, levelOf, stars, target, win, pack, count, clean, visit, bring };
  })();
  // rules:end

  // ---------- What is saved: one key, read fresh every time (a backup preview and another tab see the truth) ----------
  function state() {
    if (!FIXTURE) return rules.clean(M.store.get(KEY, null));
    try { return rules.clean(JSON.parse(sessionStorage.getItem(KEY))); } catch (e) { return rules.clean(null); }
  }
  // The same, only to look at it (never change what it gives): a corner asks who is away many times in every picture, so it is read again
  // only when something else has been saved
  let raw = null, looked = null;
  function look() {
    try { const now = (FIXTURE ? sessionStorage : localStorage).getItem(KEY); if (!looked || now !== raw) { looked = state(); raw = now; } return looked; } catch (e) { return state(); }
  }
  function save(s) {
    if (!FIXTURE) return M.store.set(KEY, s);
    try { sessionStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }
  const corner = (s, id) => (s.c[id] = s.c[id] || { p: {}, t: null, w: [], s: {} });
  const seen = (s, id) => s.c[id] || { p: {}, t: null, w: [], s: {} };

  // ---------- The corners ----------
  const defs = {};
  const games = () => [...(window.MELLIS_GAMES || []), ...(window.MELLIS_LEARN || [])];
  const game = (id) => games().find((g) => g.id === id) || null;
  const on = (id) => !!defs[id] || !!(game(id) && game(id).corner);
  const joined = () => games().filter((g) => on(g.id));
  const idsOf = (id) => (defs[id] ? defs[id].prizes.map((p) => p.id) : []);
  const TRICKS = ['hop', 'spin', 'fly', 'sing', 'dance', 'wave', 'glow', 'splash'];

  function add(def) {
    def.prizes.forEach((p, i) => { if (!p.trick) p.trick = TRICKS[i % TRICKS.length]; });
    defs[def.id] = def;
    bring();
    return def;
  }
  // What she had won in a game before it joined comes over once. A new game says it in games.js, before: (read, mine) => ({ prize: level }),
  // so the hub knows with no corner file loaded. Here, the first two, whose own pages bring it too: { got, then() after it is saved }
  const BEFORE = {
    // the last album's cuckoos had the same ids
    clock() { const a = M.store.get('mellis.clock.album', null) || {}; return { got: Object.keys(a).reduce((o, k) => { if (a[k]) o[k] = a[k] === 2 ? 3 : 1; return o; }, {}) }; },
    // each craft on the cork board brings its folded friend, the oldest first, and remembers which one (games/crafts/crafts.js, reward)
    crafts() {
      const IDS = ['boat', 'frog', 'kite', 'cat', 'pinwheel', 'fish', 'plane', 'tulip', 'fan', 'butterfly', 'dragon', 'crane'], got = {};
      let pins = M.store.get('mellis.crafts.board', []);
      if (!Array.isArray(pins) || pins.some((p) => p && p.prize)) return { got };
      const first = pins.filter((p) => p && typeof p === 'object').slice(-IDS.length).reverse(); // the board has the newest first
      first.forEach((p, i) => { got[IDS[i]] = [1, 2, 3].includes(p.lv) ? p.lv : 1; });
      return { got, then() { pins = pins.map((p) => (first.includes(p) ? { ...p, prize: IDS[first.indexOf(p)] } : p)); M.store.set('mellis.crafts.board', pins); } };
    },
  };
  function bring() {
    if (FIXTURE) return;
    const s = state(), then = over(s);
    if (then.length && save(s)) then.forEach((f) => f && f());
  }
  // Puts in s what comes over → what each game still has to do once s is saved
  function over(s) {
    const then = [];
    for (const id of new Set([...Object.keys(BEFORE), ...games().filter((g) => g.before).map((g) => g.id)])) {
      const c = seen(s, id);
      if (!on(id) || (s.b && s.b[id]) || (id === 'crafts' && (c.w.length || Object.keys(c.p).length))) continue;
      let old = null;
      try { old = BEFORE[id] ? BEFORE[id]() : { got: game(id).before((k, d) => M.store.get(k, d), c.w.reduce((o, x) => ({ ...o, [x.p]: x.l }), { ...c.p })) || {} }; } catch (e) { console.error(e); continue; } // odd old data never stops a page
      if (rules.bring(s, id, old.got)) then.push(old.then);
    }
    return then;
  }
  // How many prizes there are in what is saved, with what would come over: for what a backup file holds. It saves nothing
  function held() { const s = state(); over(s); return joined().reduce((n, g) => n + Math.min(Object.keys(seen(s, g.id).p).length, g.corner || Infinity), 0); }
  // Who came over and has not been shown yet: [{ corner, ids }]. The island shows them all in one moment, and says so with greeted()
  const already = () => { const b = look().b || {}; return Object.keys(b).filter((id) => on(id) && b[id].length).map((id) => ({ corner: id, ids: b[id] })); };
  function greeted() { const s = state(); if (!s.b) return true; Object.keys(s.b).forEach((id) => { s.b[id] = []; }); return save(s); }
  // A corner's files, brought when they are needed. load: its prizes and its building (the island, a trip, a game).
  // enter: its scene too, when she goes in: a corner that says mount: 'scene' keeps it in world/corners/<id>-scene.js,
  // which hands it over with mount(id, fn), and may say what else it waits for (needs: () => a promise). Both → Promise of the corner's definition
  const loading = {};
  const file = (name) => (loading[name] = loading[name] || new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `${BASE}world/corners/${name}.js`;
    s.onload = ok;
    s.onerror = () => { delete loading[name]; s.remove(); no(new Error(`world/corners/${name}.js did not load`)); };
    document.head.appendChild(s);
  }));
  function load(id) {
    if (defs[id]) return Promise.resolve(defs[id]);
    if (!on(id)) return Promise.reject(new Error(`no corner ${id}`));
    return file(id).then(() => { if (!defs[id]) throw new Error(`world/corners/${id}.js adds no '${id}'`); return defs[id]; });
  }
  const enter = (id) => load(id).then((d) => (d.mount !== 'scene' ? d
    : Promise.all([file(`${id}-scene`), d.needs && d.needs()]).then(() => { if (d.mount === 'scene') throw new Error(`world/corners/${id}-scene.js mounts no '${id}'`); return d; })));
  const mount = (id, fn) => { defs[id].mount = fn; };
  const prizeOf = (id, prize) => (defs[id] && defs[id].prizes.find((p) => p.id === prize)) || null;
  // How a prize goes about, for the land and for its meetings: what its corner says (traits: ['swims', 'sings']), or what its trick tells
  const GOES = { fly: 'flies', splash: 'swims', sing: 'sings', dance: 'dances', spin: 'rolls', glow: 'glows' }, WAYS = ['walks', 'flies', 'swims'];
  function traits(id, prize) {
    const p = prizeOf(id, prize), t = [...((p && p.traits) || (p && GOES[p.trick] ? [GOES[p.trick]] : []))];
    return t.some((x) => WAYS.includes(x)) ? t : ['walks', ...t];
  }
  const levels = (id) => { const p = seen(look(), id).p; return idsOf(id).reduce((o, x) => { o[x] = rules.levelOf(p, x); return o; }, {}); };

  // ---------- What the games call ----------
  function target(id) {
    const s = seen(look(), id), t = rules.target(idsOf(id), s.p, s.t), p = t && prizeOf(id, t);
    return p ? { id: p.id, name: p.name, level: rules.levelOf(s.p, p.id) } : null;
  }
  // The shadow she wants next (null: back to the next one in line)
  function choose(id, prize) {
    const s = state();
    corner(s, id).t = prize && idsOf(id).includes(prize) ? prize : null;
    return save(s);
  }
  // A finished round. Saved at once, before anything moves; the parcel stays closed until she pops it on the island.
  function win(id, n) {
    const ids = idsOf(id);
    if (!ids.length) { console.warn(`M.world.win: world/corners/${id}.js is not loaded`); return null; }
    const s = state(), c = corner(s, id);
    const got = rules.win(ids, c.p, c.t, n);
    if (got.again && !rules.target(ids, c.p, c.t)) { // all golden: any of them comes to the party
      got.prize = M.pick(ids); got.level = got.from = 3;
    }
    c.p[got.prize] = Math.max(rules.levelOf(c.p, got.prize), got.level);
    c.w = rules.pack(c.w, got);
    if (c.t === got.prize) c.t = null;
    rules.further(s);
    save(s);
    return got;
  }
  // { have, total, gold }: for the hub's door. The hub does not load the corners, so there the total comes from games.js.
  function read(id) {
    const p = seen(look(), id).p;
    if (defs[id]) return rules.count(idsOf(id), p);
    const total = (game(id) || {}).corner || 0, all = Object.keys(p);
    return { have: Math.min(all.length, total), total, gold: Math.min(all.filter((x) => p[x] === 3).length, total) };
  }
  // What is open: isOpen('clock'), a game · isOpen('maths'), a shelf: a house of it at least · whole(): all of it · ahead(): the clouds wait for her · reveal(): the next shelf to open, saved as seen
  const isOpen = (id) => games().some((g) => (g.id === id || g.shelf === id) && (rules.isOpen(look(), g.shelf, g.id) || M.store.get('mellis.played', []).includes(g.id))), whole = () => rules.isWhole(look()), ahead = () => rules.isAhead(look());
  const reveal = () => { const s = state(), r = rules.reveal(s); return r && save(s) && r; }, openAll = () => { const s = state(); rules.openAll(s); return save(s); };
  // Who has no prize yet from a game that knows how to begin by itself (go, in games.js): straight to its first round, which teaches it · play: where a game starts
  const first = (id) => !!(game(id) || {}).go && !read(id).have, play = (id) => `${BASE}${game(id).path}${first(id) ? '?go=1' : ''}`;
  // Every prize she has seen on the island, in all the corners: what the wonders are built with. Not the ones still in a parcel, nor
  // the ones that came over from before the island and that nobody has shown her yet
  // every game with a house of its own on the land, the first shelf first: the dragon's scales, from its neck to its tail
  const team = () => (window.MELLIS_SHELVES || []).flatMap((s) => games().filter((g) => g.shelf === s.id && g.plot).sort((a, b) => a.plot - b.plot));
  const teamNow = () => team().map((g) => ({ id: g.id, have: on(g.id) ? read(g.id).have - parcels(g.id).filter((x) => !x.from).length : 0 }));
  const wonders = (list) => rules.wonders(list, joined().reduce((n, g) => n + read(g.id).have - parcels(g.id).filter((x) => !x.from).length, 0) - already().reduce((n, x) => n + x.ids.length, 0), look().o, teamNow());
  function wonder(id) { const s = state(), o = Array.isArray(s.o) ? s.o : []; s.o = o.includes(id) ? o : [...o, id]; return save(s); } // it is open now, for ever
  // Who comes to visit today. day: 'YYYY-MM-DD'
  // What is told only once, ever: once('circle') is true the first time, and saved before anything moves · knows('circle')
  const knows = (key) => { const y = look().y; return !!(y && y[key]); };
  function once(key) { if (knows(key)) return false; const s = state(); s.y = { ...s.y, [key]: 1 }; return save(s); }
  const total = () => joined().reduce((n, g) => n + read(g.id).have, 0), guest = (day) => rules.guest(look().g, day, total());
  function helped(day) { const s = state(); s.g = rules.helped(s.g, day); return save(s); }
  // Her own hand (world/things.js has the list). at: [x, z] of the land; none: it is in the bag
  const hand = () => rules.hand(look().h);
  function change(f) { const s = state(), h = rules.hand(s.h), r = f(h); s.h = h; return save(s) && r; }
  const things = {
    all: () => hand().l.map((x) => ({ key: x.i, id: x.t, at: rules.isAt(x) ? [x.x, x.z] : null, flip: x.f === 1 })),
    placed: () => things.all().filter((x) => x.at), bag: () => things.all().filter((x) => !x.at),
    give: (id) => change((h) => rules.give(h, id)),
    put: (key, at, flip) => change((h) => rules.put(h, key, at, flip)), home: (key) => change((h) => rules.put(h, key, null)),
    // Each finished round, one thing: how many she still has to choose, the two to choose from, and the one she takes (→ its key)
    due: () => hand().d, offer: (list) => rules.offer(list, hand()), pick: (id) => change((h) => rules.pick(h, id)),
    // The ones in her bag she has not seen there yet, and: she has looked
    news: () => { const h = hand(); return h.l.filter((x) => !rules.isAt(x) && x.i > h.n).map((x) => x.i); },
    looked: () => change((h) => { h.n = h.l.reduce((n, x) => Math.max(n, x.i), h.n); return true; }),
    // The places she chose are of a land that had another shape (world/land/moved.js brings them over)
    elsewhere: () => !!look().h && rules.elsewhere(hand()), moved: (to) => change((h) => rules.moved(h, to)),
    start(list) { const s = state(); if (s.h) return true; s.h = rules.start(list, joined().reduce((n, g) => n + read(g.id).have, 0)); return save(s); },
  };
  const get = (id, key, def) => { const s = seen(state(), id).s; return Object.prototype.hasOwnProperty.call(s, key) && s[key] != null ? s[key] : def; };
  function set(id, key, value) { const s = state(); corner(s, id).s[key] = value; return save(s); }

  // ---------- Parcels and visitors (the island uses these) ----------
  const parcels = (id) => seen(look(), id).w.filter((x) => !defs[id] || prizeOf(id, x.p)).map((x) => ({ prize: x.p, level: x.l, from: x.f }));
  const waiting = () => joined().filter((g) => parcels(g.id).length).map((g) => g.id);
  function opened(id, prize) {
    const s = state(), c = corner(s, id), x = c.w.find((y) => y.p === prize);
    c.w = c.w.filter((y) => y.p !== prize);
    s.l = { c: id, p: prize };
    if (x && rules.isWhole(s)) rules.due(s.h = rules.hand(s.h), x);
    return save(s);
  }
  // The last prize that came out of its parcel (the hub's door shows it), or null
  function last() {
    const s = look(), l = s.l;
    return l && on(l.c) ? { corner: l.c, id: l.p, level: rules.levelOf(s.c[l.c].p, l.p) } : null;
  }
  function visit(id, prize, to) { const s = state(); s.v = rules.visit(s.v, id, prize, to); return save(s); }
  const guests = (id) => look().v.filter((x) => x.to === id).map((x) => ({ corner: x.c, id: x.p }));
  const away = (id) => look().v.filter((x) => x.c === id).map((x) => x.p);   // who of this corner is in another one
  const visiting = (id, prize) => { const x = look().v.find((y) => y.c === id && y.p === prize); return x ? x.to : null; };

  // ---------- Drawing a prize: a shadow, itself, itself with its trick, golden ----------
  const url = (id) => `${BASE}world/index.html${id ? `#${id}` : ''}`;
  function svgOf(id, prize, level) {
    const p = prizeOf(id, prize);
    try { return p.draw(level); } catch (e) { return '<svg viewBox="0 0 100 100"><text x="50" y="72" font-size="64" text-anchor="middle">🎁</text></svg>'; }
  }
  // The engine turns draw(0) into a shadow and gilds draw(3), unless the corner says gild: false (its draw(3) is golden already).
  // Gilded: a second copy of the drawing, in gold, shows only towards its edges, so the face, the belly and what it carries keep
  // their own colours; then a golden outline, a crown and a twinkle. She always knows who it is.
  const CROWN = '<svg class="w-crown" viewBox="0 0 44 34" aria-hidden="true"><path d="M5 30 L2 9 L13 17 L22 3 L31 17 L42 9 L39 30 z" fill="#ffd23f" stroke="#8a4b00" stroke-width="4" stroke-linejoin="round"/><circle cx="22" cy="22" r="3.4" fill="#e5383b"/></svg>';
  function pic(id, prize, level) {
    const own = defs[id] && defs[id].gild === false, svg = svgOf(id, prize, level);
    return `<span class="w-pic w-l${level}${own ? ' w-own' : ''}" data-tune="${prize}">${svg}${level === 3 && !own ? `<i class="w-gilt" aria-hidden="true">${svg}</i>${CROWN}` : ''}</span>`;
  }

  const css = `
  .w-pic { display: block; position: relative; width: 100%; line-height: 0; }
  .w-pic > svg { display: block; width: 100%; height: auto; overflow: visible; }
  .w-pic.w-l0 > svg { filter: brightness(0); opacity: .34; }
  .w-pic.w-l0 > svg * { animation: none !important; }
  .w-pic.w-l3:not(.w-own) { --g: 1.6px; }
  .w-pic.w-l3:not(.w-own) > svg:first-child { filter: drop-shadow(var(--g) 0 0 #ffc21a) drop-shadow(calc(-1 * var(--g)) 0 0 #ffc21a) drop-shadow(0 var(--g) 0 #ffc21a) drop-shadow(0 calc(-1 * var(--g)) 0 #ffc21a); }   /* a soft halo only where one stands alone (moments.css): a dozen of them, painted again and again, stop a tablet */
  .w-gilt { position: absolute; inset: 0; pointer-events: none; -webkit-mask-image: radial-gradient(ellipse 60% 60% at 50% 62%, transparent 34%, #000 84%); mask-image: radial-gradient(ellipse 60% 60% at 50% 62%, transparent 34%, #000 84%); }
  .w-gilt > svg { display: block; width: 100%; height: auto; overflow: visible; filter: sepia(1) saturate(3.6) hue-rotate(-9deg) brightness(1.12); }
  .w-pic > svg.w-crown { position: absolute; left: 50%; top: 0; width: 36%; transform: translate(-50%, -46%) rotate(-7deg); filter: none; }
  .w-pic.w-l3:not(.w-own)::after { content: '✦'; position: absolute; right: -4%; top: 4%; font-size: calc(9px + var(--g) * 5); line-height: 1; color: #fffbe0; text-shadow: 0 0 3px #ff9f00, 0 0 5px #ffb300; animation: w-twinkle 2.8s ease-in-out infinite; }
  @keyframes w-twinkle { 0%, 100% { transform: scale(.4) rotate(0); opacity: 0; } 50% { transform: scale(1.15) rotate(45deg); opacity: 1; } }
  @media (prefers-color-scheme: dark) { .w-pic.w-l0 > svg { filter: brightness(0) invert(1); opacity: .38; } }
  @media (prefers-color-scheme: dark) { .w-for .w-pic.w-l0 > svg { filter: brightness(0); } }   /* its seat is light in the dark too */
  .w-for {
    display: inline-flex; align-items: center; gap: 10px; max-width: 100%; box-sizing: border-box; padding: 4px 14px 4px 6px; text-align: left;
    color: var(--text); text-decoration: none; font-weight: 700; font-size: 1.05rem; line-height: 1.15;
    background: var(--surface); border: 3px solid var(--ink); border-radius: 20px; box-shadow: 0 4px 0 var(--ink);
  }
  .w-for:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--ink); }
  .w-for .w-pic { width: 52px; flex: none; }
  .w-for .w-seat { flex: none; width: 60px; height: 60px; display: grid; place-items: center; border-radius: 15px; background: radial-gradient(circle, #fff3bf, #ffd9ec); }
  .w-for .w-pic.w-l0 > svg { animation: w-tease 2.6s ease-in-out infinite; }
  @keyframes w-tease { 0%, 70%, 100% { transform: none; } 78% { transform: rotate(-7deg) translateY(-3px); } 88% { transform: rotate(7deg); } }
  .w-gift {
    display: inline-flex; align-items: center; justify-content: center; gap: 12px; max-width: 100%; box-sizing: border-box; min-height: 76px; padding: 8px 22px 8px 14px;
    background: linear-gradient(100deg, #ff6fb5, #ff9f1c); color: #fff; text-decoration: none; text-shadow: 0 2px 0 rgba(0, 0, 0, .25);
    border: 4px solid var(--ink); border-radius: 26px; box-shadow: 0 7px 0 var(--ink); font-size: 1.45rem; font-weight: 700; line-height: 1.1;
  }
  .w-gift i { font-style: normal; font-size: 2.7rem; line-height: 1; animation: w-shake 1.5s ease-in-out infinite; }
  .w-gift:active { transform: translateY(5px); box-shadow: 0 2px 0 var(--ink); }
  @keyframes w-shake { 0%, 60%, 100% { transform: none; } 70% { transform: rotate(-14deg) scale(1.12); } 80% { transform: rotate(12deg) scale(1.12); } 90% { transform: rotate(-7deg); } }
  .w-bit { position: fixed; z-index: 60; pointer-events: none; line-height: 1; font-weight: 700; }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- The two pieces a game shows ----------
  const T = {
    playFor: L('Jugau per aquest premi!', '¡Jugáis por este premio!', "You're playing for this prize!"),
    better: L('Amb tres estrelles serà d\'or!', '¡Con tres estrellas será de oro!', 'Three stars will turn it gold!'),
    all: L("Ja ho teniu tot d'or!", '¡Ya lo tenéis todo de oro!', 'You\'ve got them all in gold!'),
    open: L('Obriu el paquet!', '¡Abrid el paquete!', 'Open the parcel!'),
  };
  // Drawn again when the language changes, as long as the element is still on the page
  const live = [];
  function keep(el, draw) {
    const i = live.findIndex((x) => x.el === el);
    if (i >= 0) live.splice(i, 1);
    live.push({ el, draw });
    draw();
  }
  M.onLang(() => live.forEach((x) => { if (x.el.isConnected) x.draw(); }));

  // "You play for this": the shadow of the prize, for the level picker. A tap opens the corner, to choose another.
  function shadow(el, id) {
    keep(el, () => {
      const t = target(id), first = idsOf(id)[0], own = (defs[id] && defs[id].words && defs[id].words.next) || []; // the corner's own words
      if (!first) { el.innerHTML = ''; return; }
      el.innerHTML = `<a class="w-for" href="${url(id)}"><span class="w-seat">${pic(id, t ? t.id : first, t ? t.level : 3)}</span>` +
        `<span>${M.t(!t ? T.all : own[t.level] || (t.level ? T.better : T.playFor))}</span></a>`;
    });
  }
  // The one big button of the win box: it opens the corner, where the balloon drops the parcel
  function gift(el, id) {
    keep(el, () => { el.innerHTML = `<a class="w-gift" href="${url(id)}"><i aria-hidden="true">🎁</i><span>${M.t(T.open)}</span></a>`; });
  }

  // ---------- Sounds of the island (made here, silent when the lab is muted) ----------
  function note(freq, at, dur, type, vol, to) {
    const ac = M.isMuted() ? null : M.audio();
    if (!ac) return;
    const t0 = ac.currentTime + (at || 0), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  // Every prize sings its own little tune, always the same one (made from its name)
  function tune(seed) {
    let h = 7;
    for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) % 100003;
    return Array.from({ length: 6 }, (_, i) => SCALE[(h >> (i * 2)) % 6 + (i === 5 ? 0 : i % 2)]);
  }

  // ---------- Shared tricks: M.world.make(kind, el) → Promise, resolved when it ends ----------
  // Only transforms and opacity. With "reduce motion" nothing moves: the sound and one still sign.
  function bits(el, signs, n, opts) {
    const o = opts || {}, r = el.getBoundingClientRect();
    if (!r.width) return;
    for (let i = 0; i < (M.calm ? 1 : n); i++) {
      const b = document.createElement('span');
      b.className = 'w-bit';
      b.textContent = signs[i % signs.length];
      b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * (o.y == null ? 0.25 : o.y)}px;font-size:${Math.max(16, Math.min(34, r.width * 0.26))}px;color:${o.color || '#ff6fb5'}`;
      document.body.appendChild(b);
      const gone = () => b.remove();
      if (M.calm || !b.animate) { setTimeout(gone, 900); continue; }
      const a = o.up ? -Math.PI / 2 + (Math.random() - 0.5) * 1.5 : (i / n) * Math.PI * 2;
      const d = r.width * (0.55 + Math.random() * 0.5);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      b.animate([
        { transform: 'translate(-50%, -50%) scale(.2)', opacity: 0 },
        { transform: `translate(calc(-50% + ${x * 0.7}px), calc(-50% + ${y * 0.8}px)) scale(1.1)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + (o.fall || 0)}px)) scale(.7) rotate(${(Math.random() - 0.5) * 90}deg)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 500, delay: o.each ? i * o.each : Math.random() * 120, easing: 'ease-out', fill: 'backwards' }).onfinish = gone;
      setTimeout(gone, 3000);
    }
  }
  const at = (x, y, r, sx, sy) => ({ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${sx == null ? 1 : sx}, ${sy == null ? (sx == null ? 1 : sx) : sy})` });
  const MOVES = {
    hop: { ms: 700, to: [at(0, 0, 0), at(0, 4, 0, 1.12, 0.86), at(0, -34, 0, 0.94, 1.08), at(0, 0, 0, 1.1, 0.9), at(0, -12, 0), at(0, 0, 0)], play: () => { note(260, 0, 0.3, 'sine', 0.2, 560); } },
    spin: { ms: 1100, to: [at(0, 0, 0), at(0, 5, -20, 1.08, 0.9), at(0, -30, 380), at(0, -30, 700), at(0, 0, 720, 1.1, 0.9), at(0, 0, 720)], play: () => { [0, 1, 2, 3].forEach((i) => note(440 + i * 130, i * 0.13, 0.16, 'triangle', 0.13, 640 + i * 150)); } },
    fly: { ms: 2100, to: [at(0, 0, 0), at(0, 6, 0, 1.1, 0.86), at(-34, -55, -16), at(30, -92, 14), at(44, -52, 20), at(-10, -74, -12), at(0, -20, 0), at(0, 0, 0, 1.1, 0.9), at(0, 0, 0)], play: (el) => { note(300, 0, 0.7, 'sine', 0.12, 1100); note(1100, 0.8, 0.9, 'sine', 0.1, 340); bits(el, ['☁️'], 3, { y: 0.9 }); } },
    sing: { ms: 1900, to: [at(0, 0, 0), at(0, -4, -9, 1.02, 1.05), at(0, 0, 0), at(0, -4, 9, 1.02, 1.05), at(0, 0, 0), at(0, -4, -9, 1.02, 1.05), at(0, -12, 0, 1.08, 1.12), at(0, 0, 0)], play: (el) => { tune(el.dataset.tune || el.dataset.prize || el.id).forEach((f, i) => note(f, i * 0.27, i === 5 ? 0.6 : 0.3, 'triangle', 0.17)); bits(el, ['♪', '♫', '♩'], 6, { up: true, each: 260, color: '#9b5de5' }); } },
    dance: { ms: 1900, to: [at(0, 0, 0), at(-16, -7, -13), at(0, 0, 0, 1.06, 0.94), at(16, -7, 13), at(0, 0, 0, 1.06, 0.94), at(-16, -7, -13), at(0, 0, 180, 1), at(0, -10, 360), at(0, 0, 360)], play: () => { [392, 523, 392, 659, 523, 784].forEach((f, i) => { note(f, i * 0.26, 0.2, 'square', 0.05); note(98, i * 0.26, 0.12, 'triangle', 0.22); }); } },
    wave: { ms: 1300, to: [at(0, 0, 0), at(0, -3, -15), at(0, -3, 13), at(0, -3, -15), at(0, -3, 13), at(0, 0, 0)], play: (el) => { note(659, 0, 0.14, 'triangle', 0.16); note(880, 0.17, 0.3, 'triangle', 0.16); bits(el, ['👋'], 2, { up: true, y: 0.1 }); } },
    glow: { ms: 1500, to: [at(0, 0, 0), at(0, -5, 0, 1.18), at(0, 0, 0, 1.02), at(0, -5, 0, 1.18), at(0, 0, 0)], play: (el) => { [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.11, 0.7, 'sine', 0.09)); bits(el, ['✨', '⭐'], 8); } },
    splash: { ms: 1200, to: [at(0, 0, 0), at(0, -46, -8), at(0, 14, 0, 1.24, 0.66), at(0, -14, 4), at(0, 0, 0)], play: (el) => { note(700, 0, 0.35, 'sine', 0.16, 180); note(1500, 0.42, 0.2, 'sine', 0.08, 500); setTimeout(() => bits(el, ['💧'], 8, { y: 0.85, up: true, fall: 40 }), M.calm ? 0 : 440); } },
  };
  // quiet: only the movement, with no sound and nothing flying (when several do it together, one of them makes the music)
  function make(kind, el, quiet) {
    if (!el || !el.isConnected) return Promise.resolve();
    const m = MOVES[kind] || MOVES.hop;
    if (!quiet) m.play(el);
    if (M.calm || !el.animate) return new Promise((r) => setTimeout(r, 400));
    if (el._trick) el._trick.cancel();
    el.style.transformOrigin = kind === 'spin' || kind === 'dance' ? '50% 50%' : '50% 90%';
    const a = (el._trick = el.animate(m.to, { duration: m.ms, easing: 'ease-in-out' }));
    return new Promise((r) => { a.onfinish = a.oncancel = r; setTimeout(r, m.ms + 300); });
  }
  // What a prize does when it is tapped, by its level: a hop, then its trick, then its trick in a shower of gold
  function perform(id, prize, el, level) {
    const p = prizeOf(id, prize);
    if (!p || !level) return Promise.resolve();
    if (level === 1) return make('hop', el);
    if (level === 3) bits(el, ['✨', '⭐', '✨'], 9, { color: '#ffb300' });
    return typeof p.trick === 'function' ? Promise.resolve(p.trick(el, level)) : make(p.trick, el);
  }

  M.world = {
    add, target, shadow, win, gift, read, set, get, make,                              // the games and the corners
    isOpen, whole, ahead, reveal, openAll, first, play, guest, helped, on, joined, load, enter, mount, def: (id) => defs[id] || null, prize: prizeOf, traits, levels, choose, url, pic, svgOf, perform, bits, note, // the island
    css, held, already, greeted, parcels, waiting, opened, wonders, wonder, knows, once, things, last, visit, visiting, away, guests, state, save, rules, SCALE, CROWN, TRICKS, KEY, BASE, FIXTURE,
  };
  bring();
  // Somebody new (shared/app.js says so), by whatever page she comes in: the hub, the island or the link of a game
  if (!FIXTURE && M.newHere && !/\/families\//.test(location.pathname)) { const s = state(); if (rules.begin(s)) save(s); }
})();
