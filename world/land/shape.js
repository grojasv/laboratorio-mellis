// What the data of the land (regions.js) becomes: the coast, the heights, the flat ground under each house, the paths, the rails, what is
// scattered and the painting of the ground. All of it is worked out once, with no page and no drawing, always the same for the same data.
//   Land.build(homes) → { H, NRM, M, height, mask, plots, paths, rails, things, tint, … }
//   Land.grow(homes, nap) → the same in a promise, worked out a few milliseconds at a time: nap() lets the phone answer her in between
//   homes: [{ plot: { x, z }, joined }] the plots that are seen: a corner has a clearing of its own, a sleeping plot a small one
Object.assign(window.Land, (() => {
  const { REGIONS, COAST, ROADS, RAILS } = window.Land;
  const W = 178, D = 200, STEP = 0.5, NX = W / STEP, NZ = D / STEP, X0 = -95, Z0 = -D / 2;   // more sea to the west, for the islet of the dragon

  // ---------- Working it out ----------
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const lattice = (() => { const r = rng(77), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r(); return a; })();
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (a, b) => lattice[((a & 63) + (b & 63) * 64)]; return mix(mix(q(i, j), q(i + 1, j), s), mix(q(i, j + 1), q(i + 1, j + 1), s), t); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  const own = new Map(REGIONS.map((g) => [g.id, [...g.land, ...(g.islets || [])]])), groundOf = (g) => own.get(g.id);
  // The place of a plot: the region of that shelf (or id), and its number, from 1
  const regionOf = (shelf) => REGIONS.find((g) => g.shelf === shelf || g.id === shelf);
  function plot(shelf, n) { const g = regionOf(shelf), p = g && g.plots[n - 1]; return p ? { x: p[0], z: p[1], region: g.id, n } : null; }
  // Where a real place of Mallorca is on this land (regions.js says how)
  const where = (lon, lat) => [((lon - 2.35) * 85.8 - 48) * 1.5, ((39.97 - lat) * 111 - 43) * 2.05];
  // How far each point is from the coast (COAST, a closed line), positive inland: worked out every two units the first time the land is wanted
  // (never for who only comes to a corner), and in between it melts
  const S2 = 2, nx2 = W / S2 + 1, nz2 = D / S2 + 1; let F2 = null;
  function* coastline() {
    const n = COAST.length, F = new Float32Array(nx2 * nz2), E = COAST.map(([bx, bz], b) => { const [ax, az] = COAST[(b + 1) % n], ex = bx - ax, ez = bz - az; return [ax, az, ex, ez, ex * ex + ez * ez, bz]; }).flat(), m = E.length;
    for (let j = 0, k = 0; j < nz2; j++) {
      for (let i = 0; i < nx2; i++, k++) {
        const x = X0 + i * S2, z = Z0 + j * S2; let d = 1e9, inside = false;
        for (let e = 0; e < m; e += 6) {
          const vx = x - E[e], vz = z - E[e + 1], ex = E[e + 2], ez = E[e + 3]; let t = (vx * ex + vz * ez) / E[e + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const p = vx - ex * t, q = vz - ez * t, g = p * p + q * q; if (g < d) d = g;
          if ((E[e + 1] > z) !== (E[e + 5] > z) && vx < (vz * ex) / ez) inside = !inside;
        }
        F[k] = inside ? Math.sqrt(d) : -Math.sqrt(d);
      }
      if (j % 12 === 11) yield;
    }
    F2 = F;
  }
  const shore = (x, z) => { const u = Math.max(0, Math.min(nx2 - 1.001, (x - X0) / S2)), v = Math.max(0, Math.min(nz2 - 1.001, (z - Z0) / S2)), i = Math.floor(u), j = Math.floor(v), k = j * nx2 + i, a = u - i, p = F2[k] + (F2[k + 1] - F2[k]) * a, q = F2[k + nx2] + (F2[k + nx2 + 1] - F2[k + nx2]) * a; return p + (q - p) * (v - j); };
  // A closed curve that passes by all its points, one point every half unit
  function lap(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pts[(i + k + n) % n]), m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2.4));
      for (let k = 0; k < m; k++) { const t = k / m, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); } }
    return out;
  }

  function* steps(homes = []) {
    if (!F2) yield* coastline();
    const N = NX * NZ, coast = new Float32Array(N), H = new Float32Array(N), step = new Uint8Array(N);
    const islets = REGIONS.flatMap((g) => g.islets || []), lakes = REGIONS.flatMap((g) => g.lakes || []), ponds = REGIONS.flatMap((g) => g.ponds || []), hills = REGIONS.flatMap((g) => g.hills || []);
    // distance to the coast (positive inland): the island and its islets (circles that melt together), with a wavy edge
    const K = 3.2;
    const coastAt = (x, z) => {
      let sum = 0;
      for (let i = 0; i < islets.length; i++) { const c = islets[i], dx = x - c[0], dz = z - c[1], d = Math.sqrt(dx * dx + dz * dz) - c[2]; if (d < 14) sum += Math.exp(-d / K); }
      const d = Math.max(sum > 1e-9 ? K * Math.log(sum) - 1.1 : -14, shore(x, z), -14);
      const edge = Math.min(x - X0, X0 + W - x, D / 2 - Math.abs(z)), deep = d < 0 && edge < 9 ? -13 * (1 - ss(0, 9, edge)) : 0;   // where the map ends the sea is deep, so that its edge is not seen
      return Math.min(d, d < 0 ? deep : d) + (noise(x * 0.16 + 9, z * 0.16) - 0.5) * 2 + (noise(x * 0.5, z * 0.5 + 5) - 0.5) * 1.1;
    };
    const waterAt = (list) => (x, z) => { let d = -20; for (let i = 0; i < list.length; i++) { const l = list[i], a = x - l[0], b = (z - l[1]) * 1.25; d = Math.max(d, l[2] - Math.sqrt(a * a + b * b)); } return d < -4 ? d : d + (noise(x * 0.4, z * 0.4) - 0.5) * 1.6; }, lakeAt = waterAt(lakes), pondAt = waterAt(ponds);
    const rawAt = (x, z, d) => {
      if (d <= 0) return Math.max(-3.4, d * 0.27);
      let h = 0.95 * ss(0, 5, d) + d * 0.012 + (noise(x * 0.12, z * 0.12) - 0.4) * 0.8 * ss(2, 8, d), t = 0;
      for (const k of hills) {
        const dx = x - k.at[0], dz = z - k.at[1], e = dx * dx + dz * dz; if (e >= k.r * k.r) continue;
        const q = 1 - Math.sqrt(e) / k.r;
        if (k.kind === 'peak') h += k.h * Math.pow(q, 1.35) * (0.8 + noise(x * 0.3, z * 0.3) * 0.45) * ss(0, 2.4, d);
        else if (k.kind === 'soft') { h += k.h * ss(0, 0.9, q) * ss(0, 1.6, d); t = 0.1; } else if (k.kind === 'terraces') { h += k.h * ss(0, 0.85, q) * ss(0, 5, d); t = Math.max(t, ss(0, 0.2, q)); }
        else h += k.h * ss(0, 0.9, q) * ss(0, 1.6, d);
      }
      return [h, t];
    };
    const terrace = (h, t) => { if (t < 0.15) return h; const S = 1.25, b = Math.floor(h / S), fr = h / S - b; return mix(h, (b + ss(0.66, 0.98, fr)) * S, t); };
    const at = (x, z) => { const d = coastAt(x, z), r = rawAt(x, z, d); return Array.isArray(r) ? terrace(r[0], r[1]) : r; };

    // the plots: every one flat from the start, seen or not, so that the land does not change the day somebody comes to live there
    const pads = REGIONS.flatMap((g) => g.plots.map(([x, z], i) => ({ x, z, y: at(x, z), region: g.id, n: i + 1 })));
    for (const h of homes) { const p = pads.find((q) => q.x === h.plot.x && q.z === h.plot.z); if (p) { p.seen = true; p.joined = !!h.joined; } }
    const seen = pads.filter((p) => p.seen);
    // the rails: a lap with soft slopes
    const track = lap(RAILS.lap), hs = track.map(([x, z]) => Math.max(0.8, at(x, z))), nT = track.length;
    for (let k = 0; k < 60; k++) { const q = hs.slice(); for (let i = 0; i < nT; i++) hs[i] = (q[(i + nT - 2) % nT] + q[(i + nT - 1) % nT] + q[i] + q[(i + 1) % nT] + q[(i + 2) % nT]) / 5; }
    const flats = [...pads.map((p) => [p.x, p.z + 0.4, p.y, 5.4]), ...REGIONS.flatMap((g) => (g.things || []).filter((t) => !(t[3] || {}).sea && (Pieces.box[t[0]].solid || 0) > 1.3).map((t) => [t[1], t[2] - 0.4, at(t[1], t[2]), Pieces.box[t[0]].solid])), ...Toys.MARKS.filter((id) => !['albufera', 'dragonera'].includes(id)).map((id) => { const [x, z, r] = Toys.ROOMS[id]; return [x, z, at(x, z), r]; })];
    for (const g of REGIONS) if (g.square) flats.push([g.square[0], g.square[1], at(g.square[0], g.square[1]), g.square[2]]);

    // the heights
    for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) {
      const x = X0 + k * STEP, z = Z0 + j * STEP, d = coastAt(x, z), r = rawAt(x, z, d);
      coast[i] = d;
      if (Array.isArray(r)) { H[i] = terrace(r[0], r[1]); step[i] = r[1] * 255; } else H[i] = r;
      const w = Math.max(lakeAt(x, z), pondAt(x, z));
      if (w > -2) H[i] = mix(H[i], -0.35 - 0.1 * Math.max(0, w), ss(-2, 0.4, w)); if (!k && j % 10 === 9) yield;
    }
    for (const [x, z, y, r] of flats) {
      const R = r + 2, i0 = Math.max(0, Math.floor((x - R - X0) / STEP)), i1 = Math.min(NX - 1, Math.ceil((x + R - X0) / STEP)), j0 = Math.max(0, Math.floor((z - R - Z0) / STEP)), j1 = Math.min(NZ - 1, Math.ceil((z + R - Z0) / STEP));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(X0 + i * STEP - x, Z0 + j * STEP - z), k = j * NX + i; if (coast[k] > 0.6) H[k] = mix(H[k], y, 1 - ss(r - 0.4, R, q)); }
    }
    yield;
    // the ground follows the rails, never the other way round
    track.forEach(([x, z], n) => { const i0 = Math.max(0, Math.floor((x - 3 - X0) / STEP)), i1 = Math.min(NX - 1, Math.ceil((x + 3 - X0) / STEP)), j0 = Math.max(0, Math.floor((z - 3 - Z0) / STEP)), j1 = Math.min(NZ - 1, Math.ceil((z + 3 - Z0) / STEP));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(X0 + i * STEP - x, Z0 + j * STEP - z), k = j * NX + i, w = 1 - ss(0.9, 2.6, q); if (w > 0 && coast[k] > 0.2) { H[k] = mix(H[k], hs[n], w * 0.5); step[k] = Math.min(step[k], 255 * (1 - w)); } } });
    const height = (x, z) => { const u = Math.max(0, Math.min(NX - 1.001, (x - X0) / STEP)), v = Math.max(0, Math.min(NZ - 1.001, (z - Z0) / STEP)), i = Math.floor(u), j = Math.floor(v), k = j * NX + i; return mix(mix(H[k], H[k + 1], u - i), mix(H[k + NX], H[k + NX + 1], u - i), v - j); };

    const paths = [], node = (x, z) => ({ x, z });
    const bend = (a, b, seed) => {
      const r = rng(seed), dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1, k = (r() - 0.5) * Math.min(7, len * 0.4), pts = [], n = Math.max(4, Math.round(len * 1.2));
      const mx = (a.x + b.x) / 2 - (dz / len) * k, mz = (a.z + b.z) / 2 + (dx / len) * k;
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.z + 2 * u * t * mz + t * t * b.z]); }
      return pts;
    };
    // the paths: every house that is seen joined to the nearest one that is already on the net, and the roads between regions
    const hubs = {}, roads = [...ROADS, ...REGIONS.filter((g) => g.road).map((g) => [g.road, g.id])];
    for (const g of REGIONS) {
      const mine = seen.filter((p) => p.region === g.id), first = mine.find((p) => p.joined) || mine[0], hub = (hubs[g.id] = g.square ? node(g.square[0], g.square[1] + 1.5) : first ? node(first.x, first.z + (first.joined ? 4.6 : 1.8)) : node(g.at[0], g.at[1])), net = [hub];
      const wait = mine.map((p) => node(p.x, p.z + (p.joined ? 4.6 : 1.8)));
      while (wait.length) {
        let best = null;
        wait.forEach((w, i) => net.forEach((n) => { const d = Math.hypot(w.x - n.x, w.z - n.z); if (!best || d < best.d) best = { d, i, n }; }));
        const w = wait.splice(best.i, 1)[0]; net.push(w);
        if (best.d > 1) paths.push({ pts: bend(best.n, w, hash(g.id + net.length)), w: 0.55, a: best.n, b: w });
      }
      if (g.ends) { const t = node(...g.ends); paths.push({ pts: bend(hub, t, 3), w: 0.55, a: hub, b: t }); }
    }
    for (const [a, b] of roads) paths.push({ pts: bend(hubs[a], hubs[b], hash(a + b)), w: 0.95, a: hubs[a], b: hubs[b], road: true });
    // a path that would cross the water stays on the sand
    paths.forEach((p) => { p.pts = p.pts.filter(([x, z]) => height(x, z) > 0.4); });

    // the ground's painting: soft fields that the look cuts with a clean edge at .5, at any size (path, square, field, salt)
    const M = new Uint8Array(N * 4);
    const stamp = (ch, x, z, r, soft, top = 1) => { // (a clearing stays under the value where the wheel tracks are drawn)
      const R = r + soft, i0 = Math.max(0, Math.floor((x - R - X0) / STEP)), i1 = Math.min(NX - 1, Math.ceil((x + R - X0) / STEP)), j0 = Math.max(0, Math.floor((z - R - Z0) / STEP)), j1 = Math.min(NZ - 1, Math.ceil((z + R - Z0) / STEP));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = X0 + i * STEP - x, b = Z0 + j * STEP - z, q = (r - Math.sqrt(a * a + b * b)) / soft, v = Math.max(0, Math.min(top, 0.5 + q * 0.5)) * 255, k = (j * NX + i) * 4 + ch; if (v > M[k]) M[k] = v; }
    };
    paths.forEach((p) => { for (let i = 0; i < p.pts.length - 1; i++) { const [a, b] = [p.pts[i], p.pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.35); for (let k = 0; k <= n; k++) stamp(0, mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), p.w, 1.5); } });
    seen.forEach((p) => { if (p.joined) { stamp(0, p.x, p.z + 4.2, 3.1, 1.5, 0.66); stamp(0, p.x - 2.6, p.z + 3.4, 2.4, 1.5, 0.66); stamp(0, p.x + 2.6, p.z + 3.4, 2.4, 1.5, 0.66); } else stamp(0, p.x, p.z + 1.1, 1.5, 1.5, 0.66); });
    yield;
    for (const g of REGIONS) {
      if (g.square) stamp(1, g.square[0], g.square[1], g.square[2], 1.5);
      for (const [x, z, w, d, t] of g.fields || []) for (let j = Math.max(0, Math.ceil((z - w - d - Z0) / STEP)); j < NZ; j++) { const wz = Z0 + j * STEP; if (wz - z > w + d) break; for (let i = Math.max(0, Math.ceil((x - w - d - X0) / STEP)); i < NX; i++) { const wx = X0 + i * STEP; if (wx - x > w + d) break; const c = Math.cos(t), s = Math.sin(t), u = Math.abs((wx - x) * c + (wz - z) * s) - w / 2 + 0.8, v = Math.abs(-(wx - x) * s + (wz - z) * c) - d / 2 + 0.8, q = -(Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - 0.8), k = (j * NX + i) * 4 + 2; M[k] = Math.max(M[k], Math.max(0, Math.min(1, 0.5 + q * 0.33)) * 255); } }
    }
    for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) M[i * 4 + 3] = Math.max(0, Math.min(1, 0.5 + lakeAt(X0 + k * STEP, Z0 + j * STEP) * 0.2)) * 255;
    yield;

    // what grows: scattered, apart, off the paths, the plots, the fields, the sand and the water
    const things = [], boxes = [];
    const cell = {}, key = (x, z) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    const free = (x, z, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of cell[key(x + a * 4, z + b * 4)] || []) if (Math.hypot(o.x - x, o.z - z) < Math.max(r, o.r)) return false; return true; };
    const put = (piece, x, z, o, r) => { const t = { piece, x, z, y: o && o.sea ? 0 : height(x, z), ...o }; if (o && o.up) t.y += o.up; things.push(t); (cell[key(x, z)] = cell[key(x, z)] || []).push({ x, z, r }); return t; };
    const mask = (x, z, ch) => M[(Math.round((z - Z0) / STEP) * NX + Math.round((x - X0) / STEP)) * 4 + ch] / 255;
    for (const g of REGIONS) for (const [piece, x, z, o] of g.things || []) { const r = (Pieces.box[piece].solid || 0.6) + 0.8; put(piece, x, z, { region: g.id, ...o }, r); if (r > 2.4) cell[key(x, z)].push({ x, z: z + 1.8, r }); }
    const keep = (x, z, r) => (cell[key(x, z)] = cell[key(x, z)] || []).push({ x, z, r });
    for (const id of Toys.MARKS) keep(...Toys.ROOMS[id]);
    for (const p of seen) if (!p.joined) { keep(p.x, p.z, 4.7); keep(p.x, p.z - 1.4, 4.2); keep(p.x, p.z + 2.6, 4.4); }
    // a corner stands on a clearing: nothing grows in front of it but a few flowers round the edge, with two lamps
    const byCell = {}; for (const q of track) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = key(q[0] + i * 4, q[1] + j * 4); (byCell[c] = byCell[c] || []).push(q); }
    const nearRails = (x, z, f) => (byCell[key(x, z)] || []).some(f);
    const clear = (x, z) => seen.some((p) => p.joined && Math.hypot((x - p.x) * 0.9, (z - p.z - 4.4) * 0.8) < 8.4) || Math.hypot(x - RAILS.station[0], z - RAILS.station[1] - 1) < 4.4 || Math.hypot(x - RAILS.pile[0], z - RAILS.pile[1]) < 2 || nearRails(x, z, (q) => Math.abs(q[0] - x) < 1.7 && Math.abs(q[1] - z) < 1.7);
    for (const p of seen) if (p.joined) { const r = rng(hash(`${p.x},${p.z}`)); for (let i = 0; i < 22; i++) { const a = -0.5 + (i / 21) * 4.14, x = p.x + Math.cos(a) * (8.1 + r() * 0.7), z = p.z + 2.6 + Math.sin(a) * (5 + r() * 0.6); if (mask(x, z, 0) < 0.1 && height(x, z) > 0.7 && !nearRails(x, z, (q) => Math.hypot(q[0] - x, q[1] - z) < 2) && Math.abs(a - 1.57) > 0.3) put(['daisies', 'lavender', 'poppies', 'daisies', 'tuft'][i % 5], x, z, { size: 0.9 + r() * 0.3 }, 0.5); } for (const s of [-1, 1]) put('lamp', p.x + s * 6.4, p.z + 3.4, { near: true }, 1.2); }
    // the roads that join the regions have their lamps, now on one side and now on the other: from high up, at night, one sees where they go
    for (const p of paths) if (p.road) { let run = 4, side = 1; for (let i = 1; i < p.pts.length; i++) { const [ax, az] = p.pts[i - 1], [x, z] = p.pts[i], l = Math.hypot(x - ax, z - az); run += l; if (run < 7.5 || !l) continue; const X = x - ((z - az) / l) * 1.9 * side, Z = z + ((x - ax) / l) * 1.9 * side; if (height(X, Z) < 0.7 || mask(X, Z, 0) > 0.3 || mask(X, Z, 1) > 0.2 || clear(X, Z) || !free(X, Z, 2.2)) continue; put('lamp', X, Z, { still: true }, 1); run = 0; side = -side; } }
    for (const g of REGIONS) for (const line of g.walls || []) for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.86);
      for (let k = 0; k < n; k++) { const x = mix(a[0], b[0], k / n), z = mix(a[1], b[1], k / n); if (mask(x, z, 0) < 0.4 && !clear(x, z) && seen.every((p) => Math.hypot(p.x - x, p.z - z) > 4.4)) put('wall', x, z, { region: g.id, still: true }, 1.2); }
    }
    // where there is warm light in the evening: round the corners, the square and the houses
    const pools = [...seen.filter((p) => p.joined).map((p) => [p.x, p.z + 2.6, 11, 1]), ...REGIONS.filter((g) => g.square).map((g) => [g.square[0], g.square[1], g.square[2] + 7, 1]), ...REGIONS.flatMap((g) => (g.things || []).filter((t) => Pieces.box[t[0]].lamps && !(t[3] || {}).sea).map((t) => [t[1], t[2] + 0.8, 5.4, 0.62])), [RAILS.station[0], RAILS.station[1], 6, 0.6], ...things.filter((t) => t.piece === 'lamp' && t.still).map((t) => [t.x, t.z + 0.4, 4.6, 0.6])];
    const warm = (x, z) => { let v = 0; for (const [a, b, r, k] of pools) { const q = 1 - Math.hypot(x - a, z - b) / r; if (q > 0) v = Math.max(v, k * q * (2 - q)); } return v; };
    // …and the same for every square of the ground at once
    const glow = new Float32Array(N); for (const [a, b, r, k] of pools) { const i0 = Math.max(0, Math.ceil((a - r - X0) / STEP)), i1 = Math.min(NX - 1, Math.floor((a + r - X0) / STEP)), j0 = Math.max(0, Math.ceil((b - r - Z0) / STEP)), j1 = Math.min(NZ - 1, Math.floor((b + r - Z0) / STEP)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + i * STEP - a, z = Z0 + j * STEP - b, q = 1 - Math.sqrt(x * x + z * z) / r, v = k * q * (2 - q), n = j * NX + i; if (q > 0 && v > glow[n]) glow[n] = v; } }
    yield;
    const nearest = (x, z) => { let best, d = 1e9; for (const g of REGIONS) for (const c of groundOf(g)) { const a = x - c[0], b = z - c[1], q = Math.sqrt(a * a + b * b) - c[2]; if (q < d) { d = q; best = g; } } return best; };
    for (const g of REGIONS) for (const w of g.grow || []) {
      const r = rng(hash(g.id + w.piece + (w.at || '')));
      let left = w.n; yield;
      for (let tries = 0; tries < w.n * 40 && left > 0; tries++) {
        const all = groundOf(g), c = w.at || all[Math.floor(r() * all.length)], a = r() * 6.283, q = Math.sqrt(r()) * c[2], x = c[0] + Math.cos(a) * q, z = c[1] + Math.sin(a) * q, y = height(x, z);
        if (w.shore ? y < -0.3 || y > 0.55 || Math.max(lakeAt(x, z), pondAt(x, z)) < -1.7 : y < (w.piece === 'palm' || w.piece === 'cactus' ? 0.55 : 0.85)) continue;
        if ((!w.at && nearest(x, z) !== g) || clear(x, z) || mask(x, z, 0) > 0.12 || mask(x, z, 1) > 0.2 || mask(x, z, 2) > 0.45) continue;
        if (w.high ? y < 5 || y > 13 : y > 9.5) continue;
        const slope = Math.abs(height(x + 0.6, z) - height(x - 0.6, z)) + Math.abs(height(x, z + 0.6) - height(x, z - 0.6));
        if (slope > (w.high ? 3.4 : 1.1) || !free(x, z, w.gap * 0.72)) continue;
        put(w.piece, x, z, { region: g.id, near: warm(x, z) > 0.12, size: 0.84 + r() * 0.34, flip: r() > 0.5 }, w.gap * 0.72); left--;
      }
    }
    // normals, for the light
    yield; const NRM = new Uint8Array(N * 4);
    for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) {
      const hx = (H[i + (k < NX - 1 ? 1 : 0)] - H[i - (k ? 1 : 0)]) / (2 * STEP), hz = (H[i + (j < NZ - 1 ? NX : 0)] - H[i - (j ? NX : 0)]) / (2 * STEP), q = 1 / Math.sqrt(hx * hx + 1 + hz * hz);
      NRM[i * 4] = (-hx * q * 0.5 + 0.5) * 255; NRM[i * 4 + 1] = (-hz * q * 0.5 + 0.5) * 255; NRM[i * 4 + 2] = step[i]; NRM[i * 4 + 3] = coast[i] > -1 ? glow[i] * 255 : 0;
    }
    // the colour of the ground: each region's own, melting into the next. Between two seasons (was → season), k of the way
    const tint = (season, was = season, k = 1) => {
      const T = new Uint8Array(N * 4), of = (g, x) => rgb(g.tint[x] || g.tint.base), S = REGIONS.map((g) => { const a = of(g, was), b = of(g, season); return { c: a.map((v, i) => mix(v, b[i], k)), land: groundOf(g) }; });
      const petals = season === 'blossom' ? things.filter((t) => t.piece === 'almond') : [];
      // worked out every two units, where there is land near, and in between it melts
      const G = 4, gx = NX / G + 1, gz = NZ / G + 1, C = new Float32Array(gx * gz * 3), dry = (j, q) => { for (let a = Math.max(0, j - G); a < Math.min(NZ, j + G); a += 2) for (let b = Math.max(0, q - G); b < Math.min(NX, q + G); b += 2) if (coast[a * NX + b] > -3) return true; return false; };
      for (let j = 0, i = 0; j < gz; j++) for (let q = 0; q < gx; q++, i += 3) {
        if (!dry(j * G, q * G)) continue; const x = X0 + q * G * STEP, z = Z0 + j * G * STEP; let a = 0, b = 0, c = 0, w = 0;
        for (const s of S) { let m = 1e9; for (const l of s.land) { const u = x - l[0], v = z - l[1], d = Math.sqrt(u * u + v * v) - l[2]; if (d < m) m = d; } const e = Math.exp(-m * 0.42); a += s.c[0] * e; b += s.c[1] * e; c += s.c[2] * e; w += e; }
        C[i] = a / w; C[i + 1] = b / w; C[i + 2] = c / w;
      }
      for (let j = 0, i = 0; j < NZ; j++) for (let q = 0; q < NX; q++, i++) {
        if (coast[i] < -1) continue; const J = (j / G) | 0, Q = (q / G) | 0, v = j / G - J, u = q / G - Q, k = (J * gx + Q) * 3, n = k + gx * 3, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v;
        for (let h = 0; h < 3; h++) T[i * 4 + h] = C[k + h] * a + C[k + 3 + h] * b + C[n + h] * c + C[n + 3 + h] * d;
      }
      for (const t of petals) { const i0 = Math.round((t.x - X0) / STEP), j0 = Math.round((t.z - Z0) / STEP); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const q = ((j0 + j) * NX + i0 + i) * 4 + 3, v = 255 * k * Math.max(0, 1 - Math.hypot(i, j) / 5.4); if (q > 0 && q < T.length) T[q] = Math.max(T[q], v); } }
      return T;
    };
    const rails = track.map(([x, z]) => [x, height(x, z), z]);
    return { H, NRM, M, coast, height, mask, warm, pads, seen, paths, hubs, rails, things, tint, coastAt, lakeAt };
  }
  const build = (homes) => { const g = steps(homes); let r; do r = g.next(); while (!r.done); return r.value; };
  const grow = async (homes, nap, slice = () => 8) => { const g = steps(homes); for (let t = performance.now(), r; ;) { r = g.next(); if (r.done) return r.value; if (performance.now() - t > slice()) { await nap(); t = performance.now(); } } };
  return { W, D, X0, Z0, NX, NZ, STEP, build, grow, plot, regionOf, where, groundOf, lap, rng, hash, noise, ss, mix };
})());
