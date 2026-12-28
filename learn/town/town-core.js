// "El meu poble": the town as a grid and every deal of the seven missions. No screen here, so scripts/test-town.mjs can try
// everything (all the needs, all the routes, all the orders).
// The grid: nodes "x,y" with x 0…6 and y 0…8. Streets run along the even y (five of them) and the even x (four); a door is in
// the middle of its block, on the street south of it: block (c, r) → node (2c + 1, 2r).
(function () {
  const T = window.TOWN, M = window.Mellis;
  const { shuffle, pick } = M;
  const NX = 7, NY = 9;
  // the town, block by block, from the north-west
  const BLOCKS = [
    ['station', 'school', 'fire'],
    ['library', 'townhall', 'police'],
    ['bakery', 'square', 'market'],
    ['pharmacy', 'post', 'health'],
    ['home', 'park', 'home2'],
  ];
  const AT = {};
  BLOCKS.forEach((row, r) => row.forEach((id, c) => { AT[id] = { c, r, node: (2 * c + 1) + ',' + (2 * r) }; }));
  const door = (id) => AT[id].node;
  const xy = (n) => n.split(',').map(Number);
  const isNode = (x, y) => x >= 0 && y >= 0 && x < NX && y < NY && (x % 2 === 0 || y % 2 === 0);
  const NODES = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (isNode(x, y)) NODES.push(x + ',' + y);
  const ALL = [0, NY - 1], BIP = [2, 6]; // en Bip works in the three middle rows, so they fill the phone
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // north, east, south, west: seen from above, north is up
  const next = (n, dir, z = ALL) => { const [x, y] = xy(n), nx = x + DIR[dir][0], ny = y + DIR[dir][1]; return isNode(nx, ny) && ny >= z[0] && ny <= z[1] ? nx + ',' + ny : null; };
  const near = (n) => [0, 1, 2, 3].map((d) => next(n, d)).filter(Boolean);
  const placeAt = (n) => Object.keys(AT).find((id) => AT[id].node === n) || null;

  // the shortest way along the streets, both ends in it. avoid: nodes she may not cross
  function way(a, b) {
    if (a === b) return [a];
    const from = { [a]: null }, q = [a];
    while (q.length) {
      const n = q.shift();
      for (const m of near(n)) if (!(m in from)) {
        from[m] = n;
        if (m === b) { const out = [m]; for (let k = n; k; k = from[k]) out.unshift(k); return out; }
        q.push(m);
      }
    }
    return null;
  }

  // ---------- En Bip: 'f' one step ahead, 'l' and 'r' a quarter turn where it stands ----------
  // → the steps it does; a wall ends the walk (bump)
  function run(start, prog) {
    let { n, dir } = start;
    const steps = [];
    for (const c of prog) {
      if (c === 'l') { dir = (dir + 3) % 4; steps.push({ c, n, dir }); } else if (c === 'r') { dir = (dir + 1) % 4; steps.push({ c, n, dir }); } else {
        const m = next(n, dir, BIP);
        if (!m) { steps.push({ c, n, dir, bump: true }); break; }
        n = m; steps.push({ c, n, dir });
      }
    }
    return { steps, n, dir, bump: steps.some((s) => s.bump) };
  }
  // the shortest program from a start to a node
  function program(start, goal) {
    const key = (s) => s.n + '|' + s.dir, seen = { [key(start)]: '' }, q = [start];
    while (q.length) {
      const s = q.shift(), p = seen[key(s)];
      if (s.n === goal) return p.split('');
      for (const c of ['f', 'l', 'r']) {
        const e = c === 'f' ? { n: next(s.n, s.dir, BIP), dir: s.dir } : { n: s.n, dir: (s.dir + (c === 'l' ? 3 : 1)) % 4 };
        if (e.n && !(key(e) in seen)) { seen[key(e)] = p + c; q.push(e); }
      }
    }
    return null;
  }
  const mirror = (p) => p.map((c) => (c === 'l' ? 'r' : c === 'r' ? 'l' : c));
  const turns = (p) => p.filter((c) => c !== 'f').length;
  const PARCEL = Object.keys(AT).filter((id) => id !== 'square' && AT[id].r > 0 && AT[id].r < 4);
  const ROADS = NODES.filter((n) => xy(n)[1] >= BIP[0] && xy(n)[1] <= BIP[1]);

  // three parcels, each a little longer; the next one starts where the last one ended
  function botDeal(start) {
    const out = [];
    let at = start || { n: '3,4', dir: 0 };
    for (const [min, max, t] of [[3, 4, 1], [4, 6, 1], [5, 7, 2]]) {
      const can = shuffle(PARCEL.filter((id) => !out.some((o) => o.place === id))).map((place) => ({ place, start: at, best: program(at, door(place)) }))
        .filter((o) => o.best.length >= min && o.best.length <= max && turns(o.best) >= t);
      const o = can[0] || shuffle(PARCEL.filter((id) => door(id) !== at.n)).map((place) => ({ place, start: at, best: program(at, door(place)) })).find((x) => x.best.length <= 7 && x.best.length > 1);
      out.push(o);
      const end = run(at, o.best);
      at = { n: end.n, dir: end.dir };
    }
    return out;
  }
  // reading arrows: where will it stop? The other two flags are the slips children make: left and right mixed up, one step short or too far
  function readDeal(n) {
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 5000) {
      const start = { n: pick(ROADS), dir: Math.floor(Math.random() * 4) };
      const len = 4 + Math.min(2, out.length), prog = ['f'];
      while (prog.length < len) { const last = prog[prog.length - 1]; prog.push(last === 'f' && Math.random() < .45 ? pick(['l', 'r']) : 'f'); }
      if (prog[prog.length - 1] !== 'f' || !turns(prog)) continue;
      const end = run(start, prog);
      if (end.bump || end.n === start.n || out.some((o) => o.end === end.n)) continue;
      const slips = shuffle([mirror(prog), prog.slice(0, -1), prog.concat('f')].map((p) => run(start, p)).filter((r) => !r.bump).map((r) => r.n));
      const mir = run(start, mirror(prog));
      if (mir.bump) continue;
      const opts = [...new Set([end.n, mir.n, ...slips])].filter((x) => x !== start.n).slice(0, 3);
      if (opts.length < 3) continue;
      out.push({ start, prog, end: end.n, opts: shuffle(opts) });
    }
    return out;
  }

  // ---------- Un dia al poble ----------
  // eight different places; what she missed another day comes back, and a day always has one rush (the firefighters)
  function dayDeal(n, weak) {
    const places = shuffle(T.PLACES.map((p) => p.id));
    const first = (weak || []).filter((id) => places.includes(id)).slice(0, 3);
    let ids = [...new Set([...first, ...places])].slice(0, n);
    if (!ids.includes('fire')) ids[n - 1] = 'fire';
    ids = shuffle(ids);
    // the rush never comes first: she has to know the streets by then
    const f = ids.indexOf('fire');
    if (f < 3) { const j = 3 + Math.floor(Math.random() * (n - 3)); [ids[f], ids[j]] = [ids[j], ids[f]]; }
    return ids.map((id) => pick(T.NEEDS.filter((x) => x.place === id)));
  }
  // the neighbour waits somewhere that is not the door she needs
  function waitAt(place, not) {
    const d = door(place);
    return pick(NODES.filter((n) => { const [x, y] = xy(n), w = way(n, d); return y % 2 === 0 && x % 2 === 0 && n !== not && w.length >= 4 && w.length <= 9; }));
  }

  // First visit (?go=1): three neighbours — first right beside an unmistakable door, second one corner away, third a fire call.
  const FIRST_OPEN = ['bakery', 'market', 'post', 'health', 'library', 'school'];
  const FIRST_MID = ['bakery', 'market', 'post', 'health', 'library', 'school', 'station', 'police'];   // not the park: there is no other door near it to choose from
  function cornerNear(place, min, max, not, inner) {
    const d = door(place);
    const fits = (n, mustInner) => { const [x, y] = xy(n), w = way(n, d); return y % 2 === 0 && x % 2 === 0 && (!mustInner || (x > 0 && x < NX - 1)) && n !== not && w.length >= min && w.length <= max; };
    const list = NODES.filter((n) => fits(n, inner));
    return pick(list.length ? list : NODES.filter((n) => fits(n, false)));
  }
  function firstDeal(prev) {
    const pickNeed = (place, avoidWho, avoidId) => {
      const all = T.NEEDS.filter((x) => x.place === place);
      const best = all.filter((x) => !avoidWho.includes(x.who) && x.id !== avoidId);
      const ok = best.length ? best : all.filter((x) => !avoidWho.includes(x.who));
      return pick(ok.length ? ok : all);
    };
    const n3 = pickNeed('fire', [], prev?.[2]?.id);
    const p1 = pick(FIRST_OPEN.filter((id) => !prev || id !== prev[0]?.place));
    const n1 = pickNeed(p1, [n3.who], prev?.[0]?.id);
    const p2 = pick(FIRST_MID.filter((id) => id !== p1 && (!prev || id !== prev[1]?.place) && T.NEEDS.some((x) => x.place === id && x.who !== n1.who && x.who !== n3.who)));
    const n2 = pickNeed(p2, [n1.who, n3.who], prev?.[1]?.id);
    // two streets away at most: her door and the right one are on the screen together
    const a1 = cornerNear(p1, 2, 2, null, true);
    const a2 = cornerNear(p2, 2, 2, a1, true);
    const a3 = cornerNear('fire', 2, 2, a2, true);
    return [{ ...n1, at: a1 }, { ...n2, at: a2 }, { ...n3, at: a3 }];
  }

  // ---------- Els oficis ----------
  function jobsDeal(n, m, weak) {
    const ids = shuffle(T.PLACES.map((p) => p.id));
    const order = [...new Set([...(weak || []), ...ids])].filter((id) => ids.includes(id));
    const who = shuffle(order.slice(0, n));
    const tools = shuffle([...ids.filter((id) => !who.includes(id)), ...who]).slice(0, m);
    return { who, tools };
  }

  // ---------- El plànol ----------
  const MAPPED = Object.keys(AT).filter((id) => !/^home/.test(id));
  function planDeal() {
    const blanks = shuffle(MAPPED.filter((id) => id !== 'square' && id !== 'park')).slice(0, 4); // the square and the park show what they are with no symbol
    const routes = [];
    let from = pick(['home', 'home2']), guard = 0;
    while (routes.length < 3 && guard++ < 500) {
      const to = pick(Object.keys(AT));
      const w = way(door(from), door(to));
      if (to === from || routes.some((r) => r.to === to) || w.length < 5 || bends(w) < 1 + (routes.length > 0)) continue;
      routes.push({ from, to, way: w });
      from = to;
    }
    return { blanks, routes };
  }
  function bends(w) {
    let n = 0;
    for (let i = 2; i < w.length; i++) { const [a, b] = xy(w[i - 2]), [c, d] = xy(w[i]); if (a !== c && b !== d) n++; }
    return n;
  }

  // ---------- Abans i ara ----------
  function timeDeal() {
    const mid = shuffle(T.STRAY.filter((s) => s.in.includes('mid'))).slice(0, 2);
    const old = shuffle(T.STRAY.filter((s) => s.in.includes('old') && !mid.includes(s))).slice(0, 3);
    return { stray: [{ era: 'mid', ids: mid.map((s) => s.id) }, { era: 'old', ids: old.map((s) => s.id) }], orders: shuffle(T.ORDERS).slice(0, 3).map((o) => ({ id: o.id, shown: mixed(o.items.map((x) => x[0])) })) };
  }
  // never already in order
  function mixed(a) { let b; do { b = shuffle(a.slice()); } while (b.every((x, i) => x === a[i])); return b; }

  // ---------- El poble és de tots ----------
  function careDeal() {
    const waste = Object.keys(T.BINS).map((b) => pick(T.WASTE.filter((w) => w.bin === b)));
    const more = shuffle(T.WASTE.filter((w) => !waste.includes(w))).slice(0, 2);
    const cases = shuffle(Object.keys(T.RS).map((r) => pick(T.CASES.filter((c) => c.r === r))));
    return { waste: shuffle([...waste, ...more]).map((w) => w.id), cases: cases.map((c) => c.id) };
  }

  window.TOWN_CORE = { BIP, ROADS, BLOCKS, AT, NODES, DIR, NX, NY, door, xy, next, near, placeAt, way, bends, run, program, mirror, turns, botDeal, readDeal, dayDeal, waitAt, firstDeal, jobsDeal, planDeal, MAPPED, timeDeal, careDeal };
})();
