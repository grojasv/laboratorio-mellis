// Who lives on the land and what they do: the animals, the villagers (folk.js), her prizes out of doors, the feast's guests, the little
// train, the balloon, and the little things in the air. It decides where everybody is; how they are painted is in map.js.
//   const crowd = Crowd(W)   W: the land (map.js): W.now, W.live, W.light, W.calm, W.built… and it adds to it what the verbs use (life.js)
window.Crowd = (W) => {
  const { ss, mix, rng, hash, REGIONS, RAILS } = Land, P = Pieces.box, { built, live, bits, art } = W, U = 30, PI2 = Math.PI * 2, rand = Math.random;
  const near = (x, z) => { let b, d = 1e9; built.paths.forEach((p) => p.pts.forEach((q, i) => { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; b = [p, i]; } })); return b; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const sizeOf = (t) => { const a = t.a || art[W.artId(t)]; return [a ? a.w * (t.size || 1) : 2, a ? a.h * (t.size || 1) : 2]; };

  const idle = () => {}, natureOf = (id, traits) => (window.Meetings ? Meetings.natureOf(id, traits) : traits && traits.length ? traits : ['walks']);

  // ---------- Little things in the air ----------
  const bit = (piece, x, y, z, o) => { if (bits.length > 260) bits.shift(); const b = { piece, x, y, z, vx: 0, vy: 0, vz: 0, g: 0, rot: 0, vr: 0, size: 1, ms: 1200, t0: W.now, ...o }; bits.push(b); return b; };
  const FLOATS = { heart: 1, note: 1, zzz: 1, spark: 1, smoke: 1 };
  Object.assign(W, {
    move(t, kind) { t.move = { kind, t0: W.now }; },
    burst(t, piece, n, up = 0.6, big = 1) { const [w, h] = sizeOf(t); for (let i = 0; i < n; i++) { const a = rand() * PI2, v = 1.6 + rand() * 2.4; bit(piece, t.x + (rand() - 0.5) * w * 0.4, t.y + h * up, t.z + 0.4, { vx: Math.cos(a) * v, vy: 3 + rand() * 4, vz: Math.sin(a) * 0.8, g: FLOATS[piece] ? 1.5 : 10, vr: (rand() - 0.5) * 5, size: (P[piece].bit ? 0.95 + rand() * 0.4 : 1) * big, ms: 1100 + rand() * 700 }); } },
    drop(t, piece, n) { const [w, h] = sizeOf(t); for (let i = 0; i < n; i++) bit(piece, t.x + (rand() - 0.5) * w * 0.8, t.y + h * (0.55 + rand() * 0.3), t.z + 0.5 + rand() * 0.9, { vx: (rand() - 0.5) * 2, vy: 1 + rand() * 2, g: 14, bounce: 0.5, vr: (rand() - 0.5) * 9, size: 1.15, ms: 3600 + rand() * 900 }); },
    drift(t, piece, n) { const [w, h] = sizeOf(t); for (let i = 0; i < n; i++) bit(piece, t.x + (rand() - 0.5) * w, t.y + h * (0.45 + rand() * 0.5), t.z + rand() - 0.2, { vx: (rand() - 0.3) * 2, vy: rand() * 1.6, g: 1.7, drag: 1.4, wobble: rand() * 6, vr: (rand() - 0.5) * 5, size: 1 + rand() * 0.5, ms: 2200 + rand() * 1400, bounce: 0 }); },
    toss(t, piece, n) { const [, h] = sizeOf(t); for (let i = 0; i < n; i++) W.after(i * 170, () => { const s = (i % 2 ? 1 : -1) * (0.7 + rand()); bit(piece, t.x + s * 0.4, t.y + h * 0.8, t.z + 0.5, { vx: s * 1.5, vy: 6 + rand() * 1.6, vz: 1.2 + rand(), g: 13, bounce: 0.45, vr: s * -3, size: piece === 'gifts' ? 0.5 : piece === 'spark' ? 1.4 : 1.5, ms: 3000 }); }); },
    fly(t, piece, n) { const [w, h] = sizeOf(t); W.voice('bird'); for (let i = 0; i < n; i++) { const s = rand() < 0.5 ? -1 : 1; bit(piece, t.x + (rand() - 0.5) * w * 0.6, t.y + h * 0.75, t.z + 0.3, { vx: s * (2 + rand() * 3), vy: 2.4 + rand() * 2.4, vz: -rand(), flip: s > 0, flap: 60 + rand() * 30, size: piece === 'bird' ? 1.15 : 1, ms: 2600 }); } },
    visitor(t, piece) { const [, h] = sizeOf(t); W.voice('hello'); bit(piece, t.x + 0.3, t.y + h * 0.62, t.z + 0.3, { peep: h * 0.3, size: 1.25, ms: 2300, y0: t.y + h * 0.62 }); W.drop(t, 'cone', 2); },
    smoke(t, s = P[t.piece].smoke, big = 1) { const k = (t.flip ? -1 : 1) * (t.size || 1); bit('smoke', t.x + (s[0] / U) * k, t.y + (s[1] / U) * (t.size || 1), t.z + 0.1, { vx: 0.35 + rand() * 0.3, vy: 0.9 + rand() * 0.4, size: (0.55 + rand() * 0.4) * big, grow: 1.5, ms: 2600, alpha: 0.75 }); },
    ring(x, z) { bit('ring', x, 0.05, z + 0.2, { size: 0.5, grow: 2.2, ms: 1400, alpha: 0.9 }); },
    sprout(x, z) { const y = built.height(x, z); if (y > 0.4 && built.mask(x, z, 3) < 0.4) bit('sprout', x, y, z, { size: 1.1, bloom: true, ms: 7000 }); else { W.ring(x, z); bit('fish', x - 1.2, 0, z, { vx: 2.6, vy: 6.4, g: 13, size: 1.3, ms: 1000, turn: true }); W.voice('splash'); } },
    flock() { live.filter((t) => t.wade && !t.flight).forEach((t, i) => W.after(i * 90, () => { t.flight = { t0: W.now, ms: 5600 + i * 120, x: t.x, z: t.z, a: Math.atan2(t.z - 33, t.x - 22), r: 9 + (i % 3) * 1.6, up: 6 + (i % 4) * 1.3, turns: 1 }; t.piece = 'flamingoFly'; t.a = null; t.mid = true; })); },
    dragon(t) { const wake = !(t.awake > W.now); t.awake = W.now + 5200; W.move(t, 'squash'); W.voice('dragon'); W.after(350, () => { for (let i = 0; i < 7; i++) W.after(i * 70, () => bit('smoke', t.x - 1.4, t.y + 1, t.z + 0.4, { vx: -1.6 - rand() * 1.6, vy: 0.5 + rand(), size: 0.7, grow: 1.6, ms: 1700, alpha: 0.9 })); W.burst(t, 'heart', 5, 0.8); });
      W.byPiece('spine').forEach((s, i) => W.after(200 + i * 110, () => W.move(s, 'hop'))); W.byPiece('tail').forEach((s) => W.after(800, () => W.move(s, 'wag'))); if (wake) W.ring(t.x, t.z); },
    spout(t, much = 11, n = 18) { const h = t.box ? t.box.h : sizeOf(t)[1]; for (let i = 0; i < n; i++) W.after(i * 26, () => bit('drop', t.x - 0.3, t.y + h * 0.7, t.z + 0.2, { vx: (rand() - 0.5) * 4, vy: much * (0.8 + rand() * 0.36), g: 15, size: 1.5, ms: 1400 })); W.after(500, () => W.ring(t.x, t.z)); },
    rain(t) { t.wet = W.now + 4200; for (let i = 0; i < 60; i++) W.after(i * 55, () => bit('drop', t.x + (rand() - 0.5) * sizeOf(t)[0] * 0.8, t.y - 1, t.z + rand() * 2 - 1, { vy: -7, g: 9, size: 1.2, ms: 1500, die: true })); W.after(1400, () => { for (let i = 0; i < 7; i++) W.sprout(t.x + (rand() - 0.5) * 9, t.z + (rand() - 0.5) * 4); }); },
    prize(t) { W.move(t, t.level > 1 ? 'leap' : 'hop'); W.voice(t.level > 1 ? 'party' : 'pop'); if (t.level === 3) W.burst(t, 'star', 9, 0.7); else if (t.level === 2) W.burst(t, 'note', 5, 0.8); else W.burst(t, 'heart', 3, 0.9); t.wait = 2.4; W.cheer(t, 6, 3); W.island.prize(t.corner, t.prize); },
    // a villager leaves its work, and those near it look
    greet(t, ms = 1800) { t.busy = W.now + ms; W.move(t, 'hop'); W.voice('hello'); },
    cheer(t, r, n) { if (W.calm) return; live.filter((o) => o !== t && (o.prize || (P[o.piece] || {}).folk) && !o.hidden && dist(o, t) < r).slice(0, n).forEach((o, i) => W.after(350 + i * 170, () => { o.flip = t.x > o.x; o.busy = W.now + 900; W.move(o, 'hop'); })); },
    gather(t) { live.filter((o) => (o.piece === 'goat' || o.piece === 'sheep') && dist(o, t) < 16).forEach((o, i) => { o.wait = 0; o.tx = t.x + (i % 2 ? 1 : -1) * (1.6 + i * 0.5); o.tz = t.z + 1 + (i % 3) * 0.7; o.hurry = 4; W.after(200 + i * 120, () => W.move(o, 'hop')); }); },
    gust() { W.byPiece('mill').forEach((m, i) => W.after(i * 160, () => { m.boost = W.now; W.move(m, 'squash'); })); for (let i = 0; i < 5; i++) W.after(i * 200, () => bit('speed', W.at[0] - 9, W.camY + 2 + rand() * 6, W.at[1] - 4 + rand() * 6, { vx: 17, size: 1.2, ms: 1300, alpha: 0.8 })); },
    loop(t) { const k = live.find((o) => o.kiteOf === t); if (k) k.loop = W.now; W.gust(); },
    lanterns(t) { for (let i = 0; i < 7; i++) W.after(i * 220, () => bit('lantern', t.x + (rand() - 0.5) * 3, t.y + 2, t.z + 0.3, { vx: (rand() - 0.5) * 0.7, vy: 1.7 + rand() * 0.6, size: 1.1, ms: 5200, lamp: true })); W.voice('glow'); },
    add(piece, x, z, o) { const t = { piece, x, z, y: 0, today: true, ...o }; live.push(t); return t; },
  });

  // ---------- Walking ----------
  function walk(t, dt) {
    if (t.wait > 0) { t.wait -= dt; t.gait = 0; return; }
    const pts = t.path.pts, n = Math.floor(t.i), f = t.i - n, a = pts[Math.min(n, pts.length - 1)], b = pts[Math.min(n + 1, pts.length - 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const x = mix(a[0], b[0], f), z = mix(a[1], b[1], f) + t.side * 0.5; if (Math.abs(x - t.x) > 0.002) t.flip = t.right ? x < t.x : x > t.x; t.x = x; t.z = z; t.y = built.height(x, z);
    t.i += (t.dir * t.pace * dt) / len; t.gait = (t.gait || 0) + dt * 7;
    if (t.i >= pts.length - 1 || t.i <= 0) { // the end of the path: another one that starts here, or back
      const e = t.i <= 0 ? pts[0] : pts[pts.length - 1], next = t.only ? [] : built.paths.filter((p) => p !== t.path && p.pts.length > 3 && [p.pts[0], p.pts[p.pts.length - 1]].some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) < 2.4));
      if (next.length && t.r() < 0.85) { const p = next[Math.floor(t.r() * next.length)], head = Math.hypot(p.pts[0][0] - e[0], p.pts[0][1] - e[1]) < 2.4; t.path = p; t.i = head ? 0.01 : p.pts.length - 1.01; t.dir = head ? 1 : -1; } else { t.dir *= -1; t.i = Math.max(0.01, Math.min(pts.length - 1.01, t.i)); }
      t.wait = t.r() * 2.2;
    } else if (t.r() < dt * 0.05) t.wait = 1 + t.r() * 2.5;
  }
  const onPath = (t, x, z) => { const [p, i] = near(x, z); Object.assign(t, { path: p, i, dir: t.r() < 0.5 ? 1 : -1, side: (t.r() - 0.5) * 1, wait: t.r() * 3 }); const q = p.pts[i]; t.x = q[0]; t.z = q[1]; t.y = built.height(t.x, t.z); };
  function spot(t) { for (let i = 0; i < 24; i++) { const a = t.r() * PI2, q = Math.sqrt(t.r()) * t.roam, x = t.home[0] + Math.cos(a) * q, z = t.home[1] + Math.sin(a) * q, w = built.mask(x, z, 3), y = built.height(x, z); if (t.wade ? w > 0.5 && w < 0.95 : y > 0.7 && w < 0.35 && !built.seen.some((p) => Math.hypot(p.x - x, p.z - z) < (p.joined ? 7 : 3.6))) { t.tx = x; t.tz = z; return; } } t.tx = t.x == null ? t.home[0] : t.x; t.tz = t.z == null ? t.home[1] : t.z; }
  function roam(t, dt) {
    const now = W.now;
    if (t.flight) { const k = (now - t.flight.t0) / t.flight.ms; if (k >= 1) { t.flight = null; t.piece = 'flamingo'; t.a = null; t.mid = false; } else { const f = t.flight, a = f.a + k * PI2 * f.turns, up = Math.sin(Math.min(1, k * 1.02) * Math.PI), R = f.r * ss(0, 0.25, k) * ss(0, 0.25, 1 - k), px = t.x; t.x = f.x + Math.cos(a) * R - Math.cos(f.a) * R * (1 - ss(0, 0.2, k)); t.z = f.z + Math.sin(a) * R * 0.8; t.y = up * f.up; t.flip = t.x > px; t.sq0 = Math.sin(now / 90 + f.a * 9) * 0.14; return; } }
    t.sq0 = 0;
    if (t.busy > now) { t.gait = 0; return; }
    if (t.wait > 0) { t.wait -= dt; t.gait = 0; } else {
      const dx = t.tx - t.x, dz = t.tz - t.z, d = Math.hypot(dx, dz);
      if (d < 0.1) { t.wait = (1.5 + t.r() * 7) * (t.hurry ? 2 : 1); t.hurry = 0; spot(t); } else { const s = Math.min(d, t.speed * (t.hurry || 1) * dt); t.x += (dx / d) * s; t.z += (dz / d) * s; t.flip = dx > 0; t.gait = (t.gait || 0) + dt * 9; }
    }
    t.y = Math.max(t.wade ? -0.12 : 0, built.height(t.x, t.z));
  }

  // ---------- The animals, the birds, the clouds, the balloon ----------
  let balloon;
  function settle() {
    for (const g of REGIONS) for (const k of g.animals || []) { const r = rng(hash(g.id + k.piece)); for (let i = 0; i < k.n; i++) { const t = { piece: k.piece, home: k.at, roam: k.roam, wade: k.wade, r, wait: r() * 6, speed: P[k.piece].walks || 0.6, size: 1.1 + r() * 0.15, animal: true, region: g.id }; spot(t); t.x = t.tx; t.z = t.tz; t.y = Math.max(0, built.height(t.x, t.z)); live.push(t); } }
    for (const g of REGIONS) for (const k of g.folk || []) {
      const p = P[k.who], r = rng(hash(k.who)), t = { piece: k.who, folk: true, r, ph: r() * 9, beat: 3.6 + r() * 3, size: 1.05, region: g.id, day: ['kite', 'kite2', 'rope'].includes(k.who) };
      if (k.path) { t.pace = k.pace || 2.3; t.right = !k.pace; onPath(t, g.at[0], g.at[1]); } else if (k.roam && p.walks) { Object.assign(t, { home: k.at, roam: k.roam, wait: r() * 5, speed: p.walks, stroll: true }); spot(t); t.x = t.tx; t.z = t.tz; } else { t.x = k.at[0]; t.z = k.at[1]; }
      t.y = Math.max(0, built.height(t.x, t.z)); live.push(t);
      if (k.who === 'kite') live.push({ piece: 'kitefly', kiteOf: t, mid: true, size: 1.25, x: t.x + 3, y: t.y + 6, z: t.z, region: g.id, tapAs: 'spinhop' });
    }
    for (let i = 0; i < 6; i++) live.push({ piece: 'gull', mid: true, size: 1.1, tapAs: 'fly', gull: { x: [-36, 46, -28, 60, 20, -34][i], z: [14, -54, 52, 20, 76, -56][i], r: 5 + i, up: 8 + i, at: i * 1.7, speed: 0.22 + i * 0.02 }, x: 0, y: 0, z: 0 });
    for (let i = 0; i < 8; i++) live.push({ piece: i % 3 ? 'cloud2' : 'cloud', mid: true, size: 2.3 + (i % 3) * 0.7, cloud: true, x: -72 + i * 20, y: 19 + (i % 3) * 3, z: [-52, -20, 18, 52, -70, 34, -36, 74][i], drift: 0.5 + (i % 4) * 0.12, tapAs: 'rain' });
    live.push((balloon = { piece: 'balloon', x: -30, y: 14, z: 10, size: 1, mid: true, tapAs: 'party', balloon: true, lamps: [[0, -36, 50]] }));
    W.balloon = balloon;
  }
  // the year: swallows and the feast's guests
  function guests(season, feast) {
    for (let i = live.length - 1; i >= 0; i--) if (live[i].guest) live.splice(i, 1);
    const n = Year.SEASONS[season].swallows || 0;
    for (let i = 0; i < n; i++) live.push({ piece: 'swallow', guest: true, mid: true, size: 0.9, swallow: true, tapAs: 'fly', gull: { x: [-20, -10, -30, 6, 28, 2, -24][i], z: [-3, -7, -6, -12, 18, 6, -34][i], r: 5 + (i % 3) * 2, up: 5.5 + (i % 4), at: i * 2.1, speed: 0.75 + (i % 3) * 0.12 }, x: 0, y: 0, z: 0 });
    for (const c of (feast && feast.crowd) || []) for (let i = 0; i < (c.n || 1); i++) {
      const t = { piece: c.piece, guest: true, r: rng(hash(c.piece + i)), size: 1.15, today: true };
      if (c.ring) Object.assign(t, { dancer: { x: c.ring[0], z: c.ring[1], r: c.ring[2], at: (i / c.n) * PI2 }, x: c.ring[0], z: c.ring[1] + c.ring[2] }); else { const p = built.paths.find((q) => q.road && c.road.every((id) => q.a === built.hubs[id] || q.b === built.hubs[id])); if (!p) continue; Object.assign(t, { path: p, only: true, i: Math.min(p.pts.length - 2, 3 + c.behind * 4), dir: 1, pace: 1, side: 0, wait: 0, right: true }); const q = p.pts[t.i]; t.x = q[0]; t.z = q[1]; }
      t.y = Math.max(0, built.height(t.x, t.z)); live.push(t);
    }
  }

  // ---------- Her prizes out of doors ----------
  // Three play together in front of their house, always in sight of the door; the others stroll, fly round it or swim in the nearest cove
  const groups = [], GO = ['walks', 'flies', 'swims'], goes = (q) => GO.find((g) => (q.traits || []).includes(g)) || 'walks';
  const TALL = 4.2;
  function cove(x, z, k) { let b = null, d = 1e9; for (let j = 0; j < Land.NZ; j += 3) for (let i = 0; i < Land.NX; i += 3) { const c = built.coast[j * Land.NX + i]; if (c > -4 || c < -7) continue; const X = Land.X0 + i * Land.STEP, Z = Land.Z0 + j * Land.STEP, e = Math.hypot(X - x, (Z - z) * 1.1) + (Z < z ? 9 : 0) + ((hash(`${i},${j}`) + k * 7919) % 100) * 0.05; if (e < d) { d = e; b = [X, Z]; } } return b; }
  function prizes(home, out) {
    for (let i = live.length - 1; i >= 0; i--) if (live[i].prize && live[i].corner === home.corner) live.splice(i, 1);
    const g = groups.findIndex((q) => q.home === home); if (g >= 0) groups.splice(g, 1);
    const sorted = [...out].sort((a, b) => GO.indexOf(goes(a)) - GO.indexOf(goes(b)) || (b.newest ? 1 : 0) - (a.newest ? 1 : 0)), dry = sorted.filter((q) => goes(q) !== 'swims').sort((a, b) => !!(b.newest || b.last) - !!(a.newest || a.last));
    const team = dry.length > 1 || !sorted.length ? dry.slice(0, 3) : sorted.slice(0, 2), group = { home, x: home.x, z: home.z + 7.2, members: [], play: hash(home.corner) % PLAYS.length, t0: W.now };
    sorted.forEach((q, k) => {
      const kind = goes(q), id = `prize:${home.corner}:${q.id}`, r = rng(hash(id)), t = { piece: 'prize', art: id, x: home.x, z: home.z + 7, y: home.y, traits: natureOf(id, q.traits), level: q.level, gold: q.gold, newest: q.newest, name: q.name, prize: q.id, corner: home.corner, r, met: 0 };
      if (team.includes(q)) { t.group = group; t.n = group.members.length; t.lead = q === team[0]; group.members.push(t); const [x, z] = place(group, t.n, 0); t.x = x; t.z = z; t.hover = kind === 'flies' ? 1 : 0; }
      else if (kind === 'swims') { const c = cove(home.x, home.z, k); t.sea = true; t.swim = { x: c[0], z: c[1], rx: 3 + r() * 2, rz: 1.6, speed: 0.16 + r() * 0.08, at: r() * 6 }; t.x = c[0]; t.z = c[1]; t.y = 0; }
      else if (kind === 'flies') { t.orbit = { x: home.x, z: home.z + 3, r: 6 + r() * 2, up: 5 + r() * 2, speed: 0.3 + r() * 0.15, at: r() * 6.28 }; t.x = home.x + 5; t.y = home.y + 6; }
      else { t.pace = 0.9 + r() * 0.5; onPath(t, home.x + (r() - 0.5) * 8, home.z + 5); }
      if (!t.sea && !t.orbit) t.y = Math.max(0, built.height(t.x, t.z));
      live.push(t);
    });
    if (group.members.length) groups.push(group);
  }
  // The plays: where each one stands (n of how many, k seconds since it began) → [x, z, up, turn]. The ball and the notes come with them
  const place = (g, n, k) => PLAYS[g.play].at(n, g.members.length || 3, k).map((v, i) => (i === 0 ? g.x + v : i === 1 ? g.z + v : v));
  const row = (n, of, w) => (n - (of - 1) / 2) * w, hop = (v) => Math.abs(Math.sin(v));
  const PLAYS = [
    { id: 'ring', at: (n, of, k) => { const a = k * 0.9 + (n / of) * PI2; return [Math.cos(a) * 2.7, Math.sin(a) * 1.7, hop(k * 4 + n) * 0.5, Math.sin(k * 4 + n) * 0.07]; } },
    { id: 'ball', at: (n, of, k) => [row(n, of, 3.9), n % 2 ? -1 : 0.4, Math.max(0, Math.sin(((k / 1.15 - n + 0.15 + of * 9) % of) * Math.PI)) * ((k / 1.15 - n + 0.15 + of * 9) % of < 1 ? 0.7 : 0), 0], ball: true },
    { id: 'sing', at: (n, of, k) => [row(n, of, 3.3), 0, hop(k * 3.1) * 0.25, Math.sin(k * 3.1) * 0.13], notes: true },
    { id: 'tower', at: (n, of, k) => { const up = ss(0.4 + n * 0.9, 1.1 + n * 0.9, k); return [mix(row(n, of, 3), Math.sin(k * 1.6) * 0.16 * n, up), 0.02 * n, n * 2.75 * up + Math.sin(up * Math.PI) * 1.4, Math.sin(k * 1.6 + n * 0.4) * 0.07 * up]; } },
    { id: 'dance', at: (n, of, k) => { const s = Math.floor(k / 0.55) % 4; return [row(n, of, 3.3) + [0, 0.8, 0, -0.8][s], 0, hop((k / 0.55) * Math.PI) * 0.8, [0, 0.13, 0, -0.13][s]]; } },
  ];
  function play(g, dt) {
    let k = (W.now - g.t0) / 1000; if (k > 17) { g.t0 = W.now; k = 0; g.play = (g.play + 1 + (g.members.length < 3 && PLAYS[(g.play + 1) % PLAYS.length].id === 'tower' ? 1 : 0)) % PLAYS.length; }
    const p = PLAYS[g.play], here = g.members.filter((t) => !t.meet && !t.held && !t.car), of = here.length;   // the others are off with somebody
    for (const t of here) { meet.before(t); const [dx, dz, up, turn] = p.at(here.indexOf(t), of, k), x = g.x + dx, z = g.z + dz, q = Math.min(1, dt * (k < 1.4 ? 4 : 14)); t.flip = Math.abs(x - t.x) > 0.02 ? x > t.x : t.flip; t.x += (x - t.x) * q; t.z += (z - t.z) * q; const base = Math.max(0, built.height(t.x, t.z)) + (t.hover ? 0.7 + Math.sin(W.now / 420 + t.n) * 0.2 : 0); t.y = base + up; t.tilt = turn; meet.after(t, dt); }
    const seen = W.v < 60 && Math.abs(g.x - W.at[0]) < W.v;
    if (p.notes && seen && of && rand() < dt * 1.6) { const t = here[Math.floor(rand() * of)]; bit('note', t.x, t.y + TALL * 0.9, t.z + 0.2, { vx: (rand() - 0.5), vy: 1.5, size: 1.3, ms: 1500 }); }
    g.ball = null; if (p.ball && k > 1.2 && of > 1) { const s = k / 1.15, n = Math.floor(s) % of, f = s % 1, a = here[n], b = here[(n + 1) % of]; g.ball = [mix(a.x, b.x, f), mix(a.y, b.y, f) + TALL * 0.6 + Math.sin(f * Math.PI) * 2.6, mix(a.z, b.z, f) + 0.4, s * 5]; }
    else if (p.ball && of === 1) { const a = here[0]; g.ball = [a.x, a.y + TALL + 0.3 + hop(k * 2.6) * 1.8, a.z + 0.1, k * 4]; }
  }

  // ---------- The little train ----------
  const R = built.rails, SUM = [0]; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; SUM.push(SUM[i] + Math.hypot(b[0] - a[0], b[2] - a[2])); }
  const LEN = SUM[R.length], alongAt = (x, z) => { let b = 0, d = 1e9; R.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[2] - z); if (e < d) { d = e; b = SUM[i]; } }); return b; };
  function rail(s, out) { s = ((s % LEN) + LEN) % LEN; let a = 0, b = R.length; while (b - a > 1) { const m = (a + b) >> 1; if (SUM[m] <= s) a = m; else b = m; } const p = R[a], q = R[(a + 1) % R.length], f = (s - SUM[a]) / (SUM[a + 1] - SUM[a] || 1), h = R[(a + 2) % R.length], g = R[(a + R.length - 1) % R.length], dx = h[0] - g[0], dz = h[2] - g[2], l = Math.hypot(dx, dz) || 1; out.x = mix(p[0], q[0], f); out.y = mix(p[1], q[1], f) + 0.06; out.z = mix(p[2], q[2], f); out.dx = dx / l; out.dz = dz / l; return out; }
  const train = { cars: [], s: 0, go: 0, wait: 3, stops: [], riders: [] }, tmp = {};
  function lay() { // it exists from the day it is open
    if (train.cars.length) return;
    const homes = built.seen.filter((p) => p.joined);
    train.stops = [{ s: alongAt(...RAILS.halt), ms: 4.5 }, ...homes.map((p) => ({ s: alongAt(p.x, p.z + 6), ms: 2.6 }))].sort((a, b) => a.s - b.s); train.s = train.stops[0].s; train.s = alongAt(...RAILS.halt);
    ['engine', 'wagon0', 'wagon1', 'wagon2'].forEach((piece, i) => { const t = { piece, car: i, size: 1.5, x: 0, y: 0, z: 0, train: true, lamps: P[piece].lamps }; train.cars.push(t); live.push(t); }); seat(0);
  }
  function seat() {
    train.cars.forEach((t, i) => {
      rail(train.s - (i ? 0.6 + i * 4.75 : 0), tmp); t.x = tmp.x; t.y = tmp.y; t.z = tmp.z; const side = Math.abs(tmp.dx); t.flip = tmp.dx < 0; const was = t.art;
      t.art = side > 0.55 ? (i ? `wagon${i - 1}` : 'engine') : i ? `wagonEnd${i - 1}` : tmp.dz > 0 ? 'engineFront' : 'engineBack'; if (t.art !== was) t.a = null;
      t.squeeze = side > 0.55 ? mix(0.72, 1, ss(0.55, 0.95, side)) : 1; t.lamps = P[t.art].lamps;
    });
    live.forEach((t) => { if (t.car) { const c = train.cars[t.car]; t.x = c.x; t.y = c.y + 1.15 + (train.go > 0.5 ? Math.abs(Math.sin(W.now / 210 + t.car)) * 0.12 : 0); t.z = c.z - 0.06; t.flip = c.flip; t.ground = c.y; } });
  }
  function roll(dt) {
    if (!train.cars.length) return;
    if (train.wait > 0) { train.wait -= dt; train.go = 0; if (train.wait <= 0 && W.riding) { W.voice('steam'); } } else {
      const gap = train.stops.map((q) => ({ q, d: (q.s - train.s + LEN) % LEN })).filter((x) => x.d > 0.4 || train.last !== x.q).reduce((a, b) => (b.d < a.d ? b : a)), want = Math.min(W.riding ? 6.5 : 5, 0.7 + gap.d * 0.9);
      train.go += (want - train.go) * Math.min(1, dt * 1.6); const step = train.go * dt; if (gap.d <= Math.max(0.35, step)) { train.s = gap.q.s; train.last = gap.q; train.wait = gap.q.ms; } else train.s += step;
      if (W.v < 70 && rand() < dt * 2.6) { const e = train.cars[0], up = P.engine.box[1] / U * 1.5; bit('smoke', e.x + (e.art === 'engine' ? (e.flip ? -1 : 1) * 0.95 * e.squeeze : 0), e.y + up, e.z + 0.05, { vx: -0.3, vy: 1.3, size: 0.8, grow: 1.4, ms: 1900, alpha: 0.8 }); }
    }
    seat();
  }
  // up to three of those who stroll get on the wagons
  function board() { live.forEach((t) => { t.car = 0; }); if (!train.cars.length) return; live.filter((t) => t.prize && t.path && !t.meet && !t.held).slice(0, 3).forEach((t, i) => { t.car = i + 1; t.gait = 0; }); seat(); }
  W.ride = (t) => { const e = train.cars[0]; train.cars.forEach((c, i) => W.after(i * 90, () => W.move(c, 'hop'))); W.voice('steam'); for (let i = 0; i < 6; i++) W.after(i * 110, () => W.smoke(e, [e.flip ? -22 : 22, 86], 1.5)); W.island.wonder('train'); if (W.calm) { const n = train.stops.findIndex((q) => (q.s - train.s + LEN) % LEN > 1); train.s = train.stops[Math.max(0, n)].s; seat(); W.follow(e, true); } else { train.wait = Math.min(train.wait, 0.7); W.follow(e); } };

  // ---------- Every moment ----------
  function moveBits(dt) {
    const now = W.now;
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i], k = (now - b.t0) / b.ms; if (k >= 1) { bits.splice(i, 1); continue; }
      if (b.peep != null) { b.y = b.y0 + Math.sin(Math.min(1, k * 4) * 1.57) * b.peep * (k > 0.8 ? (1 - k) * 5 : 1); b.rot = Math.sin(now / 130) * 0.08; continue; }
      if (b.drag) { const q = Math.exp(-dt * b.drag); b.vx = b.vx * q + Math.sin(now / 420 + b.wobble) * 0.05; b.vy = Math.max(b.vy, -1.5); }
      b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rot = b.turn ? Math.atan2(b.vy, b.vx) : b.rot + b.vr * dt;
      if (b.bounce != null || b.die) { const g = Math.max(0, built.height(b.x, b.z)) + 0.3; if (b.y < g && b.vy < 0) { if (b.die) { bits.splice(i, 1); continue; } b.y = g; b.vy = Math.abs(b.vy) * b.bounce > 1 ? Math.abs(b.vy) * b.bounce : 0; b.vx *= 0.6; b.vr *= 0.4; if (!b.vy) { b.g = 0; b.vx = 0; b.vz = 0; b.vr = 0; b.drag = 0; } } }
    }
  }
  function move(dt) {
    const now = W.now, wind = W.light.wind, walkers = [], late = W.light.night > 0.75;
    for (const t of live) {
      if (t.folk) { // at night only those who have a light near stay out
        if (late !== t.late) { t.late = late; t.hidden = late && (t.day || (t.home ? built.warm(...t.home) : built.warm(t.x, t.z)) < 0.2) && !t.path; }
        if (t.hidden) continue;
        t.pose = t.busy > now || (P[t.piece].skips ? Math.sin(now / 190 + t.ph) > 0 : (now / 1000 + t.ph) % t.beat < 1.1) ? 1 : 0; if (P[t.piece].skips) t.lift = Math.max(0, Math.sin(now / 190 + t.ph)) * 0.5;
      }
      if (t.car || t.meet || t.held) continue; const off = t.off && !t.group; if (off) meet.before(t);
      if (t.path) { walk(t, dt); if (!t.guest && !off) walkers.push(t); } else if (t.animal || t.stroll) roam(t, dt);
      else if (t.kiteOf) { const o = t.kiteOf, q = t.loop ? (now - t.loop) / 1800 : 1, a = q < 1 ? q * PI2 * 2 : 0; t.hidden = o.hidden; t.x = o.x + 3.6 + Math.sin(now / 1100) * 0.9 * wind + Math.sin(a) * 1.8; t.y = o.y + 7 + Math.sin(now / 800) * 0.5 * wind - (1 - Math.cos(a)) * 1.5; t.z = o.z; t.angle = 0.25 + Math.sin(now / 700) * 0.12 + a; }
      else if (t.orbit) { const c = t.orbit, a = (c.at += dt * c.speed), x = c.x + Math.cos(a) * c.r; t.flip = x > t.x; t.x = x; t.z = c.z + Math.sin(a) * c.r * 0.5; t.y = built.height(c.x, c.z) + c.up + Math.sin(a * 2.3) * 0.7; }
      else if (t.swim) { const c = t.swim, a = (c.at = (c.at || 0) + dt * c.speed), x = c.x + Math.cos(a) * c.rx; t.flip = x > t.x; t.x = x; t.z = c.z + Math.sin(a) * c.rz; t.y = t.blow ? -0.25 : -0.3; if (t.blow && now > (t.next || 0)) { t.next = now + t.blow; if (t.a) W.spout(t); } }
      else if (t.sail) { const c = t.sail; t.x += (c.to - t.x) * Math.min(1, dt * 0.35); t.z = c.z; if (t.music && now > (t.next || 0)) { t.next = now + 900; bit('note', t.x - 2 + rand() * 4, 6.5, t.z + 0.3, { vx: 0.4, vy: 1.4, size: 1.6, ms: 2000 }); } }
      else if (t.leap) { const c = t.leap, q = (now / 2300 + c.i * 0.21) % 3, z = c.z + (((now / 1000) * 1.7 + c.i * 2.6) % c.dz); t.z = z; t.x = c.x + Math.sin(z * 0.2) * 1.4 + (q - 0.5) * 3; t.flip = true; t.ghost = q > 1; t.y = q < 1 ? Math.sin(q * Math.PI) * 3 - 0.4 : -4; t.angle = q < 1 ? (0.5 - q) * 1.7 : 0; t.alpha = q < 1 ? 1 : 0; if (q > 0.93 && q < 1 && !t.wet2) { t.wet2 = 1; W.ring(t.x, t.z); } if (q > 1) t.wet2 = 0; }
      else if (t.dancer) { const c = t.dancer, a = (c.at += dt * 0.8); t.x = c.x + Math.cos(a) * c.r; t.z = c.z + Math.sin(a) * c.r * 0.7; t.y = built.height(t.x, t.z) + hop(now / 240 + c.at) * 0.6; t.flip = Math.sin(a) > 0; t.tilt = Math.sin(now / 240 + a) * 0.12; }
      else if (t.gull) { const c = t.gull, a = (c.at += dt * c.speed), x = c.x + Math.cos(a) * c.r; t.flip = t.swallow ? x < t.x : x > t.x; t.x = x; t.z = c.z + Math.sin(a) * c.r * 0.6; t.y = c.up + Math.sin(a * 3) * 0.8; const up = Math.sin(now / (t.swallow ? 90 : 260) + c.r) > 0.1 || Math.sin(a * 5) > 0, f = t.swallow ? (up ? 'swallow' : 'swallow2') : up ? 'gull' : 'gull2'; if (t.art !== f) { t.art = f; t.a = null; } }
      else if (t.cloud) { t.x += dt * t.drift * wind; if (t.x > 88) t.x = -88; }
      else if (t.balloon) { const k = W.carried ? 1 : 1 - Math.exp(-dt * 0.9), [x, y, z] = W.balloonAt(); t.x += (x - t.x) * k; t.z += (z - t.z) * k; t.y += (y + Math.sin(now / 1100) * 0.5 - t.y) * k * 1.6; t.angle = Math.sin(now / 1500) * 0.05 + Math.max(-0.2, Math.min(0.2, (x - t.x) * -0.012)); }
      if (off) meet.after(t, dt);
    }
    for (const g of groups) play(g, dt);
    meet.think(); meet.move(dt);
    roll(dt);
    // two that meet on the path greet each other: anybody with anybody, with nothing to write
    for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) { const a = walkers[i], b = walkers[j]; if (Math.abs(a.x - b.x) > 2.4 || Math.abs(a.z - b.z) > 1.8 || now < (a.met || 0) || now < (b.met || 0)) continue; a.met = b.met = now + 16000; a.wait = b.wait = 2.6; a.flip = a.x < b.x; b.flip = b.x < a.x; W.move(a, 'hop'); W.after(320, () => W.move(b, 'hop')); W.after(700, () => { W.move(a, 'rock'); W.move(b, 'rock'); }); const what = (a.level || 1) + (b.level || 1) > 4 ? 'star' : (hash(a.art || a.piece) + hash(b.art || b.piece)) % 2 ? 'heart' : 'note'; [a, b].forEach((q) => W.burst(q, what, 2, 0.9, 0.7)); }
  }
  // Where everybody stands when nothing may move by itself
  function still() { groups.forEach((g) => { g.play = 2; g.members.forEach((t) => { if (t.meet || t.held) return; [t.x, t.z] = place(g, t.n, 0); t.tilt = 0; t.y = Math.max(0, built.height(t.x, t.z)) + (t.hover ? 0.7 : 0); }); }); live.forEach((t) => { if (t.gull) { t.x = t.gull.x; t.z = t.gull.z; t.y = t.gull.up; } if (t.swim && !t.meet && !t.held) { t.x = t.swim.x + t.swim.rx * 0.5; t.z = t.swim.z; } if (t.sail) t.x = t.sail.to; if (t.dancer) { t.x = t.dancer.x + Math.cos(t.dancer.at) * t.dancer.r; t.z = t.dancer.z + Math.sin(t.dancer.at) * t.dancer.r * 0.7; t.y = built.height(t.x, t.z); } if (t.leap) { t.x = t.leap.x + (t.leap.i % 2) * 3; t.z = t.leap.z + t.leap.i * 5; t.y = 1; } if (t.balloon) [t.x, t.y, t.z] = W.balloonAt(); }); }
  // At night the ones who go home are asleep from the start
  const dusk = () => { const late = W.light.night > 0.75; live.forEach((t) => { if (t.folk) t.hidden = late && (t.day || built.warm(...(t.home || [t.x, t.z])) < 0.2) && !t.path; if (t.kiteOf) t.hidden = t.kiteOf.hidden; }); };

  W.bit = bit; const me = { settle, guests, prizes, move, moveBits, still, dusk, lay, board, train, groups, bit, rail, onPath, LEN, TALL }, meet = (me.meet = { going: [], held: null, think: idle, move: idle, before: idle, after: idle, drop: idle, hold: idle, balls: () => [], beside: () => null, use: idle });
  // meetings.js comes after the first picture: until then nobody meets anybody
  me.meets = () => { Object.defineProperties(meet, Object.getOwnPropertyDescriptors(Meetings.on(W, me))); live.forEach((t) => { if (t.prize) t.traits = natureOf(t.art, t.traits); }); };
  return me;
};
