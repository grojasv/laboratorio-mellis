// Her own hand on the land: the things she puts (world/things.js), where each one can stand, the one she is holding, and what they do when
// they are touched, when they stand near one another and when a prize uses them. What it asks and tells the island: docs/WORLD.md.
//   Hand.ground(built) → where there is room: free(x, z, r, on) and near(x, z, r, on, ok)
//   Hand.on(W, G)      the things on the land. G: what it needs of the camera and of the list of what is painted (map.js)
window.Hand = (() => {
  // ---------- Free ground ----------
  // Every point of the land knows how far it is from the nearest place where nothing may be put: a door, a path, the rails, a plot (also the
  // ones where nobody lives yet), a house, a wonder or its place, the coast. One map for the land and another for what floats
  function ground(built) {
    const { X0, Z0, NX, NZ, STEP, REGIONS } = Land, P = Pieces.box, N = NX * NZ, { H, M, coast } = built, maps = {};
    const cell = (x, z) => { const i = Math.round((x - X0) / STEP), j = Math.round((z - Z0) / STEP); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
    const box = (D, x0, x1, z0, z1, hit) => { for (let j = Math.max(0, Math.ceil((z0 - Z0) / STEP)); j <= Math.min(NZ - 1, (z1 - Z0) / STEP); j++) for (let i = Math.max(0, Math.ceil((x0 - X0) / STEP)); i <= Math.min(NX - 1, (x1 - X0) / STEP); i++) if (!hit || hit(X0 + i * STEP, Z0 + j * STEP)) D[j * NX + i] = 0; };
    const round = (D, x, z, r) => box(D, x - r, x + r, z - r, z + r, (a, b) => Math.hypot(a - x, b - z) <= r);
    function make(sea) {
      const D = new Float32Array(N).fill(1e3), top = 7.5;
      for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) {
        const x = X0 + i * STEP, z = Z0 + j * STEP, lake = M[k * 4 + 3] / 255; let no = x < X0 + 6 || x > X0 + Land.W - 6 || Math.abs(z) > Land.D / 2 - 4;
        if (sea) no = no || !((coast[k] < -1.6 && coast[k] > -10) || lake > 0.72); else no = no || H[k] < 0.5 || H[k] > top || coast[k] < 1.2 || lake > 0.35 || M[k * 4] > 64 || (i && j && Math.abs(H[k] - H[k - 1]) + Math.abs(H[k] - H[k - NX]) > 0.75);
        if (no) D[k] = 0;
      }
      for (const [x, z, r] of Object.values(Toys.ROOMS)) round(D, x, z, r - 0.4);
      for (const t of built.things) { const p = P[t.piece] || {}; if (sea ? t.sea || t.piece === 'pier' : (p.solid || 0) >= 0.9 || t.piece === 'lamp' || t.piece === 'wall') round(D, t.x, t.z, Math.max(0.5, (t.sea ? 2.2 : (p.solid || 0.5) * 0.8) * (t.size > 1.3 ? t.size : 1))); }
      if (!sea) {
        for (const g of REGIONS) for (const [x, z] of g.plots) { box(D, x - 6.8, x + 6.8, z - 3, z + 4.6); box(D, x - 4.6, x + 4.6, z + 4.6, z + 9.4); }   // the house, and where its prizes play
        for (const [x, , z] of built.rails) round(D, x, z, 1.3);
        for (const s of [...Object.values(Year.SEASONS), ...Year.FEASTS]) for (const [piece, x, z] of s.add || []) round(D, x, z, (P[piece] || {}).solid || 1);   // what the year brings has its place kept
      }
      const a = STEP, b = STEP * 1.414, low = (k, q, d) => { if (D[q] + d < D[k]) D[k] = D[q] + d; };
      for (let j = 1, k = NX; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { if (i) { low(k, k - 1, a); low(k, k - NX - 1, b); } low(k, k - NX, a); if (i < NX - 1) low(k, k - NX + 1, b); }
      for (let j = NZ - 2; j >= 0; j--) for (let i = NX - 1; i >= 0; i--) { const k = j * NX + i; if (i < NX - 1) { low(k, k + 1, a); low(k, k + NX + 1, b); } low(k, k + NX, a); if (i) low(k, k + NX - 1, b); }
      return D;
    }
    const map = (sea) => (maps[sea] = maps[sea] || make(sea)), kinds = (on) => (on === 'sea' ? [true] : on === 'both' ? [false, true] : [false]);
    const free = (x, z, r, on) => { const k = cell(x, z); return k >= 0 && kinds(on).some((s) => map(s)[k] >= r); };
    const ring = []; for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) ring.push([i, j, Math.hypot(i, j)]); ring.sort((a, b) => a[2] - b[2]);
    // the nearest place with room · ok(x, z): and with nobody there. → [x, z], or null
    function near(x, z, r, on, ok, most = 1e9) {
      x = Math.round(x * 10) / 10; z = Math.round(z * 10) / 10; if (free(x, z, r, on) && ok(x, z)) return [x, z]; const I = Math.round((x - X0) / STEP), J = Math.round((z - Z0) / STEP);
      for (const [i, j, d] of ring) { if (d * STEP > most) return null; const X = X0 + (I + i) * STEP, Z = Z0 + (J + j) * STEP; if (free(X, Z, r, on) && ok(X, Z)) return [X, Z]; }
      let best = null, low = most * most; for (const s of kinds(on)) { const D = map(s); for (let k = 0; k < N; k++) if (D[k] >= r) { const X = X0 + (k % NX) * STEP, Z = Z0 + Math.floor(k / NX) * STEP, d = (X - x) * (X - x) + (Z - z) * (Z - z); if (d < low && ok(X, Z)) { low = d; best = [X, Z]; } } } return best;
    }
    return { free, near };
  }

  Pieces.add('spot', [110, 44], () => '<ellipse cx="55" cy="22" rx="49" ry="17" fill="#fff" opacity=".42"/><ellipse cx="55" cy="22" rx="49" ry="17" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="17 10" stroke-linecap="round"/>', { hand: true, flat: true, mid: true });

  function on(W, G) {
    const all = new Map(), Things = { get: (id) => (window.WorldThings ? window.WorldThings.get(id) : null) }, P = Pieces.box, { live, island } = W, U = 30, S = Math.sin, CELL = 4; let land = null, cells = {}, hand = null, next = 0;
    const g = () => (land = land || ground(W.built)), roomOf = (d) => d.solid || (P[d.piece] || {}).solid || 0.8, key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    const about = (x, z, f) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of cells[key(x + a * CELL, z + b * CELL)] || []) if (f(t)) return t; return null; };
    const alone = (d, slack = 1) => (x, z) => !about(x, z, (t) => Math.hypot(t.at[0] - x, (t.at[1] - z) * 1.25) < (roomOf(d) + roomOf(t.def)) * 0.95 * slack);
    const wears = (d) => [d.piece, ...Object.keys(d.looks || {}).map((s) => `${d.piece}-${s}`), ...Object.keys(P).filter((id) => P[id].hand && P[id].mid)];
    function settle(t) { const [x, z] = t.at; t.x = x; t.z = z; t.y = t.sea ? 0 : Math.max(0, W.built.height(x, z)); t.flip = t.turned; t.warm = null; t.lift = 0; t.tilt = 0; }
    function make(q, d, at) { const sea = d.on === 'sea' || (d.on === 'both' && W.built.height(...at) < 0.2), t = { piece: d.piece, id: d.id, key: q.key, def: d, mine: true, near: true, size: 1, sea, at, turned: !!q.flip }; settle(t); return t; }
    const enter = (t) => { all.set(t.key, t); const k = key(...t.at); (cells[k] = cells[k] || []).push(t); }, forget = (t) => { all.delete(t.key); for (const k in cells) cells[k] = cells[k].filter((x) => x !== t); if (t.used) W.meet().end(t.used); };

    // What the island says there is. One that cannot stand where it was goes to the nearest free ground (or to her bag), and says so
    function sync() {
      const list = island.things ? island.things() : [], seen = new Set(), late = []; let news = false;
      for (const q of list) { const d = Things.get(q.id); if (!d || !q.at) continue; seen.add(q.key); if (hand && hand.t.key === q.key) continue; const was = all.get(q.key); if (was && was.at[0] === q.at[0] && was.at[1] === q.at[1] && was.turned === !!q.flip) continue; if (was) forget(was); news = true; if (g().free(q.at[0], q.at[1], roomOf(d) * 0.8, d.on) && alone(d, 0.85)(q.at[0], q.at[1])) enter(make(q, d, [q.at[0], q.at[1]])); else late.push([q, d]); }
      for (const [q, d] of late) { const at = g().near(q.at[0], q.at[1], roomOf(d), d.on, alone(d), 60); if (!at) { island.home(q.key); continue; } enter(make(q, d, at)); island.put(q.key, at, !!q.flip); }
      for (const t of [...all.values()]) if (!seen.has(t.key) && !(hand && hand.t === t)) { forget(t); news = true; }
      if (news) { G.need([...new Set([...all.values()].map((t) => t.def))].flatMap(wears)); G.show([...all.values()].filter((t) => !(hand && hand.t === t))); }
      return news;
    }
    // small plants give way to what she puts
    const covers = (t) => !!about(t.x, t.z, (o) => Math.hypot(o.at[0] - t.x, o.at[1] - t.z) < roomOf(o.def) + 0.35);

    // ---------- One in her hand ----------
    const ghost = { piece: 'spot', ghost: true, mid: true }, shadow = { ghost: true, alpha: 0.42, still: true };
    async function hold(q) {
      const d = Things.get(q.id); if (!d || !G.awake()) return false; if (!G.ready()) { await G.whenReady; if (!G.awake() || !G.ready()) return false; } end(); G.free();
      let t = all.get(q.key); const had = !!t, [tx, tz, v] = G.at(); if (t) forget(t); else { const at = g().near(...(q.at || [tx, tz]), roomOf(d), d.on, alone(d)); if (!at) return false; t = make(q, d, at); }
      G.need(['spot', ...wears(d)]); hand = { t, spot: [...t.at], drag: null, fall: had || W.calm ? 0 : W.now }; t.held = true; t.s = W.season({}); t.a = null; Object.assign(ghost, { x: t.x, z: t.z, y: t.y, size: roomOf(d) * 0.75 }); Object.assign(shadow, { piece: t.piece, x: t.x, z: t.z, y: t.y, hidden: true, s: t.s, size: 1, a: null, sea: t.sea }); live.push(t, ghost, shadow); G.show([...all.values()]);
      W.move(t, 'squash'); W.voice('pop'); if (!had) { island.put(t.key, [...t.at], t.turned); if (v > 26 || Math.hypot(t.x - tx, t.z - tz) > v * 0.3) G.flyTo(t.x, t.z - 0.6, Math.min(17, Math.max(11, v))); }
      G.took(t); return true;   // the finger that lifted it goes on
    }
    const tell = () => { const t = hand.t; t.at = [...hand.spot]; island.put(t.key, [...t.at], t.turned); };
    const over = (x, y) => { const t = hand.t, a = t.a || { w: 3, h: 3 }, s = W.screen(t.x, t.y, t.z), w = Math.max(72, a.w * s.s * 1.15), h = Math.max(72, a.h * s.s * 1.1); return Math.abs(x - s.x) < w / 2 && y < s.y + 22 && y > s.y - h; };
    const down = (x, y) => { if (!hand || hand.gone || !over(x, y)) return false; hand.drag = { x, y }; return true; };
    // her finger moves it: it goes over the finger, and its shadow stays on the ground where it can be
    function carry(x, y, dt) {
      const t = hand.t, k = W.calm ? 1 : Math.min(1, dt * 20), p = W.point(x, y + 8); if (!p) return; hand.fall = 0; const dx = p.x - t.x; t.x += dx * k; t.z += (p.z - t.z) * k; t.ground = Math.max(0, W.built.height(t.x, t.z)); t.up = (t.up || 0) + (1.1 - (t.up || 0)) * k; t.y = t.ground + t.up; t.tilt = W.calm ? 0 : Math.max(-0.3, Math.min(0.3, dx * -0.12));
      const at = g().near(t.x, t.z, roomOf(t.def), t.def.on, alone(t.def)); if (at) { hand.spot = at; const wet = W.built.height(...at) < 0.2; ghost.x = shadow.x = at[0]; ghost.z = at[1]; shadow.z = at[1] - 0.02; ghost.y = shadow.y = wet ? 0 : Math.max(0, W.built.height(...at)); shadow.hidden = Math.hypot(at[0] - t.x, at[1] - t.z) < 1.2; shadow.flip = t.turned; }
    }
    function up(moved) { // her finger lets go: it goes to its shadow. A tap turns it round
      if (!hand || !hand.drag) return; const t = hand.t; hand.drag = null; if (!moved) { t.turned = t.flip = !t.turned; W.voice('whirr'); W.move(t, 'squash'); tell(); return; }
      tell(); shadow.hidden = true; const from = [t.x, t.y, t.z], s = [...t.at]; settle(t); t.at = s; if (!W.calm) hand.go = { from, t0: W.now }; else land1(t);
    }
    function land1(t) { W.move(t, 'squash'); W.voice(t.sea ? 'splash' : 'pop'); if (t.sea) { W.ring(t.x, t.z); W.burst(t, 'drop', 8, 0.2); } else if (W.light.snow < t.y) W.burst(t, 'flake', 7, 0.1); else W.burst(t, 'smoke', 3, 0.05, 0.6); }
    function idle() { // it waits in her hand, on its shadow
      const t = hand.t, now = W.now; if (hand.gone) { const o = hand.gone, k = Math.min(1, (now - o.t0) / 480), e = k * k; t.x = o.x + (o.X - o.x) * e; t.lift = o.Y * e + S(k * Math.PI) * 1.2; t.size = 1 - 0.8 * e; t.tilt = e * 1.2; if (k >= 1) o.done(); return; }
      if (hand.go) { const { from, t0 } = hand.go, k = Math.min(1, (now - t0) / 210), h = Math.max(0, t.sea ? 0 : W.built.height(...t.at)); t.x = from[0] + (t.at[0] - from[0]) * k; t.z = from[2] + (t.at[1] - from[2]) * k; t.y = from[1] + (h - from[1]) * k * k; if (k >= 1) { hand.go = null; settle(t); land1(t); } return; }
      if (hand.fall) { const k = Math.min(1, (now - hand.fall) / 520); t.lift = (1 - k * k) * 7; if (k >= 1) { hand.fall = 0; t.lift = 0; land1(t); } return; }
      if (!W.calm && !hand.drag) { t.lift = Math.abs(S(now / 330)) * 0.28; ghost.size = roomOf(t.def) * (0.75 + S(now / 330) * 0.04); }
    }
    function out() { const t = hand.t; for (const x of [t, ghost, shadow]) { const i = live.indexOf(x); if (i >= 0) live.splice(i, 1); } hand = null; t.held = false; t.up = 0; t.size = 1; settle(t); return t; }
    // it stays (with nobody looking: the land goes to sleep), or it goes back to the bag, to that point of the screen
    function end() { if (!hand) return null; if (hand.gone) { hand.gone.done(); return null; } const t = out(); enter(t); G.show([...all.values()]); return t; }
    function drop(to) {
      if (!hand) return Promise.resolve(); if (hand.drag) { hand.drag = null; tell(); }
      if (!to) { const t = end(); if (t) { land1(t); W.after(260, () => { if (!call(t)) W.cheer(t, 8, 3); }); } return Promise.resolve(); }
      return new Promise((ok) => { const t = hand.t, s = W.screen(t.x, t.y, t.z), done = () => { if (!hand || hand.t !== t) { ok(); return; } out(); G.show([...all.values()]); island.home(t.key); ok(); }; shadow.hidden = ghost.hidden = true; if (W.calm || !G.awake()) { ghost.hidden = false; done(); return; } W.voice('whirr'); hand.gone = { x: t.x, X: t.x + (to[0] - s.x) / s.s, Y: (s.y - to[1]) / s.s, t0: W.now, done: () => { ghost.hidden = false; done(); } }; });
    }

    // ---------- What they do ----------
    const RANGE = 7.5, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    W.beside = (t, id) => { const c = (t.by = t.by || {}), was = c[id]; if (was && was.till > W.now && (!was.o || all.has(was.o.key))) return was.o; let o = null, d = 8; for (const q of all.values()) if (q.id === id && q !== t && far(q, t) < d) { d = far(q, t); o = q; } c[id] = { o, till: W.now + 900 }; return o; };
    const answer = (t) => { if (t.def.touch) t.def.touch(t, W); else { const [verb, arg] = P[t.piece].tap.split(':'); Life.VERBS[verb](t, arg, W); } };
    // she touches one: it answers, and those of its kind (and those that hear it) that stand near answer after it, one by one
    function touch(t) {
      answer(t); const done = [{ t, ms: 0 }], left = [...all.values()].filter((o) => o !== t && (o.id === t.id || (o.def.hears || []).includes(t.id)) && Math.hypot(o.x - t.x, o.z - t.z) < 60);
      while (left.length && done.length < 16) { let best = null; for (const a of done) if (a.t.id === t.id) left.forEach((o, i) => { const d = far(a.t, o); if (d < RANGE && (!best || a.ms + d * 75 < best.ms)) best = { i, t: o, ms: a.ms + d * 75 }; }); if (!best) break; left.splice(best.i, 1); done.push(best); W.after(best.ms + 60, () => { if (all.has(best.t.key)) answer(best.t); }); }
      island.thing(t.key);
    }
    // her prizes use them: those that pass by, the one she leaves beside it, and the nearest one when she has just put it there
    const canUse = (t, hers) => t.def.use && !t.used && !t.held && (hers || (!t.def.use.night || W.light.night > 0.4)), freeOne = (o, hers) => o.prize && !o.sea && !o.meet && !o.held && !o.hidden && !o.car && !o.aboard && o.traits && (hers || (!o.off && !(o.rest > W.now)));
    function call(t, hers = true) { if (!canUse(t, hers)) return false; const who = live.filter((o) => freeOne(o, hers) && far(o, t) < 15).sort((a, b) => far(a, t) - far(b, t)).slice(0, t.def.use.n); if (!who.length) return false; W.meet().use(t, who, hers); return true; }
    W.call = (t) => call(t); W.useNear = (o) => { let best = null, d = 3.4; for (const t of all.values()) if (canUse(t, true) && far(t, o) < d) { d = far(t, o); best = t; } return best; };
    function move(dt) {
      if (hand) { if (!hand.drag || !hand.moved) idle(); } const [tx, tz, v] = G.at(), now = W.now;
      for (const o of live) if (o.prize) { const to = o.meet && o.meet.thing ? 1 : 0; if (o.tiny || to) { o.tiny = W.calm ? to : (o.tiny || 0) + (to - (o.tiny || 0)) * Math.min(1, dt * 5); if (o.tiny < 0.01) o.tiny = 0; } }
      if (W.calm || v > 46) return; const here = []; for (const t of all.values()) { if (Math.abs(t.x - tx) > v * 0.75 || t.z > tz + v * 0.7 || t.z < tz - v * 1.5) continue; if (t.def.tick) t.def.tick(t, W, dt); if (t.trip) { const s = t.trip > now ? t.def.shift(t, W) : null; if (s) { t.x = t.at[0] + s[0]; t.z = t.at[1] + s[2]; t.flip = s[3] !== t.turned; } else { t.trip = 0; settle(t); } } if (now > next && canUse(t) && !(t.rest > now)) here.push(t); }
      if (now > next) { next = now + 2600; here.sort((a, b) => (a.last || 0) - (b.last || 0)); for (const t of here.slice(0, 4)) if (call(t, false)) { t.last = now; t.rest = now + 9000; break; } }
    }
    // what moves on one of them (def.over): in the measures of its box, x and y from the middle of its foot
    W.part = (t, id, x, y, q = {}) => { const piece = P[id] ? id : `thing-${id}`; W.onto(t, piece, x, y, q); };
    return { sync, covers, hold, drop, end, down, carry, up, move, touch, all, ground: g, call, get held() { return hand ? hand.t : null; }, get drag() { return !!(hand && hand.drag); }, moving(m) { if (hand) hand.moved = m; } };
  }
  return { ground, on };
})();
