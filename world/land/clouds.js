// The clouds over what she has not opened yet (docs/WORLD.md, "It opens little by little"): a new child sees three houses, and soft clouds
// lie on the rest. It comes only for who has them. Nothing of what is under them is painted, so they cost less than what they hide.
//   const clouds = Clouds(W, { closed, shut, shutAt })   closed: the regions with nothing to see yet · shut() → the plots of the houses that are
//                                                        still closed, for a region that has some of them open · shutAt(x, z) → it is under them
//   clouds.list()     the clouds there have to be now, for the land to paint; the ones that are not needed any more stay until part()
//   clouds.part()     the ones list() left over go away, from the middle outwards → true at the end, false when her finger ended it
//   clouds.end()      her finger: they are gone at once. → true when there was something to end · clouds.tap(x, y) → a cloud laughs
(() => {
  const { ss, hash } = Land, { l, c } = Pieces.tools, S = Math.sin, MS = 1000, puffs = new Map();
  Pieces.add('cloudHi', [160, 82], () => Pieces.box.cloud.art() + l('M54 40 q8 -9 16 0 M88 40 q8 -9 16 0 M70 50 q9 10 18 0', Pieces.INK, 4) + c(54, 52, 6, '#ffb8d2', 0) + c(104, 52, 6, '#ffb8d2', 0), { mid: true, hand: true });
  window.Clouds = (W, { closed, shut, shutAt }) => {
    const rnd = (key) => (hash(key) % 1000) / 1000;
    let going = null;                                               // { t0, end, done, over }: they are leaving
    W.pieces(['cloudHi']);
    function puff(x, z, size) {
      const key = `${x},${z}`, r = rnd(key); if (puffs.has(key)) return puffs.get(key);
      const t = { piece: 'cloud', puff: true, near: true, still: true, x, z, x0: x, y0: Math.max(0, W.ground(x, z)) + size * 0.9, size, ph: r * 6.3, flip: r > 0.5 }; t.y = t.y0; puffs.set(key, t); return t;
    }
    function list() {
      const now = new Set(), open = [...W.homes.values()];
      // over a region, in rows like bricks; never on a house she can see, nor before it
      for (let z = -92, j = 0; z < 92; z += 6.5, j++) for (let x = -88 + (j % 2) * 6; x < 78; x += 12) {
        const a = x + (rnd(`${x}:${z}`) - 0.5) * 6, b = z + (rnd(`${z}:${x}`) - 0.5) * 4;
        if (W.coast(a, b) < -1.5 || !shutAt(a, b) || open.some((t) => Math.abs(t.x - a) < 17 && b - t.z > -5 && b - t.z < 13)) continue;
        now.add(puff(a, b, 3.4 + rnd(`${a}`) * 1.4));
      }
      // over the place of a house, in a region where she can see others
      for (const p of shut()) if (!closed.has(p.region)) for (const [x, z, size] of [[-3.6, -1, 1.9], [3.8, 0.4, 1.7], [0, 2.2, 1.5]]) now.add(puff(p.x + x, p.z + z, size));
      for (const [key, t] of puffs) if (!now.has(t)) { if (t.gone) puffs.delete(key); else t.go = true; }
      return [...puffs.values()];
    }
    const leaving = () => [...puffs.values()].filter((t) => t.go && !t.gone);
    function finish(whole) { const g = going; if (!g) return false; going = null; for (const t of leaving()) { t.gone = t.hidden = true; } g.done(whole); return true; }
    return {
      list,
      part() {
        if (going) return going.over; const all = leaving(); if (!all.length) return Promise.resolve(true);
        const x = all.reduce((n, t) => n + t.x0, 0) / all.length, z = all.reduce((n, t) => n + t.z, 0) / all.length;
        for (const t of all) { t.late = Math.hypot(t.x0 - x, t.z - z) * 14; t.way = t.x0 < x ? -1 : 1; }
        going = { t0: W.now + 700, end: Math.max(...all.map((t) => t.late)) + MS }; const over = going.over = new Promise((ok) => { going.done = ok; });
        if (W.calm) finish(true); else W.after(650, () => going && W.voice('party')); return over;
      },
      end: () => finish(false),
      move() {
        // before the house she is looking at from near there is nothing
        const z = W.at[1], low = 1 - ss(26, 46, W.v); for (const t of puffs.values()) if (!(going && t.go)) t.alpha = 1 - low * ss(3, 7, t.z - z);
        if (W.calm) return; const q = going ? W.now - going.t0 : 0;
        for (const t of puffs.values()) {
          t.x = t.x0 + S(W.now / 2600 + t.ph) * 0.8;
          if (going && t.go) { const k = Math.max(0, Math.min(1, (q - t.late) / MS)); t.x += t.way * 13 * k * k; t.y = t.y0 + 6 * k; t.alpha = 1 - ss(0.35, 1, k); }
        }
        if (going && q > going.end) finish(true);
      },
      tap(px, py) {
        let best = null, d = 1e9;
        for (const t of puffs.values()) { if (t.gone || t.go || !t.a || t.alpha < 0.5) continue; const s = W.screen(t.x, t.y, t.z), k = W.scale(t) * s.s, e = Math.hypot((px - s.x) / (t.a.w * k), (py - s.y) / (t.a.h * k)); if (s.d > 1 && e < 0.55 && e < d) { d = e; best = t; } }
        if (!best) return false; W.voice('hello'); W.move(best, 'squash'); best.art = 'cloudHi'; W.after(2200, () => { best.art = null; }); return true;
      },
    };
  };
})();
